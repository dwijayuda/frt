import { AGREEMENT_MODEL, FAMILY_MODEL, GENERATIONS_MODEL, AUTONOMY_MODEL, CALENDAR_MODEL, createTown, defaults, intervene, townLimit, townRecord } from '../../src/town.ts';
import type { Town } from '../../src/town.ts';
import { advanceChronicle, appendChronicle, forkChronicle, inspectChronicle, newChronicle, recordChronicleChange, runChronicle } from '../../src/town-chronicle.ts';
import type { Chronicle, RunTarget } from '../../src/town-chronicle.ts';
import { calendarClock } from '../../src/town-lighting.ts';
import { castArtVersionInstalled } from '../../src/town-art.ts';
import { isAuthoredModel } from '../../src/town-cast.ts';
import { townFollowScene } from '../../src/town-scene-registry.ts';
import type { PublicInstitution } from '../../src/town-scene-registry.ts';
import type { District } from '../../src/town-geography.ts';
import HistoryWorker from '../../src/town-history-worker.ts?worker&inline';
import type { HistoryReply } from '../../src/town-history-worker.ts';
import type { InquiryOffer, InquiryReply, InquiryRequest } from '../../src/town-inquiry.ts';
import { project } from './projection.ts';
import { publicStops } from './contract.ts';
import type { BranchName, Command, Operation, ReplayPanel, Screen, TownSession } from './contract.ts';

type Work = { kind: 'load'; source: string } | { kind: 'run'; world: Town; target: RunTarget } |
  { kind: 'compare'; branches: [Town, Town] };
type Result = Extract<HistoryReply, { kind: 'done' | 'comparison' }>;

export function createSession(notify: (animate: boolean) => void): TownSession {
  const start = createTown({ ...defaults, seed: 73 }, CALENDAR_MODEL);
  const initial = runChronicle(start, { tick: 42 });
  initial.history.checkpoints.unshift({ tick: start.tick, world: start });
  let world = initial.world;
  let history: Chronicle = initial.history;
  let present: Town | undefined;
  let previous: Town | undefined;
  let selected = 0;
  let district: District = 'riverside';
  let institution: PublicInstitution | undefined;
  let trace = false;
  let following = false;
  let playing = false;
  let speed: 1 | 2 | 4 = 1;
  let screen: Screen = 'town';
  let message = '';
  let revision = 0;
  let worker: Worker | undefined;
  let operation: Operation | undefined;
  let progress: number | undefined;
  let alternate: { world: Town; history: Chronicle } | undefined;
  let fork: number | undefined;
  let active: BranchName = 'original';
  let comparison: ReplayPanel['comparison'];
  let timer: number | undefined;
  let inquiry: { world: Town; resident: number } | undefined;
  let inquiryWorker: Worker | undefined;

  function endInquiryWork() {
    inquiryWorker?.terminate();
    inquiryWorker = undefined;
  }

  function closeInquiry() {
    endInquiryWork();
    inquiry = undefined;
  }

  function openInquiry() {
    if (inquiry || operation || present || screen !== 'town' || world.model !== CALENDAR_MODEL ||
        !(world.people[selected]?.age >= 18)) return;
    playing = false;
    stopTimer();
    inquiry = { world, resident: selected };
    notify(false);
    return { name: world.people[selected].name, tick: world.tick };
  }

  function compareInquiry(offer: InquiryOffer, reply: (result: InquiryReply) => void) {
    if (!inquiry) return;
    endInquiryWork();
    try {
      const running = new HistoryWorker();
      inquiryWorker = running;
      const finish = (data: InquiryReply) => {
        if (running !== inquiryWorker) return;
        endInquiryWork();
        reply(data);
      };
      running.onmessage = ({ data }: MessageEvent<HistoryReply>) => finish(data.kind === 'inquiry' ?
        { result: data.result } : { failed: true });
      running.onerror = () => finish({ failed: true });
      running.onmessageerror = () => finish({ failed: true });
      running.postMessage({ kind: 'inquiry', ...inquiry, offer } satisfies { kind: 'inquiry' } & InquiryRequest);
    } catch {
      endInquiryWork();
      reply({ failed: true });
    }
  }

  function stopTimer() {
    window.clearTimeout(timer);
    timer = undefined;
  }

  function reconcileScene() {
    institution = undefined;
    if (!following || !world.geography) return;
    const location = townFollowScene(world.geography, selected);
    if (location.kind !== 'scene') return;
    const id = location.scene.id;
    if (id !== 'riverside' && id !== 'campus') {
      institution = id;
      district = id === 'commons' ? 'campus' : 'riverside';
    } else district = id;
  }

  function tick() {
    if (world.tick >= townLimit(world.model)) {
      playing = false;
      message = 'Replay limit reached.';
      return false;
    }
    previous = world;
    world = advanceChronicle(world, history);
    comparison = undefined;
    reconcileScene();
    return true;
  }

  function schedule() {
    stopTimer();
    if (!playing || document.hidden || present || operation) return;
    timer = window.setTimeout(() => {
      const changed = tick();
      schedule();
      notify(changed);
    }, 2400 / speed);
  }

  function stopWork() {
    revision++;
    worker?.terminate();
    worker = undefined;
    operation = undefined;
    progress = undefined;
  }

  function accept(imported: Town, archive: Chronicle) {
    if (imported.config.population > 40) throw Error('This map supports up to 40 residents');
    if (isAuthoredModel(imported.model) && !castArtVersionInstalled(imported.config.castArtVersion)) {
      throw Error('This replay requires a curated artwork version not installed in this build');
    }
    world = imported;
    history = archive;
    previous = undefined;
    selected = 0;
    following = false;
    district = 'riverside';
    institution = undefined;
    trace = false;
    alternate = comparison = undefined;
    fork = undefined;
    active = 'original';
    message = 'Replayed the imported town.';
  }

  function begin(kind: Operation, status: string) {
    stopWork();
    playing = false;
    operation = kind;
    message = status;
    schedule();
    notify(false);
    return revision;
  }

  function finish(generation: number, failure?: string) {
    if (generation !== revision) return;
    stopWork();
    if (failure) message = failure;
    notify(false);
  }

  function runWorker(generation: number, request: Work, commit: (result: Result, archive: Chronicle) => void) {
    const archive: Chronicle = { events: [], checkpoints: [] };
    const running = new HistoryWorker();
    worker = running;
    let reported = -Infinity;
    running.onerror = () => finish(generation, 'Replay operation failed. The town is unchanged.');
    running.onmessage = ({ data }: MessageEvent<HistoryReply>) => {
      if (generation !== revision) return;
      try {
        switch (data.kind) {
          case 'progress':
            progress = data.tick;
            if (performance.now() - reported >= 150) {
              reported = performance.now();
              message = 'Simulating ' + calendarClock(data.tick) + '…';
              notify(false);
            }
            break;
          case 'transfer':
            message = 'Preparing recorded history…';
            notify(false);
            break;
          case 'chunk':
            archive.events.push(...data.history.events);
            archive.checkpoints.push(...data.history.checkpoints);
            running.postMessage({ kind: 'ack' });
            break;
          case 'done':
          case 'comparison':
            commit(data, archive);
            finish(generation);
            break;
          case 'error':
            finish(generation, data.message);
            break;
        }
      } catch (error) {
        finish(generation, String(error));
      }
    };
    running.postMessage(request);
  }

  async function load(file: File) {
    const generation = begin('import', 'Restoring replay…');
    try {
      if (file.size > 65_536) throw Error('Town record too large');
      const source = await file.text();
      if (generation !== revision) return;
      const model = JSON.parse(source)?.model;
      if (model !== CALENDAR_MODEL && model !== AUTONOMY_MODEL && model !== AGREEMENT_MODEL && model !== FAMILY_MODEL && model !== GENERATIONS_MODEL) throw Error('Choose a Calendar, Autonomous Life, Commitments, Families, or Generations replay.');
      runWorker(generation, { kind: 'load', source }, (data, archive) => {
        if (data.kind !== 'done') throw Error('Invalid replay response');
        accept(data.world, archive);
      });
    } catch (error) {
      finish(generation, String(error));
    }
  }

  function advance(tick: number, stop?: typeof publicStops[number]) {
    if (!Number.isSafeInteger(tick) || tick <= world.tick || tick > townLimit(world.model) ||
        stop !== undefined && !publicStops.includes(stop)) {
      message = 'Choose a future slot and a supported public event.';
      notify(false);
      return;
    }
    const start = world;
    const generation = begin('advance', 'Advancing to ' + calendarClock(tick) + '…');
    try {
      const target = { tick, event: stop ? { kind: stop, view: 'observer' as const } : undefined };
      runWorker(generation, { kind: 'run', world: start, target }, (result, archive) => {
        if (result.kind !== 'done' || start !== world || result.world.tick <= start.tick || result.world.tick > tick ||
            (!stop || !result.matched) && result.world.tick !== tick || result.world.model !== start.model) {
          throw Error('Invalid calendar result. The town is unchanged.');
        }
        appendChronicle(history, archive, start.tick, result.world.tick);
        world = result.world;
        previous = comparison = undefined;
        reconcileScene();
        message = result.matched ? 'Stopped at a public event · ' + calendarClock(world.tick) :
          'Reached ' + calendarClock(world.tick) + (stop ? ' · No matching public event.' : '');
      });
    } catch (error) {
      finish(generation, String(error));
    }
  }

  function paired() {
    if (!alternate) return;
    const branches: [Town, Town] = active === 'original' ? [world, alternate.world] : [alternate.world, world];
    comparison = undefined;
    const generation = begin('compare', 'Running the two trajectories…');
    try {
      runWorker(generation, { kind: 'compare', branches }, result => {
        if (result.kind !== 'comparison') throw Error('Invalid comparison response');
        if (result.result.kind === 'ended') {
          message = 'Both trajectories have reached the comparison limit.';
          return;
        }
        const { from, until, counts } = result.result;
        comparison = { from, until, original: counts[0], alternate: counts[1] };
        message = 'Comparison complete.';
      });
    } catch (error) {
      finish(generation, String(error));
    }
  }

  function dispatch(command: Command) {
    if (inquiry) return;
    let animate = false;
    if (present && ['play', 'step', 'import', 'export', 'advance', 'swap', 'compare', 'opportunity', 'restart', 'model'].includes(command.type)) return;
    if (operation && ['play', 'step', 'inspect', 'present', 'import', 'export', 'advance', 'fork', 'swap', 'compare', 'opportunity', 'restart', 'model'].includes(command.type)) return;
    switch (command.type) {
      case 'screen':
        if (command.resident !== undefined) {
          if (!world.people[command.resident]) return;
          if (command.resident !== selected) following = false;
          selected = command.resident;
        }
        if (command.screen !== 'research') trace = false;
        screen = command.screen;
        reconcileScene();
        break;
      case 'select':
        if (!world.people[command.id]) return;
        selected = command.id;
        following = false;
        reconcileScene();
        break;
      case 'district':
        if (command.district === 'campus' && !world.geography) return;
        district = command.district;
        following = false;
        reconcileScene();
        break;
      case 'follow':
        following = !following;
        reconcileScene();
        break;
      case 'locate': {
        const location = world.geography && townFollowScene(world.geography, selected);
        if (location?.kind === 'scene') {
          if (location.scene.id !== 'riverside' && location.scene.id !== 'campus') {
            following = true;
            reconcileScene();
          } else district = location.scene.id;
        }
        break;
      }
      case 'trace':
        if (screen !== 'research' || !world.plans) return;
        trace = !trace;
        break;
      case 'model': {
        if (screen !== 'research') return;
        const model = ({ calendar: CALENDAR_MODEL, autonomy: AUTONOMY_MODEL, agreements: AGREEMENT_MODEL, families: FAMILY_MODEL, generations: GENERATIONS_MODEL } as const)[command.variant];
        const fresh = createTown({ ...defaults, seed: world.config.seed,
          ...(command.variant === 'families' ? { familyPlan: command.familyPlan } : {}) }, model);
        accept(fresh, newChronicle(fresh));
        playing = false;
        schedule();
        message = 'Started a new ' + { calendar: 'Calendar & Life History', autonomy: 'Autonomous Life', agreements: 'Commitments', families: 'Families', generations: 'Generations' }[command.variant] + ' playthrough.';
        break;
      }
      case 'speed':
        speed = command.speed;
        schedule();
        break;
      case 'step':
        playing = false;
        animate = tick();
        schedule();
        break;
      case 'play':
        playing = !playing;
        schedule();
        break;
      case 'restart':
        world = createTown(world.config, world.model);
        history = newChronicle(world);
        previous = alternate = comparison = undefined;
        active = 'original';
        fork = undefined;
        playing = true;
        reconcileScene();
        schedule();
        message = 'Replaying from the same seed.';
        break;
      case 'inspect':
        try {
          const live = present ?? world;
          world = inspectChronicle(live, history, command.tick);
          present = live;
          previous = undefined;
          playing = false;
          message = '';
          reconcileScene();
          schedule();
        } catch (error) {
          message = String(error);
        }
        break;
      case 'present':
        if (!present) return;
        world = present;
        present = previous = undefined;
        reconcileScene();
        break;
      case 'advance':
        advance(command.tick, command.stop);
        return;
      case 'fork': {
        if (alternate && (!present || active === 'original')) return;
        const live = present ?? world;
        if (!alternate) alternate = { world: live, history };
        history = forkChronicle(history, world.tick);
        fork = world.tick;
        present = previous = comparison = undefined;
        active = 'alternate';
        playing = false;
        reconcileScene();
        schedule();
        message = 'Created an alternate trajectory. The original is saved.';
        break;
      }
      case 'swap': {
        if (!alternate) return;
        const standby = { world, history };
        ({ world, history } = alternate);
        alternate = standby;
        active = active === 'original' ? 'alternate' : 'original';
        previous = undefined;
        playing = false;
        schedule();
        reconcileScene();
        message = active === 'original' ? 'Opened the original trajectory.' : 'Opened the alternate trajectory.';
        break;
      }
      case 'opportunity':
        if (active !== 'alternate') return;
        try {
          world = intervene(world, { at: world.tick, agent: selected, kind: 'opportunity', venue: command.venue });
          recordChronicleChange(history, world);
          comparison = undefined;
          playing = false;
          schedule();
          message = 'Recorded an opportunity for ' + world.people[selected].name + '.';
        } catch (error) {
          message = String(error);
        }
        break;
      case 'compare':
        paired();
        return;
      case 'import':
        void load(command.file);
        return;
      case 'cancel':
        if (!operation) return;
        message = (operation === 'import' ? 'Import' : operation === 'compare' ? 'Comparison' : 'Advance') +
          ' cancelled. The town is unchanged.';
        stopWork();
        break;
      case 'export': {
        const chosen = command.branch === undefined || command.branch === active ? world : alternate?.world;
        if (!chosen) return;
        const url = URL.createObjectURL(new Blob([townRecord(chosen)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = command.branch ? 'frt-town-' + command.branch + '.json' : 'frt-town.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        return;
      }
    }
    notify(animate);
  }

  document.addEventListener('visibilitychange', schedule);
  const replayPanel = (): ReplayPanel => {
    const live = (present ?? world).tick;
    return { limit: townLimit(world.model), operation, progress, active, comparison,
      opportunity: screen === 'what-if' ? world.opportunities[selected] : undefined,
      branches: alternate && fork !== undefined ? { fork,
        original: active === 'original' ? live : alternate.world.tick,
        alternate: active === 'alternate' ? live : alternate.world.tick } : undefined };
  };
  return {
    dispatch, openInquiry, compareInquiry, closeInquiry,
    view: (animate, journal, relationship) => project(world, animate ? previous : undefined, history, {
      selected, district, following, playing, speed, screen, message, loading: operation !== undefined, present: present?.tick,
      replay: replayPanel(), institution, trace,
    }, journal, relationship),
    dispose() {
      document.removeEventListener('visibilitychange', schedule);
      stopTimer();
      stopWork();
      closeInquiry();
    },
  };
}

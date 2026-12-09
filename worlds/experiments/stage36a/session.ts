import { advanceTown, CALENDAR_MODEL, createTown, defaults, replayTown, townLimit, townRecord } from '../../src/town.ts';
import type { Town } from '../../src/town.ts';
import { advanceChronicle, inspectChronicle, runChronicle } from '../../src/town-chronicle.ts';
import type { Chronicle } from '../../src/town-chronicle.ts';
import { castArtVersionInstalled } from '../../src/town-art.ts';
import { isAuthoredModel } from '../../src/town-cast.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
import type { District } from '../../src/town-geography.ts';
import HistoryWorker from '../../src/town-history-worker.ts?worker&inline';
import type { HistoryReply } from '../../src/town-history-worker.ts';
import { project } from './projection.ts';

export type Screen = 'town' | 'residents' | 'events' | 'journal' | 'replay';
export type Command =
  | { type: 'screen'; screen: Screen }
  | { type: 'select'; id: number }
  | { type: 'district'; district: District }
  | { type: 'speed'; speed: 1 | 2 | 4 }
  | { type: 'inspect'; tick: number }
  | { type: 'import'; file: File }
  | { type: 'step' | 'play' | 'follow' | 'present' | 'export' | 'cancel' };

export function createSession(notify: (animate: boolean) => void) {
  const start = createTown({ ...defaults, seed: 73 }, CALENDAR_MODEL);
  const initial = runChronicle(start, { tick: 42 });
  initial.history.checkpoints.unshift({ tick: start.tick, world: start });
  let world = initial.world;
  let history: Chronicle | undefined = initial.history;
  let present: Town | undefined;
  let previous: Town | undefined;
  let selected = 0;
  let district: District = 'riverside';
  let following = false;
  let playing = false;
  let speed: 1 | 2 | 4 = 1;
  let screen: Screen = 'town';
  let message = '';
  let revision = 0;
  let worker: Worker | undefined;
  let loading = false;
  let timer: number | undefined;

  function stopTimer() {
    window.clearTimeout(timer);
    timer = undefined;
  }

  function reconcileScene() {
    if (!following || !world.geography) return;
    const location = townObserverScene(world.geography, selected);
    if (location.kind === 'scene') district = location.scene.id;
  }

  function tick() {
    if (world.tick >= townLimit(world.model)) {
      playing = false;
      message = 'Replay limit reached.';
      return false;
    }
    previous = world;
    world = history ? advanceChronicle(world, history) : advanceTown(world);
    reconcileScene();
    return true;
  }

  function schedule() {
    stopTimer();
    if (!playing || document.hidden || present || loading) return;
    timer = window.setTimeout(() => {
      const changed = tick();
      schedule();
      notify(changed);
    }, (world.geography ? 2400 : 1500) / speed);
  }

  function cancelImport() {
    revision++;
    worker?.terminate();
    worker = undefined;
    loading = false;
  }

  function accept(imported: Town, archive?: Chronicle) {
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
    message = 'Replayed the imported town.';
  }

  async function load(file: File) {
    cancelImport();
    const generation = revision;
    const finish = (failure?: string) => {
      if (generation !== revision) return;
      cancelImport();
      if (failure) message = failure;
      notify(false);
    };
    playing = false;
    loading = true;
    message = 'Restoring replay…';
    schedule();
    notify(false);
    try {
      if (file.size > 65_536) throw Error('Town record too large');
      const source = await file.text();
      if (generation !== revision) return;
      if (JSON.parse(source)?.model !== CALENDAR_MODEL) {
        accept(replayTown(source));
        finish();
        return;
      }
      const archive: Chronicle = { events: [], checkpoints: [] };
      worker = new HistoryWorker();
      worker.onerror = () => finish('Calendar import failed. World unchanged.');
      worker.onmessage = (event: MessageEvent<HistoryReply>) => {
        if (generation !== revision) return;
        const data = event.data;
        if (data.kind === 'chunk') {
          archive.events.push(...data.history.events);
          archive.checkpoints.push(...data.history.checkpoints);
          worker?.postMessage({ kind: 'ack' });
        } else if (data.kind === 'done') {
          try {
            accept(data.world, archive);
            finish();
          } catch (error) {
            finish(String(error));
          }
        } else if (data.kind === 'error') {
          finish(data.message);
        }
      };
      worker.postMessage({ kind: 'load', source });
    } catch (error) {
      finish(String(error));
    }
  }

  function dispatch(command: Command) {
    let animate = false;
    if (present && ['play', 'step', 'import', 'export'].includes(command.type)) return;
    if (loading && ['play', 'step', 'inspect', 'export'].includes(command.type)) return;
    switch (command.type) {
      case 'screen':
        screen = command.screen;
        break;
      case 'select':
        if (!world.people[command.id]) return;
        selected = command.id;
        following = false;
        break;
      case 'district':
        if (command.district === 'campus' && !world.geography) return;
        district = command.district;
        following = false;
        break;
      case 'follow':
        following = !following;
        reconcileScene();
        break;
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
      case 'inspect':
        if (!history) return;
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
      case 'import':
        void load(command.file);
        return;
      case 'cancel':
        cancelImport();
        message = 'Import cancelled. World unchanged.';
        break;
      case 'export': {
        const url = URL.createObjectURL(new Blob([townRecord(world)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'frt-town.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        return;
      }
    }
    notify(animate);
  }

  document.addEventListener('visibilitychange', schedule);
  return {
    dispatch,
    view: (animate: boolean) => project(world, animate ? previous : undefined, history, {
      selected, district, following, playing, speed, screen, message, loading, present: present?.tick,
    }),
    dispose() {
      document.removeEventListener('visibilitychange', schedule);
      stopTimer();
      cancelImport();
    },
  };
}

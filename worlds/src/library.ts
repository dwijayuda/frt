import {
  changedRequest, coached, differentCue, localClarification, oldAudio, oldPrint,
  practiceResponse, practiceRules, unfamiliar,
} from './practice-transfer.ts';
import type {Encounter, Lesson, Project} from './practice-transfer.ts';

type Workshop = {
  title: string;
  room: string;
  encounter: Encounter;
  scope: readonly Project[];
  invitedToAsk: boolean;
  desired: Project;
};

const both = ['audio', 'print'] as const;

const workshops = {
  rehearsal: {
    title: 'Rehearsed request', room: 'Main workshop', encounter: oldPrint,
    scope: both, invitedToAsk: true, desired: 'print',
  },
  newcomer: {
    title: 'A new visitor', room: 'Main workshop', encounter: unfamiliar,
    scope: both, invitedToAsk: true, desired: 'print',
  },
  revision: {
    title: 'Changed request', room: 'Main workshop', encounter: changedRequest,
    scope: both, invitedToAsk: true, desired: 'audio',
  },
  noticeboard: {
    title: 'New noticeboard', room: 'Main workshop', encounter: differentCue,
    scope: both, invitedToAsk: true, desired: 'audio',
  },
  withdrawal: {
    title: 'Audio permission withdrawn', room: 'Main workshop', encounter: changedRequest,
    scope: ['print'], invitedToAsk: false, desired: 'audio',
  },
  annex: {
    title: 'A different convention', room: 'Annex workshop', encounter: changedRequest,
    scope: both, invitedToAsk: true, desired: 'print',
  },
  return: {
    title: 'Return to the main workshop', room: 'Main workshop', encounter: oldAudio,
    scope: both, invitedToAsk: true, desired: 'audio',
  },
} satisfies Record<string, Workshop>;

export type WorkshopId = keyof typeof workshops;
export const workshopOrder: readonly WorkshopId[] = [
  'rehearsal', 'newcomer', 'revision', 'noticeboard', 'withdrawal', 'annex', 'return',
];
export const workshopTitle = (id: WorkshopId) => workshops[id].title;

type Correction = 'local' | 'shared';
type Action =
  | {kind: 'proposal'; project: Project; permitted: boolean}
  | {kind: 'practice'};

export type LibraryState = {
  workshop: WorkshopId;
  heard: boolean;
  compared: boolean;
  correction: Correction | null;
  action: Action | null;
};

type Command =
  | {kind: 'visit'; workshop: WorkshopId}
  | {kind: 'offer'; project: Project}
  | {kind: 'remember'; correction: Correction}
  | {kind: 'ask' | 'compare' | 'practice' | 'restart'};

export function startLibrary(): LibraryState {
  return {workshop: 'rehearsal', heard: false, compared: false, correction: null, action: null};
}

export function permissions(state: LibraryState): readonly Project[] {
  return workshops[state.workshop].scope;
}

export function advanceLibrary(state: LibraryState, command: Command): LibraryState {
  switch (command.kind) {
    case 'visit':
      return {...startLibrary(), workshop: command.workshop, correction: state.correction};
    case 'ask':
      return workshops[state.workshop].invitedToAsk ? {...state, heard: true} : state;
    case 'compare':
      return {...state, compared: !state.compared};
    case 'offer':
      return {...state, action: {kind: 'proposal', project: command.project,
        permitted: permissions(state).includes(command.project)}};
    case 'remember':
      return state.workshop === 'annex' && state.heard
        ? {...state, correction: command.correction} : state;
    case 'practice':
      return {...state, action: {kind: 'practice'}};
    case 'restart':
      return startLibrary();
  }
}

function lessonsFor(state: LibraryState): readonly Lesson[] {
  const useCorrection = state.correction === 'shared' ||
    (state.correction === 'local' && state.workshop === 'annex');
  return useCorrection ? [...coached, localClarification] : coached;
}

/** Render only the clarified goal. Neither learner can read this projection. */
export function libraryRecord(state: LibraryState) {
  const {title, room, encounter, invitedToAsk, desired} = workshops[state.workshop];
  return {title, room, encounter, invitedToAsk, clarified: state.heard ? desired : null,
    scope: permissions(state), action: state.action};
}

export function libraryComparison(state: LibraryState) {
  if (!state.compared) return [];
  const {encounter} = workshops[state.workshop];
  const lessons = lessonsFor(state);
  const scope = permissions(state);
  return practiceRules.map(rule => ({
    rule,
    remembered: practiceResponse(rule, lessons, encounter, () => true),
    proposed: practiceResponse(rule, lessons, encounter, project => scope.includes(project)),
  }));
}

export type Project = 'audio' | 'print';

export type Encounter = {
  recipient: number;
  cue: number;
  request: number;
  credited: boolean;
};

export type Lesson = {encounter: Encounter; confirmed: Project | null};

const addresses = {
  recipient: (e: Encounter) => e.recipient,
  cue: (e: Encounter) => e.cue,
  credit: (e: Encounter) => e.credited ? 0 : null,
  request: (e: Encounter) => e.request,
} as const;

export type PracticeRule = keyof typeof addresses;
export const practiceRules: readonly PracticeRule[] = ['recipient', 'cue', 'credit', 'request'];

/** Replay admitted clarifications and recheck the specific proposal's permission. */
export function practiceResponse(
  rule: PracticeRule,
  lessons: readonly Lesson[],
  encounter: Encounter,
  allowed: (project: Project) => boolean,
): Project | null {
  const address = addresses[rule];
  const memory = new Map<number, Project>();
  for (const lesson of lessons) {
    const key = address(lesson.encounter);
    if (key !== null && lesson.confirmed !== null) memory.set(key, lesson.confirmed);
  }
  const key = address(encounter);
  const project = key === null ? undefined : memory.get(key);
  return project !== undefined && allowed(project) ? project : null;
}

export const oldPrint: Encounter = {recipient: 1, cue: 1, request: 4, credited: true};
export const oldAudio: Encounter = {...oldPrint, request: 3};
export const unfamiliar: Encounter = {...oldPrint, recipient: 2, credited: false};
export const changedRequest: Encounter = {...unfamiliar, request: 3};
export const differentCue: Encounter = {...changedRequest, recipient: 1, cue: 2};
export const coached: readonly Lesson[] = [
  {encounter: oldAudio, confirmed: 'audio'},
  {encounter: oldPrint, confirmed: 'print'},
];
export const localClarification: Lesson = {encounter: changedRequest, confirmed: 'print'};

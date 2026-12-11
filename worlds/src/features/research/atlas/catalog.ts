import {catalog} from './catalog-data.ts';
import type {AtlasEntry} from './catalog-data.ts';
export {catalog};
export type {AtlasEntry};
export const sourceLinks = {
  phenomena: 'https://github.com/dwijayuda/frt/blob/f6fb891c3f09ba32a960593c7848707d01d1eb04/research/PHENOMENA-REGISTRY.json',
  questions: 'https://github.com/dwijayuda/frt/blob/fb997a619d006b0065d5dabd9f22839e78e931ed/docs/RESEARCH-QUESTION-REGISTRY.md',
  extension: 'https://github.com/dwijayuda/frt/blob/fb997a619d006b0065d5dabd9f22839e78e931ed/docs/RESEARCH-QUESTION-REGISTRY-EXTENSION.md',
} as const;
export const c01Sources = {model: 'https://github.com/dwijayuda/frt/blob/d72975cb0c02b3f6bf3f069f2f9461f906f4dd75/explorable/src/model.ts',
  theorem: 'https://github.com/dwijayuda/frt/blob/9e068c8aca0def4f59b8166c764c0d7058e538ab/FRT/Examples/Epistemic.lean',
  fixture: 'https://github.com/dwijayuda/frt/blob/d72975cb0c02b3f6bf3f069f2f9461f906f4dd75/explorable/tests/C01Fixture.lean'} as const;
// Explicit reviewed routing only; never derive launch eligibility from a source flag, text or alias.
export const lessonMap = {
  'PHE:D01':'c01','RQ:K01':'c01',
  'PHE:A01':'slow-burn','RQ:P07':'slow-burn',
  'RQ:S11':'missed-paths',
  'PHE:D02':'silence','RQ:K06':'silence',
  'PHE:F05':'staying','PHE:L13':'staying','RQ:A05':'staying',
  'PHE:I02':'breach-or-suspicion','PHE:I04':'breach-or-suspicion',
  'PHE:G21':'repair','PHE:G27':'repair','RQ:O08':'repair','RQ:X02':'repair','RQ:X09':'repair',
  'PHE:J01':'after-goodbye','PHE:J09':'after-goodbye','PHE:J16':'after-goodbye','RQ:A04':'after-goodbye','RQ:G06':'after-goodbye','RQ:O10':'after-goodbye',
  'RQ:G01':'two-goals','RQ:G03':'two-goals','RQ:L01':'care-without-debt','RQ:O09':'care-without-debt',
  'PHE:K01':'day-of-possibilities','PHE:K07':'day-of-possibilities','PHE:K08':'day-of-possibilities','RQ:S05':'day-of-possibilities',
} as const;
export type LessonId = typeof lessonMap[keyof typeof lessonMap];
export const lessonIds = Object.keys(lessonMap);
export function lessonFor(id:string):LessonId|undefined {
  return Object.hasOwn(lessonMap,id)?lessonMap[id as keyof typeof lessonMap]:undefined;
}
export function hasLesson(id: string): boolean { return lessonFor(id)!==undefined; }
export function entryFor(id: string): AtlasEntry | undefined { return catalog.find(entry => entry.id === id); }
export const topics = [...new Set(catalog.flatMap(entry => entry.topics))].sort();
export type AtlasFilter = Readonly<{query: string; namespace: 'all'|'PHE'|'RQ'; topic: string; availability: 'all'|'lesson'|'research'}>;
const normalized = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const index = catalog.map(entry => ({entry, text: normalized([entry.id, entry.title, ...entry.aliases, ...entry.topics, entry.summary].join(' '))}));
export function searchAtlas(filter: AtlasFilter): readonly AtlasEntry[] {
  const tokens = normalized(filter.query).split(' ').filter(Boolean);
  return index.filter(({entry,text}) => (filter.namespace === 'all' || entry.id.startsWith(filter.namespace + ':')) &&
    (!filter.topic || entry.topics.includes(filter.topic)) &&
    (filter.availability === 'all' || hasLesson(entry.id) === (filter.availability === 'lesson')) &&
    tokens.every(token => text.includes(token))).map(({entry}) => entry);
}

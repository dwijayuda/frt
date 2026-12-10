import {CALENDAR_LIMIT, GENERATIONS_LIMIT} from './town-calendar.ts';

export const MODEL = 'frt-town-v3';
export const VENUE_MODEL = 'frt-town-v2';
export const LEGACY_MODEL = 'frt-town-v1';
export const EMOTIONAL_MODEL = 'frt-town-v4';
export const SOCIAL_LIFE_MODEL = 'frt-town-v5';
export const CURATED_MODEL = 'frt-town-curated-v1';
export const CONNECTED_MODEL = 'frt-town-connected-v1';
export const CALENDAR_MODEL = 'frt-town-calendar-v1';
export const GENERATIONS_MODEL = 'frt-town-generations-v1';
export const FAMILY_MODEL = 'frt-town-families-v1';
export const AGREEMENT_MODEL = 'frt-town-agreements-v1';
export const AUTONOMY_MODEL = 'frt-town-autonomy-v1';

// Replay identifiers are stable. Keep this registry independent of the UI,
// the cast catalogue, and the order of stochastic transitions.
const versions = {
  [MODEL]: {authored: false, affect: false, episodes: true, limit: 2000},
  [VENUE_MODEL]: {authored: false, affect: false, episodes: false, limit: 2000},
  [LEGACY_MODEL]: {authored: false, affect: false, episodes: false, limit: 2000},
  [EMOTIONAL_MODEL]: {authored: false, affect: true, episodes: true, limit: 2000},
  [SOCIAL_LIFE_MODEL]: {authored: false, affect: true, episodes: true, limit: 2000},
  [CURATED_MODEL]: {authored: true, affect: false, episodes: true, limit: 2000},
  [CONNECTED_MODEL]: {authored: true, affect: false, episodes: true, limit: 2000},
  [CALENDAR_MODEL]: {authored: true, affect: false, episodes: true, limit: CALENDAR_LIMIT},
  [GENERATIONS_MODEL]: {authored: true, affect: true, episodes: true, limit: GENERATIONS_LIMIT},
  [FAMILY_MODEL]: {authored: true, affect: true, episodes: true, limit: CALENDAR_LIMIT},
  [AGREEMENT_MODEL]: {authored: true, affect: true, episodes: true, limit: CALENDAR_LIMIT},
  [AUTONOMY_MODEL]: {authored: true, affect: true, episodes: true, limit: CALENDAR_LIMIT},
} as const;

export type TownModel = keyof typeof versions;

export function isTownModel(model: unknown): model is TownModel {
  return typeof model === 'string' && Object.hasOwn(versions, model);
}

export function isAuthoredModel(model: string): boolean {
  return isTownModel(model) && versions[model].authored;
}

export const townLimit = (model: TownModel) => versions[model].limit;
export const hasAffect = (model: TownModel) => versions[model].affect;
export const hasEpisodes = (model: TownModel) => versions[model].episodes;
export const hasFamilies = (model: TownModel) => model === FAMILY_MODEL || model === GENERATIONS_MODEL;
export const hasAgreements = (model: TownModel) => model === AGREEMENT_MODEL || hasFamilies(model);
export const hasAutonomy = (model: TownModel) => model === AUTONOMY_MODEL || hasAgreements(model);
export const hasCalendar = (model: TownModel) => model === CALENDAR_MODEL || hasAutonomy(model);
export const hasGeography = (model: TownModel) => model === CONNECTED_MODEL || hasCalendar(model);

import type { District } from '../../src/town-geography.ts';
import type { View } from './projection.ts';

export type Screen = 'town' | 'residents' | 'events' | 'perspective' | 'journal' | 'relationships' | 'replay';
export type JournalFilter = 'all' | 'activity' | 'meeting' | 'arrival';
export type JournalRequest = Readonly<{ kind: JournalFilter; cutoff: number; before?: string }>;
export type RelationshipScope = 'public' | 'resident';
export type RelationshipRequest = Readonly<{ scope: RelationshipScope; cutoff: number; counterpart?: number; before?: string }>;
export type Command =
  | { type: 'screen'; screen: Screen; resident?: number }
  | { type: 'select'; id: number }
  | { type: 'district'; district: District }
  | { type: 'speed'; speed: 1 | 2 | 4 }
  | { type: 'inspect'; tick: number }
  | { type: 'import'; file: File }
  | { type: 'step' | 'play' | 'follow' | 'present' | 'export' | 'cancel' };

export interface TownSession {
  dispatch(command: Command): void;
  view(animate: boolean, journal?: JournalRequest, relationship?: RelationshipRequest): View;
  dispose(): void;
}

export type Rect = { x: number; y: number; w: number; h: number };
export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
export const inside = (b: Rect, x: number, y: number) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h;

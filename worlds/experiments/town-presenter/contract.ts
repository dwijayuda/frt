import type { District } from '../../src/town-geography.ts';
import type { View } from './projection.ts';

export type Screen = 'town' | 'residents' | 'events' | 'journal' | 'replay';
export type Command =
  | { type: 'screen'; screen: Screen }
  | { type: 'select'; id: number }
  | { type: 'district'; district: District }
  | { type: 'speed'; speed: 1 | 2 | 4 }
  | { type: 'inspect'; tick: number }
  | { type: 'import'; file: File }
  | { type: 'step' | 'play' | 'follow' | 'present' | 'export' | 'cancel' };

export interface TownSession {
  dispatch(command: Command): void;
  view(animate: boolean): View;
  dispose(): void;
}

export type Rect = { x: number; y: number; w: number; h: number };
export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
export const inside = (b: Rect, x: number, y: number) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h;

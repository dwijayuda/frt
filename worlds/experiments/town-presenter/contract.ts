import type { District } from '../../src/town-geography.ts';
import type { FamilyPlan } from '../../src/town-families.ts';
import type { InquiryOffer, InquiryReply } from '../../src/town-inquiry.ts';
import type { View } from './projection.ts';

export type Screen = 'town' | 'residents' | 'events' | 'perspective' | 'journal' | 'relationships' | 'replay' | 'calendar' | 'what-if' | 'research';
export const publicStops = ['birthday', 'meeting', 'formation', 'separation'] as const;
export type PublicStop = typeof publicStops[number];
export type BranchName = 'original' | 'alternate';
export type Operation = 'advance' | 'import' | 'compare';
export type ReplayPanel = Readonly<{
  limit: number;
  operation?: Operation;
  progress?: number;
  active: BranchName;
  branches?: { original: number; alternate: number; fork: number };
  comparison?: { from: number; until: number; original: readonly number[]; alternate: readonly number[] };
  opportunity?: number | null;
}>;
export type JournalFilter = 'all' | 'activity' | 'meeting' | 'arrival' | 'agreements' | 'family' | 'life';
export type JournalRequest = Readonly<{ kind: JournalFilter; cutoff: number; before?: string }>;
export type RelationshipScope = 'public' | 'resident';
export type RelationshipRequest = Readonly<{ scope: RelationshipScope; cutoff: number; counterpart?: number; before?: string }>;
export type Command =
  | { type: 'screen'; screen: Screen; resident?: number }
  | { type: 'select'; id: number }
  | { type: 'district'; district: District }
  | { type: 'speed'; speed: 1 | 2 | 4 }
  | { type: 'inspect'; tick: number }
  | { type: 'advance'; tick: number; stop?: PublicStop }
  | { type: 'opportunity'; venue: number | null }
  | { type: 'import'; file: File }
  | { type: 'model'; variant: 'calendar' | 'autonomy' | 'agreements' | 'generations' }
  | { type: 'model'; variant: 'families'; familyPlan: FamilyPlan }
  | { type: 'export'; branch?: BranchName }
  | { type: 'step' | 'play' | 'follow' | 'present' | 'cancel' | 'fork' | 'swap' | 'compare' | 'restart' | 'locate' | 'trace' };

export interface TownSession {
  dispatch(command: Command): void;
  view(animate: boolean, journal?: JournalRequest, relationship?: RelationshipRequest): View;
  openInquiry(): { name: string; tick: number } | undefined;
  compareInquiry(offer: InquiryOffer, reply: (result: InquiryReply) => void): void;
  closeInquiry(): void;
  dispose(): void;
}

export type Rect = { x: number; y: number; w: number; h: number };
export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
export const inside = (b: Rect, x: number, y: number) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h;

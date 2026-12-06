/** The ED05 formation protocol and current romantic-contact scope. */
export type Ledger = {
  closedThrough: number;
  phase: 'idle' | 'proposed' | 'active';
  leftGrant: boolean;
  rightGrant: boolean;
};

export type EpisodeEvent = {id: number} & (
  | {kind: 'propose' | 'form' | 'close'}
  | {kind: 'approve'; side: 'left' | 'right'}
);

export const idleLedger = (closedThrough = 0): Ledger =>
  ({closedThrough, phase: 'idle', leftGrant: false, rightGrant: false});

export function guardedEpisodeStep(
  state: Ledger, event: EpisodeEvent, leftPermitsContact: boolean, rightPermitsContact: boolean,
): Ledger {
  if (event.id !== state.closedThrough + 1) return state;
  if (event.kind === 'close') return state.phase === 'idle' ? state : idleLedger(event.id);
  if (!leftPermitsContact || !rightPermitsContact) {
    return state.phase === 'proposed' ? idleLedger(event.id) : state;
  }
  switch (event.kind) {
    case 'propose':
      return state.phase === 'idle' ? {...idleLedger(state.closedThrough), phase: 'proposed'} : state;
    case 'approve':
      if (state.phase !== 'proposed') return state;
      return event.side === 'left' ? {...state, leftGrant: true} : {...state, rightGrant: true};
    case 'form':
      return state.phase === 'proposed' && state.leftGrant && state.rightGrant
        ? {...idleLedger(state.closedThrough), phase: 'active'} : state;
  }
}

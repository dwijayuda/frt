import type {Chronicle} from './town-chronicle.ts';

export const CHUNK_EVENTS=4096;

/** Consumes an exclusively owned, completed archive. Reverse once so removing
 * the next chronological chunk from the tail does not shift remaining entries.
 * No archive reference may be used for queries or branching after admission.
 * The caller retains the final world separately and controls ACK pacing. */
export function drainChronicle(history:Chronicle) {
  history.events.reverse();
  history.checkpoints.reverse();
  return {
    next():Chronicle|undefined {
      if(!history.events.length&&!history.checkpoints.length)return undefined;
      return {
        events:history.events.splice(Math.max(0,history.events.length-CHUNK_EVENTS)).reverse(),
        checkpoints:history.checkpoints.splice(Math.max(0,history.checkpoints.length-1)).reverse(),
      };
    },
  };
}

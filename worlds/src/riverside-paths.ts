/** Coordinates are in the approved 1536 × 1024 Riverside plate. They are
 * presentation geometry and never enter a Town state or replay. */
export type Point = readonly [x: number, y: number];

export const riversideNodes = {
  campus: [360, 318], upperWalk: [427, 342], stepsTop: [454, 392], stepsBottom: [497, 474],
  terrace: [200, 603], terraceWalk: [333, 579], terraceGate: [429, 526],
  westWalk: [520, 516], lowerWalk: [567, 564], westBank: [591, 607],
  middleWalk: [868, 572], plazaWalk: [962, 482], hallWalk: [1043, 395],
  studio: [854, 373], hall: [1174, 389],
  bridgeWest: [636, 613], bridgeCrown: [745, 609],
  bridgeEast: [854, 633], eastBank: [983, 711], cafe: [1132, 731],
} as const satisfies Record<string, Point>;

type Node = keyof typeof riversideNodes;

export const riversideEdges = [
  ['campus', 'upperWalk'], ['upperWalk', 'stepsTop'], ['stepsTop', 'stepsBottom'],
  ['stepsBottom', 'westWalk'], ['westWalk', 'lowerWalk'], ['lowerWalk', 'westBank'],
  ['terrace', 'terraceWalk'], ['terraceWalk', 'terraceGate'], ['terraceGate', 'westWalk'],
  ['lowerWalk', 'middleWalk'], ['middleWalk', 'plazaWalk'], ['plazaWalk', 'hallWalk'],
  ['hallWalk', 'studio'], ['hallWalk', 'hall'],
  ['westBank', 'bridgeWest'], ['bridgeWest', 'bridgeCrown'], ['bridgeCrown', 'bridgeEast'],
  ['bridgeEast', 'eastBank'], ['eastBank', 'cafe'],
] as const satisfies readonly (readonly [Node, Node])[];

const destinations = ['campus', 'studio', 'hall', 'terrace', 'cafe'] as const;

export function isRiversideVenue(venue: number): boolean {
  return Number.isInteger(venue) && venue >= 0 && venue < destinations.length;
}

/** A deterministic shortest path across the authored pedestrian graph. */
export function riversideRoute(from: number, to: number, stepFree=false): readonly Point[] {
  if (!isRiversideVenue(from) || !isRiversideVenue(to)) return [];
  const start = destinations[from], end = destinations[to];
  const queue = new Set<Node>(Object.keys(riversideNodes) as Node[]);
  const distance = new Map<Node, number>([[start, 0]]);
  const previous = new Map<Node, Node>();
  while (queue.size) {
    let next: Node | undefined;
    let shortest = Infinity;
    for (const node of queue) {
      const current = distance.get(node) ?? Infinity;
      if (current < shortest) {
        next = node;
        shortest = current;
      }
    }
    if (next === undefined || next === end) break;
    queue.delete(next);
    for (const [a, b] of riversideEdges) {
      if(stepFree&&a==='stepsTop'&&b==='stepsBottom')continue;
      const neighbour = a === next ? b : b === next ? a : undefined;
      if (neighbour === undefined || !queue.has(neighbour)) continue;
      const candidate = shortest + length(riversideNodes[next], riversideNodes[neighbour]);
      if (candidate < (distance.get(neighbour) ?? Infinity)) {
        distance.set(neighbour, candidate);
        previous.set(neighbour, next);
      }
    }
  }
  if (!distance.has(end)) return [];
  const path: Point[] = [];
  for (let node: Node | undefined = end; node !== undefined; node = previous.get(node)) {
    path.push(riversideNodes[node]);
  }
  return path.reverse();
}

/** Small waiting groups fan out only within each marked paved destination. */
export function riversidePosition(venue: number, index: number, count: number): Point {
  const [x, y] = riversideNodes[destinations[venue]];
  const columns = Math.min(count, 6);
  const row = Math.floor(index / columns);
  const rowSize = Math.min(count - row * columns, columns);
  const spacing = venue === 0 || venue === 1 || venue === 3 ? 32 : 43;
  const stagger = row % 2 ? spacing / 4 : 0;
  const offset = ((index % columns) - (rowSize - 1) / 2) * spacing + stagger;
  return [x + offset, y + row * 22];
}

export function length([x, y]: Point, [nextX, nextY]: Point) {
  return Math.hypot(nextX - x, nextY - y);
}

/** Remove identical points and space animation keyframes by route length. */
export function riversideKeyframes(points: readonly Point[]) {
  let distance = 0;
  const offsets = points.flatMap((point, index) => {
    if (index > 0) {
      const step = length(points[index - 1], point);
      if (step === 0) return [];
      distance += step;
    }
    return [{point, distance}];
  });
  return offsets.map(({point, distance: at}) => ({point, offset: distance ? at / distance : 0}));
}

/** Sample a distance-parametrized route at the current linear animation
 * progress. Interruption must start here, not at the previous destination. */
export function pointAlongFrames(frames:readonly {point:Point;offset:number}[],progress:number):Point {
 if(!frames.length)throw Error('Cannot sample an empty route');
 const p=Math.max(0,Math.min(1,progress));
 for(let i=1;i<frames.length;i++){
  const a=frames[i-1],b=frames[i];
  if(p<=b.offset){
   const ratio=b.offset===a.offset?1:(p-a.offset)/(b.offset-a.offset);
   return [a.point[0]+(b.point[0]-a.point[0])*ratio,a.point[1]+(b.point[1]-a.point[1])*ratio];
  }
 }
 return frames[frames.length-1].point;
}

export type Facing = 'left' | 'right';

/** Keep the previous facing on a vertical stretch and turn only at waypoints. */
export function riversideFacings(frames: readonly {point: Point; offset: number}[], initial: Facing) {
  let facing = initial;
  return frames.map(({point, offset}, index) => {
    const next = frames[index + 1]?.point;
    if (next && Math.abs(next[0] - point[0]) > 0.5) facing = next[0] < point[0] ? 'left' : 'right';
    return {offset, facing};
  });
}

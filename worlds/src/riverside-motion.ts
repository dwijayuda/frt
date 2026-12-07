import {riversideFacings, riversideKeyframes, riversideRoute} from './riverside-paths.ts';
import type {Facing, Point} from './riverside-paths.ts';

type Position = {venue: number; point: Point; width: number; height: number; plateUrl:string; animation?: Animation; facing?: Animation};
const current = new WeakMap<HTMLButtonElement, Position>();

export function leaveRiverside(button: HTMLButtonElement) {
  const previous = current.get(button);
  previous?.animation?.cancel();
  previous?.facing?.cancel();
  current.delete(button);
  button.classList.remove('town-riverside-actor', 'town-riverside-walking');
  button.style.removeProperty('--town-depth');
  delete button.dataset.riversideFacing;
  delete button.dataset.riversidePose;
  delete button.dataset.paintedMotion;
  delete button.dataset.paintedPath;
}

// At the atlas aspect ratio, a 22px nominal size gives a touch target at least 24px wide.
const personSize = (plateWidth: number, y: number) => Math.max(22, plateWidth * (.02 + y / 65000));

const transform = ([x, y]: Point, width: number, height: number, anchor: string, scale: number) =>
  `translate3d(${x * width / 1536}px,${y * height / 1024}px,0) translate(-50%,-${anchor}) scale(${scale})`;

export function placeRiverside(button: HTMLButtonElement, venue: number, point: Point,
  plate: HTMLImageElement, duration: number, destinationFacing?: Facing,
  route:(from:number,to:number)=>readonly Point[]=riversideRoute,
  guardedRoute?:(from:Point,to:Point)=>readonly Point[]) {
  const width = plate.clientWidth, height = plate.clientHeight;
  const prior=current.get(button),plateUrl=plate.getAttribute('src')??'';
  const before=prior?.plateUrl===plateUrl?prior:undefined;
  if(prior&&!before){prior.animation?.cancel();prior.facing?.cancel();}
  const [x, y] = point;
  if (before?.venue === venue && before.width === width && before.height === height
    && before.point[0] === x && before.point[1] === y) {
    if (destinationFacing) button.dataset.riversideFacing = destinationFacing;
    return;
  }
  before?.animation?.cancel();
  before?.facing?.cancel();
  const placed: Position = {venue, point, width, height,plateUrl};
  delete button.dataset.paintedMotion;
  delete button.dataset.paintedPath;
  current.set(button, placed);
  button.classList.add('town-riverside-actor');
  button.classList.remove('town-riverside-walking');
  button.style.setProperty('--x', x * width / 1536 + 'px');
  button.style.setProperty('--y', y * height / 1024 + 'px');
  const size = personSize(width, y);
  button.style.setProperty('--person-size', size + 'px');
  button.style.setProperty('--town-depth', String(Math.round(y)));
  const priorFacing = button.dataset.riversideFacing === 'left' ? 'left' : 'right';
  if (destinationFacing) button.dataset.riversideFacing = destinationFacing;
  if (!before || before.width !== width || before.height !== height || duration === 0
    || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const waypoints = guardedRoute?guardedRoute(before.point,point):before.venue === venue ? [] : route(before.venue, venue);
  if (guardedRoute&&!waypoints.length){
    // Show the new slot as an arrival, not a fabricated walk/roll through art.
    button.dataset.paintedMotion='arrival';
    placed.animation=button.animate([{opacity:.25},{opacity:1}],{duration:Math.min(220,duration),easing:'ease-out'});
    return;
  }
  if (before.venue !== venue && !waypoints.length) return;
  if(guardedRoute){button.dataset.paintedMotion='route';button.dataset.paintedPath=JSON.stringify(waypoints);}
  const keyframes = riversideKeyframes([before.point, ...waypoints, point]);
  const sprite = button.querySelector('.town-riverside-sprite');
  const anchor = sprite ? '97.222222%' : '100%';
  const frames = keyframes.map(frame => ({
    transform: transform(frame.point, width, height, anchor, personSize(width, frame.point[1]) / size),
    offset: frame.offset,
    zIndex: String(Math.round(frame.point[1])),
  }));
  if (frames.length < 2) return;
  const turns = riversideFacings(keyframes, priorFacing);
  button.dataset.riversideFacing = destinationFacing ?? turns.at(-1)?.facing ?? priorFacing;
  button.classList.add('town-riverside-walking');
  const animation = button.animate(frames, {duration, easing: 'linear'});
  placed.animation = animation;
  placed.facing = sprite?.animate(turns.map(({offset, facing}) => ({
    offset, transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)', easing: 'steps(1, end)',
  })), {duration, easing: 'linear'});
  const stop = () => {
    if (current.get(button)?.animation === animation) button.classList.remove('town-riverside-walking');
  };
  animation.onfinish = stop;
  animation.oncancel = stop;
}

import {length, riversideFacings, riversideKeyframes, riversideRoute, pointAlongFrames} from './riverside-paths.ts';
import type {Facing, Point} from './riverside-paths.ts';
import {actorDepth,paintedPersonSize} from './painted-depth.ts';

type Position = {venue: number; point: Point; width: number; height: number; plateUrl:string; animation?: Animation; facing?: Animation; frames?: ReturnType<typeof riversideKeyframes>};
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


const transform = ([x, y]: Point, width: number, height: number, anchor: string, scale: number) =>
  `translate3d(${x * width / 1536}px,${y * height / 1024}px,0) translate(-50%,-${anchor}) scale(${scale})`;

export function placeRiverside(button: HTMLButtonElement, venue: number, point: Point,
  plate: HTMLImageElement, duration: number, destinationFacing?: Facing,
  route:(from:number,to:number)=>readonly Point[]=riversideRoute,
  guardedRoute?:(from:Point,to:Point)=>readonly Point[], arrival?:Point|'off-map') {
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
  const progress=before?.animation?.effect?.getComputedTiming().progress;
  const origin=guardedRoute&&before?.frames&&progress!=null&&before.width===width&&before.height===height
    ?pointAlongFrames(before.frames,progress):before?.point;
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
  const size = paintedPersonSize(width, y,!!guardedRoute);
  button.style.setProperty('--person-size', size + 'px');
  button.style.setProperty('--town-depth', String(actorDepth(y)));
  const priorFacing = button.dataset.riversideFacing === 'left' ? 'left' : 'right';
  if (destinationFacing) button.dataset.riversideFacing = destinationFacing;
  if (duration === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start=arrival==='off-map'?undefined:arrival??(before?.width===width&&before.height===height?origin:undefined);
  if(!start&&!arrival)return;
  const waypoints = guardedRoute&&start ? guardedRoute(start,point)
    : !guardedRoute&&before&&before.venue!==venue ? route(before.venue,venue) : [];
  if (guardedRoute&&!waypoints.length){
    // The last leg from home or a scene cut has no painted departure point.
    button.dataset.paintedMotion='arrival';
    placed.animation=button.animate([{opacity:.25},{opacity:1}],{duration:Math.min(220,duration),easing:'ease-out'});
    return;
  }
  if (!start || (before&&before.venue!==venue&&!waypoints.length)) return;
  const keyframes = riversideKeyframes(guardedRoute?waypoints:[start,...waypoints,point]);
  if (keyframes.length < 2) return;
  if(guardedRoute){
    const distance=waypoints.slice(1).reduce((sum,p,i)=>sum+length(waypoints[i],p),0);
    duration=Math.min(duration,Math.max(280,distance*3.7));
    button.dataset.paintedMotion='route';
    button.dataset.paintedPath=JSON.stringify(waypoints);
  }
  const sprite = button.querySelector('.town-riverside-sprite');
  const anchor = sprite ? '97.222222%' : '100%';
  const frames = keyframes.map(frame => ({
    transform: transform(frame.point, width, height, anchor, paintedPersonSize(width, frame.point[1],!!guardedRoute) / size),
    offset: frame.offset,
    zIndex: String(actorDepth(frame.point[1])),
  }));
  const turns = riversideFacings(keyframes, priorFacing);
  button.dataset.riversideFacing = destinationFacing ?? turns.at(-1)?.facing ?? priorFacing;
  button.classList.add('town-riverside-walking');
  const animation = button.animate(frames, {duration, easing: 'linear'});
  placed.animation = animation;
  if(guardedRoute)placed.frames=keyframes;
  placed.facing = sprite?.animate(turns.map(({offset, facing}) => ({
    offset, transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)', easing: 'steps(1, end)',
  })), {duration, easing: 'linear'});
  const stop = () => {
    if (current.get(button)?.animation === animation) button.classList.remove('town-riverside-walking');
  };
  animation.onfinish = stop;
  animation.oncancel = stop;
}

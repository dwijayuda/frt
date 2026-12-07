import {riversideFacings, riversideKeyframes, riversideRoute} from './riverside-paths.ts';
import type {Facing, Point} from './riverside-paths.ts';

type Position = {venue: number; point: Point; width: number; height: number; animation?: Animation; facing?: Animation};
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
}

const transform = ([x, y]: Point, width: number, height: number) =>
  `translate3d(${x * width / 1536}px,${y * height / 1024}px,0) translate(-50%,-100%)`;

export function placeRiverside(button: HTMLButtonElement, venue: number, point: Point,
  plate: HTMLImageElement, duration: number, destinationFacing?: Facing) {
  const width = plate.clientWidth, height = plate.clientHeight;
  const before = current.get(button);
  const [x, y] = point;
  if (before?.venue === venue && before.width === width && before.height === height
    && before.point[0] === x && before.point[1] === y) {
    if (destinationFacing) button.dataset.riversideFacing = destinationFacing;
    return;
  }
  before?.animation?.cancel();
  before?.facing?.cancel();
  const placed: Position = {venue, point, width, height};
  current.set(button, placed);
  button.classList.add('town-riverside-actor');
  button.classList.remove('town-riverside-walking');
  button.style.setProperty('--x', x * width / 1536 + 'px');
  button.style.setProperty('--y', y * height / 1024 + 'px');
  button.style.setProperty('--person-size', Math.max(18, width * (.018 + y / 72000)) + 'px');
  button.style.setProperty('--town-depth', String(Math.round(y)));
  const priorFacing = button.dataset.riversideFacing === 'left' ? 'left' : 'right';
  if (destinationFacing) button.dataset.riversideFacing = destinationFacing;
  if (!before || before.width !== width || before.height !== height || duration === 0
    || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const waypoints = before.venue === venue ? [] : riversideRoute(before.venue, venue);
  if (before.venue !== venue && !waypoints.length) return;
  const keyframes = riversideKeyframes([before.point, ...waypoints, point]);
  const frames = keyframes.map(frame => ({
    transform: transform(frame.point, width, height), offset: frame.offset,
    zIndex: String(Math.round(frame.point[1])),
  }));
  if (frames.length < 2) return;
  const turns = riversideFacings(keyframes, priorFacing);
  button.dataset.riversideFacing = destinationFacing ?? turns.at(-1)?.facing ?? priorFacing;
  button.classList.add('town-riverside-walking');
  const animation = button.animate(frames, {duration, easing: 'linear'});
  placed.animation = animation;
  const sprite = button.querySelector('.town-riverside-sprite');
  placed.facing = sprite?.animate(turns.map(({offset, facing}) => ({
    offset, transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)', easing: 'steps(1, end)',
  })), {duration, easing: 'linear'});
  const stop = () => {
    if (current.get(button)?.animation === animation) button.classList.remove('town-riverside-walking');
  };
  animation.onfinish = stop;
  animation.oncancel = stop;
}

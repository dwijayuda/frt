import { actorDepth, foregroundSlices, paintedPersonSize } from '../../src/painted-depth.ts';
import { environmentalLight } from '../../src/town-environment-light.ts';
import { pointAlongFrames } from '../../src/riverside-paths.ts';
import type { Point } from '../../src/riverside-paths.ts';
import type { View } from '../town-presenter/projection.ts';
import { emblem, font, frame, rect, surface, text } from './paper.ts';
import type { Emblem, Rect } from './paper.ts';
import type { Picture } from './render.ts';
import type { Images } from './layout.ts';
import { artMaps } from '../../src/town-presentation.ts';
import { inside } from '../town-presenter/contract.ts';
import riverside from '../../art/maps/production/riverside-layout.json';
import campus from '../../art/maps/production/hill-campus-layout.json';

type Part = { id: string; image: HTMLCanvasElement | HTMLImageElement; bounds: Rect; depth: number };
const prepared = new Map<string, Part[]>();
const preparedGlows = new Map<string, Part>();
let scenePreparations = 0;
const poses = { study: 0, work: 1, greet: 2, listen: 3 };
const lightFilter = {
  morning: 'brightness(1.01) saturate(1.02)',
  afternoon: 'brightness(1.015) saturate(1.13)',
  evening: 'brightness(.79) sepia(.28) saturate(1.05)',
  night: 'brightness(.53) saturate(.64) contrast(.93)',
};
const lights = new Map<string, string>();
function lightUrl(view: View) {
  if (!['evening', 'night'].includes(view.light)) return;
  const key = view.district + view.light;
  const cached = lights.get(key);
  if (cached) return cached;
  const markup = environmentalLight(view.district)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" ')
    .replace('<defs>', '<style>.town-sky-' + (view.light === 'night' ? 'dusk' : 'night') + '{display:none}</style><defs>');
  const url = 'data:image/svg+xml,' + encodeURIComponent(markup);
  lights.set(key, url);
  return url;
}

function sceneryBase(view: View, source: HTMLImageElement) {
  const key = view.plate + view.light;
  const old = prepared.get(key);
  if (old) return old;
  scenePreparations++;
  const plate = surface(1536, 1024);
  const ink = plate.getContext('2d')!;
  ink.filter = lightFilter[view.light];
  ink.drawImage(source, 0, 0, 1536, 1024);
  ink.filter = 'none';
  const parts: Part[] = [{ id: 'plate', image: plate, bounds: rect(0, 0, 1536, 1024), depth: -2 }];
  for (const slice of foregroundSlices[view.district]) {
    const xs = slice.polygon.map(point => point[0]);
    const ys = slice.polygon.map(point => point[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    const bounds = rect(x, y, Math.max(...xs) - x + 1, Math.max(...ys) - y + 1);
    const clip = surface(bounds.w, bounds.h);
    const ctx = clip.getContext('2d')!;
    ctx.beginPath();
    slice.polygon.forEach(([a, b], i) => i ? ctx.lineTo(a - x, b - y) : ctx.moveTo(a - x, b - y));
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(plate, -x, -y);
    parts.push({ id: slice.id, image: clip, bounds, depth: slice.depth });
  }
  // Two canonical districts with four calendar phases. Keep both sets so a
  // return across the river does not rerasterize the same filtered painting.
  if (prepared.size >= 8) prepared.delete(prepared.keys().next().value!);
  prepared.set(key, parts);
  return parts;
}

function scenery(view: View, images: Images) {
  const source = images(view.plate);
  if (!source) return [];
  if (view.institution) return [{ id: 'plate', image: source, bounds: rect(0, 0, 1536, 1024), depth: -2 }];
  const base = sceneryBase(view, source);
  const url = lightUrl(view);
  const light = url ? images(url) : undefined;
  if (!url || !light) return base;
  let part = preparedGlows.get(url);
  if (!part) {
    const glow = surface(960, 640);
    const ctx = glow.getContext('2d')!;
    ctx.globalAlpha = view.light === 'evening' ? .42 : 1;
    ctx.drawImage(light, 0, 0);
    part = { id: 'light', image: glow, bounds: rect(0, 0, 1536, 1024), depth: -1 };
    preparedGlows.set(url, part);
  }
  return [...base, part];
}

export function sceneCacheEvidence() {
  const parts = [...prepared.values()].flat().concat([...preparedGlows.values()]);
  return { plates: prepared.size, glows: preparedGlows.size, preparations: scenePreparations,
    bytes: parts.reduce((sum, { image }) => sum + image.width * image.height * 4, 0) };
}

export function releaseSceneCache() {
  prepared.clear();
  preparedGlows.clear();
  lights.clear();
  labels.clear();
}

export type Camera = { zoom: number; pan: Point };
export function cameraTransform(map: Rect, { zoom, pan }: Camera) {
  const s = Math.max(map.w / 1536, map.h / 1024) * zoom;
  const hiddenX = Math.max(0, 1536 * s - map.w);
  const hiddenY = Math.max(0, 1024 * s - map.h);
  const x = map.x - Math.max(0, Math.min(hiddenX, hiddenX * .5 + pan[0]));
  const y = map.y - Math.max(0, Math.min(hiddenY, hiddenY * .38 + pan[1]));
  return { s, x, y };
}

export function centerPan(map: Rect, zoom: number, point: Point): Point {
  const { s } = cameraTransform(map, { zoom, pan: [0, 0] });
  return [(point[0] - 768) * s, point[1] * s - map.h / 2 - Math.max(0, 1024 * s - map.h) * .38];
}

export function boundedPan(map: Rect, { zoom, pan }: Camera): Point {
  const { s, x, y } = cameraTransform(map, { zoom, pan });
  return [map.x - x - Math.max(0, 1536 * s - map.w) * .5,
    map.y - y - Math.max(0, 1024 * s - map.h) * .38];
}

type SceneActor = View['actors'][number];
export function actorPosition(actor: SceneActor, elapsed: number): Point {
  const motion = actor.motion;
  return motion && elapsed < motion.duration ? pointAlongFrames(motion.frames, elapsed / motion.duration) : actor.point;
}

type Hit = { id: number; bounds: Rect; point: Point; depth: number; pose: SceneActor['pose'] | 'walk'; cell: number };

function contains(polygon: readonly Point[], x: number, y: number) {
  let hit = false;
  for (let i = 0, prior = polygon.length - 1; i < polygon.length; prior = i++) {
    const [ax, ay] = polygon[i], [bx, by] = polygon[prior];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

export function pickActor(hits: readonly Hit[], district: View['district'], map: Rect, camera: Camera, x: number, y: number, interior = false) {
  if (!inside(map, x, y)) return;
  const stage = cameraTransform(map, camera);
  const point: Point = [(x - stage.x) / stage.s, (y - stage.y) / stage.s];
  return hits.find(hit => inside(hit.bounds, x, y) &&
    (interior || !foregroundSlices[district].some(mask => mask.depth > hit.depth && contains(mask.polygon, ...point))));
}

export function drawScene(view: View, map: Rect | undefined, camera: Camera, elapsed: number, images: Images, focused?: number) {
  const hits: Hit[] = [];
  const pictures: (Picture & { depth: number })[] = [];
  let moving = 0;
  if (!map) return { hits, pictures, moving };
  const { s, x, y } = cameraTransform(map, camera);
  const transform = (b: Rect) => rect(x + b.x * s, y + b.y * s, b.w * s, b.h * s);
  for (const part of scenery(view, images)) pictures.push({ ...part, bounds: transform(part.bounds) });
  if (!view.institution && (map.w >= 640 || camera.zoom > 1)) {
    const regions = view.district === 'campus' ? campus.regions : riverside.regions;
    const icons: Emblem[] = ['journal', 'activity', 'people', 'leaf', 'activity'];
    for (const region of regions) {
      const venue = artMaps[view.district].venues[region.venue];
      const name = venue.label.split(' · ')[0];
      const sign = signLabel(name === 'Coworking' ? 'Coworking Studio' : name, icons[region.venue]);
      pictures.push({ id: 'venue-' + region.venue, image: sign, depth: 1340,
        bounds: rect(x + (region.x + region.width / 2) * 1536 * s - sign.width / 4,
          Math.max(map.y + 8, y + region.y * 1024 * s - 26), sign.width / 2, sign.height / 2) });
    }
  }
  for (const actor of view.actors) {
    const motion = actor.motion;
    const walking = motion && elapsed < motion.duration;
    if (walking) moving++;
    const t = walking ? elapsed / motion.duration : 1;
    const point = actorPosition(actor, elapsed);
    const [a, b] = point;
    const facing = walking ? motion.turns.findLast(turn => turn.offset <= t)?.facing ?? actor.facing : actor.facing;
    const pose = actor.pose;
    const atlas = images(!walking && pose !== 'idle' ? actor.art.activities : actor.art.atlas);
    const frame = walking ? [1, 2, 3, 2][Math.floor(elapsed / 117.5) % 4] : pose === 'idle' ? 0 : poses[pose];
    const size = paintedPersonSize(map.w * camera.zoom, b, view.connected) / s *
      (map.w >= 640 ? 1.13 + .25 * b / 1024 : 1.06);
    const w = size * 1.13, h = size * 1.7;
    const bounds = transform(rect(a - w / 2, b - h * .972222, w, h));
    const depth = actorDepth(b);
    if (atlas) {
      pictures.push({ id: 'actor-' + actor.id, image: atlas, bounds, depth, flip: facing === 'left',
        crop: rect(atlas.width / 4 * frame, 0, atlas.width / 4, atlas.height) });
      hits.push({ id: actor.id, bounds, depth, point, pose: walking ? 'walk' : pose, cell: frame });
    } else if (!actor.art.atlas) {
      const portrait = images(actor.art.portrait);
      if (portrait) {
        pictures.push({ id: 'actor-' + actor.id, image: portrait, bounds, depth });
        hits.push({ id: actor.id, bounds, depth, point, pose: 'idle', cell: 0 });
      }
    }
    if (actor.id === view.selected || actor.id === focused) {
      const label = signLabel(actor.name, undefined, actor.id === focused);
      pictures.push({ id: `${actor.id}-resident-label`, image: label,
        bounds: rect(bounds.x + (bounds.w - label.width / 2) / 2, bounds.y - 22, label.width / 2, 21), depth: 1400 });
    }
  }
  pictures.sort((a, b) => a.depth - b.depth || a.id.localeCompare(b.id));
  hits.sort((a, b) => b.depth - a.depth || String(b.id).localeCompare(String(a.id)));
  return { hits, pictures, moving };
}

const labels = new Map<string, HTMLCanvasElement>();
function signLabel(name: string, icon?: Emblem, focus = false) {
  const key = name + (icon ?? '') + focus;
  const existing = labels.get(key);
  if (existing) return existing;
  const sample = surface(1, 1).getContext('2d')!;
  font(sample, icon ? 15 : 12, !!icon, true);
  const width = Math.ceil(sample.measureText(name).width + (icon ? 42 : 16));
  const canvas = surface(width * 2, icon ? 58 : 44);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  frame(ctx, rect(1, 1, width - 2, icon ? 27 : 20), focus, focus ? undefined : icon ? '#fff9e3' : '#fff1c8', 8);
  if (icon) emblem(ctx, icon, 8, 6, 17);
  text(ctx, name, icon ? 30 : 8, icon ? 6 : 4, icon ? 15 : 12, !!icon, true);
  if (labels.size >= 40) labels.clear();
  labels.set(key, canvas);
  return canvas;
}

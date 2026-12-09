import { actorDepth, foregroundSlices, paintedPersonSize } from '../../src/painted-depth.ts';
import { environmentalLight } from '../../src/town-environment-light.ts';
import { pointAlongFrames } from '../../src/riverside-paths.ts';
import type { Point } from '../../src/riverside-paths.ts';
import type { View } from './projection.ts';
import { colors, rect, surface, text } from './paper.ts';
import type { Rect } from './paper.ts';
import type { Picture } from './render.ts';
import type { Images } from './layout.ts';
import { artMaps } from '../../src/town-presentation.ts';
import riverside from '../../art/maps/production/riverside-layout.json';
import campus from '../../art/maps/production/hill-campus-layout.json';

type Part = { id: string; image: HTMLCanvasElement | HTMLImageElement; bounds: Rect; depth: number };
const prepared = new Map<string, Part[]>();
const poses = { study: 0, work: 1, greet: 2, listen: 3 };
const lightFilter = {
  morning: 'brightness(.99) saturate(.90) sepia(.10)',
  afternoon: 'none',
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

function scenery(view: View, images: Images) {
  const source = images(view.plate);
  if (!source) return [];
  const url = lightUrl(view);
  const light = url ? images(url) : undefined;
  const key = view.plate + view.light + !!light;
  const old = prepared.get(key);
  if (old) return old;
  const plate = surface(1536, 1024);
  const ink = plate.getContext('2d')!;
  ink.filter = lightFilter[view.light];
  ink.drawImage(source, 0, 0, 1536, 1024);
  ink.filter = 'none';
  const parts: Part[] = [{ id: 'plate', image: plate, bounds: rect(0, 0, 1536, 1024), depth: -2 }];
  if (light) {
    const glow = surface(960, 640);
    const ctx = glow.getContext('2d')!;
    ctx.globalAlpha = view.light === 'evening' ? .42 : 1;
    ctx.drawImage(light, 0, 0);
    parts.push({ id: 'light', image: glow, bounds: rect(0, 0, 1536, 1024), depth: -1 });
  }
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
  if (prepared.size >= 4) prepared.delete(prepared.keys().next().value!);
  prepared.set(key, parts);
  return parts;
}

type Camera = { zoom: number; pan: Point };
export function cameraTransform(map: Rect, { zoom, pan }: Camera) {
  const s = map.w * zoom / 1536;
  const x = map.x - Math.max(0, Math.min(map.w * (zoom - 1), (map.w * (zoom - 1)) / 2 + pan[0]));
  const y = map.y - Math.max(0, Math.min(map.h * (zoom - 1), (map.h * (zoom - 1)) / 2 + pan[1]));
  return { s, x, y };
}

export function drawScene(view: View, map: Rect | undefined, camera: Camera, elapsed: number, images: Images) {
  const hits: { id: number; bounds: Rect }[] = [];
  const pictures: (Picture & { depth: number })[] = [];
  let moving = 0;
  if (!map) return { hits, pictures, moving };
  const { s, x, y } = cameraTransform(map, camera);
  const transform = (b: Rect) => rect(x + b.x * s, y + b.y * s, b.w * s, b.h * s);
  for (const part of scenery(view, images)) pictures.push({ ...part, bounds: transform(part.bounds) });
  if (map.w >= 640 || camera.zoom > 1) {
    const regions = view.district === 'campus' ? campus.regions : riverside.regions;
    for (const region of regions) {
      const venue = artMaps[view.district].venues[region.venue];
      const sign = residentLabel(venue.label.split(' · ')[0]);
      pictures.push({ id: 'venue-' + region.venue, image: sign, depth: 1340,
        bounds: rect(x + (region.x + region.width / 2) * 1536 * s - sign.width / 4,
          y + region.y * 1024 * s - 24, sign.width / 2, 21) });
    }
  }
  const depthHits: { depth: number; id: number; bounds: Rect }[] = [];
  for (const actor of view.actors) {
    const motion = actor.motion;
    const walking = motion && elapsed < motion.duration;
    if (walking) moving++;
    const t = walking ? elapsed / motion.duration : 1;
    const [a, b] = walking ? pointAlongFrames(motion.frames, t) : actor.point;
    const facing = walking ? motion.turns.findLast(turn => turn.offset <= t)?.facing ?? actor.facing : actor.facing;
    const pose = actor.pose;
    const atlas = images(!walking && pose !== 'idle' ? actor.art.activities : actor.art.atlas);
    const frame = walking ? [1, 2, 3, 2][Math.floor(elapsed / 117.5) % 4] : pose === 'idle' ? 0 : poses[pose];
    const size = paintedPersonSize(map.w * camera.zoom, b, view.connected) / s;
    const w = size * 1.13, h = size * 1.7;
    const bounds = transform(rect(a - w / 2, b - h * .972222, w, h));
    const depth = actorDepth(b);
    if (atlas) {
      pictures.push({ id: 'actor-' + actor.id, image: atlas, bounds, depth, flip: facing === 'left',
        crop: rect(atlas.width / 4 * frame, 0, atlas.width / 4, atlas.height) });
    } else if (!actor.art.atlas) {
      const portrait = images(actor.art.portrait);
      if (portrait) pictures.push({ id: 'actor-' + actor.id, image: portrait, bounds, depth });
    }
    depthHits.push({ id: actor.id, bounds, depth });
    if (actor.id === view.selected) {
      const label = residentLabel(actor.name);
      pictures.push({ id: 'selected-label', image: label,
        bounds: rect(bounds.x + (bounds.w - label.width / 2) / 2, bounds.y - 22, label.width / 2, 21), depth: 1400 });
    }
  }
  pictures.sort((a, b) => a.depth - b.depth || a.id.localeCompare(b.id));
  hits.push(...depthHits.sort((a, b) => b.depth - a.depth || a.id - b.id));
  return { hits, pictures, moving };
}

const labels = new Map<string, HTMLCanvasElement>();
function residentLabel(name: string) {
  const existing = labels.get(name);
  if (existing) return existing;
  const sample = surface(1, 1).getContext('2d')!;
  sample.font = '700 13px "DM Sans"';
  const width = Math.ceil(sample.measureText(name).width + 18);
  const canvas = surface(width * 2, 42);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  ctx.beginPath();
  ctx.roundRect(.5, .5, width - 1, 20, 8);
  ctx.fillStyle = '#fff0bd';
  ctx.fill();
  ctx.strokeStyle = colors.muted;
  ctx.stroke();
  text(ctx, name, 9, 3, 13, false, true);
  if (labels.size >= 40) labels.clear();
  labels.set(name, canvas);
  return canvas;
}

import { backdrop, emblem, surface, wrap } from '../stage36a/paper.ts';
import type { Emblem } from '../stage36a/paper.ts';
import { rect } from '../town-presenter/contract.ts';
import type { Rect } from '../town-presenter/contract.ts';

type Ink = CanvasRenderingContext2D;
type Wash = 'ivory' | 'sage' | 'apricot' | 'lilac' | 'pressed' | 'muted';
type Shape = 'panel' | 'tab' | 'page';
export type Control<Action> = Readonly<{
  id: string; bounds: Rect; label: string; action: Action;
  icon?: Emblem; caption?: string; selected?: boolean; disabled?: boolean; tone?: Wash;
}>;
export type Interaction = { focus: string; pressed: string; hover: string };
export type Illustrations = (url: string) => HTMLImageElement | undefined;
const swatches: Record<Wash, readonly [string, string, string]> = {
  ivory: ['#fffdf5', '#f3e8d5', '#988064'],
  sage: ['#edf0c9', '#c3ce8a', '#79834b'],
  apricot: ['#fff0d4', '#eed19c', '#a57c4c'],
  lilac: ['#f7eef7', '#ded2ec', '#9883aa'],
  pressed: ['#e5eab9', '#b4c27b', '#546230'],
  muted: ['#f3ebdd', '#e8dcc8', '#a18e75'],
};
const textInk = '#342419';
const slice = 16;
const tileWidth = 80, tileHeight = 56, tileScale = 2;
const brushes = new Map<string, HTMLCanvasElement>();

export function releaseBorderBrushCache() {
  brushes.clear();
}

function borderBrush(shape: Shape, tone: Wash) {
  const key = shape + ':' + tone;
  let brush = brushes.get(key);
  if (brush) return brush;
  brush = surface(tileWidth * tileScale, tileHeight * tileScale);
  const ink = brush.getContext('2d')!;
  ink.scale(tileScale, tileScale);
  const radius = shape === 'tab' ? 15 : shape === 'page' ? 7 : 12;
  const [light, pigment, edge] = swatches[tone];

  // The center of this transparent stamp is empty. The continuous destination wash
  // supplies the paper color, so a panel never repeats a bitmap across its face.
  ink.beginPath();
  ink.roundRect(1, 1, tileWidth - 2, tileHeight - 2, radius);
  ink.strokeStyle = pigment;
  ink.lineWidth = 2;
  ink.stroke();
  ink.strokeStyle = edge;
  ink.lineWidth = .8;
  ink.stroke();
  ink.beginPath();
  ink.roundRect(3, 3, tileWidth - 6, tileHeight - 6, Math.max(3, radius - 2));
  ink.strokeStyle = light;
  ink.stroke();
  if (shape === 'page') {
    ink.beginPath();
    ink.roundRect(4.5, 4.5, tileWidth - 9, tileHeight - 9, 4);
    ink.strokeStyle = pigment;
    ink.stroke();
  }
  brushes.set(key, brush);
  return brush;
}

function nineSlice(ink: Ink, brush: HTMLCanvasElement, b: Rect) {
  const x = Math.min(slice, b.w / 2), y = Math.min(slice, b.h / 2);
  const dx = [b.x, b.x + x, b.x + b.w - x, b.x + b.w];
  const dy = [b.y, b.y + y, b.y + b.h - y, b.y + b.h];
  const sx = [0, slice, tileWidth - slice, tileWidth].map(value => value * tileScale);
  const sy = [0, slice, tileHeight - slice, tileHeight].map(value => value * tileScale);
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const w = dx[col + 1] - dx[col], h = dy[row + 1] - dy[row];
    if ((row === 1 && col === 1) || w <= 0 || h <= 0) continue;
    ink.drawImage(brush, sx[col], sy[row], sx[col + 1] - sx[col], sy[row + 1] - sy[row], dx[col], dy[row], w, h);
  }
}

export function panel(ink: Ink, b: Rect, tone: Wash = 'ivory', shape: Shape = 'panel') {
  const [light, pigment] = swatches[tone];
  const wash = ink.createLinearGradient(b.x, b.y, b.x + b.w * .58, b.y + b.h);
  wash.addColorStop(0, light);
  wash.addColorStop(.48, light);
  wash.addColorStop(1, pigment);
  ink.fillStyle = wash;
  ink.beginPath();
  ink.roundRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, shape === 'tab' ? 15 : shape === 'page' ? 7 : 12);
  ink.fill();
  nineSlice(ink, borderBrush(shape, tone), b);
}

export { backdrop, emblem };

function pen(ink: Ink, size: number, style: 'serif' | 'body' | 'bold' | 'hand', color = textInk) {
  ink.font = style === 'serif' ? `400 ${size}px "Instrument Serif", Georgia, serif` :
    style === 'hand' ? `italic 400 ${size}px "Instrument Serif", Georgia, serif` :
    `${style === 'bold' ? 700 : 400} ${size}px "DM Sans", sans-serif`;
  ink.fillStyle = color;
  ink.textBaseline = 'top';
  ink.textAlign = 'left';
}

export function letteringHeight(ink: Ink, value: string, width: number, size: number, style: 'body' | 'hand') {
  pen(ink, size, style);
  return wrap(ink, value, width).length * Math.ceil(size * 1.21);
}

export function lettering(
  ink: Ink, value: string, b: Rect, size = 14, style: 'serif' | 'body' | 'bold' | 'hand' = 'body',
  color = textInk, centered = false,
) {
  pen(ink, size, style, color);
  const step = Math.ceil(size * 1.21);
  const lines = wrap(ink, value, b.w);
  const count = Math.max(1, Math.floor(b.h / step));
  lines.slice(0, count).forEach((value, index) => {
    if (index === count - 1 && lines.length > count) {
      const chars = Array.from(value);
      while (chars.length && ink.measureText(chars.join('') + '…').width > b.w) chars.pop();
      value = chars.join('') + '…';
    }
    const offset = centered ? (b.w - ink.measureText(value).width) / 2 : 0;
    ink.fillText(value, b.x + Math.max(0, offset), b.y + index * step);
  });
}

export function controlPlate<Action>(ink: Ink, control: Control<Action>, state: Interaction, shape: Shape = 'tab') {
  const { id, bounds: b, selected, disabled } = control;
  const pressed = !disabled && state.pressed === id;
  const tone = disabled ? 'muted' : pressed ? 'pressed' : selected ? 'sage' : control.tone ?? 'ivory';
  panel(ink, b, tone, shape);
  if (!disabled && (state.focus === id || state.hover === id)) {
    const focus = state.focus === id;
    ink.strokeStyle = focus ? '#2b542b' : '#a17c45';
    ink.lineWidth = focus ? 2 : 1;
    ink.beginPath();
    ink.roundRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6, shape === 'tab' ? 12 : 9);
    ink.stroke();
  }
  return pressed ? 1 : 0;
}

export function button<Action>(ink: Ink, control: Control<Action>, state: Interaction) {
  const { bounds: b, icon, caption, label, disabled } = control;
  const dy = controlPlate(ink, control, state);
  const title = caption ?? label;
  if (icon && !title) {
    emblem(ink, icon, b.x + (b.w - 22) / 2, b.y + (b.h - 22) / 2 + dy, 22);
    return;
  }
  pen(ink, 13, 'bold');
  const labelWidth = ink.measureText(title).width;
  const gap = icon ? 22 : 0;
  const width = Math.min(b.w - 12, labelWidth + gap);
  const x = b.x + (b.w - width) / 2;
  if (icon) emblem(ink, icon, x, b.y + (b.h - 18) / 2 + dy, 18);
  lettering(ink, title, rect(x + gap, b.y + (b.h - 16) / 2 + dy, width - gap + .5, 17),
    13, 'bold', disabled ? '#655848' : textInk);
}

export function dialogPanel(ink: Ink, viewport: Rect, width: number, height: number) {
  ink.fillStyle = '#32261d77';
  ink.fillRect(viewport.x, viewport.y, viewport.w, viewport.h);
  const w = Math.min(viewport.w - 18, width);
  const b = rect(viewport.x + (viewport.w - w) / 2, viewport.y + Math.max(3, (viewport.h - height) / 2), w, height);
  panel(ink, b, 'ivory', 'page');
  return b;
}

export function listWindow(total: number, count: number, offset: number) {
  const limit = Math.max(0, total - count);
  const start = Math.max(0, Math.min(limit, offset));
  return { start, end: Math.min(total, start + count), canRetreat: start > 0, canAdvance: start < limit };
}

export function picture(ink: Ink, image: HTMLImageElement | undefined, b: Rect, cover = true, radius = 10, crop?: Rect) {
  if (!image) return;
  const source = crop ?? rect(0, 0, image.naturalWidth, image.naturalHeight);
  const scale = (cover ? Math.max : Math.min)(b.w / source.w, b.h / source.h);
  const width = source.w * scale, height = source.h * scale;
  ink.save();
  ink.beginPath();
  ink.roundRect(b.x, b.y, b.w, b.h, radius);
  ink.clip();
  ink.drawImage(image, source.x, source.y, source.w, source.h, b.x + (b.w - width) / 2, b.y + (b.h - height) / 2, width, height);
  ink.restore();
}

export function divider(ink: Ink, x: number, y: number, width: number, color = '#b79c735e') {
  ink.strokeStyle = color;
  ink.lineWidth = 1;
  ink.beginPath();
  ink.moveTo(x, y + .5);
  ink.lineTo(x + width, y + .5);
  ink.stroke();
}

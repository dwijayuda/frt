import type { Rect } from '../town-presenter/contract.ts';
export type { Rect } from '../town-presenter/contract.ts';
export { inside, rect } from '../town-presenter/contract.ts';
export type Ink = CanvasRenderingContext2D;
export const colors = { ink: '#2d241b', muted: '#584b3e', paper: '#faf5e9', edge: '#c9b99d', sage: '#dce2ad' };

export function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// One continuous sheet. Its independent decorative seed never touches the world.
let sheet: HTMLCanvasElement | undefined;
export function releasePaperCache() {
  sheet = undefined;
}

function paper() {
  if (sheet) return sheet;
  const width = 960, height = 700;
  sheet = surface(width, height);
  const ink = sheet.getContext('2d')!;
  const pixels = ink.createImageData(width, height);
  let seed = 124319;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = ((seed >>> 24) - 128) / 44;
    const wash = 2.5 * Math.sin(x / 275 + y / 312) + 2 * Math.cos(y / 150 - x / 410);
    const i = (y * width + x) * 4;
    pixels.data[i] = 249 + grain + wash;
    pixels.data[i + 1] = 243 + grain + wash * 1.6;
    pixels.data[i + 2] = 230 + grain + wash * 1.9;
    pixels.data[i + 3] = 255;
  }
  ink.putImageData(pixels, 0, 0);
  return sheet;
}

export function backdrop(ctx: Ink, w: number, h: number) {
  ctx.drawImage(paper(), 0, 0, w, h);
}

export function frame(ctx: Ink, b: Rect, active = false, tint?: string, radius = 11) {
  if (b.w <= 1 || b.h <= 1) return;
  const wash = ctx.createLinearGradient(b.x, b.y, b.x + b.w * .65, b.y + b.h);
  wash.addColorStop(0, tint ?? (active ? '#e7eac6' : '#fffdf6e8'));
  wash.addColorStop(1, active && !tint ? '#cdd693' : '#f7edde90');
  ctx.beginPath();
  ctx.roundRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1, radius);
  ctx.fillStyle = wash;
  ctx.fill();
  ctx.strokeStyle = active ? '#9da76b' : colors.edge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function font(ctx: Ink, size: number, serif = false, bold = false) {
  ctx.font = serif ? `700 ${size}px Georgia, "Times New Roman", serif` :
    `${bold ? 700 : 400} ${size}px "DM Sans", sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillStyle = colors.ink;
}

export function text(ctx: Ink, value: string, x: number, y: number, size = 14, serif = false, bold = false) {
  font(ctx, size, serif, bold);
  ctx.fillText(value, x, y);
}

export function wrap(ctx: Ink, value: string, width: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of value.split(/\s+/)) {
    const next = line ? line + ' ' + word : word;
    if (ctx.measureText(next).width <= width) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word;
      if (ctx.measureText(line).width > width) {
        let part = '';
        for (const letter of Array.from(line)) {
          if (part && ctx.measureText(part + letter).width > width) {
            lines.push(part);
            part = '';
          }
          part += letter;
        }
        line = part;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function paragraph(ctx: Ink, value: string, b: Rect, size = 14, serif = false, bold = false) {
  font(ctx, size, serif, bold);
  const lines = wrap(ctx, value, b.w);
  const step = Math.ceil(size * 1.26);
  const count = Math.max(1, Math.floor(b.h / step));
  lines.slice(0, count).forEach((line, i) => {
    if (i === count - 1 && lines.length > count) {
      while (line && ctx.measureText(line + '…').width > b.w) line = line.slice(0, -1);
      line += '…';
    }
    ctx.fillText(line, b.x, b.y + i * step);
  });
}

export type Emblem = 'town' | 'residents' | 'events' | 'journal' | 'replay' | 'leaf' | 'play' | 'pause' | 'step' |
  'sun' | 'moon' | 'pin' | 'search' | 'clock' | 'menu' | 'talk' | 'activity' | 'people' | 'heart' | 'network';
export function emblem(ctx: Ink, name: Emblem, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = '#5f4936';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const area = (fill: string, points: number[][]) => {
    ctx.beginPath();
    points.forEach(([a,b], i) => i ? ctx.lineTo(a,b) : ctx.moveTo(a,b));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  const dot = (fill: string, a: number, b: number, radius: number) => {
    ctx.beginPath();
    ctx.arc(a, b, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  if (name === 'town') {
    dot('#a6b77d', 18, 11, 5);
    area('#e4c178', [[3,11],[17,11],[17,21],[3,21]]);
    area('#bf8369', [[1,12],[10,4],[19,12]]);
    area('#ad8f65', [[8,21],[8,15],[12,15],[12,21]]);
  } else if (name === 'sun' || name === 'moon') {
    dot(name === 'sun' ? '#f5cd64' : '#bdabd5',12,12,4.5);
    if (name === 'sun') {
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4, a = Math.cos(angle), b = Math.sin(angle);
        ctx.beginPath(); ctx.moveTo(12 + 7*a, 12 + 7*b); ctx.lineTo(12 + 10*a, 12 + 10*b); ctx.stroke();
      }
    } else dot('#f8eddb',15,9,3);
  } else if (name === 'pin') {
    area('#f0c66f', [[12,22],[5,13],[5,8],[8,4],[15,4],[19,8],[19,13]]);
    dot('#fff6df',12,10,2.5);
  } else if (name === 'clock' || name === 'search' || name === 'menu') {
    if (name === 'clock') {
      dot('#fffaf0',12,12,8);
      ctx.beginPath(); ctx.moveTo(12,7); ctx.lineTo(12,12); ctx.lineTo(16,14); ctx.stroke();
    } else if (name === 'search') {
      dot('#ece8cf',10,10,6);
      ctx.beginPath(); ctx.moveTo(15,15); ctx.lineTo(21,21); ctx.stroke();
    } else {
      for (const y of [7,12,17]) { ctx.beginPath(); ctx.moveTo(4,y); ctx.lineTo(20,y); ctx.stroke(); }
    }
  } else if (name === 'talk') {
    area('#f1e0e8',[[3,6],[21,6],[21,16],[11,16],[6,20],[6,16],[3,16]]);
    for (const x of [7,12,17]) dot('#9b6f82',x,11,.6);
  } else if (name === 'activity') {
    area('#d7e6db',[[5,5],[19,5],[19,16],[5,16]]);
    area('#e6d1a9',[[5,16],[19,16],[22,20],[2,20]]);
  } else if (name === 'heart') {
    area('#f1c5bc',[[12,20],[3,11],[3,7],[7,4],[12,8],[17,4],[21,7],[21,11]]);
  } else if (name === 'network') {
    ctx.beginPath();
    ctx.moveTo(4,18); ctx.lineTo(12,6); ctx.lineTo(20,18);
    ctx.stroke();
    dot('#efcc87',12,6,3); dot('#c4ce96',4,18,3); dot('#d2b9d8',20,18,3);
  } else if (name === 'people') {
    dot('#f0bf93',7,8,3); dot('#e7ac87',17,8,3);
    area('#dae0b1',[[1,20],[2,15],[7,12],[12,15],[12,20]]);
    area('#d3bfda',[[12,20],[12,15],[17,12],[22,15],[23,20]]);
  } else if (name === 'residents') {
    dot('#dca87e', 15, 8, 4);
    dot('#efd698', 8, 10, 4);
    area('#a8b282', [[2,21],[3,17],[8,14],[12,17],[13,21]]);
    area('#c7a5a6', [[14,21],[14,16],[16,13],[21,16],[22,21]]);
  } else if (name === 'events') {
    area('#deb17f', [[4,5],[20,5],[20,21],[4,21]]);
    area('#fff3d2', [[6,10],[18,10],[18,18],[6,18]]);
    dot('#acbb83', 10, 14, 1);
    dot('#b97b6b', 15, 14, 1);
  } else if (name === 'journal') {
    area('#d4b6c4', [[2,6],[9,6],[12,9],[15,6],[22,6],[22,19],[15,19],[12,21],[9,19],[2,19]]);
    area('#fff1cf', [[4,8],[9,8],[12,10],[15,8],[20,8],[20,17],[15,17],[12,19],[9,17],[4,17]]);
  } else if (name === 'replay') {
    area('#b7c59a', [[3,7],[8,7],[10,10],[21,10],[21,21],[3,21]]);
    area('#eed29a', [[5,4],[17,4],[17,16],[5,16]]);
  } else if (name === 'leaf') {
    area('#a2aa6c', [[3,19],[5,11],[10,8],[11,14],[16,5],[22,3],[20,10],[15,15],[18,16],[12,20]]);
  } else if (name === 'play' || name === 'step') {
    area('#637643', [[7,4],[17,12],[7,20]]);
    if (name === 'step') area('#c89c66', [[18,5],[20,5],[20,19],[18,19]]);
  } else {
    area('#637643', [[6,5],[9,5],[9,19],[6,19]]);
    area('#637643', [[15,5],[18,5],[18,19],[15,19]]);
  }
  ctx.restore();
}

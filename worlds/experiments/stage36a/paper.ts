export type Rect = { x: number; y: number; w: number; h: number };
export type Ink = CanvasRenderingContext2D;
export const colors = { ink: '#302e23', muted: '#574d3c', paper: '#fbf3df', edge: '#b7a480', sage: '#dfe6bf' };
export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
export const inside = (b: Rect, x: number, y: number) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h;

export function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Original procedural paper and stained edges. A fixed decorative pattern
// keeps composition independent of both render time and simulation draws.
const samples = new Map<string, HTMLCanvasElement>();
function paper(active: boolean, framed: boolean) {
  const key = String(active) + framed;
  const existing = samples.get(key);
  if (existing) return existing;
  const canvas = surface(112, 112);
  const draw = canvas.getContext('2d')!;
  if (framed) {
    draw.beginPath();
    draw.roundRect(1, 1, 110, 110, 13);
    draw.clip();
  }
  draw.fillStyle = active ? '#e5eacb' : colors.paper;
  draw.fillRect(0, 0, 112, 112);
  for (let i = 0; i < 620; i++) {
    const x = (i * 73 + (i * i % 997)) % 112;
    const y = (i * 61 + (i * i % 719)) % 112;
    draw.fillStyle = i % 3 ? 'rgba(147,108,62,.14)' : 'rgba(255,255,255,.42)';
    draw.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
  }
  for (let i = 0; i < 13; i++) {
    const x = (i * 37) % 110;
    const y = (i * 59) % 110;
    const gradient = draw.createRadialGradient(x, y, 1, x, y, 18 + i * 2);
    gradient.addColorStop(0, active ? '#73934433' : '#bf954526');
    gradient.addColorStop(1, '#bf954500');
    draw.fillStyle = gradient;
    draw.fillRect(0, 0, 112, 112);
  }
  if (framed) {
    draw.strokeStyle = active ? '#7b8a53' : colors.edge;
    draw.lineWidth = 2;
    draw.stroke();
  }
  samples.set(key, canvas);
  return canvas;
}

export function backdrop(ctx: Ink, w: number, h: number) {
  ctx.fillStyle = ctx.createPattern(paper(false, false), 'repeat')!;
  ctx.fillRect(0, 0, w, h);
}

export function frame(ctx: Ink, b: Rect, active = false) {
  const border = Math.min(14, b.w / 2, b.h / 2);
  const s = [0, 14, 98, 112];
  const x = [b.x, b.x + border, b.x + b.w - border, b.x + b.w];
  const y = [b.y, b.y + border, b.y + b.h - border, b.y + b.h];
  const image = paper(active, true);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const w = x[i + 1] - x[i], h = y[j + 1] - y[j];
    if (w <= 0 || h <= 0) continue;
    if (i === 1 && j === 1) {
      ctx.fillStyle = ctx.createPattern(paper(active, false), 'repeat')!;
      ctx.fillRect(x[i], y[j], w, h);
    } else {
      ctx.drawImage(image, s[i], s[j], s[i + 1] - s[i], s[j + 1] - s[j], x[i], y[j], w, h);
    }
  }
}

export function font(ctx: Ink, size: number, serif = false, bold = false) {
  ctx.font = serif ? `${size}px "Instrument Serif", Georgia, serif` :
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

export type Emblem = 'town' | 'residents' | 'events' | 'journal' | 'replay' | 'leaf' | 'play' | 'pause' | 'step';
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

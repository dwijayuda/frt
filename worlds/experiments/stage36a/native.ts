import type { OpenRenderer } from './render.ts';

export const openRenderer: OpenRenderer = async canvas => {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw Error('Canvas 2D unavailable');
  let width = 0, height = 0, dpr = 1;
  return {
    resize(w, h, scale) {
      width = w;
      height = h;
      dpr = scale;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    },
    draw({ map, pictures, chrome }) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (map) {
        ctx.fillStyle = '#dfd0ac';
        ctx.fillRect(map.x, map.y, map.w, map.h);
        ctx.save();
        ctx.beginPath();
        ctx.rect(map.x, map.y, map.w, map.h);
        ctx.clip();
        for (const { image, bounds: b, crop, flip } of pictures) {
          if (flip) {
            ctx.save();
            ctx.translate(2 * b.x + b.w, 0);
            ctx.scale(-1, 1);
          }
          if (crop) ctx.drawImage(image, crop.x, crop.y, crop.w, crop.h, b.x, b.y, b.w, b.h);
          else ctx.drawImage(image, b.x, b.y, b.w, b.h);
          if (flip) ctx.restore();
        }
        ctx.restore();
      }
      ctx.drawImage(chrome, 0, 0, width, height);
    },
    dispose() {},
  };
};

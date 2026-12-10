import 'pixi.js/unsafe-eval';
import { Container, Graphics, Rectangle, Sprite, Texture, WebGLRenderer } from 'pixi.js';
import type { Frame, OpenRenderer, Picture } from './render.ts';

export const openRenderer: OpenRenderer = async canvas => {
  const renderer = new WebGLRenderer();
  await renderer.init({ canvas, antialias: true, autoDensity: false, background: '#dfd0ac', clearBeforeRender: true });
  const root = new Container();
  const stage = new Container();
  const mask = new Graphics();
  stage.mask = mask;
  const chrome = new Sprite();
  root.addChild(stage, mask, chrome);
  const sprites = new Map<string, Sprite>();
  const textures = new Map<Picture['image'], Map<string, Texture>>();
  let layout: Frame['map'];
  let chromeImage: HTMLCanvasElement | undefined;
  let width = 0, height = 0;

  function texture(image: Picture['image'], crop?: Picture['crop']) {
    let frames = textures.get(image);
    if (!frames) {
      frames = new Map([['image', Texture.from(image, true)]]);
      textures.set(image, frames);
    }
    const base = frames.get('image')!;
    if (!crop) return base;
    const key = [crop.x, crop.y, crop.w, crop.h].join(',');
    let result = frames.get(key);
    if (!result) {
      result = new Texture({ source: base.source, frame: new Rectangle(crop.x, crop.y, crop.w, crop.h) });
      frames.set(key, result);
    }
    return result;
  }

  function free(image: Picture['image']) {
    const frames = textures.get(image);
    if (!frames) return;
    for (const [key, frame] of frames) if (key !== 'image') frame.destroy();
    frames.get('image')?.destroy(true);
    textures.delete(image);
  }

  return {
    resize(w, h, dpr) {
      width = w;
      height = h;
      renderer.resize(w, h, dpr);
    },
    draw({ map, pictures, chrome: newChrome }) {
      if (layout !== map) {
        layout = map;
        mask.clear();
        if (map) mask.rect(map.x, map.y, map.w, map.h).fill(0xffffff);
      }
      const current = new Set(pictures.map(picture => picture.id));
      for (const [id, sprite] of sprites) if (!current.has(id)) {
        sprite.destroy();
        sprites.delete(id);
      }
      pictures.forEach(({ id, image, bounds, crop, flip }, index) => {
        const asset = texture(image, crop);
        let sprite = sprites.get(id);
        if (!sprite) {
          sprite = new Sprite(asset);
          sprites.set(id, sprite);
          stage.addChild(sprite);
        }
        if (stage.getChildAt(index) !== sprite) stage.setChildIndex(sprite, index);
        sprite.texture = asset;
        sprite.scale.set(Math.abs(sprite.scale.x), Math.abs(sprite.scale.y));
        sprite.width = bounds.w;
        sprite.height = bounds.h;
        if (flip) sprite.scale.x *= -1;
        sprite.position.set(bounds.x + (flip ? bounds.w : 0), bounds.y);
      });
      if (chromeImage !== newChrome) {
        const prior = chromeImage;
        chromeImage = newChrome;
        chrome.texture = texture(newChrome);
        if (prior) free(prior);
      }
      chrome.width = width;
      chrome.height = height;
      const live = new Set(pictures.map(picture => picture.image));
      live.add(newChrome);
      // Keep a small warm pool through animation and district swaps.
      if (textures.size > 96) for (const source of textures.keys()) if (!live.has(source)) free(source);
      renderer.render(root);
    },
    dispose() {
      root.destroy({ children: true });
      for (const source of textures.keys()) free(source);
      renderer.destroy();
    },
  };
};

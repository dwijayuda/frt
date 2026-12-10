import type { Rect } from '../town-presenter/contract.ts';

export type Picture = {
  id: string;
  image: HTMLImageElement | HTMLCanvasElement;
  bounds: Rect;
  crop?: Rect;
  flip?: boolean;
};

export type Frame = { map?: Rect; pictures: Picture[]; chrome: HTMLCanvasElement; chromeChanged?: boolean };
export interface Renderer {
  resize(width: number, height: number, dpr: number): void;
  draw(frame: Frame): void;
  dispose(): void;
}

export type OpenRenderer = (canvas: HTMLCanvasElement) => Promise<Renderer>;

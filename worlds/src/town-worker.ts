import {experiment} from './town.ts';
import type {Config} from './town.ts';

self.onmessage = ({data}: MessageEvent<{config: Config; rival: Partial<Config>; seeds: number[]; horizon: number}>) => {
  self.postMessage(experiment(data.config, data.rival, data.seeds, data.horizon));
};

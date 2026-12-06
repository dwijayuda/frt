import {experiment} from './town.ts';
import type {Config, TownModel} from './town.ts';

self.onmessage = ({data}: MessageEvent<{
  config: Config; rival: Partial<Config>; seeds: number[]; horizon: number; model: TownModel;
}>) => {
  self.postMessage(experiment(data.config, data.rival, data.seeds, data.horizon, data.model));
};

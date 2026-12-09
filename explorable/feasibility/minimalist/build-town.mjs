// Build a review-only Town adapter bundle using already pinned Vite.
import {build} from '../../../worlds/node_modules/vite/dist/node/index.js';
import {resolve} from 'node:path';
const root=resolve('explorable/feasibility/minimalist');
await build({root,configFile:false,base:'./',build:{outDir:resolve('e1rm-review/town-preview'),emptyOutDir:true,rollupOptions:{input:resolve(root,'town.html')}}});

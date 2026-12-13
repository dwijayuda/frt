import {rows} from '../src/features/research/atlas/c01-model.ts';
for (const row of rows()) console.log([row.agent,row.h,row.own,row.cell.join('|'),row.mutual,row.knowsMutual,row.knowsNotMutual].join(','));

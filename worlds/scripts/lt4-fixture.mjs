import {projectCases,projectProfiles,motiveRows} from '../src/features/research/atlas/lt4-model.ts';
if(process.argv[2]==='projects'){
  for(const {label,windows} of projectCases)console.log(label+','+projectProfiles(windows).join('|'));
}else if(process.argv[2]==='concern'){
  for(const row of motiveRows())console.log(row);
}else throw Error('Expected projects or concern');

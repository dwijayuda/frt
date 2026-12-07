import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
for(const [name,expected] of [
 ['riverside','936198961f874b36b1e217b14aa65cf1d135b7332634dcf046f4cc9746b271b7'],
 ['hill-campus','b5bd4d6c6891211da0f75f25b5c448381785a646201dfaaffd47c231f2171298']
]){
 const file=new URL('../art/maps/production/'+name+'.webp',import.meta.url);
 let bytes;
 try{bytes=await readFile(file);}catch(e){if(e.code!=='ENOENT'||name==='hill-campus')throw e;console.log(name+' artwork not installed; labeled venue preview remains available.');continue;}
 if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Unexpected '+name+' asset bytes; review and update provenance before replacing.');
 console.log(name+' artwork verified.');
}

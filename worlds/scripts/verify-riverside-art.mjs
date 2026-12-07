import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const file=new URL('../art/maps/production/riverside.webp',import.meta.url);
let bytes;
try{bytes=await readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;console.log('Riverside artwork not installed; labeled venue preview remains available.');process.exit(0);}
const expected='936198961f874b36b1e217b14aa65cf1d135b7332634dcf046f4cc9746b271b7';
if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Unexpected Riverside asset bytes; review and update provenance before replacing.');
console.log('Riverside artwork verified.');

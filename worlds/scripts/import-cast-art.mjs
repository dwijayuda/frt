// Import an extracted archive (not a ZIP directly). Trusted manifests come from
// the current checkout, never from the incoming archive. No overwrite or auto-commit.
import {readFileSync,existsSync,mkdirSync,copyFileSync,constants,realpathSync,lstatSync,readdirSync} from 'node:fs';
import {join,resolve,dirname,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const characterRoot=fileURLToPath(new URL('../art/characters/',import.meta.url));
export function manifests(root=characterRoot){
 return readdirSync(root).filter(n=>/^stage1-batch-\d\d\.json$/.test(n)).sort().map(n=>JSON.parse(readFileSync(join(root,n),'utf8')));
}
export function checkBytes(data,a){
 if(data.length<33||data.toString('hex',0,8)!=='89504e470d0a1a0a'||data.toString('ascii',12,16)!=='IHDR'||
    data.readUInt32BE(16)!==a.width||data.readUInt32BE(20)!==a.height||data[25]!==6||
    createHash('sha256').update(data).digest('hex')!==a.sha256)
   throw Error('Asset hash, RGBA PNG or dimensions mismatch: '+a.file);
}
function safePath(root,name){
 if(!/^(production|source)\/[a-z0-9-]+\.png$/.test(name))throw Error('Invalid manifest path: '+name);
 const p=resolve(root,name),r=relative(resolve(root),p);
 if(r==='..'||r.startsWith('..'+sep)||isAbsolute(r))throw Error('Unsafe asset path: '+name);
 // Refuse existing symlink components (including dangling symlinks).
 for(const path of [root,dirname(p),p]){
   let st;try{st=lstatSync(path)}catch(e){if(e.code!=='ENOENT')throw e;}
   if(st?.isSymbolicLink())throw Error('Refusing symlink: '+path);
 }
 return p;
}
export function audit(root=characterRoot){
 const result=[];let prior=true;
 for(const m of manifests(root)){
  const assets=m.assets.map(a=>({a,path:safePath(root,a.file)}));
  const present=assets.filter(x=>existsSync(x.path));
  if(present.length&&present.length!==assets.length)throw Error('Partial batch: '+m.version);
  if(present.length&&!prior)throw Error('Missing prerequisite batch for '+m.version);
  for(const x of present)checkBytes(readFileSync(x.path),x.a);
  const installed=present.length===assets.length;
  prior=prior&&installed;result.push({version:m.version,installed,files:present.length,required:assets.length});
 }
 return result;
}
export function importAssets(extracted,root=characterRoot,{dryRun=false}={}){
 const source=realpathSync(resolve(extracted,'worlds/art/characters'));
 const planned=[];let prior=true;const seen=new Set();
 // Validate EVERY candidate and existing file before writing anything.
 for(const m of manifests(root)){
  let available=0;
  for(const a of m.assets){
   if(seen.has(a.file))throw Error('Duplicate manifest asset '+a.file);seen.add(a.file);
   const dest=safePath(root,a.file),src=safePath(source,a.file);
   const have=existsSync(dest),incoming=existsSync(src);
   if(have)checkBytes(readFileSync(dest),a);
   if(incoming)checkBytes(readFileSync(src),a);
   if(have||incoming)available++;
   if(!have&&incoming)planned.push({src,dest,file:a.file});
  }
  if(available&&available!==m.assets.length)throw Error('Incomplete incoming batch '+m.version);
  if(available&&!prior)throw Error('Missing prerequisite batch for '+m.version);
  prior=prior&&available===m.assets.length;
 }
 if(!dryRun)for(const x of planned){mkdirSync(dirname(x.dest),{recursive:true});copyFileSync(x.src,x.dest,constants.COPYFILE_EXCL);}
 return planned.map(x=>x.file);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  if(process.argv[2]==='--audit'){
   console.log(JSON.stringify(audit(),null,2));
  }else{
   const args=process.argv.slice(2),source=args.find(a=>a!=='--dry-run');
   if(!source)throw Error('Usage: node scripts/import-cast-art.mjs <extracted-root> [--dry-run] | --audit');
   const planned=importAssets(source,characterRoot,{dryRun:args.includes('--dry-run')});
   console.log(JSON.stringify({dryRun:args.includes('--dry-run'),newFiles:planned},null,2));
   if(!args.includes('--dry-run'))console.log(JSON.stringify(audit(),null,2));
  }
 }catch(e){console.error(e.message);process.exitCode=1;}
}

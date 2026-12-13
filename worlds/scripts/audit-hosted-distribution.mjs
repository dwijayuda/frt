import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,extname} from 'node:path';
import {HOSTED_LIMIT_BYTES,WEBP_EXPERIMENT_LIMIT_BYTES,ACCEPTED_HOSTED_BASELINE_BYTES,DEFER_OPTIMIZATION} from './stage35b-budgets.mjs';
import {CAST_ART_REVISED,CAST_ART_VERSIONS,castArtFiles} from '../src/town-cast.ts';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const canonicalDir='.generated/canonical-dist';
const candidateDir='dist';
const codec=process.env.FRT_CHARACTER_WEBP==='1'?'webp':process.env.FRT_CHARACTER_PNG==='1'?'png':undefined;
assert.ok(codec,'Select derivative codec');
const manifest=JSON.parse(await readFile('.generated/character-'+codec+'/manifest.json','utf8'));
const latest=new Set(castArtFiles(CAST_ART_REVISED));
const all=new Set(CAST_ART_VERSIONS.flatMap(castArtFiles));
assert.equal(latest.size,96);
assert.equal(all.size,140);
assert.equal(manifest.assets.length,140);
assert.deepEqual(new Set(manifest.assets.map(row=>row.source)),all);

async function tree(root,relative=''){
  const result=[];
  const entries=await readdir(join(root,relative),{withFileTypes:true});
  for(const entry of entries){
    const path=join(relative,entry.name);
    if(entry.isDirectory())result.push(...await tree(root,path));
    else if(entry.isFile()&&path!=='fieldwork.html'){
      const bytes=await readFile(join(root,path));
      result.push({path:path.replaceAll('\\','/'),bytes:bytes.length,sha256:sha(bytes)});
    }
    else if(!entry.isFile())throw Error('Unexpected non-file in distribution: '+path);
  }
  return result.sort((a,b)=>a.path.localeCompare(b.path));
}
function summarize(files,derivative){
  const byExtension={},groups=new Map();
  for(const file of files){
    const ext=extname(file.path)||'(none)';
    byExtension[ext]=(byExtension[ext]??0)+file.bytes;
    if(!groups.has(file.sha256))groups.set(file.sha256,[]);
    groups.get(file.sha256).push(file);
  }
  const matches=new Set();
  let latestBytes=0,historicalOnlyBytes=0;
  for(const row of manifest.assets){
    const name=derivative?row.derivative:row.source;
    const stem='assets/'+name.slice(0,name.lastIndexOf('.'))+'-';
    const hash=derivative?row.derivative_sha256:row.source_sha256;
    const expectedBytes=derivative?row.derivative_bytes:row.source_bytes;
    const found=files.filter(file=>file.path.startsWith(stem)&&file.path.endsWith(extname(name))&&file.sha256===hash);
    assert.equal(found.length,1,row.source);
    assert.equal(found[0].bytes,expectedBytes,row.source);
    assert.ok(!matches.has(found[0].path),row.source);
    matches.add(found[0].path);
    if(latest.has(row.source))latestBytes+=expectedBytes;
    else historicalOnlyBytes+=expectedBytes;
  }
  return {files:files.length,totalBytes:files.reduce((n,f)=>n+f.bytes,0),
    byExtension,characterFiles:matches.size,latestFiles:latest.size,
    historicalOnlyFiles:all.size-latest.size,latestBytes,historicalOnlyBytes,
    identicalFileGroups:[...groups.values()].filter(rows=>rows.length>1).map(rows=>rows.map(r=>r.path)),
    potentialExactDedupBytes:[...groups.values()].reduce((n,rows)=>n+rows[0].bytes*(rows.length-1),0)};
}
const canonical=summarize(await tree(canonicalDir),false);
const candidate=summarize(await tree(candidateDir),true);
assert.equal(canonical.characterFiles,candidate.characterFiles);
const smallerThanCanonical=candidate.totalBytes<canonical.totalBytes;
const targetBytes=codec==='webp'?WEBP_EXPERIMENT_LIMIT_BYTES:HOSTED_LIMIT_BYTES;
const targetMet=candidate.totalBytes<targetBytes;
const acceptedBaselineMet=candidate.totalBytes<ACCEPTED_HOSTED_BASELINE_BYTES;
console.log(JSON.stringify({codec,canonical,candidate,savedBytes:canonical.totalBytes-candidate.totalBytes,
  targetBytes,targetMet,smallerThanCanonical,originalResearchTargetBytes:WEBP_EXPERIMENT_LIMIT_BYTES,
  originalResearchTargetMet:candidate.totalBytes<WEBP_EXPERIMENT_LIMIT_BYTES,
  acceptedBaselineBytes:ACCEPTED_HOSTED_BASELINE_BYTES,acceptedBaselineMet,
  hostedSizeMode:DEFER_OPTIMIZATION?'report-only':'strict',
  note:'Complete hosted trees; historical assets retained. Offline file excluded from both.'},null,2));
if (DEFER_OPTIMIZATION) {
  if (!targetMet || !acceptedBaselineMet || !smallerThanCanonical) console.warn('Living Town feature development: quantitative size target missed; release optimization remains open.');
} else {
  assert.ok(smallerThanCanonical,'Expected a smaller distribution');
  assert.ok(targetMet,'Complete hosted distribution exceeds its budget');
  assert.ok(acceptedBaselineMet,'Regression against accepted hosted build');
}

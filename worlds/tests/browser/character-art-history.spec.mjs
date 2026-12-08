import {test,expect} from '@playwright/test';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {residentCast,CAST_VERSION,CAST_ART_VERSIONS,CAST_ART_REVISED,castAppearance,castArtFilename,castArtFiles} from '../../src/town-cast.ts';
import {createTown,defaults,CURATED_MODEL,replayTown,townRecord} from '../../src/town.ts';

const codec=process.env.FRT_CHARACTER_PNG==='1'?'png':process.env.FRT_CHARACTER_WEBP==='1'?'webp':undefined;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
const assetPattern=/-(portrait|walk|activities)(-r\d+)?-[^/]+\.(png|webp)$/;

test('all fourteen historical art versions resolve exact assets and preserve canonical replay bytes',async({page,browserName},testInfo)=>{
  test.skip(!codec,'Derivative build only');
  test.setTimeout(180_000);
  const manifest=JSON.parse(await readFile('.generated/character-'+codec+'/manifest.json','utf8'));
  const files=await readdir('dist/assets');
  const emitted=new Map();
  for(const entry of manifest.assets){
    const stem=entry.derivative.replace(/\.(png|webp)$/,'-');
    const names=files.filter(file=>file.startsWith(stem)&&file.endsWith('.'+codec));
    const matches=[];
    for(const file of names)if(hash(await readFile(join('dist/assets',file)))===entry.derivative_sha256)matches.push(file);
    expect(matches,entry.source).toHaveLength(1);
    emitted.set(entry.source,matches[0]);
  }
  expect(emitted.size).toBe(140);
  await page.goto('./#town/research');
  const results=[];
  const requests=[];
  page.on('request',request=>{
    const path=new URL(request.url()).pathname;
    if(assetPattern.test(path))requests.push(path.split('/').at(-1));
  });
  const load=async version=>{
    const config={...defaults,castArtVersion:version};
    const record={...JSON.parse(townRecord(createTown(config,CURATED_MODEL))),tick:42};
    const source=JSON.stringify(record);
    await page.getByLabel('Import town replay').setInputFiles({name:'version.json',mimeType:'application/json',buffer:Buffer.from(source)});
    await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
    await nav(page,'Town').click();
    await expect(page.locator('[data-town-agent]')).toHaveCount(32);
    const actual=await page.locator('[data-town-agent]').evaluateAll(actors=>actors.map(actor=>{
      const img=actor.querySelector('img');
      const sprite=actor.querySelector('.town-riverside-sprite');
      const file=url=>new URL(url,document.baseURI).pathname.split('/').at(-1);
      const css=kind=>{const value=sprite.style.getPropertyValue(kind).trim();return file(value.slice(4,-1).replace(/^['"]|['"]$/g,''));};
      return {id:Number(actor.dataset.townAgent),name:actor.getAttribute('aria-label'),
        design:actor.dataset.castDesign,pending:actor.dataset.artPending,
        portrait:img.src.startsWith('data:')?'token':file(img.src),
        walk:sprite?css('--atlas'):null,activities:sprite?css('--activities'):null};
    }));
    for(const row of actual){
      const profile=residentCast[row.id],design=castAppearance(row.id,version);
      expect(row.name).toBe(profile.name);
      expect(row.design).toBe(design??profile.key);
      expect(row.pending).toBe(design?'false':'true');
      if(design){
        for(const kind of ['portrait','walk','activities'])
          expect(row[kind],version+' '+profile.name+' '+kind).toBe(emitted.get(castArtFilename(design,kind,version)));
      }else expect(row.portrait).toBe('token');
    }
    await nav(page,'Research Desk').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
    const replay=await readFile(await download.path(),'utf8');
    expect(replay).toBe(townRecord(replayTown(source)));
    return {version,residents:actual.length,illustrated:actual.filter(row=>row.pending==='false').length,
      mappedFiles:castArtFiles(version).length,replaySha256:hash(replay)};
  };
  // Newest first; subsequent iterations exercise every pinned legacy version.
  for(const version of [...CAST_ART_VERSIONS].reverse())results.push(await load(version));
  const latest=new Set(castArtFiles(CAST_ART_REVISED));
  const historicalOnly=[...emitted].filter(([source])=>!latest.has(source)).map(([,file])=>file);
  expect(historicalOnly).toHaveLength(44);
  const report={browserName,codec,versions:results,historicalOnlyCount:historicalOnly.length,
    historicalFilesRequested:historicalOnly.filter(file=>requests.includes(file)).length,
    note:'Request counts across all imports are descriptive; initial legacy v3 route and browser caching can affect them.'};
  console.log('STAGE35B_HISTORICAL_ART '+JSON.stringify(report));
  await writeFile(testInfo.outputPath('reference-review-historical-art.json'),JSON.stringify(report,null,2)+'\n');
});

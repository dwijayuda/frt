import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog, entryFor, hasLesson, searchAtlas} from '../src/features/research/atlas/catalog.ts';
import {model, observe, project, rows} from '../src/features/research/atlas/c01-model.ts';
import {resolveRoute} from '../src/app-routing.ts';

const filter = {query:'',namespace:'all',topic:'',availability:'all'};
test('Atlas snapshot preserves the two source namespaces, names, flags, aliases and explicit launch boundary', () => {
  const source = JSON.parse(readFileSync(new URL('../../research/PHENOMENA-REGISTRY.json', import.meta.url),'utf8'));
  const intake = readFileSync(new URL('../../docs/living-town-2/CATALOG.md',import.meta.url),'utf8');
  const escaped = s => s.replace(/\|/g,'\\|').replace(/\n/g,' ');
  const expectedRows = intake.split('\n').filter(l=>/^\| (PHE:|RQ:)/.test(l));
  assert.equal(catalog.length,455);
  assert.equal(new Set(catalog.map(e=>e.id)).size,455);
  assert.equal(expectedRows.length,455);
  assert.equal(catalog.filter(e=>e.id.startsWith('PHE:')).length,332);
  assert.equal(catalog.filter(e=>e.id.startsWith('RQ:')).length,123);
  for(const row of source.records){
    const e=entryFor('PHE:'+row.id);
    assert.ok(e,row.id);
    assert.equal(e.title,row.name);
    assert.deepEqual(e.aliases,row.aliases??[]);
    assert.deepEqual(e.topics,(row.domains??[row.domain]).map(k=>source.domains[k]));
    assert.equal(e.summary,row.definition??'');
    assert.equal(e.scope,row.coverageScope??'');
    assert.equal(e.status,row.status??'');
    assert.equal(e.flags,['mathematicallyVerified','computationallyImplemented','interactivelyDemonstrated'].map(k=>row.coverage[k]===true?'Y':'–').join('/'));
  }
  for(const e of catalog){
    assert.ok(expectedRows.some(l=>l.startsWith('| '+e.id+' | '+escaped(e.title)+' | '+escaped(e.source==='phenomena'?e.flags:e.status)+' | ')),e.id);
  }
  assert.deepEqual(searchAtlas({...filter,availability:'lesson'}).map(e=>e.id).sort(),['PHE:D01','RQ:K01']);
  assert.equal(searchAtlas({...filter,availability:'research'}).length,453);
  assert.equal(hasLesson('PHE:C01'),false); // friends-to-lovers is not the C01 lesson ID
  assert.equal(hasLesson('RQ:D01'),false);
  assert.equal(hasLesson('D01'),false);
  assert.ok(searchAtlas({...filter,namespace:'PHE',query:'romantic attraction'}).some(e=>e.id==='PHE:A01'));
  assert.deepEqual(searchAtlas({...filter,query:'RQ:K01'}).map(e=>e.id),['RQ:K01']);
  assert.equal(searchAtlas({...filter,query:'unregistered-xyz999'}).length,0);
  assert.deepEqual(resolveRoute('#atlas/PHE:D01'),{page:'atlas',detail:'PHE:D01'});
});
test('C01 observation cells reject omniscient, malformed and wrong-bit alternatives', () => {
  // All six actual rows are independently compared to executed Lean in the existing science lane.
  assert.deepEqual(project('Alex',observe('Alex',0)),project('Alex',observe('Alex',1)));
  assert.deepEqual(project('Mira',observe('Mira',0)),project('Mira',observe('Mira',2)));
  const view=project('Alex',true);
  assert.deepEqual(view.possible.map(w=>w.id),[0,1]);
  assert.equal(view.knowsMutual,false);assert.equal(view.knowsNotMutual,false);
  assert.ok(!('h' in view)&&!('actual' in view));
  assert.equal(project('Alex',false).knowsNotMutual,true);
  assert.equal(project('Mira',false).knowsNotMutual,true);
  assert.notDeepEqual(rows(),rows().map(r=>({...r,cell:[r.h],knowsMutual:r.mutual,knowsNotMutual:!r.mutual})));
  const wrong=model.map(w=>({...w}));wrong[1].Mira=true;
  assert.notDeepEqual(rows(),rows(wrong));
  assert.throws(()=>project('Alex',false,model.map(w=>({...w,Alex:true}))),/Contradictory/);
  assert.throws(()=>observe('Alex',3));
});

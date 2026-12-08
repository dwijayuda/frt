import test from 'node:test';
import assert from 'node:assert/strict';
import {createGeography, homePlace, move, publicLocation} from '../src/town-geography.ts';
import {resolveObserverScene, sceneRegistry, townObserverScene} from '../src/town-scene-registry.ts';

test('stable place IDs can resolve to a new scene independently of district or venue indexes',()=>{
  const gallery={id:'fixture-gallery',artworkVersion:'test-watercolor-2',placeIds:['fixture:front-door','fixture:reading-room']};
  const registry=sceneRegistry([gallery]);
  const geography=createGeography();
  const scope=id=>gallery.placeIds.includes(id)?'public':undefined;
  geography.positions[0].at='fixture:reading-room';
  const before=JSON.stringify(geography);
  assert.deepEqual(resolveObserverScene(geography,0,registry,scope),{kind:'scene',scene:gallery});
  assert.deepEqual(resolveObserverScene(geography,0,sceneRegistry([]),scope),{kind:'off-map'});
  assert.deepEqual(resolveObserverScene(geography,0,registry,()=>undefined),{kind:'unavailable'});
  assert.equal(JSON.stringify(geography),before);
  assert.throws(()=>sceneRegistry([gallery,{...gallery,id:'competing-view'}]),/Ambiguous scene/);
});

test('following waits for actual arrival and cannot resolve a home or Online App to a scene',()=>{
  const geography=createGeography();
  const accidentalHomeAsset={id:'private-fixture',artworkVersion:'test',placeIds:[homePlace(0)]};
  assert.deepEqual(resolveObserverScene(geography,0,sceneRegistry([accidentalHomeAsset]),()=> 'private'),{kind:'private'});
  assert.deepEqual(townObserverScene(geography,0),{kind:'private'});
  assert.equal(publicLocation(geography,0),'Home (private context)');
  geography.positions[0].online=true;
  assert.deepEqual(townObserverScene(geography,0),{kind:'online'});
  assert.equal(publicLocation(geography,0),'Online App');
  const visit={destination:'campus:0',venue:0,activity:'Studying'};
  move(geography,0,visit,1);
  assert.deepEqual(townObserverScene(geography,0),{kind:'travel'});
  move(geography,0,visit,2);
  assert.equal(townObserverScene(geography,0).scene.id,'campus');
  geography.positions[0].at='campus:hub';
  assert.deepEqual(townObserverScene(geography,0),{kind:'off-map'});
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {artMaps, mapStyles, isMapStyle, portraitKey, venuePositions} from '../src/town-presentation.ts';
import {createTown, advanceTown, townRecord} from '../src/town.ts';

test('presentation maps preserve seven logical venues and non-physical contexts',()=>{
  for(const map of Object.values(artMaps)){
    assert.equal(map.venues.length,7);
    assert.ok(map.venues.slice(0,5).every(x=>x.asset));
    assert.equal(map.venues[5].asset,null);
    assert.equal(map.venues[6].asset,null);
  }
  assert.ok(mapStyles.every(isMapStyle));
  assert.equal(isMapStyle('other'),false);
});
test('positions are stable, bounded for normal room dimensions and handle empty rooms',()=>{
  for(const width of [80,120,240]) for(const count of [0,1,10,32,40]){
    const p=venuePositions(count,width,174,65);
    assert.equal(p.length,count);
    assert.deepEqual(p,venuePositions(count,width,174,65));
    assert.ok(p.every(x=>x.x>=0&&x.x<=width&&x.y>=65&&x.y<=174&&x.size>=16&&x.size<=29));
  }
});
test('art selections and presentation calculations cannot mutate a seeded model',()=>{
  let a=createTown(),b=createTown();
  for(let tick=0;tick<32;tick++){
    a=advanceTown(a);
    for(const map of Object.values(artMaps)) for(const person of a.people){
      assert.ok(map.venues[person.venue]); portraitKey(person.id);
      venuePositions(3,120,174,65);
    }
    b=advanceTown(b);
    assert.equal(townRecord(a),townRecord(b));
    assert.deepEqual(a,b);
  }
});

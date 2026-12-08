import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {replayTown, townRecord} from '../src/town.ts';

// Saved Stage 3 records at 128 slots with seed 73 and three interventions.
// The hashes were computed from complete state on approved commit 9abf5b7.
const fixtures = [
  {record:{"model":"frt-town-v1","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}]},
    worldSha256:'aa2dfc860658298f1e9f932705aaa7d1be4615948316e8eac755ee4b3bef2f50'},
  {record:{"model":"frt-town-v2","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}]},
    worldSha256:'60311755a1d12c8439aac6ea750e6d002a8a41d25339106177ff427f003c6368'},
  {record:{"model":"frt-town-v3","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}]},
    worldSha256:'f63a68676e48a165a95fe6ded81bedf8d95c28ebdcb99ee5ada9b13989339db9'},
  {record:{"model":"frt-town-v4","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}]},
    worldSha256:'35d93a53e9f69ee02041b9c9401fd994d400b10bd5973ac02717feaa2d1dc234'},
  {record:{"model":"frt-town-v5","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}]},
    worldSha256:'34415a0a1b9f3209f4abf77a0e30927393f2de876a8a4784f563e57f4bc2e4c2'},
  {record:{"model":"frt-town-curated-v1","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}],"castVersion":"riverside-adults-v1","artVersion":"riverside-adults-art-v1-preview"},
    worldSha256:'74193c98da893c514a8efe2a9a693b4726e2c68f8540e798c09d9c4f3f5f9124'},
  {record:{"model":"frt-town-connected-v1","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true,"castArtVersion":"riverside-adults-art-v14-preview"},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}],"castVersion":"riverside-adults-v1","artVersion":"riverside-adults-art-v14-preview","geographyVersion":"riverside-campus-network-v1"},
    worldSha256:'6663f1255d1dcec230729c864010c248ae9261becd8bafa3350e47681215bfa7'},
  {record:{"model":"frt-town-calendar-v1","config":{"seed":73,"population":32,"policy":"mixed","access":"open","adaptation":true,"castArtVersion":"riverside-adults-art-v14-preview"},"tick":128,"interventions":[{"at":3,"agent":0,"kind":"encourage","trait":"education"},{"at":36,"agent":0,"kind":"opportunity","venue":3},{"at":99,"agent":0,"kind":"set","trait":"education"}],"castVersion":"riverside-adults-v1","artVersion":"riverside-adults-art-v14-preview","geographyVersion":"riverside-campus-network-v1","calendarVersion":"town-gregorian-2028-v1","scheduleChanges":[]},
    worldSha256:'9a47af83fa708b3f26db3c116f0d445c81df2b43ffbb151a922a3879bfa172bc'}
];

for(const {record,worldSha256} of fixtures){
  test(`accepted ${record.model} record still reconstructs the same world`,()=>{
    const source=JSON.stringify(record);
    const world=replayTown(source);
    assert.equal(townRecord(world),source);
    assert.equal(createHash('sha256').update(JSON.stringify(world)).digest('hex'),worldSha256);
  });
}

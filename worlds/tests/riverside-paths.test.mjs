import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {riversideEdges, riversideFacings, riversideKeyframes, riversideNodes, riversidePosition, riversideRoute}
  from '../src/riverside-paths.ts';

test('every physical venue pair uses the authored street edges and the cafe crosses the bridge', () => {
  const edges = riversideEdges.map(([a, b]) => [riversideNodes[a], riversideNodes[b]]);
  for (let from = 0; from < 5; from++) {
    for (let to = 0; to < 5; to++) {
      const route = riversideRoute(from, to);
      assert.deepEqual(route[0], riversidePosition(from, 0, 1));
      assert.deepEqual(route.at(-1), riversidePosition(to, 0, 1));
      assert.equal(new Set(route).size, route.length);
      assert.equal(route.includes(riversideNodes.bridgeCrown), (from === 4) !== (to === 4));
      for (let i = 1; i < route.length; i++) {
        assert.ok(edges.some(([a, b]) =>
          (a === route[i - 1] && b === route[i]) || (b === route[i - 1] && a === route[i])));
      }
    }
  }
  for (const offsite of [-1, 5, 6, 7]) {
    assert.deepEqual(riversideRoute(0, offsite), []);
    assert.deepEqual(riversideRoute(offsite, 0), []);
  }
});

test('keyframe time follows walking distance and ignores repeated waypoints', () => {
  assert.deepEqual(riversideKeyframes([[0, 0], [0, 0], [3, 4], [3, 4], [3, 14]]), [
    {point: [0, 0], offset: 0}, {point: [3, 4], offset: 1/3}, {point: [3, 14], offset: 1},
  ]);
});

test('a resident faces each leg of a route and does not pivot on a vertical stretch', () => {
  const frames = riversideKeyframes([[0, 0], [4, 0], [4, 3], [1, 3]]);
  assert.deepEqual(riversideFacings(frames, 'left'), [
    {offset: 0, facing: 'right'}, {offset: 0.4, facing: 'right'},
    {offset: 0.7, facing: 'left'}, {offset: 1, facing: 'left'},
  ]);
});

test('resident sources and runtime assets have the declared bytes, dimensions and RGBA format', async () => {
  const directory = new URL('../art/characters/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('manifest.json', directory), 'utf8'));
  assert.equal(new Set(manifest.roster).size, 8);
  for (const id of manifest.roster) {
    assert.ok(manifest.assets.some(a => a.id === id + '.walk' && a.width === 384 && a.height === 144));
    assert.ok(manifest.assets.some(a => a.id === id + '.portrait' && a.width === 128 && a.height === 128));
  }
  for (const {file, width, height, sha256} of manifest.assets) {
    const bytes = await readFile(new URL(file, directory));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG', file);
    assert.equal(bytes.readUInt32BE(16), width, file);
    assert.equal(bytes.readUInt32BE(20), height, file);
    assert.equal(bytes[25], 6, file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, file);
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import * as a from '../dist/index.js';
test('データ取得関数 railSections はデータパッケージだけで公開する', () => {
  assert.equal('railSections' in a, false);
});
test('clip a crossing segment', () => {
  const sections = [
    {
      line: 'a',
      operator: 'b',
      coordinates: [
        [-2, 0],
        [2, 0],
      ],
    },
  ];
  assert.deepEqual(
    a.railGeoJSON({ sections, bounds: [-1, -1, 1, 1] }).features[0].geometry
      .coordinates,
    [
      [-1, 0],
      [1, 0],
    ],
  );
});
test('XML safety', () => {
  const svg = a.renderRailMap({
    bounds: [0, 0, 1, 1],
    sections: [],
    title: '<a>',
    markers: [{ lat: 0, lng: 0, label: '<script>' }],
  });
  assert.ok(svg.includes('&lt;script&gt;'));
  assert.ok(!svg.includes('<a>'));
  assert.throws(() => a.renderRailMap({ sections: [] }));
});
test('real tracks and filters', () => {
  assert.ok(
    a.railGeoJSON({ bounds: [139.55, 35.69, 139.59, 35.71], line: '中央線' })
      .features.length,
  );
  assert.throws(() => a.renderRailMap({ bounds: [1, 1, 0, 2] }));
});

test('color restrictions', () => {
  const sections = [
    {
      line: 'a',
      operator: 'b',
      coordinates: [
        [0, 0],
        [1, 1],
      ],
    },
  ];
  assert.throws(() =>
    a.renderRailMap({ sections, color: 'url(https://example.org)' }),
  );
  assert.ok(
    a.renderRailMap({ sections, color: () => '#00ff00' }).includes('#00ff00'),
  );
});

const clipToBox = coordinates => a.railGeoJSON({
  bounds: [0,0,2,2], sections: [{line:'X',operator:'Y',coordinates}],
}).features.map(f=>f.geometry.coordinates);

test('ignore point contacts and preserve paths along an edge', () => {
  assert.deepEqual(clipToBox([[-1,1],[1,-1]]), []);
  assert.deepEqual(clipToBox([[0,0],[0,0],[0,2],[0,3]]), [[[0,0],[0,2]]]);
  assert.deepEqual(clipToBox([[-1,2],[3,2]]), [[[0,2],[2,2]]]);
});
test('a path leaving and re-entering the viewport produces separate lines', () => {
  assert.deepEqual(clipToBox([[1,1],[3,1],[3,2],[1,2]]), [
    [[1,1],[2,1]], [[2,2],[1,2]],
  ]);
});
test('reject incomplete or invalid custom sections', () => {
  assert.throws(()=>clipToBox([[0,0]]),RangeError);
  assert.throws(()=>clipToBox([[0,0],[NaN,2]]),RangeError);
});

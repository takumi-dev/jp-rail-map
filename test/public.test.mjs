import assert from 'node:assert/strict';
import test from 'node:test';
import * as a from '../dist/index.js';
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

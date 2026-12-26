# jp-rail-map

Export Japanese railway lines within a bounding box as SVG or GeoJSON for a location guide or map overlay. Works offline in TypeScript without an API key.

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## Example · Highlight the Yamanote Line on a map of Tokyo

Filter the Tokyo map to 山手線, then clear the line name to see nearby lines again.

Check the section count after filtering a line. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="地図の線路区間 · jp-rail-map">

## Quick start

The standalone HTML demo works offline. A standalone preview archive includes the data. For a regular local build, pass both tarballs as shown below. After publication npm resolves `@takumi_dev/jp-rail-data` automatically.

```sh
npm install /path/to/jp-rail-map-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
```

Draw the Yamanote Line and mark Tokyo Station. To show the result in a browser, add `<img id="map" alt="Yamanote Line and Tokyo Station">`.

```ts
import { renderRailMap } from 'jp-rail-map';

const svg = renderRailMap({
  bounds: [139.61, 35.595, 139.85, 35.76],
  line: '山手線',
  color: '#448929',
  markers: [{ label: '東京駅', lat: 35.6812, lng: 139.7671 }],
});
if (typeof document !== 'undefined') {
  const map = document.querySelector<HTMLImageElement>('#map');
  if (map) map.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
console.log(svg.includes('東京駅')); // => true
```

## Map the nearest line

`railSections()` returns the bundled sections, each with `operator`, `line` and `coordinates` in longitude, latitude order. The example uses one synthetic section.

Reuse the index returned by `createRailIndex`. Its `nearestRailways(lat, lng, options)` method returns the closest projected points (`lat`, `lng`), distance in meters (`distanceMeters`) and zero-based `sectionIndex` and `segmentIndex` within the input. No matches within `radiusMeters` yield an empty array.

Pass the nearest section to `railGeoJSON` for a map overlay. Pass the same `sections` and `bounds` to `renderRailMap` to produce SVG.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { createRailIndex, railGeoJSON, type RailSection } from 'jp-rail-map';

const sections: RailSection[] = [
  { operator: 'Demo', line: 'X', coordinates: [[139, 35], [140, 35]] },
];
const index = createRailIndex(sections);
const [hit] = index.nearestRailways(35, 139.5, { radiusMeters: 50 });
const map = railGeoJSON({
  sections: hit ? [sections[hit.sectionIndex]] : [],
  bounds: [139.4, 34.9, 139.6, 35.1],
});
console.log(map.features[0]?.geometry.type, map.features[0]?.properties.line); // => LineString X
```

## Options

`railGeoJSON` returns a FeatureCollection of clipped LineStrings. `renderRailMap` fits a geographic SVG. Filter by `line`, `operator`, `where`, or inject `sections`. Use `color` (hex, named color or a callback), `strokeWidth`, `width`, `height`, `padding`, `title` and `markers` to style the output.

## Scope and accuracy

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only. Bounds are [west, south, east, north].

Uses local equirectangular projection. This is a geographic map. Stops, train services, transfers and journey order are not inferred. For smaller SVG output pass bounds. Empty selections require explicit bounds.

## Development

Before the initial release, run `npm pack` in the data repository and seed the npm cache with `npm cache add /path/to/takumi_dev-jp-rail-data-0.1.0.tgz` before running the following commands.

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.

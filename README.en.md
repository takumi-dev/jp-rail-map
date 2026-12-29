# jp-rail-map

Export Japanese railway lines within a bounding box as SVG or GeoJSON for a location guide or map overlay. Works offline in TypeScript without an API key.

[日本語](README.md) · [Demo](https://takumi-dev.github.io/jp-rail-map/) · [Example](example/main.ts) · [Data](NOTICE.md)

## What you can build

- **Highlight a line.** Export track sections in the current map bounds as GeoJSON and emphasize the selected line.
- **Draw a venue map.** Render nearby lines and station markers as an SVG for an event page or handout.
- **Show stores along a line.** Add labeled store markers so readers can compare their positions relative to the tracks.

## Example · Highlight the Yamanote Line on a map of Tokyo

Filter the Tokyo map to 山手線, then clear the line name to see nearby lines again.

Check the section count after filtering a line. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="地図の線路区間 · jp-rail-map">

## Quick start

Open [the live demo](https://takumi-dev.github.io/jp-rail-map/) in a browser. The downloaded repository's `docs/index.html` also supports offline SVG rendering. npm installs `jp-rail-data` automatically with this package.

```sh
npm install jp-rail-map
```

If direct npm access is unavailable, you can alternatively install the exact shared data and library tarballs from GitHub Releases:

```sh
npm install https://github.com/takumi-dev/jp-rail-data/releases/download/v0.2.1/jp-rail-data-0.2.1.tgz https://github.com/takumi-dev/jp-rail-map/releases/download/v0.1.0/jp-rail-map-0.1.0.tgz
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

## Google Maps and Leaflet

Pass the `railGeoJSON()` output directly to their GeoJSON layers. Geometry uses longitude, latitude; bounds are west, south, east, north.

```js
import { railGeoJSON } from 'jp-rail-map';
const tracks = railGeoJSON({ bounds: [139.61,35.595,139.85,35.76], line: '山手線' });
// Google Maps JavaScript API: existing google.maps.Map
map.data.addGeoJson(tracks);
map.data.setStyle({ strokeColor: '#448929', strokeWeight: 4 });
```

[Google Maps example](https://takumi-dev.github.io/jp-rail-map/maps/google-maps.html) loads the provider only after you supply your own restricted browser API key and click. Usage follows your Maps API billing and terms.

```js
import L from 'leaflet';
import { railGeoJSON } from 'jp-rail-map';
const map = L.map('map').setView([35.68,139.76], 12);
const tracks = railGeoJSON({ bounds: [139.61,35.595,139.85,35.76], line: '山手線' });
const overlay = L.geoJSON(tracks, { style: { color:'#448929', weight:4 } }).addTo(map);
if (overlay.getBounds().isValid()) map.fitBounds(overlay.getBounds());
```

[Leaflet example](https://takumi-dev.github.io/jp-rail-map/maps/leaflet.html) loads Leaflet and attributed OpenStreetMap tiles on demand. Geometry generation itself is offline and does not require a map API key.

## Result structure

`renderRailMap()` returns an SVG string starting with `<svg`. For a map layer, `railGeoJSON()` returns `{ type: "FeatureCollection", features: [...] }`. If no tracks match the bounds and filters, `features` is empty.

| Field of `features[i]` | Type or value | Meaning |
| --- | --- | --- |
| `type` | `"Feature"` | One contiguous piece of track. A section can split if it leaves and reenters the bounds |
| `properties.operator` | `string` | Railway operator |
| `properties.line` | `string` | Line name |
| `geometry.type` | `"LineString"` | Track polyline |
| `geometry.coordinates` | `number[][]` | Ordered `[longitude, latitude]` pairs in degrees |

The next example clips a synthetic line X to the requested bounds. Its `map` has the following structure.

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {"operator": "Demo", "line": "X"},
      "geometry": {"type": "LineString", "coordinates": [[139.4, 35], [139.6, 35]]}
    }
  ]
}
```

## Map the nearest line

Each custom section contains `operator`, `line` and `coordinates` in longitude, latitude order. The example uses one synthetic section.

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

For all track coordinates, import `railSections()` from `jp-rail-data`. See the [jp-rail-data usage example](https://github.com/takumi-dev/jp-rail-data/blob/main/README.en.md#usage).

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only. Bounds are [west, south, east, north].

Uses local equirectangular projection. This is a geographic map. Stops, train services, transfers and journey order are not inferred. For smaller SVG output pass bounds. Empty selections require explicit bounds.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.

The main demo also has a live Leaflet map. Select a region, line and color; then click the map button to overlay the same GeoJSON. External map resources are loaded only after the user clicks, and the offline SVG remains available.

For prototyping, Google documents a no-cost [Maps Demo Key](https://developers.google.com/maps/documentation/javascript/get-api-key); for production, use your own restricted API key. Follow the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) for the visible map tiles.

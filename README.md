# jp-rail-map

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

Export Japanese railway geometry to SVG and GeoJSON. TypeScript, offline, no runtime dependencies or API keys.

## Quick start

Open docs/index.html directly in a browser. For a local install, run npm ci and npm pack in the repository, then install the archive from your application.

```sh
npm install /path/to/jp-rail-map-0.1.0.tgz
```

```ts
import { renderRailMap } from 'jp-rail-map';

const svg = renderRailMap({
  bounds: [139.52, 35.67, 139.62, 35.73],
  markers: [{ label: '三鷹', lat: 35.70269, lng: 139.56064 }],
});
console.log(svg.slice(0, 140));
```

## Options

`railGeoJSON` returns a FeatureCollection of clipped LineStrings. `renderRailMap` fits a geographic SVG. Filter by `line`, `operator`, `where`, or inject `sections`. Use `color` (hex, named color or a callback), `strokeWidth`, `width`, `height`, `padding`, `title` and `markers` to style the output.

## Scope and accuracy

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only. Bounds are [west, south, east, north].

Uses local equirectangular projection. This is a geographic map. Stops, train services, transfers and journey order are not inferred. For smaller SVG output pass bounds. Empty selections require explicit bounds.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.

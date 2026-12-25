import {
  accepts,
  railSections,
  type RailFilter,
  type RailSection,
  type Position,
} from './rail.js';
import {
  scale,
  checkBounds,
  positive,
  checkPoint,
  type BBox,
  type Point,
} from './geo.js';
export interface MapOptions extends RailFilter {
  bounds?: BBox;
  sections?: readonly RailSection[];
}
export interface RenderOptions extends MapOptions {
  width?: number;
  height?: number;
  padding?: number;
  strokeWidth?: number;
  color?: string | ((s: RailSection) => string);
  title?: string;
  markers?: readonly (Point & { label: string })[];
}
// Clip segments instead of discarding sections with both endpoints outside.
function clip(
  a: Position,
  b: Position,
  [w, s, e, n]: BBox,
): [Position, Position] | null {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  let low = 0,
    high = 1;
  for (const [p, q] of [
    [-dx, a[0] - w],
    [dx, e - a[0]],
    [-dy, a[1] - s],
    [dy, n - a[1]],
  ]) {
    if (!p) {
      if (q < 0) return null;
      continue;
    }
    if (p < 0) low = Math.max(low, q / p);
    else high = Math.min(high, q / p);
    if (low > high) return null;
  }
  return [
    low === 0 ? a : [a[0] + low * dx, a[1] + low * dy],
    high === 1 ? b : [a[0] + high * dx, a[1] + high * dy],
  ];
}
function visible(o: MapOptions) {
  const result: RailSection[] = [];
  if (o.bounds) checkBounds(o.bounds);
  for (const section of o.sections ?? railSections()) {
    if (!accepts(section, o)) continue;
    const c = section.coordinates;
    if (!o.bounds) {
      result.push(section);
      continue;
    }
    let part: Position[] = [];
    for (let i = 1; i < c.length; i++) {
      const pair = clip(c[i - 1], c[i], o.bounds);
      if (!pair) continue;
      const [a, b] = pair,
        last = part.at(-1);
      if (!last || last[0] !== a[0] || last[1] !== a[1]) {
        part = [a];
        result.push({ ...section, coordinates: part });
      }
      part.push(b);
    }
  }
  return result;
}
export function railGeoJSON(options: MapOptions = {}) {
  return {
    type: 'FeatureCollection' as const,
    features: visible(options).map(({ operator, line, coordinates }) => ({
      type: 'Feature' as const,
      properties: { operator, line },
      geometry: {
        type: 'LineString' as const,
        coordinates: coordinates.map(([x, y]) => [x, y]),
      },
    })),
  };
}
function escapeXML(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
export function renderRailMap(o: RenderOptions = {}) {
  const width = positive(o.width ?? 800),
    height = positive(o.height ?? 450),
    pad = positive(o.padding ?? 20, true),
    stroke = positive(o.strokeWidth ?? 2);
  if (pad * 2 >= Math.min(width, height))
    throw new RangeError('Excessive padding');
  const items = visible(o);
  let [w, s, e, n] = o.bounds ?? [Infinity, Infinity, -Infinity, -Infinity];
  if (!o.bounds) {
    for (const { coordinates } of items)
      for (const [x, y] of coordinates) {
        w = Math.min(w, x);
        s = Math.min(s, y);
        e = Math.max(e, x);
        n = Math.max(n, y);
      }
    if (!Number.isFinite(w))
      throw new RangeError('No geometry to fit. Supply bounds.');
  }
  const cos = scale((s + n) / 2),
    zoom = Math.min(
      (width - 2 * pad) / Math.max(1e-8, (e - w) * cos),
      (height - 2 * pad) / Math.max(1e-8, n - s),
    );
  const px = (x: number) =>
    (width / 2 + (x - (w + e) / 2) * cos * zoom).toFixed(2);
  const py = (y: number) => (height / 2 - (y - (s + n) / 2) * zoom).toFixed(2);
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ' +
    width +
    ' ' +
    height +
    '"><title>' +
    escapeXML(o.title ?? 'Railways') +
    '</title><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
    stroke +
    '">';
  for (const item of items) {
    const color =
      typeof o.color === 'function' ? o.color(item) : (o.color ?? '#087e83');
    if (!/^(?:#[a-f0-9]{3,8}|[a-z]+)$/i.test(color))
      throw new TypeError('Use hex or named colors');
    svg +=
      '<path stroke="' +
      color +
      '" d="M' +
      item.coordinates.map(([x, y]) => px(x) + ' ' + py(y)).join('L') +
      '"><title>' +
      escapeXML(item.operator + ' ' + item.line) +
      '</title></path>';
  }
  svg += '</g>';
  for (const m of o.markers ?? []) {
    checkPoint(m);
    if (m.lng < w || m.lng > e || m.lat < s || m.lat > n) continue;
    svg +=
      '<g transform="translate(' +
      px(m.lng) +
      ' ' +
      py(m.lat) +
      ')"><circle r="5" fill="white" stroke="black"/><text x="8" y="-7" font-size="14">' +
      escapeXML(m.label) +
      '</text></g>';
  }
  return svg + '</svg>';
}

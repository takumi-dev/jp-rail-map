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
console.log(svg.includes('東京駅'));

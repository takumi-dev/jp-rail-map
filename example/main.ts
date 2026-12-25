import { renderRailMap } from 'jp-rail-map';

const svg = renderRailMap({
  bounds: [139.52, 35.67, 139.62, 35.73],
  markers: [{ label: '三鷹', lat: 35.70269, lng: 139.56064 }],
});
console.log(svg.slice(0, 140));

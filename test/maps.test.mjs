import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { railGeoJSON } from '../dist/index.js';
const ctx = vm.createContext({
 document: {createElement(){return {};}},
 fetch(){throw Error('Network not allowed');}
});
for(const n of ['rail-map.js','map-layers.js'])vm.runInContext(readFileSync(new URL('../docs/maps/'+n,import.meta.url),'utf8'),ctx);
const options={bounds:[139.61,35.595,139.85,35.76],line:'山手線'};
const expected=railGeoJSON(options);
test('map example generated runtime matches the real package GeoJSON',()=>{
 assert.ok(expected.features.length>0);
 assert.equal(JSON.stringify(ctx.JpRailMapExample.railGeoJSON(options)),JSON.stringify(expected));
 for(const f of expected.features){assert.equal(f.geometry.type,'LineString');assert.equal(f.properties.line,'山手線');for(const [lng,lat] of f.geometry.coordinates){assert.ok(lng>=139.61&&lng<=139.85&&lat>=35.595&&lat<=35.76);}}
});
test('Google Maps Data.addGeoJson receives real longitude-latitude data',()=>{
 const map={}; const mockLayer={addGeoJson(data){assert.equal(JSON.stringify(data),JSON.stringify(expected));},setStyle(style){assert.equal(style.strokeColor,'#448929');}};
 class Data {constructor(o){assert.equal(o.map,map); return mockLayer;}}
 assert.equal(ctx.RailMapExamples.googleLayer(map,{Data}),mockLayer);
});
test('Leaflet L.geoJSON receives real longitude-latitude data and escaped labels',()=>{
 const map={},layer={addTo(m){assert.equal(m,map);return this;}};
 const L={geoJSON(data,opts){assert.equal(JSON.stringify(data),JSON.stringify(expected));const f=data.features[0];opts.onEachFeature(f,{bindTooltip(label){assert.equal(label.textContent,f.properties.operator+' '+f.properties.line);}});assert.equal(opts.style.color,'#448929');return layer;}};
 assert.equal(ctx.RailMapExamples.leafletLayer(map,L),layer);
});

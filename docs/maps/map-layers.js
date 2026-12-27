(() => {
  'use strict';
  const options = Object.freeze({bounds:[139.61,35.595,139.85,35.76],line:'山手線'});
  function googleLayer(map, maps, selection=options) {
    const geoJSON = JpRailMapExample.railGeoJSON(selection);
    const layer = new maps.Data({ map });
    layer.addGeoJson(geoJSON);
    layer.setStyle({strokeColor:'#448929',strokeWeight:4,strokeOpacity:0.9});
    return layer;
  }
  function leafletLayer(map, L, selection=options) {
    const geoJSON = JpRailMapExample.railGeoJSON(selection);
    return L.geoJSON(geoJSON, {
      style:{color:'#448929',weight:4,opacity:0.9},
      onEachFeature: (feature,layer)=>{
        const label = document.createElement('span');
        label.textContent = feature.properties.operator + ' ' + feature.properties.line;
        layer.bindTooltip(label);
      }
    }).addTo(map);
  }
  globalThis.RailMapExamples = Object.freeze({googleLayer,leafletLayer});
})();

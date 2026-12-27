// Generate an offline railGeoJSON runtime for the Google Maps and Leaflet examples.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = p => readFileSync(p, 'utf8');
const { version } = JSON.parse(read('package.json'));
const modules = JSON.parse(read('tool/modules.json'));
const entry = new URL(import.meta.resolve('@takumi_dev/jp-rail-data'));
const code = modules.map(name => {
  const module = name === 'rail-data' ? read(new URL('./snapshot.js', entry)) + '\n' + read(entry) : read('dist/' + name + '.js');
  const stripped = module
    .replace(/^import .*$/gm, '').replace(/^export \{.*$/gm, '')
    .replace(/^export (const|function|class) /gm, '$1 ');
  if (/^(?:import|export)\s/m.test(stripped)) throw Error('Unsupported module syntax in ' + name);
  return stripped;
}).join('\n');
const header = '/*! jp-rail-map v' + version + '\n' +
  (read('LICENSE') + '\n' + read('NOTICE.md')).replaceAll('*/', '* /') + ' */\n';
mkdirSync('docs/maps', { recursive: true });
writeFileSync('docs/maps/rail-map.js', header + '(() => {\n"use strict";\n' + code +
  '\nglobalThis.JpRailMapExample = Object.freeze({ railGeoJSON });\n})();\n');

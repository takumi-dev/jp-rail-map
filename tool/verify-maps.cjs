const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async ()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
  const page=await browser.newPage({viewport:{width:390,height:860}});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  let requests=[];
  await page.route(/^https?:/,async route=>{
   const url=new URL(route.request().url()); requests.push(url.hostname);
   if(url.hostname==='maps.googleapis.com'){
     await route.fulfill({contentType:'application/javascript',body:
       'globalThis.google={maps:{Map:class {},Data:class {addGeoJson(data){globalThis.mapData=data;}setStyle(style){globalThis.mapStyle=style;}},importLibrary:async()=>({})}};globalThis.initializeRailMap();'});
   }else if(url.hostname==='unpkg.com'&&url.pathname.endsWith('.js')){
     await route.fulfill({contentType:'application/javascript',body:'globalThis.L={map:()=>({setView(){return this;},fitBounds(){}}),tileLayer:()=>({addTo(){}}),geoJSON:(data,options)=>{globalThis.mapData=data;globalThis.mapStyle=options.style;return {addTo(){return this;},remove(){},getBounds(){return {isValid:()=>true};}}}};'});
   }else if(url.hostname==='unpkg.com'&&url.pathname.endsWith('.css')){
     await route.fulfill({contentType:'text/css',body:''});
   }else {await route.abort();errors.push('Unexpected external request: '+url.hostname);}
  });
  await page.goto(pathToFileURL('docs/maps/google-maps.html').href);
  assert.deepEqual(requests,[]);
  await page.getByRole('button',{name:'地図を読み込む'}).click();
  assert.match(await page.locator('#message').innerText(),/APIキー/);
  assert.deepEqual(requests,[]);
  await page.locator('#key').fill('synthetic-example-key');
  await page.locator('#load').click();
  await page.waitForFunction(()=>document.getElementById('message').textContent==='地図を表示しました。');
  const google=await page.evaluate(()=>({data:mapData,style:mapStyle}));
  assert.ok(google.data.features.length>0);
  assert.equal(google.style.strokeColor,'#448929');
  assert.equal(await page.locator('#key').inputValue(),'');
  assert.deepEqual(requests,['maps.googleapis.com']);
  requests=[];
  await page.goto(pathToFileURL('docs/maps/leaflet.html').href);
  assert.deepEqual(requests,[]);
  await page.locator('#load').click();
  await page.waitForFunction(()=>document.getElementById('message').textContent==='地図を表示しました。');
  const leaflet=await page.evaluate(()=>({data:mapData,style:mapStyle}));
  assert.deepEqual(leaflet.data,google.data);
  assert.equal(leaflet.style.color,'#448929');
  assert.ok(requests.every(x=>x==='unpkg.com'));
  requests=[];
  await page.goto(pathToFileURL('docs/index.html').href);
  assert.deepEqual(requests,[]);
  await page.locator('#try').click();
  await page.locator('#live-load').click();
  await page.waitForFunction(()=>document.getElementById('live-status').textContent.includes('区間を地図に表示しました'));
  const main=await page.evaluate(()=>({data:mapData,style:mapStyle}));
  assert.deepEqual(main.data,leaflet.data);
  await page.locator('#area').selectOption('1');
  await page.locator('#q').fill('');
  await page.locator('#color').fill('#ff0000');
  await page.getByRole('button',{name:'地図を描く',exact:true}).click();
  const osaka=await page.evaluate(()=>({data:mapData,style:mapStyle}));
  assert.notDeepEqual(osaka.data,main.data);
  assert.equal(osaka.style.color,'#ff0000');
  assert.ok(osaka.data.features.length>0);
  assert.deepEqual(errors,[]);
  console.log('Both map providers receive identical GeoJSON. No real requests or credentials.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

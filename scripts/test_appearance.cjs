const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {skins,modes,normalizeSkin,normalizeMode,resolveMode,metal,tint,apply,get}=require('../public/radio-skins.js');
test('native palette names and accent colors',()=>{
 assert.deepEqual(skins.map(x=>[x.name,x.accent]),[['Graphite Gold','#FFB547'],['Sapphire','#68B8EF'],['Black Diamond','#A5DDF5'],['Titanium Copper','#CC8967']]);
 assert.equal(normalizeSkin('classic'),'graphite-gold');assert.equal(normalizeSkin('champagne'),'titanium-copper');
 assert.equal(normalizeSkin('walnut'),'graphite-gold');assert.equal(normalizeSkin('sapphire'),'sapphire');
 assert.equal(normalizeSkin('invalid'),'graphite-gold');assert.equal(normalizeSkin('toString'),'graphite-gold');
});
test('native color roles preserve baseline and red markings',()=>{
 assert.equal(metal('#303538',skins[0]),'#303538');assert.equal(tint('#FFF5CE',skins[0],true),'#FFF5CE');
 for(const s of skins){assert.equal(tint('#AC2715',s,true),'#AC2715');assert.equal(tint('#C7CED1',s,true),'#C7CED1');}
 assert.notEqual(metal('#303538',skins[1]),'#303538');assert.notEqual(tint('#FFF5CE',skins[1],true),'#FFF5CE');
});
test('automatic selection and explicit overrides',()=>{
 const landscape={width:854,height:384,coarse:true};
 assert.equal(resolveMode('auto',landscape),'automotive');assert.equal(resolveMode('auto',{width:384,height:854,coarse:true}),'standard');
 assert.equal(resolveMode('auto',{width:1920,height:1080}),'standard');assert.equal(resolveMode('auto',{tv:true}),'tv');
 assert.equal(resolveMode('standard',landscape),'standard');assert.equal(resolveMode('tv',landscape),'tv');assert.equal(resolveMode('automotive',{}),'automotive');
 assert.equal(normalizeMode('bogus'),'auto');assert.deepEqual(modes,['auto','standard','automotive','tv']);
});
test('palette switch retains stable IDs, layout controls and existing player DOM',()=>{
 const html=fs.readFileSync(require('node:path').join(__dirname,'../public/index.html'),'utf8');
 for(const id of ['appearanceMode','appearancePalette','leftMeter','rightMeter','play','stationIcon','stations','equalizer'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 for(const s of skins){assert.equal(apply(s.id,false),s.id);assert.equal(get().id,s.id)}
});

test('layout and palette settings persist independently without reloading the document',()=>{
 const vm=require('node:vm'),source=fs.readFileSync(require('node:path').join(__dirname,'../public/radio-skins.js'),'utf8');
 const store=new Map([['amiganradio.skin.v1','sapphire'],['amiganradio.layout.v1','tv']]);
 const handlers={},elements=Object.fromEntries(['skinToggle','appearancePalette','appearanceMode'].map(id=>[id,{dataset:{},addEventListener:(type,fn)=>{handlers[id+':'+type]=fn}}]));
 const document={documentElement:{dataset:{},style:{setProperty(){}}},getElementById:id=>elements[id],addEventListener(){}};
 const listeners={};
 const window={document,innerWidth:854,innerHeight:384,localStorage:{getItem:key=>store.get(key),setItem:(k,v)=>store.set(k,v)},matchMedia:()=>({matches:true,addEventListener(){}}),addEventListener:(type,fn)=>{listeners[type]=fn}};
 vm.runInNewContext(source,{window});
 assert.equal(document.documentElement.dataset.radioSkin,'sapphire');assert.equal(document.documentElement.dataset.radioMode,'tv');
 elements.appearancePalette.value='black-diamond';handlers['appearancePalette:change']();
 assert.equal(store.get('amiganradio.skin.v1'),'black-diamond');assert.equal(store.get('amiganradio.layout.v1'),'tv');
 elements.appearanceMode.value='auto';handlers['appearanceMode:change']();
 assert.equal(document.documentElement.dataset.radioMode,'automotive');assert.equal(store.get('amiganradio.layout.v1'),'auto');assert.equal(store.get('amiganradio.skin.v1'),'black-diamond');
 window.innerWidth=384;window.innerHeight=854;listeners.resize();
 assert.equal(document.documentElement.dataset.radioMode,'standard');assert.equal(store.get('amiganradio.layout.v1'),'auto');
});

test('native meter shapes follow profile and panoramic automotive viewport',()=>{
 const {meterShape,rectPoint}=require('../public/radio-skins.js');
 assert.equal(meterShape('standard',390,844),'rect');
 assert.equal(meterShape('tv',1920,1080),'rect');
 assert.equal(meterShape('automotive',1000,600),'round');
 assert.equal(meterShape('automotive',1200,400),'rect');
 const low=rectPoint(0,.96),high=rectPoint(1,.96);
 assert.ok(low[0]<100&&high[0]>100);assert.ok(Math.abs(low[1]-high[1])<.00001);
 assert.deepEqual(rectPoint(-1,.96),low);assert.deepEqual(rectPoint(2,.96),high);
});

test('unified masthead and source-specific transport retain one copy of every control',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const html=fs.readFileSync(path.join(__dirname,'../public/index.html'),'utf8');
 const css=fs.readFileSync(path.join(__dirname,'../public/style.css'),'utf8');
 const masthead=html.match(/<header class="deckHeader metal">([\s\S]*?)<\/header>/)?.[1]||'';
 for(const id of ['sourceRadio','sourceMedia','eqToggle','options','skinToggle']){
  assert.ok(masthead.includes('id="'+id+'"'),id);
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 }
 const transport=html.match(/<nav class="transport"[^>]*>([\s\S]*?)<\/nav>/)?.[1]||'';
 for(const id of ['prev','play','pause','stop','next','shuffle','listToggle','add','mediaShuffle','mediaRepeat']){
  assert.ok(transport.includes('id="'+id+'"'),id);
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 }
 assert.ok(css.includes('[data-content-view="radio"] #deck:has(#playlist[hidden])'));
 assert.ok(css.includes('[data-content-view="media"] #deck:has(#mediaPanel[hidden])'));
 assert.ok(!css.includes('#deck:has(.playlist[hidden])'));
});

test('native volume indicator matches 24-segment ceil mapping and ± controls',()=>{
 const {volumeSegmentCount}=require('../public/radio-skins.js');
 for(const [v,n] of [[-5,0],[0,0],[1,1],[5,2],[50,12],[80,20],[99,24],[100,24],[150,24]])assert.equal(volumeSegmentCount(v),n);
 const html=fs.readFileSync(require('node:path').join(__dirname,'../public/index.html'),'utf8');
 const segments=html.match(/<span id="volumeSegments"[^>]*>([\s\S]*?)<\/span>/)?.[1]||'';
 assert.equal((segments.match(/<i(?:\s[^>]*)?>/g)||[]).length,24);
 for(const id of ['volumeDown','volumeUp','volumeKnob','volValue'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.ok(!html.includes('id="knobPointer"'));
});

test('native horizontal volume uses the segment track, not percentage readout',()=>{
 const {volumeFromPosition}=require('../public/radio-skins.js');
 for(const [x,expected] of [[-1,0],[20,0],[21,1],[70,50],[120,100],[150,100]])assert.equal(volumeFromPosition(x,20,100),expected);
 assert.equal(volumeFromPosition(10,20,0),0);
});
test('Options backdrop geometry and fixed close footer',()=>{
 const {outsideRect}=require('../public/radio-skins.js');
 const r={left:10,right:110,top:20,bottom:120};
 assert.equal(outsideRect(10,20,r),false);assert.equal(outsideRect(50,60,r),false);
 assert.equal(outsideRect(5,60,r),true);assert.equal(outsideRect(50,130,r),true);
 const html=fs.readFileSync(require('node:path').join(__dirname,'../public/index.html'),'utf8');
 assert.ok(html.includes('class="settingsHeader"'));assert.ok(html.includes('class="settingsScroll"'));
 assert.ok(html.includes('class="settingsFooter"><button class="settingsDone"'));
});

test('narrow deck reserves the intrinsic player and EQ height before the library',()=>{
 const css=fs.readFileSync(require('node:path').join(__dirname,'../public/style.css'),'utf8');
 const fix=css.slice(css.indexOf('/* Narrow-window correction:'));
 assert.ok(fix.includes('grid-template-rows:max-content max-content minmax(230px,1fr)'));
 assert.ok(fix.includes('grid-template-rows:max-content max-content minmax(315px,1fr)'));
 assert.ok(fix.includes('min-height:max-content;max-height:none;overflow:visible'));
});

test('split deck expands EQ to fill remaining height and narrow panels keep their flow',()=>{
 const css=fs.readFileSync(require('node:path').join(__dirname,'../public/style.css'),'utf8');
 const fix=css.slice(css.indexOf('/* Wide deck: keep the player'));
 assert.ok(fix.includes('grid-template-rows:max-content minmax(132px,1fr)'));
 assert.ok(fix.includes('#equalizer .fader input'));
 assert.ok(fix.includes('height:100%;min-height:0;max-height:none'));
 assert.ok(fix.includes('display:flex;flex-direction:column;align-items:stretch;min-height:max-content'));
});

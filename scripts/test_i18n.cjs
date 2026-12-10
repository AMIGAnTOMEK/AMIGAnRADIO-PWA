const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {languages,resolve,translate,catalog}=require('../public/i18n.js');
test('ten languages, locale priorities and manual override',()=>{
 assert.equal(Object.keys(languages).length,10);
 assert.equal(resolve('auto',['de-DE','en-US']),'de');
 assert.equal(resolve('auto',['es-MX']),'es');
 assert.equal(resolve('auto',['uk-UA']),'uk');
 assert.equal(resolve('auto',['ja-JP','cs-CZ']),'cs');
 assert.equal(resolve('auto',['ja-JP']),'en');
 assert.equal(resolve('pl',['de-DE']),'pl');
 assert.equal(resolve('invalid',['sk-SK']),'sk');
});
test('all rows contain ten nonempty translations',()=>{
 for(const [key,values] of catalog){assert.equal(values.length,10,key);for(const v of values)assert.ok(v.trim(),key);}
});
test('translation preserves dynamic counts and unknown metadata',()=>{
 assert.equal(translate('LISTA (105)','en'),'LIST (105)');
 assert.equal(translate('Wersja 0.1.96','de'),'Version 0.1.96');
 assert.equal(translate('Odtwarzanie · bez DSP','en'),'Playing · without DSP');
 assert.equal(translate(' Kaśka Sochacka - Szum ','fr'),' Kaśka Sochacka - Szum ');
 assert.equal(translate('Głośność','pl'),'Głośność');
});
test('settings options, cache and load order',()=>{
 const html=fs.readFileSync('public/index.html','utf8'),sw=fs.readFileSync('public/sw.js','utf8');
 for(const code of Object.keys(languages))assert.ok(html.includes('value="'+code+'"'));
 assert.ok(html.indexOf('src="i18n.js"')<html.indexOf('src="app.js"'));
 assert.ok(sw.includes("'i18n.js'"));
});

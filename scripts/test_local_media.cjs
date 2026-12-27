const test=require('node:test');
const assert=require('node:assert/strict');
const {parseId3,parseFlac,nextId,time,trackKey,isAudio}=require('../public/local-media.js');
test('ID3v2.3 title',()=>{const data=Buffer.from([3,...Buffer.from('Example')]),frame=Buffer.alloc(10);frame.write('TIT2');frame.writeUInt32BE(data.length,4);const head=Buffer.from([73,68,51,3,0,0,0,0,0,frame.length+data.length]);assert.equal(parseId3(Buffer.concat([head,frame,data])).title,'Example')});
test('malformed tags are bounded',()=>{assert.deepEqual(parseId3(Uint8Array.from([73,68,51,3,0,0,0,0,0,127])),{});assert.deepEqual(parseFlac(new Uint8Array(4)),{})});
test('queue order, repeat and shuffle',()=>{const q=['a','b','c'];assert.equal(nextId(q,'a',1),'b');assert.equal(nextId(q,'c',1,false,false,true),null);assert.equal(nextId(q,'c',1,false,'all',true),'a');assert.equal(nextId(q,'b',1,false,'one',true),'b');assert.equal(nextId(q,'b',1,true,false,false,()=>0),'a')});
test('file identity and time',()=>{assert.equal(time(125.5),'2:05');assert.equal(isAudio({name:'x.FLAC',type:''}),true);assert.equal(isAudio({name:'x.exe',type:''}),false);assert.notEqual(trackKey({name:'a.mp3',size:10,lastModified:1}),trackKey({name:'a.mp3',size:11,lastModified:1}))});

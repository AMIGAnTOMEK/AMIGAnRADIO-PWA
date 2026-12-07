const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('public/app.js','utf8').split('// BEGIN VERIFIED MUSIC METADATA')[1].split('// END VERIFIED MUSIC METADATA')[0];
const sandbox={URL,cleanRds:v=>typeof v==='string'?v.trim():'',formatKey:u=>'revma:'+new URL(u).pathname};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const {parseTubaMusic,parseRevmaManifest,safeRevmaManifest,officialMusicSource}=sandbox;
const mount='uwey4ye0gfcwv',base='https://n05-eu1.rcs.revma.com/'+mount+'/x/playlist.m3u8';
test('Tuba latest record, no old fallback',()=>{
 assert.equal(parseTubaMusic([{artist_name:'Adamski feat. Seal',song_title:'Killer'},{artist_name:'Older',song_title:'Song'}]),'Adamski feat. Seal – Killer');
 assert.equal(parseTubaMusic([{artist_name:'',song_title:'missing'},{artist_name:'Older',song_title:'Song'}]),'');
});
test('Revma reversed fields and latest complete segment',()=>{
 const text='#EXTM3U\n#EXTINF:10,title="Old",artist="Old song"\na.aac\n#EXTINF:10,title="ABC",artist="THE LOOK OF LOVE"\nb.aac\n';
 assert.equal(parseRevmaManifest(text,base,mount).title,'ABC – THE LOOK OF LOVE');
 assert.equal(parseRevmaManifest(text+'#EXTINF:10,title="Next",artist="Not yet"\n',base,mount).title,'ABC – THE LOOK OF LOVE');
 assert.equal(parseRevmaManifest(text+'#EXTINF:10,\nc.aac\n',base,mount).reason,'HLS_NO_TRACK');
 assert.equal(parseRevmaManifest(text+'#EXT-X-ENDLIST\n',base,mount).reason,'HLS_NOT_LIVE');
});
test('Revma variants restricted to same stream',()=>{
 assert.equal(parseRevmaManifest('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=96000\nlow.m3u8\n',base,mount).variant,new URL('low.m3u8',base).href);
 assert.equal(parseRevmaManifest('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=96000\nhttps://evil.example/playlist.m3u8\n',base,mount).reason,'HLS_UNSAFE_VARIANT');
 assert.equal(safeRevmaManifest('https://n05-eu1.rcs.revma.com/other/playlist.m3u8',mount),false);
});
test('exact stations only',()=>{
 assert.equal(officialMusicSource({name:'Radio Pogoda',url:'https://radiostream.pl/tuba139-1.mp3'}).type,'tuba');
 assert.equal(officialMusicSource({name:'Yanosik 80',url:'https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?token=rotating'}).type,'revma-hls');
 assert.equal(officialMusicSource({name:'Yanosik 80',url:'https://stream.rcs.revma.com/other'}),null);
});

test('Eurozet history freshness, programme gaps and exact station mapping',()=>{
 const now=Date.parse('2026-12-07T12:53:40Z');
 const row={rds_artist:'JASIEK PIWOWARCZYK',rds_title:'OBŁOKI',rds_start:'2026-12-07 13:53:05',rds_duration:'168'};
 const old={rds_artist:'SOUL ASYLUM',rds_title:'RUNAWAY TRAIN',rds_start:'2026-12-07 13:50:00',rds_duration:'184'};
 assert.equal(sandbox.parseEurozetMusic([old,row],now).title,'JASIEK PIWOWARCZYK – OBŁOKI');
 assert.equal(sandbox.parseEurozetMusic([row],Date.parse('2026-12-07T12:58:00Z')).reason,'EUROZET_NO_RECENT');
 assert.equal(sandbox.parseEurozetMusic([row,{...row,rds_start:'2026-12-07 13:53:30',rds_artist:''}],now).reason,'EUROZET_NO_RECENT');
 assert.equal(sandbox.parseEurozetMusic([{...row,rds_duration:'2026'}],Date.parse('2026-12-07T12:59:00Z')).reason,'EUROZET_NO_RECENT');
 assert.equal(sandbox.officialMusicSource({name:'Meloradio FM',url:'https://ml.cdn.eurozet.pl/mel-net.mp3'}).emitter,'zetgold');
 assert.equal(sandbox.officialMusicSource({name:'Antyradio - Classic Rock',url:'https://an02.cdn.eurozet.pl/ant-web.mp3'}),null);
 assert.throws(()=>sandbox.eurozetHourUrl('other',1796644800));
});

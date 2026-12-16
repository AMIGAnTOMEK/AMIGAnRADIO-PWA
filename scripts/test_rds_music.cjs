const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('public/app.js','utf8').split('// BEGIN VERIFIED MUSIC METADATA')[1].split('// END VERIFIED MUSIC METADATA')[0];
const sandbox={URL,read:(k,f)=>f,cleanRds:v=>typeof v==='string'?v.trim():'',formatKey:u=>'revma:'+new URL(u).pathname};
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

test('ZPR only current published music and exact station mapping',()=>{
 assert.equal(sandbox.parseZprMusic({current:{artists:['Queen'],name:"Don't Stop Me Now",is_published:true}}),"Queen – Don't Stop Me Now");
 assert.equal(sandbox.parseZprMusic({current:null,pasts:[{artists:['Old'],name:'Old song',is_published:true}]}),'');
 assert.equal(sandbox.parseZprMusic({current:{artists:['Artist'],name:'Song',is_published:false}}),'');
 assert.equal(sandbox.parseZprMusic({current:{artists:['A','B'],name:'Song',is_published:true}}),'A / B – Song');
 assert.equal(sandbox.officialMusicSource({name:"Radio Plus",url:"https://waw.ic.smcdn.pl/4070-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/4070/');
 assert.equal(sandbox.officialMusicSource({name:"Radio ESKA",url:"https://waw.ic.smcdn.pl/2070-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/2070/');
 assert.equal(sandbox.officialMusicSource({name:"Radio Vox FM",url:"https://waw.ic.smcdn.pl/3990-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/3990/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA - Do Pracy",url:"https://ic2.smcdn.pl/6140-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6140/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA - Impreska",url:"https://waw.ic.smcdn.pl/6030-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6030/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA - Rap 20",url:"https://waw.ic.smcdn.pl/6190-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6190/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA Rock",url:"https://waw.ic.smcdn.pl/5380-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/5380/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA Rock - Klasyka Rocka",url:"https://waw.ic.smcdn.pl/6070-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6070/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA Rock - Rock Ballads",url:"https://waw.ic.smcdn.pl/6010-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6010/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA Rock - Teraz Polski Rock",url:"https://waw.ic.smcdn.pl/6090-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6090/');
 assert.equal(sandbox.officialMusicSource({name:"ESKA - Hity na Czasie",url:"https://waw.ic.smcdn.pl/2980-1.mp3"}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/2980/');
 assert.equal(sandbox.officialMusicSource({name:'Radio Plus',url:'https://waw.ic.smcdn.pl/4990-1.mp3'}),null);
});

test('ESKA2 exact verified station mappings',()=>{
 assert.equal(sandbox.officialMusicSource({name:'Radio ESKA 2',url:'https://waw.ic.smcdn.pl/1070-1.mp3'}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/1070/');
 assert.equal(sandbox.officialMusicSource({name:'ESKA 2 - Kultowe Polskie',url:'https://waw.ic.smcdn.pl/6040-1.mp3'}).url,'https://front-api.grupazprmedia.pl/music/v2/now_playing/6040/');
});

test('Eurozet thematic wrapper is parsed as data only, with Warsaw freshness',()=>{
 const now=Date.parse('2026-12-07T17:14:00Z');
 const track={artist:'REPUBLIKA',title:'Biala Flaga',startDate:'2026-12-07 18:13:10',endDate:'2026-12-07 18:17:50'};
 const body='rdsData('+JSON.stringify({now:track,next1:{artist:'Future',title:'Song'}})+')';
 assert.equal(sandbox.parseEurozetLive(body,now).title,'REPUBLIKA – Biala Flaga');
 assert.equal(sandbox.parseEurozetLive(body,Date.parse('2026-12-07T17:20:00Z')).reason,'EUROZET_LIVE_NO_TRACK');
 assert.equal(sandbox.parseEurozetLive(body,Date.parse('2026-12-07T17:00:00Z')).reason,'EUROZET_LIVE_NO_TRACK');
 assert.equal(sandbox.parseEurozetLive(body+';evil()',now).reason,'EUROZET_LIVE_BAD_WRAPPER');
 assert.equal(sandbox.parseEurozetLive('rdsData({bad})',now).reason,'EUROZET_LIVE_BAD_JSON');
 assert.equal(sandbox.officialMusicSource({name:"Zet Same Hity",url:"https://zt.cdn.eurozet.pl/ZETHIT.mp3"}).url,'https://rds.eurozet.pl/reader/var/zethit_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Greatest",url:"https://an03.cdn.eurozet.pl/ANTGRE.mp3"}).url,'https://rds.eurozet.pl/reader/var/antgre_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Made in Poland",url:"https://an03.cdn.eurozet.pl/ANTPOL.mp3"}).url,'https://rds.eurozet.pl/reader/var/antpol_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Makak",url:"https://an03.cdn.eurozet.pl/ANTMAK.mp3"}).url,'https://rds.eurozet.pl/reader/var/antmak_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Unplugged",url:"https://an03.cdn.eurozet.pl/ANTUNP.mp3"}).url,'https://rds.eurozet.pl/reader/var/antunp_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Ballads",url:"https://an01.cdn.eurozet.pl/ANTBAL.mp3"}).url,'https://rds.eurozet.pl/reader/var/antbal_new.json');
 assert.equal(sandbox.officialMusicSource({name:"Antyradio - Hard",url:"https://an05.cdn.eurozet.pl/ANTHAR.mp3"}).url,'https://rds.eurozet.pl/reader/var/anthar_new.json');
 assert.equal(sandbox.officialMusicSource({name:'Antyradio - Classic Rock',url:'https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5'}).url,'https://rds.eurozet.pl/reader/var/antcla_new.json');
});

const navSource=fs.readFileSync('public/app.js','utf8').split('// BEGIN STATION NAVIGATION')[1].split('// END STATION NAVIGATION')[0];
vm.runInContext(navSource,sandbox);
test('station navigation reverses shuffle and preserves forward history',()=>{
 const list=['a','b','c'].map(url=>({name:url,url}));
 const step=sandbox.stationStepChoice;
 const b=step(list,list,'a',1,true,null,()=>0);
 assert.equal(b.station.url,'b');
 const c=step(list,list,'b',1,true,b.state,()=>0.99);
 assert.equal(c.station.url,'c');
 const back=step(list,list,'c',-1,true,c.state);
 assert.equal(back.station.url,'b');
 const forward=step(list,list,'b',1,true,back.state);
 assert.equal(forward.station.url,'c');
 assert.equal(step(list,list,'a',-1,true,null).station,null);
 assert.equal(step(list,list,'a',-1,false,null).station.url,'c');
 assert.equal(step(list,list,'c',1,false,null).station.url,'a');
 assert.equal(step([],list,'a',1,false,null).station,null);
});

test('Radio 357 rejects station branding and stale records',()=>{
 const now=Date.parse('2026-12-07T21:04:00Z');
 const data={_:'2026-12-07 22:03:56',t:'2026-12-07 22:03:55',s:'U2 - Torn'};
 assert.equal(sandbox.parseRadio357Music(data,now).title,'U2 - Torn');
 assert.equal(sandbox.parseRadio357Music({...data,s:'Radio 357 - Najlepszy radiowy adres na świecie!'},now).reason,'RADIO357_NO_TRACK');
 assert.equal(sandbox.parseRadio357Music(data,now+120000).reason,'RADIO357_NO_TRACK');
});
test('Weekend FM accepts only confirmed current music',()=>{
 const d={active:true,isSongPlaying:true,play_now:{artist:'Mrozu',title:'Wszystko Czego Chciałem'}};
 assert.equal(sandbox.parseWeekendMusic(d).title,'Mrozu – Wszystko Czego Chciałem');
 assert.equal(sandbox.parseWeekendMusic({...d,isSongPlaying:false}).reason,'WEEKEND_NO_TRACK');
 assert.equal(sandbox.parseWeekendMusic({...d,play_now:null}).reason,'WEEKEND_NO_TRACK');
 assert.equal(sandbox.officialMusicSource({name:'Antyradio - Covers',url:'https://an03.cdn.eurozet.pl/ANTCOV.mp3'}).url,'https://rds.eurozet.pl/reader/var/antcov_new.json');
});

const broadcasterBlock=fs.readFileSync('public/app.js','utf8').split('// BEGIN BROADCASTER METADATA 152')[1].split('// END BROADCASTER METADATA 152')[0];
vm.runInContext(broadcasterBlock,sandbox);
test('verified broadcaster metadata, strict freshness and approved exceptions',()=>{
 vm.runInContext("(function(){\nconst assert=(v,msg)=>{if(!v)throw Error(msg)};\nconst now=Date.parse('2026-12-07T20:12:00Z');\nconst p=(type,data,station='')=>parseBroadcaster({type,station},data,now);\nassert(p('rmf',[{order:0,timestamp:now/1000-40,lenght:'200',author:'A',title:'B'}]).title==='A – B','rmf fresh');\nassert(!p('rmf',[{order:0,timestamp:now/1000-900,lenght:'200',author:'A',title:'B'}]).title,'rmf stale');\nassert(p('euro',{now:{artist:'A_B [AC]',title:'C',startDate:'2026-12-07 21:11:00',endDate:'2026-12-07 21:15:00'}}).title==='A B – C','euro live');\nassert(!p('euro',{now:{artist:'A',title:'B',startDate:'2026-12-07 20:00:00',duration:'2026'}}).title,'euro invalid duration');\nassert(!p('tuba',[{artist_name:'Radio Pogoda',song_title:''},{artist_name:'Older',song_title:'Song'}]).title,'tuba first only');\nassert(p('revma',{artist:'Song',title:'Artist'},'Yanosik 80').title==='Artist – Song','revma reversed');\nassert(p('revma',{artist:'Radio Nowy Świat',title:'Pion i poziom!'},'Radio Nowy Świat').kind==='programme','revma show');\nassert(!p('kolor',{updated:'2026-12-07 21:12:00',now:{artist:'7gru2026',title:'Radio Kolor 103 FM',dont_log:true}}).title,'kolor no title');\nassert(p('357',{t:'2026-12-07 21:11:59',p:{n:'Plac na rozdrożu',a:'Grażyna Morek'}}).kind==='programme','357 programme');\nassert(p('leliwa',{is_online:true,station:{shortcode:'leliwa'},now_playing:{played_at:now/1000-30,duration:0,song:{artist:'A',title:'B'}}}).title==='A – B','azuracast');\nassert(p('mc',{data:{now:{ts:now/1000-60,who:'A',what:'B'}}}).title==='A – B','mc');\nassert(broadcasterSource({name:'Radio Rekord Kielce',url:'https://stream4.nadaje.com:9855/kielce'})===null,'rekord separate status');\nassert(broadcasterSource({name:'Polskie Radio Dwójka',url:'http://mp3.polskieradio.pl:8902/;'}).type==='pr','pr2');\nassert(!broadcasterSource({name:'RMF - Game Music',url:'https://rs6-krk2.rmfstream.pl/rmf_gamemusic'}),'legacy RMF');\nassert(noMetadata({name:'Radio Bon Ton'}),'no rds');\nassert(Object.keys(BROADCASTER_RMF_MOUNTS).length>=256&&BROADCASTER_RMF_MOUNTS.rmf_top19==='270','mount catalogue');\nassert(p('zpr',{current:{is_published:true,artists:['Queen'],name:'Song'}}).title==='Queen – Song','zpr');\nassert(!p('zpr',{current:null,pasts:[{artists:['Queen'],name:'Old'}]}).title,'zpr no history');\nreturn 18;})()",sandbox);
});

test('Local Plus Gniezno remains separate from Warsaw',()=>{
 const s={name:'Radio Plus Gniezno',url:'https://pl01.cdn.eurozet.pl/plu-gnz.mp3'};
 assert.equal(sandbox.broadcasterSource(s).type,'plus');
 assert.equal(sandbox.broadcasterSource({name:'Radio Plus Warszawa',url:'https://waw.ic.smcdn.pl/4990-1.mp3'}),null);
 const csv=fs.readFileSync('public/default_playlist.csv','utf8');
 assert.ok(csv.includes(s.name+'\t'+s.url+'\t'));
 assert.ok(!csv.includes('https://waw.ic.smcdn.pl/4990-1.mp3'));
 const alternatives=JSON.parse(fs.readFileSync('public/stream-alternatives.json','utf8'));
 assert.equal(alternatives[s.url][0],'https://a.tunzilla.com/http://pl01.cdn.eurozet.pl/plu-gnz.mp3');
});

 test('RMF ORB exact identity, stale and ad rejection',()=>{
 const s={name:'RMF FM',url:'https://rs6-krk2.rmfstream.pl/rmf_fm'};
 const x=sandbox.broadcasterSource(s),now=Date.parse('2026-12-07T22:32:28Z');
 assert.equal(x.type,'orb-rmf');assert.equal(x.id,'https://scraper.onlineradiobox.com/pl.radiormf');
 const j={alias:'pl.radiormf',stationId:1313,updated:now/1000-40,title:'Paula Abdul - Straight Up'};
 assert.equal(sandbox.parseBroadcaster(x,j,now).title,j.title);
 for(const v of [{...j,alias:'pl.rmfclassic'},{...j,stationId:46969},{...j,updated:now/1000-601},{...j,updated:now/1000+60},{...j,title:'CONTINUE AD BREAK'},{...j,title:'RMF FM - Jingle'}])assert.equal(sandbox.parseBroadcaster(x,v,now).title,'');
 assert.notEqual(sandbox.broadcasterSource({...s,url:'https://rs203-krk.rmfstream.pl/rmf_classic'})?.type,'orb-rmf');
 assert.equal(sandbox.broadcasterSource({name:'RMF - Polska Prywatka',url:'https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka'}).type,'orb-rmf');
 });

test('test queue includes only current release candidates',()=>{
 const s=fs.readFileSync('public/app.js','utf8');
 const block=s.slice(s.indexOf('const PASSED_TEST_STATION_KEYS'),s.indexOf('function visibleStations'));
 vm.runInContext(block,sandbox);
 const csv=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0];
 const stations=csv.split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 assert.equal(stations.length,281);assert.equal(stations.filter(sandbox.isTestStation).length,13);assert.equal(stations.filter(sandbox.isImported090).length,150);
 assert.equal(sandbox.isTestStation({name:'RMF - Vibe',url:'https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk'}),false);
 assert.equal(sandbox.isTestStation({name:'RMF FM',url:'https://rs6-krk2.rmfstream.pl/rmf_fm'}),false);
});

test('seven newly audited ORB sources use exact default URLs and aliases',()=>{
 const entries=[["RMF - 80s Disco","rmf80disco",1507],["RMF - Chillout","rfmchillout",1513],["RMF - Party","rfmparty",1495],["Radio Imperium","imperium",98087],["Radio Alex","alex1052",120255],["Radio Italo4You","radioitalo4you",1557],["Radio Afera","radioafera",1546]];
 const csv=fs.readFileSync('public/default_playlist.csv','utf8');
 for(const [name,alias,id] of entries){const line=csv.split('\n').find(l=>l.startsWith(name+'\t'));const url=line.split('\t')[1];const x=sandbox.broadcasterSource({name,url});assert.equal(x.type,'orb-rmf');assert.equal(x.alias,'pl.'+alias);assert.equal(x.orbId,id);assert.notEqual(sandbox.broadcasterSource({name,url:'https://example.com/other'})?.type,'orb-rmf')}
});

test('MAXX uses exact official JSONP, current row only, Warsaw freshness',()=>{
 const s={name:'RMF - Maxxx',url:'https://rs103-krk.rmfstream.pl/rmf_maxxx'};
 const x=sandbox.broadcasterSource(s),now=Date.parse('2026-12-08T07:14:20Z');
 assert.equal(x.type,'maxx');assert.equal(x.id,'https://www.rmfmaxx.pl/js-data/get?s=other&callback=fdData');
 const row={typ:'teraz',wykonawcy_prezentacja:'MIÜ / Zalia',tytul:'dopóki się nie znudzisz'};
 const next={typ:'nastepne',wykonawcy_prezentacja:'Avalan',tytul:'For Nothing'};
 const d={t:'2026-12-08 08:14:20',datasets:[['onair',[row,next]]]};
 assert.equal(sandbox.parseBroadcaster(x,d,now).title,'MIÜ / Zalia – dopóki się nie znudzisz');
 for(const v of [{...d,t:'2026-12-08 08:10:00'},{...d,t:'2026-12-08 08:15:00'},{...d,datasets:[['onair',[next]]]},{...d,datasets:[['onair',[row,row]]]},{...d,datasets:[['onair',[{...row,tytul:'reklama'}]]]}])assert.equal(sandbox.parseBroadcaster(x,v,now).title,'');
 assert.notEqual(sandbox.broadcasterSource({...s,url:'https://example.com/stream'})?.type,'maxx');
});
test('PiK and Vanessa verified ORB identities',()=>{
 for(const [name,url,alias,id] of [["Polskie Radio PiK","http://stream1.radiopik.pl:9004/;","radiopik1001",1458],["Radio Vanessa","https://s1.slotex.pl:7358/;","radiovanessa1003",1425]]){const x=sandbox.broadcasterSource({name,url});assert.equal(x.type,'orb-rmf');assert.equal(x.orbId,id);assert.equal(x.id,'https://scraper.onlineradiobox.com/pl.'+alias);assert.notEqual(sandbox.broadcasterSource({name,url:'https://example.com/stream'})?.type,'orb-rmf');}
});

test('0.1.71 URadio latest entry only, freshness and jingles',()=>{
 const s={name:'Bezpieczna Podróż',url:'https://ssl-1.radiohost.pl:9162/;'};
 const x=sandbox.broadcasterSource(s),now=1796722722000;
 assert.equal(x.type,'uradio');
 const a={artist:'Serge Legran',song:'Crush on You',time:1796722665},old={artist:'DOJA CAT',song:'Freak',time:1796722100};
 assert.equal(sandbox.parseBroadcaster(x,{songs:[old,a]},now).title,'Serge Legran – Crush on You');
 for(const v of [{...a,time:now/1000-481},{...a,time:now/1000+60},{...a,artist:'JINGIEL',song:'Portal 5'},{...a,song:'01'},{...a,song:''}])assert.equal(sandbox.parseBroadcaster(x,{songs:[old,v]},now).title,'');
 assert.equal(sandbox.parseBroadcaster(x,{songs:[{...a,time:now/1000-300}]},now).title,'Serge Legran – Crush on You');
 assert.equal(sandbox.parseBroadcaster(x,{songs:[{...a,time:now/1000-300,duration:180}]},now).reason,'URADIO_STALE');
 assert.equal(sandbox.uradioDay(Date.parse('2026-12-08T23:10:00Z')),'2026-12-09');
 assert.notEqual(sandbox.broadcasterSource({...s,url:'https://example.com/stream'})?.type,'uradio');
});
test('0.1.71 Radio Gniezno validates SHOUTcast identity and strips prefix',()=>{
 const s={name:'Radio Gniezno',url:'http://stream3.nadaje.com:8012/;'};
 const x=sandbox.broadcasterSource(s),j={servertitle:'Radio Gniezno',streamstatus:1,streampath:'/',songtitle:"TERAZ GRAMY DR. ALBAN - IT'S MY LIFE"};
 assert.equal(x.type,'gniezno-shoutcast');
 assert.equal(sandbox.parseBroadcaster(x,j).title,"DR. ALBAN - IT'S MY LIFE");
 for(const v of [{...j,servertitle:'Different Radio'},{...j,streamstatus:0},{...j,streampath:'/other'},{...j,songtitle:'Radio Gniezno'},{...j,songtitle:'TERAZ GRAMY'}])assert.equal(sandbox.parseBroadcaster(x,v).title,'');
});
test('0.1.71 K-pop identity and picon, same URL',()=>{
 const s={name:'RMF - K-pop',url:'https://rs6-krk2.rmfstream.pl/rmf_gamemusic'};
 const x=sandbox.broadcasterSource(s),now=1796722723000;
 assert.equal(x.type,'orb-rmf');assert.equal(x.orbId,46992);
 assert.equal(sandbox.parseBroadcaster(x,{alias:'pl.rmfgamemusic',stationId:46992,updated:1796722703,title:'Get A Guitar - RIIZE'},now).title,'Get A Guitar - RIIZE');
 const csv=fs.readFileSync('public/default_playlist.csv','utf8');
 assert.ok(csv.includes(s.name+'\t'+s.url+'\t0\tRMF - K-pop.png'));
 assert.ok(!csv.includes('RMF - Game Music\t'));
 assert.equal(sandbox.isTestStation(s),false);
});

test('0.1.72 stability requires repeated polls and different titles',()=>{
 let p=sandbox.advanceRdsStability(null,'A',0);
 for(const now of [30000,60000,90000,120000])p=sandbox.advanceRdsStability(p,now===120000?'B':'A',now);
 assert.equal(p.changed,true);assert.equal(p.count,5);assert.equal(p.last-p.first,120000);
 const reset=sandbox.advanceRdsStability(p,'C',200000);assert.equal(reset.count,1);assert.equal(reset.changed,false);
});
test('0.1.72 Android fallback identity',()=>{
 const s={name:'Radio Hit',url:'https://mpc.my-control-panel.eu/stream/radiohit'};
 assert.equal(sandbox.broadcasterSource({...s,url:'http://oxr85.internetdsl.tpnet.pl:8000/;'}),null);
 const x=sandbox.broadcasterSource(s),now=1796722722000;
 assert.equal(x.type,'hit-official');
 const fallback={type:'hit-orb'};
 assert.equal(sandbox.parseBroadcaster(fallback,{alias:'pl.radiohit1076',stationId:46153,updated:now/1000-30,iArtist:'A',iName:'B'},now).title,'A – B');
 assert.equal(sandbox.parseBroadcaster(fallback,{alias:'pl.other',stationId:46153,updated:now/1000-30,iArtist:'A',iName:'B'},now).title,'');
 assert.equal(sandbox.broadcasterSource({name:'Muzyczne Radio',url:'https://stream.rcs.revma.com/umvz3dg5072vv'}).type,'muzyczne-text');
});

test('0.1.72 automatic test distinguishes PCM, tracks and programme',()=>{
 const s=fs.readFileSync('public/app.js','utf8');const fn=s.slice(s.indexOf('function autoTestSummary('),s.indexOf('function saveAutoTest('));vm.runInContext(fn,sandbox);
 const summary=sandbox.autoTestSummary([{result:'WASM_PCM_CONFIRMED'},{result:'RDS_PROGRAM'}],[{title:'A',source:'x'},{title:'A',source:'x'},{title:'B',source:'x'}],119000);
 assert.equal(summary.pcm,'OK');assert.equal(summary.rds,'TITLE');assert.equal(summary.trackCount,2);
 assert.equal(sandbox.autoTestSummary([{result:'RDS_PROGRAM'}],[],120000).rds,'PROGRAM');assert.equal(sandbox.autoTestSummary([],[],0).audio,'FAIL');
});

test('0.1.73 exact mount and station noise',()=>{
 const s=fs.readFileSync('public/app.js','utf8');
 vm.runInContext(s.slice(s.indexOf('function statusMounts073('),s.indexOf('async function fetchStatusTitle(')),sandbox);
 vm.runInContext(s.slice(s.indexOf('function rdsNoise('),s.indexOf('function publishRds(')),sandbox);
 assert.ok(sandbox.statusMounts073({listenurl:'https://a.tunzilla.com/http://host:8000/stream'}).includes('/stream'));
 assert.ok(sandbox.statusMounts073({mount:'/live'}).includes('/live'));
 assert.ok(!sandbox.statusMounts073({listenurl:'http://host/other'}).includes('/stream'));
 assert.equal(sandbox.rdsNoise('Wasza Muzyka',{name:'Radio Park FM'}),true);
 assert.equal(sandbox.rdsNoise('POPradio 92,8 FM',{name:'Pop Radio'}),true);
 assert.equal(sandbox.rdsNoise('Artist - Song',{name:'Pop Radio'}),false);
});
test('0.1.73 configurable test duration',()=>{
 const s=fs.readFileSync('public/app.js','utf8');
 vm.runInContext(s.slice(s.indexOf('const AUTO_TEST_MS='),s.indexOf('let autoTest=null')),sandbox);
 assert.equal(sandbox.testDurationMs(5),300000);assert.equal(sandbox.testDurationMs(2),120000);assert.equal(sandbox.testDurationMs(0),300000);assert.equal(sandbox.testDurationMs(61),300000);
});

test('0.1.74 background clock excludes suspension and unverified playback',()=>{
 const s=fs.readFileSync('public/app.js','utf8');
 vm.runInContext(s.slice(s.indexOf('function testClock074('),s.indexOf('function testAudioHealthy074(')),sandbox);
 const c=sandbox.testClock074;
 assert.equal(c(1000,true,false,'play',true),0);
 assert.equal(c(1000,true,true,'play',true),1000);
 assert.equal(c(1000,true,true,'play',false),0);
 assert.equal(c(1000,true,true,'loading',true),0);
 assert.equal(c(1000,false,true,'pause',true),0);
 assert.equal(c(30000,false,true,'play',true),0);
 assert.equal(c(1000,false,false,'loading',false),1000);
});

test('0.1.75 completed Bezpieczna Podróż excluded and retests kept',()=>{
 assert.equal(sandbox.isTestStation({name:'Bezpieczna Podróż',url:'https://ssl-1.radiohost.pl:9162/;'}),false);
 assert.equal(sandbox.isTestStation({name:'Radio Kolor FM',url:'https://stream.rcs.revma.com/zbq79057xd3vv'}),false);
 assert.equal(sandbox.isTestStation({name:'Radio Gniezno',url:'http://stream3.nadaje.com:8012/;'}),false);
});
test('0.1.75 reports distinguish requested and actual decoders',()=>{
 assert.equal(sandbox.autoTestSummary([{result:'WASM_PCM_CONFIRMED'}],[],1000).engine,'WASM');
 assert.equal(sandbox.autoTestSummary([{result:'DSP_CONFIRMED'}],[],1000).engine,'STANDARD');
 assert.equal(sandbox.autoTestSummary([{result:'WASM_PCM_CONFIRMED'},{result:'DSP_CONFIRMED'}],[],1000).engine,'WASM+STANDARD');
 const m=JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8'));
 assert.equal(m.short_name,'ARadio PWA');assert.equal(m.icons.filter(i=>i.purpose==='maskable').length,2);
});

test('0.1.76 explicit iOS interruption state, no resume on user pause',()=>{
 const s=fs.readFileSync('public/app.js','utf8');
 const c={};vm.createContext(c);vm.runInContext(s.split('// BEGIN IOS INTERRUPTION 076')[1].split('// END IOS INTERRUPTION 076')[0],c);
 const d=c.iosInterruptionDecision076;
 const base={wanted:true,pending:false,session:'interrupted',context:'interrupted',signal:'session',healthy:false};
 assert.equal(d(base),'hold');
 assert.equal(d({...base,pending:true}),'wait');
 assert.equal(d({...base,pending:true,session:'active',context:'running'}),'resume');
 assert.equal(d({...base,pending:true,session:'inactive',context:'running'}),'wait');
 assert.equal(d({...base,pending:true,session:'active',context:'running',healthy:true}),'clear');
 assert.equal(d({...base,wanted:false,pending:true,session:'active'}),'ignore');
 assert.equal(d({...base,session:'inactive',context:'suspended'}),'ignore');
 assert.equal(d({...base,pending:true,session:'none',context:'interrupted',signal:'context'}),'wait');
 assert.equal(d({...base,pending:true,session:'none',context:'running',signal:'context'}),'resume');
});

 test('0.1.77 context-only interruption and pause correlation',()=>{
 const s=fs.readFileSync('public/app.js','utf8');const c={};vm.createContext(c);vm.runInContext(s.split('// BEGIN IOS INTERRUPTION 076')[1].split('// END IOS INTERRUPTION 076')[0],c);vm.runInContext(s.slice(s.indexOf('function iosPauseCorrelated077('),s.indexOf('function iosCancel076(')),c);
 const d=c.iosInterruptionDecision076,b={wanted:true,pending:false,session:'none',context:'interrupted',signal:'system-pause',healthy:false};
 assert.equal(d(b),'hold');assert.equal(d({...b,pending:true,signal:'visible'}),'wait');assert.equal(d({...b,pending:true,context:'running'}),'resume');assert.equal(d({...b,wanted:false}),'ignore');assert.equal(c.iosPauseCorrelated077(24,'none','interrupted'),true);assert.equal(c.iosPauseCorrelated077(3010,'none','interrupted'),false);assert.equal(c.iosPauseCorrelated077(24,'none','suspended'),false);
 });
 test('0.1.77 test queue is limited to selected scope and unique current stations',()=>{
 const s=fs.readFileSync('public/app.js','utf8');const c={isTestStation:x=>x.name==='pending'};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function testQueue077('),s.indexOf('function startAutoTest(')),c);const p={name:'pending',url:'p'},done={name:'done',url:'d'},missing={name:'pending',url:'other'};const q=c.testQueue077([p,done],[p,p,done,missing],'test');assert.equal(q.length,1);assert.equal(q[0].url,'p');assert.equal(c.testQueue077([p,done],[p,done,missing],'all').length,2);
 });

test('0.1.78 exact test allowlist excludes arbitrary imported stations',()=>{assert.equal(sandbox.isTestStation({name:'New station',url:'https://example.com/radio.mp3'}),false);assert.equal(sandbox.isTestStation({name:'Radio 7',url:'https://stream.radio7.pl:443/radio7.mp3'}),false);});
test('0.1.78 playlist import merges by URL without replacing old records',()=>{const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function mergePlaylist078('),s.indexOf("$('multiToggle').onclick")),c);const x=c.mergePlaylist078([{name:'old',url:'a'}],[{name:'changed',url:'a'},{name:'new',url:'b'}]);assert.equal(x.length,2);assert.equal(x[0].name,'old');assert.equal(x[1].url,'b');});
test('0.1.78 PCM shaping continuous and bounded',()=>{const s=fs.readFileSync('public/wasm-stream.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function shapePCM078('),s.indexOf('class AmigaWasmStream')),c);const f=c.shapePCM078;assert.equal(f(0),0);assert.equal(f(0.5),0.39);assert.ok(Math.abs(f(100))<=0.981);assert.equal(f(-1),-f(1));assert.ok(Math.abs(f(0.85/0.78+0.00001)-f(0.85/0.78-0.00001))<0.00003);});

test('0.1.79 keeps 0.1.78 checkpoints and excludes real suspension',()=>{const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function testSchema079('),s.indexOf('function testAudioHealthy074(')),c);assert.equal(c.testSchema079(78),true);assert.equal(c.testSchema079(79),true);assert.equal(c.testSchema079(77),false);assert.equal(c.testGap079(60000,10000),50000);assert.equal(c.testGap079(60000,undefined),0);assert.equal(c.testGap079(10000,60000),0);assert.equal(c.testClock074(50000,true,true,'play',true),0);});
test('0.1.79 background recovery respects manual pause, network and backoff',()=>{const s=fs.readFileSync('public/app.js','utf8');let starts=0;const c={isIOS:false,mode:'stop',navigator:{onLine:true},document:{hidden:true},testEvent079(){},saveAutoTest(){},start(){starts++}};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function testRetry079('),s.indexOf('function testSystemPause079(')),c);const t={background:true},i={station:{url:'x'},unhealthySince:1000,manualPause:true};assert.equal(c.testRetry079(t,i,false,5000),false);i.manualPause=false;c.navigator.onLine=false;assert.equal(c.testRetry079(t,i,false,5000),false);c.navigator.onLine=true;assert.equal(c.testRetry079(t,i,false,5000),true);assert.equal(starts,1);assert.equal(c.testRetry079(t,i,false,6000),false);assert.equal(c.testRetry079(t,i,true,7000),false);assert.equal(i.retryCount,0);});

test('0.1.80 Gniezno remains in playlist but is excluded from pending tests',()=>{const csv=fs.readFileSync('public/default_playlist.csv','utf8');assert.ok(csv.includes('Radio Gniezno\thttp://stream3.nadaje.com:8012/;\t'));assert.equal(sandbox.isTestStation({name:'Radio Gniezno',url:'http://stream3.nadaje.com:8012/;'}),false);});

test('0.1.87 tests eight daily schedules and Centrum',()=>{
 const csv=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0];
 const stations=csv.split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 assert.ok(stations.some(s=>s.name==='Radio Hit'&&sandbox.isTestStation(s)));
 assert.equal(sandbox.nativeRdsTrials081({type:'krakow',url:'https://example.com/stream'}).length,0);
});
test('0.1.81 rejects stale/wrong ORB, keeps partial metadata distinct',()=>{
 const now=Date.parse('2026-12-09T09:00:00Z'),v={alias:'pl.muzycznerad',updated:now/1000-60,iArtist:'Artist',iName:'Song'};
 assert.equal(sandbox.parseMuzyczneOrb081(v,now).title,'Artist – Song');
 assert.equal(sandbox.parseMuzyczneOrb081({...v,updated:now/1000-121},now).title,'');
 assert.equal(sandbox.parseMuzyczneOrb081({...v,alias:'pl.other'},now).title,'');
 assert.equal(sandbox.partialMuzyczne081('Rozmowa z gościem').kind,'partial');
 for(const x of ['Muzyczne Radio live','AD','https://foo.pl','A - B','103,8 FM','www.foo.pl'])assert.equal(sandbox.partialMuzyczne081(x).title,'');
});
test('0.1.81 exact fresh regional panel, rejects different station and old timestamp',()=>{
 const now=Date.parse('2026-12-09T09:00:30Z'),path='/playlista/lokalne/radio-krakow.html';
 const link={tagName:'A',textContent:'Artist - Song',getAttribute:()=>'/playlista/utwor/123.html'};
 const p={querySelector:()=>({getAttribute:()=>path}),querySelectorAll:()=>[{textContent:'TERAZ GRANE:',nextElementSibling:link}]};
 const doc={body:{textContent:'Aktualizacja danych: 10:00'},querySelectorAll:()=>[p]};
 assert.equal(sandbox.parseMediaPanel081(doc,path,now).title,'Artist - Song');
 assert.equal(sandbox.parseMediaPanel081(doc,'/other',now).title,'');
 assert.equal(sandbox.parseMediaPanel081({...doc,body:{textContent:'Aktualizacja danych: 09:50'}},path,now).title,'');
});
test('0.1.81 history is not counted as current music',()=>{
 const now=Date.parse('2026-12-09T09:00:00Z'),v={time_c:'2026-12-09 09:58:00',rs_artist:'Artist',rs_track:'Song'};
 assert.equal(sandbox.parseJardHistory081(JSON.stringify([v]),now).kind,'history');
 assert.equal(sandbox.parseJardHistory081(JSON.stringify([{...v,time_c:'2026-12-09 09:40:00'}]),now).title,'');
 assert.equal(sandbox.autoTestSummary([{result:'RDS_HISTORY'}],[],1000).rds,'HISTORY');
 assert.equal(sandbox.autoTestSummary([{result:'RDS_PARTIAL'}],[],1000).rds,'PARTIAL');
 assert.equal(sandbox.parseKrakowSchedule081({schedule:[{startsAt:'2026-12-09T09:00:00Z',endsAt:'2026-12-09T10:00:00Z',title:'Audycja'}]},now).kind,'programme');
 assert.equal(sandbox.parseFolkSchedule081({days:[{date:'2026-12-09',items:[{startTime:'08:00',isdaypart:true,title:'Poranek'}]}]},now).kind,'programme');
});

test('0.1.82 Worker exact allowlist, response identity, source and expiry',()=>{
 const now=Date.parse('2026-12-09T12:53:42Z');
 const folk={name:'Folk Radio',url:'https://streaming.g-news.pl:8030/fr1'};
 const v={ok:true,version:'0.1.7',id:'folk',station:folk.name,kind:'track',title:'DIKANDA – Zurawli',freshness:'timestamp-validated',remainingSeconds:70,source:'folk-live',checkedAt:new Date(now).toISOString()};
 assert.equal(sandbox.workerId082(folk),'folk');
 assert.equal(sandbox.workerId082({...folk,url:'https://example.com/fr1'}),null);
 assert.equal(sandbox.workerId082({name:'Radio Kolor FM',url:'https://stream.rcs.revma.com/zbq79057xd3vv'}),null);
 assert.equal(sandbox.parseWorker082(folk,v,now).title,v.title);
 assert.equal(sandbox.parseWorker082(folk,v,now).expiresAt,now+45000);
 assert.equal(sandbox.parseWorker082(folk,{...v,remainingSeconds:10},now+11000).title,'');
 assert.equal(sandbox.parseWorker082(folk,v,now+46000).title,'');
 assert.equal(sandbox.parseWorker082(folk,{...v,source:'folk-icecast',freshness:'unverified'},now).title,'');
 assert.equal(sandbox.parseWorker082(folk,{...v,id:'jard'},now).title,'');
 assert.equal(sandbox.parseWorker082(folk,{...v,ok:false},now).title,'');
 assert.equal(sandbox.parseWorker082(folk,{...v,kind:'programme',title:'Muzyka Inspirowana Folklorem',source:'folk-schedule',approximate:true},now).kind,'programme');
 assert.equal(sandbox.parseWorker082(folk,{...v,kind:'programme',title:'Audycja',source:'folk-schedule',approximate:true},now).title,'');
 const jard={name:'Radio Jard',url:'http://online.jard.pl:8744/jard1'};
 const history={...v,id:'jard',station:jard.name,kind:'history',source:'myradioonline-history',title:'ROBBIE WILLIAMS – Supreme',at:'2026-12-09 13:53:01'};
 assert.equal(sandbox.parseWorker082(jard,history,now).kind,'history');
 assert.equal(sandbox.parseWorker082(jard,{...history,at:'2026-12-09 13:40:00'},now).title,'');
 const muzyczne={name:'Muzyczne Radio',url:'https://stream.rcs.revma.com/umvz3dg5072vv'};
 assert.equal(sandbox.parseWorker082(muzyczne,{...v,id:'muzyczne',station:muzyczne.name,kind:'partial',source:'muzyczne-official',title:'DENIS FIRST, TYRON DIXON & IAGO'},now).kind,'partial');
 assert.equal(sandbox.rankRds082({title:'Track'}),4);
 assert.equal(sandbox.rankRds082({title:'Artist',kind:'partial'}),3);
 assert.equal(sandbox.rankRds082({title:'History',kind:'history'}),2);
 assert.equal(sandbox.rankRds082({title:'Programme',kind:'programme'}),1);
});
test('0.1.82 Worker rate limit across sessions, per station, 30 seconds',()=>{
 assert.equal(sandbox.workerDue082('krakow',100000),true);
 assert.equal(sandbox.workerDue082('krakow',129999),false);
 assert.equal(sandbox.workerDue082('krakow',130000),true);
 assert.equal(sandbox.workerDue082('folk',130000),true);
 assert.equal(sandbox.workerDue082('kolor',130000),false);
});

test('0.1.83 official Jard and Centrum validate Warsaw timestamps; untimed sources remain bounded',()=>{
 const now=Date.parse('2026-12-09T15:13:13Z');
 const jard={name:'Radio Jard',url:'http://online.jard.pl:8744/jard1'};
 assert.equal(sandbox.broadcasterSource(jard).type,'jard-official');
 assert.equal(sandbox.parseJardOfficial083({artist:'A',title:'B',date:'2026-12-09',time:'16:12'},now).title,'A – B');
 assert.equal(sandbox.parseJardOfficial083({artist:'A',title:'B',date:'2026-12-08',time:'16:12'},now).title,'');
 const v={ok:true,version:'0.1.9',kind:'track',title:'A – B',checkedAt:new Date(now).toISOString(),freshness:'timestamp-validated'};
 assert.equal(sandbox.parseWorker082(jard,{...v,station:jard.name,id:'jard',source:'jard-official',at:'2026-12-09 16:12:00'},now).title,v.title);
 const centrum={name:'Radio Centrum',url:'http://shot4.inten.pl:8888/rcfm.mp3'};
 const c={...v,station:centrum.name,id:'centrum',source:'centrum-official',at:'2026-12-09 16:12:33'};
 assert.equal(sandbox.parseWorker082(centrum,c,now).title,v.title);
 assert.equal(sandbox.parseWorker082(centrum,{...c,at:'2026-12-09 16:14:33'},now).title,'');
 assert.equal(sandbox.parseWorker082(centrum,{...c,at:'2026-12-09 15:52:33'},now).title,'');
 for(const [name,url,id] of [['Nasze Radio','https://online.nasze.fm:8443/stream','nasze'],['Radio Parada','https://stream4.nadaje.com:15275/live','parada']]){
  const s={name,url},p={...v,station:name,id,source:id+'-official',freshness:'unverified'};
  assert.equal(sandbox.parseWorker082(s,p,now).untimed,true);
  assert.equal(sandbox.parseWorker082(s,{...p,source:'jard-official'},now).title,'');
  assert.equal(sandbox.acceptUntimed083(id,'A – B',now),true);
  assert.equal(sandbox.acceptUntimed083(id,'A – B',now+720001),false);
  assert.equal(sandbox.acceptUntimed083(id,'C – D',now+720002),true);
 }
 assert.equal(sandbox.externalTrial083({type:'jard'}),true);
 assert.equal(sandbox.externalTrial083({type:'revma'}),false);
});

test('0.1.84 Worker programme/history distinguished; Vibe exact catalogue ID',()=>{
 const now=Date.parse('2026-12-09T22:54:51Z'),v={ok:true,version:'0.1.10',checkedAt:new Date(now).toISOString()};
 const r={name:'Radio 7',url:'https://stream.radio7.pl:443/radio7.mp3'};
 assert.equal(sandbox.parseWorker082(r,{...v,station:r.name,id:'radioseven',kind:'programme',title:'Nocna zmiana',source:'radio7-schedule'},now).kind,'programme');
 assert.equal(sandbox.parseWorker082(r,{...v,station:r.name,id:'radioseven',kind:'track',title:'A – B',source:'radio7-schedule'},now).title,'');
 const c={name:'Radio Centrum',url:'http://shot4.inten.pl:8888/rcfm.mp3'};
 assert.equal(sandbox.parseWorker082(c,{...v,id:'centrum',station:c.name,kind:'history',source:'rc-fm-history',at:'2026-12-09 23:53:00',title:'A – B'},now).kind,'history');
 const s={name:'RMF Vibe',url:'https://rs103-krk.rmfstream.pl/rmf_vibe'};
 assert.equal(sandbox.broadcasterSource(s).id,'234');assert.equal(sandbox.workerId082(s),null);
 assert.equal(sandbox.workerId082({name:'RMF - Vibe',url:'https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk'}),null);
 assert.equal(sandbox.testDurationMs(1),60000);
});

test('0.1.85 history title first, technical labels filtered, Pop assignment with trailing comments',()=>{
 const s={name:'Radio Centrum',url:'http://shot4.inten.pl:8888/rcfm.mp3'};
 const now=Date.parse('2026-12-10T05:36:25Z'),v={ok:true,version:'0.1.11',id:'centrum',station:s.name,kind:'history',source:'rc-fm-history',at:'2026-12-10 06:35:00',checkedAt:new Date(now).toISOString(),title:"BAND AID – DO THEY KNOW IT'S CHRISTMAS"};
 const m=sandbox.parseWorker082(s,v,now);assert.equal(m.kind,'history');
 assert.equal(sandbox.nonTrackDisplay085(m),"BAND AID – DO THEY KNOW IT'S CHRISTMAS (ostatnio grano 06:35)");
 for(const title of ['Historia utworów','Teraz gramy','Playlista','Historia utworów – Utwór','Wykonawca – Playlista']){
  assert.equal(sandbox.rdsNoise(title,s),true);assert.equal(sandbox.parseWorker082(s,{...v,title},now).title,'');
 }
 assert.equal(sandbox.rdsNoise(v.title,s),false);
 assert.equal(sandbox.popData085('window.PRPS_DATA = {"schedule":{"thursday":[]},"metadataEnabled":false}; /* ]]> */').metadataEnabled,false);
});

test('0.1.86 entity decoding is text only and handles Polish quotation marks',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function cleanRds('),s.indexOf('function rdsNoise(')),c);
 assert.equal(c.cleanRds('Poranek z Radiem &#8222;OKO&#8221;'),'Poranek z Radiem „OKO”');
 assert.equal(c.cleanRds('A &amp; B &#x2013; C &nbsp; D'),'A & B – C D');
 assert.equal(c.cleanRds('&lt;img src=x&gt;'),'<img src=x>');
 assert.equal(c.cleanRds('&#x110000;'),'�');
});
test('0.1.86 report includes programme and provider without counting as track',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function autoTestSummary('),s.indexOf('function saveAutoTest(')),c);
 const url='https://example.test/rds/wnet',events=[{result:'RDS_WORKER_RESULT',url,detail:'OK_PROGRAM; '+JSON.stringify({kind:'programme',source:'wnet-schedule'})},{result:'RDS_PROGRAM',url,detail:'MiŚ',time:'now'},{result:'RDS_PROGRAM',url,detail:'MiŚ',time:'later'}];
 const r=c.autoTestSummary(events,[],60000);
 assert.equal(r.rds,'PROGRAM');assert.equal(r.trackCount,0);assert.equal(r.programmeCount,1);
 assert.equal(r.programmes[0],'MiŚ');assert.equal(r.programmeSources[0],url);assert.equal(r.sources[0],url);assert.equal(r.observations[0].provider,'wnet-schedule');
});

test('0.1.87 daily schedule validates station and date, local selection has real gaps',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={read:(k,v)=>v,uradioDay:()=> '2026-12-10',warsawTime:()=>({day:3,minute:600}),cleanRds:v=>typeof v==='string'?v:'',rdsNoise:()=>false,workerStation091:sandbox.workerStation091,REGIONAL_WORKER_091_IDS:new Set(['rkk','gdansk','gdanskregiony','prwest','preast'])};vm.createContext(c);vm.runInContext(s.split('// BEGIN DAILY SCHEDULE 087')[1].split('// END DAILY SCHEDULE 087')[0],c);
 const now=Date.parse('2026-12-10T09:00:00Z'),station={name:'Radio Hit'},j={ok:true,kind:'schedule',id:'hit',station:station.name,source:'hit-schedule',date:'2026-12-10',day:3,checkedAt:new Date(now).toISOString(),slots:[{start:600,end:660,title:'Godzina z Polską muzyką'}]};
 const r=c.scheduleSnapshot087(station,'hit',j,now);assert.equal(c.scheduleLocal087(r,600).title,j.slots[0].title);assert.equal(c.scheduleLocal087(r,660),null);
 assert.equal(c.scheduleSnapshot087(station,'hit',{...j,date:'2026-12-09'},now),null);
 assert.equal(c.scheduleSnapshot087(station,'hit',{...j,slots:[...j.slots,{start:620,end:700,title:'Overlap'}]},now),null);
});
test('0.1.87 quick duration is 20 seconds, schedule gap is not unavailable',()=>{
 assert.equal(sandbox.testDurationMs(1/3),20000);
 assert.equal(sandbox.autoTestSummary([{result:'RDS_SCHEDULE_GAP'}],[],19000).rds,'PROGRAM_GAP');
 assert.equal(sandbox.autoTestSummary([{result:'RDS_SCHEDULE_UNAVAILABLE'}],[],19000).rds,'SCHEDULE_UNAVAILABLE');
});

test('0.1.88 programme display uses one prefix and overflow scroll is proportional',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.split('// BEGIN RDS DISPLAY 088')[1].split('// END RDS DISPLAY 088')[0],c);
 assert.equal(c.programmeDisplay088('HITOGRANIE'),'Ramówka: HITOGRANIE');
 assert.equal(c.rdsScrollPlan088(90,100),null);assert.equal(c.rdsScrollPlan088(200,0),null);
 const p=c.rdsScrollPlan088(340,100);assert.equal(p.distance,240);assert.equal(p.duration,13000);assert.equal(p.keyframes.at(-1).transform,'translateX(-240px)');
 assert.ok(s.includes("programmeDisplay088(result.title)"));assert.ok(s.includes("programmeDisplay088(title)"));
 const h=fs.readFileSync('public/index.html','utf8');assert.ok(h.includes('id="rdsViewport088"'));
});

test('0.1.89 media progress requires same healthy session and plausible advancement',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={};vm.createContext(c);vm.runInContext(s.split('// BEGIN BG PROGRESS 089')[1].split('// END BG PROGRESS 089')[0],c);
 const p={seq:1,position:100,healthy:true};
 assert.equal(c.mediaProgress089(p,{...p,position:112},12000),12000);
 assert.equal(c.mediaProgress089(p,{...p,position:100},12000),0);
 assert.equal(c.mediaProgress089(p,{...p,seq:2,position:112},12000),0);
 assert.equal(c.mediaProgress089(p,{...p,healthy:false,position:112},12000),0);
 assert.equal(c.mediaProgress089(p,{...p,position:140},12000),0);
 assert.equal(c.mediaProgress089(p,{...p,position:99},12000),0);
});

test('0.1.90 native import preserves custom stations and existing names/URLs',()=>{
 const s=fs.readFileSync('public/app.js','utf8'),c={isImported090:s=>['new','maxx','custom-conflict'].includes(s.name)};
 vm.createContext(c);vm.runInContext(s.split('// BEGIN NATIVE IMPORT 090')[1].split('// END NATIVE IMPORT 090')[0],c);
 const r=c.migrateNative090([{name:'old',url:'a'},{name:'custom-conflict',url:'custom'},{name:'private',url:'p'}],[{name:'maxx',url:'b'},{name:'new',url:'c'},{name:'custom-conflict',url:'d'}],'old','a','maxx','b');
 assert.equal(JSON.stringify(r.map(x=>[x.name,x.url])),JSON.stringify([['maxx','b'],['custom-conflict','custom'],['private','p'],['new','c']]));
 const rows=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0].split('\n').filter(l=>l&&!l.startsWith('#')).map(l=>l.split('\t'));
 assert.equal(new Set(rows.map(r=>r[1])).size,281);
 assert.equal(rows.filter(r=>r[0]==='RMF MAXX Poznań').length,1);
 assert.equal(rows.filter(r=>r[0]==='RMF - Maxxx').length,0);
});


test('Native import official metadata candidates are exact and use known channel ID formats',()=>{
 const imported=JSON.parse(fs.readFileSync('assets/native-import/manifest.json','utf8')).stations;
 for(const s of imported){
  const zpr=s.url.match(/^https:\/\/waw\.ic\.smcdn\.pl\/(\d+)-1\.aac$/);
  const euro=s.url.match(/^https?:\/\/(?:ch|chi|ml|zt|an)\.cdn\.eurozet\.pl\/([A-Z0-9]+)\.mp3$/);
  if(!zpr&&!euro)continue;
  const x=sandbox.broadcasterSource(s);
  if(s.name==='Radio Super Express'){
   assert.equal(x.type,'zpr-hls-108');assert.equal(x.id,'https://liveradio.timesa.pl/6260-1-noad.aac/chunklist.m3u8');
   assert.equal(sandbox.broadcasterSource({...s,url:'https://example.com/other'}),null);continue;
  }
  assert.equal(x.type,zpr?'zpr':'euro',s.name);assert.equal(x.id,s.name==='Radio ZET Latino'?'zetlat_new':zpr?zpr[1]:euro[1].toLowerCase()+'_new');
  assert.equal(sandbox.broadcasterSource({...s,url:'https://example.com/other'}),null);
 }
 assert.equal(sandbox.parseBroadcaster({type:'rmf'},[]).reason,'RMF_NO_CURRENT');
 assert.equal(sandbox.parseBroadcaster({type:'rmf'},[{order:0,timestamp:1,lenght:'200',author:'A',title:'B'}]).reason,'RMF_STALE_OR_FUTURE');
});

test('0.1.91 regional Worker routes validate exact stream, antenna and metadata kind',()=>{
 const rows=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0].split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 const station=name=>rows.find(x=>x.name===name),now=Date.parse('2026-12-10T09:00:00Z'),checkedAt=new Date(now).toISOString();
 for(const [name,id] of [['Radio Katowice','katowice'],['Radio Kraków Kultura','rkk'],['Radio Rzeszów','rzeszow'],['Radio Olsztyn','olsztyn'],['Radio Gdańsk','gdansk'],['Radio Gdańsk Regiony','gdanskregiony'],['Radio Poland','prwest'],['Polskie Radio Dla Zagranicy','preast']]){
  const st=station(name);assert.equal(sandbox.workerId082(st),id);assert.equal(sandbox.broadcasterSource(st).type,id==='rzeszow'?'rzeszow-icecast-108':'regional-worker-091');assert.equal(sandbox.workerId082({...st,url:'https://example.test/other'}),null);
 }
 const kat=station('Radio Katowice'),k={ok:true,id:'katowice',station:kat.name,checkedAt,kind:'track',title:'Artist – Song',source:'katowice-official',freshness:'unverified'};
 assert.equal(sandbox.parseWorker082(kat,k,now).untimed,true);
 assert.equal(sandbox.parseWorker082(kat,{...k,source:'olsztyn-official'},now).title,'');
 const r=station('Radio Rzeszów'),p={ok:true,id:'rzeszow',station:r.name,checkedAt,kind:'partial',title:'W dobrym tonie',metadataType:'unclassified',source:'rzeszow-official-icecast',freshness:'timestamp-validated',remainingSeconds:60};
 assert.equal(sandbox.parseWorker082(r,p,now).kind,'partial');
 assert.equal(sandbox.parseWorker082(r,{...p,remainingSeconds:0},now).title,'');
 assert.equal(sandbox.parseWorker082(r,{...p,metadataType:'track'},now).title,'');
 const west=station('Radio Poland'),east=station('Polskie Radio Dla Zagranicy');
 const q={ok:true,id:'prwest',station:'Polskie Radio dla Zagranicy – Zachód',checkedAt,kind:'programme',title:'Central Europe Today',source:'pr-official-schedule',remainingSeconds:1200};
 assert.equal(sandbox.parseWorker082(west,q,now).kind,'programme');
 assert.equal(sandbox.parseWorker082(east,q,now).title,'');
 assert.equal(sandbox.parseWorker082(west,{...q,station:'Polskie Radio dla Zagranicy – Wschód'},now).title,'');
 const noMetadata=vm.runInContext('noMetadata',sandbox);
 const uk=station('Українське радіо');assert.equal(noMetadata(uk),true);
 assert.equal(noMetadata({...uk,url:'https://example.test/other'}),false);
 assert.ok(!rows.some(x=>['Radio Łódź Extra','Radio Kraków Sportowy'].includes(x.name)));
});

test('0.1.91 separate foreign programme snapshots cannot cross antennas',()=>{
 const now=Date.parse('2026-12-10T09:00:00Z');
 const west={name:'Radio Poland',url:'http://mp3.polskieradio.pl:8908/;'},east={name:'Polskie Radio Dla Zagranicy',url:'http://stream3.polskieradio.pl:8914/;'};
 const j={ok:true,kind:'schedule',id:'prwest',station:'Polskie Radio dla Zagranicy – Zachód',source:'prwest-schedule',date:'2026-12-10',day:3,checkedAt:new Date(now).toISOString(),slots:[{start:600,end:660,title:'Central Europe Today'}]};
 const r=sandbox.scheduleSnapshot087(west,'prwest',j,now);
 assert.equal(r.station,west.name);
 assert.equal(sandbox.scheduleSnapshot087(east,'preast',j,now),null);
 assert.equal(sandbox.scheduleSnapshot087(west,'prwest',{...j,station:'Polskie Radio dla Zagranicy – Wschód'},now),null);
 assert.equal(sandbox.scheduleSnapshot087(west,'prwest',{...j,date:'2026-12-03'},now),null);
});

test('0.1.93 large broadcaster groups never use Worker routes',()=>{
 const rows=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0].split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 for(const st of rows){
  const x=sandbox.broadcasterSource(st);
  if(/^RMF/i.test(st.name)||['rmf','orb-rmf','maxx','euro','zpr'].includes(x?.type))assert.equal(sandbox.workerId082(st),null,st.name);
 }
 const app=fs.readFileSync('public/app.js','utf8');
 assert.ok(!app.includes('fetchRmf092'));assert.ok(!app.includes('parseRmfWorker092'));
});


 test('0.1.94 27 additional RMF exact URL and identity mappings without Worker',()=>{
 const entries=[{"name":"RMF - 36 lat RMF FM","url":"https://rs103-krk.rmfstream.pl/rmf_20lat","id":"82","alias":"pl.25latrmffm","orbId":46988},{"name":"RMF - Sizeer FM","url":"https://rs201-krk-cyfronet.rmfstream.pl/sizeer_fm","id":"148","alias":"pl.rmfsizeerfm","orbId":46966},{"name":"RMF 2 Pop","url":"https://rs103-krk.rmfstream.pl/rmf_2","id":"94","alias":"pl.rmf2pop","orbId":46973},{"name":"RMF 3 Pop-Rock","url":"https://rs203-krk-cyfronet.rmfstream.pl/rmf_3","id":"95","alias":"pl.rmf3","orbId":1486},{"name":"RMF 5 Łagodne przeboje","url":"https://rs101-krk-cyfronet.rmfstream.pl/rmf_5","id":"97","alias":"pl.rmf5","orbId":1488},{"name":"RMF 60s","url":"https://rs201-krk.rmfstream.pl/rmf_60s","id":"44","alias":"pl.rmf60s","orbId":1872},{"name":"RMF Alternatywa","url":"https://rs103-krk.rmfstream.pl/rmf_alternatywa","id":"28","alias":"pl.rfmalternatywa","orbId":1503},{"name":"RMF Blues","url":"https://rs203-krk.rmfstream.pl/rmf_blues","id":"39","alias":"pl.rmfblues","orbId":1500},{"name":"RMF Cafe","url":"https://rs203-krk.rmfstream.pl/rmf_studencka_impreza","id":"163","alias":"pl.rmfstudenckaimpreza","orbId":46918},{"name":"RMF Dla dzieci","url":"https://rs103-krk.rmfstream.pl/rmf_baby","id":"43","alias":"pl.audiobookdladzieci","orbId":46987},{"name":"RMF Klasyka polskiego hip hopu","url":"https://rs203-krk.rmfstream.pl/rmf_ziom","id":"52","alias":"pl.rmfpolskihiphop","orbId":47068},{"name":"RMF Muzyka filmowa","url":"https://rs102-krk.rmfstream.pl/rmf_muzyka_filmowa","id":"33","alias":"pl.rmfmuzykaflmowa","orbId":1510},{"name":"RMF Największe polskie przeboje","url":"https://rs103-krk.rmfstream.pl/npp_rmf_on","id":"127","alias":"pl.najwiekszepolskieprzeboje","orbId":46975},{"name":"RMF Pobudka","url":"https://rs201-krk.rmfstream.pl/rmf_pobudka","id":"165","alias":"pl.rmfpobudka","orbId":46985},{"name":"RMF Polski hip hop","url":"https://rs102-krk.rmfstream.pl/rmf_trend_sounds","id":"158","alias":"pl.rmftrendsounds","orbId":46986},{"name":"RMF Poplista","url":"https://rs202-krk.rmfstream.pl/rmf_poplista","id":"8","alias":"pl.rmfpoplista","orbId":1502},{"name":"RMF Przeboje lata 2026","url":"https://rs103-krk.rmfstream.pl/rmf_top4","id":"173","alias":"pl.hitydekady2010","orbId":88929},{"name":"RMF Przebój roku 2025","url":"https://rs103-krk.rmfstream.pl/rmf_przeboj_roku","id":"19","alias":"pl.przebjroku2019","orbId":88930},{"name":"RMF Rock","url":"https://rs103-krk.rmfstream.pl/rmf_rock","id":"1","alias":"pl.rmfrock","orbId":1501},{"name":"RMF Rock progresywny","url":"https://rs103-krk.rmfstream.pl/rmf_rock_progresywny","id":"84","alias":"pl.rfmrockprogresywny","orbId":1517},{"name":"RMF Słoneczne przeboje","url":"https://rs102-krk-cyfronet.rmfstream.pl/rmf_sloneczne_przeboje","id":"10","alias":"pl.rmfsloneczneprzeboje","orbId":1496},{"name":"RMF Styl","url":"https://rs202-krk-cyfronet.rmfstream.pl/rmf_styl","id":"79","alias":"pl.rmfstyl","orbId":1482},{"name":"RMF Świąteczne nowości 2026","url":"https://rs103-krk.rmfstream.pl/rmf_top","id":"168","alias":"pl.fresh2020","orbId":88923},{"name":"RMF Święta","url":"https://rs103-krk.rmfstream.pl/rmf_swieta","id":"17","alias":"pl.rfmswieta","orbId":1515},{"name":"RMF Top 30 święta","url":"https://rs103-krk.rmfstream.pl/rmf_top_30_swieta","id":"128","alias":"pl.rmftop30swieta","orbId":46981},{"name":"RMF Viral","url":"https://rs103-krk.rmfstream.pl/rmf_bravo","id":"12","alias":"pl.rfmbravo","orbId":1504},{"name":"RMF - Lista Przebojów Muzyki Filmowej RMF Classic","url":"https://rs103-krk.rmfstream.pl/rmf_top3","id":"172","alias":"pl.maxxx2019","orbId":88921}];
 for(const row of entries){const x=sandbox.broadcasterSource({name:row.name,url:row.url});assert.equal(x.type,'orb-rmf',row.name);assert.equal(x.alias,row.alias);assert.equal(x.orbId,row.orbId);assert.equal(sandbox.workerId082(row),null);assert.notEqual(sandbox.broadcasterSource({...row,url:'https://example.test/other'})?.type,'orb-rmf');}
 });

test('0.1.95 film chart programme marker is not a track; progressive age remains bounded',()=>{
 const now=Date.parse('2026-12-10T13:40:00Z');
 const x=sandbox.broadcasterSource({name:'RMF - Lista Przebojów Muzyki Filmowej RMF Classic',url:'https://rs103-krk.rmfstream.pl/rmf_top3'});
 const j={alias:x.alias,stationId:x.orbId,updated:now/1000-60,title:'Lista Przebojów Muzyki Filmowej - ZLPMF11'};
 assert.equal(sandbox.parseBroadcaster(x,j,now).kind,'programme');assert.equal(sandbox.parseBroadcaster(x,{...j,title:'ZLPMF11 - Lista Przebojów Muzyki Filmowej'},now).title,'Lista Przebojów Muzyki Filmowej');assert.equal(sandbox.parseBroadcaster(x,{...j,title:'Lumière - Lorien Testard'},now).kind,undefined);
 assert.equal(sandbox.parseBroadcaster(x,{...j,updated:now/1000-601},now).title,'');
 const p=sandbox.broadcasterSource({name:'RMF Rock progresywny',url:'https://rs103-krk.rmfstream.pl/rmf_rock_progresywny'});
 assert.equal(sandbox.parseBroadcaster(p,{alias:p.alias,stationId:p.orbId,updated:now/1000-601,title:'Duel With The Devil - Transatlantic'},now).reason,'ORB_STALE');
});

test('0.1.95 reverified RMF aliases and reject repeated film selector',()=>{
 const entries={"RMF Classic rock":{"url":"https://rs103-krk.rmfstream.pl/rmf_classic_rock","alias":"pl.rfmclassicrock","orbId":1514},"RMF Mainstage":{"url":"https://rs103-krk.rmfstream.pl/rmf_club","alias":"pl.rfmclub","orbId":1511},"RMF Top 2026 disco polo":{"url":"https://rs103-krk.rmfstream.pl/rmf_top2","alias":"pl.2019discopolo","orbId":88927}};for(const [name,x] of Object.entries(entries)){const source=sandbox.broadcasterSource({name,url:x.url});assert.equal(source.alias,x.alias);assert.equal(source.orbId,x.orbId);assert.equal(sandbox.workerId082({name,url:x.url}),null);}
 const now=Date.parse('2026-12-10T14:00:00Z'),x=sandbox.broadcasterSource({name:'RMF - Lista Przebojów Muzyki Filmowej RMF Classic',url:'https://rs103-krk.rmfstream.pl/rmf_top3'});assert.equal(sandbox.parseBroadcaster(x,{alias:x.alias,stationId:x.orbId,updated:now/1000-60,title:'fPAT02A - fPAT02A'},now).reason,'ORB_TECHNICAL_CODE');
});

test('0.1.97 RMF URadio exact identities and explicitly labelled history',()=>{
 const entries={"RMF Disco polo":{"url":"https://rs103-krk.rmfstream.pl/rmf_disco_polo","uid":83,"rmfId":"110"},"RMF - FRESH Polskie":{"url":"https://rs103-krk.rmfstream.pl/rmf_top20","uid":165,"rmfId":"271"},"RMF MAXX Dance":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_dance","uid":113695,"rmfId":"272"},"RMF - TOP 100 Muzyki Filmowej":{"url":"https://rs103-krk.rmfstream.pl/rmf_top11","uid":113674,"rmfId":"245"},"RMF Crush":{"url":"https://rs103-krk.rmfstream.pl/rmf_top9","uid":113679,"rmfId":"243"}};
 const now=Date.parse('2026-12-10T14:00:00Z'),time=now/1000-60;
 for(const [name,m] of Object.entries(entries)){
  const s={name,url:m.url},primary=sandbox.broadcasterSource(s);
  assert.equal(primary.type,'rmf',name);
  const routes=sandbox.nativeRdsTrials081(primary);
  assert.equal(routes.length,1);assert.equal(routes[0].id,'https://uradio.pl/api/widget/'+m.uid+'/playlist?offset=0');
  assert.equal(sandbox.workerId082(s),null);
  assert.equal(sandbox.nativeRdsTrials081({...primary,url:'https://example.test/other'}).length,0);
 }
 const j={songs:[{time,song:'Kaipa',artist:'Total Förvirring'}]};
 const r=sandbox.parseRmfUradioHistory097(j,now);
 assert.equal(r.title,'Kaipa – Total Förvirring');assert.equal(r.kind,'history');assert.equal(r.at,'2026-12-10T14:59');
 assert.equal(sandbox.parseRmfUradioHistory097(j,now+300000).title,'');
 assert.equal(sandbox.parseRmfUradioHistory097({songs:[{time,song:'unknown',artist:'Track'}]},now).title,'');
 assert.equal(sandbox.parseRmfUradioHistory097({songs:[{time:time+10,song:'',artist:'Track'},j.songs[0]]},now).title,'');
 assert.equal(sandbox.parseRmfUradioHistory097({songs:[]},now).title,'');
});


test('Both confirmed RMF24 stations are name only',()=>{
 assert.equal(vm.runInContext("noMetadata({name:'RMF - RADIO RMF24',url:'https://rs103-krk.rmfstream.pl/rmf_24'})",sandbox),true);
 assert.equal(vm.runInContext("noMetadata({name:'RMF24 WROCŁAW',url:'https://rs103-krk.rmfstream.pl/rmf_24_wroc'})",sandbox),true);
});


test('RMF MAXX Poznan is intentionally name only in PWA',()=>{
 assert.equal(vm.runInContext("noMetadata({name:'RMF MAXX Poznań',url:'https://rs103-krk.rmfstream.pl/rmf_maxxx_poz'})",sandbox),true);
 assert.equal(sandbox.isTestStation({name:'RMF MAXX Poznań',url:'https://rs103-krk.rmfstream.pl/rmf_maxxx_poz'}),false);
 assert.equal(vm.runInContext("noMetadata({name:'RMF - Maxxx',url:'https://rs103-krk.rmfstream.pl/rmf_maxxx'})",sandbox),false);
});

test('0.1.98 nine additional exact RMF URadio history mappings, never live or Worker',()=>{
 const entries={"RMF - FRESH Pop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top16","uid":113680,"rmfId":"267"},"RMF - FRESH Dance":{"url":"https://rs103-krk.rmfstream.pl/rmf_top17","uid":113681,"rmfId":"268"},"RMF - FRESH Hip Hop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top19","uid":113682,"rmfId":"270"},"RMF - FRESH Polski Hip Hop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top18","uid":113684,"rmfId":"269"},"RMF Vibe":{"url":"https://rs103-krk.rmfstream.pl/rmf_vibe","uid":66,"rmfId":"234"},"RMF MAXX Hop Bęc":{"url":"https://rs103-krk.rmfstream.pl/rmf_hop_bec","uid":104,"rmfId":"22"},"RMF MAXX New Hits":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_new_hits","uid":113699,"rmfId":"274"},"RMF MAXX Rap":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_rap","uid":113698,"rmfId":"273"},"RMF Polska alternatywa":{"url":"https://rs103-krk.rmfstream.pl/rmf_polska_alternatywa","uid":113683,"rmfId":"235"}};
 const csv=fs.readFileSync('public/default_playlist.csv','utf8');
 for(const [name,m] of Object.entries(entries)){
  assert.ok(csv.includes(name+'\t'+m.url+'\t'),name);
  const s={name,url:m.url},primary=sandbox.broadcasterSource(s);
  assert.equal(primary.type,'rmf',name);assert.equal(String(primary.id),m.rmfId);
  assert.equal(sandbox.workerId082(s),null);
  const routes=sandbox.nativeRdsTrials081(primary);
  assert.equal(routes.length,1);assert.equal(routes[0].id,'https://uradio.pl/api/widget/'+m.uid+'/playlist?offset=0');
  assert.equal(sandbox.nativeRdsTrials081({...primary,id:'0'}).length,0);
  assert.equal(sandbox.nativeRdsTrials081({...primary,url:'https://example.test/other'}).length,0);
 }
 const now=Date.parse('2026-12-10T21:24:00Z'),time=now/1000;
 assert.equal(sandbox.parseRmfUradioHistory097({songs:[{time:time-300,song:'Alan Walker / Raul',artist:'YUME'}]},now).kind,'history');
 assert.equal(sandbox.parseRmfUradioHistory097({songs:[{time:time-325,song:'Alan Walker / Raul',artist:'YUME'}]},now).title,'');
});

test('0.1.99 RMF 20s Tuneping pilot, exact route and expiry',()=>{
 const s={name:'RMF 20s',url:'https://rs103-krk.rmfstream.pl/rmf_20s'},primary=sandbox.broadcasterSource(s);
 assert.equal(sandbox.tunepingRoute099(primary).type,'tuneping-rmf-099');assert.equal(sandbox.nativeRdsTrials081(primary).length,1);assert.equal(sandbox.workerId082(s),null);
 assert.equal(sandbox.tunepingRoute099({...primary,id:'239'}),null);assert.equal(sandbox.tunepingRoute099({...primary,url:'https://example.test/stream'}),null);
 const now=Date.parse('2026-12-12T07:23:20Z');
 const row={station:{id:'f175f5e9-c4b1-4f66-8eee-6da33b5bb397',name:s.name,stream_url:s.url},raw_title:'Mood - 24KGOLDN / Iann Dior',artist:'Mood',title:'24KGOLDN / Iann Dior',classification:'song',method:'icy',confirmed_at:'2026-12-12T07:23:19.183Z',is_stale:false};
 const parse=(patch={},at=now)=>sandbox.parseTuneping099({data:[{...row,...patch}],missing:[]},at);
 assert.equal(parse().title,'24KGOLDN / Iann Dior – Mood');assert.equal(parse().expiresAt,Date.parse(row.confirmed_at)+300000);
 assert.equal(parse({artist:row.title,title:row.artist}).title,parse().title);
 assert.equal(parse({is_stale:true}).title,'');assert.equal(parse({},now+180000).title,parse().title);assert.equal(parse({},now+300000).title,'');
 assert.equal(parse({classification:'programme'}).title,'');assert.equal(parse({method:'other'}).title,'');
 assert.equal(parse({raw_title:'unrelated'}).title,'');assert.equal(JSON.parse(parse({raw_title:'unrelated'}).detail).raw,'unrelated');assert.equal(parse({artist:'unknown'}).title,'');
 assert.equal(parse({station:{...row.station,stream_url:'https://example.test/other'}}).title,'');
 assert.equal(sandbox.parseTuneping099({data:[],missing:[row.station.id]},now).title,'');
});

test('0.1.100 Tuneping 30-second polling with retained local budget and backoff',()=>{
 const now=Date.parse('2026-12-12T09:00:00Z'),due=sandbox.tunepingDue100;
 assert.equal(due([],0,now),true);
 assert.equal(due([now-29999],0,now),false);
 assert.equal(due([now-30000],0,now),true);
 assert.equal(due(Array(899).fill(now-30000),0,now),true);
 assert.equal(due(Array(900).fill(now-30000),0,now),false);
 assert.equal(due([],now+1,now),false);
 assert.equal(due([],now,now),true);
});

test('0.1.101 Tuneping freshness and official retry configuration',()=>{
 assert.equal(vm.runInContext('TUNEPING_MAX_AGE_SECONDS',sandbox),300);
 assert.equal(vm.runInContext('TUNEPING_RMF_RETRY_MS',sandbox),900000);
 assert.equal(vm.runInContext('TUNEPING_POLL_MS',sandbox),30000);
 assert.ok(vm.runInContext('TUNEPING_099_URL',sandbox).endsWith('max_age_seconds=300'));
});

test('0.1.102 exact RMF Tuneping routes, shared quota and cross-station isolation',()=>{
 const configs=vm.runInContext('TUNEPING_RMF_102',sandbox),csv=fs.readFileSync('public/default_playlist.csv','utf8');
 assert.equal(configs.length,21);assert.equal(new Set(configs.map(s=>s.uuid)).size,21);
 for(const s of configs){assert.ok(csv.includes(s.name+'\t'+s.url+'\t'),s.name);const primary=sandbox.broadcasterSource(s),route=sandbox.tunepingRoute099(primary);if(['253','254','255'].includes(s.rmfId)){assert.equal(route,null);assert.equal(primary.type,'scoped-worker-105');assert.equal(primary.id,'rmf'+s.rmfId);}else{assert.ok(route,s.name);assert.equal(route.uuid,s.uuid);assert.equal(sandbox.nativeRdsTrials081(primary)[0].id,route.id);}assert.equal(sandbox.workerId082(s),null);assert.equal(sandbox.tunepingRoute099({...primary,id:'0'}),null);const now=Date.parse('2026-12-12T14:00:00Z'),row={station:{id:s.uuid,name:s.directoryName,stream_url:s.url},raw_title:'Song - Artist',artist:'Song',title:'Artist',classification:'song',method:'icy',confirmed_at:new Date(now).toISOString(),is_stale:false};assert.equal(sandbox.parseTuneping099({data:[row],missing:[]},now,s).title,'Artist – Song');assert.equal(sandbox.parseTuneping099({data:[{...row,station:{...row.station,id:'wrong'}}]},now,s).title,'');assert.equal(sandbox.parseTuneping099({data:[{...row,is_stale:true}]},now,s).title,'');}
});

test('Muzyczne Radio partial RDS display omits suffix without changing diagnostics',()=>{
 const s={name:'Muzyczne Radio',url:'https://stream.rcs.revma.com/umvz3dg5072vv'},r={title:'Artist',kind:'partial'};
 assert.equal(sandbox.nonTrackDisplay085(r,s),'Artist');
 assert.equal(sandbox.nonTrackDisplay085(r,{...s,url:'https://example.test/other'}),'Artist (częściowe RDS)');
 assert.equal(sandbox.nonTrackDisplay085({...r,kind:'history',at:'2026-12-12T12:30'},s),'Artist (ostatnio grano 12:30)');
 assert.equal(sandbox.rankRds082(r),3);assert.equal(r.kind,'partial');
});

test('Radio Katowice official daily schedule is active',()=>{
 const s={name:'Radio Katowice',url:'https://stream4.nadaje.com:9213/radiokatowice'};
 assert.equal(sandbox.workerId082(s),'katowice');assert.equal(vm.runInContext("DAILY_SCHEDULE_087_IDS.has('katowice')",sandbox),true);
 const now=Date.parse('2026-12-12T12:00:00Z'),j={ok:true,kind:'schedule',id:'katowice',station:s.name,source:'katowice-schedule',date:'2026-12-12',day:5,checkedAt:new Date(now).toISOString(),slots:[{start:720,end:840,title:'Magazyn',approximate:true}]};
 const snapshot=sandbox.scheduleSnapshot087(s,'katowice',j,now);assert.ok(snapshot);assert.equal(sandbox.scheduleLocal087(snapshot,780).title,'Magazyn');assert.equal(sandbox.scheduleLocal087(snapshot,840),null);assert.equal(sandbox.scheduleSnapshot087(s,'katowice',{...j,date:'2026-12-11'},now),null);
});

test('0.1.103 real Tuneping RMF fixtures: normalized order and technical ID rejection',()=>{
 const configs=vm.runInContext('TUNEPING_RMF_102',sandbox),now=Date.parse('2026-12-13T08:51:35Z');
 const fixtures=[
 ['RMF Leniwa niedziela','Ceilings - Lizzy McAlpine','Lizzy McAlpine','Ceilings','Lizzy McAlpine – Ceilings'],
 ['RMF Top 1000',"You're My Heart You're My Soul - Modern Talking",'Modern Talking',"You're My Heart You're My Soul","Modern Talking – You're My Heart You're My Soul"],
 ['RMF - FMF CLASSIC','3 Pieces in Baroque Style: I. Aria - Krzysztof Penderecki','3 Pieces in Baroque Style: I. Aria','Krzysztof Penderecki','Krzysztof Penderecki – 3 Pieces in Baroque Style: I. Aria'],
 ['RMF Classic Na pirackich wodach',"Kill the Filthy Pirate, I'll Wait - Geoff Zanelli","Kill the Filthy Pirate, I'll Wait",'Geoff Zanelli',"Geoff Zanelli – Kill the Filthy Pirate, I'll Wait"],
 ['RMF Classic Klasyka z werwą','kMOZ23B - kMOZ23B','kMOZ23B','kMOZ23B','']
 ];
 for(const [name,raw,artist,title,expected] of fixtures){
  const c=configs.find(x=>x.name===name);assert.ok(c,name);
  const row={station:{id:c.uuid,name:c.directoryName,stream_url:c.url},raw_title:raw,artist,title,track:null,classification:'song',method:'icy',confirmed_at:new Date(now-30000).toISOString(),is_stale:false};
  const result=sandbox.parseTuneping099({data:[row],missing:[]},now,c);assert.equal(result.title,expected,name);
  if(!expected)assert.equal(result.reason,'TUNEPING_TECHNICAL_CODE');
 }
 assert.equal(sandbox.rmfTechnical103('kMOZ23B','Other'),true);
 assert.equal(sandbox.rmfTechnical103('U2','One'),false);
});
test('0.1.103 shared daily quota, individual station cooldown',()=>{
 const now=1000000,due=sandbox.tunepingDue100;
 assert.equal(due([now-20000],0,now,0),true);
 assert.equal(due([now-20000],0,now,now-20000),false);
 assert.equal(due([now-30000],0,now,now-30000),true);
 assert.equal(due([now-599],0,now,0),false);
 assert.equal(due(Array(900).fill(now-30000),0,now,0),false);
 assert.equal(due([now-20000],now+1,now,0),false);
});
test('0.1.103 test candidates preserve new Tuneping cohort and remove verified exact identities',()=>{
 const csv=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0],list=csv.split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 const fresh=sandbox.pendingTestStations103(list);
 assert.equal(fresh.length,13);
 for(const s of list.filter(s=>['RMF 20s','Chillizet Covers','ESKA FITNESS','RMF Classic rock'].includes(s.name)))assert.equal(sandbox.isTestStation(s),false);
 assert.deepEqual(Array.from(fresh.slice(0,3),s=>s.name),['Radio Hit','Radio Białystok','Radio Opole 2 Kultura']);
 const a=fresh[0],k=JSON.stringify([a.name,a.url]);
 vm.runInContext('testPassed103['+JSON.stringify(k)+']=true',sandbox);assert.equal(sandbox.isTestStation(a),true);
 vm.runInContext('testPassed103['+JSON.stringify('0.1.107:'+k)+']=true',sandbox);assert.equal(sandbox.isTestStation(a),true);
 vm.runInContext('testPassed103['+JSON.stringify('0.1.108:'+k)+']=true',sandbox);assert.equal(sandbox.isTestStation(a),false);
 vm.runInContext('delete testPassed103['+JSON.stringify('0.1.108:'+k)+']',sandbox);
 vm.runInContext('delete testPassed103['+JSON.stringify('0.1.107:'+k)+']',sandbox);
 vm.runInContext('delete testPassed103['+JSON.stringify(k)+']',sandbox);
 const good={audio:'OK',playingMs:18000,rds:'TITLE',trackCount:1};
 assert.equal(sandbox.testPass103(good,20000,false),true);
 for(const r of [{...good,audio:'FAIL'},{...good,playingMs:1000},{...good,rds:'HISTORY'},{...good,trackCount:0}])assert.equal(sandbox.testPass103(r,20000,false),false);
 assert.equal(sandbox.testPass103(good,20000,true),false);
 assert.equal(sandbox.testPass103({...good,rds:'PROGRAM',programmeCount:1},20000,false,true),true);
});


test('0.1.104 Tuneping multi-part composer titles and spoken programme',()=>{
 const configs=vm.runInContext('TUNEPING_RMF_102',sandbox),now=Date.parse('2026-12-14T12:23:00Z');
 const parse=(name,raw_title,artist,title,patch={})=>{const c=configs.find(x=>x.name===name);assert.ok(c);const row={station:{id:c.uuid,name:c.directoryName,stream_url:c.url},raw_title,artist,title,track:null,classification:'song',method:'icy',confirmed_at:new Date(now-30000).toISOString(),is_stale:false,...patch};return sandbox.parseTuneping099({data:[row],missing:[]},now,c);};
 const multi=parse('RMF Classic John Williams','Superman - Theme - John Williams','Superman','Theme');
 assert.equal(multi.title,'John Williams – Superman - Theme');assert.equal(multi.reason,'OK_TUNEPING_RMF');assert.equal(multi.expiresAt,now+270000);
 assert.equal(parse('RMF Classic John Williams','Superman - Theme - John Williams','Superman - Theme','John Williams').title,multi.title);
 assert.equal(parse('RMF Classic John Williams','Superman - Theme - Other','Superman','Theme').reason,'TUNEPING_FORMAT_UNVERIFIED');
 assert.equal(parse('RMF Classic John Williams','Superman - Theme - John Williams','Other','Theme').reason,'TUNEPING_FORMAT_UNVERIFIED');
 assert.equal(parse('RMF Classic Thor','Superman - Theme - John Williams','Superman','Theme').reason,'TUNEPING_FORMAT_UNVERIFIED');
 assert.equal(parse('RMF Classic John Williams','Superman - Theme - John Williams','Superman','Theme',{is_stale:true}).reason,'TUNEPING_STALE');
 assert.equal(parse('RMF Classic John Williams','fWIL23B - fWIL23B','fWIL23B','fWIL23B').reason,'TUNEPING_TECHNICAL_CODE');
 assert.equal(parse('RMF Classic Hans Zimmer','fZIM02A - fZIM02A','fZIM02A','fZIM02A').reason,'TUNEPING_TECHNICAL_CODE');
 const spoken=parse('RMF True Crime','Niebezpieczna dzielnica - Sceny zbrodni','Niebezpieczna dzielnica','Sceny zbrodni');
 assert.equal(spoken.title,'Sceny zbrodni – Niebezpieczna dzielnica');assert.equal(spoken.kind,'programme');assert.equal(spoken.reason,'OK_TUNEPING_PROGRAM');assert.equal(spoken.expiresAt,now+270000);
 const music=parse('RMF True Crime','Listen To Your Heart - Roxette','Listen To Your Heart','Roxette');assert.equal(music.title,'Roxette – Listen To Your Heart');assert.equal(music.kind,undefined);
 assert.equal(parse('RMF Classic Czas skupienia','Glósóli - Sigur Rós','Glósóli','Sigur Rós').kind,undefined);
});

test('0.1.105 Lubuskie: exact legacy keys, correct Icecast mount and no clock',()=>{
 const rows=[{listenurl:'http://stream4.nadaje.com:10121/rg-20kbps.aac',title:'MARIKA; PAWEL DOMAGALA - Okruchy Złota'},{listenurl:'http://stream4.nadaje.com:10121/rz-20kbps.aac',title:'Radio Zachod - 17:15'},{mount:'/rzg-20kbps.aac',title:'LATWOGANG; ED SHEERAN - Azizam'}];
 const j={icestats:{source:rows}};
 const routes=[['Radio Zachód','http://stream02.zachod.pl:10113','rz-20kbps.aac'],['Radio Gorzów','http://stream02.radiogorzow.pl:10115','rg-20kbps.aac'],['Radio Zielona Góra','https://stream4.nadaje.com:10122/rzg-20kbps.aac','rzg-20kbps.aac']];
 for(const [name,url,mount] of routes){
  const route=sandbox.broadcasterSource({name,url});
  assert.equal(route.mount,mount);assert.equal(route.type,'lubuskie-105');
 }
 assert.equal(sandbox.lubuskieSource105({name:'Radio Gorzów',url:'https://example.test/stream'}),null);
 assert.equal(sandbox.parseLubuskie105(j,'rz-20kbps.aac').title,'');
 assert.equal(sandbox.parseLubuskie105(j,'rg-20kbps.aac').title,'MARIKA; PAWEL DOMAGALA – Okruchy Złota');
 assert.equal(sandbox.parseLubuskie105(j,'rzg-20kbps.aac').title,'LATWOGANG; ED SHEERAN – Azizam');
 assert.equal(sandbox.parseLubuskie105({icestats:{source:rows[2]}},'rzg-20kbps.aac').title,'LATWOGANG; ED SHEERAN – Azizam');
 assert.equal(sandbox.parseLubuskie105({icestats:{source:[rows[2],rows[2]]}},'rzg-20kbps.aac').title,'');
});

test('0.1.105 private Worker scope: track identity, expiry and Opole programme semantics',()=>{
 const now=Date.parse('2026-12-14T18:20:00Z');
 const track={ok:true,id:'rmf254',station:'RMF #254',source:'rmf-official',kind:'track',freshness:'timestamp-validated',checkedAt:new Date(now-10000).toISOString(),remainingSeconds:22,title:'Dusty Springfield – Son of a Preacher Man'};
 assert.equal(sandbox.parseScopedWorker105(track,'rmf254',now).expiresAt,now+12000);
 assert.equal(sandbox.parseScopedWorker105(track,'rmf255',now).title,'');
 assert.equal(sandbox.parseScopedWorker105({...track,remainingSeconds:9},'rmf254',now).title,'');
 assert.equal(sandbox.parseScopedWorker105({...track,source:'unknown'},'rmf254',now).title,'');
 const station={name:'Radio Opole',url:'https://audio.radio.opole.pl/ro1aac'};
 assert.equal(sandbox.broadcasterSource(station).id,'opole');
 const programme={...track,id:'opole',station:station.name,source:'opole-official-programme',kind:'programme',title:'AUDIOKRACJA'};
 assert.equal(sandbox.parseScopedWorker105(programme,'opole',now).kind,'programme');
 assert.equal(sandbox.parseScopedWorker105({...programme,source:'opole-official-xml'},'opole',now).title,'');
});

test('0.1.108 upgrade from old and new HIT keeps one row and 28 audit items',()=>{
 const app=fs.readFileSync('public/app.js','utf8');
 const migration=app.slice(app.indexOf('function restoreAuditStations108('),app.indexOf('async function init()'));
 const list=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0].split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 const hit=list.find(s=>s.name==='Radio Hit');
 const legacy={...hit,url:'http://oxr85.internetdsl.tpnet.pl:8000/;'};
 const custom={name:'Radio Hit',url:'https://example.test/alternate'};
 const otherKolobrzeg={name:'Radio Kołobrzeg',url:'https://example.test/kolobrzeg'};
 const prefs=new Map([['last',legacy.url]]);
 const local={stations:[legacy,...list.filter(s=>s.name!=='Radio Kołobrzeg'),custom,otherKolobrzeg],fav:new Set([legacy.url]),read:(k,d)=>prefs.get(k)??d,write:(k,v)=>prefs.set(k,v),saveList(){}};
 vm.runInNewContext(migration,local);
 local.applyAuditStations108({list});
 assert.equal(local.stations.filter(s=>s.name===hit.name&&s.url===hit.url).length,1);
 assert.ok(local.stations.includes(custom));
 assert.ok(local.stations.includes(otherKolobrzeg));
 assert.equal(sandbox.pendingTestStations103(local.stations).length,13);
 assert.deepEqual([...local.fav],[hit.url]);
 assert.equal(prefs.get('last'),hit.url);
});

test('0.1.108 exact regional sources; PRK weekly dates are not dates of broadcast',()=>{
 const rows=fs.readFileSync('public/default_playlist.csv','utf8').split('#FAVORITES')[0].split('\n').filter(l=>l.includes('\t')).map(l=>{const [name,url]=l.split('\t');return {name,url}});
 const st=name=>rows.find(s=>s.name===name);
 for(const name of ['Radio Koszalin','Radio Słupsk','Studio Kołobrzeg']){
  assert.equal(sandbox.broadcasterSource(st(name)).type,'prk-week-108');
  assert.equal(sandbox.broadcasterSource({...st(name),url:'https://example.test/other'}),null);
 }
 const id=27785463,source={query_params:{parent_id:id},items:[{type:'epg_item',status:'published',title:'Muzyka',broadcast_start_time:'21:00',broadcast_end_time:'00:00',broadcast_start_date:'2016-12-05'}]};
 assert.equal(sandbox.prkSlots108(source,id)[0].end,1440);
 assert.equal(sandbox.prkSlots108(source,id+1).length,0);
 for(const name of ['Polskie Radio 24','Polskie Radio Dzieciom','Radio Wrocław Kultura'])assert.equal(sandbox.broadcasterSource(st(name)).type,'regional-worker-091');
 for(const name of ['Radio Opole 2 Kultura','Radio Łódź','Radio Łódź Nad Wartą','OFF Radio Kraków','Radio Wrocław']){
  const x=sandbox.broadcasterSource(st(name)),now=Date.parse('2026-12-15T20:01:00Z');
  assert.equal(x.type,'regional-track-108');
  const item={ok:true,kind:'track',id:x.worker,station:name,source:x.source,title:'Artist – Song',freshness:x.worker==='offkrakow'?'unverified':'timestamp-validated',checkedAt:new Date(now).toISOString(),remainingSeconds:20};
  assert.equal(sandbox.parseRegionalTrack108(x,item,now).title,item.title);
  assert.equal(sandbox.parseRegionalTrack108(x,{...item,source:'unrelated'},now).title,'');
  assert.equal(sandbox.parseRegionalTrack108(x,item,now+21000).title,'');
 }
});

test('0.1.109 all ten Yanosik sources approved',()=>{const rows=fs.readFileSync('public/default_playlist.csv','utf8').split('\n').filter(l=>l.startsWith('Radio Yanosik\t')||l.startsWith('Radio Yanosik ')).map(l=>{const [name,url]=l.split('\t');return {name,url}});assert.equal(rows.length,10);for(const s of rows){assert.equal(sandbox.officialMusicSource(s).type,'revma-hls');assert.equal(sandbox.isTestStation(s),false);}assert.equal(sandbox.officialMusicSource(rows.find(s=>s.name==='Radio Yanosik Rock')).mount,'yghk77gym5uvv');});

test('0.1.110 explicit acceptance policies',()=>{
 const good={audio:'OK',playingMs:20000,rds:'PROGRAM_GAP'};
 assert.equal(sandbox.testPass103(good,20000,false,false,false,true),true);
 assert.equal(sandbox.testPass103(good,20000,false),false);
 assert.equal(sandbox.testPass103({...good,rds:'SCHEDULE_UNAVAILABLE'},20000,false,false,false,true),false);
 assert.equal(sandbox.testPass103({...good,audio:'FAIL'},20000,false,false,false,true),false);
 assert.equal(sandbox.testPass103({...good,rds:'NO_DATA'},20000,false,false,true),true);
 assert.equal(sandbox.testPass103({...good,rds:'UNAVAILABLE'},20000,false,false,true),false);
});
test('0.1.110 Wroclaw verified programme',()=>{
 const now=Date.parse('2026-12-16T21:02:49Z'),x=sandbox.broadcasterSource({name:'Radio Wrocław',url:'http://stream4.nadaje.com:9240/prw'});
 const j={ok:true,id:'wroclaw',station:'Radio Wrocław',source:'wroclaw-official-schedule',kind:'programme',title:'Muzyczni rówieśnicy — Jerzy Węgrzyn',remainingSeconds:3421,checkedAt:new Date(now).toISOString()};
 assert.equal(sandbox.parseRegionalTrack108(x,j,now).kind,'programme');
 assert.equal(sandbox.parseRegionalTrack108(x,{...j,source:'unknown'},now).title,'');
 assert.equal(sandbox.parseRegionalTrack108(x,j,now+46000).title,'');
});
test('0.1.110 Kolobrzeg migration preserves studio and favorites',()=>{
 const app=fs.readFileSync('public/app.js','utf8'),code=app.slice(app.indexOf('function migrateKolobrzeg110('),app.indexOf('function migrateBialystok160('));
 const url='https://pallas.tkk.pl:8001/stream',studio={name:'Studio Kołobrzeg',url:'https://stream3.nadaje.com:8079/'},prefs=new Map();
 const local={stations:[{name:'kolobrzeg',url,picon:'Studio Kołobrzeg.png'},{name:'duplicate',url},studio],fav:new Set([url]),read:(k,d)=>prefs.get(k)??d,write:(k,v)=>prefs.set(k,v),saveList(){}};
 vm.runInNewContext(code,local);local.migrateKolobrzeg110();local.migrateKolobrzeg110();
 assert.equal(local.stations.length,2);assert.equal(local.stations[0].name,'Radio Kołobrzeg');assert.equal(local.stations[0].picon,'Radio Kołobrzeg.png');assert.equal(local.stations[1],studio);assert.ok(local.fav.has(url));
});

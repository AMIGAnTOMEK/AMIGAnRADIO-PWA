'use strict';
const APP_BUILD='__BUILD_SHA__';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('amiganradio.'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('amiganradio.'+k,JSON.stringify(v))}catch{}};
const FREQ=[31,62,125,250,500,1000,2000,4000,8000,16000], LABELS=['PRE','31','62','125','250','500','1k','2k','4k','8k','16k'];
const PRESETS={'Neutralny':[0,0,0,0,0,0,0,0,0,0],'Rock':[5,4,2,0,-2,-1,2,4,5,4],'Pop':[-1,1,3,4,2,0,-1,-1,1,2],'Jazz':[3,2,1,2,-1,-1,0,2,3,4],'Klasyka':[4,3,2,1,0,0,1,2,3,4],'Dance':[6,5,2,0,0,-2,-1,2,4,5],'Elektroniczna':[5,4,1,-1,-2,1,2,3,4,4],'Wzmocnienie basów':[6,6,4,2,0,0,0,0,0,0],'Wysokie tony':[0,0,0,0,0,0,2,4,5,6],'Wokal':[-3,-2,-1,2,4,4,3,1,0,-1],'Loudness':[6,5,3,1,0,0,1,3,5,6]};
const flat=()=>({enabled:false,preamp:0,bands:Array(10).fill(0),preset:'Neutralny'});
// Results from the device logs (PLAYING, not necessarily PCM verified).
const SEED_MODES={"http://audio.radiownet.pl:8000/stream":"dsp","https://online.nasze.fm:8443/stream":"dsp","https://an03.cdn.eurozet.pl/ANTCOV.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTGRE.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTPOL.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTMAK.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTUNP.mp3":"dsp","https://an01.cdn.eurozet.pl/ANTBAL.mp3":"dsp","https://an05.cdn.eurozet.pl/ANTHAR.mp3":"dsp","https://stream2.nadaje.com:11141/rdc":"dsp","https://stream.weekendfm.pl/weekendfm_najlepsza":"dsp","https://www.radioexpress.pl/stream1":"dsp","https://radio.afera.com.pl/afera128.mp3":"dsp","https://rs6-krk2.rmfstream.pl/rmf_2010":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":"dsp","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":"dsp","https://rs6-krk2.rmfstream.pl/rmf_dance":"dsp","https://rs6-krk2.rmfstream.pl/rmf_4":"dsp","http://195.150.20.242:8000/rmf_fitness":"dsp","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":"dsp","https://rs6-krk2.rmfstream.pl/rmf_gamemusic":"dsp","https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold":"dsp","http://rmfstream2.interia.pl:8000/rmf_hard_heavy":"dsp","http://rmfstream1.interia.pl:8000/rmf_hip_hop":"dsp","http://rmfstream2.interia.pl:8000/rmf_hot_new":"dsp","http://195.150.20.5:8000/rmf_koledy":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":"dsp","https://rs6-krk2.rmfstream.pl/rmf_love":"dsp","https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna":"dsp","https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":"dsp","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":"dsp","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":"dsp","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":"dsp","https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka":"dsp","https://rs6-krk2.rmfstream.pl/rmf_polski_rock":"dsp","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":"dsp","https://rs6-krk2.rmfstream.pl/rmf_prl":"dsp","https://rs203-krk.rmfstream.pl/rmf_relaks":"dsp","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":"dsp","https://rs6-krk2.rmfstream.pl/rmf_w_pracy":"dsp","https://ic2.smcdn.pl/6140-1.mp3":"dsp","https://waw.ic.smcdn.pl/6030-1.mp3":"dsp","https://waw.ic.smcdn.pl/6190-1.mp3":"dsp","https://waw.ic.smcdn.pl/6040-1.mp3":"dsp","https://waw.ic.smcdn.pl/5380-1.mp3":"dsp","https://waw.ic.smcdn.pl/6070-1.mp3":"dsp","https://waw.ic.smcdn.pl/6010-1.mp3":"dsp","https://waw.ic.smcdn.pl/6090-1.mp3":"dsp","https://waw.ic.smcdn.pl/2980-1.mp3":"dsp","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":"dsp","https://stream.rcs.revma.com/umvz3dg5072vv":"dsp","http://stream1.radiopik.pl:9004/;":"dsp","http://sn500.wiara.pl:8000/;":"dsp","https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3":"dsp","http://stream.v4.radiovictoria.pl:8176/;":"dsp","https://ssl-1.radiohost.pl:9162/;":"dsp","https://sluchaj.link:5443/wasze":"dsp","https://stream4.nadaje.com:8309/ostrowiec":"dsp","https://stream.rcs.revma.com/q18ty3qhwzzuv":"dsp","https://stream.rcs.revma.com/cvswvmyewzzuv":"dsp","https://stream.rcs.revma.com/0004tehdxzzuv":"dsp","http://online.jard.pl:8744/jard1":"dsp","http://shot4.inten.pl:8888/rcfm.mp3":"dsp","http://62.133.128.22:8000/;":"dsp","http://65.ip-51-77-59.eu:8100/stream.mp3":"dsp","https://stream4.nadaje.com:15275/live":"dsp","https://stream.radio7.pl:443/radio7.mp3":"dsp","https://sluchaj2.radiopark.biz.pl:8443/tpsapp":"dsp","https://s1.slotex.pl:7358/;":"dsp","https://stream.radioimperium.pl:8443/stream":"dsp","https://srv1.streamradiowy.eu/radio90":"dsp","https://play.radiofest.pl:8443/fest":"dsp","https://streaming.g-news.pl/radio/8050/leliwa":"dsp","https://s1.slotex.pl:7446/;":"dsp","https://stream2.prw.pl:8001/radioram":"dsp","https://stream.rcs.revma.com/zbq79057xd3vv":"dsp","https://streaming.g-news.pl:8030/fr1":"dsp","https://stream4.nadaje.com:8625/mcradio":"dsp","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":"dsp","http://stream.super.fm:8000/superfm.mp3":"dsp","https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja":"dsp","https://sluchaj.link:5443/popradio":"dsp","http://streaming.inten.pl:8022/bonton.mp3":"dsp","https://srv0.streamradiowy.eu/radioalex?1797150692":"dsp","http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3":"dsp","https://play.strefa.fm:8443/strefa.mp3":"dsp","http://media.aniolbeskidow.pl:22000/aniolbeskidow":"dsp","https://mpc.my-control-panel.eu/stream/radiohit":"dsp","http://stream3.nadaje.com:8028/radiooko":"dsp","https://stream1.dabcom.pl/rdn_mpl":"dsp","https://streaming.radio5.com.pl:8888/bayerfm":"dsp","https://stream.rcs.revma.com/yxv344rra2zuv":"dsp","https://ssl-1.radiohost.pl:8018/stream":"dsp","http://stream.trendyradio.pl:8000/h":"dsp","http://mp3.polskieradio.pl:8902/;":"dsp","https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":"dsp","https://an02.cdn.eurozet.pl/ant-web.mp3":"dsp","http://mp3.polskieradio.pl:8904/;":"dsp","https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210":"dsp","https://zt.cdn.eurozet.pl/ZETHIT.mp3":"dsp","http://stream3.polskieradio.pl:8900/;":"dsp","http://mp3.polskieradio.pl:8906/;":"dsp","https://rs6-krk2.rmfstream.pl/rmf_fm":"dsp","https://waw.ic.smcdn.pl/4070-1.mp3":"dsp","https://radiostream.pl/tuba8914-1.mp3":"dsp","https://waw.ic.smcdn.pl/2070-1.mp3":"dsp","https://stream3.nadaje.com:9117/radiokrakow":"dsp","https://waw.ic.smcdn.pl/3990-1.mp3":"dsp","https://rs203-krk.rmfstream.pl/rmf_classic":"dsp","https://waw.ic.smcdn.pl/1070-1.mp3":"dsp","https://ml.cdn.eurozet.pl/mel-net.mp3":"dsp","http://stream3.polskieradio.pl:8918/;":"dsp","https://rs103-krk.rmfstream.pl/rmf_maxxx":"dsp","https://radiostream.pl/tuba10-1.mp3":"dsp","https://radiostream.pl/tuba139-1.mp3":"dsp","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0":"dsp","https://stream.rcs.revma.com/ypqt40u0x1zuv":"dsp","https://radiostream.pl/tuba9000-1.mp3":"dsp","https://rs101-krk.rmfstream.pl/50S":"dsp","http://195.150.20.5:8000/rmf_70s":"dsp","https://rs9-krk2-cyfronet.rmfstream.pl/80S":"dsp","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":"dsp","http://31.192.216.5:8000/rmf_90s":"dsp","https://rs6-krk2.rmfstream.pl/rmf_90s_dance":"dsp","https://rs6-krk2.rmfstream.pl/rmf_2000":"dsp"};
const PREFERRED_DSP={"https://pl01.cdn.eurozet.pl/plu-gnz.mp3":"https://a.tunzilla.com/http://pl01.cdn.eurozet.pl/plu-gnz.mp3","https://an03.cdn.eurozet.pl/ANTCOV.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTCOV.mp3","https://an03.cdn.eurozet.pl/ANTGRE.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTGRE.mp3","https://an03.cdn.eurozet.pl/ANTPOL.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTPOL.mp3","https://an03.cdn.eurozet.pl/ANTMAK.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTMAK.mp3","https://an03.cdn.eurozet.pl/ANTUNP.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTUNP.mp3","https://an01.cdn.eurozet.pl/ANTBAL.mp3":"https://a.tunzilla.com/http://an01.cdn.eurozet.pl/ANTBAL.mp3","https://an05.cdn.eurozet.pl/ANTHAR.mp3":"https://a.tunzilla.com/http://an05.cdn.eurozet.pl/ANTHAR.mp3","https://radio.afera.com.pl/afera128.mp3":"https://a.tunzilla.com/http://radio.afera.com.pl/afera128.mp3","https://an02.cdn.eurozet.pl/ant-web.mp3":"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5","https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5","http://mp3.polskieradio.pl:8902/;":"https://stream12.polskieradio.pl/pr2/pr2.sdp/playlist.m3u8","http://audio.radiownet.pl:8000/stream":"https://a.tunzilla.com/http://audio.radiownet.pl:8000/stream","https://stream2.nadaje.com:11141/rdc":"https://a.tunzilla.com/http://stream2.nadaje.com:11140/rdc","https://www.radioexpress.pl/stream1":"https://stream.rcs.revma.com/yx6cub73kwzuv","http://mp3.polskieradio.pl:8904/;":"https://stream13.polskieradio.pl/pr3/pr3.sdp/playlist.m3u8","https://zt.cdn.eurozet.pl/ZETHIT.mp3":"https://zt.cdn.eurozet.pl/ZETHIT.mp3","http://stream3.polskieradio.pl:8900/;":"https://stream11.polskieradio.pl/pr1/pr1.sdp/playlist.m3u8","http://mp3.polskieradio.pl:8906/;":"https://stream14.polskieradio.pl/pr4/pr4.sdp/playlist.m3u8","https://rs6-krk2.rmfstream.pl/rmf_fm":"https://rs101-krk.rmfstream.pl/rmf_fm","https://waw.ic.smcdn.pl/4070-1.mp3":"https://waw.ic.smcdn.pl/4070-1.mp3","https://radiostream.pl/tuba8914-1.mp3":"https://radiostream.pl/tuba8914-1.mp3","https://waw.ic.smcdn.pl/2070-1.mp3":"https://waw.ic.smcdn.pl/2070-1.mp3","https://stream3.nadaje.com:9117/radiokrakow":"https://stream3.nadaje.com:9117/radiokrakow","https://waw.ic.smcdn.pl/3990-1.mp3":"https://waw.ic.smcdn.pl/3990-1.mp3","https://rs203-krk.rmfstream.pl/rmf_classic":"https://rs103-krk.rmfstream.pl/rmf_classic","https://waw.ic.smcdn.pl/1070-1.mp3":"https://waw.ic.smcdn.pl/1070-1.mp3","https://ml.cdn.eurozet.pl/mel-net.mp3":"https://ml.cdn.eurozet.pl/mel-net.mp3","http://stream3.polskieradio.pl:8918/;":"https://stream10.polskieradio.pl/prk/rdk.sdp/playlist.m3u8","https://rs103-krk.rmfstream.pl/rmf_maxxx":"https://rs103-krk.rmfstream.pl/rmf_maxxx","https://radiostream.pl/tuba10-1.mp3":"https://radiostream.pl/tuba10-1.mp3","https://radiostream.pl/tuba139-1.mp3":"https://radiostream.pl/tuba139-1.mp3","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0":"https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0","https://stream.rcs.revma.com/ypqt40u0x1zuv":"https://stream.rcs.revma.com/ypqt40u0x1zuv","https://radiostream.pl/tuba9000-1.mp3":"https://radiostream.pl/tuba9000-1.mp3","https://rs101-krk.rmfstream.pl/50S":"https://rs101-krk.rmfstream.pl/50S","http://195.150.20.5:8000/rmf_70s":"https://rs203-krk.rmfstream.pl/rmf_70s","https://rs9-krk2-cyfronet.rmfstream.pl/80S":"https://rs9-krk2-cyfronet.rmfstream.pl/80S","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_80s_disco","http://31.192.216.5:8000/rmf_90s":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_90s","https://rs6-krk2.rmfstream.pl/rmf_90s_dance":"https://rs6-krk2.rmfstream.pl/rmf_90s_dance","https://rs6-krk2.rmfstream.pl/rmf_2000":"https://rs6-krk2.rmfstream.pl/rmf_2000","https://stream.weekendfm.pl/weekendfm_najlepsza":"https://stream.rcs.revma.com/vw8w2zwpsy3vv","http://rmfstream2.interia.pl:8000/rmf_hot_new":"https://rs103-krk.rmfstream.pl/rmf_hot_new","http://195.150.20.5:8000/rmf_koledy":"https://rs6-krk2.rmfstream.pl/rmf_koledy","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":"https://rs101-krk.rmfstream.pl/rmf_latino","https://rs6-krk2.rmfstream.pl/rmf_love":"https://rs6-krk2.rmfstream.pl/rmf_love","https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna":"https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna","https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":"https://rs6-krk2.rmfstream.pl/NIEZAPOMNIANEMELODIE","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":"https://rs6-krk2.rmfstream.pl/rmf_party","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":"https://rs103-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":"https://rs6-krk2.rmfstream.pl/rmf_piosenka_literacka","https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka":"https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka","https://rs6-krk2.rmfstream.pl/rmf_polski_rock":"https://rs6-krk2.rmfstream.pl/rmf_polski_rock","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":"https://rs103-krk.rmfstream.pl/rmf_polskie_przeboje","https://rs6-krk2.rmfstream.pl/rmf_prl":"https://rs101-krk.rmfstream.pl/rmf_prl","https://rs203-krk.rmfstream.pl/rmf_relaks":"https://rs6-krk2.rmfstream.pl/rmf_relaks","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":"https://rs103-krk.rmfstream.pl/rmf_smooth_jazz","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":"https://rs103-krk.rmfstream.pl/rmf_szanty","https://rs6-krk2.rmfstream.pl/rmf_w_pracy":"https://rs203-krk.rmfstream.pl/rmf_w_pracy","https://ic2.smcdn.pl/6140-1.mp3":"https://ic2.smcdn.pl/6140-1.mp3","https://waw.ic.smcdn.pl/6030-1.mp3":"https://waw.ic.smcdn.pl/6030-1.mp3","https://waw.ic.smcdn.pl/6190-1.mp3":"https://waw.ic.smcdn.pl/6190-1.mp3","https://waw.ic.smcdn.pl/6040-1.mp3":"https://waw.ic.smcdn.pl/6040-1.mp3","https://waw.ic.smcdn.pl/5380-1.mp3":"https://waw.ic.smcdn.pl/5380-1.mp3","https://waw.ic.smcdn.pl/6070-1.mp3":"https://waw.ic.smcdn.pl/6070-1.mp3","https://waw.ic.smcdn.pl/6010-1.mp3":"https://waw.ic.smcdn.pl/6010-1.mp3","https://waw.ic.smcdn.pl/6090-1.mp3":"https://waw.ic.smcdn.pl/6090-1.mp3","https://waw.ic.smcdn.pl/2980-1.mp3":"https://waw.ic.smcdn.pl/2980-1.mp3","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":"https://a.tunzilla.com/http://an01.cdn.eurozet.pl/ANTCLA.mp3","https://stream.rcs.revma.com/umvz3dg5072vv":"https://stream.rcs.revma.com/umvz3dg5072vv","http://stream1.radiopik.pl:9004/;":"https://a.tunzilla.com/http://stream1.radiopik.pl:9004/;","http://sn500.wiara.pl:8000/;":"https://a.tunzilla.com/http://sn500.wiara.pl:8000/;","https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3":"https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3","http://stream.v4.radiovictoria.pl:8176/;":"https://stream.v4.radiovictoria.pl:8076/;?","https://ssl-1.radiohost.pl:9162/;":"https://ssl-1.radiohost.pl:9162/;","https://sluchaj.link:5443/wasze":"https://sluchaj.link:5443/wasze","https://stream4.nadaje.com:8309/ostrowiec":"https://stream4.nadaje.com:8309/ostrowiec","https://stream.rcs.revma.com/q18ty3qhwzzuv":"https://stream.rcs.revma.com/q18ty3qhwzzuv","https://stream.rcs.revma.com/cvswvmyewzzuv":"https://stream.rcs.revma.com/cvswvmyewzzuv","https://stream.rcs.revma.com/0004tehdxzzuv":"https://stream.rcs.revma.com/0004tehdxzzuv","http://online.jard.pl:8744/jard1":"https://stream4.nadaje.com:8745/jard1","http://shot4.inten.pl:8888/rcfm.mp3":"https://a.tunzilla.com/http://shot4.inten.pl:8888/rcfm.mp3","http://62.133.128.22:8000/;":"https://a.tunzilla.com/http://62.133.128.22:8000/relay","http://65.ip-51-77-59.eu:8100/stream.mp3":"https://a.tunzilla.com/http://65.ip-51-77-59.eu:8100/stream.mp3","https://stream4.nadaje.com:15275/live":"https://stream4.nadaje.com:15275/live","https://stream.radio7.pl:443/radio7.mp3":"https://stream.radio7.pl/radio7.mp3","https://sluchaj2.radiopark.biz.pl:8443/tpsapp":"https://sluchaj2.radiopark.biz.pl:8443/tpsapp","https://s1.slotex.pl:7358/;":"https://s1.slotex.pl:7358/;","https://stream.radioimperium.pl:8443/stream":"https://stream.radioimperium.pl:8443/stream","http://stream.trendyradio.pl:8000/h":"https://stream.trendyradio.pl/h","https://srv1.streamradiowy.eu/radio90":"https://srv1.streamradiowy.eu/radio90","https://play.radiofest.pl:8443/fest":"https://play.radiofest.pl:8443/fest","https://streaming.g-news.pl/radio/8050/leliwa":"https://streaming.g-news.pl/radio/8050/leliwa","https://online.nasze.fm:8443/stream":"https://online.nasze.fm:8443/stream","https://s1.slotex.pl:7446/;":"https://s1.slotex.pl:7446/;","https://stream2.prw.pl:8001/radioram":"https://stream2.prw.pl:8001/radioram","https://stream.rcs.revma.com/zbq79057xd3vv":"https://stream.rcs.revma.com/zbq79057xd3vv","https://streaming.g-news.pl:8030/fr1":"https://streaming.g-news.pl:8030/fr1","https://stream4.nadaje.com:8625/mcradio":"https://stream4.nadaje.com:8625/mcradio","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":"https://rs9-krk2-cyfronet.rmfstream.pl/radio_gra","http://stream.super.fm:8000/superfm.mp3":"https://stream.super.fm:8443/superfm.mp3","https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja":"https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja","https://sluchaj.link:5443/popradio":"https://sluchaj.link:5443/popradio","http://streaming.inten.pl:8022/bonton.mp3":"https://streaming.inten.pl:8020/bonton.mp3","https://srv0.streamradiowy.eu/radioalex?1797150692":"https://srv0.streamradiowy.eu/radioalex?1797150692","http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3":"https://srv1.streamradiowy.eu/radiojura","https://play.strefa.fm:8443/strefa.mp3":"https://play.strefa.fm:8443/strefa.mp3","http://media.aniolbeskidow.pl:22000/aniolbeskidow":"https://a.tunzilla.com/http://streaming.shoutcast.com/aniol-beskidow","https://mpc.my-control-panel.eu/stream/radiohit":"https://mpc.my-control-panel.eu/stream/radiohit","http://stream3.nadaje.com:8028/radiooko":"https://stream3.nadaje.com:8029/radiooko","https://stream1.dabcom.pl/rdn_mpl":"https://stream1.dabcom.pl/rdn_mpl","https://streaming.radio5.com.pl:8888/bayerfm":"https://streaming.radio5.com.pl:8888/bayerfm","https://stream.rcs.revma.com/yxv344rra2zuv":"https://stream.rcs.revma.com/yxv344rra2zuv","https://ssl-1.radiohost.pl:8018/stream":"https://ssl-1.radiohost.pl:8018/stream","https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210":"https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210","https://rs6-krk2.rmfstream.pl/rmf_2010":"https://rs6-krk2.rmfstream.pl/rmf_2010","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":"https://rs101-krk.rmfstream.pl/rmf_nostalgia","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":"https://rs103-krk.rmfstream.pl/rmf_chillout","https://rs6-krk2.rmfstream.pl/rmf_dance":"https://rs103-krk.rmfstream.pl/rmf_dance","https://rs6-krk2.rmfstream.pl/rmf_4":"https://rs103-krk.rmfstream.pl/rmf_4","http://195.150.20.242:8000/rmf_fitness":"https://rs6-krk2.rmfstream.pl/rmf_fitness","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_fitness_rock","https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":"https://rs6-krk2.rmfstream.pl/rmf_funk","https://rs6-krk2.rmfstream.pl/rmf_gamemusic":"https://rs203-krk.rmfstream.pl/rmf_gamemusic","https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold":"https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold","http://rmfstream2.interia.pl:8000/rmf_hard_heavy":"https://rs103-krk.rmfstream.pl/rmf_hard_heavy","http://rmfstream1.interia.pl:8000/rmf_hip_hop":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hip_hop"};
// Baseline: full 127-station device log, v0.1.22, PLAYING time after PCM verification.
const SEED_STARTUP_MS={"https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210":1333,"https://zt.cdn.eurozet.pl/ZETHIT.mp3":1470,"http://stream3.polskieradio.pl:8900/;":906,"http://mp3.polskieradio.pl:8902/;":988,"http://mp3.polskieradio.pl:8904/;":1021,"http://mp3.polskieradio.pl:8906/;":1099,"https://rs6-krk2.rmfstream.pl/rmf_fm":1487,"https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":698,"https://waw.ic.smcdn.pl/4070-1.mp3":858,"https://radiostream.pl/tuba8914-1.mp3":996,"https://waw.ic.smcdn.pl/2070-1.mp3":745,"https://stream3.nadaje.com:9117/radiokrakow":667,"https://waw.ic.smcdn.pl/3990-1.mp3":736,"https://rs203-krk.rmfstream.pl/rmf_classic":1582,"https://an02.cdn.eurozet.pl/ant-web.mp3":613,"https://waw.ic.smcdn.pl/1070-1.mp3":764,"https://ml.cdn.eurozet.pl/mel-net.mp3":1092,"http://audio.radiownet.pl:8000/stream":1241,"http://stream3.polskieradio.pl:8918/;":984,"https://rs103-krk.rmfstream.pl/rmf_maxxx":1470,"https://radiostream.pl/tuba10-1.mp3":855,"https://radiostream.pl/tuba139-1.mp3":766,"https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0":723,"https://stream.rcs.revma.com/ypqt40u0x1zuv":1215,"https://radiostream.pl/tuba9000-1.mp3":674,"https://rs101-krk.rmfstream.pl/50S":1422,"http://195.150.20.5:8000/rmf_70s":1543,"https://rs9-krk2-cyfronet.rmfstream.pl/80S":1530,"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":1525,"http://31.192.216.5:8000/rmf_90s":1527,"https://rs6-krk2.rmfstream.pl/rmf_90s_dance":1445,"https://rs6-krk2.rmfstream.pl/rmf_2000":1402,"https://rs6-krk2.rmfstream.pl/rmf_2010":1317,"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":1544,"https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":1487,"https://rs6-krk2.rmfstream.pl/rmf_dance":1542,"https://rs6-krk2.rmfstream.pl/rmf_4":1534,"http://195.150.20.242:8000/rmf_fitness":1413,"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":1595,"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":1518,"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":1592,"https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold":1389,"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":1661,"http://rmfstream1.interia.pl:8000/rmf_hip_hop":1542,"http://rmfstream2.interia.pl:8000/rmf_hot_new":1515,"http://195.150.20.5:8000/rmf_koledy":1497,"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":1548,"https://rs6-krk2.rmfstream.pl/rmf_love":1259,"https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna":1460,"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":1527,"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":1461,"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":1443,"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":1359,"https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka":1417,"https://rs6-krk2.rmfstream.pl/rmf_polski_rock":1412,"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":1526,"https://rs6-krk2.rmfstream.pl/rmf_prl":1524,"https://rs203-krk.rmfstream.pl/rmf_relaks":1524,"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":1562,"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":1518,"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":1529,"https://ic2.smcdn.pl/6140-1.mp3":829,"https://waw.ic.smcdn.pl/6030-1.mp3":1039,"https://waw.ic.smcdn.pl/6190-1.mp3":826,"https://waw.ic.smcdn.pl/6040-1.mp3":768,"https://waw.ic.smcdn.pl/5380-1.mp3":758,"https://waw.ic.smcdn.pl/6070-1.mp3":763,"https://waw.ic.smcdn.pl/6010-1.mp3":606,"https://waw.ic.smcdn.pl/6090-1.mp3":766,"https://waw.ic.smcdn.pl/2980-1.mp3":830,"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":958,"https://an03.cdn.eurozet.pl/ANTCOV.mp3":1340,"https://an03.cdn.eurozet.pl/ANTGRE.mp3":1423,"https://an03.cdn.eurozet.pl/ANTPOL.mp3":1403,"https://an03.cdn.eurozet.pl/ANTMAK.mp3":1268,"https://an03.cdn.eurozet.pl/ANTUNP.mp3":1364,"https://an01.cdn.eurozet.pl/ANTBAL.mp3":1295,"https://an05.cdn.eurozet.pl/ANTHAR.mp3":1421,"https://stream2.nadaje.com:11141/rdc":902,"https://stream.rcs.revma.com/umvz3dg5072vv":1210,"http://stream1.radiopik.pl:9004/;":1074,"http://sn500.wiara.pl:8000/;":1116,"https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3":734,"http://stream.v4.radiovictoria.pl:8176/;":893,"https://ssl-1.radiohost.pl:9162/;":1273,"https://sluchaj.link:5443/wasze":802,"https://stream4.nadaje.com:8309/ostrowiec":1350,"https://stream.rcs.revma.com/q18ty3qhwzzuv":1443,"https://stream.rcs.revma.com/cvswvmyewzzuv":1422,"https://stream.rcs.revma.com/0004tehdxzzuv":1285,"https://stream.weekendfm.pl/weekendfm_najlepsza":1256,"http://online.jard.pl:8744/jard1":776,"http://shot4.inten.pl:8888/rcfm.mp3":1218,"http://62.133.128.22:8000/;":977,"http://65.ip-51-77-59.eu:8100/stream.mp3":1011,"https://stream4.nadaje.com:15275/live":840,"https://stream.radio7.pl:443/radio7.mp3":968,"https://sluchaj2.radiopark.biz.pl:8443/tpsapp":859,"https://s1.slotex.pl:7358/;":945,"https://stream.radioimperium.pl:8443/stream":1176,"http://stream.trendyradio.pl:8000/h":912,"https://srv1.streamradiowy.eu/radio90":1050,"https://play.radiofest.pl:8443/fest":737,"https://streaming.g-news.pl/radio/8050/leliwa":935,"https://online.nasze.fm:8443/stream":1150,"https://s1.slotex.pl:7446/;":1008,"https://stream2.prw.pl:8001/radioram":781,"https://www.radioexpress.pl/stream1":1370,"https://stream.rcs.revma.com/zbq79057xd3vv":1020,"https://streaming.g-news.pl:8030/fr1":794,"https://stream4.nadaje.com:8625/mcradio":1391,"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":1645,"http://stream.super.fm:8000/superfm.mp3":945,"https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja":721,"https://sluchaj.link:5443/popradio":925,"http://streaming.inten.pl:8022/bonton.mp3":782,"https://srv0.streamradiowy.eu/radioalex?1797150692":1145,"http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3":1315,"https://play.strefa.fm:8443/strefa.mp3":858,"http://media.aniolbeskidow.pl:22000/aniolbeskidow":1361,"https://mpc.my-control-panel.eu/stream/radiohit":1264,"http://stream3.nadaje.com:8028/radiooko":1484,"https://stream1.dabcom.pl/rdn_mpl":876,"https://streaming.radio5.com.pl:8888/bayerfm":871,"https://stream.rcs.revma.com/yxv344rra2zuv":1350,"https://ssl-1.radiohost.pl:8018/stream":1244,"https://radio.afera.com.pl/afera128.mp3":985};
const STARTUP_LIMIT_MS=2000;
// Unverified alternatives are restricted to explicit DSP tests.
const DSP_TRIAL_URLS={"https://stream.weekendfm.pl/weekendfm_najlepsza":["https://stream.rcs.revma.com/01yp5zusp42vv"],"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":["https://an01.cdn.eurozet.pl/ANTCLA.mp3"],"http://stream.trendyradio.pl:8000/h":["https://stream.trendyradio.pl/l"],"http://shot4.inten.pl:8888/rcfm.mp3":[],"https://rs6-krk2.rmfstream.pl/rmf_fm":["https://rs103-krk.rmfstream.pl/rmf_fm"],"https://rs203-krk.rmfstream.pl/rmf_classic":[],"http://195.150.20.5:8000/rmf_70s":["https://rs103-krk.rmfstream.pl/rmf_70s"],"https://rs9-krk2-cyfronet.rmfstream.pl/80S":["https://rs103-krk.rmfstream.pl/80S"],"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[],"http://31.192.216.5:8000/rmf_90s":["https://rs103-krk.rmfstream.pl/rmf_90s"],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":["https://rs103-krk.rmfstream.pl/rmf_nostalgia"],"https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":["https://rs101-krk.rmfstream.pl/rmf_chillout"],"https://rs6-krk2.rmfstream.pl/rmf_dance":[],"https://rs6-krk2.rmfstream.pl/rmf_4":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_4"],"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[],"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":["https://rs103-krk.rmfstream.pl/rmf_gamemusic"],"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hard_heavy"],"http://rmfstream1.interia.pl:8000/rmf_hip_hop":["https://rs103-krk.rmfstream.pl/rmf_hip_hop"],"http://rmfstream2.interia.pl:8000/rmf_hot_new":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hot_new"],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":["https://rs103-krk.rmfstream.pl/rmf_latino"],"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":["https://rs103-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE"],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[],"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":["https://rs203-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs6-krk2.rmfstream.pl/rmf_piosenka_filmowa"],"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":[],"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":["https://rs203-krk.rmfstream.pl/rmf_polskie_przeboje"],"https://rs6-krk2.rmfstream.pl/rmf_prl":[],"https://rs203-krk.rmfstream.pl/rmf_relaks":["https://rs103-krk.rmfstream.pl/rmf_relaks"],"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_szanty"],"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":["https://rs103-krk.rmfstream.pl/rmf_w_pracy"],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[]};
const FAST_MP3_KEYS=new Set(["https://rs6-krk2.rmfstream.pl/rmf_fm","https://rs203-krk.rmfstream.pl/rmf_classic","http://195.150.20.5:8000/rmf_70s","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco","http://31.192.216.5:8000/rmf_90s","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout","https://rs6-krk2.rmfstream.pl/rmf_dance","https://rs6-krk2.rmfstream.pl/rmf_4","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock","https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk","https://rs6-krk2.rmfstream.pl/rmf_gamemusic","http://rmfstream2.interia.pl:8000/rmf_hard_heavy","http://rmfstream1.interia.pl:8000/rmf_hip_hop","http://rmfstream2.interia.pl:8000/rmf_hot_new","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje","https://rs6-krk2.rmfstream.pl/rmf_prl","https://rs203-krk.rmfstream.pl/rmf_relaks","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty","https://rs6-krk2.rmfstream.pl/rmf_w_pracy","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra"]);
const RMF_TEST_MIRRORS={"https://rs6-krk2.rmfstream.pl/rmf_fm":["https://rs103-krk.rmfstream.pl/rmf_fm"],"https://rs203-krk.rmfstream.pl/rmf_classic":[],"http://195.150.20.5:8000/rmf_70s":["https://rs103-krk.rmfstream.pl/rmf_70s"],"https://rs9-krk2-cyfronet.rmfstream.pl/80S":["https://rs103-krk.rmfstream.pl/80S"],"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[],"http://31.192.216.5:8000/rmf_90s":["https://rs103-krk.rmfstream.pl/rmf_90s"],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":["https://rs103-krk.rmfstream.pl/rmf_nostalgia"],"https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":["https://rs101-krk.rmfstream.pl/rmf_chillout"],"https://rs6-krk2.rmfstream.pl/rmf_dance":[],"https://rs6-krk2.rmfstream.pl/rmf_4":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_4"],"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[],"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":["https://rs103-krk.rmfstream.pl/rmf_gamemusic"],"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hard_heavy"],"http://rmfstream1.interia.pl:8000/rmf_hip_hop":["https://rs103-krk.rmfstream.pl/rmf_hip_hop"],"http://rmfstream2.interia.pl:8000/rmf_hot_new":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hot_new"],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":["https://rs103-krk.rmfstream.pl/rmf_latino"],"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":["https://rs103-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE"],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[],"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":["https://rs203-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs6-krk2.rmfstream.pl/rmf_piosenka_filmowa"],"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":[],"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":["https://rs203-krk.rmfstream.pl/rmf_polskie_przeboje"],"https://rs6-krk2.rmfstream.pl/rmf_prl":[],"https://rs203-krk.rmfstream.pl/rmf_relaks":["https://rs103-krk.rmfstream.pl/rmf_relaks"],"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":["https://rs9-krk2-cyfronet.rmfstream.pl/rmf_szanty"],"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":["https://rs103-krk.rmfstream.pl/rmf_w_pracy"],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[]};
let mirrorCursor=null;

const EXTRA_SPEED_MIRRORS={"https://rs203-krk.rmfstream.pl/rmf_classic":[],"http://195.150.20.5:8000/rmf_70s":[],"https://rs9-krk2-cyfronet.rmfstream.pl/80S":[],"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[],"http://31.192.216.5:8000/rmf_90s":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":[],"https://rs6-krk2.rmfstream.pl/rmf_dance":[],"https://rs6-krk2.rmfstream.pl/rmf_4":[],"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[],"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":[],"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":[],"http://rmfstream1.interia.pl:8000/rmf_hip_hop":[],"http://rmfstream2.interia.pl:8000/rmf_hot_new":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":[],"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":[],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[],"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":["https://rs203-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs6-krk2.rmfstream.pl/rmf_piosenka_filmowa"],"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":[],"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":[],"https://rs6-krk2.rmfstream.pl/rmf_prl":[],"https://rs203-krk.rmfstream.pl/rmf_relaks":[],"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":[],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":[],"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":[],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[]};
const EXTRA_SPEED_ROUND032_RESULTS={"https://rs203-krk.rmfstream.pl/rmf_classic":{"url":"https://rs6-krk2.rmfstream.pl/rmf_classic","ms":1600},"http://195.150.20.5:8000/rmf_70s":{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_70s","ms":1790},"https://rs9-krk2-cyfronet.rmfstream.pl/80S":{"url":"https://rs6-krk2.rmfstream.pl/80S","ms":1594},"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":{"url":"https://rs203-krk.rmfstream.pl/rmf_80s_disco","ms":1627},"http://31.192.216.5:8000/rmf_90s":{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_90s","ms":1527},"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":{"url":"https://rs203-krk.rmfstream.pl/rmf_nostalgia","ms":1573},"https://rs6-krk2.rmfstream.pl/rmf_dance":{"url":"https://rs203-krk.rmfstream.pl/rmf_dance","ms":1652},"https://rs6-krk2.rmfstream.pl/rmf_4":{"url":"https://rs101-krk.rmfstream.pl/rmf_4","ms":1549},"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":{"url":"https://rs203-krk.rmfstream.pl/rmf_fitness_rock","ms":2409},"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":{"url":"https://rs6-krk2.rmfstream.pl/rmf_funk","ms":1518},"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_gamemusic","ms":2118},"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":{"url":"https://rs101-krk.rmfstream.pl/rmf_hard_heavy","ms":1671},"http://rmfstream1.interia.pl:8000/rmf_hip_hop":{"url":"https://rs203-krk.rmfstream.pl/rmf_hip_hop","ms":1588},"http://rmfstream2.interia.pl:8000/rmf_hot_new":{"url":"https://rs103-krk.rmfstream.pl/rmf_hot_new","ms":1515},"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":{"url":"https://rs203-krk.rmfstream.pl/rmf_latino","ms":1596},"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":{"url":"https://rs101-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE","ms":1728},"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":{"url":"https://rs203-krk.rmfstream.pl/rmf_party","ms":1555},"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":{"url":"https://rs103-krk.rmfstream.pl/rmf_piosenka_filmowa","ms":1443},"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":{"url":"https://rs103-krk.rmfstream.pl/rmf_piosenka_literacka","ms":1554},"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":{"url":"https://rs103-krk.rmfstream.pl/rmf_polskie_przeboje","ms":1526},"https://rs6-krk2.rmfstream.pl/rmf_prl":{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_prl","ms":1691},"https://rs203-krk.rmfstream.pl/rmf_relaks":{"url":"https://rs101-krk.rmfstream.pl/rmf_relaks","ms":1530},"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":{"url":"https://rs6-krk2.rmfstream.pl/rmf_smooth_jazz","ms":1586},"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":{"url":"https://rs103-krk.rmfstream.pl/rmf_szanty","ms":1518},"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_w_pracy","ms":1661},"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":{"url":"https://rs101-krk.rmfstream.pl/radio_gra","ms":1680}};
const EXTRA_SPEED_ROUND033_RESULTS={"https://rs203-krk.rmfstream.pl/rmf_classic":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_classic","ms":1597}],"http://195.150.20.5:8000/rmf_70s":[{"url":"https://rs203-krk.rmfstream.pl/rmf_70s","ms":1543}],"https://rs9-krk2-cyfronet.rmfstream.pl/80S":[{"url":"https://rs101-krk.rmfstream.pl/80S","ms":1715}],"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[{"url":"https://rs103-krk.rmfstream.pl/rmf_80s_disco","ms":1596}],"http://31.192.216.5:8000/rmf_90s":[{"url":"https://rs203-krk.rmfstream.pl/rmf_90s","ms":1613}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_nostalgia","ms":1566}],"https://rs6-krk2.rmfstream.pl/rmf_dance":[{"url":"https://rs101-krk.rmfstream.pl/rmf_dance","ms":1728}],"https://rs6-krk2.rmfstream.pl/rmf_4":[{"url":"https://rs203-krk.rmfstream.pl/rmf_4","ms":1693}],"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":[{"url":"https://rs103-krk.rmfstream.pl/rmf_fitness_rock","ms":1606}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[{"url":"https://rs101-krk.rmfstream.pl/rmf_funk","ms":1548}],"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":[{"url":"https://rs101-krk.rmfstream.pl/rmf_gamemusic","ms":1692}],"http://rmfstream2.interia.pl:8000/rmf_hard_heavy":[{"url":"https://rs203-krk.rmfstream.pl/rmf_hard_heavy","ms":1759}],"http://rmfstream1.interia.pl:8000/rmf_hip_hop":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hip_hop","ms":1542}],"http://rmfstream2.interia.pl:8000/rmf_hot_new":[{"url":"https://rs101-krk.rmfstream.pl/rmf_hot_new","ms":1698}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_latino","ms":1609}],"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":[{"url":"https://rs203-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE","ms":2490}],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[{"url":"https://rs101-krk.rmfstream.pl/rmf_party","ms":1533}],"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":[{"url":"https://rs203-krk.rmfstream.pl/rmf_piosenka_literacka","ms":1665}],"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_polskie_przeboje","ms":1801}],"https://rs6-krk2.rmfstream.pl/rmf_prl":[{"url":"https://rs101-krk.rmfstream.pl/rmf_prl","ms":1524},{"url":"https://rs203-krk.rmfstream.pl/rmf_prl","ms":1960}],"https://rs203-krk.rmfstream.pl/rmf_relaks":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_relaks","ms":1524}],"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":[{"url":"https://rs101-krk.rmfstream.pl/rmf_smooth_jazz","ms":1735}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_szanty","ms":1573}],"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":[{"url":"https://rs101-krk.rmfstream.pl/rmf_w_pracy","ms":1643}],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[{"url":"https://rs103-krk.rmfstream.pl/radio_gra","ms":1989}]};
const EXTRA_SPEED_ROUND034_RESULTS={"https://rs203-krk.rmfstream.pl/rmf_classic":[{"url":"https://rs101-krk.rmfstream.pl/rmf_classic","ms":1601},{"url":"https://rs101-krk.rmfstream.pl/rmf_classic","ms":2120}],"https://rs9-krk2-cyfronet.rmfstream.pl/80S":[{"url":"https://rs203-krk.rmfstream.pl/80S","ms":1594}],"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_80s_disco","ms":1525}],"http://31.192.216.5:8000/rmf_90s":[{"url":"https://rs101-krk.rmfstream.pl/rmf_90s","ms":1565}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_nostalgia","ms":1595}],"https://rs6-krk2.rmfstream.pl/rmf_dance":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_dance","ms":1672}],"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":[{"url":"https://rs101-krk.rmfstream.pl/rmf_fitness_rock","ms":1710}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_funk","ms":1547}],"https://rs6-krk2.rmfstream.pl/rmf_gamemusic":[{"url":"https://rs203-krk.rmfstream.pl/rmf_gamemusic","ms":1592}],"http://rmfstream2.interia.pl:8000/rmf_hot_new":[{"url":"https://rs203-krk.rmfstream.pl/rmf_hot_new","ms":1657}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_latino","ms":1813}],"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":[{"url":"https://rs6-krk2.rmfstream.pl/NIEZAPOMNIANEMELODIE","ms":1527}],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_party","ms":1644}],"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_piosenka_literacka","ms":1359}],"https://rs203-krk.rmfstream.pl/rmf_relaks":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_relaks","ms":1525}],"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":[{"url":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_smooth_jazz","ms":1572}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":[{"url":"https://rs203-krk.rmfstream.pl/rmf_szanty","ms":1648}],"https://rs6-krk2.rmfstream.pl/rmf_w_pracy":[{"url":"https://rs203-krk.rmfstream.pl/rmf_w_pracy","ms":1529}],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[{"url":"https://rs6-krk2.rmfstream.pl/radio_gra","ms":1788}]};
const EXTRA_SPEED_ROUND035_RESULTS={"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":[{"url":"https://rs101-krk.rmfstream.pl/rmf_80s_disco","ms":1946}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":[{"url":"https://rs101-krk.rmfstream.pl/rmf_nostalgia","ms":1544}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":[{"url":"https://rs203-krk.rmfstream.pl/rmf_funk","ms":1619}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":[{"url":"https://rs101-krk.rmfstream.pl/rmf_latino","ms":1548}],"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":[{"url":"https://rs6-krk2.rmfstream.pl/rmf_party","ms":1461}],"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":[{"url":"https://rs101-krk.rmfstream.pl/rmf_szanty","ms":1949}],"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":[{"url":"https://rs203-krk.rmfstream.pl/radio_gra","ms":1934}]};


const KNOWN_AAC_URLS=new Set(["https://rs9-krk2-cyfronet.rmfstream.pl/80S","https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE","https://rs103-krk.rmfstream.pl/80S","https://rs101-krk.rmfstream.pl/80S","https://rs103-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE","https://rs101-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE","https://rs6-krk2.rmfstream.pl/80S","https://rs203-krk.rmfstream.pl/80S","https://rs203-krk.rmfstream.pl/NIEZAPOMNIANEMELODIE","https://rs6-krk2.rmfstream.pl/NIEZAPOMNIANEMELODIE"]);
const CONFIRMED_MP3_MSE={"https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5","https://radiostream.pl/tuba8914-1.mp3":"https://radiostream.pl/tuba8914-1.mp3","https://stream3.nadaje.com:9117/radiokrakow":"https://stream3.nadaje.com:9117/radiokrakow","https://an02.cdn.eurozet.pl/ant-web.mp3":"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5","https://radiostream.pl/tuba10-1.mp3":"https://radiostream.pl/tuba10-1.mp3","https://radiostream.pl/tuba139-1.mp3":"https://radiostream.pl/tuba139-1.mp3","https://radiostream.pl/tuba9000-1.mp3":"https://radiostream.pl/tuba9000-1.mp3","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":"https://a.tunzilla.com/http://an01.cdn.eurozet.pl/ANTCLA.mp3","https://stream2.nadaje.com:11141/rdc":"https://a.tunzilla.com/http://stream2.nadaje.com:11140/rdc","http://stream1.radiopik.pl:9004/;":"https://a.tunzilla.com/http://stream1.radiopik.pl:9004/;","https://sluchaj.link:5443/wasze":"https://sluchaj.link:5443/wasze","https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3":"https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3","http://online.jard.pl:8744/jard1":"https://stream4.nadaje.com:8745/jard1","http://shot4.inten.pl:8888/rcfm.mp3":"https://a.tunzilla.com/http://shot4.inten.pl:8888/rcfm.mp3","http://65.ip-51-77-59.eu:8100/stream.mp3":"https://a.tunzilla.com/http://65.ip-51-77-59.eu:8100/stream.mp3","https://sluchaj2.radiopark.biz.pl:8443/tpsapp":"https://sluchaj2.radiopark.biz.pl:8443/tpsapp","http://stream.trendyradio.pl:8000/h":"https://stream.trendyradio.pl/h","https://online.nasze.fm:8443/stream":"https://online.nasze.fm:8443/stream","https://stream2.prw.pl:8001/radioram":"https://stream2.prw.pl:8001/radioram","http://stream.super.fm:8000/superfm.mp3":"https://stream.super.fm:8443/superfm.mp3","https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja":"https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja","https://sluchaj.link:5443/popradio":"https://sluchaj.link:5443/popradio","http://streaming.inten.pl:8022/bonton.mp3":"https://streaming.inten.pl:8020/bonton.mp3","https://play.strefa.fm:8443/strefa.mp3":"https://play.strefa.fm:8443/strefa.mp3","https://stream1.dabcom.pl/rdn_mpl":"https://stream1.dabcom.pl/rdn_mpl","https://streaming.radio5.com.pl:8888/bayerfm":"https://streaming.radio5.com.pl:8888/bayerfm","https://radio.afera.com.pl/afera128.mp3":"https://a.tunzilla.com/http://radio.afera.com.pl/afera128.mp3","https://rs6-krk2.rmfstream.pl/rmf_2000":"https://rs6-krk2.rmfstream.pl/rmf_2000","https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold":"https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold","https://stream.rcs.revma.com/umvz3dg5072vv":"https://stream.rcs.revma.com/umvz3dg5072vv","http://stream.v4.radiovictoria.pl:8176/;":"https://stream.v4.radiovictoria.pl:8076/;?","https://play.radiofest.pl:8443/fest":"https://play.radiofest.pl:8443/fest","https://rs6-krk2.rmfstream.pl/rmf_90s_dance":"https://rs6-krk2.rmfstream.pl/rmf_90s_dance","http://195.150.20.5:8000/rmf_koledy":"https://rs6-krk2.rmfstream.pl/rmf_koledy","https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka":"https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka","https://rs6-krk2.rmfstream.pl/rmf_fm":"https://rs101-krk.rmfstream.pl/rmf_fm","https://rs203-krk.rmfstream.pl/rmf_classic":"https://rs103-krk.rmfstream.pl/rmf_classic","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_80s_disco","http://31.192.216.5:8000/rmf_90s":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_90s","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":"https://rs101-krk.rmfstream.pl/rmf_nostalgia","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":"https://rs103-krk.rmfstream.pl/rmf_chillout","https://rs6-krk2.rmfstream.pl/rmf_dance":"https://rs103-krk.rmfstream.pl/rmf_dance","https://rs6-krk2.rmfstream.pl/rmf_4":"https://rs103-krk.rmfstream.pl/rmf_4","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_fitness_rock","https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":"https://rs6-krk2.rmfstream.pl/rmf_funk","https://rs6-krk2.rmfstream.pl/rmf_gamemusic":"https://rs203-krk.rmfstream.pl/rmf_gamemusic","http://rmfstream2.interia.pl:8000/rmf_hot_new":"https://rs103-krk.rmfstream.pl/rmf_hot_new","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":"https://rs101-krk.rmfstream.pl/rmf_latino","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":"https://rs6-krk2.rmfstream.pl/rmf_party","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":"https://rs103-krk.rmfstream.pl/rmf_piosenka_filmowa","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":"https://rs6-krk2.rmfstream.pl/rmf_piosenka_literacka","https://rs6-krk2.rmfstream.pl/rmf_prl":"https://rs101-krk.rmfstream.pl/rmf_prl","https://rs203-krk.rmfstream.pl/rmf_relaks":"https://rs6-krk2.rmfstream.pl/rmf_relaks","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":"https://rs103-krk.rmfstream.pl/rmf_smooth_jazz","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":"https://rs103-krk.rmfstream.pl/rmf_szanty","https://rs6-krk2.rmfstream.pl/rmf_w_pracy":"https://rs203-krk.rmfstream.pl/rmf_w_pracy","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":"https://rs9-krk2-cyfronet.rmfstream.pl/radio_gra","http://195.150.20.5:8000/rmf_70s":"https://rs203-krk.rmfstream.pl/rmf_70s","http://rmfstream2.interia.pl:8000/rmf_hard_heavy":"https://rs103-krk.rmfstream.pl/rmf_hard_heavy","http://rmfstream1.interia.pl:8000/rmf_hip_hop":"https://rs9-krk2-cyfronet.rmfstream.pl/rmf_hip_hop","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":"https://rs103-krk.rmfstream.pl/rmf_polskie_przeboje"};
let mp3Cleanup=null;

const SLOW_NAMES=new Set(['Radio Wnet','Polskie Radio PiK','Radio Centrum','Radio Fara','Twoje Radio','Nasze Radio','Radio dla Ciebie - RDC','Trendy Radio']);
let dspChecks=read('dspChecks',{});if(!dspChecks||typeof dspChecks!=='object'||Array.isArray(dspChecks))dspChecks={};
let startupStats=read('startupStats',{});if(!startupStats||typeof startupStats!=='object'||Array.isArray(startupStats))startupStats={};
let playbackLog=read('playbackLog',[]);if(!Array.isArray(playbackLog))playbackLog=[];
let logFlush089=null;
function flushLogs089(){clearTimeout(logFlush089);logFlush089=null;write('playbackLog',playbackLog);}
function queueLogs089(){if(logFlush089===null)logFlush089=setTimeout(flushLogs089,5000);}
function logAttempt(s,url,cors,attempt,started,result,detail=''){playbackLog.push({time:new Date().toISOString(),version:'__APP_VERSION__',station:s.name,url,mode:cors?'DSP':'bez DSP',attempt,ms:Math.round(performance.now()-started),result,detail});if(playbackLog.length>2000)playbackLog.splice(0,playbackLog.length-2000);queueLogs089();recordAutoTestEvent(s,playbackLog.at(-1));}
let eq=read('eq',flat()),custom=read('custom',{}),stations=[],fav=new Set(),current=null,tab='all',shuffle=read('shuffle',false),volume=Number(read('volume',80)),editTarget=null;
let alternatives={},goodStreams=read('goodStreams',{}),goodModes=read('goodModes',{}),hls=null,retryPlan=null;
let retryDirect=false,ctx=null,graph=null,audio=null,seq=0,mode='stop',installPrompt=null,updateReg=null,toastTimer=null;
let resumeExisting=null,pausedBySystem=false,resumeBusy=false;
let iosSample=null;
if(!read('migration_test_defaults_075',false)){write('wasmDecoderEnabled',true);write('autoTestBackground074',true);write('migration_test_defaults_075',true);}
let wasmEnabled=read('wasmDecoderEnabled',true)===true,wasmSession=null;
let wasmFallbackStation=null;
let aacWasmEnabled=read('aacWasmEnabled049',false)===true,sourcePcm=null;
let streamFormats=read('streamFormats049',{});
if(!streamFormats||typeof streamFormats!=='object'||Array.isArray(streamFormats))streamFormats={};
function formatKey(url){
 const u=new URL(url);
 // Revma CDN redirects rotate tokens/hosts; the unique stream mount is stable.
 if((u.hostname==='stream.rcs.revma.com'||/^[a-z0-9-]+\.rcs\.revma\.com$/i.test(u.hostname))&&/^\/[a-z0-9]+$/i.test(u.pathname))return 'revma:'+u.pathname;
 return u.href;
}
function knownFormat(url){
 if(KNOWN_AAC_URLS.has(url)||/\.aac(?:$|[?#])/i.test(url)||formatKey(url)==='revma:/uwey4ye0gfcwv')return 'aac';
 const record=streamFormats[formatKey(url)];
 return record&&Date.now()-record.time<7*86400000?record.codec:'';
}
function rememberFormat(url,mime){
 const type=mime.toLowerCase().split(';')[0].trim();
 const codec=/^audio\/(aac|aacp|x-aac)$/.test(type)?'aac':/^audio\/(mpeg|mp3|x-mpeg|mpeg3|mpg)$/.test(type)?'mp3':/^audio\/(ogg|opus|flac|mp4)$/.test(type)?'other':'';
 if(!codec)return;
 const key=formatKey(url);
 if(streamFormats[key]?.codec===codec&&Date.now()-streamFormats[key].time<86400000)return;
 streamFormats[key]={codec,time:Date.now()};
 const entries=Object.entries(streamFormats).sort((a,b)=>b[1].time-a[1].time).slice(0,500);streamFormats=Object.fromEntries(entries);write('streamFormats049',streamFormats);
}
const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const iosAudio={dsp:null,direct:null};
const iosModes=['legacy','direct','A','B','C'];
let iosMode=read('iosEngine047','C');
if(!iosModes.includes(iosMode))iosMode='C';
if(isIOS&&!read('iosEngineMigration077',false)){if(['legacy','A'].includes(iosMode)){iosMode='C';write('iosEngine047',iosMode);}write('iosEngineMigration077',true);}
let activeIOSMode='legacy',wasmBridge=null,sessionOwned=false;
// BEGIN IOS INTERRUPTION 076
function iosInterruptionDecision076({wanted,pending,session,context,signal,healthy,bridgePaused=false}){
 if(!wanted)return 'ignore';
 if(session==='interrupted'||context==='interrupted'||(context==='suspended'&&bridgePaused))return pending?'wait':'hold';
 if(!pending)return 'ignore';
 if(session==='active'||(session==='none'&&context==='running')||(session==='none'&&signal==='visible'&&context!=='interrupted'))return healthy?'clear':'resume';
 return 'wait';
}
// END IOS INTERRUPTION 076
let iosWanted076=false,iosPending076=null,iosResumeTimer076=null,iosRemotePauseAt076=0;
function iosPauseCorrelated077(age,session,context){return age>=0&&age<=3000&&(session==='interrupted'||context==='interrupted');}
function iosCancel076(wanted=false){
 if(!isIOS)return;
 clearTimeout(iosResumeTimer076);iosResumeTimer076=null;iosPending076=null;iosWanted076=wanted;iosRemotePauseAt076=0;
}
function iosInterruption076(signal){
 if(!isIOS||!current||iosSample)return;
 const session=navigator.audioSession?.state||'none',context=ctx?.state||'none';
 // A platform pause action may precede the explicit interruption event.
 if(!iosWanted076&&iosRemotePauseAt076&&iosPauseCorrelated077(Date.now()-iosRemotePauseAt076,session,context)){iosWanted076=true;mediaLog('IOS_PAUSE_CORRELATED','signal='+signal);}
 const healthy=mode==='play'&&(wasmSession?!wasmSession.paused&&!wasmSession.stopped&&context==='running'&&(!wasmBridge||!wasmBridge.element.paused):!!audio&&!audio.paused&&!audio.ended&&(!graph||context==='running'));
 const action=iosInterruptionDecision076({wanted:iosWanted076,pending:!!iosPending076,session,context,signal,healthy,bridgePaused:!!wasmBridge?.element.paused});
 if(action==='hold'){
  iosPending076={url:current.url,seq};
  clearTimeout(iosResumeTimer076);iosResumeTimer076=null;
  mediaLog('IOS_INTERRUPTION_BEGIN','signal='+signal);
  // Retain the authorised element and decoder until the interruption ends.
  endRds(false);if(wasmSession)wasmSession.pause();
  pausedBySystem=true;setStatus('Przerwa systemowa audio','pause');
  return;
 }
 if(action==='wait'){clearTimeout(iosResumeTimer076);iosResumeTimer076=null;return;}
 if(action==='clear'){iosPending076=null;clearTimeout(iosResumeTimer076);iosResumeTimer076=null;mediaLog('IOS_INTERRUPTION_NATIVE_RESUME');registerMediaActions076();return;}
 if(action!=='resume'||iosResumeTimer076!==null)return;
 const ticket=iosPending076;
 iosResumeTimer076=setTimeout(()=>{
  iosResumeTimer076=null;
  if(!iosWanted076||iosPending076!==ticket||current?.url!==ticket.url||seq!==ticket.seq)return;
  if(navigator.audioSession?.state==='interrupted'||ctx?.state==='interrupted'||ctx?.state==='suspended'&&wasmBridge?.element.paused)return;
  iosPending076=null;iosRemotePauseAt076=0;
  mediaLog('IOS_INTERRUPTION_RESUME','signal='+signal);registerMediaActions076();
  // play() reuses the element or reconnects the paused WASM stream.
  configureIOSSession(false);media(current,$('songTitle').textContent||'');play();
 },750);
}
function registerMediaActions076(){
 if(!navigator.mediaSession)return;
 const handlers={play:systemPlay,pause:systemPause,stop:systemStop,previoustrack:()=>step(-1,'media-session'),nexttrack:()=>step(1,'media-session')};
 const failed=[];
 for(const [action,handler] of Object.entries(handlers)){try{navigator.mediaSession.setActionHandler(action,handler)}catch(e){failed.push(action+':'+e.name)}}
 if(isIOS&&current)mediaLog('IOS_MEDIA_ACTIONS',failed.length?failed.join(','):'OK');
}
function configureIOSSession(experimental){
 if(!isIOS)return;
 try{
  if(!navigator.audioSession){mediaLog('IOS_AUDIO_SESSION_UNAVAILABLE');return;}
  if(navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';sessionOwned=true;
  mediaLog('IOS_AUDIO_SESSION','type='+navigator.audioSession.type+'; audioState='+navigator.audioSession.state);
 }catch(e){mediaLog('IOS_AUDIO_SESSION_FAILED',e.name+': '+e.message);}
}
function createWasmBridge(){
 if(wasmBridge){
  mediaLog(isIOS?'IOS_BRIDGE_REUSE':'TEST_BRIDGE_REUSE');
  const playback=wasmBridge.element.play();playback.catch(()=>{});return playback;
 }
 const output=ctx.createMediaStreamDestination(),element=document.createElement('audio');
 wasmBridge={output,element};element.playsInline=true;element.setAttribute('playsinline','');
 element.hidden=true;document.body.append(element);element.srcObject=output.stream;
 for(const event of ['playing','pause','waiting','error','ended'])element.addEventListener(event,()=>{if(wasmBridge?.element===element){mediaLog((isIOS?'IOS_BRIDGE_':'TEST_BRIDGE_')+event.toUpperCase());if(event==='pause'||event==='playing')iosInterruption076('bridge-'+event);}});
 const playback=element.play();
 playback.catch(()=>{});
 return playback;
}
function disposeWasmBridge(){
 if(!wasmBridge)return;
 const {element,output}=wasmBridge;wasmBridge=null;
 element.pause();element.srcObject=null;element.remove();
 for(const track of output.stream.getTracks())track.stop();
 try{output.disconnect();}catch{}
}
const mediaSources=new WeakMap();
let iosDspFailed=read('iosDspFailed044',{});
if(!iosDspFailed||typeof iosDspFailed!=='object'||Array.isArray(iosDspFailed))iosDspFailed={};
function rememberIOSFailure(s,url){if(!isIOS)return;iosDspFailed={...iosDspFailed,[s.url]:{url,time:Date.now()}};write('iosDspFailed044',iosDspFailed);}
function clearIOSFailure(s){if(!isIOS||!iosDspFailed[s.url])return;delete iosDspFailed[s.url];write('iosDspFailed044',iosDspFailed);}
function mediaLog(event,detail=''){if(current)logAttempt(current,current.url,!!graph,0,performance.now(),event,detail+'; hidden='+document.hidden+'; state='+mode+'; paused='+String(audio?.paused)+'; context='+(ctx?.state||'none')+'; iosEngine='+activeIOSMode+'; audioSession='+ (navigator.audioSession?.state||'none')+'; bridgePaused='+String(wasmBridge?.element.paused))}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function safeUrl(s){try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}}
function parsePlaylist(text){let list=[],favorites=[],isFav=false,pending='';for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){const l=line.trim();if(!l)continue;if(l==='#FAVORITES'){isFav=true;continue}if(l.startsWith('#EXTINF:')){pending=l.slice(l.indexOf(',')+1);continue}if(l.startsWith('#'))continue;if(isFav){if(safeUrl(l))favorites.push(l);continue}let [name,url,flag,picon]=l.split('\t');if(!url&&safeUrl(l)){url=l;name=pending||new URL(l).hostname;pending=''}if(safeUrl(url)&&name&&!list.some(s=>s.url===url))list.push({name,url,picon:picon||'',favorite:flag==='1'});}return {list,favorites:[...new Set([...favorites,...list.filter(s=>s.favorite).map(s=>s.url)])]}}
function saveList(){write('stations',stations);write('favorites',[...fav])}
function icon(s){return s&&s.picon?'picons/'+encodeURIComponent(s.picon):'icon.png'}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000)}
function stationMode(s){
 const state=dspChecks[s.url];
 const baseline=SEED_MODES[s.url]||'unknown';
 if(state?.confirmed)return 'dsp';
 // A newly published, proven replacement supersedes old results for a different URL.
 if(PREFERRED_DSP[s.url]&&state?.url!==PREFERRED_DSP[s.url]&&state?.preferred!==PREFERRED_DSP[s.url])return 'dsp';
 if(state?.failed)return 'failed';
 if(state?.needs)return 'direct';
 const remembered=goodModes[s.url];
 if(remembered?.cors===false)return 'direct';
 // Preserve accepted earlier results; new stations require PCM, not merely PLAYING.
 if(baseline==='dsp')return 'dsp';
 if(state?.started||remembered?.cors===true)return 'pending';
 return baseline;
}
function startupMs(s){
 const stat=startupStats[s.url],local=stat?.ms,seed=SEED_STARTUP_MS[s.url]??null;
 // Keep measured baseline for selected source when local result is a known discarded experiment.
 const tested=[EXTRA_SPEED_ROUND032_RESULTS[s.url],...(EXTRA_SPEED_ROUND033_RESULTS[s.url]||[]),...(EXTRA_SPEED_ROUND034_RESULTS[s.url]||[]),...(EXTRA_SPEED_ROUND035_RESULTS[s.url]||[])].filter(Boolean);
 if(tested.some(t=>stat?.url===t.url&&local===t.ms)&&stat.url!==PREFERRED_DSP[s.url]&&seed!==null)return seed;
 return Number.isFinite(local)&&local>=0?local:seed;
}
function recordStartup(s,url,ms,mediaMs,pcmMs){
 startupStats={...startupStats,[s.url]:{url,ms,mediaMs,pcmMs,time:new Date().toISOString()}};
 write('startupStats',startupStats);
}

function recordDSP(s,url,confirmed,started=false,failed=false){
 dspChecks={...dspChecks,[s.url]:{url,confirmed,started,failed,needs:!confirmed&&!started&&!failed,preferred:PREFERRED_DSP[s.url]||null}};
 write('dspChecks',dspChecks);
}
// Release-specific test queue; no changes to saved station list or favourites.
const TEST_STATION_KEYS=new Set([
 JSON.stringify(["Radio Gniezno","http://stream3.nadaje.com:8012/;"]),
 JSON.stringify(["Radio Poznań","http://stream4.nadaje.com:8578/poznan"]),
 JSON.stringify(["Radio Plus Gniezno","https://pl01.cdn.eurozet.pl/plu-gnz.mp3"]),
 JSON.stringify(["Radio 357","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0"]),
 JSON.stringify(["Weekend FM","https://stream.weekendfm.pl/weekendfm_najlepsza"]),
 JSON.stringify(["Antyradio - Covers","https://an03.cdn.eurozet.pl/ANTCOV.mp3"]),
 JSON.stringify(["Antyradio - Classic Rock","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5"])
]);
// Confirmed DSP and title/programme in device logs through 2026-12-07; exact playlist identities.
const PASSED_TEST_STATION_KEYS=new Set([
 JSON.stringify(["Yanosik 80","https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210"]),
 JSON.stringify(["Zet Same Hity","https://zt.cdn.eurozet.pl/ZETHIT.mp3"]),
 JSON.stringify(["Radio ZET","https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01"]),
 JSON.stringify(["Radio Plus Gniezno","https://pl01.cdn.eurozet.pl/plu-gnz.mp3"]),
 JSON.stringify(["Radio Złote Przeboje","https://radiostream.pl/tuba8914-1.mp3"]),
 JSON.stringify(["Radio ESKA","https://waw.ic.smcdn.pl/2070-1.mp3"]),
 JSON.stringify(["Radio Vox FM","https://waw.ic.smcdn.pl/3990-1.mp3"]),
 JSON.stringify(["Antyradio","https://an02.cdn.eurozet.pl/ant-web.mp3"]),
 JSON.stringify(["Radio ESKA 2","https://waw.ic.smcdn.pl/1070-1.mp3"]),
 JSON.stringify(["Meloradio FM","https://ml.cdn.eurozet.pl/mel-net.mp3"]),
 JSON.stringify(["Radio Tok FM","https://radiostream.pl/tuba10-1.mp3"]),
 JSON.stringify(["Radio Pogoda","https://radiostream.pl/tuba139-1.mp3"]),
 JSON.stringify(["Radio 357","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0"]),
 JSON.stringify(["Radio Nowy Świat","https://stream.rcs.revma.com/ypqt40u0x1zuv"]),
 JSON.stringify(["KISS FM","https://radiostream.pl/tuba9000-1.mp3"]),
 JSON.stringify(["ESKA - Do Pracy","https://ic2.smcdn.pl/6140-1.mp3"]),
 JSON.stringify(["ESKA - Impreska","https://waw.ic.smcdn.pl/6030-1.mp3"]),
 JSON.stringify(["ESKA - Rap 20","https://waw.ic.smcdn.pl/6190-1.mp3"]),
 JSON.stringify(["ESKA 2 - Kultowe Polskie","https://waw.ic.smcdn.pl/6040-1.mp3"]),
 JSON.stringify(["ESKA Rock","https://waw.ic.smcdn.pl/5380-1.mp3"]),
 JSON.stringify(["ESKA Rock - Klasyka Rocka","https://waw.ic.smcdn.pl/6070-1.mp3"]),
 JSON.stringify(["ESKA Rock - Rock Ballads","https://waw.ic.smcdn.pl/6010-1.mp3"]),
 JSON.stringify(["ESKA Rock - Teraz Polski Rock","https://waw.ic.smcdn.pl/6090-1.mp3"]),
 JSON.stringify(["Antyradio - Classic Rock","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5"]),
 JSON.stringify(["Antyradio - Covers","https://an03.cdn.eurozet.pl/ANTCOV.mp3"]),
 JSON.stringify(["Antyradio - Greatest","https://an03.cdn.eurozet.pl/ANTGRE.mp3"]),
 JSON.stringify(["Antyradio - Made in Poland","https://an03.cdn.eurozet.pl/ANTPOL.mp3"]),
 JSON.stringify(["Antyradio - Makak","https://an03.cdn.eurozet.pl/ANTMAK.mp3"]),
 JSON.stringify(["Antyradio - Unplugged","https://an03.cdn.eurozet.pl/ANTUNP.mp3"]),
 JSON.stringify(["Antyradio - Ballads","https://an01.cdn.eurozet.pl/ANTBAL.mp3"]),
 JSON.stringify(["Antyradio - Hard","https://an05.cdn.eurozet.pl/ANTHAR.mp3"]),
 JSON.stringify(["Radio Mega","https://stream.rcs.revma.com/q18ty3qhwzzuv"]),
 JSON.stringify(["Radio Disco","https://stream.rcs.revma.com/cvswvmyewzzuv"]),
 JSON.stringify(["Radio Nuta","https://stream.rcs.revma.com/0004tehdxzzuv"]),
 JSON.stringify(["Weekend FM","https://stream.weekendfm.pl/weekendfm_najlepsza"]),
 JSON.stringify(["Radio Leliwa","https://streaming.g-news.pl/radio/8050/leliwa"]),
 JSON.stringify(["Radio Express","https://www.radioexpress.pl/stream1"]),
 JSON.stringify(["MC Radio","https://stream4.nadaje.com:8625/mcradio"]),
 JSON.stringify(["Radio Poznań","http://stream4.nadaje.com:8578/poznan"]),
 JSON.stringify(["Polskie Radio Jedynka","http://stream3.polskieradio.pl:8900/;"]),
 JSON.stringify(["Polskie Radio Dwójka","http://mp3.polskieradio.pl:8902/;"]),
 JSON.stringify(["Polskie Radio Trójka","http://mp3.polskieradio.pl:8904/;"]),
 JSON.stringify(["Polskie Radio Czwórka","http://mp3.polskieradio.pl:8906/;"]),
 JSON.stringify(["RMF FM","https://rs6-krk2.rmfstream.pl/rmf_fm"]),
 JSON.stringify(["RMF Classic","https://rs203-krk.rmfstream.pl/rmf_classic"]),
 JSON.stringify(["Polskie Radio Kierowców","http://stream3.polskieradio.pl:8918/;"]),
 JSON.stringify(["RMF - 50s","https://rs101-krk.rmfstream.pl/50S"]),
 JSON.stringify(["RMF - 70s","http://195.150.20.5:8000/rmf_70s"]),
 JSON.stringify(["RMF - 80s","https://rs9-krk2-cyfronet.rmfstream.pl/80S"]),
 JSON.stringify(["RMF - 90s","http://31.192.216.5:8000/rmf_90s"]),
 JSON.stringify(["RMF - 90s Dance","https://rs6-krk2.rmfstream.pl/rmf_90s_dance"]),
 JSON.stringify(["RMF - 2000s","https://rs6-krk2.rmfstream.pl/rmf_2000"]),
 JSON.stringify(["RMF - 2010s","https://rs6-krk2.rmfstream.pl/rmf_2010"]),
 JSON.stringify(["RMF - Ballady","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia"]),
 JSON.stringify(["RMF - Dance","https://rs6-krk2.rmfstream.pl/rmf_dance"]),
 JSON.stringify(["RMF - Dance RnB","https://rs6-krk2.rmfstream.pl/rmf_4"]),
 JSON.stringify(["RMF - Fitness","http://195.150.20.242:8000/rmf_fitness"]),
 JSON.stringify(["RMF - Fitness Rock","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock"]),
 JSON.stringify(["RMF - Gold","https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold"]),
 JSON.stringify(["RMF - Hard And Heavy","http://rmfstream2.interia.pl:8000/rmf_hard_heavy"]),
 JSON.stringify(["RMF - Hip Hop","http://rmfstream1.interia.pl:8000/rmf_hip_hop"]),
 JSON.stringify(["RMF - Hot New","http://rmfstream2.interia.pl:8000/rmf_hot_new"]),
 JSON.stringify(["RMF - Kolędy","http://195.150.20.5:8000/rmf_koledy"]),
 JSON.stringify(["RMF - Latino","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino"]),
 JSON.stringify(["RMF - Love","https://rs6-krk2.rmfstream.pl/rmf_love"]),
 JSON.stringify(["RMF - Muzyka Klasyczna","https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna"]),
 JSON.stringify(["RMF - Niezapomniane Przeboje","https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE"]),
 JSON.stringify(["RMF - Piosenka Filmowa","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa"]),
 JSON.stringify(["RMF - Piosenka Literacka","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka"]),
 JSON.stringify(["RMF - Polska Prywatka","https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka"]),
 JSON.stringify(["RMF - Polski Rock","https://rs6-krk2.rmfstream.pl/rmf_polski_rock"]),
 JSON.stringify(["RMF - Polskie Przeboje","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje"]),
 JSON.stringify(["RMF - PRL","https://rs6-krk2.rmfstream.pl/rmf_prl"]),
 JSON.stringify(["RMF - Relaks","https://rs203-krk.rmfstream.pl/rmf_relaks"]),
 JSON.stringify(["RMF - Smooth Jazz","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz"]),
 JSON.stringify(["RMF - Szanty","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty"]),
 JSON.stringify(["RMF - W Pracy","https://rs6-krk2.rmfstream.pl/rmf_w_pracy"]),
 JSON.stringify(["Radio Gra","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra"]),
 JSON.stringify(["Radio Rodzina","https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3"]),
 JSON.stringify(["Radio Rekord Kielce","https://stream4.nadaje.com:9855/kielce"]),
 JSON.stringify(["Super FM","http://stream.super.fm:8000/superfm.mp3"]),
 JSON.stringify(["Radio Jura","http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3"]),
 JSON.stringify(["Radio Strefa FM","https://play.strefa.fm:8443/strefa.mp3"]),
 JSON.stringify(["RMF - Maxxx","https://rs103-krk.rmfstream.pl/rmf_maxxx"]),
 JSON.stringify(["RMF - 80s Disco","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco"]),
 JSON.stringify(["RMF - Chillout","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout"]),
 JSON.stringify(["RMF - Party","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party"]),
 JSON.stringify(["Polskie Radio PiK","http://stream1.radiopik.pl:9004/;"]),
 JSON.stringify(["Radio Vanessa","https://s1.slotex.pl:7358/;"]),
 JSON.stringify(["Radio Imperium","https://stream.radioimperium.pl:8443/stream"]),
 JSON.stringify(["Radio Alex","https://srv0.streamradiowy.eu/radioalex?1797150692"]),
 JSON.stringify(["Radio Italo4You","https://ssl-1.radiohost.pl:8018/stream"]),
 JSON.stringify(["Radio Afera","https://radio.afera.com.pl/afera128.mp3"])
]);
const RETEST_072_KEYS=new Set([["Radio Kolor FM","https://stream.rcs.revma.com/zbq79057xd3vv"],["Radio Gniezno","http://stream3.nadaje.com:8012/;"],].map(x=>JSON.stringify(x)));
for(const pair of [["Radio Ram","https://stream2.prw.pl:8001/radioram"],["RMF - K-pop","https://rs6-krk2.rmfstream.pl/rmf_gamemusic"],["Bezpieczna Podróż","https://ssl-1.radiohost.pl:9162/;"]])PASSED_TEST_STATION_KEYS.add(JSON.stringify(pair));
const PENDING_072_KEYS=new Set([["Radio Kraków","https://stream3.nadaje.com:9117/radiokrakow"],["Radio Wnet","http://audio.radiownet.pl:8000/stream"],["RMF Vibe","https://rs103-krk.rmfstream.pl/rmf_vibe"],["Radio dla Ciebie - RDC","https://stream2.nadaje.com:11141/rdc"],["Muzyczne Radio","https://stream.rcs.revma.com/umvz3dg5072vv"],["Wasze Radio FM","https://sluchaj.link:5443/wasze"],["Radio Jard","http://online.jard.pl:8744/jard1"],["Radio Centrum","http://shot4.inten.pl:8888/rcfm.mp3"],["Radio Parada","https://stream4.nadaje.com:15275/live"],["Radio 7","https://stream.radio7.pl:443/radio7.mp3"],["Radio Park FM","https://sluchaj2.radiopark.biz.pl:8443/stream"],["Nasze Radio","https://online.nasze.fm:8443/stream"],["Radio Warta","https://s1.slotex.pl:7446/;"],["Folk Radio","https://streaming.g-news.pl:8030/fr1"],["Pop Radio","https://sluchaj.link:5443/popradio"],["Radio Hit","https://mpc.my-control-panel.eu/stream/radiohit"],["Radio Oko","http://stream3.nadaje.com:8028/radiooko"],["Radio Bayer FM","https://streaming.radio5.com.pl:8888/bayerfm"]].map(x=>JSON.stringify(x)));
const pending072=s=>PENDING_072_KEYS.has(JSON.stringify([s.name,s.url]))||(s.name==='Radio Kolor FM'&&s.url==='https://stream.rcs.revma.com/zbq79057xd3vv');
let stable072=read('rdsStable075',{});
if(!stable072||typeof stable072!=='object'||Array.isArray(stable072))stable072={};
function advanceRdsStability(previous,title,now){
 const p=previous&&now-previous.last<=65000&&now>=previous.last?previous:{first:now,last:now,count:0,firstTitle:title,changed:false};
 return {...p,last:now,count:p.count+1,changed:p.changed||p.firstTitle!==title};
}
function noteStable072(r,title){
 const key=JSON.stringify([r.station.name,r.station.url]);
 if(!RETEST_072_KEYS.has(key)||stable072[key]===true)return;
 const p=r.stability072=advanceRdsStability(r.stability072,title,Date.now());
 if(p.count>=3&&p.changed&&p.last-p.first>=120000){
  stable072={...stable072,[key]:true};write('rdsStable075',stable072);
  logAttempt(r.station,r.url,r.cors,r.attempt,r.started,'RDS_STABILITY_CONFIRMED','Two different titles; continuous successful polling >=120 s');updateList();
 }
}
// Radio Gniezno: official player still displays the same stale song on 2026-12-09; retain playback and RDS parsing, exclude from pending tests only.
// Only stations with materially new metadata routes in this release. The other unresolved keys remain in PENDING_072_KEYS.
// Programme metadata approved in 0.1.85, not full track RDS.
// Temporary daily schedule regression cohort, plus unresolved Centrum.
const RDS_TRIAL_082_KEYS=new Set([["Radio Centrum","http://shot4.inten.pl:8888/rcfm.mp3"],["Radio Wnet","http://audio.radiownet.pl:8000/stream"],["Radio Park FM","https://sluchaj2.radiopark.biz.pl:8443/stream"],["Radio Warta","https://s1.slotex.pl:7446/;"],["Pop Radio","https://sluchaj.link:5443/popradio"],["Radio Hit","https://mpc.my-control-panel.eu/stream/radiohit"],["Radio Oko","http://stream3.nadaje.com:8028/radiooko"],["Radio Bayer FM","https://streaming.radio5.com.pl:8888/bayerfm"],["Wasze Radio FM","https://sluchaj.link:5443/wasze"]].map(x=>JSON.stringify(x)));
const NATIVE_IMPORT_090_KEYS=new Set([["RMF - 36 lat RMF FM","https://rs103-krk.rmfstream.pl/rmf_20lat"],["RMF - FMF CLASSIC","https://rs103-krk.rmfstream.pl/rmf_classic_fmf"],["RMF - FRESH Dance","https://rs103-krk.rmfstream.pl/rmf_top17"],["RMF - FRESH Hip Hop","https://rs103-krk.rmfstream.pl/rmf_top19"],["RMF - FRESH Polski Hip Hop","https://rs103-krk.rmfstream.pl/rmf_top18"],["RMF - FRESH Polskie","https://rs103-krk.rmfstream.pl/rmf_top20"],["RMF - FRESH Pop","https://rs103-krk.rmfstream.pl/rmf_top16"],["RMF - RADIO RMF24","https://rs103-krk.rmfstream.pl/rmf_24"],["RMF - Sizeer FM","https://rs201-krk-cyfronet.rmfstream.pl/sizeer_fm"],["RMF - TOP 100 Muzyki Filmowej","https://rs103-krk.rmfstream.pl/rmf_top11"],["RMF 2 Pop","https://rs103-krk.rmfstream.pl/rmf_2"],["RMF 20s","https://rs103-krk.rmfstream.pl/rmf_20s"],["RMF 3 Pop-Rock","https://rs203-krk-cyfronet.rmfstream.pl/rmf_3"],["RMF 5 Łagodne przeboje","https://rs101-krk-cyfronet.rmfstream.pl/rmf_5"],["RMF 60s","https://rs201-krk.rmfstream.pl/rmf_60s"],["RMF Alternatywa","https://rs103-krk.rmfstream.pl/rmf_alternatywa"],["RMF Blues","https://rs203-krk.rmfstream.pl/rmf_blues"],["RMF Cafe","https://rs203-krk.rmfstream.pl/rmf_studencka_impreza"],["RMF Classic Czas skupienia","https://rs103-krk.rmfstream.pl/rmf_classicplus_sku"],["RMF Classic Klasyka z werwą","https://rs103-krk.rmfstream.pl/rmf_classicplus_wer"],["RMF Classic Mindfulness","https://rs103-krk.rmfstream.pl/rmf_classicplus_min"],["RMF Classic Morricone Westerny","https://rs103-krk.rmfstream.pl/rmf_classicplus_wes"],["RMF Classic Muzyka Oscarowa","https://rs103-krk.rmfstream.pl/rmf_classicplus_osc"],["RMF Classic Na pirackich wodach","https://rs103-krk.rmfstream.pl/rmf_classicplus_pir"],["RMF Classic rock","https://rs103-krk.rmfstream.pl/rmf_classic_rock"],["RMF Classic Śródziemie","https://rs103-krk.rmfstream.pl/rmf_classicplus_srd"],["RMF Classic Świat Czarodziejów","https://rs103-krk.rmfstream.pl/rmf_classicplus_cza"],["RMF Classic Tarantino","https://rs103-krk.rmfstream.pl/rmf_classicplus_tar"],["RMF Classic Thor","https://rs103-krk.rmfstream.pl/rmf_classicplus_tho"],["RMF Crush","https://rs103-krk.rmfstream.pl/rmf_top9"],["RMF Disco polo","https://rs103-krk.rmfstream.pl/rmf_disco_polo"],["RMF Dla dzieci","https://rs103-krk.rmfstream.pl/rmf_baby"],["RMF Jesienny vibe","https://rs103-krk.rmfstream.pl/rmf_top8"],["RMF Klasyka polskiego hip hopu","https://rs203-krk.rmfstream.pl/rmf_ziom"],["RMF Ladies","https://rs103-krk.rmfstream.pl/rmf_ladies"],["RMF Leniwa niedziela","https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela"],["RMF Mainstage","https://rs103-krk.rmfstream.pl/rmf_club"],["RMF MAXX Dance","https://rs103-krk.rmfstream.pl/rmf_maxx_dance"],["RMF MAXX Hop Bęc","https://rs103-krk.rmfstream.pl/rmf_hop_bec"],["RMF MAXX New Hits","https://rs103-krk.rmfstream.pl/rmf_maxx_new_hits"],["RMF MAXX Poznań","https://rs103-krk.rmfstream.pl/rmf_maxxx_poz"],["RMF MAXX Rap","https://rs103-krk.rmfstream.pl/rmf_maxx_rap"],["RMF Muzyka filmowa","https://rs102-krk.rmfstream.pl/rmf_muzyka_filmowa"],["RMF Na wiosnę","https://rs103-krk.rmfstream.pl/rmf_top14"],["RMF Największe polskie przeboje","https://rs103-krk.rmfstream.pl/npp_rmf_on"],["RMF Pobudka","https://rs201-krk.rmfstream.pl/rmf_pobudka"],["RMF Polska alternatywa","https://rs103-krk.rmfstream.pl/rmf_polska_alternatywa"],["RMF Polski hip hop","https://rs102-krk.rmfstream.pl/rmf_trend_sounds"],["RMF Poplista","https://rs202-krk.rmfstream.pl/rmf_poplista"],["RMF Przeboje lata 2026","https://rs103-krk.rmfstream.pl/rmf_top4"],["RMF Przebój roku 2025","https://rs103-krk.rmfstream.pl/rmf_przeboj_roku"],["RMF Rock","https://rs103-krk.rmfstream.pl/rmf_rock"],["RMF Rock progresywny","https://rs103-krk.rmfstream.pl/rmf_rock_progresywny"],["RMF Słoneczne przeboje","https://rs102-krk-cyfronet.rmfstream.pl/rmf_sloneczne_przeboje"],["RMF Styl","https://rs202-krk-cyfronet.rmfstream.pl/rmf_styl"],["RMF Świąteczne nowości 2026","https://rs103-krk.rmfstream.pl/rmf_top"],["RMF Święta","https://rs103-krk.rmfstream.pl/rmf_swieta"],["RMF Top 1000","https://rs103-krk.rmfstream.pl/rmf_top10"],["RMF Top 2026 disco polo","https://rs103-krk.rmfstream.pl/rmf_top2"],["RMF Top 30 święta","https://rs103-krk.rmfstream.pl/rmf_top_30_swieta"],["RMF True Crime","https://rs103-krk.rmfstream.pl/rmf_true_crime"],["RMF Viral","https://rs103-krk.rmfstream.pl/rmf_bravo"],["RMF W kuchni","https://rs103-krk.rmfstream.pl/rmf_w_kuchni"],["RMF24 WROCŁAW","https://rs103-krk.rmfstream.pl/rmf_24_wroc"],["RMF - Lista Przebojów Muzyki Filmowej RMF Classic","https://rs103-krk.rmfstream.pl/rmf_top3"],["RMF Classic Hans Zimmer","https://rs103-krk.rmfstream.pl/rmf_classicplus_zim"],["RMF Classic John Williams","https://rs103-krk.rmfstream.pl/rmf_classicplus_wil"],["Chillizet Covers","https://ch.cdn.eurozet.pl/CHICOV.mp3"],["Chillizet Jazz","http://chi.cdn.eurozet.pl/CHIJAZ.mp3"],["Chillizet Ladies","https://ch.cdn.eurozet.pl/CHILAD.mp3"],["Chillizet Soul","https://ch.cdn.eurozet.pl/CHISOU.mp3"],["Chillizet World Jazz","https://ch.cdn.eurozet.pl/CHIWJZ.mp3"],["Meloradio Fast Songs","https://ml.cdn.eurozet.pl/MELFST.mp3"],["Meloradio Hot Dance","http://ml.cdn.eurozet.pl/MELHDN.mp3"],["Radio ZET 2000","https://zt.cdn.eurozet.pl/ZET200.mp3"],["Radio ZET 80","https://zt.cdn.eurozet.pl/ZET080.mp3"],["Radio ZET 90","https://zt.cdn.eurozet.pl/ZET090.mp3"],["Radio ZET Dla Dzieci","https://zt.cdn.eurozet.pl/ZETKID.mp3"],["Radio ZET do biegania","http://zt.cdn.eurozet.pl/ZETDBG.mp3"],["Radio ZET Impreza","https://zt.cdn.eurozet.pl/ZETPAR.mp3"],["Radio ZET Kolędy","https://zt.cdn.eurozet.pl/ZETKOL.mp3"],["Radio ZET Latino","https://ch.cdn.eurozet.pl/ZETLTN.mp3"],["Radio ZET Live","https://zt.cdn.eurozet.pl/ZETLIV.mp3"],["Radio ZET Love","https://zt.cdn.eurozet.pl/ZETLOV.mp3"],["Radio ZET na Rower","https://zt.cdn.eurozet.pl/ZETNAR.mp3"],["Radio ZET na Święta","https://zt.cdn.eurozet.pl/ZETSWI.mp3"],["Radio ZET Po Polsku","https://zt.cdn.eurozet.pl/ZETPL1.mp3"],["Radio ZET Pop Rock","https://zt.cdn.eurozet.pl/ZETPRK.mp3"],["ESKA FITNESS","https://waw.ic.smcdn.pl/6150-1.aac"],["ESKA GORĄCA 100","https://waw.ic.smcdn.pl/6120-1.aac"],["ESKA GORĄCA 20","https://waw.ic.smcdn.pl/6130-1.aac"],["ESKA K-POP","https://waw.ic.smcdn.pl/6310-1.aac"],["ESKA LIVE REMIX","https://waw.ic.smcdn.pl/6270-1.aac"],["ESKA LOVE","https://waw.ic.smcdn.pl/6280-1.aac"],["ESKA TOY STORY Radio","https://waw.ic.smcdn.pl/6300-1.aac"],["ESKA TYLKO NOWE","https://waw.ic.smcdn.pl/6050-1.aac"],["ESKA Xmas","https://waw.ic.smcdn.pl/6210-1.aac"],["ESKA’00","https://waw.ic.smcdn.pl/6160-1.aac"],["ESKA’10","https://waw.ic.smcdn.pl/6170-1.aac"],["ESKA’20","https://waw.ic.smcdn.pl/6240-1.aac"],["ESKA2 Dla Dzieci","https://waw.ic.smcdn.pl/6220-1.aac"],["ESKA2 Gorąca polska 20","https://waw.ic.smcdn.pl/6110-1.aac"],["ESKA2 Polskie Na Czasie","https://waw.ic.smcdn.pl/6230-1.aac"],["ESKA2 Wehikuł czasu","https://waw.ic.smcdn.pl/6320-1.aac"],["Nowy Rock","https://waw.ic.smcdn.pl/6060-1.aac"],["Radio Super Express","https://waw.ic.smcdn.pl/6260-1.aac"],["Rocktoberfest","https://waw.ic.smcdn.pl/6200-1.aac"],["vibe fm","https://waw.ic.smcdn.pl/6490-1.aac"],["VOX Best Lista","https://waw.ic.smcdn.pl/6100-1.aac"],["VOX Dance","https://waw.ic.smcdn.pl/6180-1.aac"],["VOX DJ Mix","https://waw.ic.smcdn.pl/6020-1.aac"],["VOX FM Best lista 2025","https://waw.ic.smcdn.pl/6080-1.aac"],["VOX XMAS","https://waw.ic.smcdn.pl/6330-1.aac"],["Radio Białystok","https://stream4.nadaje.com:15477/radiobialystok"],["Radio Gorzów","http://stream02.radiogorzow.pl:10115"],["Radio Opole","https://audio.radio.opole.pl/ro1aac"],["Radio Opole 2 Kultura","http://193.47.151.4:8060/1"],["Radio Szczecin Extra","https://stream3.nadaje.com:8201/szczecinextra"],["Radio Wrocław Kultura","http://stream4.nadaje.com:9230/rwkultura"],["Radio Zielona Góra","https://stream4.nadaje.com:10122/rzg-20kbps.aac"],["Radio Kielce","https://streaming.g-news.pl:8030/rk2"],["Radio Lublin","https://streaming.radio.lublin.pl:8843/128k"],["Radio Szczecin","https://stream4.nadaje.com:11987/prs"],["Radio Wrocław","http://stream4.nadaje.com:9240/prw"],["Radio Kołobrzeg","https://pallas.tkk.pl:8001/stream"],["Antyradio Katowice","https://an.cdn.eurozet.pl/ant-kat.mp3"],["Antyradio Zaraz Będzie Ciemno","https://an.cdn.eurozet.pl/ANTPAR.mp3"],["Chillizet online Warszawa","https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/chillizet.livx?audio=5"],["Meloradio Poznań","https://ml.cdn.eurozet.pl/mel-poz.mp3"],["Radio ZET Dance","https://playerservices.streamtheworld.com/api/livestream-redirect/ZET_DANCEAAC.aac"],["OFF Radio Kraków","http://stream2.nadaje.com:13332/offradiokrakow"],["Polskie Radio 24","http://mp3.polskieradio.pl:8080/;"],["Polskie Radio Chopin","http://stream3.polskieradio.pl:8910/;"],["Polskie Radio Dla Zagranicy","http://stream3.polskieradio.pl:8914/;"],["Polskie Radio Dzieciom","http://stream3.polskieradio.pl:8916/;"],["Radio Freee","https://streaming.radio.lublin.pl:8843/radiofreee"],["Radio Gdańsk","http://stream.task.gda.pl:8000/rg1"],["Radio Gdańsk Regiony","http://stream.task.gda.pl:8000/rg4"],["Radio Katowice","https://stream4.nadaje.com:9213/radiokatowice"],["Radio Koszalin","https://stream6.nadaje.com:8503/"],["Radio Kraków Kultura","https://stream4.nadaje.com:9777/RKKultura"],["Radio Łódź","http://217.113.224.171:80/RadioLodz-1-HQ.aac"],["Radio Łódź Nad Wartą","http://217.113.224.171:80/RadioLodz-NW-HQ.aac"],["Radio Olsztyn","https://rostr1.radioolsztyn.pl:8443/RO"],["Radio Poland","http://mp3.polskieradio.pl:8908/;"],["Radio Rzeszów","https://streaming.g-news.pl:8040/rzeszow"],["Radio Słupsk","https://stream4.nadaje.com:10335/"],["Radio Zachód","http://stream02.zachod.pl:10113"],["Studio Kołobrzeg","https://stream3.nadaje.com:8079/"],["Українське радіо","https://stream85.polskieradio.pl/radio_ukraina/ukraina.stream/playlist.m3u8"]].map(x=>JSON.stringify(x)));
function isImported090(s){return NATIVE_IMPORT_090_KEYS.has(JSON.stringify([s.name,s.url]));}
// 0.1.103: exact verified identities from mobile/Chromium audits, not a blanket import test.
const TEST_VERIFIED_103_KEYS=new Set([["RMF - 36 lat RMF FM","https://rs103-krk.rmfstream.pl/rmf_20lat"],["RMF - Sizeer FM","https://rs201-krk-cyfronet.rmfstream.pl/sizeer_fm"],["RMF 2 Pop","https://rs103-krk.rmfstream.pl/rmf_2"],["RMF 20s","https://rs103-krk.rmfstream.pl/rmf_20s"],["RMF 3 Pop-Rock","https://rs203-krk-cyfronet.rmfstream.pl/rmf_3"],["RMF 5 Łagodne przeboje","https://rs101-krk-cyfronet.rmfstream.pl/rmf_5"],["RMF 60s","https://rs201-krk.rmfstream.pl/rmf_60s"],["RMF Alternatywa","https://rs103-krk.rmfstream.pl/rmf_alternatywa"],["RMF Blues","https://rs203-krk.rmfstream.pl/rmf_blues"],["RMF Cafe","https://rs203-krk.rmfstream.pl/rmf_studencka_impreza"],["RMF Classic rock","https://rs103-krk.rmfstream.pl/rmf_classic_rock"],["RMF Dla dzieci","https://rs103-krk.rmfstream.pl/rmf_baby"],["RMF Klasyka polskiego hip hopu","https://rs203-krk.rmfstream.pl/rmf_ziom"],["RMF Mainstage","https://rs103-krk.rmfstream.pl/rmf_club"],["RMF Muzyka filmowa","https://rs102-krk.rmfstream.pl/rmf_muzyka_filmowa"],["RMF Największe polskie przeboje","https://rs103-krk.rmfstream.pl/npp_rmf_on"],["RMF Pobudka","https://rs201-krk.rmfstream.pl/rmf_pobudka"],["RMF Polski hip hop","https://rs102-krk.rmfstream.pl/rmf_trend_sounds"],["RMF Poplista","https://rs202-krk.rmfstream.pl/rmf_poplista"],["RMF Przeboje lata 2026","https://rs103-krk.rmfstream.pl/rmf_top4"],["RMF Przebój roku 2025","https://rs103-krk.rmfstream.pl/rmf_przeboj_roku"],["RMF Rock","https://rs103-krk.rmfstream.pl/rmf_rock"],["RMF Słoneczne przeboje","https://rs102-krk-cyfronet.rmfstream.pl/rmf_sloneczne_przeboje"],["RMF Styl","https://rs202-krk-cyfronet.rmfstream.pl/rmf_styl"],["RMF Świąteczne nowości 2026","https://rs103-krk.rmfstream.pl/rmf_top"],["RMF Święta","https://rs103-krk.rmfstream.pl/rmf_swieta"],["RMF Top 2026 disco polo","https://rs103-krk.rmfstream.pl/rmf_top2"],["RMF Top 30 święta","https://rs103-krk.rmfstream.pl/rmf_top_30_swieta"],["RMF Viral","https://rs103-krk.rmfstream.pl/rmf_bravo"],["Chillizet Covers","https://ch.cdn.eurozet.pl/CHICOV.mp3"],["Chillizet Jazz","http://chi.cdn.eurozet.pl/CHIJAZ.mp3"],["Meloradio Fast Songs","https://ml.cdn.eurozet.pl/MELFST.mp3"],["Radio ZET na Święta","https://zt.cdn.eurozet.pl/ZETSWI.mp3"],["ESKA FITNESS","https://waw.ic.smcdn.pl/6150-1.aac"],["ESKA2 Dla Dzieci","https://waw.ic.smcdn.pl/6220-1.aac"],["Nowy Rock","https://waw.ic.smcdn.pl/6060-1.aac"],["VOX Dance","https://waw.ic.smcdn.pl/6180-1.aac"]].map(x=>JSON.stringify(x)));
const TEST_EXTRA_103_KEYS=new Set([["Radio Jard","http://online.jard.pl:8744/jard1"],["Folk Radio","https://streaming.g-news.pl:8030/fr1"]].map(x=>JSON.stringify(x)));
const TEST_FORCE_103_KEYS=new Set([["RMF - FMF CLASSIC","https://rs103-krk.rmfstream.pl/rmf_classic_fmf"],["RMF Classic Czas skupienia","https://rs103-krk.rmfstream.pl/rmf_classicplus_sku"],["RMF Classic Klasyka z werwą","https://rs103-krk.rmfstream.pl/rmf_classicplus_wer"],["RMF Classic Mindfulness","https://rs103-krk.rmfstream.pl/rmf_classicplus_min"],["RMF Classic Morricone Westerny","https://rs103-krk.rmfstream.pl/rmf_classicplus_wes"],["RMF Classic Muzyka Oscarowa","https://rs103-krk.rmfstream.pl/rmf_classicplus_osc"],["RMF Classic Na pirackich wodach","https://rs103-krk.rmfstream.pl/rmf_classicplus_pir"],["RMF Classic Śródziemie","https://rs103-krk.rmfstream.pl/rmf_classicplus_srd"],["RMF Classic Świat Czarodziejów","https://rs103-krk.rmfstream.pl/rmf_classicplus_cza"],["RMF Classic Tarantino","https://rs103-krk.rmfstream.pl/rmf_classicplus_tar"],["RMF Classic Thor","https://rs103-krk.rmfstream.pl/rmf_classicplus_tho"],["RMF Jesienny vibe","https://rs103-krk.rmfstream.pl/rmf_top8"],["RMF Ladies","https://rs103-krk.rmfstream.pl/rmf_ladies"],["RMF Leniwa niedziela","https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela"],["RMF Na wiosnę","https://rs103-krk.rmfstream.pl/rmf_top14"],["RMF Top 1000","https://rs103-krk.rmfstream.pl/rmf_top10"],["RMF True Crime","https://rs103-krk.rmfstream.pl/rmf_true_crime"],["RMF W kuchni","https://rs103-krk.rmfstream.pl/rmf_w_kuchni"],["RMF Classic Hans Zimmer","https://rs103-krk.rmfstream.pl/rmf_classicplus_zim"],["RMF Classic John Williams","https://rs103-krk.rmfstream.pl/rmf_classicplus_wil"],["RMF Rock progresywny","https://rs103-krk.rmfstream.pl/rmf_rock_progresywny"],["RMF - Lista Przebojów Muzyki Filmowej RMF Classic","https://rs103-krk.rmfstream.pl/rmf_top3"],["Radio ZET 2000","https://zt.cdn.eurozet.pl/ZET200.mp3"],["ESKA GORĄCA 20","https://waw.ic.smcdn.pl/6130-1.aac"],["Radio Katowice","https://stream4.nadaje.com:9213/radiokatowice"],["Radio Olsztyn","https://rostr1.radioolsztyn.pl:8443/RO"],["Radio Rzeszów","https://streaming.g-news.pl:8040/rzeszow"]].map(x=>JSON.stringify(x)));
const TEST_PRIORITY_103=new Map([["RMF Leniwa niedziela","https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela"],["RMF Top 1000","https://rs103-krk.rmfstream.pl/rmf_top10"],["RMF - FMF CLASSIC","https://rs103-krk.rmfstream.pl/rmf_classic_fmf"],["RMF Classic Na pirackich wodach","https://rs103-krk.rmfstream.pl/rmf_classicplus_pir"],["RMF Classic Klasyka z werwą","https://rs103-krk.rmfstream.pl/rmf_classicplus_wer"]].map((x,i)=>[JSON.stringify(x),i]));
const TEST_PRIORITY_105=new Map([
 ['Radio Zachód','http://stream02.zachod.pl:10113'],
 ['Radio Gorzów','http://stream02.radiogorzow.pl:10115'],
 ['Radio Zielona Góra','https://stream4.nadaje.com:10122/rzg-20kbps.aac'],
 ['Radio Opole','https://audio.radio.opole.pl/ro1aac'],
 ['RMF Classic Tarantino','https://rs103-krk.rmfstream.pl/rmf_classicplus_tar'],
 ['RMF Classic Czas skupienia','https://rs103-krk.rmfstream.pl/rmf_classicplus_sku']
].map((x,i)=>[JSON.stringify(x),i]));
const testPassKey105=k=>TEST_PRIORITY_105.has(k)?'0.1.105:'+k:k;
const testPrior103=read('rdsConfirmed042',{})||{};
let testPassed103=read('rdsTestPassed103',{})||{};
if(typeof testPassed103!=='object'||Array.isArray(testPassed103))testPassed103={};
// 0.1.107: user-approved outstanding audit cohort; old test flags do not hide unresolved stations.
const TEST_PENDING_107=new Map([["radio zet do biegania",0],["radio zet latino",1],["radio zet dance",2],["antyradio katowice",3],["antyradio zaraz będzie ciemno",4],["chillizet online warszawa",5],["meloradio poznań",6],["radio super express",7],["radio katowice",8],["radio kraków kultura",9],["radio poland",10],["polskie radio dla zagranicy",11],["radio rzeszów",12],["radio hit",13],["radio białystok",14],["radio opole 2 kultura",15],["radio szczecin extra",16],["radio wrocław kultura",17],["radio szczecin",18],["radio wrocław",19],["radio kołobrzeg",20],["off radio kraków",21],["polskie radio dzieciom",22],["radio koszalin",23],["radio łódź",24],["radio łódź nad wartą",25],["radio słupsk",26],["polskie radio 24",27]]);
const AUDIT_APPROVED_110=new Set(["[\"Radio ZET do biegania\",\"http://zt.cdn.eurozet.pl/ZETDBG.mp3\"]","[\"Radio ZET Latino\",\"https://ch.cdn.eurozet.pl/ZETLTN.mp3\"]","[\"Radio Super Express\",\"https://waw.ic.smcdn.pl/6260-1.aac\"]","[\"Radio Szczecin\",\"https://stream4.nadaje.com:11987/prs\"]","[\"Radio Kołobrzeg\",\"https://pallas.tkk.pl:8001/stream\"]","[\"Antyradio Katowice\",\"https://an.cdn.eurozet.pl/ant-kat.mp3\"]","[\"Antyradio Zaraz Będzie Ciemno\",\"https://an.cdn.eurozet.pl/ANTPAR.mp3\"]","[\"Chillizet online Warszawa\",\"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/chillizet.livx?audio=5\"]","[\"Meloradio Poznań\",\"https://ml.cdn.eurozet.pl/mel-poz.mp3\"]","[\"Radio ZET Dance\",\"https://playerservices.streamtheworld.com/api/livestream-redirect/ZET_DANCEAAC.aac\"]","[\"Polskie Radio Dla Zagranicy\",\"http://stream3.polskieradio.pl:8914/;\"]","[\"Radio Katowice\",\"https://stream4.nadaje.com:9213/radiokatowice\"]","[\"Radio Kraków Kultura\",\"https://stream4.nadaje.com:9777/RKKultura\"]","[\"Radio Poland\",\"http://mp3.polskieradio.pl:8908/;\"]","[\"Radio Rzeszów\",\"https://streaming.g-news.pl:8040/rzeszow\"]","[\"Radio Hit\",\"https://mpc.my-control-panel.eu/stream/radiohit\"]","[\"Radio Białystok\",\"https://stream4.nadaje.com:15477/radiobialystok\"]","[\"Radio Opole 2 Kultura\",\"http://193.47.151.4:8060/1\"]","[\"Radio Szczecin Extra\",\"https://stream3.nadaje.com:8201/szczecinextra\"]","[\"Radio Wrocław Kultura\",\"http://stream4.nadaje.com:9230/rwkultura\"]","[\"Radio Wrocław\",\"http://stream4.nadaje.com:9240/prw\"]","[\"OFF Radio Kraków\",\"http://stream2.nadaje.com:13332/offradiokrakow\"]","[\"Polskie Radio 24\",\"http://mp3.polskieradio.pl:8080/;\"]","[\"Polskie Radio Dzieciom\",\"http://stream3.polskieradio.pl:8916/;\"]","[\"Radio Koszalin\",\"https://stream6.nadaje.com:8503/\"]","[\"Radio Łódź\",\"http://217.113.224.171:80/RadioLodz-1-HQ.aac\"]","[\"Radio Łódź Nad Wartą\",\"http://217.113.224.171:80/RadioLodz-NW-HQ.aac\"]","[\"Radio Słupsk\",\"https://stream4.nadaje.com:10335/\"]"]);
function isTestStation(s){
 const k=JSON.stringify([s.name,s.url]),name=s.name.toLocaleLowerCase('pl');
 if(name==='radio hit'&&s.url!=='https://mpc.my-control-panel.eu/stream/radiohit')return false;
 if(name==='radio kołobrzeg'&&s.url!=='https://pallas.tkk.pl:8001/stream')return false;
 if(AUDIT_APPROVED_110.has(k))return false;
 if(yanosik109(s))return false; // Approved 2026-12-16: audio, PCM and official HLS titles 10/10.
 return TEST_PENDING_107.has(name)&&testPassed103['0.1.108:'+k]!==true;
}
function testPriority103(s){return TEST_PENDING_107.get(s.name.toLocaleLowerCase('pl'))??100;}
function pendingTestStations103(list){return list.filter(isTestStation).sort((a,b)=>testPriority103(a)-testPriority103(b));}
function intentionalNoRds110(s){
 return (s.name==='Radio ZET do biegania'&&s.url==='http://zt.cdn.eurozet.pl/ZETDBG.mp3')||(s.name==='Antyradio Zaraz Będzie Ciemno'&&s.url==='https://an.cdn.eurozet.pl/ANTPAR.mp3');
}
function testPass103(summary,duration,timedOut,allowProgramme=false,allowNoRds=false,allowGap=false){
 return !timedOut&&summary.audio==='OK'&&summary.playingMs>=Math.max(10000,duration-10000)&&
 (summary.rds==='TITLE'&&summary.trackCount>0||allowProgramme&&summary.rds==='PROGRAM'&&summary.programmeCount>0||allowNoRds&&summary.rds==='NO_DATA'||allowGap&&summary.rds==='PROGRAM_GAP');
}
const BROADCASTER_GROUPS_111=new Map([["[\"Radio Gra\",\"https://rs103-krk-cyfronet.rmfstream.pl/radio_gra\"]","RMF"],["[\"RMF - 2000s\",\"https://rs6-krk2.rmfstream.pl/rmf_2000\"]","RMF"],["[\"RMF - 2010s\",\"https://rs6-krk2.rmfstream.pl/rmf_2010\"]","RMF"],["[\"RMF - 36 lat RMF FM\",\"https://rs103-krk.rmfstream.pl/rmf_20lat\"]","RMF"],["[\"RMF - 50s\",\"https://rs101-krk.rmfstream.pl/50S\"]","RMF"],["[\"RMF - 70s\",\"http://195.150.20.5:8000/rmf_70s\"]","RMF"],["[\"RMF - 80s\",\"https://rs9-krk2-cyfronet.rmfstream.pl/80S\"]","RMF"],["[\"RMF - 80s Disco\",\"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco\"]","RMF"],["[\"RMF - 90s\",\"http://31.192.216.5:8000/rmf_90s\"]","RMF"],["[\"RMF - 90s Dance\",\"https://rs6-krk2.rmfstream.pl/rmf_90s_dance\"]","RMF"],["[\"RMF - Ballady\",\"https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia\"]","RMF"],["[\"RMF - Chillout\",\"https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout\"]","RMF"],["[\"RMF - Dance\",\"https://rs6-krk2.rmfstream.pl/rmf_dance\"]","RMF"],["[\"RMF - Dance RnB\",\"https://rs6-krk2.rmfstream.pl/rmf_4\"]","RMF"],["[\"RMF - Fitness\",\"http://195.150.20.242:8000/rmf_fitness\"]","RMF"],["[\"RMF - Fitness Rock\",\"https://rs6-krk2.rmfstream.pl/rmf_fitness_rock\"]","RMF"],["[\"RMF - FRESH Dance\",\"https://rs103-krk.rmfstream.pl/rmf_top17\"]","RMF"],["[\"RMF - FRESH Hip Hop\",\"https://rs103-krk.rmfstream.pl/rmf_top19\"]","RMF"],["[\"RMF - FRESH Polski Hip Hop\",\"https://rs103-krk.rmfstream.pl/rmf_top18\"]","RMF"],["[\"RMF - FRESH Polskie\",\"https://rs103-krk.rmfstream.pl/rmf_top20\"]","RMF"],["[\"RMF - FRESH Pop\",\"https://rs103-krk.rmfstream.pl/rmf_top16\"]","RMF"],["[\"RMF - Gold\",\"https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold\"]","RMF"],["[\"RMF - Hard And Heavy\",\"http://rmfstream2.interia.pl:8000/rmf_hard_heavy\"]","RMF"],["[\"RMF - Hip Hop\",\"http://rmfstream1.interia.pl:8000/rmf_hip_hop\"]","RMF"],["[\"RMF - Hot New\",\"http://rmfstream2.interia.pl:8000/rmf_hot_new\"]","RMF"],["[\"RMF - K-pop\",\"https://rs6-krk2.rmfstream.pl/rmf_gamemusic\"]","RMF"],["[\"RMF - Kolędy\",\"http://195.150.20.5:8000/rmf_koledy\"]","RMF"],["[\"RMF - Latino\",\"https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino\"]","RMF"],["[\"RMF - Love\",\"https://rs6-krk2.rmfstream.pl/rmf_love\"]","RMF"],["[\"RMF - Muzyka Klasyczna\",\"https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna\"]","RMF"],["[\"RMF - Niezapomniane Przeboje\",\"https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE\"]","RMF"],["[\"RMF - Party\",\"https://rs201-krk-cyfronet.rmfstream.pl/rmf_party\"]","RMF"],["[\"RMF - Piosenka Filmowa\",\"https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa\"]","RMF"],["[\"RMF - Piosenka Literacka\",\"https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka\"]","RMF"],["[\"RMF - Polski Rock\",\"https://rs6-krk2.rmfstream.pl/rmf_polski_rock\"]","RMF"],["[\"RMF - Polskie Przeboje\",\"http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje\"]","RMF"],["[\"RMF - PRL\",\"https://rs6-krk2.rmfstream.pl/rmf_prl\"]","RMF"],["[\"RMF - RADIO RMF24\",\"https://rs103-krk.rmfstream.pl/rmf_24\"]","RMF"],["[\"RMF - Relaks\",\"https://rs203-krk.rmfstream.pl/rmf_relaks\"]","RMF"],["[\"RMF - Sizeer FM\",\"https://rs201-krk-cyfronet.rmfstream.pl/sizeer_fm\"]","RMF"],["[\"RMF - Smooth Jazz\",\"https://rs203-krk.rmfstream.pl/rmf_smooth_jazz\"]","RMF"],["[\"RMF - Szanty\",\"https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty\"]","RMF"],["[\"RMF - TOP 100 Muzyki Filmowej\",\"https://rs103-krk.rmfstream.pl/rmf_top11\"]","RMF"],["[\"RMF - W Pracy\",\"https://rs6-krk2.rmfstream.pl/rmf_w_pracy\"]","RMF"],["[\"RMF 2 Pop\",\"https://rs103-krk.rmfstream.pl/rmf_2\"]","RMF"],["[\"RMF 20s\",\"https://rs103-krk.rmfstream.pl/rmf_20s\"]","RMF"],["[\"RMF 3 Pop-Rock\",\"https://rs203-krk-cyfronet.rmfstream.pl/rmf_3\"]","RMF"],["[\"RMF 5 Łagodne przeboje\",\"https://rs101-krk-cyfronet.rmfstream.pl/rmf_5\"]","RMF"],["[\"RMF 60s\",\"https://rs201-krk.rmfstream.pl/rmf_60s\"]","RMF"],["[\"RMF Alternatywa\",\"https://rs103-krk.rmfstream.pl/rmf_alternatywa\"]","RMF"],["[\"RMF Blues\",\"https://rs203-krk.rmfstream.pl/rmf_blues\"]","RMF"],["[\"RMF Cafe\",\"https://rs203-krk.rmfstream.pl/rmf_studencka_impreza\"]","RMF"],["[\"RMF Classic\",\"https://rs203-krk.rmfstream.pl/rmf_classic\"]","RMF"],["[\"RMF Classic Czas skupienia\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_sku\"]","RMF"],["[\"RMF Classic Klasyka z werwą\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_wer\"]","RMF"],["[\"RMF Classic Mindfulness\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_min\"]","RMF"],["[\"RMF Classic Morricone Westerny\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_wes\"]","RMF"],["[\"RMF Classic Muzyka Oscarowa\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_osc\"]","RMF"],["[\"RMF Classic Na pirackich wodach\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_pir\"]","RMF"],["[\"RMF Classic rock\",\"https://rs103-krk.rmfstream.pl/rmf_classic_rock\"]","RMF"],["[\"RMF Classic Śródziemie\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_srd\"]","RMF"],["[\"RMF Classic Świat Czarodziejów\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_cza\"]","RMF"],["[\"RMF Classic Tarantino\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_tar\"]","RMF"],["[\"RMF Classic Thor\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_tho\"]","RMF"],["[\"RMF Crush\",\"https://rs103-krk.rmfstream.pl/rmf_top9\"]","RMF"],["[\"RMF Disco polo\",\"https://rs103-krk.rmfstream.pl/rmf_disco_polo\"]","RMF"],["[\"RMF Dla dzieci\",\"https://rs103-krk.rmfstream.pl/rmf_baby\"]","RMF"],["[\"RMF FM\",\"https://rs6-krk2.rmfstream.pl/rmf_fm\"]","RMF"],["[\"RMF Jesienny vibe\",\"https://rs103-krk.rmfstream.pl/rmf_top8\"]","RMF"],["[\"RMF Klasyka polskiego hip hopu\",\"https://rs203-krk.rmfstream.pl/rmf_ziom\"]","RMF"],["[\"RMF Ladies\",\"https://rs103-krk.rmfstream.pl/rmf_ladies\"]","RMF"],["[\"RMF Leniwa niedziela\",\"https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela\"]","RMF"],["[\"RMF Mainstage\",\"https://rs103-krk.rmfstream.pl/rmf_club\"]","RMF"],["[\"RMF MAXX Dance\",\"https://rs103-krk.rmfstream.pl/rmf_maxx_dance\"]","RMF"],["[\"RMF MAXX Hop Bęc\",\"https://rs103-krk.rmfstream.pl/rmf_hop_bec\"]","RMF"],["[\"RMF MAXX New Hits\",\"https://rs103-krk.rmfstream.pl/rmf_maxx_new_hits\"]","RMF"],["[\"RMF MAXX Rap\",\"https://rs103-krk.rmfstream.pl/rmf_maxx_rap\"]","RMF"],["[\"RMF Muzyka filmowa\",\"https://rs102-krk.rmfstream.pl/rmf_muzyka_filmowa\"]","RMF"],["[\"RMF Na wiosnę\",\"https://rs103-krk.rmfstream.pl/rmf_top14\"]","RMF"],["[\"RMF Największe polskie przeboje\",\"https://rs103-krk.rmfstream.pl/npp_rmf_on\"]","RMF"],["[\"RMF Pobudka\",\"https://rs201-krk.rmfstream.pl/rmf_pobudka\"]","RMF"],["[\"RMF Polska alternatywa\",\"https://rs103-krk.rmfstream.pl/rmf_polska_alternatywa\"]","RMF"],["[\"RMF Polski hip hop\",\"https://rs102-krk.rmfstream.pl/rmf_trend_sounds\"]","RMF"],["[\"RMF Poplista\",\"https://rs202-krk.rmfstream.pl/rmf_poplista\"]","RMF"],["[\"RMF Przeboje lata 2026\",\"https://rs103-krk.rmfstream.pl/rmf_top4\"]","RMF"],["[\"RMF Przebój roku 2025\",\"https://rs103-krk.rmfstream.pl/rmf_przeboj_roku\"]","RMF"],["[\"RMF Rock\",\"https://rs103-krk.rmfstream.pl/rmf_rock\"]","RMF"],["[\"RMF Rock progresywny\",\"https://rs103-krk.rmfstream.pl/rmf_rock_progresywny\"]","RMF"],["[\"RMF Słoneczne przeboje\",\"https://rs102-krk-cyfronet.rmfstream.pl/rmf_sloneczne_przeboje\"]","RMF"],["[\"RMF Styl\",\"https://rs202-krk-cyfronet.rmfstream.pl/rmf_styl\"]","RMF"],["[\"RMF Świąteczne nowości 2026\",\"https://rs103-krk.rmfstream.pl/rmf_top\"]","RMF"],["[\"RMF Święta\",\"https://rs103-krk.rmfstream.pl/rmf_swieta\"]","RMF"],["[\"RMF Top 1000\",\"https://rs103-krk.rmfstream.pl/rmf_top10\"]","RMF"],["[\"RMF Top 2026 disco polo\",\"https://rs103-krk.rmfstream.pl/rmf_top2\"]","RMF"],["[\"RMF Top 30 święta\",\"https://rs103-krk.rmfstream.pl/rmf_top_30_swieta\"]","RMF"],["[\"RMF True Crime\",\"https://rs103-krk.rmfstream.pl/rmf_true_crime\"]","RMF"],["[\"RMF Vibe\",\"https://rs103-krk.rmfstream.pl/rmf_vibe\"]","RMF"],["[\"RMF Viral\",\"https://rs103-krk.rmfstream.pl/rmf_bravo\"]","RMF"],["[\"RMF W kuchni\",\"https://rs103-krk.rmfstream.pl/rmf_w_kuchni\"]","RMF"],["[\"RMF24 WROCŁAW\",\"https://rs103-krk.rmfstream.pl/rmf_24_wroc\"]","RMF"],["[\"RMF - Lista Przebojów Muzyki Filmowej RMF Classic\",\"https://rs103-krk.rmfstream.pl/rmf_top3\"]","RMF"],["[\"RMF Classic Hans Zimmer\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_zim\"]","RMF"],["[\"RMF Classic John Williams\",\"https://rs103-krk.rmfstream.pl/rmf_classicplus_wil\"]","RMF"],["[\"Antyradio\",\"https://an02.cdn.eurozet.pl/ant-web.mp3\"]","Eurozet"],["[\"Antyradio - Ballads\",\"https://an01.cdn.eurozet.pl/ANTBAL.mp3\"]","Eurozet"],["[\"Antyradio - Classic Rock\",\"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5\"]","Eurozet"],["[\"Antyradio - Covers\",\"https://an03.cdn.eurozet.pl/ANTCOV.mp3\"]","Eurozet"],["[\"Antyradio - Greatest\",\"https://an03.cdn.eurozet.pl/ANTGRE.mp3\"]","Eurozet"],["[\"Antyradio - Hard\",\"https://an05.cdn.eurozet.pl/ANTHAR.mp3\"]","Eurozet"],["[\"Antyradio - Made in Poland\",\"https://an03.cdn.eurozet.pl/ANTPOL.mp3\"]","Eurozet"],["[\"Antyradio - Makak\",\"https://an03.cdn.eurozet.pl/ANTMAK.mp3\"]","Eurozet"],["[\"Antyradio - Unplugged\",\"https://an03.cdn.eurozet.pl/ANTUNP.mp3\"]","Eurozet"],["[\"Chillizet Covers\",\"https://ch.cdn.eurozet.pl/CHICOV.mp3\"]","Eurozet"],["[\"Chillizet Jazz\",\"http://chi.cdn.eurozet.pl/CHIJAZ.mp3\"]","Eurozet"],["[\"Chillizet Ladies\",\"https://ch.cdn.eurozet.pl/CHILAD.mp3\"]","Eurozet"],["[\"Chillizet Soul\",\"https://ch.cdn.eurozet.pl/CHISOU.mp3\"]","Eurozet"],["[\"Chillizet World Jazz\",\"https://ch.cdn.eurozet.pl/CHIWJZ.mp3\"]","Eurozet"],["[\"KISS FM\",\"https://radiostream.pl/tuba9000-1.mp3\"]","Eurozet"],["[\"Meloradio Fast Songs\",\"https://ml.cdn.eurozet.pl/MELFST.mp3\"]","Eurozet"],["[\"Meloradio FM\",\"https://ml.cdn.eurozet.pl/mel-net.mp3\"]","Eurozet"],["[\"Meloradio Hot Dance\",\"http://ml.cdn.eurozet.pl/MELHDN.mp3\"]","Eurozet"],["[\"Radio Plus Gniezno\",\"https://pl01.cdn.eurozet.pl/plu-gnz.mp3\"]","Eurozet"],["[\"Radio Pogoda\",\"https://radiostream.pl/tuba139-1.mp3\"]","Eurozet"],["[\"Radio ZET\",\"https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01\"]","Eurozet"],["[\"Radio ZET 2000\",\"https://zt.cdn.eurozet.pl/ZET200.mp3\"]","Eurozet"],["[\"Radio ZET 80\",\"https://zt.cdn.eurozet.pl/ZET080.mp3\"]","Eurozet"],["[\"Radio ZET 90\",\"https://zt.cdn.eurozet.pl/ZET090.mp3\"]","Eurozet"],["[\"Radio ZET Dla Dzieci\",\"https://zt.cdn.eurozet.pl/ZETKID.mp3\"]","Eurozet"],["[\"Radio ZET do biegania\",\"http://zt.cdn.eurozet.pl/ZETDBG.mp3\"]","Eurozet"],["[\"Radio ZET Impreza\",\"https://zt.cdn.eurozet.pl/ZETPAR.mp3\"]","Eurozet"],["[\"Radio ZET Kolędy\",\"https://zt.cdn.eurozet.pl/ZETKOL.mp3\"]","Eurozet"],["[\"Radio ZET Latino\",\"https://ch.cdn.eurozet.pl/ZETLTN.mp3\"]","Eurozet"],["[\"Radio ZET Live\",\"https://zt.cdn.eurozet.pl/ZETLIV.mp3\"]","Eurozet"],["[\"Radio ZET Love\",\"https://zt.cdn.eurozet.pl/ZETLOV.mp3\"]","Eurozet"],["[\"Radio ZET na Rower\",\"https://zt.cdn.eurozet.pl/ZETNAR.mp3\"]","Eurozet"],["[\"Radio ZET na Święta\",\"https://zt.cdn.eurozet.pl/ZETSWI.mp3\"]","Eurozet"],["[\"Radio ZET Po Polsku\",\"https://zt.cdn.eurozet.pl/ZETPL1.mp3\"]","Eurozet"],["[\"Radio ZET Pop Rock\",\"https://zt.cdn.eurozet.pl/ZETPRK.mp3\"]","Eurozet"],["[\"Radio Złote Przeboje\",\"https://radiostream.pl/tuba8914-1.mp3\"]","Eurozet"],["[\"Zet Same Hity\",\"https://zt.cdn.eurozet.pl/ZETHIT.mp3\"]","Eurozet"],["[\"Radio Tok FM\",\"https://radiostream.pl/tuba10-1.mp3\"]","Eurozet"],["[\"ESKA - Do Pracy\",\"https://ic2.smcdn.pl/6140-1.mp3\"]","ZPR"],["[\"ESKA - Impreska\",\"https://waw.ic.smcdn.pl/6030-1.mp3\"]","ZPR"],["[\"ESKA - Rap 20\",\"https://waw.ic.smcdn.pl/6190-1.mp3\"]","ZPR"],["[\"ESKA 2 - Kultowe Polskie\",\"https://waw.ic.smcdn.pl/6040-1.mp3\"]","ZPR"],["[\"ESKA FITNESS\",\"https://waw.ic.smcdn.pl/6150-1.aac\"]","ZPR"],["[\"ESKA GORĄCA 100\",\"https://waw.ic.smcdn.pl/6120-1.aac\"]","ZPR"],["[\"ESKA GORĄCA 20\",\"https://waw.ic.smcdn.pl/6130-1.aac\"]","ZPR"],["[\"ESKA K-POP\",\"https://waw.ic.smcdn.pl/6310-1.aac\"]","ZPR"],["[\"ESKA LIVE REMIX\",\"https://waw.ic.smcdn.pl/6270-1.aac\"]","ZPR"],["[\"ESKA LOVE\",\"https://waw.ic.smcdn.pl/6280-1.aac\"]","ZPR"],["[\"ESKA Rock\",\"https://waw.ic.smcdn.pl/5380-1.mp3\"]","ZPR"],["[\"ESKA Rock - Klasyka Rocka\",\"https://waw.ic.smcdn.pl/6070-1.mp3\"]","ZPR"],["[\"ESKA Rock - Rock Ballads\",\"https://waw.ic.smcdn.pl/6010-1.mp3\"]","ZPR"],["[\"ESKA Rock - Teraz Polski Rock\",\"https://waw.ic.smcdn.pl/6090-1.mp3\"]","ZPR"],["[\"ESKA TOY STORY Radio\",\"https://waw.ic.smcdn.pl/6300-1.aac\"]","ZPR"],["[\"ESKA TYLKO NOWE\",\"https://waw.ic.smcdn.pl/6050-1.aac\"]","ZPR"],["[\"ESKA Xmas\",\"https://waw.ic.smcdn.pl/6210-1.aac\"]","ZPR"],["[\"ESKA’00\",\"https://waw.ic.smcdn.pl/6160-1.aac\"]","ZPR"],["[\"ESKA’10\",\"https://waw.ic.smcdn.pl/6170-1.aac\"]","ZPR"],["[\"ESKA’20\",\"https://waw.ic.smcdn.pl/6240-1.aac\"]","ZPR"],["[\"ESKA2 Dla Dzieci\",\"https://waw.ic.smcdn.pl/6220-1.aac\"]","ZPR"],["[\"ESKA2 Gorąca polska 20\",\"https://waw.ic.smcdn.pl/6110-1.aac\"]","ZPR"],["[\"ESKA2 Polskie Na Czasie\",\"https://waw.ic.smcdn.pl/6230-1.aac\"]","ZPR"],["[\"ESKA2 Wehikuł czasu\",\"https://waw.ic.smcdn.pl/6320-1.aac\"]","ZPR"],["[\"Nowy Rock\",\"https://waw.ic.smcdn.pl/6060-1.aac\"]","ZPR"],["[\"Radio ESKA\",\"https://waw.ic.smcdn.pl/2070-1.mp3\"]","ZPR"],["[\"Radio ESKA 2\",\"https://waw.ic.smcdn.pl/1070-1.mp3\"]","ZPR"],["[\"Radio Super Express\",\"https://waw.ic.smcdn.pl/6260-1.aac\"]","ZPR"],["[\"Radio Vox FM\",\"https://waw.ic.smcdn.pl/3990-1.mp3\"]","ZPR"],["[\"Rocktoberfest\",\"https://waw.ic.smcdn.pl/6200-1.aac\"]","ZPR"],["[\"vibe fm\",\"https://waw.ic.smcdn.pl/6490-1.aac\"]","ZPR"],["[\"VOX Best Lista\",\"https://waw.ic.smcdn.pl/6100-1.aac\"]","ZPR"],["[\"VOX Dance\",\"https://waw.ic.smcdn.pl/6180-1.aac\"]","ZPR"],["[\"VOX DJ Mix\",\"https://waw.ic.smcdn.pl/6020-1.aac\"]","ZPR"],["[\"VOX FM Best lista 2025\",\"https://waw.ic.smcdn.pl/6080-1.aac\"]","ZPR"],["[\"VOX XMAS\",\"https://waw.ic.smcdn.pl/6330-1.aac\"]","ZPR"],["[\"Folk Radio\",\"https://streaming.g-news.pl:8030/fr1\"]","Polskie Radio"],["[\"MC Radio\",\"https://stream4.nadaje.com:8625/mcradio\"]","Polskie Radio"],["[\"Polskie Radio Czwórka\",\"http://mp3.polskieradio.pl:8906/;\"]","Polskie Radio"],["[\"Polskie Radio Dwójka\",\"http://mp3.polskieradio.pl:8902/;\"]","Polskie Radio"],["[\"Polskie Radio Jedynka\",\"http://stream3.polskieradio.pl:8900/;\"]","Polskie Radio"],["[\"Polskie Radio Kierowców\",\"http://stream3.polskieradio.pl:8918/;\"]","Polskie Radio"],["[\"Polskie Radio PiK\",\"http://stream1.radiopik.pl:9004/;\"]","Polskie Radio"],["[\"Polskie Radio Trójka\",\"http://mp3.polskieradio.pl:8904/;\"]","Polskie Radio"],["[\"Radio Białystok\",\"https://stream3.nadaje.com:8075/radiobialystok\"]","Polskie Radio"],["[\"Radio Gorzów\",\"http://stream02.radiogorzow.pl:10115\"]","Polskie Radio"],["[\"Radio Opole\",\"https://audio.radio.opole.pl/ro1aac\"]","Polskie Radio"],["[\"Radio Opole 2 Kultura\",\"http://193.47.151.4:8060/1\"]","Polskie Radio"],["[\"Radio Ram\",\"https://stream2.prw.pl:8001/radioram\"]","Polskie Radio"],["[\"Radio Szczecin Extra\",\"https://stream3.nadaje.com:8201/szczecinextra\"]","Polskie Radio"],["[\"Radio Wrocław Kultura\",\"http://stream4.nadaje.com:9230/rwkultura\"]","Polskie Radio"],["[\"Radio Zielona Góra\",\"https://stream4.nadaje.com:10122/rzg-20kbps.aac\"]","Polskie Radio"],["[\"Radio dla Ciebie - RDC\",\"https://stream2.nadaje.com:11141/rdc\"]","Polskie Radio"],["[\"Radio Kielce\",\"https://streaming.g-news.pl:8030/rk2\"]","Polskie Radio"],["[\"Radio Kraków\",\"https://stream3.nadaje.com:9117/radiokrakow\"]","Polskie Radio"],["[\"Radio Lublin\",\"https://streaming.radio.lublin.pl:8843/128k\"]","Polskie Radio"],["[\"Radio Poznań\",\"http://stream4.nadaje.com:8578/poznan\"]","Polskie Radio"],["[\"Radio Szczecin\",\"https://stream4.nadaje.com:11987/prs\"]","Polskie Radio"],["[\"Radio Wrocław\",\"http://stream4.nadaje.com:9240/prw\"]","Polskie Radio"],["[\"Muzyczne Radio\",\"https://stream.rcs.revma.com/umvz3dg5072vv\"]","Pozostali"],["[\"Nasze Radio\",\"https://online.nasze.fm:8443/stream\"]","Pozostali"],["[\"Radio 357\",\"https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0\"]","Pozostali"],["[\"Radio Afera\",\"https://radio.afera.com.pl/afera128.mp3\"]","Pozostali"],["[\"Radio Centrum\",\"http://shot4.inten.pl:8888/rcfm.mp3\"]","Pozostali"],["[\"Radio Disco\",\"https://stream.rcs.revma.com/cvswvmyewzzuv\"]","Pozostali"],["[\"Radio Express\",\"https://www.radioexpress.pl/stream1\"]","Pozostali"],["[\"Radio Gniezno\",\"http://stream3.nadaje.com:8012/;\"]","Pozostali"],["[\"Radio Hit\",\"http://oxr85.internetdsl.tpnet.pl:8000/;\"]","Pozostali"],["[\"Radio Jard\",\"http://online.jard.pl:8744/jard1\"]","Pozostali"],["[\"Radio Kolor FM\",\"https://stream.rcs.revma.com/zbq79057xd3vv\"]","Pozostali"],["[\"Radio Leliwa\",\"https://streaming.g-news.pl/radio/8050/leliwa\"]","Pozostali"],["[\"Radio Mega\",\"https://stream.rcs.revma.com/q18ty3qhwzzuv\"]","Pozostali"],["[\"Radio Nowy Świat\",\"https://stream.rcs.revma.com/ypqt40u0x1zuv\"]","Pozostali"],["[\"Radio Nuta\",\"https://stream.rcs.revma.com/0004tehdxzzuv\"]","Pozostali"],["[\"Radio Parada\",\"https://stream4.nadaje.com:15275/live\"]","Pozostali"],["[\"Radio Rekord Kielce\",\"https://stream4.nadaje.com:9855/kielce\"]","Pozostali"],["[\"Radio Rodzina\",\"https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3\"]","Pozostali"],["[\"Weekend FM\",\"https://stream.weekendfm.pl/weekendfm_najlepsza\"]","Pozostali"],["[\"Yanosik 80\",\"https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210\"]","Pozostali"],["[\"Bezpieczna Podróż\",\"https://ssl-1.radiohost.pl:9162/;\"]","Pozostali"],["[\"Pop Radio\",\"https://sluchaj.link:5443/popradio\"]","Pozostali"],["[\"Radio 7\",\"https://stream.radio7.pl:443/radio7.mp3\"]","Pozostali"],["[\"Radio Alex\",\"https://srv0.streamradiowy.eu/radioalex?1797150692\"]","Pozostali"],["[\"Radio Imperium\",\"https://stream.radioimperium.pl:8443/stream\"]","Pozostali"],["[\"Radio Italo4You\",\"https://ssl-1.radiohost.pl:8018/stream\"]","Pozostali"],["[\"Radio Jura\",\"https://srv1.streamradiowy.eu/radiojura\"]","Pozostali"],["[\"Radio Kołobrzeg\",\"https://pallas.tkk.pl:8001/stream\"]","Pozostali"],["[\"Radio Park FM\",\"https://sluchaj2.radiopark.biz.pl:8443/stream\"]","Pozostali"],["[\"Radio Strefa FM\",\"https://play.strefa.fm:8443/strefa.mp3\"]","Pozostali"],["[\"Radio Vanessa\",\"https://s1.slotex.pl:7358/;\"]","Pozostali"],["[\"Super FM\",\"https://stream.super.fm:8443/superfm.mp3\"]","Pozostali"],["[\"Wasze Radio FM\",\"https://sluchaj.link:5443/wasze\"]","Pozostali"],["[\"RMF - FMF CLASSIC\",\"https://rs103-krk.rmfstream.pl/rmf_classic_fmf\"]","RMF"],["[\"RMF MAXX Poznań\",\"https://rs103-krk.rmfstream.pl/rmf_maxxx_poz\"]","RMF"],["[\"Antyradio Katowice\",\"https://an.cdn.eurozet.pl/ant-kat.mp3\"]","Eurozet"],["[\"Antyradio Zaraz Będzie Ciemno\",\"https://an.cdn.eurozet.pl/ANTPAR.mp3\"]","Eurozet"],["[\"Chillizet online Warszawa\",\"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/chillizet.livx?audio=5\"]","Eurozet"],["[\"Meloradio Poznań\",\"https://ml.cdn.eurozet.pl/mel-poz.mp3\"]","Eurozet"],["[\"Radio ZET Dance\",\"https://playerservices.streamtheworld.com/api/livestream-redirect/ZET_DANCEAAC.aac\"]","Eurozet"],["[\"Radio ESKA\",\"https://waw.ic.smcdn.pl/2980-1.aac\"]","ZPR"],["[\"OFF Radio Kraków\",\"http://stream2.nadaje.com:13332/offradiokrakow\"]","Polskie Radio"],["[\"Polskie Radio 24\",\"http://mp3.polskieradio.pl:8080/;\"]","Polskie Radio"],["[\"Polskie Radio Chopin\",\"http://stream3.polskieradio.pl:8910/;\"]","Polskie Radio"],["[\"Polskie Radio Dla Zagranicy\",\"http://stream3.polskieradio.pl:8914/;\"]","Polskie Radio"],["[\"Polskie Radio Dzieciom\",\"http://stream3.polskieradio.pl:8916/;\"]","Polskie Radio"],["[\"Radio Freee\",\"https://streaming.radio.lublin.pl:8843/radiofreee\"]","Polskie Radio"],["[\"Radio Gdańsk\",\"http://stream.task.gda.pl:8000/rg1\"]","Polskie Radio"],["[\"Radio Gdańsk Regiony\",\"http://stream.task.gda.pl:8000/rg4\"]","Polskie Radio"],["[\"Radio Katowice\",\"https://stream4.nadaje.com:9213/radiokatowice\"]","Polskie Radio"],["[\"Radio Koszalin\",\"https://stream6.nadaje.com:8503/\"]","Polskie Radio"],["[\"Radio Kraków Kultura\",\"https://stream4.nadaje.com:9777/RKKultura\"]","Polskie Radio"],["[\"Radio Łódź\",\"http://217.113.224.171:80/RadioLodz-1-HQ.aac\"]","Polskie Radio"],["[\"Radio Łódź Nad Wartą\",\"http://217.113.224.171:80/RadioLodz-NW-HQ.aac\"]","Polskie Radio"],["[\"Radio Olsztyn\",\"https://rostr1.radioolsztyn.pl:8443/RO\"]","Polskie Radio"],["[\"Radio Poland\",\"http://mp3.polskieradio.pl:8908/;\"]","Polskie Radio"],["[\"Radio Rzeszów\",\"https://streaming.g-news.pl:8040/rzeszow\"]","Polskie Radio"],["[\"Radio Słupsk\",\"https://stream4.nadaje.com:10335/\"]","Polskie Radio"],["[\"Radio Zachód\",\"http://stream02.zachod.pl:10113\"]","Polskie Radio"],["[\"Studio Kołobrzeg\",\"https://stream3.nadaje.com:8079/\"]","Polskie Radio"],["[\"Radio Bayer FM\",\"https://streaming.radio5.com.pl:8888/bayerfm\"]","Pozostali"],["[\"Radio Oko\",\"https://stream3.nadaje.com:8029/radiooko\"]","Pozostali"],["[\"Radio Warta\",\"https://s1.slotex.pl:7446/;\"]","Pozostali"],["[\"Українське радіо\",\"https://stream85.polskieradio.pl/radio_ukraina/ukraina.stream/playlist.m3u8\"]","Polskie Radio"],["[\"Radio 90\",\"https://srv1.streamradiowy.eu/radio90\"]","Pozostali"],["[\"Radio Bon Ton\",\"http://streaming.inten.pl:8022/bonton.mp3\"]","Pozostali"],["[\"Radio Fest\",\"https://play.radiofest.pl:8443/fest\"]","Pozostali"],["[\"Radio Nysa 93,1 FM\",\"https://stream.rcs.revma.com/nyndavm1198uv\"]","Pozostali"],["[\"Trendy Radio\",\"http://stream.trendyradio.pl:8000/h\"]","Pozostali"],["[\"Twoja Polska Stacja\",\"https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja\"]","Pozostali"],["[\"Twoje Radio\",\"http://65.ip-51-77-59.eu:8100/stream.mp3\"]","Pozostali"]]);
function broadcasterGroup111(s){const exact=BROADCASTER_GROUPS_111.get(JSON.stringify([s.name,s.url]));if(exact)return exact;const n=s.name.toLowerCase();if(yanosik109(s))return 'Yanosik';if(n.startsWith('rmf')||n==='radio gra')return 'RMF';if(n.includes('eska')||n.startsWith('vox'))return 'ZPR';if(n.includes('antyradio')||/^(radio zet|chillizet|meloradio)/.test(n))return 'Eurozet';if(n.startsWith('polskie radio'))return 'Polskie Radio';return 'Pozostali';}
function visibleStations(){return tab==='test'?(autoTest?.active?autoTest.queue.slice(autoTest.index):pendingTestStations103(stations)):stations.filter(s=>tab==='fav'?fav.has(s.url):tab==='broadcasters'?broadcasterGroup111(s)===$('broadcasterGroup').value:true)}
let multiSelect078=false,selected078=new Set(),pendingImport078=null;
function filteredStations078(){const q=$('search').value.toLocaleLowerCase('pl');return visibleStations().filter(s=>s.name.toLocaleLowerCase('pl').includes(q));}
function setMulti078(on){if(on&&autoTest?.active){notify('Najpierw zakończ test.');return;}multiSelect078=on;if(!on)selected078.clear();updateList();}
function toggleSelected078(url){if(selected078.has(url))selected078.delete(url);else selected078.add(url);updateList();}
function selectionControls078(){const valid=new Set(stations.map(s=>s.url));for(const u of selected078)if(!valid.has(u))selected078.delete(u);$('multiToggle').setAttribute('aria-pressed',String(multiSelect078));$('multiToggle').disabled=!!autoTest?.active;$('multiTools').hidden=!multiSelect078;$('multiCount').textContent='Zaznaczono: '+selected078.size+' / '+stations.length;for(const id of ['multiDelete','multiFavAdd','multiFavRemove','multiExport'])$(id).disabled=!selected078.size||!!autoTest?.active;}
function updateList(){let q=$('search').value.toLocaleLowerCase('pl'),out=document.createDocumentFragment();$('all').textContent='LISTA ('+stations.length+')';$('favorites').textContent='★ ULUBIONE ('+fav.size+')';$('yanosikStations').setAttribute('aria-pressed',tab==='broadcasters');$('broadcasterGroup').hidden=tab!=='broadcasters';$('all').setAttribute('aria-pressed',tab==='all');$('favorites').setAttribute('aria-pressed',tab==='fav');$('testStations').textContent='DO TESTÓW ('+(autoTest?.active?autoTest.queue.length-autoTest.index:stations.filter(isTestStation).length)+')';$('testStations').setAttribute('aria-pressed',tab==='test');for(const s of visibleStations().filter(s=>s.name.toLocaleLowerCase('pl').includes(q))){let row=document.createElement('div');row.className='station'+(current?.url===s.url?' selected':'')+(multiSelect078&&selected078.has(s.url)?' checked078':'');row.setAttribute('role','listitem');let tune=document.createElement('button');tune.className='tune';let image=document.createElement('img');image.src=icon(s);image.alt='';image.loading='lazy';image.onerror=()=>{image.onerror=null;image.src='icon.png'};let label=document.createElement('span');label.textContent=s.name;label.title=s.name;tune.append(image,label);tune.onclick=()=>{if(multiSelect078){toggleSelected078(s.url);return;}if(autoTest?.active)finishAutoTest('przerwany ręcznie');stationNavHistory=null;start(s)};let star=document.createElement('button');star.className='star';star.textContent=fav.has(s.url)?'★':'☆';star.setAttribute('aria-label','Ulubione: '+s.name);star.setAttribute('aria-pressed',fav.has(s.url));star.onclick=()=>{fav.has(s.url)?fav.delete(s.url):fav.add(s.url);saveList();updateList()};if(multiSelect078){const check=document.createElement('input');check.type='checkbox';check.className='multiCheck';check.checked=selected078.has(s.url);check.setAttribute('aria-label','Zaznacz '+s.name);check.onchange=()=>toggleSelected078(s.url);row.append(check);}row.append(tune,star);out.append(row)}if(tab==='test'&&!out.childElementCount){const note=document.createElement('p');note.className='test-empty';note.textContent=q?'Nie znaleziono stacji.':'Brak stacji do testów w tej wersji.';out.append(note)}const scroll=$('stations').scrollTop;$('stations').replaceChildren(out);$('stations').scrollTop=scroll;selectionControls078();renderAutoTest()}
function setStatus(message,state){$('status').textContent=message;mode=state;$('live').textContent=state==='play'?'LIVE':state==='loading'?'BUFOROWANIE':state==='pause'?'PAUZA':'STOP';$('play').classList.toggle('active',state==='play');$('pause').classList.toggle('active',state==='pause');if('mediaSession' in navigator){try{if(state!=='loading'||!isIOS)navigator.mediaSession.playbackState=state==='play'?'playing':state==='pause'?'paused':'none'}catch{}}}
function dispose(keepBridge=false){sourcePcm=null;if(!keepBridge)disposeWasmBridge();if(wasmSession){const w=wasmSession;wasmSession=null;w.stop();}if(iosSample){const sample=iosSample;iosSample=null;sample.controller.abort();try{sample.node?.stop()}catch{}}resumeExisting=null;pausedBySystem=false;resumeBusy=false;endRds();if(mp3Cleanup){const cleanup=mp3Cleanup;mp3Cleanup=null;cleanup();}if(audio)audio.onplaying=audio.onplay=audio.onwaiting=audio.onpause=audio.onerror=audio.onended=null;if(hls){const instance=hls;hls=null;try{instance.destroy()}catch{}}if(audio){audio.onplaying=audio.onplay=audio.onwaiting=audio.onpause=audio.onerror=audio.onended=null;audio.pause();audio.removeAttribute('src');audio.load();if(!isIOS)audio.remove();audio=null}if(graph){for(const node of graph.nodes){try{node.disconnect()}catch{}}graph=null}}
function createAudio(cors){
 const key=cors?'dsp':'direct';
 if(isIOS&&iosAudio[key]){const a=iosAudio[key];delete a.dataset.mseError;return a;}
 const a=document.createElement('audio');a.preload=isIOS?'metadata':'none';a.playsInline=true;a.setAttribute('playsinline','');
 if(cors)a.crossOrigin='anonymous';a.hidden=true;document.body.append(a);
 if(isIOS)iosAudio[key]=a;return a;
}
function ensureContext(){if(!ctx){let C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Web Audio niedostępne');ctx=new C();ctx.addEventListener('statechange',()=>{mediaLog(isIOS?'IOS_CONTEXT_STATE':'BG_CONTEXT_STATE');if(isIOS)iosInterruption076('context');else if(ctx.state==='running')testHeartbeat078();});}return ctx.resume()}
function createGraph(a,pcmSource=null){const source=pcmSource||mediaSources.get(a)||ctx.createMediaElementSource(a),pre=ctx.createGain(),filters=FREQ.map(f=>{let b=ctx.createBiquadFilter();b.type='peaking';b.frequency.value=Math.min(f,ctx.sampleRate*.48);b.Q.value=Math.SQRT2;return b}),lim=ctx.createDynamicsCompressor(),master=ctx.createGain(),split=ctx.createChannelSplitter(2),an=[ctx.createAnalyser(),ctx.createAnalyser()];if(a)mediaSources.set(a,source);const raw=ctx.createAnalyser();raw.fftSize=1024;source.connect(raw);let p=source;p.connect(pre);p=pre;for(const f of filters){p.connect(f);p=f}p.connect(lim);lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.003;lim.release.value=.15;lim.connect(master);master.connect(wasmBridge?.output||ctx.destination);lim.connect(split);for(let i=0;i<2;i++){split.connect(an[i],i);an[i].fftSize=1024}graph={nodes:[source,pre,...filters,lim,master,split,...an,raw],pre,filters,master,an,raw,rawBuffer:new Float32Array(raw.fftSize),buffers:an.map(x=>new Float32Array(x.fftSize))};applyEq();applyVolume()}
function applyEq(){if(graph){const t=ctx.currentTime;graph.pre.gain.setTargetAtTime(eq.enabled?10**(eq.preamp/20):1,t,.02);graph.filters.forEach((f,i)=>f.gain.setTargetAtTime(eq.enabled&&FREQ[i]<ctx.sampleRate*.48?eq.bands[i]:0,t,.02))}write('eq',eq);$('eqEnabled').textContent=eq.enabled?'WŁ.':'WYŁ.';$('eqEnabled').setAttribute('aria-pressed',eq.enabled);$('presetLabel').textContent=eq.preset;document.querySelectorAll('.fader').forEach((el,i)=>{const v=i===0?eq.preamp:eq.bands[i-1];el.querySelector('input').value=v;el.querySelector('output').textContent=v>0?'+'+v:String(v)})}
function applyVolume(){volume=clamp(Number(volume)||0,0,100);$('volume').value=volume;$('volValue').textContent=volume+'%';$('knobPointer').style.transform='rotate('+(-135+volume*2.7)+'deg)';if(graph)graph.master.gain.setTargetAtTime(volume/100,ctx.currentTime,.02);else if(audio){try{audio.volume=volume/100}catch{}}write('volume',volume)}
function setDsp(text){
 $('dspStatus').textContent=text;
 $('format').textContent=graph?(sourcePcm?sourcePcm.codec.toUpperCase()+' '+(sourcePcm.rate/1000).toFixed(1)+' kHz · '+(sourcePcm.channels===1?'Mono':'Stereo'):'PCM '+(ctx.sampleRate/1000).toFixed(1)+' kHz · L/R'):'— kHz · —';
 $('format').title=graph?'PCM wyjściowe: '+(ctx.sampleRate/1000).toFixed(1)+' kHz'+(sourcePcm?' · częstotliwość źródła potwierdzona przez dekoder':' · częstotliwość źródła niepotwierdzona'):'';
}
function media(s,song=''){if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:song||s.name,artist:song?s.name:'AMIGAnRADIO',artwork:[{src:new URL(icon(s),location.href).href}]})}catch{}}}

// Exact station and mount matches from full RDS audit 47324559438.
const RDS_JSON_SOURCES={"[\"Radio Złote Przeboje\",\"https://radiostream.pl/tuba8914-1.mp3\"]":{"url":"https://radiostream.pl/status-json.xsl","mount":"/tuba8914-1.mp3"},"[\"Radio Pogoda\",\"https://radiostream.pl/tuba139-1.mp3\"]":{"url":"https://radiostream.pl/status-json.xsl","mount":"/tuba139-1.mp3"},"[\"Rock Radio Polska\",\"https://radiostream.pl/tuba9000-1.mp3\"]":{"url":"https://radiostream.pl/status-json.xsl","mount":"/tuba9000-1.mp3"},"[\"Radio Rodzina\",\"https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3\"]":{"url":"https://sluchaj.radiorodzina.pl/status-json.xsl","mount":"/RadioRodzinaWroclawLIVE.mp3"},"[\"Wasze Radio FM\",\"https://sluchaj.link:5443/wasze\"]":{"url":"https://sluchaj.link:5443/status-json.xsl","mount":"/wasze"},"[\"Radio Park FM\",\"https://sluchaj2.radiopark.biz.pl:8443/tpsapp\"]":{"url":"https://sluchaj2.radiopark.biz.pl:8443/status-json.xsl","mount":"/tpsapp"},"[\"Trendy Radio\",\"http://stream.trendyradio.pl:8000/h\"]":{"url":"https://stream.trendyradio.pl/status-json.xsl","mount":"/h"},"[\"Radio 90\",\"https://srv1.streamradiowy.eu/radio90\"]":{"url":"https://srv1.streamradiowy.eu/status-json.xsl","mount":"/radio90"},"[\"Radio Fest\",\"https://play.radiofest.pl:8443/fest\"]":{"url":"https://play.radiofest.pl:8443/status-json.xsl","mount":"/fest"},"[\"Radio Ram\",\"https://stream2.prw.pl:8001/radioram\"]":{"url":"https://stream2.prw.pl:8001/status-json.xsl","mount":"/radioram"},"[\"Folk Radio\",\"https://streaming.g-news.pl:8030/fr1\"]":{"url":"https://streaming.g-news.pl:8030/status-json.xsl","mount":"/fr1"},"[\"Super FM\",\"http://stream.super.fm:8000/superfm.mp3\"]":{"url":"https://stream.super.fm:8443/status-json.xsl","mount":"/superfm.mp3"},"[\"Twoja Polska Stacja\",\"https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja\"]":{"url":"https://sluchaj2.radiopark.biz.pl:8443/status-json.xsl","mount":"/twojapolskastacja"},"[\"Pop Radio\",\"https://sluchaj.link:5443/popradio\"]":{"url":"https://sluchaj.link:5443/status-json.xsl","mount":"/popradio"},"[\"Radio Jura\",\"http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3\"]":{"url":"https://srv1.streamradiowy.eu/status-json.xsl","mount":"/radiojura"},"[\"Radio Strefa FM\",\"https://play.strefa.fm:8443/strefa.mp3\"]":{"url":"https://play.strefa.fm:8443/status-json.xsl","mount":"/strefa.mp3"},"[\"Radio Oko\",\"http://stream3.nadaje.com:8028/radiooko\"]":{"url":"https://stream3.nadaje.com:8029/status-json.xsl","mount":"/radiooko"}};
RDS_JSON_SOURCES[JSON.stringify(["Radio Rekord Kielce","https://stream4.nadaje.com:9855/kielce"])]={url:'https://stream4.nadaje.com:9855/status-json.xsl',mount:'/kielce'};
const rdsKey=s=>JSON.stringify([s.name,s.url]);
let rdsConfirmed=read('rdsConfirmed042',{});
if(!rdsConfirmed||typeof rdsConfirmed!=='object'||Array.isArray(rdsConfirmed))rdsConfirmed={};
function hasRds(s){return Object.hasOwn(rdsConfirmed,rdsKey(s))&&rdsConfirmed[rdsKey(s)]===true}
function confirmRds(s){
 if(hasRds(s))return;
 rdsConfirmed={...rdsConfirmed,[rdsKey(s)]:true};
 write('rdsConfirmed042',rdsConfirmed);updateList();
}
let rdsSession=null;
function endRds(clear=true){
 const attribution=$('tunepingCredit099');if(attribution)attribution.hidden=true;
 const old=rdsSession;rdsSession=null;
 if(old){clearTimeout(old.timer);clearTimeout(old.workerExpiry082);old.controller?.abort();old.cleanup?.();}
 if(clear){$('songTitle').textContent='';$('songTitle').title='';if(current)media(current);}
}
function cleanRds(value){
 if(typeof value!=='string')return '';
 const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—',hellip:'…',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”',bdquo:'„'};
 const decoded=value.replace(/&(?:#(?:x[0-9a-f]{1,6}|\d{1,7})|[a-z][a-z0-9]{1,31});/gi,token=>{
  const name=token.slice(1,-1);
  if(name[0]==='#'){
   const hex=name[1].toLowerCase()==='x',n=parseInt(name.slice(hex?2:1),hex?16:10);
   return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'�';
  }
  if(Object.prototype.hasOwnProperty.call(entities,name))return entities[name];
  if(typeof document!=='undefined'){const node=document.createElement('textarea');node.innerHTML=token;return node.value;}
  return token;
 });
 return decoded.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,300);
}
function rdsNoise(title,station){
 const normalized=title.toLocaleLowerCase('pl').trim();
 if(!normalized||normalized===station.name.trim().toLocaleLowerCase('pl'))return true;
 const label=/^(?:historia utworów|historia odtwarzania|playlista|lista utworów|teraz gramy|ostatnio grano|now playing|last played|track history|brak audycji w ramówce|brak danych o utworze|ramówka|audycja)[\s:!.]*$/i;
 if(label.test(title)||title.split(/\s+[-–—]\s+/).some(p=>label.test(p.trim())))return true;
 if(station.name==='Radio Park FM'&&/^wasza\s+muzyka[.! ]*$/i.test(title))return true;
 if(station.name==='Pop Radio'&&/^pop\s*radio(?:\s*92[.,]8\s*(?:fm|mhz)?)?[.! ]*$/i.test(title))return true;
 if(/^now playing info goes here$/i.test(title))return true;
 if(station.name==='Radio Kielce'&&/^polskie radio kielce[.! ]*$/i.test(title))return true;
 if(station.name==='Radio Rzeszów'&&/^tu i teraz[.! ]*$/i.test(title))return true;
 if(/^(?:https?:\/\/|www\.)\S+\/?$/i.test(title)||/^[\w.-]+\.(?:pl|com|net|fm|eu|org|radio)(?:\/\S*)?$/i.test(title))return true;
 if(/^(?:reklama|reklamy|advertisement|commercial break|jingle|ident|radio ident|streamtitle|unknown|n\/a|brak danych|brak tytułu|live|na żywo|(?:start|stop|end)_ad_break|ad_break|adstart|adend)$/i.test(title))return true;
 if(/^(?:słuchaj|odwiedź|wejdź na|zapraszamy na)\s+(?:https?:\/\/|www\.)/i.test(title))return true;
 return false;
}
function publishRds(r,title,source,timed=false){
 title=cleanRds(title);
 if(rdsNoise(title,r.station)){if(title&&r.rejected!==title){r.rejected=title;logAttempt(r.station,source,r.cors,r.attempt,r.started,'RDS_FILTERED','Nie jest tytułem: '+title);}return false;}
 if(rdsSession!==r||seq!==r.id||audio!==r.audio||!title||title.toLocaleLowerCase('pl')===r.station.name.trim().toLocaleLowerCase('pl'))return false;
 if(timed){r.lastTimed=Date.now();r.controller?.abort();}
 else if(r.lastTimed&&Date.now()-r.lastTimed<90000)return false;
 const changed=r.title!==title||r.kind!=='track';r.title=title;r.kind='track';if(!timed&&r.candidates.includes(source))r.preferred=source;confirmRds(r.station);noteStable072(r,title);recordAutoTestTitle(r,title,source);
 const attribution=$('tunepingCredit099');if(attribution)attribution.hidden=!isTunepingSource102(source);
 const music=!timed&&source===r.musicSource?.url?r.musicSource:null;
 const label=timed?'HLS ID3':isTunepingSource102(source)?'Tuneping':typeof source==='string'&&source.startsWith(WORKER_RDS_082_BASE)?'AMIGAnRADIO-RDS':source===MAXX_METADATA_URL?'RMF MAXX JSONP':source==='https://www.revma.com/api/stations/zbq79057xd3vv/now_playing/'?'Revma JSONP':source==='https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/'?'Revma JSONP':source==='https://malopolskie-media.info/playlista/teraz.html'?'Małopolskie-Media':source==='https://scraper2.onlineradiobox.com/pl.muzycznerad?l=0'?'Online Radio Box':source==='https://uradio.pl/api/widget/16429/playlist?offset=0'?'URadio API':source==='https://a.tunzilla.com/http://stream3.nadaje.com:8012/stats?sid=1&json=1'?'SHOUTcast JSON':typeof source==='string'&&source.startsWith('https://scraper.onlineradiobox.com/pl.')?'Online Radio Box':music?.type==='tuba'?'Tuba API':music?.type==='revma-hls'?'HLS manifest':music?.type==='eurozet'?'Eurozet JSONP':music?.type==='eurozet-live'?'Eurozet Live JSON':music?.type==='zpr'?'ZPR API':music?.type==='radio357'?'Radio 357 API':music?.type==='weekend'?'Weekend FM API':r.statusSources?.has(source)?'Icecast JSON':broadcasterSource(r.station)?.id===source?'Oficjalne źródło':'ICY';
 $('songTitle').textContent=title;$('songTitle').title=music?.type==='tuba'?'Ostatni utwór zgłoszony przez Tuba API; może pozostać podczas przerw: '+title:label+' · '+title;media(r.station,title);
 if(changed)logAttempt(r.station,source,r.cors,r.attempt,r.started,'RDS_TITLE',label+'; title='+title);
 return true;
}
function rdsCandidates(s,active){
 const original=s.name==='Antyradio - Classic Rock'?null:s.url;
 return [...new Set([RDS_JSON_SOURCES[rdsKey(s)]?.url,active,original,...streamCandidates(s)].filter(u=>u&&safeUrl(u)&&(location.protocol!=='https:'||u.startsWith('https:'))))].filter(u=>!/\.m3u8(?:$|[?#])/i.test(u));
}
function alternateStatusSources(s,active){
 const result=new Map(),explicit=RDS_JSON_SOURCES[rdsKey(s)];
 if(explicit)result.set(explicit.url,explicit);
 if(pending072(s)){
  for(const candidate of [active,s.url,...streamCandidates(s)]){
   try{
    const relayed=candidate?.startsWith('https://a.tunzilla.com/http://');
    const u=new URL(relayed?candidate.slice('https://a.tunzilla.com/'.length):candidate);
    if(u.username||u.password||u.search||!/^\/[A-Za-z0-9_.\/-]+$/.test(u.pathname))continue;
    if(!relayed&&u.protocol!=='https:')continue;
    if(!relayed&&!/(?:^|\.)(?:nadaje\.com|sluchaj\.link|radiopark\.biz\.pl|radio7\.pl|nasze\.fm|g-news\.pl|radio5\.com\.pl)$/.test(u.hostname))continue;
    const endpoint=(relayed?'https://a.tunzilla.com/':'')+new URL('/status-json.xsl',u.origin).href;
    if(!result.has(endpoint))result.set(endpoint,{url:endpoint,mount:decodeURIComponent(u.pathname)});
   }catch{}
  }
 }
 // Probe only exact mounts at the selected station's own HTTPS streaming hosts.
 for(const candidate of [active,s.url]){
  try{
   const u=new URL(candidate);
   if(u.protocol!=='https:'||u.search||u.username||u.password||!/^\/[A-Za-z0-9_.\/-]+$/.test(u.pathname)||/\.m3u8$/i.test(u.pathname))continue;
   if(!/(?:^|\.)rmfstream\.pl$/.test(u.hostname)&&!/(?:^|\.)sluchaj\.link$/.test(u.hostname))continue;
   const endpoint=new URL('/status-json.xsl',u.origin).href;
   if(!result.has(endpoint))result.set(endpoint,{url:endpoint,mount:decodeURIComponent(u.pathname)});
  }catch{}
 }
 return result;
}
// Verified by audits 47324559438 and 47803043555. Only exact Eurozet paths.
function auditedIcyInterval(url){
 try{
  const u=new URL(url);
  if(u.protocol==='https:'&&/(^|\.)dcs\.redcdn\.pl$/i.test(u.hostname)&&/^\/sc\/o2\/Eurozet\/live\/(audio|antyradio)\.livx$/.test(u.pathname)&&u.searchParams.get('audio')==='5')return 8192;
 }catch{}
 return 0;
}
function decodeIcy(bytes){
 const end=bytes.indexOf(0),part=end<0?bytes:bytes.subarray(0,end);
 let decoded;
 try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(part)}catch{decoded=new TextDecoder('windows-1252').decode(part)}
 return cleanRds(decoded.match(/(?:^|;)\s*StreamTitle='(.*?)'(?:;|$)/is)?.[1]);
}
async function fetchIcyTitle(url,controller){
 let timedOut=false;
 const timeout=setTimeout(()=>{timedOut=true;controller.abort()},10000);
 let reader;
 try{
  const response=await fetch(url,{headers:{'Icy-MetaData':'1'},mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
  if(!response.ok||!response.body)return {title:'',reason:'HTTP_'+response.status};
  const header=response.headers.get('icy-metaint');
  const interval=header===null?auditedIcyInterval(url):Number(header);
  const inferred=header===null&&interval>0;
  if(!Number.isInteger(interval)||interval<1||interval>262144)return {title:'',reason:'ICY_METAINT_UNAVAILABLE'};
  reader=response.body.getReader();
  let chunk=new Uint8Array(0),pos=0,consumed=0;
  async function take(count,collect=false){
   const out=collect?new Uint8Array(count):null;let left=count;
   while(left){
    if(controller.signal.aborted)throw Error('Cancelled');
    if(pos>=chunk.length){const next=await reader.read();if(next.done)throw Error('End of stream');chunk=next.value;pos=0;continue}
    const n=Math.min(left,chunk.length-pos);consumed+=n;if(consumed>800000)throw Error('ICY limit');
    if(out)out.set(chunk.subarray(pos,pos+n),count-left);
    pos+=n;left-=n;
   }
   return out;
  }
  for(let i=0;i<(inferred?12:6);i++){
   await take(interval);const length=(await take(1,true))[0]*16;
   if(!length)continue;
   const block=await take(length,true);
   if(inferred){
    // Accept only a correctly framed metadata record, never arbitrary audio bytes.
    const raw=new TextDecoder('windows-1252').decode(block).replace(/\0+$/,'');
    if(!/^StreamTitle='[^\x00-\x1f]*';(?:StreamUrl='[^\x00-\x1f]*';)?$/i.test(raw))return {title:'',reason:'ICY_AUDITED_INTERVAL_NOT_CONFIRMED'};
   }
   const title=decodeIcy(block);if(title)return {title,reason:inferred?'OK_AUDITED_INTERVAL':'OK'};
  }
  return {title:'',reason:inferred?'ICY_AUDITED_INTERVAL_EMPTY':'EMPTY_ICY_TITLE'};
 }catch(e){return {title:'',reason:timedOut?'TIMEOUT':controller.signal.aborted?'CANCELLED':e instanceof TypeError?'CORS_OR_NETWORK':'READ_ERROR'}}finally{clearTimeout(timeout);controller.abort();if(reader)reader.cancel().catch(()=>{});}
}
function statusMounts073(s){
 const out=new Set();
 for(const value of [s?.mount,s?.listenurl,s?.listen_url]){
  if(typeof value!=='string'||!value.trim())continue;
  try{
   let raw=value.trim();
   if(raw.startsWith('https://a.tunzilla.com/http://')||raw.startsWith('https://a.tunzilla.com/https://'))raw=raw.slice('https://a.tunzilla.com/'.length);
   const path=raw.startsWith('/')&&!raw.startsWith('//')?raw.split(/[?#]/)[0]:new URL(raw).pathname;
   if(path.startsWith('/'))out.add(decodeURIComponent(path));
  }catch{}
 }
 return [...out];
}
async function fetchStatusTitle(source,controller){
 let timedOut=false,reader;
 const timer=setTimeout(()=>{timedOut=true;controller.abort()},8000);
 try{
  const response=await fetch(source.url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
  if(!response.ok||!response.body)return {title:'',reason:'STATUS_HTTP_'+response.status};
  reader=response.body.getReader();
  const chunks=[];let bytes=0;
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>1048576)return {title:'',reason:'STATUS_TOO_LARGE'};chunks.push(value)}
  const all=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length}
  const parsed=JSON.parse(new TextDecoder().decode(all));
  const raw=parsed?.icestats?.source, sources=Array.isArray(raw)?raw:raw?[raw]:[];
  const matches=sources.filter(s=>statusMounts073(s).includes(source.mount));
  if(matches.length!==1)return {title:'',reason:matches.length?'STATUS_AMBIGUOUS_MOUNT':'STATUS_NO_EXACT_MOUNT',detail:'expected='+source.mount+'; available='+sources.flatMap(statusMounts073).slice(0,12).join(',')};
  const item=matches[0],track=cleanRds(item.title),artist=cleanRds(item.artist);
  const title=artist&&track&&!track.toLocaleLowerCase('pl').includes(artist.toLocaleLowerCase('pl'))?artist+' – '+track:track;
  return {title,reason:title?'OK':'STATUS_EMPTY_TITLE'};
 }catch(e){return {title:'',reason:timedOut?'STATUS_TIMEOUT':controller.signal.aborted?'CANCELLED':e instanceof TypeError?'CORS_OR_NETWORK':'STATUS_READ_ERROR'}}
 finally{clearTimeout(timer);controller.abort();if(reader)reader.cancel().catch(()=>{})}
}
function watchTimedRds(r){
 const tracks=r.audio.textTracks,seen=new Set(),handlers=[];
 if(!tracks)return ()=>{};
 const consume=track=>{
  if(!track||track.kind!=='metadata'||seen.has(track))return;
  seen.add(track);
  const onCue=()=>{
   if(rdsSession!==r||seq!==r.id)return;
   let title='',artist='',explicit='';
   for(const cue of Array.from(track.activeCues||[])){
    const value=cue.value||cue.data;if(!value||typeof value!=='object')continue;
    const key=String(value.key||value.id||'').toUpperCase(),data=value.data??value.value;
    if(typeof data!=='string')continue;
    if(key==='TIT2')title=data;
    else if(key==='TPE1')artist=data;
    else if(key==='TXXX'&&/^(streamtitle|songtitle|nowplaying)$/i.test(String(value.info||value.description||'')))explicit=data;
   }
   const result=explicit||(title?(artist?artist+' – '+title:title):'');
   if(result)publishRds(r,result,r.url,true);
  };
  if(track.mode==='disabled')track.mode='hidden';
  track.addEventListener('cuechange',onCue);handlers.push(()=>track.removeEventListener('cuechange',onCue));onCue();
 };
 const added=e=>consume(e.track);
 tracks.addEventListener('addtrack',added);for(const track of Array.from(tracks))consume(track);
 return ()=>{tracks.removeEventListener('addtrack',added);handlers.forEach(fn=>fn())};
}
// Official live programme API, browser CORS confirmed in run 47808923411.
const TOK_PROGRAM_URL='https://api.podcast.radioagora.pl/api/nowPlayingForMobile';
function officialProgramSource(s){return s.name==='Radio Tok FM'&&s.url==='https://radiostream.pl/tuba10-1.mp3'?TOK_PROGRAM_URL:null;}
async function fetchOfficialProgram(url,controller){
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
  if(!response.ok)return {title:'',reason:'PROGRAM_HTTP_'+response.status};
  const data=await response.json();
  const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const get=k=>parts.find(p=>p.type===k)?.value||'';
  const now=get('year')+'-'+get('month')+'-'+get('day')+' '+get('hour')+':'+get('minute');
  const valid=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x);
  const items=Array.isArray(data.current)?data.current.filter(x=>x.on_air===true&&valid(x.start_datetime)&&valid(x.end_datetime)&&x.start_datetime<=now&&now<x.end_datetime):[];
  if(items.length!==1)return {title:'',reason:'PROGRAM_NO_CURRENT'};
  const name=cleanRds(items[0].name),topic=cleanRds(items[0].title);
  return {title:name&&topic&&name!==topic?name+' — '+topic:name||topic,reason:'OK_PROGRAM'};
 }catch(e){return {title:'',reason:e.name==='AbortError'?'PROGRAM_TIMEOUT':'PROGRAM_NETWORK_OR_JSON'};}
 finally{clearTimeout(timer);controller.abort();}
}
function publishTunepingProgramme104(r,title,source){
 title=cleanRds(title);
 if(rdsSession!==r||seq!==r.id||audio!==r.audio||!title||rdsNoise(title,r.station))return false;
 const changed=r.title!==title||r.kind!=='programme';
 r.title=title;r.kind='programme';r.stability072=null;
 $('songTitle').textContent='Audycja: '+title;$('songTitle').title='Aktualna audycja · Tuneping';
 const attribution=$('tunepingCredit099');if(attribution)attribution.hidden=false;
 media(r.station,title);
 if(changed)logAttempt(r.station,source,r.cors,r.attempt,r.started,'RDS_PROGRAM',title);
 return true;
}
function publishProgram(r,title,source){
 title=cleanRds(title);
 if(rdsSession!==r||seq!==r.id||audio!==r.audio||!title)return false;
 const changed=r.title!==title||r.kind!=='programme';
 r.title=title;r.kind='programme';r.preferred=source;
 $('songTitle').textContent=programmeDisplay088(title);$('songTitle').title='Aktualna audycja · oficjalne API TOK FM';
 media(r.station,title);
 if(changed)logAttempt(r.station,source,r.cors,r.attempt,r.started,'RDS_PROGRAM',title);
 return true;
}
// BEGIN VERIFIED MUSIC METADATA
// Browser CORS and live ICY / ID3 cross-check: run 47814707210.
const TUBA_MUSIC_URL='https://fm.tuba.pl/api3/onStation?limit=5&format=json&resize=200&id=';
const YANOSIK_CMS_URL='https://radioyanosikcms.neptis.pl/api/radios?populate=*';
const YANOSIK_109=[{"name":"Radio Yanosik","id":"7vhveccrnquvv","url":"https://stream.rcs.revma.com/7vhveccrnquvv","manifest":"https://n02-eu.rcs.revma.com/7vhveccrnquvv/2_1gqj78pin65i002/playlist.m3u8","mount":"7vhveccrnquvv","picon":"RY_ico_sq_c35e694c3d.png"},{"name":"Radio Yanosik Rock","id":"whxxccsdp7uvv","url":"https://stream.rcs.revma.com/whxxccsdp7uvv","manifest":"https://n02-eu2.rcs.revma.com/yghk77gym5uvv/2_7h3d99eogivj02/playlist.m3u8","mount":"yghk77gym5uvv","picon":"RY_Rock_ico_sq_8451e95715.png"},{"name":"Radio Yanosik EDM","id":"s4exa6c6y33vv","url":"https://stream.rcs.revma.com/s4exa6c6y33vv","manifest":"https://n08-eu.rcs.revma.com/s4exa6c6y33vv/8_zpxl9i6l5pz02/playlist.m3u8","mount":"s4exa6c6y33vv","picon":"RYEDM_ico_sq_f0a94eb648.png"},{"name":"Radio Yanosik Love","id":"8fqn8rr6ktuvv","url":"https://stream.rcs.revma.com/8fqn8rr6ktuvv","manifest":"https://n03-eu1.rcs.revma.com/8fqn8rr6ktuvv/3_qk8w81c3x28402/playlist.m3u8","mount":"8fqn8rr6ktuvv","picon":"RY_Love_ico_sq_582c5f3d39.png"},{"name":"Radio Yanosik Road","id":"4r4nzs58rquvv","url":"https://stream.rcs.revma.com/4r4nzs58rquvv","manifest":"https://stream-eu-a.rcs.revma.com/4r4nzs58rquvv/5_1nj0l4uwaftwm02/playlist.m3u8","mount":"4r4nzs58rquvv","picon":"RY_Road_ico_sq_29d4b0fdf6.png"},{"name":"Radio Yanosik Classic","id":"vhxpw5w3rbpwv","url":"https://stream.rcs.revma.com/vhxpw5w3rbpwv","manifest":"https://n05-eu.rcs.revma.com/vhxpw5w3rbpwv/5_15f4m2c641d6502/playlist.m3u8","mount":"vhxpw5w3rbpwv","picon":"RY_Class_ico_sq_e99e8b9c38.png"},{"name":"Radio Yanosik '80s","id":"uwey4ye0gfcwv","url":"https://stream.rcs.revma.com/uwey4ye0gfcwv","manifest":"https://n05-eu1.rcs.revma.com/uwey4ye0gfcwv/5_1wuwx9xwlka9m02/playlist.m3u8","mount":"uwey4ye0gfcwv","picon":"RY_80_ico_ico_sq_c7d58c94e1.png"},{"name":"Radio Yanosik '90s","id":"v4d29stdpbpwv","url":"https://n17-eu.rcs.revma.com/v4d29stdpbpwv","manifest":"https://n05-eu.rcs.revma.com/v4d29stdpbpwv/5_1rpc565ggxabw02/playlist.m3u8","mount":"v4d29stdpbpwv","picon":"RY_90_ico_ico_sq_9dc855d038.png"},{"name":"Radio Yanosik Disco Polo","id":"4z2yaey3rbpwv","url":"https://stream.rcs.revma.com/4z2yaey3rbpwv","manifest":"https://n08-eu3.rcs.revma.com/4z2yaey3rbpwv/8_8f8o3ht32r4e02/playlist.m3u8","mount":"4z2yaey3rbpwv","picon":"RY_Disco_PL_ico_sq_2ef07c29ab.png"},{"name":"Radio Yanosik X-MAS","id":"b667d2c0qxcwv","url":"https://stream.rcs.revma.com/b667d2c0qxcwv","manifest":"https://n07-eu.rcs.revma.com/b667d2c0qxcwv/7_18wbrzy4hvarp02/playlist.m3u8","mount":"b667d2c0qxcwv","picon":"RY_Xmas_ico_sq_7eaed207fe.png"}];
function yanosik109(s){try{return YANOSIK_109.find(x=>formatKey(s.url)==='revma:/'+x.id);}catch{return undefined;}}
const YANOSIK_80_HLS='https://n05-eu1.rcs.revma.com/uwey4ye0gfcwv/5_1wuwx9xwlka9m02/playlist.m3u8';
const EUROZET_HISTORY='https://rds.eurozet.pl/reader/history.php';
// Official ZPR catalog matches mount numbers; browser CORS 200: run 47859616310.
const ZPR_MUSIC_URL='https://front-api.grupazprmedia.pl/music/v2/now_playing/';
// ESKA2 catalog and CORS verified: run 47866294690.
const ZPR_MUSIC_IDS=new Map([
 [JSON.stringify(["Radio ESKA 2","https://waw.ic.smcdn.pl/1070-1.mp3"]),1070],
 [JSON.stringify(["ESKA 2 - Kultowe Polskie","https://waw.ic.smcdn.pl/6040-1.mp3"]),6040],
 [JSON.stringify(["Radio Plus","https://waw.ic.smcdn.pl/4070-1.mp3"]),4070],
 [JSON.stringify(["Radio ESKA","https://waw.ic.smcdn.pl/2070-1.mp3"]),2070],
 [JSON.stringify(["Radio Vox FM","https://waw.ic.smcdn.pl/3990-1.mp3"]),3990],
 [JSON.stringify(["ESKA - Do Pracy","https://ic2.smcdn.pl/6140-1.mp3"]),6140],
 [JSON.stringify(["ESKA - Impreska","https://waw.ic.smcdn.pl/6030-1.mp3"]),6030],
 [JSON.stringify(["ESKA - Rap 20","https://waw.ic.smcdn.pl/6190-1.mp3"]),6190],
 [JSON.stringify(["ESKA Rock","https://waw.ic.smcdn.pl/5380-1.mp3"]),5380],
 [JSON.stringify(["ESKA Rock - Klasyka Rocka","https://waw.ic.smcdn.pl/6070-1.mp3"]),6070],
 [JSON.stringify(["ESKA Rock - Rock Ballads","https://waw.ic.smcdn.pl/6010-1.mp3"]),6010],
 [JSON.stringify(["ESKA Rock - Teraz Polski Rock","https://waw.ic.smcdn.pl/6090-1.mp3"]),6090],
 [JSON.stringify(["ESKA - Hity na Czasie","https://waw.ic.smcdn.pl/2980-1.mp3"]),2980]
]);
// Official thematic channel configuration and browser CORS: runs 47876166949, 47879504072.
// Classic Rock retains its stable preset key; actual audio candidates exclude the wrong original mount.
const EUROZET_LIVE_URL='https://rds.eurozet.pl/reader/var/';
const EUROZET_LIVE_IDS=new Map([
 [JSON.stringify(["Zet Same Hity","https://zt.cdn.eurozet.pl/ZETHIT.mp3"]),"zethit"],
 [JSON.stringify(["Antyradio - Greatest","https://an03.cdn.eurozet.pl/ANTGRE.mp3"]),"antgre"],
 [JSON.stringify(["Antyradio - Made in Poland","https://an03.cdn.eurozet.pl/ANTPOL.mp3"]),"antpol"],
 [JSON.stringify(["Antyradio - Makak","https://an03.cdn.eurozet.pl/ANTMAK.mp3"]),"antmak"],
 [JSON.stringify(["Antyradio - Unplugged","https://an03.cdn.eurozet.pl/ANTUNP.mp3"]),"antunp"],
 [JSON.stringify(["Antyradio - Ballads","https://an01.cdn.eurozet.pl/ANTBAL.mp3"]),"antbal"],
 [JSON.stringify(["Antyradio - Hard","https://an05.cdn.eurozet.pl/ANTHAR.mp3"]),"anthar"],
 [JSON.stringify(["Antyradio - Covers","https://an03.cdn.eurozet.pl/ANTCOV.mp3"]),"antcov"],
 [JSON.stringify(["Antyradio - Classic Rock","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5"]),"antcla"]
]);
function officialMusicSource(s){
 if(s.name==='Radio 357'&&s.url==="https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0")return {type:'radio357',url:'https://stream.radio357.pl/now/playing.json'};
 if(s.name==='Weekend FM'&&s.url==="https://stream.weekendfm.pl/weekendfm_najlepsza")return {type:'weekend',url:'https://weekendfm.pl/webservices/v2/playbackInfo.php?where=radio'};
 const liveId=EUROZET_LIVE_IDS.get(JSON.stringify([s.name,s.url]));
 if(liveId)return {type:'eurozet-live',url:EUROZET_LIVE_URL+liveId+'_new.json'};
 const zprId=ZPR_MUSIC_IDS.get(JSON.stringify([s.name,s.url]));
 if(zprId)return {type:'zpr',url:ZPR_MUSIC_URL+zprId+'/'};
 if(s.name==="Radio ZET"&&s.url==="https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01")return {type:'eurozet',url:EUROZET_HISTORY+'?emitter=radiozet',emitter:'radiozet'};
 if(s.name==="Antyradio"&&s.url==="https://an02.cdn.eurozet.pl/ant-web.mp3")return {type:'eurozet',url:EUROZET_HISTORY+'?emitter=antyradio',emitter:'antyradio'};
 if(s.name==="Meloradio FM"&&s.url==="https://ml.cdn.eurozet.pl/mel-net.mp3")return {type:'eurozet',url:EUROZET_HISTORY+'?emitter=zetgold',emitter:'zetgold'};
 if(s.name==='Radio Złote Przeboje'&&s.url==='https://radiostream.pl/tuba8914-1.mp3')return {type:'tuba',url:TUBA_MUSIC_URL+'9'};
 if(s.name==='Radio Pogoda'&&s.url==='https://radiostream.pl/tuba139-1.mp3')return {type:'tuba',url:TUBA_MUSIC_URL+'38'};
 const y=yanosik109(s);if(y)return {type:'revma-hls',url:y.manifest,mount:y.mount,audioId:y.id};
 return null;
}
function parseTubaMusic(data){
 // First entry is the latest reported song; it may persist during speech/jingles.
 const entry=Array.isArray(data)?data[0]:null;
 const artist=cleanRds(entry?.artist_name),track=cleanRds(entry?.song_title);
 return artist&&track?artist+' – '+track:'';
}
function safeRevmaManifest(url,mount){
 try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.endsWith('.rcs.revma.com')&&u.pathname.startsWith('/'+mount+'/')&&/\.m3u8$/i.test(u.pathname);}catch{return false;}
}
function parseRevmaManifest(text,base,mount){
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim());
 if(lines[0]!=='#EXTM3U')return {title:'',reason:'HLS_NOT_MANIFEST'};
 if(lines.includes('#EXT-X-ENDLIST'))return {title:'',reason:'HLS_NOT_LIVE'};
 const variant=lines.findIndex(x=>x.startsWith('#EXT-X-STREAM-INF:'));
 if(variant>=0){
  const next=lines.slice(variant+1).find(x=>x&&!x.startsWith('#'));
  if(!next)return {title:'',reason:'HLS_NO_VARIANT'};
  const url=new URL(next,base).href;
  return safeRevmaManifest(url,mount)?{variant:url}:{title:'',reason:'HLS_UNSAFE_VARIANT'};
 }
 // Only use the latest complete EXTINF / segment pair, never fetch the segment.
 let latest=null;
 for(let i=0;i<lines.length;i++){
  if(!lines[i].startsWith('#EXTINF:'))continue;
  const next=lines.slice(i+1).find(x=>x&&!x.startsWith('#'));
  if(!next)continue;
  latest=lines[i];
 }
 if(!latest)return {title:'',reason:'HLS_NO_SEGMENT'};
 const fields=Object.create(null);
 for(const m of latest.matchAll(/(?:^|,)\s*(title|artist)="([^"\r\n]*)"/gi))fields[m[1].toLowerCase()]=cleanRds(m[2]);
 // Revma Yanosik sends performer in title and song in artist (confirmed with ID3).
 const artist=fields.title,track=fields.artist;
 return artist&&track&&!/^[-–—]+$/.test(artist)&&!/^[-–—]+$/.test(track)?{title:artist+' – '+track,reason:'OK_HLS_MANIFEST'}:{title:'',reason:'HLS_NO_TRACK'};
}
async function boundedMetadataText(url,controller,limit,encoding='utf-8'){
 const response=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
 if(!response.ok)return {reason:'METADATA_HTTP_'+response.status};
 if(!response.body)return {reason:'METADATA_NO_BODY'};
 const reader=response.body.getReader(),decoder=new TextDecoder(encoding);let text='',bytes=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit)return {reason:'METADATA_TOO_LARGE'};text+=decoder.decode(value,{stream:true});}
  return {text:text+decoder.decode(),url:response.url||url};
 }finally{reader.cancel().catch(()=>{});}
}
// Public broadcaster JSONP, verified in opaque sandbox run 47825571710.
// No remote script executes in the application's origin.
function eurozetHourUrl(emitter,hour){
 if(!['radiozet','antyradio','zetgold'].includes(emitter)||!Number.isSafeInteger(hour))throw Error('EUROZET_BAD_SOURCE');
 return EUROZET_HISTORY+'?true=jsonData&startDate='+hour+'&emitter='+emitter+'&trackCount=20';
}
function eurozetSandbox(emitter,hour,signal){
 return new Promise(resolve=>{
  if(signal.aborted){resolve({reason:'CANCELLED'});return;}
  const frame=document.createElement('iframe');frame.hidden=true;
  frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
  let timer,finished=false;
  function done(result){if(finished)return;finished=true;clearTimeout(timer);window.removeEventListener('message',onMessage);signal.removeEventListener('abort',onAbort);frame.remove();resolve(result);}
  function onAbort(){done({reason:'CANCELLED'});}
  function onMessage(e){
   if(e.source!==frame.contentWindow||e.origin!=='null'||e.data?.type!=='amigan-eurozet')return;
   const data=e.data.payload;
   if(!data||typeof data!=='object'||data.status!=='success'||!Array.isArray(data.messages)||!Array.isArray(data.messages[0])){done({reason:'EUROZET_BAD_DATA'});return;}
   done({rows:data.messages[0].slice(0,40)});
  }
  window.addEventListener('message',onMessage);signal.addEventListener('abort',onAbort,{once:true});
  timer=setTimeout(()=>done({reason:'EUROZET_TIMEOUT'}),4500);
  const url=eurozetHourUrl(emitter,hour).replaceAll('&','&amp;');
  frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' https://rds.eurozet.pl/reader/history.php; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><script>window.jsonData=function(x){parent.postMessage({type:"amigan-eurozet",payload:x},"*")};</script><script src="'+url+'"></script>';
  document.body.append(frame);
 });
}
function eurozetLocalMillis(value){
 if(typeof value!=='string')return NaN;
 const m=value.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
 if(!m)return NaN;
 const [y,mo,d,h,mi,s]=m.slice(1).map(Number);
 const t=Date.UTC(y,mo-1,d,h,mi,s),dt=new Date(t);
 return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d&&h<24&&mi<60&&s<60?t:NaN;
}
function eurozetWarsawClock(now){
 const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now));
 const get=k=>parts.find(p=>p.type===k)?.value||'';
 return eurozetLocalMillis(get('year')+'-'+get('month')+'-'+get('day')+' '+get('hour')+':'+get('minute')+':'+get('second'));
}
function parseEurozetMusic(rows,now){
 const clock=eurozetWarsawClock(now);
 const ordered=(Array.isArray(rows)?rows:[]).filter(x=>x&&typeof x==='object').map(x=>({x,start:eurozetLocalMillis(x.rds_start)})).filter(x=>Number.isFinite(x.start)&&x.start<=clock).sort((a,b)=>b.start-a.start);
 if(!ordered.length)return {title:'',reason:'EUROZET_NO_RECENT'};
 const latest=ordered[0],age=(clock-latest.start)/1000,raw=latest.x;
 // Several Eurozet channels send "2026" instead of a real duration.
 // Never keep a history entry indefinitely; unknown durations use a short cap.
 const duration=Number(raw.rds_duration);
 const maxAge=Number.isFinite(duration)&&duration>=20&&duration<=600?Math.min(duration+45,600):300;
 const artist=cleanRds(raw.rds_artist),track=cleanRds(raw.rds_title);
 if(age>maxAge||!artist||!track)return {title:'',reason:'EUROZET_NO_RECENT'};
 if(ordered.some(y=>y.start===latest.start&&(cleanRds(y.x.rds_artist)!==artist||cleanRds(y.x.rds_title)!==track)))return {title:'',reason:'EUROZET_AMBIGUOUS'};
 return {title:artist+' – '+track,reason:'OK_EUROZET'};
}
async function fetchEurozetMusic(source,controller){
 const now=Date.now(),hour=Math.floor(now/3600000)*3600;
 const current=await eurozetSandbox(source.emitter,hour,controller.signal);
 if(!current.rows)return {title:'',reason:current.reason};
 if(current.rows.length||now-hour*1000>360000)return parseEurozetMusic(current.rows,now);
 // At the start of an hour a song may have started before the boundary.
 const previous=await eurozetSandbox(source.emitter,hour-3600,controller.signal);
 return previous.rows?parseEurozetMusic(previous.rows,now):{title:'',reason:previous.reason};
}
function parseZprMusic(data){
 const x=data?.current;
 if(!x||x.is_published!==true||!Array.isArray(x.artists)||!x.artists.length||x.artists.length>12)return '';
 const artists=x.artists.map(cleanRds).filter(Boolean);
 const track=cleanRds(x.name);
 return artists.length&&track?artists.join(' / ')+' – '+track:'';
}
function parseEurozetLive(text,now){
 // These feeds are JSON wrapped in the fixed rdsData callback. Never execute it.
 const m=String(text).match(/^\s*rdsData\(\s*(\{[\s\S]*\})\s*\)\s*;?\s*$/);
 if(!m)return {title:'',reason:'EUROZET_LIVE_BAD_WRAPPER'};
 let data;
 try{data=JSON.parse(m[1]);}catch{return {title:'',reason:'EUROZET_LIVE_BAD_JSON'};}
 const x=data?.now;
 const artist=cleanRds(x?.artist),track=cleanRds(x?.title);
 const start=eurozetLocalMillis(x?.startDate),end=eurozetLocalMillis(x?.endDate),clock=eurozetWarsawClock(now);
 // Use only the broadcaster's current record; reject stale/future schedule data.
 if(!artist||!track||!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end-start>7200000||clock<start-10000||clock>end+45000)return {title:'',reason:'EUROZET_LIVE_NO_TRACK'};
 return {title:artist+' – '+track,reason:'OK_EUROZET_LIVE'};
}
function parseRadio357Music(data,now){
 const clock=eurozetWarsawClock(now),updated=eurozetLocalMillis(data?._),start=eurozetLocalMillis(data?.t);
 const title=cleanRds(data?.s);
 if(!Number.isFinite(updated)||!Number.isFinite(start)||Math.abs(clock-updated)>90000||start>clock+10000||clock-start>3600000||!title||!/\s[-–—]\s/.test(title)||/^radio\s*357\b/i.test(title))return {title:'',reason:'RADIO357_NO_TRACK'};
 return {title,reason:'OK_RADIO357'};
}
function parseWeekendMusic(data){
 const artist=cleanRds(data?.play_now?.artist),title=cleanRds(data?.play_now?.title);
 if(data?.active!==true||data?.isSongPlaying!==true||!artist||!title)return {title:'',reason:'WEEKEND_NO_TRACK'};
 return {title:artist+' – '+title,reason:'OK_WEEKEND'};
}
async function fetchOfficialMusic(source,controller){
 const timer=setTimeout(()=>controller.abort(),9000);
 try{
  if(source.type==='eurozet')return await fetchEurozetMusic(source,controller);
  if(['radio357','weekend'].includes(source.type)){
   const r=await boundedMetadataText(source.url,controller,131072);
   if(r.text===undefined)return {title:'',reason:r.reason};
   const data=JSON.parse(r.text);
   return source.type==='radio357'?parseRadio357Music(data,Date.now()):parseWeekendMusic(data);
  }
  if(source.type==='eurozet-live'){
   const r=await boundedMetadataText(source.url,controller,131072);
   if(r.text===undefined)return {title:'',reason:r.reason};
   return parseEurozetLive(r.text,Date.now());
  }
  if(source.type==='zpr'){
   const r=await boundedMetadataText(source.url,controller,131072);
   if(r.text===undefined)return {title:'',reason:r.reason};
   const title=parseZprMusic(JSON.parse(r.text));
   return {title,reason:title?'OK_ZPR':'ZPR_NO_TRACK'};
  }
  if(source.type==='tuba'){
   const r=await boundedMetadataText(source.url,controller,131072);
   if(r.text===undefined)return {title:'',reason:r.reason};
   const title=parseTubaMusic(JSON.parse(r.text));
   return {title,reason:title?'OK_TUBA':'TUBA_NO_TRACK'};
  }
  let url=source.manifest||source.url;
  async function readManifest(initial){
   let u=initial;
   for(let i=0;i<3;i++){
    if(!safeRevmaManifest(u,source.mount))return {title:'',reason:'HLS_UNSAFE_URL'};
    const r=await boundedMetadataText(u,controller,131072);
    if(r.text===undefined)return {title:'',reason:r.reason};
    if(!safeRevmaManifest(r.url,source.mount))return {title:'',reason:'HLS_UNSAFE_REDIRECT'};
    const parsed=parseRevmaManifest(r.text,r.url,source.mount);
    if(parsed.variant){u=parsed.variant;continue;}
    if(parsed.title)source.manifest=r.url;
    return parsed;
   }
   return {title:'',reason:'HLS_VARIANT_LIMIT'};
  }
  let result=await readManifest(url);
  if(result.title||result.reason==='HLS_NO_TRACK'||controller.signal.aborted)return result;
  // Refresh rotating CDN playlist URLs using the official station directory.
  source.manifest=null;
  const cms=await boundedMetadataText(YANOSIK_CMS_URL,controller,1048576);
  if(cms.text===undefined)return result;
  const data=JSON.parse(cms.text);
  const matches=Array.isArray(data.data)?data.data.filter(x=>safeRevmaManifest(String(x.playlistUrl||'').trim(),source.mount)):[];
  if(matches.length!==1)return result;
  source.manifest=matches[0].playlistUrl.trim();
  return await readManifest(source.manifest);
 }catch(e){return {title:'',reason:e.name==='AbortError'?'MUSIC_TIMEOUT':'MUSIC_NETWORK_OR_PARSE'};}
 finally{clearTimeout(timer);controller.abort();}
}
// END VERIFIED MUSIC METADATA
// BEGIN BROADCASTER METADATA 152
// The same exact station identities as the Android playlist, not name-only matching.
const BROADCASTER_SOURCES={
 "RMF Vibe":{"url":"https://rs103-krk.rmfstream.pl/rmf_vibe","type":"rmf","id":"234"},
 "Muzyczne Radio":{"url":"https://stream.rcs.revma.com/umvz3dg5072vv","type":"muzyczne-text","id":"https://www.muzyczneradio.pl/current_playing.txt"},
 "Radio Hit":{"url":"https://mpc.my-control-panel.eu/stream/radiohit","type":"hit-official","id":"https://www.radiohit.net.pl/"},
 "Bezpieczna Podróż":{"url":"https://ssl-1.radiohost.pl:9162/;","type":"uradio","id":"https://uradio.pl/api/widget/16429/playlist?offset=0"},
 "Radio Gniezno":{"url":"http://stream3.nadaje.com:8012/;","type":"gniezno-shoutcast","id":"https://a.tunzilla.com/http://stream3.nadaje.com:8012/stats?sid=1&json=1"},
 "Weekend FM":{"url":"https://stream.weekendfm.pl/weekendfm_najlepsza","type":"weekend","id":"https://weekendfm.pl/webservices/v2/playbackInfo.php?where=radio"},
 "RMF FM": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_fm",
  "type": "rmf",
  "id": "5"
 },
 "RMF Classic": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_classic",
  "type": "rmf",
  "id": "7"
 },
 "RMF - Maxxx": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_maxxx",
  "type": "rmf",
  "id": "6"
 },
 "RMF - 50s": {
  "url": "https://rs101-krk.rmfstream.pl/50S",
  "type": "rmf",
  "id": "48"
 },
 "RMF - 70s": {
  "url": "http://195.150.20.5:8000/rmf_70s",
  "type": "rmf",
  "id": "45"
 },
 "RMF - 80s": {
  "url": "https://rs9-krk2-cyfronet.rmfstream.pl/80S",
  "type": "rmf",
  "id": "25"
 },
 "RMF - 80s Disco": {
  "url": "https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco",
  "type": "rmf",
  "id": "109"
 },
 "RMF - 90s": {
  "url": "http://31.192.216.5:8000/rmf_90s",
  "type": "rmf",
  "id": "46"
 },
 "RMF - 90s Dance": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_90s_dance",
  "type": "rmf",
  "id": "130"
 },
 "RMF - 2000s": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_2000",
  "type": "rmf",
  "id": "81"
 },
 "RMF - 2010s": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_2010",
  "type": "rmf",
  "id": "159"
 },
 "RMF - Ballady": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia",
  "type": "rmf",
  "id": "93"
 },
 "RMF - Chillout": {
  "url": "https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout",
  "type": "rmf",
  "id": "11"
 },
 "RMF - Dance": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_dance",
  "type": "rmf",
  "id": "3"
 },
 "RMF - Dance RnB": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_4",
  "type": "rmf",
  "id": "96"
 },
 "RMF - Fitness": {
  "url": "http://195.150.20.242:8000/rmf_fitness",
  "type": "rmf",
  "id": "117"
 },
 "RMF - Fitness Rock": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_fitness_rock",
  "type": "rmf",
  "id": "118"
 },
 "RMF - Gold": {
  "url": "https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold",
  "type": "rmf",
  "id": "15"
 },
 "RMF - Hard And Heavy": {
  "url": "http://rmfstream2.interia.pl:8000/rmf_hard_heavy",
  "type": "rmf",
  "id": "32"
 },
 "RMF - Hip Hop": {
  "url": "http://rmfstream1.interia.pl:8000/rmf_hip_hop",
  "type": "rmf",
  "id": "37"
 },
 "RMF - Hot New": {
  "url": "http://rmfstream2.interia.pl:8000/rmf_hot_new",
  "type": "rmf",
  "id": "27"
 },
 "RMF - Kolędy": {
  "url": "http://195.150.20.5:8000/rmf_koledy",
  "type": "rmf",
  "id": "80"
 },
 "RMF - Latino": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino",
  "type": "rmf",
  "id": "161"
 },
 "RMF - Love": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_love",
  "type": "rmf",
  "id": "14"
 },
 "RMF - Muzyka Klasyczna": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna",
  "type": "rmf",
  "id": "86"
 },
 "RMF - Niezapomniane Przeboje": {
  "url": "https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE",
  "type": "rmf",
  "id": "111"
 },
 "RMF - Party": {
  "url": "https://rs201-krk-cyfronet.rmfstream.pl/rmf_party",
  "type": "rmf",
  "id": "23"
 },
 "RMF - Piosenka Filmowa": {
  "url": "https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa",
  "type": "rmf",
  "id": "166"
 },
 "RMF - Piosenka Literacka": {
  "url": "https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka",
  "type": "rmf",
  "id": "65"
 },
 "RMF - Polski Rock": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_polski_rock",
  "type": "rmf",
  "id": "36"
 },
 "RMF - Polskie Przeboje": {
  "url": "http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje",
  "type": "rmf",
  "id": "9"
 },
 "RMF - PRL": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_prl",
  "type": "rmf",
  "id": "38"
 },
 "RMF - Relaks": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_relaks",
  "type": "rmf",
  "id": "116"
 },
 "RMF - Smooth Jazz": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_smooth_jazz",
  "type": "rmf",
  "id": "16"
 },
 "RMF - Szanty": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty",
  "type": "rmf",
  "id": "49"
 },
 "RMF - W Pracy": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_w_pracy",
  "type": "rmf",
  "id": "115"
 },
 "Radio Gra": {
  "url": "https://rs103-krk-cyfronet.rmfstream.pl/radio_gra",
  "type": "rmf",
  "id": "152"
 },
 "Polskie Radio Jedynka": {
  "url": "http://stream3.polskieradio.pl:8900/;",
  "type": "pr",
  "id": "Jedynka"
 },
 "Polskie Radio Dwójka": {
  "url": "http://mp3.polskieradio.pl:8902/;",
  "type": "pr",
  "id": "Dwójka"
 },
 "Polskie Radio Trójka": {
  "url": "http://mp3.polskieradio.pl:8904/;",
  "type": "pr",
  "id": "Trójka"
 },
 "Polskie Radio Czwórka": {
  "url": "http://mp3.polskieradio.pl:8906/;",
  "type": "pr",
  "id": "Czwórka"
 },
 "Polskie Radio Kierowców": {
  "url": "http://stream3.polskieradio.pl:8918/;",
  "type": "pr",
  "id": "Radio Kierowców"
 },
 "Radio ZET": {
  "url": "https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01",
  "type": "euro",
  "id": "radiozet"
 },
 "Antyradio": {
  "url": "https://an02.cdn.eurozet.pl/ant-web.mp3",
  "type": "euro",
  "id": "antyradio"
 },
 "Meloradio FM": {
  "url": "https://ml.cdn.eurozet.pl/mel-net.mp3",
  "type": "euro",
  "id": "zetgold"
 },
 "Antyradio - Classic Rock": {
  "url": "https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5",
  "type": "euro",
  "id": "antcla_new"
 },
 "Antyradio - Covers": {
  "url": "https://an03.cdn.eurozet.pl/ANTCOV.mp3",
  "type": "euro",
  "id": "antcov_new"
 },
 "Antyradio - Greatest": {
  "url": "https://an03.cdn.eurozet.pl/ANTGRE.mp3",
  "type": "euro",
  "id": "antgre_new"
 },
 "Antyradio - Made in Poland": {
  "url": "https://an03.cdn.eurozet.pl/ANTPOL.mp3",
  "type": "euro",
  "id": "antpol_new"
 },
 "Antyradio - Makak": {
  "url": "https://an03.cdn.eurozet.pl/ANTMAK.mp3",
  "type": "euro",
  "id": "antmak_new"
 },
 "Antyradio - Unplugged": {
  "url": "https://an03.cdn.eurozet.pl/ANTUNP.mp3",
  "type": "euro",
  "id": "antunp_new"
 },
 "Antyradio - Ballads": {
  "url": "https://an01.cdn.eurozet.pl/ANTBAL.mp3",
  "type": "euro",
  "id": "antbal_new"
 },
 "Antyradio - Hard": {
  "url": "https://an05.cdn.eurozet.pl/ANTHAR.mp3",
  "type": "euro",
  "id": "anthar_new"
 },
 "Radio Złote Przeboje": {
  "url": "https://radiostream.pl/tuba8914-1.mp3",
  "type": "tuba",
  "id": "9"
 },
 "Radio Pogoda": {
  "url": "https://radiostream.pl/tuba139-1.mp3",
  "type": "tuba",
  "id": "38"
 },
 "KISS FM": {
  "url": "https://radiostream.pl/tuba9000-1.mp3",
  "type": "tuba",
  "id": "8"
 },
 "Radio Express": {
  "url": "https://www.radioexpress.pl/stream1",
  "type": "revma",
  "id": "yx6cub73kwzuv"
 },
 "Radio Nowy Świat": {
  "url": "https://stream.rcs.revma.com/ypqt40u0x1zuv",
  "type": "revma",
  "id": "ypqt40u0x1zuv"
 },
 "Radio Mega": {
  "url": "https://stream.rcs.revma.com/q18ty3qhwzzuv",
  "type": "revma",
  "id": "q18ty3qhwzzuv"
 },
 "Radio Disco": {
  "url": "https://stream.rcs.revma.com/cvswvmyewzzuv",
  "type": "revma",
  "id": "cvswvmyewzzuv"
 },
 "Radio Nuta": {
  "url": "https://stream.rcs.revma.com/0004tehdxzzuv",
  "type": "revma",
  "id": "0004tehdxzzuv"
 },
 "Yanosik 80": {
  "url": "https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210",
  "type": "revma",
  "id": "uwey4ye0gfcwv"
 },
 "Radio Parada": {
  "url": "https://stream4.nadaje.com:15275/live",
  "type": "parada",
  "id": "https://parada.nazwa.pl/www/playlista/onair.php"
 },
 "Radio Leliwa": {
  "url": "https://streaming.g-news.pl/radio/8050/leliwa",
  "type": "leliwa",
  "id": "https://streaming.g-news.pl/api/nowplaying/leliwa"
 },
 "Radio Ram": {
  "url": "https://stream2.prw.pl:8001/radioram",
  "type": "ram",
  "id": "https://radioram.pl/player/getRds"
 },
 "MC Radio": {
  "url": "https://stream4.nadaje.com:8625/mcradio",
  "type": "mc",
  "id": "https://player.mcradio.pl/api/v1/nowAndBefore"
 },
 "Radio Jard": {
  "url": "http://online.jard.pl:8744/jard1",
  "type": "jard-official",
  "id": "https://radio.jard.pl/rds/uploads/current_song.json"
 },
 "Radio 357": {
  "url": "https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0",
  "type": "357",
  "id": "https://stream.radio357.pl/now/playing.json"
 },
 "Radio Afera": {
  "url": "https://radio.afera.com.pl/afera128.mp3",
  "type": "afera",
  "id": "https://www.afera.com.pl/player"
 },
 "Radio Kolor FM": {
  "url": "https://stream.rcs.revma.com/zbq79057xd3vv",
  "type": "kolor",
  "id": "https://radiokolor.pl/wp-json/radiokolor/v1/now-playing"
 },
 "Radio Plus Gniezno": {
  "url": "https://pl01.cdn.eurozet.pl/plu-gnz.mp3",
  "type": "plus",
  "id": "https://front-api.grupazprmedia.pl/radios/v1/current_program/sc-aCKr-evLx-Muad/ra-BNdV-8nVG-J4D3/"
 },
 "Radio Centrum": {
  "url": "http://shot4.inten.pl:8888/rcfm.mp3",
  "type": "centrum",
  "id": "https://www.rc.fm/onair/onair.txt"
 },
 "Nasze Radio": {
  "url": "https://online.nasze.fm:8443/stream",
  "type": "nasze",
  "id": "https://www.nasze.fm/nowplaying.php"
 },
 "Radio Poznań": {
  "url": "http://stream4.nadaje.com:8578/poznan",
  "type": "poznan",
  "id": "https://player.radiopoznan.fm/api/v1/nowAndBefore"
 },
 "Radio Kraków": {
  "url": "https://stream3.nadaje.com:9117/radiokrakow",
  "type": "krakow",
  "id": "https://radiokrakow.pl/api/player/now-playing?s=www"
 },
 "Folk Radio": {
  "url": "https://streaming.g-news.pl:8030/fr1",
  "type": "folk",
  "id": "https://folkradio.pl/ramowka/terazgramy.json"
 },
 "Radio dla Ciebie - RDC": {
  "url": "https://stream2.nadaje.com:11141/rdc",
  "type": "rdc",
  "id": "https://www.rdc.pl/player"
 },
 "Radio 7": {
  "url": "https://stream.radio7.pl:443/radio7.mp3",
  "type": "radio7",
  "id": "https://radio7.pl/player/schedule.php"
 },
 "Pop Radio": {
  "url": "https://sluchaj.link:5443/popradio",
  "type": "pop",
  "id": "https://popradio.pl/sluchaj-online/"
 },
 "Wasze Radio FM": {
  "url": "https://sluchaj.link:5443/wasze",
  "type": "wasze",
  "id": "https://sluchaj.online/player/audycje-proxy.php"
 },
 "Radio Wnet": {
  "url": "http://audio.radiownet.pl:8000/stream",
  "type": "wnet",
  "id": "https://wnet.fm/ramowka"
 },
 "Polskie Radio PiK": {
  "url": "http://stream1.radiopik.pl:9004/;",
  "type": "pik",
  "id": "https://www.radiopik.pl/action.php?action=onair&idp=25"
 },
 "Radio Park FM": {
  "url": "https://sluchaj2.radiopark.biz.pl:8443/stream",
  "type": "park",
  "id": "https://radiopark.fm/radio"
 },
 "Radio Warta": {
  "url": "https://s1.slotex.pl:7446/;",
  "type": "warta",
  "id": "https://www.radiowarta.pl/s/5/nasz-program"
 },
 "Radio Oko": {
  "url": "http://stream3.nadaje.com:8028/radiooko",
  "type": "oko",
  "id": "https://radiooko.pl/ramowka/"
 },
 "Radio Bayer FM": {
  "url": "https://streaming.radio5.com.pl:8888/bayerfm",
  "type": "bayer",
  "id": "https://bayerfm.eu/audycje/"
 },
 "Zet Same Hity": {
  "url": "https://zt.cdn.eurozet.pl/ZETHIT.mp3",
  "type": "euro",
  "id": "zethit_new"
 },
 "Radio ESKA": {
  "url": "https://waw.ic.smcdn.pl/2070-1.mp3",
  "type": "zpr",
  "id": "2070"
 },
 "Radio Vox FM": {
  "url": "https://waw.ic.smcdn.pl/3990-1.mp3",
  "type": "zpr",
  "id": "3990"
 },
 "Radio ESKA 2": {
  "url": "https://waw.ic.smcdn.pl/1070-1.mp3",
  "type": "zpr",
  "id": "1070"
 },
 "ESKA - Do Pracy": {
  "url": "https://ic2.smcdn.pl/6140-1.mp3",
  "type": "zpr",
  "id": "6140"
 },
 "ESKA - Impreska": {
  "url": "https://waw.ic.smcdn.pl/6030-1.mp3",
  "type": "zpr",
  "id": "6030"
 },
 "ESKA - Rap 20": {
  "url": "https://waw.ic.smcdn.pl/6190-1.mp3",
  "type": "zpr",
  "id": "6190"
 },
 "ESKA 2 - Kultowe Polskie": {
  "url": "https://waw.ic.smcdn.pl/6040-1.mp3",
  "type": "zpr",
  "id": "6040"
 },
 "ESKA Rock": {
  "url": "https://waw.ic.smcdn.pl/5380-1.mp3",
  "type": "zpr",
  "id": "5380"
 },
 "ESKA Rock - Klasyka Rocka": {
  "url": "https://waw.ic.smcdn.pl/6070-1.mp3",
  "type": "zpr",
  "id": "6070"
 },
 "ESKA Rock - Rock Ballads": {
  "url": "https://waw.ic.smcdn.pl/6010-1.mp3",
  "type": "zpr",
  "id": "6010"
 },
 "ESKA Rock - Teraz Polski Rock": {
  "url": "https://waw.ic.smcdn.pl/6090-1.mp3",
  "type": "zpr",
  "id": "6090"
 }
};
const BROADCASTER_RMF_MOUNTS={"2000":"81","2010":"159","rmf_top16":"267","top16":"267","rmf_top17":"268","top17":"268","rmf_top18":"269","top18":"269","rmf-top":"270","top19":"270","rmf_top20":"271","top20":"271","rmf_maxx_dance":"272","maxx_dance":"272","rmf_maxx_rap":"273","maxx_rap":"273","rmf_maxx_new_hits":"274","maxx_new_hits":"274","rmf_top14":"248","top14":"248","rmf_true_crime":"266","truecrime":"266","rmf_top9":"243","top9":"243","rmf_top10":"244","top10":"244","rmf_top11":"245","top11":"245","rmf_fm":"5","rmffm48":"5","rmf_maxxx":"6","rmfmaxxx48":"6","rmf_classic":"7","rmfclassic48":"7","rmf_24":"190","rmf24":"190","rmf_rock":"1","rock":"1","rmf_classic_rock":"2","classicrock":"2","rmf_dance":"3","dance":"3","rmf_poplista":"8","poplista":"8","rmf_polskie_przeboje":"9","pprzeboje":"9","rmf_sloneczne_przeboje":"10","sprzeboje":"10","rmf_top8":"242","top8":"242","rmf_classic_fmf":"261","rmfclassicfmf":"261","rmf_chillout":"11","chillout":"11","rmf_bravo":"12","bravo":"12","rmf_love":"14","love":"14","rmf_gold":"15","gold":"15","rmf_smooth_jazz":"16","sjazz":"16","rmf_swieta":"17","swieta":"17","rmf_przeboj_roku":"19","przebojroku":"19","rmf_hop_bec":"22","hopbec":"22","rmf_party":"23","party":"23","rmf_80s":"25","80s":"25","rmf_hot_new":"27","hotnew":"27","rmf_alternatywa":"28","alternatywa":"28","rmf_club":"29","club":"29","rmf_hard_heavy":"32","hardheavy":"32","rmf_muzyka_filmowa":"33","muzykafilmowa":"33","rmf_polski_rock":"36","polskirock":"36","rmf_hip_hop":"37","hiphop":"37","rmf_prl":"38","prl":"38","rmf_blues":"39","blues":"39","rmf_baby":"43","baby":"43","rmf_60s":"44","60s":"44","rmf_70s":"45","70s":"45","rmf_90s":"46","90s":"46","rmf_50s":"48","50s":"48","rmf_szanty":"49","szanty":"49","rmf_ziom":"52","ziom":"52","rmf_piosenka_literacka":"65","piosenkaliteracka":"65","rmf_styl":"79","styl":"79","rmf_koledy":"80","koledy":"80","rmf_2000":"81","rmf_20lat":"82","20lat":"82","rmf_rock_progresywny":"84","rockprogresywny":"84","rmf_muzyka_klasyczna":"86","muzykaklasyczna":"86","rmf_nostalgia":"93","nostalgia":"93","rmf_2":"94","rmf2":"94","rmf_3":"95","rmf3":"95","rmf_4":"96","rmf4":"96","rmf_5":"97","rmf5":"97","rmf_80s_disco":"109","80sdisco":"109","rmf_disco_polo":"110","discopolo":"110","rmf_niezapomniane_melodie":"111","niezapomnianemelodie":"111","rmf_w_pracy":"115","wpracy":"115","rmf_relaks":"116","relaks":"116","rmf_fitness":"117","fitness":"117","rmf_fitness_rock":"118","fitnessrock":"118","npp_rmf_on":"127","npprmfon":"127","rmf_top_30_swieta":"128","top30swieta":"128","rmf_90s_dance":"130","90sdance":"130","sizeer_fm":"148","sizeerfm":"148","radio_gra":"152","radiogra":"152","rmf_gamemusic":"156","gamemusic":"156","rmf_trend_sounds":"158","trendsounds":"158","rmf_2010":"159","rmf_latino":"161","latino":"161","rmf_24_wroc":"162","rmf24wroc":"162","rmf_studencka_impreza":"163","studenckaimpreza":"163","rmf_pobudka":"165","pobudka":"165","rmf_piosenka_filmowa":"166","piosenkafilmowa":"166","rmf_top":"168","top":"168","rmf_top2":"171","top2":"171","rmf_top3":"172","top3":"172","rmf_top4":"173","top4":"173","rmf_maxxx_byd":"194","maxxxbyd":"194","rmf_maxxx_cie":"195","maxxxcie":"195","rmf_maxxx_cze":"196","maxxxcze":"196","rmf_maxxx_gda":"197","maxxxgda":"197","rmf_maxxx_ino":"198","maxxxino":"198","rmf_maxxx_kie":"199","maxxxkie":"199","rmf_maxxx_knn":"200","maxxxknn":"200","rmf_maxxx_kra":"201","maxxxkra":"201","rmf_maxxx_ksn":"202","maxxxksn":"202","rmf_maxxx_lom":"203","maxxxlom":"203","rmf_maxxx_nsa":"204","maxxxnsa":"204","rmf_maxxx_ole":"205","maxxxole":"205","rmf_maxxx_opo":"206","maxxxopo":"206","rmf_maxxx_pil":"207","maxxxpil":"207","rmf_maxxx_poz":"208","maxxxpoz":"208","rmf_maxxx_slk":"209","maxxxslk":"209","rmf_maxxx_slu":"210","maxxxslu":"210","rmf_maxxx_szc":"211","maxxxszc":"211","rmf_maxxx_tmz":"262","maxxxtmz":"262","rmf_maxxx_wal":"212","maxxxwal":"212","rmf_maxxx_waw":"213","maxxxwaw":"213","rmf_maxxx_wlc":"214","maxxxwlc":"214","rmf_maxxx_zgr":"215","maxxxzgr":"215","rmf_classicplus_tho":"222","classicplustho":"222","rmf_classicplus_srd":"223","classicplussrd":"223","rmf_classicplus_cza":"224","classicpluscza":"224","rmf_classicplus_pir":"225","classicpluspir":"225","rmf_classicplus_wes":"226","classicpluswes":"226","rmf_classicplus_min":"227","classicplusmin":"227","rmf_vibe":"234","vibe":"234","rmf_polska_alternatywa":"235","polskaalternatywa":"235","rmf_20s":"236","rmf20s":"236","rmf_leniwa_niedziela":"237","leniwaniedziela":"237","rmf_w_kuchni":"238","wkuchni":"238","rmf_ladies":"239","ladies":"239","rmf_classicplus_osc":"250","classicplusosc":"250","rmf_classicplus_zim":"251","classicpluszim":"251","rmf_classicplus_wil":"252","classicpluswil":"252","rmf_classicplus_wer":"253","classicpluswer":"253","rmf_classicplus_tar":"254","classicplustar":"254","rmf_classicplus_sku":"255","classicplussku":"255","rmf_top19":"270"};
const NO_METADATA_STATIONS=new Set(["Radio ZET do biegania","Antyradio Zaraz Będzie Ciemno","Radio 90","Radio Nysa 93,1 FM","Twoje Radio","Twoja Polska Stacja","Trendy Radio","Radio Fest","Radio Bon Ton"]);
// Expanded using exact player mount and current official track comparison: audit 48558191630.
const RMF_ORB_VERIFIED = {
 "RMF - K-pop": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_gamemusic",
  "alias": "pl.rmfgamemusic",
  "orbId": 46992
 },
 "RMF FM": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_fm",
  "alias": "pl.radiormf",
  "orbId": 1313
 },
 "RMF Classic": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_classic",
  "alias": "pl.rmfclassic",
  "orbId": 46969
 },
 "RMF - 50s": {
  "url": "https://rs101-krk.rmfstream.pl/50S",
  "alias": "pl.rmf50s",
  "orbId": 1871
 },
 "RMF - 70s": {
  "url": "http://195.150.20.5:8000/rmf_70s",
  "alias": "pl.rmf70",
  "orbId": 1471
 },
 "RMF - 80s": {
  "url": "https://rs9-krk2-cyfronet.rmfstream.pl/80S",
  "alias": "pl.rmf80",
  "orbId": 1494
 },
 "RMF - 90s": {
  "url": "http://31.192.216.5:8000/rmf_90s",
  "alias": "pl.rmf90",
  "orbId": 1498
 },
 "RMF - 90s Dance": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_90s_dance",
  "alias": "pl.rmf90sdance",
  "orbId": 46984
 },
 "RMF - 2000s": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_2000",
  "alias": "pl.rmf2000",
  "orbId": 1474
 },
 "RMF - 2010s": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_2010",
  "alias": "pl.rmf2010",
  "orbId": 46989
 },
 "RMF - Ballady": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia",
  "alias": "pl.rmfballady",
  "orbId": 47067
 },
 "RMF - Dance": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_dance",
  "alias": "pl.rmfdance",
  "orbId": 1481
 },
 "RMF - Dance RnB": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_4",
  "alias": "pl.rmf4",
  "orbId": 1487
 },
 "RMF - Fitness": {
  "url": "http://195.150.20.242:8000/rmf_fitness",
  "alias": "pl.rmffitness",
  "orbId": 46991
 },
 "RMF - Fitness Rock": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_fitness_rock",
  "alias": "pl.rmffitnessrock",
  "orbId": 115004
 },
 "RMF - Gold": {
  "url": "https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold",
  "alias": "pl.rmfgold",
  "orbId": 1506
 },
 "RMF - Hard And Heavy": {
  "url": "http://rmfstream2.interia.pl:8000/rmf_hard_heavy",
  "alias": "pl.rmfhardheavy",
  "orbId": 1505
 },
 "RMF - Hip Hop": {
  "url": "http://rmfstream1.interia.pl:8000/rmf_hip_hop",
  "alias": "pl.rmfhiphop",
  "orbId": 1467
 },
 "RMF - Hot New": {
  "url": "http://rmfstream2.interia.pl:8000/rmf_hot_new",
  "alias": "pl.rmfhotnew",
  "orbId": 1512
 },
 "RMF - Kolędy": {
  "url": "http://195.150.20.5:8000/rmf_koledy",
  "alias": "pl.rmfkoledy",
  "orbId": 46993
 },
 "RMF - Latino": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino",
  "alias": "pl.rmflatino",
  "orbId": 47070
 },
 "RMF - Love": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_love",
  "alias": "pl.rmflove",
  "orbId": 1489
 },
 "RMF - Muzyka Klasyczna": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna",
  "alias": "pl.rmfmuzykaklasyczna",
  "orbId": 47071
 },
 "RMF - Niezapomniane Przeboje": {
  "url": "https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE",
  "alias": "pl.rmfniezapomnianemelodie",
  "orbId": 46995
 },
 "RMF - Piosenka Filmowa": {
  "url": "https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa",
  "alias": "pl.rmfpiosenkafilmowa",
  "orbId": 47063
 },
 "RMF - Piosenka Literacka": {
  "url": "https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka",
  "alias": "pl.rmfpiosenkaliteracka",
  "orbId": 47061
 },
 "RMF - Polska Prywatka": {
  "url": "https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka",
  "alias": "pl.rmfpolskaprywatka",
  "orbId": 46916
 },
 "RMF - Polski Rock": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_polski_rock",
  "alias": "pl.rmfpolskirock",
  "orbId": 1478
 },
 "RMF - Polskie Przeboje": {
  "url": "http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje",
  "alias": "pl.rmfpolskieprzeboje",
  "orbId": 1497
 },
 "RMF - PRL": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_prl",
  "alias": "pl.rmfprl",
  "orbId": 1484
 },
 "RMF - Relaks": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_relaks",
  "alias": "pl.rmfrelaks",
  "orbId": 46972
 },
 "RMF - Smooth Jazz": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_smooth_jazz",
  "alias": "pl.rmfsmoothjazz",
  "orbId": 1527
 },
 "RMF - Szanty": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty",
  "alias": "pl.rmfszanty",
  "orbId": 1475
 },
 "RMF - W Pracy": {
  "url": "https://rs6-krk2.rmfstream.pl/rmf_w_pracy",
  "alias": "pl.rmfwpracy",
  "orbId": 46971
 },
 "Radio Gra": {
  "url": "https://rs103-krk-cyfronet.rmfstream.pl/radio_gra",
  "alias": "pl.rmfgratorun",
  "orbId": 47064
 },
 "RMF - 80s Disco": {
  "url": "https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco",
  "alias": "pl.rmf80disco",
  "orbId": 1507
 },
 "RMF - Chillout": {
  "url": "https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout",
  "alias": "pl.rfmchillout",
  "orbId": 1513
 },
 "RMF - Party": {
  "url": "https://rs201-krk-cyfronet.rmfstream.pl/rmf_party",
  "alias": "pl.rfmparty",
  "orbId": 1495
 },
 "Radio Imperium": {
  "url": "https://stream.radioimperium.pl:8443/stream",
  "alias": "pl.imperium",
  "orbId": 98087
 },
 "Radio Alex": {
  "url": "https://srv0.streamradiowy.eu/radioalex?1797150692",
  "alias": "pl.alex1052",
  "orbId": 120255
 },
 "Radio Italo4You": {
  "url": "https://ssl-1.radiohost.pl:8018/stream",
  "alias": "pl.radioitalo4you",
  "orbId": 1557
 },
 "Radio Afera": {
  "url": "https://radio.afera.com.pl/afera128.mp3",
  "alias": "pl.radioafera",
  "orbId": 1546
 },
 "Polskie Radio PiK": {
  "url": "http://stream1.radiopik.pl:9004/;",
  "alias": "pl.radiopik1001",
  "orbId": 1458
 },
 "Radio Vanessa": {
  "url": "https://s1.slotex.pl:7358/;",
  "alias": "pl.radiovanessa1003",
  "orbId": 1425
 },
 "RMF - 36 lat RMF FM": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_20lat",
  "alias": "pl.25latrmffm",
  "orbId": 46988
 },
 "RMF - Sizeer FM": {
  "url": "https://rs201-krk-cyfronet.rmfstream.pl/sizeer_fm",
  "alias": "pl.rmfsizeerfm",
  "orbId": 46966
 },
 "RMF 2 Pop": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_2",
  "alias": "pl.rmf2pop",
  "orbId": 46973
 },
 "RMF 3 Pop-Rock": {
  "url": "https://rs203-krk-cyfronet.rmfstream.pl/rmf_3",
  "alias": "pl.rmf3",
  "orbId": 1486
 },
 "RMF 5 Łagodne przeboje": {
  "url": "https://rs101-krk-cyfronet.rmfstream.pl/rmf_5",
  "alias": "pl.rmf5",
  "orbId": 1488
 },
 "RMF 60s": {
  "url": "https://rs201-krk.rmfstream.pl/rmf_60s",
  "alias": "pl.rmf60s",
  "orbId": 1872
 },
 "RMF Alternatywa": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_alternatywa",
  "alias": "pl.rfmalternatywa",
  "orbId": 1503
 },
 "RMF Blues": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_blues",
  "alias": "pl.rmfblues",
  "orbId": 1500
 },
 "RMF Cafe": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_studencka_impreza",
  "alias": "pl.rmfstudenckaimpreza",
  "orbId": 46918
 },
 "RMF Dla dzieci": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_baby",
  "alias": "pl.audiobookdladzieci",
  "orbId": 46987
 },
 "RMF Klasyka polskiego hip hopu": {
  "url": "https://rs203-krk.rmfstream.pl/rmf_ziom",
  "alias": "pl.rmfpolskihiphop",
  "orbId": 47068
 },
 "RMF Muzyka filmowa": {
  "url": "https://rs102-krk.rmfstream.pl/rmf_muzyka_filmowa",
  "alias": "pl.rmfmuzykaflmowa",
  "orbId": 1510
 },
 "RMF Największe polskie przeboje": {
  "url": "https://rs103-krk.rmfstream.pl/npp_rmf_on",
  "alias": "pl.najwiekszepolskieprzeboje",
  "orbId": 46975
 },
 "RMF Pobudka": {
  "url": "https://rs201-krk.rmfstream.pl/rmf_pobudka",
  "alias": "pl.rmfpobudka",
  "orbId": 46985
 },
 "RMF Polski hip hop": {
  "url": "https://rs102-krk.rmfstream.pl/rmf_trend_sounds",
  "alias": "pl.rmftrendsounds",
  "orbId": 46986
 },
 "RMF Poplista": {
  "url": "https://rs202-krk.rmfstream.pl/rmf_poplista",
  "alias": "pl.rmfpoplista",
  "orbId": 1502
 },
 "RMF Przeboje lata 2026": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_top4",
  "alias": "pl.hitydekady2010",
  "orbId": 88929
 },
 "RMF Przebój roku 2025": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_przeboj_roku",
  "alias": "pl.przebjroku2019",
  "orbId": 88930
 },
 "RMF Rock": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_rock",
  "alias": "pl.rmfrock",
  "orbId": 1501
 },
 "RMF Rock progresywny": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_rock_progresywny",
  "alias": "pl.rfmrockprogresywny",
  "orbId": 1517
 },
 "RMF Słoneczne przeboje": {
  "url": "https://rs102-krk-cyfronet.rmfstream.pl/rmf_sloneczne_przeboje",
  "alias": "pl.rmfsloneczneprzeboje",
  "orbId": 1496
 },
 "RMF Styl": {
  "url": "https://rs202-krk-cyfronet.rmfstream.pl/rmf_styl",
  "alias": "pl.rmfstyl",
  "orbId": 1482
 },
 "RMF Świąteczne nowości 2026": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_top",
  "alias": "pl.fresh2020",
  "orbId": 88923
 },
 "RMF Święta": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_swieta",
  "alias": "pl.rfmswieta",
  "orbId": 1515
 },
 "RMF Top 30 święta": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_top_30_swieta",
  "alias": "pl.rmftop30swieta",
  "orbId": 46981
 },
 "RMF Viral": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_bravo",
  "alias": "pl.rfmbravo",
  "orbId": 1504
 },
 "RMF - Lista Przebojów Muzyki Filmowej RMF Classic": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_top3",
  "alias": "pl.maxxx2019",
  "orbId": 88921
 },
 "RMF Classic rock": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_classic_rock",
  "alias": "pl.rfmclassicrock",
  "orbId": 1514
 },
 "RMF Mainstage": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_club",
  "alias": "pl.rfmclub",
  "orbId": 1511
 },
 "RMF Top 2026 disco polo": {
  "url": "https://rs103-krk.rmfstream.pl/rmf_top2",
  "alias": "pl.2019discopolo",
  "orbId": 88927
 }
};
function orbRmfSource(s){const x=RMF_ORB_VERIFIED[s.name];return x&&x.url===s.url?{...x,type:'orb-rmf',id:'https://scraper.onlineradiobox.com/'+x.alias,station:s.name}:null}
function parseOrbRmf(x,j,now=Date.now()){
 if(j?.alias!==x.alias||j?.stationId!==x.orbId)return emptyMeta('ORB_ID_MISMATCH');
 if(typeof j.updated!=='number'||j.updated<=0||!freshAge(now/1000-j.updated,600))return emptyMeta('ORB_STALE');
 const title=cleanRds(j.title);
 if(!title||title.length>500||/\b(?:start|stop|continue|end)[ _-]+ad[ _-]+break\b|\b(?:jingle|reklama)\b|^RMF(?:\s|$)/i.test(title)||!title.includes(' - '))return emptyMeta('ORB_NO_TRACK');
 // A station-specific programme identifier is not a song title.
 if(x.alias==='pl.maxxx2019'&&x.orbId===88921&&x.station==='RMF - Lista Przebojów Muzyki Filmowej RMF Classic'){
  const parts=title.split(/\s+-\s+/);
  // The broadcaster sometimes sends the same internal selector on both sides.
  if(parts.length===2&&parts[0]===parts[1]&&/^[A-Za-z][A-Za-z0-9]{2,15}$/.test(parts[0])&&/\d/.test(parts[0]))return emptyMeta('ORB_TECHNICAL_CODE');
  if(parts.length===2&&((/^ZLPMF\d+$/i.test(parts[1])&&/^Lista Przebojów Muzyki Filmowej$/i.test(parts[0]))||(/^ZLPMF\d+$/i.test(parts[0])&&/^Lista Przebojów Muzyki Filmowej$/i.test(parts[1]))))return programmeMeta('Lista Przebojów Muzyki Filmowej');
 }
 // The raw title is verified against the actual ICY stream; ORB enrichment can abbreviate credits.
 return {title,reason:'OK_ORB_RMF'};
}
const MAXX_METADATA_URL='https://www.rmfmaxx.pl/js-data/get?s=other&callback=fdData';
function parseMaxx(j,now=Date.now()){
 if(!freshAge(localAge(j?.t,now),120))return emptyMeta('MAXX_STALE');
 const sets=arr(j?.datasets).filter(x=>Array.isArray(x)&&x[0]==='onair');
 if(sets.length!==1)return emptyMeta('MAXX_NO_TRACK');
 const rows=arr(sets[0][1]).filter(x=>x?.typ==='teraz');
 if(rows.length!==1)return emptyMeta('MAXX_NO_TRACK');
 const a=rows[0],artist=cleanRds(a.wykonawcy_prezentacja),title=cleanRds(a.tytul);
 if(artist.length>250||title.length>250||/^(?:RMF MAXX+|now playing|reklama|jingle)$/i.test(artist)||/^(?:RMF MAXX+|now playing|reklama|jingle)$/i.test(title))return emptyMeta('MAXX_NO_TRACK');
 return fullMeta(artist,title);
}
// Exact native-import station keys; official endpoint candidates inferred from stream IDs.
// Live browser verification is required before marking these channels as confirmed.
const NATIVE_IMPORT_RDS_CANDIDATES_091={"Chillizet online Warszawa":{"url":"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/chillizet.livx?audio=5","type":"euro","id":"zetchilli"},"Meloradio Poznań":{"url":"https://ml.cdn.eurozet.pl/mel-poz.mp3","type":"euro","id":"zetgold"},"Antyradio Katowice":{"url":"https://an.cdn.eurozet.pl/ant-kat.mp3","type":"euro","id":"antyradio"},"Radio ZET Dance":{"url":"https://playerservices.streamtheworld.com/api/livestream-redirect/ZET_DANCEAAC.aac","type":"euro","id":"zetdan_new"},"Chillizet Covers":{"url":"https://ch.cdn.eurozet.pl/CHICOV.mp3","type":"euro","id":"chicov_new"},"Chillizet Jazz":{"url":"http://chi.cdn.eurozet.pl/CHIJAZ.mp3","type":"euro","id":"chijaz_new"},"Chillizet Ladies":{"url":"https://ch.cdn.eurozet.pl/CHILAD.mp3","type":"euro","id":"chilad_new"},"Chillizet Soul":{"url":"https://ch.cdn.eurozet.pl/CHISOU.mp3","type":"euro","id":"chisou_new"},"Chillizet World Jazz":{"url":"https://ch.cdn.eurozet.pl/CHIWJZ.mp3","type":"euro","id":"chiwjz_new"},"Meloradio Fast Songs":{"url":"https://ml.cdn.eurozet.pl/MELFST.mp3","type":"euro","id":"melfst_new"},"Meloradio Hot Dance":{"url":"http://ml.cdn.eurozet.pl/MELHDN.mp3","type":"euro","id":"melhdn_new"},"Radio ZET 2000":{"url":"https://zt.cdn.eurozet.pl/ZET200.mp3","type":"euro","id":"zet200_new"},"Radio ZET 80":{"url":"https://zt.cdn.eurozet.pl/ZET080.mp3","type":"euro","id":"zet080_new"},"Radio ZET 90":{"url":"https://zt.cdn.eurozet.pl/ZET090.mp3","type":"euro","id":"zet090_new"},"Radio ZET Dla Dzieci":{"url":"https://zt.cdn.eurozet.pl/ZETKID.mp3","type":"euro","id":"zetkid_new"},"Radio ZET do biegania":{"url":"http://zt.cdn.eurozet.pl/ZETDBG.mp3","type":"euro","id":"zetdbg_new"},"Radio ZET Impreza":{"url":"https://zt.cdn.eurozet.pl/ZETPAR.mp3","type":"euro","id":"zetpar_new"},"Radio ZET Kolędy":{"url":"https://zt.cdn.eurozet.pl/ZETKOL.mp3","type":"euro","id":"zetkol_new"},"Radio ZET Latino":{"url":"https://ch.cdn.eurozet.pl/ZETLTN.mp3","type":"euro","id":"zetlat_new"},"Radio ZET Live":{"url":"https://zt.cdn.eurozet.pl/ZETLIV.mp3","type":"euro","id":"zetliv_new"},"Radio ZET Love":{"url":"https://zt.cdn.eurozet.pl/ZETLOV.mp3","type":"euro","id":"zetlov_new"},"Radio ZET na Rower":{"url":"https://zt.cdn.eurozet.pl/ZETNAR.mp3","type":"euro","id":"zetnar_new"},"Radio ZET na Święta":{"url":"https://zt.cdn.eurozet.pl/ZETSWI.mp3","type":"euro","id":"zetswi_new"},"Radio ZET Po Polsku":{"url":"https://zt.cdn.eurozet.pl/ZETPL1.mp3","type":"euro","id":"zetpl1_new"},"Radio ZET Pop Rock":{"url":"https://zt.cdn.eurozet.pl/ZETPRK.mp3","type":"euro","id":"zetprk_new"},"ESKA FITNESS":{"url":"https://waw.ic.smcdn.pl/6150-1.aac","type":"zpr","id":"6150"},"ESKA GORĄCA 100":{"url":"https://waw.ic.smcdn.pl/6120-1.aac","type":"zpr","id":"6120"},"ESKA GORĄCA 20":{"url":"https://waw.ic.smcdn.pl/6130-1.aac","type":"zpr","id":"6130"},"ESKA K-POP":{"url":"https://waw.ic.smcdn.pl/6310-1.aac","type":"zpr","id":"6310"},"ESKA LIVE REMIX":{"url":"https://waw.ic.smcdn.pl/6270-1.aac","type":"zpr","id":"6270"},"ESKA LOVE":{"url":"https://waw.ic.smcdn.pl/6280-1.aac","type":"zpr","id":"6280"},"ESKA TOY STORY Radio":{"url":"https://waw.ic.smcdn.pl/6300-1.aac","type":"zpr","id":"6300"},"ESKA TYLKO NOWE":{"url":"https://waw.ic.smcdn.pl/6050-1.aac","type":"zpr","id":"6050"},"ESKA Xmas":{"url":"https://waw.ic.smcdn.pl/6210-1.aac","type":"zpr","id":"6210"},"ESKA’00":{"url":"https://waw.ic.smcdn.pl/6160-1.aac","type":"zpr","id":"6160"},"ESKA’10":{"url":"https://waw.ic.smcdn.pl/6170-1.aac","type":"zpr","id":"6170"},"ESKA’20":{"url":"https://waw.ic.smcdn.pl/6240-1.aac","type":"zpr","id":"6240"},"ESKA2 Dla Dzieci":{"url":"https://waw.ic.smcdn.pl/6220-1.aac","type":"zpr","id":"6220"},"ESKA2 Gorąca polska 20":{"url":"https://waw.ic.smcdn.pl/6110-1.aac","type":"zpr","id":"6110"},"ESKA2 Polskie Na Czasie":{"url":"https://waw.ic.smcdn.pl/6230-1.aac","type":"zpr","id":"6230"},"ESKA2 Wehikuł czasu":{"url":"https://waw.ic.smcdn.pl/6320-1.aac","type":"zpr","id":"6320"},"Nowy Rock":{"url":"https://waw.ic.smcdn.pl/6060-1.aac","type":"zpr","id":"6060"},"Radio Super Express":{"url":"https://waw.ic.smcdn.pl/6260-1.aac","type":"zpr","id":"6260"},"Rocktoberfest":{"url":"https://waw.ic.smcdn.pl/6200-1.aac","type":"zpr","id":"6200"},"vibe fm":{"url":"https://waw.ic.smcdn.pl/6490-1.aac","type":"zpr","id":"6490"},"VOX Best Lista":{"url":"https://waw.ic.smcdn.pl/6100-1.aac","type":"zpr","id":"6100"},"VOX Dance":{"url":"https://waw.ic.smcdn.pl/6180-1.aac","type":"zpr","id":"6180"},"VOX DJ Mix":{"url":"https://waw.ic.smcdn.pl/6020-1.aac","type":"zpr","id":"6020"},"VOX FM Best lista 2025":{"url":"https://waw.ic.smcdn.pl/6080-1.aac","type":"zpr","id":"6080"},"VOX XMAS":{"url":"https://waw.ic.smcdn.pl/6330-1.aac","type":"zpr","id":"6330"},"Antyradio Zaraz Będzie Ciemno":{"url":"https://an.cdn.eurozet.pl/ANTPAR.mp3","type":"euro","id":"antpar_new"}};
const LUBUSKIE_105_STATUS='https://stream4.nadaje.com:10122/status-json.xsl';
const LUBUSKIE_105={
 'Radio Zachód':['http://stream02.zachod.pl:10113','rz-20kbps.aac'],
 'Radio Gorzów':['http://stream02.radiogorzow.pl:10115','rg-20kbps.aac'],
 'Radio Zielona Góra':['https://stream4.nadaje.com:10122/rzg-20kbps.aac','rzg-20kbps.aac']
};
function lubuskieSource105(s){
 const item=LUBUSKIE_105[s?.name],url=s?.url;
 return Array.isArray(item)&&(url===item[0]||url===new URL(item[1],LUBUSKIE_105_STATUS).href)?item[1]:null;
}
function parseLubuskie105(j,mount){
 const raw=j?.icestats?.source,rows=Array.isArray(raw)?raw:raw?[raw]:[];
 const matching=rows.filter(v=>{
  if(typeof v?.mount==='string')return v.mount==='/'+mount;
  try{return new URL(v?.listenurl).pathname==='/'+mount}catch{return false}
 });
 if(matching.length!==1)return emptyMeta('ICECAST_MOUNT_MISMATCH');
 const title=cleanRds(matching[0].title);
 const parts=title.split(/\s+[-–—]\s+/);
 const plain=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l');
 if(parts.length<2||parts.some(x=>/^(?:radio\s+(?:zachod|gorzow|zielona gora)(?:\s.*)?|\d{1,2}:\d{2}(?::\d{2})?|jingle|reklama)$/i.test(plain(x))))return emptyMeta('ICECAST_NO_TRACK');
 return fullMeta(parts[0],parts.slice(1).join(' – '));
}
function parseScopedWorker105(j,id,now=Date.now()){
 const age=(now-Date.parse(j?.checkedAt))/1000,left=j?.remainingSeconds,title=cleanRds(j?.title);
 const opole=id==='opole',kind=j?.kind;
 if(j?.ok!==true||j.id!==id||j.station!==(opole?'Radio Opole':'RMF #'+id.slice(3))||!title||!Number.isFinite(age)||age< -10||age>30||
    j.freshness!=='timestamp-validated'||!Number.isFinite(left)||left<=0||left>7230||
    (opole?(kind==='track'?j.source!=='opole-official-xml':kind!=='programme'||j.source!=='opole-official-programme'):kind!=='track'||j.source!=='rmf-official'))
  return emptyMeta('SCOPED_WORKER_UNVERIFIED');
 const expiresAt=now+(left-Math.max(age,0))*1000;
 if(expiresAt<=now)return emptyMeta('SCOPED_WORKER_EXPIRED');
 return {...(kind==='programme'?programmeMeta(title):{title,reason:'OK_SCOPED_WORKER'}),kind,expiresAt,source:WORKER_RDS_082_BASE+id};
}
const scopedCache105=new Map();
const REGIONAL_TRACK_108={
 'Radio Opole 2 Kultura':['http://193.47.151.4:8060/1','opolekultura','opolekultura-official-xml'],
 'Radio Łódź':['http://217.113.224.171:80/RadioLodz-1-HQ.aac','lodz','lodz-official-live'],
 'Radio Łódź Nad Wartą':['http://217.113.224.171:80/RadioLodz-NW-HQ.aac','lodzwarta','lodz-official-live'],
 'OFF Radio Kraków':['http://stream2.nadaje.com:13332/offradiokrakow','offkrakow','offkrakow-official-playlist'],
 'Radio Wrocław':['http://stream4.nadaje.com:9240/prw','wroclaw','wroclaw-official-playlist']
};
const PRK_WEEK_108={
 'Radio Koszalin':['https://stream6.nadaje.com:8503/',27785463,27785461,27785458,27785446,27785444,27785442,27785441],
 'Radio Słupsk':['https://stream4.nadaje.com:10335/',28100128,28100132,28100135,28100138,28100142,28100144,28100148],
 'Studio Kołobrzeg':['https://stream3.nadaje.com:8079/',66390181,66447858,66447850,66447862,66390221,66447878,66447868]
};
function prkSource108(s){const row=Object.hasOwn(PRK_WEEK_108,s?.name)?PRK_WEEK_108[s.name]:null;return row?.[0]===s?.url?row:null;}
function prkSlots108(j,id){
 if(Number(j?.query_params?.parent_id)!==id||!Array.isArray(j?.items)||j.items.length>100)return [];
 const minute=v=>v==='24:00'?1440:localMinute(v);
 return j.items.flatMap(x=>{
  if(x?.type!=='epg_item'||x.status!=='published')return [];
  const start=minute(x.broadcast_start_time),stop=minute(x.broadcast_end_time),end=stop===0&&start>0?1440:stop,title=cleanRds(x.title);
  return start!==null&&end!==null&&end>start&&title?[{start,end,title}]:[];
 });
}
const prkCache108=new Map();
async function fetchPrk108(x,controller){
 const now=Date.now(),date=uradioDay(now),c=warsawTime(now),id=prkSource108(x)?.[c.day+1];
 if(!id)return emptyMeta('PRK_STATION');
 const url=x.id+'?parent_id='+id+'&type=epg_item&direct=true&copy=true&count=-1&order=start_date,1';
 let state=prkCache108.get(id);
 if(state?.date!==date||(!state.slots.length&&now-state.at>300000)){
  const slots=prkSlots108(JSON.parse(await fetchBroadcasterText(url,controller,196608)),id);
  state={date,at:now,slots};prkCache108.set(id,state);
 }
 const rows=state.slots.filter(r=>r.start<=c.minute&&c.minute<r.end),titles=[...new Set(rows.map(r=>r.title))];
 return titles.length===1?{...programmeMeta(titles[0]),source:url,expiresAt:now+((Math.min(...rows.map(r=>r.end))-c.minute)*60-c.sec)*1000}:emptyMeta('PRK_NO_SLOT');
}
function parseRegionalTrack108(x,j,now=Date.now()){
 const age=(now-Date.parse(j?.checkedAt))/1000,left=j?.remainingSeconds;
 if(x.worker==='wroclaw'&&j?.ok===true&&j.id===x.worker&&j.station===x.station&&j.source==='wroclaw-official-schedule'&&j.kind==='programme'&&freshAge(age,45)&&Number.isFinite(left)&&left>age&&left<=86400){
  const title=cleanRds(j.title);if(!title||rdsNoise(title,{name:x.station,url:x.url}))return emptyMeta('WORKER_NO_TITLE_OR_LABEL');
  return {title,kind:'programme',reason:'OK_PROGRAMME',source:x.id,expiresAt:now+Math.min(45000,(left-age)*1000)};
 }
 if(j?.ok!==true||j.id!==x.worker||j.station!==x.station||j.source!==x.source||j.kind!=='track'||!freshAge(age,45)||!Number.isFinite(left)||left<=age||left>7200||
    j.freshness!==(x.worker==='offkrakow'?'unverified':'timestamp-validated'))return emptyMeta('REGIONAL_TRACK_NOT_CURRENT');
 const track=combinedMeta(j.title);
 return track.title?{...track,kind:'track',source:x.id,expiresAt:now+Math.min(45000,(left-age)*1000)}:track;
}
function broadcasterSource(s){
 const prk=prkSource108(s);if(prk)return {type:'prk-week-108',id:'https://api.prk24.pl/shared/listing.php',name:s.name,station:s.name,url:s.url};
 const regional=Object.hasOwn(REGIONAL_TRACK_108,s.name)?REGIONAL_TRACK_108[s.name]:null;
 if(regional?.[0]===s.url)return {type:'regional-track-108',id:WORKER_RDS_082_BASE+regional[1],worker:regional[1],source:regional[2],station:s.name,url:s.url};

 if(s.name==='Radio Kołobrzeg'&&s.url==='https://pallas.tkk.pl:8001/stream')return {type:'kolobrzeg-played-108',id:'https://www.radiokolobrzeg.pl/wp-json/rk/v1/played',station:s.name,url:s.url};
 if(s.name==='Radio Szczecin Extra'&&s.url==='https://stream3.nadaje.com:8201/szczecinextra')return {type:'icecast-exact-108',id:'https://stream3.nadaje.com:8201/status-json.xsl',mount:'/szczecinextra',station:s.name,url:s.url};
 if(s.name==='Radio Szczecin'&&s.url==='https://stream4.nadaje.com:11987/prs')return {type:'icecast-exact-108',id:'https://stream4.nadaje.com:11987/status-json.xsl',mount:'/prs',station:s.name,url:s.url};
 if(s.name==='Radio Białystok'&&['https://stream3.nadaje.com:8075/radiobialystok','https://stream4.nadaje.com:15477/radiobialystok'].includes(s.url))return {type:'bialystok-icecast-108',id:new URL('/status-json.xsl',s.url).href,station:s.name,url:s.url};
 if(s.name==='Radio Rzeszów'&&s.url==='https://streaming.g-news.pl:8040/rzeszow')return {type:'rzeszow-icecast-108',id:'https://streaming.g-news.pl:8040/status-json.xsl',station:s.name,url:s.url};
 if(s.name==='Radio Super Express'&&s.url==='https://waw.ic.smcdn.pl/6260-1.aac')return {type:'zpr-hls-108',id:'https://liveradio.timesa.pl/6260-1-noad.aac/chunklist.m3u8',station:s.name,url:s.url};
 const lub=lubuskieSource105(s);if(lub)return {type:'lubuskie-105',id:LUBUSKIE_105_STATUS,mount:lub,station:s.name,url:s.url};
 if(s.name==='Radio Opole'&&s.url==='https://audio.radio.opole.pl/ro1aac')return {type:'scoped-worker-105',id:'opole',station:s.name,url:s.url};
 const regionalId=workerId082(s);if(REGIONAL_WORKER_091_IDS.has(regionalId))return {type:'regional-worker-091',id:WORKER_RDS_082_BASE+regionalId,station:s.name,url:s.url};
 if(s.name==='RMF - Maxxx'&&s.url==='https://rs103-krk.rmfstream.pl/rmf_maxxx')return {type:'maxx',id:MAXX_METADATA_URL,station:s.name,url:s.url};
 const orb=orbRmfSource(s);if(orb)return orb;
 const x=BROADCASTER_SOURCES[s.name];if(x&&x.url===s.url)return {...x,station:s.name};
 const imported=NATIVE_IMPORT_RDS_CANDIDATES_091[s.name];if(imported&&imported.url===s.url)return {...imported,station:s.name};
 if(['RMF - Vibe','RMF - Polska Prywatka','RMF - Game Music'].includes(s.name))return null;
 try{const u=new URL(s.url),host=u.hostname.toLowerCase();if(!(/(?:^|\.)rmfstream\.pl$/.test(host)||['rmfstream1.interia.pl','rmfstream2.interia.pl'].includes(host))||!(/^RMF/i.test(s.name)||s.name==='Radio Gra'))return null;
 const mount=u.pathname.replace(/^\/+|\/+$/g,'').toLowerCase(),id=Object.hasOwn(BROADCASTER_RMF_MOUNTS,mount)?BROADCASTER_RMF_MOUNTS[mount]:null;
 if(id==='253'&&s.name==='RMF Classic Klasyka z werwą'||id==='254'&&s.name==='RMF Classic Tarantino'||id==='255'&&s.name==='RMF Classic Czas skupienia')return {url:s.url,type:'scoped-worker-105',id:'rmf'+id,station:s.name};
 return id?{url:s.url,type:'rmf',id,station:s.name}:null;}catch{return null}
}
const noMetadata=s=>NO_METADATA_STATIONS.has(s.name)||(s.name==='RMF MAXX Poznań'&&s.url==='https://rs103-krk.rmfstream.pl/rmf_maxxx_poz')||(s.name==='RMF - RADIO RMF24'&&s.url==='https://rs103-krk.rmfstream.pl/rmf_24')||(s.name==='RMF24 WROCŁAW'&&s.url==='https://rs103-krk.rmfstream.pl/rmf_24_wroc')||(s.name==='Українське радіо'&&s.url==='https://stream85.polskieradio.pl/radio_ukraina/ukraina.stream/playlist.m3u8');
const officialOnly=x=>x&&x.type!=='jard';
const emptyMeta=reason=>({title:'',reason:reason||'BROADCASTER_NO_TRACK'});
// Observed RMF automation IDs, not normal artist or song names.
function rmfTechnical103(a,b){const x=cleanRds(a),y=cleanRds(b);return [x,y].some(v=>/^k[A-Z]{3}\d{2}[A-Z]$/i.test(v))||x.toLowerCase()===y.toLowerCase()&&/^[a-z0-9]{5,16}$/i.test(x)&&/\d/.test(x);}
function fullMeta(a,b){
 a=cleanRds(a);b=cleanRds(b);
 const bad=x=>!x||/^(?:null|no name|unknown|ad|reklama|jingle)$/i.test(x)||/^radio\s+kolor\s+103\s+fm$/i.test(x);
 return bad(a)||bad(b)?emptyMeta():{title:a+' – '+b,reason:'OK_BROADCASTER'};
}
function combinedMeta(t){
 t=cleanRds(t);const p=t.split(/\s+[-–—]\s+/,2);
 return p.length===2&&p.every(Boolean)?{title:t,reason:'OK_BROADCASTER'}:emptyMeta();
}
function programmeMeta(a,b=''){
 const title=[...new Set([cleanRds(a),cleanRds(b)].filter(Boolean))].join(' — ');
 return title?{title,kind:'programme',reason:'OK_PROGRAM'}:emptyMeta('PROGRAM_NO_CURRENT');
}
function durationSec(v){
 const a=String(v??'').split(':').map(Number);
 const d=a.length===1?a[0]:a.length===2?a[0]*60+a[1]:a.length===3?a[0]*3600+a[1]*60+a[2]:NaN;
 return Number.isFinite(d)&&d>0&&d<=7200?d:null;
}
function freshAge(age,limit){return Number.isFinite(age)&&age>=-10&&age<=limit}
const epochNow=()=>Date.now()/1000;
const localAge=(v,now=Date.now())=>(eurozetWarsawClock(now)-eurozetLocalMillis(String(v??'').replace('T',' ').replace(/\.\d+$/,'')))/1000;
function localMinute(v){const m=String(v??'').match(/^(\d{1,2})[:.](\d{2})$/);if(!m)return null;const t=+m[1]*60 + +m[2];return +m[2]<60&&t<=1440?t:null}
function warsawTime(now=Date.now()){
 const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now));
 const get=k=>p.find(x=>x.type===k)?.value;
 return {minute:+get('hour')*60 + +get('minute'),sec:+get('second'),day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(get('weekday'))};
}
function clockAge(v,now=Date.now()){
 const t=localMinute(v),c=warsawTime(now);
 if(t===null)return NaN;let delta=(c.minute-t)*60+c.sec;if(delta< -10)delta+=86400;return delta;
}
function activeSlot(a,b,n=warsawTime().minute){return a!==null&&b!==null&&(a<b?n>=a&&n<b:a>b&&(n>=a||n<b))}
function timeRange(a,b){return activeSlot(localMinute(a),localMinute(b))}
const htmlDoc=t=>new DOMParser().parseFromString(t,'text/html');
const txt=(d,sel)=>cleanRds(d.querySelector(sel)?.textContent);
const arr=x=>Array.isArray(x)?x:[];
const polishDays=['poniedziałek','wtorek','środa','czwartek','piątek','sobota','niedziela'];
const polishSlugs=['poniedzialek','wtorek','sroda','czwartek','piatek','sobota','niedziela'];
function inferredSlot(rows,n=warsawTime().minute){
 const a=rows.filter(x=>x.start!==null&&x.title).sort((a,b)=>a.start-b.start);
 const found=a.findLast((x,i)=>activeSlot(x.start,x.end??a[i+1]?.start??null,n));
 return found?programmeMeta(found.title):emptyMeta('PROGRAM_NO_CURRENT');
}
function rangeRow(t){
 const m=String(t).match(/^\s*(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})\s*[-–—:]?\s*(.+)$/);
 return m?{start:localMinute(m[1]),end:localMinute(m[2]),title:cleanRds(m[3])}:null;
}
function dayScheduleLines(node){return Array.from(node.querySelectorAll('p')).flatMap(p=>p.innerHTML.replace(/<br\s*\/?>/gi,'\n').split('\n').map(s=>cleanRds(htmlDoc(s).body.textContent)))}
function callbackData(raw,callback){
 if(raw.trim().startsWith('{'))return JSON.parse(raw);
 const prefix=callback+'(';
 const t=raw.trim().replace(/;\s*$/,'').trim();
 if(!t.startsWith(prefix)||!t.endsWith(')'))throw Error('BAD_JSONP');
 return JSON.parse(t.slice(prefix.length,-1));
}
function sandboxJsonp(url,callback,signal){
 // JSONP only from fixed broadcaster domains, in an opaque sandbox.
 const u=new URL(url);
 const maxx=u.href===MAXX_METADATA_URL&&callback==='fdData';
 if(!maxx&&(!['www.revma.com','rds.eurozet.pl'].includes(u.hostname)||u.protocol!=='https:'||!['amiganRds','rdsData'].includes(callback)))return Promise.resolve(null);
 const scriptSource='https://'+u.hostname+(maxx?'/js-data/get':'');
 return new Promise(resolve=>{
  if(signal.aborted){resolve(null);return}
  const frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
  let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);window.removeEventListener('message',onMessage);signal.removeEventListener('abort',cancel);frame.remove();resolve(v)};
  const cancel=()=>finish(null);
  const onMessage=e=>{if(e.source===frame.contentWindow&&e.origin==='null'&&e.data?.type==='amigan-broadcaster-152')finish(e.data.payload)};
  const timer=setTimeout(cancel,4000);
  window.addEventListener('message',onMessage);signal.addEventListener('abort',cancel,{once:true});
  const escaped=u.href.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
  frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' '+scriptSource+'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><script>window.'+callback+'=function(x){parent.postMessage({type:"amigan-broadcaster-152",payload:x},"*")};</script><script src="'+escaped+'"></script>';
  document.body.append(frame);
 });
}
async function fetchBroadcasterText(url,controller,limit=3000000,encoding='utf-8'){
 const trace=controller.rdsTrace;
 trace?.(url,'REQUEST','');
 try{const r=await boundedMetadataText(url,controller,limit,encoding);if(r.text===undefined)throw Error(r.reason||'NETWORK');trace?.(url,'RESPONSE','chars='+r.text.length);return r.text;}
 catch(e){trace?.(url,'ERROR',String(e.message||e).slice(0,150));throw e;}
}
async function readJsonp(url,callback,controller){
 try{return callbackData(await fetchBroadcasterText(url,controller,131072),callback)}catch(e){
  if(controller.signal.aborted)throw e;
  const j=await sandboxJsonp(url,callback,controller.signal);if(!j||typeof j!=='object')throw e;return j;
 }
}
async function prSignalR(id,controller){
 const base='https://hubs.polskieradio.pl/music/currentTrack';
 const res=await fetch(base+'/negotiate?negotiateVersion=1',{method:'POST',credentials:'omit',cache:'no-store',signal:controller.signal});
 if(!res.ok)throw Error('SIGNALR_NEGOTIATE_HTTP_'+res.status);
 const j=await res.json(),token=j.connectionToken||j.connectionId;
 if(!token)throw Error('SIGNALR_NO_TOKEN');
 return new Promise(resolve=>{
  if(controller.signal.aborted){resolve(emptyMeta('CANCELLED'));return}
  const ws=new WebSocket('wss://hubs.polskieradio.pl/music/currentTrack?id='+encodeURIComponent(token));let connected=false,done=false;
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);controller.signal.removeEventListener('abort',cancel);try{ws.close()}catch{}resolve(v)};
  const cancel=()=>finish(emptyMeta('SIGNALR_TIMEOUT')),timer=setTimeout(cancel,6500);
  controller.signal.addEventListener('abort',cancel,{once:true});
  ws.onopen=()=>ws.send(JSON.stringify({protocol:'json',version:1})+'\x1e');
  ws.onmessage=e=>{if(typeof e.data!=='string')return;for(const frame of e.data.split('\x1e').filter(Boolean)){let x;try{x=JSON.parse(frame)}catch{continue}
   if(!connected&&x.type===undefined){if(x.error){finish(emptyMeta('SIGNALR_HANDSHAKE'));return}connected=true;ws.send(JSON.stringify({arguments:[id],invocationId:'0',streamIds:[],target:'Connect',type:1})+'\x1e')}
   else if(x.type===1&&x.target==='ReceiveCurrentTrack'){const t=x.arguments?.[0];finish(fullMeta(t?.artist,t?.title));return}
   else if(x.type===7){finish(emptyMeta('SIGNALR_CLOSED'));return}
  }};
  ws.onerror=()=>finish(emptyMeta('SIGNALR_NETWORK'));ws.onclose=()=>finish(emptyMeta('SIGNALR_CLOSED'));
 });
}
function uradioDay(now=Date.now()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
 const get=k=>p.find(x=>x.type===k)?.value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
function parseUradio(j,now=Date.now()){
 const a=arr(j?.songs).filter(v=>v&&typeof v.time==='number'&&Number.isFinite(v.time)).sort((a,b)=>b.time-a.time)[0];
 if(!a)return emptyMeta('URADIO_NO_ENTRY');
 const duration=durationSec(a.duration);
 if(!freshAge(now/1000-a.time,duration&&duration<=600?Math.min(duration+45,645):480))return emptyMeta('URADIO_STALE');
 const artist=cleanRds(a.artist),song=cleanRds(a.song);
 if(!artist||!song||/^(?:\d+|jingiel|jingle|reklam[ay]|moonsfera|unknown)$/i.test(artist)||/^(?:\d+|jingiel|jingle|reklam[ay]|portal\s*\d*)$/i.test(song))return emptyMeta('URADIO_NO_TRACK');
 return fullMeta(artist,song);
}
function parseGniezno(j){
 if(j?.servertitle!=='Radio Gniezno'||j.streamstatus!==1||j.streampath!=='/')return emptyMeta('SHOUTCAST_ID_OR_OFFLINE');
 const title=cleanRds(j.songtitle).replace(/^TERAZ\s+GRAMY\s*:?\s*/i,'');
 if(!title||/^(?:Radio Gniezno|reklam[ay]|jingle|jingiel)$/i.test(title))return emptyMeta('SHOUTCAST_NO_TRACK');
 return combinedMeta(title);
}
function parseBroadcaster(x,j,now=Date.now()){
 const epoch=now/1000;
 switch(x.type){
 case 'orb-rmf':return parseOrbRmf(x,j,now);
 case 'uradio':return parseUradio(j,now);
 case 'hit-orb':return j?.alias==='pl.radiohit1076'&&Number(j.stationId)===46153&&freshAge(epoch-Number(j.updated),120)?fullMeta(j.iArtist,j.iName):emptyMeta('HIT_ORB_STALE_OR_ID');
 case 'rdc-json':{const v=j?.live_scheduling_current;const t=cleanRds(v?.time).match(/\d{1,2}:\d{2}/g)||[];return t.length===2&&timeRange(t[0],t[1])?programmeMeta(v.title,cleanRds(String(v.autors||'').replace(/<[^>]*>/g,' '))):emptyMeta('RDC_NO_CURRENT');}
 case 'gniezno-shoutcast':return parseGniezno(j);
 case 'maxx':return parseMaxx(j,now);
 case 'weekend':return parseWeekendMusic(j);
 case 'zpr':{const title=parseZprMusic(j);return title?{title,reason:'OK_BROADCASTER'}:emptyMeta()}
 case 'rmf':{const a=arr(j).find(r=>+r.order===0);if(!a)return emptyMeta('RMF_NO_CURRENT');if(!freshAge(epoch-Number(a.timestamp),(durationSec(a.lenght)||300)+30))return emptyMeta('RMF_STALE_OR_FUTURE');if(rmfTechnical103(a.author,a.title))return emptyMeta('RMF_TECHNICAL_CODE');const r=fullMeta(a.author,a.title);return r.title?r:emptyMeta('RMF_EMPTY_TRACK')}
 case 'euro':{const a=j?.now;if(!a)return emptyMeta();const start=eurozetLocalMillis(a.startDate),end=eurozetLocalMillis(a.endDate);const max=Number.isFinite(end)&&end>start?Math.min((end-start)/1000,7200):(durationSec(a.duration)<=600?durationSec(a.duration):null)||300;const clean=v=>cleanRds(v).replace(/\s*(?:\[AC\]|\[C\]|\(AC\))\s*$/i,'');
 return freshAge(localAge(a.startDate,now),max+30)?fullMeta(clean(a.artist).replaceAll('_',' '),clean(a.title)):emptyMeta()}
 case 'tuba':{const a=arr(j)[0];return fullMeta(a?.artist_name,a?.song_title)}
 case 'revma':return x.station==='Radio Nowy Świat'&&cleanRds(j?.artist).toLowerCase()===x.station.toLowerCase()?programmeMeta(j.title):x.station==='Yanosik 80'?fullMeta(j?.title,j?.artist):fullMeta(j?.artist,j?.title);
 case 'leliwa':{const a=j?.now_playing;return j?.is_online===true&&j.station?.shortcode==='leliwa'&&freshAge(epoch-Number(a?.played_at),(durationSec(a?.duration)||570)+30)?fullMeta(a.song?.artist,a.song?.title):emptyMeta()}
 case 'ram':return freshAge(clockAge(j?.date_time,now),600)?fullMeta(j.author,j.title):emptyMeta();
 case 'mc':case 'poznan':{const a=j?.data?.now;return freshAge(epoch-Number(a?.ts),600)?fullMeta(a.who,a.what):emptyMeta()}
 case 'jard-official':return parseJardOfficial083(j,now);
 case 'muzyczne-orb-083':return parseMuzyczneOrb081(j,now);
 case 'jard':{const a=j?.now_playing;return freshAge(clockAge(a?.time,now),600)?fullMeta(a.artist,a.track):emptyMeta()}
 case '357':{const song=parseRadio357Music(j,now);if(song.title)return song;return freshAge(localAge(j?._||j?.t,now),180)&&j?.p&&(!Number.isFinite(Number(j.p.d))||!Number.isFinite(Number(j.p.p))||(Number(j.p.p)>=0&&Number(j.p.p)<=Number(j.p.d)))?programmeMeta(j.p.n,j.p.a):emptyMeta();}
 case 'kolor':{const a=j?.now;return a&&!a.dont_log&&!a.is_jingle&&freshAge(localAge(j.updated,now),600)?fullMeta(a.artist,a.title):emptyMeta()}
 case 'plus':return timeRange(j?.hour_start,j?.hour_end)?programmeMeta(j.name,j.host):emptyMeta();
 case 'krakow':return j?.stale===false?fullMeta(j.current?.artist,j.current?.song):emptyMeta();
 case 'folk':{const a=arr(j?.items).filter(i=>+i.type===2);if(a.length!==1)return emptyMeta();const d=durationSec(a[0].duration?.replace(/Z$/,''));return d&&freshAge(localAge(a[0].startDateTime,now),d+15)&&freshAge(localAge(j.generationTime,now),d+30)?fullMeta(a[0].performer,a[0].title):emptyMeta()}
 default:return emptyMeta();
 }
}
// Independent, station-specific fallback requests. Never substitute another station.
const WORKER_RDS_082_BASE='https://amiganradio-rds.amigatomek.workers.dev/rds/';
const WORKER_RDS_082_STATIONS=[
 ['Radio Kraków','https://stream3.nadaje.com:9117/radiokrakow','krakow'],
 ['Muzyczne Radio','https://stream.rcs.revma.com/umvz3dg5072vv','muzyczne'],
 ['Radio Jard','http://online.jard.pl:8744/jard1','jard'],
 ['Folk Radio','https://streaming.g-news.pl:8030/fr1','folk'],
 ['Radio Centrum','http://shot4.inten.pl:8888/rcfm.mp3','centrum'],
 ['Nasze Radio','https://online.nasze.fm:8443/stream','nasze'],
 ['Radio Parada','https://stream4.nadaje.com:15275/live','parada'],
 ["Radio Wnet","http://audio.radiownet.pl:8000/stream","wnet"],
 ["Radio dla Ciebie - RDC","https://stream2.nadaje.com:11141/rdc","rdc"],
 ["Wasze Radio FM","https://sluchaj.link:5443/wasze","wasze"],
 ["Radio 7","https://stream.radio7.pl:443/radio7.mp3","radioseven"],
 ["Radio Park FM","https://sluchaj2.radiopark.biz.pl:8443/stream","park"],
 ["Radio Warta","https://s1.slotex.pl:7446/;","warta"],
 ["Pop Radio","https://sluchaj.link:5443/popradio","pop"],
 ["Radio Hit","https://mpc.my-control-panel.eu/stream/radiohit","hit"],
 ["Radio Oko","http://stream3.nadaje.com:8028/radiooko","oko"],
 ["Radio Bayer FM","https://streaming.radio5.com.pl:8888/bayerfm","bayer"],
 ["Radio Katowice","https://stream4.nadaje.com:9213/radiokatowice","katowice"],
 ["Radio Kraków Kultura","https://stream4.nadaje.com:9777/RKKultura","rkk"],
 ["Radio Rzeszów","https://streaming.g-news.pl:8040/rzeszow","rzeszow"],
 ["Radio Olsztyn","https://rostr1.radioolsztyn.pl:8443/RO","olsztyn"],
 ["Radio Gdańsk","http://stream.task.gda.pl:8000/rg1","gdansk"],
 ["Radio Gdańsk Regiony","http://stream.task.gda.pl:8000/rg4","gdanskregiony"],
 ["Radio Poland","http://mp3.polskieradio.pl:8908/;","prwest"],
 ["Polskie Radio Dla Zagranicy","http://stream3.polskieradio.pl:8914/;","preast"],
 ["Polskie Radio 24","http://mp3.polskieradio.pl:8080/;","prnews"],
 ["Polskie Radio Dzieciom","http://stream3.polskieradio.pl:8916/;","prkids"],
 ["Radio Wrocław Kultura","http://stream4.nadaje.com:9230/rwkultura","wroclawkultura"]
];
const REGIONAL_WORKER_091_IDS=new Set(["katowice","rkk","rzeszow","olsztyn","gdansk","gdanskregiony","prwest","preast","prnews","prkids","wroclawkultura"]);
function workerStation091(s,id){return id==='prwest'?'Polskie Radio dla Zagranicy – Zachód':id==='preast'?'Polskie Radio dla Zagranicy – Wschód':s.name;}
function workerId082(s){return WORKER_RDS_082_STATIONS.find(x=>x[0]===s?.name&&x[1]===s?.url)?.[2]||null;}
// BEGIN DAILY SCHEDULE 087
// Official daily snapshots; station and source are verified against the exact route.
const DAILY_SCHEDULE_087_IDS=new Set(['katowice','wnet','park','warta','pop','hit','oko','bayer','wasze','rkk','gdansk','gdanskregiony','prwest','preast','prnews','prkids','wroclawkultura']);
const DAILY_SCHEDULE_087_BASE='https://amiganradio-rds.amigatomek.workers.dev/schedule/';
let dailySchedule087=read('dailySchedule087',{});
if(!dailySchedule087||typeof dailySchedule087!=='object'||Array.isArray(dailySchedule087))dailySchedule087={};
const dailyRetry087=new Map();
function scheduleSnapshot087(s,id,j,now=Date.now()){
 const date=uradioDay(now),day=warsawTime(now).day,checked=Date.parse(j?.checkedAt);
 if(j?.ok!==true||j.kind!=='schedule'||j.id!==id||j.station!==workerStation091(s,id)||!(j.source===id+'-schedule'||id==='rkk'&&j.source==='rkk-official-schedule'||['prwest','preast','prnews','prkids'].includes(id)&&j.source==='pr-official-schedule')||j.date!==date||j.day!==day||!Number.isFinite(checked)||checked>now+60000||!Array.isArray(j.slots)||j.slots.length>250)return null;
 let end=0;const slots=[];
 for(const slot of j.slots){
  const title=cleanRds(slot?.title);
  if(!Number.isInteger(slot?.start)||!Number.isInteger(slot?.end)||slot.start<end||slot.start>=slot.end||slot.end>1440||!title||rdsNoise(title,s))return null;
  slots.push({start:slot.start,end:slot.end,title,approximate:slot.approximate===true});end=slot.end;
 }
 return {id,station:s.name,date,day,source:j.source,checkedAt:j.checkedAt,slots};
}
function scheduleLocal087(snapshot,minute){return snapshot?.slots?.find(x=>minute>=x.start&&minute<x.end)||null;}
function scheduleStored087(s,id,now=Date.now()){
 const day=warsawTime(now).day,date=uradioDay(now),v=dailySchedule087[id+':'+day];
 if(v?.id!==id||v.station!==s.name||!(v.source===id+'-schedule'||id==='rkk'&&v.source==='rkk-official-schedule'||['prwest','preast','prnews','prkids'].includes(id)&&v.source==='pr-official-schedule')||!Array.isArray(v.slots))return null;
 const age=(Date.parse(date+'T00:00:00Z')-Date.parse(v.date+'T00:00:00Z'))/86400000;
 if(!Number.isInteger(age)||age<0||age>14||v.day!==day||(REGIONAL_WORKER_091_IDS.has(id)&&age!==0))return null;
 return {...v,stale:age>0};
}
async function fetchDailySchedule087(r,id,controller){
 const s=r.station,url=DAILY_SCHEDULE_087_BASE+id,date=uradioDay(),key=id+':'+date;
 const trace=(result,detail='')=>{if(rdsSession===r)logAttempt(s,url,r.cors,r.attempt,r.started,result,detail);};
 let snapshot=scheduleStored087(s,id);
 if(!snapshot||snapshot.stale){
  if(Date.now()>=(dailyRetry087.get(key)||0)){
   trace('RDS_SCHEDULE_FETCH',date);
   const timer=setTimeout(()=>controller.abort(),9000);
   try{
    const reply=await boundedMetadataText(url,controller,65536);
    if(reply.text===undefined)throw Error(reply.reason||'NETWORK');
    const data=JSON.parse(reply.text),parsed=scheduleSnapshot087(s,id,data);
    if(!parsed)throw Error(data.reason||'INVALID_SCHEDULE');
    snapshot=parsed;dailySchedule087={...dailySchedule087,[id+':'+parsed.day]:parsed};write('dailySchedule087',dailySchedule087);dailyRetry087.delete(key);
    trace('RDS_SCHEDULE_READY',JSON.stringify({date:parsed.date,source:parsed.source,slotCount:parsed.slots.length,checkedAt:parsed.checkedAt}));
   }catch(e){if(rdsSession===r){dailyRetry087.set(key,Date.now()+900000);trace('RDS_SCHEDULE_REFRESH_FAILED',String(e.message||e).slice(0,120));}}
   finally{clearTimeout(timer);}
  }
 }
 if(!snapshot){trace('RDS_SCHEDULE_UNAVAILABLE','No validated schedule');return emptyMeta('SCHEDULE_UNAVAILABLE');}
 trace('RDS_SCHEDULE_CACHE',JSON.stringify({date:snapshot.date,source:snapshot.source,slotCount:snapshot.slots.length,checkedAt:snapshot.checkedAt,stale:!!snapshot.stale}));
 const slot=scheduleLocal087(snapshot,warsawTime().minute);
 if(!slot){trace('RDS_SCHEDULE_GAP','No current slot in validated '+snapshot.date+' schedule');return emptyMeta('SCHEDULE_GAP');}
 return {...programmeMeta(slot.title),source:url,approximate:slot.approximate||snapshot.stale===true,staleSchedule:snapshot.stale===true};
}
// END DAILY SCHEDULE 087

const workerLast082=new Map();
function workerDue082(id,now=Date.now()){if(!WORKER_RDS_082_STATIONS.some(x=>x[2]===id))return false;const last=workerLast082.get(id);if(last!==undefined&&now-last<30000)return false;workerLast082.set(id,now);return true;}
function rankRds082(r){return !r?.title?0:!r.kind||r.kind==='track'?4:r.kind==='partial'?3:r.kind==='history'?2:r.kind==='programme'?1:0;}
function nonTrackDisplay085(r,s){return r.kind==='history'?r.title+' (ostatnio grano '+r.at.slice(11,16)+')':r.kind==='partial'&&s?.name==='Muzyczne Radio'&&s.url==='https://stream.rcs.revma.com/umvz3dg5072vv'?r.title:r.title+' (częściowe RDS)';}
function popData085(raw){
 const m=String(raw??'').match(/window\.PRPS_DATA\s*=\s*/);if(!m)return null;
 const s=raw.slice(m.index+m[0].length).trimStart();if(s[0]!=='{')return null;
 let depth=0,quote=false,escape=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quote=false;continue;}
  if(c==='"')quote=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(s.slice(0,i+1));
 }
 return null;
}
function parseWorker082(s,j,now=Date.now()){
 const id=workerId082(s),checked=Date.parse(j?.checkedAt),age=(now-checked)/1000;
 if(!id||j?.id!==id||j.station!==workerStation091(s,id)||!Number.isFinite(age)||age< -10||age>45)return emptyMeta('WORKER_ID_OR_STALE');
 if(j.ok!==true)return emptyMeta('WORKER_UNAVAILABLE');
 const title=cleanRds(j.title);
 if(!title||rdsNoise(title,s))return emptyMeta('WORKER_NO_TITLE_OR_LABEL');
 const source=WORKER_RDS_082_BASE+id;
 const allowed={krakow:['krakow-live','krakow-schedule'],muzyczne:['onlineradiobox','muzyczne-official'],jard:['jard-official','myradioonline-live','myradioonline-history'],folk:['folk-live','folk-schedule'],centrum:['centrum-official','rc-fm-history'],nasze:['nasze-official'],parada:['parada-official'],rdc:['rdc-official'],wasze:['wasze-schedule'],radioseven:['radio7-schedule'],wnet:['wnet-schedule'],park:['park-schedule'],warta:['warta-schedule'],pop:['pop-schedule'],hit:['hit-orb','radio-hit-history'],oko:['oko-schedule'],bayer:['bayer-schedule'],vibe:['vibe-official']};
 // Regional Worker routes are exact station/stream matches; no cross-antenna fallback.
 if(REGIONAL_WORKER_091_IDS.has(id)){
  const routes={katowice:'katowice-official',olsztyn:'olsztyn-official',rzeszow:'rzeszow-official-icecast',rkk:'rkk-official-schedule',gdansk:'gdansk-official-schedule',gdanskregiony:'gdansk-official-schedule',prwest:'pr-official-schedule',preast:'pr-official-schedule',prnews:'pr-official-schedule',prkids:'pr-official-schedule',wroclawkultura:'wroclawkultura-schedule'};
  if(j.source!==routes[id])return emptyMeta('WORKER_UNVERIFIED_SOURCE');
  if(id==='katowice'||id==='olsztyn'){
   if(j.kind!=='track'||j.freshness!=='unverified')return emptyMeta('WORKER_KIND_SOURCE');
   const m=combinedMeta(title);return m.title?{...m,source,untimed:true,expiresAt:checked+45000}:m;
  }
  const remaining=Number(j.remainingSeconds)-Math.max(0,age);
  if(!Number.isFinite(remaining)||remaining<=0)return emptyMeta('WORKER_EXPIRED');
  const expiresAt=Math.min(checked+45000,now+remaining*1000);
  if(id==='rzeszow'){
   if(j.freshness!=='timestamp-validated'||remaining>600)return emptyMeta('WORKER_RZESZOW_STALE');
   if(j.kind==='partial'&&j.metadataType==='unclassified')return {title,kind:'partial',reason:'OK_PARTIAL',source,expiresAt};
   if(j.kind==='track'){const m=combinedMeta(title);return m.title?{...m,source,expiresAt}:m;}
   return emptyMeta('WORKER_KIND_SOURCE');
  }
  return j.kind==='programme'?{...programmeMeta(title),source,approximate:j.approximate===true,expiresAt}:emptyMeta('WORKER_KIND_SOURCE');
 }
 if(!allowed[id]?.includes(j.source))return emptyMeta('WORKER_UNVERIFIED_SOURCE');
 if(j.kind==='track'){
  if(!['krakow-live','onlineradiobox','muzyczne-official','jard-official','myradioonline-live','folk-live','centrum-official','nasze-official','parada-official','vibe-official','hit-orb'].includes(j.source))return emptyMeta('WORKER_KIND_SOURCE');
  const m=combinedMeta(title);if(!m.title)return emptyMeta('WORKER_NOT_TRACK');
  if(j.source==='centrum-official'){
   const atAge=localAge(j.at,now);
   if(j.freshness!=='timestamp-validated'||!freshAge(atAge,900)||atAge>=900)return emptyMeta('WORKER_CENTRUM_STALE_OR_CLOCK');
   return {...m,source,expiresAt:Math.min(checked+45000,now+(900-atAge)*1000)};
  }
  if(['nasze','parada'].includes(id)){
   if(j.freshness!=='unverified')return emptyMeta('WORKER_UNEXPECTED_FRESHNESS');
   return {...m,source,untimed:true,expiresAt:checked+45000};
  }
  if(j.source==='jard-official'){
   const atAge=localAge(j.at,now);
   if(j.freshness!=='timestamp-validated'||!freshAge(atAge,600)||atAge>=600)return emptyMeta('WORKER_JARD_STALE');
   return {...m,source,expiresAt:Math.min(checked+45000,now+(600-atAge)*1000)};
  }
  if(id==='folk'){
   const remaining=Number(j.remainingSeconds)-Math.max(0,age);
   if(j.freshness!=='timestamp-validated'||!Number.isFinite(remaining)||remaining<=0||remaining>7200)return emptyMeta('WORKER_FOLK_EXPIRED');
   return {...m,source,expiresAt:Math.min(checked+45000,now+remaining*1000)};
  }
  return {...m,source,expiresAt:Math.min(now+45000,checked+45000)};
 }
 if(j.kind==='partial'&&id==='muzyczne'&&j.source==='muzyczne-official'){const m=partialMuzyczne081(title);return m.title?{...m,source,expiresAt:checked+45000}:m;}
 if(j.kind==='history'&&((id==='jard'&&j.source==='myradioonline-history')||(id==='centrum'&&j.source==='rc-fm-history')||(id==='hit'&&j.source==='radio-hit-history'))){
  const historyAge=localAge(j.at,now);
  return combinedMeta(title).title&&historyAge>=0&&historyAge<=360?{title,kind:'history',at:cleanRds(j.at),source,reason:'OK_HISTORY',expiresAt:Math.min(checked+45000,now+(360-historyAge)*1000)}:emptyMeta('WORKER_HISTORY_STALE');
 }
 if(j.kind==='programme'&&['krakow-schedule','folk-schedule','rdc-official','wasze-schedule','radio7-schedule','wnet-schedule','park-schedule','warta-schedule','pop-schedule','oko-schedule','bayer-schedule'].includes(j.source))return {...programmeMeta(title),source,approximate:j.approximate===true,expiresAt:checked+45000};
 return emptyMeta('WORKER_KIND_SOURCE');
}
async function fetchWorker082(s,controller){
 const id=workerId082(s);if(!id)return emptyMeta('WORKER_NOT_ALLOWED');
 const timer=setTimeout(()=>controller.abort(),16000);
 try{const response=await boundedMetadataText(WORKER_RDS_082_BASE+id,controller,32768);if(response.text===undefined)return emptyMeta(response.reason||'WORKER_NETWORK');
 const j=JSON.parse(response.text);const result=parseWorker082(s,j);
 const detail=JSON.stringify({version:j.version,kind:j.kind,source:j.source,checkedAt:j.checkedAt,attempts:j.attempts}).slice(0,1400);
 return {...result,workerDetail:detail};
 }catch(e){return emptyMeta(controller.signal.aborted?'WORKER_CANCELLED_OR_TIMEOUT':'WORKER_NETWORK_OR_JSON');}finally{clearTimeout(timer);}
}
function parseJardOfficial083(j,now=Date.now()){
 const date=String(j?.date??''),clock=String(j?.time??'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(clock))return emptyMeta('JARD_TIMESTAMP');
 const at=date+' '+(clock.length===5?clock+':00':clock),age=localAge(at,now);
 const m=fullMeta(j?.artist,j?.title);
 return m.title&&freshAge(age,600)&&age<600?{...m,at,expiresAt:now+(600-age)*1000}:emptyMeta('JARD_STALE_OR_EMPTY');
}
function externalTrial083(x){return ['media-panel-081','jard','jard-history-081','muzyczne-orb-083','hit-orb'].includes(x.type);}
const workerCache083=new Map(),untimedSeen083=new Map();
function acceptUntimed083(id,title,now=Date.now()){
 const p=untimedSeen083.get(id);
 if(!p||p.title!==title){untimedSeen083.set(id,{title,first:now});return true;}
 return now-p.first<=720000;
}
function cachedWorker083(id,now=Date.now()){
 const value=workerCache083.get(id);
 return value?.title&&Number.isFinite(value.expiresAt)&&value.expiresAt>now?value:emptyMeta('WORKER_COOLDOWN_NO_FRESH_CACHE');
}
// Exact station and primary mount verified by three comparisons (48565995469).
const RMF_URADIO_HISTORY_097={"RMF Disco polo":{"url":"https://rs103-krk.rmfstream.pl/rmf_disco_polo","uid":83,"rmfId":"110"},"RMF - FRESH Polskie":{"url":"https://rs103-krk.rmfstream.pl/rmf_top20","uid":165,"rmfId":"271"},"RMF MAXX Dance":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_dance","uid":113695,"rmfId":"272"},"RMF - TOP 100 Muzyki Filmowej":{"url":"https://rs103-krk.rmfstream.pl/rmf_top11","uid":113674,"rmfId":"245"},"RMF Crush":{"url":"https://rs103-krk.rmfstream.pl/rmf_top9","uid":113679,"rmfId":"243"},"RMF - FRESH Pop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top16","uid":113680,"rmfId":"267"},"RMF - FRESH Dance":{"url":"https://rs103-krk.rmfstream.pl/rmf_top17","uid":113681,"rmfId":"268"},"RMF - FRESH Hip Hop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top19","uid":113682,"rmfId":"270"},"RMF - FRESH Polski Hip Hop":{"url":"https://rs103-krk.rmfstream.pl/rmf_top18","uid":113684,"rmfId":"269"},"RMF Vibe":{"url":"https://rs103-krk.rmfstream.pl/rmf_vibe","uid":66,"rmfId":"234"},"RMF MAXX Hop Bęc":{"url":"https://rs103-krk.rmfstream.pl/rmf_hop_bec","uid":104,"rmfId":"22"},"RMF MAXX New Hits":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_new_hits","uid":113699,"rmfId":"274"},"RMF MAXX Rap":{"url":"https://rs103-krk.rmfstream.pl/rmf_maxx_rap","uid":113698,"rmfId":"273"},"RMF Polska alternatywa":{"url":"https://rs103-krk.rmfstream.pl/rmf_polska_alternatywa","uid":113683,"rmfId":"235"}};
function rmfUradioHistory097(x){
 const m=RMF_URADIO_HISTORY_097[x?.station];
 return x?.type==='rmf'&&m&&m.url===x.url&&m.rmfId===String(x.id)?{type:'uradio-rmf-history',id:'https://uradio.pl/api/widget/'+m.uid+'/playlist?offset=0',station:x.station,url:x.url}:null;
}
function parseRmfUradioHistory097(j,now=Date.now()){
 const rows=arr(j?.songs).filter(v=>v&&Number.isSafeInteger(v.time)&&v.time>0).sort((a,b)=>b.time-a.time);
 const a=rows[0];if(!a||!freshAge(now/1000-a.time,300))return emptyMeta('RMF_URADIO_HISTORY_STALE');
 // Verified reversed fields on these specific channels. Do not infer a live track from playlist history.
 const artist=cleanRds(a.song),title=cleanRds(a.artist);
 const noise=v=>!v||/^(?:unknown|now playing info goes here|ad|reklam[ay]|jingiel|jingle|\d+|null|historia utworów|playlista|lista utworów|now playing)$/i.test(v)||/^https?:\/\/|^www\./i.test(v);
 if(noise(artist)||noise(title))return emptyMeta('RMF_URADIO_HISTORY_NO_TRACK');
 const r=fullMeta(artist,title);if(!r.title)return r;
 const w=warsawTime(a.time*1000),at=uradioDay(a.time*1000)+'T'+String(Math.floor(w.minute/60)).padStart(2,'0')+':'+String(w.minute%60).padStart(2,'0');
 return {...r,kind:'history',at,reason:'OK_RMF_URADIO_HISTORY'};
}
// RMF Tuneping routes: exact Radio Browser UUIDs; only RMF 20s device-validated.
const TUNEPING_RMF_102=[{"name":"RMF 20s","directoryName":"RMF 20s","url":"https://rs103-krk.rmfstream.pl/rmf_20s","uuid":"f175f5e9-c4b1-4f66-8eee-6da33b5bb397","rmfId":"236","validated":true},{"name":"RMF - FMF CLASSIC","directoryName":"FMF CLASSIC","url":"https://rs103-krk.rmfstream.pl/rmf_classic_fmf","uuid":"d913bdbc-9c4d-4f4b-9274-bc8e1b408611","rmfId":"261","validated":false},{"name":"RMF Classic Czas skupienia","directoryName":"RMF Classic Czas skupienia","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_sku","uuid":"86aeb551-5c84-49d2-8ecf-785cbb5081e8","rmfId":"255","validated":false},{"name":"RMF Classic Klasyka z werwą","directoryName":"RMF Classic Klasyka z werwą","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_wer","uuid":"ae42c4cd-90ca-4702-be46-bb7d61db6cd5","rmfId":"253","validated":false},{"name":"RMF Classic Mindfulness","directoryName":"RMF Classic Mindfulness","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_min","uuid":"f4ad59e8-7ca0-4cf7-a479-43c8bfad3dc9","rmfId":"227","validated":false},{"name":"RMF Classic Morricone Westerny","directoryName":"RMF Classic Morricone Westerny","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_wes","uuid":"3034f0d5-0b34-43f7-9894-c040bf165f07","rmfId":"226","validated":false},{"name":"RMF Classic Muzyka Oscarowa","directoryName":"RMF Classic Muzyka Oscarowa","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_osc","uuid":"65e5345b-1721-4f55-8249-b6222d651bbe","rmfId":"250","validated":false},{"name":"RMF Classic Na pirackich wodach","directoryName":"RMF Classic Na pirackich wodach","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_pir","uuid":"e7d4952b-8993-4aac-8592-6d7ffef9f4c4","rmfId":"225","validated":false},{"name":"RMF Classic Śródziemie","directoryName":"RMF Classic Śródziemie","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_srd","uuid":"e401097d-4f41-40b7-9989-8d76287e17ed","rmfId":"223","validated":false},{"name":"RMF Classic Świat Czarodziejów","directoryName":"RMF Classic Świat Czarodziejów","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_cza","uuid":"45434cfc-0f85-4dfe-809d-fdc534d6db10","rmfId":"224","validated":false},{"name":"RMF Classic Tarantino","directoryName":"RMF Classic Tarantino","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_tar","uuid":"56fdc830-b5db-47ef-a850-e0947cac4cbb","rmfId":"254","validated":false},{"name":"RMF Classic Thor","directoryName":"RMF Classic Thor","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_tho","uuid":"27f144b5-51b3-4843-a5c1-8bd696075174","rmfId":"222","validated":false},{"name":"RMF Jesienny vibe","directoryName":"RMF Jesienny vibe","url":"https://rs103-krk.rmfstream.pl/rmf_top8","uuid":"4b3ada0b-fcd4-4c88-bf8d-8cb7abf88540","rmfId":"242","validated":false},{"name":"RMF Ladies","directoryName":"RMF Ladies","url":"https://rs103-krk.rmfstream.pl/rmf_ladies","uuid":"cd35f9e1-2ad4-4a92-9664-29a7a77410aa","rmfId":"239","validated":false},{"name":"RMF Leniwa niedziela","directoryName":"RMF Leniwa niedziela","url":"https://rs103-krk.rmfstream.pl/rmf_leniwa_niedziela","uuid":"0a64094b-d83a-4962-90db-32a60fd2c371","rmfId":"237","validated":false},{"name":"RMF Na wiosnę","directoryName":"RMF Na wiosnę","url":"https://rs103-krk.rmfstream.pl/rmf_top14","uuid":"980afea6-6448-48a3-aa4c-f7007cfc4950","rmfId":"248","validated":false},{"name":"RMF Top 1000","directoryName":"RMF Top 1000","url":"https://rs103-krk.rmfstream.pl/rmf_top10","uuid":"5c072efc-34c5-4988-8a75-bc922dcc2ffa","rmfId":"244","validated":false},{"name":"RMF True Crime","directoryName":"RMF True Crime","url":"https://rs103-krk.rmfstream.pl/rmf_true_crime","uuid":"475d6c24-b539-45d8-b540-0c6445179eda","rmfId":"266","validated":false},{"name":"RMF W kuchni","directoryName":"RMF W kuchni","url":"https://rs103-krk.rmfstream.pl/rmf_w_kuchni","uuid":"e6e5fa44-f2d2-49a5-89a6-7e0a268caa79","rmfId":"238","validated":false},{"name":"RMF Classic Hans Zimmer","directoryName":"RMF Classic Hans Zimmer","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_zim","uuid":"2401d6fe-9ad3-4424-ab19-9d7f4939d2ae","rmfId":"251","validated":false},{"name":"RMF Classic John Williams","directoryName":"RMF Classic John Williams","url":"https://rs103-krk.rmfstream.pl/rmf_classicplus_wil","uuid":"75f704f0-9234-44a3-ba13-114c0d73aee8","rmfId":"252","validated":false}];
const TUNEPING_099_STATION=TUNEPING_RMF_102[0];
const TUNEPING_MAX_AGE_SECONDS=300,TUNEPING_RMF_RETRY_MS=900000;
const tunepingUrl102=s=>'https://api.tuneping.com/v1/now-playing?station_ids='+s.uuid+'&max_age_seconds='+TUNEPING_MAX_AGE_SECONDS;
const TUNEPING_099_URL=tunepingUrl102(TUNEPING_099_STATION);
const isTunepingSource102=source=>typeof source==='string'&&TUNEPING_RMF_102.some(s=>tunepingUrl102(s)===source);
function tunepingRoute099(x){
 const s=x?.type==='rmf'&&TUNEPING_RMF_102.find(s=>String(x.id)===s.rmfId&&x.station===s.name&&x.url===s.url);
 return s?{type:'tuneping-rmf-099',id:tunepingUrl102(s),station:s.name,url:s.url,uuid:s.uuid}:null;
}
function parseTuneping099(j,now=Date.now(),s=TUNEPING_099_STATION){
 const rows=Array.isArray(j?.data)?j.data.filter(x=>x?.station?.id===s.uuid):[];
 if(rows.length!==1||j?.missing?.includes(s.uuid))return emptyMeta('TUNEPING_MISSING');
 const a=rows[0],confirmed=Date.parse(a.confirmed_at);
 const detail=JSON.stringify({raw:cleanRds(a.raw_title),artist:cleanRds(a.artist),title:cleanRds(a.title),confirmed_at:cleanRds(a.confirmed_at),observed_at:cleanRds(a.observed_at),started_at:cleanRds(a.started_at),method:cleanRds(a.method),classification:cleanRds(a.classification),confidence:cleanRds(a.confidence),is_stale:a.is_stale===true,ageSeconds:Number.isFinite(confirmed)?Math.round((now-confirmed)/1000):null});
 const reject=reason=>({...emptyMeta(reason),detail});
 if(![s.name,s.directoryName].includes(a.station.name)||a.station.stream_url!==s.url)return reject('TUNEPING_ID_MISMATCH');
 if(a.is_stale!==false||!freshAge((now-confirmed)/1000,TUNEPING_MAX_AGE_SECONDS)||now>=confirmed+TUNEPING_MAX_AGE_SECONDS*1000)return reject('TUNEPING_STALE');
 if(a.classification!=='song'||a.method!=='icy')return reject('TUNEPING_NO_SONG');
 const raw=cleanRds(a.raw_title),left=cleanRds(a.artist),right=cleanRds(a.title);
 if(rmfTechnical103(left,right))return reject('TUNEPING_TECHNICAL_CODE');
 const bad=v=>!v||/^(?:unknown|n\/a|none|null|reklam[ay]|jingle|live|now playing|RMF 20s|brak danych)$/i.test(v)||/^https?:\/\/|^www\./i.test(v);
 if(bad(left)||bad(right)||left===right||[s.name,s.directoryName].some(n=>[left,right].some(v=>v.toLocaleLowerCase('pl')===n.toLocaleLowerCase('pl'))))return reject('TUNEPING_NO_TRACK');
 const norm=v=>v.replace(/\s+[-–—]\s+/g,' – ');
 let pair=norm(raw)===norm(left+' – '+right)?fullMeta(right,left):norm(raw)===norm(right+' – '+left)?fullMeta(left,right):emptyMeta('TUNEPING_FORMAT_UNVERIFIED');
 // Recover a truncated API pair only on exact composer channels, with a matching first pair and composer suffix.
 if(!pair.title){
  const composer=s.uuid==='75f704f0-9234-44a3-ba13-114c0d73aee8'?'John Williams':s.uuid==='2401d6fe-9ad3-4424-ab19-9d7f4939d2ae'?'Hans Zimmer':null;
  const parts=raw.split(/\s+[-–—]\s+/);
  if(composer&&parts.length>=3&&parts.every(v=>!bad(v)&&!rmfTechnical103(v,v))&&parts.at(-1).toLocaleLowerCase('pl')===composer.toLocaleLowerCase('pl')&&((norm(parts[0])===norm(left)&&norm(parts[1])===norm(right))||(norm(parts[0])===norm(right)&&norm(parts[1])===norm(left))))pair=fullMeta(parts.at(-1),parts.slice(0,-1).join(' - '));
 }
 if(!pair.title)return reject(pair.reason);
 const spoken=s.uuid==='475d6c24-b539-45d8-b540-0c6445179eda'&&/^(?:Sceny zbrodni)$/i.test(pair.title.split(' – ')[0]);
 return {...pair,...(spoken?{kind:'programme'}:{}),reason:spoken?'OK_TUNEPING_PROGRAM':'OK_TUNEPING_RMF',expiresAt:confirmed+TUNEPING_MAX_AGE_SECONDS*1000,detail};
}
const TUNEPING_POLL_MS=30000,TUNEPING_LOCAL_DAILY_BUDGET=900;
function tunepingDue100(times,retryAt,now,lastStation=times.at(-1)){return !(Number(retryAt)>now||times.length>=TUNEPING_LOCAL_DAILY_BUDGET||times.length&&now-times.at(-1)<600||Number.isFinite(lastStation)&&lastStation>0&&now-lastStation<TUNEPING_POLL_MS);}
async function fetchTuneping099(controller,x){
 const s=TUNEPING_RMF_102.find(s=>s.uuid===x.uuid&&s.name===x.station&&s.url===x.url&&tunepingUrl102(s)===x.id);
 if(!s)return emptyMeta('TUNEPING_ID_MISMATCH');
 const endpoint=tunepingUrl102(s);
 const now=Date.now(),state=read('tunepingBudget099',{})||{};
 const times=(Array.isArray(state.times)?state.times:[]).filter(t=>Number.isFinite(t)&&t>now-86400000&&t<=now);
 const lastByStation=state.lastByStation&&typeof state.lastByStation==='object'&&!Array.isArray(state.lastByStation)?state.lastByStation:{};
 if(!tunepingDue100(times,state.retryAt,now,Number(lastByStation[s.uuid])||0))return emptyMeta('TUNEPING_COOLDOWN');
 times.push(now);lastByStation[s.uuid]=now;write('tunepingBudget099',{times,lastByStation,retryAt:0});
 controller.rdsTrace?.(endpoint,'REQUEST','Tuneping direct CORS');
 const response=await fetch(endpoint,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
 if(response.status===429){
  const h=response.headers.get('Retry-After'),delay=h&&/^\d+$/.test(h)?Number(h)*1000:Date.parse(h||'')-Date.now();
  const latest=read('tunepingBudget099',{})||{};
  write('tunepingBudget099',{...latest,retryAt:Math.max(Number(latest.retryAt)||0,Date.now()+Math.max(3600000,Number.isFinite(delay)?delay:0))});
  return emptyMeta('TUNEPING_HTTP_429');
 }
 if(!response.ok)return emptyMeta('TUNEPING_HTTP_'+response.status);
 if(!response.body)return emptyMeta('TUNEPING_NO_BODY');
 const reader=response.body.getReader(),decoder=new TextDecoder();let raw='',size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>32768)return emptyMeta('TUNEPING_TOO_LARGE');raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
 finally{reader.cancel().catch(()=>{});}
 return {...parseTuneping099(JSON.parse(raw),Date.now(),s),source:endpoint};
}
function nativeRdsTrials081(x){
 const tp=tunepingRoute099(x);if(tp)return [tp];
 const ur=rmfUradioHistory097(x);if(ur)return [ur];
 if(x.type==='hit-official'&&x.url==='https://mpc.my-control-panel.eu/stream/radiohit')return [{type:'hit-orb',id:'https://scraper2.onlineradiobox.com/pl.radiohit1076?l=0'}];
 if(x.type==='krakow'&&x.url==='https://stream3.nadaje.com:9117/radiokrakow')return [{type:'media-panel-081',id:'https://malopolskie-media.info/playlista/teraz.html',path:'/playlista/lokalne/radio-krakow.html'},{type:'krakow-schedule-081',id:'https://radiokrakow.pl/api/schedule'}];
 if(x.type==='kolor'&&x.url==='https://stream.rcs.revma.com/zbq79057xd3vv')return [{type:'media-panel-081',id:'https://malopolskie-media.info/playlista/teraz.html',path:'/playlista/lokalne/radio-kolor.html'}];
 if(x.type==='jard-official'&&x.url==='http://online.jard.pl:8744/jard1')return [{type:'jard',id:'https://radioplayer.myradioonline.pl/radio/aktualis-statusz/radio-jard'},{type:'jard-history-081',id:'https://radioplayer.myradioonline.pl/get-song/radio-jard'}];
 if(x.type==='folk'&&x.url==='https://streaming.g-news.pl:8030/fr1')return [{type:'folk-schedule-081',id:'https://folkradio.pl/ramowka/ramowka.json'}];
 if(x.type==='muzyczne-text'&&x.url==='https://stream.rcs.revma.com/umvz3dg5072vv')return [{type:'revma',id:'umvz3dg5072vv',endpoint:'https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/'},{type:'muzyczne-orb-083',id:'https://scraper2.onlineradiobox.com/pl.muzycznerad?l=0'}];
 return [];
}
function partialMuzyczne081(raw){
 const t=cleanRds(raw);
 if(!t||t.length>80||!/[\p{L}]/u.test(t)||/[|:]|\s+[-–—]\s+|[-–—]$|\d{2,3}[,.]\d+/u.test(t)||/muzyczne radio|error|reklam|jingle|jingiel|^ad$|^unknown$|^null$|^www\.|^[\w.-]+\.(?:pl|com|net|fm|eu|org)$/i.test(t))return emptyMeta('PARTIAL_REJECTED');
 return {title:t,kind:'partial',reason:'OK_PARTIAL'};
}
function parseMuzyczneOrb081(j,now=Date.now()){
 return j?.alias==='pl.muzycznerad'&&Number.isFinite(Number(j.updated))&&Number(j.updated)>0&&now/1000-Number(j.updated)>=0&&now/1000-Number(j.updated)<=120?fullMeta(j.iArtist,j.iName):emptyMeta('MUZYCZNE_ORB_STALE_OR_ID');
}
function parseMediaPanel081(d,path,now=Date.now()){
 const stamp=d.body.textContent.match(/Aktualizacja danych:\s*(\d{1,2}:\d{2})/i)?.[1];
 const age=stamp?clockAge(stamp,now):NaN;
 if(!Number.isFinite(age)||age<0||age>239)return emptyMeta('MEDIA_PANEL_STALE');
 const panel=Array.from(d.querySelectorAll('.panel.panel-primary')).find(p=>p.querySelector('.panel-heading a')?.getAttribute('href')===path);
 const label=panel&&Array.from(panel.querySelectorAll('.panel-body span.label')).find(e=>cleanRds(e.textContent).toUpperCase()==='TERAZ GRANE:');
 const link=label?.nextElementSibling;
 if(link?.tagName!=='A'||!link.getAttribute('href')?.startsWith('/playlista/utwor/'))return emptyMeta('MEDIA_PANEL_NO_EXACT_TRACK');
 return combinedMeta(link.textContent);
}
function parseJardHistory081(raw,now=Date.now()){
 let j=JSON.parse(raw.replace(/^\uFEFF/,''));if(typeof j==='string')j=JSON.parse(j);
 const rows=arr(j).map(v=>({age:localAge(v?.time_c,now),at:cleanRds(v?.time_c),track:fullMeta(v?.rs_artist,v?.rs_track)})).filter(v=>v.track.title&&v.age>=0&&v.age<=360).sort((a,b)=>a.age-b.age);
 return rows.length?{...rows[0].track,kind:'history',at:rows[0].at,reason:'OK_HISTORY'}:emptyMeta('JARD_HISTORY_STALE_OR_EMPTY');
}
function parseKrakowSchedule081(data,now=Date.now()){
 const a=arr(data?.schedule).find(i=>Date.parse(i.startsAt)<=now&&now<Date.parse(i.endsAt));
 return a?programmeMeta(a.title,arr(a.presenters).map(h=>h.name).join(', ')):emptyMeta('PROGRAM_NO_CURRENT');
}
function parseFolkSchedule081(data,now=Date.now()){
 const day=uradioDay(now),minute=warsawTime(now).minute;
 const d=arr(data?.days).find(i=>i.date===day);
 const a=arr(d?.items).filter(i=>i.isdaypart&&localMinute(i.startTime)!==null&&localMinute(i.startTime)<=minute).sort((a,b)=>localMinute(a.startTime)-localMinute(b.startTime)).at(-1);
 return a?{...programmeMeta(a.title),approximate:true}:emptyMeta('PROGRAM_NO_CURRENT');
}
function parseZprHls108(raw,now=Date.now()){
 let tag=null,stamp=NaN,last=null;
 for(const line of String(raw).split(/\r?\n/)){
  if(line.startsWith('#EXT-X-ZPR:')){try{tag=JSON.parse(line.slice(11))}catch{tag=null}}
  else if(line.startsWith('#EXT-X-PROGRAM-DATE-TIME:'))stamp=Date.parse(line.slice(25));
  else if(line.trim()&&!line.startsWith('#')){last={tag,stamp};tag=null;stamp=NaN;}
 }
 const t=last?.tag,d=t?.data;
 if(!freshAge((now-last?.stamp)/1000,60)||t?.expired||d?.encoding!=='base64'||!Number.isFinite(t.duration)||!Number.isFinite(d.timeout)||t.duration<0||t.duration>=d.timeout)return emptyMeta('ZPR_HLS_STALE_OR_EMPTY');
 try{const title=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(d.title),v=>v.charCodeAt(0)));return combinedMeta(title)}catch{return emptyMeta('ZPR_HLS_INVALID')}
}
function parseRzeszow108(j){
 const raw=j?.icestats?.source,rows=Array.isArray(raw)?raw:raw?[raw]:[];
 const matching=rows.filter(v=>v?.listenurl==='https://streaming.g-news.pl:8040/rzeszow');
 if(matching.length!==1)return emptyMeta('ICECAST_MOUNT_MISMATCH');
 const title=cleanRds(matching[0].title);
 if(!title||/^(?:radio rzeszów|polskie radio rzeszów|jingle|jingiel|reklama)$/i.test(title))return emptyMeta('ICECAST_NO_TRACK');
 return /\s+[-–—]\s+/.test(title)?combinedMeta(title):programmeMeta(title);
}
function parseBialystok108(j,host){
 const raw=j?.icestats?.source,rows=Array.isArray(raw)?raw:raw?[raw]:[];
 const matching=rows.filter(v=>{try{const u=new URL(v.listenurl);return u.hostname===host&&u.pathname==='/radiobialystok'}catch{return false}});
 if(matching.length!==1)return emptyMeta('ICECAST_MOUNT_MISMATCH');
 return combinedMeta(matching[0].title);
}
function parseKolobrzeg108(j){
 const rows=Array.isArray(j)?j.filter(v=>v?.now===true):[];
 return rows.length===1?fullMeta(rows[0].artist,rows[0].title):emptyMeta('KOLOBRZEG_NO_CURRENT');
}
function parseExactIcecast108(j,x){
 const raw=j?.icestats?.source,rows=Array.isArray(raw)?raw:raw?[raw]:[];
 const matching=rows.filter(v=>{try{const u=new URL(v.listenurl);return u.hostname===new URL(x.id).hostname&&u.pathname===x.mount}catch{return false}});
 if(matching.length!==1)return emptyMeta('ICECAST_MOUNT_MISMATCH');
 const title=cleanRds(matching[0].title);
 return !title||title.toLowerCase()===x.station.toLowerCase()?emptyMeta():combinedMeta(title).title?combinedMeta(title):programmeMeta(title);
}
async function fetchBroadcaster(x,controller){
 if(x.type==='rzeszow-icecast-108'){try{return {...parseRzeszow108(JSON.parse(await fetchBroadcasterText(x.id,controller,65536))),source:x.id}}catch{return emptyMeta('RZESZOW_ICECAST_NETWORK_OR_PARSE')}}
 const timer=setTimeout(()=>controller.abort(),16000);
 try{
  let u=x.id,j;
  if(x.type==='prk-week-108')return await fetchPrk108(x,controller);
  if(x.type==='regional-track-108')return parseRegionalTrack108(x,JSON.parse(await fetchBroadcasterText(u,controller,32768)));
  if(x.type==='kolobrzeg-played-108')return {...parseKolobrzeg108(JSON.parse(await fetchBroadcasterText(u,controller,65536))),source:u};
  if(x.type==='icecast-exact-108')return {...parseExactIcecast108(JSON.parse(await fetchBroadcasterText(u,controller,65536)),x),source:u};
  if(x.type==='bialystok-icecast-108'){
   for(const url of new Set([u,'https://stream4.nadaje.com:15477/status-json.xsl','https://stream3.nadaje.com:8075/status-json.xsl'])){
    if(controller.signal.aborted)break;
    try{const result=parseBialystok108(JSON.parse(await fetchBroadcasterText(url,controller,65536)),new URL(url).hostname);if(result.title)return {...result,source:url};}catch{}
   }
   return emptyMeta('BIALYSTOK_ICECAST_NO_TRACK');
  }
  if(x.type==='zpr-hls-108')return {...parseZprHls108(await fetchBroadcasterText(u,controller,65536)),source:u};
  if(x.type==='lubuskie-105')return {...parseLubuskie105(JSON.parse(await fetchBroadcasterText(u,controller,131072)),x.mount),source:u};
  if(x.type==='scoped-worker-105'){
   const cached=scopedCache105.get(x.id);if(cached?.expiresAt>Date.now())return cached;
   u=WORKER_RDS_082_BASE+x.id;
   const result=parseScopedWorker105(JSON.parse(await fetchBroadcasterText(u,controller,32768)),x.id);
   if(result.title)scopedCache105.set(x.id,result);else scopedCache105.delete(x.id);
   return result;
  }
  if(x.type==='regional-worker-091'){const station={name:x.station,url:x.url};const id=workerId082(station);if(!workerDue082(id))return cachedWorker083(id);const result=await fetchWorker082(station,controller);if(result.title&&result.expiresAt>Date.now())workerCache083.set(id,result);else workerCache083.delete(id);return result;}
  if(x.type==='hit-official')return emptyMeta('HIT_NO_OFFICIAL_WEB_METADATA');
  if(x.type==='media-panel-081')return parseMediaPanel081(htmlDoc(await fetchBroadcasterText(u,controller)),x.path);
  if(x.type==='jard-history-081')return parseJardHistory081(await fetchBroadcasterText(u+'?t='+Date.now()+'&rid=190&rs_id=0&date='+uradioDay()+'&hash=',controller,500000));
  if(x.type==='krakow-schedule-081')return parseKrakowSchedule081(JSON.parse(await fetchBroadcasterText(u,controller)));
  if(x.type==='folk-schedule-081')return parseFolkSchedule081(JSON.parse(await fetchBroadcasterText(u,controller)));
  if(x.type==='orb-rmf')return parseOrbRmf(x,JSON.parse(await fetchBroadcasterText(u,controller,32768)));
  if(x.type==='uradio')return parseUradio(JSON.parse(await fetchBroadcasterText(u+'&day='+uradioDay(),controller,262144)));
  if(x.type==='tuneping-rmf-099')return await fetchTuneping099(controller,x);
  if(x.type==='uradio-rmf-history')return {...parseRmfUradioHistory097(JSON.parse(await fetchBroadcasterText(u,controller,262144))),source:u};
  if(x.type==='gniezno-shoutcast')return parseGniezno(JSON.parse(await fetchBroadcasterText(u,controller,32768)));
  if(x.type==='maxx'){const j=await sandboxJsonp(MAXX_METADATA_URL,'fdData',controller.signal);return j?parseMaxx(j):emptyMeta('MAXX_JSONP_UNAVAILABLE')}
  if(x.type==='rmf')u='https://api.rmfon.pl/stations/'+x.id+'/playlist';
  if(x.type==='zpr')u='https://front-api.grupazprmedia.pl/music/v2/now_playing/'+x.id+'/';
  if(x.type==='tuba')u='https://fm.tuba.pl/api3/onStation?limit=3&format=json&resize=200&id='+x.id;
  if(x.type==='euro'){u='https://rds.eurozet.pl/reader/var/'+x.id+'.json?callback=rdsData';return parseBroadcaster(x,await readJsonp(u,'rdsData',controller))}
  if(x.type==='revma'){u='https://www.revma.com/api/stations/'+x.id+'/now_playing/?callback=amiganRds&_='+Date.now();return parseBroadcaster(x,await readJsonp(u,'amiganRds',controller))}
  if(x.type==='pr'){
   let track;try{track=await prSignalR(x.id,controller)}catch{}
   if(track?.title)return track;
   if(x.id==='Radio Kierowców'||controller.signal.aborted)return emptyMeta('SIGNALR_UNAVAILABLE');
   j=JSON.parse(await fetchBroadcasterText('https://video.onnetwork.tv/livePR2.php',controller));
   const t=epochNow(),a=arr(j[x.id]).filter(i=>t>=i.startTime&&t<i.endTime).sort((a,b)=>(a.subprogram??1)-(b.subprogram??1))[0];
   return a?programmeMeta(a.title,arr(a.hosts).map(h=>(h.name+' '+h.surname).trim()).join(', ')):emptyMeta();
  }
  if(x.type==='plus'){
   try{const t=JSON.parse(await fetchBroadcasterText('https://front-api.grupazprmedia.pl/music/v2/now_playing/4070/',controller,131072));const title=parseZprMusic(t);if(title)return {title:title+' [sieć Plus]',reason:'OK_BROADCASTER'}}catch{}
  }
  if(x.type==='rdc'){
    try{const j=JSON.parse(await fetchBroadcasterText('https://www.rdc.pl/radioscheduling/player_info',controller,262144));const r=parseBroadcaster({type:'rdc-json'},j);if(r.title)return {...r,source:'https://www.rdc.pl/radioscheduling/player_info'}}catch{}
   }
   if(x.type==='muzyczne-text'){
   const raw=htmlDoc(await fetchBroadcasterText(u+'?_='+Date.now(),controller,32768)).body.textContent;const track=combinedMeta(raw);return track.title?track:partialMuzyczne081(raw);
  }
  if(x.type==='jard-official')u+='?_='+Date.now();
   if(x.type==='oko')u+=polishSlugs[warsawTime().day]+'/';
  if(['wasze','folk','357'].includes(x.type))u+=(u.includes('?')?'&':'?')+'t='+Date.now();
  const raw=await fetchBroadcasterText(u,controller,3000000,x.type==='radio7'?'iso-8859-2':'utf-8');
  if(x.type==='centrum'){
   const a=raw.replace(/^\uFEFF/,'').replace(/<br\s*\/?>/gi,'\n').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
   const m=a[2]?.match(/^(\d{2})-(\d{2})-(\d{4}) (\d{2}:\d{2}:\d{2})$/);
   return m&&freshAge(localAge(m[3]+'-'+m[2]+'-'+m[1]+' '+m[4]),900)?fullMeta(a[0],a[1]):emptyMeta();
  }
  if(x.type==='nasze')return combinedMeta(htmlDoc(raw).body.textContent);
  if(x.type==='parada')return combinedMeta(txt(htmlDoc(raw),'span.teraz'));
  if(x.type==='afera'){
   const d=htmlDoc(raw),track=combinedMeta(txt(d,'.now-playing-song'));
   if(track.title)return track;
   const prog=programmeMeta(txt(d,'#program_name')),row=d.querySelector('.timestamps .timestamp'),at=txt(row||d,'.time'),title=combinedMeta(txt(row||d,'.name')).title;
   if(title&&freshAge(clockAge(at),900)){if(prog.title)prog.history=at+' · '+title;else return {title,kind:'history',at,reason:'OK_HISTORY'}}
   return prog;
  }
  if(x.type==='rdc'){const d=htmlDoc(raw).querySelector('.scheduling_current_value');if(!d)return emptyMeta();const t=txt(d,'.title_item1_value').match(/\d{1,2}[:.]\d{2}/g)||[];return t.length===2&&timeRange(t[0],t[1])?programmeMeta(txt(d,'.title_item2_value'),txt(d,'.title_item3_value')):emptyMeta()}
  if(x.type==='radio7'){const d=htmlDoc(raw),t=txt(d,'div[style*=border]').match(/\d{1,2}[:.]\d{2}/g)||[];return t.length===2&&timeRange(t[0],t[1])?programmeMeta(txt(d,'body b')):emptyMeta()}
  if(x.type==='pik')return programmeMeta(txt(htmlDoc(raw),'li'));
  if(x.type==='pop'){const data=popData085(htmlDoc(raw).querySelector('script#prps-frontend-js-before')?.textContent||'');if(!data)return emptyMeta('POP_NO_CONFIG');const day=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'][warsawTime().day];const item=arr(data.schedule?.[day]).find(i=>timeRange(i.start,i.end));return item?programmeMeta(item.title,item.host):emptyMeta('POP_NO_CURRENT_SLOT')}
  if(x.type==='wasze'){const d=arr(JSON.parse(raw).days).find(i=>i.dzien?.toLowerCase()===polishDays[warsawTime().day]);const slots=arr(d?.pory).flatMap(i=>Array.from(htmlDoc(i.audycje||'').querySelectorAll('h2,h3')).map(h=>{const start=localMinute(txt(h,'sup'));h.querySelector('sup')?.remove();const title=cleanRds(h.textContent);return {start,title:/wiadomości|giełda pracy|gość|serwis|pogoda|informacje/i.test(title)?'':title}}));const result=inferredSlot(slots);if(result.title)return result;const last=slots.filter(x=>x.title&&x.start!==null).sort((a,b)=>a.start-b.start).at(-1);return last&&last.start>=1080&&warsawTime().minute>=last.start?{...programmeMeta(last.title),approximate:true}:result}
  if(x.type==='wnet'){const d=htmlDoc(raw);return inferredSlot(Array.from(d.querySelectorAll('.space-y-0 > div')).map(r=>({start:localMinute(txt(r,'a[aria-label^="Przejdź do audycji:"]')),title:txt(r,'h2')})))}
  if(x.type==='park'){const d=htmlDoc(raw),w=warsawTime();let regular='',special='';for(const ul of d.querySelectorAll('#rm .accordion-body ul')){const group=txt(ul,'li strong').toLowerCase();for(const li of ul.querySelectorAll('li.list-item')){const t=cleanRds(li.textContent),ts=t.match(/\d{1,2}[:.]\d{2}/g)||[];if(ts.length!==2)continue;const a=localMinute(ts[0]),b=localMinute(ts[1]);const days=group.includes('poniedziałek-piątek')?[0,1,2,3,4]:group.includes('sobota-niedziela')?[5,6]:group==='audycje'?polishDays.map((v,i)=>t.toLowerCase().includes(v)?i:-1).filter(i=>i>=0):[];const on=a<b?days.includes(w.day)&&activeSlot(a,b,w.minute):a>b&&((days.includes(w.day)&&w.minute>=a)||(days.includes((w.day+6)%7)&&w.minute<b));if(on){const title=t.split(':')[0].trim();if(group==='audycje')special=title;else regular=title}}}return programmeMeta(special||regular)}
  if(x.type==='warta'){const d=htmlDoc(raw),wd=warsawTime().day;const regular=[],special=[];let days=[],mode=0;for(const p of d.querySelectorAll('.page-content p')){const l=cleanRds(p.textContent).toLowerCase();if(l.startsWith('serwisy informacyjne')){mode=1;continue}if(l.startsWith('nasze audycje')){mode=2;continue}if(l.startsWith('audycje ruchome'))break;if(mode===1)continue;if(mode===0){if(l==='poniedziałek - czwartek')days=[0,1,2,3];else if(l==='piątek')days=[4];else if(l==='sobota - niedziela')days=[5,6];else if(days.includes(wd)){const r=rangeRow(p.textContent);if(r)regular.push(r)}}else for(const rawPart of p.innerHTML.replace(/<br\s*\/?>/gi,'\n').split('\n')){const part=cleanRds(htmlDoc(rawPart).body.textContent),day=polishDays.indexOf(part.toLowerCase().replace(/:$/,''));if(day>=0){days=[day];continue}if(days.includes(wd)){const r=rangeRow(part);if(r)special.push(r)}}}const a=inferredSlot(special);return a.title?a:inferredSlot(regular)}
  if(x.type==='oko'){
   const d=htmlDoc(raw).querySelector('.td-page-content');if(!d)return emptyMeta('OKO_NO_SCHEDULE');
   const slots=dayScheduleLines(d).map(t=>{const r=rangeRow(t);if(r)return r;const m=t.match(/^(\d{1,2}[:.]\d{2})\s*(?:[-–—]\s*)?((?:Poranek|Południówka|Popołudnie|muzyka w Radiu)\b.*)$/i);return m?{start:localMinute(m[1]),title:m[2]}:null;}).filter(r=>r&&r.start!==null).sort((a,b)=>a.start-b.start);
   const last=slots.at(-1);if(last&&!last.end&&/^muzyka w Radiu/i.test(last.title))last.end=1440;
   const result=inferredSlot(slots);return result.title?{...result,approximate:true}:emptyMeta('OKO_NO_CURRENT_SLOT');
  }
  if(x.type==='bayer'){const d=htmlDoc(raw),head=Array.from(d.querySelectorAll('#container-gosc h1')).find(h=>cleanRds(h.textContent).toLowerCase()===polishDays[warsawTime().day]);const table=head?.nextElementSibling;if(table?.tagName!=='TABLE')return emptyMeta();const slots=Array.from(table.querySelectorAll('tr')).map(r=>{const cells=r.querySelectorAll('td');if(cells.length!==2)return null;const title=cleanRds(cells[1].textContent);return /^(HITOGRANIE|POLO STREFA|NOCNA JAZDA|WEEKENDOWE GRANIE)$/i.test(title)?{start:localMinute(cleanRds(cells[0].textContent)),title,end:/^(NOCNA JAZDA|WEEKENDOWE GRANIE)$/i.test(title)?1440:null}:null}).filter(Boolean);return inferredSlot(slots)}
  j=JSON.parse(raw);
  const result=parseBroadcaster(x,j);
  if(result.title)return result;
  if(x.type==='poznan'){const data=JSON.parse(await fetchBroadcasterText('https://player.radiopoznan.fm/api/v1/ramowka/now',controller));for(const g of ['programs','groups']){const group=(data.data||data)[g];const a=(Array.isArray(group)?group:Object.values(group||{})).find(i=>timeRange(i.from,i.to));if(a)return programmeMeta(a.name)}}
  if(x.type==='krakow'){const data=JSON.parse(await fetchBroadcasterText('https://radiokrakow.pl/api/schedule',controller));const now=Date.now(),a=arr(data.schedule).find(i=>Date.parse(i.startsAt)<=now&&now<Date.parse(i.endsAt));if(a)return programmeMeta(a.title,arr(a.presenters).map(h=>h.name).join(', '))}
  if(x.type==='folk'){const data=JSON.parse(await fetchBroadcasterText('https://folkradio.pl/ramowka/ramowka.json',controller));const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const d=arr(data.days).find(i=>i.date===day);const a=arr(d?.items).filter(i=>i.isdaypart&&localMinute(i.startTime)!==null&&localMinute(i.startTime)<=warsawTime().minute).at(-1);if(a)return programmeMeta(a.title)}
  return result;
 }catch(e){return emptyMeta(controller.signal.aborted?'BROADCASTER_TIMEOUT':'BROADCASTER_NETWORK_OR_PARSE:'+String(e.message||e).slice(0,100))}
 finally{clearTimeout(timer);controller.abort()}
}
function migratePlaylist152(){
 if(read('playlist_sync_152',false))return;
 const removed=new Map([['Radio eM','http://sn500.wiara.pl:8000/;'],['Radio Victoria','http://stream.v4.radiovictoria.pl:8176/;'],['Radio Fara','http://62.133.128.22:8000/;'],['Radio Anioł Beskidów','http://media.aniolbeskidow.pl:22000/aniolbeskidow'],['Radio RDN','https://stream1.dabcom.pl/rdn_mpl'],['ESKA - Hity na Czasie','https://waw.ic.smcdn.pl/2980-1.mp3']]);
 const changes=[
  ['Radio Plus','https://waw.ic.smcdn.pl/4070-1.mp3','Radio Plus Gniezno','https://pl01.cdn.eurozet.pl/plu-gnz.mp3','Radio Plus Gniezno.png'],
  ['Rock Radio Polska','https://radiostream.pl/tuba9000-1.mp3','KISS FM','https://radiostream.pl/tuba9000-1.mp3','Rock Radio Polska.png'],
  ['Radio ONY','https://stream.rcs.revma.com/yxv344rra2zuv','Radio Nysa 93,1 FM','https://stream.rcs.revma.com/nyndavm1198uv','Radio Nysa 93,1 FM.png'],
  ['Radio Park FM','https://sluchaj2.radiopark.biz.pl:8443/tpsapp','Radio Park FM','https://sluchaj2.radiopark.biz.pl:8443/stream','Radio Park FM.png']
 ];
 const replacements=new Map(),dropped=new Set();
 stations=stations.filter(s=>{if(removed.get(s.name)===s.url){dropped.add(s.url);return false}return true}).map(s=>{
  const c=changes.find(x=>x[0]===s.name&&x[1]===s.url);if(!c)return s;replacements.set(s.url,c[3]);return {...s,name:c[2],url:c[3],picon:c[4]};
 });
 stations=stations.filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i);
 for(const s of [{name:'Radio Gniezno',url:'http://stream3.nadaje.com:8012/;',picon:'Radio Gniezno.png'},{name:'Radio Poznań',url:'http://stream4.nadaje.com:8578/poznan',picon:'Radio Poznań.png'}])if(!stations.some(t=>t.url===s.url||t.name===s.name))stations.push(s);
 fav=new Set([...fav].filter(u=>!dropped.has(u)).map(u=>replacements.get(u)||u).filter(u=>stations.some(s=>s.url===u)));
 const last=read('last','');if(dropped.has(last))write('last','');else if(replacements.has(last))write('last',replacements.get(last));
 saveList();write('playlist_sync_152',true);
}
function migrateKpop071(){
 const url='https://rs6-krk2.rmfstream.pl/rmf_gamemusic';
 let changed=false;
 stations=stations.map(s=>{if(s.url!==url||s.name!=='RMF - Game Music')return s;changed=true;return {...s,name:'RMF - K-pop',picon:'RMF - K-pop.png'}});
 if(changed)saveList();
}
function migrateFara067(){
 if(read('playlist_fara_067',false))return;
 const dropped=new Set();stations=stations.filter(s=>{if(s.name==='Radio Fara'&&['http://62.133.128.22:8000/;','https://62.133.128.22:8000/;'].includes(s.url)){dropped.add(s.url);return false}return true});
 if(dropped.size){for(const u of dropped)fav.delete(u);if(dropped.has(read('last','')))write('last','');saveList()}
 write('playlist_fara_067',true);
}
function migratePlusGniezno062(){
 if(read('playlist_plus_gniezno_062',false))return;
 const oldUrls=new Set(['https://waw.ic.smcdn.pl/4990-1.mp3','https://waw.ic.smcdn.pl/4070-1.mp3']);
 const next='https://pl01.cdn.eurozet.pl/plu-gnz.mp3';
 let changed=false;
 stations=stations.map(s=>{
  if(!oldUrls.has(s.url)||!['Radio Plus','Radio Plus Warszawa'].includes(s.name))return s;
  changed=true;return {...s,name:'Radio Plus Gniezno',url:next,picon:'Radio Plus Gniezno.png'};
 });
 if(changed){
  stations=stations.filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i);
  for(const old of oldUrls)if(fav.delete(old))fav.add(next);
  if(oldUrls.has(read('last','')))write('last',next);
  saveList();
 }
 write('playlist_plus_gniezno_062',true);
}
// END BROADCASTER METADATA 152

function beginRds(s,a,url,id,cors,attempt,started){
 endRds(false);
 if(noMetadata(s)){$('songTitle').textContent=s.name;$('songTitle').title='Stacja bez RDS';media(s);return}
 const broadcaster=broadcasterSource(s),workerId=workerId082(s),daily=DAILY_SCHEDULE_087_IDS.has(workerId);
 const statusSources=alternateStatusSources(s,url);
 const programSource=officialProgramSource(s),musicSource=officialMusicSource(s);
 const r={station:s,audio:a,url,id,cors,attempt,started,statusSources,programSource,musicSource,candidates:[...new Set([programSource,musicSource?.url,...statusSources.keys(),...rdsCandidates(s,url)].filter(Boolean))],cursor:0,preferred:null,title:'',kind:null,lastTimed:0,controller:null,timer:null,cleanup:null,lastMusicSuccess:0};
 rdsSession=r;$('songTitle').textContent='Czekam na tytuł utworu…';$('songTitle').title='';
 r.cleanup=a?watchTimedRds(r):null;
 const valid=()=>rdsSession===r&&seq===id&&(a?audio===a&&!a.paused:!!wasmSession&&mode==='play');
 let primarySeen=null,primaryAt=0,primaryNext=0;
 let primaryMisses092=0,tunepingOfficialNext=0;
 const tunepingRoute=tunepingRoute099(broadcaster),tunepingPilot=!!tunepingRoute;
 const schedule=ms=>{if(valid())r.timer=setTimeout(poll,ms)};
 async function poll(){
  if(!valid())return;
  if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return}
  if(!broadcaster&&!r.candidates.length){if(!r.title)$('songTitle').textContent=s.name;return}
  if(broadcaster&&Date.now()>=primaryNext){
   const controller=new AbortController();r.controller=controller;
   controller.rdsTrace=(u,phase,detail)=>{if(valid())logAttempt(s,u,cors,attempt,started,'RDS_PRIMARY_'+phase,detail)};
   let result;
   if(tunepingPilot&&Date.now()<tunepingOfficialNext){
    result=emptyMeta('RMF_OFFICIAL_COOLDOWN');
   }else{
    logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_PRIMARY_ATTEMPT',broadcaster.type);
    result=daily?await fetchDailySchedule087(r,workerId,controller):await fetchBroadcaster(broadcaster,controller);
    if(!valid())return;
    if(tunepingPilot&&!result.title)tunepingOfficialNext=Date.now()+TUNEPING_RMF_RETRY_MS;
    logAttempt(s,result.source||broadcaster.id,cors,attempt,started,'RDS_PRIMARY_RESULT',result.reason+'; kind='+(result.kind||(result.title?'track':'none'))+(result.workerDetail?'; '+result.workerDetail:''));
   }
   if(!valid())return;r.controller=null;
   if(['lubuskie-105','scoped-worker-105','regional-track-108','prk-week-108'].includes(broadcaster.type)){
    const source=result.source||(broadcaster.type==='scoped-worker-105'?WORKER_RDS_082_BASE+broadcaster.id:broadcaster.id);
    if(result.title&&result.kind==='programme'){
     const changed=r.title!==result.title||r.kind!=='programme';r.title=result.title;r.kind='programme';
     $('songTitle').textContent=programmeDisplay088(result.title);$('songTitle').title='Oficjalna ramówka';
     media(s,result.title);if(changed)logAttempt(s,source,cors,attempt,started,'RDS_PROGRAM',result.title);
    }else if(!result.title||!publishRds(r,result.title,source)){
     r.stability072=null;r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title=result.reason;media(s);
     logAttempt(s,source,cors,attempt,started,'RDS_UNAVAILABLE',result.reason);
    }else if(broadcaster.type==='lubuskie-105')$('songTitle').title='Icecast JSON · '+result.title;
    schedule(result.expiresAt?Math.max(1000,result.expiresAt-Date.now()):broadcaster.type==='lubuskie-105'?15000:30000);return;
   }
   if(broadcaster.type==='kolor'&&!result.title){
    const c=new AbortController();r.controller=c;
    c.rdsTrace=controller.rdsTrace;
    const fallback={type:'revma',id:'zbq79057xd3vv',station:s.name};
    const endpoint='https://www.revma.com/api/stations/zbq79057xd3vv/now_playing/';
    logAttempt(s,endpoint,cors,attempt,started,'RDS_PRIMARY_ATTEMPT','kolor revma fallback');
    const alternative=await fetchBroadcaster(fallback,c);
    if(!valid())return;r.controller=null;
    logAttempt(s,endpoint,cors,attempt,started,'RDS_PRIMARY_RESULT',alternative.reason);
    if(alternative.title)result={...alternative,source:endpoint};
   }
   // Each fallback gets its own request budget, even when the primary request timed out.
   if(!daily&&(!result.title||result.kind)){
    for(const trial of nativeRdsTrials081(broadcaster)){
     if(workerId&&externalTrial083(trial))continue;
     if(result.title&&result.kind==='programme'&&trial.type.endsWith('schedule-081'))continue;
     const c=new AbortController();r.controller=c;c.rdsTrace=controller.rdsTrace;
     const endpoint=trial.endpoint||trial.id;
     logAttempt(s,endpoint,cors,attempt,started,'RDS_TRIAL_081_ATTEMPT',trial.type);
     const alternative=await fetchBroadcaster({...trial,station:s.name,url:s.url},c);
     if(!valid())return;r.controller=null;
     logAttempt(s,endpoint,cors,attempt,started,'RDS_TRIAL_081_RESULT',alternative.reason+'; kind='+(alternative.kind||(alternative.title?'track':'none'))+(trial.type==='tuneping-rmf-099'&&!alternative.title&&alternative.detail?'; '+alternative.detail:''));
     if(alternative.title&&(!result.title||!alternative.kind)){result={...alternative,source:endpoint};if(!alternative.kind)break;}
    }
   }
   if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return;}
   // Composer channels: use verified official Worker only when direct metadata and Tuneping fail.
   if(tunepingPilot&&!result.title&&['251','252'].includes(String(broadcaster.id))){
    const c=new AbortController();r.controller=c;
    const id='rmf'+broadcaster.id,endpoint=WORKER_RDS_082_BASE+id;
    const alternative=await fetchBroadcaster({type:'scoped-worker-105',id,station:s.name,url:s.url},c);
    if(!valid())return;r.controller=null;
    logAttempt(s,endpoint,cors,attempt,started,'RDS_TRIAL_081_RESULT',alternative.reason);
    if(alternative.title)result=alternative;
   }
   // Official RMF first, exact Tuneping fallback.
   if(tunepingPilot){
    clearTimeout(r.workerExpiry082);
    const source=result.source||broadcaster.id;
    const validTitle=result.title&&(!result.expiresAt||result.expiresAt>Date.now());
    const published=validTitle&&(result.kind==='programme'&&source===tunepingRoute.id?publishTunepingProgramme104(r,result.title,source):publishRds(r,result.title,source));
    if(published){
     if(result.source===tunepingRoute.id){
      logAttempt(s,result.source,cors,attempt,started,'RDS_TUNEPING_RESULT',result.reason+'; '+(result.detail||''));
      const expected=result.title,timedAt=r.lastTimed;
      r.workerExpiry082=setTimeout(()=>{if(valid()&&r.title===expected&&r.lastTimed===timedAt){r.title='';r.kind=null;r.stability072=null;$('songTitle').textContent=s.name;$('songTitle').title='TUNEPING_STALE';$('tunepingCredit099').hidden=true;media(s);logAttempt(s,tunepingRoute.id,cors,attempt,started,'RDS_STALE','Tuneping freshness expired');}},Math.max(0,result.expiresAt-Date.now()));
     }
    }else{
     r.stability072=null;r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title='Tuneping: brak aktualnych metadanych';$('tunepingCredit099').hidden=true;media(s);
     logAttempt(s,tunepingRoute.id,cors,attempt,started,'RDS_UNAVAILABLE','RMF/Tuneping: no valid track');
    }
    schedule(result.expiresAt?Math.min(TUNEPING_POLL_MS,Math.max(1000,result.expiresAt-Date.now())):TUNEPING_POLL_MS);return;
   }
   // Untimed metadata may be unchanged during an advert or a spoken break.
   if((['zpr','tuba','revma','parada','nasze','afera','maxx','gniezno-shoutcast'].includes(broadcaster.type)||result.source==='https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/'||broadcaster.type==='muzyczne-text'&&!result.source)&&result.title&&!result.kind){
    if(primarySeen!==result.title){primarySeen=result.title;primaryAt=Date.now()}
    else if(Date.now()-primaryAt>(broadcaster.type==='gniezno-shoutcast'?300000:broadcaster.type==='maxx'?480000:720000))result=emptyMeta('BROADCASTER_UNCHANGED');
   }else if(result.kind){primarySeen=null;primaryAt=0}
   if(result.reason==='BROADCASTER_UNCHANGED'&&broadcaster.type==='gniezno-shoutcast'){
    r.stability072=null;r.kind='history';r.title=primarySeen||'';$('songTitle').textContent='Nieaktualne RDS: '+(primarySeen||s.name);$('songTitle').title='Nadawca nie zmienia metadanych';media(s);logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_STALE',primarySeen||'');schedule(30000);return;
   }
   if(workerId){
    // Native HLS/ICY and exact browser-visible metadata always take precedence.
    // Probe the same selected stream only, never relay audio through the Worker.
    if(rankRds082(result)<4){
     for(const [endpoint,entry] of statusSources){
      const c=new AbortController();r.controller=c;
      const direct=await fetchStatusTitle(entry,c);
      if(!valid())return;r.controller=null;
      logAttempt(s,endpoint,cors,attempt,started,'RDS_DIRECT_082_RESULT',direct.reason+(direct.title?'; candidate='+cleanRds(direct.title):''));
      if(combinedMeta(direct.title).title&&!rdsNoise(direct.title,s)){result={...direct,source:endpoint};break;}
     }
     if(rankRds082(result)<4){
      const c=new AbortController();r.controller=c;
      const direct=await fetchIcyTitle(url,c);
      if(!valid())return;r.controller=null;
      logAttempt(s,url,cors,attempt,started,'RDS_DIRECT_082_RESULT',direct.reason+(direct.title?'; candidate='+cleanRds(direct.title):''));
      if(combinedMeta(direct.title).title&&!rdsNoise(direct.title,s))result={...direct,source:url};
     }
    }
    if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return;}
    if(!daily&&rankRds082(result)<4&&result.kind!=='partial'&&valid()&&mode==='play'){
     const endpoint=WORKER_RDS_082_BASE+workerId;let alternative;
     if(workerDue082(workerId)){
      const c=new AbortController();r.controller=c;
      logAttempt(s,endpoint,cors,attempt,started,'RDS_WORKER_ATTEMPT','fallback; direct='+result.reason);
      alternative=await fetchWorker082(s,c);
      if(!valid())return;r.controller=null;
      logAttempt(s,endpoint,cors,attempt,started,'RDS_WORKER_RESULT',alternative.reason+'; kind='+(alternative.kind||(alternative.title?'track':'none'))+'; '+(alternative.workerDetail||''));
      if(alternative.title&&alternative.expiresAt>Date.now())workerCache083.set(workerId,alternative);else workerCache083.delete(workerId);
     }else{
      alternative=cachedWorker083(workerId);
      logAttempt(s,endpoint,cors,attempt,started,'RDS_WORKER_COOLDOWN',alternative.title?'REUSE_FRESH_RESPONSE':'NO_FRESH_RESPONSE');
     }
     if(rankRds082(alternative)>rankRds082(result)&&!rdsNoise(alternative.title,s))result=alternative;
    }
    // External direct routes only after official routes, including the Worker, failed to yield track/partial data.
    if(!result.title||result.kind==='programme'||result.kind==='history'){
     for(const trial of nativeRdsTrials081(broadcaster).filter(externalTrial083)){
      const c=new AbortController();r.controller=c;c.rdsTrace=controller.rdsTrace;
      const endpoint=trial.endpoint||trial.id;
      logAttempt(s,endpoint,cors,attempt,started,'RDS_EXTERNAL_083_ATTEMPT',trial.type);
      const alternate=await fetchBroadcaster({...trial,station:s.name,url:s.url},c);
      if(!valid())return;r.controller=null;
      logAttempt(s,endpoint,cors,attempt,started,'RDS_EXTERNAL_083_RESULT',alternate.reason+'; kind='+(alternate.kind||(alternate.title?'track':'none')));
      if(rankRds082(alternate)>rankRds082(result)&&!rdsNoise(alternate.title,s)){result={...alternate,source:endpoint};if(rankRds082(result)===4)break;}
     }
    }
    if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return;}
    if(['nasze','parada','katowice','olsztyn'].includes(workerId)&&rankRds082(result)===4&&
      (result.untimed||result.source===broadcaster.id||!result.source)&&
      !acceptUntimed083(workerId,result.title)){
      workerCache083.delete(workerId);result=emptyMeta('WORKER_UNTIMED_UNCHANGED');
      logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_STALE','Untimed metadata unchanged >720s');
    }
    clearTimeout(r.workerExpiry082);
    if(!result.title||rdsNoise(result.title,s)||(result.expiresAt&&result.expiresAt<=Date.now())){
     r.stability072=null;r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title='';media(s);
     if(!daily)logAttempt(s,WORKER_RDS_082_BASE+workerId,cors,attempt,started,'RDS_UNAVAILABLE','NO_VALID_METADATA');schedule(30000);return;
    }
    if(result.expiresAt){
     const expected=result.title,timedAt=r.lastTimed;
     r.workerExpiry082=setTimeout(()=>{if(valid()&&r.title===expected&&r.lastTimed===timedAt){r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title='';media(s);}},Math.max(0,result.expiresAt-Date.now()));
    }
   }
   if(result.title&&result.kind&&['357','afera'].includes(broadcaster.type)&&!r.lastTimed){
    const directController=new AbortController();r.controller=directController;
    const direct=await fetchIcyTitle(url,directController);
    if(!valid())return;r.controller=null;
    if(combinedMeta(direct.title).title&&publishRds(r,direct.title,url)){schedule(30000);return}
   }
   if(result.title&&result.kind==='programme'){
    const changed=r.title!==result.title||r.kind!=='programme';r.title=result.title;r.kind='programme';
    $('songTitle').textContent=programmeDisplay088(result.title);$('songTitle').title=result.history?'Ostatnio grano: '+result.history:result.staleSchedule?'Ostatnia zapisana ramówka (nieaktualizowana)':'Oficjalna ramówka';
    media(s,result.title);if(changed)logAttempt(s,result.source||broadcaster.id,cors,attempt,started,'RDS_PROGRAM',result.title);schedule(30000);return;
   }
   if(result.title&&(result.kind==='history'||result.kind==='partial')){
    const changed=r.title!==result.title||r.kind!==result.kind;r.title=result.title;r.kind=result.kind;r.lastNonTrack081=Date.now();
    $('songTitle').textContent=nonTrackDisplay085(result,s);
    $('songTitle').title=result.kind==='history'?'Ostatnio grano ('+result.at+'): '+result.title:(result.source?.startsWith(WORKER_RDS_082_BASE)?'AMIGAnRADIO-RDS · '+result.title:result.title);media(s);
    if(changed)logAttempt(s,result.source||broadcaster.id,cors,attempt,started,result.kind==='history'?'RDS_HISTORY':'RDS_PARTIAL',result.title);
    if(changed)logAttempt(s,result.source||broadcaster.id,cors,attempt,started,'RDS_DISPLAY_085',JSON.stringify({kind:result.kind,at:result.at||null,text:$('songTitle').textContent}));
    schedule(30000);return;
   }
   if(['euro','zpr'].includes(broadcaster.type)){
    if(result.title)primaryMisses092=0;
    else if(result.reason==='BROADCASTER_NO_TRACK'&&primaryMisses092++<2){
     r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title=result.reason;media(s);
     logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_RETRY_NO_TRACK','attempt='+primaryMisses092);schedule(5000);return;
    }
   }
   if(result.title&&publishRds(r,result.title,result.source||broadcaster.id)){
    $('songTitle').title=(result.source?.startsWith(WORKER_RDS_082_BASE)?'AMIGAnRADIO-RDS · ':result.source==='https://malopolskie-media.info/playlista/teraz.html'?'Małopolskie-Media · ':result.source==='https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/'?'Revma JSONP · ':broadcaster.type==='orb-rmf'?'Online Radio Box · ':broadcaster.type==='uradio'?'URadio · ':broadcaster.type==='gniezno-shoutcast'?'SHOUTcast JSON · ':'Oficjalne źródło · ')+result.title; schedule(workerId||broadcaster.type==='pr'||broadcaster.type==='orb-rmf'?30000:15000);return;
   }
   // A live native ID3 update can arrive while the independent metadata request runs.
   if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return}
   if(officialOnly(broadcaster)&&!pending072(s)){
    // If the web API is unavailable, probe only the selected audio, never another station.
    if(!['centrum','nasze','kolor','orb-rmf','maxx','uradio','gniezno-shoutcast'].includes(broadcaster.type)){
     const fallback=new AbortController();r.controller=fallback;
     const direct=await fetchIcyTitle(url,fallback);
     if(!valid())return;r.controller=null;
     if(combinedMeta(direct.title).title&&publishRds(r,direct.title,url)){schedule(30000);return}
    }
    r.stability072=null;r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title=result.reason;media(s);
    logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_UNAVAILABLE',result.reason);schedule(30000);return;
   }
   if(['history','partial'].includes(r.kind)&&Date.now()-(r.lastNonTrack081||0)>60000){r.title='';r.kind=null;$('songTitle').textContent=s.name;$('songTitle').title=result.reason;media(s);}
   logAttempt(s,broadcaster.id,cors,attempt,started,'RDS_PRIMARY_UNAVAILABLE',result.reason);
   primaryNext=Date.now()+(/NETWORK|TIMEOUT|HTTP_403|HTTP_404/.test(result.reason)?60000:30000);
  }
  if(!r.candidates.length){schedule(30000);return}
  const source=r.preferred||r.candidates[r.cursor%r.candidates.length];
  const controller=new AbortController();r.controller=controller;
  const endpoint=r.statusSources.get(source);
  const program=source===r.programSource,music=source===r.musicSource?.url;
  logAttempt(s,source,cors,attempt,started,'RDS_SOURCE_ATTEMPT',program?'programme':music?'music':endpoint?'status':'icy');
  const result=program?await fetchOfficialProgram(source,controller):music?await fetchOfficialMusic(r.musicSource,controller):endpoint?await fetchStatusTitle(endpoint,controller):await fetchIcyTitle(source,controller);
  if(!valid())return;r.controller=null;
  logAttempt(s,source,cors,attempt,started,'RDS_SOURCE_RESULT',result.reason+(result.detail?'; '+result.detail:''));
  if(program&&result.title&&publishProgram(r,result.title,source)){schedule(30000);return;}
  if(program&&r.kind==='programme'){r.title='';r.kind=null;$('songTitle').textContent='Brak aktualnej audycji';$('songTitle').title='';media(s);}
  if(!program&&result.title&&publishRds(r,result.title,source)){
   if(music)r.lastMusicSuccess=Date.now();
   if(result.reason==='OK_AUDITED_INTERVAL')logAttempt(s,source,cors,attempt,started,'RDS_ICY_INTERVAL_CONFIRMED','8192; poprawna ramka ICY');
   schedule(music&&r.musicSource.type==='revma-hls'?10000:music&&r.musicSource.type==='eurozet'?30000:15000);return;
  }
  if(music&&((r.musicSource.type==='eurozet'&&['EUROZET_NO_RECENT','EUROZET_AMBIGUOUS'].includes(result.reason))||(r.musicSource.type==='zpr'&&result.reason==='ZPR_NO_TRACK')||(r.musicSource.type==='eurozet-live'&&result.reason==='EUROZET_LIVE_NO_TRACK')||['RADIO357_NO_TRACK','WEEKEND_NO_TRACK'].includes(result.reason))){
   if(r.title){r.title='';r.kind=null;media(s);}
   $('songTitle').textContent='Brak aktualnego tytułu';$('songTitle').title=result.reason;
   r.preferred=source;logAttempt(s,source,cors,attempt,started,'RDS_UNAVAILABLE',result.reason);schedule(30000);return;
  }
  if(music&&r.preferred===source&&r.title&&Date.now()-r.lastMusicSuccess>45000){r.title='';r.kind=null;$('songTitle').textContent='Brak aktualnych metadanych';$('songTitle').title='';media(s);}
  if(r.lastTimed&&Date.now()-r.lastTimed<90000){schedule(15000);return}
  r.stability072=null;r.preferred=null;r.cursor=(r.candidates.indexOf(source)+1)%r.candidates.length;
  if(result.title&&rdsNoise(result.title,s)&&r.title){r.title='';$('songTitle').textContent='Brak tytułu utworu';$('songTitle').title='';media(s);}
  if(result.reason!=='CANCELLED')logAttempt(s,source,cors,attempt,started,'RDS_UNAVAILABLE',result.title&&rdsNoise(result.title,s)?'NON_TRACK_METADATA':result.reason);
  if(!r.title){$('songTitle').textContent=result.title&&rdsNoise(result.title,s)?'Brak tytułu utworu':result.reason==='CORS_OR_NETWORK'||result.reason==='ICY_METAINT_UNAVAILABLE'?'RDS niedostępne w przeglądarce':'Czekam na tytuł utworu…';$('songTitle').title=result.reason;}
  schedule(r.cursor===0?15000:1000);
 }
 schedule(1500);
}

// Preserve the original URL as the stable station and favourites key.
function streamCandidates(s,testDSP=false){
 const officialMount=lubuskieSource105(s);
 if(officialMount)return [new URL(officialMount,LUBUSKIE_105_STATUS).href];
 const original=new URL(s.url);
 const key=s.name==='Radio Fara'&&/^https?:\/\/62\.133\.128\.22:8000\//.test(s.url)?'http://62.133.128.22:8000/;':s.url;
 const known=Object.prototype.hasOwnProperty.call(alternatives,key)&&Array.isArray(alternatives[key])?alternatives[key]:[];
 let primary=original.href;
 if(original.protocol==='http:'&&location.protocol==='https:'){
  if(/^\d+\.\d+\.\d+\.\d+$/.test(original.hostname)||original.hostname.startsWith('['))primary=null;
  else{original.protocol='https:';primary=original.href}
 }
 if((s.url.startsWith('http:')&&known.length)||(s.name==='Radio Fara'&&key==='http://62.133.128.22:8000/;'))primary=null;
 const sources=[PREFERRED_DSP[s.url],...(s.url.startsWith('http:')?known:[]),primary,...known].filter(u=>u&&safeUrl(u)&&(location.protocol!=='https:'||u.startsWith('https:')));
 const verified=dspChecks[s.url];
 const trials=(DSP_TRIAL_URLS[s.url]||[]).filter(u=>safeUrl(u)&&u.startsWith('https:'));
 if(verified?.confirmed&&trials.includes(verified.url)&&!Object.hasOwn(EXTRA_SPEED_MIRRORS,s.url)&&(!RMF_TEST_MIRRORS[s.url]?.includes(verified.url)||(startupStats[s.url]?.url===verified.url&&startupStats[s.url]?.ms<=STARTUP_LIMIT_MS)))sources.unshift(verified.url);
 const last=Object.prototype.hasOwnProperty.call(goodStreams,s.url)?goodStreams[s.url]:null;
 const preferredMse=CONFIRMED_MP3_MSE[s.url];
 const stable=[...new Set([...(Object.hasOwn(EXTRA_SPEED_MIRRORS,s.url)?[PREFERRED_DSP[s.url]]:[]),preferredMse,...(verified?.confirmed&&sources.includes(verified.url)?[verified.url]:[]),PREFERRED_DSP[s.url],...(sources.includes(last)&&goodModes[s.url]?.cors===true?[last]:[]),...sources].filter(Boolean))].filter(u=>s.name!=='Antyradio - Classic Rock'||u!==s.url);
 if(s.name==='Antyradio - Classic Rock'&&s.url==="https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5")stable.push('https://an.cdn.eurozet.pl/ANTCLA.mp3');
 return testDSP?[...new Set([...stable,...trials])]:[...new Set(stable)];
}
function supportsMp3Mse(){return typeof MediaSource!=='undefined'&&typeof MediaSource.isTypeSupported==='function'&&MediaSource.isTypeSupported('audio/mpeg')}
function attachMp3Mse(a,url,phases,started){
 const stamp=name=>{if(phases[name]===undefined)phases[name]=Math.round(performance.now()-started)};
 const ms=new MediaSource(),objectUrl=URL.createObjectURL(ms),controller=new AbortController();
 let reader=null,closed=false,sb=null;
 const cleanup=()=>{closed=true;controller.abort();if(reader)reader.cancel().catch(()=>{});URL.revokeObjectURL(objectUrl)};
 mp3Cleanup=cleanup;
 const append=bytes=>new Promise((resolve,reject)=>{
  const finish=(error)=>{sb.removeEventListener('updateend',done);sb.removeEventListener('error',fail);controller.signal.removeEventListener('abort',abort);error?reject(error):resolve()};
  const done=()=>finish(),fail=()=>finish(Error('MSE SourceBuffer error')),abort=()=>finish(Error('MSE cancelled'));
  if(closed)return reject(Error('MSE cancelled'));
  sb.addEventListener('updateend',done,{once:true});sb.addEventListener('error',fail,{once:true});controller.signal.addEventListener('abort',abort,{once:true});
  try{sb.appendBuffer(bytes)}catch(e){finish(e)}
 });
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 ms.addEventListener('sourceopen',async()=>{
  if(closed)return;
  try{
   stamp('sourceopen');sb=ms.addSourceBuffer('audio/mpeg');stamp('fetchStart');
   const res=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
   stamp('headers');phases.mime=res.headers.get('content-type')||'';
   if(!res.ok||!res.body)throw Error('MSE HTTP '+res.status);
   const mime=(res.headers.get('content-type')||'').toLowerCase();
   if(mime&&!/audio\/(mpeg|mp3|x-mpeg)|application\/octet-stream/.test(mime))throw Error('MSE nieobsługiwany MIME: '+mime);
   reader=res.body.getReader();
   while(!closed){
    if(sb.buffered.length){
     const end=sb.buffered.end(sb.buffered.length-1);
     if(end-a.currentTime>8){await wait(150);continue}
     if(a.currentTime>30&&sb.buffered.start(0)<a.currentTime-20){
      sb.remove(0,a.currentTime-15);while(sb.updating&&!closed)await wait(40);
     }
    }
    const {value,done}=await reader.read();if(closed)return;
    if(done)throw Error('MSE koniec strumienia');
    if(value?.length){stamp('firstBytes');if(phases.firstChunkBytes===undefined)phases.firstChunkBytes=value.length;await append(value);stamp('firstAppend');}
   }
  }catch(e){if(!closed){a.dataset.mseError=String(e.message||e);cleanup();a.dispatchEvent(new Event('error'))}}
 },{once:true});
 a.src=objectUrl;
}
function attachStream(a,url,engine='auto',phases={},started=performance.now()){
 if(engine==='mp3mse'){attachMp3Mse(a,url,phases,started);return}
 if(!/\.m3u8(?:$|[?#])/i.test(url)||(engine!=='hlsjs'&&a.canPlayType('application/vnd.apple.mpegurl'))){a.src=url;return}
 if(!window.Hls||!Hls.isSupported())throw Error('HLS niedostępny w tej przeglądarce');
 const instance=new Hls({enableWorker:true});hls=instance;
 instance.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal&&hls===instance&&audio===a)a.dispatchEvent(new Event('error'))});
 instance.loadSource(url);instance.attachMedia(a);
}
function playWithTimeout(a,timeout){
 let timer,onError;
 const failure=new Promise((_,reject)=>{onError=()=>reject(Error(audio===a&&a.dataset.mseError?a.dataset.mseError:'Błąd strumienia'));a.addEventListener('error',onError,{once:true});timer=setTimeout(()=>reject(Error('Przekroczono czas połączenia')),timeout)});
 let request;try{request=isIOS?Promise.resolve(a.play()):Promise.resolve().then(()=>a.play())}catch(e){request=Promise.reject(e)}
 return Promise.race([request,failure]).finally(()=>{clearTimeout(timer);a.removeEventListener('error',onError)});
}
async function verifyPCM(id,ms=5000){
 const until=performance.now()+(isIOS?Math.max(ms,8000):ms);let peak=0,rawPeak=0,positive=0,lastSample=-Infinity;
 const checkedGraph=graph,checkedAudio=audio;
 while(id===seq&&graph===checkedGraph&&audio===checkedAudio&&performance.now()<until){
  if(graph&&audio?.error)return {ok:false,db:null};
  if(graph&&ctx?.state==='running'&&!audio.paused&&!audio.ended){
   const t=ctx.currentTime;
   const windowSeconds=Math.max(...graph.an.map(a=>a.fftSize))/ctx.sampleRate;
   if(t-lastSample>=windowSeconds){
    lastSample=t;
    let rms=0;
    for(let i=0;i<graph.an.length;i++){
     const b=graph.buffers[i];graph.an[i].getFloatTimeDomainData(b);
     let sum=0;for(const x of b)sum+=x*x;
     rms=Math.max(rms,Math.sqrt(sum/b.length));
    }
    if(graph.raw){graph.raw.getFloatTimeDomainData(graph.rawBuffer);let sum=0;for(const x of graph.rawBuffer)sum+=x*x;rawPeak=Math.max(rawPeak,Math.sqrt(sum/graph.rawBuffer.length));}
    peak=Math.max(peak,rms);
    positive=rms>0.0001?positive+1:0;
    if(positive>=3)return {ok:true,db:Math.round(20*Math.log10(peak))};
   }
  }
  await new Promise(resolve=>setTimeout(resolve,25));
 }
 return {ok:false,db:peak>0?Math.round(20*Math.log10(peak)):null,rawPeak,context:ctx?.state,ready:audio?.readyState,position:audio?.currentTime};
}
async function start(s,forceDirect=false,plan=null,index=0,testDSP=false,skipWasm=false,resumingWasm=false,retryWasm078=0){
 if(!s)return;
 if(isIOS){iosCancel076(true);registerMediaActions076();}
 const backgroundBridge079=!isIOS;
 const keepBridge=(isIOS&&iosMode==='C'&&activeIOSMode==='C'||backgroundBridge079)&&!!wasmBridge&&!forceDirect&&!plan&&!testDSP&&!skipWasm;
 const id=++seq;const sessionStarted=performance.now();retryDirect=false;retryPlan=null;dispose(keepBridge);current=s;write('last',s.url);
 $('stationName').textContent=s.name;$('stationIcon').src=icon(s);$('stationIcon').onerror=()=>{$('stationIcon').onerror=null;$('stationIcon').src='icon.png'};
 updateList();media(s);
 const sources=streamCandidates(s);
 activeIOSMode=isIOS?iosMode:'legacy';
 if(isIOS&&testDSP)activeIOSMode='legacy';
 if(isIOS&&activeIOSMode==='direct')forceDirect=true;
 const experimental=isIOS&&['A','B','C'].includes(activeIOSMode)&&!forceDirect&&!skipWasm&&!plan;
 if(isIOS){configureIOSSession(experimental);mediaLog('IOS_ENGINE_SELECTED','requested='+iosMode+'; effective='+(forceDirect?'direct':experimental?activeIOSMode:'legacy'));}
 const testDirect089=!!(autoTest?.active&&autoTest.directRequested);
 if(testDirect089)forceDirect=true;
 if(!skipWasm&&!plan&&!forceDirect&&(experimental||wasmEnabled)){
  wasmFallbackStation=null;
  const allowAAC=!isIOS&&aacWasmEnabled;
  const url=sources.find(u=>isIOS?(!KNOWN_AAC_URLS.has(u)&&!/\.(m3u8|aac|ogg|opus|flac)(?:$|[?#])/i.test(u)):(!/\.(m3u8|ogg|opus|flac|m4a|mp4)(?:$|[?#])/i.test(u)&&knownFormat(u)!=='other'&&(allowAAC||knownFormat(u)!=='aac')));
  if(!isIOS&&!url&&sources.some(u=>knownFormat(u)==='aac'))logAttempt(s,s.url,true,0,sessionStarted,'WASM_FORMAT_SKIP','AAC rozpoznany; natywny DSP');
  if(url){
   const log=(event,detail='')=>{
    if(id!==seq)return;
    if(!isIOS&&event==='WASM_HTTP'){const mime=detail.match(/mime=(.*)$/)?.[1];if(mime)rememberFormat(url,mime);}
    if(event==='WASM_PCM_CONFIRMED'){try{const info=JSON.parse(detail);sourcePcm={rate:info.rate,channels:info.channels,codec:info.codec||'mp3'};}catch{}}
    logAttempt(s,url,true,0,sessionStarted,event,detail+(isIOS?'; iosEngine='+activeIOSMode+'; context='+(ctx?.state||'none'):''));
   };
   setStatus('WebAssembly: łączenie…','loading');setDsp('Dekoder MP3 → PCM (eksperymentalny)');
   let w;
   try{
    log('WASM_START','mpg123-decoder 0.4.8');
    // Request Web Audio activation before any asynchronous network or decoder work.
    const resume=ensureContext();resume.catch(()=>{});
    const engine=experimental?activeIOSMode:'legacy';
    const bridgePlayback=engine==='C'||backgroundBridge079?createWasmBridge():null;
    w=new window.AmigaWasmStream(ctx,log,engine,{allowAAC,knownCodec:isIOS?'':knownFormat(url),normalizePCM:true,heartbeat:testHeartbeat078,bufferSeconds:!isIOS?8:2.7});
    wasmSession=w;
    const running=w.run(url,resume,()=>{
     if(id!==seq||wasmSession!==w)throw Error('Sesja anulowana');
     createGraph(null,w.input);
    },()=>{
     if(id!==seq||wasmSession!==w||w.paused)return;
     setStatus('Odtwarzanie · WASM DSP'+(experimental?' '+engine:''),'play');setDsp('WebAssembly / PCM → korektor i VU L/R'+(experimental?' · iOS '+engine:''));
     if(isIOS){registerMediaActions076();iosInterruption076('playing');}
     beginRds(s,null,url,id,true,0,sessionStarted);
    },buffering=>{
     if(id!==seq||wasmSession!==w||w.paused)return;
     setStatus(buffering?'WebAssembly: buforowanie…':'Odtwarzanie · WASM DSP'+(experimental?' '+engine:''),buffering?'loading':'play');
     if(!buffering&&!rdsSession)beginRds(s,null,url,id,true,0,sessionStarted);
    });
    if(bridgePlayback){
     const bridgeFailure=bridgePlayback.then(()=>{if(id===seq)log(isIOS?'IOS_BRIDGE_PLAY_OK':'TEST_BRIDGE_PLAY_OK');return new Promise(()=>{});});
     await Promise.race([running,bridgeFailure]);
    }else await running;
    if(id!==seq||wasmSession!==w)return;
    throw Error('Koniec strumienia MP3');
   }catch(e){
    if(id!==seq)return;
    if(w&&wasmSession!==w)return;
    if((w?.paused||isIOS&&iosPending076)&&mode==='pause'){log('WASM_PAUSED_STREAM_ENDED',e.name+': '+e.message);return;}
    if((isIOS&&experimental&&activeIOSMode==='C'||backgroundBridge079)&&retryWasm078<1&&wasmBridge&&w?.hasPCM078&&/Load failed|failed to fetch|network|Timeout danych|Strumień zakończony/i.test(e.message||'')){log(isIOS?'IOS_WASM_RETRY':'TEST_WASM_RETRY','sameBridge=true; '+e.message);start(s,false,null,0,false,false,true,1);return;}
    log('WASM_FALLBACK',e.name+': '+e.message);
    dispose();wasmFallbackStation=s.url;
    // Keep the user's global preference; use the standard engine for this playback only.
    if(experimental)log('IOS_EXPERIMENT_FALLBACK','HTML5 bez DSP; może wymagać ponownego PLAY');
    start(s,experimental,null,0,false,true);return;
   }
  }else{
   logAttempt(s,s.url,true,0,sessionStarted,'WASM_FALLBACK','Brak kandydata MP3; zwykły silnik');wasmFallbackStation=s.url;
   if(experimental||backgroundBridge079)disposeWasmBridge();if(experimental){forceDirect=true;configureIOSSession(false);}
  }
 }

 let testSources=streamCandidates(s,true);
 // Test one independently audited mirror per selection; retain the confirmed URL as fallback.
 if(testDSP&&!plan&&!Object.hasOwn(EXTRA_SPEED_MIRRORS,s.url)&&RMF_TEST_MIRRORS[s.url]?.length){
  if(!mirrorCursor)mirrorCursor=read('rmfMirrorCursor029',{});
  const options=RMF_TEST_MIRRORS[s.url],i=(Number(mirrorCursor[s.url])||0)%options.length;
  const chosen=options[i];mirrorCursor={...mirrorCursor,[s.url]:i+1};write('rmfMirrorCursor029',mirrorCursor);
  testSources=[chosen,...sources.filter(u=>u!==chosen),...testSources.filter(u=>u!==chosen&&!sources.includes(u))];
 }
 const hlsAvailable=!!(window.Hls&&Hls.isSupported());
 const dspAttempts=url=>{
  const native={url,cors:true,engine:'auto'};
  if(KNOWN_AAC_URLS.has(url)||!isIOS&&knownFormat(url)==='aac')return [native];
  if(!/\.m3u8(?:$|[?#])/i.test(url)||!hlsAvailable){
   const remembered=goodModes[s.url];
   const confirmedMse=CONFIRMED_MP3_MSE[s.url]===url||(remembered?.url===url&&remembered.cors&&remembered.engine==='mp3mse');
   const experimental=testDSP&&(FAST_MP3_KEYS.has(s.url)||Object.hasOwn(EXTRA_SPEED_MIRRORS,s.url));
   return supportsMp3Mse()&&(confirmedMse||experimental)&&!/\.m3u8(?:$|[?#])/i.test(url)?(!isIOS?[native,{url,cors:true,engine:'mp3mse'}]:[{url,cors:true,engine:'mp3mse'},native]):[native];
  }
  const mse={url,cors:true,engine:'hlsjs'};
  return document.createElement('audio').canPlayType('application/vnd.apple.mpegurl')?[mse,native]:[mse];
 };
 // Try every eligible DSP source before any direct playback, in all tabs.
 const dspSources=testDSP?testSources:sources;
 const fallback=sources.map(url=>({url,cors:false,engine:'auto'}));
 const recentIOSFailure=isIOS&&!testDSP&&Date.now()-(iosDspFailed[s.url]?.time||0)<30*60*1000;
 const tries=plan||(forceDirect||recentIOSFailure?fallback:[...dspSources.flatMap(dspAttempts),...fallback]);
 if(recentIOSFailure&&!plan)logAttempt(s,s.url,false,0,sessionStarted,'IOS_DIRECT_FIRST','Ostatnia próba DSP nieudana; ponowny test po 30 min lub przez opcje');
 if(!tries.length){recordDSP(s,s.url,false,false,true);updateList();logAttempt(s,s.url,false,0,performance.now(),'BLOCKED','Brak zweryfikowanego adresu HTTPS');setStatus('Brak bezpiecznego adresu HTTPS','stop');setDsp('DSP niedostępne.');notify('Stacja wymaga adresu HTTPS.');return}
 let lastError=null;
 for(let i=index;i<tries.length;i++){
  if(id!==seq)return;
  const {url,cors,engine='auto',decodeRetried=false}=tries[i];const started=performance.now();logAttempt(s,url,cors,i+1,started,'START',engine==='mp3mse'?'MP3 / MSE':engine==='hlsjs'?'HLS.js / MSE':'');
  setStatus('Łączenie… '+(i+1)+'/'+tries.length,'loading');setDsp(cors?'Sprawdzanie dostępu do DSP…':'Próba bez DSP…');
  try{
   const a=audio=createAudio(cors);let resume;
   if(cors){resume=ensureContext();resume.catch(()=>{});createGraph(a)}else applyVolume();
   const phases={};for(const event of ['loadedmetadata','loadeddata','canplay','playing'])a.addEventListener(event,()=>{phases[event]=Math.round(performance.now()-started)},{once:true});
   attachStream(a,url,engine,phases,started);const playback=playWithTimeout(a,engine==='mp3mse'?5000:12000);
   if(resume){if(isIOS){let timer;try{await Promise.all([playback,Promise.race([resume,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('AudioContext nie został uruchomiony')),8000)})])])}finally{clearTimeout(timer)}}else await Promise.all([playback,resume]);}else await playback;
   if(id!==seq)return;
   const mediaMs=Math.round(performance.now()-started);let pcmMs=null;
   if(cors){
    setStatus('Weryfikacja sygnału DSP…','loading');
    const signal=await verifyPCM(id);
    if(id!==seq)return;
    if(!signal.ok){logAttempt(s,url,true,i+1,started,'DSP_NO_SIGNAL','Brak sygnału PCM; '+JSON.stringify(signal)+'; iOS='+isIOS);if(isIOS)rememberIOSFailure(s,url);throw Error('Nie potwierdzono sygnału PCM')}
    logAttempt(s,url,true,i+1,started,'DSP_CONFIRMED','Rzeczywisty sygnał PCM; RMS do '+signal.db+' dBFS');
    pcmMs=Math.round(performance.now()-started)-mediaMs;
    recordDSP(s,url,true);clearIOSFailure(s);
   }else{recordDSP(s,url,false);}
   const totalMs=Math.round(performance.now()-sessionStarted);
   goodStreams={...goodStreams,[s.url]:url};write('goodStreams',goodStreams);goodModes={...goodModes,[s.url]:{url,cors,engine}};write('goodModes',goodModes);if(cors)recordStartup(s,url,totalMs,mediaMs,pcmMs);logAttempt(s,url,cors,i+1,started,'PLAYING',(engine==='mp3mse'?'MP3 / MSE; ':engine==='hlsjs'?'HLS.js / MSE; ':'')+'mediaReadyMs='+mediaMs+'; pcmCheckMs='+(pcmMs??'n/a')+'; totalStartupMs='+totalMs+'; phases='+JSON.stringify(phases));updateList();
   setDsp(cors?'DSP / rzeczywiste poziomy PCM L/R':'Tryb bez DSP (CORS lub Web Audio).');
   const playing=()=>{if(id===seq && audio===a && !a.paused){
    const wasPaused=mode==='pause'||pausedBySystem;
    pausedBySystem=false;setStatus(cors?'Odtwarzanie · DSP':'Odtwarzanie · bez DSP','play');
    if(isIOS){registerMediaActions076();iosInterruption076('playing');}
    if(wasPaused){mediaLog('MEDIA_RESUMED');beginRds(s,a,url,id,cors,i+1,started);}
   }};playing();
   // An Android audio-focus pause can arrive as an element event instead of a Media Session action.
   a.onpause=()=>{if(id===seq && audio===a && a.paused && mode!=='stop'){
    if(mode!=='pause'){pausedBySystem=true;endRds(false);setStatus('Pauza systemowa','pause');mediaLog('MEDIA_ELEMENT_PAUSE');}
    if(isIOS)iosInterruption076('element');
   }};
   a.onplay=()=>{if(id===seq && audio===a && graph && ctx?.state!=='running')ctx?.resume().catch(e=>mediaLog('MEDIA_CONTEXT_ERROR',e.name));};
   resumeExisting=async()=>{
    if(id!==seq||audio!==a||resumeBusy)return;
    resumeBusy=true;mediaLog('MEDIA_RESUME_REQUEST');
    try{
     // Reuse the already authorised element and media session; do not destroy it on audio-focus loss.
     if(a.seekable.length){const end=a.seekable.end(a.seekable.length-1);if(Number.isFinite(end)&&end-a.currentTime>3)a.currentTime=Math.max(a.seekable.start(a.seekable.length-1),end-1);}
     const tasks=[a.play()];if(cors&&ctx?.state!=='running')tasks.push(ctx.resume());
     await Promise.all(tasks);
     if(id===seq && audio===a){playing();if(!rdsSession)beginRds(s,a,url,id,cors,i+1,started);}
    }catch(e){if(id===seq&&audio===a){mediaLog('MEDIA_RESUME_FAILED',e.name+': '+e.message);setStatus('Wznowienie nieudane — naciśnij ▶','pause');if(e.name!=='NotAllowedError')start(s,false,tries,i,testDSP);}}
    finally{if(id===seq)resumeBusy=false;}
   };
   a.onwaiting=()=>{if(id===seq&&mode!=='pause')setStatus('Buforowanie…','loading')};a.onplaying=playing;
   a.addEventListener('timeupdate',()=>{if(id===seq&&audio===a)testHeartbeat078();});
   a.addEventListener('stalled',()=>{if(id===seq&&audio===a)mediaLog('BG_ELEMENT_STALLED');});
   const next=()=>{if(id===seq){if(mode==='pause'||a.paused&&pausedBySystem){mediaLog('MEDIA_PAUSED_STREAM_ENDED');return;}logAttempt(s,url,cors,i+1,started,'INTERRUPTED',a.error?.message||'Strumień przerwany');delete goodModes[s.url];write('goodModes',goodModes);delete goodStreams[s.url];write('goodStreams',goodStreams);start(s,false,tries,i+1,testDSP)}};
   a.onerror=next;a.onended=next;
   beginRds(s,a,url,id,cors,i+1,started);
   return;
  }catch(e){
   if(id!==seq)return;lastError=e;const mediaErrorCode=audio?.error?.code;logAttempt(s,url,cors,i+1,started,'FAILED',e.name+': '+e.message+(audio?.error?' | media '+audio.error.code+' '+audio.error.message:''));dispose();
   if(cors&&mediaErrorCode===3&&!decodeRetried&&e.name!=='NotAllowedError'){tries.splice(i+1,0,{url,cors,engine,decodeRetried:true});logAttempt(s,url,true,i+1,started,'RETRY_DECODE','Jednorazowa ponowna próba DSP po błędzie dekodowania');}
   if(e.name==='NotAllowedError'){const directIndex=isIOS&&cors?tries.findIndex((t,j)=>j>i&&!t.cors):-1;const nextIndex=directIndex>=0?directIndex:i;retryDirect=!tries[nextIndex].cors;retryPlan={plan:tries,index:nextIndex,testDSP};setStatus('Naciśnij ▶, aby odtworzyć','stop');setDsp('Oczekiwanie na zgodę systemu na odtwarzanie.');return}
  }
 }
 delete goodStreams[s.url];write('goodStreams',goodStreams);delete goodModes[s.url];write('goodModes',goodModes);
 recordDSP(s,s.url,false,false,true);updateList();setStatus('Brak połączenia ze stacją','stop');setDsp('DSP niedostępne.');notify('Sprawdzono dostępne adresy. '+(lastError?.message||'Strumień niedostępny.'));
}
function stop(){flushLogs089();if(isIOS)iosCancel076();seq++;retryPlan=null;retryDirect=false;dispose();setStatus('Zatrzymano','stop');setDsp('DSP dostępne dla strumieni z CORS.')}
function pause(system=false){
 if(!system)flushLogs089();
 if(isIOS&&!system)iosCancel076();
 if(wasmSession){
  if(isIOS&&['A','B','C'].includes(activeIOSMode)){
   if(mode==='pause'&&wasmSession.paused){mediaLog('WASM_PAUSE_ALREADY');return;}
   wasmSession.pause();endRds(false);
   setStatus(system?'Pauza systemowa':'Pauza','pause');
   if(wasmBridge){wasmBridge.element.pause();}
   else if(ctx&&ctx.state==='running'){ctx.suspend().catch(e=>mediaLog('WASM_CONTEXT_SUSPEND_FAILED',e.name));}
   mediaLog('WASM_PAUSE_RETAINED','bridgeRetained='+!!wasmBridge);return;
  }
  seq++;dispose();setStatus(system?'Pauza systemowa':'Pauza','pause');mediaLog('WASM_PAUSE');return;
 }
 if(iosSample){stop();return;}
 if(!audio)return;
 if(!resumeExisting){seq++;dispose();setStatus('Pauza','pause');mediaLog('MEDIA_PAUSE_CONNECTING');return;}
 pausedBySystem=system;endRds(false);setStatus(system?'Pauza systemowa':'Pauza','pause');audio.pause();
 mediaLog(system?'MEDIA_SYSTEM_PAUSE':'MEDIA_USER_PAUSE');
}
function play(){
 testSystemPlay079();
 if(isIOS){if(navigator.audioSession?.state==='interrupted'||ctx?.state==='interrupted'){iosWanted076=true;iosInterruption076('play');return;}iosCancel076(true);registerMediaActions076();}
 if(wasmSession&&isIOS&&(wasmSession.paused||wasmSession.stopped)&&mode==='pause'){
  mediaLog('WASM_RESUME_RECONNECT','sameBridge='+!!wasmBridge);
  start(current,false,null,0,false,false,true);return;
 }
 if(wasmSession){if(ctx?.state!=='running')ctx?.resume().catch(e=>{mediaLog('WASM_CONTEXT_RESUME_FAILED',e.name);setStatus('Wznów dźwięk przyciskiem PLAY','pause');});if(wasmBridge?.element.paused)wasmBridge.element.play().catch(e=>{mediaLog('IOS_BRIDGE_RESUME_FAILED',e.name);setStatus('Wznów dźwięk przyciskiem PLAY','pause');});return;}
 if(resumeExisting && audio && (audio.paused||mode==='pause'||ctx&&graph&&ctx.state!=='running')){resumeExisting();return;}
 if(mode==='pause'||mode==='stop'||!audio){const p=retryPlan;start(current||visibleStations()[0],retryDirect,p?.plan||null,p?.index||0,p?.testDSP??false);}
}
function systemPlay(){testSystemPlay079();mediaLog('MEDIA_SESSION_PLAY');if(isIOS&&current){configureIOSSession(false);media(current,$('songTitle').textContent||'');}play();}
function systemPause(){testSystemPause079();mediaLog('MEDIA_SESSION_PAUSE');if(isIOS){if(iosPending076||navigator.audioSession?.state==='interrupted'||ctx?.state==='interrupted'){iosInterruption076('system-pause');return;}const wasWanted=iosWanted076;const previous=iosRemotePauseAt076;iosCancel076();iosRemotePauseAt076=wasWanted?Date.now():previous;}pause(true);}
function systemStop(){testSystemPause079();mediaLog('MEDIA_SESSION_STOP');if(isIOS)iosCancel076();pause(true);}
document.addEventListener('visibilitychange',()=>{if(current)mediaLog('MEDIA_VISIBILITY');flushLogs089();if(isIOS&&!document.hidden){registerMediaActions076();iosInterruption076('visible');}else if(!isIOS&&!document.hidden&&mode==='play'&&ctx?.state==='suspended'&&!audio?.paused&&!wasmBridge?.element.paused){ctx.resume().catch(e=>mediaLog('BG_CONTEXT_RESUME_FAILED',e.name));}});
if(isIOS&&navigator.audioSession?.addEventListener)navigator.audioSession.addEventListener('statechange',()=>{mediaLog('IOS_SESSION_STATE');iosInterruption076('session');});
window.addEventListener('pageshow',()=>{if(current)mediaLog('MEDIA_PAGE_SHOW');if(isIOS){registerMediaActions076();iosInterruption076('visible');}});
// BEGIN STATION NAVIGATION
function stationStepChoice(visible,all,currentUrl,n,randomMode,state,random=Math.random){
 if(!visible.length)return {station:null,state:null};
 const i=visible.findIndex(x=>x.url===currentUrl);
 if(randomMode&&visible.length>1){
  const key=JSON.stringify(visible.map(x=>x.url));
  let history=state?.key===key&&state.history[state.index]===currentUrl?[...state.history]:i>=0?[currentUrl]:[];
  let cursor=state?.key===key&&state.history[state.index]===currentUrl?state.index:history.length-1;
  if(n<0&&cursor>0)cursor--;
  else if(n>0&&cursor+1<history.length)cursor++;
  else if(n<0&&cursor===0)return {station:null,state:{key,history,index:cursor}};
  else{
   const candidates=visible.filter(x=>x.url!==currentUrl);
   const target=candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))];
   history=history.slice(0,cursor+1);history.push(target.url);
   if(history.length>200)history.shift();
   cursor=history.length-1;
  }
  return {station:visible.find(x=>x.url===history[cursor])||null,state:{key,history,index:cursor}};
 }
 let target;
 if(i<0){
  const pos=all.findIndex(x=>x.url===currentUrl),ordered=n<0?[...visible].reverse():visible;
  target=(pos<0?null:ordered.find(s=>n<0?all.indexOf(s)<pos:all.indexOf(s)>pos))||ordered[0];
 }else target=visible[(i+n+visible.length)%visible.length];
 return {station:target,state:null};
}
// END STATION NAVIGATION
let stationNavHistory=null;
function step(n,source='ui'){
 if(autoTest?.active){if(source==='media-session'){mediaLog('TEST_NAV_IGNORED','Automatyczny test');return;}finishAutoTest('przerwany zmianą stacji');}
 if(isIOS&&iosPending076){mediaLog('IOS_NAV_DURING_INTERRUPTION','direction='+n);return;}
 let visible=visibleStations();
 // A diagnostic/empty tab must not disable transport controls in the car.
 if(!visible.length)visible=stations;
 if(isIOS&&source==='media-session'&&visible.length===1&&stations.length>1)visible=stations;
 if(current)mediaLog('STATION_NAV_REQUEST','source='+source+'; direction='+n+'; shuffle='+shuffle+'; tab='+tab+'; count='+visible.length);
 const result=stationStepChoice(visible,stations,current?.url,n,shuffle,stationNavHistory);
 stationNavHistory=result.state;
 if(!result.station){if(current)mediaLog('STATION_NAV_NO_TARGET','source='+source+'; direction='+n);return;}
 logAttempt(result.station,result.station.url,!!graph,0,performance.now(),'STATION_NAV_TARGET','source='+source+'; direction='+n+'; from='+(current?.name||'none'));
 start(result.station);
}
let smooth=[0,0];function meter(canvas,value,label){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;let g=c.createRadialGradient(w/2,h*.45,4,w/2,h*.45,w*.6);g.addColorStop(0,'#ffe7b0');g.addColorStop(1,'#c0883e');c.fillStyle=g;c.fillRect(0,0,w,h);const px=w/2,py=h*.90;function pt(db,r){let a=(-157+134*(db+40)/40)*Math.PI/180;return [px+Math.cos(a)*w*.45*r,py+Math.sin(a)*h*.72*r]}function line(a,b,col,width){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}c.font='15px Arial';c.textAlign='center';for(let db=-40;db<=0;db+=2){let major=db%10===0;line(pt(db,major?.65:.74),pt(db,.84),db>=-5?'#a0271b':'#403022',major?2:1);if(major){const p=pt(db,1.01);c.fillStyle='#422b17';c.fillText(String(db),p[0],p[1]+4)}}c.font='bold 20px Arial';c.fillStyle='#432b17';c.fillText(label+' VU',px,h*.60);c.font='12px Arial';c.fillText('dBFS',px,h*.73);let tip=pt(-40+value*40,.88);line([px,py],tip,'#392b20',2.2);line(pt(-40+value*40,.70),tip,'#bc3928',2);c.beginPath();c.arc(px,py,8,0,Math.PI*2);c.fillStyle='#514134';c.fill()}
function tick(){for(let i=0;i<2;i++){let target=0;if(graph&&mode==='play'&&ctx.state==='running'){let b=graph.buffers[i];graph.an[i].getFloatTimeDomainData(b);let rms=Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length);target=clamp((20*Math.log10(Math.max(1e-8,rms))+40)/40,0,1)}smooth[i]+=(target-smooth[i])*(target>smooth[i]?.34:.12);meter($(i===0?'leftMeter':'rightMeter'),smooth[i],i===0?'L':'R')}requestAnimationFrame(tick)}
function makeFaders(){LABELS.forEach((label,i)=>{let el=document.createElement('label');el.className='fader';let val=document.createElement('output'),input=document.createElement('input'),name=document.createElement('span');input.type='range';input.min=-12;input.max=12;input.step=.5;input.setAttribute('aria-label',label);name.textContent=label;input.oninput=()=>{if(i===0)eq.preamp=Number(input.value);else eq.bands[i-1]=Number(input.value);eq.preset='Własne';applyEq()};el.append(val,input,name);$('faders').append(el)});applyEq()}
function openPresets(){const el=$('presets');el.replaceChildren();for(const [name,settings] of [...Object.entries(PRESETS).map(([name,bands])=>[name,{enabled:true,preamp:0,bands,preset:name}]),...Object.entries(custom).map(([name,s])=>['★ '+name,s])]){let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{eq=JSON.parse(JSON.stringify(settings));eq.enabled=true;applyEq();$('presetDialog').close()};el.append(b)}$('presetDialog').showModal()}
function editStation(s){editTarget=s;$('stationDialogTitle').textContent=s?'Edytuj stację':'Dodaj stację';$('editName').value=s?.name||'';$('editUrl').value=s?.url||'';$('stationDialog').showModal()}
function exportList(list=stations){if(!Array.isArray(list))list=stations;const urls=new Set(list.map(s=>s.url));let lines=['#AMIGAnRADIO-PLAYLIST',...list.map(s=>[s.name.replace(/[\t\r\n]/g,' '),s.url,'0',s.picon||''].join('\t')),'#FAVORITES',...[...fav].filter(u=>urls.has(u))];let url=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download=list===stations?'AMIGAnRADIO-playlist.csv':'AMIGAnRADIO-wybrane-stacje.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function migrateVibe084(){
 const old='https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk',url='https://rs103-krk.rmfstream.pl/rmf_vibe';
 const prior=stations.find(s=>s.name==='RMF - Vibe'&&s.url===old);if(!prior)return;
 if(stations.some(s=>s.url===url))stations=stations.filter(s=>s!==prior);
 else Object.assign(prior,{name:'RMF Vibe',url});
 if(fav.delete(old))fav.add(url);if(read('last','')===old)write('last',url);saveList();
}
// BEGIN NATIVE IMPORT 090
function migrateNative090(list,initial,oldName,oldUrl,newName,newUrl){
 const imported=initial.filter(isImported090);
 const replacement=imported.find(s=>s.name===newName&&s.url===newUrl);
 const updated=list.map(s=>replacement&&s.name===oldName&&s.url===oldUrl?{...s,...replacement}:s);
 const seen=new Set(),names=new Set();
 const unique=updated.filter(s=>{if(seen.has(s.url))return false;seen.add(s.url);names.add(s.name.normalize('NFC').toLowerCase().trim());return true;});
 for(const s of imported){const name=s.name.normalize('NFC').toLowerCase().trim();if(!seen.has(s.url)&&!names.has(name)){unique.push({...s});seen.add(s.url);names.add(name);}}
 return unique;
}
// END NATIVE IMPORT 090
function applyNativeImport090(initial){
 if(read('playlist_native_090',false))return;
 const oldName="RMF - Maxxx",oldUrl="https://rs103-krk.rmfstream.pl/rmf_maxxx",newName="RMF MAXX Poznań",newUrl="https://rs103-krk.rmfstream.pl/rmf_maxxx_poz";
 stations=migrateNative090(stations,initial.list,oldName,oldUrl,newName,newUrl);
 if(stations.some(s=>s.name===newName&&s.url===newUrl)){if(fav.delete(oldUrl))fav.add(newUrl);if(read('last','')===oldUrl)write('last',newUrl);}
 saveList();write('playlist_native_090',true);
}
function retireKrakowSportowy(){
 const retired=[['radio kraków sportowy','http://stream3.nadaje.com:9128/radiokrakow'],['radio łódź extra','http://217.113.224.171:80/RadioLodz-2-HQ.aac']];
 const before=stations.length;
 stations=stations.filter(s=>!retired.some(([name,url])=>s.name.normalize('NFC').trim().toLowerCase()===name&&s.url===url));
 if(stations.length!==before){for(const [,url] of retired){if(!stations.some(s=>s.url===url)){fav.delete(url);if(read('last','')===url)write('last','')}}saveList()}
}
// Restore only the two missing audit stations, once, preserving local entries and favourites.
function restoreAuditStations108(list,defaults){
 const urls=new Set(list.map(s=>s.url));
 const result=list.slice();
 for(const s of defaults){
  const name=s.name.normalize('NFC').trim().toLowerCase();
  if(!['radio hit','radio kołobrzeg'].includes(name)||urls.has(s.url))continue;
  result.push({...s});urls.add(s.url);
 }
 return result;
}
function applyAuditStations108(initial){
 if(read('playlist_audit_108_final',false))return;
 const old="http://oxr85.internetdsl.tpnet.pl:8000/;",next="https://mpc.my-control-panel.eu/stream/radiohit";
 const hasCanonicalHit=stations.some(s=>s.name==='Radio Hit'&&s.url===next);
 let migratedHit=false;
 stations=stations.flatMap(s=>{
  if(s.name!=='Radio Hit'||s.url!==old)return [s];
  if(hasCanonicalHit||migratedHit)return [];
  migratedHit=true;
  return [{...s,url:next}];
 });
 if(fav.delete(old))fav.add(next);
 if(read('last','')===old)write('last',next);
 stations=restoreAuditStations108(stations,initial.list);
 saveList();write('playlist_audit_108_final',true);
}
function migrateYanosik109(){if(read('migration_yanosik109',false))return;const seen=new Set();stations=stations.flatMap(s=>{const y=yanosik109(s);if(!y)return [s];if(fav.delete(s.url))fav.add(y.url);if(read('last','')===s.url)write('last',y.url);if(seen.has(y.id))return [];seen.add(y.id);return [{...s,name:y.name,url:y.url,picon:y.picon}];});for(const y of YANOSIK_109)if(!seen.has(y.id))stations.push({name:y.name,url:y.url,picon:y.picon,favorite:false});saveList();write('migration_yanosik109',true);}
function migrateKolobrzeg110(){
 if(read('migration_kolobrzeg110',false))return;
 const url='https://pallas.tkk.pl:8001/stream';let seen=false;
 stations=stations.flatMap(s=>{if(s.url!==url)return [s];if(seen)return [];seen=true;return [{...s,name:'Radio Kołobrzeg',picon:'Radio Kołobrzeg.png'}];});
 saveList();write('migration_kolobrzeg110',true);
}
function migrateBialystok160(){
 if(read('migration_bialystok160',false))return;
 const old='https://stream3.nadaje.com:8075/radiobialystok',next='https://stream4.nadaje.com:15477/radiobialystok';
 let exists=stations.some(s=>s.url===next);
 stations=stations.flatMap(s=>{if(s.url!==old)return [s];if(exists)return [];exists=true;return [{...s,url:next}];});
 if(fav.delete(old))fav.add(next);if(read('last','')===old)write('last',next);
 saveList();write('migration_bialystok160',true);
}
async function init(){makeFaders();applyVolume();try{const [playlistResponse,sourceResponse]=await Promise.all([fetch('default_playlist.csv'),fetch('stream-alternatives.json').catch(()=>null)]);if(!playlistResponse.ok)throw Error('Brak playlisty');if(sourceResponse?.ok){try{alternatives=await sourceResponse.json()}catch{alternatives={}}}const initial=parsePlaylist(await playlistResponse.text());if(!initial.list.length)throw Error('Pusta playlista');stations=read('stations',initial.list);fav=new Set(read('favorites',initial.favorites));if(!read('migration_remove_eska_hity_152',false)){const oldCount=stations.length;stations=stations.filter(s=>!(s.name.trim().toLowerCase()==='eska - hity na czasie'&&s.url==='https://waw.ic.smcdn.pl/2980-1.mp3'));if(stations.length!==oldCount){fav.delete('https://waw.ic.smcdn.pl/2980-1.mp3');saveList()}write('migration_remove_eska_hity_152',true)}if(!read('migration_rekord_kielce_152',false)){const oldUrl="https://stream4.nadaje.com:8309/ostrowiec",newUrl="https://stream4.nadaje.com:9855/kielce";let changed=false;stations=stations.map(s=>{if(s.name.trim().toLowerCase()==='radio rekord'&&s.url===oldUrl){changed=true;return {...s,name:"Radio Rekord Kielce",url:newUrl}}return s});if(changed){if(fav.delete(oldUrl))fav.add(newUrl);if(read('last','')===oldUrl)write('last',newUrl);saveList()}write('migration_rekord_kielce_152',true)}migratePlaylist152();migratePlusGniezno062();migrateFara067();migrateKpop071();migrateVibe084();applyNativeImport090(initial);retireKrakowSportowy();applyAuditStations108(initial);migrateYanosik109();migrateBialystok160();migrateKolobrzeg110();current=visibleStations().find(s=>s.url===read('last',''))||null;if(current){$('stationName').textContent=current.name;$('stationIcon').src=icon(current);media(current)}updateList()}catch{notify('Nie udało się wczytać playlisty. Odśwież stronę.')}tick()}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('play').onclick=play;$('pause').onclick=()=>{if(autoTest?.active)finishAutoTest('przerwany ręcznie');else pause(false)};$('stop').onclick=()=>{if(autoTest?.active)finishAutoTest('przerwany ręcznie');else stop()};$('volume').oninput=e=>{volume=Number(e.target.value);applyVolume()};$('shuffle').setAttribute('aria-pressed',shuffle);$('shuffle').onclick=()=>{stationNavHistory=null;shuffle=!shuffle;write('shuffle',shuffle);$('shuffle').setAttribute('aria-pressed',shuffle)};
for(const [button,panel] of [['eqToggle','equalizer'],['listToggle','playlist']])$(button).onclick=()=>{$(panel).hidden=!$(panel).hidden;$(button).setAttribute('aria-expanded',!$(panel).hidden)};
$('yanosikStations').onclick=()=>{tab='broadcasters';$('search').value='';updateList()};$('broadcasterGroup').onchange=updateList;$('search').oninput=updateList;$('all').onclick=()=>{tab='all';updateList()};$('favorites').onclick=()=>{tab='fav';updateList()};$('testStations').onclick=()=>{tab='test';$('search').value='';updateList()};$('sort').onclick=()=>{stations.sort((a,b)=>a.name.localeCompare(b.name,'pl'));saveList();updateList()};
$('eqEnabled').onclick=()=>{eq.enabled=!eq.enabled;applyEq()};$('resetEq').onclick=()=>{let on=eq.enabled;eq=flat();eq.enabled=on;applyEq()};$('presetButton').onclick=openPresets;$('savePreset').onclick=()=>{let n=$('presetName').value.trim();if(!n)return;custom[n]={...eq,bands:[...eq.bands],preset:n};eq.preset=n;write('custom',custom);applyEq();$('presetDialog').close()};
$('add').onclick=()=>{if(!autoTest?.active)editStation(null);};$('edit').onclick=()=>{if(autoTest?.active)return;const s=multiSelect078&&selected078.size===1?stations.find(s=>selected078.has(s.url)):!multiSelect078?stations.find(s=>s.url===current?.url):null;if(s)editStation(s);else notify('Wybierz jedną stację');};$('remove').onclick=()=>{if(autoTest?.active)return;if(multiSelect078){$('multiDelete').click();return;}if(!current)return;if(confirm('Usunąć '+current.name+'?')){stop();stations=stations.filter(s=>s.url!==current.url);fav.delete(current.url);current=null;$('stationName').textContent='AMIGAnRADIO';$('stationIcon').src='icon.png';saveList();updateList()}};$('cancelEdit').onclick=()=>$('stationDialog').close();$('stationForm').onsubmit=e=>{e.preventDefault();if(autoTest?.active)return;let name=$('editName').value.trim(),url=$('editUrl').value.trim();if(!name||!safeUrl(url)){notify('Podaj poprawny adres HTTP lub HTTPS.');return}if(stations.some(s=>s.url===url&&s!==editTarget)){notify('Stacja już istnieje.');return}if(editTarget){if(current===editTarget)stop();if(fav.delete(editTarget.url))fav.add(url);Object.assign(editTarget,{name,url});if(current===editTarget)$('stationName').textContent=name}else stations.push({name,url,picon:''});saveList();updateList();$('stationDialog').close()};
function resetCurrent078(){stop();current=null;write('last','');$('stationName').textContent='AMIGAnRADIO';$('stationIcon').src='icon.png';$('songTitle').textContent='';try{navigator.mediaSession.metadata=null;}catch{}}
function mergePlaylist078(existing,imported){const map=new Map(existing.map(s=>[s.url,s]));for(const s of imported)if(!map.has(s.url))map.set(s.url,s);return [...map.values()];}
$('multiToggle').onclick=()=>setMulti078(!multiSelect078);
$('multiDone').onclick=()=>setMulti078(false);
$('multiAll').onclick=()=>{for(const s of stations)selected078.add(s.url);updateList();};
$('multiVisible').onclick=()=>{for(const s of filteredStations078())selected078.add(s.url);updateList();};
$('multiNone').onclick=()=>{selected078.clear();updateList();};
$('multiInvert').onclick=()=>{selected078=new Set(stations.filter(s=>!selected078.has(s.url)).map(s=>s.url));updateList();};
$('multiDelete').onclick=()=>{if(autoTest?.active||!selected078.size||!confirm('Usunąć '+selected078.size+' zaznaczonych stacji?'))return;if(current&&selected078.has(current.url))resetCurrent078();stations=stations.filter(s=>!selected078.has(s.url));for(const u of selected078)fav.delete(u);selected078.clear();stationNavHistory=null;saveList();updateList();};
$('multiFavAdd').onclick=()=>{if(autoTest?.active)return;for(const u of selected078)fav.add(u);saveList();updateList();};
$('multiFavRemove').onclick=()=>{if(autoTest?.active)return;for(const u of selected078)fav.delete(u);saveList();updateList();};
$('multiExport').onclick=()=>{if(selected078.size)exportList(stations.filter(s=>selected078.has(s.url)));};
$('import').onclick=()=>{if(autoTest?.active){notify('Najpierw zakończ test.');return;}$('file').click();};
$('file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2e6)throw Error();const parsed=parsePlaylist(await file.text());if(!parsed.list.length)throw Error();if(autoTest?.active)return;pendingImport078=parsed;$('importCount').textContent='Plik zawiera '+parsed.list.length+' stacji.';$('importDialog').showModal();}catch{notify('Nieprawidłowy plik playlisty.');}finally{e.target.value='';}};
function applyImport078(replace){const parsed=pendingImport078;if(!parsed||autoTest?.active)return;if(replace&&!confirm('Zastąpić obecną playlistę i ulubione?'))return;if(replace){resetCurrent078();stations=parsed.list;fav=new Set(parsed.favorites);}else{stations=mergePlaylist078(stations,parsed.list);const urls=new Set(stations.map(s=>s.url));for(const u of parsed.favorites)if(urls.has(u))fav.add(u);}pendingImport078=null;selected078.clear();stationNavHistory=null;saveList();$('importDialog').close();updateList();}
$('importReplace').onclick=()=>applyImport078(true);$('importAppend').onclick=()=>applyImport078(false);$('importCancel').onclick=()=>{$('importDialog').close();pendingImport078=null;};$('importDialog').addEventListener('close',()=>{pendingImport078=null;});$('export').onclick=()=>exportList();$('options').onclick=()=>$('settings').showModal();
if('mediaSession' in navigator)registerMediaActions076();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else notify('W menu przeglądarki wybierz Dodaj do ekranu głównego / Zainstaluj.');};
let reloading=false,controllerAtLoad=navigator.serviceWorker?.controller||null,refreshNeeded=false;
function reloadVersion(){if(reloading)return;if(autoTest?.active)saveAutoTest();reloading=true;location.reload()}
function newController(){if(!controllerAtLoad){controllerAtLoad=navigator.serviceWorker.controller;return}if(navigator.serviceWorker.controller===controllerAtLoad)return;refreshNeeded=true;$('updateStatus').textContent='Aktualizacja gotowa. Odświeżanie…';if(mode==='play'||mode==='loading'){if(confirm('Nowa wersja jest gotowa. Przerwać odtwarzanie i odświeżyć?'))reloadVersion();else $('updateStatus').textContent='Aktualizacja gotowa. Wybierz Sprawdź aktualizacje, aby odświeżyć.'}else reloadVersion()}
navigator.serviceWorker?.addEventListener('controllerchange',newController);
const registrationPromise='serviceWorker' in navigator?navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{updateReg=r;return r}).catch(e=>{console.warn(e);return null}):Promise.resolve(null);
function awaitInstall(worker){return new Promise(resolve=>{if(!worker||['installed','activated','redundant'].includes(worker.state)){resolve(worker?.state);return}let timer;const finish=()=>{clearTimeout(timer);worker.removeEventListener('statechange',changed);resolve(worker.state)};const changed=()=>{if(['installed','activated','redundant'].includes(worker.state))finish()};worker.addEventListener('statechange',changed);timer=setTimeout(finish,20000);changed()})}
$('checkUpdate').onclick=async()=>{const status=$('updateStatus'),button=$('checkUpdate');if(refreshNeeded){reloadVersion();return}button.disabled=true;status.textContent='Sprawdzanie serwera…';try{
 const r=await registrationPromise;if(!r)throw Error('Brak service workera');
 let remote=null;try{const v=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(v.ok)remote=await v.json()}catch{}
 if(r.waiting){r.waiting.postMessage('SKIP_WAITING');status.textContent='Aktywowanie aktualizacji…';return}
 await r.update();
 if(r.installing){status.textContent='Pobieranie aktualizacji…';await awaitInstall(r.installing)}
 if(r.waiting){r.waiting.postMessage('SKIP_WAITING');status.textContent='Aktywowanie aktualizacji…';return}
 if(refreshNeeded){reloadVersion();return}
 status.textContent=remote?.commit&&remote.commit!==APP_BUILD?'Serwer ma wersję '+remote.version+'. Aktualizacja nie jest jeszcze gotowa; spróbuj ponownie.':remote?'Masz aktualną wersję '+remote.version+'.':'Nie udało się potwierdzić wersji serwera.';
 }catch(e){status.textContent='Błąd aktualizacji: '+e.message}finally{button.disabled=false}};
// Isolated iOS experiment: read an actual MP3 sample and feed decoded PCM
// directly into the existing EQ/VU graph, bypassing MediaElementAudioSourceNode.
// This is a finite diagnostic, not yet a streaming player.
async function testIOSPCM(){
 if(!isIOS||!current){notify('Wybierz stację na iOS.');return;}
 const s=current,url=streamCandidates(s).find(u=>!KNOWN_AAC_URLS.has(u)&&!/\.m3u8(?:$|[?#])/i.test(u));
 if(!url){notify('Brak odpowiedniego adresu MP3 do testu.');return;}
 $('settings').close();
 const id=++seq;dispose();const started=performance.now();
 const sample={controller:new AbortController(),node:null};iosSample=sample;
 const valid=()=>id===seq&&iosSample===sample;
 const log=(event,detail)=>logAttempt(s,url,true,0,started,event,detail);
 setStatus('Test iOS: pobieranie próbki MP3…','loading');
 setDsp('Eksperyment PCM — bez elementu HTML audio.');
 let timer,reader,stage='context',mime='',size=0;
 try{
  // Resume inside the button's activation, before network awaits.
  const resume=ensureContext();
  let contextTimer;
  try{await Promise.race([resume,new Promise((_,reject)=>{contextTimer=setTimeout(()=>reject(Error('AudioContext timeout')),4000)})]);}finally{clearTimeout(contextTimer);}
  if(!valid())return;
  stage='fetch';timer=setTimeout(()=>sample.controller.abort(),12000);
  log('IOS_PCM_TEST_START','context='+ctx.state);
  const response=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:sample.controller.signal});
  mime=response.headers.get('content-type')||'';
  log('IOS_PCM_TEST_HTTP','status='+response.status+'; mime='+mime+'; body='+!!response.body);
  if(!response.ok||!response.body)throw Error('HTTP '+response.status+' / brak strumienia');
  if(mime&&!/audio\/(mpeg|mp3|x-mpeg)|application\/octet-stream/i.test(mime))throw Error('Próbka nie jest MP3: '+mime);
  reader=response.body.getReader();
  const chunks=[],limit=98304;
  try{
   while(size<limit&&valid()){
    const {value,done}=await reader.read();if(done)break;
    if(value?.length){const part=value.slice(0,limit-size);chunks.push(part);size+=part.length;}
   }
  }catch(e){if(!valid()||size<16384)throw e;}
  finally{clearTimeout(timer);sample.controller.abort();reader.cancel().catch(()=>{});}
  if(!valid())return;
  if(size<16384)throw Error('Za mało danych MP3: '+size);
  log('IOS_PCM_TEST_BYTES','bytes='+size+'; mime='+mime);
  const bytes=new Uint8Array(size);let offset=0;
  for(const part of chunks){bytes.set(part,offset);offset+=part.length;}
  stage='decode';setStatus('Test iOS: dekodowanie próbki…','loading');
  let decodeTimer;
  let decoded;
  try{decoded=await Promise.race([ctx.decodeAudioData(bytes.buffer),new Promise((_,reject)=>{decodeTimer=setTimeout(()=>reject(Error('decodeAudioData timeout')),8000)})]);}
  finally{clearTimeout(decodeTimer);}
  if(!valid())return;
  let peak=0;for(let ch=0;ch<decoded.numberOfChannels;ch++){const data=decoded.getChannelData(ch);for(let n=0;n<data.length;n++)peak=Math.max(peak,Math.abs(data[n]));}
  log('IOS_PCM_TEST_DECODED',JSON.stringify({channels:decoded.numberOfChannels,rate:decoded.sampleRate,seconds:decoded.duration,peak}));
  if(!Number.isFinite(peak)||peak<0.0001)throw Error('Dekoder zwrócił ciszę');
  stage='output';const node=ctx.createBufferSource();sample.node=node;node.buffer=decoded;
  createGraph(null,node);setStatus('Test iOS: odtwarzanie próbki PCM','play');
  setDsp('Test DSP: PCM z niezależnego dekodowania MP3.');
  const duration=Math.min(5,decoded.duration);let measured=0,post=0;
  node.onended=()=>{if(!valid())return;log('IOS_PCM_TEST_END',JSON.stringify({rawPeak:measured,postPeak:post,context:ctx.state}));stop();notify('Test PCM zakończony. Zapisz logi.');};
  node.start(0,0,duration);
  while(valid()&&ctx.state==='running'){
   if(!graph)break;
   graph.raw.getFloatTimeDomainData(graph.rawBuffer);
   for(const v of graph.rawBuffer)measured=Math.max(measured,Math.abs(v));
   graph.an[0].getFloatTimeDomainData(graph.buffers[0]);
   for(const v of graph.buffers[0])post=Math.max(post,Math.abs(v));
   await new Promise(resolve=>setTimeout(resolve,80));
  }
 }catch(e){if(valid()){log('IOS_PCM_TEST_FAILED',stage+'; '+e.name+': '+e.message+'; bytes='+size+'; mime='+mime);stop();notify('Test PCM nieudany: '+stage+'. Zapisz logi.');}}
 finally{clearTimeout(timer);}
}
$('iosEngineOptions').hidden=!isIOS;
$('iosEngine').value=iosMode;
$('iosEngine').onchange=()=>{
 iosMode=$('iosEngine').value;write('iosEngine047',iosMode);
 if(current&&(mode==='play'||mode==='loading'||mode==='pause'))stop();
 mediaLog('IOS_ENGINE_CHANGED','selected='+iosMode);
 notify('Wybrano '+iosMode+' — naciśnij ZASTOSUJ I ODTWÓRZ w aplikacji.');
};
$('applyIOSEngine').onclick=()=>{
 const station=current||visibleStations()[0];if(!station){notify('Wybierz stację');return;}
 $('settings').close();start(station);
};
$('aacWasmOptions').hidden=isIOS;
$('aacWasmDecoder').checked=aacWasmEnabled;
$('aacWasmDecoder').onchange=()=>{
 aacWasmEnabled=$('aacWasmDecoder').checked;write('aacWasmEnabled049',aacWasmEnabled);
 notify('WASM AAC '+(aacWasmEnabled?'włączony':'wyłączony')+' — obowiązuje od następnego uruchomienia stacji');
};
$('wasmDecoder').checked=wasmEnabled;
$('wasmDecoder').onchange=()=>{
 wasmEnabled=$('wasmDecoder').checked;write('wasmDecoderEnabled',wasmEnabled);
 const wasPlaying=mode==='play'||mode==='loading';
 wasmFallbackStation=null;
 if(wasPlaying&&current){$('settings').close();start(current);}else notify(wasmEnabled?'Dekoder WebAssembly włączony':'Dekoder WebAssembly wyłączony');
};
$('testIOSPCM').hidden=!isIOS;$('testIOSPCM').onclick=testIOSPCM;
$('retryIOSDSP').hidden=!isIOS;$('retryIOSDSP').onclick=()=>{if(!current){notify('Wybierz stację');return;}clearIOSFailure(current);$('settings').close();start(current,false,null,0,true,true);};
$('showLogs').onclick=()=>{$('logText').value=playbackLog.map(x=>JSON.stringify(x)).join('\n');$('logDialog').showModal()};$('copyLogs').onclick=async()=>{const t=$('logText');try{await navigator.clipboard.writeText(t.value);notify('Skopiowano logi')}catch{t.focus();t.select();notify('Zaznaczono logi — skopiuj ręcznie')}};$('downloadLogs').onclick=()=>{const u=URL.createObjectURL(new Blob([$('logText').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='AMIGAnRADIO-log.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};$('clearLogs').onclick=()=>{if(confirm('Wyczyścić logi?')){playbackLog=[];write('playbackLog',playbackLog);$('logText').value=''}};

// BEGIN AUTO TEST 072
const AUTO_TEST_MS=300000;
function testDurationMs(minutes){const n=Number(minutes);return n===1/3?20000:Number.isInteger(n)&&n>=1&&n<=60?n*60000:AUTO_TEST_MS;}
let autoTest=null,autoTestTimer=null,autoTestWake=null;
let savedAutoTest=read('autoRdsTest074',read('autoRdsTest073',null));
function testSchema079(schema){return schema===78||schema===79;}
function testGap079(now,then){return Number.isFinite(now)&&Number.isFinite(then)&&then>0?Math.max(0,now-then):0;}
function testClock074(delta,hidden,background,mode,healthy){
 // Count only intervals actually observed by the running page. Never credit a frozen interval.
 if(!Number.isFinite(delta)||delta<0||delta>5000||mode==='pause'||(hidden&&(!background||mode!=='play'||!healthy)))return 0;
 return delta;
}
// BEGIN BG PROGRESS 089
function mediaProgress089(previous,current,wallMs){
 if(!previous||!current||previous.seq!==current.seq||!previous.healthy||!current.healthy||!Number.isFinite(wallMs)||wallMs<=0)return 0;
 const delta=(current.position-previous.position)*1000;
 // Seek/reconnect or an implausible jump is not evidence of playback.
 if(!Number.isFinite(delta)||delta<=0||delta>wallMs+1500)return 0;
 return Math.min(wallMs,delta);
}
function nativeProgress089(healthy){
 if(!audio||wasmSession)return null;
 return {seq,position:audio.currentTime,healthy};
}
// END BG PROGRESS 089
function testAudioHealthy074(){
 if(mode!=='play')return false;
 if(graph&&ctx?.state!=='running')return false;
 if(wasmSession)return !wasmSession.stopped&&!wasmSession.paused&&ctx?.state==='running'&&wasmSession.next>ctx.currentTime&&(!wasmBridge||!wasmBridge.element.paused);
 return !!audio&&!audio.paused&&!audio.ended&&audio.readyState>=2;
}
if(!savedAutoTest||!Array.isArray(savedAutoTest.queue)||!Array.isArray(savedAutoTest.results))savedAutoTest=null;
function autoTestSummary(events,titles,playingMs){
 const has=(...names)=>events.some(e=>names.includes(e.result));
 const pcm=has('WASM_PCM_CONFIRMED','DSP_CONFIRMED');
 const audioOk=pcm||has('PLAYING')||playingMs>0;
 const tracks=[...new Set(titles.map(t=>t.title))];
 const wasm=has('WASM_PCM_CONFIRMED'),standard=has('DSP_CONFIRMED','PLAYING');
 const metadata=autoTestMetadata086(events,titles.map(t=>t.source));
 return {engine:wasm?(standard?'WASM+STANDARD':'WASM'):standard?'STANDARD':'UNKNOWN',audio:audioOk?'OK':'FAIL',pcm:pcm?'OK':audioOk?'NOT_CONFIRMED':'FAIL',rds:tracks.length?'TITLE':has('RDS_PARTIAL')?'PARTIAL':has('RDS_PROGRAM')?'PROGRAM':has('RDS_HISTORY')?'HISTORY':has('RDS_SCHEDULE_GAP')?'PROGRAM_GAP':has('RDS_SCHEDULE_UNAVAILABLE')?'SCHEDULE_UNAVAILABLE':has('RDS_UNAVAILABLE','RDS_PRIMARY_UNAVAILABLE')?'UNAVAILABLE':'NO_DATA',trackCount:tracks.length,tracks,playingMs:Math.round(playingMs),...metadata,errors:events.filter(e=>/UNAVAILABLE|FAILED|NO_SIGNAL|INTERRUPTED|WASM_ERROR/.test(e.result)).map(e=>({result:e.result,detail:e.detail,url:e.url}))};
}
function autoTestMetadata086(events,trackSources=[]){
 const observations=[],providers=new Map();
 for(const e of events||[]){
  if(e.result==='RDS_WORKER_RESULT'&&typeof e.detail==='string'){
   try{const j=JSON.parse(e.detail.slice(e.detail.indexOf('{')));if(j.source&&j.kind!=='none')providers.set(e.url,j.source);else providers.delete(e.url);}catch{providers.delete(e.url);}
  }
  if(e.result==='RDS_SCHEDULE_CACHE'){try{const j=JSON.parse(e.detail);if(j.source)providers.set(e.url,j.source);}catch{}}
  if(['RDS_PARTIAL','RDS_HISTORY','RDS_PROGRAM'].includes(e.result)){
   const title=typeof e.detail==='string'?e.detail.replace(/^TOK FM API; /,''):'';
   if(title)observations.push({kind:e.result,source:e.url,text:title,time:e.time,...(providers.has(e.url)?{provider:providers.get(e.url)}:{})});
  }
 }
 const programmes=[...new Set(observations.filter(e=>e.kind==='RDS_PROGRAM').map(e=>e.text))];
 const programmeSources=[...new Set(observations.filter(e=>e.kind==='RDS_PROGRAM').map(e=>e.source).filter(Boolean))];
 return {programmeCount:programmes.length,programmes,programmeSources,sources:[...new Set([...trackSources,...observations.map(e=>e.source)].filter(Boolean))],observations};
}
function saveAutoTest(){
 if(!autoTest)return;
 const t=autoTest,i=t.item;
 const checkpoint=i&&t.index<t.queue.length&&t.queue[t.index].url===i.station.url?{station:i.station,savedWall:Date.now(),frozenWall:i.frozenWall||0,elapsed:i.elapsed,playingMs:i.playingMs,backgroundMs:i.backgroundMs||0,suspendedMs:i.suspendedMs||0,events:i.events,titles:i.titles,started:i.started}:null;
 savedAutoTest={schema:79,scope:t.scope,started:t.started,queue:t.queue,results:t.results,index:t.index,status:t.status,durationMs:t.durationMs,background:t.background,wasmRequested:t.wasmRequested,directRequested:t.directRequested===true,checkpoint};
 try{localStorage.setItem('amiganradio.autoRdsTest074',JSON.stringify(savedAutoTest));t.storageError=false}catch{t.storageError=true}
 t.lastSave=performance.now();
}
function recordAutoTestEvent(s,event){
 const t=autoTest;
 if(t?.active&&t.item&&t.item.station.url===s.url&&t.item.station.name===s.name)t.item.events.push({...event});
}
function recordAutoTestTitle(r,title,source){
 const t=autoTest;if(t?.active&&t.item?.station.url===r.station.url&&t.item.station.name===r.station.name){
  t.item.titles.push({title,source,time:new Date().toISOString()});
 }
}
function renderAutoTest(){
 const panel=$('autoTestPanel');if(!panel)return;
 const t=autoTest;
 panel.hidden=tab!=='test'&&!t?.active;
 $('autoTestStart').disabled=!!t?.active;
 $('autoTestStop').disabled=!t?.active;
 $('autoTestResume').hidden=!!t?.active||!savedAutoTest||!testSchema079(savedAutoTest.schema)||(savedAutoTest.scope!=='all'&&savedAutoTest.queue.slice(savedAutoTest.index).some(s=>!isTestStation(s)))||savedAutoTest.index>=savedAutoTest.queue.length||savedAutoTest.status==='ukończony';
 $('autoTestReport').disabled=!(t?.results.length||t?.item||savedAutoTest?.results.length||savedAutoTest?.checkpoint);
 const remaining=t?.item?Math.max(0,Math.ceil((t.durationMs-t.item.elapsed)/1000)):0;
 $('autoTestStatus').textContent=t?.active?(t.scope==='all'?'Cała playlista · ':'Do testów · ')+(t.index+1)+'/'+t.queue.length+' · '+t.item?.station.name+' · '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+(t.directRequested?' · HTML5 bez DSP':t.wasmRequested?' · WASM':' · standard DSP')+(t.background?' · tryb w tle':'')+(document.hidden?' · ekran ukryty':'')+(t.item?.suspendedMs?' · zawieszenie '+Math.floor(t.item.suspendedMs/1000)+' s':'')+(t.item?.retryAt?' · ponawianie połączenia':'')+(t.item?.manualPause?' · pauza użytkownika':'')+(t.storageError?' · BŁĄD ZAPISU':''):t?.status|| (savedAutoTest?savedAutoTest.results.length+'/'+savedAutoTest.queue.length+' zapisanych wyników':'Wybierz stacje i czas testu (domyślnie 20 s)');
}
async function requestAutoWake(){
 if(!autoTest?.active||autoTest.background||document.hidden||autoTestWake||!navigator.wakeLock)return;
 const owner=autoTest;
 try{const lock=await navigator.wakeLock.request('screen');if(autoTest!==owner||!owner.active){await lock.release();return}autoTestWake=lock;lock.addEventListener('release',()=>{if(autoTestWake===lock)autoTestWake=null;});}catch{}
}
function nextAutoTest(){
 const t=autoTest;if(!t?.active)return;
 if(t.index>=t.queue.length){finishAutoTest('ukończony');return}
 const station=t.queue[t.index];
 if(!stations.some(s=>s.name===station.name&&s.url===station.url)){finishAutoTest('przerwany: stacja usunięta z playlisty');return;}
 const c=t.resumeCheckpoint;
 t.resumeCheckpoint=null;
 const valid=c&&c.station?.url===station.url&&c.station?.name===station.name&&Number.isFinite(c.elapsed)&&c.elapsed>=0&&c.elapsed<t.durationMs&&Number.isFinite(c.playingMs)&&c.playingMs>=0&&Array.isArray(c.events)&&Array.isArray(c.titles);
 t.item={station,elapsed:valid?c.elapsed:0,playingMs:valid?Math.min(c.playingMs,c.elapsed):0,backgroundMs:valid?Number(c.backgroundMs)||0:0,suspendedMs:valid?Number(c.suspendedMs)||0:0,events:valid?c.events.slice():[],titles:valid?c.titles.slice():[],last:performance.now(),lastWall:Date.now(),started:valid?c.started:new Date().toISOString(),lastHealthy:false,unhealthySince:0,retryCount:0,retryAt:0,frozenWall:0,manualPause:false};
 if(valid){const gap=testGap079(Date.now(),c.frozenWall||c.savedWall);if(gap>5000)t.item.suspendedMs+=gap;t.item.events.push({time:new Date().toISOString(),station:station.name,url:station.url,result:'TEST_CHECKPOINT_RESUMED',detail:'elapsed='+t.item.elapsed+'; offlineMs='+gap+(c.savedWall?'':'; poprzednia wersja nie zapisała czasu checkpointu')});}
 saveAutoTest();renderAutoTest();start(station);
}
function finishAutoTest(status){
 const t=autoTest;if(!t?.active)return;
 t.active=false;t.status=status;clearInterval(autoTestTimer);autoTestTimer=null;
 if(autoTestWake){autoTestWake.release().catch(()=>{});autoTestWake=null;}
 saveAutoTest();stop();if(typeof t.previousWasm089==='boolean'){wasmEnabled=t.previousWasm089;$('wasmDecoder').checked=wasmEnabled;}renderAutoTest();
 if(status==='ukończony'&&t.background)notifyAutoTestComplete074(t);
}
async function notifyAutoTestComplete074(t){
 if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
 try{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.showNotification('AMIGAnRADIO — test zakończony',{body:'Przetestowano '+t.results.length+' stacji. Otwórz aplikację i zapisz raport.',tag:'amiganradio-test-complete',icon:'icon.png'});}catch{}
}
function testHeartbeat078(){if(autoTest?.active&&autoTest.item&&performance.now()-autoTest.item.last>=1000)autoTestTick();}
function testEvent079(i,result,detail){i.events.push({time:new Date().toISOString(),station:i.station.name,url:i.station.url,result,detail});}
function testRetry079(t,i,healthy,now){if(isIOS||!t.background||i.manualPause)return false;if(healthy){i.unhealthySince=0;i.retryAt=0;i.retryCount=0;return false;}if(!i.unhealthySince)i.unhealthySince=now;if(navigator.onLine===false)return false;const delay=mode==='stop'||mode==='pause'?3000:mode==='loading'?90000:12000;if(now-i.unhealthySince<delay||now<(i.retryAt||0))return false;i.retryCount=(i.retryCount||0)+1;i.retryAt=now+Math.min(120000,10000*2**Math.min(i.retryCount-1,4));i.unhealthySince=now;testEvent079(i,'TEST_RECONNECT','attempt='+i.retryCount+'; mode='+mode+'; hidden='+document.hidden);saveAutoTest();start(i.station);return true;}
function testSystemPause079(){if(!autoTest?.active||!autoTest.item)return;autoTest.item.manualPause=true;autoTest.item.lastHealthy=false;saveAutoTest();}
function testSystemPlay079(){if(!autoTest?.active||!autoTest.item)return;autoTest.item.manualPause=false;autoTest.item.unhealthySince=0;autoTest.item.retryAt=0;}
function autoTestTick(){
 const t=autoTest;if(!t?.active||!t.item)return;
 const i=t.item,now=performance.now(),wall=Date.now();if(t.frozen)return;const gap=Math.max(0,now-i.last),wallGap=testGap079(wall,i.lastWall);i.last=now;i.lastWall=wall;
 if(current?.url!==i.station.url){finishAutoTest('przerwany zmianą stacji');return;}
 const healthy=testAudioHealthy074();
 const actualGap=Math.max(gap,wallGap),sample=nativeProgress089(healthy),nativeMs=mediaProgress089(i.nativeSample089,sample,actualGap);i.nativeSample089=sample;
 const observed=t.background&&sample?nativeMs:healthy&&i.lastHealthy?testClock074(actualGap,document.hidden,t.background,mode,true):0;
 const dt=i.manualPause?0:t.background&&sample?nativeMs:testClock074(actualGap,document.hidden,t.background,mode,healthy&&i.lastHealthy);
 if(actualGap>5000){
  const excluded=Math.max(0,actualGap-(i.manualPause?0:nativeMs));i.suspendedMs+=excluded;testEvent079(i,'TEST_SUSPENDED_GAP','excludedMs='+Math.round(excluded)+'; nativePlaybackMs='+Math.round(nativeMs));
  if(rdsSession)rdsSession.stability072=null;
 }
 i.elapsed+=dt;if(!i.manualPause)i.playingMs+=Math.min(dt,observed);
 if(document.hidden)i.backgroundMs+=dt;
 i.lastHealthy=healthy;
 if(now-(t.lastSave||0)>=15000||actualGap>5000)saveAutoTest();
 if(testRetry079(t,i,healthy,wall)){i.nativeSample089=null;renderAutoTest();return;}
 // A station with no progress must not block a whole overnight queue. Count only observed active time.
 if(!i.manualPause&&navigator.onLine!==false&&actualGap<=5000){i.noProgress089=dt>0?0:(i.noProgress089||0)+actualGap;}
 const timedOut=(i.noProgress089||0)>=120000;
 if(timedOut)testEvent079(i,'TEST_STATION_TIMEOUT','120 s without confirmed progress; moving to next station');
 if(!dt&&!timedOut){renderAutoTest();return}
 if(i.elapsed>=t.durationMs||timedOut){
  const summary=autoTestSummary(i.events,i.titles,i.playingMs);if(timedOut){summary.audio=i.playingMs>0?'PARTIAL':'FAIL';summary.errors.push({result:'TEST_STATION_TIMEOUT',detail:'No confirmed progress for 120 s',url:i.station.url});}
  // A full two-minute slot includes startup. Require 90 s continuous title evidence and a title change.
  const key=JSON.stringify([i.station.name,i.station.url]);
  const p=rdsSession?.stability072;
  if(RETEST_072_KEYS.has(key)&&p?.changed&&p.count>=3&&p.last-p.first>=Math.max(90000,t.durationMs-30000)&&i.playingMs>=t.durationMs-10000){
   stable072={...stable072,[key]:true};write('rdsStable075',stable072);
   logAttempt(i.station,i.station.url,!!graph,0,performance.now(),'RDS_STABILITY_CONFIRMED','Configurable test; duration='+t.durationMs+'; changed title');
  }
  if(isTestStation(i.station)&&testPass103(summary,t.durationMs,timedOut,(prkSource108(i.station)||i.station.name==='Radio Wrocław'&&i.station.url==='http://stream4.nadaje.com:9240/prw'&&summary.programmeSources.includes(WORKER_RDS_082_BASE+'wroclaw')||i.station.name==='Radio Rzeszów'&&i.station.url==='https://streaming.g-news.pl:8040/rzeszow'&&summary.programmeSources.includes('https://streaming.g-news.pl:8040/status-json.xsl')||DAILY_SCHEDULE_087_IDS.has(workerId082(i.station))||i.station.name==='Radio Opole'&&i.station.url==='https://audio.radio.opole.pl/ro1aac'&&summary.programmeSources.includes(WORKER_RDS_082_BASE+'opole')||i.station.name==='RMF True Crime'&&i.station.url==='https://rs103-krk.rmfstream.pl/rmf_true_crime'&&summary.programmeSources.includes('https://api.tuneping.com/v1/now-playing?station_ids=475d6c24-b539-45d8-b540-0c6445179eda&max_age_seconds=300')),intentionalNoRds110(i.station),i.station.name==='Radio Hit'&&i.station.url==='https://mpc.my-control-panel.eu/stream/radiohit')){testPassed103={...testPassed103,[(yanosik109(i.station)?'0.1.109:':'0.1.108:')+key]:true};write('rdsTestPassed103',testPassed103);}
  t.results.push({station:i.station,started:i.started,finished:new Date().toISOString(),...summary,backgroundMs:Math.round(i.backgroundMs),suspendedMs:Math.round(i.suspendedMs),events:i.events});t.index++;t.item=null;saveAutoTest();nextAutoTest();updateList();
 }else renderAutoTest();
}
function testQueue077(available,selected,scope){
 const key=s=>JSON.stringify([s.name,s.url]);const allowed=new Map(available.filter(s=>scope==='all'||isTestStation(s)).map(s=>[key(s),s]));const seen=new Set();return (selected||[...allowed.values()]).filter(s=>{const k=key(s);if(!allowed.has(k)||seen.has(k))return false;seen.add(k);return true;}).map(s=>({...allowed.get(key(s))}));
}
function startAutoTest(resume=false,selected=null,minutes=5,background=false,scope='test'){
 if(autoTest?.active)return;
 multiSelect078=false;selected078.clear();
 const old=resume?savedAutoTest:null;
 if(resume&&(!old||!testSchema079(old.schema))){notify('Poprzednia kolejka pochodzi ze starszej wersji. Zapisz raport i rozpocznij nowy test.');return;}
 if(old)scope=old.scope;
 const queue=old?old.queue:testQueue077(stations,selected,scope);
 if(old){const keys=new Set(stations.filter(s=>scope==='all'||isTestStation(s)).map(s=>JSON.stringify([s.name,s.url])));if(queue.slice(old.index).some(s=>!keys.has(JSON.stringify([s.name,s.url])))){notify('Playlista zmieniła się. Zapisz raport i rozpocznij nowy test.');return;}}
 if(!queue.length){notify('Brak stacji do testów');return}
 if(!resume&&savedAutoTest?.results.length&&!confirm('Rozpocząć nowy test? Poprzedni raport zostanie zastąpiony.'))return;
 autoTest={previousWasm089:read('wasmDecoderEnabled',true)===true,active:true,schema:79,scope,queue,index:old?.index||0,results:old?.results||[],started:old?.started||new Date().toISOString(),status:'w trakcie',item:null,durationMs:old?.durationMs||testDurationMs(minutes),background:old?old.background===true:background===true,wasmRequested:old?.wasmRequested??wasmEnabled,directRequested:old?old.directRequested===true:!!$('autoTestDirect089')?.checked,resumeCheckpoint:old?.checkpoint||null,lastSave:0};
 wasmEnabled=autoTest.wasmRequested;$('wasmDecoder').checked=wasmEnabled;
 tab='test';$('search').value='';nextAutoTest();updateList();autoTestTimer=setInterval(autoTestTick,1000);requestAutoWake();
}
function downloadAutoTest(){
 const t=autoTest||savedAutoTest;if(!t)return;const partial=t.item||t.checkpoint;if(!t.results.length&&!partial)return;
 const out=['AMIGAnRADIO PWA __APP_VERSION__ — automatyczny test '+(t.durationMs===20000?'20 s':(t.durationMs/60000)+' min'),JSON.stringify({started:t.started,status:t.status,completed:t.results.length,total:t.queue.length,scope:t.scope||'legacy',queue:t.queue.map(s=>({name:s.name,url:s.url})),secondsPerStation:t.durationMs/1000,minutesPerStation:t.durationMs/60000,background:t.background===true,wasmRequested:t.wasmRequested??null,directRequested:t.directRequested===true}),...t.results.flatMap(r=>[JSON.stringify({station:r.station.name,url:r.station.url,started:r.started,finished:r.finished,engine:r.engine||'UNKNOWN',audio:r.audio,pcm:r.pcm,rds:r.rds,playingMs:r.playingMs,backgroundMs:r.backgroundMs||0,suspendedMs:r.suspendedMs||0,trackCount:r.trackCount,tracks:r.tracks,...autoTestMetadata086(r.events,r.sources||[]),errors:r.errors}),...r.events.map(e=>JSON.stringify(e))]),...(partial?[JSON.stringify({partial:true,station:partial.station.name,url:partial.station.url,started:partial.started,elapsedMs:partial.elapsed,playingMs:partial.playingMs,backgroundMs:partial.backgroundMs,suspendedMs:partial.suspendedMs,...autoTestSummary(partial.events,partial.titles,partial.playingMs)}),...partial.events.map(e=>JSON.stringify(e))]:[])];
 const u=URL.createObjectURL(new Blob([out.join('\n')+'\n'],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='AMIGAnRADIO-test-RDS-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
// END AUTO TEST 072
function autoTestSelection(){
 const all=$('autoTestScope').value==='all';
 return all?stations.slice():pendingTestStations103(stations);
}
function autoTestEstimate(){
 const count=$('autoTestChoices').querySelectorAll('input:checked').length;
 const seconds=testDurationMs($('autoTestQuick').checked?1/3:$('autoTestMinutes').value)/1000,total=count*seconds;
 $('autoTestMinutes').disabled=$('autoTestQuick').checked;
 $('autoTestEstimate').textContent=count+' stacji · '+Math.floor(total/60)+' min '+total%60+' s';
 $('autoTestGo').disabled=!count;
}
function populateAutoTestChoices(){
 const root=$('autoTestChoices');root.replaceChildren();
 for(const s of autoTestSelection()){
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.checked=true;input.value=JSON.stringify([s.name,s.url]);input.onchange=autoTestEstimate;
  label.style.display='block';label.append(input,document.createTextNode(' '+s.name));root.append(label);
 }
 autoTestEstimate();
}
$('autoTestStart').onclick=()=>{$('autoTestScope').value='test';$('autoTestMinutes').value=5;$('autoTestQuick').checked=true;$('autoTestBackground').checked=read('autoTestBackground074',true)===true;$('autoTestWasm').checked=isIOS?wasmEnabled:read('testWasm089',false)===true;$('autoTestDirect089').checked=!isIOS&&read('testDirect089',false)===true;if($('autoTestDirect089').checked)$('autoTestWasm').checked=false;populateAutoTestChoices();$('autoTestDialog').showModal();};
$('autoTestScope').onchange=populateAutoTestChoices;
$('autoTestDirect089').onchange=()=>{if($('autoTestDirect089').checked)$('autoTestWasm').checked=false;};$('autoTestWasm').onchange=()=>{if($('autoTestWasm').checked)$('autoTestDirect089').checked=false;};
$('autoTestMinutes').oninput=autoTestEstimate;$('autoTestQuick').onchange=autoTestEstimate;
for(const [id,value] of [['autoTestAll',true],['autoTestNone',false]])$(id).onclick=()=>{for(const input of $('autoTestChoices').querySelectorAll('input'))input.checked=value;autoTestEstimate();};
$('autoTestForm').onsubmit=e=>{
 e.preventDefault();
 const quick=$('autoTestQuick').checked,minutes=quick?1/3:Number($('autoTestMinutes').value);
 if(!quick&&(!Number.isInteger(minutes)||minutes<1||minutes>60))return;
 const keys=new Set(Array.from($('autoTestChoices').querySelectorAll('input:checked'),i=>i.value));
 const selected=autoTestSelection().filter(s=>keys.has(JSON.stringify([s.name,s.url])));
 if(!selected.length)return;
 const background=$('autoTestBackground').checked;
 wasmEnabled=$('autoTestWasm').checked&&!$('autoTestDirect089').checked;write('testWasm089',wasmEnabled);write('testDirect089',$('autoTestDirect089').checked);
 write('autoTestMinutes073',minutes);write('autoTestBackground074',background);
 if(background&&typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
 $('autoTestDialog').close();startAutoTest(false,selected,minutes,background,$('autoTestScope').value==='all'?'all':'test');
};
$('autoTestCancel').onclick=()=>$('autoTestDialog').close();
$('autoTestResume').onclick=()=>startAutoTest(true);
$('autoTestStop').onclick=()=>finishAutoTest('przerwany ręcznie');
$('autoTestReport').onclick=downloadAutoTest;
function checkpointLifecycle074(event){
 const t=autoTest;if(!t?.active)return;
 const i=t.item;if(!i)return;
 testEvent079(i,'TEST_LIFECYCLE',event+'; hidden='+document.hidden);
 flushLogs089();if(event==='freeze'||event==='pagehide'){
  if(!t.frozen){t.frozen=true;i.frozenWall=Date.now();i.nativeSample089=null;}
  i.lastHealthy=false;
 }else if(!t.background){i.last=performance.now();i.lastWall=Date.now();i.lastHealthy=false;}
 saveAutoTest();renderAutoTest();
}
function resumeLifecycle074(){
 const t=autoTest;if(!t?.active||!t.item)return;
 const i=t.item,wasFrozen=t.frozen;
 if(t.frozen){
  const gap=testGap079(Date.now(),i.frozenWall);i.suspendedMs+=gap;i.frozenWall=0;t.frozen=false;
  i.last=performance.now();i.lastWall=Date.now();i.lastHealthy=false;i.unhealthySince=0;i.retryAt=0;
  testEvent079(i,'TEST_LIFECYCLE_RESUME','frozenMs='+Math.round(gap)+'; hidden='+document.hidden);saveAutoTest();
 }
 if(t.background&&!i.manualPause&&!isIOS){
  if(mode==='play'&&ctx?.state==='suspended')ctx.resume().catch(()=>{});
  if(!testAudioHealthy074()&&navigator.onLine!==false&&(wasFrozen||mode==='stop'||mode==='pause')){i.unhealthySince=Date.now()-90000;i.retryAt=0;testRetry079(t,i,false,Date.now());}
 }
 requestAutoWake();renderAutoTest();
}
document.addEventListener('visibilitychange',()=>{checkpointLifecycle074('visibility');if(!document.hidden)resumeLifecycle074()});
document.addEventListener('freeze',()=>checkpointLifecycle074('freeze'));
document.addEventListener('resume',resumeLifecycle074);
window.addEventListener('pagehide',()=>{flushLogs089();checkpointLifecycle074('pagehide');});
window.addEventListener('pageshow',resumeLifecycle074);
window.addEventListener('online',()=>{const t=autoTest;if(t?.active&&t.background&&t.item&&!t.frozen&&!t.item.manualPause&&!isIOS){const i=t.item;testEvent079(i,'TEST_NETWORK_ONLINE','hidden='+document.hidden);if(!testAudioHealthy074()){i.unhealthySince=Date.now()-90000;i.retryAt=0;testRetry079(t,i,false,Date.now());}saveAutoTest();}});
window.addEventListener('offline',()=>{const t=autoTest;if(t?.active&&t.item){testEvent079(t.item,'TEST_NETWORK_OFFLINE','hidden='+document.hidden);saveAutoTest();}});

// BEGIN RDS DISPLAY 088
function programmeDisplay088(title){return 'Ramówka: '+title;}
function rdsScrollPlan088(textWidth,availableWidth){
 const distance=Math.ceil(textWidth-availableWidth);
 if(!Number.isFinite(distance)||availableWidth<=0||distance<=1)return null;
 const travel=Math.max(1000,distance/24*1000),hold=1500,duration=travel+hold*2;
 return {distance,duration,keyframes:[
  {transform:'translateX(0px)',offset:0},
  {transform:'translateX(0px)',offset:hold/duration},
  {transform:'translateX(-'+distance+'px)',offset:(hold+travel)/duration},
  {transform:'translateX(-'+distance+'px)',offset:1}
 ]};
}
function installRdsScroll088(){
 const text=$('songTitle'),viewport=$('rdsViewport088');
 if(!text||!viewport)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let animation=null,previous='',frame=0;
 function refresh(){
  frame=0;const width=viewport.clientWidth,content=text.scrollWidth,signature=JSON.stringify([text.textContent,width,content,reduced.matches,document.hidden]);
  if(signature===previous)return;
  previous=signature;animation?.cancel();animation=null;viewport.scrollLeft=0;
  if(reduced.matches||document.hidden||typeof text.animate!=='function')return;
  const plan=rdsScrollPlan088(content,width);
  if(plan)animation=text.animate(plan.keyframes,{duration:plan.duration,iterations:Infinity,easing:'linear'});
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(refresh);}
 new MutationObserver(schedule).observe(text,{childList:true,characterData:true,subtree:true});
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(schedule);observer.observe(viewport);observer.observe(text);}
 window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);
 if(reduced.addEventListener)reduced.addEventListener('change',schedule);else reduced.addListener?.(schedule);
 document.fonts?.ready?.then(schedule);schedule();
}
// END RDS DISPLAY 088

installRdsScroll088();
init();

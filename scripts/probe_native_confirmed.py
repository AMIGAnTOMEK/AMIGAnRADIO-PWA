"""Verify native build 152 sources from the real PWA origin; no production changes."""
import asyncio,json,re,time
from datetime import datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
from pathlib import Path
# Reuse tested ICY reader without executing the original diagnostic main.
exec(Path("scripts/probe_remaining_23.py").read_text().split("async def main():")[0])
day=datetime.now(ZoneInfo("Europe/Warsaw")).date().isoformat()
TARGETS={
"Radio Kraków":["https://radiokrakow.pl/api/schedule","https://radiokrakow.pl/api/player/now-playing?s=www"],
"Radio dla Ciebie - RDC":["https://www.rdc.pl/player"],
"Radio Centrum":["https://www.rc.fm/onair/onair.txt","https://rc.fm/onair/onair.txt"],
"Radio Parada":["https://parada.nazwa.pl/www/playlista/onair.php","https://parada.nazwa.pl/www/playlista/onair.php?callback=amiganRds"],
"Nasze Radio":["https://www.nasze.fm/nowplaying.php","https://nasze.fm/nowplaying.php","https://www.nasze.fm/nowplaying.php?callback=amiganRds"],
"Wasze Radio FM":["https://sluchaj.online/player/audycje-proxy.php"],
"Radio 7":["https://radio7.pl/player/schedule.php"],
"Radio Park FM":["https://radiopark.fm/radio"],
"Pop Radio":["https://popradio.pl/sluchaj-online/"],
"Radio Jard":["https://radioplayer.myradioonline.pl/radio/aktualis-statusz/radio-jard"],
"Folk Radio":["https://folkradio.pl/ramowka/terazgramy.json","https://www.folkradio.pl/ramowka/terazgramy.json","https://folkradio.pl/ramowka/terazgramy.json?callback=amiganRds"],
"Radio Gniezno":["https://a.tunzilla.com/http://stream3.nadaje.com:8012/stats?sid=1&json=1","https://stream3.nadaje.com:8012/stats?sid=1&json=1"],
"Radio Hit":["https://a.tunzilla.com/http://oxr85.internetdsl.tpnet.pl:8000/stats?sid=1&json=1"],
"Radio Ram":["https://radioram.pl/player/getRds"],
"Muzyczne Radio":["https://www.muzyczneradio.pl/current_playing.txt"],
"Radio Kolor FM":["https://scraper.onlineradiobox.com/pl.radiokolor"],
"RMF - K-pop":["https://scraper.onlineradiobox.com/pl.rmfgamemusic"],
"RMF - Vibe":["https://scraper.onlineradiobox.com/pl.rmfvibe","https://scraper.onlineradiobox.com/pl.rmffunk"],
"Bezpieczna Podróż":["https://uradio.pl/api/widget/16429/playlist?offset=0&day="+day]
}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  sem=asyncio.Semaphore(5)
  async def check(name,url):
   async with sem:
    r=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});let mime=r.headers.get('content-type');if(!r.ok||/audio|video/.test(mime||'')){r.body?.cancel().catch(()=>{});return {status:r.status,mime}}let rd=r.body.getReader(),d=new TextDecoder(),s='';try{while(s.length<65536){let a=await rd.read();if(a.done)break;s+=d.decode(a.value,{stream:true})}}finally{rd.cancel().catch(()=>{})}return {status:r.status,mime,body:s.slice(0,8000)}}catch(e){return {error:e.name,message:e.message}}}""",url)
    if name=="Bezpieczna Podróż" and r.get("body"):
     try:r["body"]=json.dumps(json.loads(r["body"])["songs"][:3],ensure_ascii=False)
     except:pass
    emit(kind="native_source_browser",station=name,url=url,**r)
    return r
  async def compare(name,url,metadata):
   async with sem:raw=await asyncio.to_thread(icy,url)
   data=await check(name,metadata)
   emit(kind="comparison",station=name,stream=raw,metadata=data,epoch=int(time.time()))
  await asyncio.gather(*(check(n,u) for n,urls in TARGETS.items() if n not in ["RMF - K-pop","Bezpieczna Podróż"] for u in urls))
  await asyncio.gather(compare("RMF - K-pop","https://rs203-krk.rmfstream.pl/rmf_gamemusic",TARGETS["RMF - K-pop"][0]),compare("Bezpieczna Podróż","https://ssl-1.radiohost.pl:9162/;",TARGETS["Bezpieczna Podróż"][0]))
  await b.close()
asyncio.run(main())

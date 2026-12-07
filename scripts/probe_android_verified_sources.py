"""Verify public Android audit sources from the PWA origin; no production changes."""
import asyncio,json,re
from datetime import datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
day=datetime.now(ZoneInfo("Europe/Warsaw")).strftime("%Y-%m-%d")
TARGETS=[
("Radio 357","https://stream.radio357.pl/now/playing.json"),
("Weekend FM","https://weekendfm.pl/webservices/v2/playbackInfo.php?where=radio"),
("Radio Centrum","https://www.rc.fm/onair/onair.txt"),
("Nasze Radio","https://www.nasze.fm/nowplaying.php"),
("Folk Radio music","https://folkradio.pl/ramowka/terazgramy.json"),
("Folk Radio programme","https://folkradio.pl/ramowka/ramowka.json"),
("Radio Krakow","https://radiokrakow.pl/api/player/now-playing?s=www"),
("Radio Poznan music","https://player.radiopoznan.fm/api/v1/nowAndBefore"),
("Radio Poznan programme","https://player.radiopoznan.fm/api/v1/ramowka/now"),
("Muzyczne Radio","https://www.muzyczneradio.pl/current_playing.txt"),
("RDC","https://www.rdc.pl/radioscheduling/player_info"),
("Radio 7","https://radio7.pl/player/schedule.php"),
("Pop Radio","https://popradio.pl/sluchaj-online/"),
("Wasze Radio FM","https://sluchaj.online/player/audycje-proxy.php"),
("Radio Wnet","https://wnet.fm/ramowka"),
("Radio Park","https://radiopark.fm/radio"),
("Radio Warta","https://www.radiowarta.pl/s/5/nasz-program"),
("Radio Oko","https://radiooko.pl/ramowka/poniedzialek/"),
("Radio Bayer","https://bayerfm.eu/audycje/"),
("Radio Hit","https://scraper2.onlineradiobox.com/pl.radiohit1076?l=0"),
("TOK FM alternative","https://audycje.tokfm.pl/api/player/getsch?stream=-1"),
("Folk AzuraCast","https://streaming.g-news.pl/api/nowplaying"),
("Folk AzuraCast port","https://streaming.g-news.pl:8030/api/nowplaying"),
("Wasze/Pop AzuraCast","https://sluchaj.link:5443/api/nowplaying")]
TARGETS += [("Polskie Radio "+str(i),f"https://apipr.polskieradio.pl/api/mainschedule/?Program={i}&SelectedDate={day}") for i in range(1,5)]
TARGETS += [(n,f"https://www.revma.com/api/stations/{m}/now_playing/") for n,m in [("Express","yx6cub73kwzuv"),("Mega","q18ty3qhwzzuv"),("Disco","cvswvmyewzzuv"),("Nuta","0004tehdxzzuv"),("Nowy Swiat","ypqt40u0x1zuv"),("Kolor","zbq79057xd3vv"),("Muzyczne Revma","umvz3dg5072vv")]]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  sem=asyncio.Semaphore(6)
  async def check(n,u):
   async with sem:
    r=await p.evaluate("""async u=>{let c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});let rd=r.body.getReader(),out='',total=0,d=new TextDecoder();try{while(total<131072){const {value,done}=await rd.read();if(done)break;total+=value.length;out+=d.decode(value,{stream:true})}}finally{rd.cancel().catch(()=>{})}return {status:r.status,mime:r.headers.get('content-type'),sample:out.slice(0,3200),bytes:total}}catch(e){return {error:e.name}}finally{clearTimeout(timer)}}""",u)
    emit(kind="android_source_cors",station=n,url=u,**r)
  await asyncio.gather(*(check(n,u) for n,u in TARGETS))
  await b.close()
asyncio.run(main())

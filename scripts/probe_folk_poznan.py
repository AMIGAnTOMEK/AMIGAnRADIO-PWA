import asyncio,json
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  result=await p.evaluate("""async()=>{let r=await fetch('https://streaming.g-news.pl/api/nowplaying',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)});let j=await r.json();return j.map(x=>({station:x.station.name,shortcode:x.station.shortcode,url:x.station.listen_url,mounts:x.station.mounts?.map(y=>y.url),online:x.is_online,now:x.now_playing&&{played_at:x.now_playing.played_at,duration:x.now_playing.duration,song:x.now_playing.song}}))}""")
  print(json.dumps({"kind":"azura","stations":result},ensure_ascii=False),flush=True)
  await b.close()
asyncio.run(main())

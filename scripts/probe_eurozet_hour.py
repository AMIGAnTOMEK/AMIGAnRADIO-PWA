import asyncio,json,re,time
from urllib.parse import urlencode
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  req=await pw.request.new_context()
  js="https://gfx-player.radiozet.pl/design/player/javascript/chunks/PlayedHistory-chunk.js?s=d128c3c9ee27eb4e0b75"
  try:
   r=await req.get(js,timeout=8000);t=await r.text()
   for marker in ('key:"getDate"','key:"getTime"','key:"createLink"','u.date=','STATION","zetgold','key:"template"'):
    for m in list(re.finditer(re.escape(marker),t))[:2]:print(json.dumps({"marker":marker,"context":t[max(0,m.start()-350):m.end()+900]},ensure_ascii=False),flush=True)
  except Exception as e:print(str(e)[:150])
  now=int(time.time());hour=now-now%3600
  async def check(stamp,station):
   url="https://rds.eurozet.pl/reader/history.php?"+urlencode({"true":"jsonData","startDate":stamp,"emitter":station,"trackCount":20})
   try:
    r=await req.get(url,timeout=7000);t=await r.text();m=re.fullmatch(r"\s*jsonData\((.*)\);?\s*",t,re.S);d=json.loads(m.group(1)) if m else None
    print(json.dumps({"station":station,"stamp":stamp,"status":r.status,"data":str(d)[:1800],"prefix":t[:100]},ensure_ascii=False),flush=True)
   except Exception as e:print(json.dumps({"station":station,"error":str(e)[:150]}),flush=True)
  await asyncio.gather(*(check(stamp,station) for station in ["radiozet","antyradio"] for stamp in [hour,hour-3600,hour+3600]))
  await req.dispose()
asyncio.run(main())

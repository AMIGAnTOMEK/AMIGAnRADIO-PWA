import asyncio,json,re,time
from urllib.parse import urlencode
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def main():
 async with async_playwright() as pw:
  req=await pw.request.new_context(extra_http_headers={"Origin":"https://amigantomek.github.io"})
  now=int(time.time())
  base="https://rds.eurozet.pl/reader/history.php?"
  endpoints=[("ZET history",base+urlencode({"true":"jsonData","startDate":now,"emitter":"radiozet","trackCount":3,"callback":"amiganProbe"})),("Antyradio history",base+urlencode({"true":"jsonData","startDate":now,"emitter":"antyradio","trackCount":3,"callback":"amiganProbe"})),("RMF playlist JSONP candidate","https://api.rmfon.pl/stations/5/playlist?callback=amiganProbe")]
  async def check(n,u):
   try:
    r=await req.get(u,timeout=8000);t=await r.text()
    m=re.fullmatch(r"\s*amiganProbe\((.*)\);?\s*",t,re.S)
    emit(station=n,url=u,status=r.status,cors=r.headers.get("access-control-allow-origin"),valid_jsonp=bool(m),sample=t[:2500])
   except Exception as e:emit(station=n,error=str(e)[:150])
  await asyncio.gather(*(check(n,u) for n,u in endpoints))
  # Inspect only the exact live metadata implementation, not unrelated ad SDK.
  u="https://www.rmfon.pl/assets/js/rmfon-v2-wtg-geo-async2.js?a202609020001"
  try:
   r=await req.get(u,timeout=8000);t=await r.text();i=t.find("nowPlayingInStation: {")
   if i>=0:emit(station="RMF implementation",context=t[i:i+6500])
  except Exception as e:emit(station="RMF implementation",error=str(e)[:150])
  await req.dispose()
asyncio.run(main())

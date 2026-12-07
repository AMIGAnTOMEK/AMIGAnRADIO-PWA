import asyncio,json,re
from playwright.async_api import async_playwright
STATIONS=[("Mega","q18ty3qhwzzuv"),("Disco","cvswvmyewzzuv"),("Nuta","0004tehdxzzuv"),("Kolor","zbq79057xd3vv"),("ONY","yxv344rra2zuv"),("Muzyczne","umvz3dg5072vv"),("Nowy Swiat","ypqt40u0x1zuv")]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def probe(name,url):
   result=await p.evaluate("""async u=>{let c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',signal:c.signal,cache:'no-store'});return {status:r.status,mime:r.headers.get('content-type'),body:(await r.text()).slice(0,6000)}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",url)
   body=result.pop("body","")
   try:result["data"]=json.loads(body)
   except:result["prefix"]=body[:200]
   print(json.dumps({"station":name,"url":url,**result},ensure_ascii=False),flush=True)
  await asyncio.gather(*(probe(n,"https://www.revma.com/api/stations/"+m+"/now_playing/") for n,m in STATIONS))
  await b.close()
asyncio.run(main())

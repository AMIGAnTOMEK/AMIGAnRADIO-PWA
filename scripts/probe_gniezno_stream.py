import asyncio,json,re,urllib.request
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
origin="https://amigantomek.github.io"
urls=["http://stream3.nadaje.com:8012/;","http://stream3.nadaje.com:8012/listen.pls","https://stream3.nadaje.com:8012/;","https://stream3.nadaje.com:8012/stream","https://stream3.nadaje.com:8012/listen.pls","https://a.tunzilla.com/http://stream3.nadaje.com:8012/;","https://a.tunzilla.com/http://stream3.nadaje.com:8012/","https://stream4.nadaje.com:8578/poznan","https://a.tunzilla.com/http://stream4.nadaje.com:8578/poznan","https://pl01.cdn.eurozet.pl/plu-gnz.mp3","https://a.tunzilla.com/http://pl01.cdn.eurozet.pl/plu-gnz.mp3","https://waw.ic.smcdn.pl/4990-1.mp3"]
def raw(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"Origin":origin,"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   d=r.read(4096);mime=r.headers.get("Content-Type","")
   emit(kind="raw",url=u,final=r.url,status=r.status,mime=mime,icy=r.headers.get("icy-name"),cors=r.headers.get("Access-Control-Allow-Origin"),sample=d[:500].decode("utf-8","replace") if "text" in mime or "scpls" in mime else d[:16].hex())
 except Exception as e:emit(kind="raw_error",url=u,error=str(e)[:250])
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=origin+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def check(u):
   if not u.startswith("https:"):return
   r=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',signal:AbortSignal.timeout(7000)});let reader=r.body.getReader(),x=await reader.read();reader.cancel().catch(()=>{});let a=x.value||new Uint8Array();return {status:r.status,mime:r.headers.get('content-type'),bytes:a.length,hex:Array.from(a.slice(0,16),v=>v.toString(16).padStart(2,'0')).join('')}}catch(e){return {error:e.name}}}""",u);emit(kind="browser",url=u,**r)
  await asyncio.gather(*(check(u) for u in urls),*(asyncio.to_thread(raw,u) for u in urls));await b.close()
asyncio.run(main())

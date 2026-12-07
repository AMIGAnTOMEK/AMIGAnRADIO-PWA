"""Test normal public RMF HLS session URLs and ICY CORS on official mirrors."""
import asyncio,json,re
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
HOSTS=["rs101-krk.rmfstream.pl","rs103-krk-cyfronet.rmfstream.pl","rs201-krk.rmfstream.pl","rs203-krk-cyfronet.rmfstream.pl","rs6-krk2.rmfstream.pl"]
ORIGIN="https://amigantomek.github.io"
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def redact(s):return re.sub(r'([?&](?:listeningSessionID|downloadSessionID)=)[^&\s"]+',r'\1[redacted]',s)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  req=await pw.request.new_context()
  async def browser(u,icy=False):
   return await p.evaluate("""async ({u,icy})=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',headers:icy?{'Icy-MetaData':'1'}:{},signal:AbortSignal.timeout(6000)});let reader=r.body?.getReader(),t='';if(reader){try{let a=await reader.read();if(a.value&&!icy)t=new TextDecoder().decode(a.value).slice(0,12000)}finally{reader.cancel().catch(()=>{})}}return {status:r.status,url:r.url,mime:r.headers.get('content-type'),interval:r.headers.get('icy-metaint'),body:t}}catch(e){return {error:e.name}}}""",{"u":u,"icy":icy})
  async def check(host):
   base="https://"+host
   for mount in ["rmf_fm","RMFFM48"]:
    stream=base+"/"+mount
    try:
     r=await req.fetch(stream,method="OPTIONS",headers={"Origin":ORIGIN,"Access-Control-Request-Method":"GET","Access-Control-Request-Headers":"icy-metadata"},timeout=6000)
     emit(kind="preflight",host=host,mount=mount,status=r.status,allow=r.headers.get("access-control-allow-headers"),origin=r.headers.get("access-control-allow-origin"))
    except Exception as e:emit(kind="preflight_error",host=host,mount=mount,error=str(e)[:120])
    result=await browser(stream,True);emit(kind="icy_browser",host=host,mount=mount,**{k:v for k,v in result.items() if k not in ("url","body")})
    first=await browser(stream+"/playlist.m3u8");t=first.get("body","")
    emit(kind="master",host=host,mount=mount,status=first.get("status"),error=first.get("error"),body=redact(t))
    lines=[x.strip() for x in t.splitlines() if x.strip() and not x.startswith("#")]
    if "#EXT-X-STREAM-INF" not in t or not lines:continue
    child=urljoin(first.get("url",stream+"/playlist.m3u8"),lines[0])
    if urlsplit(child).scheme!="https" or not (urlsplit(child).hostname or "").endswith(".rmfstream.pl"):continue
    for attempt in range(2):
     result=await browser(child);emit(kind="child",host=host,mount=mount,attempt=attempt,status=result.get("status"),error=result.get("error"),body=redact(result.get("body","")))
     if result.get("status")==200:break
     await asyncio.sleep(2)
  await asyncio.gather(*(check(h) for h in HOSTS));await req.dispose();await b.close()
asyncio.run(main())

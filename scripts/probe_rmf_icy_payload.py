"""Read bounded ICY payloads in real Chromium from the PWA origin."""
import asyncio,json,re,urllib.request
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
STREAMS={"FM":"https://rs101-krk.rmfstream.pl/rmf_fm","MAXXX":"https://rs103-krk.rmfstream.pl/rmf_maxxx","Classic":"https://rs203-krk.rmfstream.pl/rmf_classic","Polski Rock":"https://rs6-krk2.rmfstream.pl/rmf_polski_rock","80s":"https://rs9-krk2-cyfronet.rmfstream.pl/80S"}
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  async def check(name,u,icy,route):
   result=await p.evaluate("""async ({u,icy})=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',headers:icy?{'Icy-MetaData':'1'}:{},signal:AbortSignal.timeout(8500)});let reader=r.body.getReader(),a=new Uint8Array(0),limit=131072;try{while(a.length<limit){let x=await reader.read();if(x.done)break;let y=new Uint8Array(a.length+Math.min(x.value.length,limit-a.length));y.set(a);y.set(x.value.subarray(0,y.length-a.length),a.length);a=y;let t=new TextDecoder('windows-1252').decode(a);if(t.includes("StreamTitle=")&&/StreamTitle='[^']+';/.test(t))break}}catch(e){}finally{reader.cancel().catch(()=>{})}let t=new TextDecoder('windows-1252').decode(a);let matches=[...t.matchAll(/StreamTitle='([^']{0,500})';/g)].slice(0,8).map(m=>({offset:m.index,title:m[1]}));return {status:r.status,mime:r.headers.get('content-type'),interval:r.headers.get('icy-metaint'),bytes:a.length,matches}}catch(e){return {error:e.name,message:e.message}}}""",{"u":u,"icy":icy});emit(kind="payload",name=name,route=route,icy=icy,**result)
  await asyncio.gather(*(check(n,u,icy,route) for n,s in STREAMS.items() for route,u in [('direct',s),('tunzilla','https://a.tunzilla.com/'+s.replace('https://','http://',1))] for icy in [True,False]))
  async def jsoncheck(u):
   r=await p.evaluate("""async u=>{try{let r=await fetch(u,{credentials:'omit',signal:AbortSignal.timeout(7000)});let reader=r.body.getReader(),s='';try{while(s.length<5000){let a=await reader.read();if(a.done)break;s+=new TextDecoder().decode(a.value)}}finally{reader.cancel().catch(()=>{})}return {status:r.status,mime:r.headers.get('content-type'),sample:s.slice(0,1200)}}catch(e){return {error:e.name}}}""",u);emit(kind="metadata",url=u,**r)
  await asyncio.gather(*(jsoncheck(u) for u in ["https://api.rmfon.pl/stations/5/playlist","https://www.rmfon.pl/api/stations/5/playlist","https://onlineradiobox.com/json/pl/radiormf/widget/","https://onlineradiobox.com/json/pl/rmfclassic/widget/","https://a.tunzilla.com/https://api.rmfon.pl/stations/5/playlist"]))
  await b.close()
asyncio.run(main())

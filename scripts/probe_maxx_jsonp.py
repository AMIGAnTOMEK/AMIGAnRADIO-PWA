"""Verify the official MAXX now-playing JSONP in real PWA origin."""
import asyncio,json,re,datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
BASE="https://www.rmfmaxx.pl/js-data/get?s=other"
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  now=datetime.datetime.now(ZoneInfo("Europe/Warsaw"))
  cb=f"{now.year}{now.month}{now.day}-{now.hour}{now.minute//2*2}-0-undefined"
  urls=[BASE+"&callback=fdData",BASE+"&cb="+cb+"&callback=fdData"]
  for url in urls:
   result=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});let t=await r.text();let m=t.match(/^\\s*fdData\\(([\\s\\S]*)\\)\\s*;?\\s*$/);let d=m?JSON.parse(m[1]):null;return {status:r.status,time:d?.t,onair:d?.datasets?.find(x=>x[0]==='onair')?.[1],size:t.length}}catch(e){return {error:e.name,message:e.message}}}""",url)
   emit(kind="direct",url=url,**result)
   result=await p.evaluate("""async u=>new Promise(resolve=>{let frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');let finished=false;function done(v){if(finished)return;finished=true;clearTimeout(timer);window.removeEventListener('message',on);frame.remove();resolve(v)}function on(e){if(e.source!==frame.contentWindow||e.origin!=='null'||e.data?.type!=='maxx-probe')return;done(e.data)}window.addEventListener('message',on);let timer=setTimeout(()=>done({error:'timeout'}),10000);const safe=u.replaceAll('&','&amp;');frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \\'none\\'; script-src \\'unsafe-inline\\' https://www.rmfmaxx.pl/js-data/get"><script>function fdData(d){parent.postMessage({type:"maxx-probe",time:d.t,onair:d.datasets?.find(x=>x[0]==="onair")?.[1]},"*")}<\\/script><script src="'+safe+'" onerror="parent.postMessage({type:\\'maxx-probe\\',error:\\'script\\'},\\'*\\')"><\\/script>';document.body.append(frame)})""",url)
   emit(kind="sandbox",url=url,**result)
  await b.close()
asyncio.run(main())

"""Verify official Eurozet JSONP from opaque sandbox, not the application origin."""
import asyncio,json,time
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def check(station):
   result=await p.evaluate("""async station=>{const frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts');frame.hidden=true;const hour=Math.floor(Date.now()/3600000)*3600;const url='https://rds.eurozet.pl/reader/history.php?true=jsonData&startDate='+hour+'&emitter='+station+'&trackCount=20';return await new Promise(resolve=>{let timer;function done(x){clearTimeout(timer);window.removeEventListener('message',on);frame.remove();resolve(x)}function on(e){if(e.source!==frame.contentWindow||e.origin!=='null'||e.data?.type!=='amigan-rds')return;done(e.data)}window.addEventListener('message',on);timer=setTimeout(()=>done({error:'timeout'}),7000);frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \\'none\\'; script-src \\'unsafe-inline\\' https://rds.eurozet.pl/reader/history.php; connect-src \\'none\\'; base-uri \\'none\\'; form-action \\'none\\'"><script>window.jsonData=function(x){parent.postMessage({type:"amigan-rds",payload:x,isolated:location.origin==="null"},"*")};</script><script src="'+url.replaceAll('&','&amp;')+'"></script>';document.body.append(frame)})}""",station)
   data=result.pop("payload",{});rows=data.get("messages",[[]])[0] if isinstance(data,dict) else []
   print(json.dumps({"station":station,"result":result,"status":data.get("status"),"count":len(rows),"recent":[{k:x.get(k) for k in ("rds_artist","rds_title","rds_start","rds_duration")} for x in rows[-4:]]},ensure_ascii=False),flush=True)
  await asyncio.gather(*(check(s) for s in ["radiozet","antyradio","zetgold","chilli"]))
  await b.close()
asyncio.run(main())

"""Bounded read-only probes for promising remaining RDS stations."""
import asyncio,json,re,urllib.request,time
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
TARGETS={
"RAM":["https://radioram.pl/player/getRds","https://stream2.prw.pl:8001/status-json.xsl"],
"Folk":["https://folkradio.pl/ramowka/terazgramy.json","https://streaming.g-news.pl/api/nowplaying","https://streaming.g-news.pl/api/nowplaying/folkradio","https://streaming.g-news.pl/api/nowplaying/folk"],
"Muzyczne":["https://www.muzyczneradio.pl/current_playing.txt","https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/?callback=amiganRds"],
"Kolor":["https://www.revma.com/api/stations/zbq79057xd3vv/now_playing/?callback=amiganRds"],
"Bezpieczna":["https://uradio.pl/api/widget/16429/playlist?offset=0&day=2026-12-08","https://uradio.pl/api/widget/16429/nowplaying"],
"Gniezno":["https://stream3.nadaje.com:8013/7.html","https://stream3.nadaje.com:8013/stats?sid=1&json=1","https://stream3.nadaje.com:8013/status-json.xsl"],
"RMF Vibe":["https://scraper.onlineradiobox.com/pl.rmfvibe","https://scraper.onlineradiobox.com/pl.rmffunk","https://api.rmfon.pl/stations/234/playlist"],
"RMF K-pop":["https://scraper.onlineradiobox.com/pl.rmfkpop","https://scraper.onlineradiobox.com/pl.rmfgamemusic","https://api.rmfon.pl/stations/156/playlist"],
"RDC":["https://www.rdc.pl/player_info","https://www.rdc.pl/player-info"],
"Radio Hit":["https://mpc.my-control-panel.eu/api/nowplaying/radiohit"],
}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  req=await pw.request.new_context();sem=asyncio.Semaphore(5)
  async def probe(name,u):
   async with sem:
    a=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});let mime=r.headers.get('content-type');if(!r.ok||/audio|video/.test(mime||''))return {status:r.status,mime};let rd=r.body.getReader(),d=new TextDecoder(),s='';try{while(s.length<65536){let a=await rd.read();if(a.done)break;s+=d.decode(a.value,{stream:true})}}finally{rd.cancel().catch(()=>{})}return {status:r.status,mime,body:s.slice(0,12000)}}catch(e){return {error:e.name,message:e.message}}}""",u)
    emit(kind="browser",station=name,url=u,**a)
    if a.get("status")!=200:
     try:
      r=await req.get(u,timeout=9000);mime=r.headers.get("content-type","");emit(kind="server",station=name,url=u,status=r.status,mime=mime,body=(await r.text())[:12000] if r.ok and not re.search("audio|video",mime) else "")
     except Exception as e:emit(kind="server_error",station=name,url=u,error=str(e)[:150])
  await asyncio.gather(*(probe(n,u) for n,urls in TARGETS.items() for u in urls))
  # Test the supported Revma JSONP callback inside the production-style opaque iframe.
  for mount in ["umvz3dg5072vv","zbq79057xd3vv"]:
   u="https://www.revma.com/api/stations/"+mount+"/now_playing/?callback=amiganRds"
   r=await p.evaluate("""async u=>new Promise(resolve=>{let f=document.createElement('iframe');f.hidden=true;f.setAttribute('sandbox','allow-scripts');let done=false;function finish(v){if(done)return;done=true;clearTimeout(t);window.removeEventListener('message',on);f.remove();resolve(v)}function on(e){if(e.source===f.contentWindow&&e.origin==='null'&&e.data?.type==='probe')finish(e.data)}window.addEventListener('message',on);let t=setTimeout(()=>finish({error:'timeout'}),9000);f.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \\'none\\'; script-src \\'unsafe-inline\\' https://www.revma.com/api/stations/"><script>function amiganRds(x){parent.postMessage({type:"probe",payload:x},"*")}<\\/script><script src="'+u.replaceAll('&','&amp;')+'"><\\/script>';document.body.append(f)})""",u)
   emit(kind="revma_jsonp",mount=mount,result=r)
  # Observe official RAM JSON twice to identify persistent timestamps / state.
  for i in range(2):
   if i:await asyncio.sleep(45)
   await probe("RAM repeat","https://radioram.pl/player/getRds")
  await req.dispose();await b.close()
asyncio.run(main())

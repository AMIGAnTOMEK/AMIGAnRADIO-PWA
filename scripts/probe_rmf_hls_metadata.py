import asyncio,json,re,base64,subprocess,tempfile,os
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
STATIONS={"RMF FM":"https://rs101-krk.rmfstream.pl/rmf_fm/playlist.m3u8","RMF MAXXX":"https://rs103-krk.rmfstream.pl/rmf_maxxx/playlist.m3u8","RMF Classic":"https://rs203-krk.rmfstream.pl/rmf_classic/playlist.m3u8","RMF Polski Rock":"https://rs6-krk2.rmfstream.pl/rmf_polski_rock/playlist.m3u8","RMF 2000s":"https://rs6-krk2.rmfstream.pl/rmf_2000/playlist.m3u8"}
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def safe(u):
 p=urlsplit(u);return p.scheme=="https" and (p.hostname or "").endswith(".rmfstream.pl") and not p.username and not p.password
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();origin="https://amigantomek.github.io/__rds_probe_only__";await p.route(origin,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(origin)
  async def read(u,limit,binary=False):
   if not safe(u):return {"error":"unsafe"}
   return await p.evaluate("""async ({u,limit,binary})=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});let reader=r.body.getReader(),chunks=[],size=0;try{while(size<limit){let {done,value}=await reader.read();if(done)break;chunks.push(value);size+=value.length}}finally{reader.cancel().catch(()=>{})}let a=new Uint8Array(Math.min(size,limit)),off=0;for(let c of chunks){let part=c.subarray(0,a.length-off);a.set(part,off);off+=part.length;if(off>=a.length)break;}let content=binary?btoa(Array.from(a,x=>String.fromCharCode(x)).join('')):new TextDecoder().decode(a);return {status:r.status,url:r.url,mime:r.headers.get('content-type'),content}}catch(e){return {error:e.name}}}""",{"u":u,"limit":limit,"binary":binary})
  async def check(n,u):
   for depth in range(3):
    r=await read(u,65536);t=r.get("content","");emit(kind="manifest",station=n,depth=depth,status=r.get("status"),error=r.get("error"),body=re.sub(r'([?&](?:listeningSessionID|downloadSessionID)=)[^&\s]+',r'\1[redacted]',t)[:8000])
    if not t.startswith("#EXTM3U"):return
    lines=[x.strip() for x in t.splitlines() if x.strip() and not x.startswith("#")]
    if not lines:return
    if "#EXT-X-STREAM-INF" in t:
     u=urljoin(r.get("url",u),lines[0]);continue
    for seg in lines[-2:]:
     s=await read(urljoin(r.get("url",u),seg),524288,True)
     if "content" not in s:emit(kind="segment_error",station=n,error=s.get("error"));continue
     raw=base64.b64decode(s["content"]);tags=[]
     for m in re.finditer(rb"ID3",raw):
      pos=m.start();tags.append({"offset":pos,"sample":raw[pos:pos+400].decode("latin1",errors="replace")})
      if len(tags)>=5:break
     fd,path=tempfile.mkstemp();os.close(fd)
     try:
      with open(path,"wb") as f:f.write(raw)
      result=subprocess.run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",path],capture_output=True,text=True,timeout=10)
      info=json.loads(result.stdout or "{}")
      emit(kind="segment",station=n,status=s.get("status"),mime=s.get("mime"),bytes=len(raw),id3=tags,format=info.get("format",{}).get("tags"),streams=[{"codec":x.get("codec_name"),"type":x.get("codec_type"),"tags":x.get("tags")} for x in info.get("streams",[])])
     except Exception as e:emit(kind="segment",station=n,bytes=len(raw),id3=tags,error=str(e)[:120])
     finally:os.unlink(path)
    return
  await asyncio.gather(*(check(n,u) for n,u in STATIONS.items()));await b.close()
asyncio.run(main())

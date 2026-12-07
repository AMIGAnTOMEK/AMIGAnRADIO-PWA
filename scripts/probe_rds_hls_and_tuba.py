"""Bounded browser probes of verified public station metadata, no audio playback changes."""
import asyncio,json,re,subprocess,tempfile,time
from pathlib import Path
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
CMS="https://radioyanosikcms.neptis.pl/api/radios?populate=*"
TUBA="https://fm.tuba.pl/api3/onStation?limit=5&format=json&resize=200&id="
STATIONS=[("Zlote Przeboje","9","https://radiostream.pl/tuba8914-1.mp3"),("Pogoda","38","https://radiostream.pl/tuba139-1.mp3")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def fetch(p,u,binary=False):
 return await p.evaluate("""async ([u,binary])=>{let c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});if(!r.ok)return {status:r.status};const b=await r.arrayBuffer();if(b.byteLength>3000000)return {status:r.status,error:'too_large'};if(binary){const bytes=new Uint8Array(b),hits=[];for(let i=0;i<bytes.length-10;i++){if(bytes[i]===73&&bytes[i+1]===68&&bytes[i+2]===51&&[3,4].includes(bytes[i+3])){const size=(bytes[i+6]<<21)|(bytes[i+7]<<14)|(bytes[i+8]<<7)|bytes[i+9];if(size>0&&size<16000&&i+10+size<=bytes.length){hits.push(Array.from(bytes.slice(i,i+10+size)));i+=size+9;}}}return {status:r.status,size:b.byteLength,tags:hits.slice(0,20)};}return {status:r.status,url:r.url,text:new TextDecoder().decode(b)}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",[u,binary])
def frames(tag):
 b=bytes(tag);version=b[3];p=10;out=[]
 while p+10<=len(b):
  key=b[p:p+4].decode("ascii",errors="replace")
  if not re.fullmatch("[A-Z0-9]{4}",key):break
  size=int.from_bytes(b[p+4:p+8],"big") if version==3 else sum((x&127)<<(7*(3-i)) for i,x in enumerate(b[p+4:p+8]))
  if not 0<size<=len(b)-p-10:break
  raw=b[p+10:p+10+size];p+=10+size
  item={"id":key,"size":size}
  if key.startswith("T") and raw[0] in range(4):
   enc=["latin1","utf-16","utf-16-be","utf-8"][raw[0]]
   item["text"]=raw[1:].decode(enc,errors="replace").strip("\0")[:250]
  elif key=="PRIV":
   item["owner"]=raw.split(b"\0",1)[0].decode("latin1",errors="replace")[:150]
  out.append(item)
 return out
async def inspect_hls(p,station,u):
 for _ in range(3):
  r=await fetch(p,u);txt=r.get("text","")
  if not txt.startswith("#EXTM3U"):emit(kind="hls_failed",station=station,status=r.get("status"),error=r.get("error"));return
  uris=[s.strip() for s in txt.splitlines() if s.strip() and not s.startswith("#")]
  if not uris:return
  base=r.get("url",u)
  if "#EXT-X-STREAM-INF" in txt:u=urljoin(base,uris[0]);continue
  emit(kind="hls_manifest",station=station,tags=[x[:250] for x in txt.splitlines() if x.startswith(("#EXT-X-DATERANGE","#EXTINF","#EXT-X-PROGRAM-DATE-TIME"))][-12:])
  for v in uris[-3:]:
   segment=urljoin(base,v)
   if not urlsplit(segment).hostname.endswith(".rcs.revma.com"):continue
   b=await fetch(p,segment,True)
   emit(kind="hls_segment",station=station,status=b.get("status"),error=b.get("error"),size=b.get("size"),frames=[frames(t) for t in b.get("tags",[])])
  return
def icy(url):
 with tempfile.TemporaryDirectory() as d:
  h=Path(d)/"h";b=Path(d)/"b"
  try:
   subprocess.run(["curl","-sS","-L","--max-time","9","--max-filesize","350000","-H","Icy-MetaData: 1","-D",str(h),"-o",str(b),url],capture_output=True,timeout=11)
   interval=int(re.findall(r"^icy-metaint:\s*(\d+)",h.read_text(errors="replace"),re.I|re.M)[-1]);data=b.read_bytes();p=0
   for _ in range(12):
    p+=interval
    if p>=len(data):break
    n=data[p]*16;p+=1
    m=re.search(rb"StreamTitle='(.*?)';",data[p:p+n],re.S)
    if m and m.group(1).strip():return m.group(1).decode("utf-8","replace")
    p+=n
  except Exception:pass
 return None
async def tuba(p,name,id,url):
 for i in range(3):
  r=await fetch(p,TUBA+id);t=r.get("text","")
  try:rows=json.loads(t);tracks=[(x.get("artist_name"),x.get("song_title")) for x in rows]
  except Exception:tracks=[]
  title=await asyncio.to_thread(icy,url)
  emit(kind="tuba_comparison",station=name,round=i,api=tracks,icy=title,utc=time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()))
  if i<2:await asyncio.sleep(25)
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True)
  c=await browser.new_context();p=await c.new_page()
  u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  r=await fetch(p,CMS);data=json.loads(r.get("text","{}")).get("data",[])
  targets=[s for s in data if s.get("slug") in ("radio-yanosik-80s","radio-yanosik","radio-yanosik-rock")]
  await asyncio.gather(*(inspect_hls(p,s["name"],s["playlistUrl"]) for s in targets),*(tuba(p,*s) for s in STATIONS))
  await browser.close()
if __name__=="__main__":asyncio.run(main())

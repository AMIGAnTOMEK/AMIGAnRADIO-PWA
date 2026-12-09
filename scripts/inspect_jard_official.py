import json,urllib.request,concurrent.futures
ids=["centrum","rdc","wasze","radioseven","wnet","park","warta","pop","hit","oko","bayer","vibe"]
base="https://amiganradio-rds.amigatomek.workers.dev"
def probe(id):
 try:
  with urllib.request.urlopen(urllib.request.Request(base+"/rds/"+id,headers={"Origin":"https://amigantomek.github.io"}),timeout=24) as r:
   j=json.load(r)
   print("WORKER",id,r.status,json.dumps({k:j.get(k) for k in ("version","ok","kind","source","title","attempts")},ensure_ascii=False),flush=True)
 except Exception as e: print("ERROR",id,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as p:list(p.map(probe,ids))

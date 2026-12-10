"""Audit the official RMF stream catalogue, not guessed playlist URLs."""
import concurrent.futures, json, pathlib, re, urllib.request, urllib.error, urllib.parse, collections, subprocess
BASE='https://api.rmfon.pl/stations/'
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
ids=sorted(set(mounts.values())|set(re.findall(r'"type"\s*:\s*"rmf"\s*,\s*"id"\s*:\s*"(\d+)"',app)),key=int)
def get(url,limit=262144):
    req=urllib.request.Request(url,headers={'User-Agent':'AMIGAnRADIO catalogue audit','Origin':ORIGIN,'Accept':'*/*'})
    with urllib.request.urlopen(req,timeout=8) as r:
        raw=r.read(limit+1)
        if len(raw)>limit:raise ValueError('response too large')
        return raw,r.geturl(),r.headers
def walk(x):
    if isinstance(x,dict):
        for v in x.values():yield from walk(v)
    elif isinstance(x,list):
        for v in x:yield from walk(v)
    elif isinstance(x,str) and x.startswith(('https://','http://')):yield x
def audit(id):
    row={'id':id,'url':BASE+id+'/streams'}
    try:
        raw,final,h=get(row['url']);j=json.loads(raw)
        row.update(status=200,acao=h.get('Access-Control-Allow-Origin'),shape=type(j).__name__,catalogue=j)
        urls=list(dict.fromkeys(walk(j)))
        row['urls']=urls
        row['hlsCandidates']=[u for u in urls if re.search(r'm3u8|(?:^|[/._-])hls(?:[/._?-]|$)',u,re.I)]
    except urllib.error.HTTPError as e:row.update(status=e.code,error=str(e))
    except Exception as e:row.update(error=str(e))
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    rows=list(pool.map(audit,ids))
for row in rows:print(json.dumps(row,ensure_ascii=False),flush=True)
paths=pathlib.Path('metadata-audit');paths.mkdir(exist_ok=True)
(paths/'rmf-stream-catalogue.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
candidates=list(dict.fromkeys(u for r in rows for u in r.get('hlsCandidates',[])))
def inspect(url):
    row={'name':'hls','url':url}
    try:
        raw,final,h=get(url,131072);txt=raw.decode('utf-8-sig')
        row.update(acao=h.get('Access-Control-Allow-Origin'),manifest=txt.startswith('#EXTM3U'),tags=sorted(set(l.split(':')[0] for l in txt.splitlines() if l.startswith('#EXT'))))
        if not row['manifest']:return row
        for depth in range(2):
            if '#EXT-X-STREAM-INF' not in txt:break
            child=next((x.strip() for x in txt.splitlines() if x.strip() and not x.startswith('#')),None)
            if not child:break
            raw,final,h=get(urllib.parse.urljoin(final,child),131072);txt=raw.decode('utf-8-sig')
        row['mediaTags']=sorted(set(l.split(':')[0] for l in txt.splitlines() if l.startswith('#EXT')))
        segments=[x.strip() for x in txt.splitlines() if x.strip() and not x.startswith('#')]
        if '#EXTINF:' in txt and segments:
            segment=urllib.parse.urljoin(final,segments[-1])
            row['segment']=segment
            # ffprobe reports timed_id3 data streams in MPEG-TS where present.
            p=subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type','-of','json','-rw_timeout','5000000',segment],capture_output=True,text=True,timeout=12)
            row['segmentProbe']=json.loads(p.stdout) if p.returncode==0 else p.stderr[:250]
    except Exception as e:row['error']=str(e)
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    hls=list(pool.map(inspect,candidates))
for row in hls:print(json.dumps(row,ensure_ascii=False),flush=True)
summary={'name':'summary','ids':len(ids),'ok':sum(r.get('status')==200 for r in rows),'errors':sum(r.get('status')!=200 for r in rows),'withUrls':sum(bool(r.get('urls')) for r in rows),'uniqueUrls':len(set(u for r in rows for u in r.get('urls',[]))),'hlsStations':sum(bool(r.get('hlsCandidates')) for r in rows),'hlsCandidates':len(candidates),'verifiedManifests':sum(r.get('manifest',False) for r in hls),'httpStatuses':dict(collections.Counter(str(r.get('status','error')) for r in rows))}
print(json.dumps(summary),flush=True)
(paths/'rmf-hls-summary.json').write_text(json.dumps({'summary':summary,'hls':hls},ensure_ascii=False,indent=2))

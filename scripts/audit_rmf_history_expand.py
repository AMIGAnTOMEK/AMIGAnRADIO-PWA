"""Verify URadio history against timestamped official RMF records, not only current tracks."""
import concurrent.futures as cf, json, pathlib, re, time, urllib.request as req, urllib.error as err, urllib.parse as up, html, unicodedata, threading
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
targets=[
 ('267','113680-fresh-pop'),('268','113681-fresh-dance'),('270','113682-fresh-hip-hop'),
 ('269','113684-fresh-polski-hip-hop'),('234','66-rmf-on-rmf-r-b'),
 ('22','104-rmf-rmf-maxxx-hop-b-c'),('274','113699-rmf-maxx-new-hits'),
 ('273','113698-rmf-maxx-rap'),('235','113683-rmf-polska-alternatywa')]
stations={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:stations[i]={'name':p[0],'url':p[1]}
stop=threading.Event()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url):
    r={'url':url,'checkedAt':int(time.time())}
    if 'uradio.pl'==up.urlparse(url).hostname and stop.is_set():return {**r,'error':'provider rate/access limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=8) as f:
            r.update(status=f.status,acao=f.headers.get('Access-Control-Allow-Origin'),effective=f.geturl())
            b=f.read(1500001)
            if len(b)>1500000:raise ValueError('response too large')
            return r,b.decode('utf-8-sig','replace')
    except err.HTTPError as e:
        r.update(status=e.code,error=str(e))
        if up.urlparse(url).hostname=='uradio.pl' and e.code in (401,403,429):stop.set()
    except Exception as e:r['error']=str(e)
    return r,''
def jget(u):
    r,t=get(u)
    try:return r,json.loads(t)
    except:return r,None
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(str(s or '')).casefold()) if c.isalnum() and not unicodedata.combining(c))
def same(a,b):return bool(norm(a)) and norm(a)==norm(b)
def num(x):
    try:return int(x)
    except:return None
def identify(x):
    i,slug=x;uid=slug.split('-')[0];u='https://uradio.pl/'+slug+'.html'
    r,t=get(u);raw=html.unescape(t)
    m=re.search(r"""data-stream-url\s*=\s*["']([^"']+)["']""",raw,re.I)
    p=up.urlparse(m[1]) if m else None
    primaryId=mounts.get(p.path.strip('/').lower()) if p and (p.hostname or '').endswith('.rmfstream.pl') else None
    return {'stage':'identity','id':i,'uid':uid,'station':stations.get(i),'page':r,'primaryUrl':m[1] if m else None,'identity':primaryId==i}
def sample(x):
    i=x['id'];uid=x['uid'];r,j=jget('https://uradio.pl/api/widget/'+uid+'/playlist?offset=0')
    off,o=jget('https://api.rmfon.pl/stations/'+i+'/playlist')
    songs=j.get('songs',[]) if isinstance(j,dict) else []
    songs=[a for a in songs if isinstance(a,dict) and type(a.get('time')) is int and a['time']>0] if isinstance(songs,list) else []
    songs.sort(key=lambda a:a['time'],reverse=True)
    ref=[{k:a.get(k) for k in ('author','title','timestamp','lenght','order')} for a in o if isinstance(a,dict)] if isinstance(o,list) else []
    matches=[]
    for a in songs[:5]:
        age=r['checkedAt']-a['time']
        candidates=[]
        for b in ref:
            stamp=num(b['timestamp']);dur=num(b['lenght'])
            if stamp is None or dur is None or dur<=0 or stamp>off['checkedAt']+10:continue
            if not -10<=a['time']-stamp<=min(180,dur+60):continue
            orientation='reversed' if same(a.get('song'),b['author']) and same(a.get('artist'),b['title']) else 'normal' if same(a.get('artist'),b['author']) and same(a.get('song'),b['title']) else None
            if orientation:candidates.append({'orientation':orientation,'reference':b,'delta':a['time']-stamp})
        matches.append({'song':a.get('song'),'artist':a.get('artist'),'time':a['time'],'age':age,'fresh':-10<=age<=300,'matches':candidates})
    return {'stage':'sample','id':i,'uid':uid,'station':x['station'],'response':r,'officialStatus':off.get('status'),'officialRows':ref[:8],'history':matches}
with cf.ThreadPoolExecutor(max_workers=2) as p:identities=list(p.map(identify,targets))
for x in identities:emit(x)
eligible=[x for x in identities if x['identity'] and x['station']]
rows=[]
for cycle in range(3):
    if stop.is_set():break
    with cf.ThreadPoolExecutor(max_workers=2) as p:batch=list(p.map(sample,eligible))
    for x in batch:emit({'cycle':cycle,**x})
    rows.extend(batch)
    if cycle<2 and not stop.is_set():time.sleep(40)
for x in identities:
    rr=[a for a in rows if a['id']==x['id']]
    qualifying=[h for a in rr if a['response'].get('status')==200 and a['response'].get('acao') in ('*',ORIGIN) for h in a['history'][:1] if h['fresh'] and any(m['orientation']=='reversed' for m in h['matches'])]
    distinct=set((norm(h['song']),norm(h['artist']),h['time']) for h in qualifying)
    distinctSongs=set((a,b) for a,b,_ in distinct)
    allHistorical=[h for a in rr for h in a['history'] if h['matches']]
    emit({'stage':'summary','id':x['id'],'uid':x['uid'],'station':x['station'],'identity':x['identity'],'samples':len(rr),'freshLatestMatches':len(qualifying),'distinctFreshSongs':len(distinctSongs),'historicalMatchRows':len(allHistorical),'accessLimited':stop.is_set()})

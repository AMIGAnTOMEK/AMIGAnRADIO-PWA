"""Public RMF metadata source audit; no Worker, no audio relay, no production changes."""
import concurrent.futures as cf, json, pathlib, re, time, urllib.request, urllib.error, urllib.parse as up, html, unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
existing=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
def get(url,limit=900000,headers=None):
    row={'url':url,'checkedAt':int(time.time())}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (compatible; AMIGAnRADIO metadata audit)','Origin':ORIGIN,'Accept':'*/*',**(headers or {})})
        with urllib.request.urlopen(req,timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            raw=r.read(limit+1)
            if len(raw)>limit:raise ValueError('response too large')
            return row,raw.decode('utf-8-sig','replace')
    except urllib.error.HTTPError as e:row.update(status=e.code,error=str(e))
    except Exception as e:row['error']=str(e)
    return row,''
def emit(row):print(json.dumps(row,ensure_ascii=False),flush=True)
def jsonget(url,**kwargs):
    row,raw=get(url,**kwargs)
    try:return row,json.loads(raw)
    except:return row,None
def norm(t):
    return ''.join(c for c in unicodedata.normalize('NFKD',str(t or '').lower()) if c.isalnum() and not unicodedata.combining(c))
def match(a,b):
    if not a or not b:return False
    return norm(a)==norm(b)
def track_match(raw,artist,title):
    return bool(norm(artist) and norm(title) and (match(raw,artist+' '+title) or match(raw,title+' '+artist)))
class Links(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.attrs=[];self.active=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.active=[a['href'],'']
        if any('stream' in k or 'radio' in k or 'station' in k or k in ('data-id','data-src','data-url','data-play') for k in a):self.attrs.append(a)
    def handle_data(self,data):
        if self.active:self.active[1]+=data
    def handle_endtag(self,tag):
        if tag=='a' and self.active:self.links.append(self.active);self.active=None
def parse(raw):
    p=Links()
    try:p.feed(raw)
    except:pass
    return p
def rmf_mount(raw):
    try:
        u=up.urlparse(html.unescape(raw));h=u.hostname or ''
        if not (h.endswith('.rmfstream.pl') or h in ('rmfstream1.interia.pl','rmfstream2.interia.pl')):return None
        return mounts.get(u.path.strip('/').lower())
    except:return None
def urls_in(raw):
    raw=html.unescape(raw).replace('\\/','/')
    return list(dict.fromkeys(re.findall(r'https?://[^\s"\'<>\\]+',raw)))
def ids_in(raw):
    return sorted(set(v for u in urls_in(raw) if (v:=rmf_mount(u))),key=int)
def related(row,raw,provider):
    p=parse(raw)
    base=row['url']
    out={}
    for href,label in p.links:
        url=up.urljoin(base,href);u=up.urlparse(url);label=' '.join(label.split())
        if provider=='orb' and u.hostname=='onlineradiobox.com' and re.fullmatch(r'/pl/[^/]+/?',u.path) and re.search(r'\brmf\b|lat RMF|Sizeer',label,re.I):out[url.split('?')[0]]=label
        if provider=='mro' and u.hostname=='myradioonline.pl' and re.fullmatch(r'/rmf[-a-z0-9]+/?',u.path):out[url.split('?')[0]]=label
        if provider=='odsluchane' and u.hostname in ('www.odsluchane.eu','odsluchane.eu') and re.search(r'\bRMF\b|GRA Toruń',label,re.I):out[url]=label
    return out
pages=[('orb','https://onlineradiobox.com/pl/radiormf/'),('mro','https://myradioonline.pl/rmf-on'),('odsluchane','https://www.odsluchane.eu/radio')]
catalogues={}
for provider,url in pages:
    r,raw=get(url);links=related(r,raw,provider);catalogues[provider]=links
    attrs=parse(raw).attrs
    emit({'provider':provider,'stage':'catalogue',**r,'links':links,'mountIds':ids_in(raw),'attrs':attrs[:12]})
# ORB pages are linked from an actual public catalogue; no name-only association.
orb_urls={**catalogues['orb'],**{'https://onlineradiobox.com/pl/'+x['alias'].split('.',1)[1]+'/':name for name,x in existing.items() if name.startswith('RMF')}}
def orbpage(entry):
    url,label=entry;r,raw=get(url)
    alias='pl.'+up.urlparse(url).path.strip('/').split('/')[-1]
    direct=[u for u in urls_in(raw) if rmf_mount(u)]
    # Only use a station page's explicit player attributes, not all related station URLs.
    attrs=parse(raw).attrs
    evidence=[]
    for a in attrs:
        for k,v in a.items():
            if isinstance(v,str) and rmf_mount(v):evidence.append({'key':k,'url':v,'id':rmf_mount(v)})
    expected=next((x for x in existing.values() if x['alias']==alias),None)
    r.update(provider='orb',stage='mapping',alias=alias,label=label,playerEvidence=evidence[:30],pageMountIds=ids_in(raw),expectedExisting=expected)
    return r
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    orb=list(pool.map(orbpage,orb_urls.items()))
for r in orb:emit(r)
# Separate MRO aggregate page: subchannels must be identified, never reuse RMF FM title.
mro_urls={**catalogues['mro'],'https://myradioonline.pl/rmf-fm':'RMF FM','https://myradioonline.pl/rmf-classic':'RMF Classic','https://myradioonline.pl/rmf-w-pracy':'RMF w Pracy','https://myradioonline.pl/rmf-maxx':'RMF MAXX','https://myradioonline.pl/rmf-on':'RMF ON'}
def mropage(entry):
    url,label=entry;r,raw=get(url);slug=up.urlparse(url).path.strip('/')
    p=parse(raw);attrs=p.attrs
    patterns=[m.group(0) for m in re.finditer(r'.{0,80}(?:radio_id|radioId|radioID|rs_id|radio_stream|streamUrl|radioStreams|actualis-statusz|aktualis-statusz).{0,130}',raw,re.I)][:25]
    live,j=jsonget('https://radioplayer.myradioonline.pl/radio/aktualis-statusz/'+slug)
    r.update(provider='mro',stage='mapping',slug=slug,label=label,mountIds=ids_in(raw),attrs=attrs[:24],patterns=patterns,live=live,liveData=j)
    return r
with cf.ThreadPoolExecutor(max_workers=4) as pool:mro=list(pool.map(mropage,mro_urls.items()))
for r in mro:emit(r)
# Only documented public history pages, with actual station links.
for url,label in catalogues['odsluchane'].items():
    r,raw=get(url)
    links=[(up.urljoin(url,h),t.strip()) for h,t in parse(raw).links if 'szukaj' in h or 'playlist' in h]
    emit({'provider':'odsluchane','stage':'station',**r,'label':label,'links':links[:20],'mountIds':ids_in(raw),'sample':re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',raw))[-900:]})
# Tunzilla: only bounded metadata requests. Do not fetch or relay audio.
for id in ['208','82','261','268','270']:
    api='https://api.rmfon.pl/stations/'+id+'/playlist'
    r,j=jsonget('https://a.tunzilla.com/'+api,limit=131072)
    current=[v for v in j if isinstance(v,dict) and v.get('order') in (0,'0')] if isinstance(j,list) else []
    emit({'provider':'tunzilla','stage':'metadata',**r,'id':id,'current':current,'shape':type(j).__name__})
# Live ORB comparison: use only exact existing mapping or unique explicit player stream mapping.
pairs=[]
for r in orb:
    evidence=set(e['id'] for e in r['playerEvidence'])
    old=r['expectedExisting'];oldid=rmf_mount(old['url']) if old else None
    if len(evidence)==1 and (not oldid or oldid in evidence):id=next(iter(evidence))
    elif oldid and not evidence:id=oldid
    else:continue
    pairs.append((r['alias'],id,old['orbId'] if old else None))
def comparison(entry):
    alias,id,expected=entry
    r,j=jsonget('https://scraper.onlineradiobox.com/'+alias,limit=65536)
    official,base=jsonget('https://api.rmfon.pl/stations/'+id+'/playlist',limit=262144)
    a=next((v for v in base if isinstance(v,dict) and v.get('order') in (0,'0')),None) if isinstance(base,list) else None
    j=j if isinstance(j,dict) else {}
    age=time.time()-j['updated'] if isinstance(j.get('updated'),(int,float)) else None
    return {'provider':'orb','stage':'compare','alias':alias,'id':id,'expectedOrbId':expected,'response':r,'data':{k:j.get(k) for k in ['alias','stationId','updated','title','iArtist','iName']},'age':age,'official':{k:a.get(k) for k in ['author','title','timestamp','lenght']} if a else None,'exactTrack':bool(a and track_match(j.get('title'),a.get('author'),a.get('title'))),'identity':j.get('alias')==alias and isinstance(j.get('stationId'),int) and (expected is None or j.get('stationId')==expected)}
with cf.ThreadPoolExecutor(max_workers=4) as pool:comparisons=list(pool.map(comparison,pairs))
for r in comparisons:emit(r)
emit({'stage':'summary','orbLinks':len(catalogues['orb']),'orbPages':len(orb),'orbMapped':len(pairs),'orbCompared':len(comparisons),'orbExactTrack':sum(r['exactTrack'] and r['identity'] and r['age'] is not None and -10<=r['age']<=600 and r['response'].get('acao') in ('*',ORIGIN) for r in comparisons),'mroPages':len(mro),'odsluchaneLinks':len(catalogues['odsluchane']),'tunzillaProbes':5})

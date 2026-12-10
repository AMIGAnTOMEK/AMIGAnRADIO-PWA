"""Public catalogue/player discovery for unresolved RMF stations; no production traffic."""
import json,re,time,html,pathlib,urllib.request as req,urllib.error as err,urllib.parse as up,unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
orb=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
ur=json.loads(re.search(r'const RMF_URADIO_HISTORY_097=(\{[^\n]+\});',app)[1])
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(s or '').casefold().replace('ł','l')) if c.isalnum() and not unicodedata.combining(c)).replace('rmfclassicclassic','rmfclassic')
targets={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF') or p[0] in orb or p[0] in ur or p[0] in ('RMF MAXX Poznań','RMF - RADIO RMF24','RMF24 WROCŁAW'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:targets[norm(p[0])]={'name':p[0],'id':i,'url':p[1]}
blocked=set()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=2200000,extra=None,read_body=True):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,**(extra or {})}),timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1) if read_body else b'';row['truncated']=len(b)>limit
            return row,b[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:
        row.update(status=e.code,error=str(e))
        if e.code in (401,403,429):blocked.add(host)
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.scripts=[];self.options=[];self.a=None;self.o=None;self.attrs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.a=[a['href'],'']
        if tag=='option':self.o=[a.get('value'),'']
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
        d={k:v for k,v in a.items() if k.startswith('data-') and re.search(r'station|channel|stream|song|track|metadata|url|endpoint',k,re.I)}
        if d:self.attrs.append(d)
    def handle_data(self,d):
        if self.a:self.a[1]+=d
        if self.o:self.o[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.a:self.links.append(self.a);self.a=None
        if tag=='option' and self.o:self.options.append(self.o);self.o=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except Exception:pass
    return p
def selected_scripts(u,p):
    return list(dict.fromkeys(up.urljoin(u,x) for x in p.scripts if up.urlparse(up.urljoin(u,x)).hostname in (up.urlparse(u).hostname,'www.phonostar.de','phonostar.de','www.radiotrucker.com','radiotrucker.com','www.odsluchane.eu','odsluchane.eu') and not re.search(r'jquery|bootstrap|analytics|consent|cookie|captcha|gtag|advert|hls\.|chart\.|moment\.|vendor',x,re.I)))
def snippets(t):
    out=[]
    for pattern in (r'now.?playing|now.?on.?air|current.?track|last.?played|song.?title|metadata|streamtitle|icy-metaint',r'/api/|/ajax/|jsonp|EventSource\(|fetch\(|\.ajax\(|\.getJSON\('):
        for m in list(re.finditer(pattern,t,re.I))[:30]:
            x=t[max(0,m.start()-120):m.end()+160]
            if re.search(r'authorization|password|secret|access.token|sessionid|csrf',x,re.I):continue
            if x not in out:out.append(x)
    return out[:35]
inspected=set()
def inspect_scripts(u,p):
    for v in selected_scripts(u,p)[:6]:
        if v in inspected:continue
        inspected.add(v);r,t=get(v)
        emit({'stage':'script',**r,'bytes':len(t),'hits':snippets(t)})
def readpage(u,stage):
    r,t=get(u);p=parse(t)
    emit({'stage':stage,**r,'scripts':selected_scripts(u,p),'attrs':p.attrs[:15],'hits':snippets(t)[:12]})
    return r,t,p



# Exact read-only public player operation, no credentials. Check real browser preflight first.
u='https://metadata.phonostar.de/interfaces/phonostar_mobile_interface.json'
def request(method,body=None):
    row={'method':method,'url':u,'checkedAt':int(time.time())}
    headers={'Origin':ORIGIN,'User-Agent':'Mozilla/5.0'}
    if method=='OPTIONS':headers.update({'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'})
    if body is not None:headers['Content-Type']='application/json'
    try:
        with req.urlopen(req.Request(u,method=method,headers=headers,data=json.dumps(body).encode() if body is not None else None),timeout=10) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),allowMethods=r.headers.get('Access-Control-Allow-Methods'),allowHeaders=r.headers.get('Access-Control-Allow-Headers'),contentType=r.headers.get('Content-Type'))
            b=r.read(65537)
            if len(b)<=65536 and method=='POST':
                try:
                    d=json.loads(b)
                    row['payload']=d
                except ValueError:row['nonJson']=True
    except err.HTTPError as e:row.update(status=e.code,error=str(e))
    except Exception as e:row['error']=str(e)
    return row
pre=request('OPTIONS');emit({'stage':'preflight',**pre})
# A single ordinary public metadata lookup even if CORS is not advertised, to distinguish server support.
pairs=[(282898,255),(282915,254),(282916,252),(282917,251),(282918,253),(282919,223),(282920,227)]
if pre.get('status') not in (401,403,429):
    for pid,rid in pairs:
        row=request('POST',{'client':'WebApp','actionName':'getTitle','id':pid})
        emit({'stage':'title','phonostarId':pid,'rmfId':rid,**row})
        if row.get('status') in (401,403,429,500):break
        ref,t=get('https://api.rmfon.pl/stations/'+str(rid)+'/playlist',100000)
        try:
            d=json.loads(t);tracks=[{k:x.get(k) for k in ('order','author','title','timestamp','lenght')} for x in d if isinstance(x,dict) and str(x.get('order')) in ('0','-1','-2','-3')] if isinstance(d,list) else []
        except ValueError:tracks=[]
        emit({'stage':'official-reference','rmfId':rid,**ref,'tracks':tracks})
        if row.get('acao') not in ('*',ORIGIN):break
        time.sleep(2)

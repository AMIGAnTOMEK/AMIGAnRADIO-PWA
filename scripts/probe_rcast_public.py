"""Inspect explicitly published RCAST station player endpoints (no arbitrary proxy requests)."""
import urllib.request as req, urllib.error as err, urllib.parse as up, html, re, json, concurrent.futures as cf, time
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
PAGES=[('5','https://www.rcast.net/dir/230765/rmf-fm'),('7','https://www.rcast.net/dir/250062/rmf-classic')]
KEYS=['Content-Type','icy-name','icy-metaint','Access-Control-Allow-Origin','Access-Control-Allow-Headers','Access-Control-Expose-Headers','Access-Control-Allow-Methods']
def get(url,kind='page'):
    row={'url':url,'kind':kind}
    headers={'Origin':ORIGIN,'User-Agent':'Mozilla/5.0'}
    if kind=='icy':headers['Icy-MetaData']='1'
    if kind=='options':headers.update({'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'icy-metadata'})
    try:
        with req.urlopen(req.Request(url,method='OPTIONS' if kind=='options' else 'GET',headers=headers),timeout=7) as r:
            row.update(status=r.status,effective=r.geturl(),headers={k:r.headers.get(k) for k in KEYS})
            if kind=='options':return row,''
            if kind=='icy':
                n=int(r.headers.get('icy-metaint') or 0)
                if 0<n<=65536:
                    for _ in range(3):
                        if len(r.read(n))!=n:break
                        size=r.read(1)
                        if not size:break
                        data=r.read(size[0]*16).rstrip(b'\0').decode('utf-8','replace')
                        m=re.search(r"StreamTitle='(.*?)';",data)
                        if m:row['title']=m[1];break
                return row,''
            data=r.read(750001)
            if len(data)>750000:raise ValueError('too large')
            return row,data.decode('utf-8','replace')
    except Exception as e:row['error']=str(e);return row,''
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
class Page(HTMLParser):
    def __init__(self):super().__init__();self.attrs=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if v and any(x in k.lower() for x in ('stream','proxy','audio','player')):self.attrs.append((tag,k,v))
def audit(entry):
    id,url=entry;r,t=get(url);p=Page();p.feed(t)
    raw=html.unescape(t).replace('\\/','/')
    # Record the published audio-source panel and player configuration, not unrelated links.
    excerpts=[m.group(0) for m in re.finditer(r'.{0,110}(?:secure proxy|Audio source|stream_url|proxy_url|audio_url|streamUrl|proxyUrl|audioUrl|\.play\(|fetch\().{0,240}',raw,re.I)][:35]
    candidates=[]
    for tag,k,v in p.attrs:
        if v.startswith(('https://','http://')) and any(x in k for x in ('stream','proxy','audio')):candidates.append(v)
    # Restrict to literal public URLs shown by the provider in the player/panel.
    for e in excerpts:
        for u in re.findall(r"""https?://[^\s"'<>\\]+""",e):
            h=up.urlparse(u).hostname or ''
            if h.endswith('.rcast.net') and any(v in up.urlparse(u).path.lower() for v in ('stream','proxy','listen','audio')):candidates.append(u)
    panel=re.search(r'<h2>Audio source</h2>[\s\S]{0,8000}?</section>',raw,re.I)
    panelText=panel[0] if panel else ''
    if not panelText:
        at=raw.find('<h2>Audio source</h2>');panelText=raw[at:at+2500] if at>=0 else ''
    # Audio source panel shows the exact URL; don't construct proxy paths.
    for u in re.findall(r"""https?://[^\s"'<>\\]+""",panelText):
        h=up.urlparse(u).hostname or ''
        if h.endswith('.rcast.net') and h!='www.rcast.net':candidates.append(u)
    emit({'stage':'source-panel','id':id,'panel':panelText[:5000],'rcastUrls':list(dict.fromkeys(re.findall(r"""https?://[^\s"'<>\\]*rcast\.net[^\s"'<>\\]*""",raw)))[:30]})
    # Exact URL literals confirmed in public station page config, same station directory ID.
    directoryId=up.urlparse(url).path.split('/')[2]
    allPublic=list(dict.fromkeys(re.findall(r"""https?://[^\s"'<>\\]*rcast\.net[^\s"'<>\\]*""",raw)))
    for u in allPublic:
        parsed=up.urlparse(u)
        if parsed.path=='/'+directoryId and parsed.hostname=='stream.rcast.net':candidates.append(u)
        if parsed.path=='/'+directoryId and parsed.hostname in ('meta.rcast.net','status.rcast.net','playlist.rcast.net'):
            meta,body=get(u)
            emit({'stage':'metadata','id':id,**meta,'bodySample':body[:2500]})
    candidates=list(dict.fromkeys(candidates))[:8]
    emit({'stage':'page','id':id,**r,'attrs':p.attrs[:30],'excerpts':excerpts,'candidates':candidates})
    for u in candidates:
        a,_=get(u,'options');b,_=get(u,'icy');emit({'stage':'probe','id':id,'url':u,'options':a,'icy':b})
with cf.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(audit,PAGES))

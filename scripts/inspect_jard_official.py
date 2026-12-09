import re, urllib.request, urllib.parse
from html.parser import HTMLParser
BASE="https://radio.jard.pl"
class Scripts(HTMLParser):
    def __init__(self): super().__init__(); self.scripts=[]; self.cur=None
    def handle_starttag(self,tag,attrs):
        if tag=="script":
            self.cur=[dict(attrs),""]
    def handle_data(self,data):
        if self.cur is not None: self.cur[1]+=data
    def handle_endtag(self,tag):
        if tag=="script" and self.cur is not None: self.scripts.append(self.cur); self.cur=None
def get(u):
    r=urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0","Accept":"*/*"})
    with urllib.request.urlopen(r,timeout=12) as res: return res.read(3000000).decode("utf-8","replace")
pattern=re.compile(r'now.?playing|teraz.?gram|gralismy|playlist|admin-ajax|current.?song|current.?track|(?:api|ajax)[_/.-](?:radio|jard|song|track)|jard1|onair|last.?played',re.I)
seen=set()
for url in (BASE+"/",BASE+"/gralismy/"):
    print("PAGE",url,flush=True)
    try: html=get(url)
    except Exception as e: print("ERROR",e); continue
    p=Scripts();p.feed(html)
    for m in re.finditer(r'[^<>\n]{0,100}(?:Teraz gramy|now-playing|nowPlaying|jard1)[^<>\n]{0,100}',html,re.I):
        print("HTML",m.group(0)[:250])
    for attrs,body in p.scripts:
        src=attrs.get("src")
        if src:
            u=urllib.parse.urljoin(url,src)
            if urllib.parse.urlsplit(u).hostname!="radio.jard.pl" or u in seen: continue
            seen.add(u)
            if re.search(r'jquery|cookie|wordfence|gtm|analytics|wp-includes|litespeed|contact-form|accessibility|wp-embed',u,re.I): continue
            print("SCRIPT",u,flush=True)
            try: body=get(u)
            except Exception as e: print("ERROR",e); continue
        else: u="INLINE "+str(attrs.get("id",""))
        matches=list(pattern.finditer(body))
        for m in matches[:35]:
            print("MATCH",u,body[max(0,m.start()-160):m.end()+220].replace("\n"," ")[:450],flush=True)

"""Read-only bounded diagnostics of Weekend FM."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, HTTPRedirectHandler, build_opener
from urllib.error import HTTPError
import json

ORIGIN = "https://amigantomek.github.io"
BASE = "https://stream.weekendfm.pl/"
URLS = [BASE+p for p in ("weekendfm_najlepsza","weekendfm_najlepsza?amigan_dsp=1","weekendfm_dobra","weekendfm_najlepsza.aac","weekendfm_dobra.aac")] + ["http://stream.weekendfm.pl:8000/weekendfm_najlepsza.aac"]

class Trace(HTTPRedirectHandler):
    def __init__(self):
        self.steps=[]
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        self.steps.append({"status":code,"url":req.full_url,"location":newurl,"acao":headers.get("Access-Control-Allow-Origin")})
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def probe(url):
    trace=Trace()
    result={"url":url,"redirects":trace.steps}
    try:
        req=Request(url,headers={"Origin":ORIGIN,"User-Agent":"Mozilla/5.0","Accept":"audio/*,*/*","Icy-MetaData":"0","Cache-Control":"no-cache"})
        with build_opener(trace).open(req,timeout=6) as response:
            result.update(status=response.status,final=response.geturl(),mime=response.headers.get("Content-Type"),acao=response.headers.get("Access-Control-Allow-Origin"),vary=response.headers.get("Vary"),icy_name=response.headers.get("icy-name"),icy_br=response.headers.get("icy-br"))
            result["cors_header_matches"]=result["acao"] in ("*",ORIGIN)
            try:
                data=response.read(4096)
                result.update(bytes=len(data),first16=data[:16].hex(),aac_adts_candidate=any(data[i]==255 and data[i+1]&0xf6==0xf0 for i in range(len(data)-1)))
            except Exception as exc:
                result["read_error"]=str(exc)
    except HTTPError as exc:
        result.update(status=exc.code,final=exc.geturl(),acao=exc.headers.get("Access-Control-Allow-Origin"),error=str(exc))
    except Exception as exc:
        result["error"]=str(exc)
    return result

if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=6) as pool:
        for result in pool.map(probe,URLS):
            print(json.dumps(result,ensure_ascii=False),flush=True)

"""Use the same official Chopin source as native Android; keep archive hashes intact."""
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
from PIL import Image, ImageOps

SOURCE = "https://static.prsa.pl/images/b245cdc9-2d43-4134-811b-3a4dfce06f05.jpg"
NAME = "Polskie Radio Chopin.png"

def prepare_chopin_picon(out: Path):
    target = out / NAME
    source = "official"
    try:
        req = Request(SOURCE, headers={"User-Agent": "AMIGAnRADIO-PWA (station logo)", "Accept": "image/*"})
        with urlopen(req, timeout=20) as res:
            final = urlparse(res.geturl())
            if final.scheme != "https" or final.hostname != "static.prsa.pl":
                raise ValueError("Unexpected Chopin logo redirect")
            data = res.read(2*1024*1024+1)
        if not 0 < len(data) <= 2*1024*1024:
            raise ValueError("Invalid Chopin logo response size")
        with Image.open(BytesIO(data)) as original:
            if original.format not in ("JPEG","PNG","WEBP") or not (128 <= original.width <= 4096 and 128 <= original.height <= 4096):
                raise ValueError("Invalid Chopin logo")
            rgba = ImageOps.exif_transpose(original).convert("RGBA")
        square = make_square(rgba)
    except Exception as exc:
        # The existing picon was hash-verified before this step. Do not lose it
        # merely because the broadcaster's CDN is temporarily unavailable.
        source = "verified archive fallback"
        print(f"Chopin official source unavailable: {exc}; using verified archive")
        with Image.open(target) as original:
            square = make_square(original.convert("RGBA"))
    tmp = target.with_suffix(".tmp")
    square.save(tmp, format="PNG")
    with Image.open(tmp) as check:
        assert check.mode == "RGB" and check.size == (256,256) and "transparency" not in check.info
        check.verify()
    tmp.replace(target)
    print(f"Chopin picon: opaque white 256x256 ({source})")

def make_square(rgba):
    image = Image.alpha_composite(Image.new("RGBA",rgba.size,"white"),rgba).convert("RGB")
    gray = ImageOps.grayscale(image)
    lo, hi = gray.getextrema()
    if lo > 100 or hi < 180:
        raise ValueError("Insufficient contrast in Chopin logo")
    bounds = gray.point(lambda v: 255 if v < 100 else 0).getbbox()
    if not bounds:
        raise ValueError("Chopin mark missing")
    x0,y0,x1,y1=bounds
    margin=max(3,round(max(x1-x0,y1-y0)*.035))
    crop=image.crop((max(0,x0-margin),max(0,y0-margin),min(image.width,x1+margin),min(image.height,y1+margin)))
    crop.thumbnail((232,232),Image.Resampling.LANCZOS)
    square=Image.new("RGB",(256,256),"white")
    square.paste(crop,((256-crop.width)//2,(256-crop.height)//2))
    return square

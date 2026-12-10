"""Bounded stream diagnostics; candidates are not promoted to the playlist."""
import concurrent.futures
import json
import pathlib
import shutil
import subprocess
import tempfile

ORIGIN = "https://amigantomek.github.io"
CANDIDATES = {
    "Radio Opole": [
        "https://audio.radio.opole.pl/ro1aac",
        "https://audio.radio.opole.pl/ro1mp3",
        "http://193.47.151.4:9000/ro1mp3",
        "https://a.tunzilla.com/http://193.47.151.4:9000/ro1mp3",
    ],
    "Radio Lublin": [
        "https://streaming.radio.lublin.pl:8843/128k",
        "https://a.tunzilla.com/https://streaming.radio.lublin.pl:8843/128k",
    ],
    "Radio Freee": [
        "https://streaming.radio.lublin.pl:8843/radiofreee",
        "https://a.tunzilla.com/https://streaming.radio.lublin.pl:8843/radiofreee",
    ],
    "Radio Gorzów": [
        "http://stream02.radiogorzow.pl:10115",
        "https://stream02.radiogorzow.pl:10115",
        "https://a.tunzilla.com/http://stream02.radiogorzow.pl:10115",
    ],
    "Radio Zachód": [
        "http://stream02.zachod.pl:10113",
        "https://stream02.zachod.pl:10113",
        "https://a.tunzilla.com/http://stream02.zachod.pl:10113",
    ],
    "Antyradio Katowice": [
        "https://an.cdn.eurozet.pl/ant-kat.mp3",
        "https://an01.cdn.eurozet.pl/ant-kat.mp3",
        "http://an01.cdn.eurozet.pl/ant-kat.mp3",
    ],
}


def probe(pair):
    station, url = pair
    result = {"station": station, "candidate": url}
    try:
        with tempfile.TemporaryDirectory() as tmp:
            headers = pathlib.Path(tmp) / "headers"
            sample = pathlib.Path(tmp) / "sample"
            proc = subprocess.run(
                ["curl", "--silent", "--show-error", "--location", "--max-redirs", "4",
                 "--connect-timeout", "4", "--max-time", "8", "--max-filesize", "1048576",
                 "--header", "Origin: " + ORIGIN, "--dump-header", str(headers),
                 "--output", str(sample), "--write-out", "%{http_code}\\t%{url_effective}", url],
                capture_output=True, text=True, timeout=12,
            )
            result["curl_exit"] = proc.returncode
            status, _, effective = proc.stdout.partition("\\t")
            result["http"] = status
            result["effective_url"] = effective
            result["bytes"] = sample.stat().st_size if sample.exists() else 0
            blocks = headers.read_text(errors="replace").replace("\r", "").split("\n\n") if headers.exists() else []
            last = next((b for b in reversed(blocks) if b.startswith("HTTP/")), "")
            result["headers"] = [line for line in last.splitlines() if line.lower().startswith(
                ("access-control-allow-origin:", "content-type:", "icy-name:", "icy-br:", "icy-metaint:"))]
            result["error"] = proc.stderr.strip()[:300]
            if status in ("200", "206") and result["bytes"] > 4096 and shutil.which("ffprobe"):
                check = subprocess.run(
                    ["ffprobe", "-v", "error", "-select_streams", "a",
                     "-show_entries", "stream=codec_name,sample_rate,channels",
                     "-of", "json", str(sample)], capture_output=True, text=True, timeout=5,
                )
                if check.returncode == 0:
                    result["audio"] = json.loads(check.stdout).get("streams", [])
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        result["probe_error"] = str(exc)[:300]
    return result


def main():
    out = pathlib.Path("radio-audit")
    out.mkdir(exist_ok=True)
    jobs = [(station, url) for station, urls in CANDIDATES.items() for url in urls]
    with (out / "stream-probes.jsonl").open("w", encoding="utf-8") as file:
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            for result in pool.map(probe, jobs):
                line = json.dumps(result, ensure_ascii=False)
                print(line, flush=True)
                file.write(line + "\n")
    # Curl/ffprobe diagnostics are not a browser CORS or DSP test.
    # No audio bytes are retained and no candidate is automatically accepted.


if __name__ == "__main__":
    main()

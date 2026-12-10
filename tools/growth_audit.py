"""Bounded read-only audit of LinaWorks public search and conversion routes."""
import concurrent.futures
import json
import pathlib
import sys
import urllib.request
from urllib.parse import urlparse
from visibility import BASE, HOST, ROOT, urls, Metadata, source

class SameHostRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urlparse(newurl)
        if parsed.scheme != "https" or parsed.hostname != HOST:
            raise ValueError("unexpected redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def fetch(url):
    parsed = urlparse(url)
    assert parsed.scheme == "https" and parsed.hostname == HOST
    req = urllib.request.Request(url, headers={"User-Agent": "LinaWorks-Growth-Audit/1.0"})
    with urllib.request.build_opener(SameHostRedirect()).open(req, timeout=12) as res:
        assert res.status == 200 and urlparse(res.url).hostname == HOST
        return res.read(1000000).decode("utf-8"), res.headers

def check(url):
    try:
        body, headers = fetch(url)
        m = Metadata()
        m.feed(body)
        problems = []
        if m.canonical != [url]: problems.append("canonical mismatch")
        if m.meta.get("og:url") != url: problems.append("social URL mismatch")
        if not m.meta.get("description"): problems.append("missing description")
        if "noindex" in (headers.get("X-Robots-Tag", "") + " " + (m.meta.get("robots") or "")).lower(): problems.append("noindex")
        if m.alternates.get("en") not in SITE or m.alternates.get("hr") not in SITE: problems.append("missing language alternate")
        return (url, ", ".join(problems) if problems else "OK")
    except Exception as exc:
        return (url, "fetch failed: " + type(exc).__name__)

SITE = set(urls((ROOT / "sitemap.xml").read_text()))
def main():
    source()
    if "--source-only" in sys.argv:
        return
    assert len(SITE) <= 100, "review crawl budget before increasing scope"
    published = set(urls(fetch(BASE + "/sitemap.xml")[0]))
    assert published == SITE, "live sitemap differs from repository"
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(check, sorted(SITE)))
    lines = ["## LinaWorks public website audit", "", "| URL | Result |", "|---|---|"]
    lines += [f"| {url} | {status} |" for url, status in results]
    failures = sum(status != "OK" for _, status in results)
    lines += ["", f"Pages checked: {len(results)}. Failed: {failures}.", "",
              "This is technical availability and metadata verification, not Google indexing, ranking, traffic or actual conversions."]
    try:
        data = json.loads(fetch(BASE + "/api/lina-shield")[0])
        state = data.get("state")
        if state not in {"verified","pending","failed","stale","unknown"}:
            state = "invalid"
        lines += ["", "Lina Shield API state: " + state + "."]
        if state == "invalid":
            failures += 1
    except Exception:
        lines += ["", "Lina Shield API unavailable."]
        failures += 1
    report = "\n".join(lines)
    print(report)
    import os
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f: f.write(report + "\n")
    if failures:
        sys.exit(1)

if __name__ == "__main__":
    main()

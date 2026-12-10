"""Validate public SEO metadata; notify IndexNow only after canonical pages are live."""
import json
import pathlib
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
HOST = "lina-works.eu"
BASE = "https://" + HOST
KEY = "a8c35e91d4f2476ba072be9f5c381d62"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
def urls(xml):
    return [n.text for n in ET.fromstring(xml).findall("s:url/s:loc", NS)]
class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.alternates = {}
        self.meta = {}
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate":
            self.alternates[a.get("hreflang")] = a.get("href")
        if tag == "meta":
            self.meta[a.get("property", a.get("name"))] = a.get("content")
def source():
    site = urls((ROOT / "sitemap.xml").read_text())
    assert len(site) == len(set(site)) and len(site) >= 30
    records = {}
    for url in site:
        parsed = urlparse(url)
        assert parsed.scheme == "https" and parsed.hostname == HOST
        p = parsed.path
        f = "index.html" if p == "/" else "hr/index.html" if p == "/hr" else p[1:] + ".html"
        m = Metadata()
        m.feed((ROOT / f).read_text(encoding="utf-8"))
        assert m.canonical == [url], f + ": canonical mismatch"
        assert m.meta.get("og:url") == url, f + ": share URL mismatch"
        assert m.meta.get("description"), f + ": missing description"
        assert (m.meta.get("og:image") or "").startswith(BASE + "/"), f + ": share image must use canonical host"
        assert m.alternates.get("en") in site and m.alternates.get("hr") in site, f + ": alternate missing"
        assert m.alternates.get("x-default") == m.alternates["en"], f + ": default alternate mismatch"
        assert url in (m.alternates["hr"], m.alternates["en"]), f + ": self alternate missing"
        records[url] = m.alternates
    for url, alternates in records.items():
        for lang in ("en", "hr"):
            assert records[alternates[lang]] == alternates, url + ": non-reciprocal alternate"
    expected = {BASE + ("/" if p.name == "index.html" and p.parent == ROOT else "/hr" if p.name == "index.html" else "/" + str(p.relative_to(ROOT).with_suffix(""))) for p in list(ROOT.glob("*.html")) + list((ROOT / "hr").glob("*.html"))}
    assert set(site) == expected, "sitemap does not cover every public HTML page"
    tree = ET.fromstring((ROOT / "sitemap.xml").read_text())
    for node in tree.findall("s:url", NS):
        url = node.find("s:loc", NS).text
        alternates = {n.attrib["hreflang"]: n.attrib["href"] for n in node.findall("{http://www.w3.org/1999/xhtml}link") if n.attrib.get("rel") == "alternate"}
        assert alternates == records[url], url + ": sitemap alternates differ from HTML"
    assert "Sitemap: " + BASE + "/sitemap.xml" in (ROOT / "robots.txt").read_text()
    assert (ROOT / (KEY + ".txt")).read_text().strip() == KEY
    print(f"Validated canonical, multilingual and social metadata for {len(site)} URLs.")
def get(path):
    req = urllib.request.Request(BASE + path, headers={"User-Agent": "LinaWorks-Visibility/1.0"})
    with urllib.request.urlopen(req, timeout=15) as response:
        assert response.status == 200 and urlparse(response.url).hostname == HOST and urlparse(response.url).scheme == "https"
        return response.read(1000000).decode()
def notify():
    expected = urls((ROOT / "sitemap.xml").read_text())
    for i in range(6):
        try:
            assert get("/" + KEY + ".txt").strip() == KEY
            assert set(urls(get("/sitemap.xml"))) == set(expected)
            break
        except Exception:
            if i == 5:
                raise RuntimeError("Published key or sitemap not ready; no submission made")
            time.sleep(20)
    # Only public same-host sitemap URLs. Search engine submission does not guarantee indexing.
    payload = {"host": HOST, "key": KEY, "keyLocation": BASE + "/" + KEY + ".txt", "urlList": expected}
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": "LinaWorks-Visibility/1.0"}, method="POST")
    with urllib.request.urlopen(req, timeout=30) as res:
        assert res.status in (200, 202)
        print(f"IndexNow HTTP {res.status}; submitted {len(expected)} URLs. Indexing is not guaranteed.")
if __name__ == "__main__":
    if sys.argv[1] == "source":
        source()
    elif sys.argv[1] == "notify":
        source()
        notify()
    else:
        raise SystemExit("Unknown mode")

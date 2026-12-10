"""Non-invasive checks for the public LinaWorks marketing website."""
import datetime
import json
import pathlib
import re
import ssl
import subprocess
import sys
import tempfile
import time
import urllib.request
from html.parser import HTMLParser
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
DOMAIN = "https://www.lina-works.eu"
PAGES = ("index.html", "hr/index.html", "trust.html", "hr/trust.html", "privacy.html", "hr/privacy.html", "contact.html", "hr/contact.html")

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.scripts = []
        self.script = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        ident = attrs.get("id")
        if ident:
            assert ident not in self.ids, "duplicate id"
            self.ids.add(ident)
        if tag == "script":
            self.script = [attrs, ""]
    def handle_data(self, data):
        if self.script is not None:
            self.script[1] += data
    def handle_endtag(self, tag):
        if tag == "script" and self.script is not None:
            self.scripts.append(self.script)
            self.script = None

def js_check(text):
    with tempfile.NamedTemporaryFile(mode="w", suffix=".js", encoding="utf-8") as f:
        f.write(text)
        f.flush()
        subprocess.run(["node", "--check", f.name], check=True)

def headers_check(headers):
    expected = {
        "x-content-type-options": "nosniff",
        "x-frame-options": "deny",
        "referrer-policy": "strict-origin-when-cross-origin",
        "access-control-allow-origin": DOMAIN,
    }
    for k, v in expected.items():
        assert headers.get(k, "").lower() == v.lower(), "header check failed: " + k
    hsts = re.search(r"max-age=(\d+)", headers.get("strict-transport-security", ""), re.I)
    assert hsts and int(hsts.group(1)) >= 31536000, "HSTS check failed"
    csp = headers.get("content-security-policy", "")
    for value in ("default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "script-src 'self'", "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'", "form-action 'self'", "connect-src 'self'"):
        assert value in csp, "CSP baseline check failed"
    assert "'unsafe-inline'" not in csp and "'unsafe-eval'" not in csp, "CSP unsafe execution"
    for value in ("camera=()", "microphone=()", "geolocation=()", "payment=()", "usb=()", "serial=()", "bluetooth=()", "accelerometer=()", "gyroscope=()", "magnetometer=()"):
        assert value in headers.get("permissions-policy", ""), "Permissions Policy check failed"

def source():
    cfg = json.loads((ROOT / "vercel.json").read_text())
    headers = next(x["headers"] for x in cfg["headers"] if x["source"] == "/(.*)")
    headers_check({h["key"].lower(): h["value"] for h in headers})
    for path in sorted(list(ROOT.glob("*.html")) + list((ROOT / "hr").glob("*.html"))):
        path = str(path.relative_to(ROOT))
        html = (ROOT / path).read_text(encoding="utf-8")
        page = Page()
        page.feed(html)
        assert not re.search(r"<style\b", html, re.I), "inline style block: " + path
        assert not re.search(r"\sstyle\s*=", html, re.I), "inline style attribute: " + path
        assert not re.search(r"\son[a-z]+\s*=", html, re.I), "inline event handler: " + path
        assert "/lina-chat.js" in html, "chat script missing"
        if path.endswith("index.html"):
            assert "/assets/lina-hero-friendly.webp" in html, "brand asset missing"
            assert "int-period" not in page.ids and "analytics-cockpit" not in page.ids, "simulation must be on dedicated demo route"
            assert html.count("data-lina-shield data-state=")==1, "duplicate shield"
            assert "growth-home-title" not in html, "duplicate tool block"
            assert any(a.get("type") == "application/ld+json" for a, _ in page.scripts), "metadata missing"
        if path.endswith("demos.html"):
            assert {"int-period","analytics-cockpit","demo","integration"}.issubset(page.ids), "demo functionality missing"
            assert "<noscript>" in html and "analytics-cockpit.js" in html
        for attrs, body in page.scripts:
            if attrs.get("type") == "application/ld+json":
                json.loads(body)
            elif not attrs.get("src") and body.strip():
                raise AssertionError("executable inline script: " + path)
            elif attrs.get("src", "").startswith("/"):
                assert (ROOT / attrs["src"].lstrip("/")).is_file(), "missing script: " + path
    for path in ["trust.js", "lina-chat.js", "contact.js", "analytics-spatial.js", "visit-analytics.js"] + [str(p.relative_to(ROOT)) for p in list(ROOT.glob("csp-*.js")) + list((ROOT / "hr").glob("csp-*.js"))]:
        js_check((ROOT / path).read_text(encoding="utf-8"))
    # Compact navigation preserves direct access and optional content in both languages.
    js_check((ROOT / "compact-ui.js").read_text(encoding="utf-8"))
    js_check((ROOT / "home-demo-redirect.js").read_text(encoding="utf-8"))
    for prefix in ("", "hr/"):
        home=(ROOT / (prefix+"index.html")).read_text(encoding="utf-8")
        trust=(ROOT / (prefix+"trust.html")).read_text(encoding="utf-8")
        for slug in ("bi-check","ai-readiness","automation-calculator"):
            route=("/hr/" if prefix else "/")+slug
            assert 'href="'+route+'"' in home, "business tool missing from home"
        assert 'class="lw-compact-trust"' in trust and 'id="privacy-engineering"' in trust
        assert 'id="agentforce-safety"' in trust and 'id="quality-title"' in trust
        assert '216.198.79.65' in trust and '64.29.17.1' in trust
        assert 'class="lw-control-tile"' in trust and 'class="lw-disclosure"' in trust
        assert '/compact-ui.css' in home and '/compact-ui.css' in trust
    # Shared local typography: verify exact upstream WOFF2 assets and license.
    import hashlib
    for filename, expected in (("manrope-latin-wght-normal.woff2","f3122c17df2a36e4971193cc53c1ed8dba44f22f"),("manrope-latin-ext-wght-normal.woff2","e756446ce9e71cd2e935fdcfe742fea67f5531cf")):
        data=(ROOT/"assets/fonts"/filename).read_bytes()
        assert data[:4]==b"wOF2", "invalid WOFF2 font"
        assert hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest()==expected, "font differs from reviewed upstream"
    assert "SIL OPEN FONT LICENSE" in (ROOT/"assets/fonts/OFL-Manrope.txt").read_text()
    assert '@import url("/typography.css")' in (ROOT/"lina-chat.css").read_text()
    for path in ("contact.html", "hr/contact.html"):
        html = (ROOT / path).read_text(encoding="utf-8")
        assert 'id="inquiry-controls" disabled' in html, "uninitialised form submission guard missing"
        assert not re.search(r'id="(?:name|email)"[^>]*\brequired\b', html), "unnecessary mandatory contact data"
    for path in ("privacy.html", "hr/privacy.html"):
        html = (ROOT / path).read_text(encoding="utf-8")
        assert "azop.hr" in html and "sessionStorage" in html and "hello@lina-works.eu" in html, "privacy notice baseline missing"
    assert "fonts.googleapis.com" not in (ROOT / "studio.css").read_text(), "unsolicited font request"
    for path in ("trust.html", "hr/trust.html"):
        html = (ROOT / path).read_text(encoding="utf-8")
        assert 'id="external-evidence-title"' in html, "external evidence missing"
        assert 'id="lina-shield"' in html and "X25519MLKEM768" in html, "cryptographic assurance missing"
        assert 'id="overall"' not in html and '/trust.js' not in html, "internal CI widget exposed"
    assert (ROOT / "llms.txt").read_text().startswith("# LinaWorks")
    sec = (ROOT / ".well-known/security.txt").read_text()
    assert "Contact: mailto:" in sec
    expires = next(x.split(": ", 1)[1] for x in sec.splitlines() if x.startswith("Expires: "))
    assert datetime.datetime.fromisoformat(expires.replace("Z", "+00:00")) > datetime.datetime.now(datetime.timezone.utc), "security.txt expired"
    print("Source checks passed.")

def fetch(path):
    req = urllib.request.Request(DOMAIN + path, headers={"User-Agent": "LinaWorks-Trust-Check/1.0"})
    with urllib.request.urlopen(req, timeout=15, context=ssl.create_default_context()) as r:
        final = urlparse(r.url)
        assert r.status == 200, "unexpected HTTP status"
        assert final.scheme == "https", "unexpected non-HTTPS result"
        assert final.hostname in ("www.lina-works.eu", "lina-works.eu"), "unexpected redirect outside approved domain"
        print("Verified host:", final.hostname, flush=True)
        return dict((k.lower(), v) for k, v in r.headers.items()), r.read(1000000).decode("utf-8", "replace")

def live():
    failures = []
    for path, marker in (("/", "application/ld+json"), ("/hr", "application/ld+json"), ("/trust", "id=\"external-evidence-title\""), ("/hr/trust", "id=\"external-evidence-title\""), ("/llms.txt", "# LinaWorks"), ("/.well-known/security.txt", "Contact: mailto:"), ("/lina-chat.js", "lina-chat-launcher"), ("/privacy", "sessionStorage"), ("/hr/privacy", "sessionStorage")):
        try:
            headers, body = fetch(path)
            assert marker in body, "expected public route content missing"
            if path in ("/", "/hr", "/trust", "/hr/trust"):
                headers_check(headers)
            print("Route passed:", path, flush=True)
        except Exception as exc:
            # Only publish the check category, never response bodies or credentials.
            reason = str(exc) if isinstance(exc, AssertionError) else type(exc).__name__
            failures.append(path)
            print("Route check failed:", path, "-", reason, flush=True)
    if failures:
        raise RuntimeError("One or more public checks failed")
    print("Public production checks passed. No deployed commit identity asserted.")

if __name__ == "__main__":
    if sys.argv[1] == "source":
        source()
    elif sys.argv[1] == "live":
        for i in range(5):
            try:
                live()
                break
            except Exception:
                if i == 4:
                    raise SystemExit("Production checks did not pass. Review privately.")
                time.sleep(20)
    else:
        raise SystemExit("Unknown check mode")

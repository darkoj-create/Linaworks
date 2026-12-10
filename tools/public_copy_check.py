"""Guard public HTML and selected public copy against leaked editorial notes."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
ROOT=Path(__file__).resolve().parents[1]
RULES=(
    ("unfinished content marker", r"\b(?:TODO|FIXME|TBD|Lorem ipsum|INSERT TEXT HERE|PLACEHOLDER TEXT)\b"),
    ("AI/editorial instruction", r"\b(?:AI tip|AI note|note to self|internal note|editorial note|draft note|prompt for AI|AI napomena|interna napomena|napomena za autora|uputa za AI)\b"),
    ("internal setup status", r"(?:business (?:mailbox|email) (?:is being set up|is not active yet|setup is pending)|poslovni (?:sandučić je u pripremi|e-mail još nije aktiviran)|plaćeni angažmani i računi tek nakon potvrde registracije|paid engagements and invoices only after registration)"),
    ("AI-defensive filler", r"(?:bez hypea i izmišljenih rezultata|no hype, no invented results)"),
)
class Visible(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.parts=[]; self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ("script","style"): self.skip+=1
        if not self.skip:
            self.parts.extend(v for k,v in attrs if k in ("alt","title","aria-label","placeholder","content") and v)
    def handle_endtag(self,tag):
        if tag in ("script","style"): self.skip=max(0,self.skip-1)
    def handle_data(self,data):
        if not self.skip: self.parts.append(data)
def issues(text):
    return [name for name,pattern in RULES if re.search(pattern,text,re.I)]
def main():
    assert issues("AI tip: rewrite this heading") and issues("TODO: update") and issues("Poslovni sandučić je u pripremi.")
    assert not issues("Synthetic demo data. Scope and price are agreed in writing.")
    paths=sorted(list(ROOT.glob("*.html"))+list((ROOT/"hr").glob("*.html")))
    errors=[]
    for p in paths:
        h=Visible(); h.feed(p.read_text(encoding="utf-8"))
        for issue in issues(" ".join(h.parts)): errors.append(f"{p.relative_to(ROOT)}: {issue}")
        if p.name == "trust.html":
            raw=p.read_text(encoding="utf-8")
            main=re.search(r"<main\b[^>]*>(.*?)</main>",raw,re.S|re.I)
            if main:
                visible=Visible(); visible.feed(main.group(1))
                if len(" ".join(visible.parts).split())>500: errors.append(f"{p.relative_to(ROOT)}: trust content exceeds editorial budget")
                if re.search(r"Ostale ocjene ovdje ne navodimo|Other results are not claimed here|Ovo su predloženi zahtjevi isporuke|These are proposed delivery requirements", " ".join(visible.parts), re.I): errors.append(f"{p.relative_to(ROOT)}: internal defensive prose")
    for name in ("llms.txt","lina-chat.js"):
        for issue in issues((ROOT/name).read_text(encoding="utf-8")): errors.append(f"{name}: {issue}")
    if errors:
        print("\n".join(errors),file=sys.stderr); raise SystemExit(1)
    print(f"Editorial guard passed for {len(paths)} public pages and shared public copy.")
if __name__=="__main__": main()

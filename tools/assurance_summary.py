"""Report aggregate scanner evidence only; never publish source excerpts or detailed findings."""
import json, os, sys
from pathlib import Path
def load(p): return json.loads(Path(p).read_text())
def emit(lines):
    out="\n".join(lines)+"\n"
    print(out)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as f: f.write(out)
if sys.argv[1]=="--zap":
    z=load(sys.argv[2])
    counts={i:0 for i in range(4)}
    for site in z.get("site",[]):
        for alert in site.get("alerts",[]):
            level=int(alert["riskcode"]);counts[level]=counts.get(level,0)+1
    emit(["## Isolated local ZAP baseline","High: "+str(counts[3]),"Medium: "+str(counts[2]),"Low: "+str(counts[1]),"Informational: "+str(counts[0]),"Passive HTTP staging scan; findings require review. Not a production pentest."])
    if counts[3]: raise SystemExit(1)
else:
    s,t=load(sys.argv[1]),load(sys.argv[2])
    if not isinstance(s.get("results"),list) or "Results" not in t: raise SystemExit("Scanner result incomplete")
    if s.get("errors"): raise SystemExit("Semgrep reported analysis errors; review privately")
    sev=[r.get("extra",{}).get("severity","").upper() for r in s["results"]]
    high=sum(x in {"ERROR","HIGH","CRITICAL"} for x in sev)
    findings=[x for r in (t.get("Results") or []) for k in ("Vulnerabilities","Misconfigurations") for x in (r.get(k) or []) if x.get("Severity") in {"HIGH","CRITICAL"}]
    emit(["## Static security review",f"Semgrep findings: {len(sev)} (high/error: {high})",f"Trivy high/critical findings: {len(findings)}","Review findings in a private environment before release."])
    if high or findings: raise SystemExit(1)

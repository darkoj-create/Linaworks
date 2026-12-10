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
    if not isinstance(s.get("results"),list) or not isinstance(t.get("SchemaVersion"),int) or not t.get("ArtifactType"): raise SystemExit("Scanner result incomplete")
    targets=t.get("Results") or []
    if not isinstance(targets,list): raise SystemExit("Invalid Trivy results")
    errors=s.get("errors") or []
    if not isinstance(errors,list): raise SystemExit("Invalid Semgrep diagnostics")
    from collections import Counter
    levels=Counter(str(e.get("level","unknown")).lower() for e in errors)
    fatal=sum(n for level,n in levels.items() if level not in {"warn","warning","info","informational"})
    print("Semgrep diagnostic count:",len(errors),"fatal/unknown:",fatal)
    if fatal: raise SystemExit("Semgrep analysis errors; coverage incomplete")
    sev=[r.get("extra",{}).get("severity","").upper() for r in s["results"]]
    high=sum(x in {"ERROR","HIGH","CRITICAL"} for x in sev)
    findings=[x for r in targets for k in ("Vulnerabilities","Misconfigurations") for x in (r.get(k) or []) if x.get("Severity") in {"HIGH","CRITICAL"}]
    emit(["## Static security review",f"Semgrep findings: {len(sev)} (high/error: {high})",f"Trivy report targets: {len(targets)}", (f"Trivy high/critical findings: {len(findings)}" if targets else "Trivy: no applicable targets reported; not a vulnerability clearance"),("Semgrep coverage warnings: "+str(len(errors))+"; review before claiming clearance" if errors else "Semgrep completed without analysis diagnostics"),"Review findings in a private environment before release."])
    if high or findings: raise SystemExit(1)

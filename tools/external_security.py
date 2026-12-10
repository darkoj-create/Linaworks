"""Read-only public DNS checks and a single documented MDN Observatory scan."""
import datetime, json, urllib.request, urllib.parse
HOST="lina-works.eu"
def request(url,method="GET"):
    req=urllib.request.Request(url,method=method,headers={"Accept":"application/json","User-Agent":"LinaWorks-public-security-check/1.0"})
    with urllib.request.urlopen(req,timeout=35) as response:
        return json.load(response)
def dns(name,typ):
    data=request("https://dns.google/resolve?"+urllib.parse.urlencode({"name":name,"type":typ,"do":"1"}))
    rows=[r["data"] for r in data.get("Answer",[]) if r.get("type")=={"MX":15,"TXT":16,"CAA":257,"DS":43,"AAAA":28}[typ]]
    return {"status":data.get("Status"),"authenticated":data.get("AD"),"records":rows}
for label,name,typ in [("MX",HOST,"MX"),("SPF",HOST,"TXT"),("DKIM","zmail._domainkey."+HOST,"TXT"),("DMARC","_dmarc."+HOST,"TXT"),("CAA",HOST,"CAA"),("DS",HOST,"DS"),("IPv6",HOST,"AAAA")]:
    try:
        r=dns(name,typ)
        if label=="SPF":r["records"]=[x for x in r["records"] if "v=spf1" in x.lower()]
        if label=="DKIM":r["records"]=[x for x in r["records"] if "v=dkim1" in x.lower()]
        print("DNS",label,json.dumps(r,ensure_ascii=True),flush=True)
    except Exception as e: print("DNS",label,"unavailable",type(e).__name__,flush=True)
try:
    r=request("https://observatory-api.mdn.mozilla.net/api/v2/scan?host="+HOST,"POST")
    fields=["id","details_url","algorithm_version","scanned_at","error","grade","score","status_code","tests_failed","tests_passed","tests_quantity"]
    print("MDN_RESULT",json.dumps({k:r.get(k) for k in fields}),flush=True)
except Exception as e: print("MDN_UNAVAILABLE",type(e).__name__,str(e),flush=True)

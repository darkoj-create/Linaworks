(() => {
  "use strict";
  const badges = [...document.querySelectorAll("[data-lina-shield]")];
  const secureBadges=[...document.querySelectorAll("[data-securebuild]")];
  if (!badges.length&&!secureBadges.length) return;
  const hr = document.documentElement.lang === "hr";
  const labels = hr ? {verified:"Hibridni TLS potvrđen",failed:"Posljednja provjera nije prošla",stale:"Provjera je zastarjela",pending:"Provjera u tijeku",unknown:"Status provjere nije dostupan"} : {verified:"Hybrid TLS verified",failed:"Latest verification did not pass",stale:"Verification expired",pending:"Verification in progress",unknown:"Verification status unavailable"};
  function render(data) {
    let state = Object.hasOwn(labels, data.state) ? data.state : "unknown";
    const timestamp = Date.parse(data.checkedAt || "");
    if (state === "verified" && (!Number.isFinite(timestamp) || Date.now()-timestamp > 36*3600000 || timestamp > Date.now()+60000)) state = "stale";
    for (const badge of badges) {
      badge.dataset.state = state;
      badge.querySelector("[data-ls-status]").textContent = labels[state];
      const date = badge.querySelector("[data-ls-date]");
      if (date) date.textContent = Number.isFinite(timestamp) ? " · " + new Intl.DateTimeFormat(hr?"hr-HR":"en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(timestamp)+" UTC" : "";
      if (badge.classList.contains("ls-full") && /^https:\/\/github\.com\/darkoj-create\/Linaworks\/actions\/runs\/\d+\/job\/\d+$/.test(data.evidence || "")) badge.href = data.evidence;
    }
  }
  function renderSecureBuild(data={}) {
    const labels=hr?{verified:"4/4 provjere prošle",failed:"Provjera nije prošla",stale:"Provjera je zastarjela",pending:"Provjera u tijeku",unknown:"Status nije dostupan"}:{verified:"4/4 checks passed",failed:"Check did not pass",stale:"Verification expired",pending:"Verification in progress",unknown:"Status unavailable"};
    let state=Object.hasOwn(labels,data.state)?data.state:"unknown";
    const time=Date.parse(data.checkedAt||"");
    if(state==="verified"&&(!Number.isFinite(time)||Date.now()-time>36*3600000||time>Date.now()+60000))state="stale";
    for(const badge of secureBadges){
      badge.dataset.sbState=state;
      badge.querySelector("[data-sb-status]").textContent=labels[state];
      const date=badge.querySelector("[data-sb-date]");
      if(date)date.textContent=Number.isFinite(time)?new Intl.DateTimeFormat(hr?"hr-HR":"en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(time)+" UTC":"";
      const evidence=badge.querySelector("[data-sb-evidence]");
      if(evidence){
        const valid=typeof data.evidence==="string"&&/^https:\/\/github\.com\/darkoj-create\/Linaworks\/actions\/runs\/\d+$/.test(data.evidence);
        evidence.hidden=!valid;
        if(valid)evidence.href=data.evidence;
        else evidence.removeAttribute("href");
      }
    }
  }
  async function refresh() {
    try {
      const response = await fetch("/api/lina-shield", {credentials:"omit",cache:"no-cache",signal:AbortSignal.timeout(8000)});
      if (!response.ok) throw Error("unavailable");
      const data=await response.json();
      render(data);renderSecureBuild(data.secureBuild);
    } catch { render({state:"unknown"});renderSecureBuild(); }
  }
  // Update evidence when a visitor approaches the badge, not during the initial render.
  let started=false;
  function start(){
    if(started)return;
    started=true;
    refresh();
    setInterval(()=>{if(!document.hidden)refresh();},300000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();start();}
    },{rootMargin:"200px"});
    [...badges,...secureBadges].forEach(badge=>observer.observe(badge));
  }else start();
})();

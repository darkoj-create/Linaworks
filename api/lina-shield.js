// Read-only public evidence; no client metadata forwarded and no credentials required.
const ROOT = "https://api.github.com/repos/darkoj-create/Linaworks";
const MAX_AGE = 36 * 3600000;
async function github(path) {
  const response = await fetch(ROOT+path,{headers:{"Accept":"application/vnd.github+json","User-Agent":"LinaWorks-Shield","X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(4000),redirect:"error"});
  if (!response.ok) throw Error("evidence unavailable");
  return response.json();
}
function assess(run, job, now=Date.now()) {
  if (!run || !job) return {state: run && run.status !== "completed" ? "pending" : "unknown"};
  const evidence = "https://github.com/darkoj-create/Linaworks/actions/runs/"+run.id+"/job/"+job.id;
  const checkedAt = job.completed_at || null;
  if (job.status !== "completed") return {state:"pending",evidence};
  if (job.conclusion !== "success") return {state:"failed",checkedAt,evidence};
  const time = Date.parse(checkedAt);
  if (!Number.isFinite(time) || time > now+60000 || now-time > MAX_AGE) return {state:"stale",checkedAt,evidence};
  return {state:"verified",checkedAt,evidence};
}
const REQUIRED_CHECKS = ["Source integrity", "Secret scanning", "Production checks", "Post-quantum TLS verification"];
function assessSecureBuild(run, jobs, now=Date.now()) {
  if (!run || !Number.isSafeInteger(run.id) || run.id <= 0) return {state:"unknown"};
  const evidence = "https://github.com/darkoj-create/Linaworks/actions/runs/"+run.id;
  if (run.status !== "completed") return {state:"pending",evidence};
  const reports=REQUIRED_CHECKS.map(name=>{
    const matches=jobs.filter(job=>job.name===name);
    return assess(run,matches.length===1?matches[0]:null,now);
  });
  const states=reports.map(report=>report.state);
  const checkedAt=reports.every(report=>Number.isFinite(Date.parse(report.checkedAt))) ?
    new Date(Math.min(...reports.map(report=>Date.parse(report.checkedAt)))).toISOString() : null;
  const state=states.includes("failed")||run.conclusion==="failure"?"failed":
    states.includes("unknown")?"unknown":states.includes("pending")?"pending":
    states.includes("stale")?"stale":run.conclusion==="success"&&states.every(s=>s==="verified")?"verified":"unknown";
  return {state,checkedAt,evidence};
}
async function handler(req,res) {
  if (req.method !== "GET") {res.setHeader("Allow","GET");return res.status(405).json({state:"unknown"});}
  // Never reuse a stale successful response on upstream failure.
  res.setHeader("Cache-Control","public, max-age=60, s-maxage=300, must-revalidate");
  try {
    const data = await github("/actions/workflows/trust-verification.yml/runs?branch=main&per_page=10");
    const run = (data.workflow_runs||[]).find(r=>r.head_branch==="main" && ["push","schedule","workflow_dispatch"].includes(r.event));
    if (!run) return res.status(200).json({state:"unknown"});
    const jobs = await github("/actions/runs/"+Number(run.id)+"/jobs?filter=latest&per_page=100");
    const job = (jobs.jobs||[]).find(j=>j.name==="Post-quantum TLS verification");
    return res.status(200).json({...assess(run,job),secureBuild:assessSecureBuild(run,jobs.jobs||[])});
  } catch {
    res.setHeader("Cache-Control","no-store");
    return res.status(200).json({state:"unknown"});
  }
}
module.exports=handler;
module.exports.assess=assess;
module.exports.assessSecureBuild=assessSecureBuild;

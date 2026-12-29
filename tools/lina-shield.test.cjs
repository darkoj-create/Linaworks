const {test}=require("node:test");
const assert=require("node:assert/strict");
const {assess}=require("../api/lina-shield.js");
const now=Date.parse("2026-12-10T12:00:00Z");
const run={id:1,status:"completed"};
const job={id:2,status:"completed",conclusion:"success",completed_at:"2026-12-10T10:00:00Z"};
test("fresh successful verification",()=>assert.equal(assess(run,job,now).state,"verified"));
test("failure is never verified",()=>assert.equal(assess(run,{...job,conclusion:"failure"},now).state,"failed"));
test("expired and future checks are rejected",()=>{assert.equal(assess(run,job,now+37*3600000).state,"stale");assert.equal(assess(run,job,now-3*3600000).state,"stale");});
test("missing and pending evidence fail closed",()=>{assert.equal(assess(run,null,now).state,"unknown");assert.equal(assess({...run,status:"in_progress"},null,now).state,"pending");assert.equal(assess(run,{...job,status:"in_progress"},now).state,"pending");});

const {assessSecureBuild}=require("../api/lina-shield.js");
const complete={id:123,status:"completed",conclusion:"success"};
const checks=["Source integrity","Secret scanning","Production checks","Post-quantum TLS verification"].map((name,id)=>({...job,name,id:id+1}));
test("SecureBuild only verifies all four completed fresh checks",()=>{assert.equal(assessSecureBuild(complete,checks,now).state,"verified");assert.equal(assessSecureBuild(complete,checks.slice(1),now).state,"unknown");});
test("SecureBuild fails closed for failed, expired, future, duplicate and skipped checks",()=>{
 assert.equal(assessSecureBuild(complete,[...checks.slice(0,3),{...checks[3],conclusion:"failure"}],now).state,"failed");
 assert.equal(assessSecureBuild(complete,checks,now+37*3600000).state,"stale");
 assert.equal(assessSecureBuild(complete,checks,now-3*3600000).state,"stale");
 assert.equal(assessSecureBuild(complete,[...checks,checks[0]],now).state,"unknown");
 assert.equal(assessSecureBuild(complete,[...checks.slice(0,3),{...checks[3],conclusion:"skipped"}],now).state,"failed");
 assert.equal(assessSecureBuild({...complete,status:"in_progress"},checks,now).state,"pending");
 assert.equal(assessSecureBuild({...complete,conclusion:"cancelled"},checks,now).state,"unknown");
});

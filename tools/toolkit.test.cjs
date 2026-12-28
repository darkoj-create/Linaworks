const {test}=require("node:test");const assert=require("node:assert/strict");const {assessBI,radar}=require("../toolkit-wizard.js");const {calculate,chart}=require("../growth-calculator.js");
test("BI access gate",()=>assert.equal(assessBI([2,2,2,2,1,2]).stage,"access"));
test("BI strong and weak",()=>{assert.equal(assessBI([2,2,2,2,2,2]).score,100);assert.equal(assessBI([2,2,2,2,2,2]).stage,"strong");assert.equal(assessBI([0,0,0,0,2,0]).stage,"foundation");});
test("BI rejects invalid input",()=>assert.throws(()=>assessBI([2,3])));
test("radar geometry uses actual dimensions",()=>{assert.equal(radar([0,0,0,0,0,0]),"120,115 120,115 120,115 120,115 120,115 120,115");assert.equal(radar([2,2,2,2,2,2]),"120,23 200,69 200,161 120,207 40,161 40,69");});
const input={people:3,hours:4,share:60,rate:20,setup:1500,maintenance:50};
test("ROI preserves capacity calculation",()=>{const r=calculate(input);assert.ok(Math.abs(r.time-31.2)<1e-8);assert.ok(Math.abs(r.net-574)<1e-8);assert.ok(Math.abs(r.year-5388)<1e-8);assert.equal(r.series.length,13);assert.ok(Math.abs(r.series[12]-r.year)<1e-8);});
test("negative returns and zero cost",()=>{assert.equal(calculate({...input,share:0}).payback,null);assert.equal(calculate({...input,setup:0}).payback,0);});
test("chart finite and validation",()=>{const g=chart(calculate(input).series);assert.ok(!/NaN|Infinity/.test(g.line));assert.throws(()=>calculate({...input,share:101}));});

const pilot={volume:500,minutes:4,share:60,rate:20,setup:1500,maintenance:50};
test("AI pilot monthly workload computes net capacity and payback",()=>{const r=calculate(pilot,"monthly");assert.ok(Math.abs(r.time-20)<1e-8);assert.ok(Math.abs(r.net-350)<1e-8);assert.ok(Math.abs(r.payback-1500/350)<1e-8);assert.ok(Math.abs(r.year-2700)<1e-8);assert.ok(Math.abs(r.series[12]-r.year)<1e-8);});
test("AI pilot validates workload and handles no payback",()=>{assert.equal(calculate({...pilot,volume:0},"monthly").payback,null);assert.throws(()=>calculate({...pilot,minutes:-1},"monthly"));assert.throws(()=>calculate({...pilot,volume:NaN},"monthly"));assert.throws(()=>calculate(input,"unknown"));});

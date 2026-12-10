const {test}=require("node:test");const assert=require("node:assert/strict");const {assess}=require("../ai-readiness.js");
test("strong routine process is a pilot candidate",()=>assert.deepEqual(assess([2,2,2,2,2,2],0),{score:100,stage:"pilot",priorities:[]}));
test("sensitive or unclear use overrides high score",()=>{for(const r of [1,2])assert.equal(assess([2,2,2,2,2,2],r).stage,"risk")});
test("missing safeguards or ownership blocks pilot",()=>{assert.equal(assess([2,2,2,1,2,2],0).stage,"risk");assert.equal(assess([2,2,2,2,2,1],0).stage,"risk")});
test("weak process with safeguards needs preparation",()=>assert.equal(assess([0,0,0,2,0,2],0).stage,"foundation"));
test("priorities are weakest first, no more than three",()=>assert.deepEqual(assess([1,0,1,2,0,2],0).priorities,[1,4,0]));
test("reject malformed scores",()=>{assert.throws(()=>assess([1,2],0));assert.throws(()=>assess([2,2,2,2,2,3],0));assert.throws(()=>assess([2,2,2,2,2,2],3));});

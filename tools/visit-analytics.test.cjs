const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const code=fs.readFileSync(require("node:path").join(__dirname,"../visit-analytics.js"),"utf8");
function run(path="/hr",host="lina-works.eu",stored=null){
 const pixels=[],buttons=[];
 function elem(tag){return {tag,children:[],listeners:{},append(...nodes){this.children.push(...nodes)},setAttribute(){},addEventListener(e,fn){this.listeners[e]=fn},focus(){}}}
 const body=elem("body"),footer=elem("footer");
 const document={documentElement:{lang:"hr"},body,querySelector:()=>footer,createElement(tag){const e=elem(tag);if(tag==="button")buttons.push(e);return e;}};
 const localStorage={getItem:()=>stored,setItem:(k,v)=>{stored=v}};
 class Image{set src(v){pixels.push({url:v,referrerPolicy:this.referrerPolicy})}}
 vm.runInNewContext(code,{document,location:{pathname:path,protocol:"https:",hostname:host},localStorage,window:{addEventListener(){}},Image,Date,JSON});
 return {pixels,buttons,body};
}
test("no request until affirmative consent; decline stays off",()=>{const r=run();assert.equal(r.pixels.length,0);r.buttons[2].listeners.click();assert.equal(r.pixels.length,0);});
test("consent sends exactly the configured pixel, origin-only, once",()=>{const r=run();r.buttons[1].listeners.click();r.buttons[1].listeners.click();assert.equal(r.pixels.length,1);assert.equal(r.pixels[0].url,"https://tracker.metricool.com/c3po.jpg?hash=80b8a19f827ad0b8496d1e879d67579c");assert.equal(r.pixels[0].referrerPolicy,"strict-origin");assert.equal(r.body.children.length,2);});
test("stored consent works; private routes, previews and expired consent do not",()=>{const yes=JSON.stringify({choice:"yes",at:Date.now()});assert.equal(run("/hr","lina-works.eu",yes).pixels.length,1);assert.equal(run("/hr/privacy","lina-works.eu",yes).pixels.length,0);assert.equal(run("/hr/contact","lina-works.eu",yes).pixels.length,0);assert.equal(run("/hr","preview.vercel.app",yes).pixels.length,0);assert.equal(run("/hr","lina-works.eu",JSON.stringify({choice:"yes",at:0})).pixels.length,0);});

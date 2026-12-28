(()=>{"use strict";
function calculate(input,basis="weekly"){
 if(basis!=="weekly"&&basis!=="monthly")throw Error("Invalid basis");
 const workload=basis==="weekly"?{people:[1,1000],hours:[0,168]}:{volume:[0,1e6],minutes:[0,1440]};
 const ranges={...workload,share:[0,100],rate:[0,10000],setup:[0,1e7],maintenance:[0,1e5]};
 for(const [key,[min,max]] of Object.entries(ranges)){if(!Number.isFinite(input[key])||input[key]<min||input[key]>max)throw Error("Invalid input");}
 const before=basis==="weekly"?input.people*input.hours*52/12:input.volume*input.minutes/60;
 const time=before*input.share/100;
 const net=time*input.rate-input.maintenance;
 return {time,net,payback:input.setup===0&&net>=0?0:net>0?input.setup/net:null,year:net*12-input.setup,series:Array.from({length:13},(_,i)=>i*net-input.setup)};
}
function chart(series){
 const lo=Math.min(0,...series),hi=Math.max(0,...series),range=hi-lo||1,y=v=>144-(v-lo)/range*124,x=i=>20+i*340/12;
 const pts=series.map((v,i)=>[x(i),y(v)]);const line=pts.map(([a,b],i)=>(i?"L":"M")+a.toFixed(2)+" "+b.toFixed(2)).join(" ");
 return {line,area:line+" L360 "+y(0).toFixed(2)+" L20 "+y(0).toFixed(2)+" Z",zero:y(0),end:pts[12][1]};
}
if(typeof module==="object"&&module.exports){module.exports={calculate,chart};return;}
const f=document.querySelector("#roi-form");if(!f)return;const hr=document.documentElement.lang==="hr",lang=hr?"hr-HR":"en-IE";
const number=new Intl.NumberFormat(lang,{maximumFractionDigits:1}),money=new Intl.NumberFormat(lang,{style:"currency",currency:"EUR",maximumFractionDigits:0});
const inputs=[...f.querySelectorAll("input[type=number]")],by=id=>document.getElementById(id);
const basis=by("ai-pilot");
if(location.hash==="#ai-pilot")basis.value="monthly";
function syncBasis(){
 for(const label of f.querySelectorAll("[data-roi-basis]")){const inactive=label.dataset.roiBasis!==basis.value;label.hidden=inactive;label.querySelector("input").disabled=inactive;}
}
function update(){
 syncBasis();
 const active=inputs.filter(x=>!x.disabled),input=Object.fromEntries(active.map(x=>[x.name,x.valueAsNumber]));let r;
 try{if(!active.every(x=>x.validity.valid))throw Error("invalid");r=calculate(input,basis.value);}catch{}
 const vals=r?[number.format(r.time),money.format(r.net),r.payback===0?(hr?"Odmah":"Immediate"):r.payback===null?(hr?"Nema povrata":"No payback"):number.format(r.payback)+(hr?" mj.":" mo."),money.format(r.net*12),money.format(r.year)]:["—","—","—","—","—"];
 ["roi-time","roi-value","roi-payback","roi-annual","roi-year"].forEach((id,i)=>by(id).textContent=vals[i]);
 by("roi-error").textContent=r?"":hr?"Unesite valjane vrijednosti.":"Enter valid values.";
 const g=r?chart(r.series):null;
 by("roi-line").setAttribute("d",g?.line||"");by("roi-area").setAttribute("d",g?.area||"");
 by("roi-end").setAttribute("cy",String(g?.end??80));by("roi-end").setAttribute("visibility",g?"visible":"hidden");
 by("roi-zero").setAttribute("y1",String(g?.zero??80));by("roi-zero").setAttribute("y2",String(g?.zero??80));
 by("roi-chart").setAttribute("aria-label",r?(hr?"Neto vrijednost od ":"Net value from ")+money.format(r.series[0])+(hr?" do ":" to ")+money.format(r.year):hr?"Nema valjanog izračuna":"No valid calculation");
}
f.addEventListener("input",update);f.addEventListener("submit",e=>e.preventDefault());
by("roi-fields").disabled=false;update();
})();
(function(){"use strict";
function assessBI(a){
 if(!Array.isArray(a)||a.length!==6||a.some(x=>!Number.isInteger(x)||x<0||x>2))throw Error("Invalid assessment");
 const score=Math.round(a.reduce((sum,v)=>sum+v,0)/12*100);
 const stage=a[4]<2?"access":score<50?"foundation":score<84||a.some(x=>x===0)?"improve":"strong";
 const priorities=a.map((value,index)=>({value,index})).filter(x=>x.value<2).sort((a,b)=>a.value-b.value||a.index-b.index).slice(0,3).map(x=>x.index);
 return {score,stage,priorities};
}
function radar(a){return [[120,23],[200,69],[200,161],[120,207],[40,161],[40,69]].map(([x,y],i)=>{const k=(a[i]??0)/2;return [120+(x-120)*k,115+(y-115)*k].map(v=>Math.round(v)).join(",");}).join(" ");}
if(typeof module==="object"&&module.exports){module.exports={assessBI,radar};return;}
const form=document.getElementById("tk-form");if(!form)return;
const by=id=>document.getElementById(id);
const hr=document.documentElement.lang==="hr",kind=form.dataset.tool,ai=kind==="ai";
const steps=[...form.querySelectorAll(".tk-question")],n=steps.length;
const bi=hr?{areas:["KPI","Podaci","Model","Osvježavanje","Pristup","Upotreba"],access:["Prvo uredite pristup podacima","Provjerite ovlasti i razdvajanje pristupa prije širenja izvještaja."],foundation:["Postavite temelje","Uskladite definicije KPI-jeva, izvore i odgovornosti prije izrade novih izvještaja."],improve:["Vrijeme je za optimizaciju","Prioritet dajte modelu, pouzdanom osvježavanju i slabijim područjima."],strong:["Dobra osnova za naprednu analitiku","Provjerite performanse i mogućnosti automatizacije uz konkretne poslovne ciljeve."],service:"Power BI Health Check",note:"Od 149 € · provjera modela i izvještaja"}:{areas:["KPIs","Data","Model","Refresh","Access","Adoption"],access:["Review data access first","Review permissions and access separation before expanding reporting."],foundation:["Establish the foundations","Align KPI definitions, sources and ownership before creating new reports."],improve:["Optimise your reporting","Prioritise the model, reliable refresh and weaker areas."],strong:["A solid base for advanced analytics","Review performance and automation opportunities against business goals."],service:"Power BI Health Check",note:"From €149 · model and reporting review"};
const t=ai?window.LinaReadiness?.labels[hr?"hr":"en"]:bi;if(!t)return;
let step=0;
const selected=i=>{const el=form.querySelector('input[name="q'+i+'"]:checked');return el?Number(el.value):null;};
function values(){return Array.from({length:n},(_,i)=>selected(i));}
function show(focus=false){
 steps.forEach((s,i)=>s.hidden=i!==step);
 by("tk-counter").textContent=(step+1)+" / "+n;
 by("tk-progress").value=values().filter(x=>x!==null).length;
 by("tk-back").disabled=step===0;
 by("tk-next").disabled=selected(step)===null;
 by("tk-next").textContent=step===n-1?(hr?"Prikaži rezultat ↗":"Show result ↗"):(hr?"Dalje ↗":"Next ↗");
 if(focus){const legend=steps[step].querySelector("legend");legend.tabIndex=-1;legend.focus();}
}
function preview(){
 const a=values(),six=a.slice(0,6);by("tk-radar-shape").setAttribute("points",radar(six));
 six.forEach((x,i)=>by("tk-area-"+i).value=x??0);
 by("tk-output").hidden=true;by("tk-score").textContent="—";
 by("tk-result-state").textContent=hr?"U tijeku":"In progress";show();
}
function finish(){
 const a=values();if(a.includes(null))return;
 const result=ai?window.LinaReadiness.assess(a.slice(0,6),a[6]):assessBI(a);
 by("tk-score").textContent=String(result.score);by("tk-stage").textContent=t[result.stage][0];by("tk-advice").textContent=t[result.stage][1];
 by("tk-radar-shape").setAttribute("points",radar(a.slice(0,6)));
 const list=by("tk-priorities");list.replaceChildren();for(const index of result.priorities){const li=document.createElement("li");li.textContent=t.areas[index];list.appendChild(li);}
 list.hidden=!result.priorities.length;
 const pilot=ai&&result.stage==="pilot";
 by("tk-service").textContent=ai?(pilot?t.pilotService:t.assessment):bi.service;
 by("tk-service-note").textContent=ai?(pilot?t.pilotNote:t.assessmentNote):bi.note;
 by("tk-price").href=(hr?"/hr/cjenik":"/pricing")+(pilot?"#price-4":"#price-1");
 by("tk-output").hidden=false;by("tk-result-state").textContent=hr?"Završeno":"Complete";
 by("tk-stage").tabIndex=-1;by("tk-stage").focus({preventScroll:true});
 if(window.matchMedia("(max-width: 760px)").matches)by("tk-stage").scrollIntoView({block:"start",behavior:"auto"});
}
form.addEventListener("submit",e=>{e.preventDefault();if(step===n-1)finish();});
form.addEventListener("change",preview);
by("tk-next").addEventListener("click",()=>{if(selected(step)===null)return;if(step<n-1){step++;show(true);}else finish();});
by("tk-back").addEventListener("click",()=>{if(step>0){step--;show(true);}});
form.addEventListener("reset",()=>{step=0;queueMicrotask(preview);});
by("tk-fields").disabled=false;show();
})();
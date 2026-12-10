(function(){
"use strict";
const labels={
hr:{areas:["Proces","Vrijednost","Podaci","Zaštita podataka","Evaluacija","Odgovornost"],foundation:["Najprije pripremite proces","Dokumentirajte zadatak, izmjerite postojeći rad i uredite podatke."],develop:["Pripremite plan pilota","Odaberite ograničen zadatak i zatvorite najvažnije praznine prije testiranja."],pilot:["Kandidat za ograničen pilot","Testirajte na reprezentativnim primjerima uz jasne kriterije i ljudski nadzor."],risk:["Prvo procijenite rizike","Prije pilota utvrdite dopuštenu obradu podataka, odgovornosti i potrebne sigurnosne i pravne kontrole."],assessment:"Analiza AI potencijala poslovanja",assessmentNote:"Od 249 € · analiza procesa i sljedećih koraka",pilotService:"AI pilot",pilotNote:"Od 790 € · ograničen zadatak i evaluacija"},
en:{areas:["Process","Value","Data","Data protection","Evaluation","Ownership"],foundation:["Prepare the process first","Document the task, measure current work and prepare reliable data."],develop:["Prepare a pilot plan","Select a bounded task and close the most important gaps before testing."],pilot:["Candidate for a limited pilot","Test representative examples with clear criteria and human oversight."],risk:["Assess the risks first","Before a pilot, establish permitted data processing, responsibilities and required security and legal controls."],assessment:"AI opportunity assessment",assessmentNote:"From €249 · process assessment and next steps",pilotService:"AI pilot",pilotNote:"From €790 · bounded task and evaluation"}
};
function assess(answers,risk){
 if(!Array.isArray(answers)||answers.length!==6||answers.some(x=>!Number.isInteger(x)||x<0||x>2)||![0,1,2].includes(risk))throw new Error("Invalid assessment");
 const score=Math.round(answers.reduce((a,b)=>a+b,0)/12*100);
 const stage=(risk!==0||answers[3]<2||answers[5]<2)?"risk":score<50?"foundation":score<84||answers.some(x=>x===0)?"develop":"pilot";
 const priorities=answers.map((value,index)=>({value,index})).filter(x=>x.value<2).sort((a,b)=>a.value-b.value||a.index-b.index).slice(0,3).map(x=>x.index);
 return {score,stage,priorities};
}
if(typeof module==="object"&&module.exports){module.exports={assess};return;}
window.LinaReadiness={assess,labels};
const form=document.getElementById("readiness-form");if(!form)return;
const by=id=>document.getElementById(id);
const hr=document.documentElement.lang==="hr",t=labels[hr?"hr":"en"];
const fields=by("readiness-fields");
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 const values=Array.from({length:6},(_,i)=>Number(by("ar-"+i).value));
 const result=assess(values,Number(by("ar-risk").value));
 by("readiness-score").textContent=String(result.score);by("readiness-meter").value=result.score;
 by("readiness-stage").textContent=t[result.stage][0];by("readiness-advice").textContent=t[result.stage][1];
 const list=by("readiness-list");list.replaceChildren();
 for(const index of result.priorities){const li=document.createElement("li");li.textContent=t.areas[index];list.appendChild(li);}
 by("readiness-priorities").hidden=!result.priorities.length;
 const pilot=result.stage==="pilot";by("readiness-service").textContent=pilot?t.pilotService:t.assessment;by("readiness-service-note").textContent=pilot?t.pilotNote:t.assessmentNote;
 by("readiness-price").href=(hr?"/hr/cjenik":"/pricing")+(pilot?"#price-4":"#price-1");
 by("readiness-output").hidden=false;by("readiness-empty").hidden=true;
});
form.addEventListener("reset",()=>{by("readiness-output").hidden=true;by("readiness-empty").hidden=false;});
form.addEventListener("change",()=>{by("readiness-output").hidden=true;by("readiness-empty").hidden=false;});
fields.disabled=false;
})();

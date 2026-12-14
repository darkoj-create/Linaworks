(() => {
  'use strict';
  const hr = document.documentElement.lang === 'hr';
  const byId = id => document.getElementById(id);
  const number = new Intl.NumberFormat(hr ? 'hr-HR' : 'en-GB', {maximumFractionDigits: 1});
  const fmt = value => number.format(value);
  const notes = hr ? [
    ['Mogući pješčenjak', 'Niži GR i viši otpor nego u okolnim slojevima upućuju na manji udio gline. Slabije mineralizirana voda također može povisiti otpor.'],
    ['Vjerojatno glinovit sloj', 'Visok GR prati nizak otpor. U ovom profilu to upućuje na više gline i slabiju propusnost. Za potvrdu treba ispitati sloj.'],
    ['Moguća izmjena pijeska i gline', 'Obje krivulje brzo se mijenjaju. Prosjek skriva tanke proslojke pa prije odabira intervala treba provjeriti razlučivost mjerenja.']
  ] : [
    ['Possible sandstone', 'Lower GR and higher resistivity than adjacent beds suggest less clay. Less saline water can also raise resistivity.'],
    ['Likely clay-rich bed', 'High GR coincides with low resistivity. In this profile that suggests more clay and lower permeability. A formation test would help confirm this.'],
    ['Possible interbedded sand and clay', 'Both curves change rapidly. Averages mask thin beds. Check tool resolution before selecting an interval.']
  ];
  const plot = byId('plot');
  function draw(tag, attrs, label) {
    const node = document.createElementNS(plot.namespaceURI, tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if (label) node.textContent = label;
    plot.append(node);
    return node;
  }
  const gold = '#edb759', blue = '#94c5da';
  const band = draw('rect',{x:54,width:356,height:56,fill:'#e8be80','fill-opacity':.11,stroke:gold});
  for (let i=0;i<=40;i++) {
    const y=44+i*7;
    draw('path',{d:'M54 '+y+'h356',stroke:i%4?'#28333d':'#45535e'});
    if (!(i%4)) draw('text',{x:42,y:y+4,'text-anchor':'end'},400+i);
  }
  for(const x of [54,238]) for(let i=0;i<=5;i++)
    draw('path',{d:'M'+(x+i*34.4)+' 44v280',stroke:'#38434d'});
  for(const [x,label,color] of [[22,'m'],[140,'GR · API',gold],[324,'Rt · Ωm',blue],[61,'0'],[211,'150'],[245,'0'],[399,'30']])
    draw('text',{x,y:color?15:35,fill:color||'#b7c3ce','text-anchor':'middle'},label);
  const data = Array.from({length:161},(_,i)=>{
    const d=400+i/4;
    const sand=d>=404&&d<412, clay=d>=416&&d<424, mixed=d>=428&&d<436;
    const f=sand ? 0.92 : clay ? 0.06 : mixed ? 0.48 + 0.33*Math.sin(i*0.72) : 0.31;
    const gr=112-80*f+6*Math.sin(i*1.7)+5*Math.cos(i*3.4);
    const rt=3+18*f+1.1*Math.cos(i*2.7)+.9*Math.sin(i*.9);
    return [d,+gr.toFixed(2),+rt.toFixed(2)];
  });
  for (const [k,x,max,stroke] of [[1,54,150,gold],[2,238,30,blue]]) {
    const d=data.map((row,i)=>(i?'L':'M')+(x+172*row[k]/max).toFixed(2)+' '+(44+i*1.75)).join('');
    draw('path',{d,fill:'none',stroke,'stroke-width':1.9,'stroke-linejoin':'round'});
  }
  const buttons = [...document.querySelectorAll('.geo-options button')];
  function select(index) {
    const start=404+index*12;
    const rows=data.filter(([d])=>d>=start&&d<start+8);
    const mean=k=>fmt(rows.reduce((sum,row)=>sum+row[k],0)/rows.length);
    band.setAttribute('y',44+(start-400)*7);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    byId('depth').textContent=buttons[index].textContent;
    byId('gamma').textContent=mean(1)+' API';
    byId('res').textContent=mean(2)+' Ωm';
    byId('rock').textContent=notes[index][0];
    byId('reason').textContent=notes[index][1];
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  select(0);
  const cursor = draw('path',{d:'M54 0H410',stroke:'#fafafa','stroke-dasharray':'5 3'});
  const label=document.createElement('label');
  label.className='lw-depth';
  label.textContent=hr?'Dubina očitanja':'Reading depth';
  const slider=document.createElement('input');
  Object.assign(slider,{type:'range',min:400,max:440,step:.25,value:408});
  const readout=document.createElement('output');
  label.append(slider);
  plot.parentNode.append(label,readout);
  function inspect(){
    const [d,gr,rt]=data[Math.round((slider.value-400)*4)];
    cursor.setAttribute('transform','translate(0 '+(44+(d-400)*7)+')');
    readout.textContent=[d,gr,rt].map((v,i)=>v.toLocaleString(hr?'hr-HR':'en-GB')+[' m',' API',' Ωm'][i]).join(' · ');
  }
  slider.addEventListener('input',inspect);
  plot.addEventListener('click',e=>{
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
    slider.value=400+(point.y-44)/7;
    inspect();
  });
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{slider.value=408+i*12;inspect();}));
  inspect();
  byId('csv').addEventListener('click',()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['depth_m,GR_API,Rt_ohm_m\n'+data.map(row=>row.join(',')).join('\n')],{type:'text/csv'}));
    a.download='GL-01-synthetic.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  const fields=['n','rate','before','after','fee'].map(byId);
  function calculate(){
    const out=byId('total');
    if(fields.some(input=>!input.validity.valid)){
      out.textContent=hr?'Provjerite unesene vrijednosti.':'Check your inputs.';
      return;
    }
    const [n,rate,before,after,fee]=fields.map(input=>input.valueAsNumber);
    const hours=n*(before-after)/60;
    const delta=hours*rate-fee;
    const result=delta<0?(hr?'Dodatni trošak':'Extra cost'):(hr?'Ušteda':'Savings');
    out.textContent=result+' · '+fmt(Math.abs(delta))+' € '+(hr?'godišnje':'per year')+' / '+fmt(Math.abs(hours))+' h '+(hours<0?(hr?'više':'more'):(hr?'manje':'less'));
  }
  fields.forEach(input=>input.addEventListener('input',calculate));
  calculate();
  const nav=byId('geo-tabs');
  const lead=document.querySelector('.geo-lead');
  const original=[...lead.children];
  const guide=document.createElement('div');
  guide.className='lab-guide';
  lead.append(guide);
  const names=hr?['Litologija','Izdvajanje intervala','Očitanja i CSV']:['Lithology','Interval detection','Readings and CSV'];
  const copy=byId('csv').cloneNode(true);copy.removeAttribute('id');
  copy.addEventListener('click',()=>byId('csv').click());
  const threshold=document.createElement('input');
  Object.assign(threshold,{type:'range',min:30,max:90,value:52});
  threshold.setAttribute('aria-label',hr?'Prag GR':'GR threshold');
  const status=document.createElement('output');
  const spans=draw('g',{});
  function detect(){
    spans.replaceChildren();
    const regions=[];
    let from=null;
    data.forEach(([depth,gr],i)=>{
      if(gr<=threshold.value && from===null)from=depth;
      if(from!==null&&(gr>threshold.value||i===data.length-1)){
        if(depth-from>=1){
          regions.push(fmt(from)+'–'+fmt(depth)+' m');
          const rect=draw('rect',{x:54,y:44+(from-400)*7,width:356,height:(depth-from)*7,fill:gold,opacity:.22});
          spans.append(rect);
        }
        from=null;
      }
    });
    status.textContent='GR ≤ '+threshold.value+' API · '+(regions.join(' / ')||'—');
  }
  threshold.addEventListener('input',detect);
  function openMode(i){
    [...nav.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    original.forEach(c=>c.hidden=i!==0);guide.replaceChildren();
    spans.replaceChildren();band.setAttribute('opacity',i===0?1:0);
    document.querySelectorAll('.geo-read,.geo-read + small').forEach(n=>n.hidden=i!==0);
    if(i===1){
      guide.append(hr?'Pomaknite prag GR za prikaz kontinuiranih intervala od najmanje jednog metra. Niska radioaktivnost sama ne potvrđuje propusnost.':'Move the GR threshold to find continuous runs of at least one metre. Low radioactivity alone does not establish permeability.',threshold,status);
      detect();
    }
    if(i===2)guide.append(hr?'Odaberite dubinu na grafu ili klizaču. Izvezite svih 161 očitanja za vlastitu analizu.':'Click the graph or use the slider. Export all 161 readings for independent analysis.',document.createElement('br'),copy);
  }
  names.forEach((name,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name;
    b.addEventListener('click',()=>openMode(i));nav.append(b);
  });
  openMode(0);
})();

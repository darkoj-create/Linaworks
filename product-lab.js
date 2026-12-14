(() => {
  'use strict';
  const page = document.querySelector('[data-stage]');
  if (!page) return;
  const hr = document.documentElement.lang === 'hr';
  const t = (a,b) => hr ? a : b;
  const fmt = n => n.toLocaleString(hr ? 'hr-HR' : 'en-GB',{maximumFractionDigits:2});
  const el = (tag,parent,text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  };
  if (page.dataset.stage === 'geolog') return;
  const root = page.querySelector('.lw-interaction');
  const panel = el('div',root), view = el('div',root);
  panel.className='lw-panel'; view.className='lw-view';
  const title = text => el('h2',panel,text);
  const prompt = text => el('p',panel,text);
  function button(parent,text,action){
    const b=el('button',parent,text); b.type='button';
    b.addEventListener('click',action); return b;
  }
  function toggle(parent,text,state,callback){
    const b=button(parent,text,()=>{
      state=!state;
      b.setAttribute('aria-pressed',String(state));
      callback(state);
    });
    b.setAttribute('aria-pressed',String(state));return b;
  }
  function choose(options,fn){
    const set=el('div',panel);set.className='lw-picks';
    const items=options.map((label,i)=>button(set,label,()=>pick(i)));
    function pick(i){
      items.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      fn(i);
    }
    pick(0);
  }
  function range(label,min,max,value,update){
    const l=el('label',panel,label), val=el('b',l,value), input=el('input',l);
    Object.assign(input,{type:'range',min,max,value});
    input.setAttribute('aria-label',label);
    input.addEventListener('input',()=>{val.textContent=input.value;update();});
    return input;
  }
  function vector(parent,tag,attrs,text){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if(text!==undefined) node.textContent=text;
    parent.append(node);return node;
  }
  function canvas(){
    return vector(view,'svg',{viewBox:'0 0 420 184','aria-hidden':'true'});
  }
  const line=(svg,d,stroke,width=2)=>vector(svg,'path',{d,stroke,fill:'none','stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});
  const dot=(svg,cx,cy,r,fill)=>vector(svg,'circle',{cx,cy,r,fill});
  const txt=(svg,x,y,text)=>vector(svg,'text',{x,y,fill:'#deebf6','font-size':12},text);
  const result=()=>{const r=el('output',view);r.setAttribute('aria-live','polite');return r;};
  const accent='var(--lab)';
  function bi(){
    title(t('Isplanirajte osam sati podrške','Plan an eight-hour shift'));
    prompt(t('Smjena počinje s 40 otvorenih zahtjeva. Prilagodite kapacitet tima.','Start with 40 open cases. Adjust your team’s capacity.'));
    const volume=range(t('Novi zahtjevi po satu','New cases per hour'),20,150,84,draw);
    const agents=range(t('Članovi tima','Team members'),2,25,10,draw);
    const mins=range(t('Minute po zahtjevu','Minutes per case'),3,20,8,draw);
    const svg=canvas(), out=result();
    prompt(t('Model pretpostavlja stalan priljev i rad bez pauza.','Model assumes constant demand and no breaks.'));
    function draw(){
      svg.replaceChildren();
      const capacity=agents.value*60/mins.value;
      const values=Array.from({length:9},(_,i)=>Math.max(0,40+i*volume.value-Math.floor(i*capacity)));
      const peak=Math.max(50,...values);
      for(let y=36;y<=156;y+=40)line(svg,'M8 '+y+'H412','#394453',1);
      values.forEach((v,i)=>{
        const h=v*120/peak,x=10+i*46;
        vector(svg,'rect',{x,y:156-h,width:28,height:h,rx:4,fill:accent,opacity:.46+i*.065});
        txt(svg,x,148-h,v);txt(svg,x,177,(8+i)+'h');
      });
      out.textContent=t('Otvoreno u 16 h','Open at 16:00')+' · '+values[8]+'  /  '+t('Riješeno','Resolved')+' · '+(40+8*volume.value-values[8]);
    }
    draw();
  }
  function crm(){
    title(t('Odaberite upit korisnika','Pick a customer request'));
    const cases=hr?[
      ['Gdje je moj račun?','U profilu otvorite Plaćanja, zatim Računi. Odaberite mjesec i preuzmite PDF.','Baza znanja · KB-12 · Preuzimanje računa','Odgovor iz upute'],
      ['Pošiljka kasni.','Pošaljite broj narudžbe u prijavljenom korisničkom portalu kako bismo provjerili status.','Pravilo · Za provjeru treba broj narudžbe. Status još nije poznat.','Potrebna dopuna'],
      ['Dvaput ste mi naplatili.','Provjeru dvostruke naplate preuzima tim za plaćanja. Ne šaljite podatke kartice.','Sažetak · Prijavljena moguća dvostruka naplata. Potrebna je provjera transakcija. Povrat nije odobren.','Predaja timu za plaćanja']
    ]:[
      ['Where is my invoice?','Open Payments in your profile, choose Invoices, select a month and download the PDF.','Knowledge · KB-12 · Invoice download','Knowledge answer'],
      ['My delivery is late.','Please provide your order number in the signed-in customer portal so we can check the status.','Rule · Order number required. Delivery status is unknown.','More details needed'],
      ['I was charged twice.','The payments team will review this. Please do not send card details.','Summary · Possible duplicate charge reported. Check transactions. No refund approved.','Payments team handoff']
    ];
    const q=el('div',view),a=el('div',view),note=el('small',view),out=result();
    q.className='lw-question';a.className='lw-answer';
    let selected=0, approved=true, linked=false;
    const source=toggle(panel,t('Odobrena uputa KB-12','Approved article KB-12'),true,on=>{approved=on;draw(0);});
    const lookup=toggle(panel,t('Prijavljen korisnik · narudžba 204','Signed in · order 204'),false,on=>{linked=on;draw(1);});
    function draw(i){
      selected=i;
      const c=cases[i];q.textContent=c[0];a.textContent=c[1];note.textContent=c[2];out.textContent=c[3];
      source.hidden=i!==0;
      lookup.hidden=i!==1;
      if(i===0&&!approved){
        a.textContent=t('Nemam potvrđenu uputu. Prosljeđujem pitanje kolegi.','I cannot verify these steps. I will refer your question to a colleague.');
        note.textContent=t('Sažetak · Korisnik traži račun. Članak KB-12 nije odobren za uporabu.','Summary · Invoice requested. KB-12 is not approved for use.');
        out.textContent=t('Predaja timu bez nagađanja','Handed off without guessing');
      }
      if(i===1&&linked){
        a.textContent=t('Narudžba 204 je na dostavi. Dostavljač očekuje dolazak do 17 h.','Order 204 is out for delivery. The courier estimates arrival by 5 pm.');
        note.textContent=t('Ogledni zapis · Narudžba 204 pripada prijavljenom korisniku. Dozvoljeno je samo čitanje statusa.','Sample record · Order 204 belongs to the signed-in customer. Read-only status access.');
        out.textContent=t('Status iz ogledne narudžbe','Sample order status');
      }
      transfer.disabled=i===2||(i===0&&!approved);
      view.getAnimations().forEach(x=>x.cancel());
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches) view.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280});
    }
    const transfer=button(panel,t('Želim razgovarati s osobom','Talk to a person'),()=>{
      a.textContent=t('Razgovor preuzima tim za podršku.','A support specialist will take over.');
      note.textContent=t('Sažetak za podršku · ','Support summary · ')+cases[selected][0]+' '+note.textContent;
      out.textContent=t('Predaja na zahtjev korisnika','Handoff requested by customer');transfer.disabled=true;
    });
    choose(cases.map(c=>c[0]),draw);
    panel.append(source,lookup,transfer);
    prompt(t('Promijenite upit ili ovlasti i pratite odluku agenta.','Change the question or permissions to see how the agent responds.'));
  }
  function moody(){
    title(t('Dodajte ocjenu gosta','Add a guest rating'));
    prompt(t('Odaberite područje i upišite dojam od 1 do 5. Svaki klik dodaje novu ocjenu.','Pick a topic and rate it from 1 to 5. Each tap adds one rating.'));
    const names=hr?['Osoblje','Čistoća','Parking']:['Staff','Cleanliness','Parking'];
    let rows,index;
    const svg=canvas(),out=result();
    function draw(){
      svg.replaceChildren();
      const scores=rows.map(r=>Math.round(r[0]/r[1]*20));
      scores.forEach((v,i)=>{
        const y=30+56*i;txt(svg,8,y+5,names[i]);
        line(svg,'M104 '+y+'h250','#303c49',14);
        line(svg,'M104 '+y+'h'+v*2.5,['#7ce6ce','#85bbff','#ffbf75'][i],14);
        txt(svg,376,y+5,v);
      });
      out.textContent=rows[index][1]+t(' ocjena',' ratings')+' · '+names[index]+' '+scores[index]+'/100 · '+t('Najniže','Lowest')+' · '+names[scores.indexOf(Math.min(...scores))];
    }
    function reset(){rows=[[21,5],[19,5],[15,5]];}
    reset();choose(names,i=>{index=i;draw();});
    const group=el('div',panel);group.className='lw-picks';
    for(let n=1;n<=5;n++)button(group,n,()=>{rows[index][0]+=n;rows[index][1]++;draw();});
    button(panel,t('Vrati početne ocjene','Reset ratings'),()=>{reset();draw();});
  }
  function gekko(){
    title(t('Pogledajte ispod završne obloge','Look behind the finish'));
    prompt(t('Uključite slojeve tlocrta pa promijenite kut pogleda. Shematski prikaz za demonstraciju.','Toggle floor plan layers and change the angle. Illustrative layout only.'));
    const svg=canvas(),out=result();
    const g=vector(svg,'g',{});
    vector(g,'rect',{x:40,y:8,width:340,height:166,fill:'#283039',stroke:'#cbb49d','stroke-width':5});
    line(g,'M185 10V57M185 89V172M185 93H250M285 93H378M303 9V92','#cbb49d',5);
    for(const [x,y,w,h] of [[54,20,115,40],[70,92,72,48],[205,20,80,54],[320,27,42,45],[214,110,142,40]])
      vector(g,'rect',{x,y,width:w,height:h,rx:6,fill:'#4a535b',stroke:'#84878a'});
    const layers=[
      [t('Voda','Water'),'#66caff','M370 161H293V78H332V36M293 78H223V52'],
      [t('Struja','Power'),'#ffcb59','M50 161V72H202V29H250M202 72V157H334'],
      [t('Grijanje','Heating'),'#ed916b','M60 163H170V110H84V126H156V143H81M170 163H275V119H236']
    ];
    const states=layers.map((l,i)=>i===0);
    const pipes=layers.map(([name,color,d],i)=>{
      const p=line(g,d,color,4);
      toggle(panel,name,states[i],on=>{states[i]=on;draw();});
      return p;
    });
    toggle(panel,t('Prostorni pogled','Tilt view'),false,on=>g.setAttribute('transform',on?'matrix(.86 .16 -.35 .66 61 -2)':''));
    function draw(){
      pipes.forEach((p,i)=>p.setAttribute('opacity',states[i]?1:0));
      out.textContent=layers.filter((_,i)=>states[i]).map(l=>l[0]).join('  /  ')||t('Osnovni tlocrt','Floor plan');
    }
    draw();
  }
  function field(){
    title(t('Zabilježite objekt bez signala','Record a cave offline'));
    prompt(t('Dodajte točku na oglednu kartu. Vratite vezu i pratite red za sinkronizaciju.','Add a point to the sample map, then restore the connection to process the queue.'));
    const svg=canvas(),out=result(),points=[];
    svg.classList.add('lw-map');
    for(let i=0;i<18;i++)line(svg,'M0 '+(i*13-55)+' Q110 '+(i*9+69)+' 215 '+(i*16-55)+' T420 '+(i*9+22),'#455b54',1);
    line(svg,'M24 155L93 101L152 131L198 61L268 110L359 43','#fac078',3).setAttribute('stroke-dasharray','6 5');
    let online=false;
    function draw(){
      points.forEach(p=>{if(online)p.setAttribute('fill','#86efcc');});
      const waiting=points.filter(p=>p.getAttribute('fill')===accent).length;
      out.textContent=(online?t('Veza aktivna','Connected'):t('Bez mreže','Offline'))+' · '+t('Na čekanju','Queued')+' '+waiting+' · '+t('Sinkronizirano','Synced')+' '+(points.length-waiting);
    }
    function add(x,y){if(points.length<30){const p=dot(svg,x,y,6,accent);p.setAttribute('stroke','#fff');points.push(p);draw();}addBtn.disabled=points.length>=30;}
    const addBtn=button(panel,t('Dodaj točku','Add point'),()=>add(28+points.length%6*68,35+Math.floor(points.length/6)*28));
    svg.addEventListener('click',event=>{
      const v=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      add(Math.max(8,Math.min(v.x,412)),Math.max(8,Math.min(v.y,176)));
    });
    toggle(panel,t('Mrežna veza','Network connection'),false,v=>{online=v;draw();});
    button(panel,t('Obriši točke','Clear points'),()=>{points.splice(0).forEach(p=>p.remove());addBtn.disabled=false;draw();});
    prompt(t('Simulacija u pregledniku. Točke se ne šalju na poslužitelj.','Browser simulation. No points are uploaded.'));
    draw();
  }
  function club(){
    title(t('Složite ekipu za izlet','Prepare a team trip'));
    prompt(t('Dostupno je šest kompleta opreme. Dodajte prijave pa provjerite što nedostaje.','Six equipment kits are available. Add members and check what is missing.'));
    const svg=canvas(),out=result();
    let issued=false;
    const count=range(t('Prijavljeni članovi','Participants'),1,10,4,draw);
    const submit=button(panel,'',()=>{issued=!issued;draw();});
    function draw(){
      const n=Number(count.value);
      svg.replaceChildren();
      for(let i=0;i<10;i++){
        const color=i>=n?'#43505c':i>=6?'#f79470':issued?'#74e6bd':accent;
        const x=42+i%5*83,y=i<5?28:116;
        dot(svg,x,y,13,color);line(svg,'M'+(x-22)+' '+(y+36)+'q22 -34 44 0',color,10);
      }
      count.disabled=issued;submit.disabled=n>6;
      submit.textContent=issued?t('Vrati opremu','Return equipment'):t('Zaduži opremu','Check out equipment');
      out.textContent=n>6?t('Nedostaje kompleta','Missing kits')+' · '+(n-6):issued?t('Zaduženo','Checked out')+' · '+n+' / 6':t('Preostaje slobodno','Spare kits for this trip')+' · '+(6-n);
    }
    draw();
  }
  ({'power-bi-consulting':bi,'salesforce-consulting':crm,moody,gekko,'sov-app':field,'sov-web':club})[page.dataset.stage]();
})();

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
  function crm(start){
    title([t("Odgovor iz odobrenog članka","Approved knowledge"),t("Provjera narudžbe","Order lookup"),t("Sažetak za stručnjaka","Specialist handoff")][start]);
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
    
    panel.append(source,lookup,transfer);
    draw(start);
    if(start===2){
      transfer.remove();
      toggle(panel,t('Prikaži zapis slučaja','Show case record'),false,on=>{
        note.textContent=on?t('Slučaj 1042 · Plaćanja · Dvostruko terećenje · Čeka provjeru stručnjaka','Case 1042 · Payments · Duplicate charge · Pending specialist review'):cases[2][2];
      });
    }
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
  // Project local metric coordinates onto a rotating orthographic view.
  function projection(angle,scale,tilt){
    const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
    return ([x,y,z=0])=>[210+scale*(x*c-y*s),100+scale*((x*s+y*c)*tilt-z*Math.sqrt(1-tilt*tilt))];
  }
  function room(){
    title(t('Oblikujte stan u 3D','Model an apartment in 3D'));
    const svg=canvas(),out=result();
    const width=range(t('Širina (m)','Width (m)'),5,11,8,draw);
    const depth=range(t('Dubina (m)','Depth (m)'),4,9,6,draw);
    const angle=range(t('Rotacija (°)','Rotation (°)'),-180,180,32,draw);
    let wiring=false;
    toggle(panel,t('Prikaži instalacije','Reveal utilities'),false,v=>{wiring=v;draw();});
    function draw(){
      svg.replaceChildren();
      const w=width.value/2,d=depth.value/2;
      const project=projection(+angle.value,Math.min(24,93/Math.hypot(w,d)),.51);
      function face(points,fill,opacity=1){
        vector(svg,'polygon',{points:points.map(p=>project(p).join(',')).join(' '),fill,opacity,stroke:'#dfd2b7','stroke-width':.85});
      }
      const floor=[[-w,-d],[w,-d],[w,d],[-w,d]];
      face(floor,'#7b695a');
      face([[0,-d],[w,-d],[w,0],[0,0]],'#395363');
      for(let y=-d+.25;y<d;y+=.35)line(svg,'M'+project([-w,y])+'L'+project([w,y]),'#ffffff30',.6);
      const walls=floor.map((a,i)=>[a,floor[(i+1)%4]]);
      walls.push([[0,-d],[0,d-1]],[[0,0],[w-1,0]]);
      walls.sort(([a,b],[c,e])=>project(a)[1]+project(b)[1]-project(c)[1]-project(e)[1]);
      for(const [a,b] of walls){
        const front=project(a)[1]+project(b)[1]>202;
        const h=front ? .45 : 2.5;
        face([a,b,[...b,h],[...a,h]],a[0]===b[0]?'#8f8578':'#c6b7a3',wiring ? .36 : .9);
        line(svg,'M'+project([...a,h])+'L'+project([...b,h]),'#f2e6cf',2);
      }
      if(wiring)for(const [color,path] of [['#53c5ff',[[w,d,.3],[w,-d,.3],[1,-d,.3],[1,-d,1.3]]],['#ffb554',[[-w,d,.8],[-w,-d,.8],[0,-d,.8],[0,0,.8]]]]){
        line(svg,'M'+path.map(project).join('L'),color,3);
        dot(svg,...project(path.at(-1)),4,color);
      }
      out.textContent=fmt(w*d*4)+' m² · '+angle.value+'° · '+t('visina zida 2,5 m','wall height 2.5 m');
    }
    draw();
  }
  function works(){
    title(t('Pratite radove po prostoriji','Track each room'));
    const rooms=hr?['Kuhinja','Kupaonica','Dnevni boravak']:['Kitchen','Bathroom','Living room'];
    const phases=hr?['Priprema','Instalacije','Završni radovi']:['Preparation','Utilities','Finishes'];
    const counts=[2,1,0], svg=canvas(),out=result();
    let active=0;
    const next=button(panel,'',()=>{counts[active]++;draw();});
    const back=button(panel,t('Vrati korak','Undo step'),()=>{counts[active]--;draw();});
    choose(rooms,i=>{active=i;draw();});panel.append(next,back);
    function draw(){
      svg.replaceChildren();
      rooms.forEach((name,i)=>{
        txt(svg,8,36+i*54,name);
        phases.forEach((_,k)=>vector(svg,'rect',{x:135+k*92,y:16+i*54,rx:5,width:85,height:30,fill:k<counts[i]?accent:'#303c49',stroke:i===active?'#fff':'none'}));
      });
      const n=counts[active];
      next.disabled=n===3;back.disabled=n===0;
      next.textContent=n===3?t('Gotovo','Complete'):t('Završi · ','Complete · ')+phases[n];
      out.textContent=fmt(Math.round(counts.reduce((a,b)=>a+b)*100/9))+'% · '+t('9 jednako vrednovanih faza','9 equally weighted tasks');
    }
  }
  function survey(mode){
    const plan=mode==='plan',model=mode==='model';
    title(plan?t('Generator nacrta','Survey drawing generator'):model?t('Prostorni model jame','3D cave model'):t('Profil i dubina','Elevation profile'));
    const svg=canvas(),out=result();
    const length=range(t('Duljina vlaka B–C (m)','B–C shot length (m)'),4,30,17,draw);
    const slope=range(t('Nagib B–C (°)','B–C inclination (°)'),-85,20,-38,draw);
    const turn=(!model&&!plan)?{value:65}:range(model?t('Rotacija (°)','Rotation (°)'):t('Azimut B–C (°)','B–C azimuth (°)'),0,360,model?22:65,draw);
    const rad=Math.PI/180;
    prompt(t('Ogledna mjerenja A–F. Širine kanala su ilustrativne.','Sample survey A–F. Passage widths are illustrative.'));
    function draw(){
      svg.replaceChildren();
      const shots=[[12,88,-12],[+length.value,model?65:+turn.value,+slope.value],[15,120,-44],[12,90,-70],[16,52,10]];
      let x=0,y=0,z=0,h=0; const pts=[[0,0,0]];
      for(const [l,a,b] of shots){
        const run=l*Math.cos(rad*b);h+=run;x+=run*Math.sin(a*rad);y-=run*Math.cos(a*rad);z+=l*Math.sin(b*rad);
        pts.push([plan||model?x:h,plan||model?y:-z,model?z:0]);
      }
      const raw=pts.map(projection(model?+turn.value:0,1,model ? .5 : 1));
      const bounds=k=>[Math.min(...raw.map(p=>p[k])),Math.max(...raw.map(p=>p[k]))];
      const [x0,x1]=bounds(0),[y0,y1]=bounds(1);
      const scale=Math.min(355/(x1-x0),128/(y1-y0));
      const xy=raw.map(([a,b])=>[210+(a-(x0+x1)/2)*scale,94+(b-(y0+y1)/2)*scale]);
      if(model){
        const floor=xy.map(([a,b],i)=>[a,Math.min(181,b+(pts[i][2]+55)*scale*.32)]);
        line(svg,'M'+floor.join('L'),'#49606b',1);
        floor.forEach((p,i)=>line(svg,'M'+p+'L'+xy[i],'#4b5966',1));
      }
      const path='M'+xy.join('L');
      line(svg,path,'#37586a',25);line(svg,path,'#152c40',20);line(svg,path,accent,2);
      xy.forEach(([a,b],i)=>{dot(svg,a,b,4,accent);txt(svg,a-3,b-15,'ABCDEF'[i]);});
      const min=Math.min(0,...shots.map((_,i)=>shots.slice(0,i+1).reduce((s,[l,a,b])=>s+l*Math.sin(rad*b),0)));
      out.textContent=t('Duljina','Length')+' '+(55+Number(length.value))+' m · '+t('najniža kota','lowest elevation')+' '+fmt(min)+' m';
    }
    draw();
  }
  function mapDemo(track){
    title(track?t('Reprodukcija GPS traga','GPS track replay'):t('Terenska karta','Field map'));
    const svg=canvas(),out=result();
    const pts=[[24,150],[50,132],[80,135],[110,90],[146,82],[203,110],[255,76],[265,38],[335,59],[391,25]];
    let layers=true;
    const step=range(track?t('Minuta obilaska','Trip minute'):t('Objekt na karti','Map location'),track?0:1,track?9:3,track?5:1,draw);
    toggle(panel,t('Prikaži reljef','Show contours'),true,on=>{layers=on;draw();});
    prompt(t('Ogledne koordinate u metrima. Nije prikaz lokacije uređaja.','Example coordinates in metres. No device location is used.'));
    function draw(){
      svg.replaceChildren();
      if(layers)for(let i=0;i<20;i++)line(svg,'M0 '+(i*12-55)+' Q110 '+(i*9+69)+' 215 '+(i*16-55)+' T420 '+(i*9+22),'#456661',1);
      const n=track?+step.value:[2,5,9][step.value-1];
      line(svg,'M'+pts.join('L'),'#8ba4ae',1).setAttribute('stroke-dasharray','4 6');
      line(svg,'M'+pts.slice(0,n+1).join('L'),accent,3);
      let dist=0;
      for(let i=1;i<=n;i++)dist+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
      [2,5,9].forEach((k,i)=>{dot(svg,...pts[k],5,'#90e6da');txt(svg,pts[k][0]-10,pts[k][1]-12,'S0'+(i+1));});
      dot(svg,...pts[n],10,'none').setAttribute('stroke','#fff');
      out.textContent=(track?step.value+' min':'S0'+step.value)+' · '+fmt(Math.round(dist))+' m · '+t('visina','elevation')+' '+[520,527,531,545,553,562,570,582,590,603][n]+' m';
    }
    draw();
  }
  function weather(news){
    title(news?t('Što se promijenilo u gradu?','What changed in town?'):t('Vanjski faktori i dojam gosta','External factors and guest ratings'));
    prompt(t('Simulirani API zapisi za 12 dana. Usporedba pokazuje povezanost, ne uzrok.','Simulated API records over 12 days. Association does not establish cause.'));
    const svg=canvas(),out=result();
    const scores=[82,71,79,61,57,78,87,80,62,70,75,88];
    const series=news?[[0,0,1,1,1,0,0,0,1,0,0,0],[0,1,0,1,0,1,0,1,0,1,0,1]]:[[0,1,0,1,1,0,0,0,1,0,0,0],[0,0,0,1,1,0,0,1,0,1,0,0],[0,1,1,0,1,0,0,1,1,0,1,0]];
    const labels=news?(hr?['Prometne vijesti','Događanja']:['Traffic news','Events']):(hr?['Kiša','Jak vjetar','Gužva']:['Rain','Strong wind','Congestion']);
    choose(labels,i=>{
      svg.replaceChildren();
      const flags=series[i];
      scores.forEach((score,k)=>{
        const x=9+k*34;
        vector(svg,'rect',{x,y:153-score*1.35,width:23,height:score*1.35,rx:4,fill:flags[k]?accent:'#4a6070'});
        txt(svg,x+2,144-score*1.35,score);txt(svg,x+4,174,k+1);
      });
      const avg=flag=>fmt(scores.filter((_,k)=>flags[k]===flag).reduce((a,b)=>a+b)/flags.filter(x=>x===flag).length);
      out.textContent=labels[i]+' · '+t('istaknuti dani','highlighted days')+' '+avg(1)+'/100 · '+t('ostali','others')+' '+avg(0)+'/100';
    });
  }
  function analytics(mode){
    const forecast=mode===0;
    title(forecast?t('Prognoza priljeva','Demand forecast'):mode===1?t('Pitajte izvještaj','Ask the report'):t('Otkrivanje odstupanja','Anomaly detection'));
    const svg=canvas(),out=result();
    const values=[71,75,77,79,80,85,87,92,139,92,96,98];
    let detail;
    function draw(){
      svg.replaceChildren();
      const high=forecast?8:+(detail?.value||20);
      const points=values.map((v,i)=>[18+i*25,161-v*.89]);
      const tail=values.slice(-high);
      const n=tail.length, mean=tail.reduce((a,b)=>a+b)/n;
      const slope=tail.reduce((s,v,i)=>s+(i-(n-1)/2)*(v-mean),0)/(n*(n*n-1)/12);
      const future=[1,2,3,4].map(i=>Math.round(mean+slope*((n-1)/2+i)));
      const anomalies=values.map((v,i)=>i<3?false:v>values.slice(i-3,i).reduce((a,b)=>a+b)/3*(1+high/100));
      for(let y=30;y<=160;y+=40)line(svg,'M12 '+y+'H409','#344150',1);
      line(svg,'M'+points.join('L'),accent,2);
      points.forEach(([x,y],i)=>{
        dot(svg,x,y,mode===2&&anomalies[i]?7:3,mode===2&&anomalies[i]?'#ff785f':accent);
        txt(svg,x-6,y-11,values[i]);if(i%2===0)txt(svg,x-3,177,i+1);
      });
      if(forecast){
        const predicted=future.map((v,i)=>[318+i*25,161-v*.89]);
        line(svg,'M'+points.at(-1)+'L'+predicted.join('L'),'#7ed9f4',3).setAttribute('stroke-dasharray','4 5');
        predicted.forEach(([x,y],i)=>{txt(svg,x-8,y-10,future[i]);txt(svg,x-6,177,i+13);});
        out.textContent=t('Prognoza za dane 13–16','Days 13–16 forecast')+' · '+future.join(' / ');
      }else if(mode===2){
        out.textContent=t('Dani iznad praga','Days above threshold')+' · '+(anomalies.flatMap((f,i)=>f?[i+1]:[]).join(', ')||'—');
      }
    }
    if(forecast){
      prompt(t('Linearna regresija na posljednjih osam dana. Uključite ili uklonite skok devetog dana.','Linear fit over the last eight days. Include or remove the spike on day nine.'));
      toggle(panel,t('Uključi skok','Include spike'),true,on=>{values[8]=on?139:90;draw();});
    }else if(mode===2){
      detail=range(t('Prag iznad prethodna 3 dana (%)','Above prior 3-day mean (%)'),5,80,25,draw);
      prompt(t('Crveno označava priljev iznad pomičnog prosjeka uvećanog za odabrani prag.','Red highlights arrivals above the moving average plus your threshold.'));
    }else{
      prompt(t('Lokalni primjer prepoznaje upite o prosjeku, vrhuncu i ukupnom priljevu.','This local example recognises questions about average, peak or total demand.'));
      const input=el('input',panel);input.type='text';input.maxLength=110;
      input.value=t('Koji je dan imao najviše upita?','Which day had the most cases?');
      input.setAttribute('aria-label',t('Pitanje o podacima','Data question'));
      function ask(){
        const q=input.value.toLowerCase(),max=Math.max(...values),sum=values.reduce((a,b)=>a+b);
        out.textContent=/prosje|pros[e]k|average|mean/.test(q)?t('Prosjek po danu','Daily average')+' · '+fmt(sum/values.length):/vrh|najvi|najvec|najveć|max|peak|most|highest/.test(q)?t('Najveći priljev','Peak')+' · '+max+t(' upita na dan ',' cases on day ')+(values.indexOf(max)+1):/ukup|total|sum|zbroj/.test(q)?t('Ukupno upita','Total cases')+' · '+sum:t('Pokušajte s pitanjem o prosjeku.','Try asking about the average.');
      }
      button(panel,t('Pitaj','Ask'),ask);
      input.addEventListener('keydown',e=>{if(e.key==='Enter')ask();});
      ask();
    }
    draw();
  }
  const modules={
    'power-bi-consulting':[
      [t('Prognoza','Forecast'),()=>analytics(0)],
      [t('Pitanja o podacima','Ask the report'),()=>analytics(1)],
      [t('Odstupanja','Anomalies'),()=>analytics(2)]],
    'salesforce-consulting':[
      [t('Baza znanja','Knowledge'),()=>crm(0)],
      [t('AI agent i podaci','AI agent actions'),()=>crm(1)],
      [t('Predaja čovjeku','Handoff'),()=>crm(2)]],
    moody:[
      [t('Vanjski API faktori','External API context'),()=>weather(false)],
      [t('Vijesti i događaji','News and events'),()=>weather(true)],
      [t('Ocjene po temi','Topic ratings'),moody]],
    gekko:[
      [t('3D model stana','3D apartment'),room],
      [t('Instalacije','Utilities'),gekko],
      [t('Praćenje radova','Work progress'),works]],
    'sov-app':[
      [t('Karte','Maps'),()=>mapDemo(false)],
      [t('Nacrti','Cave plans'),()=>survey('plan')],
      [t('GPS trag','GPS track'),()=>mapDemo(true)]],
    'sov-web':[
      [t('Izrada nacrta','Generate plan'),()=>survey('plan')],
      [t('3D model jame','3D cave'),()=>survey('model')],
      [t('Visinski profil','Elevation profile'),()=>survey('profile')]]
  };
  const nav=document.createElement('div');nav.className='lw-modes';
  root.before(nav);
  const items=modules[page.dataset.stage];
  function activate(i){
    panel.replaceChildren();view.replaceChildren();
    [...nav.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    items[i][1]();
  }
  items.forEach(([label],i)=>button(nav,label,()=>activate(i)));
  activate(0);
})();

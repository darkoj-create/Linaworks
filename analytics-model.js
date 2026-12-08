/* Synthetic operational model. No real data or external services. */
(function(root){const simulate=function simulate({days=30,channel="all",scale=1,scenario="normal",staff=100}={}){
  if(![7,14,30,90].includes(days)||!["all","email","chat"].includes(channel)||![1,10,100].includes(scale)||!["normal","surge","outage","recovery"].includes(scenario)||!Number.isInteger(staff)||staff<60||staff>140)throw new RangeError("Invalid simulation parameters");
  const series=[];let queue=0;const kinds=channel==="all"?["email","chat"]:[channel];
  for(let i=0;i<days;i++){
    let incoming=0,capacity=0;
    for(const k of kinds){
      const base=k==="email"?174:119,weekday=[1.11,1.08,1.04,1.03,1,.62,.56][i%7],noise=1+.09*Math.sin(i*1.73+(k==="chat"?1.2:0)),surge=scenario==="surge"&&i>=Math.floor(days*.55)?1.48:1;
      const loss=scenario==="outage"&&i>=Math.floor(days*.4)&&i<Math.ceil(days*.63)?.42:1;
      const recovery=scenario==="recovery"?(i<Math.ceil(days*.3)?.77:1.28):1;
      incoming+=Math.round(base*weekday*noise*surge*scale);
      capacity+=Math.round(base*weekday*(.98+.07*Math.cos(i*.91))*loss*recovery*staff/100*scale);
    }
    const closed=Math.min(queue+incoming,capacity);queue+=incoming-closed;
    series.push({day:i+1,incoming,closed,capacity,queue,delta:incoming-closed});
  }
  const total=key=>series.reduce((a,x)=>a+x[key],0),incoming=total("incoming"),closed=total("closed"),peak=series.reduce((a,b)=>a.delta>=b.delta?a:b),peakQueue=series.reduce((a,b)=>a.queue>=b.queue?a:b),unused=total("capacity")-closed;
  return {series,incoming,closed,queue,rate:incoming?closed/incoming*100:0,peak,peakQueue,unused,days,channel,scale,scenario,staff};
};if(typeof module==="object"&&module.exports)module.exports={simulate};else root.LinaAnalytics={simulate};})(typeof window==="undefined"?globalThis:window);

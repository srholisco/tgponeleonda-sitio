const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(800);
const r=await p.evaluate(()=>{
 let g=1;[1,2,3,4,5,6].forEach((t,i)=>{if(!RM.find(r=>r.t==t))RM.push({id:++rid,t,gx:i+1,gy:0})});
 [-1].forEach(t=>{if(!RM.find(r=>r.t==t))RM.push({id:++rid,t,gx:0,gy:1})});
 syncU();
 const n0=fish.length;
 for(let i=0;i<12;i++)mk({...cur},"P"+i);
 WS.job={ty:"t",k:NT[0],p:.995,who:[]};const tg=tgp,pe=WS.pend.length,pp=WS.job.p;const hu=fish.map(f=>f.hu),ml=ML.length;
 const t0=performance.now();warm();const dt=performance.now()-t0;
 const cnt={};fish.forEach(f=>cnt[f.rm]=(cnt[f.rm]||0)+1);
 return {n0,n:fish.length,dt,cnt,pend:WS.pend.length-pe,tg:tgp-tg,p:WS.job&&WS.job.p,same:fish.every((f,i)=>f.hu==hu[i]),ml:ML.length-ml,ri}});
await p.waitForTimeout(4000);console.log(JSON.stringify(r),er,await p.evaluate(()=>fish.map(f=>f.rm+':'+f.ri).join(' ')));await b.close()})();

const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:800}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const o={};tgp=50000;buyFish();mpClose();
 const fs=[];for(let i=0;i<8;i++){const f=mk({...TP[i%4]},'Pez'+i);fs.push(f)}
 o.RP8=RP[8];RM.push({id:88,t:8,gx:3,gy:3});syncU();o.U10=U10;room=8;ri=88;
 fs.forEach((f,i)=>{f.ri=88;f.rm=8;f.x=100+i*40;f.y=300;f.mt=400;f.ev=[{k:'game',x:'hk',r:3},{k:'sleep',r:0},{k:'room',x:2,r:2}]});
 for(let i=0;i<1800;i++){up(.25)}
 o.posts=NET.p.length;o.seated=fish.filter(f=>f.pc!=null).length;o.sample=NET.p.slice(0,4).map(q=>[q.an,q.k,q.tx,q.lk.length,q.cm.map(c=>c.an+':'+c.tx)]);
 o.rooms=[...new Set(fish.map(f=>f.rm))];netOpen();o.ui=MP.querySelectorAll('canvas').length;
 return o});
console.log(JSON.stringify(r,null,1),er);
await p.screenshot({path:'cy1.png'});
await p.evaluate(()=>{mpClose();});await p.screenshot({path:'cy2.png'});await b.close()})();

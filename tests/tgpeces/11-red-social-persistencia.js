const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:800}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(600);
await p.evaluate(()=>{tgp=5e4;buyFish();mpClose();const f=mk({...TP[0]},'Ana');NET.p.push({id:NET.n++,a:f.id,an:'Ana',s:{...f.s},k:'mood',r:0,ik:'star',tx:'Hola',ok:null,v:0,t:NET.c,lk:[],cm:[],fl:0});netSave();save();netOpen();
 const c=MP.querySelector('input');c.value='Buen post';[...MP.querySelectorAll('button')].find(b=>b.textContent=='ENVIAR').click();});
await p.reload();await p.waitForTimeout(800);
console.log(await p.evaluate(()=>JSON.stringify(NET.p.map(q=>[q.an,q.tx,q.cm]))),er);await b.close()})();

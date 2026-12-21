const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+GAME);await p.waitForTimeout(600);
// setup
await p.evaluate(()=>{[2,5,3].forEach((t,i)=>RM.push({id:++rid,t,gx:i+1,gy:0}));syncU();for(let i=0;i<6;i++)mk({...cur},'Pez'+i);tgp=1234;toys[0].x=77;toys[0].y=111;save()});
// --- sell
await p.evaluate(()=>{setMZ(true);vb3_click=1;$('#vb3').click()});await p.waitForTimeout(300);
const t0=await p.evaluate(()=>tgp);
await p.evaluate(()=>{const r=RM.find(q=>q.t==5);mzSell(r)});await p.waitForTimeout(700);
await p.click('text=SI, VENDER');await p.waitForTimeout(500);
const mid=await p.evaluate(()=>({tgp,rooms:RM.map(r=>r.t+(r.sold?'s':'')).join(),sold:RG.sold}));
await p.screenshot({path:require('os').tmpdir()+'/tgpeces-reorg.png'});
await p.click('#vq1');await p.waitForTimeout(500);
const aft=await p.evaluate(()=>({tgp,rooms:RM.map(r=>r.t).join(),U7,fish:fish.map(f=>f.ri).join()}));
// undo test
await p.evaluate(()=>{$('#vb3').click()});await p.waitForTimeout(200);
await p.evaluate(()=>{mzSell(RM.find(q=>q.t==3))});await p.waitForTimeout(700);await p.click('text=SI, VENDER');await p.waitForTimeout(400);
await p.click('#vq2');const und=await p.evaluate(()=>({tgp,rooms:RM.map(r=>r.t+(r.sold?'s':'')).join()}));
await p.click('#vq1');await p.waitForTimeout(300);
console.log('sell',t0,JSON.stringify(mid),JSON.stringify(aft),'undo',JSON.stringify(und));
// --- export
await p.evaluate(()=>{window.__b=null;const o=URL.createObjectURL;URL.createObjectURL=bl=>{window.__b=bl;return o.call(URL,bl)};HTMLAnchorElement.prototype.click=function(){}});
await p.evaluate(()=>exAll());await p.waitForTimeout(300);
const txt=await p.evaluate(async()=>await window.__b.text());fs.writeFileSync(require('os').tmpdir()+'/tgpeces-partida.txt',txt);
const snapA=await p.evaluate(()=>JSON.stringify({n:fish.map(f=>f.name).join(),tgp,rooms:RM.map(r=>r.t).join(),tx:Math.round(toys[0].x)}));
console.log('export len',txt.length,Object.keys(JSON.parse(txt).claves),snapA);
// mutate then import via file
await p.evaluate(()=>{tgp=5;fish.length=0;toys[0].x=10;save()});
await p.setInputFiles('#fa',require('os').tmpdir()+'/tgpeces-partida.txt');await p.waitForTimeout(600);
await p.click('text=SI, CARGAR');await p.waitForTimeout(1500);
const snapB=await p.evaluate(()=>JSON.stringify({n:fish.map(f=>f.name).join(),tgp,rooms:RM.map(r=>r.t).join(),tx:Math.round(toys[0].x)}));
console.log('import',snapB,snapA==snapB,er);await b.close()})();

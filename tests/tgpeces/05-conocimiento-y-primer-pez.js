const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const o={tgp0:tgp};
 buyFish();o.shop=[MP.textContent.includes('COMPRAR 500$'),MP.textContent.includes('GRATIS'),MP.textContent.includes('aleatorios')];mpClose();
 const A=mk({...cur},'A'),B=mk({...cur},'B');
 const said=new Set();for(let i=0;i<3000;i++){A.say=null;B.say=null;rq.length=0;dlg2();const t=[A.say&&A.say.t,...rq.map(r=>r.t)];t.forEach(x=>x&&said.add(x));A.say=B.say=null}
 for(let i=0;i<1500;i++)said.add(thk(A));
 const bad=[...said].filter(t=>/pelota|huevo|4 en linea|harina|vodka|cine|Pong|anguila|taller|recetas|libro|fiesta|jazz|rock|tronco|Dormir|biblioteca|cafeteria|tango|naval|blackjack|hooked|Hooked|musica/i.test(t));
 o.bad=bad;o.n=said.size;o.kn=JSON.stringify(A.kn);
 // learn
 A.tc.pelota=5;A.rt=10;party=true;for(let i=0;i<3;i++)learnTick(A);
 o.k2=['pelota','leer','fiesta','dormir'].map(k=>knows(A,k));
 const op=new Set();for(let i=0;i<500;i++){opx(A,B);op.add(A.say.t);A.say=B.say=null;rq.length=0}o.ops=[...op].slice(0,8);return o});
console.log(JSON.stringify(r,null,0),er);await b.close()})();

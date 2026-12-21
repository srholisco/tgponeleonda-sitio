const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(500);
await p.mouse.click(300,300);await p.waitForTimeout(500);
let on=0,n=0;for(let i=0;i<60;i++){await p.waitForTimeout(50);n++;if(await p.evaluate(()=>document.getElementById('bl').style.background.includes('255')))on++}
console.log(on,n,er);await b.close()})();

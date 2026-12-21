const GAME=process.env.GAME_HTML||require('path').resolve(__dirname,'../../public/juegos/tgpeces.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:500,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+GAME);await p.waitForTimeout(700);
console.log(await p.evaluate(()=>{const a=[...Array(100).keys()].map(i=>40+i);const id=a.every(n=>ad(n)==n);vol.tn=0;vol.va='M';const ch=ad(60)!=60;vol.tn=null;vol.va=null;return [id,ch,document.querySelectorAll('#mcf input[type=range]').length,document.querySelectorAll('#mcf select').length,document.querySelectorAll('#mcf .b').length]}));
await p.evaluate(()=>{document.getElementById('ms').style.display='block';document.getElementById('m').style.display='block'});
const e=await p.$('#mcf');await e.scrollIntoViewIfNeeded();await p.screenshot({path:'mu.png'});
await p.evaluate(()=>{au();vol.tn=2;vol.va='M';for(let i=0;i<300;i++)note(i,AC.currentTime)});console.log(er);await b.close()})();

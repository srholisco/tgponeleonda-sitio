// Extrae el <script> mas grande del HTML del juego a un archivo temporal y devuelve su ruta (lo usa h.js para correr el juego sin navegador).
const fs=require('fs'),os=require('os'),path=require('path');
const GAME=process.env.GAME_HTML||path.resolve(__dirname,'../../public/juegos/tgpeces.html');
const html=fs.readFileSync(GAME,'utf8');
const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).sort((a,b)=>b.length-a.length)[0];
const out=path.join(os.tmpdir(),'tgpeces-game.js');fs.writeFileSync(out,m);module.exports=out;

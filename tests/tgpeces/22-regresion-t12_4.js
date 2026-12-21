process.argv[2]=require('./extract.js');require('./h.js');const r=run;
r(`AC={currentTime:0,sampleRate:8000,state:'running',createGain(){return{gain:{value:1,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}},createOscillator(){return{type:'',frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},start(){},stop(){}}},createBiquadFilter(){return{type:'',frequency:{value:0,setTargetAtTime(v){this.value=v}},Q:{},connect(){}}},createBuffer(){return{getChannelData(){return new Float32Array(2400)}}},createBufferSource(){return{connect(){},start(){},stop(){}}},destination:{},resume(){}};
mg=AC.createGain();sg=AC.createGain();lp=AC.createBiquadFilter();gg=AC.createGain();`);
r("RM=[{id:1,t:0,gx:0,gy:0},{id:3,t:-1,gx:-1,gy:0},{id:8,t:-1,gx:-2,gy:0}];rid=8;syncU()");r('W=360;H=560');
for(let i=0;i<40;i++)r('buyOne(rndFish(),rndName())');
let q3=0,q8=0,mv=0;
for(let i=0;i<30000;i++){r('up(.05)');if(i%100==0){r('fish.forEach(f=>{if(f.ct!="eat"&&!f.job&&f.hu>50)f.hu=40;f.sq=90;f.fu=90;f.cn=null})');}
 if(i%20==0){const m=JSON.parse(r('JSON.stringify([fish.filter(f=>f.ct=="q"&&f.ri==3).length,fish.filter(f=>f.ct=="q"&&f.ri==8).length,fish.filter(f=>f.say&&f.say.t=="Voy a la otra cafeteria"&&f.say.l>2.3).length,fish.filter(f=>f.ct=="eat"&&f.ri==3).length,fish.filter(f=>f.ct=="eat"&&f.ri==8).length])'));q3=Math.max(q3,m[0]);q8=Math.max(q8,m[1]);mv+=m[2]}}
console.log('maxq',q3,q8,'moves',mv,'eat',r('fish.filter(f=>f.ct=="eat").length'),r('fish.filter(f=>f.rm==-1).length'));

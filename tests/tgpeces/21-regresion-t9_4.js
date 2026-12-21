process.argv[2]=require('./extract.js');require('./h.js');const r=run;
r(`AC={currentTime:0,sampleRate:8000,state:'running',createGain(){return{gain:{value:1,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}},createOscillator(){return{type:'',frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},start(){},stop(){}}},createBiquadFilter(){return{type:'',frequency:{value:0,setTargetAtTime(v){this.value=v}},Q:{},connect(){}}},createBuffer(){return{getChannelData(){return new Float32Array(2400)}}},createBufferSource(){return{connect(){},start(){},stop(){}}},destination:{},resume(){}};
mg=AC.createGain();sg=AC.createGain();lp=AC.createBiquadFilter();gg=AC.createGain();`);
// two of each type: aquarium row 0; second row mirrored
r("RM=[{id:1,t:0,gx:0,gy:0},{id:2,t:1,gx:1,gy:0},{id:3,t:-1,gx:-1,gy:0},{id:4,t:2,gx:0,gy:-1},{id:5,t:3,gx:1,gy:-1},{id:6,t:4,gx:-1,gy:-1},{id:7,t:5,gx:2,gy:-1},{id:8,t:-1,gx:-2,gy:0},{id:9,t:5,gx:3,gy:-1},{id:10,t:3,gx:2,gy:0},{id:11,t:2,gx:-1,gy:-2}];rid=11;syncU();U5=true;U6=true");
r('W=360;H=560');
const N=int=>N;
for(let i=0;i<40;i++)r('buyOne(rndFish(),rndName())');
r('var VIS={},MX={}');
let err=0;
for(let i=0;i<60000;i++){try{r('up(.05);mgSnd();dr();fish.forEach(f=>{const k=f.rm+"/"+f.ri;VIS[k]=(VIS[k]||0)+1})');}catch(e){err++;if(err<4)console.log('ERR',i,e.message+' '+e.stack.split('\n').slice(0,3).join('|'));if(err>5)break}
 if(i%20000==0)console.log(i,'fish',r('fish.length'),'uniq',r('new Set(fish).size'));
}
console.log('visits',r('JSON.stringify(VIS)'));
console.log('cf ok by inst',r('JSON.stringify(RM.filter(q=>q.t==-1).map(q=>[q.id,cfOk(q.id)]))'));
console.log('dealer',r('JSON.stringify(RM.filter(q=>q.t==5).map(q=>{const b=q.id===CTX?{BJ}:BAG[q.id];return [q.id,b&&b.BJ.dl&&b.BJ.dl.name,(q.id===CTX?GAS:BAG[q.id].GAS).length]}))'));
console.log('games per inst',r('JSON.stringify(RM.map(q=>[q.id,(q.id===CTX?GAS:(BAG[q.id]||{GAS:[]}).GAS).length]))'));
console.log('whisky',r('JSON.stringify(toys.filter(o=>o.k=="whisky").map(o=>o.ri))'));
console.log('errs',err);
r('save()');console.log('saved fish',JSON.parse(ls.acuario8).f.length);
console.log('cafe',r('JSON.stringify(RM.filter(q=>q.t==-1).map(q=>{const c=q.id===CTX?CF:BAG[q.id].CF;return [q.id,c.ok,fish.filter(f=>f.ri==q.id&&f.job).length,fish.filter(f=>f.ri==q.id&&(f.ct=="q"||f.ct=="eat")).length]}))'));

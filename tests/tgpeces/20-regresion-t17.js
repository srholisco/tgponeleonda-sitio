process.argv[2]=require('./extract.js');require('./h.js');const r=run;
r(`AC={currentTime:0,sampleRate:8000,state:'running',createGain(){return{gain:{value:1,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}},createOscillator(){return{type:'',frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},start(){},stop(){}}},createBiquadFilter(){return{type:'',frequency:{value:0,setTargetAtTime(v){this.value=v}},Q:{},connect(){}}},createBuffer(){return{getChannelData(){return new Float32Array(2400)}}},createBufferSource(){return{connect(){},start(){},stop(){}}},destination:{},resume(){}};
mg=AC.createGain();sg=AC.createGain();lp=AC.createBiquadFilter();gg=AC.createGain();`);
// two of each type: aquarium row 0; second row mirrored
r("RM=[{id:1,t:0,gx:0,gy:0},{id:2,t:1,gx:1,gy:0},{id:3,t:-1,gx:-1,gy:0},{id:4,t:2,gx:0,gy:-1},{id:5,t:3,gx:1,gy:-1},{id:6,t:4,gx:-1,gy:-1},{id:7,t:5,gx:2,gy:-1},{id:8,t:-1,gx:-2,gy:0},{id:9,t:5,gx:3,gy:-1},{id:10,t:3,gx:2,gy:0},{id:11,t:2,gx:-1,gy:-2},{id:12,t:6,gx:0,gy:1},{id:13,t:6,gx:1,gy:1},{id:14,t:6,gx:-1,gy:1}];rid=14;syncU();U5=true;U6=true");
r('W=360;H=560');
const N=int=>N;
for(let i=0;i<40;i++)r('buyOne(rndFish(),rndName())');
r('var VIS={},MX={},GKX={},CIN={mv:0,cs:0,dup:0,max:0};var _sa=startA;startA=function(a,b,k,d){const ok=_sa(a,b,k,d);if(ok){const g=GAS[GAS.length-1];GKX[g.k]=(GKX[g.k]||0)+1}return ok}');
let err=0;
for(let i=0;i<30000;i++){try{r('up(.05);mgSnd();dr();fish.forEach(f=>{const k=f.rm+"/"+f.ri;VIS[k]=(VIS[k]||0)+1;if(f.rm==6){if(f.ma==\'mv\')CIN.mv++;if(f.ma==\'cs\')CIN.cs++}});{const qq={};fish.forEach(f=>{if(f.rm==6&&(f.ma==\'mv\'||f.ma==\'mw\')){const kk=f.ri+\':\'+f.cs3;if(qq[kk])CIN.dup++;qq[kk]=1}});CIN.max=Math.max(CIN.max,Object.keys(qq).length)}');}catch(e){err++;if(err<4)console.log('ERR',i,e.message+' '+e.stack.split('\n').slice(0,3).join('|'));if(err>5)break}
 if(i%20000==0)console.log(i,'fish',r('fish.length'),'uniq',r('new Set(fish).size'));
}
console.log('CIN',r('JSON.stringify(CIN)'),'GK',r('JSON.stringify(GKX)'));console.log('visits',r('JSON.stringify(VIS)'));
console.log('cf ok by inst',r('JSON.stringify(RM.filter(q=>q.t==-1).map(q=>[q.id,cfOk(q.id)]))'));
console.log('dealer',r('JSON.stringify(RM.filter(q=>q.t==5).map(q=>{const b=q.id===CTX?{BJ}:BAG[q.id];return [q.id,b&&b.BJ.dl&&b.BJ.dl.name,(q.id===CTX?GAS:BAG[q.id].GAS).length]}))'));
console.log('games per inst',r('JSON.stringify(RM.map(q=>[q.id,(q.id===CTX?GAS:(BAG[q.id]||{GAS:[]}).GAS).length]))'));
console.log('whisky',r('JSON.stringify(toys.filter(o=>o.k=="whisky").map(o=>o.ri))'));
console.log('errs',err);
r('save()');console.log('saved fish',JSON.parse(ls.acuario8).f.length);
console.log('cafe',r('JSON.stringify(RM.filter(q=>q.t==-1).map(q=>{const c=q.id===CTX?CF:BAG[q.id].CF;return [q.id,c.ok,fish.filter(f=>f.ri==q.id&&f.job).length,fish.filter(f=>f.ri==q.id&&(f.ct=="q"||f.ct=="eat")).length]}))'));

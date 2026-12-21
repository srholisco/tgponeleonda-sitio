const vm=require('vm'),fs=require('fs');
const code=fs.readFileSync(process.argv[2]||'g2.js','utf8');
function mkProxy(name){const f=function(){};const store={};
 return new Proxy(f,{get(t,k){if(k==='then')return undefined;if(k in store)return store[k];if(k==='getBoundingClientRect')return()=>({left:0,top:0,width:360,height:640});if(k==='clientWidth')return 360;if(k==='clientHeight')return 640;if(k==='width'||k==='height')return 360;if(k==='parentNode')return mkProxy('p');if(k==='getContext')return()=>ctx;if(k==='style'||k==='classList'||k==='dataset')return store[k]=mkProxy(k);if(k==='innerHTML'||k==='textContent'||k==='value')return store[k]||'';if(k===Symbol.toPrimitive)return()=>0;if(k==='length')return 0;return mkProxy(name+'.'+String(k))},set(t,k,v){store[k]=v;return true},apply(){return mkProxy('r')},construct(){return mkProxy('c')}})}
const ctx=new Proxy({},{get(t,k){if(k==='measureText')return()=>({width:10});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='getImageData')return()=>({data:new Uint8ClampedArray(4)});return typeof k==='string'?(()=>{}):undefined},set(){return true}});
const els={};
const doc={querySelector:s=>els[s]||(els[s]=mkProxy(s)),createElement:()=>mkProxy('el'),addEventListener(){},body:mkProxy('body'),documentElement:mkProxy('de'),getElementById:s=>mkProxy(s),fonts:{ready:Promise.resolve()}};
const ls={};const sb={document:doc,window:null,localStorage:{getItem:k=>ls[k]??null,setItem:(k,v)=>{ls[k]=v},removeItem(k){delete ls[k]}},performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},setInterval(){},devicePixelRatio:1,navigator:{},Math,JSON,console,Date,Set,Map,WeakMap,WeakSet,Promise,Array,Object,String,Number,Uint8ClampedArray,Image:function(){return mkProxy('img')},addEventListener(){},innerWidth:360,innerHeight:640,URL:{createObjectURL(){return''}},Blob:function(){},FileReader:function(){},AudioContext:undefined};
sb.window=sb;sb.self=sb;
const c=vm.createContext(sb);
global.run=s=>vm.runInContext(s,c);global.ls=ls;global.sb=sb;
vm.runInContext(code,c);
module.exports={run:global.run,ls};

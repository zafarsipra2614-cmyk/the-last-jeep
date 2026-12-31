// Touch and keyboard controls
const key={};for(const id of['G','B','V','E']){const e=$(id),set=on=>ev=>{ev.preventDefault();key[id]=on};
 e.addEventListener('pointerdown',ev=>{e.setPointerCapture(ev.pointerId);set(1)(ev)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,set(0));e.addEventListener('contextmenu',ev=>ev.preventDefault())}
const map={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'G',KeyW:'G',ArrowDown:'V',KeyS:'V',Space:'B',KeyE:'E'};
for(const[n,on]of[['keydown',1],['keyup',0]])addEventListener(n,e=>{if(map[e.code]){key[map[e.code]]=on;e.preventDefault()}});
let pad=null,padX=0,padId=null;const P=$('pad');
P.addEventListener('pointerdown',e=>{e.preventDefault();padId=e.pointerId;padX=e.clientX;pad=0;P.setPointerCapture(e.pointerId)});
P.addEventListener('pointermove',e=>{if(e.pointerId===padId)pad=Math.max(-1,Math.min(1,(e.clientX-padX)/70))});
for(const n of['pointerup','pointercancel','lostpointercapture'])P.addEventListener(n,()=>{pad=null;padId=null});
addEventListener('blur',()=>{for(const k in key)key[k]=0});

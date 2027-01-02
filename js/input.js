// Touch and keyboard controls
const key={};for(const id of['G','B','V','E']){const e=$(id),set=on=>ev=>{ev.preventDefault();key[id]=on};
 e.addEventListener('pointerdown',ev=>{e.setPointerCapture(ev.pointerId);set(1)(ev)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,set(0));e.addEventListener('contextmenu',ev=>ev.preventDefault())}
const map={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'G',KeyW:'G',ArrowDown:'V',KeyS:'V',Space:'B',KeyE:'E'};
for(const[n,on]of[['keydown',1],['keyup',0]])addEventListener(n,e=>{if(e.target.type==='range')return;if(e.code==='KeyH'&&!e.repeat)effects.horn(!!on);if(e.code==='KeyI'&&n==='keydown'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)ignition();if(e.code==='KeyL'&&n==='keydown'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)shift();if(map[e.code]){key[map[e.code]]=on;e.preventDefault()}});
{const h=$('horn'),off=()=>effects.horn(false);h.addEventListener('pointerdown',e=>{e.preventDefault();h.setPointerCapture(e.pointerId);effects.horn(true)});for(const n of['pointerup','pointercancel','lostpointercapture'])h.addEventListener(n,off);h.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',off)}
$('ign').onclick=()=>{ignition();$('ign').blur()};
$('low').onclick=()=>{shift();$('low').blur()};
let pad=null,padX=0,padId=null;const P=$('pad');
P.addEventListener('pointerdown',e=>{e.preventDefault();padId=e.pointerId;padX=stage.x(e);pad=0;P.setPointerCapture(e.pointerId)});
P.addEventListener('pointermove',e=>{if(e.pointerId===padId)pad=Math.max(-1,Math.min(1,(stage.x(e)-padX)/70))});
for(const n of['pointerup','pointercancel','lostpointercapture'])P.addEventListener(n,()=>{pad=null;padId=null});
addEventListener('blur',()=>{for(const k in key)key[k]=0});
// Steering help: the player's own choice in the settings, separate from the stage, and remembered
const HELPNAME={Full:'full',Some:'a little',None:'none'},HELPTEXT={Full:'the jeep follows most of each bend and centres itself',Some:'the jeep helps a little in the bends',None:'every bend is yours'};
function setHelp(n){n={Easy:'Full',Medium:'Some',Hard:'None'}[n]||n;help=HELP[n]?n:'Some';$('lvl').textContent='Steering help: '+HELPNAME[help];try{localStorage.setItem('jeep-help',help)}catch(e){}}
$('lvl').onclick=()=>{const k=Object.keys(HELP);setHelp(k[(k.indexOf(help)+1)%k.length]);if(state==='drive')say('Steering help '+HELPNAME[help]+': '+HELPTEXT[help],2.5);$('lvl').blur()};
{let saved;try{saved=localStorage.getItem('jeep-help')}catch(e){}setHelp(saved)}

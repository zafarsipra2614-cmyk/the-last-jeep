// Sound: one mixer with separate engine, effects and voice channels, each with its own slider. The engine is in engine.js,
// everything else you hear from the jeep and the valley in effects.js, and the spoken lines in voices.js.
// Sounds only read the game state, they never change it.
let ac,vol,mix,muted=false;
const VOLUME={engine:70,effects:70,voices:70},loud=n=>Math.pow(VOLUME[n]/70,1.6); // 70 is the normal mix, 100 is louder, 0 is off
try{const o=JSON.parse(localStorage.getItem('jeep-sound')||'{}');for(const n in VOLUME)if(o[n]>=0&&o[n]<=100)VOLUME[n]=+o[n];muted=!!o.muted}catch(e){}
// recordings live in SOUNDS as {name:{src:'data:audio/…;base64,…'}}; decoded here, so the game also works opened as a plain file
const SOUNDS=window.SOUNDS||{};
const decode=name=>{const b=atob(SOUNDS[name].src.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Promise((ok,no)=>ac.decodeAudioData(u.buffer,ok,no))};
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
 // nothing can clip: a limiter holds the peaks, then a soft curve that never goes past full scale catches the rest
 const clip=ac.createWaveShaper(),n=2049;clip.curve=Float32Array.from({length:n},(_,i)=>{const x=i/(n-1)*2-1,a=Math.abs(x);return Math.sign(x)*(a<.7?a:.7+.25*Math.tanh((a-.7)/.25))});clip.connect(ac.destination);
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=16;lim.attack.value=.002;lim.release.value=.18;lim.connect(clip);
 vol=gain(muted?0:1,lim);const slide={engine:gain(loud('engine'),vol),effects:gain(loud('effects'),vol),voices:gain(loud('voices'),vol)};
 // everything but the voices passes a second gain that dips while somebody speaks
 mix={slide,engine:gain(1,slide.engine),effects:gain(1,slide.effects),voices:slide.voices,duck(on){const t=ac.currentTime;for(const[n,k]of[['engine',.42],['effects',.5]])mix[n].gain.setTargetAtTime(on?k:1,t,on?.06:.3)}}}
function hear(dt){if(!ac)return;engine.update(dt);effects.update(dt);voices.update(dt)}
// no engine noise from a tab nobody is looking at
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
// ---------- the settings panel: sound on/off and three sliders. Level and graphics are set up in input.js and post.js ----------
{const panel=$('sound'),keep=()=>{try{localStorage.setItem('jeep-sound',JSON.stringify({...VOLUME,muted}))}catch(e){}};
 const show=()=>{$('mute').textContent=muted?'Turn sound on':'Turn sound off';$('mute').setAttribute('aria-pressed',muted)};
 const open=on=>{panel.hidden=!on;$('snd').setAttribute('aria-expanded',on);if(document.activeElement)document.activeElement.blur()};
 $('snd').onclick=()=>open(panel.hidden);$('snd2').onclick=()=>{audio();open(true)};$('soundClose').onclick=()=>open(false);
 addEventListener('keydown',e=>{if(e.code==='Escape'&&!panel.hidden)open(false)});
 $('mute').onclick=()=>{audio();muted=!muted;if(vol)vol.gain.setTargetAtTime(muted?0:1,ac.currentTime,.02);show();keep();$('mute').blur()};
 for(const n in VOLUME){const r=$('v-'+n),out=$('o-'+n);const put=()=>{out.textContent=VOLUME[n]+'%'};r.value=VOLUME[n];put();
  r.oninput=()=>{audio();VOLUME[n]=+r.value;put();if(mix)mix.slide[n].gain.setTargetAtTime(loud(n),ac.currentTime,.03);keep()};
  // let go of a slider and you hear an example at the new level
  r.onchange=()=>{if(!ac)return;if(n==='voices')voices.sample();else if(n==='effects')effects.sample();else engine.sample()}}
 show()}

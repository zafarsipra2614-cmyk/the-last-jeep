// Engine, wind and heartbeat sound
// sound: engine, wind and a heartbeat that speeds up near the edge
let drone,engLow,engGain,ac,eng,wind,vol,muted=false,beat=0;
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();vol=ac.createGain();vol.gain.value=muted?0:1;vol.connect(ac.destination);
 const lp=ac.createBiquadFilter();lp.frequency.value=260;const eg=ac.createGain();eg.gain.value=.09;eng=ac.createOscillator();eng.type='sawtooth';eng.connect(lp);lp.connect(eg);eg.connect(vol);eng.start();engLow=lp;engGain=eg;
 const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const src=ac.createBufferSource();src.buffer=buf;src.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;wind=ac.createGain();wind.gain.value=.03;src.connect(f);f.connect(wind);wind.connect(vol);src.start();
 // a low uneasy drone: two notes almost in tune, swelling near the edge
 drone=ac.createGain();drone.gain.value=0;drone.connect(vol);for(const h of[46.2,48.9,69.5]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=h;g.gain.value=.5;o.connect(g);g.connect(drone);o.start()}}
// a stone knocked off the lip
function clatter(a){if(!ac||muted)return;const t=ac.currentTime;for(let i=0;i<3;i++){const o=ac.createOscillator(),g=ac.createGain(),q=t+i*(.07+Math.random()*.12);o.type='square';o.frequency.setValueAtTime(700+Math.random()*1500,q);o.frequency.exponentialRampToValueAtTime(180,q+.03);g.gain.setValueAtTime(a/(i+1)*.5,q);g.gain.exponentialRampToValueAtTime(.0005,q+.045);o.connect(g);g.connect(vol);o.start(q);o.stop(q+.05)}}
function thump(a){for(const dl of[0,.17]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+dl;o.frequency.setValueAtTime(85,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(vol);o.start(t);o.stop(t+.16)}}
$('snd').onclick=()=>{muted=!muted;$('snd').textContent=muted?'Sound off':'Sound on';if(vol)vol.gain.value=muted?0:1;$('snd').blur()};
// ---------- the fall ----------
// one short burst of noise is shared by every crash sound
const sound=(()=>{let bus,hiss,grindG,grindF,voices=[];const ok=()=>ac&&!muted;
 const setup=()=>{if(hiss||!ac)return!!hiss;bus=ac.createDynamicsCompressor();bus.threshold.value=-14;bus.ratio.value=14;bus.attack.value=.001;bus.release.value=.12;bus.connect(vol);hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // scraping metal: noise through two narrow, wandering filters, with a rough flutter
  const s=ac.createBufferSource();s.buffer=hiss;s.loop=true;s.playbackRate.value=.8;grindG=ac.createGain();grindG.gain.value=0;grindG.connect(bus);
  grindF=[1150,2700].map((f,i)=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=7;const g=ac.createGain();g.gain.value=i?.8:1.5;s.connect(b);b.connect(g);g.connect(grindG);return b});
  const lo=ac.createOscillator(),lg=ac.createGain();lo.type='sawtooth';lo.frequency.value=23;lg.gain.value=330;lo.connect(lg);lg.connect(grindF[0].frequency);lo.start();s.start();return true};
 const burst=(a,len,type,f0,f1,Q=.8,delay=0)=>{const t=ac.currentTime+delay,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;b.type=type;b.Q.value=Q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0006,t+len);s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*.4);s.stop(t+len+.02)};
 const ring=(f,a,len,delay=0)=>{const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.93,t+len);g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.02)};
 return{crunch(k){if(!ok()||!setup())return;burst(.58*k,.16+k*.35,'lowpass',900+k*1500,90);burst(.35*k,.09+k*.15,'bandpass',2600,700,1.5,.012);const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(105,t);o.frequency.exponentialRampToValueAtTime(34,t+.3);g.gain.setValueAtTime(.55*k,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.36);for(const f of[213,367,551,923])ring(f*(.9+Math.random()*.2),.11*k,.25+Math.random()*.5,.01)},
  clank(k){if(!ok()||!setup())return;ring(400+Math.random()*900,.3*k,.22);ring(1300+Math.random()*900,.16*k,.14);burst(.5*k,.06,'bandpass',1800,600,1)},
  glass(k){if(!ok()||!setup())return;burst(.5*k,.22,'highpass',3200,6500);for(let i=0;i<12;i++)ring(2300+Math.random()*4200,.075*k,.08+Math.random()*.22,Math.random()*.45)},
  grind(k){if(!ac||!setup())return;grindG.gain.setTargetAtTime(k*.55,ac.currentTime,.04);if(k)grindF[1].frequency.setTargetAtTime(2200+Math.random()*1300,ac.currentTime,.05)},
  // passengers: three voices built from a buzzing note and the two strongest tones of an open 'aah'
  shouts(on){if(!on){for(const g of voices)g.gain.setTargetAtTime(0,ac?ac.currentTime:0,.05);voices=[];return}if(!ok()||!setup())return;
   for(const[f,d]of[[196,0],[262,.13],[154,.3]]){const t=ac.currentTime+d,o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.55,t+.3);o.frequency.linearRampToValueAtTime(f*1.1,t+2.6);l.frequency.value=6+Math.random()*2;lg.gain.value=f*.035;l.connect(lg);lg.connect(o.frequency);
    for(const[c,q,a]of[[800,6,1],[1250,8,.6],[2700,9,.2]]){const b=ac.createBiquadFilter(),e=ac.createGain();b.type='bandpass';b.frequency.value=c*(f>240?1.13:1);b.Q.value=q;e.gain.value=a;o.connect(b);b.connect(e);e.connect(g)}
    g.gain.setValueAtTime(0,ac.currentTime);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.09);g.gain.linearRampToValueAtTime(.11,t+1.5);g.gain.linearRampToValueAtTime(0,t+2.7);const out=ac.createGain();g.connect(out);out.connect(bus);o.start(t);l.start(t);o.stop(t+2.8);l.stop(t+2.8);voices.push(out)}},
  silence(){this.shouts(false);if(grindG)grindG.gain.setTargetAtTime(0,ac.currentTime,.03)}}})();
// engine and wind while falling: the engine races, then dies at the first heavy hit; after the last one, silence
function crashSound(){const quiet=crash.phase==='rest'||crash.phase==='fade',dead=quiet||crash.hits>1;if(!dead){eng.frequency.value=150;engLow.frequency.value=480}engGain.gain.value=dead?0:.1;wind.gain.value=quiet?.004:Math.min(.32,.04+crash.vel.length()*.012)}

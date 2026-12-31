// Sound: one mixer with separate engine, effects and voice channels. The engine itself is in engine.js.
// Sounds only read the game state, they never change it.
let ac,vol,mix,muted=false;
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
 // nothing can clip: a limiter holds the peaks, then a soft curve that never goes past full scale catches the rest
 const clip=ac.createWaveShaper(),n=2049;clip.curve=Float32Array.from({length:n},(_,i)=>{const x=i/(n-1)*2-1,a=Math.abs(x);return Math.sign(x)*(a<.7?a:.7+.25*Math.tanh((a-.7)/.25))});clip.connect(ac.destination);
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=16;lim.attack.value=.002;lim.release.value=.18;lim.connect(clip);
 vol=gain(muted?0:1,lim);mix={engine:gain(1,vol),effects:gain(1,vol),voices:gain(1,vol)};leaves.start()}
// no engine noise from a tab nobody is looking at
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
$('snd').onclick=()=>{muted=!muted;$('snd').textContent=muted?'Sound off':'Sound on';if(vol)vol.gain.setTargetAtTime(muted?0:1,ac.currentTime,.02);$('snd').blur()};
// Dry bushes stirring beside the road: thousands of tiny leaf ticks that come in gusts, with real quiet in between
const leaves=(()=>{let g;return{start(){const sr=22050,N=sr*11,d=new Float32Array(N),env=t=>{const w=k=>Math.sin(t/11*Math.PI*2*k+k*k);return Math.max(0,w(2)*.5+w(3)*.35+w(7)*.3)**1.6};
  for(let k=0;k<5200;k++){const t=Math.random()*11,e=env(t);if(Math.random()>e+.02)continue;const f=2100+Math.random()**2*4300,q=1/(sr*(.0012+Math.random()*.004)),r=Math.exp(-q),a=2*r*Math.cos(2*Math.PI*f/sr),b=r*r,amp=(.15+Math.random()**3)*(.3+e)*.16;let y1=0,y2=0;
   for(let i=0,j=t*sr|0;i<sr*.03;i++,j=j+1===N?0:j+1){const y=(i<26?(Math.random()*2-1)*amp:0)+a*y1-b*y2;y2=y1;y1=y;d[j]+=y}}
  const buf=ac.createBuffer(1,N,sr);buf.copyToChannel(d,0);const s=ac.createBufferSource();s.buffer=buf;s.loop=true;g=ac.createGain();g.gain.value=0;s.connect(g);g.connect(mix.effects);s.start()},
 set(k){if(g)g.gain.setTargetAtTime(k,ac.currentTime,.4)}}})();
// ---------- the fall ----------
// one short burst of noise is shared by every crash sound
const sound=(()=>{let bus,hiss,grindG,grindF,voices=[];const ok=()=>ac&&!muted;
 const setup=()=>{if(hiss||!ac)return!!hiss;bus=ac.createDynamicsCompressor();bus.threshold.value=-14;bus.ratio.value=14;bus.attack.value=.001;bus.release.value=.12;bus.connect(mix.effects);hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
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

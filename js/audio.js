// Engine, wind and heartbeat sound
// sound: engine, wind and a heartbeat that speeds up near the edge
let ac,eng,wind,vol,muted=false,beat=0;
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();vol=ac.createGain();vol.gain.value=muted?0:1;vol.connect(ac.destination);
 const lp=ac.createBiquadFilter();lp.frequency.value=260;const eg=ac.createGain();eg.gain.value=.09;eng=ac.createOscillator();eng.type='sawtooth';eng.connect(lp);lp.connect(eg);eg.connect(vol);eng.start();
 const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const src=ac.createBufferSource();src.buffer=buf;src.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;wind=ac.createGain();wind.gain.value=.03;src.connect(f);f.connect(wind);wind.connect(vol);src.start()}
function thump(a){for(const dl of[0,.17]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+dl;o.frequency.setValueAtTime(85,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(vol);o.start(t);o.stop(t+.16)}}
$('snd').onclick=()=>{muted=!muted;$('snd').textContent=muted?'Sound off':'Sound on';if(vol)vol.gain.value=muted?0:1;$('snd').blur()};

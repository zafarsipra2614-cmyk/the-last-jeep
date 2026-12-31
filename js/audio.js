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

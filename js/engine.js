// The engine sound: a real diesel (js/diesel.js). Three pieces of one recording: starting, running (a loop), and switching off.
// The loop is played faster as the engine works harder. Whether the engine is on is decided in game.js (motor); this only plays it.
const engine=(()=>{const FADE=.4,SPARE=.1,LOOP=5.4; // the loop is 5.4 s of the recording; its last 0.4 s is faded into its first
 const buf={};let out,cab,boom,body,loopS=null,playing=null,load=0,turn=0,inside=0,clock=0,was='off';
 // join the ends of the loop: the end fades out under the start as it fades in, so there is no click and no dip
 function join(b){const sr=b.sampleRate,f=Math.round(FADE*sr),n=Math.round(LOOP*sr)-f,a=Math.round(SPARE*sr),d=b.getChannelData(0),o=ac.createBuffer(1,n,sr),x=o.getChannelData(0);
  for(let i=0;i<n;i++)x[i]=d[a+i];for(let i=0;i<f;i++){const k=i/f*Math.PI/2;x[i]=d[a+i]*Math.sin(k)+d[a+n+i]*Math.cos(k)}return o}
 function build(){body=ac.createGain();body.gain.value=0;out=ac.createGain();
  // the cab: windows and floor take the edge off, and the low notes boom
  cab=ac.createBiquadFilter();cab.type='lowpass';cab.frequency.value=9000;cab.Q.value=.4;boom=ac.createBiquadFilter();boom.type='peaking';boom.frequency.value=125;boom.Q.value=.9;boom.gain.value=0;
  body.connect(out);out.connect(boom);boom.connect(cab);cab.connect(mix.engine);
  for(const n of['start','loop','stop'])decode('engine_'+n).then(b=>{buf[n]=n==='loop'?join(b):b;if(n==='loop'){loopS=ac.createBufferSource();loopS.buffer=buf.loop;loopS.loop=true;loopS.connect(body);loopS.start()}}).catch(()=>{})}
 const set=(p,v,t=.05)=>p.setTargetAtTime(v,ac.currentTime,t);
 const hush=(t=.05)=>{if(playing){playing.g.gain.cancelScheduledValues(ac.currentTime);set(playing.g.gain,0,t);playing.s.stop(ac.currentTime+t*6);playing=null}};
 // a clip that plays once, with its last moment faded so it runs into what follows
 function once(n,level){hush();const b=buf[n];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime,end=t+b.duration;s.buffer=b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.01);g.gain.setValueAtTime(level,end-.25);g.gain.linearRampToValueAtTime(0,end);s.connect(g);g.connect(out);s.start(t);const p=playing={s,g};s.onended=()=>{if(playing===p)playing=null}}
 const LEVEL=2.5; // the recording is quiet; the limiter in audio.js catches the peaks
 return{sample(){if(!out)build();if(was==='off')once('start',LEVEL*.7)},get load(){return load},get rate(){return loopS?loopS.playbackRate.value:0},
  update(dt){if(!out)build();clock+=dt;const falling=!!fall&&!knocked,dead=falling&&(crash.hits>1||crash.phase==='rest'||crash.phase==='fade'),now=state==='drive'&&!dead?motor:'off';
   if(now!==was){if(now==='starting')once('start',LEVEL*.7);else if(now==='on'){if(key.G||key.V)hush(.22) /* the start-up fades under the loop */}else if(now==='stopping'){set(body.gain,0,.03);once('stop',LEVEL)}else if(now==='off'){if(was!=='stopping')hush(dead?.04:.15);set(body.gain,0,dead?.04:.15)}was=now}
   // open air or cab, and further away in the wide shot of a fall
   inside+=((view==='driver'&&!fall?1:0)-inside)*(1-Math.exp(-dt*6));const hood=view==='hood'&&!fall;set(cab.frequency,inside>.01?9000*Math.pow(.11,inside):hood?11000:8000);set(boom.gain,inside*6+load*1.5);
   const seen=falling?crash.pos:me.position;set(out.gain,(fall?1/(1+cam.position.distanceTo(seen)/12):hood?1:.9)*(1+inside*.25));
   // the running loop comes up under the end of the start-up
   if(now==='starting'){turn=RPM.idle;load=0;if(loopS)loopS.playbackRate.value=1;set(body.gain,motorT<.3?LEVEL:0,.08);return}
   if(now!=='on'||!loopS)return;
   // how hard it is pulling: throttle and the climb
   const gas=!fall&&!key.B&&!!(key.G||key.V)&&!slowing(),climb=Math.sin(at(S).g)*(v<-.1?-1:1),want=falling?0:gas?Math.max(.4,Math.min(1,.6+climb*2)):0;
   load+=(want-load)*(1-Math.exp(-dt*(want>load?6:4)));turn+=((falling?3300:rpm)-turn)*(1-Math.exp(-dt*9));
   // pitch: engine speed first, then a little for road speed and for the throttle
   const spin=Math.max(0,Math.min(1,(turn-RPM.idle)/(RPM.red-RPM.idle))),rate=1+.62*spin+.12*Math.min(1,Math.abs(v)/10)+.08*load;
   set(loopS.playbackRate,rate*(1+noise(clock*.9,3)*.008),.04);set(body.gain,LEVEL*(.85+.2*load+.2*spin),.06)}}})();

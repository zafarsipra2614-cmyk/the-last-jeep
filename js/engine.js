// The diesel: an old four-cylinder. Loops at four engine speeds, each recorded twice in spirit: pulling hard, and coasting.
// They are crossfaded by engine speed and by load. Until real recordings exist, every loop is built here, one combustion at a time,
// with small differences between cylinders. A recording takes over when SOUNDS has an entry with the same name (see AUDIO_FILES.md).
const TURBO=false; // this jeep has none, so there is no whistle
const LOOPS=[['idle',800,26],['low',1350,34],['mid',2200,46],['high',3500,60]]; // name, engine speed, engine cycles in the loop
const engine=(()=>{const SR=24000,TAU=Math.PI*2,data={},SOUNDS=window.SOUNDS||{};
 // ---------- building the placeholder sounds ----------
 // strike a resonance: a short push into a ringing filter. The end of a loop wraps to its start, so there is no seam
 function ring(d,at,f,decay,amp,push,noisy){const N=d.length,r=Math.exp(-1/(SR*decay)),a=2*r*Math.cos(TAU*f/SR),b=r*r,n=Math.min(N,push+SR*decay*6|0),k=amp*Math.sin(TAU*f/SR)*(noisy?1:2.2/push);let y1=0,y2=0,j=((at|0)%N+N)%N;
  for(let i=0;i<n;i++){const y=(i<push?(noisy?Math.random()*2-1:Math.sin(Math.PI*i/push))*k:0)+a*y1-b*y2;y2=y1;y1=y;d[j]+=y;if(++j===N)j=0}}
 const CYL=[1,.84,.95,.88],LATE=[0,.012,-.008,.016],vary=k=>1+(Math.random()*2-1)*k;
 // one combustion. body = exhaust thump, knock = the hard metallic rattle of injection
 function fire(d,t,rpm,cyl,{thump,bark,knock,gap}){const v=CYL[cyl]*vary(.09),at=t*SR,push=Math.max(40,Math.min(210,gap*SR*.32))|0;
  ring(d,at,58*vary(.03),.05,thump*v,push);ring(d,at,104*vary(.03),.036,thump*.95*v,push*.8|0);ring(d,at,171*vary(.02),.024,(thump*.55+bark*.3)*v,push*.6|0);
  ring(d,at,286*vary(.02),.015,(thump*.24+bark*.75)*v,Math.min(push*.45,34)|0);ring(d,at,455*vary(.03),.009,bark*.85*v,Math.min(push*.3,24)|0);
  if(knock){const k=knock*v*vary(.3),q=at-SR*.0011;ring(d,q,1240*vary(.02),.0042,k*.8,22,1);ring(d,q,2080*vary(.03),.0031,k*.7,18,1);ring(d,q,3350*vary(.03),.0021,k*.42,14,1);ring(d,q,640,.006,k*.55,26,1)}}
 const tappet=(d,t,a)=>{ring(d,t*SR,2650*vary(.08),.0016,a*vary(.5),10,1);ring(d,t*SR,980*vary(.05),.003,a*.5*vary(.4),12,1)};
 // breath and gear rush, pulsing with each firing; run twice round so the join is smooth
 function breath(d,rpm,amp,cut){const N=d.length,n=Float32Array.from({length:N},()=>Math.random()*2-1),k=1-Math.exp(-TAU*cut/SR),w=TAU*rpm/30/SR;let a=0,b=0,c=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=k*(n[i]-a);b+=k*(a-b);c+=.012*(b-c);if(p)d[i]+=(b-c)*amp*(.45+.55*Math.max(0,Math.sin(w*i)))}}
 function finish(d,drive,level){let dc=0,s=0;for(const x of d)dc+=x;dc/=d.length;for(let i=0;i<d.length;i++){d[i]-=dc;s+=d[i]*d[i]}const g=drive/Math.sqrt(s/d.length);s=0;for(let i=0;i<d.length;i++){const x=d[i]*g;d[i]=Math.tanh(x*.42+.10*x*x*Math.exp(-x*x*.3));s+=d[i]*d[i]}const q=level/Math.sqrt(s/d.length);for(let i=0;i<d.length;i++)d[i]=Math.max(-1,Math.min(1,d[i]*q));return d}
 function loop([name,rpm,cycles],load){const cyc=120/rpm,d=new Float32Array(Math.round(cyc*cycles*SR)),gap=cyc/4,idle=name==='idle',hi=ease(900,3500,rpm);
  // each cylinder's strength also wanders slowly, a little lumpier at idle
  for(let c=0;c<cycles;c++)for(let k=0;k<4;k++){const t=(c+(k+LATE[k]*(idle?1.6:1)+(Math.random()-.5)*(idle?.05:.022))/4)*cyc,lump=1+(idle?.2:.08)*Math.sin(TAU*(c*3/cycles+k*.31));
   fire(d,t,rpm,k,load?{thump:1.3*lump,bark:.62+hi*.85,knock:.5-hi*.15,gap}:idle?{thump:.62*lump,bark:.5,knock:.95,gap}:{thump:.42*lump,bark:.27+hi*.2,knock:.07,gap});
   tappet(d,t+gap*.37,(idle?.12:.09)+hi*.08);tappet(d,t+gap*.71,(idle?.09:.07)+hi*.08)}
  breath(d,rpm,load?.35+hi*.75:.22+hi*.5,load?900+hi*1300:520+hi*650);return finish(d,load?2.5:idle?1.7:1.25,load?.2:.15)}
 // starter motor turning the engine over, two or three coughs, then it catches
 function crank(){const d=new Float32Array(SR*1.75);let ph=0,ph2=0;for(let i=0;i<SR*.98;i++){const t=i/SR,turn=Math.pow(Math.abs(Math.sin(Math.PI*t*7.4)),1.4),up=Math.min(1,t*9)*Math.min(1,(.98-t)*14),f=(205-turn*48)*(1+.1*Math.min(1,t));ph+=TAU*f/SR;ph2+=TAU*f*5.02/SR;d[i]+=up*(.16*(2*((ph/TAU)%1)-1)*(.55+.45*turn)+.045*Math.sin(ph2)*(1-turn*.6)+(Math.random()*2-1)*.035*turn)}
  ring(d,0,900,.006,.7,30,1);ring(d,60,320,.02,.5,40,1);for(let t=.05,k=0;t<.95;t+=1/7.4,k++)ring(d,t*SR,74,.05,.4,190);
  for(const[t,a]of[[.52,.5],[.66,.35],[.79,.8],[.88,.6]])fire(d,t,300,0,{thump:a,bark:a*1.6,knock:a*.8,gap:.05});
  for(let t=.95,k=0,r=430;t<1.7;k++){r+=(1150-r)*.13;const gap=30/r;fire(d,t,r,k%4,{thump:.85,bark:.7,knock:.9,gap});t+=gap*vary(.05)}
  for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*.55)*.62*Math.min(1,(d.length-i)/(SR*.3));return d}
 // fuel cut: the firings weaken, the gaps grow, the body rocks on its mounts, and the last turn kicks back
 function shut(){const d=new Float32Array(SR*1.7);for(let t=0,k=0,r=720;r>95&&t<1.4;k++){const p=(720-r)/625,gap=30/r;fire(d,t,r,k%4,{thump:.8*(1-p*.35),bark:.75-p*.2,knock:p<.25?.6:.05,gap});ring(d,t*SR,31,.07,.4*p,420);tappet(d,t+gap*.5,.25);t+=gap;r*=.90}
  ring(d,1.38*SR,46,.09,.8,300);ring(d,1.38*SR,260,.03,.9,60,1);ring(d,1.5*SR,38,.07,.5,300);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*.7)*.55*Math.min(1,(d.length-i)/(SR*.2));return d}
 // build one sound at a time after the game has loaded, so nothing freezes
 const jobs=[];for(const L of LOOPS){jobs.push([L[0]+(L[0]==='idle'?'':'_coast'),()=>loop(L,0)]);jobs.push([L[0]+'_load',()=>loop(L,1)])}jobs.push(['start',crank],['stop',shut]);
 const work=()=>{const j=jobs.shift();if(!j)return false;data[j[0]]=j[1]();return true};const later=()=>{if(work())setTimeout(later,30)};setTimeout(later,60);
 // ---------- playing ----------
 let on=false,out,cab,boom,layers=null,body,shake,shakeG,load=0,turn=800,rise=0,strain=0,inside=0,whistle,clock=0;const buffers={};
 const buffer=n=>{if(buffers[n])return buffers[n];while(!data[n]&&work());const b=ac.createBuffer(1,data[n].length,SR);b.copyToChannel(data[n],0);return buffers[n]=b};
 function build(){out=ac.createGain();out.gain.value=0;body=ac.createGain();
  // the cab: windows and floor take the edge off, and the low notes boom
  cab=ac.createBiquadFilter();cab.type='lowpass';cab.frequency.value=9000;cab.Q.value=.4;boom=ac.createBiquadFilter();boom.type='peaking';boom.frequency.value=125;boom.Q.value=.9;boom.gain.value=0;
  body.connect(out);out.connect(boom);boom.connect(cab);cab.connect(mix.engine);
  // slow heavy shudder, only heard when the engine is close to stalling
  shake=ac.createOscillator();shake.frequency.value=8.5;shakeG=ac.createGain();shakeG.gain.value=0;shake.connect(shakeG);shakeG.connect(body.gain);shake.start();
  layers=[];for(const[name,rpm]of LOOPS)for(const pull of[0,1]){const key=pull?name+'_load':name==='idle'?'idle':name+'_coast',s=ac.createBufferSource(),g=ac.createGain();s.buffer=buffer(key);s.loop=true;g.gain.value=0;s.connect(g);g.connect(body);s.start(0,Math.random()*s.buffer.duration);layers.push({rpm,pull,s,g,own:rpm,seed:layers.length*17})}
  if(TURBO){const o=ac.createOscillator(),g=ac.createGain();g.gain.value=0;o.connect(g);g.connect(body);o.start();whistle={o,g}}
  // recordings, when there are any: {name:{src:'data:…', rpm:1400}}
  for(const n in SOUNDS){const i=LOOPS.findIndex(L=>n===L[0]||n===L[0]+'_coast'||n===L[0]+'_load');fetch(SOUNDS[n].src).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{buffers[n]=b;if(i<0)return;const l=layers[i*2+ +n.endsWith('_load')];l.s.stop();const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(l.g);s.start();l.s=s;l.own=SOUNDS[n].rpm||l.rpm}).catch(()=>{})}}
 const once=(name,level,skip=0)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buffer(name);g.gain.value=level;s.connect(g);g.connect(boom);s.start(0,skip)};
 const set=(p,v,t=.05)=>p.setTargetAtTime(v,ac.currentTime,t);
 return{get load(){return load},get strain(){return strain},get on(){return on},
  update(dt){if(!layers)build();clock+=dt;
   const falling=!!fall,run=state==='drive'&&!(falling&&(crash.hits>1||crash.phase==='rest'||crash.phase==='fade'));
   if(run!==on){on=run;if(on){once('start',.8);rise=-.95;turn=900;out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(0,ac.currentTime,.02)}else if(state!=='menu'){once('stop',falling?.55:.9);set(out.gain,0,.05)}}
   if(!on)return;rise+=dt;
   // how hard it is pulling: throttle, the climb, and how far the engine still has to spin up
   const live=!falling,gas=live&&!key.B&&!!(key.G||key.V)&&!slowing(),way=v<-.1?-1:1,climb=Math.sin(at(S).g)*way,both=live&&key.B&&key.G;
   const want=falling?0:gas?Math.max(.35,Math.min(1,.55+climb*3+Math.max(0,3-Math.abs(v))*.1)):both?.8:0;load+=(want-load)*(1-Math.exp(-dt*(want>load?7:5)));
   // labouring: throttle on but the wheels hardly turn. Sound only, the engine never really stalls
   const lug=(gas&&Math.abs(v)<1.5?Math.min(1,.35+Math.max(0,climb)*4)*(1-Math.abs(v)/1.5):0)+(both&&Math.abs(v)<1?.9:0);strain+=(Math.min(1,lug)-strain)*(1-Math.exp(-dt*(lug>strain?3:6)));
   const flare=rise<1.2?Math.max(0,1-rise/1.2)*350:0,aim=falling?3300:rpm+flare;turn+=(aim*(1-strain*.3)-turn)*(1-Math.exp(-dt*9));
   // never quite steady: it hunts slowly at idle and flutters a little everywhere
   const calm=ease(2200,800,turn),r=turn*(1+(noise(clock*.9,3)*.022*calm+noise(clock*5.3,9)*.006)),pos=Math.log(Math.max(700,r));
   for(const l of layers){const i=LOOPS.findIndex(L=>L[1]===l.rpm),a=Math.log(l.rpm),lo=i?Math.log(LOOPS[i-1][1]):-9,hi=i<3?Math.log(LOOPS[i+1][1]):99,near=pos<a?Math.max(0,1-(a-pos)/(a-lo)):Math.max(0,1-(pos-a)/(hi-a));
    set(l.g.gain,Math.sin(near*Math.PI/2)*Math.sqrt(l.pull?load:1-load)*(1+.09*noise(clock*1.7,l.seed)),.035);set(l.s.playbackRate,r/l.own,.03)}
   set(shakeG.gain,strain*.42,.08);shake.frequency.value=7+turn/260;
   // open air or cab, and further away in the wide shot of a fall
   inside+=((view==='driver'&&!falling?1:0)-inside)*(1-Math.exp(-dt*6));const hood=view==='hood'&&!falling;
   set(cab.frequency,inside>.01?9000*Math.pow(.072,inside):hood?11000:7500);set(boom.gain,inside*7+strain*3+load*1.5);
   const far=falling?1/(1+cam.position.distanceTo(crash.pos)/9):hood?1:.85;
   set(out.gain,rise<0?0:Math.min(1,rise*3)*(.62+.33*load+.28*ease(900,3600,turn))*far*(1+inside*.25),.05);
   if(whistle){set(whistle.o.frequency,2500+turn*1.6);set(whistle.g.gain,load*ease(1500,3000,turn)*.03)}}}})();

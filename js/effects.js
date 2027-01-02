// Every sound that is not the engine or a voice: tyres, stones, brakes, creaks, bushes, horn and the crash.
// Placeholders are built here in small pieces after the game has loaded; a recording of the same name in SOUNDS replaces one.
const effects=(()=>{const SR=24000,TAU=Math.PI*2,R=Math.random,data={},buf={},rnd=(a,b)=>a+R()*(b-a);
 // a struck resonance: noise or a click pushed into a ringing filter. In a loop it wraps round, so there is no seam
 function ring(d,t,f,decay,amp,push=20,wrap=false){const N=d.length,r=Math.exp(-1/(SR*decay)),a=2*r*Math.cos(TAU*f/SR),b=r*r,k=amp*Math.sin(TAU*f/SR),n=push+SR*decay*6|0;let y1=0,y2=0,j=t*SR|0;for(let i=0;i<n;i++,j++){if(j>=N){if(!wrap)break;j-=N}const y=(i<push?(R()*2-1)*k:0)+a*y1-b*y2;y2=y1;y1=y;d[j]+=y}}
 // a dry crack: a very short burst of dull noise. It must not ring: many small ringing tones together sound like water
 function crack(d,t,cut,len,amp,wrap=false){const N=d.length,k=1-Math.exp(-TAU*cut/SR),h=1-Math.exp(-TAU*cut*.22/SR),n=SR*len*5|0,up=SR*.0004;let a=0,b=0,c=0,j=t*SR|0;for(let i=0;i<n;i++,j++){if(j>=N){if(!wrap)break;j-=N}a+=k*(R()*2-1-a);b+=k*(a-b);c+=h*(b-c);d[j]+=(b-c)*amp*Math.min(1,i/up)*Math.exp(-i/(SR*len))}}
 // one stone giving way under a tyre: a dull knock, then a few uneven cracks as it grinds and settles
 function crunch(d,t,size,wrap){crack(d,t,rnd(260,420),.007+size*.008,size*1.5,wrap);const n=2+R()*5|0;let u=t;for(let i=0;i<n;i++){crack(d,u,rnd(1300,3000)*(1.15-size*.4),rnd(.0012,.005),size*rnd(.7,2),wrap);u+=rnd(.004,.02)}}
 // a big rock: a deep, heavy blow with a thick stony crack on top, then some of it crumbling
 function boulder(d,t,size,wrap){crack(d,t,rnd(120,175),.03+size*.025,size*3.4,wrap);crack(d,t,rnd(330,520),.014+size*.012,size*3,wrap);crack(d,t,rnd(900,1500),.005,size*1.7,wrap);const n=3+R()*5|0;let u=t+.01;for(let i=0;i<n;i++){crack(d,u,rnd(450,1300),rnd(.003,.011),size*rnd(.4,1.3),wrap);u+=rnd(.01,.045)}}
 // coloured noise between two frequencies. twice round for a loop, so the join is smooth
 function wash(d,lo,hi,amp,env,wrap=true){const N=d.length,n=Float32Array.from({length:N},()=>R()*2-1),h=1-Math.exp(-TAU*hi/SR),l=1-Math.exp(-TAU*lo/SR);let a=0,b=0,c=0;for(let p=wrap?0:1;p<2;p++)for(let i=0;i<N;i++){a+=h*(n[i]-a);b+=h*(a-b);c+=l*(b-c);if(p)d[i]+=(b-c)*amp*env(i/N,i/SR)}}
 const level=(d,peak,soft=1)=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*soft)/Math.tanh(soft)*peak;return d},sec=s=>new Float32Array(SR*s|0);
 // slow swells that repeat exactly once per loop
 const swell=(...k)=>{const p=k.map(()=>R()*TAU);return u=>{let s=0;k.forEach((n,i)=>s+=Math.sin(u*TAU*n+p[i]));return Math.max(0,Math.min(1,.5+.5*s/Math.sqrt(k.length)))}};
 const JOBS={
  // stones rolling and cracking under the tyres: separate crunches when slow, a dense rush when fast
  gravel_slow(){const d=sec(6),e=swell(3,7,11);for(let t=0;t<6;t+=rnd(.02,.11)*(1.5-e(t/6)))crunch(d,t%6,.18+.82*R()**2.5,true);wash(d,35,130,.25,u=>.3+.5*e(u));return level(d,.85,1.5)},
  gravel_fast(){const d=sec(5),e=swell(5,9,13);for(let t=0;t<5;t+=rnd(.008,.034))crunch(d,t%5,(.15+.85*R()**3)*(.6+.4*e(t/5)),true);wash(d,35,150,.45,u=>.5+.5*e(u));return level(d,.8,1.7)},
  // at the edge: big stones shifting and grinding under the wheel
  gravel_edge(){const d=sec(6),e=swell(2,5,9);for(let t=0;t<6;t+=rnd(.09,.3)*(1.4-.8*e(t/6)))boulder(d,t%6,.25+.75*R()**2,true);for(let t=0;t<6;t+=rnd(.03,.12))crunch(d,t%6,.12+.3*R(),true);return level(d,.9,1.6)},
  // rubber and lining rubbing, heard whenever the brakes work
  brake_rub(){const d=sec(3),e=swell(4,7,10);wash(d,350,1100,1,(u)=>.45+.55*e(u));return level(d,.6)},
  // hot brakes: a few close notes that beat against each other and waver
  brake_squeal(){const d=sec(4),p=[0,0,0],w=swell(3,5),e=swell(6,11);for(let i=0;i<d.length;i++){const u=i/d.length,s=Math.sin(TAU*u*24)*.004+Math.sin(TAU*u*9)*.006;let x=0;[[1180,1],[1187.5,.8],[2362,.28]].forEach(([f,a],k)=>{p[k]+=TAU*f*(1+s)/SR;x+=Math.sin(p[k]+.7*Math.sin(p[k]))*a});d[i]=x*(.45+.55*e(u))*(.7+.3*w(u))}
   // bend the ends into each other so the loop does not click
   const n=SR*.08|0;for(let i=0;i<n;i++){const k=i/n,j=d.length-n+i;d[j]=d[j]*Math.cos(k*Math.PI/2)+d[i]*Math.sin(k*Math.PI/2)}return level(d.slice(n),.5)},
  // a two-note truck horn
  horn(){const d=sec(1.6),L=1.05;[[392,1],[494,.9],[395,.5]].forEach(([f,a])=>{for(let h=1;h<13;h++){const g=a/Math.pow(h,.75)/(1+((h*f-1500)/1500)**2),o=R()*TAU;const w=TAU*f*h/SR,c=2*Math.cos(w);let y1=Math.sin(o-w),y2=Math.sin(o-2*w);for(let i=0;i<d.length;i++){const y=c*y1-y2;y2=y1;y1=y;d[i]+=y*g}}});for(let i=0;i<d.length;i++){const t=i/SR;d[i]*=Math.min(1,t*45)*(t>L?Math.exp(-(t-L)*22):1)}return level(d,.8,1.4)},
  // metal dragged over rock: rough catches of a few body resonances
  metal_scrape(){const d=sec(3),e=swell(5,8,13);for(let t=0;t<3;t+=rnd(.004,.016)){const a=(.2+R()**2)*(.3+.7*e(t/3));ring(d,t,rnd(300,340),.01,a*.9,60,true);ring(d,t,rnd(690,780),.008,a*.8,40,true);ring(d,t,rnd(1400,1700),.004,a*.5,30,true)}wash(d,200,1500,.8,u=>.3+.7*e(u));return level(d,.8,1.8)}};
 // several versions of each short sound, so none repeats straight away
 const SHOTS={
  // a stone on the underside: a dry knock on thick metal, with no ring
  stone_ping:[6,()=>{const d=sec(.16),z=rnd(.7,1);crack(d,0,rnd(1500,2300),.0016,1.1*z);crack(d,0,rnd(420,700),.007,2.2*z);crack(d,.001,rnd(170,260),.016,2.6*z);if(R()<.5)crack(d,rnd(.03,.07),rnd(500,900),.004,.8*z);return level(d,.75,1.3)}],
  // a piece of the road edge breaking off: it cracks loose, then knocks its way down the cliff, further and further away
  rock_fall:[5,()=>{const d=sec(2.6);boulder(d,0,1);boulder(d,rnd(.05,.12),.6);let t=rnd(.32,.5),k=.75;while(t<2.2&&k>.06){boulder(d,t,k);if(R()<.6)crunch(d,t+rnd(.03,.09),k*.5);t+=rnd(.16,.42);k*=rnd(.55,.8)}return level(d,.92,1.8)}],
  // a branch brushing past: a short, dry, papery rustle, now and then
  bushes_rustle:[4,()=>{const L=rnd(.5,1.1),d=sec(L+.1);for(let k=0;k<170;k++){const t=R()*L,e=Math.sin(Math.PI*t/L)**1.5;crack(d,t,rnd(1800,3600),rnd(.0008,.003),e*(.2+R()**3))}return level(d,.5)}],
  // the frame giving a low wooden groan as it twists
  chassis_creak:[5,()=>{const L=rnd(.3,.6),d=sec(L+.1),f0=rnd(20,30),f1=rnd(32,48);for(let t=.01;t<L;){const u=t/L,k=Math.sin(Math.PI*u)*rnd(.6,1);crack(d,t,rnd(230,290),.009,k*2);crack(d,t,rnd(600,800),.003,k*.6);t+=1/((f0+(f1-f0)*u)*rnd(.93,1.07))}return level(d,.6)}],
  // the wooden bridge. A plank knocking as a wheel rolls over it, the logs groaning, and a plank snapping
  plank_knock:[6,()=>{const d=sec(.22);crack(d,0,rnd(150,230),.022,2.6);crack(d,.002,rnd(420,640),.007,1.5);if(R()<.6)crack(d,rnd(.03,.07),rnd(200,320),.014,1);return level(d,.7,1.3)}],
  wood_creak:[5,()=>{const L=rnd(.5,1),d=sec(L+.1),f0=rnd(16,24),f1=rnd(26,40);for(let t=.01;t<L;){const u=t/L,k=Math.sin(Math.PI*u)*rnd(.5,1);crack(d,t,rnd(330,430),.008,k*2);crack(d,t,rnd(850,1200),.003,k*.8);t+=1/((f0+(f1-f0)*u)*rnd(.9,1.1))}return level(d,.65)}],
  plank_snap:[4,()=>{const d=sec(.9);crack(d,0,rnd(1700,2600),.004,3);crack(d,0,rnd(380,560),.02,3.2);crack(d,.004,rnd(130,190),.035,2.4);let t=.02;for(let i=0;i<14;i++){crack(d,t,rnd(900,2600),rnd(.002,.006),rnd(.4,1.5)*(1-i/16));t+=rnd(.006,.03)}crack(d,rnd(.4,.7),rnd(250,400),.02,.5);return level(d,.95,1.8)}],
  // body panels folding: a deep blow, a crumple of many small buckles, and a rattle after it
  impact_big:[4,()=>{const d=sec(1.5);ring(d,0,rnd(42,56),.12,2.6,420);ring(d,0,rnd(88,120),.07,2,260);for(let k=0;k<130;k++){const t=R()**2*.42,a=(1-t/.5)*(.2+R());ring(d,t,rnd(160,900),rnd(.006,.022),a*.55,50);if(R()<.35)ring(d,t,rnd(1100,2600),rnd(.002,.007),a*.3,24)}for(const f of[213,367,551,923])ring(d,.01,f*rnd(.9,1.1),rnd(.06,.16),.45,60);for(let k=0;k<14;k++)ring(d,rnd(.35,1.2),rnd(500,1900),rnd(.006,.02),.22*R(),20);return level(d,.95,2.2)}],
  impact_small:[4,()=>{const d=sec(.8);ring(d,0,rnd(80,130),.04,1.2,180);for(let k=0;k<26;k++){const t=R()**2*.16;ring(d,t,rnd(260,1200),rnd(.005,.02),(1-t*5)*.5*R(),36)}const f=rnd(380,760);ring(d,.004,f,.06,.4,30);ring(d,.004,f*1.62,.04,.25,24);return level(d,.8,1.5)}],
  // a pane bursting, then pieces landing
  glass:[3,()=>{const d=sec(1.3);wash(d,2200,7000,1.6,(u,t)=>Math.exp(-t*26),false);for(let k=0;k<70;k++){const t=R()**1.7*1.1,f=rnd(2100,6800);ring(d,t,f,rnd(.006,.03),.32*(1-t*.7)*R(),10);if(R()<.4)ring(d,t,f*1.37,rnd(.004,.015),.16*R(),10)}return level(d,.7,1.3)}]};
 const jobs=[];for(const n in JOBS)jobs.push([n,JOBS[n]]);for(const n in SHOTS)for(let i=1;i<=SHOTS[n][0];i++)jobs.push([n+'_'+i,SHOTS[n][1]]);
 const work=()=>{const j=jobs.shift();if(!j)return;data[j[0]]=j[1]();setTimeout(work,25)};setTimeout(work,900);
 const get=n=>{if(buf[n]||!data[n])return buf[n];const b=ac.createBuffer(1,data[n].length,SR);b.copyToChannel(data[n],0);return buf[n]=b};
 // ---------- playing ----------
 let air,airCut,cab,hush,ready=false,last={},loops={},clock=0,inside=0,ping=.5,creak=1,wasRoll=0,leaf=5,rock=.25,hornS=null,still=0,passed=false,grindTo=0,dead=false,knocks=0,groan=.4;
 // air: outside the jeep, muffled from the driver's seat. cab: the jeep's own body, closer when you sit in it. hush: silence after a wreck
 function setup(){ready=true;hush=ac.createGain();hush.connect(mix.effects);airCut=ac.createBiquadFilter();airCut.type='lowpass';airCut.frequency.value=16000;airCut.Q.value=.3;air=ac.createGain();air.connect(airCut);airCut.connect(hush);cab=ac.createGain();cab.connect(hush);
  for(const n in SOUNDS)if(JOBS[n]||SHOTS[n.replace(/_\d+$/,'')])decode(n).then(b=>{buf[n]=b;if(loops[n]){loops[n].s.stop();delete loops[n]}}).catch(()=>{})}
 const set=(p,v,t=.08)=>p.setTargetAtTime(v,ac.currentTime,t);
 function loop(n,v,rate=1,to=air,t=.08){let l=loops[n];if(!l){if(v<.001||!get(n))return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=get(n);s.loop=true;g.gain.value=0;s.connect(g);g.connect(to);s.start(0,R()*s.buffer.duration);l=loops[n]={s,g}}set(l.g.gain,v,t);set(l.s.playbackRate,rate,.08)}
 function shot(n,v,rate=1,to=air){if(!ac||!ready)return;const c=SHOTS[n][0];let i;do i=1+R()*c|0;while(c>1&&i===last[n]);last[n]=i;const b=get(n+'_'+i);if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate*rnd(.93,1.07);g.gain.value=v;s.connect(g);g.connect(to);s.start();return s}
 const blow=(level=.5,rate=1,len=0)=>{if(!ac||!ready||!get('horn'))return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=get('horn');s.playbackRate.value=rate;g.gain.value=level;s.connect(g);g.connect(air);s.start();return{s,g}};
 return{
  // your horn: sounds for as long as the button is held, and never shorter than a tap
  horn(on){if(on&&!hornS){if(!ac||!ready||state!=='drive'||fall)return;const h=blow(.42);if(!h)return;h.s.loop=true;h.s.loopStart=.25;h.s.loopEnd=.25+Math.round(.5*392)/392;h.t=ac.currentTime;hornS=h}
   else if(!on&&hornS){const h=hornS,t=Math.max(ac.currentTime,h.t+.22);h.g.gain.setTargetAtTime(0,t,.025);h.s.stop(t+.3);hornS=null}},
  sample(){if(!ready)setup();blow(.42)},shot,
  grind(k){grindTo=k},wreck(on){dead=on;if(ready)set(hush.gain,on?0:1,on?.05:.3)},
  update(dt){if(!ready)setup();clock+=dt;const falling=!!fall,live=state==='drive'&&!falling,sp=live?Math.abs(v):0;
   inside+=((view==='driver'&&!falling?1:0)-inside)*(1-Math.exp(-dt*6));set(airCut.frequency,16000*Math.pow(.055,inside));set(cab.gain,.55+inside*.55);
   if(!live&&hornS)this.horn(false);
   // tyres
   const wooden=live&&onBridge(S),soft=wooden?0:1,stony=live&&onStones(S)?1:0,fast=ease(1.5,6,sp);
   // over the planks: a knock for every second one, and groans that come closer together as the strain grows
   if(wooden){knocks+=sp*dt;if(knocks>.58){knocks-=.58;shot('plank_knock',.2+R()*.14+Math.min(.2,sp*.04),.95)}groan-=dt*(sp>.1?1+bridge.strain*3:.25);if(groan<0){groan=.9+R()*1.1;shot('wood_creak',.3+R()*.15+Math.min(.3,bridge.strain*.3))}}
   const brink=live&&!wooden?Math.max(slip?1:0,ease(.05,.7,danger)):0;loop('gravel_edge',brink*ease(.05,.8,sp)*.8,.85+sp*.03);
   loop('gravel_slow',soft*ease(.05,1.6,sp)*(1-fast*.75)*(1-brink*.6)*(.6+stony*.15),.8+sp*.035);loop('gravel_fast',soft*fast*(.5+stony*.18),.84+sp*.018);
   ping-=soft*dt*sp*(.05+stony*.3);if(ping<0){ping=.25+R()*1.3;shot('stone_ping',(.08+R()*R()*.26)*(.6+fast*.6),1,cab)}
   // rocks break away from the edge, more often the further over you are
   rock-=dt*brink*(sp>.1||slip?1:0)*(slip?1.5:1);if(rock<0){rock=.9+R()*1.5;shot('rock_fall',.5+R()*.3,.92)}if(!brink)rock=Math.min(rock,.25);
   // brakes: a dull rub when cool, a squeal that grows as they heat up
   const press=live&&slowing()?ease(.1,1.2,sp):0,heat=ease(110,BRAKE.fade,brakeT);
   loop('brake_rub',press*.16,.8+sp*.03);loop('brake_squeal',press*heat*(.05+.23*heat),.9+sp*.012+heat*.06,air,.05);
   // the frame groans when it really twists, mostly with a wheel over the edge
   const twist=Math.abs(ride.roll-wasRoll)/Math.max(dt,.001);wasRoll=ride.roll;
   creak-=dt*(live?(slip?1:0)+(twist>.35?Math.min(1,twist):0):0);if(creak<0){creak=1.4+R()*2;shot('chassis_creak',.16+R()*.12,1,cab)}
   // the place: a branch brushes past sometimes while you move. No wind, no river, nothing that runs all the time
   leaf-=dt*Math.min(1,sp/2);if(leaf<0){leaf=6+R()*9;shot('bushes_rustle',.1+R()*.07)}
   loop('metal_scrape',falling?grindTo*.5:0,.8+grindTo*.35,air,.04);
   // the other driver sounds his horn once as he comes round to you
   const gap=os-S;if(!live)passed=false;else if(!passed&&ROUTE.oncoming&&S>ROUTE.oncoming.when&&gap<62&&gap>20){passed=true;const h=blow(.1,.89);if(h)h.s.stop(ac.currentTime+1.5)}}}})();
// what the crash asks for (see crash.js). Silence afterwards is part of it
const sound={crunch(k){effects.shot(k>.42?'impact_big':'impact_small',Math.min(.95,.22+k*.75),1.12-k*.25)},clank(k){effects.shot('impact_small',k*1.1,1.45)},glass(k){effects.shot('glass',k*.8)},grind(k){effects.grind(k)},silence(){effects.grind(0);effects.wreck(!!fall)}};

// Game state and rules
let S,L,psi,v,steer,panic,slip,fall,os=0,ol=0,state='menu',danger=0,note='',noteT=0,time,hit,rpm=800,brakeT=20,hot=0;
// board: seconds until the passengers are in. rolling: the jeep has moved off. rub: still touching the wall. rubbed: for how long
// motor: off, starting, on or stopping. motorT: seconds until starting or stopping is done. The times are those of the recording
let motor='off',motorT=0;const CRANK=3.35,HALT=1.1;
// heat: how hot the engine is, 0 to 1. At warn the light comes on and it starts to steam, from weak on it loses power, at 1 it stalls
// and must cool down to ready before it starts again (about 10 s). stalled: it stopped by itself. parked: the handbrake is on, so the
// jeep does not roll back; it is on at every start and when the engine is switched off by hand, but not after a stall
// low: Low gear, slower but easy on the engine
const HEAT={warn:.7,weak:.85,ready:.55,gain:.038,cool:.024,off:.045};let heat=0,stalled=false,parked=true,low=false,told=0;
function shift(){if(state!=='drive'||fall)return;low=!low;say(low?'Low gear: slower, easier on the engine.':'High gear.',1.4)}
// the START/STOP button and the I key. It can only be switched off when the jeep stands still
function ignition(){if(state!=='drive'||fall)return;if(motor==='off'){if(stalled&&heat>HEAT.ready){say(`Too hot. Wait ${Math.ceil((heat-HEAT.ready)/HEAT.off)} s.`,1.5);return}motor='starting';motorT=CRANK}else if(motor==='on'){if(Math.abs(v)>.1)say('Stop the jeep before switching off.',1.8);else{motor='stopping';motorT=HALT;v=0;parked=true}}}
let board=0,rolling=false,rub=0,rubbed=0;const BOARDING=3.8;
// from: metres of the last checkpoint, 0 at the start. spinning: how much the wheels slip on the gravel, 0 to 1
let from=0,spinning=0;
// how: 'new' is a fresh drive, with the passengers still waiting outside. 'saved' carries on from the checkpoint kept on this device.
// Without it, the drive goes on from the last checkpoint after a fall
function reset(how){if(how===true)how='new';const first=how==='new';if(first)from=0;else if(how==='saved')from=progress.save.at;DROP=sideAt(from+2);spinning=0;board=first?BOARDING:0;motor='off';motorT=0;heat=0;stalled=low=false;parked=true;told=0;bridge.reset();rolling=false;rub=rubbed=0;S=from+2;L=0;psi=0;v=0;steer=0;panic=0;slip=0;fall=0;rival.reset();danger=0;time=0;hit=0;rpm=0;brakeT=20;hot=0;if(first)noteT=0;else say(from?`From the ${from} m checkpoint. Start the engine.`:SETOFF,3);crash=myCrash;crash.reset();if(otherCrash)otherCrash.reset();if(first)hub.emit('start');else if(how==='saved')hub.emit('resume',progress.save);else hub.emit('restart')}
const SETOFF='Passengers: "Chalo ustad, bismillah!"';
function say(t,d=2){note=t;noteT=d}
// 'Continue' goes on from the last checkpoint: in this sitting if the drive is still open, otherwise from the one kept on the device
let openDrive=false;hub.on('start',()=>{openDrive=false});hub.on('resume',()=>{openDrive=true});hub.on('checkpoint',()=>{openDrive=true});hub.on('finish',()=>{openDrive=false});
function begin(how){audio();stage.enter();for(const id of['go','fresh'])$(id).blur();$('menu').style.display='none';reset(how);state='drive'}
$('go').onclick=()=>begin(openDrive?'again':progress.save?'saved':'new');$('fresh').onclick=()=>begin('new');
function over(title,line){state='over';$('h').textContent=title;$('p1').textContent=line;$('p2').textContent='';mainMenu();setTimeout(()=>{$('menu').style.display='flex'},900)}
// Steering help, the player's choice. bends: how much of each bend the jeep takes by itself. centre: how strongly it returns to the
// middle when the wheel is let go. rescue: extra pull back onto the road when a wheel is over the edge. None has no help at all.
const HELP={Full:{bends:.74,centre:1,rescue:1},Some:{bends:.35,centre:0,rescue:.5},None:{bends:0,centre:0,rescue:0}};let help='Some';
const KEYRATE=2.4,LOCK=.66; // LOCK: front wheel angle at full steering, in radians (38 degrees); keys wind on gradually, so a tap is a small turn
// Engine speed follows effort: road speed, throttle, and how steep the climb is. Display and sound only.
const RPM={idle:800,red:4000,max:5000},BRAKE={cold:20,warn:300,fade:400,max:600};
const slowing=()=>state==='drive'&&!fall&&Math.abs(v)>.1&&!!(key.B||(key.V&&v>0)||(key.G&&!key.V&&v<0));
function machine(dt){const live=state==='drive'&&!fall,way=v<-.1||(key.V&&!key.G&&v<.1)?-1:1,gas=live&&motor==='on'&&!key.B&&(key.G||key.V)&&!slowing(),climb=Math.sin(at(S).g)*way;
 const want=motor==='off'||motor==='stopping'?0:motor==='starting'?(motorT>CRANK-1?250:RPM.idle):live?RPM.idle+Math.abs(v)*(low&&way>0?330:190)+(gas?700+Math.max(-400,climb*5000)+spinning*1500:0):RPM.idle; // 0 when the engine is off
 rpm+=(Math.min(RPM.max,want)-rpm)*Math.min(1,dt*(want>rpm?4:3));
 // the engine heats with the climb, high revs and spinning wheels, and cools all the time, faster when it is off
 if(live&&motor==='on')heat+=(gas?(.22+Math.max(0,climb)*(low?1:3)+Math.max(0,rpm-2600)/2400*.6+spinning*.9)*(low?.6:1):0)*HEAT.gain*dt-heat*HEAT.cool*dt;else heat=Math.max(0,heat-HEAT.off*dt);
 {const h=heat>=HEAT.weak?2:heat>=HEAT.warn?1:heat<HEAT.warn-.06?0:Math.min(told,1);if(live&&motor==='on'&&h>told&&!slip)say(h>1?'Engine losing power! Let it cool.':low?'Engine heating up! Ease off the gas.':'Engine heating up! Ease off, or use LOW gear.',2.6);told=h}
 if(live&&heat>=1&&motor==='on'){heat=1;motor='stopping';motorT=HALT;stalled=true;parked=false;say('ENGINE STALLED! Hold the brake.',3)}
 // brakes heat with speed and time on the pedal, and cool in the air
 if(slowing())brakeT+=(45+Math.abs(v)*28)*dt;brakeT=Math.min(BRAKE.max,brakeT-(brakeT-BRAKE.cold)*.06*dt)}
// full strength until the fade point, then down to 40%
const brakePower=()=>1-.6*Math.max(0,Math.min(1,(brakeT-BRAKE.fade)/150));
function step(dt){if(deal.asking)return;time+=dt; // the passenger's question: the world waits for the answer
 hub.emit('tick',dt);noteT-=dt;machine(dt);
 {const h=brakeT>=BRAKE.fade?2:brakeT>=BRAKE.warn?1:brakeT<BRAKE.warn-40?0:Math.min(hot,1);if(h>hot&&!slip)say(h>1?'Brakes fading! Let them cool.':'Brakes getting hot! Ease off.',2.2);if(h<=hot||!slip)hot=h}
 // over the edge the physics in crash.js takes over; when the wreck has been shown, the stage starts again by itself
 if(fall){fall+=dt;const done=crash.step(dt);
  // you pushed the other jeep off: the run ends there. Otherwise the stage starts again
  if(knocked){if(crash.phase==='fade'){over('DRIVE OVER','You pushed the other jeep off the road. Its driver jumped clear in time.');hub.emit('quit')}}else if(done)reset();return}
 // no waiting: the pedal takes over from the start-up as soon as it is pressed, and hurries the passengers in
 if(motor==='on'){stalled=false;if(key.G||key.V||Math.abs(v)>.1)parked=false}
 if((key.G||key.V)&&!key.B){if(motor==='starting'){motor='on';motorT=0;rpm=Math.max(rpm,RPM.idle)}if(motor==='on'&&board>0){board=0;say(SETOFF,3);hub.emit('aboard')}}
 if(motorT>0&&(motorT-=dt)<=0){motorT=0;motor=motor==='starting'?'on':'off'}
 if(board>0){board-=dt;v=0;if(board<=0){board=0;say(SETOFF,3);hub.emit('aboard')}return}
 // steer is positive towards the drop
 const want=DROP*(pad!==null?pad*Math.abs(pad)*.45+pad*.55:(key.R?1:0)-(key.L?1:0));
 const rate=Math.abs(want)<Math.abs(steer)||want*steer<0?7:pad!==null?7:KEYRATE;
 steer+=Math.max(-rate*dt,Math.min(rate*dt,want-steer));
 const gravel=gravelAt(S),loose=onStones(S)?1:0,stop=9*brakePower()*(1-gravel*.36-loose*.12); // loose stones roll under the tyres: weaker brakes
 // full throttle at low speed spins the wheels on gravel, more so uphill: lots of noise, less push. Easing off, or gaining speed, lets them bite
 {const pull=motor==='on'&&!key.B&&(key.G||key.V),w=pull?Math.max(gravel,loose*.5)*Math.max(0,1-Math.abs(v)/(2.8+loose))*(.75+loose*.25)*(low?.35:1):0;spinning+=(w-spinning)*Math.min(1,dt*(w>spinning?7:5))}
 // hills: the climb takes some of the speed the engine can hold
 const climb=Math.sin(at(S).g),power=1-.55*ease(HEAT.weak,1,heat),most=(v>=0?low?4.4:10-Math.max(0,climb)*30:3)*power,push=(1-spinning*.5)*power;
 if(key.B)v-=Math.sign(v)*Math.min(Math.abs(v),stop*dt);
 else if(motor!=='on'){if((key.G||key.V)&&noteT<=0&&motor==='off')say(stalled&&heat>HEAT.ready?`Too hot. Wait ${Math.ceil((heat-HEAT.ready)/HEAT.off)} s.`:'The engine is off. Press START.',1.5);
  if(parked)v-=Math.sign(v)*Math.min(Math.abs(v),2.2*dt);else{v-=climb*9*dt;v-=Math.sign(v)*Math.min(Math.abs(v),.35*dt);if(v<-.4&&noteT<=0)say('Rolling back! Hold the brake.',1.2)}}
 else if(key.G){if(v<most)v=Math.min(Math.max(v,most),v+(v<0?stop:3.2*push)*dt);else v=Math.max(most,v-1.5*dt)}
 else if(key.V)v-=(v>0?stop:2.5*push)*dt;
 else v-=Math.sign(v)*Math.min(Math.abs(v),(low?3.2:2.2)*dt);
 if(stalled&&motor==='off'&&heat<=HEAT.ready&&noteT<=0&&!key.G)say('Cool enough. Press START.',1.5);
 v=Math.max(-3,Math.min(10,v));if(!rolling&&Math.abs(v)>.05){rolling=true;hub.emit('roll')}
 const k=(at(S+1).th-at(S).th)*DROP,ds=v*Math.cos(psi)*dt;
 const lock=LOCK-.026*Math.abs(v);
 // with help on, the wheel ruts carry the jeep round part of each bend and pull it gently back to the middle
 const ruts=inBay(S)?0:1,hold=HELP[help].centre*ruts*Math.max(0,1-1.4*Math.abs(steer))*Math.min(1,Math.abs(v)/2);
 psi+=v*Math.tan(steer*lock)/2.6*dt+k*ds*(1-HELP[help].bends*ruts);
 psi-=(psi*2.2*Math.sign(v||1)+(L-.05)*.65*Math.sign(v||1))*hold*dt;
 psi=Math.max(-1.2,Math.min(1.2,psi));
 // a fast bend on gravel: the tyres let go and the jeep slides towards the outside
 {const side=v*v*Math.tan(steer*lock)/2.6,over=Math.abs(side)-3.1;if(over>0&&gravel)L-=Math.sign(side)*Math.min(1.5,over*.34)*gravel*dt}
 const was=S;S=Math.max(0,S+ds);L+=v*Math.sin(psi)*dt*(slip&&v*psi>0?ROUTE.slip.slide:1); // a wheel over the edge digs in, so the jeep slides out more slowly than it drives
 const edge=rightEdge(S)-.77;
 // the middle of a hairpin: from here on the drop is on the other side. Nothing moves; only the names of the sides change
 if(sideAt(S)!==DROP){DROP=-DROP;L=-L;psi=-psi;steer=-steer;kl=-kl;kw=-kw;ol=-ol;hub.emit('sides')}
 // sharp rocks: a front wheel that hits one jerks the steering to that side, harder with speed
 if(v>.3)for(const[rs,rl,size]of ROUTE.rocks){const w=rs-1.05;if(was<w&&S>=w){const x=L+1.05*Math.sin(psi);for(const d of[-1,1])if(Math.abs(x+d*.72-rl)<.13+size){const k=Math.min(1,v/7);steer+=d*(.2+.5*k);psi+=d*(.03+.085*k);v*=1-.28*k;ride.vl+=.5+k*1.3;ride.vr-=d*(.5+k*1.6)*DROP;effects.shot('impact_small',.3+k*.4,1.25);if(k>.45){bump('stones',1.1);if(noteT<=.6)say('Passengers: "Uff! Pathar!"',1.4)}break}}}
 // the wooden bridge (bridge.js decides which planks hold)
 {const was=bridge.broken,b=bridge.step();if(bridge.broken>was){effects.shot('plank_snap',.75);effects.shot('wood_creak',.5)}
  if(b==='drop'){fall=.01;danger=0;say('THROUGH THE BRIDGE!',2);crash.start({s:S,l:L,vs:Math.cos(psi)*v*.5,vl:Math.sin(psi)*v*.5,through:true});hub.emit('fall');return}
  if(b){const k=Math.min(1,Math.abs(v)/4);v*=1-.14*k;ride.vl-=.5+k;ride.vp-=.3+k*.6;say(b==='snap'?'A plank broke! Slower, and no hard braking.':'Careful, a plank is missing.',1.8)}
  else if(bridge.strain>.15&&noteT<=0&&onBridge(S))say('Co-driver: "Aahista! Pul toot jaye ga!"',1.3)}
 if(motor==='on'&&Math.abs(v)<.1&&S>ROUTE.stop.at-9&&S<BRIDGE.from-5&&!slip&&deal.ask())v=0;
 const wall=leftEdge(S)+JEEP,held=guarded(S); // held: big stones on the outside, in the middle of a hairpin
 rub-=dt;if(L<wall){const into=-v*Math.sin(psi);
  // a scrape counts once per touch, and again for every two seconds of dragging along the rock
  if(into>.45||Math.abs(v)>1){if(rub<=0||rubbed>2){rubbed=0;scrape('wall')}rub=1.5;rubbed+=dt}
if(hit<=0&&into>.45){v*=.6;say('Thud! "Ustad, deewar!"');hit=1;bump('wall',into)}
  else if(Math.abs(v)>1){v-=Math.sign(v)*1.2*dt;bump('scrape',dt)}L=wall;psi=v>=0?Math.max(psi,.01):Math.min(psi,-.01)}
 if(held&&L>edge-.18){const into=v*Math.sin(psi);if(hit<=0&&into>.45){v*=.6;say('Thud! "Ustad, pathar!"');hit=1;scrape('wall');bump('outer',into)}else if(Math.abs(v)>1)v-=Math.sign(v)*1.2*dt;L=edge-.18;psi=v>=0?Math.min(psi,-.01):Math.max(psi,.01)}
 hit-=dt;
 if(L>edge&&!held){if(!slip)say(`WHEEL OVER THE EDGE! Steer ${safeSide()}!`,1.6);slip+=dt*.9/ROUTE.slip.grace;panic+=9*dt;L+=(steer<-.1?steer*2.2*HELP[help].rescue:key.V&&v<0&&HELP[help].rescue?-.7*HELP[help].rescue:.12*ROUTE.slip.creep)*dt;if(steer<-.1&&HELP[help].rescue)psi=Math.min(psi,0);
  if(slip>1.9||L>edge+1){fall=.01;danger=0;say('OVER THE EDGE! "Khaaai!"',2);crash.start({s:S,l:L,vs:Math.cos(psi)*v,vl:Math.sin(psi)*v});hub.emit('fall')}}else slip=0;
 if(Math.abs(v)>4.5&&loose)bump('stones',(Math.abs(v)-4)*dt*.35);
 // passengers only panic near the edge
 danger=held?0:Math.max(0,Math.min(1,(L-(edge-.55))/.55));
 if(danger>.6&&v>.5){panic+=danger*3*Math.min(3,v*v/25)*dt;if(noteT<=0)say(`"Khai! Khai! ${DROP<0?'Daayein':'Baayein'}, ustad!"`,1)}
 rival.step(dt); // the other jeep, and any contact with it (traffic.js)
 if(fall)return;
 if(panic>=100){panic=100;over('PASSENGERS GOT OUT','They would rather walk. Stay further from the edge, and slow down where it is close.');hub.emit('quit')}
 // checkpoints, and the end of the timed part
 for(const m of ROUTE.checkpoints)if(state==='drive'&&S>=m&&from<m){from=m;if(m===ROUTE.clockOut)hub.emit('clockout',{help});hub.emit('checkpoint',m);say(m===ROUTE.clockOut?`Clock stopped at ${runTimer.text(runTimer.run.time)}. Progress saved.`:`Checkpoint ${m} m. Progress saved.`,3)}
 if(state==='drive'&&S>=END){over('YOU MADE IT!','"Pohanch gaye! Shukriya, ustad."');hub.emit('finish',{panic})}}
function scrape(kind){hub.emit('scrape',kind)}

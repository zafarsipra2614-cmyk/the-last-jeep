// Game state and rules
let S,L,psi,v,steer,panic,slip,fall,os=0,ol=0,state='menu',danger=0,note='',noteT=0,time,hit,rpm=800,brakeT=20,hot=0;
// board: seconds until the passengers are in. rolling: the jeep has moved off. rub: still touching the wall. rubbed: for how long
// motor: off, starting, on or stopping. motorT: seconds until starting or stopping is done. The times are those of the recording
let motor='off',motorT=0;const CRANK=3.35,HALT=1.1;
// the START/STOP button and the I key. It can only be switched off when the jeep stands still
function ignition(){if(state!=='drive'||fall)return;if(motor==='off'){motor='starting';motorT=CRANK}else if(motor==='on'){if(Math.abs(v)>.1)say('Stop the jeep before switching off.',1.8);else{motor='stopping';motorT=HALT;v=0}}}
let board=0,rolling=false,rub=0,rubbed=0;const BOARDING=3.8;
// first: a new run, with the passengers still waiting outside. After a fall they are already in
function reset(first){board=first?BOARDING:0;motor='off';motorT=0;rolling=false;rub=rubbed=0;S=2;L=0;psi=0;v=0;steer=0;panic=0;slip=0;fall=0;rival.reset();danger=0;time=0;hit=0;rpm=0;brakeT=20;hot=0;if(first)noteT=0;else say(SETOFF,3);crash=myCrash;crash.reset();if(otherCrash)otherCrash.reset();hub.emit(first?'start':'restart',STAGE_ID)}
const SETOFF='Passengers: "Chalo ustad, bismillah!"';
function say(t,d=2){note=t;noteT=d}
$('go').onclick=()=>{audio();stage.enter();$('go').blur();$('menu').style.display='none';reset(true);state='drive'};
function over(title,line){state='over';$('h').textContent=title;$('p1').textContent=line;$('p2').textContent='';$('go').textContent='Drive again';setTimeout(()=>{$('menu').style.display='flex'},900)}
// Steering help, the player's choice. bends: how much of each bend the jeep takes by itself. centre: how strongly it returns to the
// middle when the wheel is let go. rescue: extra pull back onto the road when a wheel is over the edge. None has no help at all.
const HELP={Full:{bends:.74,centre:1,rescue:1},Some:{bends:.35,centre:0,rescue:.5},None:{bends:0,centre:0,rescue:0}};let help='Some';
const KEYRATE=2.4,LOCK=.66; // LOCK: front wheel angle at full steering, in radians (38 degrees); keys wind on gradually, so a tap is a small turn
// Engine speed follows effort: road speed, throttle, and how steep the climb is. Display and sound only.
const RPM={idle:800,red:4000,max:5000},BRAKE={cold:20,warn:300,fade:400,max:600};
const slowing=()=>state==='drive'&&!fall&&Math.abs(v)>.1&&!!(key.B||(key.V&&v>0)||(key.G&&!key.V&&v<0));
function machine(dt){const live=state==='drive'&&!fall,way=v<-.1||(key.V&&!key.G&&v<.1)?-1:1,gas=live&&motor==='on'&&!key.B&&(key.G||key.V)&&!slowing(),climb=Math.sin(at(S).g)*way;
 const want=motor==='off'||motor==='stopping'?0:motor==='starting'?(motorT>CRANK-1?250:RPM.idle):live?RPM.idle+Math.abs(v)*190+(gas?700+Math.max(-400,climb*5000):0):RPM.idle; // 0 when the engine is off
 rpm+=(Math.min(RPM.max,want)-rpm)*Math.min(1,dt*(want>rpm?4:3));
 // brakes heat with speed and time on the pedal, and cool in the air
 if(slowing())brakeT+=(45+Math.abs(v)*28)*dt;brakeT=Math.min(BRAKE.max,brakeT-(brakeT-BRAKE.cold)*.06*dt)}
// full strength until the fade point, then down to 40%
const brakePower=()=>1-.6*Math.max(0,Math.min(1,(brakeT-BRAKE.fade)/150));
function step(dt){time+=dt;noteT-=dt;machine(dt);
 {const h=brakeT>=BRAKE.fade?2:brakeT>=BRAKE.warn?1:brakeT<BRAKE.warn-40?0:Math.min(hot,1);if(h>hot&&!slip)say(h>1?'Brakes fading! Let them cool.':'Brakes getting hot! Ease off.',2.2);if(h<=hot||!slip)hot=h}
 // over the edge the physics in crash.js takes over; when the wreck has been shown, the stage starts again by itself
 if(fall){fall+=dt;const done=crash.step(dt);
  // you pushed the other jeep off: the run ends there. Otherwise the stage starts again
  if(knocked){if(crash.phase==='fade'){over('STAGE OVER','You pushed the other jeep off the road. Its driver jumped clear in time.');hub.emit('quit')}}else if(done)reset();return}
 // no waiting: the pedal takes over from the start-up as soon as it is pressed, and hurries the passengers in
 if((key.G||key.V)&&!key.B){if(motor==='starting'){motor='on';motorT=0;rpm=Math.max(rpm,RPM.idle)}if(motor==='on'&&board>0){board=0;say(SETOFF,3);hub.emit('aboard')}}
 if(motorT>0&&(motorT-=dt)<=0){motorT=0;motor=motor==='starting'?'on':'off'}
 if(board>0){board-=dt;v=0;if(board<=0){board=0;say(SETOFF,3);hub.emit('aboard')}return}
 // steer is positive towards the drop
 const want=DROP*(pad!==null?pad*Math.abs(pad)*.45+pad*.55:(key.R?1:0)-(key.L?1:0));
 const rate=Math.abs(want)<Math.abs(steer)||want*steer<0?7:pad!==null?7:KEYRATE;
 steer+=Math.max(-rate*dt,Math.min(rate*dt,want-steer));
 const loose=onStones(S)?1:0,stop=9*brakePower()*(1-loose*.25); // loose stones roll under the tyres: weaker brakes
 if(key.B)v-=Math.sign(v)*Math.min(Math.abs(v),stop*dt);
 else if(motor!=='on'){if((key.G||key.V)&&noteT<=0&&motor==='off')say('The engine is off. Press START.',1.5);v-=Math.sign(v)*Math.min(Math.abs(v),2.2*dt)}
 else if(key.G)v+=(v<0?stop:3.2)*dt;
 else if(key.V)v-=(v>0?stop:2.5)*dt;
 else v-=Math.sign(v)*Math.min(Math.abs(v),2.2*dt);
 v=Math.max(-3,Math.min(10,v));if(!rolling&&Math.abs(v)>.05){rolling=true;hub.emit('roll')}hub.emit('tick',dt);
 const k=(at(S+1).th-at(S).th)*DROP,ds=v*Math.cos(psi)*dt;
 const lock=LOCK-.026*Math.abs(v);
 // with help on, the wheel ruts carry the jeep round part of each bend and pull it gently back to the middle
 const ruts=inBay(S)?0:1,hold=HELP[help].centre*ruts*Math.max(0,1-1.4*Math.abs(steer))*Math.min(1,Math.abs(v)/2);
 psi+=v*Math.tan(steer*lock)/2.6*dt+k*ds*(1-HELP[help].bends*ruts);
 psi-=(psi*2.2*Math.sign(v||1)+(L-.05)*.65*Math.sign(v||1))*hold*dt;
 psi=Math.max(-1.2,Math.min(1.2,psi));
 S=Math.max(0,S+ds);L+=v*Math.sin(psi)*dt*(slip&&v*psi>0?STAGE.slip.slide:1); // a wheel over the edge digs in, so the jeep slides out more slowly than it drives
 const edge=rightEdge(S)-.77;
 if(loose&&Math.abs(v)>5)L+=.06*(Math.abs(v)-5)*dt; // taken fast, the jeep slides outwards
 const wall=leftEdge(S)+JEEP;
 rub-=dt;if(L<wall){const into=-v*Math.sin(psi);
  // a scrape counts once per touch, and again for every two seconds of dragging along the rock
  if(into>.45||Math.abs(v)>1){if(rub<=0||rubbed>2){rubbed=0;scrape('wall')}rub=1.5;rubbed+=dt}
if(hit<=0&&into>.45){v*=.6;say('Thud! "Ustad, deewar!"');hit=1;bump('wall',into)}
  else if(Math.abs(v)>1){v-=Math.sign(v)*1.2*dt;bump('scrape',dt)}L=wall;psi=v>=0?Math.max(psi,.01):Math.min(psi,-.01)}
 hit-=dt;
 if(L>edge){if(!slip)say(`WHEEL OVER THE EDGE! Steer ${SAFE}!`,1.6);slip+=dt*.9/STAGE.slip.grace;panic+=9*dt;L+=(steer<-.1?steer*2.2*HELP[help].rescue:key.V&&v<0&&HELP[help].rescue?-.7*HELP[help].rescue:.12*STAGE.slip.creep)*dt;if(steer<-.1&&HELP[help].rescue)psi=Math.min(psi,0);
  if(slip>1.9||L>edge+1){fall=.01;danger=0;say('OVER THE EDGE! "Khaaai!"',2);crash.start({s:S,l:L,vs:Math.cos(psi)*v,vl:Math.sin(psi)*v});hub.emit('fall')}}else slip=0;
 if(Math.abs(v)>4.5&&loose)bump('stones',(Math.abs(v)-4)*dt*.35);
 // passengers only panic near the edge
 danger=Math.max(0,Math.min(1,(L-(edge-.55))/.55));
 if(danger>.6&&v>.5){panic+=danger*3*Math.min(3,v*v/25)*dt;if(noteT<=0)say('"Khai! Khai! Daayein, ustad!"',1)}
 rival.step(dt); // the other jeep, and any contact with it (traffic.js)
 if(fall)return;
 if(panic>=100){panic=100;over('PASSENGERS GOT OUT','They would rather walk. Stay further from the edge, and slow down where it is close.');hub.emit('quit')}
 if(state==='drive'&&S>=END){over('YOU MADE IT!','"Pohanch gaye! Shukriya, ustad."');hub.emit('finish',{panic,help})}}
function scrape(kind){hub.emit('scrape',kind)}

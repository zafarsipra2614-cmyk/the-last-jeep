// Game state and rules
let S,L,psi,v,steer,panic,slip,fall,os,ol,state='menu',danger=0,note='',noteT=0,time,hit;
function reset(){S=2;L=0;psi=0;v=0;steer=0;panic=0;slip=0;fall=0;os=345;ol=0;danger=0;time=0;hit=0;say('Passengers: "Chalo ustad, bismillah!"',3)}
function say(t,d=2){note=t;noteT=d}
$('go').onclick=()=>{audio();$('go').blur();$('menu').style.display='none';reset();state='drive'};
function over(title,line){state='over';$('h').textContent=title;$('p1').textContent=line;$('p2').textContent='';$('go').textContent='Drive again';setTimeout(()=>{$('menu').style.display='flex'},900)}
const RUT=.74,KEYRATE=7;
function step(dt){time+=dt;noteT-=dt;
 if(fall){fall+=dt;return}
 // steer is positive towards the drop
 const want=DROP*(pad!==null?pad*Math.abs(pad)*.45+pad*.55:((key.R?1:0)-(key.L?1:0))*(inBay(S)?1:.34));
 const rate=Math.abs(want)<Math.abs(steer)||want*steer<0?4.5:pad!==null?7:KEYRATE;
 steer+=Math.max(-rate*dt,Math.min(rate*dt,want-steer));
 if(key.B)v-=Math.sign(v)*Math.min(Math.abs(v),9*dt);
 else if(key.G)v+=(v<0?9:3.2)*dt;
 else if(key.V)v-=(v>0?9:2.5)*dt;
 else v-=Math.sign(v)*Math.min(Math.abs(v),2.2*dt);
 v=Math.max(-3,Math.min(10,v));
 const k=(at(S+1).th-at(S).th)*DROP,ds=v*Math.cos(psi)*dt;
 const lock=.5-.022*Math.abs(v);
 // the wheel ruts carry the jeep round part of each bend and pull it gently back to the middle; the driver must do the rest
 const ruts=inBay(S)?0:1,hold=ruts*(1-.75*Math.abs(steer))*Math.min(1,Math.abs(v)/2);
 psi+=v*Math.tan(steer*lock)/2.6*dt+k*ds*(1-RUT*ruts);
 psi-=(psi*2.2*Math.sign(v||1)+(L-.05)*.65*Math.sign(v||1))*hold*dt;
 psi=Math.max(-.9,Math.min(.9,psi));
 S=Math.max(0,S+ds);L+=v*Math.sin(psi)*dt;
 const edge=rightEdge(S)-.92;
 for(const p of LEDGE)if(S>p-40&&S<p-37&&v>0)say('Narrow ledge ahead. Slowly!',1.8);
 const wall=leftEdge(S)+JEEP;
 if(L<wall){const into=-v*Math.sin(psi);if(hit<=0&&into>.45){panic+=1+into*4;v*=.6;say('Thud! "Ustad, deewar!"');hit=1}
  else if(Math.abs(v)>1){v-=Math.sign(v)*1.2*dt;panic+=Math.abs(v)*.12*dt}L=wall;psi=v>=0?Math.max(psi,.01):Math.min(psi,-.01)}
 hit-=dt;
 if(L>edge){if(!slip)say(`WHEEL OVER THE EDGE! Steer ${SAFE}!`,1.6);slip+=dt;panic+=16*dt;L+=(steer<-.1?steer*2.2:.22)*dt;if(steer<-.1)psi=Math.min(psi,0);
  if(slip>1.9||L>edge+1){fall=.01;say('');over('OVER THE EDGE','The jeep went down the gorge. Keep your '+(DROP<0?'left':'right')+' wheels on the track.')}}else slip=0;
 danger=Math.max(0,Math.min(1,(L-(edge-.55))/.55));
 if(danger>.6&&v>.5){panic+=danger*3*Math.min(3,v*v/25)*dt;if(noteT<=0)say(`"Khai! ${SAFE[0].toUpperCase()+SAFE.slice(1)}, ${SAFE}!"`,1)}
 if(rough.some(([a,b])=>S>a&&S<b)&&Math.abs(v)>4.5){panic+=(Math.abs(v)-4.5)*3*dt;if(noteT<=0)say('"Aahista! My back!"',1.5)}
 // oncoming jeep waits unless you are tucked into the wide spot
 if(os>-20&&S>150){const tucked=inBay(S)&&L<-2.3,gap=os-S;
  if(tucked){ol+=(.25-ol)*dt*2;os-=4*dt;if(noteT<=0&&gap>0)say('"Shabash. Let him pass."',1)}
  else{ol+=(0-ol)*dt*2;if((gap>7&&os>BAY+20)||gap<-5)os-=4*dt;else if(noteT<=0&&gap<34)say(S>BAY+11?'No room! Reverse to the wide spot behind you.':`Pull ${SAFE} into the wide spot.`,1.2)}
  if(gap<4.6&&gap>-4&&Math.abs(L-ol)<2.2){S=os-4.6;v=Math.min(v,0);if(hit<=0){panic+=8;hit=1.2;say('Bumper kiss! Back up.')}}}
 if(panic>=100){panic=100;over('PASSENGERS GOT OUT','They would rather walk. Go gentler on the stones and walls.')}
 if(state==='drive'&&S>=END){const tip=Math.max(0,Math.round((100-panic)*20-time*3));over('YOU MADE IT!','Fare Rs 3000 + tip Rs '+tip+'. From here your passengers hike to Fairy Meadows.')}}

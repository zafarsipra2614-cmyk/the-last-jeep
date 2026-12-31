// Game state and rules
let S,L,psi,v,steer,panic,slip,fall,os,ol,state='menu',danger=0,note='',noteT=0,time,hit;
function reset(){S=2;L=-.6;psi=0;v=0;steer=0;panic=0;slip=0;fall=0;os=345;ol=.2;danger=0;time=0;hit=0;say('Passengers: "Chalo ustad, bismillah!"',3)}
function say(t,d=2){note=t;noteT=d}
$('go').onclick=()=>{audio();$('go').blur();$('menu').style.display='none';reset();state='drive'};
function over(title,line){state='over';$('h').textContent=title;$('p1').textContent=line;$('p2').textContent='';$('go').textContent='Drive again';setTimeout(()=>{$('menu').style.display='flex'},900)}
function step(dt){time+=dt;noteT-=dt;
 if(fall){fall+=dt;return}
 const want=pad!==null?pad*Math.abs(pad)*.45+pad*.55:(key.R?1:0)-(key.L?1:0);
 const rate=Math.abs(want)<Math.abs(steer)||want*steer<0?4.5:pad!==null?7:2.2;
 steer+=Math.max(-rate*dt,Math.min(rate*dt,want-steer));
 if(key.B)v-=Math.sign(v)*Math.min(Math.abs(v),9*dt);
 else if(key.G)v+=(v<0?9:3.2)*dt;
 else if(key.V)v-=(v>0?9:2.5)*dt;
 else v-=Math.sign(v)*Math.min(Math.abs(v),2.2*dt);
 v=Math.max(-3,Math.min(10,v));
 const k=(at(S+1).th-at(S).th),ds=v*Math.cos(psi)*dt;
 const lock=.5-.022*Math.abs(v);
 psi+=v*Math.tan(steer*lock)/2.6*dt+k*ds;
 if(Math.abs(steer)<.05)psi-=psi*Math.min(1,dt*Math.abs(v)*.12);
 psi=Math.max(-.9,Math.min(.9,psi));
 S=Math.max(0,S+ds);L+=v*Math.sin(psi)*dt;
 const edge=rightEdge(S)-.8;
 for(const p of LEDGE)if(S>p-40&&S<p-37&&v>0)say('Narrow ledge ahead. Slowly!',1.8);
 const wall=leftEdge(S)+1;
 if(L<wall){if(hit<=0&&Math.abs(v)>1.5){panic+=6+Math.abs(v);v*=.45;say('Thud! "Ustad, deewar!"');hit=1}L=wall;psi=Math.max(psi,.04)}
 hit-=dt;
 if(L>edge){if(!slip)say('WHEEL OVER THE EDGE! Steer left!',1.6);slip+=dt;panic+=18*dt;L+=(steer<-.1?steer*1.5:.28)*dt;if(steer<-.1)psi=Math.min(psi,0);
  if(slip>1.7||L>edge+1.15){fall=.01;say('');over('OVER THE EDGE','The jeep went down the gorge. Keep your right wheels on the track.')}}else slip=0;
 danger=Math.max(0,Math.min(1,(L-(edge-1.5))/1.5));
 if(danger>.45&&v>.5){panic+=danger*3*dt;if(noteT<=0)say('"Khai! Left, left!"',1)}
 if(rough.some(([a,b])=>S>a&&S<b)&&Math.abs(v)>4.5){panic+=(Math.abs(v)-4.5)*3*dt;if(noteT<=0)say('"Aahista! My back!"',1.5)}
 // oncoming jeep waits unless you are tucked into the wide spot
 if(os>-20&&S>150){const tucked=inBay(S)&&L<-3.2,gap=os-S;
  if(tucked){ol+=(1.2-ol)*dt*2;os-=4*dt;if(noteT<=0&&gap>0)say('"Shabash. Let him pass."',1)}
  else{ol+=(.2-ol)*dt*2;if(gap>7||gap<-5)os-=4*dt;else if(noteT<=0)say(S>BAY?'No room! Reverse to the wide spot behind you.':'Pull left into the wide spot.',1.2)}
  if(gap<4.6&&gap>-4&&Math.abs(L-ol)<1.9){S=os-4.6;v=Math.min(v,0);if(hit<=0){panic+=8;hit=1.2;say('Bumper kiss! Back up.')}}}
 if(panic>=100){panic=100;over('PASSENGERS GOT OUT','They would rather walk. Go gentler on the stones and walls.')}
 if(state==='drive'&&S>=END){const tip=Math.max(0,Math.round((100-panic)*20-time*3));over('YOU MADE IT!','Fare Rs 3000 + tip Rs '+tip+'. From here your passengers hike to Fairy Meadows.')}}

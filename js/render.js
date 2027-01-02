// Per-frame effects, camera and HUD
const dust=Array.from({length:26},()=>{const p=sprite('#c9c0b2',0,1,1);p.age=9;return p});let di=0,dt0=0,spin=0,slipSpin=0; // slipSpin: extra turning of the back wheels when they spin on gravel
function fx(dt,y){spin+=v*dt/.47;slipSpin+=spinning*(key.V?-1:1)*11*dt;me.wheels.forEach((w,i)=>{w.rotation.x=spin+(i%2?slipSpin:0)});for(const w of me.fronts)w.rotation.y=-steer*LOCK*DROP;me.steering.rim.rotation.z=steer*DROP*1.9;
 const bumpy=Math.min(1,Math.abs(v)/6);me.riders.forEach((r,i)=>{r.position.y=1.45+Math.sin(spin*1.7+i*2)*.04*bumpy;r.rotation.z=(-steer*.14*bumpy-danger*.16)*DROP});
 dt0+=dt;if(state==='drive'&&(Math.abs(v)>2||spinning>.25)&&dt0>.06&&!onBridge(S-1.7)){dt0=0;const p=dust[di++%dust.length];p.age=0;p.position.copy(world(S-1.7,L+(di%2?.72:-.72),.3))}
 for(const p of dust){p.age+=dt;const k=p.age/1.3;p.material.opacity=k<1?.45*(1-k):0;p.scale.setScalar(.6+k*2.4);p.position.y+=dt*.5}}
// steam from the bonnet of a hot engine, thicker as it gets hotter
const steam=Array.from({length:16},()=>{const p=sprite('#e9edf0',0,1,1);p.age=9;return p});let si=0,st0=0;
function steaming(dt){const k=state==='drive'&&!fall?stalled?Math.max(.5,heat):ease(HEAT.warn-.03,1,heat):0;st0+=dt*(k?1+k*2.5:0);
 if(k&&st0>.28){st0=0;const p=steam[si++%steam.length];p.age=0;p.k=.25+k*.45;p.position.copy(world(S+1.35+Math.random()*.3,L+(Math.random()-.5)*.9,1.25))}
 for(const p of steam){p.age+=dt;const q=p.age/1.9;p.visible=q<1;if(q>=1)continue;p.material.opacity=p.k*Math.min(1,q*6)*(1-q);p.scale.setScalar(.35+q*1.9);p.position.y+=dt*(1.5-q*.6)}}
const debris=Array.from({length:18},()=>{const m=add(stone,mat('#a39c94'));m.visible=false;m.age=9;return m});let dn=0,dc=0,look=0;
function tension(dt){const live=state==='drive'&&!fall,d=live?Math.max(danger,slip?1:0):0;look+=(d-look)*Math.min(1,dt*3);
 dc+=dt;if(live&&d>.35&&Math.abs(v)>.4&&dc>.07&&!onBridge(S)){dc=0;const m=debris[dn++%debris.length];m.age=0;m.visible=true;m.position.copy(world(S+Math.random()*3-1,rightEdge(S)+Math.random()*.15,-.05));m.scale.setScalar(.04+Math.random()*Math.random()*.2);m.out=at(S).th;m.vy=0}
 for(const m of debris){if(!m.visible)continue;m.age+=dt;m.vy-=14*dt;m.position.y+=m.vy*dt;m.position.x-=Math.cos(m.out)*1.6*DROP*dt;m.position.z+=Math.sin(m.out)*1.6*DROP*dt;m.rotation.x+=dt*7;if(m.age>4.5)m.visible=false}
 const braking=!!key.B||(!!key.V&&v>.1)||(!!key.G&&v<-.1),reversing=v<-.1||(!!key.V&&v<=.1);
 for(const[a,b]of me.brake){a.color.set(braking?'#ff2a18':'#5a1512').convertSRGBToLinear().multiplyScalar(braking?9:1);b.opacity=braking?.45:0}
 for(const[a,b]of me.rev){a.color.set(reversing?'#ffffff':'#8d8a88').convertSRGBToLinear().multiplyScalar(reversing?5:1);b.opacity=reversing?.35:0}
 $('danger').style.opacity=d*(.11+.03*Math.sin(time*3.5));
 hear(dt)}
const UP=new THREE.Vector3(0,1,0),SIDE=new THREE.Vector3(1,0,0),FWD=new THREE.Vector3(0,0,1),qTo=new THREE.Quaternion(),qA=new THREE.Quaternion();
// springs: the body pitches under braking, rolls in bends and jolts over stones while each wheel follows the ground
const ride={pitch:0,roll:0,lift:0,vp:0,vr:0,vl:0,lastV:0,acc:0},bumpAt=(s,l)=>(noise(s*1.9,l*4)*.6+noise(s*4.7,l*9)*.4);
function suspension(dt){if(!dt)return;const stony=onStones(S)?.062:.02,g=Math.min(1,Math.abs(v)/1.5),h=[];
 me.wheels.forEach((w,i)=>{h[i]=bumpAt(S+w.position.z,w.position.x)*stony*g;w.position.y=.47+Math.max(-.05,h[i])});const f=(h[0]+h[2])/2,r=(h[1]+h[3])/2,a=(h[0]+h[1])/2,c=(h[2]+h[3])/2;
 ride.acc+=((v-ride.lastV)/dt-ride.acc)*Math.min(1,dt*8);ride.lastV=v;const turn=v*v*Math.tan(steer*.4)/2.6*DROP;
 for(let n=Math.ceil(dt/.012),q=dt/n;n--;){ride.vp+=((-ride.acc*.011+(r-f)*.55-ride.pitch)*130-ride.vp*9)*q;ride.vr+=((turn*.012+(c-a)*.6-ride.roll)*110-ride.vr*7)*q;ride.vl+=(((f+r)*.75-ride.lift)*150-ride.vl*9)*q;ride.pitch+=ride.vp*q;ride.roll+=ride.vr*q;ride.lift+=ride.vl*q}
 me.body.rotation.set(ride.pitch,0,ride.roll);me.body.position.y=ride.lift}
let fear=0,flap=0,tilt=0;
function render(dt){tension(dt);steaming(dt);bridge.update(dt);const here=at(S),th=here.th,y=th-psi*DROP;fx(dt,y);suspension(dt);flap+=dt;
 for(const j of[me,other]){const p=j.flag.geometry.attributes.position;if(j===me)for(let i=0;i<p.count;i++){const k=-p.getX(i)/.42;p.setZ(i,Math.sin(k*7-flap*13)*.05*k)}p.needsUpdate=true}
 // headlamp glare only when looking into the lamps
 for(const j of[me,other]){const e=j.matrixWorld.elements,a=((cam.position.x-j.position.x)*e[8]+(cam.position.z-j.position.z)*e[10])/Math.max(1,j.position.distanceTo(cam.position));for(const q of j.glow){q.visible=a>0&&!j.dark&&!(j===me&&fall);q.material.opacity=.5*a}}
 for(const m of mists){m.position.x=m.home.x+Math.sin(flap*.05+m.ph)*14;m.position.y=m.home.y+Math.sin(flap*.09+m.ph*2)*5}
 // a wheel over the edge: the jeep drops onto its belly, tilts about the wheels still on the road, and rocks there before it goes
 const down=fall&&!knocked,over=slip&&!fall?slip:0,camber=.02+(over?Math.min(.35,over*.3)+Math.max(0,over-1.25)*.22+Math.sin(time*7)*.022*Math.min(1,over):0);tilt=over?camber:0;
 if(!down){me.position.copy(world(S,L));me.position.y-=Math.sin(Math.min(tilt,.36))*.74}
 // orientation as quaternions: heading, then slope, then lean towards the drop, blended smoothly so the body never snaps or gimbal-locks
 qTo.setFromAxisAngle(UP,y).multiply(qA.setFromAxisAngle(SIDE,-here.g)).multiply(qA.setFromAxisAngle(FWD,camber*DROP));
 if(down);else if(dt&&state!=='menu')me.quaternion.slerp(qTo,1-Math.exp(-dt*16));else me.quaternion.copy(qTo);
 other.visible=os>-15;if(!knocked){const ot=at(os),tip=rival.lean,stir=Math.min(1,Math.abs(ov)/2);other.position.copy(world(os,ol));other.position.y-=Math.sin(tip*.3)*.6;
  // heading, slope and lean as for your jeep; its body dips under braking and rocks over the stones, and its wheels turn
  other.quaternion.setFromAxisAngle(UP,ot.th-oa*DROP).multiply(qA.setFromAxisAngle(SIDE,ot.g*-Math.cos(oa))).multiply(qA.setFromAxisAngle(FWD,tip*.3*DROP*Math.cos(oa)));
  if(dt){const b=other.body;b.rotation.x+=(-oacc*.011+noise(ospin*.5,3)*.012*stir-b.rotation.x)*Math.min(1,dt*6);b.rotation.z+=(noise(ospin*.4,8)*.02*stir-b.rotation.z)*Math.min(1,dt*6);b.position.y=noise(ospin*.9,5)*.018*stir}
  for(const w of other.wheels)w.rotation.x=ospin;const turn=Math.max(-.4,Math.min(.4,(oa-Math.PI)*-1.5*DROP));for(const w of other.fronts)w.rotation.y=turn}
 if(slip&&!fall&&Math.abs(v)>.1&&dt)myCrash.scrapeEdge(dt);if(dt){myCrash.smokeStep(dt);if(otherCrash)otherCrash.smokeStep(dt)}
 camera(dt);
 peaks.position.copy(cam.position).multiplyScalar(.95);
 draw(dt);
 $('dist').textContent=Math.max(0,Math.round(END-S))+' m left';hud();$('drop').textContent=Math.round(fallHeight[Math.min(fallHeight.length-1,S/5|0)])+' m drop';
 $('fill').style.width=Math.min(100,panic)+'%';$('say').textContent=state==='drive'&&noteT>0?note:''}

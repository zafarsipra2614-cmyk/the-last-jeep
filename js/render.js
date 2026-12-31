// Per-frame effects, camera and HUD
const camPos=new THREE.Vector3(),dust=Array.from({length:26},()=>{const p=sprite('#c9c0b2',0,1,1);p.age=9;return p});let di=0,dt0=0,spin=0;
function fx(dt,y){spin+=v*dt/.47;for(const w of me.wheels)w.rotation.x=spin;for(const w of me.fronts)w.rotation.y=-steer*LOCK*DROP;
 const bumpy=Math.min(1,Math.abs(v)/6);me.riders.forEach((r,i)=>{r.position.y=1.45+Math.sin(spin*1.7+i*2)*.04*bumpy;r.rotation.z=(-steer*.14*bumpy-danger*.16)*DROP});
 dt0+=dt;if(state==='drive'&&Math.abs(v)>2&&dt0>.06){dt0=0;const p=dust[di++%dust.length];p.age=0;p.position.copy(world(S-1.7,L+(di%2?.72:-.72),.3))}
 for(const p of dust){p.age+=dt;const k=p.age/1.3;p.material.opacity=k<1?.45*(1-k):0;p.scale.setScalar(.6+k*2.4);p.position.y+=dt*.5}}
const debris=Array.from({length:18},()=>{const m=add(stone,mat('#a39c94'));m.visible=false;m.age=9;return m});let dn=0,dc=0,look=0;
function tension(dt){const live=state==='drive'&&!fall,d=live?Math.max(danger,slip?1:0):0;look+=(d-look)*Math.min(1,dt*3);
 dc+=dt;if(live&&d>.35&&Math.abs(v)>.4&&dc>.07){dc=0;const m=debris[dn++%debris.length];m.age=0;m.visible=true;m.position.copy(world(S+Math.random()*3-1,rightEdge(S)+Math.random()*.15,-.05));m.scale.setScalar(.04+Math.random()*Math.random()*.2);m.out=at(S).th;m.vy=0;clatter(.05+d*.08)}
 for(const m of debris){if(!m.visible)continue;m.age+=dt;m.vy-=14*dt;m.position.y+=m.vy*dt;m.position.x-=Math.cos(m.out)*1.6*DROP*dt;m.position.z+=Math.sin(m.out)*1.6*DROP*dt;m.rotation.x+=dt*7;if(m.age>4.5)m.visible=false}
 const braking=!!key.B||(!!key.V&&v>.1)||(!!key.G&&v<-.1),reversing=v<-.1||(!!key.V&&v<=.1);
 for(const[a,b]of me.brake){a.color.set(braking?'#ff2a18':'#5a1512').convertSRGBToLinear().multiplyScalar(braking?9:1);b.opacity=braking?.45:0}
 for(const[a,b]of me.rev){a.color.set(reversing?'#ffffff':'#8d8a88').convertSRGBToLinear().multiplyScalar(reversing?5:1);b.opacity=reversing?.35:0}
 $('B').classList.toggle('lit',!!key.B);$('V').classList.toggle('lit',reversing);
 $('knob').style.transform='translateX('+steer*DROP*58+'px)';
 $('danger').style.opacity=d*(.20+.12*Math.sin(time*9));
 if(ac){eng.frequency.value=rpm/30;engLow.frequency.value=170+rpm*.055;engGain.gain.value=.07+.05*(rpm-RPM.idle)/(RPM.max-RPM.idle);wind.gain.value=.035+.02*Math.sin(time*.6)*Math.sin(time*.23+1)+d*.14+(fall?.3:0);drone.gain.value=live?.05+d*.16:0;beat-=dt;if(d>.2&&beat<=0&&!muted){thump(.12+d*.35);beat=1-d*.55}}}
const UP=new THREE.Vector3(0,1,0),SIDE=new THREE.Vector3(1,0,0),FWD=new THREE.Vector3(0,0,1),qTo=new THREE.Quaternion(),qA=new THREE.Quaternion();
// springs: the body pitches under braking, rolls in bends and jolts over stones while each wheel follows the ground
const ride={pitch:0,roll:0,lift:0,vp:0,vr:0,vl:0,lastV:0,acc:0},bumpAt=(s,l)=>(noise(s*1.9,l*4)*.6+noise(s*4.7,l*9)*.4);
function suspension(dt){if(!dt)return;const stony=rough.some(([a,b])=>S>a&&S<b)?.062:.02,g=Math.min(1,Math.abs(v)/1.5),h=[];
 me.wheels.forEach((w,i)=>{h[i]=bumpAt(S+w.position.z,w.position.x)*stony*g;w.position.y=.47+Math.max(-.05,h[i])});const f=(h[0]+h[2])/2,r=(h[1]+h[3])/2,a=(h[0]+h[1])/2,c=(h[2]+h[3])/2;
 ride.acc+=((v-ride.lastV)/dt-ride.acc)*Math.min(1,dt*8);ride.lastV=v;const turn=v*v*Math.tan(steer*.4)/2.6*DROP;
 for(let n=Math.ceil(dt/.012),q=dt/n;n--;){ride.vp+=((-ride.acc*.011+(r-f)*.55-ride.pitch)*130-ride.vp*9)*q;ride.vr+=((turn*.012+(c-a)*.6-ride.roll)*110-ride.vr*7)*q;ride.vl+=(((f+r)*.75-ride.lift)*150-ride.vl*9)*q;ride.pitch+=ride.vp*q;ride.roll+=ride.vr*q;ride.lift+=ride.vl*q}
 me.body.rotation.set(ride.pitch,0,ride.roll);me.body.position.y=ride.lift}
let fear=0,flap=0;
function render(dt){tension(dt);const here=at(S),th=here.th,y=th-psi*DROP;fx(dt,y);suspension(dt);flap+=dt;
 for(const j of[me,other]){const p=j.flag.geometry.attributes.position;if(j===me)for(let i=0;i<p.count;i++){const k=-p.getX(i)/.42;p.setZ(i,Math.sin(k*7-flap*13)*.05*k)}p.needsUpdate=true}
 // headlamp glare only when looking into the lamps
 for(const j of[me,other]){const e=j.matrixWorld.elements,a=((cam.position.x-j.position.x)*e[8]+(cam.position.z-j.position.z)*e[10])/Math.max(1,j.position.distanceTo(cam.position));for(const q of j.glow){q.visible=a>0;q.material.opacity=.5*a}}
 for(const m of mists){m.position.x=m.home.x+Math.sin(flap*.05+m.ph)*14;m.position.y=m.home.y+Math.sin(flap*.09+m.ph*2)*5}
 // a fall tips the jeep off the edge, then it tumbles away down the cliff
 me.position.copy(world(S,L+(fall?3.6*fall+1.9*fall*fall:0),fall?-6*fall*fall:0));
 const camber=.02+(slip?Math.min(.34,slip*.26):0)+(fall?fall*2.4:0);
 // orientation as quaternions: heading, then slope, then lean towards the drop, blended smoothly so the body never snaps or gimbal-locks
 qTo.setFromAxisAngle(UP,y).multiply(qA.setFromAxisAngle(SIDE,-here.g+(fall?fall*.7:0))).multiply(qA.setFromAxisAngle(FWD,camber*DROP));
 if(dt&&state!=='menu')me.quaternion.slerp(qTo,1-Math.exp(-dt*16));else me.quaternion.copy(qTo);
 const ot=at(os);other.visible=os>-15;other.position.copy(world(os,Math.min(ol,rightEdge(os)-.8)));other.rotation.set(ot.g,ot.th+Math.PI,0);
 // camera: low and close on the wall side, always showing the void; near the edge it swings out over the drop and looks down
 fear+=((fall?.75:state==='drive'?Math.max(danger*.8,slip?1:0):0)-fear)*Math.min(1,dt*2.2);const f=Math.max(look,fear),shake=.012+Math.min(.03,Math.abs(v)*.002)+f*.03;
 const want=fall?world(S-6.5,rightEdge(S)+1.6+Math.min(2.6,fall*1.6),4.6):world(S-7.6+f*2,L*.5-.35+f*2.3,3.55+f*1.5);if(!camPos.lengthSq()||state==='menu')camPos.copy(want);else camPos.lerp(want,Math.min(1,dt*(fall?2.4:4.5)));
 cam.position.copy(camPos);cam.position.x+=noise(flap*2.1,1)*shake;cam.position.y+=noise(flap*2.6,5)*shake;
 cam.lookAt(fall?me.position:world(S+7-f*4.5,.75+L*.5+f*.8,.55-f*1.6));
 cam.rotateZ((noise(flap*.7,9)*.010+(slip&&!fall?-Math.min(.13,slip*.13):0)*-DROP));
 const fov=(cam.aspect<1?72:56)+f*9;if(Math.abs(fov-cam.fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
 peaks.position.copy(cam.position).multiplyScalar(.95);
 draw(dt);
 $('dist').textContent=Math.max(0,Math.round(END-S))+' m left';gauges();$('drop').textContent=Math.round(fallHeight[Math.min(fallHeight.length-1,S/5|0)])+' m drop';
 $('fill').style.width=Math.min(100,panic)+'%';$('say').textContent=state==='drive'&&noteT>0?note:''}

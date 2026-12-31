// Per-frame effects, camera and HUD
const camPos=new THREE.Vector3(),dust=Array.from({length:26},()=>{const p=sprite('#c9c0b2',0,1,1);p.age=9;return p});let di=0,dt0=0,spin=0;
function fx(dt,y){spin+=v*dt/.47;for(const w of me.wheels)w.rotation.x=spin;for(const w of me.fronts)w.rotation.y=-steer*.4;
 const bumpy=Math.min(1,Math.abs(v)/6);me.riders.forEach((r,i)=>{r.position.y=1.45+Math.sin(spin*1.7+i*2)*.04*bumpy;r.rotation.z=-steer*.18*bumpy});
 dt0+=dt;if(state==='drive'&&Math.abs(v)>2&&dt0>.06){dt0=0;const p=dust[di++%dust.length];p.age=0;p.position.copy(world(S-1.7,L+(di%2?.85:-.85),.3))}
 for(const p of dust){p.age+=dt;const k=p.age/1.3;p.material.opacity=k<1?.45*(1-k):0;p.scale.setScalar(.6+k*2.4);p.position.y+=dt*.5}}
const debris=Array.from({length:18},()=>{const m=add(stone,mat('#a39c94'));m.visible=false;m.age=9;return m});let dn=0,dc=0,look=0;
function tension(dt){const live=state==='drive'&&!fall,d=live?Math.max(danger,slip?1:0):0;look+=(d-look)*Math.min(1,dt*3);
 dc+=dt;if(live&&d>.35&&Math.abs(v)>.4&&dc>.07){dc=0;const m=debris[dn++%debris.length];m.age=0;m.visible=true;m.position.copy(world(S+Math.random()*3-1,rightEdge(S),0));m.scale.setScalar(.08+Math.random()*.16);m.out=at(S).th;m.vy=0}
 for(const m of debris){if(!m.visible)continue;m.age+=dt;m.vy-=14*dt;m.position.y+=m.vy*dt;m.position.x-=Math.cos(m.out)*2*dt;m.position.z+=Math.sin(m.out)*2*dt;m.rotation.x+=dt*7;if(m.age>2.2)m.visible=false}
 const braking=!!key.B||(!!key.V&&v>.1)||(!!key.G&&v<-.1),reversing=v<-.1||(!!key.V&&v<=.1);
 for(const[a,b]of me.brake){a.color.set(braking?'#ff2a18':'#5a1512').convertSRGBToLinear().multiplyScalar(braking?9:1);b.opacity=braking?.45:0}
 for(const[a,b]of me.rev){a.color.set(reversing?'#ffffff':'#8d8a88').convertSRGBToLinear().multiplyScalar(reversing?5:1);b.opacity=reversing?.35:0}
 $('B').classList.toggle('lit',!!key.B);$('V').classList.toggle('lit',reversing);
 $('knob').style.transform='translateX('+steer*58+'px)';
 $('danger').style.opacity=d*(.32+.16*Math.sin(time*9));
 if(ac){eng.frequency.value=state==='drive'?42+Math.abs(v)*9+(key.G?8:0):30;wind.gain.value=.025+d*.12+(fall?.3:0);beat-=dt;if(d>.2&&beat<=0&&!muted){thump(.12+d*.35);beat=1-d*.55}}}
const UP=new THREE.Vector3(0,1,0),SIDE=new THREE.Vector3(1,0,0),FWD=new THREE.Vector3(0,0,1),qTo=new THREE.Quaternion(),qA=new THREE.Quaternion();
function render(dt){tension(dt);const th=at(S).th,y=th-psi;fx(dt,y);
 me.position.copy(world(S,L,fall?-7*fall*fall:0));
 const shake=rough.some(([a,b])=>S>a&&S<b)?Math.sin(S*9)*Math.min(.05,Math.abs(v)*.008):0;
 // orientation as quaternions: heading, then slope, then lean, blended smoothly so the body never snaps or gimbal-locks
 qTo.setFromAxisAngle(UP,y).multiply(qA.setFromAxisAngle(SIDE,-Math.atan(.11)+shake)).multiply(qA.setFromAxisAngle(FWD,(slip?Math.min(.35,slip*.3):0)+shake+(fall?fall*3:0)));
 if(dt&&state!=='menu')me.quaternion.slerp(qTo,1-Math.exp(-dt*18));else me.quaternion.copy(qTo);
 other.visible=os>-15;other.position.copy(world(os,Math.min(ol,rightEdge(os)-1.5)));other.rotation.set(.11,at(os).th+Math.PI,0);
 const want=world(S-8.5+look*1.5,L*.55+look*1.1,4.6+look*2);if(!camPos.lengthSq()||state==='menu')camPos.copy(want);else camPos.lerp(want,Math.min(1,dt*5));
 cam.position.copy(camPos);cam.lookAt(world(S+7-look*2,L*.7+look*1.3,fall?-6*fall:.8-look*2.4));
 if(slip&&!fall)cam.rotateZ(-Math.min(.2,slip*.18));
 peaks.position.set(cam.position.x,cam.position.y-30,cam.position.z);
 draw(dt);
 $('dist').textContent=Math.max(0,Math.round(END-S))+' m left';$('spd').textContent=Math.round(Math.abs(v)*3.6)+' km/h';
 $('fill').style.width=Math.min(100,panic)+'%';$('say').textContent=state==='drive'&&noteT>0?note:''}

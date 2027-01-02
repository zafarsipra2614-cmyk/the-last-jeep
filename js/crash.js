// The fall and the damage. While driving, only bump() is used here, and it only changes looks.
// Once the jeep goes over, it becomes a rigid body: gravity, momentum, spin, and 22 simple contact balls against the real cliff shape.
// Parts are prepared in advance (straight, dented, crumpled). A hit swaps a part or pulls it off; nothing is bent while the game runs.
// One of these is made for your jeep and one for the oncoming jeep. J: the jeep it breaks. mine: whether that is yours
const makeCrash=(J,mine)=>{const V3=THREE.Vector3,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),R=Math.random,rs=()=>R()*2-1;
 // ---------- the ground, as solid shapes: road slab, cliff face, valley ----------
 const STEP=60/35,cols=new Map();let lip=0,from=0,turns=false,through=false; // turns: falling among hairpin legs, where the ground is the hillside from track.js
 const column=i=>{let c=cols.get(i);if(!c)cols.set(i,c=CLIFF.map((d,k)=>cliffPoint(d,k)(-36+i*STEP)));return c};
 const colAt=(c,h)=>{if(h>=c[0][1])return c[0][0];for(let k=1;k<c.length;k++)if(h>=c[k][1]){const a=c[k-1],b=c[k];return a[0]+(b[0]-a[0])*(a[1]-h)/Math.max(.05,a[1]-b[1])}const e=c[c.length-1];return e[0]+(e[1]-h)*.3};
 const cliffAt=(s,h)=>{const q=(clamp(s,-30,N-50)+36)/STEP,i=Math.floor(q),f=q-i;return colAt(column(i),h)*(1-f)+colAt(column(i+1),h)*f};
 const G=lodTiles.ground,land=(x,z,out)=>{const u=clamp((x-G.x0)/G.C,0,G.nx-1.01),v=clamp((z-G.z0)/G.C,0,G.nz-1.01),i=u|0,j=v|0,a=u-i,b=v-j,w=G.nx+1,q=j*w+i,H=G.H;let y,gx,gz;
  if(a+b<1){gx=H[q+1]-H[q];gz=H[q+w]-H[q];y=H[q]+gx*a+gz*b}else{const d=H[q+w+1];gx=d-H[q+w];gz=d-H[q+1];y=d-gx*(1-a)-gz*(1-b)}out.set(-gx/G.C,1,-gz/G.C).normalize();return y};
 // nearest place on the road: s along, l towards the drop. st.s is remembered between calls, so the search is short
 const place=(x,z,st)=>{for(let k=0;k<3;k++){const p=at(st.s),dx=x-p.x,dz=z-p.z;st.s=clamp(st.s+clamp((dx*Math.sin(p.th)+dz*Math.cos(p.th))*.7,-3,3),-30,N-50)}const p=at(st.s);st.off=Math.abs((x-p.x)*Math.sin(p.th)+(z-p.z)*Math.cos(p.th))>4;st.l=((x-p.x)*-Math.cos(p.th)+(z-p.z)*Math.sin(p.th))*DROP;st.y=p.y;st.th=p.th;return st};
 const nA=new V3(),nB=new V3();
 // how deep a point is inside the ground; n is the way out
  // Around hairpins and on gentle slopes a fall uses the ground exactly as it is drawn: when it starts, the rock faces nearby are
  // written into a height map. MW cells of MC metres each way, centred on the place where the jeep leaves the road
  const MW=264,MC=.75,map=new Float32Array(MW*MW);let mx=0,mz=0;
  function survey(x,z){mx=x-MW*MC/2;mz=z-MW*MC/2;map.fill(-1e9);const X1=mx+MW*MC,Z1=mz+MW*MC;
   for(const g of faces){const b=g.boundingBox;if(b.max.x<mx||b.min.x>X1||b.max.z<mz||b.min.z>Z1)continue;const P=g.attributes.position.array,I=g.index&&g.index.array,n=I?I.length:P.length/3;
    for(let k=0;k<n;k+=3){const a=(I?I[k]:k)*3,b=(I?I[k+1]:k+1)*3,c=(I?I[k+2]:k+2)*3,ax=(P[a]-mx)/MC,az=(P[a+2]-mz)/MC,bx=(P[b]-mx)/MC,bz=(P[b+2]-mz)/MC,cx=(P[c]-mx)/MC,cz=(P[c+2]-mz)/MC,d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(Math.abs(d)<1e-6)continue;
     const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(MW-1,Math.floor(Math.max(ax,bx,cx))),z0=Math.max(0,Math.ceil(Math.min(az,bz,cz))),z1=Math.min(MW-1,Math.floor(Math.max(az,bz,cz)));
     for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const v=((i-ax)*(cz-az)-(cx-ax)*(j-az))/d,w=((bx-ax)*(j-az)-(i-ax)*(bz-az))/d;if(v<-.001||w<-.001||v+w>1.002)continue;const y=P[a+1]+(P[b+1]-P[a+1])*v+(P[c+1]-P[a+1])*w,q=j*MW+i;if(y>map[q])map[q]=y}}}}
  function drawn(x,z){const u=(x-mx)/MC,v=(z-mz)/MC,g=land(x,z,nB);if(u<0||v<0||u>=MW-1||v>=MW-1)return g;const i=u|0,j=v|0,a=u-i,b=v-j,q=j*MW+i,m=k=>map[k]<-1e8?g:Math.max(g,map[k]);return(m(q)*(1-a)+m(q+1)*a)*(1-b)+(m(q+MW)*(1-a)+m(q+MW+1)*a)*b}
  // right where it leaves the road the edge has crumbled, which the drawn ground does not know
  const hillAt=(x,z)=>{const r=road[Math.round(from)+LEAD],dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz<81){const i=nearRoad(x,z,Math.round(from)+LEAD,12),q=road[i],l=(-(x-q.x)*Math.cos(q.th)+(z-q.z)*Math.sin(q.th))*sideAt(i-LEAD);if(l<half(i-LEAD)+.5)return hill(x,z,i,lip)}return drawn(x,z)};
  function ground(x,y,z,st,n){if(turns){const h=hillAt(x,z);if(y-h>2.5){n.set(0,1,0);return h-y}
    const e=.4;n.set(hillAt(x-e,z)-hillAt(x+e,z),2*e,hillAt(x,z-e)-hillAt(x,z+e)).normalize();return(h-y)*n.y}
   place(x,z,st);const h=y-st.y;let pen=-1;
  if(h<.5&&st.l<30&&!st.off){const top=h>-.45&&!(through&&onBridge(st.s)),edge=top?lip:Math.min(cliffAt(st.s,h),lip+(-h-.45)*1.2),side=edge-st.l;
   if(side>0||h<0){if(side>-1&&top&&-h<side){pen=-h;n.set(0,1,0)}else if(h<0){const c=Math.cos(st.th),s=Math.sin(st.th),a=top?0:cliffAt(st.s+.8,h)-cliffAt(st.s-.8,h);nA.set(-c*DROP,.3,s*DROP).addScaledVector(nB.set(s,0,c),-clamp(a/1.6,-1,1)).normalize();pen=side*.9;n.copy(nA)}}}
  if(st.l>3||st.off){let g;if(st.l<16&&!st.off){const k=sheer(st.s);g=st.y+cliff(st.l,k);const m=Math.min(.95,.62+k*.33);nB.set(-Math.cos(st.th)*DROP*m,1,Math.sin(st.th)*DROP*m).normalize()}else g=land(x,z,nB);const q=(g-y)*nB.y;if(q>pen){pen=q;n.copy(nB)}}
  return pen}
 // ---------- prepared damage ----------
 // split long triangles so a flat panel has something to bend, then push it in; the same place always moves the same way, so no cracks open
 function crumple([pos,nor,col],amt,edge){const P=[],C=[],stack=[];
  for(let i=0;i<pos.length;i+=9){stack.push([pos.slice(i,i+9),col.slice(i,i+9)]);
   while(stack.length){const[t,c]=stack.pop();let m=0,b=edge*edge;for(let e=0;e<3;e++){const f=(e+1)%3,d=(t[e*3]-t[f*3])**2+(t[e*3+1]-t[f*3+1])**2+(t[e*3+2]-t[f*3+2])**2;if(d>b+1e-6){b=d;m=e+1}}
    if(!m){for(let k=0;k<9;k++){P.push(t[k]);C.push(c[k])}continue}
    const e=m-1,f=(e+1)%3,g=(e+2)%3,mix=a=>[0,1,2].map(k=>(a[e*3+k]+a[f*3+k])/2),v=(a,q)=>a.slice(q*3,q*3+3),mt=mix(t),mc=mix(c);
    stack.push([[...v(t,e),...mt,...v(t,g)],[...v(c,e),...mc,...v(c,g)]],[[...mt,...v(t,f),...v(t,g)],[...mc,...v(c,f),...v(c,g)]])}}
  for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],a=noise(x*2.1+z*1.3+3,y*2.3+z*.6),b=noise(z*2.7+7,y*2.9+x*1.7),c=noise(x*5.1+y*3,z*5.3+y*2),k=amt*(.35+.65*Math.max(0,a+.35));
   P[i]=x-x*k+b*amt*.28+c*amt*.1;P[i+1]=y-(y-.8)*k*.55+a*amt*.24+c*amt*.1;P[i+2]=z-Math.sign(z)*Math.max(0,Math.abs(z)-1)*k*1.1+b*amt*.2}
  const Nn=[],A=new V3(),B=new V3(),D=new V3();for(let i=0;i<P.length;i+=9){A.set(P[i],P[i+1],P[i+2]);B.set(P[i+3],P[i+4],P[i+5]).sub(A);D.set(P[i+6],P[i+7],P[i+8]).sub(A);B.cross(D).normalize();for(let k=0;k<3;k++)Nn.push(B.x,B.y,B.z)}
  if(amt>.12)for(let i=0;i<C.length;i+=3){const k=.86+.34*noise(P[i]*4,P[i+1]*4+P[i+2]*3);C[i]*=k;C[i+1]*=k;C[i+2]*=k}
  return[P,Nn,C].map(a=>new Float32Array(a))}
 const LOOSE=['roof','doorL','doorR','bumperF','bumperB','bonnet','wingFL','wingFR','wingBL','wingBR','frame'],BAGS=['bag0','bag1','bag2','bag3','bag4'].filter(n=>J.parts[n]),PANELS=['doorL','doorR','sideL','sideR','wingFL','wingFR','wingBL','wingBR','bonnet','bumperF','bumperB'];
 const ready={};for(const n in J.parts){if(n==='ropes'||n[0]==='b'&&n[1]==='a')continue;const p=J.parts[n];ready[n]=[p,PANELS.includes(n)?p.map(r=>crumple(r,.07,.3)):p,p.map(r=>crumple(r,n==='core'?.17:.24,.34))]}
 for(const n of BAGS.length?['ropes',...BAGS]:[])ready[n]=[J.parts[n]];
 const level={},gone={};let dirty=false;
 const rebuild=()=>{dirty=false;if(!Object.keys(gone).length&&!Object.values(level).some(Boolean)){J.skin.forEach((m,i)=>{if(m.geometry!==J.whole[i])m.geometry.dispose();m.geometry=J.whole[i]});return}assemble(J,n=>gone[n]?null:ready[n][Math.min(level[n]||0,ready[n].length-1)])};
 const dent=(n,l)=>{if(!gone[n]&&(level[n]||0)<l&&ready[n]){level[n]=l;dirty=true}};
 // ---------- loose things: parts, wheels, luggage, rocks, glass. Each is one ball with spin ----------
 const items=[],shape=(list,mats)=>{const o=new THREE.Group();list.forEach((r,i)=>{if(r[0].length){const m=new THREE.Mesh(merge([r]),mats[i]);m.castShadow=m.receiveShadow=true;o.add(m)}});o.visible=false;scene.add(o);return o};
 const mats=J.skin.map(m=>m.material),loose={};
 for(const n of[...LOOSE,...BAGS]){const list=ready[n][ready[n].length-1],box=new THREE.Box3(),v=new V3();for(const r of list)for(let i=0;i<r[0].length;i+=3)box.expandByPoint(v.set(r[0][i],r[0][i+1],r[0][i+2]));const size=box.getSize(new V3()),o=shape(list,mats);o.scale.x=NARROW;
  const a=[size.x,size.y,size.z],t=a.indexOf(Math.min(...a));loose[n]={o,mid:box.getCenter(new V3()),r:clamp(Math.min(...a)*.5+.05,.06,.3),thin:new V3(+(t===0),+(t===1),+(t===2)),panel:!BAGS.includes(n)}}
 const wheels=[0,1,2,3,4].map(()=>{const o=new THREE.Mesh(wheelGeo,mattMat);o.castShadow=o.receiveShadow=true;o.visible=false;scene.add(o);return{o,mid:new V3(),r:.3,thin:new V3(1,0,0),wheel:true}});
 // rocks and glass share one instanced mesh each, so they cost two draws in all
 const swarm=(geo,n)=>{const m=new THREE.InstancedMesh(geo,stoneMat,n);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.frustumCulled=false;m.castShadow=true;m.visible=false;scene.add(m);return{m,list:Array.from({length:n},()=>({on:false,p:new V3(),v:new V3(),q:new THREE.Quaternion(),w:new V3(),size:1,st:{s:0}})),next:0}};
 const rocks=swarm(stone,36),shards=swarm(new THREE.TetrahedronGeometry(1),44),tint=new THREE.Color();
 rocks.list.forEach((_,i)=>rocks.m.setColorAt(i,greysOf(tint)));shards.list.forEach((_,i)=>shards.m.setColorAt(i,tint.setRGB(1.7,2.1,2.2)));shards.m.castShadow=false;
 function greysOf(c){const b=.7+R()*.45;return c.setRGB(b*.56,b*.53,b*.5)}
 const toss=(sw,p,n,size,speed,from)=>{for(let k=0;k<n;k++){const a=sw.list[sw.next++%sw.list.length];a.on=true;a.t=0;a.p.copy(p).add(tmp.set(rs(),rs(),rs()).multiplyScalar(.5));a.v.copy(from).multiplyScalar(.45+R()*.4).add(tmp.set(rs(),R()*.9,rs()).multiplyScalar(speed));a.w.set(rs(),rs(),rs()).multiplyScalar(11);a.size=size*(.4+R()*R()*1.4);a.st.s=st.s}sw.m.visible=true};
 // dust and smoke: soft puffs from one pool
 const puffs=Array.from({length:56},()=>{const o=sprite('#c4b8a4',0,1,1);o.visible=false;o.life=0;o.v=new V3();return o});let pn=0;const DUST=lin('#dccdb2'),SMOKE=lin('#1d1b1a');
 const puffAt=(p,size,vel,smoke,life=1.6)=>{const o=puffs[pn++%puffs.length];o.visible=true;o.position.copy(p);o.v.copy(vel);o.size=size;o.age=0;o.life=life;o.top=smoke?.78:.7;o.grow=smoke?2.3:2.4;o.smoke=smoke;o.material.color.copy(smoke?SMOKE:DUST);o.material.rotation=R()*6;o.material.opacity=0};
 const cloud=(p,n,size,push)=>{for(let k=0;k<n;k++)puffAt(tmp2.copy(p).add(tmp.set(rs(),R()*.4,rs()).multiplyScalar(size*.4)),size*(.6+R()*.6),tmp.set(rs()*push,.6+R()*push*.5,rs()*push),false,1.1+R()*1.1)};
 // ---------- the jeep as a rigid body ----------
 const tmp=new V3(),tmp2=new V3(),COM=new V3(0,.86,0),pos=new V3(),vel=new V3(),ang=new V3(),q=new THREE.Quaternion(),qi=new THREE.Quaternion(),dq=new THREE.Quaternion(),INV=new V3(1/1.15,1/1.25,1/.42),st={s:0};
 // [x, y, z, radius]: wheels, chassis corners, belly, bonnet, sides, roof
 const BALLS=[...[[-.81,1.05],[-.81,-1.05],[.81,1.05],[.81,-1.05]].map(([x,z])=>[x,.47,z,.44]),...[-.72,.72].flatMap(x=>[[x,.7,1.85,.1],[x,.7,-1.8,.1],[x,1.2,.5,.08],[x,1.2,-.9,.08],[x*.7,1.28,1.5,.08],[x*.85,2.04,.4,.07],[x*.85,2.04,-1.6,.07]]),[0,.55,.9,.08],[0,.55,-.9,.08],[0,.55,0,.08],[0,2.12,-.6,.08]].map(([x,y,z,r])=>({c:new V3(x,y,z),r,st:{s:0},hit:0}));
 const contacts=[],w1=new V3(),w2=new V3(),nn=new V3();
 const spinBy=(v,out)=>out.copy(v).applyQuaternion(qi).multiply(INV).applyQuaternion(q); // inverse inertia times v
 const speedAt=(r,out)=>out.copy(ang).cross(r).add(vel);
 let t=0,still=0,hits=0,scrape=0,phase='',held=0,lastBig=-9,engine=true,shade=0,settle=0;
 const push=(c,j,n)=>{vel.addScaledVector(n,j);w1.copy(c.arm).cross(n).multiplyScalar(j);ang.add(spinBy(w1,w2))};
 const give=(c,n)=>{w1.copy(c.arm).cross(n);spinBy(w1,w2);return 1/(1+w2.cross(c.arm).dot(n))};
 function sub(dt){t+=dt;vel.y-=9.81*dt;const sp=vel.length();const most=27-settle*11;if(sp>most)vel.multiplyScalar(most/sp);
  lip+=(Math.min(lip,lipTo)-lip)*Math.min(1,dt*6);
  qi.copy(q).invert();contacts.length=0;
  for(const b of BALLS){if(b.off)continue;const arm=(b.arm=b.arm||new V3()).copy(b.c).sub(COM).applyQuaternion(q),n=b.n=b.n||new V3();b.st.s=st.s;const pen=ground(pos.x+arm.x,pos.y+arm.y,pos.z+arm.z,b.st,n)+b.r;if(pen<=0)continue;
   arm.addScaledVector(n,-b.r);b.pen=pen;speedAt(arm,w1);const vn=w1.dot(n);b.vn=vn;b.bounce=vn<-2?-vn*(settle>.5?.06:.26):0;b.j=0;b.jt=0;b.m=give(b,n);contacts.push(b)}
  // the longer it has been falling, the more it digs in, so it always comes to rest
  settle=clamp((t-4.6)/2.6,0,1);const mu=.5+settle*1.5;scrape=0;
  for(let k=0;k<6;k++)for(const b of contacts){speedAt(b.arm,w1);const vn=w1.dot(b.n);let j=(b.bounce-vn)*b.m;const old=b.j;b.j=Math.max(0,old+j);j=b.j-old;if(j)push(b,j,b.n);
   speedAt(b.arm,w1);nn.copy(w1).addScaledVector(b.n,-w1.dot(b.n));const vt=nn.length();if(vt>.02){nn.multiplyScalar(1/vt);const want=Math.min(vt*give(b,nn),Math.max(0,(b.wheel?mu*.6:mu)*b.j-b.jt));b.jt+=want;push(b,-want,nn);if(vt>scrape)scrape=vt}}
  let deep=null;for(const b of contacts){if(!deep||b.pen>deep.pen)deep=b}if(deep&&deep.pen>.015)pos.addScaledVector(deep.n,(deep.pen-.015)*.35);
  if(contacts.length){const d=Math.exp(-dt*(.25+settle*3.2));vel.multiplyScalar(d);ang.multiplyScalar(Math.exp(-dt*(.5+settle*4)))}
  // it tends to come to rest on its belly or side, where the damage can be seen
  if(settle>.05&&contacts.length){w1.set(0,1,0).applyQuaternion(q);if(w1.y<.75){w2.set(0,0,1).applyQuaternion(q);ang.addScaledVector(w2,(w1.x*w2.z-w1.z*w2.x>0?1:-1)*24*settle*dt*(1-Math.max(0,w1.y)))}}
  const a=ang.length();if(a>8.5)ang.multiplyScalar(8.5/a);
  pos.addScaledVector(vel,dt);if(a>1e-5){dq.setFromAxisAngle(w1.copy(ang).multiplyScalar(1/a),Math.min(a,8.5)*dt);q.premultiply(dq).normalize()}
  place(pos.x,pos.z,st);
  if(settle)for(const b of contacts)if(b.vn<-1.5){vel.multiplyScalar(1-.6*settle);ang.multiplyScalar(1-.45*settle);break}
  let worst=null;for(const b of contacts)if(b.vn<-2.2&&(!worst||b.vn<worst.vn))worst=b;if(worst)strike(worst,-worst.vn)}
 // ---------- what a hit does ----------
 const where=new V3(),nearest=(list,c)=>{let best=null,d=1e9;for(const n of list){if(gone[n]||!MID[n])continue;const e=MID[n].distanceToSquared(c);if(e<d){d=e;best=n}}return best};
 const MID={};for(const n of[...LOOSE,'sideL','sideR'])MID[n]=loose[n]?.mid||new V3(n==='sideL'?.76:-.76,1,-.9);
 function drop(it,mid,local,speed){const o=it.o;o.visible=true;it.on=true;it.t=0;it.rest=0;it.q=it.q||new THREE.Quaternion();it.p=it.p||new V3();it.v=it.v||new V3();it.w=it.w||new V3();it.st={s:st.s};it.q.copy(q);if(it.wheel&&local)it.q.multiply(local);
  w1.copy(mid).setX(mid.x*NARROW).sub(COM).applyQuaternion(q);it.p.copy(pos).add(w1);speedAt(w1,it.v).multiplyScalar(.8);it.v.addScaledVector(w1.normalize(),speed*(.6+R()*.6));it.v.y+=R()*2;it.w.copy(ang).multiplyScalar(.6).add(tmp.set(rs(),rs(),rs()).multiplyScalar(4.5));if(!items.includes(it))items.push(it)}
 function tear(n){if(!n||gone[n])return;gone[n]=1;dirty=true;drop(loose[n],loose[n].mid,null,2.4);
  if(n==='roof'){spill();J.panes.slice(0,3).forEach(p=>p.visible=false);for(const b of BALLS)if(b.c.y>1.9)b.off=true}if(n==='frame')smash();if(n==='wingFL')J.flag.visible=false;if(n==='bumperF')J.plates[1].visible=false;if(n==='bumperB'){J.plates[0].visible=false;spareOff()}}
 function spill(){if(gone.ropes)return;gone.ropes=1;dirty=true;for(const n of BAGS){gone[n]=1;drop(loose[n],loose[n].mid,null,2.8)}}
 function smash(){if(gone.glass)return;gone.glass=1;for(const p of J.panes)p.visible=false;w1.set(0,1.7,.5).sub(COM).applyQuaternion(q).add(pos);toss(shards,w1.clone(),30,.055,3,vel);sound.glass(.5)}
 function lights(){if(gone.lights)return;gone.lights=1;J.dark=true;for(const o of[...J.lamps,...J.glow,...J.beams])o.visible=false;w1.set(0,1.1,1.75).sub(COM).applyQuaternion(q).add(pos);toss(shards,w1.clone(),14,.04,2.4,vel);sound.glass(.3)}
 function spareOff(){if(gone.spare)return;gone.spare=1;J.spare.visible=false;drop(wheels[4],J.spare.position,TURN,2.6)}
 const TURN=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),Math.PI/2);
 function wheelOff(i){if(i<0||gone['w'+i])return;gone['w'+i]=1;J.wheels[i].visible=false;const m=J.wheels[i].position.clone();m.x/=NARROW;drop(wheels[i],m,null,3);BALLS[i].r=.12}
 function strike(b,speed){const p=w1.copy(pos).add(b.arm).clone(),big=speed>5;if(t-b.hit<.12)return;b.hit=t;
  if(t-lastBig<.1&&!big)return;const fresh=t-lastBig>.16;if(fresh)lastBig=t;
  cloud(p,big?8:3,big?2.5:1.3,big?3:1.4);toss(rocks,p,big?6:2,big?.24:.13,big?3.6:2,vel);if(fresh)sound.crunch(clamp(speed/12,.15,1));
  if(!fresh)return;hits++;where.copy(b.c);where.x/=NARROW;
  const near=nearest([...LOOSE,'sideL','sideR'],where);dent(near,speed>4?2:1);if(speed>3.4)dent('core',2);if(mine)WEAR.value.addScalar(speed*.03);
  if(speed>3)smash();if(where.z>.8&&speed>2.6||hits>3)lights();
  if(speed>3.6){spill();const n=nearest(LOOSE.filter(n=>n!=='frame'||gone.roof),where);tear(n);const i=BALLS.indexOf(b);if(i<4)wheelOff(i)}
  if(hits>=2)spareOff();
  // bigger or later hits shake something else loose as well
  if(speed>5.5||hits>4){const left=LOOSE.filter(n=>!gone[n]&&(n!=='frame'||gone.roof));if(left.length>3)tear(hits>2&&!gone.roof?'roof':left[R()*left.length|0]);const on=[0,1,2,3].filter(i=>!gone['w'+i]);if(on.length>2&&hits>3)wheelOff(on[R()*on.length|0])}
  for(const n in ready)if(hits>3)dent(n,2);
  if(engine&&(hits>1||speed>6)){engine=false}}
 // ---------- one step for everything loose ----------
 function fly(a,dt,r,bounce){a.t+=dt;a.v.y-=9.81*dt;a.p.addScaledVector(a.v,dt);const sp=a.w.length();if(sp>.01){dq.setFromAxisAngle(w1.copy(a.w).multiplyScalar(1/sp),sp*dt);a.q.premultiply(dq).normalize()}
  const pen=ground(a.p.x,a.p.y,a.p.z,a.st,nn)+r;if(pen>0){a.p.addScaledVector(nn,Math.min(pen,.6));const vn=a.v.dot(nn);const grip=clamp((a.t-2.2)/2.5,0,1);if(vn<0){a.v.addScaledVector(nn,-vn*(1+(vn<-1.5?bounce*(1-grip):0)));a.v.multiplyScalar(1-Math.min(.9,(.10+grip*.5)*Math.min(1,dt*60*.6)));a.w.multiplyScalar(.82-grip*.3)}return-vn}return 0}
 const mt=new THREE.Matrix4(),sc=new V3(),qf=new THREE.Quaternion();
 function looseStep(dt){
  for(const it of items){if(!it.on)continue;if(it.rest>.5)continue;const h=fly(it,dt,it.r,it.wheel?.55:.32);if(h>3.5&&it.t>.2){sound.clank(clamp(h/22,.03,.35));if(h>5)cloud(it.p,1,.8,1)}
   // flat things end up lying flat
   if(it.t>2.5&&h>0&&it.v.lengthSq()<9){w1.copy(it.thin).applyQuaternion(it.q);if(w1.dot(nn)<0)nn.negate();qf.setFromUnitVectors(w1,nn);it.q.premultiply(dq.set(0,0,0,1).slerp(qf,Math.min(1,dt*6)));it.w.multiplyScalar(.8)}
   it.rest=it.t>3&&it.v.lengthSq()<.2?it.rest+dt:0;
   if(it.wheel){it.o.position.copy(it.p);it.o.quaternion.copy(it.q)}else{it.o.quaternion.copy(it.q);it.o.position.copy(it.p).sub(w1.copy(it.mid).setX(it.mid.x*NARROW).applyQuaternion(it.q))}}
  for(const[sw,k]of[[rocks,.5],[shards,.3]]){if(!sw.m.visible)continue;sw.list.forEach((a,i)=>{if(a.on){if(a.t<6)fly(a,dt,a.size*k,.35);sc.set(a.size,a.size*(sw===shards?.35:.8),a.size)}else sc.set(0,0,0);sw.m.setMatrixAt(i,mt.compose(a.p,a.q,sc))});sw.m.instanceMatrix.needsUpdate=true}}
 function smokeStep(dt){for(const o of puffs){if(!o.visible)continue;o.age+=dt;const k=o.age/o.life;if(k>=1){o.visible=false;continue}o.v.multiplyScalar(Math.exp(-dt*(o.smoke?.4:1.8)));o.position.addScaledVector(o.v,dt);o.scale.setScalar(o.size*(.5+k*o.grow));o.material.opacity=o.top*Math.min(1,k*8)*(1-k)}}
 // ---------- phases: tip, tumble, rest (two seconds), fade ----------
 let lipTo=0;const fade=$('fade');let puffT=0;
 const api={get from(){return from},get phase(){return phase},get hits(){return hits},get gone(){return gone},get level(){return level},pos,vel,get held(){return held},ground,
  // o: where it leaves the road, and its speed along the road and towards the drop
  start(o){phase='tip';through=!!o.through;t=still=hits=held=settle=scrape=0;lastBig=-9;engine=true;J.updateMatrixWorld();q.copy(J.quaternion);pos.copy(COM).applyQuaternion(q).add(J.position);
   const p=at(o.s),c=Math.sin(p.g);from=o.s;st.s=o.s;cols.clear();turns=inTurns(o.s)||sheer(o.s)<.8;if(turns)survey(p.x,p.z);lip=rightEdge(o.s)+.08;lipTo=through?lip:Math.min(lip,o.l+.12); // the edge crumbles away under it
   // it leaves with the speed and direction it had
   const out=w1.set(-Math.cos(p.th)*DROP,0,Math.sin(p.th)*DROP);vel.set(Math.sin(p.th)*o.vs,o.vs*c,Math.cos(p.th)*o.vs).addScaledVector(out,o.vl+(through?.9:.55));ang.set(Math.sin(p.th),0,Math.cos(p.th)).multiplyScalar((through?.2:.62)*DROP);
   if(through)ang.addScaledVector(w2.set(Math.cos(p.th),0,-Math.sin(p.th)),.75); // nose first through the planks
   BALLS.forEach((b,i)=>{b.off=false;b.hit=-9;b.wheel=i<4;if(i<4)b.r=.44});for(const b of J.beams)b.visible=false;hideRiders();document.body.classList.add('falling');
   w1.copy(world(o.s,rightEdge(o.s),-.2));toss(rocks,w1.clone(),12,.2,1.2,vel);cloud(w1.clone(),5,1.3,1.2);shotReset=true},
  step(dt){for(let n=Math.max(1,Math.ceil(dt/.0084)),h=dt/n;n--;){if(phase!=='rest'&&phase!=='fade')sub(h);else t+=h}looseStep(dt);if(dirty)rebuild();
   if(phase==='tip'&&t>1)phase='tumble';
   const moving=phase==='tip'||phase==='tumble';sound.grind(phase==='tumble'&&contacts.length?clamp(scrape/9,0,1):0);
   puffT+=dt;if(moving&&contacts.length&&scrape>1.5&&puffT>.07){puffT=0;const b=contacts[R()*contacts.length|0];puffAt(w1.copy(pos).add(b.arm),.7+R()*.8,tmp.copy(vel).multiplyScalar(.2),false,1.2);if(R()<.4)toss(rocks,w1.clone(),1,.12,1.6,vel)}
   if(!moving||hits>2){shade+=dt;if(shade>.17){shade=0;puffAt(w1.set(rs()*.3,1.2,1.1).sub(COM).applyQuaternion(q).add(pos),.9+R()*.5,tmp.set(.5+rs()*.3,1.9+R()*.6,rs()*.3),true,3)}}
   if(moving){still=vel.length()<.9&&ang.length()<.7&&t>2?still+dt:0;if(still>.25||t>11&&contacts.length&&vel.length()<4){phase='rest';held=0;engine=false;finish();sound.silence()}}
   else{held+=dt;if(phase==='rest'&&held>=2){phase='fade';held=0}if(phase==='fade')fade.style.opacity=Math.min(1,held/.7)}
   J.position.copy(pos).sub(w1.copy(COM).applyQuaternion(q));J.quaternion.copy(q);hideRiders();return phase==='fade'&&held>.85},
  smokeStep,
  reset(){phase='';for(const k in gone)delete gone[k];for(const k in level)level[k]=0;if(mine)WEAR.value.set(0,0,0,0);hits=0;rebuild();J.dark=false;for(const o of[...J.panes,...J.plates,...J.lamps,...J.glow,...J.beams,...J.wheels,...J.riders,J.spare,J.flag])o.visible=true;for(const it of items){it.on=false;it.o.visible=false}items.length=0;for(const sw of[rocks,shards]){sw.m.visible=false;for(const a of sw.list)a.on=false}for(const o of puffs)o.visible=false;document.body.classList.remove('falling');fade.style.opacity=0;sound.silence();chip=knock[0]=knock[1]=0},
  // ---------- small damage while driving: looks only ----------
  bump(kind,k){const w=WEAR.value;if(kind==='wall'||kind==='outer'){const W=kind==='wall'?DROP<0?'R':'L':DROP<0?'L':'R',c=W==='R'?'x':'w',edge=kind==='wall'?leftEdge(S)+.15:rightEdge(S)-.15;w[c]=Math.min(1,w[c]+.22+k*.12);knock[0]++;dent('wingF'+W,1);if(knock[0]>1||k>1.4)dent('door'+W,1);if(knock[0]>2||k>2)dent('side'+W,1);if(knock[0]>3)dent('wingB'+W,1);if(k>1.8){w.y=Math.min(1,w.y+.3);dent('bumperF',1)}cloudAt(S+1.2,edge,.6,3);sound.crunch(.12+Math.min(.3,k*.1))}
   else if(kind==='scrape'){const c=DROP<0?'x':'w';w[c]=Math.min(.85,w[c]+k*.1)}
   else if(kind==='nose'){w.y=Math.min(1,w.y+.4);dent('bumperF',1);dent('bonnet',1);sound.crunch(.3)}
   else if(kind==='stones'){chip+=k;if(chip>1){chip=0;knock[1]++;w.z=Math.min(1,w.z+.2);if(knock[1]>2)dent('wingF'+(R()<.5?'L':'R'),1);if(knock[1]>4)dent('door'+(R()<.5?'L':'R'),1);sound.clank(.12)}}
   if(dirty)rebuild()},
  // the other jeep's dents from being hit on the road
  knock(kind,k){if(kind==='nose'){dent('bumperF',k>3?2:1);dent('bonnet',1);if(k>5)lights()}else{const a=S<os?'F':'B';dent('wing'+a+'L',1);dent('wing'+a+'R',1);if(k>2){dent('doorL',1);dent('doorR',1)}}if(dirty)rebuild()},
  scrapeEdge(dt){puffT+=dt;if(puffT>.11){puffT=0;cloudAt(S+rs()*1.2,rightEdge(S)+.05,.45,1)}}};
 let chip=0;const knock=[0,0]; // knocks so far this stage: wall, stones
 const cloudAt=(s,l,size,n)=>cloud(world(s,l,.25),n,size,.8),hideRiders=()=>{for(const r of J.riders)r.visible=false};
 // by the time it stops, it is a wreck, however it got there
 function finish(){lights();smash();spill();spareOff();for(const n of['roof','doorL','doorR','bumperF'])tear(n);if([0,1,2,3].filter(i=>gone['w'+i]).length<2){wheelOff(DROP<0?2:0);wheelOff(1)}for(const n in ready)dent(n,2);rebuild();say(mine?'Everyone jumped clear in time. The jeep did not.':'Its driver jumped clear in time. The jeep did not.',9)}
 return api};
// crash: whichever jeep is falling, normally yours. The other one's is prepared while the menu is showing
const myCrash=makeCrash(me,true);let crash=myCrash,otherCrash=null;const rivalCrash=()=>otherCrash=otherCrash||makeCrash(other,false);setTimeout(rivalCrash,1200);
const bump=myCrash.bump;
// the camera for a fall: a wide shot from out over the gorge that follows the jeep down, falling further back all the way to the wreck
// when a ridge gets between them it swings round or climbs until it can see the jeep again.
let shotReset=true;const shot={p:new THREE.Vector3(),to:new THREE.Vector3(),look:new THREE.Vector3(),n:new THREE.Vector3(),q:new THREE.Vector3(),pick:0,wait:0};
const SHOTS=[[0,0],[.55,0],[-.55,0],[1,0],[-1,0],[1.6,0],[-1.6,0],[0,3],[.8,3],[-.8,3],[-1.5,3],[0,6],[1,6],[-1,6],[0,11],[0,20]];
const inView=from=>{const st={s:crash.from};for(let k=0;k<11;k++){const q=shot.q.copy(from).lerp(crash.pos,k/12);q.y+=.6;if(crash.ground(q.x,q.y-(k?0:1.8),q.z,st,shot.n)>-.25)return false}return true};
function fallShot(dt){const t=fall,far=ease(.6,4.5,t),p=at(crash.from),d=7.5+far*8,up=2.2+far*.9,near=crash.phase==='rest'||crash.phase==='fade'?1-.24*ease(0,2.2,crash.phase==='rest'?crash.held:2.2):1;
 const aim=([turn,rise])=>{const a=turn+.65+far*.35,o=-Math.cos(p.th)*DROP,w=Math.sin(p.th)*DROP,c=Math.cos(a)*d*near,s=-Math.sin(a)*d*near;return shot.to.set(crash.pos.x+o*c+Math.sin(p.th)*s,crash.pos.y+up+rise,crash.pos.z+w*c+Math.cos(p.th)*s)};
 shot.wait-=dt;if(shotReset||shot.wait<0){shot.wait=.2;if(shotReset){shot.pick=0;shot.late=0}
  // for the last part of the fall, and again once it has stopped, it takes the lowest angle that has a clear view
  const late=crash.phase==='rest'?2:t>4.4?1:0;if(late>shot.late){shot.late=late;if(SHOTS[shot.pick][1]>0)shot.pick=0}
  if(!inView(aim(SHOTS[shot.pick]))){const k=SHOTS.findIndex(q=>inView(aim(q)));if(k>=0)shot.pick=k}}
 aim(SHOTS[shot.pick]);
 const lost=!shotReset&&t>1&&!inView(cam.position)&&inView(shot.to);
 if(shotReset||(lost&&(shot.lost+=dt)>.35)){shot.p.copy(shot.to);shot.look.copy(crash.pos);shotReset=false;shot.lost=0}else{if(!lost)shot.lost=0;shot.p.lerp(shot.to,1-Math.exp(-dt*(2.2+far+(lost?4:0))));shot.look.lerp(crash.pos,1-Math.exp(-dt*9))}
 cam.position.copy(shot.p);cam.lookAt(shot.look);return 50}

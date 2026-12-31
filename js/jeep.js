// Jeep model (old canvas-top hill jeep), the jeeps and the finish banner
// Parts are merged by material, so a whole jeep body is only a few draw calls.
const paintMat=surface({vertexColors:true,roughness:.42},{rim:.16});
const mattMat=surface({vertexColors:true,roughness:.8},{rim:.18});
const clothMat=surface({vertexColors:true,roughness:.95},{sss:.55,glow:'#ffd9a0',rim:.12}),skinMat=surface({vertexColors:true,roughness:.7},{sss:.4,rim:.15});
const glassMat=surface({color:'#a9c0c8',transparent:true,opacity:.22,roughness:.05,depthWrite:false,fog:false});
// collects shapes, then builds one mesh; dust settles on the lower parts
function kit(dusty=true){const pos=[],nor=[],col=[],c=new THREE.Color(),d=new THREE.Color('#a89c8a'),q=new THREE.Color();
 const k={put(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));m.setPosition(x,y,z);
   const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(m),p=g.attributes.position,n=g.attributes.normal;c.set(color);
   for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));q.copy(c);if(dusty)q.lerp(d,Math.max(.04,Math.min(.6,(1.15-p.getY(i))*.9)));q.convertSRGBToLinear();col.push(q.r,q.g,q.b)}return k},
  box(w,h,l,color,x,y,z,rx,ry,rz){return k.put(new THREE.BoxGeometry(w,h,l),color,x,y,z,rx,ry,rz)},
  rod(a,b,r,color){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,D.length(),6);
   g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize())));return k.put(g,color,...A.add(B).multiplyScalar(.5).toArray())},
  geo(){const g=new THREE.BufferGeometry();for(const[n,a]of[['position',pos],['normal',nor],['color',col]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,3));return g}};return k}
// a flat side profile (length, height) given thickness across the jeep, centred on x
function side(points,thick,arch){const s=new THREE.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));if(arch)arch(s);
 const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:8});g.translate(0,0,-thick/2);g.rotateY(-Math.PI/2);return g}
const wheelGeo=(()=>{const k=kit(false),R=Math.PI/2,T='#2a2826';k.put(new THREE.CylinderGeometry(.44,.44,.27,22),T,0,0,0,0,0,R);
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2;for(const e of[-1,1]){const b=a+(e>0?.17:0);k.box(.15,.036,.085,'#37332f',e*.085,Math.cos(b)*.445,Math.sin(b)*.445,b,0,0)}}
 for(const e of[-1,1]){k.put(new THREE.CylinderGeometry(.27,.27,.02,18),'#8d877c',e*.137,0,0,0,0,R);k.put(new THREE.CylinderGeometry(.2,.2,.02,18),'#5f5a52',e*.146,0,0,0,0,R);k.put(new THREE.CylinderGeometry(.08,.09,.07,10),'#b5aea0',e*.165,0,0,0,0,R);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;k.box(.02,.045,.045,'#c9c3b6',e*.158,Math.cos(a)*.135,Math.sin(a)*.135,a,0,0)}}
 return k.geo()})();
function plate(text){const t=document.createElement('canvas');t.width=128;t.height=48;const x=t.getContext('2d');x.fillStyle='#17181a';x.fillRect(0,0,128,48);x.strokeStyle='#d8d4c8';x.lineWidth=3;x.strokeRect(3,3,122,42);x.fillStyle='#eae6da';x.font='bold 25px sans-serif';x.textAlign='center';x.fillText(text,64,33);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(t),color:'#888'})}
function rider(shirt,cap){const k=kit(false),skin='#a87350';
 const body=new THREE.CylinderGeometry(.17,.21,.5,10);body.scale(1.15,1,.8);k.put(body,shirt,0,-.02,0);
 const sh=new THREE.SphereGeometry(.2,10,6);sh.scale(1.12,.5,.75);k.put(sh,shirt,0,.23,0);
 for(const x of[-.23,.23])k.rod([x,.2,0],[x*1.05,-.14,.12],.06,shirt);
 k.put(new THREE.CylinderGeometry(.06,.07,.12,8),skin,0,.33,0);const head=new THREE.SphereGeometry(.135,12,9);head.scale(.92,1.14,1);k.put(head,skin,0,.47,0);
 if(cap){k.put(new THREE.CylinderGeometry(.15,.16,.06,12),'#c9b48e',0,.55,0);k.put(new THREE.CylinderGeometry(.125,.15,.05,12),'#d8c6a4',0,.6,0)}
 else{const hair=new THREE.SphereGeometry(.148,12,7,0,7,0,1.5);hair.scale(.95,1.1,1);k.put(hair,'#1f1815',0,.49,-.015)}
 return k.geo().translate(0,-.13,0)}
function jeep(color,number,cloth='#a39878'){const g=new THREE.Group();g.wheels=[];g.brake=[];g.rev=[];g.fronts=[];g.riders=[];
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(4,6),new THREE.MeshBasicMaterial({map:soft('rgba(12,10,9,.95)','rgba(20,18,16,0)'),transparent:true,depthWrite:false,fog:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.08;g.add(sh);
 const p=kit(),m=kit(),cl=kit(),BLK='#262524',MET='#55524c',IN='#3b3833';
 // painted body: tub sides with a low door opening and wheel arch, floor, tailgate
 const tub=side([[-1.68,.66],[-1.68,1.3],[-.5,1.3],[-.36,1.02],[.28,1.02],[.42,1.3],[.56,1.3],[.56,.6],[-.5,.6]],.05,s=>{s.lineTo(-.53,.72);s.absarc(-1.05,.6,.56,.22,Math.PI-.12,false)});
 for(const x of[-.76,.76])p.put(tub,color,x);
 p.box(1.52,.64,.05,color,0,.98,-1.68);for(const x of[-.5,.5])p.box(.03,.56,.02,color,x,.98,-1.715);p.box(1.56,.05,.07,color,0,1.31,-1.68);
 p.box(1.52,.3,.05,color,0,1.17,.54);
 // rear and front wings
 for(const x of[-.95,.95]){p.box(.36,.04,1.0,color,x,1.06,1.1);p.box(.36,.04,.3,color,x,1.0,1.7,.45);p.box(.36,.04,.46,color,x,.9,.5,-.85);p.box(.34,.05,1.04,color,x,1.1,-1.05);p.box(.03,.1,1.04,color,x*1.17,1.05,-1.05)}
 // bonnet tapering to a flat slotted grille
 const hood=new THREE.BoxGeometry(1.36,.36,1.1,6,1,1),hp=hood.attributes.position;for(let i=0;i<hp.count;i++){const f=(hp.getZ(i)+.55)/1.1,x=hp.getX(i);hp.setX(i,x*(1-.2*f));if(hp.getY(i)>0)hp.setY(i,.18+.06*(1-(x/.68)**2)-.05*f)}hood.computeVertexNormals();
 p.put(hood,color,0,1.15,1.08);p.box(1.14,.56,.06,color,0,1.02,1.65);
 for(const x of[-.3,.3])m.box(.03,.04,.12,MET,x,1.36,1.5);m.box(.9,.62,.9,BLK,0,.82,1.1);
 for(let i=-3;i<=3;i++)m.box(.055,.36,.03,'#12110f',i*.095,1.05,1.675);
 // frame, bumpers, tow hooks, steps, mud flaps
 for(const x of[-.42,.42])m.box(.12,.14,3.5,BLK,x,.6,0);m.box(1.5,.04,2.2,IN,0,.68,-.55);
 for(const z of[-1.05,1.05])m.rod([-.85,.47,z],[.85,.47,z],.06,BLK);
 m.box(1.85,.16,.1,BLK,0,.66,1.88);for(const x of[-.45,.45]){m.box(.1,.12,.25,BLK,x,.66,1.75);m.box(.07,.1,.1,'#8a3a28',x,.78,1.88)}
 m.box(1.7,.14,.1,BLK,0,.62,-1.82);for(const x of[-.95,.95])m.box(.36,.5,.025,'#1c1b1a',x,.6,-1.62);
 for(const x of[-.86,.86])m.box(.2,.05,.72,MET,x,.58,-.05);
 // cabin: dash, steering wheel on the right-hand side, seats
 m.box(1.46,.2,.12,IN,0,1.28,.44);const sw=new THREE.TorusGeometry(.17,.02,6,16);m.put(sw,'#1a1918',-.4,1.42,.24,-.45);m.rod([-.4,1.42,.24],[-.4,1.25,.45],.025,BLK);
 for(const x of[-.4,.4]){m.box(.5,.14,.46,'#4b4037',x,1.02,-.14);m.box(.5,.46,.1,'#4b4037',x,1.24,-.38,-.12)}m.box(1.3,.14,.4,'#4b4037',0,1.02,-1.02);m.box(1.3,.3,.1,'#4b4037',0,1.18,-1.27,-.12);
 // windscreen frame and hoops
 for(const x of[-.72,.72])p.rod([x,1.3,.56],[x,2.03,.42],.03,color);p.rod([-.72,1.34,.555],[.72,1.34,.555],.03,color);p.rod([-.72,2.03,.42],[.72,2.03,.42],.03,color);p.rod([0,1.34,.555],[0,2.03,.42],.015,color);
 for(const z of[-.52,-1.6])for(const x of[-.72,.72])m.rod([x,1.3,z],[x,2.08,z],.024,BLK);
 for(const x of[-.35,.35])m.rod([x,1.38,.58],[x*.6,1.72,.52],.01,BLK);
 // canvas roof: gently sagging between hoops, short side curtains, rear corners and a rolled-up back flap
 {const nx=8,nz=10,pos=[],idx=[],row=nx+5;for(let j=0;j<=nz;j++){const f=j/nz,z=.5-f*2.2,sag=-.035*Math.abs(Math.sin(f*Math.PI*2));
   const line=[[-.84,1.86+.02*Math.sin(j*2.1)],[-.82,2.02]];for(let i=0;i<=nx;i++){const u=i/nx*2-1;line.push([u*.78,2.1+.09*(1-u*u)+sag*(1-u*u*.5)])}line.push([.82,2.02],[.84,1.86+.02*Math.sin(j*1.7+1)]);
   for(const[x,y]of line)pos.push(x,y,z)}
  for(let j=0;j<nz;j++)for(let i=0;i<row-1;i++){const a=j*row+i,b=a+row;idx.push(a,b,a+1,b,b+1,a+1)}
  const top=new THREE.BufferGeometry();top.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));top.setIndex(idx);top.computeVertexNormals();cl.put(top,cloth)}
 m.box(1.5,.02,2.05,'#5c5442',0,2.0,-.6);
 const seam='#6f6753'; {const back=new THREE.Shape();back.moveTo(-.81,1.92);back.lineTo(.81,1.92);back.lineTo(.81,2.03);for(let i=8;i>=0;i--){const u=i/4-1;back.lineTo(u*.78,2.1+.09*(1-u*u))}back.lineTo(-.81,2.03);cl.put(new THREE.ExtrudeGeometry(back,{depth:.02,bevelEnabled:false}),cloth,0,0,-1.705)}for(const x of[-.66,.66])cl.box(.3,.74,.025,cloth,x,1.68,-1.68);for(const x of[-.79,.79])cl.box(.02,.74,.34,cloth,x,1.68,-1.52);
 m.put(new THREE.CylinderGeometry(.065,.065,1.04,10),seam,0,1.92,-1.72,0,0,Math.PI/2);for(const x of[-.32,.32])m.box(.04,.17,.15,'#4a4234',x,1.92,-1.72);
 // rear details: spare wheel, jerry can, lamp housings; mirrors
 m.box(.3,.3,.1,BLK,.22,1.02,-1.74);m.box(.26,.36,.14,'#4d5a3c',-.52,1.23,-1.79);m.box(.1,.04,.05,BLK,-.52,1.43,-1.79);
 for(const x of[-.86,.86]){m.rod([x*.86,1.45,.54],[x*1.12,1.6,.5],.012,BLK);m.box(.15,.2,.03,BLK,x*1.16,1.62,.5)}
 for(const x of[-.44,.44]){m.put(new THREE.CylinderGeometry(.125,.125,.06,16),MET,x,1.13,1.68,Math.PI/2);m.put(new THREE.SphereGeometry(.055,8,6),'#c9782c',x*2.1,1.12,1.6)}
 g.add(new THREE.Mesh(p.geo(),paintMat),new THREE.Mesh(m.geo(),mattMat),new THREE.Mesh(cl.geo(),clothMat));
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.42,.7),glassMat);glass.position.set(0,1.69,.487);glass.rotation.x=-.19;g.add(glass);
 const pm=plate(number);for(const[x,y,z,r]of[[-.52,.8,-1.72,Math.PI],[0,.66,1.935,0]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.42,.15),pm);q.position.set(x,y,z);q.rotation.y=r;g.add(q)}
 const spare=new THREE.Mesh(wheelGeo,mattMat);spare.position.set(.22,1.05,-1.9);spare.rotation.y=Math.PI/2;spare.scale.setScalar(.88);g.add(spare);
 const lens=new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.3,3.1)});for(const x of[-.44,.44]){const l=new THREE.Mesh(new THREE.CircleGeometry(.105,16),lens);l.position.set(x,1.13,1.715);g.add(l);sprite('#fff0c4',.18,.5,.5,new THREE.Vector3(x,1.13,1.78),g)}
 // working brake and reverse lights
 for(const x of[-1,1]){const lamp=(w,h,c,lx,ly,glow,size,list)=>{const l=new THREE.Mesh(new THREE.BoxGeometry(w,h,.05),new THREE.MeshBasicMaterial({color:lin(c)}));l.position.set(lx,ly,-1.73);g.add(l);
   list.push([l.material,sprite(glow,0,size,size,new THREE.Vector3(lx,ly,-1.84),g,{blending:THREE.AdditiveBlending}).material])};
  lamp(.13,.17,'#5a1512',x*.86,1.2,'#ff2010',1.2,g.brake);lamp(.13,.1,'#8d8a88',x*.86,1.05,'#f4f8ff',1,g.rev)}
 for(const[x,z,c,cap]of[[-.4,-.15,'#8c98a3',1],[.4,-.15,'#a8483f',0],[-.12,-1,'#3f7f7a',0]]){const r=new THREE.Mesh(rider(c,cap),skinMat);r.position.set(x,1.45,z);g.add(r);g.riders.push(r)}
 for(const x of[-.95,.95])for(const z of[1.05,-1.05]){const k=new THREE.Mesh(wheelGeo,mattMat);k.position.set(x,.47,z);k.rotation.order='YXZ';g.add(k);g.wheels.push(k);if(z>0)g.fronts.push(k)}
 g.rotation.order='YXZ';g.traverse(o=>{if(o.isMesh&&o.material!==glassMat&&!o.material.transparent)o.castShadow=o.receiveShadow=true});g.children.forEach(o=>{if(o.material===clothMat)o.castShadow=false});scene.add(g);return g}
const me=jeep('#dd9a16','GLT 4471'),other=jeep('#b3221c','GLT 1208','#b0a58a');
// a blue jeep already parked past the finish line
{const p=jeep('#1f3fa0','GLT 3056','#6d6a58');p.position.copy(world(END+9,-2));p.rotation.set(-Math.atan(.11),at(END+9).th-.06,0)}
const flag=add(new THREE.BoxGeometry(6.6,.7,.15),mat('#ffe45c'),world(END,0,4));flag.rotation.y=at(END).th;
for(const l of[-3.1,3.1])add(new THREE.BoxGeometry(.2,4.2,.2),mat('#5a3a22'),world(END,l,2.1));

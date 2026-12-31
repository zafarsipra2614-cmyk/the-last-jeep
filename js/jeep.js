// Jeep model (old canvas-top hill jeep), the jeeps and the finish banner
// Parts are merged by material, so a whole jeep body is only a few draw calls.
// Road dirt: dried mud thrown up from the wheels, dust in streaks, and dull patches in the polish
const dirt=(sh,amount)=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;float mud;'+NOISE.split('float fbm')[0]).replace('#include <map_fragment>',`#include <map_fragment>
 mud=clamp(smoothstep(1.05,.5,vO.y+(vnoise(vO*5.)-.5)*.5)*.95+smoothstep(.6,.95,vnoise(vec3(vO.x*7.,vO.y*1.6,vO.z*7.)))*.35+(vnoise(vO*23.)-.45)*.25,0.,1.)*${amount};`).replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.175,.12)*(.7+.6*vnoise(vO*31.)),mud);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,min(1.,mud*1.5));')};
const paintMat=surface({vertexColors:true,roughness:.38,metalness:.35,envMapIntensity:.95},{rim:.2,patch(sh){dirt(sh,'.72');sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n// old paint: the sun gives a soft sheen, not a blinding patch\nreflectedLight.directSpecular=reflectedLight.directSpecular/(1.+3.5*reflectedLight.directSpecular);')}});// the player's own paint also shows wear: x wall side, y nose, z stones thrown up from below, w drop side (0 to 1, see crash.js)
const WEAR={value:new THREE.Vector4(0,0,0,0)};
const paintMe=surface({vertexColors:true,roughness:.38,metalness:.35,envMapIntensity:.95},{rim:.2,patch(sh){dirt(sh,'.72');sh.uniforms.uWear=WEAR;sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=reflectedLight.directSpecular/(1.+3.5*reflectedLight.directSpecular);')
 .replace('varying vec3 vO;','varying vec3 vO;uniform vec4 uWear;').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.6,bare);`).replace('mud);',`mud);
 {float low=smoothstep(1.25,.7,vO.y),k=max(max(uWear.x*smoothstep(.55,.8,vO.x*${DROP.toFixed(1)}),uWear.w*smoothstep(.55,.8,-vO.x*${DROP.toFixed(1)})),max(uWear.y*smoothstep(1.3,1.6,vO.z),uWear.z*low*.8));
  float lines=vnoise(vec3(vO.x*4.,vO.y*46.,vO.z*1.7)),chips=vnoise(vO*vec3(34.,34.,30.));
  bare=k*max(smoothstep(.86-.34*k,.94-.3*k,lines),smoothstep(.9-.2*k,.96-.2*k,chips));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.07,.035),vec3(.42,.41,.39),smoothstep(.45,.75,bare)),bare);}`).replace('float mud;','float mud,bare=0.;')}});
const mattMat=surface({vertexColors:true,roughness:.75},{rim:.12,patch(sh){dirt(sh,'.7 /* matt */')}});
// canvas: woven, sagging and creased, with light coming through it
const clothMat=surface({vertexColors:true,roughness:.95},{sss:.35,glow:'#ffd9a0',rim:.1,patch(sh){dirt(sh,'.8');sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 q=vec3(vO.x*4.+vO.y*2.,vO.y*7.,vO.z*3.5);float e=.05,a=vnoise(q);normal=normalize(normal+(vec3(vnoise(q+vec3(e,0,0)),vnoise(q+vec3(0,e,0)),vnoise(q+vec3(0,0,e)))-a)*7.*vec3(.6,.8,.6));}`)}});
const skinMat=surface({vertexColors:true,roughness:.7},{sss:.4,rim:.15});
const smokedMat=surface({color:'#1c2124',transparent:true,opacity:.62,roughness:.12,depthWrite:false,fog:false,envMapIntensity:1.6});
const glassMat=surface({color:'#a9c0c8',transparent:true,opacity:.22,roughness:.05,depthWrite:false,fog:false});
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
const NARROW=.85;
// The jeep is built from named parts, each with painted, plain and canvas pieces. They are merged into three meshes, so a whole jeep
// costs the same to draw however many parts it has. crash.js swaps in dented parts and pulls parts off by merging again.
function assemble(g,pick=n=>g.parts[n]){const lists=[[],[],[]];for(const n in g.parts){const q=pick(n);if(q)q.forEach((r,i)=>{if(r[0].length)lists[i].push(r)})}
 g.skin.forEach((m,i)=>{if(m.geometry!==g.whole?.[i])m.geometry.dispose();m.geometry=merge(lists[i])})}
function jeep(color,number,cloth='#a39878',mine=false){const g=new THREE.Group(),b=new THREE.Group();g.body=b;g.add(b);g.wheels=[];g.brake=[];g.rev=[];g.glow=[];g.fronts=[];g.riders=[];g.panes=[];g.plates=[];g.lamps=[];g.beams=[];
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(4,6),new THREE.MeshBasicMaterial({map:soft('rgba(12,10,9,.95)','rgba(20,18,16,0)'),transparent:true,depthWrite:false,fog:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.08;g.add(sh);
 const kits={};let p,m,cl;const use=n=>{[p,m,cl]=kits[n]=kits[n]||[kit(),kit(),kit()]};const lr=x=>x>0?'L':'R';use('core');const BLK='#262524',MET='#55524c',IN='#3b3833';
 // painted body: tub sides with a low door opening and wheel arch, floor, tailgate
 const tub=side([[-1.68,.66],[-1.68,1.3],[-.5,1.3],[-.36,1.02],[.28,1.02],[.42,1.3],[.56,1.3],[.56,.6],[-.5,.6]],.05,s=>{s.lineTo(-.53,.72);s.absarc(-1.05,.6,.56,.22,Math.PI-.12,false)});
 for(const x of[-.76,.76]){use('side'+lr(x));p.put(tub,color,x)}
 // low doors in the openings
 for(const x of[-.79,.79]){use('door'+lr(x));p.box(.035,.6,.86,color,x,1.0,-.02);p.box(.045,.03,.84,color,x,1.29,-.02);m.box(.03,.03,.13,'#b9b6ad',x*1.035,1.17,-.32);for(const y of[.86,1.14])m.box(.03,.05,.09,'#262524',x*1.03,y,.38)}use('core');
 p.box(1.52,.64,.05,color,0,.98,-1.68);for(const x of[-.5,.5])p.box(.03,.56,.02,color,x,.98,-1.715);p.box(1.56,.05,.07,color,0,1.31,-1.68);
 p.box(1.52,.3,.05,color,0,1.17,.54);
 // rear and front wings
 for(const x of[-.95,.95]){use('wingF'+lr(x));p.box(.36,.04,1.0,color,x,1.06,1.1);p.box(.36,.04,.3,color,x,1.0,1.7,.45);p.box(.36,.04,.46,color,x,.9,.5,-.85);use('wingB'+lr(x));p.box(.34,.05,1.04,color,x,1.1,-1.05);p.box(.03,.1,1.04,color,x*1.17,1.05,-1.05)}use('bonnet');
 // bonnet tapering to a flat slotted grille
 const hood=new THREE.BoxGeometry(1.36,.36,1.1,6,1,1),hp=hood.attributes.position;for(let i=0;i<hp.count;i++){const f=(hp.getZ(i)+.55)/1.1,x=hp.getX(i);hp.setX(i,x*(1-.2*f));if(hp.getY(i)>0)hp.setY(i,.18+.06*(1-(x/.68)**2)-.05*f)}hood.computeVertexNormals();
 p.put(hood,color,0,1.15,1.08);use('core');p.box(1.14,.56,.06,color,0,1.02,1.65);
 use('bonnet');for(const x of[-.3,.3])m.box(.03,.04,.12,MET,x,1.36,1.5);
 // bonnet hinge along the middle, and pressed cooling slots
 m.rod([0,1.388,.56],[0,1.34,1.62],.011,BLK);for(const x of[-1,1])for(let i=0;i<5;i++)p.box(.2,.018,.03,color,x*.27,1.374-i*.004,.82+i*.085,-.3);use('core');m.box(.9,.62,.9,BLK,0,.82,1.1);
 for(let i=-3;i<=3;i++){m.box(.055,.36,.03,'#0c0c0b',i*.085,1.05,1.675);if(i<3)m.box(.014,.38,.04,'#b9b6ad',(i+.5)*.085,1.05,1.685)}
 // frame, bumpers, tow hooks, steps, mud flaps
 for(const x of[-.42,.42])m.box(.12,.14,3.5,BLK,x,.6,0);m.box(1.5,.04,2.2,IN,0,.68,-.55);
 for(const z of[-1.05,1.05])m.rod([-.85,.47,z],[.85,.47,z],.06,BLK);
 use('bumperF');m.box(1.9,.2,.13,BLK,0,.66,1.88);for(const x of[-.34,.34])m.rod([x,.74,1.93],[x,1.02,1.93],.028,BLK);m.rod([-.34,1.02,1.93],[.34,1.02,1.93],.028,BLK);for(const x of[-.45,.45]){m.box(.1,.12,.25,BLK,x,.66,1.75);m.box(.07,.1,.1,'#8a3a28',x,.78,1.88)}
 use('bumperB');m.box(1.7,.14,.1,BLK,0,.62,-1.82);for(const x of[-.95,.95])m.box(.36,.5,.025,'#1c1b1a',x,.6,-1.62);use('core');
 for(const x of[-.86,.86])m.box(.2,.05,.72,MET,x,.58,-.05);
 // cabin: dash, steering wheel on the right-hand side, seats
 m.box(1.46,.2,.12,IN,0,1.28,.44);m.rod([-.4,1.42,.24],[-.4,1.25,.45],.025,BLK);
 // steering wheel: its own part, so it can turn
 {const w=kit(false);w.put(new THREE.TorusGeometry(.17,.014,8,32),'#1a1918');for(const a of[0,2.1,-2.1])w.box(.024,.16,.012,'#6b675f',Math.sin(a)*.085,-Math.cos(a)*.085,.004,0,0,a);w.put(new THREE.CylinderGeometry(.04,.045,.03,16),'#1a1918',0,0,-.004,Math.PI/2);
  g.steering=new THREE.Group();g.steering.position.set(-.4,1.42,.24);g.steering.rotation.x=.45;g.steering.rim=new THREE.Mesh(w.geo(),mattMat);g.steering.add(g.steering.rim);b.add(g.steering)}
 for(const x of[-.4,.4]){m.box(.5,.14,.46,'#4b4037',x,1.02,-.14);m.box(.5,.46,.1,'#4b4037',x,1.24,-.38,-.12)}m.box(1.3,.14,.4,'#4b4037',0,1.02,-1.02);m.box(1.3,.3,.1,'#4b4037',0,1.18,-1.27,-.12);
 // windscreen frame and hoops
 use('frame');for(const x of[-.72,.72])p.rod([x,1.3,.56],[x,2.03,.42],.03,color);p.rod([-.72,1.34,.555],[.72,1.34,.555],.03,color);p.rod([-.72,2.03,.42],[.72,2.03,.42],.03,color);p.rod([0,1.34,.555],[0,2.03,.42],.015,color);
 use('roof');for(const z of[-.52,-1.6])for(const x of[-.72,.72])m.rod([x,1.3,z],[x,2.08,z],.024,BLK);
 use('frame');for(const x of[-.35,.35])m.rod([x,1.38,.58],[x*.6,1.72,.52],.01,BLK);
 // canvas roof: gently sagging between hoops, short side curtains, rear corners and a rolled-up back flap
 use('roof');{const nx=8,nz=10,pos=[],idx=[],row=nx+5;for(let j=0;j<=nz;j++){const f=j/nz,z=.5-f*2.2,sag=-.035*Math.abs(Math.sin(f*Math.PI*2));
   const line=[[-.84,1.86+.02*Math.sin(j*2.1)],[-.82,2.02]];for(let i=0;i<=nx;i++){const u=i/nx*2-1;line.push([u*.78,2.1+.09*(1-u*u)+sag*(1-u*u*.5)])}line.push([.82,2.02],[.84,1.86+.02*Math.sin(j*1.7+1)]);
   for(const[x,y]of line)pos.push(x,y,z)}
  for(let j=0;j<nz;j++)for(let i=0;i<row-1;i++){const a=j*row+i,b=a+row;idx.push(a,b,a+1,b,b+1,a+1)}
  const top=new THREE.BufferGeometry();top.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));top.setIndex(idx);top.computeVertexNormals();cl.put(top,cloth)}
 m.box(1.5,.02,2.05,'#5c5442',0,2.0,-.6);
 const seam='#6f6753'; const hole=(sh,x,y,w,h,r=.06)=>{const p=new THREE.Path();p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);sh.holes.push(p)};
 {const back=new THREE.Shape();back.moveTo(-.81,1.27);back.lineTo(.81,1.27);back.lineTo(.81,2.03);for(let i=8;i>=0;i--){const u=i/4-1;back.lineTo(u*.78,2.1+.09*(1-u*u))}back.lineTo(-.81,2.03);hole(back,-.5,1.52,1,.42);cl.put(new THREE.ExtrudeGeometry(back,{depth:.02,bevelEnabled:false}),cloth,0,0,-1.72);
  const flank=new THREE.Shape();flank.moveTo(-1.7,1.27);flank.lineTo(-.5,1.27);flank.lineTo(-.42,2.03);flank.lineTo(-1.7,2.03);hole(flank,-1.5,1.5,.82,.38);const fg=new THREE.ExtrudeGeometry(flank,{depth:.015,bevelEnabled:false});fg.rotateY(-Math.PI/2);cl.put(fg,cloth,.815);cl.put(fg,cloth,-.8);
  // stitched window borders and straps
  for(const y of[1.5,1.96])m.box(1.06,.025,.012,'#7a6a4c',0,y,-1.728);for(const x of[-.52,.52])m.box(.025,.47,.012,'#7a6a4c',x,1.73,-1.728);for(const x of[-.7,.7]){m.box(.035,.68,.014,'#5d5038',x,1.62,-1.73);m.box(.055,.04,.02,'#8d8a80',x,1.42,-1.735)}m.box(1.64,.05,.03,'#5d5038',0,1.29,-1.725)}
 for(const[w,h,x,y,z,r]of[[1,.42,0,1.73,-1.712,0],[.82,.38,.808,1.69,-1.09,Math.PI/2],[.82,.38,-.808,1.69,-1.09,Math.PI/2]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),smokedMat);q.position.set(x,y,z);q.rotation.y=r;b.add(q);g.panes.push(q)}
 // rear details: spare wheel, jerry can, lamp housings; mirrors
 use('core');m.box(.3,.3,.14,BLK,.08,1.0,-1.76);use('bumperB');m.box(.5,.1,.18,MET,0,.6,-1.92);m.box(.09,.09,.16,'#8a3a28',0,.62,-2.02);
 // bar of spot lamps, winch, aerial and roof lashings
 use('roof');m.box(1.2,.07,.07,BLK,0,2.1,.5);for(const x of[-.42,-.14,.14,.42]){m.put(new THREE.CylinderGeometry(.085,.07,.09,14),BLK,x,2.19,.52,Math.PI/2);m.put(new THREE.CylinderGeometry(.072,.072,.012,14),'#e6e2d2',x,2.19,.57,Math.PI/2)}
 use('bumperF');m.put(new THREE.CylinderGeometry(.075,.075,.42,12),'#77716a',0,.8,1.86,0,0,Math.PI/2);use('wingFL');m.rod([.8,1.1,1.45],[.92,2.35,1.3],.008,BLK);
 use('frame');for(const x of[-.86,.86]){m.rod([x*.86,1.45,.54],[x*1.12,1.6,.5],.012,BLK);m.box(.15,.2,.03,BLK,x*1.16,1.62,.5)}
 use('core');for(const x of[-.44,.44]){m.box(.27,.23,.06,'#a9a69d',x,1.13,1.685);m.box(.23,.19,.07,'#17181a',x,1.13,1.685);m.put(new THREE.SphereGeometry(.055,8,6),'#c9782c',x*2.1,1.12,1.6)}
 // the passengers' luggage, roped to the roof
 if(mine){use('bag0');m.box(.66,.24,.44,'#3f5a4a',.3,2.31,-.42);for(const x of[.08,.52])m.box(.04,.25,.45,'#8d877c',x,2.31,-.42);
  use('bag1');{const q=new THREE.CylinderGeometry(.13,.13,1.05,12);m.put(q,'#8a3f34',-.05,2.29,-1.4,0,0,Math.PI/2);for(const x of[-.35,.25])m.put(new THREE.CylinderGeometry(.135,.135,.04,12),'#d8c6a4',x,2.29,-1.4,0,0,Math.PI/2)}
  use('bag2');{const q=new THREE.SphereGeometry(.24,10,7);q.scale(1.1,.6,.9);m.put(q,'#b7a37c',-.38,2.3,-.45);m.put(new THREE.CylinderGeometry(.03,.06,.09,7),'#a08c66',-.14,2.36,-.42,0,0,-1.2)}
  use('bag3');m.box(.5,.2,.34,'#5b3a26',-.34,2.29,-.94);m.box(.14,.03,.03,'#2a1a10',-.34,2.29,-.76);
  use('bag4');m.box(.36,.26,.2,'#7d1f1a',.38,2.31,-.95);m.box(.1,.05,.05,'#262524',.38,2.46,-.95);
  use('ropes');for(const z of[-.5,-.95])m.rod([-.76,2.12,z],[-.3,2.43,z],.008,'#cbbd98').rod([-.3,2.43,z],[.4,2.46,z],.008,'#cbbd98').rod([.4,2.46,z],[.76,2.12,z],.008,'#cbbd98')}
 g.parts=Object.fromEntries(Object.entries(kits).map(([n,k])=>[n,k.map(q=>q.raw())]));g.skin=[mine?paintMe:paintMat,mattMat,clothMat].map(q=>new THREE.Mesh(new THREE.BufferGeometry(),q));assemble(g);g.whole=g.skin.map(q=>q.geometry);b.add(...g.skin);
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.42,.7),glassMat);glass.position.set(0,1.69,.487);glass.rotation.x=-.19;b.add(glass);g.panes.push(glass);
 const pm=plate(number);for(const[x,y,z,r]of[[-.5,.86,-1.72,Math.PI],[0,.66,1.955,0]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.42,.15),pm);q.position.set(x,y,z);q.rotation.y=r;b.add(q);g.plates.push(q)}
 const spare=new THREE.Mesh(wheelGeo,mattMat);spare.position.set(.08,1.08,-1.93);spare.rotation.y=Math.PI/2;spare.scale.setScalar(.88);b.add(spare);g.spare=spare;
 const lens=new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.3,3.1)});for(const x of[-.44,.44]){const l=new THREE.Mesh(new THREE.PlaneGeometry(.2,.16),lens);l.position.set(x,1.13,1.726);b.add(l);g.lamps.push(l);g.glow.push(sprite('#fff0c4',.18,.5,.5,new THREE.Vector3(x,1.13,1.78),b))}
 // working brake and reverse lights
 for(const x of[-1,1]){const lamp=(w,h,c,lx,ly,glow,size,list)=>{const l=new THREE.Mesh(new THREE.BoxGeometry(w,h,.05),new THREE.MeshBasicMaterial({color:lin(c)}));l.position.set(lx,ly,-1.73);b.add(l);g.lamps.push(l);
   list.push([l.material,sprite(glow,0,size,size,new THREE.Vector3(lx,ly,-1.84),b,{blending:THREE.AdditiveBlending}).material])};
  lamp(.13,.17,'#5a1512',x*.86,1.2,'#ff2010',1.2,g.brake);lamp(.13,.1,'#8d8a88',x*.86,1.05,'#f4f8ff',1,g.rev)}
 for(const[x,z,c,cap]of[[-.4,-.15,'#8c98a3',1],[.4,-.15,'#a8483f',0],[.34,-1,'#3f7f7a',0]]){const r=new THREE.Mesh(rider(c,cap),skinMat);r.position.set(x,1.45,z);b.add(r);g.riders.push(r)}
 for(const x of[-.95,.95])for(const z of[1.05,-1.05]){const k=new THREE.Mesh(wheelGeo,mattMat);k.position.set(x,.47,z);k.rotation.order='YXZ';g.add(k);g.wheels.push(k);if(z>0)g.fronts.push(k)}
 // the parts above are laid out wide; NARROW brings the whole jeep to its real width, keeping wheels round and people in proportion
 b.scale.x=NARROW;spare.scale.z/=NARROW;for(const r of g.riders)r.scale.x/=NARROW;for(const w of g.wheels)w.position.x*=NARROW;sh.scale.x=NARROW;
 g.rotation.order='YXZ';g.traverse(o=>{if(o.isMesh&&o.material!==glassMat&&!o.material.transparent)o.castShadow=o.receiveShadow=true});b.children.forEach(o=>{if(o.material===clothMat)o.castShadow=false});
 // headlight beams in the dusty air, and their pool of light on the road
 for(const x of[-.44,.44]){const c=new THREE.Mesh(beamGeo,beamMat);c.position.set(x,1.12,1.75);b.add(c);g.beams.push(c)}const pool=new THREE.Mesh(new THREE.PlaneGeometry(4.2,7.5),poolMat);pool.rotation.x=-Math.PI/2;pool.position.set(0,.13,6);g.add(pool);g.beams.push(pool,sh);
 // a pennant on the drop-side aerial, flying in the wind (see render.js)
 {const f=new THREE.PlaneGeometry(.42,.24,8,1);f.translate(-.21,0,0);g.flag=new THREE.Mesh(f,flagMat);g.flag.position.set(.92,2.2,1.31);g.flag.rotation.y=-Math.PI/2;b.add(g.flag)}
scene.add(g);return g}
const beamGeo=(()=>{const g=new THREE.CylinderGeometry(.09,1.05,7,18,6,true);g.rotateX(-Math.PI/2);g.translate(0,0,3.5);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const z=p.getZ(i),k=Math.pow(1-z/7,1.6);p.setY(i,p.getY(i)-z*.1);c.push(k,k*.9,k*.68)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g})();
// beams fade towards their outline, so they read as lit dust and not as solid cones
const beamMat=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute vec3 color;varying vec3 vC,vN,vV;void main(){vC=color;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 vC,vN,vV;void main(){float e=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(vC*pow(e,2.5)*.11,1.);}'});
const poolMat=new THREE.MeshBasicMaterial({map:soft('rgba(255,226,170,.55)','rgba(255,226,170,0)'),transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const flagMat=(()=>{const t=document.createElement('canvas');t.width=64;t.height=36;const x=t.getContext('2d');x.fillStyle='#0b6b38';x.fillRect(0,0,64,36);x.fillStyle='#f2f2ee';x.fillRect(48,0,16,36);const q=new THREE.CanvasTexture(t);q.encoding=THREE.sRGBEncoding;return surface({map:q,roughness:.9},{sss:.5,glow:'#ffffff'})})();
const me=jeep('#093a37','GLT 4471','#a59678',true),other=jeep('#8f1712','GLT 1208','#b9b2a2');
// a blue jeep already parked past the finish line
{const p=jeep('#1f3fa0','GLT 3056','#6d6a58');p.position.copy(world(END+10,-3.9));p.rotation.set(-at(END+10).g,at(END+10).th,0)}
// finish banner, slung between two poles
{const G=new THREE.Group();G.position.copy(world(END,.05));G.rotation.y=at(END).th;scene.add(G);const w=WIDE-.15;for(const x of[-w/2,w/2]){const p=add(new THREE.CylinderGeometry(.06,.08,4.4,8),mat('#5a4030'),new THREE.Vector3(x,2,0),G);p.castShadow=true}
 const b=add(new THREE.PlaneGeometry(w,.62,12,2),mat('#c9a227',{flatShading:false}),new THREE.Vector3(0,3.7,0),G);const p=b.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.12*(1-(p.getX(i)*2/w)**2));b.castShadow=true}

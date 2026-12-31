// Inside the player's jeep: dashboard, live dials, steering wheel, the driver's hands, gear levers, mirror and decorations.
// Only drawn in the driver view (see camera.js). Same units as jeep.js: x = left, y = up, z = forward; the driver sits on the right (x = -0.4).
const cabin=(()=>{const G=new THREE.Group(),k=kit(false),BLK='#1b1b1a',MET='#8b8880',PAINT='#0d4541',WOOD='#5a3a22',X=-.4;me.body.add(G);G.visible=false;
 const cabMat=surface({vertexColors:true,roughness:.55},{rim:.05}),clothy=surface({vertexColors:true,roughness:1},{sss:.15});
 // dashboard: painted steel panel with a wooden rail, a binnacle for the dials, radio, switches, glove box and grab handle
 k.box(1.44,.2,.05,PAINT,0,1.26,.36);k.box(1.44,.035,.07,WOOD,0,1.165,.345);k.box(.36,.17,.12,BLK,X,1.43,.41,.4);
 k.box(.24,.075,.03,BLK,0,1.29,.335);k.box(.13,.03,.01,'#6f8f7a',0,1.295,.317);for(const x of[-.095,.095])k.put(new THREE.CylinderGeometry(.014,.014,.03,10),MET,x,1.29,.313,Math.PI/2);
 for(let i=0;i<5;i++)k.put(new THREE.CylinderGeometry(.009,.009,.035,8),i===2?'#b3261e':MET,-.1+i*.05,1.215,.325,Math.PI/2);
 k.box(.38,.12,.02,'#0a3936',.44,1.26,.33);k.box(.05,.018,.02,MET,.44,1.3,.315);k.rod([.27,1.36,.3],[.62,1.36,.3],.012,BLK);for(const x of[.27,.62])k.rod([x,1.36,.3],[x,1.34,.37],.012,BLK);
 // gear lever, low-range lever, handbrake, tunnel, sun visors, pillar grab bar, mirror
 k.box(.3,.16,.9,'#2b2926',0,.86,0);k.rod([-.04,.93,.16],[-.1,1.24,.04],.011,MET);k.put(new THREE.SphereGeometry(.03,12,9),BLK,-.1,1.26,.035);k.rod([.05,.93,.12],[.06,1.13,.03],.01,MET);k.put(new THREE.SphereGeometry(.024,10,8),'#b3261e',.06,1.145,.028);k.rod([.12,.92,-.1],[.12,1.05,.12],.013,BLK);
 for(const x of[-.38,.38])k.box(.5,.13,.012,'#4a4439',x,1.99,.33,-1.35);k.rod([.69,1.45,.5],[.69,1.8,.44],.014,BLK);
 k.rod([0,1.98,.42],[0,1.9,.38],.008,BLK);k.box(.27,.085,.025,BLK,0,1.87,.37,-.12);
 G.add(new THREE.Mesh(k.geo(),cabMat));
 // cloth: a woven cover on the dash top and a tasselled fringe along the windscreen, in truck-art colours
 const c=kit(false),bright=['#c8321f','#e0a21b','#1f7a4d','#e8e0cc','#1f5fa0'];c.box(1.44,.02,.17,'#6e1a1c',0,1.372,.44);for(let i=0;i<24;i++)c.box(.022,.004,.15,bright[i%5],-.69+i*.06,1.384,.44);
 c.box(1.4,.03,.012,'#8a1f22',0,1.985,.425);for(let i=0;i<28;i++){const x=-.68+i*.0504;c.put(new THREE.ConeGeometry(.02,.05,6),bright[i%5],x,1.945,.425,0,0,0);c.put(new THREE.SphereGeometry(.009,6,5),'#e0a21b',x,1.915,.425)}
 G.add(new THREE.Mesh(c.geo(),clothy));
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(.25,.07),surface({color:'#aeb9c2',metalness:1,roughness:.12}));glass.position.set(0,1.87,.355);glass.rotation.y=Math.PI;G.add(glass);
 // live dials, the same readings as the ones on the screen
 const face=(max,step,red,label)=>{const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d');g.fillStyle='#0c0d0e';g.beginPath();g.arc(64,64,63,0,7);g.fill();g.strokeStyle='#cfcabb';g.lineWidth=4;g.stroke();g.textAlign='center';g.textBaseline='middle';
  for(let q=0;q<=max;q+=step){const a=(-120+240*q/max)*Math.PI/180,s=Math.sin(a),o=-Math.cos(a);g.strokeStyle=g.fillStyle=q>=red?'#ff4a38':'#f3eedd';g.beginPath();g.moveTo(64+s*56,64+o*56);g.lineTo(64+s*46,64+o*46);g.stroke();g.font='bold 17px sans-serif';g.fillText(q,64+s*34,64+o*34)}
  g.fillStyle='#cfcabb';g.font='14px sans-serif';g.fillText(label,64,104);const m=new THREE.CanvasTexture(t);m.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({map:m,color:'#9a9a9a'})};
 const needleMat=new THREE.MeshBasicMaterial({color:lin('#ff5a3c')}),needles=[[.076,40,10,99,'km/h'],[-.076,5,1,4,'x1000']].map(([dx,max,step,red,label])=>{const d=new THREE.Group();d.position.set(X+dx,1.457,.338);d.rotation.set(.4,Math.PI,0);
  d.add(new THREE.Mesh(new THREE.CircleGeometry(.066,28),face(max,step,red,label)));const n=new THREE.Mesh(new THREE.PlaneGeometry(.005,.05).translate(0,.021,.004),needleMat);d.add(n);G.add(d);return n});
 // the driver's hands and forearms follow the wheel
 const skin=kit(false),sleeve=kit(false);{const p=new THREE.SphereGeometry(.043,12,9);p.scale(.85,1.15,.9);skin.put(p,'#a87350');for(let i=0;i<4;i++)skin.box(.022,.02,.055,'#a06a48',0,-.033+i*.022,.028);skin.box(.02,.05,.022,'#a87350',0,.035,-.02)}
 sleeve.put(new THREE.CylinderGeometry(.036,.058,1,12),'#8c98a3');sleeve.put(new THREE.CylinderGeometry(.041,.041,.06,12),'#dcd8cc',0,.47,0);
 const hg=skin.geo(),sg=sleeve.geo(),arms=[1,-1].map(e=>{const h=new THREE.Mesh(hg,skinMat),a=new THREE.Mesh(sg,clothy);G.add(h,a);return{e,h,a,elbow:new THREE.Vector3(X+e*.27,1.2,-.2)}});
 // prayer beads on the mirror, swinging as the jeep pitches and rolls
 const beads=new THREE.Group(),bk=kit(false);for(let i=0;i<22;i++){const a=i/22*Math.PI*2;bk.put(new THREE.SphereGeometry(.0085,8,6),'#7a2d18',Math.sin(a)*.03,-.085+Math.cos(a)*.07,0)}bk.put(new THREE.ConeGeometry(.012,.05,8),'#1f7a4d',0,-.185,0);beads.add(new THREE.Mesh(bk.geo(),cabMat));beads.position.set(0,1.835,.35);G.add(beads);
 G.traverse(o=>{if(o.isMesh)o.receiveShadow=!o.material.isMeshBasicMaterial});
 const up=new THREE.Vector3(0,1,0),to=new THREE.Vector3(),sw=me.steering;let swing=0,vs=0,wide=smokedMat.opacity;
 return{show(on){G.visible=on;me.riders[0].visible=!on&&!fall;smokedMat.opacity=on?.12:wide},
  update(dt){needles[0].rotation.z=-(-120+240*Math.min(1,Math.abs(v)*3.6/40))*Math.PI/180;needles[1].rotation.z=-(-120+240*Math.min(1,rpm/5000))*Math.PI/180;
   const turn=Math.max(-.95,Math.min(.95,sw.rim.rotation.z*.55));for(const{e,h,a,elbow}of arms){const q=(e>0?.25:Math.PI-.25)+turn;h.position.set(Math.cos(q)*.17,Math.sin(q)*.17,-.012).applyEuler(sw.rotation).add(sw.position);h.rotation.set(sw.rotation.x,0,q);
    to.copy(h.position).add(up.clone().multiplyScalar(-.02)).sub(elbow);const len=to.length()-.03;a.scale.set(1,len,1);a.position.copy(elbow).addScaledVector(to.normalize(),len/2);a.quaternion.setFromUnitVectors(up,to)}
   dt=Math.min(dt,.03);vs+=(-(swing-(-ride.roll*1.5-ride.vr*.12))*60-vs*2.2)*dt;swing=Math.max(-.7,Math.min(.7,swing+vs*dt));beads.rotation.z=swing}}})();

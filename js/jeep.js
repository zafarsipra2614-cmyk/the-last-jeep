// Jeep model, both jeeps and the finish banner
function jeep(color){const g=new THREE.Group();g.wheels=[];g.brake=[];g.rev=[];g.fronts=[];g.riders=[];
 const part=(geo,c,x,y,z,parent=g,line=true)=>{const m=add(geo,mat(c),new THREE.Vector3(x,y,z),parent);if(line){geo.computeBoundingBox();const d=new THREE.Vector3();geo.boundingBox.getSize(d);const o=new THREE.Mesh(geo,ink);o.scale.set(1+.07/d.x,1+.07/d.y,1+.07/d.z);m.add(o)}return m};
 const box=(w,h,d,c,x,y,z,p,l)=>part(new THREE.BoxGeometry(w,h,d),c,x,y,z,p,l);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.4,5),new THREE.MeshBasicMaterial({map:soft('rgba(20,5,20,.75)','rgba(20,5,20,0)'),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.08;g.add(sh);
 box(1.7,.5,3.1,color,0,.86,0);box(1.5,.34,1.05,color,0,1.27,1.02);box(1.54,.1,.9,'#f0dcc0',0,1.47,1.02,g,false);
 for(const x of[-.99,.99])for(const z of[1.05,-1.05])box(.34,.14,1.1,'#2b2228',x,1.04,z);
 for(const x of[-.92,.92])box(.14,.1,1,'#3a2e34',x,.6,0);
 box(1.8,.22,.18,'#3a2e34',0,.72,1.66);box(1.8,.22,.18,'#3a2e34',0,.72,-1.66);
 for(let i=-3;i<=3;i++)box(.07,.3,.05,'#e8e0d4',i*.13,1.17,1.57,g,false);
 for(const x of[-.55,.55]){box(.24,.22,.08,'#fff2b0',x,1.2,1.57);sprite('#ffe6a0',.55,.9,.9,new THREE.Vector3(x,1.2,1.68),g);const br=box(.26,.22,.08,'#5a1512',x*1.15,1.02,-1.74);br.material=new THREE.MeshBasicMaterial({color:'#5a1512'});
  const rv=box(.18,.16,.08,'#8d8a88',x*.62,.98,-1.75);rv.material=new THREE.MeshBasicMaterial({color:'#8d8a88'});
  g.brake.push([br.material,sprite('#ff2010',0,1.3,1.3,new THREE.Vector3(x*1.15,1.02,-1.86),g,{blending:THREE.AdditiveBlending}).material]);
  g.rev.push([rv.material,sprite('#f4f8ff',0,1.1,1.1,new THREE.Vector3(x*.62,.98,-1.86),g,{blending:THREE.AdditiveBlending}).material])}
 for(const x of[-.82,.82]){for(const z of[.42,-1.42])box(.09,1,.09,'#2b2228',x,1.62,z);box(.07,.07,1.84,'#2b2228',x,1.6,-.5);box(.2,.16,.05,'#2b2228',x*1.18,1.66,.5)}
 box(1.82,.12,1.95,'#efe0c4',0,2.18,-.5);for(const x of[-.85,.85])box(.06,.06,1.9,'#3a2e34',x,2.34,-.5,g,false);
 box(.75,.34,.62,'#8a5a38',-.3,2.43,-.75);box(.55,.26,.5,'#3f7d9a',.42,2.39,-.45);const roll=part(new THREE.CylinderGeometry(.17,.17,1.3,8),'#c0453a',0,2.42,.15);roll.rotation.z=Math.PI/2;
 box(1.6,.07,.07,'#2b2228',0,1.95,.42);box(1.6,.07,.07,'#2b2228',0,1.45,.42);
 for(const[x,z,c]of[[-.42,-.15,'#d9486b'],[.42,-.15,'#4aa3c7'],[0,-1,'#f2b441']]){const p=new THREE.Group();p.position.set(x,1.45,z);g.add(p);g.riders.push(p);box(.44,.55,.32,c,0,0,0,p);part(new THREE.SphereGeometry(.21,10,8),'#c98a60',0,.47,0,p);part(new THREE.SphereGeometry(.22,10,6,0,7,0,1.4),'#24141a',0,.51,0,p,false)}
 const tyre=new THREE.CylinderGeometry(.47,.47,.36,14),hub=new THREE.CylinderGeometry(.2,.2,.39,6);tyre.rotateZ(Math.PI/2);hub.rotateZ(Math.PI/2);
 for(const x of[-.95,.95])for(const z of[1.05,-1.05]){const k=new THREE.Group();k.position.set(x,.47,z);k.rotation.order='YXZ';g.add(k);part(tyre,'#221b22',0,0,0,k);part(hub,'#d9d0c4',0,0,0,k,false);box(.4,.07,.5,'#8b8088',0,0,0,k,false);g.wheels.push(k);if(z>0)g.fronts.push(k)}
 const spare=part(new THREE.CylinderGeometry(.44,.44,.28,14),'#221b22',0,1.25,-1.78);spare.rotation.x=Math.PI/2;
 g.rotation.order='YXZ';scene.add(g);return g}
const me=jeep('#2f8f6a'),other=jeep('#c0453a');
const flag=add(new THREE.BoxGeometry(6.6,.7,.15),mat('#ffe45c'),world(END,0,4));flag.rotation.y=at(END).th;
for(const l of[-3.1,3.1])add(new THREE.BoxGeometry(.2,4.2,.2),mat('#5a3a22'),world(END,l,2.1));

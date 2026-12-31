// Road, cliffs, river, scenery, peaks and huts (order matters: they share one random seed)
// ribbons: each profile point is [lateral(s), height] with a little jitter
function ribbon(prof,cols,jit){const pos=[],col=[],c=new THREE.Color();let prev=null;
 for(let s=-30;s<N-45;s+=3){const row=prof.map(([l,h],k)=>{const j=k?jit:0;return world(s,(typeof l==='function'?l(s):l)+(rnd()-.5)*(k===1&&prof[0][0]===rightEdge?.2:j),h+(rnd()-.5)*j)});
  if(prev)for(let k=0;k<prof.length-1;k++){c.set(cols[k]).multiplyScalar(.88+rnd()*.24);for(const v of[prev[k],row[k],prev[k+1],row[k],row[k+1],prev[k+1]]){pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b)}}
  prev=row}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 scene.add(new THREE.Mesh(g,mat('#fff',{vertexColors:true})))}
ribbon([[leftEdge,0],[-1.4,.03],[0.9,.03],[rightEdge,0]],['#9c725a','#b58b68','#9c725a'],0);
ribbon([[leftEdge,0],[s=>leftEdge(s)-.5,1.6],[s=>leftEdge(s)-1.5,3.2],[s=>leftEdge(s)-1,6],[s=>leftEdge(s)-2.6,8],[s=>leftEdge(s)-2.2,12],[s=>leftEdge(s)-9,22]],['#6e4650','#a8694e','#7b4c47','#b87a54','#80554c','#5f6248'],1.4);
ribbon([[rightEdge,0],[s=>rightEdge(s)+.15,-4],[s=>rightEdge(s)+1.2,-9],[s=>rightEdge(s)+.6,-18],[9,-38],[16,-75]],['#b0714f','#6f4245','#8a5348','#503449','#342a47'],1.4);
// wheel ruts and the river far below
for(const l of[-1.45,.25])ribbon([[l,.045],[l+.55,.045]],['#7c5445'],0);
ribbon([[15,-62],[34,-62]],['#4fb6c4'],2.5);
// mist lying in the gorge
for(let s=0;s<N-60;s+=17)sprite('#ffd9c4',.3,34+rnd()*20,9+rnd()*6,world(s+rnd()*9,20+rnd()*14,-32-rnd()*12));
// stones, pines, marker cairns (instanced to stay light on phones)
const stone=new THREE.DodecahedronGeometry(1,0),dummy=new THREE.Object3D();
function many(geo,color,list){const m=new THREE.InstancedMesh(geo,mat(color),list.length);list.forEach(([v,x,y,z],i)=>{dummy.position.copy(v);dummy.scale.set(x,y,z);dummy.rotation.set(0,i*2.4,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.frustumCulled=false;scene.add(m)}
const loose=[],boulders=[],marks=[],trunks=[],leaves=[[],[]],tufts=[];
for(const[a,b]of rough)for(let i=0;i<30;i++){const r=.07+rnd()*.17;loose.push([world(a+rnd()*(b-a),-2.8+rnd()*5.4,r*.4),r,r*.8,r])}
for(let s=0;s<N-50;s+=4){
 if(rnd()<.65&&!inBay(s)){const r=.3+rnd()*.55;boulders.push([world(s,-3.65,.2),r,r*.9,r])}
 if(s%24<4&&rightEdge(s)>3.2)marks.push([world(s,3.12,.14),.18,.15,.18]);
 tufts.push([world(s+rnd()*3,-3.25,.12),.22,.35+rnd()*.2,.22]);
 for(let k=0;k<3;k++){const h=2+rnd()*3.4,off=9+rnd()*6,v=k?world(s+rnd()*4,off,-38-(off-9)*5.3+h*.3):world(s+rnd()*4,-8-rnd()*5,19+rnd()*4),set=leaves[rnd()<.5?0:1];
  trunks.push([v.clone().setY(v.y-h*.35),h*.05,h*.4,h*.05]);
  for(let t=0;t<3;t++)set.push([v.clone().setY(v.y+t*h*.24),h*(.34-t*.08),h*.46,h*(.34-t*.08)])}}
many(stone,'#6e5149',loose);many(stone,'#99685a',boulders);many(stone,'#ffeeda',marks);
const cone=new THREE.ConeGeometry(1,1,7);many(cone,'#24504a',leaves[0]);many(cone,'#3f6b47',leaves[1]);many(cone,'#8d9a4c',tufts);
many(new THREE.CylinderGeometry(1,1,1,5),'#4a3030',trunks);
// far peaks travel with the camera; the big one stands for Nanga Parbat
const peaks=new THREE.Group();scene.add(peaks);
[[0,900,330,480],[-420,850,200,330],[380,880,230,360],[780,300,210,340],[-820,250,240,360],[0,-900,200,400]].forEach(([x,z,h,r])=>{
 const m=add(new THREE.ConeGeometry(r,h,9),mat('#8d6f9a',{fog:false}),new THREE.Vector3(x,h/2-80,z),peaks);
 add(new THREE.ConeGeometry(r*.42,h*.42,9),mat('#ffe9dc',{fog:false,emissive:'#4a3040'}),new THREE.Vector3(0,h*.292,0),m)});
sprite('#ffcf8a',.95,420,420,new THREE.Vector3(-330,300,900),peaks,{fog:false,blending:THREE.AdditiveBlending});
sprite('#fff3cf',1,90,90,new THREE.Vector3(-330,300,890),peaks,{fog:false});
for(let i=0;i<16;i++)sprite(i%2?'#ffb0a0':'#c9a0d8',.5,200+rnd()*220,40+rnd()*35,new THREE.Vector3(-900+rnd()*1800,150+rnd()*230,780+rnd()*80),peaks,{fog:false});
// meadow, huts and pines at the drop-off
for(const[ds,l]of[[14,-2.2],[24,1.8]]){const h=new THREE.Group();h.position.copy(world(END+ds,l));h.rotation.y=at(END+ds).th;scene.add(h);
 add(new THREE.BoxGeometry(1.8,1.3,1.8),mat('#8a5a38'),new THREE.Vector3(0,.65,0),h);const r=add(new THREE.ConeGeometry(1.7,1,4),mat('#b5453c'),new THREE.Vector3(0,1.8,0),h);r.rotation.y=Math.PI/4;
 add(new THREE.BoxGeometry(.4,.45,.05),new THREE.MeshBasicMaterial({color:'#ffd373'}),new THREE.Vector3(.35,.7,-.92),h);sprite('#ffc060',.6,2.4,2.4,new THREE.Vector3(.35,.7,-1.1),h)}

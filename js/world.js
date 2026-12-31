// Road, cliffs, gorge, stones, bushes, sky and huts, in the style of the Raikot Bridge to Tato road
// Looks only: nothing here changes where the jeep can drive.
const rockMat=new THREE.MeshLambertMaterial({map:tex('rock'),vertexColors:true,side:THREE.DoubleSide});
const gravelMat=new THREE.MeshLambertMaterial({map:tex('gravel'),vertexColors:true,side:THREE.DoubleSide});
const wallMat=new THREE.MeshLambertMaterial({map:tex('wall'),vertexColors:true,side:THREE.DoubleSide});
// break up the visible repeat: blend in the same picture at a much larger scale
rockMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`vec3 near=texture2D(map,vUv).rgb,big=texture2D(map,vUv.yx*.19+.37).rgb;
 diffuseColor.rgb*=mix(near,vec3(dot(near,vec3(.333))),.35)*(.42+1.25*big);`)};
// smooth repeatable noise, about -1 to 1
const h2=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);
 return((h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b)*2-1}
const rocky=(x,y)=>noise(x,y)*.55+noise(x*2.3+9,y*2.3)*.3+noise(x*5.1,y*5.1+4)*.15;
// a strip along the road. cols: point(s) gives [lateral, height, brightness, warmth]; cut into chunks so off-screen parts are skipped
function strip(points,material,size,step,facet){const n=points.length,CH=60;
 for(let s0=-36;s0<N-45;s0+=CH){const rows=[];
  for(let s=s0;s<=s0+CH+.01&&s<N-41;s+=step){let along=0,last=null;rows.push(points.map(f=>{const[l,h,b,w]=f(s);if(last)along+=Math.hypot(l-last[0],h-last[1]);last=[l,h];return{p:world(s,l,h),u:s/size,v:along/size,b,w}}))}
  const pos=[],uv=[],col=[],idx=[],vert=q=>{pos.push(q.p.x,q.p.y,q.p.z);uv.push(q.u,q.v);col.push(q.b*(1+q.w*.05),q.b,q.b*(1-q.w*.09))};
  if(facet)for(let r=1;r<rows.length;r++)for(let k=0;k<n-1;k++){const a=rows[r-1][k],b=rows[r][k],c=rows[r-1][k+1],d=rows[r][k+1];for(const q of(r+k)%2?[a,b,c,b,d,c]:[a,b,d,a,d,c])vert(q)}
  else{for(const r of rows)r.forEach(vert);for(let r=1;r<rows.length;r++)for(let k=0;k<n-1;k++){const a=(r-1)*n+k,b=r*n+k;idx.push(a,b,a+1,b,b+1,a+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(idx.length)g.setIndex(idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,material))}}
const patch=(s,l)=>.93+.1*noise(s/7,l*.7);
// gravel track: pale crown and edges, two darker wheel ruts
strip([[0,.84,0],[.12,.93,.03],[.3,.98,.03],[.4,.8,.02],[.5,.8,.02],[.58,1.02,.05],[.68,.8,.02],[.78,.8,.02],[.88,.98,.03],[1,.88,0]].map(([f,b,h])=>s=>{const a=leftEdge(s),l=a+(rightEdge(s)-a)*f;return[l,h,b*1.1*patch(s,l),-.35+.4*noise(s/19,3)]}),gravelMat,3.2,2,false);
// cut rock face on the left: bulges and ledges, always leaning away from the jeep at the foot
strip([0,.7,1.6,2.8,4.2,6,8.2,11,14.5,19,25,33].map((h,k)=>s=>{const e=leftEdge(s),jut=rocky(s/6,h/4.5+20),big=noise(s/23,h/16+7);
 return[Math.min(e-(k?.05:0),e-h*.32-Math.max(0,h-11)*.35-(k?.25+jut*Math.min(1.5,.35+h*.16)+big*Math.min(3,h*.22):0)),h+(k?noise(s/2.7,h+50)*Math.min(.9,h*.22):0),(k===0?.55:k===1?.78:.98)+jut*.16,.25+big*.7]}),rockMat,7,2,true);
// drop on the right: dry-stone retaining wall, then broken rock falling into the gorge
const wallH=s=>1.9+noise(s/9,31)*.9;
strip([[0,-.02,1.02],[.06,.5,.98],[.14,1,.72]].map(([o,f,b])=>s=>[rightEdge(s)+o+.05*f*wallH(s),o?-f*wallH(s):-.02,b,.3+.4*noise(s/13,2)]),wallMat,2.6,2,false);
strip([0,2,4.5,8,12,17,23,30].map((d,k)=>s=>{const top=wallH(s),j=rocky(s/6+40,d/5),big=noise(s/21+5,d/18);
 return[rightEdge(s)+.12+d*.5+(k?Math.max(-.35*d,j*Math.min(2.2,.5+d*.2)+big*Math.min(3.5,d*.25)):0),-top-d*1.05+(k?noise(s/3,d+80)*Math.min(1,d*.2):.1),.92+j*.18,.45+big*.6]}),rockMat,7,2,true);
// the whole valley: slopes above and below the road, the river bed, and the bare mountain across the gorge
{const RIVER=66,near=[];for(let i=0;i<road.length;i+=3)near.push(i);
 const prof=l=>{if(l>0){if(l<RIVER)return-32-(l-14)*.95+Math.max(0,l-52)*.8;return-32-52*.95+14*.8+Math.pow(l-RIVER,1.02)*.92}return l>-24?28-(24+l)*2:28+(-l-24)*.72};
 let x0=1e9,x1=-1e9;for(const r of road){x0=Math.min(x0,r.x);x1=Math.max(x1,r.x)}x0-=330;x1+=230;const z0=road[0].z-190,z1=road[road.length-1].z+200,C=9,nx=Math.ceil((x1-x0)/C),nz=Math.ceil((z1-z0)/C),pos=[],uv=[],col=[],idx=[],skip=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*C,z=z0+j*C;let best=1e9,b=0;for(const k of near){const r=road[k],d=(r.x-x)**2+(r.z-z)**2;if(d<best){best=d;b=k}}
  const r=road[b],side=-(x-r.x)*Math.cos(r.th)+(z-r.z)*Math.sin(r.th),d=Math.sqrt(best),l=side>0?d:-d,far=Math.min(1,Math.max(0,d-14)/50);
  const big=rocky(x/85+3,z/85),gully=1-Math.abs(noise(x/34+z/90,z/38)),fine=noise(x/13,z/13);
  const bed=l>0?Math.min(1,Math.abs(l-RIVER)/22):1;
  let y=r.y+prof(l)+(big*46*far+(gully-.6)*-20*far+fine*3.5)*bed;
  pos.push(x,y,z);uv.push(z/22,(y*.9+x*.6)/22);const br=(.86+big*.16-(gully-.6)*.22+fine*.07)*(l>40?.86:.95),wm=.45+noise(x/60,z/60+9)*.7;col.push(br*(1+wm*.05),br,br*(1-wm*.1));skip.push(l>-10&&l<13)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(skip[a]||skip[b]||skip[c]||skip[d])continue;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 // draw it in tiles so the parts behind the camera are skipped
 const tiles={};for(let k=0;k<idx.length;k+=3){const i=idx[k]%(nx+1),j=idx[k]/(nx+1)|0,t=(i/16|0)+','+(j/16|0);(tiles[t]=tiles[t]||[]).push(idx[k],idx[k+1],idx[k+2])}
 for(const list of Object.values(tiles)){const t=new THREE.BufferGeometry();for(const n of['position','uv','color','normal'])t.setAttribute(n,g.attributes[n]);t.setIndex(list);
  const box=new THREE.Box3(),v=new THREE.Vector3();for(const q of list)box.expandByPoint(v.fromBufferAttribute(g.attributes.position,q));t.boundingSphere=box.getBoundingSphere(new THREE.Sphere());scene.add(new THREE.Mesh(t,rockMat))}
 const river=[66-5,66+5].map(l=>s=>[l,prof(66)+2.2,1,0]);strip(river,new THREE.MeshLambertMaterial({color:'#8fa5a3',side:THREE.DoubleSide}),10,6,false)}
// loose stones, rubble at the foot of the cliff, the stone kerb, and a few dry bushes (instanced to stay light on phones)
const stone=new THREE.IcosahedronGeometry(1,0),dummy=new THREE.Object3D();
{const p=stone.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*h2(Math.round(p.getX(i)*9)+Math.round(p.getY(i)*9)*3,Math.round(p.getZ(i)*9));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}stone.computeVertexNormals()}
function many(geo,m,list,tint){const CH=130,bins={};for(const it of list)(bins[it[4]/CH|0]=bins[it[4]/CH|0]||[]).push(it);
 for(const b of Object.values(bins)){const im=new THREE.InstancedMesh(geo,m,b.length),c=new THREE.Color(),mid=new THREE.Vector3();b.forEach(([v])=>mid.add(v));mid.divideScalar(b.length);
  b.forEach(([v,x,y,z],i)=>{dummy.position.copy(v).sub(mid);dummy.scale.set(x,y,z);dummy.rotation.set(rnd()*.5-.25,rnd()*6.3,rnd()*.5-.25);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,tint(c))});
  im.position.copy(mid);im.geometry=geo.clone();im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),Math.max(...b.map(([v])=>v.distanceTo(mid)))+3);scene.add(im)}}
const greys=c=>{const b=.72+rnd()*.42,w=rnd()*.05;return c.setRGB(b-.04,b,b+.06-w)};
const stoneMat=new THREE.MeshLambertMaterial({map:tex('gravel')});
const loose=[],rubble=[],kerb=[],bushes=[];
for(const[a,b]of rough)for(let i=0;i<70;i++){const r=.05+rnd()*rnd()*.22,s=a+rnd()*(b-a);loose.push([world(s,-2.8+rnd()*5.4,r*.35),r*1.2,r*.75,r,s])}
for(let s=0;s<N-50;s+=.62){
 const top=noise(s/11,71);if(top>-.45){const r=.15+rnd()*.13;kerb.push([world(s,rightEdge(s)+.1+rnd()*.1,r*.3),r*1.35,r*.85,r,s]);if(top>.25&&rnd()<.6)kerb.push([world(s+.3,rightEdge(s)+.14,r*1.35),r,r*.65,r*.9,s])}
 if(rnd()<.42){const r=.1+rnd()*rnd()*.62;rubble.push([world(s,leftEdge(s)+.12-rnd()*.35-r*.35,r*.3),r*1.15,r*.85,r,s])}
 if(rnd()<.3){const d=2+rnd()*9,r=.25+rnd()*.7;rubble.push([world(s,rightEdge(s)+.6+d*.52,-wallH(s)-d*1.02),r*1.2,r,r,s])}
 if(rnd()<.07){const r=.25+rnd()*.35,up=rnd()<.5;for(let k=0;k<3;k++)bushes.push([up?world(s+rnd()*.6,leftEdge(s)-.15,.15+rnd()*.25):world(s+rnd(),rightEdge(s)+1.7+rnd()*.5,-wallH(s)-2+rnd()*.4),r*(.7+rnd()*.5),r*(.6+rnd()*.5),r*(.7+rnd()*.5),s])}}
many(stone,stoneMat,loose,greys);many(stone,stoneMat,rubble,greys);many(stone,stoneMat,kerb,greys);
const bush=new THREE.IcosahedronGeometry(1,1);{const p=bush.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.55+.75*h2(Math.round(x*40)+Math.round(y*40)*7,Math.round(z*40));p.setXYZ(i,x*k,y*k,z*k)}bush.computeVertexNormals()}
many(bush,new THREE.MeshLambertMaterial({map:tex('gravel')}),bushes,c=>c.setHSL(.19+rnd()*.06,.34,.42+rnd()*.14));
// sky and far mountains travel with the camera; the snowy one stands for Nanga Parbat
const peaks=new THREE.Group();scene.add(peaks);
{const dome=new THREE.Mesh(new THREE.SphereGeometry(2000,32,20),new THREE.MeshBasicMaterial({map:tex('sky',false),side:THREE.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-2;dome.position.y=30;peaks.add(dome);
 const ring=(rad,base,vary,seed,low,high,snow)=>{const n=150,pos=[],col=[],idx=[],a=new THREE.Color(low),b=new THREE.Color(high),c=new THREE.Color();
  for(let i=0;i<=n;i++){const t=i%n,ang=i/n*Math.PI*2,ridge=base+vary*(noise(t/9+seed,1)*.7+noise(t/3.2+seed,5)*.35)+(snow?320*Math.exp(-(((ang-1.75)/.2)**2)):0);
   for(let k=0;k<=5;k++){const f=k/5,y=-160+(ridge+160)*f,r=rad-f*60+noise(t/2+seed,k*1.7)*40;pos.push(Math.cos(ang)*r,y,Math.sin(ang)*r);
    c.copy(a).lerp(b,f).multiplyScalar(1+noise(t/1.6+seed,k*2.1)*.09);if(snow&&y>330+noise(t*1.3,k)*50)c.lerp(new THREE.Color('#f4f7fa'),.85);col.push(c.r,c.g,c.b);if(i&&k){const q=i*6+k;idx.push(q-7,q-1,q-6,q-1,q,q-6)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  peaks.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false})))};
 ring(1700,230,110,3,HAZE,'#8c9cad',true);ring(1250,120,90,40,HAZE,'#8d9296',false)}
// meadow, huts and pines at the drop-off
for(const[ds,l]of[[14,-2.2],[24,1.8]]){const h=new THREE.Group();h.position.copy(world(END+ds,l));h.rotation.y=at(END+ds).th;scene.add(h);
 add(new THREE.BoxGeometry(1.8,1.3,1.8),mat('#8a5a38'),new THREE.Vector3(0,.65,0),h);const r=add(new THREE.ConeGeometry(1.7,1,4),mat('#b5453c'),new THREE.Vector3(0,1.8,0),h);r.rotation.y=Math.PI/4;
 add(new THREE.BoxGeometry(.4,.45,.05),new THREE.MeshBasicMaterial({color:'#ffd373'}),new THREE.Vector3(.35,.7,-.92),h);sprite('#ffc060',.6,2.4,2.4,new THREE.Vector3(.35,.7,-1.1),h)}

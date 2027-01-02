// The wooden bridge: how it looks, and which planks hold. Each plank is one piece. What breaks it is decided when a wheel rolls onto
// it: too much speed, or hard braking. Old planks (darker) give way sooner, and so do planks next to a gap. One or two missing planks can be crossed with a jolt;
// at the fifth (BRIDGE.holds) the planks beside it go too, and where three in a row are missing the wheels drop through.
const bridge=(()=>{const B=BRIDGE,n=Math.round((B.to-B.from)/.29),W=(B.to-B.from)/n,sAt=i=>B.from+(i+.5)*W,o=new THREE.Object3D(),wood=surface({vertexColors:true,roughness:.95});
 DROP=sideAt(B.from);
 const old=Array.from({length:n},(_,i)=>h2(i,77)),gone=new Uint8Array(n);let count=0; // old: 0 sound to 1 rotten
 const box=new THREE.BoxGeometry(1,.075,W*.9);{const k=kit(false);k.put(box,'#ffffff',0,0,0);var plank=k.geo()}
 const deck=new THREE.InstancedMesh(plank,wood,n),c=new THREE.Color();deck.castShadow=deck.receiveShadow=true;
 const lay=i=>{const s=sAt(i);o.position.copy(world(s,(h2(i,5)-.5)*.14,-.035+(h2(i,9)-.5)*.025));o.rotation.order='YXZ';o.rotation.set(-at(s).g,at(s).th+(h2(i,12)-.5)*.05,(h2(i,15)-.5)*.02);o.scale.set(half(s)*2+.35+h2(i,21)*.25,1,1);if(gone[i])o.position.y-=900;o.updateMatrix();deck.setMatrixAt(i,o.matrix)};
 for(let i=0;i<n;i++){lay(i);const q=.25-.13*old[i];deck.setColorAt(i,c.setRGB(q,q*.86,q*.70))}
 const mid=world((B.from+B.to)/2,0);deck.frustumCulled=false;scene.add(deck);
 // logs: two under the deck, a low one along each side, and posts with a rope
 {const k=kit(false),up=new THREE.Vector3(0,1,0),log=(a,b,r,col)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r*.92,r,d.length(),9);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize())));const m=a.clone().add(b).multiplyScalar(.5).sub(mid);k.put(g,col,m.x,m.y,m.z)};
  const L=(s,l,h)=>world(s,l,h);for(const d of[-1,1]){for(let s=B.from-.8;s<B.to+.8;s+=5.4)log(L(s,d*(half(s)-.3),-.24),L(Math.min(s+5.5,B.to+.8),d*(half(s)-.3),-.24),.15,'#4a3a2a');
   for(let s=B.from-.3;s<B.to;s+=5.1)log(L(s,d*(half(s)+.02),.09),L(Math.min(s+5.1,B.to+.3),d*(half(s)+.02),.09),.085,'#5d4935');
   let was=null;for(let i=0;i<=5;i++){const s=B.from+(B.to-B.from)*i/5,p=L(s,d*(half(s)+.17),0);log(p.clone().setY(p.y-.4),p.clone().setY(p.y+.95),.055,'#4f3d2b');const t=p.setY(p.y+.85);if(was){const m=was.clone().add(t).multiplyScalar(.5);m.y-=.14;log(was,m,.018,'#a08a63');log(m,t,.018,'#a08a63')}was=t.clone()}}
  // props from the logs down to the rock
  for(const s of[B.from+5,B.to-5])for(const d of[-1,1])log(L(s,d*(half(s)-.3),-.3),L(s+(s<(B.from+B.to)/2?-4.6:4.6),d*.6-1.2,-5.2),.1,'#43341f');
  const m=new THREE.Mesh(k.geo(),wood);m.position.copy(mid);m.castShadow=m.receiveShadow=true;scene.add(m)}
 // broken halves on their way down
 const bits=new THREE.InstancedMesh(plank,wood,16),fly=Array.from({length:16},()=>({t:9,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3(),w:new THREE.Vector3(),len:1}));bits.frustumCulled=false;bits.visible=false;scene.add(bits);let fi=0;
 for(let i=0;i<16;i++)bits.setColorAt(i,c.setRGB(.21,.17,.13));
 const near=i=>{let a=i,b=i;while(a>0&&gone[a-1])a--;while(b<n-1&&gone[b+1])b++;return b-a+1}; // how many in a row are missing here
 function snap(i){gone[i]=1;count++;lay(i);deck.instanceMatrix.needsUpdate=true;const s=sAt(i);for(const d of[-1,1]){const f=fly[fi++%16];f.t=0;f.len=half(s)*.95;f.p.copy(world(s,d*half(s)*.5,-.1));f.v.set((Math.random()-.5)*1.2,-1,(Math.random()-.5)*1.2);f.r.set(0,at(s).th,0);f.w.set((Math.random()-.5)*5,Math.random()-.5,-d*(2+Math.random()*2))}}
 let last=-1; // where a plank last broke: never two at once, so there is time to slow down
 const wheel=[-1,-1];DROP=sideAt(0);
 return{get broken(){return count},gone,old,index:s=>Math.floor((s-B.from)/W),
  reset(){if(count){gone.fill(0);count=0;for(let i=0;i<n;i++)lay(i);deck.instanceMatrix.needsUpdate=true}wheel[0]=wheel[1]=last=-1},
  // called while driving. Returns 'snap', 'hole' or 'drop' when something happened, and how strained the wood is in strain
  strain:0,
  step(){let out='';const sp=Math.abs(v),hard=key.B||(key.V&&v>0)||(key.G&&v<0);this.strain=0;
   for(const a of[0,1]){const i=Math.floor((S+(a?-1.05:1.05)-B.from)/W);if(i<0||i>=n){wheel[a]=-1;continue}
    const load=Math.max(0,(sp-B.safe)/1.3)+(hard&&sp>1.4?.8:0);this.strain=Math.max(this.strain,load);
    if(wheel[a]===i)continue;
    // every plank rolled over since the last frame
    const d=wheel[a]<0||i>wheel[a]?1:-1;for(let k=wheel[a]<0?i:wheel[a]+d;;k+=d){if(gone[k]){if(near(k)>=3)return'drop';out=out||'hole'}else if(load+old[k]*.35+(load>.3&&(gone[k-1]||gone[k+1])?.45:0)>1&&k>5&&k<n-4&&(last<0||Math.abs(S-last)>1.2)){snap(k);last=S;if(count>=B.holds){for(const j of[k-1,k+1])if(!gone[j])snap(j)}if(near(k)>=3)return'drop';out='snap'}if(k===i)break}
    wheel[a]=i}
   return out},
  update(dt){if(!dt)return;let any=false;fly.forEach((f,i)=>{if(f.t<4){f.t+=dt;any=true;f.v.y-=9.8*dt;f.p.addScaledVector(f.v,dt);f.r.addScaledVector(f.w,dt)}o.position.copy(f.p);o.rotation.order='YXZ';o.rotation.set(f.r.x,f.r.y,f.r.z);o.scale.set(f.len,1,1);if(f.t>=4)o.position.y-=900;o.updateMatrix();bits.setMatrixAt(i,o.matrix)});bits.visible=any;if(any)bits.instanceMatrix.needsUpdate=true}}})();
// ---------- the stop before it: a sign on the rock side, and the man who looks after the bridge ----------
{const s=ROUTE.stop.at+3;DROP=sideAt(s);signPost(world(s,leftEdge(s)+.3,0),at(s).th+Math.PI,['RUKIYE','STOP']);const e=BRIDGE.from-1.2;signPost(world(e,leftEdge(e)+.12,0),at(e).th+Math.PI,['PUL','10 km/h']);
 const g=new THREE.Group(),k=kit(false),coat=new THREE.CylinderGeometry(.2,.28,.6,10);coat.scale(1.1,1,.75);k.put(coat,'#6b6250',0,.9,0);for(const x of[-.1,.1]){k.put(new THREE.CylinderGeometry(.1,.07,.66,7),'#8d8672',x,.35,0);k.put(new THREE.BoxGeometry(.1,.07,.24),'#2c2119',x,.035,.04)}
 add(rider('#6b6250',0),skinMat,new THREE.Vector3(0,1.34,0),g);add(k.geo(),skinMat,null,g);g.position.copy(world(s-1.6,leftEdge(s-1.6)+.45,0));g.rotation.y=at(s).th+Math.PI-.5;g.traverse(o=>o.castShadow=true);scene.add(g);DROP=sideAt(0)}

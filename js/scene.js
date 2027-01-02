// Renderer, camera, sun, haze and shared drawing helpers. All lighting is done in linear HDR colour.
const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));$('stage').prepend(ren.domElement);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.82*ROUTE.sky.light;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.5,2500);
// low sun ahead of the jeep and out over the gorge, worked out from the real heading of the road
const SUN=(()=>{const a=road[LEAD],b=road[LEAD+END],f=Math.atan2(b.x-a.x,b.z-a.z)-DROP*ROUTE.sky.side;return new THREE.Vector3(Math.sin(f)*.86,ROUTE.sky.height,Math.cos(f)*.86).normalize()})(),glsl3=v=>`vec3(${v.toArray().map(x=>x.toFixed(4)).join()})`;
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const sun=new THREE.DirectionalLight(ROUTE.sky.sun,ROUTE.sky.power);sun.position.copy(SUN).multiplyScalar(70);scene.add(sun,sun.target);
sun.shadow.camera.left=sun.shadow.camera.bottom=-42;sun.shadow.camera.right=sun.shadow.camera.top=42;sun.shadow.camera.near=5;sun.shadow.camera.far=190;sun.shadow.bias=-.0012;sun.shadow.normalBias=.14;sun.shadow.radius=2.2;
// Haze replaces the stock fog in every material: thin air that scatters blue more than red, thicker mist low in the
// gorge, and a warm glow towards the sun. Opaque surfaces also write distance into alpha for the later passes.
scene.fog=new THREE.Fog('#ffffff',1,1000);
{const C=THREE.ShaderChunk;
 C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogW,vFogV;\n#endif';
 C.fog_vertex='#ifdef USE_FOG\nvFogV=mvPosition.xyz*mat3(viewMatrix);vFogW=vFogV-viewMatrix[3].xyz*mat3(viewMatrix);\n#endif';
 C.fog_pars_fragment=`#ifdef USE_FOG
 varying vec3 vFogW,vFogV;
 vec3 haze(vec3 c){float d=length(vFogV);vec3 r=vFogV/max(d,.001);float y=clamp(vFogV.y/75.,-5.,8.);y=abs(y)<.01?.01:y;
  float od=.00020*d+.00011*d*(1.-exp(-y))/y;vec3 T=exp(-od*vec3(.72,.95,1.3));
  float m=max(dot(r,${glsl3(SUN)}),0.);vec3 glow=${ROUTE.sky.clear?'vec3(.27,.36,.47)':'vec3(.31,.34,.375)'}+vec3(1.,.74,.47)*(.09*pow(m,4.)+.34*pow(m,24.));
  return c*T+glow*(1.-T);}
 #endif`;
 C.tonemapping_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=haze(gl_FragColor.rgb);\n#endif\n'+C.tonemapping_fragment;
 C.fog_fragment='#if defined(USE_FOG)&&!defined(SEE_THROUGH)\ngl_FragColor.a=min(length(vFogV)/1000.,.98);\n#endif'}
const skyFill=new THREE.HemisphereLight('#a9c4e6','#8d8072',.5);scene.add(skyFill);
function tex(name,colour=true){const t=new THREE.TextureLoader().load(TEX[name]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy());if(colour)t.encoding=THREE.sRGBEncoding;return t}
// see-through things must not disturb the distance stored in alpha
function keepDepth(m){if(!m.transparent||m.blending===THREE.CustomBlending)return;const add=m.blending===THREE.AdditiveBlending;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor}
// Physically based surface. Extras: rim = Fresnel edge light, sss = light glowing through thin or soft things.
function surface(o={},{map,rim=0,sss=0,glow='#ff7a45',patch}={}){
 if(map){o.map=tex(map);o.normalMap=tex(map+'N',false);o.roughnessMap=tex(map+'M',false)}
 const m=new THREE.MeshStandardMaterial(Object.assign({roughness:map?1:.85,metalness:0,side:THREE.DoubleSide},o));if(o.color)m.color.convertSRGBToLinear();
 const f=n=>n.toFixed(3);
 m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`
  #ifdef USE_ROUGHNESSMAP
  {float ao=texture2D(roughnessMap,vUv).r;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.45);}
  #endif
  ${rim||sss?`{vec3 V=normalize(vViewPosition),L=normalize((viewMatrix*vec4(${glsl3(SUN)},0.)).xyz);
  float back=pow(max(dot(V,-normalize(L+normal*.35)),0.),3.),wrap=max((dot(normal,L)+.5)/1.5,0.)-max(dot(normal,L),0.);
  totalEmissiveRadiance+=${f(sss)}*diffuseColor.rgb*(back*2.2+wrap*.5)*${glsl3(lin(glow))}*2.;
  totalEmissiveRadiance+=${f(rim)}*pow(1.-max(dot(V,normal),0.),4.)*mix(vec3(.45,.6,.85),vec3(1.4,1.05,.7),max(dot(-V,L),0.))*(.4+.6*max(normal.y+.4,0.));}`:''}`);
  if(patch)patch(sh)};
 // Low graphics swaps in this much cheaper twin
 const lite=new THREE.MeshLambertMaterial({map:m.map,vertexColors:m.vertexColors,side:m.side,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,fog:m.fog});lite.color.copy(m.color);if(patch)lite.onBeforeCompile=patch;lite.customProgramCacheKey=()=>'lite'+patch;m.userData.lite=lite;
 m.customProgramCacheKey=()=>[map,rim,sss,glow,patch].join('|');return m}
const mat=(c,o={})=>surface(Object.assign({color:c,flatShading:true},o));
function resize(){ren.setSize(stage.w,stage.h);cam.aspect=stage.w/stage.h;cam.fov=58;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function soft(inner,outer){const t=document.createElement('canvas');t.width=t.height=64;const x=t.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,inner);q.addColorStop(1,outer);x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(t)}
const puff=soft('rgba(255,255,255,.9)','rgba(255,255,255,0)');
function sprite(color,opacity,w,h,v,parent=scene,o={}){const p=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:puff,color,opacity,transparent:true,depthWrite:false,fog:false},o)));p.material.color.convertSRGBToLinear();p.scale.set(w,h,1);if(v)p.position.copy(v);parent.add(p);return p}
const add=(geo,m,v,parent=scene)=>{const o=new THREE.Mesh(geo,m);if(v)o.position.copy(v);parent.add(o);return o};
// a box with rounded edges, so highlights run along them as on real pressed steel
function softBox(w,h,l){const m=Math.min(w,h,l);if(m<.04)return new THREE.BoxGeometry(w,h,l);const r=Math.min(.035,m*.3),g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,l/2],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],o=c.map(q=>Math.abs(q)>.45?Math.sign(q):0),q=c.map((e,a)=>Math.sign(e)*(H[a]-r));v.set(...o).normalize();p.setXYZ(i,q[0]+v.x*r,q[1]+v.y*r,q[2]+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return g}
// collects shapes, then builds one mesh; dust settles on the lower parts
function kit(dusty=true){const pos=[],nor=[],col=[],c=new THREE.Color(),d=new THREE.Color('#a89c8a'),q=new THREE.Color();
 const k={put(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));m.setPosition(x,y,z);
   const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(m),p=g.attributes.position,n=g.attributes.normal;c.set(color);
   for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));q.copy(c);if(dusty)q.lerp(d,Math.max(.04,Math.min(.6,(1.15-p.getY(i))*.9)));q.convertSRGBToLinear();col.push(q.r,q.g,q.b)}return k},
  box(w,h,l,color,x,y,z,rx,ry,rz){return k.put(softBox(w,h,l),color,x,y,z,rx,ry,rz)},
  rod(a,b,r,color){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,D.length(),6);
   g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize())));return k.put(g,color,...A.add(B).multiplyScalar(.5).toArray())},
  raw:()=>[pos,nor,col],geo:()=>merge([[pos,nor,col]])};return k}
// joins lists of [positions, normals, colours] into one mesh shape
function merge(list){const g=new THREE.BufferGeometry();['position','normal','color'].forEach((name,k)=>{let n=0;for(const r of list)n+=r[k].length;const a=new Float32Array(n);n=0;for(const r of list){a.set(r[k],n);n+=r[k].length}g.setAttribute(name,new THREE.BufferAttribute(a,3))});return g}

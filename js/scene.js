// Renderer, camera, sky, lights and shared drawing helpers
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.5,2500);
// overcast-bright mountain daylight: haze fades far slopes towards the horizon colour
const HAZE='#b9c6d0';scene.background=new THREE.Color(HAZE);scene.fog=new THREE.Fog(HAZE,70,900);
scene.add(new THREE.HemisphereLight('#cfe0f2','#8a7d70',.62));const sun=new THREE.DirectionalLight('#fff1dc',.8);sun.position.set(-.55,.75,.3);scene.add(sun);
// soft light bounced off the rock behind, so the back of the jeep is not in gloom
const bounce=new THREE.DirectionalLight('#e8dccb',.3);bounce.position.set(.15,.35,-1);scene.add(bounce);
function tex(name,wrap=true){const t=new THREE.TextureLoader().load(TEX[name]);if(wrap){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(2,ren.capabilities.getMaxAnisotropy())}return t}
function resize(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?74:58;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ramp=new THREE.DataTexture(new Uint8Array([90,90,90,145,145,145,205,205,205,255,255,255]),4,1,THREE.RGBFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const mat=(c,o={})=>{const m=new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:ramp,side:THREE.DoubleSide},o));m.flatShading=true;return m};
function soft(inner,outer){const t=document.createElement('canvas');t.width=t.height=64;const x=t.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,inner);q.addColorStop(1,outer);x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(t)}
const puff=soft('rgba(255,255,255,.9)','rgba(255,255,255,0)');
function sprite(color,opacity,w,h,v,parent=scene,o={}){const p=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:puff,color,opacity,transparent:true,depthWrite:false},o)));p.scale.set(w,h,1);if(v)p.position.copy(v);parent.add(p);return p}
const add=(geo,m,v,parent=scene)=>{const o=new THREE.Mesh(geo,m);if(v)o.position.copy(v);parent.add(o);return o};

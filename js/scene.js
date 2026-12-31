// Renderer, camera, sky, lights and shared drawing helpers
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.5,2500);
const sky=document.createElement('canvas');sky.width=4;sky.height=256;{const x=sky.getContext('2d'),q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,'#3d3a78');q.addColorStop(.35,'#c56b86');q.addColorStop(.55,'#ffbd7a');q.addColorStop(1,'#d99a7c');x.fillStyle=q;x.fillRect(0,0,4,256)}
scene.background=new THREE.CanvasTexture(sky);scene.fog=new THREE.Fog('#d99a7c',45,190);
scene.add(new THREE.HemisphereLight('#aebcff','#5a2f38',.55));const rim=new THREE.DirectionalLight('#8a7bff',.3);rim.position.set(.7,.2,-.6);scene.add(rim);const sun=new THREE.DirectionalLight('#ffb865',.82);sun.position.set(-.7,.6,.35);scene.add(sun);
function resize(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?74:58;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ramp=new THREE.DataTexture(new Uint8Array([90,90,90,145,145,145,205,205,205,255,255,255]),4,1,THREE.RGBFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const mat=(c,o={})=>{const m=new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:ramp,side:THREE.DoubleSide},o));m.flatShading=true;return m};
const ink=new THREE.MeshBasicMaterial({color:'#24121c',side:THREE.BackSide});
function soft(inner,outer){const t=document.createElement('canvas');t.width=t.height=64;const x=t.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,inner);q.addColorStop(1,outer);x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(t)}
const puff=soft('rgba(255,255,255,.9)','rgba(255,255,255,0)');
function sprite(color,opacity,w,h,v,parent=scene,o={}){const p=new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map:puff,color,opacity,transparent:true,depthWrite:false},o)));p.scale.set(w,h,1);if(v)p.position.copy(v);parent.add(p);return p}
const add=(geo,m,v,parent=scene)=>{const o=new THREE.Mesh(geo,m);if(v)o.position.copy(v);parent.add(o);return o};

// Graphics quality, planar reflections and the finishing passes: volumetric fog, crepuscular rays, bloom, ACES tone mapping
const HDR=ren.capabilities.isWebGL2&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float'));
const LEVELS={Low:{ratio:1,shadow:0,post:false,march:0,mirror:false},Medium:{ratio:1.25,shadow:1024,post:true,march:0,mirror:false},High:{ratio:2,shadow:2048,post:true,march:12,mirror:true}};
let quality,Q,chosen=false;
const post=(()=>{const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),s=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);s.add(quad);quad.frustumCulled=false;
 const U={tex:{value:null},glow:{value:null},wide:{value:null},air:{value:null},step:{value:new THREE.Vector2()},sunUV:{value:new THREE.Vector3()},X:{value:new THREE.Vector3()},Y:{value:new THREE.Vector3()},Z:{value:new THREE.Vector3()},fear:{value:0},t:{value:0},eye:{value:cam.position}};
 const mk=(frag,defines={})=>new THREE.ShaderMaterial({uniforms:U,defines,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tex,glow,wide,air;uniform vec2 step;uniform vec3 sunUV,X,Y,Z,eye;uniform float t,fear;
 #include <common>
 ${frag}`});
 const bright=mk('void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec4 s=texture2D(tex,u+o*step);c+=min(s.rgb,vec3(12.))*smoothstep(1.3,2.6,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}');
 const blur=mk('void main(){vec4 c=texture2D(tex,u)*.227;c+=(texture2D(tex,u+step*1.385)+texture2D(tex,u-step*1.385))*.316;c+=(texture2D(tex,u+step*3.231)+texture2D(tex,u-step*3.231))*.0703;gl_FragColor=c;}');
 // rays: march from each pixel towards the sun, adding light wherever open sky is seen. fog: march along the view ray through drifting mist
 const airFrag=`${NOISE}
 void main(){float dz=texture2D(tex,u).a*1000.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 rays=vec3(0.);
  if(sunUV.z>0.){vec2 d=(sunUV.xy-u)/24.,p=u+d*j;float w=1.;for(int i=0;i<24;i++){vec4 s=texture2D(tex,clamp(p,0.,1.));float in_=step2(p);rays+=step2a(s.a)*min(s.rgb,vec3(3.))*w*in_;w*=.955;p+=d;}rays*=vec3(1.,.82,.58)*sunUV.z*.016;}
  float T=1.;vec3 mist=vec3(0.);
  #if MARCH>0
  vec3 r=normalize(Z+X*(u.x*2.-1.)+Y*(u.y*2.-1.));float far=min(dz,420.),st=far/float(MARCH);float s=max(dot(r,${glsl3(SUN)}),0.);vec3 lit=vec3(.34,.39,.45)+vec3(1.1,.82,.55)*(.2*pow(s,3.)+.7*pow(s,20.));
  for(int i=0;i<MARCH;i++){vec3 q=eye+r*st*(float(i)+j);float low=clamp((eye.y-45.-q.y)/90.,0.,1.);float n=vnoise(q*vec3(.035,.06,.035)+vec3(t*.12,0.,t*.05))*.65+vnoise(q*.11+t*.1)*.35;
   float a=1.-exp(-(low*smoothstep(.42,.75,n)*.0045+smoothstep(.55,.85,n)*.0005)*st);mist+=T*a*lit;T*=1.-a;}
  #endif
  gl_FragColor=vec4(rays+mist,T);}`.replace('void main(){float dz',`float step2(vec2 p){return p.x>=0.&&p.y>=0.&&p.x<=1.&&p.y<=1.?1.:0.;}float step2a(float a){return smoothstep(.985,.999,a);}
 void main(){float dz`);
 const airLite=mk(airFrag,{MARCH:0}),airFull=mk(airFrag,{MARCH:12});
 const final=mk(`#include <tonemapping_pars_fragment>
 void main(){vec4 a=texture2D(air,u);vec3 c=texture2D(tex,u).rgb*a.a+a.rgb+texture2D(glow,u).rgb*.28+texture2D(wide,u).rgb*.22;
  // film grade: heavier vignette, cold shadows, warm highlights; colour drains and the frame closes in with fear
  vec2 q=(u-.5)*vec2(1.,1.12);c*=1.-smoothstep(.25,.9-fear*.22,length(q))*(.5+fear*.4);c=ACESFilmicToneMapping(c*${(1.12*STAGE.sky.light).toFixed(3)});
  float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,.90-fear*.35);c+=mix(vec3(-.006,.001,.010),vec3(.018,.004,-.020),smoothstep(.02,.55,l));c=max(c,vec3(0.));c=mix(c,c*c*(3.-2.*c),.22);
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,vec3(greaterThan(c,vec3(.0031308))));gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`);
 let T=null;const run=(m,to)=>{quad.material=m;ren.setRenderTarget(to);ren.render(s,c)};
 const size=()=>{if(T)for(const k in T)T[k].dispose();T=null;if(!Q.post)return;const d=ren.getDrawingBufferSize(new THREE.Vector2()),o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},rt=k=>new THREE.WebGLRenderTarget(Math.max(1,d.x/k|0),Math.max(1,d.y/k|0),o);
  T={main:new THREE.WebGLMultisampleRenderTarget(d.x,d.y,Object.assign({},o,{depthBuffer:true,stencilBuffer:true})),a:rt(4),b:rt(4),c:rt(16),d:rt(16),air:rt(4)}};
 const blurTo=(from,tmp,to)=>{U.tex.value=from.texture;U.step.value.set(1/from.width,0);run(blur,tmp);U.tex.value=tmp.texture;U.step.value.set(0,1/tmp.height);run(blur,to)};
 return{size,frame(){ren.setRenderTarget(T.main);ren.render(scene,cam);
  const h=Math.tan(cam.fov*Math.PI/360),e=cam.matrixWorld.elements;U.X.value.set(e[0],e[1],e[2]).multiplyScalar(h*cam.aspect);U.Y.value.set(e[4],e[5],e[6]).multiplyScalar(h);U.Z.value.set(-e[8],-e[9],-e[10]);
  const p=SUN.clone().multiplyScalar(1000).add(cam.position).project(cam),front=SUN.dot(U.Z.value),off=Math.max(Math.abs(p.x),Math.abs(p.y));U.sunUV.value.set(p.x*.5+.5,p.y*.5+.5,front>0?Math.max(0,Math.min(1,(2.1-off)/.9)):0);
  U.tex.value=T.main.texture;run(Q.march?airFull:airLite,T.air);blurTo(T.air,T.b,T.air);
  U.tex.value=T.main.texture;U.step.value.set(1/T.main.width,1/T.main.height);run(bright,T.a);blurTo(T.a,T.b,T.a);blurTo(T.a,T.d,T.c);blurTo(T.c,T.d,T.c);
  U.tex.value=T.main.texture;U.glow.value=T.a.texture;U.wide.value=T.c.texture;U.air.value=T.air.texture;run(final,null)},U}})();
// Planar reflection: draw the scene from below the nearest puddle, mirrored in its surface
const mirror={rt:null,cam:new THREE.PerspectiveCamera()};
function reflect(){let best=null,bd=26;for(const p of puddles){p.material.userData.on.value=0;const d=p.s-(S-8);if(d>-3&&d<bd&&d<34){best=p;bd=d}}
 if(!best||!Q.mirror)return;if(!mirror.rt)mirror.rt=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType,format:THREE.RGBAFormat});
 const V3=THREE.Vector3,o=best.position,n=new V3(0,1,0).applyQuaternion(best.quaternion),mc=mirror.cam,flip=v=>v.sub(o).reflect(n).add(o),e=cam.matrixWorld.elements;
 mc.position.copy(flip(cam.position.clone()));mc.up.set(e[4],e[5],e[6]).reflect(n);mc.lookAt(flip(cam.position.clone().sub(new V3(e[8],e[9],e[10]))));mc.near=cam.near;mc.far=cam.far;mc.updateMatrixWorld();mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.projectionMatrix.copy(cam.projectionMatrix);
 WATER.uM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
 // clip everything below the water by tilting the near plane onto it
 const pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,o).applyMatrix4(mc.matrixWorldInverse),c=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),m=mc.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(c.x)+m[8])/m[0],(Math.sign(c.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
 c.multiplyScalar(2/c.dot(q));m[2]=c.x;m[6]=c.y;m[10]=c.z+1-.003;m[14]=c.w;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
 WATER.uRefl.value=null;for(const p of puddles)p.visible=false;const auto=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(mirror.rt);ren.render(scene,mc);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=auto;for(const p of puddles)p.visible=true;
 WATER.uRefl.value=mirror.rt.texture;best.material.userData.on.value=1}
function setQuality(name){if(!LEVELS[name]||(!HDR&&name!=='Low'))name='Low';quality=name;Q=LEVELS[name];$('gfx').textContent='Graphics: '+name;
 ren.setPixelRatio(Math.min(devicePixelRatio,Q.ratio));ren.toneMapping=Q.post?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;ren.shadowMap.enabled=sun.castShadow=!!Q.shadow;
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.mapSize.setScalar(Q.shadow||512);skyFill.visible=!Q.post;
 scene.traverse(o=>{if(o.material){o.userData.full=o.userData.full||o.material;o.material=!Q.post&&o.userData.full.userData.lite||o.userData.full;keepDepth(o.material);o.material.needsUpdate=true}});post.size()}
$('gfx').onclick=()=>{const k=Object.keys(LEVELS);chosen=true;setQuality(k[(k.indexOf(quality)+1)%k.length]);try{localStorage.setItem('jeep-graphics',quality)}catch(e){}$('gfx').blur()};
addEventListener('resize',()=>post.size());
{let saved=null;try{saved=localStorage.getItem('jeep-graphics')}catch(e){}chosen=!!saved;setQuality(saved||(matchMedia('(pointer:coarse)').matches?'Medium':'High'))}
// step down one level if the frame rate stays poor, unless the player picked a level
let slow=0;function rateFrames(fps){if(chosen||state!=='drive'||quality==='Low')return;slow=fps<26?slow+1:0;if(slow>=5){slow=0;setQuality(quality==='High'?'Medium':'Low')}}
function draw(dt){WATER.uT.value+=dt;post.U.t.value=WATER.uT.value;post.U.fear.value=fear;cam.updateMatrixWorld();updateTerrain();ren.info.reset();
 if(Q.shadow){const k=84/Q.shadow*2,f=fall?me.position:world(S+9,L);sun.target.position.set(Math.round(f.x/k)*k,Math.round(f.y/k)*k,Math.round(f.z/k)*k);sun.position.copy(SUN).multiplyScalar(100).add(sun.target.position)}
 reflect();if(Q.post)post.frame();else ren.render(scene,cam)}

// Sky: Rayleigh and Mie scattering ray-marched through the atmosphere, plus noise clouds. It is drawn once into a cube,
// which is then the background, the light source for every material (image based lighting) and the water's reflection.
const NOISE=`float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const skyCube=new THREE.WebGLCubeRenderTarget(512,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,generateMipmaps:false});
{const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{disk:{value:1}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float disk;${NOISE}
 const vec3 S=${glsl3(SUN)};const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6);const float bM=12e-6;
 float shell(vec3 o,vec3 r,float R){float b=dot(o,r),c=dot(o,o)-R*R;return -b+sqrt(max(b*b-c,0.));}
 vec3 scatter(vec3 r){vec3 o=vec3(0.,6362500.,0.);float L=shell(o,r,6420000.)/20.;vec2 od=vec2(0.);vec3 R=vec3(0.),M=vec3(0.);
  for(int i=0;i<20;i++){vec3 p=o+r*L*(float(i)+.5);float h=length(p)-6360000.;vec2 dn=exp(-h/vec2(7994.,1200.))*L;od+=dn;
   float l=shell(p,S,6420000.)/8.;vec2 os=vec2(0.);for(int j=0;j<8;j++){float q=length(p+S*l*(float(j)+.5))-6360000.;os+=exp(-q/vec2(7994.,1200.))*l;}
   vec3 T=exp(-(bR*(od.x+os.x)+bM*1.1*(od.y+os.y)));R+=dn.x*T;M+=dn.y*T;}
  float c=dot(r,S),g=.76;return 15.*(R*bR*.0597*(1.+c*c)+M*bM*.1194*((1.-g*g)*(1.+c*c))/((2.+g*g)*pow(1.+g*g-2.*g*c,1.5)));}
 void main(){vec3 r=normalize(d),u=normalize(vec3(r.x,max(r.y,.012),r.z));vec3 c=scatter(u);float s=max(dot(r,S),0.);
  if(r.y>0.){vec3 p=vec3(u.xz/(u.y+.16)*1.5,3.7);float w=fbm(p+fbm(p*1.7)*.9),n=smoothstep(${ROUTE.sky.clear?'.56,.80':'.34,.60'},w+.10*(1.-pow(s,5.))),lit=fbm(p+vec3(S.xz*.16,.1)+fbm(p*1.7)*.9);
   // heavy storm cloud: dark bellies, torn bright edges, and a break where the sun is. On a clear stage, a few thin white ones
   vec3 cl=mix(${ROUTE.sky.clear?'vec3(1.05,1.05,1.05),vec3(.62,.66,.72)':'vec3(.70,.71,.74),vec3(.10,.115,.145)'},smoothstep(.36,.70,lit*.6+w*.45))*(1.+2.2*pow(s,7.)*vec3(1.,.84,.62));c=mix(c,cl,n*(.97-.75*pow(s,60.))*smoothstep(-.02,.09,r.y));
   c+=disk*(1.-n*.8)*(vec3(26.,20.,13.)*smoothstep(.9992,.9996,s)+vec3(1.,.72,.42)*pow(s,350.)*1.2);}
  else c=mix(c,vec3(.20,.17,.14),smoothstep(-.07,-.3,r.y));
  if(disk<.5)c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.55)*vec3(1.04,1.,.93);gl_FragColor=vec4(min(c,vec3(30.)),1.);
  #include <encodings_fragment>
 }`});
 const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),m));const tm=ren.toneMapping;ren.toneMapping=THREE.NoToneMapping;
 new THREE.CubeCamera(1,100,skyCube).update(ren,s);m.uniforms.disk.value=0;
 const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(s,.02,1,100).texture;ren.toneMapping=tm;scene.background=skyCube.texture}

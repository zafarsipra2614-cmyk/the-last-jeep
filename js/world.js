// Road, cliffs, gorge, stones, bushes, sky and huts, in the style of the Raikot Bridge to Tato road
// Looks only: nothing here changes where the jeep can drive.
// Texture splatting: rock on steep faces, gravel and scree wherever it is flat enough to settle or water has dropped it.
// The same rock picture is also blended in at a larger scale to hide its repeat.
const gravelTex={value:tex('gravel')};
const rock=(side,turf)=>surface({vertexColors:true,side},{map:'rock',patch(sh){sh.uniforms.gravelT=gravelTex;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float scree;varying float vScree;').replace('#include <begin_vertex>','#include <begin_vertex>\nvScree=scree;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gravelT;varying float vScree;'+NOISE.split('float fbm')[0]+'\n#define TURF '+turf+(side===THREE.FrontSide?'\n#define LAND':'')).replace('#include <map_fragment>',`
 vec3 gn=normalize(cross(dFdx(vFogW),dFdy(vFogW)));float flatness=abs(gn.y);
 #ifdef LAND
 // the rock picture is laid on from three sides, so it never stretches on steep ground
 vec3 tw=pow(abs(gn),vec3(4.));tw/=tw.x+tw.y+tw.z;vec3 near=mapTexelToLinear(texture2D(map,vFogW.zy/21.)).rgb*tw.x+mapTexelToLinear(texture2D(map,vFogW.xz/21.)).rgb*tw.y+mapTexelToLinear(texture2D(map,vFogW.xy/21.)).rgb*tw.z;
 #else
 vec3 near=mapTexelToLinear(texture2D(map,vUv)).rgb;
 #endif
 
 #ifdef LAND
 vec3 big=mapTexelToLinear(texture2D(map,vec2(vFogW.x+vFogW.z,vFogW.y+vFogW.z*.6)/118.)).rgb;
 #else
 vec3 big=mapTexelToLinear(texture2D(map,vUv.yx*.19+.37)).rgb;
 #endif
 float splat=clamp(smoothstep(.70,.92,flatness+(big.r-.4)*.5)+vScree*smoothstep(.35,.7,flatness),0.,1.);
 vec3 stones=mapTexelToLinear(texture2D(gravelT,vFogW.xz*.16)).rgb*.55;
 vec3 stone=near*(.50+1.2*big);
 #ifdef LAND
 stone*=vec3(1.05,1.,.93);
 #endif
 // grass and dwarf scrub hold on wherever the slope eases, broken up by gullies and scree
 float patchy=vnoise(vec3(vFogW.xz*.021,3.))*.6+vnoise(vec3(vFogW.xz*.13,7.))*.4;
 float turf=smoothstep(.50,.72,flatness+(patchy-.5)*.55+(big.g-.4)*.35)*(1.-vScree*.8)*TURF*smoothstep(95.,15.,vFogW.z+(patchy-.5)*90.); // nothing grows until the end of the drive, near the origin
 vec3 grass=mix(vec3(.17,.098,.045),vec3(.27,.175,.075),patchy*1.3-.15);grass=mix(grass,vec3(.055,.062,.032),smoothstep(.62,.8,vnoise(vec3(vFogW.xz*.05,11.)))*.75)*(.75+1.7*near.g);
 diffuseColor.rgb*=mix(mix(stone,stones,splat*.7),grass,turf);`)}});
const rockMat=rock(THREE.DoubleSide,'.75'),landMat=rock(THREE.FrontSide,'1.');landMat.normalMap=landMat.roughnessMap=null;landMat.roughness=.95;
// the road is worn rock, covered by loose gravel where the route says so (the scree attribute)
const roadMat=surface({vertexColors:true},{map:'rock',patch(sh){sh.uniforms.gravelT=gravelTex;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float scree;varying float vScree;').replace('#include <begin_vertex>','#include <begin_vertex>\nvScree=scree;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gravelT;varying float vScree;').replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 gr=mapTexelToLinear(texture2D(gravelT,vFogW.xz*.42)).rgb*.42+mapTexelToLinear(texture2D(gravelT,vFogW.zx*.11)).rgb*.2;diffuseColor.rgb=mix(diffuseColor.rgb,gr,clamp(vScree*(.55+gr.r*1.2),0.,1.));}`)}}),wallMat=surface({vertexColors:true},{map:'wall'});
roadMat.map.rotation=1.05;roadMat.normalScale.set(.8,.8); // turn the rock layers so they break across the road, not along it
// smooth repeatable noise, about -1 to 1
const h2=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);
 return((h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b)*2-1}
const rocky=(x,y)=>noise(x,y)*.55+noise(x*2.3+9,y*2.3)*.3+noise(x*5.1,y*5.1+4)*.15;
// Near hairpins every rock face lies on the one surface that hill() describes, so faces from different legs meet instead of crossing.
// wall: the rock side. ext: how far out the whole face reaches by itself. t: 0 at the road, 1 at its far end
function beside(s,wall,ext,t,l,h){if(!inTurns(s))return[l,h];const sg=wall?-1:1,hw=half(s),far=Math.min(ext,26),k=bench(s),cap=Math.min(reach(s,wall?-DROP:DROP),far),L1=l+(sg*(hw+(t?.1:0)+cap*t**1.5)-l)*k,
  p=world(s,L1),i=nearRoad(p.x,p.z,Math.round(s)+LEAD,210,1),r=road[i],out=Math.hypot(r.x-p.x,r.z-p.z)-half(i-LEAD),
  rough_=rocky(p.x/4,p.z/4)*.8*ease(.1,4,out)+noise(p.x/11,p.z/11)*1.3*ease(5,14,out);
 return[L1,h+(hill(p.x,p.z,i)-at(s).y+rough_-(t>.95&&cap===far?2.5:0)-h)*k]}
// a strip along the road. cols: point(s) gives [lateral, height, brightness, warmth]; cut into chunks so off-screen parts are skipped
const faces=[]; // every strip, for the height map that falls use (crash.js)
function strip(points,material,size,step,facet){const n=points.length,CH=60;
 // chunks also end where the sides change places, so each is built with one side for the drop
 const ends=[-36,...MAP.flips,BRIDGE.from,BRIDGE.to];for(let s=-36+CH;s<N-42;s+=CH)ends.push(s);ends.push(N-42);ends.sort((a,b)=>a-b);const want=step;
 for(let c=1;c<ends.length;c++){const s0=ends[c-1],len=ends[c]-s0,rows=[],cnt=Math.max(1,Math.round(len/want));if(len<.5||(onBridge(s0+len/2)&&(material===roadMat||material===wallMat)))continue;step=len/cnt;DROP=sideAt(s0+len/2);const flat=facet&&(inTurns(s0+len/2)||sheer(s0+len/2)<.7); // flat: the picture is laid on from above, or from the side on steep faces, so it does not fan out in bends
  for(let q=0;q<=cnt;q++){const s=s0+q*step;let along=0,last=null;rows.push(points.map(f=>{const[l,h,b,w]=f(s);if(last)along+=Math.hypot(l-last[0],h-last[1]);last=[l,h];const p=world(s,l,h);return{p,u:s/size,v:along/size,b,w,g:gravelAt(s)}}))}
  const pos=[],uv=[],col=[],scr=[],idx=[],vert=q=>{scr.push(q.g);pos.push(q.p.x,q.p.y,q.p.z);uv.push(q.u,q.v);col.push(q.b*(1+q.w*.05),q.b,q.b*(1-q.w*.09))};
  if(facet)for(let r=1;r<rows.length;r++)for(let k=0;k<n-1;k++){const a=rows[r-1][k],b=rows[r][k],c=rows[r-1][k+1],d=rows[r][k+1];let U;if(flat){const e=new THREE.Vector3().subVectors(d.p,a.p).cross(new THREE.Vector3().subVectors(c.p,b.p)).normalize();U=Math.abs(e.y)>.62?q=>[q.x,q.z]:Math.abs(e.x)>Math.abs(e.z)?q=>[q.z,q.y]:q=>[q.x,q.y]}
   for(const q of(r+k)%2?[a,b,c,b,d,c]:[a,b,d,a,d,c])vert(U?{...q,u:U(q.p)[0]/size,v:U(q.p)[1]/size}:q)}
  else{for(const r of rows)r.forEach(vert);for(let r=1;r<rows.length;r++)for(let k=0;k<n-1;k++){const a=(r-1)*n+k,b=r*n+k;idx.push(a,b,a+1,b,b+1,a+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('scree',new THREE.Float32BufferAttribute(material===roadMat?scr:new Float32Array(scr.length),1));if(idx.length)g.setIndex(idx);g.computeVertexNormals();
  const o=new THREE.Mesh(g,material);o.receiveShadow=true;o.castShadow=facet;scene.add(o);if(material!==wallMat){g.computeBoundingBox();faces.push(g)}}DROP=sideAt(0)}
const patch=(s,l)=>.93+.1*noise(s/7,l*.7);
// bare rock track: two worn wheel ruts with a lumpy crown, crumbling away at the lip
strip([[0,.62,.03],[.1,.8,.05],[.17,.66,.0],[.3,.62,.0],[.38,.9,.05],[.5,1.02,.075],[.62,.9,.05],[.7,.62,.0],[.83,.66,.0],[.92,.95,.04],[1,.85,-.03]].map(([f,b,h],k)=>s=>{const a=leftEdge(s),r=rightEdge(s),mid=-half(s),l=k===0?a:mid+(r-mid)*f+(k===10?.05+noise(s/1.7,5)*.10:0);return[Math.max(a,l),h+noise(s/1.3,k*3)*.012+(b>.7?noise(s/.8,k*7+3)*.03:0),(b*.4+.85)*patch(s,l),-.1+.4*noise(s/19,3)]}),roadMat,4.2,.6,false);
// the cut rock face, with overhangs that lean out over the jeep
const OVER=ROUTE.overhangs,overhang=s=>OVER.reduce((m,[p,a])=>Math.max(m,a*ease(15,4,Math.abs(s-p))),0);
const WALL=[0,.7,1.6,2.8,4.2,6,8.2,10.5,13,16,20,25,31,38,46];
strip(WALL.map((h,k)=>s=>{const e=leftEdge(s),jut=rocky(s/5,h/3.6+20),big=noise(s/21,h/15+7),o=overhang(s)*ease(4.5,8.5,h)*ease(27,12,h);
 return[...beside(s,true,52,k/(WALL.length-1),-gap(s)*2*ease(14,5,h)+Math.min(e+(h>4?9:k?-.05:0),e-h*(.26+(1-sheer(s))*.75)-Math.max(0,h-11)*.34-(k?.2+jut*Math.min(1.7,.3+h*.2)+big*Math.min(3.4,h*.22):0)+o*(h*.26+3.1+jut*1.2)),h+(k?noise(s/2.4,h+50)*Math.min(1,h*.24)-o*.6:0)),((k===0?.5:k===1?.74:.96)+jut*.2)*(1-o*.25),.2+big*.6]}),rockMat,7,1.7,true);
// the drop: a little dry-stone wall where the road was built out, bare rock elsewhere, then almost sheer into the gorge
const wallH=s=>(.45+1.5*ease(-.05,.45,noise(s/26,31)))*(1-.75*bench(s));
strip([[0,-.05,.5],[.05,.5,.42],[.12,1,.28]].map(([o,f,b])=>s=>[rightEdge(s)+.03+o,o?-f*wallH(s):-.05,b,.2+.4*noise(s/13,2)]),wallMat,2.6,2,false);
const CLIFF=[0,1.2,2.8,5,8,12,17,24,34,48,68],cliffPoint=(d,k)=>s=>{const top=.45+1.5*ease(-.05,.45,noise(s/26,31)),j=rocky(s/5+40,d/4),big=noise(s/19+5,d/16);
 return[...beside(s,false,68*(1.3-sheer(s)),k/(CLIFF.length-1),-gap(s)*(half(s)*2+2.1)*ease(40,16,d)+rightEdge(s)+.12+d*(.30+(1-sheer(s)))+(k?Math.max(-.22*d-.1,j*Math.min(2.4,.4+d*.22)+big*Math.min(4,d*.22)):0),-top*(1-gap(s))-d+(k?noise(s/2.6,d+80)*Math.min(1.2,d*.25):.1)),.9+j*.24,.35+big*.6]};
strip(CLIFF.map(cliffPoint),rockMat,7,1.7,true);
// The valley and mountains are the real ones, from Copernicus satellite heights (see realmap.js). Close to the road they
// are blended into the hand-built rock faces, because 30 m satellite samples round off the cliffs.
const // the land mesh lies a little behind the rock faces. k: how sheer it is there (track.js)
 cliff=(l,k=1)=>{const c=-13.2/(.30+(1-k)),u=24/(.632+.72*(1-k));return l>0?c-(l-16)*Math.min(.95,.62+k*.33):l>-29?u-(29+l)*2:u+(-l-29)*.9};
// Hydraulic erosion: thousands of raindrops run downhill, cutting gullies where they speed up and leaving scree where they slow
function erode(H,free,w,h,drops){const laid=new Float32Array(H.length),K=55;for(let i=0;i<H.length;i++)H[i]/=K;
 const look=(x,y)=>{const i=x|0,j=y|0,u=x-i,q=y-j,k=j*w+i,a=H[k],b=H[k+1],c=H[k+w],d=H[k+w+1];return[a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q,(b-a)*(1-q)+(d-c)*q,(c-a)*(1-u)+(d-b)*u,k,u,q]};
 const spread=(k,u,q,amt)=>{for(const[o,f]of[[0,(1-u)*(1-q)],[1,u*(1-q)],[w,(1-u)*q],[w+1,u*q]]){const a=amt*f*free[k+o];H[k+o]+=a;laid[k+o]+=a}};
 for(let n=0;n<drops;n++){let x=1+rnd()*(w-3),y=1+rnd()*(h-3),dx=0,dy=0,speed=1,water=1,load=0;
  for(let life=0;life<45;life++){const[h0,gx,gy,k,u,q]=look(x,y);dx=dx*.08-gx*.92;dy=dy*.08-gy*.92;const len=Math.hypot(dx,dy);if(len<1e-6)break;dx/=len;dy/=len;x+=dx;y+=dy;
   if(x<1||y<1||x>=w-2||y>=h-2)break;const dh=look(x,y)[0]-h0,cap=Math.max(-dh,.008)*speed*water*3.2;
   if(load>cap||dh>0){const drop=dh>0?Math.min(dh,load):(load-cap)*.3;load-=drop;spread(k,u,q,drop)}
   else{const dig=Math.min((cap-load)*.3,-dh*.8);load+=dig;spread(k,u,q,-dig)}
   speed=Math.sqrt(Math.max(.01,speed*speed-dh*4));water*=.97}}
 for(let i=0;i<H.length;i++)H[i]*=K;return laid.map(v=>v*K)}
const lodTiles=[],AXIS=(()=>{const a=road[LEAD],b=road[LEAD+END],d=Math.hypot(b.x-a.x,b.z-a.z);return[(b.x-a.x)/d,(b.z-a.z)/d]})(); // AXIS: the way the gorge runs
{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of road){x0=Math.min(x0,r.x);x1=Math.max(x1,r.x);z0=Math.min(z0,r.z);z1=Math.max(z1,r.z)}const R=960;x0-=R;x1+=R;z0-=R;z1+=R;const C=10,nx=Math.ceil((x1-x0)/C/16)*16,nz=Math.ceil((z1-z0)/C/16)*16,w=nx+1,n=w*(nz+1);
 const H=new Float32Array(n),free=new Float32Array(n),lat=new Float32Array(n),pos=[],uv=[],col=[],scr=[];
 for(let j=0,a=0;j<=nz;j++)for(let i=0;i<=nx;i++,a++){const x=x0+i*C,z=z0+j*C;let best=1e12,b=0;for(let k=0;k<road.length;k+=5){const r=road[k],d=(r.x-x)**2+(r.z-z)**2;if(d<best){best=d;b=k}}
  const r=road[b],d=Math.sqrt(best),l=((x-r.x)*Math.cos(r.th)-(z-r.z)*Math.sin(r.th))*sideAt(b-LEAD)>0?-d:d,turn=ease(64,40,d)*bench(b-LEAD),k=sheer(b-LEAD),real=l>0?ease(35,190,d):ease(45,210,d);let rd=1e12,ry=0;for(const q of RIVERLINE){const e=(q.x-x)**2+(q.z-z)**2;if(e<rd){rd=e;ry=q.y}}rd=Math.sqrt(rd);
  const bed=ease(12,50,rd),rough_=rocky(x/95+3,z/95)*15+(1-Math.abs(noise(x/41+z/90,z/43))-.6)*-9+noise(x/17,z/17)*3;
  lat[a]=l;free[a]=ease(30,55,d)*bed*(1-turn);H[a]=(r.y+cliff(l,k))*(1-real)+demNear(x,z)*real+rough_*ease(16,70,d)*bed;if(turn)H[a]+=(hill(x,z,nearRoad(x,z,b,5))-(d<30?3:3-3*ease(30,40,d))-H[a])*turn;if(rd<60)H[a]=H[a]*bed+(ry-1+Math.max(0,rd-9)*.25)*(1-bed)}
 const laid=erode(H,free,w,nz+1,52000);
 // knock single-point spikes back towards their neighbours
 for(let pass=0;pass<3;pass++){const O=H.slice();for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){const a=j*w+i,m=(O[a-1]+O[a+1]+O[a-w]+O[a+w])/4;H[a]+=(m-O[a])*(Math.abs(m-O[a])>9?.9:.3)*free[a]}}
 lodTiles.ground={H,x0,z0,C,nx,nz};
 // a second, lowered copy of every point makes skirts that hide the joins between detail levels
 for(const drop of[0,9])for(let a=0;a<n;a++){const i=a%w,j=a/w|0,x=x0+i*C,z=z0+j*C,y=H[a],nb=(H[a-1]??y)+(H[a+1]??y)+(H[a-w]??y)+(H[a+w]??y),hollow=Math.max(-1,Math.min(1,(nb/4-y)/3));
  pos.push(x,y-drop,z);uv.push((x*AXIS[0]+z*AXIS[1])/22,(y*1.1+(x*AXIS[1]-z*AXIS[0])*.4)/22);const br=(1-hollow*.28)*(.95+.12*noise(x/40,z/40)),wm=.4+noise(x/60,z/60+9)*.7;col.push(br*(1+wm*.05),br,br*(1-wm*.1));scr.push(Math.max(0,Math.min(1,laid[a]*.7)))}
 const full=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w+i;full.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const base=new THREE.BufferGeometry();base.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));base.setIndex(full);base.computeVertexNormals();
 const N0=base.attributes.normal;for(let a=0;a<n;a++)N0.setXYZ(n+a,N0.getX(a),N0.getY(a),N0.getZ(a));
 base.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));base.setAttribute('color',new THREE.Float32BufferAttribute(col,3));base.setAttribute('scree',new THREE.Float32BufferAttribute(scr,1));
 const hid=a=>lat[a]>-3&&lat[a]<3;
 for(let tj=0;tj<nz;tj+=16)for(let ti=0;ti<nx;ti+=16){let holes=false;const levels=[1,2,4].map(step=>{const idx=[],box=new THREE.Box3(),v=new THREE.Vector3();
   for(let j=tj;j<tj+16;j+=step)for(let i=ti;i<ti+16;i+=step){const a=j*w+i,b=a+step,c=a+w*step,d=c+step;if(step===1&&(hid(a)||hid(b)||hid(c)||hid(d))){holes=true;continue}idx.push(a,c,b,b,c,d);
    const skirt=(p,q)=>idx.push(p,q,p+n,q,q+n,p+n);if(j===tj&&j)skirt(a,b);if(j+step===tj+16&&j+step<nz)skirt(d,c);if(i===ti&&i)skirt(c,a);if(i+step===ti+16&&i+step<nx)skirt(b,d)}
   const g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(idx);for(const q of idx)box.expandByPoint(v.fromBufferAttribute(base.attributes.position,q));g.boundingSphere=box.getBoundingSphere(new THREE.Sphere());return g});
  if(!levels[0].index.count)continue;const o=new THREE.Mesh(levels[0],landMat);o.receiveShadow=true;scene.add(o);lodTiles.push({o,levels:holes?[levels[0]]:levels,c:levels[0].boundingSphere})}}
// ground height anywhere in the valley, for planting trees
const groundAt=(()=>{const g=lodTiles.ground;return(x,z)=>{const u=Math.max(0,Math.min(g.nx-1.01,(x-g.x0)/g.C)),v=Math.max(0,Math.min(g.nz-1.01,(z-g.z0)/g.C)),i=u|0,j=v|0,a=u-i,b=v-j,q=j*(g.nx+1)+i;return(g.H[q]*(1-a)+g.H[q+1]*a)*(1-b)+(g.H[q+g.nx+1]*(1-a)+g.H[q+g.nx+2]*a)*b}})();
// Clipmap-style detail: full resolution in a ring round the camera, half and quarter resolution further out
function updateTerrain(){for(const{o,levels,c}of lodTiles){const d=Math.hypot(c.center.x-cam.position.x,c.center.z-cam.position.z);o.geometry=levels[Math.min(levels.length-1,d<240?0:d<520?1:2)]}
 // small things far away are not drawn
 for(const q of scattered)q.o.visible=S>=q.from&&q.o.position.distanceToSquared(cam.position)<(q.far+70)**2}
const scattered=[];
// Water: ripples, Fresnel reflection of the sky (or of the real scene, see post.js) and caustic light on the bed
const WATER={uT:{value:0},uSky:{value:skyCube.texture},uRefl:{value:null},uM:{value:new THREE.Matrix4()},uOn:{value:0}};
function waterMat(river){const on={value:0},m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:!river,depthWrite:river});m.defines=river?{USE_UV:'',RIVER:''}:{USE_UV:'',SEE_THROUGH:''};m.userData.on=on;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,WATER,{uOn:on});sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  uniform float uT,uOn;uniform samplerCube uSky;uniform sampler2D uRefl;uniform mat4 uM;${NOISE}
  float ripple(vec2 p){return vnoise(vec3(p,uT*.7))+.5*vnoise(vec3(p*2.3+4.,uT));}
  float caustic(vec2 p){float a=1.-abs(2.*vnoise(vec3(p,uT*.45))-1.),b=1.-abs(2.*vnoise(vec3(p*1.4+9.,uT*.6))-1.);return pow(a,9.)+pow(b,9.);}`)
 .replace('#include <map_fragment>',`vec3 V=normalize(vFogV);
  #ifdef RIVER
   vec2 p=vec2(vUv.x*10.-uT*2.2,vUv.y*10.);float amp=.16,sz=.8;
  #else
   vec2 p=vFogW.xz;float amp=.012,sz=3.;
  #endif
  vec2 q=p*sz;float h=ripple(q);vec3 n=normalize(vec3((h-ripple(q+vec2(.05,0.)))*amp*20.,1.,(h-ripple(q+vec2(0.,.05)))*amp*20.));
  float f=.03+.97*pow(1.-max(dot(-V,n),0.),5.);vec3 R=reflect(V,n);R.y=abs(R.y);
  vec3 refl=mix(vec3(.20,.18,.16),textureCube(uSky,R).rgb,smoothstep(.12,.45,R.y));
  if(uOn>.5){vec4 k=uM*vec4(vFogW,1.);refl=texture2D(uRefl,clamp(k.xy/k.w+n.xz*.35,.002,.998)).rgb;}
  float light=caustic(p*(sz*.75)+V.xz*.4);
  #ifdef RIVER
   vec3 bed=vec3(.16,.27,.27)*(.75+light*.7);float foam=smoothstep(.62,.8,vnoise(vec3(p.x*.35,p.y*1.1,uT*.3)))*.6;
   diffuseColor=vec4(mix(mix(bed,min(refl,vec3(4.)),f),vec3(.85),foam),1.);
  #else
   vec3 bed=mix(vec3(.17,.135,.10),vec3(.24,.2,.155),vnoise(vec3(p*5.,2.)))*(.75+light*.55);
   float r=length((vUv-.5)*2.)+(vnoise(vec3(p*1.6,5.))-.5)*.75,wet=smoothstep(1.,.86,r),deep=smoothstep(.84,.76,r);
   diffuseColor=vec4(mix(vec3(.07,.058,.045),mix(bed,min(refl,vec3(6.)),f),deep),max(deep*.96,wet*.5));
  #endif`)};
 m.customProgramCacheKey=()=>river?'river':'puddle';return m}
{const pos=[],uv=[],idx=[],R=RIVERLINE;let run=0;R.forEach((p,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],t=Math.atan2(b.x-a.x,b.z-a.z),w=7+noise(i/4,2)*2.5;run+=i?Math.hypot(p.x-R[i-1].x,p.z-R[i-1].z):0;for(const e of[-1,1]){pos.push(p.x+Math.cos(t)*w*e,p.y+1.2,p.z-Math.sin(t)*w*e);uv.push(run/10,e*w/10)}if(i){const q=i*2;idx.push(q-2,q,q-1,q-1,q,q+1)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);scene.add(new THREE.Mesh(g,waterMat(true)))}
const puddles=ROUTE.puddles.map(([s,l],i)=>{const g=new THREE.PlaneGeometry(i===2?2.6:1.7,3.6+i%2);g.rotateX(-Math.PI/2);const o=new THREE.Mesh(g,waterMat(false));o.rotation.order='YXZ';o.rotation.set(-at(s).g,at(s).th,0);o.position.copy(world(s,l,.07));o.s=s;scene.add(o);return o});
// loose stones, rubble at the foot of the cliff, the stone kerb, and a few dry bushes (instanced to stay light on phones)
const stone=new THREE.IcosahedronGeometry(1,0),dummy=new THREE.Object3D();
{const p=stone.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*h2(Math.round(p.getX(i)*9)+Math.round(p.getY(i)*9)*3,Math.round(p.getZ(i)*9));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}stone.computeVertexNormals()}
// list: [place, x, y, z size, metres along the road, heading]. far: how far away they are still drawn. from: and from which metre of the road
function many(geo,m,list,tint,far=170,from=0){const CH=130,bins={};for(const it of list)(bins[it[4]/CH|0]=bins[it[4]/CH|0]||[]).push(it);
 for(const b of Object.values(bins)){const im=new THREE.InstancedMesh(geo,m,b.length),c=new THREE.Color(),mid=new THREE.Vector3();b.forEach(([v])=>mid.add(v));mid.divideScalar(b.length);
  b.forEach(([v,x,y,z],i)=>{dummy.position.copy(v).sub(mid);dummy.scale.set(x,y,z);const yaw=b[i][5];if(yaw===undefined)dummy.rotation.set(rnd()*.5-.25,rnd()*6.3,rnd()*.5-.25);else dummy.rotation.set(rnd()*.16-.08,yaw+rnd()*.24-.12,rnd()*.16-.08);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,tint(c))});
  im.position.copy(mid);im.geometry=geo.clone();im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),Math.max(...b.map(([v])=>v.distanceTo(mid)))+3);im.castShadow=im.receiveShadow=true;scene.add(im);scattered.push({o:im,far,from})}}
const straw=c=>c.setHSL(.09+rnd()*.035,.42+rnd()*.15,.27+rnd()*.2).convertSRGBToLinear();
const greys=c=>{const b=.72+rnd()*.42,w=rnd()*.05;return c.setRGB(b*.56,b*.53,b*.50-w)};
const stoneMat=surface({},{map:'gravel'});
const loose=[],rubble=[],kerb=[],bushes=[],tufts=[];
// across the road, at random
const over_=s=>{DROP=sideAt(s);return leftEdge(s)+.05+rnd()*(rightEdge(s)-leftEdge(s)-.15)};
for(let i=0;i<5200;i++){const s=i<2600?rnd()*(N-60):rnd()*505,r=.02+rnd()*.045;loose.push([world(s,over_(s),r*.4),r*1.2,r*.7,r,s])}
for(const[a,b]of ROUTE.stones)for(let i=0;i<(b-a)*9;i++){const r=.04+rnd()**3*.09,s=a+rnd()*(b-a);loose.push([world(s,over_(s),r*.35),r*1.2,r*.75,r,s])}
for(let s=0;s<N-50;s+=.62){DROP=sideAt(s);const wild=ease(1770,1900,s),open=!inTurns(s); // wild: where things grow
 if(rnd()<.42){const r=.1+rnd()*rnd()*.62;rubble.push([world(s,leftEdge(s)+.12-rnd()*.35-r*.35,r*.3),r*1.15,r*.85,r,s])}
 if(rnd()<.3&&open){const d=1+rnd()*8,r=.2+rnd()*.55;rubble.push([world(s,rightEdge(s)+.3+d*(.32+1-sheer(s)),-wallH(s)-d*1.0),r*1.2,r,r,s])}
 for(let k=0;k<3;k++){const up=rnd()<.42,q=.12+rnd()*.2;if(rnd()<.8*wild)tufts.push([up?world(s,leftEdge(s)-.02-rnd()*.25,rnd()*.15):world(s,rightEdge(s)+.1+rnd()*.35,-.12-rnd()*.5),q*1.3,q*(1.3+rnd()),q*1.3,s])}
 if(rnd()<.12*wild){const r=.2+rnd()*.3,up=rnd()<.5;for(let k=0;k<3;k++)bushes.push([up?world(s+rnd()*.6,leftEdge(s)-.15,.15+rnd()*.25):world(s+rnd(),rightEdge(s)+1+rnd()*.5,-wallH(s)-2+rnd()*.4),r*(.7+rnd()*.5),r*(.6+rnd()*.5),r*(.7+rnd()*.5),s])}}
// Wave function collapse builds the dry-stone kerb: each slot starts as "could be anything", the most certain slot is
// decided first, and the choice rules out neighbours that would not stand up (nothing floats, long slabs keep both ends)
{const ROWS=3,W=Math.floor((N-50)/.62),E=1,SM=2,BIG=4,LS=8,RS=16,ALL=31,kinds=[E,SM,BIG,LS,RS],cell=new Uint8Array(W*ROWS).fill(ALL);
 const right=k=>k===LS?RS:k===E?E|SM|LS:k===BIG?SM|BIG|LS:ALL&~RS,left=k=>k===RS?LS:kinds.reduce((m,o)=>right(o)&k?m|o:m,0);
 const above=k=>k===E?E:k===SM?E|SM:ALL,below=k=>kinds.reduce((m,o)=>above(o)&k?m|o:m,0);
 const allow=(set,rule)=>kinds.reduce((m,k)=>set&k?m|rule(k):m,0),bits=m=>kinds.filter(k=>m&k).length;
 const spread=start=>{const q=[start];while(q.length){const a=q.pop(),x=a%W,y=a/W|0;for(const[ok,b,rule]of[[x<W-1,a+1,right],[x>0,a-1,left],[y<ROWS-1,a+W,above],[y>0,a-W,below]]){if(!ok)continue;const m=cell[b]&allow(cell[a],rule);if(m&&m!==cell[b]){cell[b]=m;q.push(b)}}}};
 const buckets=[[],[],[],[],[],[]];for(let a=0;a<cell.length;a++)buckets[5].push(a);
 for(let left_=cell.length;left_>0;){let a=-1;for(let k=2;k<6&&a<0;k++)while(buckets[k].length){const i=rnd()*buckets[k].length|0,c=buckets[k][i];buckets[k][i]=buckets[k][buckets[k].length-1];buckets[k].pop();const n=bits(cell[c]);if(n===k){a=c;break}if(n>1)buckets[n].push(c)}
  if(a<0)break;const y=a/W|0,s=(a%W)*.62,narrow=ease(900,1100,s)*ease(1830,1790,s),ruin=noise(s/14,71),wt=k=>k===E?[4.2,8,20][y]*(1.35-ruin)*(1+narrow*5):k===SM?1.3:k===BIG?1:1.5;
  const opts=kinds.filter(k=>cell[a]&k);let r=rnd()*opts.reduce((t,k)=>t+wt(k),0),pick=opts[0];for(const k of opts){pick=k;if((r-=wt(k))<=0)break}cell[a]=pick;spread(a);left_--}
 for(let a=0;a<cell.length;a++){const x=a%W,y=a/W|0,k=cell[a],s=x*.62;DROP=sideAt(s);if(k===E||k===RS||bits(k)>1||turnAt(s)<11)continue;const long=k===LS,c=s+(long?.31:0),r=k===SM?.16:.21,h=.1+y*.27;
  kerb.push([world(c,rightEdge(c)+.14+rnd()*.05,h-.05),.2+rnd()*.05,r*(long?.8:.9),long?.74:k===SM?.30:.40,c,at(c).th])}
 // big stones on both sides in the middle of each hairpin
 for(const f of MAP.flips)for(let s=f-10;s<=f+10;s+=.95+rnd()*.35)for(const d of[-1,1]){DROP=sideAt(s);const r=.3+rnd()*.17;kerb.push([world(s,d*(half(s)+.2+rnd()*.1),r*.55),r*1.1,r*(.9+rnd()*.5),r*1.25,s])}
 DROP=sideAt(0)}
const solid=a=>a.filter(q=>q[4]<BRIDGE.from-.2||q[4]>BRIDGE.to+.2); // nothing lies on the bridge
many(stone,stoneMat,solid(loose),greys);many(stone,stoneMat,solid(rubble),greys);many(stone,stoneMat,solid(kerb),greys);
const bush=new THREE.IcosahedronGeometry(1,1);{const p=bush.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.55+.75*h2(Math.round(x*40)+Math.round(y*40)*7,Math.round(z*40));p.setXYZ(i,x*k,y*k,z*k)}bush.computeVertexNormals()}
many(bush,surface({roughness:.9},{sss:.35,glow:'#c8e070',rim:.06}),bushes,c=>c.setHSL(.085+rnd()*.11,.28,.2+rnd()*.1).convertSRGBToLinear());
// dry grass: fans of thin blades along both sides of the track
{const pos=[],nor=[];for(let i=0;i<13;i++){const a=i*2.4,l=.35+h2(i,3)*.75,x=Math.cos(a),z=Math.sin(a),b=.045;pos.push(x*.12-z*b,0,z*.12+x*b,x*.12+z*b,0,z*.12-x*b,x*l,1.5-l*.75,z*l);for(let k=0;k<3;k++)nor.push(x*.4,.85,z*.4)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));many(g,surface({roughness:1},{sss:.5,glow:'#ffd08a'}),tufts,straw)}
// dark conifers, only on the last stretch, as on the real road near Tato
{const k=kit(false),trees=[];for(let i=0;i<4;i++){const c=new THREE.ConeGeometry(.23-i*.047,.34,7,1);k.put(c,'#1d2a1c',0,.27+i*.19,0,0,i)}k.put(new THREE.CylinderGeometry(.02,.03,.3,5),'#2c2119',0,.1,0);
 for(let i=0;i<5200&&trees.length<430;i++){const s=1815+rnd()*(N-1875),side=rnd()<.6?1:-1,l=side*(24+rnd()*rnd()*330),p=world(s,l),q=o=>groundAt(p.x+o[0],p.z+o[1]);const y=q([0,0]),sl=Math.hypot(q([8,0])-y,q([0,8])-y)/8;
  if(sl>.95||noise(p.x/70,p.z/70)<-.1||p.z>45)continue;const h=5+rnd()*8;trees.push([p.setY(y-.3),h*(.8+rnd()*.3),h,h*(.8+rnd()*.3),s])}
 many(k.geo(),surface({vertexColors:true,roughness:1}),trees,c=>c.setScalar(.7+rnd()*.7),900,1730)} // pines are not drawn earlier: nothing is green before the last stretch
// ---------- sharp rocks on the road: darker and pointed, so they can be told from the harmless stones ----------
{const g=new THREE.OctahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.5*h2(Math.round(x*9)+Math.round(y*9)*5,Math.round(z*9));p.setXYZ(i,x*k,(y>0?y*1.25:y*.6)*k,z*k)}g.computeVertexNormals();
 many(g,surface({flatShading:true},{map:'rock'}),ROUTE.rocks.map(([s,l,r])=>{DROP=sideAt(s);return[world(s,l,r*.25),r*1.25,r*1.35,r*1.15,s]}),c=>{const b=.5+rnd()*.12;return c.setRGB(b,b*.95,b*.9)},300);DROP=sideAt(0)}
// ---------- signs: a painted board on a pole. lines: one or two lines of text ----------
const signPost=(()=>{const k=kit(false);k.put(new THREE.CylinderGeometry(.035,.045,2.7,7),'#5a4030',0,1.35,0);k.box(.95,.5,.05,'#2f2a24',0,2.05,.04);const posts=k.geo();
 const board=t=>{const e=document.createElement('canvas');e.width=256;e.height=128;const x=e.getContext('2d');x.fillStyle='#e9dfc4';x.fillRect(0,0,256,128);x.strokeStyle='#0b6b38';x.lineWidth=12;x.strokeRect(6,6,244,116);x.fillStyle='#1d1a16';x.textAlign='center';x.textBaseline='middle';
  const two=t.length>1;x.font=`700 ${two?46:62}px Arial Narrow,Arial,sans-serif`;t.forEach((q,i)=>x.fillText(q,128,two?42+i*48:68));const q=new THREE.CanvasTexture(e);q.encoding=THREE.sRGBEncoding;return surface({map:q,roughness:.8})};
 return(p,turn,lines)=>{const g=new THREE.Group();g.position.copy(p);g.rotation.y=turn;add(new THREE.PlaneGeometry(.88,.44),board(lines),new THREE.Vector3(0,2.05,.075),g);add(posts,surface({vertexColors:true}),null,g).castShadow=true;scene.add(g)}})();
// checkpoints: a sign on the rock side, with a small cairn
for(const m of ROUTE.checkpoints){DROP=sideAt(m);const l=leftEdge(m)+.18;signPost(world(m,l,0),at(m).th+Math.PI,[m+' m']);
 many(stone,stoneMat,[[-.3,.14,.24],[.28,.13,.25],[0,.38,.22],[-.1,.58,.15]].map(([d,h,r])=>[world(m+d,l,h),r*1.1,r*.8,r,m]),greys)}
DROP=sideAt(0);
// The far mountains, Nanga Parbat (8,126 m) among them, also from real heights. Drawn back to front as a backdrop, with sun, snow and
// haze worked out once here. They are shown at 1/20 size and distance, which looks identical and keeps depth precise.
const peaks=new THREE.Group();scene.add(peaks);peaks.scale.setScalar(.05);
// veil: 1 hides Nanga Parbat in cloud, 0 shows it. It stays hidden for now; the last section will clear it
const veil={value:1};
{const m=MAP.far,H=grid(m,1),n=m.w*m.h,pos=[],col=[],tri=[];for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const x=m.x+i*m.step,z=m.z+j*m.step;pos.push(x,H(x,z)+rocky(x/900,z/900)*90,z)}
 const base=new THREE.BufferGeometry();base.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));for(let j=0;j<m.h-1;j++)for(let i=0;i<m.w-1;i++){const a=j*m.w+i,x=m.x+(i+.5)*m.step,z=m.z+(j+.5)*m.step,d=Math.hypot(x-road[300].x,z-road[300].z),G=lodTiles.ground;if(x<G.x0+300||z<G.z0+300||x>G.x0+G.nx*G.C-300||z>G.z0+G.nz*G.C-300)tri.push([d,a,a+m.w,a+1],[d-.1,a+1,a+m.w,a+m.w+1])}
 tri.sort((a,b)=>b[0]-a[0]);base.setIndex(tri.flatMap(t=>t.slice(1)));base.computeVertexNormals();const N0=base.attributes.normal,v=new THREE.Vector3(),c=new THREE.Color(),snow=new THREE.Color(.72,.75,.8),cloud=new THREE.Color(.55,.58,.63);
 for(let a=0;a<n;a++){v.fromBufferAttribute(N0,a);const x=pos[a*3],y=pos[a*3+1],z=pos[a*3+2],alt=y+MAP.alt,d=Math.hypot(x,z),nn=rocky(x/700,z/700),l=Math.max(0,v.dot(SUN));
  c.setRGB(.15,.135,.12).lerp(new THREE.Color(.05,.06,.04),ease(2500,3100,alt+nn*500)*ease(4000,3500,alt+nn*300)*.75).lerp(new THREE.Color(.17,.16,.155),ease(.75,.5,v.y)).lerp(snow,ease(2700,3350,alt+nn*420)*ease(.40,.62,v.y+.12));
  c.setRGB(c.r*(.42+l*2.1),c.g*(.47+l*1.95),c.b*(.56+l*1.75));const air=1-Math.exp(-d/15000),g=Math.max(0,(x*SUN.x+z*SUN.z)/d);c.lerp(new THREE.Color(.33+.2*g**6,.385+.15*g**6,.45+.1*g**6),air);
  // cloud wrapped round the high ridges
  c.lerp(cloud,ease(.05,.5,noise(x/2600+4,z/2600)*.7+noise(x/900,z/900+3)*.4)*ease(1100,250,Math.abs(alt-4300-nn*400))*(.85-ROUTE.sky.clear*.6));col.push(c.r,c.g,c.b)}
 base.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const o=new THREE.Mesh(base,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false,opacity:.98,depthTest:false,depthWrite:false}));
 // gullies and ridges finer than the 250 m height samples, drawn in per pixel and fading with distance
 o.material.onBeforeCompile=sh=>{sh.uniforms.veil=veil;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float veil;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 q=vO*vec3(.0042,.0016,.0042);float r=1.-abs(2.*vnoise(q+vnoise(q*2.1)*.8)-1.),f=fbm(vO*vec3(.013,.006,.013));diffuseColor.rgb*=mix(1.,.45+.55*r+.75*f,exp(-length(vO.xz)/9000.));
   float n=fbm(vO*vec3(.00055,.0011,.00055)),near_=smoothstep(11500.,6500.,distance(vO.xz,vec2(${MAP.summit.x}.,${MAP.summit.z}.))),c=near_*smoothstep(900.,1500.,vO.y+(n-.5)*1500.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.61,.67)*(.82+.36*n),c*veil);}`)};
 o.renderOrder=-5;o.frustumCulled=false;peaks.add(o)}
// mist lying in the gorge below the road, so the bottom comes and goes
const mists=[];for(let s=520;s<N-70;s+=70){const p=sprite('#8d99a6',(.07+rnd()*.06)*(1-ROUTE.sky.clear*.6),60+rnd()*60,18+rnd()*16,world(s,38+rnd()*70,-55-rnd()*90));p.home=p.position.clone();p.ph=rnd()*6;mists.push(p)}
// huts at the drop-off. Their windows use interior mapping: the room behind the glass is worked out per pixel, not modelled
const hutWall=surface({},{map:'wall'}),timber=mat('#6a4a30'),roofMat=mat('#7d8488',{metalness:.5,roughness:.45});
const roomMat=new THREE.MeshBasicMaterial();roomMat.defines={USE_UV:''};
roomMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vD;').replace('#include <fog_vertex>','#include <fog_vertex>\nvP=position;vD=mvPosition.xyz*mat3(modelViewMatrix);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vD;').replace('#include <map_fragment>',`
 vec3 d=normalize(vD);d+=vec3(equal(d,vec3(0.)))*1e-4;vec3 lo=vec3(-1.,-.75,-1.8),hi=vec3(1.,.8,.001),k=max((lo-vP)/d,(hi-vP)/d);float t=min(k.x,min(k.y,k.z));vec3 h=vP+d*t,c;
 if(t==k.z){c=vec3(.42,.26,.14);if(abs(h.x+.35)<.32&&abs(h.y-.1)<.24)c=vec3(.5,.07,.05);if(h.y<-.3&&abs(h.x-.45)<.4)c=vec3(.12,.2,.3);}
 else if(t==k.y)c=h.y<0.?mix(vec3(.36,.05,.04),vec3(.45,.3,.12),step(.5,fract(h.x*3.)*step(.2,fract(h.z*3.)))):vec3(.2,.13,.08);
 else c=vec3(.38,.24,.13)*(.8+.2*step(.12,fract(h.y*4.)));
 vec3 lamp=vec3(.1,.45,-1.);float r=length(h-lamp);c*=vec3(3.2,1.9,.85)/(.35+r*r*2.2);c+=vec3(9.,5.,1.8)*exp(-pow(length(cross(lamp-vP,d))*9.,2.));
 vec2 e=abs(vUv-.5);if(max(e.x,e.y)>.45||min(e.x,e.y)<.025)c=vec3(.05,.03,.02);diffuseColor.rgb=c;`)};
for(const[ds,l,turn]of[[19,-4,.12],[30,-4.1,-.05]]){const h=new THREE.Group();h.position.copy(world(END+ds,l,-.25));h.rotation.y=at(END+ds).th+turn;scene.add(h);const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 add(new THREE.BoxGeometry(2.8,2.3,2.8),hutWall,V(0,1.15,0),h);for(const y of[.75,1.6,2.3])add(new THREE.BoxGeometry(2.9,.1,2.9),timber,V(0,y,0),h);
 const top=add(new THREE.BoxGeometry(3.4,.08,3.5),roofMat,V(0,2.62,0),h);top.rotation.x=-.12;add(new THREE.BoxGeometry(2.8,.4,.1),timber,V(0,2.4,-1.35),h);
 const win=add(new THREE.PlaneGeometry(1,.75),roomMat,V(.55,1.2,-1.47),h);win.rotation.y=Math.PI;add(new THREE.BoxGeometry(.8,1.6,.08),timber,V(-.75,.85,-1.44),h);h.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})}

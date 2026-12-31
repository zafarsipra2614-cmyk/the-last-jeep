// Cameras. They read the jeep's state and never change it.
// Places are given in road terms: metres along the road, metres across (positive = towards the drop), metres up.
const VIEWS={},NAMES={third:'Third person',driver:'Driver',hood:'Hood',chase:'Chase'};let view='third';
// Looking around: a swipe anywhere except the pad, the pedals and the buttons. Each finger is tracked by itself, so steering with
// one thumb and swiping with the other both work. Letting go snaps the view back.
const swipe={id:null,x:0,y:0,yaw:0,pitch:0,toYaw:0,toPitch:0};
addEventListener('pointerdown',e=>{if(swipe.id!==null||e.button||state!=='drive'||!e.target.closest||e.target.closest('#pad,button,#menu'))return;swipe.id=e.pointerId;swipe.x=e.clientX;swipe.y=e.clientY});
addEventListener('pointermove',e=>{if(e.pointerId!==swipe.id)return;const k=2.4/Math.min(innerWidth,innerHeight);swipe.toYaw=Math.max(-2.6,Math.min(2.6,(e.clientX-swipe.x)*k));swipe.toPitch=Math.max(-.5,Math.min(.6,(e.clientY-swipe.y)*k*.6))});
const endSwipe=e=>{if(!e||e.pointerId===swipe.id){swipe.id=null;swipe.toYaw=swipe.toPitch=0}};
for(const n of['pointerup','pointercancel'])addEventListener(n,endSwipe);addEventListener('blur',()=>endSwipe());
// Reversing: 0 looks ahead, 1 looks back. It stays back until the jeep drives forward again.
let back=0,backing=false;
// Third person: raised and steady. No shake or roll; it only leans a little towards the drop near the edge.
VIEWS.third=(dt,f)=>{const a=swipe.yaw-DROP*Math.PI*back,c=Math.cos(a),s=Math.sin(a)*DROP,p=swipe.pitch;
 // it swings round on a circle, but never into the rock wall: there it stays over the road and only turns
 const cs=S-9*c,cl=Math.max(leftEdge(cs)+.7,L*.4+f*1.3-9*s),y=(at(S).y+at(cs).y)/2;
 cam.position.copy(world(cs,cl));cam.position.y=y+4.7+f*.7+p*5;
 const t=world(S+7*c,L*.5+f*.4+7*s);t.y=t.y*.7+at(S).y*.3+.7-f*.9-p*7;cam.lookAt(t);return cam.aspect<1?70:54};
// Driver: at the driver's eyes, moving with the cab. Holding LEAN moves the head out over the drop side to look down at the edge.
let lean=0;const qHead=new THREE.Quaternion(),eHead=new THREE.Euler(0,0,0,'YXZ');
VIEWS.driver=dt=>{lean+=((key.E&&!backing?1:0)-lean)*(1-Math.exp(-dt*7));const q=lean*lean*(3-2*lean),D=-DROP,b=me.body,
  // head position: right-hand seat; forward past the passenger when leaning, between the seats when looking back
  x=-.4+q*(D*1.12+.4)+back*.16,y=1.73+Math.sin(q*Math.PI)*.04-q*.02,z=-.1+Math.min(1,q*2)*.25+Math.max(0,q*2-1)*.55-back*.1;
 me.updateMatrixWorld();cam.position.set(x,y,z);b.localToWorld(cam.position);
 eHead.set(-.10-q*.62-swipe.pitch*1.1+back*.06,Math.PI+q*D*.12-(swipe.yaw-Math.PI*back)*(1-q)-steer*DROP*.10*(1-back),0);
 cam.quaternion.copy(me.quaternion).multiply(b.quaternion).multiply(qHead.setFromEuler(eHead));cabin.update(dt);return cam.aspect<1?84:62};
// Hood: fixed to the bonnet, so it feels every bump. In reverse it rises over the roof and looks back from the tail.
VIEWS.hood=()=>{const up=ease(0,.55,back),over=ease(.3,1,back),b=me.body;me.updateMatrixWorld();
 cam.position.set(0,1.63+up*.95-ease(.6,1,back)*.3,.76-over*2.5);b.localToWorld(cam.position);
 eHead.set(-.10-.2*over,Math.PI+Math.PI*back-steer*DROP*.05*(1-back),0);cam.quaternion.copy(me.quaternion).multiply(b.quaternion).multiply(qHead.setFromEuler(eHead));return cam.aspect<1?80:60};
// Chase: low and loose, like someone running behind with a camera. It lags when the jeep pulls away or swerves, shakes with speed
// and stones, and near the edge it swings out over the drop. The lag is kept in road terms, so it can never cut through the rock.
let trail=null;
VIEWS.chase=(dt,f)=>{const a=Math.PI*back,c=Math.cos(a),want={s:S-(5.6-f*.8)*c,l:L*.9+.35+f*1.5+Math.sin(a)*5,h:2.45+f*1.2,ts:S+6*c,tl:L*.6+f*.5};
 if(!trail||Math.abs(trail.s-want.s)>16)trail=want;else for(const[k,r]of[['s',3.2],['l',2.1],['h',3],['ts',5],['tl',2.6]])trail[k]+=(want[k]-trail[k])*(1-Math.exp(-dt*r));
 const j=Math.min(1,Math.abs(v)/8)*(rough.some(([p,q])=>S>p&&S<q)?1.9:1)+f*.6,n=(k,w)=>noise(flap*w,k)*j,s=trail.s;
 cam.position.copy(world(s,Math.max(leftEdge(s)+.55,trail.l)+n(1,3.1)*.07,trail.h+n(5,4.3)*.08));
 const t=world(trail.ts,trail.tl+n(12,2.3)*.12,1.35-f*1.5+n(17,2.9)*.12);cam.lookAt(t);
 cam.rotateZ(n(23,1.9)*.028+(trail.l-want.l)*DROP*.03*(1-back)+(slip?Math.min(.12,slip*.12)*DROP:0));return(cam.aspect<1?76:60)+Math.min(8,Math.abs(v)*.8)};
// Going over: every view cuts to a wide shot out over the gorge, which sinks after the jeep with the river far below
const fallShot=()=>{const f=fall,l=L+3.6*f+1.9*f*f;cam.position.copy(world(S-13,L+4+(l-L)*.42));cam.position.y=at(S).y+6-3.6*f*f;
 cam.lookAt(me.position.clone().lerp(world(S+25,l+22,-75),.12));return cam.aspect<1?74:62};
let wasInside=false;
function setView(name){view=VIEWS[name]?name:'third';$('cam').lastElementChild.textContent=NAMES[view];$('E').style.display=view==='driver'?'block':'none';key.E=0;try{localStorage.setItem('jeep-view',view)}catch(e){}}
const nextView=()=>{const k=Object.keys(NAMES);setView(k[(k.indexOf(view)+1)%k.length])};
$('cam').onclick=()=>{nextView();$('cam').blur()};addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat)nextView()});
{let saved;try{saved=localStorage.getItem('jeep-view')}catch(e){}setView(saved)}
function camera(dt){const k=1-Math.exp(-dt*(swipe.id===null?9:16));swipe.yaw+=(swipe.toYaw-swipe.yaw)*k;swipe.pitch+=(swipe.toPitch-swipe.pitch)*k;
 if(state!=='drive'||fall){backing=false;if(fall||state==='menu')back=0;endSwipe()}else if(v<-.3||(key.V&&v<=0))backing=true;else if(v>.3)backing=false;
 back+=(+backing-back)*(1-Math.exp(-dt*4.5));
 fear+=((fall?.75:state==='drive'?Math.max(danger*.8,slip?1:0):0)-fear)*Math.min(1,dt*2.2);
 const inside=view==='driver'&&!fall,near=inside?.07:view==='hood'&&!fall?.12:.5;if(inside!==wasInside){wasInside=inside;cabin.show(inside);if(!inside)lean=0}if(near!==cam.near){cam.near=near;cam.updateProjectionMatrix()}
 if(fall||view!=='chase')trail=null;
 const fov=fall?fallShot():VIEWS[view](dt,Math.max(look,fear)*(1-back));if(Math.abs(fov-cam.fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}}

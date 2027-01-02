// The oncoming jeep. It drives itself: sets off, brakes, waits at the passing spot and goes by once you are out of the way.
// It is also a real body on the road, with weight, speed, spin and tyre grip. Both jeeps are boxes that collide, so it can be hit,
// shoved and turned, and if its weight goes past the edge it falls (crash.js) and the stage is over.
// Flat road terms: s along the road, l towards the drop. os, ol: where it is. ov, olv: its speed each way. oa: the way it points
// (half a turn = straight at you). ow: how fast it turns. ospin: wheel turn. shoved: seconds since a hit during which it skids.
let ov=0,olv=0,oa=Math.PI,ow=0,ospin=0,oacc=0,shoved=0,kl=0,kw=0,knocked=false; // kl, kw: sideways and turning kick given to your jeep
const rival=(()=>{const HL=1.95,HW=.92,INERTIA=1.56,CRUISE=7,STOP=BAY+BAYHALF+5,cos=Math.cos,sin=Math.sin;
 const corners=(s,l,a)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[s+cos(a)*HL*i-sin(a)*HW*j,l+sin(a)*HL*i+cos(a)*HW*j]);
 const inside=(p,s,l,a)=>{const x=p[0]-s,y=p[1]-l;return Math.abs(x*cos(a)+y*sin(a))<=HL+.02&&Math.abs(-x*sin(a)+y*cos(a))<=HW+.02};
 // the shallowest way out of an overlap, pointing from you to the other jeep, and the place where they touch
 function touch(){if(Math.abs(os-S)>4.6||Math.abs(ol-L)>4.6)return null;const A=corners(S,L,psi),B=corners(os,ol,oa);let best=null;
  for(const a of[psi,psi+Math.PI/2,oa,oa+Math.PI/2]){const x=cos(a),y=sin(a),p=A.map(q=>q[0]*x+q[1]*y),q=B.map(q=>q[0]*x+q[1]*y),d1=Math.max(...p)-Math.min(...q),d2=Math.max(...q)-Math.min(...p);
   if(d1<=0||d2<=0)return null;const d=Math.min(d1,d2);if(!best||d<best.d-1e-4)best=d1<d2?{d,x,y}:{d,x:-x,y:-y}}
  const c=[...B.filter(p=>inside(p,S,L,psi)),...A.filter(p=>inside(p,os,ol,oa))];best.p=c.length?[c.reduce((t,p)=>t+p[0],0)/c.length,c.reduce((t,p)=>t+p[1],0)/c.length]:[(S+os)/2,(L+ol)/2];return best}
 function collide(){const c=touch();if(!c)return;const{x,y,d,p}=c,ax=p[0]-S,ay=p[1]-L,bx=p[0]-os,by=p[1]-ol;
  let px=v*cos(psi)-kl*sin(psi),py=v*sin(psi)+kl*cos(psi);
  const rel=()=>[ov-ow*by-(px-kw*ay),olv+ow*bx-(py+kw*ax)],hitAlong=(nx,ny,j)=>{px-=nx*j;py-=ny*j;kw-=(ax*ny-ay*nx)*j/INERTIA;ov+=nx*j;olv+=ny*j;ow+=(bx*ny-by*nx)*j/INERTIA},
   ease_=(nx,ny)=>1/(2+((ax*ny-ay*nx)**2+(bx*ny-by*nx)**2)/INERTIA);
  const r=rel(),closing=-(r[0]*x+r[1]*y);
  if(closing>0){const j=closing*(1+(closing>1?.15:0))*ease_(x,y);hitAlong(x,y,j);
   const q=rel(),slide=-q[0]*y+q[1]*x,t=Math.max(-.35*j,Math.min(.35*j,-slide*ease_(-y,x)));hitAlong(-y,x,t)}
  // your wheels still only roll forwards, so the sideways part is kept apart and dies away with grip
  v=px*cos(psi)+py*sin(psi);kl=-px*sin(psi)+py*cos(psi);kw=Math.max(-1.5,Math.min(1.5,kw));ow=Math.max(-2.5,Math.min(2.5,ow));
  // ease them apart
  const e=Math.max(0,d-.01)*.5;S-=x*e;L-=y*e;os+=x*e;ol+=y*e;if(closing>.05||key.G||key.V)shoved=.6; // only resting against each other is not a hit: it may drive off
  if(closing>.5&&hit<=0){hit=1.2;const side=Math.abs(y)>.7;say(closing>4?'Takkar! "Ustad, dekh ke!"':side?'Scrape! "Ustad, jeep!"':'Bumper kiss! "Peechay karo, peechay!"');scrape('bumper');if(side)sound.crunch(Math.min(.8,.15+closing*.1));else bump('nose',1);rivalCrash().knock(side?'side':'nose',closing);if(closing>3)sound.crunch(Math.min(1,closing/10))}}
 let backing=false;
 const toward=(a,b,k)=>a+Math.max(-k,Math.min(k,b-a));
 // room to pass: how far your jeep reaches towards the drop, and how far over the other one can go with its wheels still on the road
 const reach=()=>Math.max(...corners(S,L,psi).map(p=>p[1]))+HW,brink=s=>{let e=9;for(let d=-6;d<=6;d+=2)e=Math.min(e,rightEdge(s+d));return e-.82};
 function drive(dt){const gap=os-S,past=gap<-4.5,need=reach(),fits=need+.06<=brink(S),clear=past||fits;let want=0;
  if(S>ROUTE.oncoming.when||os<ROUTE.oncoming.from-1)want=CRUISE;
  // no room: it brakes for the waiting place, or backs up to it if it had already come further
  const room=m=>Math.sqrt(2*3.2*Math.max(0,m));if(!clear)want=os>STOP-.5?Math.min(want,room(os-STOP)):os<STOP-1?-2.5:0;
  // and it never drives into you while it is still moving over
  if(!past&&ol<need+.02&&want>0)want=Math.min(want,room(gap-HL*2-.9));
  // too close to steer round you: it backs off a little first, then comes round
  if(!fits||past)backing=false;else if(ol<need+.02&&gap<HL*2+2.2&&want<1.2)backing=true;else if(gap>19)backing=false;
  if(backing)want=-3;
  const now=-ov,next=toward(now,want,(want>now?2.6:4.5)*dt);oacc=(next-now)/dt;
  // it keeps to the drop side while it squeezes past you, and steers by turning, not by sliding
  const aim=!past&&fits&&gap<32?Math.max(0,Math.min(need+.2,brink(os))):0,turn=next<0?0:Math.max(-.22,Math.min(.22,(aim-ol)*.28));oa+=(Math.PI-turn-oa)*Math.min(1,dt*1.5*Math.min(2,Math.abs(next)));ow=0;ov=next*cos(oa);olv=next*sin(oa);
  if(noteT<=0&&want<.6&&!clear&&gap<40&&S>ROUTE.oncoming.when)say(S>BAY+BAYHALF?'No room! Reverse to the wide spot behind you.':inBay(S)?`A little more to the ${safeSide()}, close to the rock.`:`Pull ${safeSide()} into the wide spot.`,1.2);
  else if(noteT<=0&&fits&&gap>0&&gap<34)say('Co-driver: "Shabash! Guzarnay do."',1)}
 // brakes on and tyres skidding over gravel after a hit
 function skid(dt){const sp=Math.hypot(ov,olv),f=Math.max(0,sp-1.7*dt)/(sp||1);oacc=0;ov*=f;olv*=f;ow=toward(ow,0,1.5*dt);shoved-=dt;if(shoved<=0&&(sp>.1||Math.abs(ow)>.1))shoved=.05}
 return{reset(){os=ROUTE.oncoming?ROUTE.oncoming.from:-99;ol=0;ov=olv=ow=ospin=oacc=shoved=kl=kw=0;oa=Math.PI;knocked=backing=false},touch,
  step(dt){if(os<-20)return;const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;
   if(shoved>0)skid(dt);else drive(dt);
   for(let i=0;i<n;i++){os+=ov*h;ol+=olv*h;oa+=ow*h;collide();
    // the rock wall stops it
    const wide=Math.abs(cos(oa))*HW+Math.abs(sin(oa))*HL,w=leftEdge(os)+wide;if(ol<w){ol=w;if(olv<0)olv*=-.2;ow*=.9}}
   const roll=ov*cos(oa)+olv*sin(oa);if(shoved<=0)ospin+=roll*dt/.47; // locked wheels do not turn in a skid
   // your own kick wears off as the tyres grip again
   L+=kl*cos(psi)*dt;S=Math.max(0,S-kl*sin(psi)*dt);psi+=kw*dt;kl=toward(kl,0,5*dt);kw=toward(kw,0,4*dt);
   // past the edge: it goes once its weight is no longer over the road
   if(ol>rightEdge(os)-.08&&os>0){knocked=true;fall=.01;danger=0;slip=0;v=0;kl=kw=0;crash=rivalCrash();say('"Ya Allah! Woh gir gaya!"',2);
    crash.start({s:os,l:ol,vs:ov,vl:olv+.35});hub.emit('knocked')}},
  // how far it hangs over the edge, for the picture: 0 on the road, 1 about to go
  get lean(){const e=rightEdge(os);return Math.max(0,Math.min(1,(ol+.8-e)/.72))}}})();

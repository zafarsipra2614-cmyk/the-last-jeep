// Track shape: the centre line from realmap.js, the edges, and the slopes beside the road.
// Places are s (metres along the road) and l (metres across it, positive towards the drop, negative towards the rock wall).
// The drop is on the left going up, except between paired hairpins, where the road doubles back up the same slope: there it is on the
// right. In the middle of such a hairpin (MAP.flips) the two sides change places. DROP says where the drop is now, for the place that is
// being driven or built: -1 left, 1 right. Everything that uses l must set or know DROP; game.js changes it as you drive round.
const END=ROUTE.length,N=END+150,BAY=ROUTE.bay.at;
const sideAt=s=>{let d=-1;for(const f of MAP.flips)if(s>=f)d=-d;return d};
let DROP=-1;const safeSide=()=>DROP<0?'right':'left';
const unpack=(b,k)=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return Array.from(new Int16Array(u.buffer),v=>v/k)};
const road=[];
{const p=unpack(MAP.road,20),n=p.length/3;let th=null;
 for(let i=0;i<n;i++){const a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3;let t=Math.atan2(p[b]-p[a],p[b+2]-p[a+2]);if(th!==null)t=th+Math.atan2(Math.sin(t-th),Math.cos(t-th));th=t;
  road.push({x:p[i*3],y:p[i*3+1],z:p[i*3+2],th,g:Math.atan2(p[b+1]-p[a+1],(b-a)/3)})}
 for(const k of['th','g'])for(let pass=0;pass<3;pass++){const o=road.map(r=>r[k]);for(let i=1;i<n-1;i++)road[i][k]=(o[i-1]+o[i]*2+o[i+1])/4}}
const LEAD=40; // metres of road before the start
function at(s){const i=Math.max(0,Math.min(road.length-2.001,s+LEAD)),a=road[i|0],b=road[(i|0)+1],f=i%1,m=k=>a[k]+(b[k]-a[k])*f;return{x:m('x'),y:m('y'),z:m('z'),th:m('th'),g:m('g')}}
function world(s,l,up=0){const p=at(s);return new THREE.Vector3(p.x-Math.cos(p.th)*l*DROP,p.y+up,p.z+Math.sin(p.th)*l*DROP)}
const ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const along=list=>s=>{if(s<=list[0][0])return list[0][1];for(let i=1;i<list.length;i++)if(s<list[i][0]){const[a,p]=list[i-1],[b,q]=list[i];return p+(q-p)*(s-a)/(b-a)}return list[list.length-1][1]};
const turnAt=s=>{let d=1e9;for(const f of MAP.flips)d=Math.min(d,Math.abs(s-f));return d}; // metres to the nearest hairpin where the sides change
// The jeep is 1.93 m wide. JEEP is half its width against the wall. Hairpins are a little wider than the road before them
const JEEP=.95,BAYHALF=ROUTE.bay.half-3,inBay=s=>s>BAY-BAYHALF&&s<BAY+BAYHALF;
const widthAt=along(ROUTE.width),half=s=>widthAt(s)/2+.42*ease(24,9,turnAt(s)),sheer=along(ROUTE.sheer);
const ledge_=(q,s)=>q.depth*ease(q.half+6,q.half,Math.abs(s-(q.at||0))); // extra room on the rock side
const leftEdge=s=>-half(s)-ledge_(ROUTE.boarding,s)-ledge_(ROUTE.stop,s)-ROUTE.bay.depth*ease(ROUTE.bay.half+3,ROUTE.bay.half-4,Math.abs(s-BAY))-4.2*ease(END+1,END+7,s);
const rightEdge=half;
// the bridge. gap: 1 where there is nothing but the bridge, 0 on solid road
const BRIDGE=ROUTE.bridge,onBridge=s=>s>BRIDGE.from&&s<BRIDGE.to,gap=s=>ease(BRIDGE.from-.2,BRIDGE.from+1.7,s)*ease(BRIDGE.to+.2,BRIDGE.to-1.7,s);
const guarded=s=>turnAt(s)<9; // big stones stand along both sides in the middle of a hairpin: here the jeep bumps, it does not fall
const within=list=>s=>list.some(([a,b])=>s>a&&s<b),onStones=within(ROUTE.stones);
const gravelAt=s=>{let g=0;for(const[a,b]of ROUTE.gravel)g=Math.max(g,ease(a-25,a,s)*ease(b+12,b-12,s));return g};
// ---------- the slopes around hairpins, as one surface: for the land, the rock faces and falls ----------
// The valley, from real heights on a 30 m grid
const grid=(m,k)=>{const d=unpack(m.data,k);return(x,z)=>{const u=Math.max(0,Math.min(m.w-1.001,(x-m.x)/m.step)),v=Math.max(0,Math.min(m.h-1.001,(z-m.z)/m.step)),i=u|0,j=v|0,a=u-i,b=v-j,q=j*m.w+i;return(d[q]*(1-a)+d[q+1]*a)*(1-b)+(d[q+m.w]*(1-a)+d[q+m.w+1]*a)*b}};
const demNear=grid(MAP.near,10),LIFT=road.map(r=>r.y-demNear(r.x,r.z)); // LIFT: how far the road lies above the valley grid
const bench=s=>s<64?1:ease(106,66,turnAt(s)),inTurns=s=>bench(s)>0; // bench: 1 around hairpins, where the slope is one surface, 0 on the cliffs
const nearRoad=(x,z,from,reach,step=1)=>{let b=from,d=1e12;for(let i=Math.max(0,from-reach);i<=Math.min(road.length-1,from+reach);i+=step){const r=road[i],q=(r.x-x)**2+(r.z-z)**2;if(q<d){d=q;b=i}}return b};
// Height of the ground at any place near a hairpin. The valley side is shifted to pass through every leg of the road, then cut a little
// steeper just above and below each leg. i: the nearest road metre. lip: where the road ends on the drop side, if it has crumbled
function hill(x,z,i,lip){const r=road[i],s=i-LEAD,f=(x-r.x)*Math.sin(r.th)+(z-r.z)*Math.cos(r.th),l=(-(x-r.x)*Math.cos(r.th)+(z-r.z)*Math.sin(r.th))*sideAt(s),hw=half(s),y=r.y+Math.tan(r.g)*Math.max(-1,Math.min(1,f));
 const d=Math.hypot(x-r.x,z-r.z),o=lip!==undefined&&l>0?l-lip:d-hw;if(o<=0)return y;
 let a=0,w=0;for(let k=Math.max(0,i-210);k<=Math.min(road.length-1,i+210);k+=3){const q=road[k],e=1/(((q.x-x)**2+(q.z-z)**2)**1.5+.01);a+=e*LIFT[k];w+=e}
 const m=demNear(x,z)+a/w-y,cut=(2.4+2*sheer(s))*ease(0,2.4,o)*ease(8,2.4,o)*ease(3,12,turnAt(s));return y+m*ease(0,1.5,o)+(l>0?-cut:cut)}
// how far each side reaches before the ground belongs to another leg, for every metre of road
const REACH={'-1':[],1:[]};
for(const d of[-1,1]){const w=road.map((r,i)=>{if(!inTurns(i-LEAD))return 99;for(let o=3;o<46;o++){const x=r.x-Math.cos(r.th)*o*d,z=r.z+Math.sin(r.th)*o*d;if(Math.abs(nearRoad(x,z,i,210,2)-i)>22)return Math.max(1,o-half(i-LEAD)+.6)}return 99});
 REACH[d]=w.map((_,i)=>{let m=99;for(let k=Math.max(0,i-2);k<=Math.min(w.length-1,i+2);k++)m=Math.min(m,w[k]);return m})}
const reach=(s,d)=>{const q=Math.max(0,Math.min(road.length-1.001,s+LEAD)),a=REACH[d][q|0],b=REACH[d][(q|0)+1];return a+(b-a)*(q%1)};
// height of the road above the river, for the display
const RIVERLINE=(()=>{const p=unpack(MAP.river,10),o=[];for(let i=0;i<p.length;i+=3)o.push({x:p[i],y:p[i+1],z:p[i+2]});return o})();
const fallHeight=[];for(let s=0;s<N;s+=5){const p=at(s);let b=1e9,y=0;for(const r of RIVERLINE){const d=(r.x-p.x)**2+(r.z-p.z)**2;if(d<b){b=d;y=r.y}}fallHeight.push(p.y-y)}

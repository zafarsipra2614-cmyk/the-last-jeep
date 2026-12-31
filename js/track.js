// Track shape. The centre line is a real stretch of the Fairy Meadows jeep track (see realmap.js), starting 5.75 km above Raikot Bridge.
// Distances across the road are measured from the centre: positive towards the drop, negative towards the rock wall.
const END=STAGE.length,N=END+150,BAY=STAGE.bay.at,DROP=-1; // DROP: side of the fall when driving uphill, -1 left (as on the real road), 1 right
const SAFE=DROP<0?'right':'left';
const unpack=(b,k)=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return Array.from(new Int16Array(u.buffer),v=>v/k)};
const road=[];
{const p=unpack(MAP.road,20),n=p.length/3;let th=null;
 for(let i=0;i<n;i++){const a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3;let t=Math.atan2(p[b]-p[a],p[b+2]-p[a+2]);if(th!==null)t=th+Math.atan2(Math.sin(t-th),Math.cos(t-th));th=t;
  road.push({x:p[i*3],y:p[i*3+1],z:p[i*3+2],th,g:Math.atan2(p[b+1]-p[a+1],(b-a)/3)})}
 for(const k of['th','g'])for(let pass=0;pass<3;pass++){const o=road.map(r=>r[k]);for(let i=1;i<n-1;i++)road[i][k]=(o[i-1]+o[i]*2+o[i+1])/4}}
function at(s){const i=Math.max(0,Math.min(road.length-2.001,s+40)),a=road[i|0],b=road[(i|0)+1],f=i%1,m=k=>a[k]+(b[k]-a[k])*f;return{x:m('x'),y:m('y'),z:m('z'),th:m('th'),g:m('g')}}
function world(s,l,up=0){const p=at(s);return new THREE.Vector3(p.x-Math.cos(p.th)*l*DROP,p.y+up,p.z+Math.sin(p.th)*l*DROP)}
const ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// The jeep is 1.93 m wide. The road and its ledges are set per stage (stages.js). JEEP is half its width against the wall.
const JEEP=.95,BAYHALF=STAGE.bay.half-3,inBay=s=>s>BAY-BAYHALF&&s<BAY+BAYHALF,WIDE=STAGE.left+STAGE.right;
const leftEdge=s=>-STAGE.left-STAGE.boarding.depth*ease(STAGE.boarding.half+6,STAGE.boarding.half,Math.abs(s))-STAGE.bay.depth*ease(STAGE.bay.half+3,STAGE.bay.half-4,Math.abs(s-BAY))-4.2*ease(END+1,END+7,s);
const ledgeAt=s=>Math.max(0,...STAGE.ledges.map(q=>q.cut*ease(q.from,q.from+8,s)*ease(q.to,q.to-8,s))); // how much narrower the road is here
const rightEdge=s=>STAGE.right-ledgeAt(s);
const rough=STAGE.stones,onStones=s=>rough.some(([a,b])=>s>a&&s<b);
// height of the road above the river, for the display
const RIVERLINE=(()=>{const p=unpack(MAP.river,10),o=[];for(let i=0;i<p.length;i+=3)o.push({x:p[i],y:p[i+1],z:p[i+2]});return o})();
const fallHeight=[];for(let s=0;s<N;s+=5){const p=at(s);let b=1e9,y=0;for(const r of RIVERLINE){const d=(r.x-p.x)**2+(r.z-p.z)**2;if(d<b){b=d;y=r.y}}fallHeight.push(p.y-y)}

// Track shape: centre line, edges, wide spot, ledges and stony stretches
const END=520,N=END+150,BAY=250,road=[];
let px=0,pz=0;
for(let i=-40;i<N;i++){const th=.75*Math.sin(i/34)+.45*Math.sin(i/17+1)*Math.min(1,Math.max(0,i)/80);
 road.push({x:px,y:i*.11,z:pz,th});px+=Math.sin(th);pz+=Math.cos(th)}
function at(s){const i=Math.max(0,Math.min(road.length-2.001,s+40)),a=road[i|0],b=road[(i|0)+1],f=i%1,m=k=>a[k]+(b[k]-a[k])*f;return{x:m('x'),y:m('y'),z:m('z'),th:m('th')}}
function world(s,l,up=0){const p=at(s);return new THREE.Vector3(p.x-Math.cos(p.th)*l,p.y+up,p.z+Math.sin(p.th)*l)}
const inBay=s=>s>BAY-12&&s<BAY+12;
const leftEdge=s=>inBay(s)?-6.2:-3.2;
const LEDGE=[95,150,215,330,405,480];
const rightEdge=s=>3.3-1.45*Math.max(0,...LEDGE.map(p=>Math.min(1,(18-Math.abs(s-p))/8)));
const rough=[];
for(const a of[55,120,185,310,370,440])rough.push([a,a+22]);

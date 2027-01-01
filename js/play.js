// What makes the drive a stage: boarding, the co-driver and passengers, first-run hints, the clock, the stage menu and the finish
// screen. It reads the stage from stages.js and listens to the noticeboard; the driving rules are in game.js.
// ---------- boarding: two passengers wait beside the jeep, walk to the back and climb in ----------
const boarding=(()=>{const people=[['#a8483f',0,1.6,-2.9,2.6],['#3f7f7a',0,-.9,-3.1,1.2]].map(([shirt,cap,ds,l,at],i)=>{ // at: seconds left when this one is in
  const g=new THREE.Group(),k=kit(false),coat=new THREE.CylinderGeometry(.2,.27,.56,10);coat.scale(1.1,1,.75);k.put(coat,shirt,0,.9,0);
  for(const x of[-.1,.1]){k.put(new THREE.CylinderGeometry(.1,.07,.66,7),'#cfc6b2',x,.35,0);k.put(new THREE.BoxGeometry(.1,.07,.24),'#2c2119',x,.035,.04)}
  add(rider(shirt,cap),skinMat,new THREE.Vector3(0,1.34,0),g);add(k.geo(),skinMat,null,g);g.traverse(o=>o.castShadow=true);scene.add(g);return{g,ds,l,at,seat:me.riders[i+1],in:false}});
 const DOOR=[-2.5,-.35],WALK=1.9;
 return{update(){const waiting=board>0&&!fall;for(const p of people){const f=state==='drive'?ease(p.at+WALK,p.at,board):0,out=waiting&&f<1;p.g.visible=out;if(!fall&&(waiting||p.in!==!out))p.seat.visible=!out;
   if(out){// round the back corner of the jeep, not through it
    const a=Math.min(1,f*1.6),b=Math.max(0,f*1.6-1)/.6,s=S+p.ds+(DOOR[0]-p.ds)*a,l=p.l+(-1.7-p.l)*a+(DOOR[1]+1.7)*b,step=f>0?Math.abs(Math.sin(f*17))*.05:0;
    p.g.position.copy(world(s,l,step));p.g.rotation.y=at(s).th+(f===0?-1.2*DROP:b>0?Math.PI*.5*-DROP:Math.PI)}
   else if(!p.in&&waiting){ride.vl-=.35;ride.vp+=.25;effects.shot('impact_small',.12,1.3)}
   p.in=!out}}}})();
// ---------- lines and hints along the road ----------
const guide=(()=>{const el=$('hint'),KEY='jeep-hints-'+STAGE_ID,keys=!matchMedia('(pointer:coarse)').matches;let first=true,said=new Set(),shown=new Set(),left=0;
 try{first=localStorage.getItem(KEY)!=='seen'}catch(e){}
 const hide=()=>{left=0;el.hidden=true};
 hub.on('start',()=>{said.clear();hide()});hub.on('restart',()=>{said.clear();hide()});hub.on('fall',hide);hub.on('quit',hide);
 // "first run" lasts until the stage has been finished once; a hint already read is not repeated after a fall
 hub.on('finish',()=>{first=false;hide();try{localStorage.setItem(KEY,'seen')}catch(e){}});
 return{update(dt){if(state!=='drive'||fall||board>0)return;
  for(const q of STAGE.lines)if(S>=q.at&&S<q.at+12&&!said.has(q)&&!slip){if(q.co){said.add(q);say('Co-driver: '+q.co,3)}else if(noteT<=0){said.add(q);if(!q.fast||v>q.fast)say(q.rider,2.4)}}
  if(first)for(const h of STAGE.hints)if(S>=h.at&&S<h.at+16&&!shown.has(h)&&motor===(h.off?'off':'on')){shown.add(h);el.textContent=keys&&h.keys||h.text;el.hidden=false;left=5}
  if(left>0&&(S>4||STAGE.hints.indexOf([...shown].pop())>1)&&(left-=dt)<=0)hide()}}})();
// ---------- the clock on the plate ----------
const clock=(()=>{let was='',best='';return()=>{const t=runTimer.text(runTimer.time*1000);if(t!==was)$('clock').textContent=was=t;const b=results.best(STAGE_ID),s=b?'Best '+runTimer.text(b.time):'';if(s!==best)$('best').textContent=best=s}})();
// ---------- the stage menu ----------
function stageMenu(){const box=$('levels');box.textContent='';for(const id in STAGES){const q=STAGES[id],b=document.createElement('button'),n=document.createElement('small'),best=results.best(id);
  b.textContent=q.name;n.textContent=q.ready?q.length+' m':q.needs?'Locked':'Coming next';b.append(n);b.disabled=!q.ready;b.dataset.stage=id;b.setAttribute('aria-pressed',id===STAGE_ID);b.title=q.about;box.append(b);
  if(id===STAGE_ID)$('levelText').textContent=q.about+(best?' Best time '+runTimer.text(best.time)+'.':' Stars: finish, calm passengers, no scrapes.')}}
stageMenu();
// ---------- the finish screen ----------
{const STAR='M12 2l3 6.500 7.100.8-5.300 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L1.900 9.300 9 8.500z',box=$('result');
 hub.on('start',()=>{box.hidden=true});
 hub.on('kept',(run,{isBest,old},info)=>{const calm=info.panic<=STAGE.calm,won=[['Finished',true],['Calm passengers',calm],['No scrapes',!run.scrapes]],secs=run.time/1000,tip=Math.max(0,Math.round((100-info.panic)*20-secs*3)),T=runTimer.text;
  box.innerHTML=`<div id="stars">${won.map(([n,on])=>`<div class="${on?'won':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="${on?'#f2a52b':'#0006'}" stroke="${on?'#ffd68a':'#8b8375'}" stroke-width="1.2" stroke-linejoin="round"/></svg><span>${n}<span hidden>: ${on?'won':'missed'}</span></span></div>`).join('')}</div><div id="runTime">${T(run.time)}${isBest?'<b>New best</b>':''}</div><p>${[run.scrapes?`${run.scrapes} scrape${run.scrapes>1?'s':''}: +${run.penalties/1000} s`:'No penalties',run.falls?`${run.falls} fall${run.falls>1?'s':''} before this run`:'',!isBest?'Best '+T(old.time):old?'Before '+T(old.time):''].filter(Boolean).join(' · ')} · Fare Rs ${STAGE.fare} + tip Rs ${tip}</p>`;
  box.hidden=false;stageMenu()})}
function play(dt){boarding.update();guide.update(dt);clock()}

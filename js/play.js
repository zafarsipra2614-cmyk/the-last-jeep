// Around the driving: boarding, the co-driver and passengers, first-run hints, the clock, the menu and the finish
// screen. It reads the drive from route.js and listens to the noticeboard; the driving rules are in game.js.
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
const guide=(()=>{const el=$('hint'),KEY='jeep-hints-road',keys=!matchMedia('(pointer:coarse)').matches;let seen=0,said=new Set(),shown=new Set(),left=0;
 try{const q=localStorage.getItem(KEY);seen=q==='seen'?500:+q||0}catch(e){}
 const hide=()=>{left=0;el.hidden=true};
 hub.on('start',()=>{said.clear();hide()});hub.on('restart',()=>{said.clear();hide()});hub.on('fall',hide);hub.on('quit',hide);
 // seen: the furthest checkpoint ever reached. Hints before it are not shown again, and a hint already read is not repeated after a fall
 hub.on('resume',()=>{said.clear();hide()});hub.on('checkpoint',m=>{hide();if(m<=seen)return;seen=m;try{localStorage.setItem(KEY,String(m))}catch(e){}});
 return{update(dt){if(state!=='drive'||fall||board>0)return;
  for(const q of ROUTE.lines)if(S>=q.at&&S<q.at+12&&!said.has(q)&&!slip){if(q.co){said.add(q);say('Co-driver: '+q.co,3)}else if(noteT<=0){said.add(q);if(!q.fast||v>q.fast)say(q.rider,2.4)}}
  for(const h of ROUTE.hints)if(h.at>=seen&&S>=h.at&&S<h.at+16&&!shown.has(h)&&motor===(h.off?'off':'on')){shown.add(h);el.textContent=keys&&h.keys||h.text;el.hidden=false;left=5}
  if(left>0&&(S>4||ROUTE.hints.indexOf([...shown].pop())>1)&&(left-=dt)<=0)hide()}}})();
// ---------- the clock on the plate ----------
const clock=(()=>{let was='',best='';return()=>{const t=runTimer.text(runTimer.time*1000);if(t!==was)$('clock').textContent=was=t;const b=results.best(ROUTE.id),s=b?'Best '+runTimer.text(b.time):'';if(s!==best)$('best').textContent=best=s}})();
// ---------- the menu: carry on from the last checkpoint, or start a new drive ----------
function mainMenu(){const on=openDrive?from:progress.save?progress.save.at:0,best=results.best(ROUTE.id),T=runTimer.text;$('go').textContent=on?`Continue from ${on} m`:state==='menu'?'Start driving':'Drive again';$('fresh').hidden=!on;
 const clock=openDrive?runTimer.time:progress.save?progress.save.drive+progress.save.extra:0;
 $('save').textContent=on?`${!openDrive&&progress.save.run?'Your time':'Clock so far'} ${T((!openDrive&&progress.save.run?progress.save.run.time:clock*1000))}.${openDrive||progress.save.run?'':' A best time only counts when the whole drive is done in one sitting.'}`:best?`Best time ${T(best.time)}.`:'Checkpoints at 500, 1000, 1500 and 1800 m are saved on this device.'}
mainMenu();
// ---------- the finish screen ----------
{const STAR='M12 2l3 6.500 7.100.8-5.300 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L1.900 9.300 9 8.500z',box=$('result');
 hub.on('start',()=>{box.hidden=true});
 let kept=null;hub.on('kept',(run,how)=>{kept=how});
 hub.on('resume',()=>{box.hidden=true;kept=null});
 hub.on('finish',info=>{const run=runTimer.run,{isBest,old}=kept||{isBest:false,old:results.best(ROUTE.id)},calm=info.panic<=ROUTE.calm,won=[['Finished',true],['Calm passengers',calm],['No scrapes',!run.scrapes]],secs=run.time/1000,tip=Math.max(0,Math.round((100-info.panic)*20-secs*3)),T=runTimer.text;
  box.innerHTML=`<div id="stars">${won.map(([n,on])=>`<div class="${on?'won':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="${on?'#f2a52b':'#0006'}" stroke="${on?'#ffd68a':'#8b8375'}" stroke-width="1.2" stroke-linejoin="round"/></svg><span>${n}<span hidden>: ${on?'won':'missed'}</span></span></div>`).join('')}</div><div id="runTime">${T(run.time)}${isBest?'<b>New best</b>':''}</div><p>${[run.scrapes?`${run.scrapes} scrape${run.scrapes>1?'s':''}: +${run.penalties/1000} s`:'No penalties',run.falls?`${run.falls} fall${run.falls>1?'s':''}`:'No falls',!run.single?'Not one sitting, so no best time':'',isBest?old?'Before '+T(old.time):'':old?'Best '+T(old.time):''].filter(Boolean).join(' · ')} · Fare Rs ${ROUTE.fare} + tip Rs ${tip}${deal.won?` + Rs ${deal.won} for being on time`:''}</p>`;
  box.hidden=false;mainMenu()})}
function play(dt){boarding.update();guide.update(dt);clock()}

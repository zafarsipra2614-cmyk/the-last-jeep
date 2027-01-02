// The passenger's offer at the stop before the bridge: more money for reaching the next checkpoint in time. Yes or no.
// The game waits while the question is open. This file keeps the offer and the money; game.js says when the jeep has stopped there.
const deal=(()=>{const D=ROUTE.deal,box=$('offer'),tag=$('deal');
 let now='',left=0,won=0; // now: '' not asked yet, 'asking', 'yes', 'no', 'won' or 'lost'. won: money earned so far
 const show=()=>{const on=now==='yes';tag.hidden=!on;if(on){const t=`Tip Rs ${D.money} · ${Math.ceil(left)} s`;if(tag.textContent!==t)tag.textContent=t;tag.classList.toggle('late',left<10)}};
 const answer=yes=>{if(now!=='asking')return;now=yes?'yes':'no';left=D.seconds;box.hidden=true;document.activeElement&&document.activeElement.blur();show();say(yes?'Passengers: "Shabash ustad, chalo!"':'Passengers: "Theek hai, aaram se chalo."',2.5)};
 const lose=()=>{if(now==='asking'){now='';box.hidden=true}if(now==='yes'){now='lost';show()}};
 $('offerText').textContent=`"Ustad, jaldi hai!" Rs ${D.money} extra if you reach the ${D.to} m sign in ${D.seconds} seconds.`;
 $('yes').onclick=()=>answer(true);$('no').onclick=()=>answer(false);
 addEventListener('keydown',e=>{if(now==='asking'&&!e.repeat&&(e.code==='KeyY'||e.code==='KeyN')){e.preventDefault();answer(e.code==='KeyY')}});
 hub.on('start',()=>{now='';won=0;box.hidden=true;show()});hub.on('resume',q=>{now='';won=q.tip||0;box.hidden=true;show()});
 hub.on('fall',lose);hub.on('quit',lose);
 hub.on('tick',dt=>{if(now!=='yes')return;left-=dt;if(left<=0){now='lost';say('Passengers: "Der ho gayi. No tip."',2.5)}show()});
 hub.on('checkpoint',m=>{if(now==='yes'&&m>=D.to){now='won';won+=D.money;show()}});
 return{get asking(){return now==='asking'},get state(){return now},get won(){return won},get left(){return left},
  // the jeep stands at the stop
  ask(){if(now)return false;now='asking';$('hint').hidden=true;box.hidden=false;return true}}})();

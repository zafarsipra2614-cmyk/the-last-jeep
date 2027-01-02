// Keeps the best run on this device. Only runs finished in one sitting count. An online leaderboard can be added here later by also
// listening for 'result'.
const results=(()=>{const KEY='jeep-best';let best={};
 try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const id in o)if(o[id]&&o[id].time>0)best[id]=o[id]}catch(e){}
 hub.on('result',run=>{const old=best[run.stage]||null,isBest=run.single&&(!old||run.time<old.time);
  if(isBest){best[run.stage]=run;try{localStorage.setItem(KEY,JSON.stringify(best))}catch(e){}}
  hub.emit('kept',run,{isBest,old})});
 return{best:id=>best[id]||null}})();
// Keeps the last checkpoint on this device, with the clock, so the drive can be carried on another day. Finishing the drive clears it.
const progress=(()=>{const KEY='jeep-drive';let save=null;
 try{const q=JSON.parse(localStorage.getItem(KEY)||'null'),num=n=>Number.isFinite(n)&&n>=0;
  if(q&&q.road===ROUTE.id&&ROUTE.checkpoints.includes(q.at)&&num(q.drive)&&num(q.extra)&&num(q.scrapes)&&num(q.falls)&&num(q.tip||0)&&(q.at<ROUTE.clockOut||q.run&&q.run.time>0))save=q}catch(e){}
 hub.on('checkpoint',m=>{save=Object.assign({road:ROUTE.id,at:m,tip:deal.won},runTimer.state);try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}});
 hub.on('finish',()=>{save=null;try{localStorage.removeItem(KEY)}catch(e){}});
 return{get save(){return save}}})();

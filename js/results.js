// Keeps the best run of each stage on this device. An online leaderboard can be added here later by also listening for 'result'.
const results=(()=>{const KEY='jeep-best';let best={};
 try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const id in o)if(o[id]&&o[id].time>0)best[id]=o[id]}catch(e){}
 hub.on('result',(run,info)=>{const old=best[run.stage]||null,isBest=!old||run.time<old.time;
  if(isBest){best[run.stage]=run;try{localStorage.setItem(KEY,JSON.stringify(best))}catch(e){}}
  hub.emit('kept',run,{isBest,old},info)});
 return{best:id=>best[id]||null}})();

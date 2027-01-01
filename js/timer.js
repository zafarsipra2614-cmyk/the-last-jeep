// The run timer. It only listens to the noticeboard (js/events.js) and knows nothing about driving.
// The clock starts when the jeep first rolls, so boarding is free, and a fall starts it again with the stage.
// It counts game time, so a paused or hidden page does not run it on.
const GAME_VERSION='0.7.0';
const runTimer=(()=>{const PENALTY={wall:2,bumper:2}; // seconds added for each scrape
 let stageId='',drive=0,extra=0,scrapes=0,falls=0,on=false;
 const clear=()=>{drive=extra=scrapes=0;on=false};
 hub.on('start',id=>{stageId=id;falls=0;clear()});
 hub.on('restart',clear);
 hub.on('roll',()=>{on=true});
 hub.on('tick',dt=>{if(on)drive+=dt});
 hub.on('scrape',kind=>{if(on){scrapes++;extra+=PENALTY[kind]||0}});
 hub.on('fall',()=>{falls++;on=false});
 hub.on('quit',()=>{on=false});hub.on('knocked',()=>{on=false});
 // the finished run, ready to be kept or, later, sent. Times are whole milliseconds; time includes the penalties
 hub.on('finish',info=>{if(!on)return;on=false;const penalties=extra*1000;
  hub.emit('result',{stage:stageId,time:Math.round(drive*1000)+penalties,penalties,scrapes,falls,help:info.help,version:GAME_VERSION},info)});
 return{get time(){return drive+extra},get running(){return on},get extra(){return extra},get falls(){return falls},
  text(ms){const t=Math.floor(ms/100+1e-6);return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10}}})();

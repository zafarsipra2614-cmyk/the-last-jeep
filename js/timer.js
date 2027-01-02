// The run timer. It only listens to the noticeboard (js/events.js) and knows nothing about driving.
// The clock starts when the jeep first rolls, runs on through falls and restarts from a checkpoint, and stops at 1800 m.
// It counts game time, so a menu, a pause or a hidden page does not run it on.
const GAME_VERSION='0.10.0';
const runTimer=(()=>{const PENALTY={wall:2,bumper:2}; // seconds added for each scrape
 let drive=0,extra=0,scrapes=0,falls=0,on=false,single=true,run=null; // single: driven in one sitting. run: the result, once the clock has stopped
 hub.on('start',()=>{drive=extra=scrapes=falls=0;on=false;single=true;run=null});
 // carrying on from a saved checkpoint, after the page was closed
 hub.on('resume',q=>{({drive,extra,scrapes,falls}=q);run=q.run||null;on=single=false});
 hub.on('roll',()=>{if(!run)on=true});
 hub.on('tick',dt=>{if(on)drive+=dt});
 hub.on('scrape',kind=>{if(on){scrapes++;extra+=PENALTY[kind]||0}});
 hub.on('fall',()=>{if(!run)falls++});
 hub.on('quit',()=>{on=false});
 // the finished run, ready to be kept or, later, sent. Times are whole milliseconds; time includes the penalties
 hub.on('clockout',info=>{if(run)return;on=false;const penalties=extra*1000;
  run={stage:ROUTE.id,time:Math.round(drive*1000)+penalties,penalties,scrapes,falls,single,help:info.help,version:GAME_VERSION};hub.emit('result',run)});
 return{get time(){return run?run.time/1000:drive+extra},get running(){return on},get extra(){return extra},get falls(){return falls},get run(){return run},
  get state(){return{drive,extra,scrapes,falls,run}},
  text(ms){const t=Math.floor(ms/100+1e-6);return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10}}})();

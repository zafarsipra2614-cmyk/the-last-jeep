// Spoken lines: the co-driver and the passengers. This only listens to the messages the game shows and plays the matching line,
// if there is one in SOUNDS (js/recordings.js). While somebody speaks, the engine and effects are turned down.
const voices=(()=>{
 // message on the screen, line to play, seconds before the same line may be heard again
 const LINES=[[/bismillah/,'start',5],[/^WHEEL OVER/,'edge',4],[/^"Khai!/,'khai',6],[/^Narrow ledge/,'ledge',6],[/deewar/,'wall',4],[/getting hot/,'hot',8],[/fading/,'fading',8],[/Shabash/,'pass',12],[/^Pull /,'bay',9],[/^No room/,'back',7],[/^Bumper/,'nose',4]],URGENT={edge:1,back:1};
 const buf={},heard={};let ready=false,now=null,shownT=0,shown='',was='menu',clock=0,turn=0;
 function setup(){ready=true;for(const n in SOUNDS)if(n.startsWith('voice_'))decode(n).then(b=>buf[n.slice(6)]=b).catch(()=>{})}
 function stop(){if(!now)return;const n=now;now=null;n.g.gain.setTargetAtTime(0,ac.currentTime,.03);n.s.stop(ac.currentTime+.2);mix.duck(false)}
 function play(name){let b=buf[name];if(!b){const all=Object.keys(buf).filter(n=>n.startsWith(name+'_')).sort();b=buf[all[turn++%all.length]]}if(!b)return;stop();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=1;s.connect(g);g.connect(mix.voices);const me=now={s,g,name};s.onended=()=>{if(now===me){now=null;mix.duck(false)}};mix.duck(true);s.start(ac.currentTime+.05)}
 return{play,get speaking(){return now&&now.name},sample(){if(!ready)setup();setTimeout(()=>play('start'),ready&&buf.start?0:250)},
  update(dt){if(!ready)setup();clock+=dt;
   // nobody talks over a fall
   if(fall){stop();shownT=noteT;return}
   if(state==='over'&&was==='drive')play(panic>=100?'walk':S>=END?'done':'');was=state;
   if(state==='drive'&&noteT>0&&(noteT>shownT||note!==shown)){const l=LINES.find(l=>l[0].test(note));if(l&&!(heard[l[1]]>clock)&&(!now||URGENT[l[1]])){heard[l[1]]=clock+l[2];play(l[1])}}
   shown=note;shownT=noteT}}})();

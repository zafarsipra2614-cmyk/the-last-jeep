// Frames drawn per second, measured twice a second. Shown only when the debug option in the settings is on
{const el=$('fps');let start,frames=0;
 const tick=n=>{if(start===undefined)start=n;else{frames++;const ms=n-start;if(ms>=500){const f=Math.round(frames*1000/ms);el.textContent=f+' FPS';rateFrames(f);start=n;frames=0}}requestAnimationFrame(tick)};
 requestAnimationFrame(tick)}
{const box=$('showFps'),show=on=>{$('fps').hidden=!on};let on=false;try{on=localStorage.getItem('jeep-fps')==='1'}catch(e){}box.checked=on;show(on);
 box.onchange=()=>{show(box.checked);box.blur();try{localStorage.setItem('jeep-fps',box.checked?'1':'0')}catch(e){}}}

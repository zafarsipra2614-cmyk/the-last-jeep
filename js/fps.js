// FPS counter: frames drawn per second, updated twice a second
{const el=$('fps');let start,frames=0;
 const tick=n=>{if(start===undefined)start=n;else{frames++;const ms=n-start;if(ms>=500){const f=Math.round(frames*1000/ms);el.textContent=f+' FPS';rateFrames(f);start=n;frames=0}}requestAnimationFrame(tick)};
 requestAnimationFrame(tick)}

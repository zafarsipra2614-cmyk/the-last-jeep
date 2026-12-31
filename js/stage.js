// The game is always landscape. Everything sits on one stage with a wide shape. On a phone held upright, or with its rotation
// locked, the stage is drawn sideways to fill the screen, so the player only has to turn the phone. A tall window on a computer
// shows the stage as a wide picture in the middle instead.
const stage={w:0,h:0,turned:false,
 // a finger's position in the stage's own directions, whichever way it is drawn
 x:e=>stage.turned?e.clientY:e.clientX,y:e=>stage.turned?innerWidth-e.clientX:e.clientY,
 fit(){const el=document.getElementById('stage'),W=innerWidth,H=innerHeight,touch=matchMedia('(pointer:coarse)').matches,tall=H>W;stage.turned=tall&&touch;
  [stage.w,stage.h]=stage.turned?[H,W]:tall?[W,Math.round(W*9/16)]:[W,H];const{w,h}=stage;
  Object.assign(el.style,{width:w+'px',height:h+'px',transform:stage.turned?`translateX(${W}px) rotate(90deg)`:tall?`translateY(${(H-h)/2|0}px)`:'translateX(0)'});
  // sizes for the style sheet: controls grow on big screens and shrink a little on very small ones
  el.className=(h<=520?'short ':'')+(h<=345?'tiny ':'')+(w<=700?'narrow':'');el.style.setProperty('--z',w>=900&&h>=600?1.25:Math.min(1,w/568,h/290).toFixed(3))}};
stage.fit();addEventListener('resize',stage.fit); // first in line, so the picture and camera see the new size
// some phones report the old size just after turning, so measure once more
addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),300));
// where the phone allows it (mostly Android), starting the game also fills the screen and turns it to landscape. Asked once only
stage.enter=()=>{stage.enter=()=>{};if(!matchMedia('(pointer:coarse)').matches)return;const r=document.documentElement;if(!r.requestFullscreen)return;
 try{Promise.resolve(r.requestFullscreen({navigationUI:'hide'})).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}};

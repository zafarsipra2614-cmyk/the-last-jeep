// Start the game loop
reset();noteT=0;
let last;function loop(n){const dt=Math.min(.05,(n-(last||n))/1000);last=n;if(state==='drive')step(dt);else if(fall)fall+=dt;render(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

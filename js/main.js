// Start the game loop
reset();noteT=0;
let last;function loop(n){let dt=Math.min(.05,(n-(last||n))/1000);last=n;if(state==='drive')dt*=fall?crash.pace():slip?.55:1;if(state==='drive')step(dt);else machine(dt);render(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

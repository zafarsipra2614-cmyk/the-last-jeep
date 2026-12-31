// Start the game loop
reset();noteT=0;
let last;function loop(n){let dt=Math.min(.05,(n-(last||n))/1000);last=n;if(slip&&!fall&&state==='drive')dt*=.55;if(state==='drive')step(dt);else{machine(dt);if(fall)fall+=dt}render(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

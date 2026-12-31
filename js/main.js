// Start the game loop
reset(true);
let last;function loop(n){let dt=Math.min(.05,(n-(last||n))/1000);last=n;if(state==='drive')step(dt);else machine(dt);play(dt);render(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// DOM helper and a check that Three.js loaded
const $=id=>document.getElementById(id);
if(!window.THREE){$('p1').textContent='The 3D engine did not load. Check your connection and reload.';$('go').style.display='none';throw 0}

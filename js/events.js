// A small noticeboard. The game announces what happens (start, roll, tick, scrape, fall, restart, finish) and other files listen,
// so the timer, the results and the screens can change without touching the driving code.
const hub=(()=>{const list={};return{on(name,f){(list[name]=list[name]||[]).push(f)},emit(name,...a){for(const f of list[name]||[])f(...a)}}})();

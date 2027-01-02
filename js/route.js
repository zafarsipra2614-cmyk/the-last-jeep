// The drive, as data: one road, 2 km. Distances are metres from the start, positions across the road are metres from its middle
// (positive = towards the drop). The shape of the road itself is in realmap.js, made by tools/make_route.py.
// Built so far: the whole road, the checkpoints, the timer, engine heat and everything in the first 1000 m. See GAME_BRIEF.md for the rest.
const ROUTE={id:'road-2',length:2000,fare:3000,        // id: change the number when the road or its hazards change, so old best times do not count against it
 checkpoints:[500,1000,1500,1800],clockOut:1800,       // the clock stops at 1800 m, the drive ends at 2000 m
 width:[[0,4.5],[250,4.3],[500,3.5],[1000,3],[1500,2.6],[1795,2.3],[1830,4]], // metres between the edges
 sheer:[[0,.12],[300,.3],[490,.55],[560,1],[1795,1],[1870,.15]],              // how steep the sides are: 0 a rough slope, 1 a cliff
 boarding:{half:6,depth:1.7},                         // extra room at the start, where the passengers wait
 bay:{at:1247,half:14,depth:3},                        // the passing spot, for the oncoming jeep in section three
 stop:{at:706,half:4,depth:1.5},                       // extra room before the bridge, where the passenger makes his offer
 bridge:{from:718,to:738,safe:2.8,holds:5},            // the wooden bridge. safe: metres per second that never harms a plank. holds: the broken plank that drops the jeep
 deal:{money:600,seconds:80,to:1000},                  // the offer: this much extra for reaching that sign in time
 oncoming:null,                                        // the other jeep comes back with section three
 gravel:[[0,500]],                                     // loose gravel: longer braking, spinning wheels, and it slides wide in a fast bend
 stones:[[92,128],[200,244],[312,352],[408,456],[556,584],[652,682],[786,822],[900,936]], // coarse patches: slippery and bumpy
 // sharp rocks: [metres, across, size]. A wheel that hits one jolts the steering; the smaller ones pass between the wheels
 rocks:[[40,-.95,.2],[103,.75,.2],[118,-.85,.22],[137,.15,.17],[150,-1.15,.24],[205,1,.22],[219,-.6,.2],[236,.5,.19],[250,-1.2,.25],[304,.85,.22],[321,-.75,.22],[336,.2,.17],[350,1.2,.24],[412,-.8,.2],[427,.7,.23],[441,-.15,.17],[455,-1.1,.24],[470,.8,.21],[484,-.7,.22],
  [532,.5,.22],[561,-.6,.24],[574,.75,.22],[606,-.15,.17],[627,.6,.25],[659,-.7,.24],[673,.35,.2],[752,-.6,.23],[768,.65,.24],[792,-.45,.24],[806,.7,.25],[818,-.1,.17],[846,-.65,.25],[861,.55,.22],[905,.6,.24],[917,-.65,.23],[930,.15,.17],[978,-.5,.22]],
 slip:{grace:1.45,creep:.6,slide:.48},                  // a wheel over the edge: time to react, and how quickly it slides out
 calm:25,                                              // passengers count as calm up to this much panic
 puddles:[[30,-.4],[146,.5],[262,-.6],[436,.3]],overhangs:[[612,.9],[742,1],[1052,.8],[1180,1],[1392,.9],[1752,1]],
 sky:{clear:1,sun:'#fff0d6',power:2.7,side:1.25,height:.62,light:1.22}, // side: how far the sun stands out over the gorge, in radians
 // what is said on the way. co: the co-driver, always heard. rider: a passenger, only if nobody else is talking. fast: only above this speed
 lines:[{at:30,co:'Sharp turn to the right. "Tez morr hai, aahista!"'},{at:90,co:'Loose stones, go easy. "Pathar hain, aahista chalao!"'},{at:132,co:'Now a sharp left. "Ab baayein morr!"'},
  {at:186,rider:'"Ya Allah khair! Neechay mat dekhna."'},{at:214,fast:5,rider:'"Aahista ustad, kamar toot gayi!"'},{at:246,co:'Right again. "Phir daayein!"'},
  {at:296,rider:'"Woh dekho, neechay wali sarak!"'},{at:346,co:'Last turn here, to the left. "Aakhri morr, baayein!"'},{at:418,rider:'"Abhi tau bas shuru hua hai, ustad."'},{at:468,co:'The cliffs start ahead. "Aagay khai hai, dhyan se!"'},
  {at:520,rider:'"Ya Allah! Kitni gehri khai hai."'},{at:552,co:'Steep and rocky from here. "Charhai hai, Low gear lagao!"'},{at:600,rider:'"Ustad, deewar ke saath saath."'},{at:676,co:'Bridge ahead. Stop at the sign first. "Aagay pul hai, pehle ruko!"'},
  {at:713,co:'Slowly over the bridge, and do not brake on it. "Aahista, brake mat lagana!"'},{at:741,rider:'"Shukar hai, pul paar ho gaya!"'},{at:784,co:'Loose rock, hold it steady. "Pathar hain, araam se!"'},
  {at:842,co:'Two sharp turns now. First left. "Baayein tez morr!"'},{at:912,co:'And sharp right. "Ab daayein!"'},{at:966,rider:'"Engine ko thora saans lene do, ustad."'}],
 // first run only. keys: the wording for a keyboard. off: shown while the engine is off
 hints:[{at:0,off:1,text:'Press START to start the engine.',keys:'Press I to start the engine.'},{at:0,text:'Hold GAS to set off.',keys:'Hold the up arrow to set off.'},
  {at:10,text:'Drag the steering wheel left or right. Small moves are enough.',keys:'Steer with the left and right arrows. Short taps are enough.'},{at:26,text:'Gravel is slippery. BRAKE early, before the turn.',keys:'Gravel is slippery. Brake early with Space, before the turn.'},
  {at:90,text:'Steer around sharp rocks. They jerk the wheel.'},{at:150,text:'The drop changes sides in these turns. Watch which side the rock wall is on.'},
  {at:280,text:'Try the camera button for another view.',keys:'Press C for another view.'},{at:470,text:'Checkpoint ahead. If you fall, you start again from the last one.'},
  {at:504,text:'Steep climb ahead. LOW gear is slower, but keeps the engine cool.',keys:'Steep climb ahead. Press L for Low gear: slower, but it keeps the engine cool.'},{at:590,text:'Holding GAS all the way heats the engine. Let go now and then.',keys:'Full throttle all the way heats the engine. Let go now and then.'},
  {at:688,text:'Stop beside the sign.'},{at:714,text:'Cross below 10 km/h. Speed and hard braking snap the planks.'}]};

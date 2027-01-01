// The stages, as data. Distances are metres from the start; widths are metres from the centre line.
// ready: false means designed (see GAME_BRIEF.md) but not built yet.
const STAGES={
 easy:{name:'Easy',length:400,ready:true,about:'A clear morning and a wide road.',fare:3000,
  left:1.9,right:2,                                    // road edges: rock wall side, drop side
  boarding:{half:6,depth:1.7},                         // extra room at the start, where the passengers wait
  ledges:[{from:84,to:156,cut:.6},{from:324,to:398,cut:.7}], // cut: how much narrower the road is here
  stones:[[163,238]],                                  // loose stones: the jeep slides outwards and brakes poorly if it is driven fast
  bay:{at:282,half:14,depth:3},                        // the passing spot
  oncoming:{when:176,from:396},                        // the other jeep sets off from here once you get this far
  slip:{grace:1.6,creep:.5,slide:.4},                           // a wheel over the edge: more time to react, and it slides out more slowly
  calm:25,                                             // passengers count as calm up to this much panic
  puddles:[[34,-.1],[148,.1],[284,-3],[316,0]],overhangs:[[62,1],[205,.8],[304,.6]],
  sky:{clear:1,sun:'#fff0d6',power:2.7,side:1.25,height:.62,light:1.22}, // side: how far the sun stands out over the gorge, in radians
  // what is said on the way. co: the co-driver, always heard. rider: a passenger, only if nobody else is talking. fast: only above this speed
  lines:[{at:62,co:'Narrow ledge ahead. "Aagay raasta tang hai, aahista!"'},{at:104,rider:'"Ya Allah khair! Neechay mat dekhna."'},
   {at:146,co:'Loose stones ahead. "Pathar hain, aahista chalao!"'},{at:178,fast:5,rider:'"Aahista ustad, kamar toot gayi!"'},
   {at:222,co:'A jeep is coming down. "Saamne se jeep aa rahi hai!"'},{at:306,co:'Long ledge ahead. "Lamba tang raasta hai, deewar ke saath raho!"'},
   {at:342,rider:'"Mashallah! Kya nazara hai!"'},{at:376,rider:'"Bas thora sa aur, ustad."'}],
  // first run only. keys: the wording for a keyboard
  hints:[{at:0,off:1,text:'Press START to start the engine.',keys:'Press I to start the engine.'},{at:0,text:'Hold GAS to set off.',keys:'Hold the up arrow to set off.'},{at:12,text:'Drag the steering wheel left or right. Small moves are enough.',keys:'Steer with the left and right arrows. Short taps are enough.'},
   {at:38,text:'Press BRAKE to slow down. Long braking heats the brakes.',keys:'Press Space to brake. Long braking heats the brakes.'},{at:68,text:'Keep right, close to the rock wall. The drop is on your left.'},
   {at:152,text:'Go slowly over the stones, or the jeep slides towards the edge.'},{at:234,text:'Steer right into the wide spot and wait for the other jeep.'},
   {at:300,text:'Try the camera button for another view.',keys:'Press C for another view.'},{at:328,text:'Slow and steady along the last ledge.'}]},
 medium:{name:'Medium',length:500,ready:false,about:'Not built yet.'},
 hard:{name:'Hard',length:600,ready:false,needs:'medium',about:'Locked until Medium is finished.'}};
// The road is built when the page loads, for one stage
const STAGE_ID='easy',STAGE=STAGES[STAGE_ID];

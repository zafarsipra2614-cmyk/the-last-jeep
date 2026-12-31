# The Last Jeep: build brief

## The game
A web driving game inspired by the Fairy Meadows jeep road (Raikot Bridge to Tato). Played from a link on phones, tablets and computers, with nothing to install. Main audience: Pakistan. `index.html` is the current prototype.

## Release one (solo only)
- Three stages: Easy, Medium, Hard
- Four cameras: driver, hood, third person (swivel), chase (loose and shaky)
- Sound, an Urdu co-driver, and rain or fog
- Keyboard and touch controls, portrait and landscape
- Low, Medium and High graphics settings
- Shareable score link and anonymous analytics

## Later, only if there is demand
Online co-op: one driver, friends as passengers. Keep jeep controls and state separate from graphics so this can be added. No ads in release one.

## Build order
Finish and test each step before starting the next.
1. Split the prototype into files, set up Git, add an FPS counter. No gameplay changes.
2. Put it online at a test link and try it on real phones.
3. Improve steering, braking and the near-fall recovery.
4. Add the four cameras.
5. Rebuild the Easy stage from OpenStreetMap road data and Copernicus elevation data, with credit to both. Shorten dull stretches but keep the order of bends.
6. Add sound, the co-driver and fog.
7. Test with 10 players and fix what they struggle with.
8. Build Medium and Hard.
9. Polish graphics. Target 60 FPS on computers, at least 30 on modest phones.

## Current state of index.html (keep this behaviour unless asked)
- Single file, Three.js r128 from cdnjs, about 500 m of invented track (not yet the real map)
- Drag-pad steering; separate GAS, BRAKE and REV. Keyboard: arrows or WASD, Space brakes, S reverses
- Red brake lights, white reverse lights
- Six narrow ledges; near the edge: camera shift, falling stones, red pulse, heartbeat
- Passenger panic meter, one oncoming jeep with a passing spot, engine and wind sound
- One chase camera so far

## Open questions from playtesting
- Is the drop tense enough?
- Is steering too twitchy or too slow?
- Not yet tested by hand on a real phone

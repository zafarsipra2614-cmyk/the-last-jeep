# The Last Jeep: build brief

## The game
A web driving game inspired by the Fairy Meadows jeep road (Raikot Bridge to Tato). Played from a link on phones, tablets and computers, with nothing to install. Main audience: Pakistan. `index.html` is the current prototype.

## Release one (solo only)
- Three stages: Easy, Medium, Hard
- Four cameras: driver, hood, third person (swivel), chase (loose and shaky)
- Sound, an Urdu co-driver, and rain or fog
- Keyboard and touch controls, landscape only
- Low, Medium and High graphics settings
- Shareable score link and anonymous analytics

## Stage design

### All stages
- A fall restarts the current stage
- Three stars each; money from fares and tips buys cosmetics only
- Passenger remarks in Roman Urdu; co-driver warns of hazards
- Hazard distances are approximate

### Easy: 400 m, clear morning, wide road, generous slip recovery
| Metres | What happens |
|---|---|
| 0-80 | Boarding and basics |
| 80-160 | First ledge |
| 160-240 | Loose stones |
| 240-320 | Oncoming jeep, easy passing spot |
| 320-400 | Longer ledge, valley view |

- Short on-screen hints on the first run only
- Stars: finish, calm passengers, no scrapes

### Medium: 500 m, sunset, glare, cloud below, narrower road, less recovery time
| Metres | What happens |
|---|---|
| 0-80 | Narrow start |
| 80-180 | Hairpins |
| 180-260 | Goat herd, stop and horn |
| 260-350 | Rushed section |
| 350-430 | Oncoming jeep, reverse to passing spot |
| 430-500 | Rockfall and washout |

- At the goat stop, a yes/no offer of a bigger tip for beating a timer
- Stars: finish, time target, no scrapes

### Hard: 600 m, dusk to rain to night. Locked until Medium is finished
| Metres | What happens |
|---|---|
| 0-100 | Rain and mud |
| 100-200 | Hairpins, three-point turn |
| 200-300 | Rockslide |
| 300-400 | Steep climb, engine overheating, Low gear |
| 400-500 | Fog, oncoming headlights |
| 500-600 | Narrowest washed-out ledge |

- Rockslide choice: wait (safe, slower) or squeeze past (quick, risky)
- No edge stones, very little recovery time, passengers silent on the last ledge
- Ending: fog clears to Nanga Parbat in moonlight above the lights of Tato
- Stars: finish, no wheel slips, finish in driver view

### Timer (for a leaderboard later)
Add a run timer and record each result (stage, time, penalties, falls, game version). Keep this separate from the game logic so an online leaderboard can be added later. For now, save only personal best times on the device.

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

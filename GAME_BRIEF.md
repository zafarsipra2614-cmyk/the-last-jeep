# The Last Jeep: build brief

## The game
A web driving game inspired by the Fairy Meadows jeep road (Raikot Bridge to Tato). Played from a link on phones, tablets and computers, with nothing to install. Main audience: Pakistan. One continuous 2 km drive towards Nanga Parbat. There are no separate stages.

## Release one (solo only)
- One drive of 2 km with four checkpoints
- Four cameras: driver, hood, third person (swivel), chase (loose and shaky)
- Sound, an Urdu co-driver, and changing weather: clear, dusk, rain, fog, night, moonlight
- Keyboard and touch controls, landscape only
- Low, Medium and High graphics settings
- Shareable score link and anonymous analytics

## The road
- Follows the order of the real bends as mapped in `docs/game-route.md`, compressed to 2 km
- About 200 m of climb, grades of roughly 8-13% on the steep parts, gentler at the start and end
- Drop mostly on the left going up. It changes sides only between paired hairpins
- Narrows from 4.5 m to 2.3 m, then opens to 4 m for the last stretch
- Grey rock and gravel. No greenery until the end. No animals
- Clean runs take at least 5 minutes (aim for about 6)

## Sections
| Metres | What happens | State |
|---|---|---|
| 0-500 | Loose gravel (longer braking, wheelspin), sharp rocks that jolt the steering, wide hairpins | Built, waiting for review |
| 500-1000 | First big drops, steep rocky climb, creaking wooden bridge (planks snap under speed or hard braking). Yes/no tip offer at a stop before the bridge | Road only |
| 1000-1500 | Narrow ledges, deep ruts, rockfall (wait or squeeze past), oncoming jeep (reverse to a wide spot), dust that hides the edge | Road and wide spot only |
| 1500-1800 | The climax: dusk, rain, fog, then night. Stacked hairpins, sliding gravel, crumbling ledge, broken bridge with planks falling | Road only |
| 1800-2000 | Calm, no hazards. Road widens to 4 m, first green and pines, clouds clear to Nanga Parbat in moonlight. Passengers go quiet | Road, green and pines only |

- The co-driver warns of hazards. Passenger remarks in Roman Urdu
- Short on-screen hints on the first run only
- Money from fares and tips buys cosmetics only
- Three stars: finish, calm passengers, no scrapes

## Engine heat (not built yet)
- High revs, wheelspin and climbing build heat. Low gear and smooth throttle help
- Warning light and steam, then lost power, then a stall
- Cool for about 10 s, then restart with the START button. The jeep rolls back unless braked

## Checkpoints, saving and timer
- Checkpoints at 500, 1000, 1500 and 1800 m. A fall returns to the last one
- Progress is saved on the device, so players can continue later
- The timer runs through falls and stops at 1800 m
- Personal bests only for runs finished in one sitting, and only on the device
- Each result records the time, penalties, falls, scrapes and game version, separate from the game logic, so an online leaderboard can be added later

## Credits, shown in the game menu
© OpenStreetMap contributors (ODbL). Copernicus DEM: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.

## Later, only if there is demand
Online co-op: one driver, friends as passengers. Keep jeep controls and state separate from graphics so this can be added. No ads in release one.

## Build order
Finish and test each step before starting the next.
1. The whole road, checkpoints, saving, timer, and 0-500 m. **Built, waiting for review**
2. 500-1000 m and engine heat
3. 1000-1500 m, with the oncoming jeep
4. 1500-1800 m, with weather and night
5. 1800-2000 m, with the view of Nanga Parbat
6. Urdu voice recordings (the user will provide these)
7. Test with 10 players and on real phones, and fix what they struggle with
8. Polish graphics. Target 60 FPS on computers, at least 30 on modest phones

## Keep as they are unless asked
Steering, cameras, controls, engine sound, the START/STOP button, the bare steel controls and the fall.

## How the code is arranged
- No build step. `index.html` loads plain scripts from `js/` and Three.js r128 from cdnjs, and also works opened straight from disk
- `js/route.js`: the drive as data (width, gravel, sharp rocks, checkpoints, lines, hints). Most tuning happens here
- `js/realmap.js`: the road and valley heights, made by `tools/make_route.py`. Do not edit by hand
- `js/track.js`: places on the road and which side the drop is. `js/world.js`: the scenery
- `js/game.js`: driving rules. `js/timer.js` and `js/results.js`: clock, best times and saved progress

## Open questions
- There is no Low gear control yet. How should it be chosen: a third position on the gear lever, or automatic?
- The bridges, the tip stop and the rockfall are not on the real map. Their exact places are ours to choose
- Is the drop tense enough in the first 500 m?
- Not yet tested by hand on a real phone

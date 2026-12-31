# Recordings the game needs

Every sound is a placeholder made by code until a recording replaces it. WAV (44.1 or 48 kHz, 16-bit or better), mono,
no music, no limiter or phone "noise reduction", and nobody talking. Loops should hold one steady engine speed.

## 1. Engine (needed first): an old four-cylinder diesel jeep, microphone near the exhaust

| File | What to record | Length |
|---|---|---|
| engine_idle | Standing still, idling, about 800 rpm | 15 s |
| engine_idle_load | Just pulling away in first gear, clutch biting | 6 s |
| engine_low_load / engine_low_coast | About 1,350 rpm: pulling uphill / foot off, rolling in gear | 8 s each |
| engine_mid_load / engine_mid_coast | About 2,200 rpm, same two ways | 8 s each |
| engine_high_load / engine_high_coast | About 3,500 rpm, same two ways | 8 s each |
| engine_start | Key turned, cranking, catching, settling to idle | 3 s |
| engine_stop | Idling, then switched off, until fully still | 3 s |

If only a few are possible: idle, mid_load, mid_coast, start and stop.
Optional: the same idle and mid_load recorded from the driver's seat. No turbo recording is needed; this jeep has none.

## 2. Voices (Urdu)

The game has no speech until these arrive; the messages are still shown on the screen. One file per line, in any format a phone
records (m4a, mp3, wav). Quiet room, phone about 20 cm away, a short pause before and after. Keep the lines short.
Two or three takes of one line can be used in turn: voice_khai_1, voice_khai_2 and so on. The wording is a suggestion.

| File | Who | When it plays | Suggested line |
|---|---|---|---|
| voice_start | Passengers | Setting off | چلو استاد، بسم اللہ! (Chalo ustad, bismillah!) |
| voice_edge | Co-driver, urgent | A wheel goes over the edge | پہیہ باہر ہے! دائیں کاٹو! (Pahiya bahar hai! Daayein kaato!) |
| voice_khai_1, _2, _3 | Passengers, scared | Too close to the edge | کھائی! دائیں، دائیں! (Khai! Daayein, daayein!) |
| voice_ledge | Co-driver | Narrow part ahead | آگے راستہ تنگ ہے، آہستہ! (Aagay raasta tang hai, aahista!) |
| voice_wall | Passenger | Hitting the rock wall | استاد، دیوار! (Ustad, deewar!) |
| voice_hot | Co-driver | Brakes getting hot | بریک گرم ہو رہی ہے، آہستہ! (Brake garam ho rahi hai, aahista!) |
| voice_fading | Co-driver, urgent | Brakes fading | بریک نہیں لگ رہی! (Brake nahi lag rahi!) |
| voice_bay | Co-driver | Another jeep is coming | دائیں طرف جگہ ہے، ادھر لگا لو (Daayein taraf jagah hai, idhar laga lo) |
| voice_back | Co-driver, urgent | No room to pass | جگہ نہیں ہے، پیچھے کرو! (Jagah nahi hai, peechay karo!) |
| voice_nose | Co-driver | Bumpers touch | پیچھے کرو، پیچھے! (Peechay karo, peechay!) |
| voice_pass | Co-driver, calm | Tucked in, the jeep passes | شاباش! گزرنے دو (Shabash! Guzarnay do) |
| voice_walk | Passengers, fed up | They get out | بس استاد، ہم پیدل جائیں گے (Bas ustad, hum paidal jayein gay) |
| voice_done | Passengers, happy | Arriving | پہنچ گئے! شکریہ استاد (Pohanch gaye! Shukriya ustad) |

## 3. Everything else, in order of how much it helps

| Group | Files |
|---|---|
| Tyres | gravel_slow, gravel_fast (10 s each, steady speed); gravel_edge (big stones grinding, 10 s); rock_fall_1 to _5 (a big rock breaking off and falling); stone_ping_1 to _6 |
| Brakes and body | brake_rub, brake_squeal (5 s each); chassis_creak_1 to _5 |
| Place | bushes_rustle_1 to _4 (a branch brushing past, 1 s each, no wind or water); horn (1.5 s) |
| Crash | metal_scrape (5 s); impact_big_1 to _4; impact_small_1 to _4; glass_1 to _3 |

`python3 tools/add_recordings.py FOLDER` puts voices and short sounds into the game. Loops also need their ends joined first.
Use only recordings you made yourself or have a licence for, and keep a note of where each came from.

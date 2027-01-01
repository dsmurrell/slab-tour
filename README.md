# Slab Tour

A bodyboarding game for the browser. Ride waves, learn moves, upgrade your board, and work your way from a
beach-break qualifier to the world tour title.

## Run it

```sh
npm install
npm run dev      # http://127.0.0.1:5211
npm run build    # production build in dist/
npm run preview  # serve the build on http://127.0.0.1:5212
npm test         # simulation and career tests
```

## Controls

| | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Steer | WASD or arrows | Left stick | Left stick |
| Spin | J or Z | X | Spin |
| Roll | K or X | B | Roll |
| Flip | L or C | Y | Flip |
| Pop off the lip | Space | A | Pop |
| Stall (invert in the air) | Shift | Triggers | Stall |
| Kick out | Q or Backspace | | |
| Camera (behind or side) | V | Right stick click | In Settings |
| Watch your last wave again (free surf) | R between waves | Pause menu (best wave) | Pause menu (best wave) |
| Pause | Esc or P | Start | Pause |

A ring of light on the water shows where to wait for the next wave: it closes in as the wave comes and turns gold when it is
time to paddle (Settings, Take-off marker). The jet ski takes you back out round the breaking waves, through the channel.

Point the stick where you want to go. Drop down the face for speed, turn off the bottom, and drive up into the
lip to launch. Every turn is yours: nothing steers or pushes the board unless a key is held.
Hold W to paddle and, on the wave, to lean forward for speed. Steer up the face and press Space near the top to
launch; Roll or Flip there launches and does the trick. Start a trick early in the air so it finishes before you land. On hollow
waves, hold Stall to sit in the barrel, then let go to run for the exit.

## How it is built

- `src/sim`: the game itself, with no rendering. Waves, rider physics, moves, judging, the bot rider, spots,
  gear, rivals and the career. It runs at a fixed 120 steps a second and gives the same result for the same seed.
- `src/render`: three.js scenes. The wave mesh, sky, rider, spray, and the walk-around beach.
- `src/ui`: menus, HUD and touch controls in plain DOM and CSS.
- `src/audio`: all sound is synthesised with Web Audio. There are no audio files.
- `tools`: headless helpers. Run one with `sh tools/ts.sh tools/<name>.ts`.
  - `lab.ts <spot|all> [rides] [skill]`: bot rides and score spread per spot.
  - `noob.ts`: what happens to players who barely steer.
  - `season.ts par`, then `season.ts <skill> <careers> <seasons> <spend|none|max>`: tour difficulty.
  - `shot.mjs`, `hubshot.mjs`, `hubplay.mjs`, `uishot.mjs`, `listen.mjs`: screenshots, scripted play-throughs of every screen and audio measurements (they need the dev server running).

After a change to scoring, run `season.ts par` and paste the `par` line into `RIVAL_CAL` in `src/sim/rivals.ts`.

## Wave and board physics

The water, the breaking wave and the rigid-body board in `src/peel` are a TypeScript port of PEEL
(https://sadastra.com/peel.html), whose code is released under CC0. The prone bodyboard, the rider's
controls, trick detection, the rival bot, the eight spots, heats with priority and judging, and online
rooms are built on top of it. `tools/peel-*.ts` are its headless labs.

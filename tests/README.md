# Tests

Run them from the repository folder with Node. They need `acorn`, and all but the first two need `playwright` and Chrome (set
`CHROME` to its path if it isn't found).

| Test | What it checks |
| --- | --- |
| `node tests/check_code.js` | The code is plain ES2015, every name in it exists, it asks the network for nothing, and it only uses this game's own storage |
| `node tests/test_levels.js` | Every level can be solved, with every gem; spinners, points, tunnels and crossings make sense; there is time to work the lights and change pieces on the way |
| `node tests/play_levels.js` | A robot plays every level in a browser: dragging, tapping, GO and the lights. Add stages, levels, a screen size and how shaky the finger is: `node tests/play_levels.js beta 2,4 1-20 1180 820 .1` |
| `node tests/test_drag.js` | Drawing by dragging: steady, shaky and quick strokes in every direction, and tight bends |
| `node tests/safari_scan.js` | No dashed lines along curves, in any style (Safari draws them solid) |
| `node tests/pwa_test.js` | It opens with no internet after one visit, and never clears My Railway's saved copies |

Each prints `bad 0` or `ok` when all is well. Each takes `beta` (the default), `main` or the path of any copy of the game.

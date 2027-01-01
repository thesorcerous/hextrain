# hextrain

My Railway on hexagons: a train track puzzle game for children who have already played
[My Railway](https://thesorcerous.github.io/traingame/), and for grown-ups. Draw track, turn the spinners, set the points and
work the traffic lights to get every train to its station.

- The main game: [thesorcerous.github.io/hextrain/](https://thesorcerous.github.io/hextrain/). Stages and levels open as the
  ones before them are finished. (For grown-ups: hold "Pick a level" for three seconds to open them all.)
- The test version: [thesorcerous.github.io/hextrain/beta/](https://thesorcerous.github.io/hextrain/beta/). Every stage, level
  and style is open. Changes go in here first.
- To move the test version into the main game, run `python3 tools/promote.py`, which makes `index.html` from
  `beta/index.html`. Don't edit the main `index.html` by hand.
- Each version is one HTML file, `index.html`, with nothing to install and nothing sent over the network. The other files in
  the folder are only for adding it to a home screen and playing offline.
- Plain ES2015, so it runs on older iPhones and iPads.
- Names typed in on the Names screen, and progress, stay on the device. The main game keeps them as `hextrain-v1` and
  `hextrain-names`, the test version as `hextrain-beta-v1` and `hextrain-beta-names`, so the two don't mix with each other or
  with My Railway's, which is on the same website. Changing those names would lose everyone's progress.

## How the code is laid out (`index.html`)

- Between `//#LOGIC-START` and `//#LOGIC-END`: the hexagon grid, the pieces, how trains move, and the making and checking of
  levels. It uses nothing from the page, so the tests can run it on its own.
- After that: saved progress, sounds, drawing by dragging, running the trains, the sticker book, Help, all the drawing, the
  styles (`SKINS`), the home screens and the menus.
- Hexagons have a point at the top. The six sides are numbered clockwise from the top right. Sizes and distances are in
  hexagon widths, flat side to flat side.
- Safari draws a dashed line along a curve as a solid line, so dashed curves are drawn as short straight steps.

Every level is made from its stage and number, so it is the same on every device. A level is only used if its planned track gets
every train home with every gem, and, where trains wait at lights, if there is a long enough safe moment to go.

## Tests

See [tests/README.md](tests/README.md).

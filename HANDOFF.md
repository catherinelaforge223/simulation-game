
Building by hand is in `builder.js`. `S.house.site` is there only while you build yourself: `d` has a 0 or 1 for every piece of every step, `mat`, `car` and `truck` are the packs of material. The pieces follow from the floor plan (`pieces`), so a change there breaks houses that people are in the middle of building. The staff already have a method called `work`, so what you are doing is called `toil`. On a house that stands, `pieces(next, plan)` gives only what is new, and `S.house.add` is the one thing you are building in the yard: its pieces come from `addPieces` and go in order, and `WHICH` in `builderlooks.js` says which part of the finished drawing in `yard` belongs to which piece. So if you change the drawing of something in `yard`, change `WHICH` too.

The pickup is in `pickup.js`. `S.truck` is `{ own, on, col }`. Anything that depends on the size of your car should use `tail`, `nose`, `trunkCap` and `BUILDER.hold`.

The dealership is in `dealer.js`. `S.myRide` is your car, `S.truck` your pickup. To sell another car, add a line to `CARS` there and to `MAKE` in `dealerlooks.js`, and to `SHOW` if it should stand on the lot. The upgrade `van` and a station wagon are the same thing, so keep them together (`ups`).
- `js/greeblelooks.js`: the small things on walls and flat roofs (drainpipes, meters, cables, vents, ledges, air conditioners, solar panels). It measures every building when the world is built and only uses bare wall, so new buildings get them by themselves if they are in `G.SEATOWN.ALL` or a `house` in `G.SOLID`. Looks only; not drawn on the two lowest detail levels. Step 1 of the owner's list of 13 looks.
- Step 2 of that list: depth in brick, house boards and sidewalk slabs is in the material in `js/world.js` (`pit` = how deep a spot lies, `uP`/`SURF.u.deep` = 1 only on the highest detail level). It fades out about 20 m away. The cobblestones were real stones already.
- Step 3: `K.metal` in a light grey is brushed steel (bands of light that slide as you walk), and `K.car` is paint with the street mirrored in it (`street()`, not a real mirror: made-up houses and sky, by day and by night). Both in `js/world.js`, on the two highest detail levels. Detail on Automatic only ever goes down by itself, and remembers it (`set.auto`).
- Step 4: `js/wildlooks.js` adds flowers, clover, ferns, tall grass, mushrooms, pebbles, stones, twigs and fallen leaves to every piece of lawn (`P.lawnPiece` in `nature.js`), by season; nothing in winter or on the two lowest detail levels. It grows wherever `G.meadow` or the map of the old town says there is ground. A flower is two shapes (head and `…S` stem) because the colour of an instance tints the whole shape.
- Step 5: on the highest detail level `haze()` in `js/post.js` lays the haze over the finished picture, from the real distance; the old fog of three.js is pushed out of the way just for that drawing (`mist`). Lower levels keep the old fog. `G.DUSK` is the colour of the evening sky, for the sky and the haze; `gold` in `light()` (`world.js`) says how much evening it is.
- Step 6: `js/skylooks.js` puts a richer sky into the sky shader of `town.js` on the two higher detail levels: clouds with thickness (a small block of noise, 18 steps per pixel), thin high clouds, stars, the Milky Way and the moon. The sky is drawn after the town, so hidden sky costs nothing. `cover` is how cloudy it is; it changes slowly from day to day and is looks only.
- Step 7: `js/glowlooks.js` lets the sun shine through leaves, grass, petals, cloth (`K.cloth`), snow and ice on the two higher detail levels. It adds to the shaders of SURF and the plants from outside (`add`). `beyond()` asks the shadow picture whether there is sun on the other side. Icicles hang where the winter lights hang (`G.EAVES`, filled in `seasons.js`). The ice on Pine Lake is in `mountainlooks.js`.
- Step 8: sun rays, on the highest detail level only: `RAYS` in `js/post.js` walks 22 steps through the air at half size and asks the shadow picture which steps lie in the sun. Inside the nearest building of `G.INDOORS` the air is dustier (`dust`); outside it is thicker when the sun is low (`air`).
- Step 9: `js/brightlooks.js` hangs headlight beams and their light on the road on every car (they follow `g.lamp`), moves the third street light in front of your own car at night, and widens the light round lamps. How strongly the picture glows is `glow` in `js/post.js`; only materials that went through `G.shine`, and bulbs and neon in SURF, glow there.
- Step 10: `js/breaklooks.js` lets plates, glasses, cups and pots fall and break (`W.smash`). Looks only: it watches the game (a table that is cleared, a guest who leaves, pots that crack in the kiln, a hard bump near a café table or planter) and changes nothing in it. The pieces lie there for 16 seconds, at most six things at a time; the sound is `smash` in `js/main.js`.
- Step 11: `js/motionlooks.js` blurs fast cars that pass you and wheels that spin, as one more pass in `js/post.js` (`P.motion`) between the picture and the rest. Only on the highest detail level. Your own car stays sharp, except its wheels. Button "Motion blur" in the options: `set.blur` in `js/main.js`, `W.blur`. Every car that has `wheels` and comes from `G.roadCar`, `G.myCar` or `G.DEALER.make` takes part.
- Step 12: `js/foglooks.js` lays morning fog over the river, Pine Lake and the valleys in the mountains, only on the highest detail level. `G.fogAt(day, min, k)` says how much (k = 0 the mountains, 1 the river): about every second morning, more in autumn, gone by about 11:10 (the river 10:20). It is a pass at half size (`P.fogPass`), mixed in by `mist` in `js/post.js`. For pictures: `W.fogSet = 1`.
- Step 13: `js/dustlooks.js` has the small things in the air. `W.fleck` writes down one particle (900 in a ring) and the shader moves it; `G.dusty(x, z)` says how dusty the road is; `W.sparks`; `P.puff` (steam over stoves) goes through it too; pollen is a cloud of points round the camera, by season, on the two higher levels. The icicles (`glowlooks.js`) hang in a group of their own since then, because they could flash up for a second in spring.

The land across the river (x from 209) is in `riverside.js`. `WAYS` are the streets, `[x, z, height]` every 2 m, and the land, the sidewalks, the lamps and where you can drive all follow from them. `FLAT` makes the ground level under a house. The houses stand at an angle, so `turned` makes them solid in slices. The number of a house lot has to be new, because saves use it. The traffic of the old town stays on its grid; the three cars here (`cruise`) follow `LOOP`.
# Corner Plate: handoff

For whoever works on this game next, a person or an AI. `README.md` says what the game is and what every file does. This file says how it fits together, how to change it safely, and what is still open.

## In one minute

- A first-person diner game in the browser: three.js and plain JavaScript. No build step, no packages, no network.
- **It must keep working when somebody double-clicks `index.html`.** So no `fetch`, no `import`, no files loaded while playing. Anything new is a `<script>` in `index.html`.
- Everything is original. The art is made in code, except people and pets, whose shapes and pictures are in `js/people-data.js` and `js/animals-data.js`.
- Saves are in the browser (`localStorage`), eight places. **Old saves must always load.**

## How it is put together

**The rules** run without graphics, also in Node: `sim.js` first, then `streets`, `market`, `orders`, `station`, `dogs`, `pets`, `style`, `lift`, `days`, `trade`, `shops`, `books` and `ownplace`. They all add to one class, `G.Sim`. The usual pattern is to keep the old function and wrap it:

```js
const save = P.save; P.save = function () { /* something extra */ return save.call(this); };
```

**The looks** read the rules and never change them: `world.js` (class `G.World`) and everything after it. **`main.js`** has the keys, screens, sound and the loop.

| Name | What it is |
| --- | --- |
| `G.ui.S` | the running game (`Sim`). `S.s` is what gets saved, `S.p` is you, `S.guests`, `S.staff`, `S.st` (machines), `S.car` |
| `G.ui.W` | the world you see. `W.cam`, `W.r` (renderer), `W.lv` (detail 0 best to 3 simplest) |
| `S.things()` | everything you can press E on now: `put(id, x, z, y, text, act, alt, options)` |
| `S.use(id)` | does it, which is how the tests play |
| `S.ev` | what just happened. The page turns it into sound, notes and open menus: `{ k: 'open', menu, id }` |
| `G.potscreens(...)` | the menus of the shops: `has(menu)` and `open(menu)` |

Units are metres. Turning 0 looks to +z. x runs west to east, and the diner is near (-80, -16). A day starts at 7:00. `S.s.min` is minutes since midnight.

**Drawing in code:** a `Batch` collects boxes, cylinders and balls into one mesh: `b.kind(K.wood).box(x, y, z, w, h, d, color)`, and `b.at(x, z, turn)` moves the origin. `sign(text, w, h, options)` makes a sign.

### How to add something

- **A dish, upgrade or grocery:** a line in `DISH`, `UPS` or `ITEMS` in `sim.js`.
- **Something that gets saved:** a default in `newState` (`sim.js`), and check it in `G.load`. Never trust a value from a save.
- **A shop you can walk into:** a rules file and a looks file. `books.js`, `booklooks.js` and `bookscreen.js` are the newest example.
- **A new rules file:** a script in `index.html` *and* a `require` at the end of `sim.js`.

## Things that went wrong before

- **Lamps.** Every lamp makes the whole picture slower. Three shared lamps stand in for the nearest ones. **A new room's group must be in the list in `indoor()` in `world.js`**, or the game stutters when it is shown.
- **Detail levels.** With few frames a second the game shows less by itself. `W.warm()` draws everything once at the start at every level, so nothing has to be prepared later.
- **Speed near the diner** matters most. Merge small things into one mesh instead of adding many.
- **Layout.** Players move the furniture, so never use a fixed spot inside the diner. Ask `PIECES`, `SEATS`, `STATIONS` or `S.route(...)`. If a wall or piece stays where it was, the player gets an invisible wall.
- **Guests who left** still walk down the street for a while. Use `S.stillIn()` for who is really in the diner, not `S.guests.length`.
- **You can be a guest too** (`g.you`, `S.mine`). Code that loops over the guests has to skip you where you play for yourself.
- **Groceries** can be in your hands, paid for, in the trunk, inside the kitchen door or on their way. `S.whereIs(k)` knows. They must never get lost.
- **Line ends:** some files have Windows line ends and some don't. Keep each file as it is.

## Testing

```
node tests/sim.cjs
PLAYWRIGHT=<path to the playwright package> node tests/page.cjs <folder for pictures>
```

- `sim.cjs` plays the rules in under a minute. `page.cjs` plays the real page in Chromium for a few minutes and saves pictures. Run it alone: it also measures speed, and a busy computer makes it fail.
- "cars stop behind yours", "pets walk about and never jump" and "the hostess walks guests to their table" can fail by chance, because the town is random. Run those again before you look for a bug.
- Also open `index.html` by double-clicking it, and look at what you changed.
- Add a check for everything you add, and one for every bug you fix.

## Working together

- All work is on `main`. **Ask in the game's Discord channel before every commit, every push and every update of the live game**, and wait for a yes.
- No change log. The commit message says in plain words what the player gets.
- This repository is public: no names, e-mail addresses, passwords or server addresses in files or commits.
- The live game is a plain copy of `index.html`, `style.css`, `js/` and `vendor/`. Make a backup first, copy `index.html` last, and check the live page afterwards.

## Licences

- three.js 0.160.0: MIT.
- People: made with MakeHuman and community clothes and hair that are CC0. Only add pieces that are CC0. Nothing made with MetaHuman may go in here.

## Where it stands

**Done:** the diner with cooking, serving, till, staff, layout and two extensions. The town with a supermarket, bakery, farm stand, Saturday market, gas station, clothing store, hair salon, animal shelter, pet day care, flower shop, pottery and bookstore with a cafe. Four homes with furniture, lost dogs, your own pets, phone orders, regulars, seasons and lifelike people and pets.

**The newest part:**
- Car parks have marked entrances and exits.
- The Paper Crane, a bookstore with a cafe.
- With a cook, the diner runs without you: the staff open at 7:00, work the till and order groceries (always leaving $40). Q at the sign by the door switches that off.
- You can sit down in your own diner, order and eat.
- A new walk: arms and legs swing in time, and the feet don't slide.
- What you carry is saved, and the shopping list says where things are.

**Ideas, none of them promised to be next:**
- People: hairline, parting, curls, pigtails, collars and apron straps, long hair under the paper hat.
- Clothes: the shirt that shows through the apron on the start screen, the hood of the hoodie, the gap under the beret.
- The hostess walking ahead of the guests she seats.
- A cashier you can hire. A longer line at the till: now only six places show.
- The hair salon on its own lot, a raised train track over the park, street lamps on the dark outer streets.
- Closing the game from the server's game list with Quit.

## The country roads

`journey.js` and `journeylooks.js`: the long roads to the seaside and the mountains. They are pieces of land of their own at x 1000 and x 2300, so nothing in the two little towns moved and old saves stay good. In the middle of each tunnel (`T.mid`, `T.ends`) you, your car and your dog go on at the matching place in the other tunnel, while the screen is dark. Something new near a road must stay clear of the hills on top of the tunnels (`T.side` says how wide they are).

Halfway along each road is a stop (`roadside.js`). Where it stands is `stop` in `TRIPS` in `journey.js`, which also keeps the ground flat and the trees away. The gas station and the restaurant work like those in the two little towns (`seatown.js`).

Pine Hollow has two halves: the shops in `hilltown.js`, and Ridge Street across the road in `pinetown.js`. Flat ground, streets and the ends where you turn are in `TOWN` in `mountains.js`; the valley is wide there because of `bowl` in `raw`. All lots in the mountains are in `hilltown.js`.

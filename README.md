# Corner Plate

A diner game in the browser. Take orders, cook, serve and clean up, drive to the supermarket for supplies, and work your way up from a studio to a penthouse.

## Play

Open `index.html` in a browser with 3D graphics (Chrome, Edge or Firefox). No build step, no internet needed. The game saves in the browser.

| Key | What it does |
| --- | --- |
| W A S D | Walk or drive |
| Mouse | Look around |
| E or click | Do what the label says |
| Q | The other choice |
| Shift | Run |
| Space | Handbrake |
| Esc or P | Pause |

**Test mode:** choose "with test money" when you start a diner, or turn it on in the pause menu. You get enough to buy everything twice, and nothing needs stars or guests first.

**The office board** in the diner is where you buy tables and machines, build a bigger diner on the empty lot next door (two steps, dining room and kitchen), hire up to four waiters, four cooks and three hostesses, and set your prices. Waiters take orders, serve and clear up, but the till is yours: guests wait in line until you ring them up. Guests wait as long as it takes. Everything a table ordered goes on together, each thing on its own machine, up to eight on one. Food never burns. High prices bring in fewer of them.

**Tickets** at the top of the screen: red is ordered, blue is ready in the pass, green is picked up.

**Lost dogs:** from the second day on a dog gets out of its garden once a day. Look for it in the pink circle on the map, walk up to it (it runs from people who run, and comes to people with food), and bring it home, on foot or in your car. Its people pay you and tell others about your diner.

## Files

- `js/sim.js`: the rules, the town and the prices, without graphics
- `js/market.js`: the supermarket's customers, cashier and self-checkout, without graphics
- `js/dogs.js`: the lost dogs you can bring home, without graphics
- `js/streets.js`: traffic lights, cars, and people on the pavement and the crosswalks, without graphics
- `js/world.js`: everything you see, made in code
- `js/signals.js`: how the lanes, the traffic lights and the doors look
- `js/carry.js`: shopping carts, baskets, and your car with its trunk
- `js/town.js`, `js/city.js`: houses, streets, people and the big city around you
- `js/yards.js`: gardens, the gas station and the dogs
- `js/detail.js`: the small things: labels, price tags, posters, what lies about in the diner, the supermarket and at home
- `js/finish.js`: the last layer of detail everywhere: pipes and meters, car parks, displays, trim
- `js/kitchen.js`: the food warmer, the pie and salad case and the milkshake machine
- `js/store.js`: how the supermarket's sections, tills and groceries look
- `js/post.js`: soft shade in corners, the glow round lamps and neon, contrast (highest detail only)
- `js/extra.js`: grass, leaves and the fronts of the machines
- `js/wing.js`: the bigger dining room and kitchen you can build
- `js/layout.js`: changing the diner's layout, seen from above
- `js/main.js`: keys, screens and sound
- `vendor/three.min.js`: three.js 0.160.0 (MIT licence)
- `tests/`: `node tests/sim.cjs` plays the rules with a bot, `node tests/page.cjs` plays the page in a real browser (needs Playwright)

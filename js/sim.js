/* The diner game's rules and world, without any graphics, so it also runs in Node for the tests.
   Metres. x = east, z = south, y = up. Heading h: forward is (sin h, cos h). */
(function (root) {
'use strict';
const G = root.G || (root.G = {}), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;

/* ---------- groceries, dishes, upgrades ---------- */
const ITEMS = { // price of a pack, how many portions are in it, kept cold or not
  coffee: { name: 'Coffee beans', price: 9, n: 12, col: '#5a3a24' }, soda: { name: 'Soda syrup', price: 8, n: 12, col: '#c2352b' },
  bread: { name: 'Bread', price: 6, n: 10, col: '#d8a45c' }, buns: { name: 'Burger buns', price: 7, n: 8, col: '#cf9446' },
  eggs: { name: 'Eggs', price: 8, n: 12, col: '#f1e3cb', cold: 1 }, cheese: { name: 'Cheese', price: 9, n: 10, col: '#f0b92e', cold: 1 },
  patty: { name: 'Burger patties', price: 18, n: 8, col: '#8a4334', cold: 1 }, potato: { name: 'Potatoes', price: 7, n: 12, col: '#b98d52' },
  flour: { name: 'Flour', price: 6, n: 12, col: '#efe9da' }, milk: { name: 'Milk', price: 7, n: 10, col: '#dbe9f4', cold: 1 },
  lettuce: { name: 'Lettuce', price: 7, n: 8, col: '#6da544', cold: 1 }, tomato: { name: 'Tomatoes', price: 7, n: 8, col: '#d8412f', cold: 1 },
  chicken: { name: 'Chicken', price: 24, n: 8, col: '#e6b48d', cold: 1 }, icecream: { name: 'Ice cream', price: 12, n: 8, col: '#f6cbd6', cold: 1 },
  apples: { name: 'Apples', price: 8, n: 8, col: '#b7312c' }, steak: { name: 'Steaks', price: 48, n: 6, col: '#a03538', cold: 1 } };
const DISH = { // where it is made, seconds, price on the menu, what goes in, what it costs to learn
  coffee: { name: 'Coffee', at: 'coffee', t: 4, price: 3, use: { coffee: 1 }, drink: 1 }, soda: { name: 'Soda', at: 'soda', t: 2.5, price: 3, use: { soda: 1 }, drink: 1 },
  eggs: { name: 'Eggs on toast', at: 'grill', t: 7, price: 8, use: { eggs: 2, bread: 1 } }, cheese: { name: 'Grilled cheese', at: 'grill', t: 7, price: 8, use: { bread: 2, cheese: 1 } },
  burger: { name: 'Burger', at: 'grill', t: 10, price: 12, use: { patty: 1, buns: 1 } }, fries: { name: 'Fries', at: 'fryer', t: 8, price: 5, use: { potato: 1 } },
  pancakes: { name: 'Pancakes', at: 'grill', t: 8, price: 10, use: { flour: 1, eggs: 1, milk: 1 }, cost: 120, star: 2 }, salad: { name: 'Garden salad', at: 'prep', t: 5, price: 10, use: { lettuce: 1, tomato: 1 }, cost: 180, star: 2.3 },
  shake: { name: 'Milkshake', at: 'prep', t: 5, price: 7, use: { milk: 1, icecream: 1 }, cost: 220, star: 2.6, drink: 1 }, chicken: { name: 'Chicken basket', at: 'fryer', t: 12, price: 16, use: { chicken: 1, potato: 1 }, cost: 400, star: 3 },
  pie: { name: 'Apple pie', at: 'oven', t: 15, price: 9, use: { apples: 1, flour: 1 }, cost: 350, star: 3 }, steak: { name: 'Steak and fries', at: 'grill', t: 14, price: 28, use: { steak: 1, potato: 1 }, cost: 900, star: 3.6 } };
const UPS = { // for the diner. need = another upgrade first
  table2: { name: 'Second table', cost: 180, star: 0, desc: 'Two more seats.' }, table3: { name: 'Third table', cost: 350, star: 2.3, need: 'table2', desc: 'Two more seats.' }, table4: { name: 'Fourth table', cost: 600, star: 2.8, need: 'table3', desc: 'Two more seats.' },
  tray: { name: 'Serving tray', cost: 90, star: 0, desc: 'Carry 4 plates at a time, not 2.' }, trolley: { name: 'Folding trolley', cost: 110, star: 0, desc: 'Carry 4 boxes at a time, not 2.' },
  grill2: { name: 'Second grill', cost: 420, star: 2.3, desc: 'Cook two things on the grills at once.' }, fryer2: { name: 'Second fryer', cost: 480, star: 2.8, desc: 'Two fryers side by side.' }, oven: { name: 'Oven', cost: 380, star: 2.8, desc: 'Needed for apple pie.' },
  timer: { name: 'Kitchen timers', cost: 260, star: 2.5, desc: 'Food waits twice as long before it burns.' }, store: { name: 'Bigger storage', cost: 300, star: 2.4, desc: 'Room for 72 portions of everything, not 36.' },
  juke: { name: 'Jukebox', cost: 450, star: 2.5, desc: 'Guests wait 20% longer.' }, neon: { name: 'Neon sign', cost: 650, star: 2.8, desc: 'A quarter more guests find the diner.' }, floor: { name: 'New floor and paint', cost: 900, star: 3.2, desc: 'Better reviews.' },
  van: { name: 'Station wagon', cost: 1400, star: 3, desc: 'Room for 24 boxes, not 12.' },
  waiter: { name: 'Hire a waiter', cost: 300, star: 2.6, wage: 45, desc: 'Takes orders, serves from the pass and clears up. $45 a day.' }, cook: { name: 'Hire a cook', cost: 500, star: 3, wage: 60, desc: 'Cooks what is ordered and puts it on the pass. $60 a day.' } };
const HOMES = [
  { name: 'Studio', w: 6.6, d: 6.6, rent: 20, cost: 0, star: 0, served: 0, floor: 1 }, { name: 'One-bedroom apartment', w: 9, d: 7.6, rent: 35, cost: 1000, star: 2.6, served: 80, floor: 2 },
  { name: 'Loft', w: 12.5, d: 9.5, rent: 70, cost: 3000, star: 3.4, served: 300, floor: 4 }, { name: 'Penthouse', w: 17, d: 12, rent: 150, cost: 10000, star: 4.2, served: 700, floor: 9 }];
const FURN = { // comfort helps you sleep, and lifts your tips. home = smallest home it fits in
  bed1: { name: 'Proper bed', cost: 160, comfort: 12, home: 0, desc: 'Instead of a mattress on the floor.' }, bed2: { name: 'Queen bed', cost: 700, comfort: 14, home: 1, need: 'bed1', desc: 'Sleep a good deal better.' }, bed3: { name: 'Four-poster bed', cost: 2800, comfort: 18, home: 2, need: 'bed2', desc: 'Wake up fully rested.' },
  rug: { name: 'Rug', cost: 60, comfort: 4, home: 0 }, plant: { name: 'House plant', cost: 45, comfort: 4, home: 0 }, lamp: { name: 'Floor lamp', cost: 55, comfort: 4, home: 0 }, sofa: { name: 'Sofa', cost: 320, comfort: 9, home: 0 }, tv: { name: 'TV', cost: 380, comfort: 8, home: 0 },
  art: { name: 'Painting', cost: 150, comfort: 5, home: 0 }, books: { name: 'Bookcase', cost: 240, comfort: 6, home: 1 }, desk: { name: 'Desk and chair', cost: 280, comfort: 5, home: 1 }, dining: { name: 'Dining table', cost: 420, comfort: 7, home: 1 }, record: { name: 'Record player', cost: 520, comfort: 8, home: 2 }, fish: { name: 'Fish tank', cost: 900, comfort: 10, home: 2 }, piano: { name: 'Piano', cost: 3500, comfort: 14, home: 3 }, scope: { name: 'Telescope', cost: 1800, comfort: 10, home: 3 } };
const STORY = 0.8, DAY0 = 360; // real seconds for a game minute; you wake at 6:00

/* ---------- the town ---------- */
const VR = [-120, -40, 40, 120], HR = [-70, 0, 70], RW = 5, EDGE = 135;
const DINER = { x0: -89, x1: -71, z0: -26, z1: -10 }, SHOP = { x0: 64, x1: 96, z0: 24, z1: 46 }, FLAT = { x0: -92, x1: -68, z0: 36, z1: 53 }, HOMEZ = 300;
const SOLID = [], add = (kind, x0, z0, x1, z1, h, o) => { const s = { kind, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h, ...o }; SOLID.push(s); return s; };
{ const D = DINER, w = .3;
  add('dwall', D.x0, D.z0, D.x1, D.z0 + w, 3.4); add('dwall', D.x0, D.z0, D.x0 + w, D.z1, 3.4); add('dwall', D.x1 - w, D.z0, D.x1, -22.4, 3.4); add('dwall', D.x1 - w, -20.6, D.x1, D.z1, 3.4); // the gap is the kitchen door
  add('dfront', D.x0, D.z1 - w, -81.1, D.z1, .9); add('dfront', -78.9, D.z1 - w, D.x1, D.z1, .9); add('counter', -88.7, -18.4, -76.2, -17.6, 1.05);
  const S = SHOP; add('swall', S.x0, S.z0, S.x1, S.z0 + w, 5); add('swall', S.x0, S.z0, S.x0 + w, S.z1, 5); add('swall', S.x1 - w, S.z0, S.x1, S.z1, 5); add('sfront', S.x0, S.z1 - w, 77.6, S.z1, .8); add('sfront', 82.4, S.z1 - w, S.x1, S.z1, .8);
  add('flat', FLAT.x0, FLAT.z0, FLAT.x1, FLAT.z1, 22); add('till', 71.5, 42, 75.5, 43.1, 1); add('cooler', S.x0 + .3, 25.2, S.x0 + 1.2, 39.8, 2.2); add('cooler', S.x1 - 1.2, 25.2, S.x1 - .3, 39.8, 2.2); }
const SHELVES = Object.keys(ITEMS).map((id, i) => { const c = i % 4, r = i >> 2, x = [69, 76, 84, 91][c], z = [27, 30.8, 34.6, 38.4][r]; add('shelf', x - 1.7, z - .5, x + 1.7, z + .5, 1.9, { item: id }); return { id, x, z }; });
{ // other houses and shops, trees, lamps
  let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, B = (cx, cz, L) => L.forEach(([x, z, w, d, h, s]) => add('house', cx + x - w / 2, cz + z - d / 2, cx + x + w / 2, cz + z + d / 2, h, { tone: rnd() * 6 | 0, shop: s || 0 }));
  B(0, -35, [[-22, 16, 16, 14, 8, 1], [-4, 16, 15, 14, 11, 1], [16, 15, 20, 16, 7, 1], [-20, -16, 14, 13, 6], [2, -17, 15, 12, 6.5], [22, -16, 13, 13, 6]]); B(80, -35, [[-20, 15, 18, 16, 12, 1], [2, 16, 18, 14, 9, 1], [22, 15, 15, 16, 15, 1], [-20, -17, 15, 12, 6], [0, -16, 14, 13, 7], [21, -17, 14, 12, 6]]); B(-80, -35, [[-22, -16, 14, 12, 6], [0, -17, 15, 11, 6.5], [22, -16, 14, 12, 6]]); B(-80, 35, [[-22, -17, 14, 12, 7, 1], [22, -17, 14, 12, 7, 1]]);
  for (let i = -3; i <= 3; i++) if (i) { for (const z of [-92, 92]) add('house', i * 34 - 11, z - 7, i * 34 + 11, z + 7, 6 + (i * i * 3 + (z > 0 ? 4 : 0)) % 7, { tone: (i + 9) % 6, shop: 0, flip: z > 0 }); }
  const T = (x, z) => add('tree', x - .3, z - .3, x + .3, z + .3, 5 + rnd() * 2.5, { r: 1.5 + rnd() * .9 }); // the park, and trees along the streets
  for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 9 + (i % 5) * 4; T(Math.cos(a) * r * 1.15, 35 + Math.sin(a) * r * .85); } add('pond', -4.5, 31.5, 4.5, 38.5, .3);
  for (const x of [-108, -98, -28, -12, 12, 28, 52, 68, 92, 108]) for (const z of [-62.8, -7.2, 7.2, 62.8]) if (!(z === -7.2 && x < -45) && !(z === 62.8 && x > 45 && x < 115)) T(x, z);
  for (const x of [-104, -56, -24, 24, 56, 104]) for (const z of [-62.6, 6.6, 76.4]) add('lamp', x - .12, z - .12, x + .12, z + .12, 6); }
/* filling the town up: more buildings, parked cars and everything that stands on a pavement. f = which way a building faces (0 = +z, 1 = +x, 2 = -z, 3 = -x) */
const PROP = { bench: [1.8, .6, .8], bin: [.5, .5, 1], hydrant: [.36, .36, .8], post: [.5, .5, 1.2], meter: [.16, .16, 1.3], planter: [1.7, .6, .9], sign: [.14, .14, 2.8], stop: [3.8, 1.3, 2.6], cafe: [1.5, 1.5, .8], kiosk: [2.6, 2, 2.7], dump: [2, 1.2, 1.4], board: [.8, .6, 1.1], bike: [2, .6, 1.1], stall: [3.2, 1.6, 2.6], slide: [1.6, 4, 2.6], swing: [4, 1.6, 2.5], gazebo: [.3, .3, 3.2], tower: [3.4, 3.4, 15], crates: [1.7, 1.1, 1.5], drum: [.62, .62, .95], vend: [1.05, .8, 1.95], tvs: [1.6, .7, 1.7], hotdog: [2.1, 1.1, 2.5], noodle: [4.4, 1.5, 2.8], pole: [.3, .3, 9.2], pillar: [.55, .55, 9], scooter: [.6, 1.7, 1.1], car: [1.9, 4.3, 1.5] };
const prop = (k, x, z, r = 0, o) => { const [w, d, h] = PROP[k], t = r % 2; return add('prop', x - (t ? d : w) / 2, z - (t ? w : d) / 2, x + (t ? d : w) / 2, z + (t ? w : d) / 2, h, { k, r, ...o }); };
{ let n = 91; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, H = (x, z, w, d, h, f, shop, o) => add('house', x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, { tone: rnd() * 6 | 0, shop: shop || 0, f, ...o });
  H(-101.5, -19, 17, 14, 9.5, 0, 1); H(-80, 17.5, 25, 11, 10.5, 2, 1); H(-103.5, 45, 13, 13, 6.5, 3); H(-56.5, 45, 13, 13, 6.5, 1); H(-103.5, 29.5, 12, 8, 5.5, 3); H(-56.5, 29.5, 12, 8, 5.5, 1);
  H(55.5, 14.5, 14, 11, 9, 2, 1); H(72, 14.5, 15.5, 11, 12, 2, 1); H(88.5, 14.5, 14, 11, 8, 2, 1); H(104.5, 14.5, 14, 11, 10, 2, 1); H(54.5, 31, 11, 13, 6.2, 3); H(54, 45.5, 11, 11, 5.8, 3); H(105.5, 31, 12, 13, 6.4, 1); H(105.5, 46.5, 12, 11, 6, 1); H(-34 + 63.8, -19.5, 5, 9, 6.5, 0, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) if (Math.abs(i - 4) !== 5) H(s * 142.5, -80 + i * 20, 13, i % 2 ? 15 : 17, 6 + (i * 5 + (s > 0 ? 2 : 0)) % 7, s > 0 ? 3 : 1, i % 3 === 1 ? 1 : 0); // both ends of town
  for (const s of [-1, 1]) for (let i = -3; i < 4; i++) H((i + .5) * 34 - (i === -1 ? -1 : i === 0 ? 1 : 0) * 6, s * 92.5, i === -1 || i === 0 ? 20 : 11, 13, 7 + (i * i + (s > 0 ? 3 : 0)) % 6, s > 0 ? 2 : 0, i === -1 || i === 0 ? 1 : 0);
  const free = (x0, z0, x1, z1) => !SOLID.some(s => x1 > s.x0 && x0 < s.x1 && z1 > s.z0 && z0 < s.z1);
  // places that stay open: the way into the diner, its car park, your own street and the supermarket
  const KEEP = [[-91, -31, -47, 5.2], [-94, 53, -45, 76], [46, 46.5, 116, 76], [-46, -9, -34, 9], [70, 22, 90, 48]], open = (x0, z0, x1, z1) => !KEEP.some(k => x1 > k[0] && x0 < k[2] && z1 > k[1] && z0 < k[3]), nearRoad = (v, L, m) => L.some(q => Math.abs(v - q) < m);
  const put = (k, x, z, r, o) => { const [w, d] = PROP[k], a = (r % 2 ? d : w) / 2 + .1, b = (r % 2 ? w : d) / 2 + .1; if (open(x - a, z - b, x + a, z + b) && free(x - a, z - b, x + a, z + b)) return prop(k, x, z, r, o); };
  // the raised railway stands along the street between the park and the shops
  for (let z = -82; z < 83; z += 12.6) if (!nearRoad(z, HR, 8.6)) for (const s of [-1, 1]) put('pillar', 40 + s * 5.75, z, 0);
  // cars at the kerb, on both sides of the streets
  for (const z of HR) for (const s of [-1, 1]) for (let x = -112; x < 113; x += 6.2) if (!nearRoad(x, VR, 20) && rnd() < (z ? .42 : .55)) put('car', x + rnd(), z + s * 5.1, s < 0 ? 3 : 1, { c: rnd() * 9 | 0, e: rnd() < .3 });
  for (const x of VR) for (const s of [-1, 1]) for (let z = -58; z < 59; z += 6.2) if (!nearRoad(z, HR, 19) && Math.abs(x + s * 4) < 124 && rnd() < .4) put('car', x + s * 5.1, z + rnd(), s < 0 ? 2 : 0, { c: rnd() * 9 | 0, e: rnd() < .3 });
  // the pavement: something every few metres, by the kerb
  const LINE = ['meter', 'bin', 'meter', 'hydrant', 'bench', 'meter', 'planter', 'post', 'meter', 'sign', 'bike', 'planter', 'meter', 'bench']; let q = 0;
  for (const z of HR) for (const s of [-1, 1]) for (let x = -110; x < 111; x += 4.7) if (!nearRoad(x, VR, 10)) { const k = LINE[q++ % LINE.length]; if (rnd() < (z ? .6 : .92)) put(k, x, z + s * 5.62, s > 0 ? 2 : 0); }
  for (const x of VR) for (const s of [-1, 1]) for (let z = -58; z < 59; z += 5.6) if (!nearRoad(z, HR, 10) && Math.abs(x + s * 5) < 126) { const k = LINE[q++ % LINE.length]; if (rnd() < .6) put(k, x + s * 5.62, z, s > 0 ? 3 : 1); }
  for (const [x, z, r] of [[-22, 5.95, 2], [30, -6, 0], [100, 5.95, 2], [-102, -6, 0], [20, -64.1, 2], [-20, 64, 0]]) put('stop', x, z, r);
  // outside the shops: tables, boards and plants
  for (const s of SOLID.filter(s => s.kind === 'house' && s.shop && Math.abs(s.z0) < 60 && Math.abs(s.x0) < 126)) { const f = s.f === undefined ? (s.z0 > 0 ? 2 : 0) : s.f; if (f % 2) continue; const z = f ? s.z0 - 1.5 : s.z1 + 1.5, w = s.x1 - s.x0; if (rnd() < .55) for (let x = s.x0 + 2; x < s.x1 - 1.5; x += 3.1) { if (Math.abs(x - (s.x0 + s.x1) / 2) > 1.9) put('cafe', x, z, 0); } else { put('board', s.x0 + w / 2 + 2, z + .3, f); put('planter', s.x0 + 1.6, f ? s.z0 - .6 : s.z1 + .6, 0); put('planter', s.x1 - 1.6, f ? s.z0 - .6 : s.z1 + .6, 0); } }
  // behind the houses: fences between the gardens, sheds and bins
  for (const [x, z0, z1] of [[-93.5, -45, -28.5], [-68, -44.5, -29]]) add('fence', x - .06, z0, x + .06, z1, 1.5); for (const [x, z, r] of [[-22, -30, 0], [4, -30, 0], [60, -29.5, 0], [84, -29.6, 0], [-101, -28, 0], [-92.5, 27, 1], [98.2, 24, 1], [62.4, 24, 1]]) put('dump', x, z, r);
  // the park
  for (const [x, z, r] of [[-22, 44, 0], [-25, 26, 1], [24, 27, 3], [24, 44, 3], [-13, 52, 0], [13, 53, 0]]) put('bench', x, z, r); put('slide', 21, 51, 0); put('swing', 27, 56, 0); put('kiosk', -6.2, 11.6, 2); put('stall', 6.5, 11.4, 2, { c: 1 }); put('stall', 11, 11.4, 2, { c: 2 }); put('stall', 15.5, 11.4, 2, { c: 0 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('gazebo', -20 + a * 2.3, 54 + b * 2.3, 0);
  put('tower', 105, -30, 0); // the water tower
  // the back alleys: narrow houses between the shops and the gardens, and what people leave there
  for (const [x0, x1, h] of [[-27, -14, 8.5], [-10.5, 4, 11.5], [8, 26, 7.5], [51, 66, 11], [70, 87, 8.5], [91, 101.5, 13]]) add('annex', x0, -40, x1, -32.3, h, { tone: rnd() * 6 | 0 });
  for (const [k, x, z, r, o] of [['noodle', -4, -31.4, 0], ['noodle', 78, -31.4, 0], ['vend', -13.2, -26.6, 2], ['vend', -25, -41, 2], ['vend', 12, -31.7, 0], ['vend', 55, -31.7, 0], ['vend', 89.8, -45.4, 0], ['tvs', -18.500, -31.8, 0], ['tvs', 23, -40.5, 2], ['tvs', 62, -31.8, 0], ['tvs', 96, -40.5, 2], ['crates', -26, -31.600, 0], ['crates', 9.5, -31.600, 0], ['crates', 1.5, -40.700, 2], ['crates', 65, -40.700, 2], ['crates', 84, -31.6, 0], ['crates', 72, -40.700, 2], ['drum', -11.3, -27, 0], ['drum', 4.6, -40.6, 0], ['drum', 5.3, -40.700, 0], ['drum', 69.4, -32, 0], ['drum', 87.6, -39.5, 0], ['drum', 20, -31.8, 0], ['scooter', 14.8, -31.4, 0], ['scooter', -21.6, -31.3, 0], ['scooter', 74, -31.3, 0], ['scooter', -8, -41.1, 2], ['scooter', 93, -31.3, 0]]) put(k, x, z, r, o);
  // carts on the pavement, and poles for the wires
  for (const [x, z, r] of [[56.5, -6.1, 0], [87, 6.1, 2], [8.5, -6.1, 0], [-55, 6.1, 2]]) for (const d of [0, 1.6, -1.6, 3.2, -3.2]) if (put('hotdog', x + d, z, r)) break;
  for (const [a, e] of [[-111, -49], [-31, 31], [49, 111]]) for (const s of [-1, 1]) for (let x = a; x <= e; x += 12.4) { if (s < 0 && a < -100 && x > -94) continue; for (const d of [0, .8, -.8, 1.6, -1.6, 2.4]) if (put('pole', x + d, s * 7.05, 0, { row: a * 10 + s })) break; }
  for (const [x, z, c, e] of [[-60.5, -23.5, 2, 0], [-54.5, -23.5, 5, 1], [67.5, 53.5, 3, 0], [70.5, 53.5, 6, 1]]) prop('car', x, z, 2, { c, e }); // guests' cars in the car parks
}
const HOME_DOOR = { x: -80, z: 53.6 }, CARS0 = { diner: [-60, -21, Math.PI], home: [-86, 58, Math.PI / 2] };

/* ---------- a new game ---------- */
const SEATS = []; [-87, -85, -83, -81].forEach(x => SEATS.push({ x, z: -17, face: Math.PI, px: x, pz: -18, stool: 1 }));
const TABLES = [[-87.1, 0], [-83.7, 'table2'], [-76.3, 'table3'], [-72.9, 'table4']]; TABLES.forEach(([x, up]) => { for (const s of [-1, 1]) SEATS.push({ x: x + s * .95, z: -12.7, face: s < 0 ? Math.PI / 2 : -Math.PI / 2, px: x + s * .3, pz: -12.7, up }); });
const STATIONS = [{ kind: 'grill', x: -85.4 }, { kind: 'grill', x: -83.6, up: 'grill2' }, { kind: 'fryer', x: -81.7 }, { kind: 'fryer', x: -80.1, up: 'fryer2' }, { kind: 'oven', x: -78.3, up: 'oven' }, { kind: 'prep', x: -76.2 }].map(s => ({ ...s, z: -25.2 })).concat([{ kind: 'coffee', x: -88, z: -19.6 }, { kind: 'soda', x: -88, z: -20.9 }]);
const KNAME = { grill: 'grill', fryer: 'fryer', oven: 'oven', prep: 'prep board', coffee: 'coffee machine', soda: 'soda fountain' };
const PASS = { x: -79, z: -18, n: 8 }, SPOTS = { fridge: { x: -88, z: -25.1 }, pantry: { x: -88.2, z: -23 }, board: { x: -73.6, z: -25.6 }, sign: { x: -78.2, z: -10.3 }, bin: { x: -74.4, z: -25.2 } };
for (const s of STATIONS) if (!s.up) s.x < -87.5 ? add('unit', s.x - .55, s.z - .5, s.x + .5, s.z + .5, .95) : add('unit', s.x - .8, s.z - .5, s.x + .8, s.z + .5, .95); else add('unit', s.x - .75, s.z - .5, s.x + .75, s.z + .5, .95, { up: s.up });
add('unit', -88.6, -25.65, -87.4, -24.6, 2); add('unit', -88.65, -23.9, -87.8, -22.1, 1.8); TABLES.forEach(([x, up]) => add('table', x - .5, -13.2, x + .5, -12.2, .75, { up: up || 0 }));

const newState = name => ({ v: 1, name: String(name || 'Corner Plate').slice(0, 22), day: 1, min: DAY0, cash: 300, star: 2, served: 0, lost: 0, best: 0, open: false, stock: { coffee: 12, soda: 12, bread: 10, buns: 8, eggs: 12, cheese: 10, patty: 8, potato: 12 }, menu: ['coffee', 'soda', 'eggs', 'cheese', 'burger', 'fries'], ups: [], furn: [], home: 0, energy: 80, cart: {}, trunk: [], hints: 0, log: { in: 0, tips: 0, food: 0, other: 0, served: 0, lost: 0, stars: [] }, car: CARS0.home.slice(), history: [] });

/* ---------- the running game ---------- */
class Sim {
  constructor(save) {
    this.s = save || newState(); this.p = { x: 0, z: HOMEZ, yaw: 0, in: null, hands: [] }; const c = this.s.car; this.car = { x: c[0], z: c[1], h: c[2], v: 0, st: 0 };
    this.guests = []; this.st = STATIONS.map(s => ({ ...s, job: null, pick: 0 })); this.pass = []; this.dirty = {}; this.staff = []; this.ev = []; this.next = 6; this.t = 0; this.id = 1; this.asleep = false; this.over = null; this.traffic = TRAFFIC.map((r, i) => ({ r, d: i * 57 % r.len, v: 0, wait: 0, x: 0, z: 0, h: 0, tone: i })); this.homeWalls(); this.toBed(); this.hire(); for (const c of this.traffic) place(c, 0);
  }
  has(u) { return !u || this.s.ups.includes(u); }
  say(t, k = 'say') { this.ev.push({ k, t }); }
  fx(k, x, z, o) { this.ev.push({ k: 'fx', fx: k, x, z, ...o }); }
  // home
  homeWalls() {
    const H = HOMES[this.s.home], w = H.w / 2, d = H.d / 2, Z = HOMEZ, F = this.homeFurn(), W = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 }); this.rooms = [W(-w - .3, Z - d - .3, w + .3, Z - d), W(-w - .3, Z + d, w + .3, Z + d + .3), W(-w - .3, Z - d, -w, Z + d), W(w, Z - d, w + .3, Z + d)].concat(F.filter(f => f.solid).map(f => W(f.x - f.w / 2, f.z - f.d / 2, f.x + f.w / 2, f.z + f.d / 2)));
  }
  homeFurn() { // everything standing in the flat: [what, middle, size]
    const S = this.s, H = HOMES[S.home], w = H.w / 2, d = H.d / 2, Z = HOMEZ, L = [], has = k => S.furn.includes(k), put = (k, x, z, sx, sz, solid = 1, o) => L.push({ k, x, z, w: sx, d: sz, solid, ...o });
    const bed = has('bed3') ? 'bed3' : has('bed2') ? 'bed2' : has('bed1') ? 'bed1' : 'bed0', bw = bed === 'bed0' || bed === 'bed1' ? 1.2 : 1.8; put(bed, -w + bw / 2 + .1, Z - d + 1.15, bw, 2.1);
    put('kitchen', -w + .35, Z + d - 1.7, .7, 2.6); put('board', w - .1, Z + d - 1.5, .1, .9, 0); if (has('rug')) put('rug', w - 1.9, Z - .3, 2.2, 2.6, 0); if (has('sofa')) put('sofa', w - 3 - (S.home > 1 ? .6 : 0), Z - .3, .85, 1.9); if (has('tv')) put('tv', w - .3, Z - .3, .45, 1.6);
    if (has('plant')) put('plant', w - .4, Z + d - .4, .5, .5); if (has('lamp')) put('lamp', w - 3 - (S.home > 1 ? .6 : 0), Z - 1.7, .4, .4); if (has('art')) put('art', S.home ? .4 : 1.2, Z - d + .05, 1.3, .1, 0); if (has('books')) put('books', w - 1, Z - d + .2, 1.7, .4); if (has('desk')) put('desk', S.home > 1 ? w - 3.4 : 1.2, Z - d + .4, 1.4, .7); if (has('dining')) put('dining', S.home > 1 ? -w + 3.4 : -w + 2.4, Z + d - 1.6, 1, 1.4);
    if (has('record')) put('record', w - .4, Z + 1.6, .6, .9); if (has('fish')) put('fish', -w + .3, Z + .3, .5, 1.5); if (has('piano')) put('piano', .6, Z + 2, 1.6, 1.5); if (has('scope')) put('scope', 2.6, Z - d + .8, .7, .7); return L;
  }
  get comfort() { return Math.round([0, 10, 22, 38][this.s.home] + this.s.furn.reduce((a, k) => a + FURN[k].comfort, 0)); }
  toBed() { const H = HOMES[this.s.home]; Object.assign(this.p, { x: 0, z: HOMEZ + H.d / 2 - 1.2, yaw: Math.PI, in: null }); }
  get where() { const p = this.p; return p.z > 200 ? 'home' : inside(DINER, p) ? 'diner' : inside(SHOP, p) ? 'shop' : 'town'; }
  solids() { return this.p.z > 200 ? this.rooms : SOLID; }
  // stock
  get cap() { return this.has('store') ? 72 : 36; }
  get trunkCap() { return this.has('van') ? 24 : 12; }
  get handCap() { const h = this.p.hands[0]; return h && h.k === 'box' ? (this.has('trolley') ? 4 : 2) : (this.has('tray') ? 4 : 2); }
  want(dish) { let n = 0; for (const g of this.guests) if (g.items) for (const i of g.items) if (i.dish === dish && !i.got) n++; return n; }
  made(dish) { let n = 0; for (const s of this.st) if (s.job && s.job.dish === dish && s.job.state !== 'burnt') n++; for (const h of this.p.hands) if (h.dish === dish) n++; for (const h of this.pass) if (h.dish === dish) n++; for (const w of this.staff) for (const h of w.hands) if (h.dish === dish) n++; return n; }
  need(dish) { return Math.max(0, this.want(dish) - this.made(dish)); }
  free(item) { let n = this.s.stock[item] || 0; for (const d of this.s.menu) { const u = DISH[d].use[item]; if (u) n -= u * this.need(d); } return n; }
  offer(dish) { const D = DISH[dish]; return this.st.some(s => s.kind === D.at && this.has(s.up)) && Object.entries(D.use).every(([k, n]) => this.free(k) >= n); }
  price(id) { const h = Math.sin(this.s.day * 12.9898 + id.length * 78.233 + id.charCodeAt(0) * 3.7) * 43758.5453, f = h - Math.floor(h); return Math.max(1, Math.round(ITEMS[id].price * (f < .12 ? .6 : .85 + f * .3))); }
  deal(id) { return this.price(id) < ITEMS[id].price * .7; }
  cartSum() { let n = 0, c = 0; for (const [k, q] of Object.entries(this.s.cart)) { n += q; c += q * this.price(k); } return { n, c }; }
  /* ---------- everything you can point at ---------- */
  things() {
    const L = [], S = this.s, p = this.p, w = this.where, put = (id, x, z, y, text, act, alt, o) => L.push({ id, x, z, y, text, act, alt, ...o });
    if (p.in) return L;
    if (w === 'home') {
      const H = HOMES[S.home], F = this.homeFurn(); put('door', 0, HOMEZ + H.d / 2, 1.2, 'Go out', () => this.leaveHome()); const b = F[0]; put('bed', b.x, b.z, .5, S.min >= 1080 || S.min < 300 ? 'Sleep until morning' : 'Too early to sleep. Come back after 18:00', () => this.sleep(), null, { r: 3.2 });
      const c = F.find(f => f.k === 'board'); put('home', c.x, c.z, 1.4, 'Home catalogue: furniture and bigger homes', () => this.ev.push({ k: 'open', menu: 'home' })); return L;
    }
    const car = this.car, bx = car.x - Math.sin(car.h) * 2.3, bz = car.z - Math.cos(car.h) * 2.3, box = p.hands.length && p.hands[0].k === 'box', plate = p.hands.length && p.hands[0].k === 'plate';
    put('car', car.x, car.z, .9, plate ? 'Put the plates down first' : box ? 'Put the boxes in the trunk first' : 'Drive', () => { if (p.hands.length) return this.say('Your hands are full.'); p.in = 'car'; this.fx('door', p.x, p.z); }, null, { r: 3.4 });
    if (S.trunk.length || box) put('trunk', bx, bz, .8, box ? 'Put back in the trunk' : 'Take boxes out of the trunk (' + S.trunk.length + ' left)', () => this.boot(), null, { r: 2.6 });
    if (w === 'town') { put('flat', HOME_DOOR.x, HOME_DOOR.z, 1.2, 'Go up to your ' + HOMES[S.home].name.toLowerCase(), () => this.goHome()); }
    if (hyp(p.x + 80, p.z + 18) < 22) this.dinerThings(put, box, plate);
    if (w === 'shop') {
      for (const q of SHELVES) { const I = ITEMS[q.id], n = S.cart[q.id] || 0; put('shelf-' + q.id, q.x, q.z, 1.2, I.name + ', ' + I.n + ' portions, $' + this.price(q.id) + (this.deal(q.id) ? ', on offer today' : '') + (n ? '. In your basket: ' + n : ''), () => { S.cart[q.id] = n + 1; this.fx('pick', q.x, q.z); }, n ? () => { if (n > 1) S.cart[q.id] = n - 1; else delete S.cart[q.id]; this.fx('pick', q.x, q.z); } : null, { r: 2.4, altText: 'Put one back', item: q.id }); }
      const c = this.cartSum(); put('till', 73.5, 42.5, 1.1, c.n ? 'Pay $' + c.c + ' for ' + c.n + (c.n === 1 ? ' box' : ' boxes') : 'Your basket is empty', () => this.pay(), null, { r: 3 });
    }
    return L;
  }
  dinerThings(put, box, plate) {
    const S = this.s, p = this.p, cap = this.cap;
    put('sign', SPOTS.sign.x, SPOTS.sign.z, 1.5, S.open ? 'Close the diner' : 'Open the diner', () => this.flip(!S.open)); put('office', SPOTS.board.x, SPOTS.board.z, 1.5, 'Office board: upgrades, recipes, staff', () => this.ev.push({ k: 'open', menu: 'diner' }));
    for (const [k, cold, name] of [['fridge', 1, 'fridge'], ['pantry', 0, 'pantry']]) { const m = box ? p.hands.filter(h => !!ITEMS[h.item].cold === !!cold) : []; put(k, SPOTS[k].x, SPOTS[k].z, 1.2, m.length ? 'Put away ' + [...new Set(m.map(h => ITEMS[h.item].name.toLowerCase()))].join(', ') : box ? 'This goes in the ' + (cold ? 'pantry' : 'fridge') : 'Look in the ' + name, () => { if (!box) return this.ev.push({ k: 'open', menu: 'stock' }); let n = 0; p.hands = p.hands.filter(h => { if (!m.includes(h)) return true; const I = ITEMS[h.item], have = S.stock[h.item] || 0; if (have + I.n > cap + I.n - 1 || have >= cap) return true; S.stock[h.item] = have + I.n; n++; return false; }); if (n) this.fx('pick', p.x, p.z); else if (m.length) this.say('No more room for that.'); else this.say('That belongs in the ' + (cold ? 'pantry' : 'fridge') + '.'); }, null, { r: 2.8 }); }
    if (plate) put('bin', SPOTS.bin.x, SPOTS.bin.z, .6, 'Throw the plates away', () => { p.hands = []; this.fx('pick', p.x, p.z); });
    this.st.forEach((s, i) => { if (!this.has(s.up)) return; const j = s.job, L = this.forStation(s.kind), d = this.choice(s), a = j ? j.state === 'burnt' ? 'Scrape off the burnt ' + DISH[j.dish].name.toLowerCase() : j.state === 'done' ? 'Take the ' + DISH[j.dish].name.toLowerCase() : 'Cooking: ' + DISH[j.dish].name.toLowerCase() : d ? 'Make ' + DISH[d].name.toLowerCase() + (this.need(d) ? ' (' + this.need(d) + ' ordered)' : ' (nobody ordered it yet)') : 'Nothing on the menu for the ' + KNAME[s.kind];
      put('st' + i, s.x, s.z, 1.1, a, () => this.station(s), !j && L.length > 1 ? () => { s.pick = (L.indexOf(d) + 1) % L.length; s.fixed = L[s.pick]; } : null, { altText: 'Make something else', dish: j ? j.dish : d }); });
    if (plate && this.pass.length < PASS.n || this.pass.length) put('pass', PASS.x, PASS.z, 1.1, plate ? 'Leave the plates on the pass' : 'Take plates from the pass (' + this.pass.length + ')', () => { if (plate) while (p.hands.length && this.pass.length < PASS.n) this.pass.push(p.hands.shift()); else if (!box) while (this.pass.length && p.hands.length < this.handCap) p.hands.push(this.pass.shift()); this.fx('plate', PASS.x, PASS.z); });
    SEATS.forEach((q, i) => { if (!this.has(q.up)) return; const g = this.guests.find(g => g.seat === i && g.state !== 'in' && g.state !== 'out'); if (g) { const t = g.state === 'wait' ? 'Take the order' : g.state === 'food' ? (g.items.some(o => !o.got && p.hands.some(h => h.dish === o.dish)) ? 'Serve ' : 'Waiting for ') + g.items.filter(o => !o.got).map(o => DISH[o.dish].name.toLowerCase()).join(' and ') : 'Eating'; put('g' + g.id, q.x, q.z, 1.1, t, () => this.guest(g), null, { r: 2.7, guest: g.id }); } else if (this.dirty[i]) put('d' + i, q.px, q.pz, .9, 'Clear the plates', () => this.wipe(i), null, { r: 2.7 }); });
  }
  focus() { // the thing in front of you
    const p = this.p; if (p.in) return null; let best = null, bs = 1e9; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), eye = 1.6, py = p.pitch || 0; for (const t of this.things()) { const dx = t.x - p.x, dz = t.z - p.z, d = hyp(dx, dz); if (d > (t.r || 2.3)) continue; const a = d < .5 ? .3 : Math.abs(wrap(Math.atan2(dx, dz) - p.yaw)); if (a > .75) continue; const v = Math.abs(Math.atan2(t.y - eye, Math.max(.6, d)) - py), q = a + v * .35 + d * .1 + (t.id === 'car' ? .3 : 0); if (q < bs) { bs = q; best = t; } } return best;
  }
  use(id, alt) { const t = id ? this.things().find(t => t.id === id) : this.focus(); if (!t) return false; const f = alt ? t.alt : t.act; if (!f) return false; f(); return true; }
  /* ---------- the diner ---------- */
  flip(on) { this.s.open = on; this.fx('sign', SPOTS.sign.x, SPOTS.sign.z); this.say(on ? 'The diner is open.' : 'The diner is closed. Guests inside can finish.'); if (on) this.next = Math.min(this.next, 3); }
  forStation(kind) { return this.s.menu.filter(d => DISH[d].at === kind); }
  choice(s) { const L = this.forStation(s.kind); if (s.fixed && L.includes(s.fixed)) return s.fixed; for (const g of this.guests) if (g.items) for (const i of g.items) if (!i.got && DISH[i.dish].at === s.kind && this.need(i.dish)) return i.dish; return L[0] || null; }
  start(s, d) { const D = DISH[d], S = this.s; for (const [k, n] of Object.entries(D.use)) if ((S.stock[k] || 0) < n) return ITEMS[k].name; for (const [k, n] of Object.entries(D.use)) S.stock[k] -= n; s.job = { dish: d, t: 0, T: D.t, state: 'cook' }; s.fixed = null; this.fx('cook', s.x, s.z, { kind: s.kind }); return null; }
  station(s) {
    const p = this.p, j = s.job; if (j) { if (j.state === 'burnt') { s.job = null; this.fx('pick', s.x, s.z); return; } if (j.state === 'cook') return; if (p.hands.length && p.hands[0].k === 'box') return this.say('Put the boxes away first.'); if (p.hands.length >= (this.has('tray') ? 4 : 2)) return this.say('Your hands are full.'); p.hands.push({ k: 'plate', dish: j.dish, age: j.t - j.T }); s.job = null; this.fx('plate', s.x, s.z); return; }
    const d = this.choice(s); if (!d) return; const no = this.start(s, d); if (no) this.say('You are out of ' + no.toLowerCase() + '.', 'bad');
  }
  guest(g, who) { // take the order, or serve. who = the waiter
    const h = who ? who.hands : this.p.hands; if (g.state === 'wait') { this.order(g); return true; } if (g.state !== 'food') return false; let n = 0; for (const o of g.items) { if (o.got) continue; const i = h.findIndex(q => q.dish === o.dish); if (i < 0) continue; o.got = true; h.splice(i, 1); n++; } if (!n) { if (!who) this.say(this.p.hands.length ? 'That is not what they ordered.' : 'They are waiting for ' + g.items.filter(o => !o.got).map(o => DISH[o.dish].name.toLowerCase()).join(' and ') + '.'); return false; }
    this.fx('plate', g.x, g.z); g.pat = Math.min(g.max, g.pat + 12); if (g.items.every(o => o.got)) { g.state = 'eat'; g.t = 0; g.eat = 9 + g.items.length * 3; } return true;
  }
  order(g) {
    const O = this.s.menu.filter(d => this.offer(d)), M = O.filter(d => !DISH[d].drink), D = O.filter(d => DISH[d].drink), h = this.s.min / 60, W = d => (d === 'eggs' || d === 'pancakes') ? h < 11 ? 4 : .7 : d === 'coffee' ? h < 12 ? 3 : 1 : d === 'steak' ? h > 16 ? 2 : .4 : 1.3, pick = L => { let r = Math.random() * L.reduce((a, d) => a + W(d), 0); return L.find(d => (r -= W(d)) <= 0) || L[0]; };
    if (!O.length) { this.say('A guest left. There was nothing left to order.', 'bad'); return this.leave(g, 1); } g.items = []; const add = L => { if (L.length) { const d = pick(L); if (this.offer(d)) g.items.push({ dish: d }); } }; if (M.length && (Math.random() < .88 || !D.length)) { add(M); if (Math.random() < .45) add(D.length && Math.random() < .65 ? D : M.filter(d => d !== g.items[0].dish)); } else add(D); if (!g.items.length) add(O); if (!g.items.length) return this.leave(g, 1); g.state = 'food'; g.pat = g.max = this.patience(95 + g.items.length * 15); this.fx('order', g.x, g.z);
  }
  patience(n) { return n * (this.has('juke') ? 1.2 : 1); }
  rate(g, r) { const S = this.s; r = clamp(r + (this.has('floor') ? .5 : 0), 1, 5); S.log.stars.push(r); S.star = clamp(S.star + (r - S.star) * .012, 1, 5); g.stars = r; }
  leave(g, stars) { if (stars) { this.s.lost++; this.s.log.lost++; this.rate(g, stars); this.fx('sad', g.x, g.z); } g.state = 'out'; g.path = this.route(g, { x: -80, z: -8.4 }).concat([{ x: g.far, z: -6.3 }]); }
  payup(g) { const S = this.s, f = clamp(g.pat / g.max, 0, 1), sum = g.items.reduce((a, o) => a + DISH[o.dish].price, 0), tip = Math.round(sum * clamp(f, 0, 1) * (.3 + this.comfort * .0015) * (S.energy < 25 ? .6 : 1)); S.cash += sum + tip; S.log.in += sum; S.log.tips += tip; S.served++; S.log.served++; this.rate(g, 1.6 + 3.4 * Math.min(1, f * 1.45)); this.fx('cash', g.x, g.z, { n: sum + tip, stars: g.stars }); this.dirty[g.seat] = 1; this.leave(g); }
  wipe(i) { delete this.dirty[i]; this.fx('wipe', SEATS[i].px, SEATS[i].pz); }
  arrive() {
    const L = SEATS.map((q, i) => i).filter(i => this.has(SEATS[i].up) && !this.dirty[i] && !this.guests.some(g => g.seat === i && g.state !== 'out')); if (!L.length) return; const i = L[Math.random() * L.length | 0], s = Math.random() < .5 ? -1 : 1, g = { id: this.id++, seat: i, x: -80 + s * 17, z: -6.3, h: 0, far: -80 - s * 30, state: 'in', pat: 1, max: 1, tone: Math.random() * 1e6 | 0, t: 0, walk: 0 }; g.path = [{ x: -80, z: -6.3 }, ...this.route({ x: -80, z: -8.6 }, SEATS[i])]; this.guests.push(g);
  }
  crowd() { const h = this.s.min / 60, bell = (m, w) => Math.exp(-((h - m) ** 2) / w), rush = .35 + bell(8.5, 2.2) + 1.1 * bell(12.7, 2) + 1.15 * bell(18.7, 3), seats = SEATS.filter(q => this.has(q.up)).length; return rush * (.35 + this.s.star * .24) * (this.has('neon') ? 1.25 : 1) * (.55 + seats * .075); } // about 1 on a quiet hour
  hire() { for (const k of ['waiter', 'cook']) if (this.has(k) && !this.staff.some(w => w.k === k)) this.staff.push({ k, x: k === 'cook' ? -82 : -75, z: k === 'cook' ? -22 : -15.5, h: 0, hands: [], path: [], job: null, walk: 0 }); }
  work(w, dt) { // one thing at a time: walk there, then do it
    if (w.path.length) { step1(w, dt, 2.7); return; } w.walk = 0; if (w.wait > 0) { w.wait -= dt; return; } if (w.job) { const j = w.job; w.job = null; if (!j.ok || j.ok()) { j.do(); w.wait = .35; } return; }
    const go = (x, z, act, ok) => { w.path = this.route(w, { x, z }); w.job = { do: act, ok }; }, seat = g => SEATS[g.seat], by = q => q.stool ? [q.x + .1, q.z + 1] : [q.x, q.z - 1.2];
    if (w.k === 'waiter') {
      const mine = w.hands.length && this.guests.find(g => g.state === 'food' && g.items.some(o => !o.got && w.hands.some(h => h.dish === o.dish))); if (mine) return go(...by(seat(mine)), () => this.guest(mine, w), () => mine.state === 'food'); if (w.hands.length) return go(PASS.x + 1.4, -16.7, () => { while (w.hands.length && this.pass.length < PASS.n) this.pass.push(w.hands.shift()); w.hands = []; });
      if (this.pass.some(h => this.guests.some(g => g.state === 'food' && g.items.some(o => !o.got && o.dish === h.dish)))) return go(PASS.x, -16.7, () => { const left = {}; for (const g of this.guests) if (g.state === 'food') for (const o of g.items) if (!o.got) left[o.dish] = (left[o.dish] || 0) + 1; for (let i = 0; i < this.pass.length && w.hands.length < 3;) { const d = this.pass[i].dish; if (left[d] > 0) { left[d]--; w.hands.push(this.pass.splice(i, 1)[0]); } else i++; } });
      const g = this.guests.filter(g => g.state === 'wait').sort((a, b) => a.pat - b.pat)[0]; if (g) return go(...by(seat(g)), () => this.guest(g, w), () => g.state === 'wait'); const d = Object.keys(this.dirty)[0]; if (d !== undefined) return go(...by(SEATS[d]), () => this.wipe(+d), () => this.dirty[d]); if (hyp(w.x + 75, w.z + 15.5) > 1) go(-75, -15.5, () => {});
    } else {
      const at = s => s.x < -87.5 ? [s.x + 1, s.z] : [s.x, s.z + 1.1]; if (w.hands.length) return go(PASS.x, -19.2, () => { while (w.hands.length && this.pass.length < PASS.n) this.pass.push(w.hands.shift()); });
      const done = this.st.find(s => s.job && s.job.state !== 'cook' && this.has(s.up)); if (done && (this.pass.length < PASS.n || done.job.state === 'burnt')) return go(...at(done), () => { if (done.job.state === 'done') w.hands.push({ k: 'plate', dish: done.job.dish, age: 0 }); done.job = null; }, () => done.job && done.job.state !== 'cook');
      for (const g of this.guests) if (g.state === 'food') for (const o of g.items) if (!o.got && this.need(o.dish)) { const s = this.st.find(s => !s.job && this.has(s.up) && s.kind === DISH[o.dish].at); if (s) return go(...at(s), () => this.start(s, o.dish), () => !s.job && this.need(o.dish) > 0); } if (hyp(w.x + 82, w.z + 22) > 1) go(-82, -22, () => {});
    }
  }
  route(a, b) { return path(a, b, u => this.has(u)); }
  /* ---------- shopping, home ---------- */
  boot() { const S = this.s, p = this.p, box = p.hands.length && p.hands[0].k === 'box'; if (box) { while (p.hands.length && S.trunk.length < this.trunkCap) S.trunk.push(p.hands.pop().item); } else { if (p.hands.length) return this.say('Put the plates down first.'); const n = this.has('trolley') ? 4 : 2; S.trunk.sort((a, b) => (ITEMS[a].cold || 0) - (ITEMS[b].cold || 0)); while (S.trunk.length && p.hands.length < n) p.hands.push({ k: 'box', item: S.trunk.pop() }); } this.fx('door', p.x, p.z); }
  pay() {
    const S = this.s, c = this.cartSum(), car = this.car; if (!c.n) return this.say('Take what you need from the shelves first.'); if (hyp(car.x - 80, car.z - 54) > 34) return this.say('Bring your car to the parking lot first, so the boxes can go in the trunk.', 'bad'); const room = this.trunkCap - S.trunk.length; if (c.n > room) return this.say('The trunk only has room for ' + room + (room === 1 ? ' box.' : ' boxes.'), 'bad'); if (S.cash + 100 < c.c) return this.say('You cannot pay for that. The shop lets you owe up to $100.', 'bad');
    S.cash -= c.c; S.log.food += c.c; for (const [k, q] of Object.entries(S.cart)) for (let i = 0; i < q; i++) S.trunk.push(k); S.cart = {}; this.fx('cash', 73.5, 42.5, { n: -c.c }); this.say('Paid $' + c.c + '. The boxes are in your trunk.');
  }
  goHome() { if (this.p.hands.length) return this.say('Your hands are full.'); this.toBed(); this.p.yaw = Math.PI; this.fx('door', this.p.x, this.p.z); this.ev.push({ k: 'home' }); }
  leaveHome() { Object.assign(this.p, { x: -80, z: 54.8, yaw: 0 }); this.fx('door', -80, 54); }
  sleep(out) {
    const S = this.s; if (!out && S.min < 1080 && S.min >= 300) return this.say('Too early to sleep. Come back after 18:00.'); const L = S.log, rent = HOMES[S.home].rent, wages = S.ups.reduce((a, k) => a + (UPS[k].wage || 0), 0), upkeep = 25, avg = L.stars.length ? L.stars.reduce((a, b) => a + b, 0) / L.stars.length : 0, sum = { day: S.day, in: L.in, tips: L.tips, food: L.food, other: L.other, rent, wages, upkeep, served: L.served, lost: L.lost, avg, star: S.star, out: !!out }; sum.net = L.in + L.tips - L.food - L.other - rent - wages - upkeep;
    S.cash -= rent + wages + upkeep; S.history.push({ d: S.day, net: sum.net, served: L.served, star: +S.star.toFixed(2) }); if (S.history.length > 60) S.history.shift(); S.best = Math.max(S.best, sum.net); sum.cash = S.cash; S.energy = clamp((out ? 25 : 52) + this.comfort * .55, 0, 100); S.day++; S.min = out ? 480 : DAY0; S.open = false; S.log = { in: 0, tips: 0, food: 0, other: 0, served: 0, lost: 0, stars: [] };
    this.guests = []; this.dirty = {}; this.pass = []; this.p.hands = []; for (const s of this.st) s.job = null; for (const w of this.staff) Object.assign(w, { hands: [], path: [], job: null }); if (out) { [this.car.x, this.car.z, this.car.h] = CARS0.home; this.car.v = 0; } this.toBed(); this.p.in = null; if (S.cash < 0 && !this.larder()) { const g = Math.min(150, 60 - S.cash); S.cash += g; sum.gift = g; } sum.cash = S.cash; this.ev.push({ k: 'night', sum }); this.save();
  }
  larder() { return Object.values(this.s.stock).reduce((a, b) => a + b, 0) + this.s.trunk.reduce((a, k) => a + ITEMS[k].n, 0) > 15; }
  why(kind, id) { // why you can't buy it, or null
    const S = this.s, U = kind === 'up' ? UPS[id] : kind === 'dish' ? DISH[id] : kind === 'furn' ? FURN[id] : HOMES[id]; if (kind === 'home') { if (id <= S.home) return 'Yours'; if (id > S.home + 1) return 'Get the ' + HOMES[id - 1].name.toLowerCase() + ' first'; if (S.served < U.served) return 'Serve ' + U.served + ' guests (' + S.served + ' so far)'; }
    if (kind === 'up' ? S.ups.includes(id) : kind === 'dish' ? S.menu.includes(id) : kind === 'furn' && S.furn.includes(id)) return 'Yours'; if (U.need && !(kind === 'up' ? S.ups : S.furn).includes(U.need)) return 'Needs: ' + (kind === 'up' ? UPS : FURN)[U.need].name.toLowerCase(); if (kind === 'furn' && S.home < U.home) return 'Needs a bigger home: ' + HOMES[U.home].name.toLowerCase(); if ((U.star || 0) > S.star + 1e-6) return 'Needs ' + U.star.toFixed(1) + ' stars'; if (kind === 'dish' && U.at === 'oven' && !this.has('oven')) return 'Needs an oven'; if (S.cash < U.cost) return 'You need $' + (U.cost - S.cash) + ' more'; return null;
  }
  buy(kind, id) { const no = this.why(kind, id); if (no) return no; const S = this.s, U = kind === 'up' ? UPS[id] : kind === 'dish' ? DISH[id] : kind === 'furn' ? FURN[id] : HOMES[id]; S.cash -= U.cost; S.log.other += U.cost; if (kind === 'up') { S.ups.push(id); this.hire(); PATHS.clear(); if (this.where === 'diner') this.unstick(); } else if (kind === 'dish') S.menu.push(id); else { if (kind === 'furn') S.furn.push(id); else S.home = id; this.homeWalls(); if (this.where === 'home') { if (kind === 'home') this.toBed(); else this.unstick(); } } this.fx('cash', this.p.x, this.p.z, { n: -U.cost }); this.ev.push({ k: 'built', kind, id }); this.save(); return null; }
  unstick() { const p = this.p, L = this.solids().filter(s => this.has(s.up)); for (let r = 0; r < 4; r += .25) for (let a = 0; a < 6.28; a += .5) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (!L.some(s => x > s.x0 - .34 && x < s.x1 + .34 && z > s.z0 - .34 && z < s.z1 + .34)) { p.x = x; p.z = z; return; } } }
  save() { this.s.car = [this.car.x, this.car.z, this.car.h]; this.ev.push({ k: 'save' }); }
  /* ---------- time ---------- */
  step(dt, inp = {}) {
    const S = this.s, p = this.p; this.t += dt; S.min += dt / STORY; if (S.min >= 1440 + 120) { this.say('You could not keep your eyes open.', 'bad'); this.sleep(true); return; } S.energy = Math.max(0, S.energy - dt / STORY / 1440 * 85);
    if (S.open && S.min >= 1380) { this.flip(false); this.say('It is 23:00. The diner closes.'); } if (p.in) this.drive(dt, inp); else { this.coast(dt); this.walk(dt, inp); } this.cars(dt);
    if (S.open) { this.next -= dt * this.crowd(); if (this.next <= 0) { this.arrive(); this.next = 9 + Math.random() * 9; } }
    for (const s of this.st) { const j = s.job; if (!j) continue; j.t += dt; if (j.state === 'cook' && j.t >= j.T) { j.state = 'done'; this.fx('ding', s.x, s.z); } else if (j.state === 'done' && ['grill', 'fryer', 'oven'].includes(s.kind) && j.t > j.T + 16 * (this.has('timer') ? 2 : 1)) { j.state = 'burnt'; this.fx('burnt', s.x, s.z); this.say('Burnt: ' + DISH[j.dish].name.toLowerCase() + '.', 'bad'); } }
    for (const g of this.guests) { if (g.path && g.path.length) { step1(g, dt, 2); if (!g.path.length) { if (g.state === 'out') g.gone = true; else { const q = SEATS[g.seat]; g.x = q.x; g.z = q.z; g.h = q.face; g.state = 'wait'; g.pat = g.max = this.patience(70); g.walk = 0; this.fx('sit', g.x, g.z); } } } else if (g.state === 'wait' || g.state === 'food') { g.pat -= dt; if (g.pat <= 0) { this.say(g.state === 'wait' ? 'A guest left without ordering.' : 'A guest gave up waiting for the food.', 'bad'); this.leave(g, 1); } } else if (g.state === 'eat') { g.t += dt; if (g.t > g.eat) this.payup(g); } }
    this.guests = this.guests.filter(g => !g.gone); for (const w of this.staff) this.work(w, dt);
  }
  walk(dt, q) { const p = this.p, i = { x: q.x || 0, z: q.z || 0, run: q.run }, l = hyp(i.x, i.z); p.moving = 0; if (!l) return; const v = (i.run ? 5.4 : 3.4) * (this.s.energy < 25 ? .72 : 1) / Math.max(1, l), s = Math.sin(p.yaw), c = Math.cos(p.yaw); p.moving = v; this.slide(p, (s * i.z - c * i.x) * v * dt, (c * i.z + s * i.x) * v * dt, .32); }
  slide(p, dx, dz, r) { const L = this.solids(), hit = (x, z) => L.some(s => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.has(s.up)) || p.z < 200 && (this.inCar(x, z, r) || Math.abs(x) > EDGE || Math.abs(z) > 84 || this.traffic.some(c => hyp(c.x - x, c.z - z) < 1.7)), n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / .15); for (let k = 0; k < n; k++) { if (!hit(p.x + dx / n, p.z)) p.x += dx / n; if (!hit(p.x, p.z + dz / n)) p.z += dz / n; } }
  inCar(x, z, r) { const c = this.car, dx = x - c.x, dz = z - c.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), s = dx * Math.cos(c.h) - dz * Math.sin(c.h); return Math.abs(f) < 2.2 + r && Math.abs(s) < .95 + r; }
  coast(dt) { this.car.v = 0; }
  drive(dt, i) {
    const c = this.car, f = i.z || 0, brake = i.brake; let a = 0; if (f > 0) a = c.v < 0 ? 16 : 7.5 * (1 - c.v / 24); else if (f < 0) a = c.v > .3 ? -16 : -5 * (1 + c.v / 7); const drag = c.v * .22 + (f ? 0 : Math.sign(c.v) * Math.min(1.6, Math.abs(c.v) / dt)); c.v += (a - drag) * dt; if (brake) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 20 * dt); if (Math.abs(c.v) < .02 && !f) c.v = 0;
    c.st += clamp((i.x || 0) - c.st, -dt * 4.5, dt * 4.5); const ang = c.st * (.6 / (1 + Math.abs(c.v) * .075)), dh = -c.v * Math.tan(ang) / 2.7 * dt, ox = c.x, oz = c.z, oh = c.h; c.h = wrap(c.h + dh); const n = Math.max(1, Math.ceil(Math.abs(c.v) * dt / .2)); for (let k = 0; k < n; k++) { const x = c.x + Math.sin(c.h) * c.v * dt / n, z = c.z + Math.cos(c.h) * c.v * dt / n, h = this.hits(x, z, c.h); if (h) { const imp = Math.abs(c.v); if (imp > 3) this.fx('bump', c.x, c.z, { v: imp }); if (!this.hits(ox, oz, oh)) { c.h = oh; } c.v *= -.25; if (Math.abs(c.v) < .5) c.v = 0; break; } c.x = x; c.z = z; }
    this.p.x = c.x; this.p.z = c.z; if (i.out && Math.abs(c.v) < 1.5) this.getOut(); else if (i.out) this.say('Stop the car first.');
  }
  hits(x, z, h) { const s = Math.sin(h), c = Math.cos(h); for (const o of [-1.45, 0, 1.45]) { const a = x + s * o, b = z + c * o; if (Math.abs(a) > EDGE || Math.abs(b) > 84) return true; for (const q of SOLID) { if (!this.has(q.up)) continue; const dx = a - clamp(a, q.x0, q.x1), dz = b - clamp(b, q.z0, q.z1); if (dx * dx + dz * dz < .85) return true; } for (const t of this.traffic) if (hyp(t.x - a, t.z - b) < 1.9) return true; } return false; }
  getOut() { const c = this.car, p = this.p, s = Math.sin(c.h), k = Math.cos(c.h); c.v = 0; for (const [f, r] of [[.3, 1.6], [.3, -1.6], [-3, 0], [3, 0], [-2, 1.7], [-2, -1.7]]) { const x = c.x + s * f + k * r, z = c.z + k * f - s * r; if (SOLID.some(q => this.has(q.up) && x > q.x0 - .35 && x < q.x1 + .35 && z > q.z0 - .35 && z < q.z1 + .35)) continue; p.x = x; p.z = z; p.in = null; p.yaw = c.h; this.fx('door', x, z); this.save(); return; } this.say('No room to open the door here.'); }
  cars(dt) { const P = this.p, me = this.car; for (const c of this.traffic) { const s = Math.sin(c.h), k = Math.cos(c.h); let stop = 0; const see = (x, z, r) => { const dx = x - c.x, dz = z - c.z, f = dx * s + dz * k, q = Math.abs(dx * k - dz * s); return f > 0 && f < 9 && q < r; }; if (see(me.x, me.z, 2.3) || !P.in && P.z < 200 && see(P.x, P.z, 1.6)) stop = 1; else for (const o of this.traffic) if (o !== c && see(o.x, o.z, 2)) { stop = 2; break; } if (stop === 2) { c.wait += dt; if (c.wait > 4) stop = 0; } else c.wait = Math.max(0, c.wait - dt * .7); c.v = stop ? Math.max(0, c.v - 14 * dt) : Math.min(9, c.v + 4 * dt); place(c, c.v * dt); } }
}
const inside = (b, p) => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
function step1(a, dt, v) { let m = v * dt; while (a.path.length && m > 0) { const q = a.path[0], dx = q.x - a.x, dz = q.z - a.z, d = hyp(dx, dz); if (d > .01) a.h += wrap(Math.atan2(dx, dz) - a.h) * Math.min(1, dt * 10); if (d <= m) { a.x = q.x; a.z = q.z; m -= d; a.path.shift(); } else { a.x += dx / d * m; a.z += dz / d * m; m = 0; } } a.walk = (a.walk || 0) + v * dt; }
/* finding a way through the diner, on a half-metre grid */
const PATHS = new Map(), NX = 36, NZ = 34, gx = i => DINER.x0 + .25 + i * .5, gz = j => -25.75 + j * .5;
function path(a, b, has) {
  let g = PATHS.get('grid'); if (!g) { g = new Uint8Array(NX * NZ); const L = SOLID.filter(s => has(s.up) && s.x1 > DINER.x0 && s.x0 < DINER.x1 && s.z1 > DINER.z0 && s.z0 < -8); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (L.some(s => gx(i) > s.x0 - .22 && gx(i) < s.x1 + .22 && gz(j) > s.z0 - .22 && gz(j) < s.z1 + .22)) g[j * NX + i] = 1; PATHS.set('grid', g); }
  const near = p => { let k = -1, m = 1e9; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (!g[j * NX + i]) { const d = hyp(gx(i) - p.x, gz(j) - p.z); if (d < m) { m = d; k = j * NX + i; } } return k; }, s = near(a), t = near(b), from = new Int32Array(NX * NZ).fill(-2), Q = [s]; from[s] = -1;
  for (let h = 0; h < Q.length && from[t] === -2; h++) { const c = Q[h], i = c % NX, j = c / NX | 0; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = i + x, v = j + z; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const n = v * NX + u; if (g[n] || from[n] !== -2 || x && z && (g[j * NX + u] || g[v * NX + i])) continue; from[n] = c; Q.push(n); } }
  const R = [{ x: b.x, z: b.z }]; if (from[t] === -2) return R; for (let c = t; c >= 0 && c !== s; c = from[c]) R.unshift({ x: gx(c % NX), z: gz(c / NX | 0) }); return R;
}
/* other cars go round the blocks, on the right */
const TRAFFIC = [[0, 1, 0, 1], [1, 2, 0, 1], [2, 3, 0, 1], [0, 1, 1, 2], [1, 2, 1, 2], [0, 3, 0, 2], [0, 3, 0, 2], [1, 3, 0, 1]].map(([a, b, c, d]) => { const x0 = VR[a] + 2.4, x1 = VR[b] - 2.4, z0 = HR[c] + 2.4, z1 = HR[d] - 2.4, q = 3; return { x0, x1, z0, z1, q, w: x1 - x0 - 2 * q, h: z1 - z0 - 2 * q, arc: q * Math.PI / 2, get len() { return 2 * (this.w + this.h) + 4 * this.arc; } }; });
function place(c, m) { const r = c.r; c.d = (c.d + m) % r.len; let d = c.d; const { x0, x1, z0, z1, q, w, h, arc } = r, L = [[w, k => [x0 + q + k, z0, Math.PI / 2]], [arc, k => { const a = k / q; return [x1 - q + Math.sin(a) * q, z0 + q - Math.cos(a) * q, Math.PI / 2 - a]; }], [h, k => [x1, z0 + q + k, 0]], [arc, k => { const a = k / q; return [x1 - q + Math.cos(a) * q, z1 - q + Math.sin(a) * q, -a]; }], [w, k => [x1 - q - k, z1, -Math.PI / 2]], [arc, k => { const a = k / q; return [x0 + q - Math.sin(a) * q, z1 - q + Math.cos(a) * q, -Math.PI / 2 - a]; }], [h, k => [x0, z1 - q - k, Math.PI]], [arc, k => { const a = k / q; return [x0 + q - Math.cos(a) * q, z0 + q - Math.sin(a) * q, Math.PI - a]; }]]; for (const [n, f] of L) { if (d <= n) { [c.x, c.z, c.h] = f(d); return; } d -= n; } }
function load(t) { // a save from the browser, checked
  let o; try { o = JSON.parse(t); } catch (e) { return null; } if (!o || o.v !== 1) return null; const n = newState(o.name), num = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d; for (const [k, a, b] of [['day', 1, 1e5], ['min', 0, 1559], ['cash', -1e6, 1e9], ['star', 1, 5], ['served', 0, 1e9], ['lost', 0, 1e9], ['best', -1e9, 1e9], ['energy', 0, 100], ['hints', 0, 99], ['home', 0, HOMES.length - 1]]) n[k] = num(o[k], n[k], a, b); n.home |= 0;
  const list = (v, T) => Array.isArray(v) ? [...new Set(v)].filter(k => Object.prototype.hasOwnProperty.call(T, k)) : null; n.menu = list(o.menu, DISH) || n.menu; n.ups = list(o.ups, UPS) || []; n.furn = list(o.furn, FURN) || []; if (Array.isArray(o.trunk)) n.trunk = o.trunk.filter(k => Object.prototype.hasOwnProperty.call(ITEMS, k)).slice(0, 24); if (o.stock && typeof o.stock === 'object') { n.stock = {}; for (const k in ITEMS) n.stock[k] = Math.floor(num(o.stock[k], 0, 0, 999)); } if (Array.isArray(o.car) && o.car.length === 3 && o.car.every(Number.isFinite) && Math.abs(o.car[0]) < EDGE && Math.abs(o.car[1]) < 84) n.car = o.car.slice(); if (Array.isArray(o.history)) n.history = o.history.slice(-60).filter(h => h && Number.isFinite(h.net) && Number.isFinite(h.d) && Number.isFinite(h.served)); if (o.log && typeof o.log === 'object') for (const k of ['in', 'tips', 'food', 'other', 'served', 'lost']) n.log[k] = num(o.log[k], 0, 0, 1e9); if (o.log && Array.isArray(o.log.stars)) n.log.stars = o.log.stars.filter(Number.isFinite).slice(0, 2000); return n;
}
Object.assign(G, { ITEMS, DISH, UPS, HOMES, FURN, SEATS, TABLES, STATIONS, PASS, SPOTS, SOLID, SHELVES, VR, HR, RW, EDGE, DINER, SHOP, FLAT, HOMEZ, HOME_DOOR, KNAME, STORY, Sim, newState, load, clamp, wrap, inside });
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

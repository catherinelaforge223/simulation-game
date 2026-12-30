/* The menu card you get when you sit down in your own diner. The rules are in ownplace.js. */
(function () {
'use strict';
const G = window.G, { DISH, COURSE } = G, before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { $, show, close, drain, note, pic } = o; let S = null;
  function card() {
    const g = S.mine; if (!g || g.state !== 'sit' && g.state !== 'wait') return close(); const seen = new Set(), L = Object.entries(COURSE).map(([c, n]) => [n, S.s.menu.filter(d => !seen.has(d) && DISH[d].c.split(' ').includes(c) && seen.add(d))]).filter(q => q[1].length);
    show(`<div class="top"><h2>${o.esc(S.s.name)}</h2><b>${S.s.theirs ? 'You have $' + Math.floor(S.s.cash) : 'On the house'}</b></div><p>Choose up to ${G.MOSTEAT} things. ${S.s.theirs ? 'You pay when they take your order.' : 'It comes out of your own stock, and your staff make it and bring it to you.'}</p>${L.map(([n, D]) => `<h3>${n}</h3><div class="list">${D.map(d => { const on = g.pick.includes(d), can = on || S.offer(d); return `<div class="it pic"><img src="${pic(d)}" alt=""><div><b>${DISH[d].name}</b><small>${can ? (S.s.theirs ? '$' : 'Guests pay $') + S.ask(d) : 'Not today'}</small></div><button data-do="p:${d}" aria-pressed="${on}" ${can ? '' : 'disabled'}>${on ? 'Take it off' : 'Order'}</button></div>`; }).join('')}</div>`).join('')}<div class="row"><button class="go" data-do="ok" ${g.pick.length ? '' : 'disabled'}>${g.pick.length ? 'Order ' + g.pick.map(d => DISH[d].name.toLowerCase()).join(', ') : 'Nothing chosen yet'}</button><button class="alt" data-do="x">Put the menu down</button></div>`, { id: 'mymenu', on: d => { if (d === 'x') return close(); if (d === 'ok') { S.myReady(); drain(); return close(); } const no = S.myPick(d.slice(2)); if (no) note(no + '.', 'bad'); const y = $('card').scrollTop; card(); $('card').scrollTop = y; } });
  }
  return { has: k => k === 'mymenu' || old.has(k), open(s, k, id) { S = s; if (k === 'mymenu') card(); else old.open(s, k, id); } };
};
})();

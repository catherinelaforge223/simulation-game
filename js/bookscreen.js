/* The screens of the Paper Crane: all the books, the bar, and the page you are reading. The rules are in books.js. */
(function () {
'use strict';
const G = window.G, { BOOK, COOK, TALE, TREAT, PEP } = G, before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { $, show, close, drain, note, usd, esc } = o; let S = null, cur = '', pg = 0; const act = (no, again) => { if (no) note(no + '.', 'bad'); drain(); const y = $('card').scrollTop; again(); $('card').scrollTop = y; };
  function shop(id) {
    const s = S.s, row = k => { const B = BOOK[k], have = k in s.books, held = S.pile.includes(k); return `<div class="it pic bk"><img src="${G.bookPic(k)}" alt=""><div><b>${B.name}</b><small>${B.by}. ${B.does}</small></div>${have ? '<b>Yours</b>' : `<button data-do="t:${k}" aria-pressed="${held}">${held ? 'Put back' : usd(B.price)}</button>`}</div>`; }, n = S.pile.length;
    show(`<div class="top"><h2>The Paper Crane</h2><b>${usd(s.cash)}</b></div><p>Take what you like, then pay at the counter by the door. A cookbook teaches you something for the diner once you have read it to the end.</p><h3>Cooking</h3><div class="list">${COOK.map(row).join('')}</div><h3>Stories</h3><div class="list">${TALE.map(row).join('')}</div><div class="row"><button class="go" data-do="pay" ${n && s.cash >= S.bagSum() ? '' : 'disabled'}>${n ? `Pay for ${n > 1 ? n + ' books' : '1 book'}, ${usd(S.bagSum())}` : 'Nothing to pay for yet'}</button><button class="alt" data-do="x">Close</button></div>`, { id: 'bookshop', on: d => { if (d === 'x') return close(); if (d === 'pay') return act(S.payBooks(), shop); S.takeBook(d.slice(2)); act(null, shop); } });
  }
  function cafe() {
    const s = S.s, busy = s.bar || S.cup; show(`<div class="top"><h2>The Paper Crane Cafe</h2><b>${usd(s.cash)}</b></div><p>Order here and take it from the end of the bar. Then find a chair. Whatever you have does you good until you go to sleep.</p><div class="list">${Object.values(TREAT).map(T => `<div class="it"><div><b>${T.name}</b><small>${T.text} ${PEP[T.fx]}.${S.treated(T.fx) ? ' <b class="f-cheap">You have that already.</b>' : ''}</small></div><button data-do="o:${T.id}" ${busy || s.cash < T.price ? 'disabled' : ''}>${usd(T.price)}</button></div>`).join('')}</div>${busy ? `<p style="margin-top:12px">${s.bar ? `Your ${TREAT[s.bar].name.toLowerCase()} is ${S.barT > 0 ? 'being made' : 'waiting at the end of the bar'}.` : `Finish your ${TREAT[S.cup.k].name.toLowerCase()} first.`}</p>` : ''}<div class="row"><button class="${busy ? 'go' : 'alt'}" data-do="x">Close</button></div>`, { id: 'cafe', on: d => { if (d === 'x') return close(); const no = S.orderTreat(d.slice(2)); if (no) act(no, cafe); else { drain(); close(); } } });
  }
  function read() { // which one?
    const s = S.s, L = Object.keys(s.books); if (!L.length) return close(); show(`<div class="top"><h2>Your books</h2><b>Comfort +${S.bookCosy()}</b></div><div class="tiles bks">${L.map(k => { const B = BOOK[k], n = s.books[k]; return `<button data-do="r:${k}"><img src="${G.bookPic(k)}" alt="">${B.name}<small>${S.haveRead(k) ? 'Read' : n ? `Page ${n} of ${B.p.length}` : 'New'}</small></button>`; }).join('')}</div>${L.some(k => BOOK[k].cook && S.haveRead(k)) ? `<h3>What you learned</h3>${L.filter(k => BOOK[k].cook && S.haveRead(k)).map(k => `<p>${BOOK[k].does}</p>`).join('')}` : ''}<div class="row"><button class="alt" data-do="x">Close</button></div>`, { id: 'read', on: d => { if (d === 'x') return close(); cur = d.slice(2); pg = S.haveRead(cur) ? 0 : S.s.books[cur]; page(); } });
  }
  function page() {
    const B = BOOK[cur], n = B.p.length, last = pg === n - 1; show(`<div class="page"><p class="hd">${B.name}<span>${B.by}</span></p>${B.p[pg].split('\n\n').map(t => `<p>${esc(t)}</p>`).join('')}<p class="no">${pg + 1} of ${n}</p></div><div class="row"><button class="go" data-do="n">${last ? 'Finish the book' : 'Next page'}</button>${pg ? '<button data-do="b">Back</button>' : ''}<button class="alt" data-do="x">Put it away</button></div>`, { id: 'page', sm: 1, on: d => { if (d === 'x') { drain(); return close(); } if (d === 'b') { pg--; return page(); } S.turnTo(cur, pg + 1); drain(); if (last) return read(); pg++; page(); } });
  }
  const M = { bookshop: shop, cafe, read }; return { has: k => k in M || old.has(k), open(s, k, id) { S = s; if (k in M) M[k](id); else old.open(s, k, id); } };
};
})();

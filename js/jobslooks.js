/* Hard mode: the yellow arrow, the boxes, the messes, the customers and the job application. The rules are in jobs.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, hyp = Math.hypot;
function make(W) {
  const g = new T3.Group(), mat = c => new T3.MeshBasicMaterial({ color: c }), M = W.jobm = { g };
  M.arrow = new T3.Mesh(new T3.ConeGeometry(.16, .34, 4), mat('#ffcf2e')); M.arrow.rotation.x = Math.PI;
  M.box = new T3.Mesh(new T3.BoxGeometry(.5, .38, .4), mat('#b98a52')); M.mess = new T3.Mesh(new T3.CircleGeometry(.45, 9), mat('#6b4a32')); M.mess.rotation.x = -Math.PI / 2;
  g.add(M.arrow, M.box, M.mess); W.s.add(g); return M;
}
const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  clerks.call(this, S, t, who, put, p); const M = this.jobm || (S.s.hard ? make(this) : null); if (!M) return;
  const Q = S.shift, task = Q && Q.task, J = S.s.hard && Object.values(G.JOB).find(J => J.where === S.where); M.g.visible = !!(S.s.hard && (task || J)); M.box.visible = M.mess.visible = false; if (!M.g.visible) return;
  const at = task ? task.spot : J.at; M.arrow.position.set(at[0], (task && task.kind === 'clean' ? 1.2 : 2.25) + Math.sin(t * 4) * .08, at[1]); M.arrow.rotation.y = t * 2;
  if (!task) return;
  if (task.kind === 'stock' && !task.step) { M.box.visible = true; M.box.position.set(at[0], .22, at[1]); }
  if (task.kind === 'clean') { M.mess.visible = true; M.mess.position.set(at[0], .06, at[1]); M.mess.scale.setScalar(1 - task.step * .25); }
  if (task.cust) { const o = { id: task.tone, x: task.cust[0], z: task.cust[1], tone: task.tone, walk: 0, path: [], state: '' }, C = who('jobc' + task.tone, o); if (C) { C.g.position.set(o.x, 0, o.z); C.g.rotation.y = Math.atan2(p.x - o.x, p.z - o.z); C.pose(o, t, 0); C.face(t, p); } }
};
const before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { show, close, drain, esc } = o;
  function apply(S, k) {
    const J = G.JOB[k], I = S.interview(k);
    show(`<h2>${esc(J.name)}</h2>${I ? `<p>You fill in an application. The manager reads it and asks: <b>${esc(I.ask)}</b></p><div class="list">${I.answers.map(a => `<div class="it"><div>${esc(a.text)}</div><span class="pr"><button data-do="a:${a.i}">Say this</button></span></div>`).join('')}</div>` : '<p>The manager has seen you today. Come back tomorrow.</p>'}<div class="row"><button class="alt" data-do="x">Close</button></div>`, { id: 'apply', on: d => { if (d[0] === 'a') { S.apply(k, +d.slice(2)); drain(); } close(); } });
  }
  return { has: k => k === 'apply' || old.has(k), open(S, k, id) { if (k === 'apply') apply(S, id); else old.open(S, k, id); } };
};
})();

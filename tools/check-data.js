// データの整合性を確かめる: npm test
const assert = require('assert');
global.window = global;
for (const f of ['stations', 'trains', 'lines', 'map']) require(`../data/${f}.js`);
const { STATIONS: S, TRAINS: T, LINES: L, MAP: M } = window;
const parse = t => t.split(', ').map(x => x.split(' '));
for (const [k, t] of Object.entries(T)) for (const p of t.patterns) {
  let last = -1;
  for (const [id, m] of parse(p.t)) {
    assert(S[id], `${k}: 不明な駅 ${id}`);
    for (const v of m.split('/').map(Number)) { assert(v >= last, `${k}: ${id} の時間が逆転`); last = v; }
  }
}
for (const l of L) for (const [k, marks] of Object.entries(l.stops)) {
  assert.equal(marks.length, l.stations.length, `${l.id}/${k}: 停車区分の数`);
  const served = new Set(T[k].patterns.flatMap(p => parse(p.t).map(x => x[0])));
  l.stations.forEach((id, i) => assert.equal('asr'.includes(marks[i]), served.has(id), `${l.id}/${k}: ${id} の停車区分と所要時間が不一致`));
}
const drawn = new Set(M.paths.flatMap(p => parse(p.t).map(x => x[0])));
for (const id in S) { assert(drawn.has(id), `全国図にない駅 ${id}`); assert(L.some(l => l.stations.includes(id)), `路線にない駅 ${id}`); }
console.log(`OK: ${Object.keys(S).length}駅 ${L.length}路線 ${Object.keys(T).length}列車`);

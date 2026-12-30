{
const { STATIONS, TRAINS, LINES, MAP, LAND } = window;
const $ = id => document.getElementById(id);
const nameOf = id => STATIONS[id][0], kanaOf = id => STATIONS[id][1], isMajor = id => STATIONS[id][2];
const lineOf = id => LINES.find(l => l.id === id);
const linesAt = id => LINES.filter(l => l.stations.includes(id));
const MARK_WORD = { a: '全列車', s: '一部の列車', r: 'ごく一部の列車' };

/* ---------- 所要時間 ---------- */
for (const t of Object.values(TRAINS)) for (const p of t.patterns) {
  p.at = Object.fromEntries(p.t.split(', ').map((x, i) => {
    const [id, m] = x.split(' '), [arr, dep = arr] = m.split('/').map(Number);
    return [id, { i, arr, dep }];
  }));
}
const markFor = (train, id) => {
  const l = LINES.find(l => l.stops[train] && l.stations.includes(id));
  return l ? l.stops[train][l.stations.indexOf(id)] : '.';
};
// 2駅を乗り換えなしで結ぶ列車と、およその所要時間（分）
function journeys(a, b) {
  const out = [];
  for (const [key, t] of Object.entries(TRAINS)) {
    const fit = t.patterns.filter(p => p.at[a] && p.at[b]);
    if (a === b || !fit.length) continue;
    const usual = fit.filter(p => !p.rare), use = usual.length ? usual : fit;
    const mins = use.map(p => {
      const [x, y] = [p.at[a], p.at[b]].sort((m, n) => m.i - n.i);
      return y.arr - x.dep;
    });
    const marks = markFor(key, a) + markFor(key, b);
    const note = marks.includes('r') || !usual.length ? 'ごく一部の列車' : marks.includes('s') ? '一部の列車' : '';
    out.push({ key, name: t.name, color: t.color, min: Math.min(...mins), max: Math.max(...mins), note });
  }
  return out.sort((x, y) => x.min - y.min || x.max - y.max);
}
const round = m => m < 60 ? m : Math.round(m / 5) * 5;
const say = m => (m >= 60 ? Math.floor(m / 60) + '時間' : '') + (m % 60 || m < 60 ? m % 60 + '分' : '');
const span = j => { const a = round(j.min), b = round(j.max); return '約' + (a === b ? say(a) : say(a) + '〜' + say(b)); };

// 所要時間ツール。使っているあいだは、駅を押すと slot（from か to）に入る
let on = false, slot = 'from', trip = { from: null, to: null };
function showTrip() {
  const { from, to } = trip;
  $('planner').hidden = !on;
  $('tool').setAttribute('aria-pressed', on);
  document.body.classList.toggle('picking', on);
  for (const [k, word] of [['from', '出発駅'], ['to', '到着駅']]) {
    $(k).innerHTML = `<small>${word}</small>` + (trip[k] ? `<b>${nameOf(trip[k])}</b>` : '<span>駅を押してえらぶ</span>');
    $(k).setAttribute('aria-pressed', slot === k);
  }
  const js = from && to ? journeys(from, to) : [];
  $('result').innerHTML = !from || !to ? `<p>${slot === 'from' ? '出発駅' : '到着駅'}を、地図や路線の上で押してください。</p>`
    : from === to ? '<p>出発駅とちがう到着駅をえらんでください。</p>'
    : !js.length ? `<p>${nameOf(from)}から${nameOf(to)}まで、乗り換えなしで行ける新幹線はありません。</p>`
    : '<ul>' + js.map(j => `<li style="--c:${j.color}"><b>${j.name}</b><span class="time">${span(j)}</span>${j.note ? `<small>${j.note}のみ停車</small>` : ''}</li>`).join('') + '</ul><p class="tip">日中の目安です。列車や時間帯によって変わります。</p>';
  // えらんだ駅に色をつけ、もう一方の駅から乗り換えなしで行けない駅はうすくする
  const base = slot === 'to' ? from : to;
  document.querySelectorAll('.st, .row').forEach(e => {
    const id = e.dataset.id, end = on && (id === from || id === to);
    e.classList.toggle('end', end);
    e.classList.toggle('off', !!(on && base && !end && !journeys(base, id).length));
  });
}
function press(id, near) {
  if (!on) return openBox(id, near);
  trip[slot] = id;
  slot = trip.from ? 'to' : 'from';
  showTrip();
}
function useTool(v) { on = v; slot = 'from'; trip = { from: null, to: null }; showTrip(); }
$('tool').onclick = () => useTool(!on);
$('reset').onclick = () => useTool(true);
$('from').onclick = () => { slot = 'from'; showTrip(); };
$('to').onclick = () => { slot = 'to'; showTrip(); };
$('swap').onclick = () => { trip = { from: trip.to, to: trip.from }; slot = trip.from ? 'to' : 'from'; showTrip(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && on) useTool(false); });
const topSize = new ResizeObserver(() => document.documentElement.style.setProperty('--top', $('top').offsetHeight + 'px'));
topSize.observe($('top'));

/* ---------- 全国図 ---------- */
const pos = {}, dirs = {}, spots = {}; // spots: その駅を通る線の位置（並走区間では線の数だけある）
const drawn = {}; // 路線ごとの駅の座標。ほかの路線が並走するときの基準になる
const paths = MAP.paths.map(p => {
  const pts = p.t.split(', ').map(x => { const [id, at] = x.split(' '); return { id, at: at && at.split(',').map(Number) }; });
  const fixed = pts.map(s => !!s.at);
  pts.forEach((s, i) => {
    if (fixed[i]) return;
    let a = i, b = i; while (!fixed[a]) a--; while (!fixed[b]) b++;
    s.at = [0, 1].map(k => pts[a].at[k] + (pts[b].at[k] - pts[a].at[k]) * (i - a) / (b - a));
  });
  drawn[p.line] ??= pts;
  pts.forEach(s => { pos[s.id] ??= s.at; dirs[s.id] ??= p.dir; });
  return { ...p, pts };
});
// 線の進む向きに対して左へ d ずらした i 番目の点
function beside(pts, i, d) {
  const unit = (a, b) => { const x = b.at[0] - a.at[0], y = b.at[1] - a.at[1], l = Math.hypot(x, y); return [y / l, -x / l]; };
  const n1 = i ? unit(pts[i - 1], pts[i]) : unit(pts[0], pts[1]), n2 = i < pts.length - 1 ? unit(pts[i], pts[i + 1]) : n1;
  const m = [n1[0] + n2[0], n1[1] + n2[1]], k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
  return [pts[i].at[0] + m[0] * k, pts[i].at[1] + m[1] * k];
}
for (const p of paths) {
  const run = [];
  for (const [other, a, b, d] of p.shared || []) {
    const ref = drawn[other], from = ref.findIndex(s => s.id === a), to = ref.findIndex(s => s.id === b);
    for (let i = from; i <= to; i++) if (run.at(-1)?.id !== ref[i].id) run.push({ id: ref[i].id, at: beside(ref, i, d) });
  }
  for (const s of p.pts) if (run.at(-1)?.id !== s.id) run.push(s);
  run.forEach(s => (spots[s.id] ??= [pos[s.id]]).push(s.at));
  p.d = 'M' + run.map(s => s.at.map(v => v.toFixed(1)).join(' ')).join('L');
}
Object.assign(dirs, MAP.labels);
// 駅の丸。並走区間では、すべての線にまたがる長丸にする
function mark(id) {
  const [x, y] = pos[id], far = spots[id].reduce((m, s) => Math.hypot(s[0] - x, s[1] - y) > Math.hypot(m[0] - x, m[1] - y) ? s : m);
  return `M${x} ${y}L${far.map(v => v.toFixed(1)).join(' ')}`;
}

// 駅名の位置。size は図の座標での文字の大きさ
function label(id, size) {
  const d = dirs[id], half = nameOf(id).length * size / 2, [x, y] = pos[id], gap = isMajor(id) ? 13 : 9;
  if (d === 'r' || d === 'l') {
    const mx = x + (d === 'r' ? 1 : -1) * (gap + half);
    return { x: mx, y: y + size * .36, box: [mx - half, y - size * .56, mx + half, y + size * .56] };
  }
  const my = y + (d === 'd' ? 1 : -1) * (gap + half);
  return { x, y: my, box: [x - size * .56, my - half, x + size * .56, my + half] };
}
const svg = $('map');
svg.innerHTML = `<g id="world"><path class="land" d="${LAND}"/>` +
  paths.map(p => `<path class="track${p.thin ? ' thin' : ''}" style="--c:${lineOf(p.line).color}" d="${p.d}"/>`).join('') +
  Object.keys(MAP.tags).map(id => { const l = lineOf(id), w = l.name.length * 15 + 20;
    return `<g class="tag" role="link" tabindex="0" data-line="${id}" aria-label="${l.name}の停車駅を見る" style="--c:${l.color}"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="5"/><text y="5.5">${l.name}</text></g>`; }).join('') +
  Object.keys(pos).map(id => { const m = mark(id);
    return `<g class="st${isMajor(id) ? ' major' : ''}" role="button" tabindex="0" data-id="${id}" aria-label="${nameOf(id)}駅の案内"><path class="area" d="${m}"/><path class="rim" d="${m}"/><path class="dot" d="${m}"/><text text-anchor="middle"${'ud'.includes(dirs[id]) ? ' class="v"' : ''}>${nameOf(id)}</text></g>`; }).join('') + '</g>';
const world = $('world'), texts = {}, tags = {};
svg.querySelectorAll('.st').forEach(g => texts[g.dataset.id] = g.querySelector('text'));
svg.querySelectorAll('.tag').forEach(g => tags[g.dataset.line] = g);
const byRank = Object.keys(pos).sort((a, b) => isMajor(b) - isMajor(a));

// 文字の大きさを倍率に合わせ、重なる駅名は拡大するまで隠す（主要駅を優先）
function layText(k) {
  const px = 14 * k ** .4, size = k < .5 ? 10.5 / k : Math.min(18, px / k), taken = [];
  const free = b => !taken.some(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
  for (const id of byRank) {
    const s = size * (isMajor(id) ? 1.1 : 1), l = label(id, s), t = texts[id], ok = free(l.box);
    if (ok) taken.push(l.box);
    t.style.display = ok ? '' : 'none';
    t.setAttribute('x', l.x.toFixed(1)); t.setAttribute('y', l.y.toFixed(1)); t.setAttribute('font-size', s.toFixed(2));
  }
  for (const [id, [x, y]] of Object.entries(MAP.tags)) {
    const f = Math.min(1.25, size / 14), w = (lineOf(id).name.length * 15 + 20) * f / 2;
    tags[id].style.display = k >= .4 && free([x - w, y - 15 * f, x + w, y + 15 * f]) ? '' : 'none';
    tags[id].setAttribute('transform', `translate(${x} ${y}) scale(${f.toFixed(3)})`);
  }
}

/* 拡大・縮小と移動。view は倍率 k と、図の原点の画面上の位置 x, y */
const [vx, vy, vw, vh] = MAP.size, MAX = 4;
const view = { k: 0, x: 0, y: 0 };
let pad = 12, fitK = 0, laid = 0, queued = false, W = 0, H = 0;
function draw() {
  queued = false;
  world.setAttribute('transform', `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(5)})`);
  if (laid !== view.k) { laid = view.k; layText(view.k); }
  $('stage').classList.toggle('zoomed', view.k > fitK * 1.1);
  $('zoomin').disabled = view.k >= MAX - 1e-6; $('zoomout').disabled = $('zoomfit').disabled = view.k <= fitK + 1e-6;
}
function settle() { // 図が画面の外へ出ていかないようにして描く
  const hold = (at, from, len, room) => {
    const p = room - pad - (from + len) * view.k, q = pad - from * view.k;
    // 全体表示では中央に置き、拡大するほど端の先まで動かせるようにする
    const free = Math.min(1, (view.k / fitK - 1) * 3), half = Math.abs(p - q) / 2 * (p > q ? free : 1) + room * .4 * free;
    return Math.min((p + q) / 2 + half, Math.max((p + q) / 2 - half, at));
  };
  view.x = hold(view.x, vx, vw, W); view.y = hold(view.y, vy, vh, H);
  if (!queued) { queued = true; requestAnimationFrame(draw); }
}
function zoomAt(f, cx = W / 2, cy = H / 2) {
  const k = Math.min(MAX, Math.max(fitK, view.k * f)), g = k / view.k;
  view.x = cx - (cx - view.x) * g; view.y = cy - (cy - view.y) * g; view.k = k;
  settle();
}
function measure() {
  const w = svg.clientWidth, h = svg.clientHeight;
  if (!w || !h || (w === W && h === H)) return;
  const whole = !view.k || view.k <= fitK + 1e-6;
  view.x += (w - W) / 2; view.y += (h - H) / 2;
  W = w; H = h;
  pad = W < 600 ? 30 : 12; // 狭い画面では端の駅名のぶんをあける
  fitK = Math.min((W - pad * 2) / vw, (H - pad * 2) / vh);
  view.k = whole ? fitK : Math.max(fitK, view.k);
  settle();
}
const mapSize = new ResizeObserver(measure);
mapSize.observe(svg);
$('zoomin').onclick = () => zoomAt(1.5);
$('zoomout').onclick = () => zoomAt(1 / 1.5);
$('zoomfit').onclick = () => zoomAt(0);
const at = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
svg.addEventListener('wheel', e => {
  e.preventDefault();
  const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1);
  zoomAt(Math.exp(-Math.max(-240, Math.min(240, dy)) * (e.ctrlKey ? .01 : .0022)), ...at(e));
}, { passive: false });
const fingers = new Map();
let moved = false, start = [0, 0];
svg.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button) return;
  if (!fingers.size) { moved = false; start = at(e); }
  fingers.set(e.pointerId, at(e));
});
addEventListener('pointermove', e => {
  const old = fingers.get(e.pointerId);
  if (!old) return;
  const now = at(e);
  if (!moved && fingers.size === 1 && Math.hypot(now[0] - start[0], now[1] - start[1]) < 5) return;
  moved = true; svg.classList.add('drag');
  const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
  fingers.set(e.pointerId, now);
  if (other) { // 2本指: 指の間隔で拡大し、中心といっしょに動かす
    const gap = p => Math.max(20, Math.hypot(p[0] - other[0], p[1] - other[1]));
    view.x += (now[0] - old[0]) / 2; view.y += (now[1] - old[1]) / 2;
    zoomAt(gap(now) / gap(old), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
  } else { view.x += now[0] - old[0]; view.y += now[1] - old[1]; settle(); }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { fingers.delete(e.pointerId); if (!fingers.size) svg.classList.remove('drag'); });
// 押した場所にいちばん近い駅（24px以内）
function nearest(e) {
  const [px, py] = at(e); let best = null, min = 24;
  for (const id in spots) {
    const a = spots[id][0], b = spots[id].at(-1);
    for (const f of [0, .5, 1]) {
      const d = Math.hypot((a[0] + (b[0] - a[0]) * f) * view.k + view.x - px, (a[1] + (b[1] - a[1]) * f) * view.k + view.y - py);
      if (d < min) { min = d; best = id; }
    }
  }
  return best && texts[best].parentNode;
}
function pressMap(e) {
  const tag = e.target.closest('.tag'), hit = e.target.closest('.st');
  const st = tag ? null : e.type === 'click' && !e.target.closest('text') ? nearest(e) : hit;
  if (st) press(st.dataset.id, st.querySelector('.dot'));
  if (tag) location.hash = tag.dataset.line;
}
svg.addEventListener('click', e => { if (!moved) pressMap(e); });
svg.addEventListener('keydown', e => {
  const step = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
  if (step) { view.x += step[0]; view.y += step[1]; settle(); }
  else if (e.key === '+' || e.key === ';' || e.key === '=') zoomAt(1.5);
  else if (e.key === '-') zoomAt(1 / 1.5);
  else if (e.key === 'Enter' || e.key === ' ') pressMap(e);
  else return;
  e.preventDefault();
});
// キーボードで選んだ駅が画面の外なら、見える位置へ動かす
svg.addEventListener('focusin', e => {
  const id = e.target.dataset?.id;
  if (!id || !e.target.matches(':focus-visible')) return;
  const x = pos[id][0] * view.k + view.x, y = pos[id][1] * view.k + view.y;
  if (x < 40 || y < 40 || x > W - 40 || y > H - 40) { view.x += W / 2 - x; view.y += H / 2 - y; settle(); }
});

/* ---------- 路線別ビュー ---------- */
const connText = id => STATIONS[id][3].map(c => c.split(': ')[0]).join('、');
function showLine(l) {
  const keys = Object.keys(l.stops), n = l.stations.length;
  const ends = Object.fromEntries(keys.map(k => { const m = l.stops[k], on = [...m].map((c, i) => c !== '.' && l.stations[i] !== l.branch ? i : -1).filter(i => i >= 0); return [k, [on[0], on.at(-1)]]; }));
  const cell = (k, i) => {
    const m = l.stops[k][i], [a, b] = ends[k], branch = l.stations[i] === l.branch;
    // 支線の駅がはさまる行では、本線を走りつづける列車の線だけを通す
    const inside = i >= a && i <= b, cls = branch ? (inside ? '' : m === '.' ? 'none' : 'fork') : !inside ? 'none' : (i === a ? 'first ' : '') + (i === b && !(l.branch && 'asr'.includes(l.stops[k][l.stations.indexOf(l.branch)]) && l.stations[i + 1] === l.branch) ? 'last' : '');
    return `<span class="cell ${cls}" style="--c:${TRAINS[k].color}">${MARK_WORD[m] ? `<i class="mark ${m}" role="img" aria-label="${TRAINS[k].name} ${MARK_WORD[m]}が停車"></i>` : ''}</span>`;
  };
  const used = Object.values(l.stops).join('');
  $('line').style.setProperty('--n', keys.length);
  $('line').innerHTML = `<ul class="legend">
      <li><i class="mark a"></i>全列車が停車</li><li><i class="mark s"></i>一部の列車が停車</li>
      ${used.includes('r') ? '<li><i class="mark r"></i>ごく一部の列車が停車</li>' : ''}${used.includes('-') ? '<li><i class="pass"></i>通過</li>' : ''}
    </ul>
    <p class="note">太字は主要駅です。${l.through ? `灰色の区間は${l.through[1]}しています。` : ''}${l.skipNote || ''}</p>
    <div class="head"><span></span>${keys.map(k => `<span style="--c:${TRAINS[k].color}">${TRAINS[k].name}</span>`).join('')}<em>乗り換え</em></div>` +
    l.stations.map((id, i) => `<button type="button" class="row${isMajor(id) ? ' major' : ''}${i < (l.through?.[0] ?? 0) ? ' thru' : ''}" data-id="${id}">
      <span class="name"><small>${kanaOf(id)}</small><strong>${nameOf(id)}</strong></span>${keys.map(k => cell(k, i)).join('')}<span class="conn">${connText(id)}</span></button>`).join('');
}
$('line').addEventListener('click', e => { const r = e.target.closest('.row'); if (r) press(r.dataset.id, r.querySelector('.name')); });

/* ---------- 駅の案内 ---------- */
const box = $('box');
function openBox(id, near) {
  const ls = linesAt(id), own = ls.filter(l => l.stations.indexOf(id) >= (l.through?.[0] ?? 0)), list = [...own, ...ls.filter(l => !own.includes(l))];
  const conns = STATIONS[id][3].map(c => c.split(': '));
  box.innerHTML = `<header><p>${kanaOf(id)}</p><h2 id="boxname">${nameOf(id)}</h2></header>
    <button type="button" class="close" aria-label="閉じる">×</button>
    <div class="band">${own.map(l => `<i style="--c:${l.color}"></i>`).join('')}</div>
    <div class="body"><h3>新幹線</h3><div class="shin">${list.map(l => {
      const i = l.stations.indexOf(id), ts = Object.entries(l.stops).filter(([, m]) => MARK_WORD[m[i]]).map(([k, m]) => TRAINS[k].name + (m[i] === 'a' ? '' : '（一部）'));
      return ts.length ? `<a href="#${l.id}" style="--c:${l.color}"><b>${l.name}</b><span>${ts.join('・')}</span></a>` : ''; }).join('')}</div>
    <h3>乗り換えられる鉄道</h3>${conns.length ? '<dl>' + conns.map(([who, what]) => `<dt>${who}</dt><dd>${what.replace(/・(?![^（]*）)/g, '、')}</dd>`).join('') + '</dl>' : '<p>新幹線のほかに乗り換えられる鉄道はありません。</p>'}</div>`;
  box.showModal(); box.scrollTop = 0;
  const r = near.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
  const left = r.right + 14 + w < innerWidth - 12 ? r.right + 14 : r.left - 14 - w > 12 ? r.left - 14 - w : (innerWidth - w) / 2;
  box.style.left = left + 'px';
  box.style.top = Math.max(12, Math.min(innerHeight - h - 12, r.top - 60)) + 'px';
}
box.addEventListener('click', e => {
  if (e.target === box || e.target.closest('.close, a')) box.close();
});

/* ---------- 画面の切り替え ---------- */
$('tabs').innerHTML = '<a href="#national">全国図</a>' + LINES.map(l => `<a href="#${l.id}" style="--c:${l.color}"><i></i>${l.name.replace('新幹線', '')}</a>`).join('');
function route() {
  const l = lineOf(location.hash.slice(1)), id = l ? l.id : 'national';
  $('stage').classList.toggle('nat', !l);
  $('national').hidden = !!l; $('line').hidden = !l;
  document.title = l ? l.name + '｜新幹線路線図' : '新幹線路線図';
  $('title').innerHTML = l ? `<ruby>${l.name}<rt>${l.kana}しんかんせん</rt></ruby>` : '新幹線路線図';
  $('lead').textContent = l
    ? `${nameOf(l.stations[0])}から${nameOf(l.stations.at(-1))}まで、列車の種類ごとに停車駅を並べています。駅を押すと乗り換えがわかります。`
    : `全国${Object.keys(STATIONS).length}駅。駅を押すと乗り換えが、路線名を押すと列車ごとの停車駅がわかります。`;
  document.querySelectorAll('#tabs a').forEach(a => {
    const on = a.hash === '#' + id;
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (on) $('tabs').scrollLeft = a.offsetLeft - $('tabs').clientWidth / 2 + a.offsetWidth / 2;
  });
  if (l) showLine(l); else measure();
  showTrip();
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
route();
}

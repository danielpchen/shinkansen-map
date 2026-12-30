// 海岸線データ data/land.js を作る。
//   npm install && npm run land
// Natural Earth（パブリックドメイン）の海岸線を、data/map.js の駅の位置に合わせて変形する。
const fs = require('fs'), path = require('path');
const topojson = require('topojson-client');
const world = require('world-atlas/countries-10m.json');
global.window = global;
require('../data/map.js');

// 位置合わせに使う駅の実際の [経度, 緯度]
const GEO = {
  tokyo: [139.767, 35.681], omiya: [139.624, 35.906], fukushima: [140.459, 37.754], sendai: [140.882, 38.260],
  morioka: [141.136, 39.702], hachinohe: [141.431, 40.509], shinaomori: [140.693, 40.827], kikonai: [140.434, 41.677],
  shinhakodatehokuto: [140.648, 41.905], akita: [140.130, 39.717], shinjo: [140.306, 38.762], yonezawa: [140.128, 37.910],
  takasaki: [139.013, 36.323], echigoyuzawa: [138.809, 36.936], niigata: [139.062, 37.912], nagano: [138.189, 36.643],
  itoigawa: [137.861, 37.043], toyama: [137.213, 36.701], kanazawa: [136.648, 36.578], fukui: [136.224, 36.062],
  tsuruga: [136.077, 35.645], shinyokohama: [139.617, 35.507], odawara: [139.155, 35.256], shizuoka: [138.389, 34.972],
  toyohashi: [137.382, 34.763], nagoya: [136.882, 35.171], maibara: [136.290, 35.315], kyoto: [135.758, 34.985],
  shinosaka: [135.500, 34.733], okayama: [133.918, 34.666], hiroshima: [132.475, 34.398], shinshimonoseki: [130.948, 34.007],
  kokura: [130.882, 33.887], hakata: [130.421, 33.590], kumamoto: [130.689, 32.790], sendaikyushu: [130.312, 31.814],
  kagoshimachuo: [130.542, 31.584], takeoonsen: [130.023, 33.196], isahaya: [130.043, 32.851], nagasaki: [129.869, 32.752],
};
const xy = {};
for (const p of window.MAP.paths) for (const s of p.t.split(', ')) {
  const [id, at] = s.split(' ');
  if (at) xy[id] = at.split(',').map(Number);
}
// 路線から遠い場所が大きくゆがまないようにする補助点
const extra = [
  [[145.8, 43.4], [1660, 40]], [[143.2, 42.0], [1465, 150]], [[141.9, 45.5], [1365, -300]], [[141.3, 43.1], [1295, 0]],
  [[135.8, 33.45], [745, 1160]], [[133.0, 32.75], [455, 1232]], [[134.6, 33.8], [640, 1128]], [[132.0, 33.3], [345, 1180]],
  [[131.4, 31.4], [285, 1430]], [[137.3, 37.5], [785, 610]], [[140.85, 35.73], [1292, 938]], [[132.7, 35.4], [425, 935]],
  [[139.85, 34.95], [1202, 1008]], [[142.0, 39.6], [1375, 455]], [[131.0, 34.4], [240, 1040]],
];
const pts = Object.keys(GEO).map(k => [GEO[k], xy[k]]).concat(extra);
const plane = ([lon, lat]) => [(lon - 137) * 0.809, lat - 36];
const U = r2 => r2 ? r2 * Math.log(r2) : 0;
const P = pts.map(p => plane(p[0])), n = P.length;
const A = [], Bx = [], By = [];
const LAMBDA = 0.3; // 大きいほど、なめらかに変形する
for (let i = 0; i < n; i++) {
  A.push([...P.map((q, j) => U((P[i][0] - q[0]) ** 2 + (P[i][1] - q[1]) ** 2) + (i === j ? LAMBDA : 0)), 1, ...P[i]]);
  Bx.push(pts[i][1][0]); By.push(pts[i][1][1]);
}
A.push([...P.map(() => 1), 0, 0, 0], [...P.map(q => q[0]), 0, 0, 0], [...P.map(q => q[1]), 0, 0, 0]);
Bx.push(0, 0, 0); By.push(0, 0, 0);
function solve(M, b) {
  M = M.map((r, i) => [...r, b[i]]); const N = b.length;
  for (let c = 0; c < N; c++) {
    let p = c; for (let r = c; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < N; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[N] / r[i]);
}
const wx = solve(A, Bx), wy = solve(A, By);
const warp = g => {
  const q = plane(g); let x = wx[n] + wx[n + 1] * q[0] + wx[n + 2] * q[1], y = wy[n] + wy[n + 1] * q[0] + wy[n + 2] * q[1];
  P.forEach((p, i) => { const u = U((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2); x += wx[i] * u; y += wy[i] * u; });
  return [x, y];
};
const japan = topojson.feature(world, world.objects.countries).features.find(f => f.id === '392');
const d = japan.geometry.coordinates.map(poly => poly[0])
  .filter(r => r.length >= 16 && r[0][1] > 30.9)
  .map(r => { // 近すぎる点は間引く
    const out = []; for (const g of r) { const p = warp(g), l = out[out.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > 2.2) out.push(p); }
    return 'M' + out.map(p => p.map(v => Math.round(v * 10) / 10).join(' ')).join('L') + 'Z';
  }).join('');
fs.writeFileSync(path.join(__dirname, '../data/land.js'),
  '// tools/build-land.js で作った海岸線。もとのデータ: Natural Earth（パブリックドメイン）\nwindow.LAND = ' + JSON.stringify(d) + ';\n');
console.log('data/land.js', d.length, 'bytes');

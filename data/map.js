// 全国図のレイアウト（縮尺は正確ではない。位置関係と方角は実際に合わせている）
//
// size: いちばん縮小したときに画面に収める範囲 [x, y, 幅, 高さ]
// paths: 線路の折れ線。'駅id x,y' は位置を決めた駅、'駅id' だけの駅は前後の駅のあいだに等間隔で並ぶ。
//   dir: 駅名の向き（r=右, l=左, u=上に縦書き, d=下に縦書き）。駅ごとの指定は labels で上書きする。
//   shared: ほかの路線と並んで走る区間 [路線, 始まりの駅, 終わりの駅, 左へずらす量]。t の前につなぐ
window.MAP = {
  size: [4, 100, 1486, 1346],
  paths: [
    { line: 'hokkaido', dir: 'r', t: 'shinaomori 1245,315, okutsugaruimabetsu 1226,268, kikonai 1210,178, shinhakodatehokuto 1236,132' },
    { line: 'tohoku', dir: 'r', t: 'tokyo 1190,930, ueno 1185,902, omiya 1172,868, oyama 1198,838, utsunomiya, nasushiobara, shinshirakawa, koriyama, fukushima 1230,690, shiroishizao, sendai 1270,630, furukawa, kurikomakogen, ichinoseki, mizusawaesashi, kitakami, shinhanamaki, morioka 1292,440, iwatenumakunai, ninohe, hachinohe 1328,360, shichinohetowada 1290,318, shinaomori 1245,315' },
    { line: 'akita', dir: 'u', shared: [['tohoku', 'tokyo', 'morioka', 6]], t: 'morioka 1292,440, shizukuishi 1256,436, tazawako 1222,438, kakunodate 1190,450, omagari 1160,462, akita 1118,436' },
    { line: 'yamagata', dir: 'l', shared: [['tohoku', 'tokyo', 'fukushima', 12]], t: 'fukushima 1230,690, yonezawa 1168,696, takahata, akayu, kaminoyamaonsen, yamagata, tendo, sakuranbohigashine, murayama, oishida, shinjo 1188,482' },
    { line: 'joetsu', dir: 'r', shared: [['tohoku', 'tokyo', 'omiya', 18]], t: 'omiya 1172,868, kumagaya, honjowaseda, takasaki 1034,800, jomokogen 1030,774, echigoyuzawa 1020,748, urasa 1016,722, nagaoka 1000,696, tsubamesanjo 1004,670, niigata 1014,642' },
    { line: 'joetsu', dir: 'l', t: 'echigoyuzawa 1020,748, galayuzawa 1001,752', thin: true },
    { line: 'hokuriku', dir: 'u', shared: [['tohoku', 'tokyo', 'omiya', 24], ['joetsu', 'omiya', 'takasaki', 6]], t: 'takasaki 1034,800, annakaharuna 1004,803, karuizawa, sakudaira, ueda 928,790, nagano 886,768, iiyama 878,738, joetsumyoko 858,716, itoigawa 832,706, kurobeunazukionsen, toyama 772,718, shintakaoka, kanazawa 712,732, komatsu, kagaonsen, awaraonsen, fukui 660,836, echizentakefu 660,864, tsuruga 668,892' },
    { line: 'tokaido', dir: 'd', t: 'tokyo 1190,930, shinagawa 1183,958, shinyokohama 1154,984, odawara 1106,1000, atami, mishima, shinfuji, shizuoka 982,1020, kakegawa, hamamatsu, toyohashi 900,1018, mikawaanjo, nagoya 844,1000, gifuhashima 814,986, maibara 784,976, kyoto 750,988, shinosaka 716,1010' },
    { line: 'sanyo', dir: 'u', t: 'shinosaka 716,1010, shinkobe 686,1014, nishiakashi, himeji, aioi, okayama 572,1020, shinkurashiki, fukuyama, shinonomichi, mihara, higashihiroshima, hiroshima 402,1052, shiniwakuni, tokuyama, shinyamaguchi, asa, shinshimonoseki 254,1088, kokura 224,1100, hakata 184,1132' },
    { line: 'kyushu', dir: 'r', t: 'hakata 184,1132, shintosu 186,1160, kurume, chikugofunagoya, shinomuta, shintamana, kumamoto 206,1286, shinyatsushiro 202,1312, shinminamata, izumi, sendaikyushu 170,1388, kagoshimachuo 190,1420' },
    { line: 'nishikyushu', dir: 'l', t: 'takeoonsen 126,1190, ureshinoonsen, shinomura, isahaya 118,1276, nagasaki 96,1302' },
  ],
  // 路線名の札 [x, y]
  tags: {
    hokkaido: [1140, 222], tohoku: [1430, 545], akita: [1140, 352], yamagata: [1025, 520], joetsu: [925, 612],
    hokuriku: [630, 690], tokaido: [975, 1122], sanyo: [440, 940], kyushu: [350, 1340], nishikyushu: [70, 1346],
  },
  labels: {
    shinaomori: 'l', tokyo: 'r', omiya: 'r', takasaki: 'r',
    shinagawa: 'r', shinyokohama: 'r', nagano: 'l', iiyama: 'l', niigata: 'l', nagaoka: 'l', tsubamesanjo: 'l', kanazawa: 'l',
    komatsu: 'l', kagaonsen: 'l', awaraonsen: 'l', fukui: 'l', echizentakefu: 'l', tsuruga: 'l',
    annakaharuna: 'd', karuizawa: 'd', sakudaira: 'd', ueda: 'd', kyoto: 'd', shinosaka: 'd',
    akita: 'l', morioka: 'r', fukushima: 'r', galayuzawa: 'l', hakata: 'l', kokura: 'u',
  },
};

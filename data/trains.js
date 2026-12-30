// 列車データ（2026年3月14日改正の定期列車をもとにした、日中の標準的な所要時間）
//
// color: 路線別ビューの線の色
// patterns: 停車パターンごとの、始発駅からの経過分。
//   '駅id 分' または '駅id 着/発'。長く停まる駅だけ着と発を分ける。
//   rare: true のパターンは、ほかのパターンで行けない区間にだけ使う。
// 実際の列車ごとの停車駅は、lines.js の停車区分（全列車・一部・ごく一部）で表す。
window.TRAINS = {
  nozomi: { name: 'のぞみ', color: '#f2b200', patterns: [
    { t: 'tokyo 0, shinagawa 6/7, shinyokohama 17/18, nagoya 99/100, kyoto 134/136, shinosaka 150/152, shinkobe 164/165, nishiakashi 173, himeji 180/181, okayama 197/198, fukuyama 213/214, hiroshima 237/238, tokuyama 258, shinyamaguchi 268, kokura 283/284, hakata 300' } ] },
  mizuho: { name: 'みずほ', color: '#f07818', patterns: [
    { t: 'shinosaka 0, shinkobe 12, himeji 28, okayama 45/46, fukuyama 63, hiroshima 86/87, shinyamaguchi 117, kokura 132/133, hakata 148/150, kurume 165, kumamoto 185/186, sendaikyushu 217, kagoshimachuo 229' } ] },
  hikari: { name: 'ひかり', color: '#d8283c', patterns: [
    { t: 'tokyo 0, shinagawa 6/7, shinyokohama 17/18, odawara 35, mishima 45, toyohashi 82, nagoya 103/105, gifuhashima 119, maibara 132/137, kyoto 156/158, shinosaka 171' },
    { t: 'tokyo 0, shinagawa 6/7, shinyokohama 17/18, atami 37, mishima 45, shizuoka 59/64, hamamatsu 88, nagoya 118/120, kyoto 156/158, shinosaka 174/176, shinkobe 189, nishiakashi 200, himeji 213, aioi 224, okayama 239' },
    { t: 'shinosaka 0, shinkobe 13, nishiakashi 24, himeji 37, aioi 48, okayama 63/66, shinkurashiki 77, fukuyama 88, shinonomichi 97, mihara 106, higashihiroshima 119, hiroshima 130/132, shiniwakuni 147, tokuyama 160, shinyamaguchi 175, shinshimonoseki 190, kokura 199/200, hakata 216' } ] },
  sakura: { name: 'さくら', color: '#e0669a', patterns: [
    { t: 'shinosaka 0, shinkobe 13, nishiakashi 22, himeji 30, okayama 49/50, fukuyama 68/69, hiroshima 92/94, tokuyama 115, shinyamaguchi 125, shinshimonoseki 135, kokura 142/143, hakata 159/161, shintosu 174, kurume 179, chikugofunagoya 185, shinomuta 189, shintamana 194, kumamoto 199/200, shinyatsushiro 212, shinminamata 226, izumi 234, sendaikyushu 246, kagoshimachuo 257' } ] },
  kodama: { name: 'こだま', color: '#1f6fc4', patterns: [
    { t: 'tokyo 0, shinagawa 6/7, shinyokohama 17/18, odawara 38, atami 46, mishima 58, shinfuji 71, shizuoka 81/84, kakegawa 101, hamamatsu 114, toyohashi 131, mikawaanjo 148, nagoya 160/166, gifuhashima 181, maibara 193/199, kyoto 217/219, shinosaka 234' },
    { t: 'shinosaka 0, shinkobe 13, nishiakashi 24, himeji 38, aioi 50, okayama 66/73, shinkurashiki 85, fukuyama 99, shinonomichi 109, mihara 124, higashihiroshima 139, hiroshima 150/151, shiniwakuni 172, tokuyama 185, shinyamaguchi 201, asa 214, shinshimonoseki 227, kokura 236/237, hakata 254' } ] },
  tsubame: { name: 'つばめ', color: '#2d8fb8', patterns: [
    { t: 'hakata 0, shintosu 14, kurume 18, chikugofunagoya 26, shinomuta 32, shintamana 40, kumamoto 49/51, shinyatsushiro 63, shinminamata 77, izumi 85, sendaikyushu 97, kagoshimachuo 108' } ] },
  kamome: { name: 'かもめ', color: '#d13a4a', patterns: [
    { t: 'takeoonsen 0, ureshinoonsen 6/7, shinomura 15/16, isahaya 21/22, nagasaki 30' },
    { t: 'takeoonsen 0, isahaya 15/16, nagasaki 25' } ] },
  hayabusa: { name: 'はやぶさ', color: '#0a9a76', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, sendai 91/93, morioka 132/137, hachinohe 165, shinaomori 191/193, kikonai 238, shinhakodatehokuto 250' },
    { t: 'tokyo 0, ueno 6, omiya 25, sendai 91/93, morioka 132/137, iwatenumakunai 149, ninohe 162, hachinohe 174, shichinohetowada 187, shinaomori 203/205, okutsugaruimabetsu 221, kikonai 255, shinhakodatehokuto 267' },
    { rare: true, t: 'tokyo 0, ueno 6, omiya 25, sendai 91/93, furukawa 106, kurikomakogen 115, ichinoseki 125, mizusawaesashi 135, kitakami 142, shinhanamaki 150, morioka 162/164, iwatenumakunai 176, ninohe 189, hachinohe 201, shichinohetowada 214, shinaomori 229/231, okutsugaruimabetsu 247, kikonai 281, shinhakodatehokuto 293' } ] },
  hayate: { name: 'はやて', color: '#7a4fa8', patterns: [
    { t: 'morioka 0, iwatenumakunai 12, ninohe 25, hachinohe 37, shichinohetowada 50, shinaomori 66/68, okutsugaruimabetsu 84, kikonai 118, shinhakodatehokuto 130' } ] },
  komachi: { name: 'こまち', color: '#d0214f', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, sendai 91/93, morioka 132/135, shizukuishi 149, tazawako 171, kakunodate 184, omagari 196, akita 228' },
    { rare: true, t: 'tokyo 0, ueno 6, omiya 25, sendai 91/93, furukawa 106, kurikomakogen 115, ichinoseki 125, mizusawaesashi 135, kitakami 142, shinhanamaki 150, morioka 162/165, shizukuishi 179, tazawako 201, kakunodate 214, omagari 226, akita 258' } ] },
  yamabiko: { name: 'やまびこ', color: '#3a9b3f', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, oyama 42, utsunomiya 55, nasushiobara 72, shinshirakawa 85, koriyama 100, fukushima 113/114, shiroishizao 126, sendai 137' },
    { t: 'tokyo 0, ueno 6, omiya 25, utsunomiya 49/53, koriyama 81, fukushima 94/99, shiroishizao 110, sendai 123/125, furukawa 138, kurikomakogen 147, ichinoseki 158/160, mizusawaesashi 171, kitakami 179, shinhanamaki 187, morioka 198' } ] },
  tsubasa: { name: 'つばさ', color: '#e58a00', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, utsunomiya 49, koriyama 78, fukushima 91/95, yonezawa 128, takahata 135, akayu 140, kaminoyamaonsen 153, yamagata 163/165, tendo 176, sakuranbohigashine 182, murayama 187, oishida 197, shinjo 211' } ] },
  nasuno: { name: 'なすの', color: '#c9a800', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, oyama 42, utsunomiya 56, nasushiobara 74, shinshirakawa 86, koriyama 98' } ] },
  toki: { name: 'とき', color: '#d9577c', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, kumagaya 37, honjowaseda 43, takasaki 48/49, jomokogen 65, echigoyuzawa 77/78, urasa 89, nagaoka 100/101, tsubamesanjo 111, niigata 123' } ] },
  tanigawa: { name: 'たにがわ', color: '#3c8fd0', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, kumagaya 38, honjowaseda 48, takasaki 57/60, jomokogen 76, echigoyuzawa 88/90, galayuzawa 94' } ] },
  kagayaki: { name: 'かがやき', color: '#c99a2e', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, nagano 80/82, toyama 128/129, shintakaoka 137, kanazawa 148/150, komatsu 160, kagaonsen 166, awaraonsen 171, fukui 177, echizentakefu 185, tsuruga 194' } ] },
  hakutaka: { name: 'はくたか', color: '#3170b7', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, takasaki 47/48, nagano 85/87, iiyama 98, joetsumyoko 110, itoigawa 123, kurobeunazukionsen 138, toyama 150/151, shintakaoka 160, kanazawa 173/175, komatsu 187, kagaonsen 194, awaraonsen 203, fukui 211, echizentakefu 220, tsuruga 232' },
    { t: 'tokyo 0, ueno 6, omiya 25, takasaki 47/48, annakaharuna 56, karuizawa 64, sakudaira 71, ueda 79, nagano 91/93, iiyama 104, joetsumyoko 119, itoigawa 132, kurobeunazukionsen 147, toyama 160/161, shintakaoka 169, kanazawa 183/185, komatsu 197, kagaonsen 204, awaraonsen 213, fukui 221, echizentakefu 230, tsuruga 242' } ] },
  asama: { name: 'あさま', color: '#2f9e6e', patterns: [
    { t: 'tokyo 0, ueno 6, omiya 25, kumagaya 38, honjowaseda 47, takasaki 55/56, annakaharuna 65, karuizawa 77, sakudaira 85, ueda 95, nagano 107' } ] },
  tsurugi: { name: 'つるぎ', color: '#7f5bb0', patterns: [
    { t: 'toyama 0, shintakaoka 9, kanazawa 23/25, komatsu 36, kagaonsen 44, awaraonsen 52, fukui 61, echizentakefu 70, tsuruga 82' } ] },
};

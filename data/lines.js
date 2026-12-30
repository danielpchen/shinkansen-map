// 路線データ
// stations: 路線別ビューに並べる駅（直通区間を含む）
// through: ほかの新幹線の線路を走る直通区間の駅数（先頭から）と、その路線名
// stops: 列車ごとの停車区分。stations と同じ順で1文字ずつ
//   a = 全列車停車 / s = 一部の列車が停車 / r = ごく一部の列車が停車 / - = 通過 / . = 運転なし
{
const L = (id, name, kana, color, stations, stops, extra = {}) =>
  ({ id, name, kana, color, stations: stations.split(' '), stops, ...extra });

window.LINES = [
  L('hokkaido', '北海道新幹線', 'ほっかいどう', '#7fae1b',
    'shinaomori okutsugaruimabetsu kikonai shinhakodatehokuto',
    { hayabusa: 'assa', hayate: 'aaaa' }),
  L('tohoku', '東北新幹線', 'とうほく', '#0b8f55',
    'tokyo ueno omiya oyama utsunomiya nasushiobara shinshirakawa koriyama fukushima shiroishizao sendai furukawa kurikomakogen ichinoseki mizusawaesashi kitakami shinhanamaki morioka iwatenumakunai ninohe hachinohe shichinohetowada shinaomori',
    { hayabusa: 'asa-------arrrrrrassssa',
      komachi:  'asa-------arrrrrra.....',
      hayate:   '.................asaasa',
      yamabiko: 'asasssssasaaaaaaaa.....',
      tsubasa:  'asa-s--sa..............',
      nasuno:   'aaaaaaaa...............' }),
  L('akita', '秋田新幹線', 'あきた', '#c8174b',
    'tokyo ueno omiya sendai furukawa kurikomakogen ichinoseki mizusawaesashi kitakami shinhanamaki morioka shizukuishi tazawako kakunodate omagari akita',
    { komachi: 'asaarrrrrrarssaa' },
    { through: [10, '東北新幹線に直通'], skipNote: '大宮〜仙台の途中の駅はすべて通過するため、省いています。' }),
  L('yamagata', '山形新幹線', 'やまがた', '#e07b00',
    'tokyo ueno omiya oyama utsunomiya nasushiobara shinshirakawa koriyama fukushima yonezawa takahata akayu kaminoyamaonsen yamagata tendo sakuranbohigashine murayama oishida shinjo',
    { tsubasa: 'asa-s--saasssaaaaaa' },
    { through: [8, '東北新幹線に直通'] }),
  L('joetsu', '上越新幹線', 'じょうえつ', '#d4577f',
    'tokyo ueno omiya kumagaya honjowaseda takasaki jomokogen echigoyuzawa galayuzawa urasa nagaoka tsubamesanjo niigata',
    { toki: 'asarrsss-sssa', tanigawa: 'aaaaaaaas....' },
    { through: [2, '東北新幹線に直通'], branch: 'galayuzawa',
      skipNote: 'ガーラ湯沢は越後湯沢から分かれる支線の駅で、冬から春のスキーシーズンだけ営業します。' }),
  L('hokuriku', '北陸新幹線', 'ほくりく', '#6b4aa0',
    'tokyo ueno omiya kumagaya honjowaseda takasaki annakaharuna karuizawa sakudaira ueda nagano iiyama joetsumyoko itoigawa kurobeunazukionsen toyama shintakaoka kanazawa komatsu kagaonsen awaraonsen fukui echizentakefu tsuruga',
    { kagayaki: 'asa-------a----arasssasa',
      hakutaka: 'aaa--sssssasaaaaaaaaaaaa',
      asama:    'aaassasaaaa.............',
      tsurugi:  '...............aaasssasa' },
    { through: [5, '東北・上越新幹線に直通'] }),
  L('tokaido', '東海道新幹線', 'とうかいどう', '#0a5fb4',
    'tokyo shinagawa shinyokohama odawara atami mishima shinfuji shizuoka kakegawa hamamatsu toyohashi mikawaanjo nagoya gifuhashima maibara kyoto shinosaka',
    { nozomi: 'aaa---------a--aa',
      hikari: 'aaasss-s-ss-assaa',
      kodama: 'aaaaaaaaaaaaaaaaa' }),
  L('sanyo', '山陽新幹線', 'さんよう', '#1f3f8f',
    'shinosaka shinkobe nishiakashi himeji aioi okayama shinkurashiki fukuyama shinonomichi mihara higashihiroshima hiroshima shiniwakuni tokuyama shinyamaguchi asa shinshimonoseki kokura hakata',
    { nozomi: 'aars-a-s---a-ss--aa',
      mizuho: 'aa-r-a-s---a--r--aa',
      hikari: 'aasasararsrarss-saa',
      sakura: 'aars-a-a---a-ss-raa',
      kodama: 'aaaaaaaaaaaaaaaaaaa' }),
  L('kyushu', '九州新幹線', 'きゅうしゅう', '#c4162a',
    'hakata shintosu kurume chikugofunagoya shinomuta shintamana kumamoto shinyatsushiro shinminamata izumi sendaikyushu kagoshimachuo',
    { mizuho: 'a-s---a---ra', sakura: 'assrrrasssaa', tsubame: 'aaaaaaaaaaaa' }),
  L('nishikyushu', '西九州新幹線', 'にしきゅうしゅう', '#a8326e',
    'takeoonsen ureshinoonsen shinomura isahaya nagasaki',
    { kamome: 'assaa' }),
];
}

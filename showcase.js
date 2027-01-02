// Pixel Grove Showcase（使用作品一覧）
// 掲載を追加するときは、下の配列に1件オブジェクトを足すだけでサイトに反映されます。
//
// 記述例:
// {
//   title: "作品タイトル",
//   titleEn: "Project Title (optional)",
//   url: "https://example.com",
//   type: "game", // "game" | "web" | "app" | "other"
//   description: "どんなゲーム・サイトかの一言説明",
//   descriptionEn: "Short English description (optional)",
//   author: "@handle",
//   authorUrl: "https://x.com/handle",
//   styles: ["16bit"], // ["8bit", "16bit", "mono", "hi", "iso"]
//   date: "2026-12-25"
// }
window.pixelShowcase([
  {
    title: "霧境の旅人",
    titleEn: "Kiri no Tabibito",
    url: "https://customan.jp/kiri-no-tabibito/",
    type: "game",
    description: "左右の選択だけで霧の迷宮を探索する無料ブラウザRPG（公開β）。装備を集めながら1/256の星の宝やRUSH演出に挑めます。61種類の16bitドット絵（アニメーション含む）が使われています。",
    descriptionEn: "A free browser RPG (public beta) where you explore a misty labyrinth with simple left-or-right choices, collecting gear while hunting a 1/256 star treasure and RUSH mode. Features 61 animated and still 16-bit sprites from Pixel Grove.",
    author: "@cstm_ai",
    authorUrl: "https://x.com/cstm_ai",
    styles: ["16bit"],
    date: "2027-01-01"
  },
  {
    title: "Pixel Grove ガチャ",
    titleEn: "Pixel Grove Gacha",
    url: "https://wakame.dev/pixel-grove-gacha/",
    type: "game",
    description: "Pixel Groveの動くドット絵（全80種・5段階レアリティ）が当たるガチャゲーム。毎日1回10連、結果をシェアするともう1回10連引けて、図鑑コンプリートを目指せます。",
    descriptionEn: "A daily gacha game featuring 80 animated pixel sprites from Pixel Grove across 5 rarity tiers (N to UR). Pull 10 a day plus a bonus 10-pull on share to complete the collection.",
    author: "@wakame29713",
    authorUrl: "https://x.com/wakame29713",
    styles: ["16bit"],
    date: "2026-12-26"
  },
  {
    title: "くじランブル",
    titleEn: "Kuji Rumble",
    url: "https://kuji.hicage.com/",
    type: "app",
    description: "名前入力やQRコードで参加できる、かわいい8ビット風の無料抽選ツール。ドット絵キャラたちが小さな大乱闘を繰り広げて公平に当選者を決めます。",
    descriptionEn: "A cute 8-bit raffle tool you can join by entering names or scanning a QR code. Animated pixel characters battle in a tiny rumble to fairly pick the winner.",
    author: "@hicagestore",
    authorUrl: "https://x.com/hicagestore",
    styles: ["8bit"],
    date: "2026-12-25"
  },
  {
    title: "ハナシノタネガチャ",
    titleEn: "Hanashi no Tane Gacha",
    url: "https://tsukutta.app/apps/43fa1a96-17a2-462d-b7bc-df0b04b22cbc",
    type: "game",
    description: "飲み会やドライブで会話が途切れたときに、トレカのパック開封気分で「話のタネ」を引ける会話お助けアプリ。257種類の動くドット絵がカードイラストに使われています。",
    descriptionEn: "A conversation starter gacha app where you open trading-card-style packs of icebreaker prompts for parties or road trips, featuring 257 animated pixel sprites on the cards.",
    author: "@urea",
    authorUrl: "https://x.com/urea",
    styles: ["16bit"],
    date: "2026-12-23"
  }
]);

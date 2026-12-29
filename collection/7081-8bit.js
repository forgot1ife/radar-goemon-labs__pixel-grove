window.pixelBatch("7081-8bit",[
function(){
const tea_harvest_basket_girl_8bit = (() => {
  // 茶籠を背負う絣姿の茶摘み娘　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 軽快に茶を摘むリズム動作
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N * 2) * 0.45);
    const armL = f % 16 < 8 ? 0 : -1;
    const armR = f % 16 < 8 ? -1 : 0;
    const oy = 3 + bob;

    // 背中の竹籠と溢れる若葉（右後ろに見せる）
    art(14, oy + 5, [
      ".gggG.",
      "gGggGg",
      "BBBBbb",
      "BbbBbb",
      "BBBBbb",
      ".bBBb."
    ], { g: "#57b844", G: "#8ee663", B: "#d19b52", b: "#94632b" });

    // 娘の頭（白い姉さんかぶり）
    art(6, oy, [
      "..WWWWWW..",
      ".WWwwwwWW.",
      ".WWhhhhWW.",
      ".WhFFFFhW.",
      ".WFeFFeFW.",
      ".WcpFFpcW.",
      "..wFFFFw.."
    ], {
      W: "#fffdf7", w: "#c8d6e8", h: "#2e2033",
      F: "#ffd7bd", f: "#e8a88b", e: "#251728", c: "#f2798b", p: "#ffd7bd"
    });
    // 姉さんかぶりの結び目
    px(5, oy + 3, "#e8f0fa"); px(15, oy + 3, "#c8d6e8");
    // 元気な絣着物と赤い襷掛け
    art(5, oy + 7, [
      "..rKKKrr..",
      ".KKrKrKK..",
      ".KdKrrKdK.",
      ".KKrKKrKK.",
      "..KKrKKK..",
      "..RRRRRR..",
      ".KKKKKKKK.",
      ".KdKKdKKK."
    ], {
      K: "#30528f", d: "#c9e4ff", r: "#de2f3a", R: "#b82430"
    });
    // 絣の細かい白点
    px(7, oy + 8, "#d9eeff"); px(12, oy + 9, "#d9eeff");
    px(8, oy + 11, "#223b69"); px(11, oy + 11, "#223b69");

    // 軽快に動く両手と赤い手甲・袖
    px(4, oy + 9 + armL, "#3b61a6"); px(4, oy + 10 + armL, "#de2f3a");
    px(4, oy + 11 + armL, "#ffd7bd");
    px(13, oy + 9 + armR, "#3b61a6"); px(13, oy + 10 + armR, "#de2f3a");
    px(13, oy + 11 + armR, "#ffd7bd");

    // 摘み取った若葉がふわっと跳ねる
    const lf = f % 16;
    if (lf >= 2 && lf <= 7) {
      const ly = oy + 9 - Math.floor((lf - 2) * 0.7);
      dot(15, ly, "#8ee663");
    }
    if (lf >= 10 && lf <= 14) {
      const ly = oy + 10 - Math.floor((lf - 10) * 0.7);
      dot(3, ly, "#9cf070");
    }

    // 手前の茶の木・新芽の若葉（下部を安定させる）
    art(3, 17, [
      ".gLggLLgggLgg.",
      "gGGgggGGggGGgg",
      "DDDDgDDDDDgDDD"
    ], {
      L: "#94eb65", g: "#48a346", G: "#6bc953", D: "#2a6933"
    });
    // 新芽のきらめき
    if (f % 16 < 6) px(5, 16, "#b5f788");
    if ((f + 8) % 16 < 6) px(13, 16, "#b5f788");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tea_harvest_basket_girl_8bit;
},
function(){
const magnetic_dressup_bear_8bit = (() => {
  // 着せ替え磁石のくまさんボード　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function fillRect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 青い磁石ボード台紙と白い縁取り
    fillRect(3, 3, 18, 18, "#ebf4fc");
    fillRect(4, 4, 16, 16, "#3b88d4");
    fillRect(4, 4, 16, 2, "#67b2f5");
    fillRect(4, 18, 16, 2, "#2968ab");
    // 角丸
    px(3, 3, ""); px(20, 3, ""); px(3, 20, ""); px(20, 20, "");
    // 右下・左上のにぎやか飾りドット
    px(5, 5, "#8cc8ff"); px(18, 5, "#8cc8ff");

    // 中央の茶色いくま人形
    // 耳
    px(7, 6, "#8c5232"); px(8, 6, "#b8764c"); px(7, 7, "#ebd0b0");
    px(11, 6, "#b8764c"); px(12, 6, "#8c5232"); px(12, 7, "#ebd0b0");
    // 頭
    fillRect(7, 7, 6, 4, "#9e5f39");
    px(7, 7, "#b8764c"); px(12, 7, "#6e3d24");
    px(8, 8, "#251728"); px(11, 8, "#251728"); // 目
    fillRect(9, 9, 2, 2, "#ebd0b0"); // マズル
    px(9, 9, "#362229"); px(10, 9, "#362229"); // 鼻
    // 胴体と手足
    fillRect(8, 11, 4, 5, "#9e5f39");
    fillRect(9, 12, 2, 3, "#ebd0b0"); // おなか
    px(7, 12, "#8c5232"); px(6, 13, "#7a4428"); // 左手
    px(12, 12, "#8c5232"); px(13, 13, "#7a4428"); // 右手
    px(8, 16, "#7a4428"); px(8, 17, "#633520"); // 左足
    px(11, 16, "#7a4428"); px(11, 17, "#633520"); // 右足

    // 周りに並ぶ赤い服パーツ（左下に赤いスカート／シャツ、右上に赤い帽子）
    // 赤いシャツパーツ（左寄り下）
    px(4, 15, "#e0333e"); px(5, 15, "#ff6b6b"); px(6, 15, "#e0333e");
    px(5, 16, "#d92b36"); px(4, 17, "#a81e2c"); px(5, 17, "#e0333e"); px(6, 17, "#a81e2c");
    // 赤い帽子パーツ（右上）
    px(15, 6, "#ff6b6b"); px(16, 6, "#e0333e"); px(17, 6, "#a81e2c");
    px(14, 7, "#e0333e"); px(15, 7, "#e0333e"); px(16, 7, "#d92b36"); px(17, 7, "#a81e2c"); px(18, 7, "#8a1622");
    // 小さな赤いブーツパーツ（右下）
    px(16, 16, "#e0333e"); px(17, 16, "#a81e2c");
    px(15, 17, "#ff6b6b"); px(16, 17, "#e0333e"); px(17, 17, "#a81e2c");

    // 胸元へぴょこんと吸い付く赤いリボン磁石
    let rx = 15, ry = 12;
    let snapped = false;
    if (f < 10) {
      const t = f / 10;
      rx = Math.round(15 - t * 6);
      ry = Math.round(12 - Math.sin(t * Math.PI) * 2.1);
    } else if (f < 22) {
      rx = 9; ry = 12; snapped = true;
    } else if (f < 32) {
      const t = (f - 22) / 10;
      rx = Math.round(9 + t * 6);
      ry = Math.round(12 - Math.sin(t * Math.PI) * 1.4);
    }
    px(rx - 1, ry, "#ff6970");
    px(rx, ry, "#b51f2d");
    px(rx + 1, ry, "#ff6970");
    px(rx - 1, ry + 1, "#d92b36");
    px(rx + 1, ry + 1, "#a81e2c");

    // 吸着時のパチッとした白い閃光
    if (snapped && f >= 10 && f <= 14) {
      dot(rx, ry - 1, "#fff8c7");
      dot(rx + 2, ry, "#ffffff");
      dot(rx - 2, ry + 1, "#ffe680");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return magnetic_dressup_bear_8bit;
},
function(){
const collapsible_silicone_funnel_8bit = (() => {
  // 蛇腹に畳める青いシリコン漏斗　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function bar(cx, y, half, cL, cM, cD) {
    for (let dx = -half; dx <= half; dx++) {
      const col = dx < -half + 2 ? cL : dx > half - 2 ? cD : cM;
      px(cx + dx, y, col);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 蛇腹がぽこんと1段ずつ伸びてからぺたんと平たく畳まれる周期
    const wave = 0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N);
    const extA = wave > 0.2 ? 1 : 0;
    const extB = wave > 0.45 ? 1 : 0;
    const extC = wave > 0.72 ? 1 : 0;
    const extD = wave > 0.88 ? 1 : 0;
    const base = 18; // 下の注ぎ口基準位置（接地感を保つ）
    const cx = 12;

    // 細い注ぎ口（最下段）
    const spoutH = 1 + extA;
    for (let j = 0; j < spoutH; j++) {
      bar(cx, base - j, 1, "#5ec2f5", "#2b8fcc", "#1b5f8f");
    }
    // 注ぎ口先端の暗い穴ハイライト
    px(cx, base, "#144870");

    // 段々蛇腹の3層リング（1段ずつぽこんと伸びる）
    let y = base - spoutH;
    const rings = [
      { half: 3, h: 1 + extB },
      { half: 5, h: 1 + extC + (extD ? 1 : 0) },
      { half: 7, h: 1 + extB + (extD ? 1 : 0) }
    ];
    for (const r of rings) {
      // くびれ（暗い折り筋）
      bar(cx, y, r.half - 1, "#2270a6", "#1a5a8a", "#134369");
      y -= 1;
      // 膨らんだシリコン段（明るい艶）
      for (let j = 0; j < r.h; j++) {
        bar(cx, y, r.half, "#99e0ff", "#4ab2eb", "#247bb5");
        y -= 1;
      }
    }

    // 広い口縁リム＋左の吊り下げ穴タブ（幅を常に20px前後に維持して占有率安定）
    bar(cx, y, 8, "#aee6ff", "#52b8f0", "#2277b0");
    bar(cx, y - 1, 8, "#e0f6ff", "#6ec9f5", "#2c89c4");
    // 漏斗内側のくぼみグラデーション
    for (let dx = -5; dx <= 5; dx++) {
      px(cx + dx, y - 1, Math.abs(dx) < 2 ? "#144b78" : "#1f68a3");
    }
    px(cx - 1, y - 1, "#2c85c4");
    // 左の吊り穴タブ
    px(3, y - 1, "#52b8f0"); px(3, y, "#247bb5");
    px(2, y - 1, "#99e0ff"); px(2, y, "#2277b0");
    // シリコン表面を横切る小さな艶
    const gx = 5 + ((f >> 1) % 14);
    if (gx >= 6 && gx <= 17 && y >= 4) {
      px(gx, y, "#e0f6ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return collapsible_silicone_funnel_8bit;
},
function(){
const clover_crown_braid_8bit = (() => {
  // 花を編み込むシロツメクサ冠　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flower(cx, cy) {
    px(cx, cy - 1, "#fffdf7");
    px(cx - 1, cy, "#eef5ed"); px(cx, cy, "#f5dce4"); px(cx + 1, cy, "#ffffff");
    px(cx, cy + 1, "#c7d9c9");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.65);
    const cx = 11.5, cy = 12 + bob;

    // 丸く編み込んだ緑の茎とクローバーの葉の冠（中央は抜けて透明）
    for (let a = 0; a < 48; a++) {
      const th = (a / 48) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(th) * 7.2);
      const y = Math.round(cy + Math.sin(th) * 5.2);
      const col = a % 4 === 0 ? "#8fd966" : a % 2 === 0 ? "#4c9e44" : "#2d6b32";
      px(x, y, col);
      // 少し太みと編み目の立体感
      const x2 = Math.round(cx + Math.cos(th) * 6.0);
      const y2 = Math.round(cy + Math.sin(th) * 4.2);
      px(x2, y2, a % 3 === 0 ? "#245728" : "#3a8038");
    }
    // 三つ葉の飾り
    px(4, cy - 2, "#6ec454"); px(3, cy - 1, "#9ce874");
    px(19, cy + 1, "#5ab046"); px(18, cy + 3, "#2d6b32");
    px(8, cy + 6, "#8fd966"); px(15, cy + 5, "#4c9e44");
    px(11, cy - 6, "#6ec454");

    // 冠に編み込まれたシロツメクサの白い花たち
    flower(6, cy - 4);
    flower(12, cy - 5);
    flower(5, cy + 2);
    flower(10, cy + 5);
    flower(16, cy + 4);
    flower(18, cy - 1);

    // 新しい一輪が結び目へそっと寄り添う動き
    const t = 0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N);
    const fx = Math.round(18 - t * 2);
    const fy = Math.round(5 + bob + t * 3);
    px(fx + 1, fy + 1, "#5ab046");
    flower(fx, fy);
    if (t > 0.78) {
      dot(fx - 1, fy - 2, "#ffffff");
      dot(fx + 2, fy - 1, "#fff8d6");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return clover_crown_braid_8bit;
},
function(){
const archery_release_tab_8bit = (() => {
  // 指を守る革のアーチェリータブ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 弓を引くようにわずかに傾いて戻るリズム
    const pull = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.55);
    const ox = 3 + (pull > 0 ? 1 : 0);
    const oy = 5;

    // 茶色の厚革と銀の仕切りプレート、指穴ストラップ
    art(ox, oy, [
      "...LLllllDD.......",
      "..LBBbbbbBBD......",
      ".LBBSSsBBBbbDDD...",
      ".LBSSrSSBBBBbbDD..",
      "..LBSSSSSSBBBBbbD.",
      "..rLBSSrSS......D.",
      "...LBBBBBBBbDDD...",
      "...LBBBBBBBBbbDD..",
      "..LBBBBBBBBBBBbbD.",
      "..LBbbbbbbbbbbbDD.",
      "...bbbbbbbbbbbbD..",
      "....dddddddddd...."
    ], {
      L: "#d48652", B: "#a85a30", b: "#783820", D: "#4f2116", d: "#3b1710",
      l: "#bd7040", S: "#d4e0ed", s: "#ffffff", r: "#5e6c80"
    });
    // 指穴の黒いゴムストラップループを左側に描く
    px(ox + 1, oy + 4, "#2d2433"); px(ox, oy + 5, "#42374a");
    px(ox, oy + 6, "#2d2433"); px(ox + 1, oy + 7, "#42374a");
    px(ox + 2, oy + 7, "#2d2433");
    // ステッチ（縫い目）の温かな点線
    px(ox + 5, oy + 2, "#ebd0ad"); px(ox + 8, oy + 2, "#ebd0ad");
    px(ox + 6, oy + 9, "#e6c39a"); px(ox + 9, oy + 9, "#e6c39a"); px(ox + 12, oy + 9, "#e6c39a");

    // 柔らかな革と銀プレートを流れる艶ハイライト
    const shine = Math.floor((f / N) * 9);
    const sx = ox + 4 + shine;
    if (sx < ox + 15) px(sx, oy + 7, "#e8a876");
    if (f % 18 < 5) {
      px(ox + 6, oy + 3, "#ffffff");
      px(ox + 7, oy + 4, "#ebf4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return archery_release_tab_8bit;
},
function(){
const sea_kelp_air_bladders_8bit = (() => {
  // 丸い浮き袋が連なる揺れる昆布　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function bladder(bx, by) {
    px(bx, by, "#f7c948");
    px(bx + 1, by, "#d69022");
    px(bx, by + 1, "#d69022");
    px(bx + 1, by + 1, "#995c14");
    px(bx, by, "#fff2ab"); // 丸い浮き袋の艶
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI * 2 / N;

    // 根元の小さな岩（固定アンカー）
    px(9, 20, "#666e80"); px(10, 20, "#8c95a8"); px(11, 20, "#666e80");
    px(12, 20, "#4d5466"); px(13, 20, "#666e80"); px(14, 20, "#3d4352");
    px(10, 19, "#788296"); px(11, 19, "#98a1b5"); px(12, 19, "#5c6478"); px(13, 19, "#4d5466");

    // メインの長いオリーブ色の昆布葉（下から上へしなやかに波打つ）
    for (let j = 0; j < 17; j++) {
      const y = 19 - j;
      const frac = j / 16;
      const sx = Math.round(10 + Math.sin(t - frac * 3.1) * (frac * 2.4));
      px(sx, y, j % 3 === 0 ? "#7db356" : "#4b823f");
      px(sx + 1, y, "#2e592d");
      if (j >= 3 && j <= 14) px(sx + 2, y, j % 4 === 0 ? "#a4d474" : "#3a6e36");
      if (j === 16) px(sx, y, "#8dc464");
    }
    // 副枝の昆布葉（右側）
    for (let j = 0; j < 12; j++) {
      const y = 18 - j;
      const frac = j / 11;
      const sx = Math.round(14 + Math.sin(t - frac * 2.8 + 0.8) * (frac * 2.0));
      px(sx, y, "#3f7538");
      px(sx + 1, y, j % 3 === 0 ? "#8dc464" : "#274d26");
    }
    // 黄金色の丸い浮き袋（昆布と一緒に揺れる）
    const b1x = Math.round(10 + Math.sin(t - 0.5) * 0.6) - 2;
    const b2x = Math.round(11 + Math.sin(t - 1.5) * 1.1) + 2;
    const b3x = Math.round(10 + Math.sin(t - 2.3) * 1.7) - 2;
    const b4x = Math.round(14 + Math.sin(t - 1.2 + 0.8) * 1.0) + 1;
    bladder(b1x, 15);
    bladder(b2x, 10);
    bladder(b3x, 6);
    bladder(b4x, 12);

    // 潮の流れに浮かぶ小さな泡
    for (let k = 0; k < 2; k++) {
      const bt = (f + k * 18) % N;
      const by = 18 - Math.floor((bt / N) * 15);
      const bx = k === 0 ? 6 + Math.round(Math.sin(t + k) * 0.8) : 17 + Math.round(Math.cos(t) * 0.7);
      dot(bx, by, bt % 6 < 3 ? "#e6faff" : "#8ce0ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sea_kelp_air_bladders_8bit;
},
function(){
const celestite_geode_cluster_8bit = (() => {
  // 空色の天青石結晶クラスター　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 灰色の母岩のくぼみと澄んだ空色の天青石角柱結晶群
    art(3, 5, [
      "......RRW..WW.....",
      ".....RWWBbWBCb....",
      "....RWWBbWBCBbRR..",
      "...RMWBBbWCBBbMMR.",
      "..RMWWCBWWBBWCMMR.",
      ".RMMWBBWCBWWCBBMMR",
      ".RMMBBBBBBBBBBBMMR",
      ".RmmDBWBBWCBBWDmmR",
      "RmmDDDWWCBBWWDDmmR",
      "RmmDDDDDBBBBDDDmmR",
      ".RmmDDDDDDDDDDmmR.",
      "..RmmmmDDDDmmmmR..",
      "...RmmmmmmmmmmR...",
      "....RRRRRRRRRR...."
    ], {
      R: "#8d92a3", M: "#6d7182", m: "#4e5263", D: "#343747",
      W: "#e8f8ff", C: "#9dd6fa", B: "#5ca6de", b: "#3270a8"
    });
    // 角柱のシャープな稜線を際立たせる
    px(10, 5, "#ffffff"); px(11, 6, "#c2e9ff");
    px(14, 6, "#ffffff"); px(15, 7, "#9dd6fa");
    px(7, 8, "#d4f1ff"); px(12, 9, "#e8f8ff");
    px(6, 11, "#2a3142"); px(16, 11, "#2a3142");

    // 空色の結晶先端が交互にきらきらと白く光る
    const tips = [
      [10, 5], [14, 6], [8, 7], [16, 8], [11, 10], [7, 10]
    ];
    for (let i = 0; i < tips.length; i++) {
      const p = (f + i * 6) % N;
      if (p < 8) {
        const [sx, sy] = tips[i];
        dot(sx, sy, "#ffffff");
        if (p >= 2 && p <= 5) {
          dot(sx - 1, sy, "#c2ebff"); dot(sx + 1, sy, "#c2ebff");
          dot(sx, sy - 1, "#ffffff"); dot(sx, sy + 1, "#a8e0ff");
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return celestite_geode_cluster_8bit;
},
function(){
const drafting_lead_pointer_8bit = (() => {
  // 芯先を尖らせる回転式芯研器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ang = f * Math.PI * 2 / N;

    // 上部に差し込まれた細い製図芯と金属チャック
    px(11, 2, "#b8bfd1");
    px(11, 3, "#454a5e"); px(12, 3, "#262936");
    px(11, 4, "#636a82"); px(12, 4, "#262936");
    px(11, 5, "#dce6f2"); px(12, 5, "#8b99ad");

    // 深い青色の円筒形回転式芯研器本体
    art(5, 6, [
      "...SSSSSSS...",
      ".LLBBBBBBBDD.",
      "LBBbbbbbbbBDD",
      "LBBBBBBBBBBDD",
      "LBbBBBBBBBbDD",
      "LLbbbbbbbbbDD",
      "LBBbBBBBBbBDD",
      "LBBBBBBBBBBDD",
      "LBBbBBBBBbBDD",
      "LBBBBBBBBBBDD",
      "LLbbbbbbbbbDD",
      ".LBBBBBBBBDD.",
      "LLBBBBBBBBDDD",
      ".DDDDDDDDDDD."
    ], {
      S: "#b8c7d9", L: "#5c94de", B: "#2754a3", b: "#1b3c7a", D: "#142a57"
    });
    // 上部の銀リムと鉛筆粉の黒い穴
    px(10, 6, "#eaf2fa"); px(11, 6, "#1f2330"); px(12, 6, "#1f2330"); px(13, 6, "#8fa1b8");
    // くるりと回る回転蓋の溝マーク
    const rotX = Math.round(11.5 + Math.cos(ang) * 4.2);
    const back = Math.sin(ang) < 0;
    if (!back) {
      px(rotX, 8, "#dce6f2");
      px(rotX, 9, "#8fa1b8");
    } else {
      px(rotX, 7, "#3e70c2");
    }
    // 反対側の目盛り穴も周回させる
    const rotX2 = Math.round(11.5 - Math.cos(ang) * 4.2);
    if (back) {
      px(rotX2, 8, "#dce6f2");
      px(rotX2, 9, "#6d84a6");
    }
    // 底面の安定したゴムグリップ幅を少し広めに演出
    px(4, 18, "#2754a3"); px(18, 18, "#142a57");
    px(4, 19, "#142a57"); px(18, 19, "#0f1f40");

    // 芯削り口に溜まった黒い鉛筆粉のわずかな艶めき
    if (f % 18 < 6) dot(11, 7, "#d9e1f0");
    if ((f + 9) % 18 < 5) dot(13, 7, "#adb7cc");
    if (f % 12 < 4) dot(10, 5, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drafting_lead_pointer_8bit;
},
function(){
const peacock_feather_crest_8bit = (() => {
  // 孔雀の頭飾り　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (steps === 0) { px(x0, y0, c); return; }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 5本の羽冠配置
  const plumes = [
    { tx: 6, ty: 10, bx: 10, phase: 0 },
    { tx: 9, ty: 6, bx: 11, phase: 5 },
    { tx: 12, ty: 5, bx: 11, phase: 10 },
    { tx: 15, ty: 6, bx: 12, phase: 15 },
    { tx: 18, ty: 10, bx: 13, phase: 20 }
  ];

  function scene(f) {
    const t = f / N;
    const breath = Math.round(Math.sin(t * Math.PI * 2) * 0.55);
    const swayAll = Math.sin(t * Math.PI * 2) * 0.6;

    // 細軸（先に描いて先端の玉を上に重ねる）
    for (let i = 0; i < plumes.length; i++) {
      const p = plumes[i];
      const tipX = Math.round(p.tx + swayAll * (i === 2 ? 0.5 : 1));
      const tipY = Math.round(p.ty + breath);
      const midX = Math.round((p.bx + tipX) / 2 + (i - 2) * 0.25);
      const midY = Math.round((17 + tipY) / 2);
      line(p.bx, 18, midX, midY, "#1e5aa8");
      line(midX, midY, tipX, tipY, "#2f8be0");
    }

    // 頭頂の付け根の羽束と金飾り
    for (let x = 9; x <= 14; x++) px(x, 18, "#16407a");
    for (let x = 10; x <= 13; x++) px(x, 17, "#246bc2");
    for (let x = 10; x <= 13; x++) px(x, 19, "#112f59");
    px(11, 18, "#e6b83a");
    px(12, 18, "#fff09e");
    px(11, 19, "#b87c24");
    px(12, 19, "#d99d2b");

    // 扇状の玉飾り（孔雀の目模様）
    for (let i = 0; i < plumes.length; i++) {
      const p = plumes[i];
      const tx = Math.round(p.tx + swayAll * (i === 2 ? 0.5 : 1));
      const ty = Math.round(p.ty + breath);
      const pulse = Math.sin((f + p.phase) / N * Math.PI * 2);
      const bright = pulse > 0.45;

      // 玉の本体
      px(tx, ty - 1, bright ? "#70f5e8" : "#22b8a8");
      px(tx - 1, ty, "#187a99");
      px(tx, ty, "#123466");
      px(tx + 1, ty, "#2499bd");
      px(tx, ty + 1, "#1a5da6");

      // 先端の艶ときらめき
      if (bright) {
        px(tx, ty, "#fff7b8");
        px(tx - 1, ty - 1, "#b8fff8");
        if (pulse > 0.8) {
          dot(tx + (i < 2 ? -1 : 1), Math.max(3, ty - 2), "#fff9cf");
        }
      } else if (pulse > -0.1) {
        px(tx, ty, "#e8b83a");
      } else {
        px(tx, ty - 1, "#3ed9c5");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return peacock_feather_crest_8bit;
},
function(){
const polar_hydro_catamaran_8bit = (() => {
  // 調査双胴船　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const bob = Math.sin(t * Math.PI * 2) > 0.45 ? -1 : 0;
    const y0 = 5 + bob;

    // 船体とキャビン（双胴シルエット）
    art(3, y0, [
      "......www.........",
      "......wRw.........",
      ".......m..........",
      "....WWWWWWW.......",
      "...WWGGGCCWW......",
      "..WWWWWWWWWWWW....",
      "..BBBBBBBBBBBBBB..",
      ".WWbbbbbbbbbbbbWW.",
      ".bbBBssbbssBBbbBB.",
      "bbbbbbb..bbbbbbbb."
    ], {
      w: "#f2f8ff",
      R: "#d6e9f8",
      m: "#5f7a96",
      W: "#ffffff",
      G: "#1c5685",
      C: "#5cd8f5",
      B: "#2598e6",
      b: "#1864a8",
      s: "#9ee5ff"
    });

    // レーダードームの回転バー
    const phase = Math.floor(f / 3) % 8;
    const rx = 10 + Math.round(Math.cos(phase * Math.PI / 4));
    const front = Math.sin(phase * Math.PI / 4) >= -0.2;
    px(10, y0, "#ffffff");
    px(10, y0 + 1, front ? "#ff7a3d" : "#b8d9f0");
    px(rx, y0 + 1, front ? "#ffcf5c" : "#9dc7e8");
    if (phase === 0 || phase === 4) {
      px(10, y0, "#ffcf5c");
    }

    // 右側の窓の小さな光
    px(9, y0 + 4, "#c9f7ff");
    px(13, y0 + 5, "#dcebf5");

    // 穏やかな白波と小さな飛沫
    const wy = 16;
    const shift = Math.floor(f / 2) % 6;
    for (let x = 3; x <= 19; x++) {
      const w = (x + shift) % 6;
      if (w < 4) px(x, wy + (w === 1 ? 0 : 1), w === 0 ? "#ffffff" : "#80d4f7");
      else px(x, wy + 1, "#2a8fd4");
    }
    // 船首の蹴り波と左の流氷片
    const splashX = 18 + (f % 4 < 2 ? 1 : 0);
    px(splashX, wy - 1 + bob, "#ffffff");
    px(19, wy, "#d9f7ff");
    const iceX = 3 + ((f + 8) % 24 < 12 ? 0 : 1);
    px(iceX, 17, "#d9f5ff");
    px(iceX + 1, 17, "#ffffff");

    if (f % 6 < 3) dot(2, 15, "#e6fbff");
    if ((f + 3) % 8 < 3) dot(20, 14, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return polar_hydro_catamaran_8bit;
}
]);

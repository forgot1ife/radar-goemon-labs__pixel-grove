window.pixelBatch("6621-8bit",[
function(){
const vintage_sidecar_moto_8bit = (() => {
  // サイドカー付きの深緑バイク　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#4fb575", G: "#207047", g: "#12422a",
    B: "#ad6231", b: "#6e391b",
    C: "#e3ecf7", c: "#8f9cb3", L: "#fff29e",
    T: "#2e2a38", S: "#5c576b", W: "#bfe0f5"
  };

  function drawWheel(cx, cy, rot) {
    px(cx - 1, cy - 2, pal.T); px(cx, cy - 2, pal.T); px(cx + 1, cy - 2, pal.T);
    px(cx - 2, cy - 1, pal.T); px(cx + 2, cy - 1, pal.T);
    px(cx - 2, cy, pal.T);     px(cx + 2, cy, pal.T);
    px(cx - 2, cy + 1, pal.T); px(cx + 2, cy + 1, pal.T);
    px(cx - 1, cy + 2, pal.T); px(cx, cy + 2, pal.T); px(cx + 1, cy + 2, pal.T);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) px(cx + dx, cy + dy, pal.S);
    }
    px(cx, cy, pal.C);
    if (rot === 0) {
      px(cx - 1, cy, pal.C); px(cx + 1, cy, pal.C);
      px(cx, cy - 1, pal.C); px(cx, cy + 1, pal.C);
    } else {
      px(cx - 1, cy - 1, pal.C); px(cx + 1, cy + 1, pal.C);
      px(cx + 1, cy - 1, pal.C); px(cx - 1, cy + 1, pal.C);
    }
  }

  function scene(f) {
    const chug = (f % 8 === 1 || f % 8 === 2) ? -1 : 0;
    const by = 8 + chug;

    // バイク上部（ハンドル・タンク・前フォーク・ヘッドライト・茶色い荷台）
    art(5, by, [
      "........cCC...",
      ".......cHHHc..",
      ".BB...bGGGGGL.",
      ".bb..BBGGGGcL.",
      "gGGHHGGHHHHGG.",
      "gGGGGGGGGGGc..",
      "ggggggggggc...",
      ".gHHHg..gHg..."
    ], pal);

    // 側車の丸い風防と車体（手前・左寄り）
    px(9, by + 2, pal.W); px(10, by + 2, pal.C);
    px(10, by + 3, pal.W);
    // 前ライトのきらめき
    if (f % 12 < 5) px(17, by + 2, "#ffffff");

    // 回転する車輪（しっかりボディとつながった配置）
    const rot = Math.floor(f / 3) % 2;
    drawWheel(8, 17, rot);
    drawWheel(16, 17, rot);

    // 2つの車輪をつなぐ低い緑シャーシ＆銀マフラー
    for (let x = 10; x <= 14; x++) {
      px(x, 15 + chug, pal.g);
    }
    px(5, 13 + chug, pal.c);
    px(4, 13 + chug, pal.C);

    // マフラーからぽふぽふ出る白煙（左後ろ）
    for (let i = 0; i < 2; i++) {
      const p = (f + 8 + i * 24) % 48;
      if (p < 28) {
        const sx = 3 - Math.floor(p / 16);
        const sy = 11 - Math.floor(p / 4);
        if (sx >= 2 && sy >= 4) {
          dot(sx, sy, p < 12 ? "#f7fbff" : p < 20 ? "#cbd9ec" : "#97abc4");
          if (sx + 1 <= 4) dot(sx + 1, sy, "#eef5fc");
        }
      }
    }
    // ハンドル先端のきらめき
    px(14, by, "#ffffff");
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
return vintage_sidecar_moto_8bit;
},
function(){
const timber_watermill_hut_8bit = (() => {
  // 大きな水車が回る木造粉ひき小屋　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const hutPal = {
    R: "#d93d32", H: "#f5734c", r: "#9e2026",
    W: "#f2e1bc", w: "#cfb98c",
    B: "#878294", b: "#585366",
    D: "#7d4420", Y: "#ffda66"
  };

  function scene(f) {
    // 煙突と赤い瓦屋根の小屋（右）
    art(10, 6, [
      "......BBB.",
      "....R.bBb.",
      "...HRRBBB.",
      "..HHRRRRR.",
      ".HHRRRRRr.",
      "HHRRRRRRrr",
      ".WWwwwwWW.",
      ".WYYwWYYW.",
      ".WYYwWYYW.",
      ".BwwDDwwB.",
      ".BBwDDwwB.",
      ".BBwDDwBB.",
      ".bbbbbbbb."
    ], hutPal);

    // 煙突から上がる煙
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 24) % 48;
      if (p < 22) {
        const sx = 17 + Math.round(Math.sin(p * 0.25));
        const sy = 5 - Math.floor(p / 7);
        if (sy >= 3) dot(sx, sy, p < 10 ? "#eef2f7" : "#b8c0cf");
      }
    }

    // 大きな木製水車（左・内側を暗い影色で満たしてクッキリ丸く）
    const cx = 6, cy = 14;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 6.2) px(cx + dx, cy + dy, "#422114");
        else if (d2 <= 12.2) px(cx + dx, cy + dy, dy < 0 ? "#cf8440" : "#965226");
      }
    }

    // 滑らかに回転するスポークと外パドル
    const phase = (f / N) * Math.PI * 2;
    for (let s = 0; s < 4; s++) {
      const ang = phase + s * Math.PI / 2;
      px(Math.round(cx + Math.cos(ang) * 1.6), Math.round(cy + Math.sin(ang) * 1.6), "#e09a51");
      px(Math.round(cx + Math.cos(ang) * 2.5), Math.round(cy + Math.sin(ang) * 2.5), "#cf8440");
      px(Math.round(cx + Math.cos(ang) * 3.8), Math.round(cy + Math.sin(ang) * 3.8), "#6e3818");
    }
    // 中心の金具軸
    px(cx, cy, "#f2c252");

    // 下の水路と水しぶき
    for (let x = 3; x <= 10; x++) {
      const wave = ((x + Math.floor(f / 4)) % 3 === 0);
      px(x, 18, wave ? "#9cecff" : "#30aef2");
      px(x, 19, "#1c78c2");
    }
    const sp = f % 12;
    dot(3 + (sp % 2), 17 - (sp < 4 ? 1 : 0), sp < 5 ? "#ffffff" : "#80e2ff");
    dot(9 - (sp % 2), 17 - ((sp + 3) % 6 < 3 ? 1 : 0), "#c4f6ff");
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
return timber_watermill_hut_8bit;
},
function(){
const winged_bronze_greaves_8bit = (() => {
  // 羽飾り付きの青銅すね当て　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#ffdc7d", L: "#e6a345", B: "#b87028", b: "#703c17", k: "#2e1a12",
    W: "#f7fbff", w: "#c2d8f0", s: "#7f9ec4"
  };

  function scene(f) {
    // 1足の重厚な青銅ブーツ＋奥のすね当て（右向きにつま先が張り出した明確なブーツ形）
    art(8, 3, [
      ".LL.......",
      "LHLb.LL...",
      "LBBkLHLb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBb..",
      "LBBkLBBLL.",
      ".bbkLBBHHL",
      "...bLBBLLL",
      "...bLLLLLL",
      "...bbbbbbb"
    ], pal);

    // 膝ガードの立体ラインと足首ベルト
    px(12, 13, "#703c17"); px(13, 13, "#703c17"); px(14, 13, "#703c17");
    px(13, 5, "#ffea99");
    px(14, 15, "#ffe082");

    // 流れる金属光沢
    const gl = f % 24;
    if (gl < 11) {
      px(13, 5 + gl, "#fffbe0");
      px(9, 4 + gl, "#fff0b3");
    }

    // 足首に付いた上向きに広がる3枚羽の白い翼
    const flap = Math.sin((f / N) * Math.PI * 2 * 2) > 0.35 ? -1 : 0;
    art(3, 9 + flap, [
      "WWW....",
      ".wWWW..",
      "WW..WW.",
      ".wWWWw.",
      "...sWWw",
      "....sW."
    ], pal);

    // 左右を舞う軽やかな風の筋
    const w1 = f % 24;
    if (w1 < 14) {
      dot(18 + (w1 % 3), 7 + (w1 % 6), "#a6f0ff");
      if (w1 < 10) dot(17 + (w1 % 3), 8 + (w1 % 6), "#ffffff");
    }
    const w2 = (f + 12) % 24;
    if (w2 < 12) {
      dot(2 + (w2 % 2), 16 - (w2 % 4), "#a6f0ff");
      dot(19, 13 - (w2 % 4), "#e3fbff");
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
return winged_bronze_greaves_8bit;
},
function(){
const glowing_lotus_bud_8bit = (() => {
  // 朝露を宿す淡紅の蓮つぼみ　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const leafPal = {
    H: "#70e878", G: "#32ad5a", g: "#1b6e3e", s: "#24874c"
  };
  const budPal = {
    W: "#fff2f8", H: "#ffb5d0", P: "#f0689b", p: "#bd356c", d: "#7a1e47"
  };

  function scene(f) {
    // 大きな緑の蓮の葉（右に切れ込み）
    art(4, 15, [
      "...GGGGGGGGGG...",
      ".GHGGHGGGsGGGGg.",
      "GGGGGgGGGsGG...g",
      ".GGGsGGGGGGGGgg.",
      "..gggggggggggg.."
    ], leafPal);

    // 茎
    px(11, 13, "#24874c"); px(12, 13, "#32ad5a");
    px(11, 14, "#1b6e3e"); px(12, 14, "#24874c");

    // そっと開きかける淡紅のつぼみ
    const breathe = Math.sin((f / N) * Math.PI * 2);
    const openWide = breathe > 0.25;

    if (openWide) {
      art(6, 5, [
        ".....HH.....",
        "P...HWHH...P",
        "PH.HWWWWP.HP",
        "pPdHWWHHPdPp",
        "pPPdHHHPdPPp",
        ".ppPPdPPppp.",
        "..ppPPPppp..",
        "...pppppp..."
      ], budPal);
    } else {
      art(7, 5, [
        "....HH....",
        "...HWHH...",
        "P.HWWWWP.P",
        "pPdHWWHdPP",
        "pPPdHHdPPP",
        ".ppPPdPpp.",
        "..ppPPpp..",
        "...pppp..."
      ], budPal);
    }

    // 朝露のきらめき
    const t1 = f % 24;
    const t2 = (f + 12) % 24;
    px(7, 17, t1 < 9 ? "#ffffff" : "#80efff");
    px(14, 16, t2 < 9 ? "#ffffff" : "#80efff");
    px(11, 8, breathe > 0 ? "#ffffff" : "#ffdbf0");

    if (t1 < 8) dot(11, 3, t1 < 4 ? "#ffffff" : "#ffd4eb");
    if (t2 < 8) dot(15, 7, t2 < 4 ? "#e6fcff" : "#9beeff");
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
return glowing_lotus_bud_8bit;
},
function(){
const carpenters_chalk_line_8bit = (() => {
  // 大工の墨つぼと巻き糸道具　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const woodPal = {
    H: "#e3a65d", M: "#b56c35", D: "#6b361a",
    i: "#222638", s: "#5a688c", c: "#d4e0ed",
    G: "#e8b44c"
  };

  function scene(f) {
    // 彫刻入りの木製墨つぼ（左）と小さな車輪
    art(3, 7, [
      "..HHH....",
      ".HMHMD...",
      ".MDHMD...",
      ".HMMMMHH.",
      "HMMMMMiis",
      "MMGGMMiiM",
      "MMMGMMMMM",
      "DMMMMMMMD",
      ".DDDDDDD."
    ], woodPal);

    // 回転する糸車の目印
    const spin = Math.floor(f / 6) % 4;
    if (spin === 0) px(5, 8, "#3d2214");
    else if (spin === 1) px(6, 9, "#3d2214");
    else if (spin === 2) px(5, 9, "#3d2214");
    else px(4, 8, "#3d2214");

    // 右のカルコ針（木柄と銀針）
    art(19, 8, [
      "HH",
      "MD",
      "MD",
      "HM",
      "MD",
      ".c",
      ".s",
      ".c",
      ".s"
    ], woodPal);

    // ぴんと張られた1pxの黒い墨糸（post描画で細くクッキリ見せる）
    const phase = f % 24;
    let amp = 0;
    if (phase >= 8 && phase <= 19) {
      const k = phase - 8;
      amp = Math.round(Math.sin(k * 1.45) * (2.2 - k * 0.14));
    }
    for (let x = 12; x <= 18; x++) {
      const arch = Math.sin(((x - 11.5) / 7) * Math.PI);
      const sy = Math.round(11 + amp * arch);
      dot(x, sy, (amp !== 0 && x % 2 === 0) ? "#3c4e80" : "#1c1f2e");
    }

    // 弾いた瞬間に飛ぶ小さな墨の雫
    if (phase >= 9 && phase <= 17) {
      const d = phase - 9;
      const dx1 = 14 - Math.floor(d / 4);
      const dy1 = 9 - Math.floor(d * 0.45);
      const dx2 = 16 + Math.floor(d / 4);
      const dy2 = 13 + Math.floor(d * 0.45);
      if (dy1 >= 4) dot(dx1, dy1, d < 4 ? "#1c1f2e" : "#495d91");
      if (dy2 <= 19) dot(dx2, dy2, d < 4 ? "#252a42" : "#5e75ad");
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
return carpenters_chalk_line_8bit;
},
function(){
const lantern_jelly_sprite_8bit = (() => {
  // 提灯を灯す浮遊クラゲ魔物　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    const glow = Math.sin(t * 4) > 0.1;
    const by = 4 + bob;

    const bellPal = {
      H: "#c4d4ff", B: "#7382e8", b: "#4c42a3",
      W: glow ? "#fffce0" : "#ffeb99",
      Y: glow ? "#ffcf4a" : "#ffad33",
      O: "#ff8024"
    };

    // 透き通る青紫の傘と温かな橙の提灯の灯り
    art(6, by, [
      "...HHBBBB...",
      "..HBBBBBBb..",
      ".HBBOYYOBBb.",
      "HBBBYWWYBBbb",
      "HBBBYWWYBBbb",
      "bBBbOYYObBbb",
      "bBbbBBBBbbBb",
      ".b.b.bb.b.b."
    ], bellPal);

    // 傘のハイライトと提灯の下に覗く小さな瞳
    px(8, by + 1, "#f2f7ff");
    px(11, by + 3, "#ffffff");
    px(9, by + 6, "#251728");
    px(14, by + 6, "#251728");

    // ゆらゆら揺れる4本の触手
    const txs = [7, 10, 13, 16];
    for (let i = 0; i < txs.length; i++) {
      const len = (i === 1 || i === 2) ? 8 : 6;
      for (let j = 0; j < len; j++) {
        const sx = txs[i] + Math.round(Math.sin(t * 2 + j * 0.75 + i * 1.4) * 0.9);
        const sy = by + 8 + j;
        if (sy <= 20) {
          const c = j < 2 ? "#7382e8" : j < 5 ? "#5748b8" : "#9c5ee0";
          px(sx, sy, c);
        }
      }
    }

    // 周囲を漂う金色の光粒
    const s1 = f % 24;
    const s2 = (f + 12) % 24;
    dot(4, by + 3 + Math.round(Math.sin(t * 2) * 1.5), s1 < 12 ? "#fff4b0" : "#ffaa33");
    dot(19, by + 4 - Math.round(Math.cos(t * 2) * 1.5), s2 < 12 ? "#fff4b0" : "#ffbe44");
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
return lantern_jelly_sprite_8bit;
},
function(){
const beehive_beekeeper_8bit = (() => {
  // 防護網帽子の陽気な養蜂家　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#f0cc75", h: "#c49442",
    W: "#f7f9fc", w: "#cbd6e6", v: "#97a8c2",
    F: "#ffd2b0", e: "#251728", c: "#f28f94",
    Y: "#ffd94a", y: "#d99e26",
    B: "#7d4b26", D: "#4a3228",
    S: "#dce4f0", s: "#8c9bb0"
  };

  function scene(f) {
    const bob = (Math.floor(f / 12) % 2 === 1) ? 1 : 0;

    // 養蜂家の帽子と防護網、白い防護服、黄色い手袋
    art(4, 3 + Math.min(bob, 0), [
      "..HHHHHH..",
      "..hHHHHh..",
      "HHHHHHHHHH",
      "hhhhhhhhhh"
    ], pal);

    art(5, 7, [
      ".vwFwFwv.",
      ".wFeFeFw.",
      ".vFcFFcv.",
      ".vwWWWWv.",
      "WWWWWWWWW",
      "YWwWWWwWY",
      "yWwWWWwWy",
      ".WBBBBBW.",
      ".WWw.wWW.",
      ".WWw.wWW.",
      ".DD...DD.",
      ".DD...DD."
    ], pal);

    // 右手の黄色い手袋からつながる燻煙器（本体と一体化させて浮き防止）
    const puff = bob;
    px(14, 13 + puff, pal.Y);
    px(14, 14 + puff, pal.y);
    art(15, 11 + puff, [
      "..S..",
      ".SSS.",
      "sSSSs",
      "sSSSs",
      "sBBBs",
      ".sss."
    ], pal);

    // 燻煙器からぽわぽわ昇る白煙
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      if (p < 30) {
        const sx = 17 + Math.round(Math.sin(p * 0.35 + i) * 1.1);
        const sy = 10 - Math.floor(p / 4);
        if (sy >= 3 && sx <= 20) {
          const c = p < 12 ? "#ffffff" : p < 22 ? "#dce6f2" : "#b0bfd4";
          dot(sx, sy, c);
          if (p >= 6 && p < 20 && sx + 1 <= 20) dot(sx + 1, sy, "#eef4fa");
        }
      }
    }
    // 笑顔のまばたき
    if (f >= 20 && f <= 23) {
      px(8, 8, "#ffd2b0");
      px(10, 8, "#ffd2b0");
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
return beehive_beekeeper_8bit;
},
function(){
const toggle_switch_pill_8bit = (() => {
  // 滑らかに切り替わるトグルスイッチ　12fps・48コマ
  const S = 24, N = 48;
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function mix(a, b, t) {
    const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
    const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
    const r = Math.round(ar + (br - ar) * t);
    const gr = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return "#" + [r, gr, bl].map(v => v.toString(16).padStart(2, "0")).join("");
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  const knobRows = [
    "..GGGG..",
    ".GWWWWG.",
    "GWWWWWWG",
    "GWWWWWWG",
    "GWWWWWWG",
    "GWwwwwWG",
    ".GwwwwG.",
    "..GGGG.."
  ];

  function scene(f) {
    // 0..7 OFF待機, 8..17 右へスライド, 18..31 ON待機, 32..41 左へスライド, 42..47 OFF待機
    let p = 0;
    if (f < 8) p = 0;
    else if (f < 18) p = smooth((f - 7) / 10);
    else if (f < 32) p = 1;
    else if (f < 42) p = 1 - smooth((f - 31) / 10);
    else p = 0;

    const cTop = mix("#6a758a", "#1ea350", p);
    const cMid = mix("#8995ab", "#32cf6b", p);
    const cBot = mix("#b5bfcf", "#74f2a0", p);
    const cRim = mix("#4a5366", "#166e3a", p);

    // 角丸カプセルの背景 (x: 3..20, y: 7..16 -> 外枠込みで 20x12)
    for (let y = 7; y <= 16; y++) {
      let lx = 3, rx = 20;
      if (y === 7 || y === 16) { lx = 5; rx = 18; }
      else if (y === 8 || y === 15) { lx = 4; rx = 19; }
      for (let x = lx; x <= rx; x++) {
        let c = cMid;
        if (y === 7 || (y === 8 && (x === lx || x === rx))) c = cTop;
        else if (y === 16) c = cBot;
        px(x, y, c);
      }
    }

    // OFF時の右Oマーク・ON時の左縦棒マーク
    if (p < 0.4) {
      px(16, 10, "#f2f6fc"); px(17, 10, "#f2f6fc");
      px(15, 11, "#f2f6fc"); px(18, 11, "#f2f6fc");
      px(15, 12, "#f2f6fc"); px(18, 12, "#f2f6fc");
      px(16, 13, "#f2f6fc"); px(17, 13, "#f2f6fc");
    } else if (p > 0.6) {
      px(7, 10, "#f2fff5"); px(7, 11, "#f2fff5");
      px(7, 12, "#f2fff5"); px(7, 13, "#f2fff5");
    }

    // 左右に滑らかに動くきれいなドット丸ノブ (8x8)
    const kx = Math.round(4 + p * 8);
    art(kx, 8, knobRows, { G: cRim, W: "#ffffff", w: "#d6e2f0" });
    px(kx + 2, 9, "#ffffff");

    // 待機時のさりげない艶スイープ
    if (f >= 18 && f < 32) {
      const sw = 4 + (f - 18);
      if (sw >= 4 && sw <= 11) {
        px(sw, 9, "#a3ffbe");
        px(sw + 1, 8, "#d4ffdf");
      }
    } else if (f < 8) {
      px(13 + (f >> 1), 8, "#d4dceb");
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
return toggle_switch_pill_8bit;
},
function(){
const red_panda_apple_munch_8bit = (() => {
  // リンゴをかじるレッサーパンダ　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    O: "#e36e2c", o: "#b8441f", H: "#f59d56",
    W: "#fff8eb", c: "#d9b99e",
    D: "#3d2224", d: "#613630",
    R: "#e6283e", r: "#a3142c", h: "#ff99a3",
    G: "#38c75e", e: "#1e121a"
  };

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const wag = Math.round(Math.sin(t * 2) * 0.9);
    const tailY = Math.round(Math.cos(t * 2) * 0.5);
    const munch = (f % 12 >= 4 && f % 12 <= 8) ? 1 : 0;

    // しましま尻尾（左にふわっと揺れる）
    art(3 + Math.min(wag, 0), 8 + tailY, [
      ".OO..",
      "OWWO.",
      "OOOO.",
      "oWWo.",
      "oooo.",
      ".oWWo",
      ".oooo",
      "..oWW",
      "..ooo",
      "...oo"
    ], pal);

    // 耳と頭（もぐもぐ上下）
    art(7, 4 + munch, [
      "WW.......WW",
      "WOoOOOOOoOW",
      ".OOWOOOWOO.",
      "OOHOOOOOHOO",
      "OWWOeOeOWWO",
      "OWWOOeOOWWO",
      ".OOWWWWWOO.",
      "..oWWWWWo.."
    ], pal);

    // こげ茶の体と両手で抱える真っ赤なリンゴ（右端の未定義文字修正済み）
    art(8, 12, [
      "dDDGGRDDD",
      "DDDhRRRDD",
      "DWWRRRRWD",
      "DDDRRRRDD",
      "DDDrRRrDD",
      "DDDDDDDDD",
      ".dDD.DDd.",
      ".DD...DD."
    ], pal);

    // 目のまばたき・頬の膨らみ・リンゴのもぐもぐ
    if (f >= 28 && f <= 31) {
      px(11, 8 + munch, "#e36e2c");
      px(13, 8 + munch, "#e36e2c");
    }
    const appleShift = Math.sin(t * 4) > 0.35 ? -1 : 0;
    if (munch === 1) {
      px(9, 10 + munch, "#ffcfb8");
      px(15, 10 + munch, "#ffcfb8");
      px(12, 13 + Math.max(0, appleShift), "#fff0cc");
      if (f % 12 === 5 || f % 12 === 6) {
        dot(12, 11, "#fff2c2");
      }
    }
    // リンゴの艶と葉っぱの微動
    px(11, 13, "#ff99a3");
    if ((f % 16) < 6) {
      dot(19, 13 - Math.floor((f % 16) / 3), "#ffe880");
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
return red_panda_apple_munch_8bit;
},
function(){
const glazed_apple_tarte_8bit = (() => {
  // 照り艶あふれる林檎タルト　12fps・48コマ
  const S = 24, N = 48;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#fad06b", C: "#d68c32", c: "#99511b", b: "#662f12",
    R: "#e0363e", r: "#a31929", P: "#ff7a6b", Y: "#ffde80",
    G: "#38c75e", g: "#1f823e", L: "#8ef59c"
  };

  function steamWisp(bx, by, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = (k - Math.floor(f / 3) + seed * 5 + 48) % 8;
      if (cyc >= 4) continue;
      const dx = Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.7);
      dot(bx + dx, Math.max(2, by - k), cyc < 2 ? "#fff4cc" : "#e0c8a8");
    }
  }

  function scene(f) {
    // 黄金色の花びらタルト生地とすっきり美しい薔薇状の林檎スライス
    art(4, 8, [
      "...HHCHHHCHHH...",
      ".HCHrrPPPrrHCH..",
      "HCrrPPPPPPrrHCH.",
      "HCrrPrYYYYrPrrCH",
      "CrRPPrRYYRrPPrrC",
      "HrRPrRPPPPrrRgLC",
      "CcrRrRRRRRrrggLc",
      ".cCrrrPPPPggGLc.",
      ".bcCCrrrrCCggcb.",
      "..bbCCCCCCCCbb..",
      "...bbbbbbbbbb..."
    ], pal);

    // 艶やかなシロップの照りスイープ
    const sw = f % 24;
    for (let j = 0; j < 6; j++) {
      const x = 6 + sw - j;
      const y = 9 + j;
      if (x >= 7 && x <= 16 && y >= 9 && y <= 14) {
        px(x, y, j % 2 === 0 ? "#ffffff" : "#fff5b8");
      }
    }
    // 表面のきらめく光点
    const tw = (f + 8) % 24;
    if (tw < 6) {
      px(10, 10, "#ffffff");
      px(9, 10, "#ffebd6");
    }
    // 甘い香りの湯気
    steamWisp(7, 7, 4, f, 0);
    steamWisp(12, 6, 4, f, 1);
    steamWisp(16, 7, 4, f, 2);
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
return glazed_apple_tarte_8bit;
}
]);

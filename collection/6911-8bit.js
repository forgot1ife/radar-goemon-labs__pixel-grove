window.pixelBatch("6911-8bit",[
function(){
const duffle_coat_toggle_8bit = (() => {
  // 木製トグル留めの紺ダッフルコート　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#121730", b: "#1f2b52", c: "#2f4278", d: "#4862a3", e: "#6f8ac9",
    r: "#bda074", s: "#ebdbb2",
    p: "#9e2c3a", q: "#cf4c57", w: "#f2cb9b"
  };

  function scene(f) {
    const ph = Math.sin((f / N) * Math.PI * 2);
    const sway = ph > 0.45 ? 1 : ph < -0.45 ? -1 : 0;

    // フードと温かなチェック裏地（顔に見えないよう明るい格子柄）
    art(8 + (sway > 0 ? 1 : 0), 3, [
      "..ddccbb..",
      ".dpwqpqbc.",
      ".cqwqwqcb."
    ], PAL);

    // 紺色ウールのダッフルコート本体
    art(4, 6, [
      "..eddccccddccb..",
      ".eddcbbcccbbccb.",
      ".edcbbccccbbccb.",
      "edcbbccccccbbccb",
      "edcbbccccccbbccb",
      "dcabbccccccbbacb",
      "dcabbccccccbbacb",
      "dcabbbccccbbbaba",
      "ba.bbbccccbbb.ab",
      "...cbbccccbbc...",
      "...cbbccccbbc...",
      "...abbbccbbba..."
    ], PAL);

    // 裾の風揺れ
    for (let x = 7; x <= 16; x++) {
      const sx = x + sway;
      if (sx >= 6 && sx <= 17) {
        px(sx, 18, x <= 11 ? "#2f4278" : "#1f2b52");
        if (x === 7 || x === 16) px(sx, 19, "#121730");
      }
    }
    px(11 + sway, 18, "#121730");

    // 前立てのロープ紐と3つの木製トグルボタン
    const ys = [9, 12, 15];
    ys.forEach((yy, idx) => {
      px(9, yy, "#ebdbb2");
      px(10, yy, "#bda074");
      px(11, yy, "#ab6935");
      px(12, yy, "#db9c5c");
      px(13, yy, "#754221");
      px(14, yy, "#bda074");
      if (Math.floor((f % 24) / 8) === idx) {
        px(12, yy, "#f7cb88");
      }
    });

    // 左右ポケットフラップ
    px(8, 16, "#1f2b52"); px(9, 16, "#1f2b52");
    px(14, 16, "#121730"); px(15, 16, "#121730");

    // 生地を流れる風ハイライト
    const hlY = 8 + (Math.floor(f / 4) % 9);
    px(6, hlY, "#6f8ac9");
    px(17, Math.min(13, 18 - (hlY - 8)), "#4862a3");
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
return duffle_coat_toggle_8bit;
},
function(){
const coral_trident_dagger_8bit = (() => {
  // 三又の枝を持つ珊瑚の短剣　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    s: "#283654", m: "#4c648f", l: "#7e9cc4", b: "#b8d2ed", w: "#e8f4ff",
    d: "#691222", r: "#a32030", c: "#db3d42", p: "#f76c5c", h: "#ffab8f",
    u: "#75688a", v: "#b5abc7", e: "#ebe5f5",
    g: "#1e7fb5", q: "#59d0ff"
  };

  function scene(f) {
    // 斜め右上を向く三又銀刃ダガーと珊瑚の柄
    art(3, 3, [
      "..............bww.",
      ".......bb....bwlb.",
      "......bwl...bwlms.",
      "......blm..bwlms..",
      "......bms.bwlms...",
      ".......ms.blms.bb.",
      "....p..msblms.bwlb",
      "...ph..slmms.bwlm.",
      "...crp.gqmb.bwlms.",
      "....crpgqcrbwlms..",
      ".....evrcr.blms...",
      "....rve.rpr..s....",
      "...rve...rcp......",
      "..rve.....cr......",
      ".pve.......r......",
      "hcr...............",
      "rd................"
    ], PAL);

    // 柄頭の珊瑚仕上げ
    px(4, 19, "#db3d42");
    px(3, 19, "#a32030");
    px(4, 20, "#691222");
    px(5, 18, "#f76c5c");

    // 刃先へ走る澄んだ青い水滴の光沢
    const gl = (f % 24) / 24;
    if (gl < 0.7) {
      const k = Math.floor(gl * 10);
      px(12 + Math.floor(k * 0.65), 11 - Math.floor(k * 0.75), "#59d0ff");
      if (k >= 1 && k <= 7) px(13 + Math.floor(k * 0.65), 10 - Math.floor(k * 0.75), "#e8f4ff");
    }
    // 脇の二又刃のきらめき
    if (f >= 18 && f <= 26) {
      px(10, 6, "#59d0ff");
      px(17, 9, "#59d0ff");
    }
    // 中央の青い宝玉の脈動
    if ((f % 24) < 12) {
      px(10, 11, "#aef0ff");
      px(11, 11, "#59d0ff");
    } else {
      px(10, 11, "#59d0ff");
      px(11, 11, "#1e7fb5");
    }
    // 切っ先の静かなきらめき
    if (f >= 12 && f <= 18) {
      dot(19, 2, "#aef0ff");
      dot(20, 3, "#ffffff");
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
return coral_trident_dagger_8bit;
},
function(){
const pill_splitter_cutter_8bit = (() => {
  // 錠剤を半分に割るピルカッター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#1c4a6e", b: "#2d77a6", c: "#52a8de", d: "#8fd2f5", e: "#cceeff", f: "#effaff",
    s: "#647394", m: "#9fb0cf", l: "#d9e3f5",
    w: "#ffffff", u: "#d0d9ea", v: "#94a2bd"
  };

  function scene(f) {
    // ぱちんと軽く閉じ開きする4段階ポーズ
    let pose;
    if (f < 10) pose = 0;
    else if (f < 15) pose = 1;
    else if (f < 20) pose = 2;
    else if (f < 27) pose = 3;
    else if (f < 32) pose = 2;
    else if (f < 37) pose = 1;
    else pose = 0;

    // しっかりした水色の下ケース（アイソメ角箱 x=4..19, y=10..19）
    art(4, 10, [
      "......ddddd.....",
      "....ddeeeeedd...",
      "..ddeeeccceeedd.",
      "ddeeeccbbccceeec",
      "cceddccbbccdcbba",
      "bccddcccccccbbaa",
      ".bbccccccbbbaaa.",
      "...bbccbbbaaa...",
      ".....bbbaaa....."
    ], PAL);

    // V字ガイド中央の白い丸錠剤
    if (pose < 3) {
      art(9, 12, [
        ".www.",
        "wwwww",
        "wuwwu",
        ".vvv."
      ], PAL);
    }

    // 透明水色の上蓋＋銀色の小さな刃（穴やはみ出し無し）
    if (pose === 0) {
      art(5, 3, [
        "....ddeeefff...",
        "..ddeeeffffe...",
        ".deeefeedffed..",
        "deeeddelsmmded.",
        ".ccddcdslmmcd..",
        "...cccdssmlc...",
        ".....cccssc...."
      ], PAL);
    } else if (pose === 1) {
      art(5, 5, [
        "....ddeeefff...",
        "..ddeeeffffe...",
        ".deeefeedffed..",
        "deeeddelsmmded.",
        ".ccddcdslmmcd..",
        "..cccbbssmlcc.."
      ], PAL);
    } else if (pose === 2) {
      art(5, 7, [
        "...cdeeeefff...",
        ".ddeeefffffed..",
        "deeeddelsmmfed.",
        ".ccddcdslmmcdc.",
        "..ccbbbssmlba.."
      ], PAL);
    } else {
      art(4, 9, [
        "......ddddd.....",
        "....ddeeeeeed...",
        "..ddeeeelmmfeed.",
        "ddeeeedslmmfeddc",
        "ccdddcdssmlcdbaa",
        ".ccbbbbbssbbaa.."
      ], PAL);
    }

    // 刃先の滑らかな光沢
    const glintX = 11 + Math.floor((f % 16) / 6);
    if (pose < 2) {
      dot(Math.min(13, glintX), 6 + pose * 2, "#ffffff");
    } else if (pose === 3 && (f % 4) < 2) {
      dot(12, 12, "#ffffff");
      dot(13, 11, "#effaff");
    }
    // 錠剤が半分になりそうな閃き
    if (f >= 23 && f <= 26) {
      px(11, 13, "#effaff");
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
return pill_splitter_cutter_8bit;
},
function(){
const brass_cornet_short_8bit = (() => {
  // 柔らかい音色の短い真鍮コルネット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#47260d", b: "#804b17", c: "#bd7c24", d: "#e6ae3c", y: "#ffd463", w: "#fff4b5",
    i: "#2b150b", r: "#592b12", m: "#8f4b1d",
    s: "#8a7fa1", l: "#d4cce0"
  };

  function scene(f) {
    const bounce = (f % 16) < 2 ? 1 : 0;

    // 明確に広がった朝顔ベル＋丸く巻かれた管＋マウスピース
    art(3, 6 + bounce, [
      "............yyyy..",
      "...........yywwdy.",
      "..........ydyrridy",
      ".........ydyrmridy",
      "........yddcdmrryb",
      ".......yyddcbdmryb",
      ".....yydcbcccdbbb.",
      "....ydcb..ydybbb..",
      "...ydcb..ydcbb....",
      ".ldcbb..ydcbb.....",
      ".ycbbyyyccbb......",
      "..bccccccb........",
      "...bbbbb.........."
    ], PAL);
    // 左下の細いマウスピース
    px(3, 16 + bounce, "#d4cce0");
    px(4, 15 + bounce, "#8a7fa1");
    px(4, 16 + bounce, "#bd7c24");

    // 軽快に上下する3つの銀キャップ付きバルブ（はっきり視認できる高さ）
    const v1 = (f % 16) >= 0 && (f % 16) < 4 ? 1 : 0;
    const v2 = (f % 16) >= 5 && (f % 16) < 9 ? 1 : 0;
    const v3 = (f % 16) >= 10 && (f % 16) < 14 ? 1 : 0;

    const drawValve = (x, y, dy) => {
      px(x, y + dy + bounce, "#d4cce0");
      px(x, y + dy + 1 + bounce, "#8a7fa1");
      px(x, y + dy + 2 + bounce, "#ffd463");
      px(x, y + dy + 3 + bounce, "#bd7c24");
    };
    drawValve(7, 8, v1);
    drawValve(9, 7, v2);
    drawValve(11, 6, v3);

    // ベル縁の照り
    if ((f % 24) < 10) px(18, 7 + bounce, "#fff4b5");

    // ベルの外へ弾むピンクの音符（1つ）
    const u = (f % 24) / 24;
    const nx = Math.round(18 + u * 2);
    const ny = Math.round(6 - u * 3.8 - Math.sin(u * Math.PI * 2) * 0.5);
    if (ny >= 2 && nx <= 21) {
      dot(nx, ny + 1, "#cc3568");
      dot(nx + 1, ny + 1, "#ff7399");
      dot(nx + 1, ny, "#cc3568");
      dot(nx + 1, ny - 1, "#ff7399");
      if (nx + 2 <= 21) dot(nx + 2, ny - 1, "#ffd1de");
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
return brass_cornet_short_8bit;
},
function(){
const tidal_sandbar_ripples_8bit = (() => {
  // 波模様が刻まれた干潟の砂洲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 浅瀬タイルのひし形上面（黄金の波紋砂洲）＋断面側面
    const tide = 0.5 - 0.5 * Math.cos((f / N) * Math.PI * 2);
    const wavePos = -5.5 + tide * 5.2;

    for (let y = 4; y <= 15; y++) {
      const dist = Math.abs(y - 9.5);
      const half = Math.max(0, 8.2 - dist * 1.45);
      const x0 = Math.round(11.5 - half);
      const x1 = Math.round(11.5 + half);
      for (let x = x0; x <= x1; x++) {
        // 砂地の斜め座標
        const u = (x - 11.5) * 0.65 + (y - 9.5);
        const ripple = Math.sin(u * 1.9);
        const dWave = (x - 11.5) * 0.65 - (y - 9.5) * 0.55;

        if (dWave < wavePos - 0.9) {
          // 澄んだ水色の薄い波
          px(x, y, ripple > 0.25 ? "#5bc7e3" : dWave < wavePos - 2.6 ? "#186487" : "#2a94bd");
        } else if (dWave < wavePos + 0.15) {
          // 白い波縁の泡
          px(x, y, (x + y + Math.floor(f / 4)) % 3 === 0 ? "#ffffff" : "#d9f7ff");
        } else if (dWave < wavePos + 1.35) {
          // 濡れて濃くなった砂の縁
          px(x, y, ripple > 0.3 ? "#d49e52" : ripple > -0.3 ? "#a67438" : "#784f26");
        } else {
          // 乾き気味の黄金色波紋砂地
          px(x, y, ripple > 0.45 ? "#ffe3a6" : ripple > -0.1 ? "#f0c878" : "#d49e52");
        }
      }
    }

    // タイルの土断面（左右側面）
    for (let x = 3; x <= 11; x++) {
      const topY = Math.round(10 + (x - 3) * 0.55);
      for (let k = 1; k <= 3; k++) {
        px(x, topY + k, k === 1 ? "#7a4d30" : k === 2 ? "#543320" : "#301b12");
      }
    }
    for (let x = 12; x <= 20; x++) {
      const topY = Math.round(15 - (x - 12) * 0.55);
      for (let k = 1; k <= 3; k++) {
        px(x, topY + k, k === 1 ? "#543320" : "#301b12");
      }
    }

    // 水面のさりげない光のきらめき
    if ((f % 16) < 8) {
      dot(6, 9, "#e8fcff");
    } else {
      dot(8, 11, "#e8fcff");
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
return tidal_sandbar_ripples_8bit;
},
function(){
const wooden_rocking_whale_8bit = (() => {
  // ゆらゆら揺れる青い木製クジラ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const tilt = Math.sin((f / N) * Math.PI * 2);
    const ty = (x) => Math.round(((x - 11) / 8) * tilt * 1.05);
    const spoutBob = Math.round(Math.sin((f / N) * Math.PI * 2 * 2) * 0.8);

    // 木製ロッカーの曲線レール（x=3..18, y<=20 -> outline x=2..19, y<=21）
    for (let x = 4; x <= 18; x++) {
      const dx = (x - 11) / 7;
      const curve = Math.round(18.5 - (1 - dx * dx) * 0.8 + ty(x) * 0.7);
      px(x, curve, "#db9c5c");
      px(x, curve + 1, x < 11 ? "#ad6b37" : "#784522");
    }
    for (let y = 16; y <= 17; y++) {
      px(8, y + ty(8), "#784522");
      px(13, y + ty(13), "#784522");
    }

    // クジラ本体（左向き・丸みのある水色・尾まで x<=21、アウトライン x<=22）
    const body = [
      "...llbbbbb.........",
      "..lbbccccbb.....bb.",
      ".lbbccccbcbc...bccb",
      ".lbccceccbcbc..bbcb",
      ".lbcpcccccbccbbccb.",
      ".wbbccccbbbccbccb..",
      ".wwbbbbbbbbbbccb...",
      "..wwwffwwwwfbbb....",
      "...wwwwwfffbbb....."
    ];
    const pal = {
      b: "#2c5f94", c: "#4c91cc", l: "#82c3ed", s: "#1a3861",
      w: "#f0e6d2", f: "#cfc0a6", e: "#1b2036", p: "#f28aa3"
    };
    body.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 3 + i;
        const y = 8 + j + ty(x);
        px(x, y, pal[ch]);
      }
    });

    // 目のきらめきと小さな木製サドル棒
    px(9, 10 + ty(9), "#ffffff");
    px(11, 8 + ty(11), "#ad6b37");
    px(11, 7 + ty(11), "#db9c5c");

    // 頭の潮吹き棒と上下する白い潮クラウド
    const sx = 8;
    const sy = 7 + ty(sx);
    px(sx, sy, "#ad6b37");
    px(sx, sy - 1, "#db9c5c");

    const cy = sy - 3 + spoutBob;
    const puff = [
      ".ww.",
      "wlww",
      ".ll."
    ];
    puff.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        px(sx - 1 + i, cy + j, ch === "w" ? "#f5fbff" : "#82c3ed");
      }
    });
    if (spoutBob < 0) dot(sx, cy - 1, "#c4e8ff");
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
return wooden_rocking_whale_8bit;
},
function(){
const pet_bond_paw_gauge_8bit = (() => {
  // 親密度が満ちる肉球メーターUI　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // くっきり読める肉球シルエット（4つの独立した指球＋ハートの掌球）
  const paw = [
    "..pp.pp..",
    "p.pp.pp.p",
    "p.......p",
    "...ppp...",
    "..ppqpp..",
    ".ppqppqp.",
    ".ppppppp.",
    "..pp.pp.."
  ];

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const p = f < 30 ? f / 30 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const fillY = 18 - p * 12;

    // 丸い黄金枠のバッジ（文字なし）
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 7.7) continue;
        if (r >= 6.0) {
          const lit = dx + dy < -1.5;
          px(x, y, lit ? "#ffe680" : dx + dy > 2.2 ? "#855219" : "#edbf47");
        } else {
          const wave = Math.sin(x * 0.9 + f * 0.35) * 0.4;
          if (y + wave >= fillY) {
            px(x, y, y + wave < fillY + 1.1 ? "#ff9cb8" : y > 14 ? "#871f47" : "#c9386b");
          } else {
            px(x, y, dx + dy < -1 ? "#45244a" : "#2b152e");
          }
        }
      }
    }
    px(11, 4, "#fff8cc"); px(12, 4, "#edbf47");

    // 桃色の肉球アイコン
    paw.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 7 + i, y = 8 + j;
        const filled = y >= fillY - 0.5;
        px(x, y, ch === "q" ? "#ffd6e3" : filled ? "#ff9cb8" : "#f2638e");
      }
    });

    if (p > 0.92 && (f % 4) < 2) {
      px(10, 12, "#ffffff");
      px(13, 12, "#ffffff");
    }

    // 昇る小さなハート粒（2つ）
    const h1 = (f % 24) / 24;
    const y1 = Math.round(7 - h1 * 4);
    if (y1 >= 2) {
      dot(3, y1, "#f2638e");
      dot(4, y1, "#ff9cb8");
      dot(3, y1 + 1, "#c9386b");
    }
    const h2 = ((f + 12) % 24) / 24;
    const y2 = Math.round(7 - h2 * 4);
    if (y2 >= 2) {
      dot(19, y2, "#f2638e");
      dot(20, y2, "#ff9cb8");
      dot(20, y2 + 1, "#c9386b");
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
return pet_bond_paw_gauge_8bit;
},
function(){
const vinyl_record_cutter_8bit = (() => {
  // 円盤に溝を刻むレコードカッター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#262b3d", b: "#404863", c: "#667191", d: "#95a1bf", e: "#cfd8ed",
    o: "#0d0c14", p: "#1b1a29",
    g: "#cfa042"
  };

  function scene(f) {
    const ang = (f / N) * Math.PI * 2 * 2;
    const armShift = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.45);

    // 明るい鋼青のボディ筐体（黒い円盤とのコントラストを明確化）
    art(3, 6, [
      ".dddddeeedddddddcc",
      "ddcccccdddddddddcc",
      "dcbbbbbbbbbbbbbbcb",
      "dcbbbbbbbbbbbbbbcb",
      "dcbbbbbbbbbbbbbbcb",
      "dcbbbbbbbbbbbbbbba",
      "dcbbbbbbbbbbbbbbba",
      "dcbbbbbbbbbbbbbbba",
      "ccbbbbbbbbbbbbbbba",
      "babbbbbbbbbbbbbbaa",
      ".aabbbbbbbbbbbbaa.",
      "..aa..aaaaaa..aa.."
    ], PAL);

    // 大きくくっきり回る黒いレコード盤と赤いセンターラベル
    const cx = 10, cy = 11.5;
    for (let y = 7; y <= 15; y++) {
      for (let x = 4; x <= 16; x++) {
        const dx = (x - cx) / 5.8, dy = (y - cy) / 4.2;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        if (r < 0.35) {
          px(x, y, (dx + dy < 0) ? "#eb5454" : "#b82837");
        } else if (r > 0.90) {
          px(x, y, "#cfa042");
        } else {
          const theta = Math.atan2(dy, dx);
          const sheen = Math.cos(theta - ang) > 0.65 || Math.cos(theta - ang + Math.PI) > 0.65;
          px(x, y, sheen ? "#525278" : r > 0.72 ? "#0d0c14" : "#1b1a29");
        }
      }
    }
    px(10, 11, "#cfd8ed");
    const mx = Math.round(cx + Math.cos(ang) * 1.1);
    const my = Math.round(cy + Math.sin(ang) * 0.7);
    px(mx, my, "#ffa699");

    // 右上から降りる明るい銀色の精密カッティングアーム
    art(14 + armShift, 3, [
      ".edd",
      "edcb",
      "dcba",
      ".cba",
      ".eda",
      ".ecb",
      ".edc",
      "..dc"
    ], PAL);
    px(14 + armShift, 10, "#eef5ff");
    px(13 + armShift, 11, "#cfd8ed");

    // 針先から走る細い光
    if ((f % 8) < 4) {
      dot(12 + armShift, 11, "#ffffff");
      dot(13 + armShift, 10, "#8cf0ff");
    } else {
      dot(12 + armShift, 11, "#8cf0ff");
    }

    // 緑の電源ランプ（右下部）
    px(17, 15, (f % 16) < 10 ? "#66ff99" : "#228844");
    px(16, 15, "#262b3d");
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
return vinyl_record_cutter_8bit;
},
function(){
const electric_taiyaki_maker_8bit = (() => {
  // 魚型の電気たい焼きメーカー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (m >= 4) continue;
      const dx = Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.7);
      dot(x + dx, y - k, m === 0 ? "#fff8eb" : "#b8b0cc");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#59101c", b: "#911c2d", c: "#cc313c", d: "#ed5953", h: "#ff9b87",
    o: "#100e17", p: "#221f2e", q: "#38344a", s: "#55506b",
    t: "#8f551e", y: "#c98a38",
    m: "#8a93b0", l: "#ccd4e8"
  };

  function scene(f) {
    // 開いた赤い上蓋と黒い鯛型鉄板
    art(4, 3, [
      "..ccdddhhdddcc..",
      ".cddcqqqqqqcddc.",
      ".ccqpoopppoopqc.",
      ".ccqpttyqpttyqc.",
      ".ccqpoopppoopqc.",
      ".ccqppppppppqqc.",
      "..bbmmmlmlmmmbb."
    ], PAL);

    // 赤い下本体と2匹のたい焼き鉄板
    art(3, 10, [
      ".ccqqppppppppqqcc.",
      ".ccqpottyqpottyqc.",
      ".ccqpyytpqpyytpqc.",
      "dccqqppppppppqqccd",
      "ddccccccccccccccdd",
      "ccbbbbbbbbbbbbbbcc",
      "cbbaaaabbbbaaaaabc",
      ".bbaa..aaaa..aabb."
    ], PAL);

    // 鉄板の上で焼き目がきらりと脈打つ
    const warm = (f % 16) < 8;
    px(7, 11, warm ? "#e6a64c" : "#c98a38");
    px(14, 11, warm ? "#c98a38" : "#e6a64c");

    // 緑に光る電源ランプ（右下）
    px(16, 15, (f % 12) < 8 ? "#66ff88" : "#1f8f45");
    px(17, 15, (f % 12) < 8 ? "#b8ffca" : "#34b860");
    // 前面の赤いランプ飾り
    px(6, 15, "#ff9b87");

    // 香ばしい白い湯気（両方のたい焼き鉄板から昇る）
    steam(8, 10, 5, f, 0);
    steam(14, 10, 5, f, 2);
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
return electric_taiyaki_maker_8bit;
},
function(){
const gymnastic_clubs_juggle_8bit = (() => {
  // 新体操の華麗な二本クラブ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    p0: "#6e1545", p1: "#ab2063", p2: "#e63c88", p3: "#ff7ab5", p4: "#ffc2de",
    w0: "#6c7399", w1: "#a3abc9", w2: "#d6dcf0", w3: "#eef1fb", w4: "#fffefd",
    g1: "#c47c1c", g2: "#f5be45", g3: "#fff0a8",
    sy: "#ffe66d", sp: "#ff85c0", sw: "#fffefd"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r2) px(cx + dx, cy + dy, c);
      }
    }
  }
  function club(hx, hy, kx, ky, isPink, rotPhase) {
    const dx = kx - hx, dy = ky - hy;
    const steps = 26;
    const nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy);
    const bodyD = isPink ? P.p1 : P.w1;
    const bodyM = isPink ? P.p2 : P.w2;
    const bodyL = isPink ? P.p3 : P.w3;
    const bodyH = isPink ? P.p4 : P.w4;
    const bandA = isPink ? P.w3 : P.p3;
    const bandB = P.g2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = hx + dx * t;
      const cy = hy + dy * t;
      const r = t < 0.25 ? 2.2 - t * 1.1 : t < 0.42 ? 1.5 - (t - 0.25) * 2.6 : t < 0.88 ? 0.96 : 1.28;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy > r * r) continue;
          const x = Math.round(cx + ox), y = Math.round(cy + oy);
          const side = ox * nx + oy * ny;
          let col = side < -0.5 ? bodyH : side > 0.7 ? bodyD : bodyM;
          if (t < 0.34 && side <= 0.4) col = (Math.floor((t * 10 + rotPhase) % 2) === 0 && t > 0.1 && t < 0.22) ? bandA : bodyL;
          if (t >= 0.24 && t <= 0.31) col = bandA;
          if (t >= 0.36 && t <= 0.44) col = side < 0 ? P.g3 : bandB;
          if (t >= 0.88) col = side < 0 ? P.g3 : bandB;
          if (t >= 0.04 && t <= 0.18 && side < -0.6) col = bodyH;
          px(x, y, col);
        }
      }
    }
    disc(hx - Math.sign(dx) * 0.6, hy - 0.6, 1.0, isPink ? P.p4 : P.w4);
    px(hx, hy, isPink ? P.w3 : P.p3);
    px(kx, ky, isPink ? P.w4 : P.p3);
  }
  function sparkle(x, y, r, c) {
    dot(x, y, P.sw);
    if (r >= 1) {
      dot(x - 1, y, c); dot(x + 1, y, c);
      dot(x, y - 1, c); dot(x, y + 1, c);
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
    const a = (f / N) * Math.PI * 2;
    const bounceA = Math.round(Math.sin(a) * 1.1);
    const bounceB = Math.round(Math.sin(a + Math.PI) * 1.1);
    const swing = Math.round(Math.cos(a) * 0.8);
    const rotP = (f / 8) % 2;

    // 奥の白クラブ（右上→左下）
    club(15 + swing, 6 + bounceB, 6 - swing, 18 + bounceB, false, rotP + 1);
    // 手前の桃クラブ（左上→右下）
    club(7 - swing, 6 + bounceA, 17 + swing, 18 + bounceA, true, rotP);

    // 交差のきらめきリング跡と星
    const tw1 = Math.sin(a * 2);
    const tw2 = Math.sin(a * 2 + 2.1);
    const tw3 = Math.sin(a * 2 + 4.2);
    sparkle(3, 5 + (bounceA > 0 ? 1 : 0), tw1 > 0.35 ? 1 : 0, P.sy);
    sparkle(20, 6 - (bounceB > 0 ? 1 : 0), tw2 > 0.35 ? 1 : 0, P.sp);
    sparkle(12, 3, tw3 > 0.4 ? 1 : 0, P.sy);
    if (Math.sin(a * 3) > 0.2) dot(4, 13, P.sp);
    if (Math.cos(a * 3) > 0.2) dot(19, 14, P.sy);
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
return gymnastic_clubs_juggle_8bit;
}
]);

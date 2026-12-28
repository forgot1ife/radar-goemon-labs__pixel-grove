window.pixelBatch("6671-8bit",[
function(){
const wooden_pull_along_dog_8bit = (() => {
  // 紐で引く木製タイヤの犬玩具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function wheel(cx, cy, f) {
    const ang = -(f / N) * Math.PI * 4;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        let col = (dx + dy > 1) ? "#a81e2e" : (dx < 0 && dy < 0 ? "#ff6e75" : "#e63c42");
        if (dx === 0 && dy === 0) col = "#fff4d9";
        else if (Math.abs(dx) + Math.abs(dy) <= 2) {
          const da = Math.atan2(dy, dx) - ang;
          if (Math.cos(da * 2) > 0.72) col = "#ffe4a8";
        }
        px(cx + dx, cy + dy, col);
      }
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t * 2) > 0.45 ? -1 : 0;
    const wag = Math.round(Math.sin(t * 3) * 0.9);
    const ear = Math.sin(t * 2 + 0.5) > 0.1 ? 1 : 0;
    const bead = Math.round(Math.sin(t) * 0.7);

    // 引き紐と赤い木球（左）
    px(5, 11 + bob, "#d92b3a");
    px(4, 12, "#a81e2e");
    px(3, 12 + bead, "#ff6e75");
    px(3, 13 + bead, "#d92b3a");

    // 振るしっぽ（右）
    px(18, 12 + bob, "#b06e3b");
    px(19, 11 + bob - (wag > 0 ? 1 : 0), "#8c5127");
    if (wag >= 0) px(19, 10 + bob, "#c9854b");

    // 白木ワンコの体と頭（左向き）
    art(4, 6 + bob, [
      "...LLW..",
      ".LLeWL..",
      "nLWWWL..",
      "LWWWL...",
      "..WWLL..",
      "..RRRR..",
      "..LLWWLLLLLLw.",
      "..WWMMMMMMMmM.",
      "..MMMMMMMMmMM.",
      "...mMMMMMMMm.."
    ], {
      W: "#fff1d9", L: "#f2d6ab", w: "#d9b07a", M: "#e8c28c", m: "#ba8b55",
      e: "#2b1c24", n: "#382124", R: "#e63c42"
    });

    // パタパタ動く濃い茶色の垂れ耳（くっきり）
    px(8, 8 + bob, "#a8612b");
    px(9, 8 + bob, "#7d441e");
    px(8 + ear, 9 + bob, "#a8612b");
    px(9 + ear, 9 + bob, "#693617");
    px(8 + ear, 10 + bob, "#7d441e");
    px(9 + ear, 10 + bob, "#592d14");

    // くるくる回る赤い車輪（2つ）
    wheel(8, 17, f);
    wheel(15, 17, f + 9);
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
return wooden_pull_along_dog_8bit;
},
function(){
const ceramic_maneki_cat_gold_8bit = (() => {
  // 福を招く黄金の小さな招き猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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
    const t = (f / N) * Math.PI * 2;
    const wave = Math.round(Math.sin(t * 2) * 1.4);
    const shine = ((f % 48) / 48) * 18 - 3;

    // 赤い座布団
    art(6, 18, [
      ".rRRRRRRRRr.",
      "RRRRRRRRRRrr",
      ".rrrrrrrrrr."
    ], { R: "#e8354c", r: "#a31a2e" });

    // 黄金の招き猫本体と頭
    art(8, 4, [
      "Gp......pG",
      "GGLLLLLLGG",
      ".LGgHHgGL.",
      "LLGGGGGGLL",
      "LGeGmmGeGL",
      "LLGGbbGGLL",
      ".LGGGGGGd.",
      ".RRRRRRRR.",
      "LLGGYYGGd.",
      "LGGYYYYGGd",
      "LGGYccYGdd",
      "LGGYccYGGd",
      "LLGYYYYGGd",
      ".ddGGGGdd."
    ], {
      L: "#fff199", G: "#f7c436", g: "#d9921c", d: "#9e5c10", H: "#ffffff",
      p: "#ff8fa3", e: "#2c1721", m: "#d9454c", b: "#d9921c",
      R: "#e63244", Y: "#ffdf6b", c: "#fff7c2"
    });

    // 体に滑らかに走る黄金の照り
    for (let y = 5; y <= 16; y++) {
      const sx = Math.round(8 + shine - (y - 5) * 0.45);
      if (sx >= 9 && sx <= 16 && y !== 11 && g[y * S + sx] === "#f7c436") {
        px(sx, y, "#fff7c2");
      }
    }

    // ちょいちょい上下に振る右前足（向かって左・くっきり分離）
    const py = 7 - wave;
    px(5, py, "#fff199");
    px(6, py, "#f7c436");
    px(5, py + 1, "#ff99ab");
    px(6, py + 1, "#d9921c");
    px(5, py + 2, "#f7c436");
    px(6, py + 2, "#d9921c");
    px(6, py + 3, "#d9921c");
    px(6, py + 4, "#f7c436");
    px(7, py + 4, "#d9921c");
    px(7, py + 5, "#d9921c");

    // 首の鈴
    const bx = 12 + (wave > 0 ? 1 : 0);
    px(bx, 12, "#fff5a8");
    px(bx, 13, "#d9921c");

    // 左手の小さな小判（艶あり）
    px(15, 14, "#fff8cf");
    px(16, 14, "#f7c436");
    px(15, 15, "#f7c436");
    px(16, 15, "#b87414");
    px(15, 16, "#d9921c");

    // 額ときらり瞬き
    const sp = f % 24;
    if (sp < 6) dot(9, 4, "#ffffff");
    else if (sp >= 12 && sp < 18) dot(17, 7, "#fffbd1");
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
return ceramic_maneki_cat_gold_8bit;
},
function(){
const archery_quiver_arrows_8bit = (() => {
  // 羽根矢が詰まった革製の矢筒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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
    const t = (f / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(t * 2) * 0.65);
    const sw2 = Math.round(Math.sin(t * 2 + 1.5) * 0.65);
    const sw3 = Math.round(Math.sin(t * 2 + 3.0) * 0.65);
    const sheen = ((f % 48) / 48) * 18;

    // 肩掛けの革ベルト（右へループ）
    px(14, 11, "#6e3a1a");
    px(15, 12, "#8c4e24");
    px(16, 13, "#8c4e24");
    px(16, 14, "#6e3a1a");
    px(16, 15, "#6e3a1a");
    px(15, 16, "#8c4e24");
    px(14, 17, "#6e3a1a");
    px(13, 18, "#6e3a1a");
    px(12, 18, "#522810");

    // 矢筒から覗く3本の矢と赤白羽根（位相をずらして揺れる）
    px(11 + sw1, 4, "#ffffff");
    px(12 + sw1, 4, "#f0414f");
    px(11 + sw1, 5, "#f0414f");
    px(12 + sw1, 5, "#ffffff");
    px(11, 6, "#e0b06e");
    px(11, 7, "#d49b54");
    px(11, 8, "#d49b54");

    px(14 + sw2, 3, "#f0414f");
    px(15 + sw2, 3, "#ffffff");
    px(14 + sw2, 4, "#ffffff");
    px(15 + sw2, 4, "#f0414f");
    px(14, 5, "#e0b06e");
    px(13, 6, "#e0b06e");
    px(13, 7, "#b88240");
    px(12, 8, "#d49b54");

    px(17 + sw3, 5, "#ffffff");
    px(18 + sw3, 5, "#f0414f");
    px(17 + sw3, 6, "#f0414f");
    px(18 + sw3, 6, "#ffffff");
    px(16, 7, "#e0b06e");
    px(15, 8, "#d49b54");
    px(14, 9, "#b88240");

    // 左にぶら下がる飾り紐とくっきり銀の矢尻
    px(7, 10, "#8c4e24");
    px(6, 11, "#6e3a1a");
    px(5, 12, "#8c4e24");
    px(5, 13, "#6e3a1a");
    px(4, 14, "#e8f2ff");
    px(5, 14, "#a8bdd6");
    px(3, 15, "#f2f8ff");
    px(4, 15, "#b8c7d9");
    px(5, 15, "#7c91ad");
    px(4, 16, "#ffffff");

    // 斜めに傾いた革製の矢筒本体
    for (let i = 0; i <= 10; i++) {
      const cx = 12 - i * 0.48;
      const cy = 9 + i * 0.95;
      const hw = i === 0 ? 3.2 : (i < 9 ? 2.8 : 2.3);
      for (let ox = -3; ox <= 3; ox++) {
        if (Math.abs(ox) > hw) continue;
        let col = ox < -0.8 ? "#de9452" : (ox > 1.2 ? "#6e3a1a" : "#ab602c");
        if (i === 0 || i === 1 || i === 9 || i === 10) {
          col = ox < 0 ? "#ffd97d" : (ox > 1 ? "#a8701e" : "#e3a936");
        } else if (i === 5 && Math.abs(ox) < 2) {
          col = ox === 0 ? "#e8b84a" : "#753f1c";
        }
        if (Math.abs(i - (sheen - 2)) < 0.7 && ox < 0) col = "#fff0bf";
        px(cx + ox, cy, col);
      }
    }

    // 矢尻と金具のきらり瞬き
    const sp = f % 24;
    if (sp < 6) {
      dot(4, 15, "#ffffff");
      dot(3, 16, "#a8f0ff");
    } else if (sp >= 12 && sp < 18) {
      dot(11, 10, "#fff8cf");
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
return archery_quiver_arrows_8bit;
},
function(){
const wooden_pan_flute_pipe_8bit = (() => {
  // 音階が並ぶ竹製パンフルート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function note(x, y, c1, c2) {
    dot(x, y, c1);
    dot(x, y - 1, c1);
    dot(x, y - 2, c2);
    dot(x + 1, y - 2, c1);
    dot(x - 1, y, c2);
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const active = Math.floor((f / N) * 7) % 7;

    // 7本の竹管（左が長く右が短い）
    for (let p = 0; p < 7; p++) {
      const bx = 5 + p * 2;
      const len = 13 - p;
      for (let dy = 0; dy < len; dy++) {
        const y = 8 + dy;
        let cL = (p % 2 === 0) ? "#f7da88" : "#ebbf65";
        let cR = (p % 2 === 0) ? "#b87f32" : "#996424";
        if (dy === 0) {
          cL = (p === active) ? "#e8fcff" : "#5e3616";
          cR = (p === active) ? "#59c8ff" : "#3d210d";
        } else if (dy === len - 1) {
          cL = "#b87f32";
          cR = "#754618";
        }
        px(bx, y, cL);
        px(bx + 1, y, cR);
      }
    }

    // 束ねる赤い紐
    for (let x = 4; x <= 19; x++) {
      px(x, 11, x % 2 === 0 ? "#ff6e7a" : "#e63244");
      px(x, 12, x % 2 === 0 ? "#b82032" : "#d92b3e");
    }

    // 右端の揺れる房
    const sway = Math.round(Math.sin(t) * 0.65);
    px(19, 13, "#e63244");
    px(19 + sway, 14, "#b82032");
    px(19 + sway, 15, "#e63244");

    // 管口から舞い昇るくっきり水色の音符（2つ）
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % N) / N;
      const ny = Math.round(6.5 - p * 2.5);
      const nx = (i === 0 ? 8 : 14) + Math.round(Math.sin(p * Math.PI * 2 + i) * 1.1);
      if (ny >= 4) {
        note(nx, ny, "#2ba6e8", "#75dcff");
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
return wooden_pan_flute_pipe_8bit;
},
function(){
const spun_raw_silk_skein_8bit = (() => {
  // 艶やかに束ねた白い生糸の綛　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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
    const wave = ((f % N) / N) * 26 - 6;

    // 左下から右上へ斜めに捻った白い生糸束（8の字型）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5;
        const dy = y - 11.5;
        const u = (dx - dy) * 0.707;
        const v = (dx + dy) * 0.707;

        const lobe1 = ((u + 5.5) / 4.4) * ((u + 5.5) / 4.4) + (v / 4.1) * (v / 4.1);
        const lobe2 = ((u - 5.5) / 4.4) * ((u - 5.5) / 4.4) + (v / 4.1) * (v / 4.1);
        const waist = (u / 3.6) * (u / 3.6) + (v / 2.4) * (v / 2.4);

        if (lobe1 > 1.0 && lobe2 > 1.0 && waist > 1.0) continue;

        // 中央の赤い結び帯（少し存在感をアップ）
        if (Math.abs(u) <= 1.55) {
          px(x, y, v < -0.6 ? "#ff7082" : (v > 0.9 ? "#a81d34" : "#e6354c"));
          continue;
        }

        // 撚り糸のくっきりした繊維筋と艶波
        const strand = Math.sin(v * 2.2 + u * 0.45);
        const twistCrease = Math.abs(v - Math.sin(u * 0.55) * 0.9) < 0.45;
        const distWave = Math.abs((u + 9.5) - wave);
        let col = "#f2f5ff";
        if (v > 1.7) col = "#8da0c4";
        else if (twistCrease && Math.abs(u) > 2.8) col = "#a6b6d4";
        else if (v > 0.5 || strand < -0.45) col = "#cbd6eb";
        else if (v < -1.1) col = "#ffffff";

        // 滑らかに走る銀白の艶めき
        if (distWave < 1.2) col = "#ffffff";
        else if (distWave < 2.2 && col !== "#8da0c4" && col !== "#a6b6d4") col = "#e0f4ff";

        px(x, y, col);
      }
    }

    // 結び目の小さな紐端
    px(13, 13, "#ff6e80");
    px(14, 14, "#e6354c");
    px(14, 15, "#a81d34");

    // 艶めきに寄り添う極小のきらり
    const sp = f % 24;
    if (sp < 6) dot(16, 6, "#ffffff");
    else if (sp >= 12 && sp < 18) dot(7, 16, "#e6f7ff");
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
return spun_raw_silk_skein_8bit;
},
function(){
const woven_bamboo_colander_8bit = (() => {
  // 竹ざる　12fps・48コマ
  const S = 24, N = 48, K = "#2b1914";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c; };
  const P = { d: "#7a461c", m: "#b87930", h: "#e6b95c", r: "#f5dc8e", b: "#542e12", W: "#fff8dc" };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill(""); post = [];
    const oy = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.8);
    const sh = (f % 24) - 8;
    for (let y = 5; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 11.5) / 8.8, v = (y - 10.5) / 5.8;
        if (u * u + v * v > 1) continue;
        const w = ((x + y) % 2 === 0);
        let c = v > 0.65 ? P.d : w ? P.h : P.m;
        if (u * u + v * v > 0.72) c = v < 0 ? P.r : P.b;
        if (Math.abs((x - 11) + (y - 10) - sh) <= 1 && v < 0.6) c = P.W;
        px(x, y + oy, c);
      }
    }
    // Woven bamboo bottom skirt
    for (let x = 5; x <= 18; x++) { px(x, 16 + oy, P.d); if (x > 6 && x < 17) px(x, 17 + oy, P.b); }
    flush(); return cv;
  };
})();
return woven_bamboo_colander_8bit;
},
function(){
const arcane_rune_ring_glow_8bit = (() => {
  // 蒼い魔法陣リング　12fps・48コマ
  const S = 24, N = 48, K = "#121a3b";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  let g = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c; };
  const P = { d: "#1f459e", m: "#3c88ee", h: "#8fe6ff", W: "#f4fdff" };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const a = f * Math.PI * 2 / N;
    const cx = 11.5, cy = 11.5;
    for (let i = 0; i < 36; i++) {
      const th = a + i * Math.PI * 2 / 36;
      px(cx + Math.cos(th) * 8, cy + Math.sin(th) * 8, i % 3 === 0 ? P.h : P.m);
      if (i % 6 === 0) px(cx + Math.cos(th) * 6, cy + Math.sin(th) * 6, P.W);
    }
    for (let k = 0; k < 4; k++) {
      const th = -a + k * Math.PI / 2;
      px(cx + Math.cos(th) * 4, cy + Math.sin(th) * 4, P.h);
      px(cx + Math.cos(th) * 8, cy + Math.sin(th) * 8, P.W);
    }
    // Core crystal
    px(11, 11, P.W); px(12, 11, P.h); px(11, 12, P.h); px(12, 12, P.m);
    // Floating mote
    const u = (f % 24) / 24;
    px(6 + (f % 48 >= 24 ? 11 : 0), 17 - u * 13, u < 0.5 ? P.h : P.W);
    flush(); return cv;
  };
})();
return arcane_rune_ring_glow_8bit;
},
function(){
const silver_key_inventory_8bit = (() => {
  // 銀の鍵インベントリ枠　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { K: "#101428", n0: "#192652", n1: "#284082", g0: "#a87c24", g1: "#f5cb4e", s0: "#788aa8", s1: "#d8e4f5", W: "#ffffff", cy: "#8eeaff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const sweep = (f % 24) * 1.4 - 4;
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    // Square navy game UI frame (3..20 = 18px = 75%)
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      const edge = x === 3 || x === 20 || y === 3 || y === 20;
      const rim = x === 4 || x === 19 || y === 4 || y === 19;
      if (edge) dot(x, y, P.K);
      else if (rim) dot(x, y, (x === 4 || y === 4) ? P.g1 : P.g0);
      else {
        const d = Math.abs((x + y - 6) - sweep);
        dot(x, y, d < 1.2 ? P.cy : (y > 14 ? P.n0 : P.n1));
      }
    }
    // Ornate diagonal silver key inside slot
    const key = [
      [15,7,P.W],[16,7,P.s1],[14,8,P.W],[15,8,P.s1],[17,8,P.s0],
      [13,9,P.s1],[16,9,P.s0],[12,10,P.s1],[11,11,P.s1],[10,12,P.s0],
      [8,13,P.s1],[7,14,P.W],[9,14,P.cy],[10,14,P.s1],
      [7,15,P.s1],[8,16,P.s0],[9,16,P.s1],[10,15,P.s0],[14,10,P.s0],[15,11,P.s1]
    ];
    for (const [x, y, c] of key) dot(x, y, c);
    return cv;
  };
})();
return silver_key_inventory_8bit;
},
function(){
const yellow_harbor_tugboat_8bit = (() => {
  // 黄色いタグボート　12fps・48コマ
  const S = 24, N = 48, K = "#201826";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r: "#d63838", R: "#8c1c28", y: "#ffcb2c", Y: "#c98614", w: "#f4f8ff", b: "#2678d0", B: "#8ee2ff", g: "#343242" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bob = f % 24 < 12 ? 0 : 1;
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Smoke puff rising from smokestack
    const su = (f % 24) / 24;
    px(7 - su * 3, 6 - su * 3 + bob, P.w); px(8 - su * 3, 6 - su * 3 + bob, P.w);
    // Smokestack
    for (let y = 7; y <= 11; y++) { px(7, y + bob, P.r); px(8, y + bob, P.r); px(9, y + bob, P.R); }
    px(7, 9 + bob, P.w); px(8, 9 + bob, P.w);
    // Yellow wheelhouse cabin
    for (let y = 9; y <= 13; y++) for (let x = 10; x <= 14; x++) px(x, y + bob, x === 14 ? P.Y : P.y);
    px(10, 8 + bob, P.w); px(11, 8 + bob, P.w); px(12, 8 + bob, P.w); px(13, 8 + bob, P.w);
    px(11, 10 + bob, P.B); px(13, 10 + bob, P.B);
    // Lower deck & red hull
    for (let x = 6; x <= 16; x++) px(x, 13 + bob, P.y);
    for (let y = 14; y <= 16; y++) for (let x = 4 + (y === 16 ? 1 : 0); x <= 19 - (y === 16 ? 1 : 0); x++) px(x, y + bob, y === 16 ? P.R : P.r);
    // Rubber bumper tires
    px(7, 15 + bob, P.g); px(11, 15 + bob, P.g); px(15, 15 + bob, P.g);
    // Blue harbor waves
    for (let x = 3; x <= 20; x++) {
      const wy = 17 + ((x + Math.floor(f / 4)) % 4 < 2 ? 0 : 1);
      px(x, wy, (x + Math.floor(f / 3)) % 3 === 0 ? P.w : P.B);
      px(x, wy + 1, P.b);
    }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return yellow_harbor_tugboat_8bit;
},
function(){
const stone_dovecote_tower_8bit = (() => {
  // 石造りの鳩舎塔　12fps・48コマ
  const S = 24, N = 48, K = "#231922";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s0: "#6e6974", s1: "#a8a2ac", s2: "#d6d0d0", r0: "#8c2c24", r1: "#d04e36", w: "#6e4226", g: "#549642", W: "#ffffff", b: "#f0a430" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Conical terracotta roof
    for (let y = 3; y <= 9; y++) {
      const hw = (y - 3) * 0.95 + 0.5;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) px(x, y, x > 12 ? P.r0 : P.r1);
    }
    // Stone tower wall
    for (let y = 10; y <= 19; y++) for (let x = 7; x <= 16; x++) {
      px(x, y, x > 13 ? P.s0 : ((x + y) % 3 === 0 ? P.s2 : P.s1));
    }
    // Nest holes & wooden door
    px(9, 12, K); px(14, 12, K);
    px(11, 11, K); px(12, 11, K); px(11, 12, K); px(12, 12, K);
    px(10, 13, P.w); px(11, 13, P.w); px(12, 13, P.w); px(13, 13, P.w);
    for (let y = 16; y <= 19; y++) { px(11, y, P.w); px(12, y, P.w); }
    // Grass base
    for (let x = 5; x <= 18; x++) px(x, 20, P.g);
    // White dove peeking & flapping!
    const fy = f % 24 < 12 ? 0 : -1;
    px(11, 12 + fy, P.W); px(12, 12 + fy, P.W); px(13, 12 + fy, P.b);
    const flap = f % 12 < 6 ? 1 : 0;
    px(10, 11 + fy + flap, P.W); px(14, 11 + fy + flap, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return stone_dovecote_tower_8bit;
}
]);

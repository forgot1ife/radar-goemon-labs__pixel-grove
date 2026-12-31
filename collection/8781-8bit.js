window.pixelBatch("8781-8bit",[
function(){
const food_korean_gimbap_rolls_8bit = (() => {
  // 彩り具材が渦巻くごま油香る韓国海苔巻き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    part(() => {
      ell(11.5, 16, 9, 4.5, "#a8b8e4");
      ell(11.5, 15, 8, 3.5, "#eef4ff");
    });
    function roll(x, y) {
      part(() => {
        art(x, y, [
          ".kkkkk.",
          "kwwwwwk",
          "kwYYGwk",
          "kwORGwk",
          "kwOPPwk",
          "kkwwwkk",
          ".kkkkk."
        ], { k: "#1f4038", w: "#fffdf0", Y: "#ffd21e", G: "#3cac3c", O: "#ff7a1a", R: "#e83c48", P: "#ff8cb0" });
      });
    }
    const hop = f < 16 ? Math.round(Math.sin(f / 16 * Math.PI) * 2) : 0;
    roll(9, 3);
    roll(3, 7);
    roll(14, 7);
    roll(6, 12);
    roll(12, 12 - hop);
    // ごま油の照りと白ごま
    const s = Math.floor(f / 8) % 5;
    const [x, y] = [[9, 3], [3, 7], [14, 7], [6, 12], [12, 12 - hop]][s];
    px(x + 2, y, "#8ce8c8"); px(x + 1, y + 1, "#ffffff");
    for (const [a, b] of [[12, 4], [5, 9], [18, 8], [9, 13], [16, 13 - hop]]) px(a, b, "#e8bc50");
    spark(f, 12, 4, 4, "#ffb820");
    spark(f, 34, 19, 4, "#ffb820");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return food_korean_gimbap_rolls_8bit;
},
function(){
const med_pharmacy_balance_8bit = (() => {
  // 薬粉を正確に量るガラス箱の調剤秤　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const tilt = f < 36 ? Math.round(Math.sin(f / 36 * Math.PI * 6) * (1.4 - f / 45)) : 0;
    // ガラス
    rect(5, 5, 14, 12, "#d4f0fa");
    for (let y = 5; y < 17; y++) {
      const x = Math.floor(f / 2) - (y - 5) - 2;
      if (x >= 5 && x < 19) px(x, y, "#ffffff");
    }
    // 木枠
    rect(3, 3, 18, 2, "#a05a28");
    rect(3, 3, 18, 1, "#d8934c");
    rect(3, 5, 2, 12, "#a05a28"); rect(19, 5, 2, 12, "#7a3e1c");
    rect(3, 17, 18, 4, "#a05a28");
    rect(3, 17, 18, 1, "#d8934c");
    rect(5, 19, 5, 1, "#5e2c14"); rect(14, 19, 5, 1, "#5e2c14");
    px(7, 19, "#ffd040"); px(16, 19, "#ffd040");
    // 真鍮の支柱と天秤棒
    rect(11, 6, 2, 11, "#e0a420");
    rect(11, 6, 1, 11, "#ffe070");
    rect(9, 16, 6, 1, "#c08410");
    line(7, 8 - tilt, 16, 8 + tilt, "#c08410");
    px(11, 5, "#ffe070"); px(12, 5, "#ffe070");
    for (const [x, s] of [[7, -1], [16, 1]]) {
      const top_ = 8 + s * tilt;
      const y = 14 + s * tilt;
      line(x, top_, x - 1, y - 1, "#8a6420"); line(x, top_, x + 1, y - 1, "#8a6420");
      rect(x - 2, y, 5, 1, "#8c9cc0");
      rect(x - 1, y + 1, 3, 1, "#5c6c94");
      if (s < 0) { rect(x - 1, y - 1, 3, 1, "#ffffff"); }
      else { rect(x, y - 1, 2, 1, "#c08410"); }
      px(x, top_, "#ffd040");
    }
    // 中央の針
    line(12, 9, 12 + tilt, 13, "#e02838");
    px(11, 8, "#fff0a0");
    spark(f, 37, 17, 6, "#38a8ff");
    spark(f, 5, 20, 3, "#ffc020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_pharmacy_balance_8bit;
},
function(){
const body_hand_shadow_rabbit_8bit = (() => {
  // 両手で耳を立てる手影絵のうさぎ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    const a = Math.round(Math.sin(t * 4));
    const b = -a;
    // 後ろの影絵うさぎ
    part(() => {
      rect(13 + Math.round(Math.sin(t * 2)), 3 + (a > 0 ? 1 : 0), 2, 4, "#4c3c74");
      rect(13, 6, 2, 5, "#4c3c74");
      rect(18 + Math.round(Math.sin(t * 2 + 1.6)), 3 + (b > 0 ? 1 : 0), 2, 4, "#4c3c74");
      rect(18, 6, 2, 5, "#4c3c74");
      ell(16.5, 11.5, 4.5, 3.5, "#4c3c74");
      rect(15, 14, 6, 5, "#4c3c74");
    });
    if (f < 40 || f > 42) px(18, 11, "#fff0a0");
    // 二本の指の耳
    for (const [x, m] of [[4, a], [9, b]]) {
      part(() => {
        const y = 4 + (m > 0 ? 1 : 0);
        const lean = x < 6 ? Math.min(0, m) : Math.max(0, -m);
        rect(x + lean, y, 3, 4, "#ffc498");
        rect(x, y + 4, 3, 10 - y, "#ffc498");
        px(x + lean + 1, y, "#fff0e0");
        rect(x + lean, y + 1, 1, 3, "#ffe0c4");
        rect(x + lean + 2, y + 1, 1, 3, "#e48c6c");
      });
    }
    // 重ねた両手
    part(() => {
      art(3, 11, [
        ".SSSSSSSSS.",
        "SSSSSSSSSSd",
        "SSSSSSSSSSSd",
        "SSSSSdddSSSd",
        "SSSSSSSSSSd.",
        ".dSSSSSSSd.."
      ], { S: "#ffc498", d: "#e48c6c" });
      px(7, 13, K); px(6, 13, K); px(6, 12, "#fff0e0");
    });
    part(() => { art(3, 17, ["BBBBB.", "bBBBBB", ".bBBBB"], { B: "#38a0e0", b: "#1c68ac" }); line(4, 17, 8, 17, "#ffffff"); });
    part(() => { art(9, 17, [".PPPPP", "PPPPPp", "PPPPp."], { P: "#f46480", p: "#b83458" }); line(10, 17, 14, 17, "#ffffff"); });
    if (f % 16 < 8) { dot(3, 3, "#ffa018"); dot(2, 2, "#ffa018"); dot(14, 2, "#ffa018"); dot(14, 1, "#ffa018"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_hand_shadow_rabbit_8bit;
},
function(){
const play_soma_cube_puzzle_8bit = (() => {
  // 七つの立体木片が組まれるソーマ立方体　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const lift = Math.round((1 - Math.cos(t)) * 1.5);
    const cx = 11.5, y0 = 4;
    const colors = {
      R: ["#ff6a60", "#d02c38", "#8c1830"],
      B: ["#6cd0ff", "#2484e0", "#14509c"],
      Y: ["#ffe858", "#f0a814", "#a86c08"],
      G: ["#74e874", "#28a448", "#146434"]
    };
    const faces = [
      ["RYY", "RRB", "GBB"],
      ["GBB", "GGY", "GYY"],
      ["BBY", "RRY", "RGG"]
    ];
    const moving = (i, j) => i + j > 2;
    const cells = [];
    for (let y = y0; y <= 21; y++) {
      for (let x = 2; x < 22; x++) {
        const dx = x - cx;
        if (Math.abs(dx) > 9) continue;
        const u = (dx / 9 + (y - y0) / 4.5) / 2, v = ((y - y0) / 4.5 - dx / 9) / 2;
        let face, a, b;
        if (u >= 0 && v >= 0 && u <= 1 && v <= 1) {
          face = 0; a = u * 3; b = v * 3;
        } else {
          const s = (y - (y0 + 9 - Math.abs(dx) / 2)) / 8;
          if (s < 0 || s > 1) continue;
          face = dx < 0 ? 1 : 2;
          a = (dx < 0 ? dx + 9 : dx) / 3; b = s * 3;
        }
        const i = Math.min(2, Math.floor(a)), j = Math.min(2, Math.floor(b));
        cells.push({ x, y, face, i, j, id: face ? faces[face][j][i] : faces[0][j][i] });
      }
    }
    const at = new Map(cells.map(c => [c.y * S + c.x, c]));
    const ink = c => {
      const n = at.get((c.y + 1) * S + c.x), m = at.get(c.y * S + c.x + 1);
      const seam = [n, m].some(q => q && q.face === c.face && q.id !== c.id);
      return seam ? K : colors[c.id][c.face];
    };
    for (const c of cells) {
      const hole = c.face === 0 && moving(c.i, c.j) && lift > 0;
      px(c.x, c.y, hole ? "#4a2a30" : ink(c));
    }
    // 3面を分ける明るい稜線
    for (let k = 0; k <= 8; k++) {
      px(3 + k, 8.6 + k / 2, "#fff4d0");
      px(20 - k, 8.6 + k / 2, "#fff4d0");
    }
    line(11, 13, 11, 20, "#fff4d0");
    // 青いパーツがすっと浮いて合体する
    part(() => {
      for (const c of cells) {
        if (c.face !== 0 || !moving(c.i, c.j)) continue;
        for (let h = 1; h <= 2; h++) if (lift > 0) px(c.x, c.y - lift + h, "#14509c");
      }
      for (const c of cells) {
        if (c.face !== 0 || !moving(c.i, c.j)) continue;
        const n = at.get((c.y + 1) * S + c.x);
        const seam = n && n.face === 0 && (n.i !== c.i || n.j !== c.j);
        px(c.x, c.y - lift, seam ? "#2484e0" : "#7cd8ff");
      }
    });
    spark(f, 14, 3, 5, "#ffc020");
    spark(f, 36, 20, 4, "#48b0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return play_soma_cube_puzzle_8bit;
},
function(){
const appl_electric_pet_dryer_box_8bit = (() => {
  // ペットを温風で乾かす丸窓の乾燥ハウス　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    // 丸みのある家型の本体
    art(4, 2, [
      "....WWWWWWWW....",
      "..WWWWWWWWWWWW..",
      ".WWWWWWWWWWWWWw.",
      "WWWWWWWWWWWWWWWw",
      "WWWWWWWWWWWWWWWw"
    ], { W: "#f8faff", w: "#b8c4e0" });
    rect(4, 7, 15, 12, "#f8faff");
    rect(19, 7, 1, 12, "#b8c4e0");
    rect(4, 16, 16, 3, "#dce4f6");
    rect(5, 19, 3, 2, "#7484ac"); rect(16, 19, 3, 2, "#7484ac");
    // 丸い透明窓と子犬
    part(() => { ell(11.5, 9.5, 5.6, 5.6, "#8494bc"); });
    ell(11.5, 9.5, 4.6, 4.6, "#bce8fc");
    part(() => {
      const y = f % 24 < 12 ? 0 : 1;
      art(8, 7 + y, [
        ".DTTTTD.",
        "DDTTTTDD",
        "DDKTTKDD",
        "D.TWWT.D",
        "..WKKW..",
        "...PP..."
      ], { D: "#9a5424", T: "#f0a850", K: K, W: "#fff0d8", P: "#ff7088" });
    });
    px(8, 6, "#ffffff"); px(9, 6, "#ffffff"); px(7, 7, "#ffffff");
    // 温風の渦
    for (let i = 0; i < 3; i++) {
      const a = t * 2 + i * Math.PI * 2 / 3;
      for (let k = 0; k < 3; k++) {
        const x = Math.round(11.5 + Math.cos(a - k * 0.25) * 4.4), y = Math.round(9.5 + Math.sin(a - k * 0.25) * 4.4);
        px(x, y, k ? "#ffb860" : "#ff8a24");
      }
    }
    // 吹き出し口と操作つまみ
    rect(6, 17, 9, 2, "#3c4870");
    for (let x = 6; x < 15; x++) if ((x - Math.floor(f / 3) + 48) % 4 < 2) px(x, 17, "#ffa038");
    rect(16, 17, 2, 2, "#ff8a24"); px(16, 17, "#ffd878");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return appl_electric_pet_dryer_box_8bit;
},
function(){
const stat_japanese_origami_case_8bit = (() => {
  // 折り紙を綺麗にしまう透明な仕切りケース　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const sheets = ["#f04050", "#ff8c20", "#ffd820", "#48c048", "#28b8e8", "#3868e0", "#a050d8"];
    // 開いた透明のふた
    part(() => {
      line(17, 3, 20, 7, "#d8f4ff");
      line(18, 3, 20, 6, "#8cc8e8");
    });
    // 段になった七色の折り紙
    part(() => {
      sheets.forEach((c, i) => {
        const x = 7 - Math.floor(i / 2), y = 3 + i * 2;
        const flip = Math.max(0, Math.sin(t * 2 - i * 0.7));
        rect(x, y, 12, 2, c);
        rect(x, y, 11, 1, c);
        px(x, y, "#ffffff");
        if (flip > 0.5) {
          px(x + 11, y, "");
          px(x + 11, y - 1, c); px(x + 12, y - 1, c); px(x + 12, y - 2, flip > 0.85 ? "#ffffff" : c);
        }
      });
    });
    // 透明ケースの手前板
    part(() => {
      rect(3, 16, 17, 5, "#c4e8f8");
      rect(3, 16, 17, 1, "#ffffff");
      rect(3, 20, 17, 1, "#7cb4dc");
      sheets.forEach((c, i) => px(5 + i * 2, 18, c));
    });
    const s = f % 24;
    if (s < 12) { px(4 + s, 19, "#ffffff"); px(5 + s, 18, "#ffffff"); px(6 + s, 17, "#ffffff"); }
    spark(f, 10, 4, 5, "#ffb820");
    spark(f, 32, 20, 13, "#38a8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return stat_japanese_origami_case_8bit;
},
function(){
const furn_tansu_chest_iron_8bit = (() => {
  // 黒い飾り金具が重厚な階段なしの仙台箪笥　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    // 漆塗りの箱と脚
    rect(3, 4, 18, 2, "#c4502c");
    rect(3, 6, 18, 13, "#8c2418");
    rect(3, 19, 18, 1, "#5c140c");
    rect(3, 20, 3, 2, "#3c1010"); rect(18, 20, 3, 2, "#3c1010");
    // 引き出しの溝
    rect(3, 10, 18, 1, "#4a100c"); rect(3, 15, 18, 1, "#4a100c");
    rect(4, 7, 16, 1, "#b03c20");
    // 黒い鉄金具
    for (const [x, sx] of [[3, 1], [20, -1]]) {
      for (const [y, sy] of [[5, 1], [18, -1]]) {
        rect(Math.min(x, x + sx * 2), y, 3, 1, "#2a2438");
        rect(x, Math.min(y, y + sy * 2), 1, 3, "#2a2438");
        px(x + sx, y + sy, "#8c84a8");
      }
    }
    // 丸い錠前
    part(() => { ell(11.5, 10.5, 3, 3, "#2a2438"); });
    px(11, 8, "#ffd048"); px(12, 8, "#ffd048"); px(11, 13, "#ffd048"); px(12, 13, "#ffd048");
    px(9, 10, "#ffd048"); px(9, 11, "#ffd048"); px(14, 10, "#ffd048"); px(14, 11, "#ffd048");
    rect(11, 10, 2, 2, "#fff0a0");
    // 横の取っ手と中央下の引き手
    for (const x of [5, 16]) {
      rect(x, 12, 3, 1, "#2a2438"); px(x, 13, "#2a2438"); px(x + 2, 13, "#2a2438");
      px(x + 1, 12, "#8c84a8");
    }
    const swing = Math.round(Math.sin(t * 3));
    px(11, 16, "#ffd048"); px(12, 16, "#ffd048");
    line(11, 16, 10 + swing, 18, "#2a2438"); line(12, 16, 13 + swing, 18, "#2a2438");
    rect(11 + swing, 18, 2, 1, "#2a2438");
    // 艶が横切る
    const s = f % 48 - 6;
    for (let y = 4; y < 10; y++) {
      const x = s - (y - 4);
      const c = x >= 0 && g[y * S + x];
      if (c === "#8c2418" || c === "#c4502c" || c === "#b03c20") px(x, y, "#ff9060");
    }
    spark(f, 20, 17, 7, "#ffc838");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return furn_tansu_chest_iron_8bit;
},
function(){
const dev_pipe_inspection_camera_8bit = (() => {
  // 長い黄色コイル線の先に光る管内カメラ機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    // 小さなモニター
    part(() => {
      rect(11, 2, 10, 8, "#8c9cc4");
      rect(11, 2, 10, 1, "#d0dcf4");
      rect(12, 3, 8, 6, "#123838");
    });
    for (let x = 12; x < 20; x++) {
      const k = (x + Math.floor(f / 2)) % 8;
      const y = [6, 6, 5, 3, 8, 6, 6, 5][k];
      px(x, y, "#50ff98");
      if (k === 4) { px(x, 5, "#50ff98"); px(x, 6, "#50ff98"); px(x, 7, "#50ff98"); }
    }
    rect(15, 10, 2, 2, "#60709c");
    // 赤いリールと黄色いケーブル
    part(() => {
      line(3, 20, 7, 15, "#7884a8"); line(10, 20, 7, 15, "#7884a8"); rect(3, 20, 9, 1, "#7884a8");
    });
    part(() => {
      ell(7, 12.5, 4.6, 4.6, "#e03038");
      ell(7, 12.5, 2.6, 2.6, "#ffd428");
      ell(7, 12.5, 1, 1, "#c4303c");
    });
    px(5, 9, "#ff9088"); px(6, 8, "#ff9088"); px(4, 10, "#ff9088");
    const spin = t * 2;
    px(7 + Math.cos(spin) * 2, 12.5 + Math.sin(spin) * 2, "#b07808");
    part(() => {
      for (const [a, b, c, d] of [[9, 15, 10, 18], [10, 18, 13, 20], [13, 20, 15, 19], [15, 19, 16, 17]]) {
        line(a, b, c, d, "#ffd428");
        line(a + 1, b, c + 1, d, "#d89810");
      }
    });
    // カメラヘッドと白いLED
    part(() => {
      ell(17.5, 15.5, 3, 3, "#3c4868");
      ell(17.5, 15.5, 1.6, 1.6, "#101828");
    });
    const on = f % 24 < 16;
    px(17, 15, on ? "#ffffff" : "#6080b0");
    for (const [x, y] of [[16, 14], [19, 14], [16, 17], [19, 17]]) px(x, y, on ? "#fff8b0" : "#8c98b8");
    if (on) { dot(21, 19, "#ffb818"); dot(20, 20, "#ffb818"); dot(22, 16, "#ffb818"); dot(18, 20, "#ffb818"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_pipe_inspection_camera_8bit;
},
function(){
const street_ski_lift_ticket_gate_8bit = (() => {
  // スキー場入口で棒が回る黄色いリフト改札機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    // 雪の土台
    part(() => {
      ell(11.5, 19, 9, 2.4, "#cce4fa");
      ell(10, 18, 6, 1.6, "#ffffff");
    });
    // 黄色い改札柱
    part(() => {
      rect(6, 3, 4, 1, "#ffd020");
      rect(5, 4, 6, 14, "#ffd020");
      rect(5, 4, 1, 14, "#fff080");
      rect(9, 4, 2, 14, "#e09808");
      rect(6, 10, 3, 2, "#e83840");
      rect(5, 15, 6, 1, "#3c3450"); rect(5, 17, 6, 1, "#3c3450");
    });
    const flash = f >= 8 && f < 18 && f % 4 < 2;
    part(() => { ell(7.5, 7, 2.5, 2.5, flash ? "#b8f4ff" : "#2888e8"); });
    px(7, 6, "#ffffff");
    if (flash) { dot(3, 6, "#20b8f8"); dot(3, 3, "#20b8f8"); dot(13, 3, "#20b8f8"); dot(13, 6, "#20b8f8"); }
    // 三本の回転バー
    const u = Math.max(0, Math.min(1, (f - 16) / 24));
    const rot = u * u * (3 - 2 * u) * Math.PI * 2 + 0.3;
    const bars = [0, 1, 2].map(i => rot + i * Math.PI * 2 / 3).sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of bars) {
      part(() => {
        const x = 13 + Math.cos(a) * 7, y = 12 + Math.sin(a) * 4.4;
        line(13, 12, x, y, "#c4d4f4");
        line(13, 13, x, y + 1, "#5c6c9c");
        rect(Math.round(x), Math.round(y), 2, 2, "#e83840");
      });
    }
    part(() => { rect(11, 11, 3, 3, "#8c9cc4"); px(12, 11, "#ffffff"); });
    spark(f, 30, 19, 5, "#48b0ff");
    spark(f, 2, 4, 20, "#48b0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_ski_lift_ticket_gate_8bit;
},
function(){
const sci_seismic_wave_globe_8bit = (() => {
  // 地震波のP波S波が地球を伝わる断面模型　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    const cx = 11.5, cy = 12.5, R = 9;
    for (let y = 2; y < 22; y++) {
      for (let x = 2; x < 22; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > R + 0.3) continue;
        const core = r < 4;
        let c = r > 7.7 ? (x < cx ? "#48b4f4" : "#2470c8") : r > 6 ? "#b84414" : core ? (r < 2 ? "#fff088" : "#ffc024") : "#e8701c";
        if (r > 7.7 && ((x < 6 && y < 11) || (x > 16 && y > 13))) c = "#40b858";
        // 震源から広がる波。核に入ると遅れて曲がる
        if (r <= 7.7) {
          const d = Math.hypot(x - cx, y - (cy - R)) + (core ? (4 - r) * 1.1 : 0);
          for (let k = 0; k < 2; k++) {
            const front = ((f + k * 24) % 48) * 0.46;
            if (Math.abs(d - front) < 0.7) c = core ? "#ff5828" : "#fff45c";
            else if (Math.abs(d - front + 2.4) < 0.6) c = "#e02438";
          }
        }
        px(x, y, c);
      }
    }
    px(5, 6, "#b8e8ff"); px(6, 5, "#b8e8ff");
    // 震源
    part(() => {
      rect(10, 4, 4, 1, "#ff2848");
      rect(11, 5, 2, 1, "#ff2848");
    });
    px(11, 4, "#ffffff");
    if (f % 24 < 8) { dot(8, 2, "#ff3858"); dot(15, 2, "#ff3858"); dot(7, 3, "#ff3858"); dot(16, 3, "#ff3858"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_seismic_wave_globe_8bit;
}
]);

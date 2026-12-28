window.pixelBatch("6361-8bit",[
function(){
const diving_puffin_chick_8bit = (() => {
  // よちよち歩くツノメドリ雛　12fps・48コマ
  const S = 24, N = 48;
  const K = "#17131f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const w = Math.sin(f / 24 * Math.PI * 2);
    const x = Math.round(w * 1.2), step = w > 0.3 ? 1 : w < -0.3 ? -1 : 0;
    const flap = f % 12 < 6;
    part(() => {
      box(6 + x, 19 - (step > 0 ? 1 : 0), 4, 2, "#ff9428");
      box(13 + x, 19 - (step < 0 ? 1 : 0), 4, 2, "#ff9428");
      px(6 + x, 20 - (step > 0 ? 1 : 0), "#d8601c"); px(16 + x, 20 - (step < 0 ? 1 : 0), "#d8601c");
    });
    // 翼
    for (const side of [-1, 1]) {
      part(() => {
        const sx = side < 0 ? 6 + x : 17 + x;
        if (flap) { line(sx, 13, sx + side * 2, 10, "#4c4660"); line(sx, 14, sx + side * 2, 11, "#4c4660"); line(sx, 15, sx + side * 2, 13, "#353046"); }
        else { line(sx, 13, sx + side * 2, 17, "#4c4660"); line(sx, 14, sx + side, 17, "#353046"); }
      });
    }
    part(() => {
      ell(11.5 + x, 14.5, 6, 4.8, "#4c4660");
      ell(11.5 + x, 15.5, 4, 3.4, "#e8e6f0");
      box(10 + x, 14, 4, 1, "#ffffff");
    });
    part(() => {
      const hx = x + step;
      ell(11.5 + hx, 8.5, 5.6, 5, "#4c4660");
      px(11 + hx, 3, "#4c4660"); px(12 + hx, 2, "#4c4660");
      box(9 + hx, 4, 3, 1, "#7c7496");
      ell(8.8 + hx, 9.6, 2.4, 2.4, "#fffdf8");
      ell(14.2 + hx, 9.6, 2.4, 2.4, "#fffdf8");
      const blink = f % 48 >= 42 && f % 48 < 45;
      box(9 + hx, 8, 1, blink ? 1 : 2, "#17131f"); box(14 + hx, 8, 1, blink ? 1 : 2, "#17131f");
      box(10 + hx, 11, 4, 1, "#ffb428"); box(10 + hx, 12, 4, 1, "#ff6a28"); box(11 + hx, 13, 2, 1, "#d83c24");
      px(10 + hx, 11, "#ffe07a");
    });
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
return diving_puffin_chick_8bit;
},
function(){
const crispy_garlic_toast_8bit = (() => {
  // 香ばしいガーリックトースト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1c14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      ell(11.5, 16, 8.8, 4.8, "#8c4a1c");
      ell(11.5, 14, 8.8, 5, "#c4742a");
      ell(11.5, 13.6, 7.2, 3.8, "#f8c04c");
      ell(11.5, 13.4, 5.6, 2.8, "#ffe07c");
      for (const [x, y] of [[5, 13], [7, 16], [16, 12], [18, 14], [15, 16], [8, 11]]) px(x, y, "#dc9430");
      for (const [x, y] of [[4, 14], [9, 10], [17, 16], [13, 10]]) px(x, y, "#9c5420");
      for (const [x, y] of [[6, 19], [10, 20], [15, 19]]) px(x, y, "#6c3414");
    });
    // 溶けるバター
    part(() => {
      box(9, 11, 6, 3, "#fff4ac");
      box(9, 11, 5, 1, "#fffce0");
      box(14, 12, 1, 2, "#f8cc48");
      box(8, 14, 7, 1, "#ffec7c");
    });
    for (const [x, y] of [[7, 12], [10, 15], [15, 14], [16, 13], [12, 11], [8, 14]]) px(x, y, "#3c9430");
    for (const [x, y] of [[8, 12], [11, 15], [15, 15], [13, 11]]) px(x, y, "#7cc83c");
    // 脂の照り
    const s = f % 24;
    if (s < 14) {
      const x = 5 + s;
      px(x, 13, "#ffffff"); px(x - 1, 14, "#fffbd8"); px(x + 1, 12, "#fffbd8");
    }
    for (let k = 0; k < 3; k++) {
      const x = 6 + k * 5;
      for (let j = 0; j < 6; j++) {
        const y = 8 - j;
        if ((j - Math.floor(f / 3) + k * 2 + 48) % 8 >= 4) continue;
        dot(x + Math.round(Math.sin(j * 1.1 - f * Math.PI / 12 + k * 2)), y, "#948cb0");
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
return crispy_garlic_toast_8bit;
},
function(){
const blinking_eyelid_lash_8bit = (() => {
  // ぱちりと瞬くまつげの瞳　12fps・48コマ
  const S = 24, N = 48;
  const K = "#8c4434";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const close = [18, 19, 20, 21, 22, 23, 24].indexOf(f);
    const c = close < 0 ? 0 : [0.35, 0.7, 1, 1, 1, 0.65, 0.3][close];
    const lid = [];
    for (let x = 3; x <= 20; x++) {
      const k = Math.sqrt(Math.max(0, 1 - ((x - 11.5) / 9) ** 2));
      const top = Math.round(13 - 5.6 * k), bot = Math.round(13 + 4.6 * k);
      const edge = Math.round(top + (bot - 1 - top) * c);
      lid[x] = edge;
      for (let y = top - 1; y <= bot; y++) {
        if (y < edge) px(x, y, y === top - 1 ? "#d88870" : "#f4b49c");
        else {
          let col = y === edge + 1 ? "#d8cce4" : "#fffdfa";
          const d = (x - 11.5) ** 2 + (y - 13) ** 2;
          if (d <= 18) col = d > 11 ? "#8c3c10" : y > 13 ? "#ffc42c" : "#e08418";
          if (d <= 3) col = "#241420";
          px(x, y, col);
        }
      }
      px(x, bot, "#c87464");
    }
    // ハイライト
    const glint = f % 16 < 8;
    for (const [x, y] of [[9, 11], [10, 11], [9, 12]]) if (y > lid[x]) px(x, y, "#ffffff");
    if (13 > lid[14] && glint) px(14, 15, "#fff6c0");
    for (let x = 3; x <= 20; x++) {
      px(x, lid[x], "#241420");
    }
    // まつげ
    const dir = c > 0.6 ? 1 : -1;
    for (const [x, ox] of [[4, -1], [7, -1], [10, 0], [13, 0], [16, 1], [19, 1]]) {
      for (let k = 1; k <= 3; k++) dot(x + (k > 1 ? ox : 0), lid[x] + dir * k, "#241420");
    }
    if (f >= 30 && f < 38) spark(19, 4, f >= 32 && f < 36 ? 2 : 1, "#ffb820");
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
return blinking_eyelid_lash_8bit;
},
function(){
const glass_mortar_pestle_8bit = (() => {
  // 調剤用のガラス乳鉢と棒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e3058";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f / 24 * Math.PI * 2;
    const tx = 10.5 + Math.cos(a) * 3, ty = 15 + Math.sin(a) * 0.8;
    const hx = 16 + Math.cos(a) * 2.5, hy = 4 + Math.sin(a) * 0.8;
    part(() => {
      for (let j = 0; j < 8; j++) {
        const half = [8.5, 8.5, 8, 7.5, 6.5, 5.5, 4, 3][j];
        for (let x = Math.ceil(11.5 - half); x <= Math.floor(11.5 + half); x++) {
          px(x, 11 + j, x < 6 ? "#e8faff" : x > 16 ? "#6ea4d4" : "#b4e0f8");
        }
      }
      box(7, 19, 10, 2, "#7cb4e0"); box(8, 19, 4, 1, "#d8f4ff");
      ell(11.5, 11, 8.5, 2.6, "#f0fcff");
      ell(11.5, 11.2, 6.8, 1.6, "#5c94c8");
      box(7, 16, 10, 2, "#fffefa"); box(9, 15, 6, 1, "#fffefa"); box(8, 18, 8, 1, "#d8dcee");
    });
    part(() => {
      line(tx, ty, hx, hy, "#d4f0ff");
      line(tx + 1, ty, hx + 1, hy, "#80b0dc");
      ell(tx + 0.5, ty, 1.8, 1.6, "#e8f8ff");
      px(tx + 1, ty + 1, "#80b0dc");
      box(hx, hy - 1, 2, 2, "#f4fcff");
    });
    box(5, 14, 1, 3, "#ffffff"); px(6, 17, "#ffffff");
    // 舞い上がる白い粉
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 24;
      if (t > 16) continue;
      const x = [6, 14, 9, 17, 4][k] + Math.round(Math.sin(t / 3 + k)), y = 10 - Math.floor(t / 2.6);
      dot(x, y, "#ffffff"); dot(x + 1, y, "#8c94bc"); dot(x, y + 1, "#8c94bc");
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
return glass_mortar_pestle_8bit;
},
function(){
const cordless_garment_brush_8bit = (() => {
  // 充電式の電動ほこり取り機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22224a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 青い回転ブラシ
    const roll = Math.floor(f / 2);
    part(() => {
      for (let y = 12; y <= 20; y++) {
        for (let x = 5; x <= 16; x++) {
          if (((x - 10.5) / 5.8) ** 2 + ((y - 15.5) / 4.6) ** 2 > 1.05) continue;
          const s = (x + y * 2 + roll) % 6;
          px(x, y, s < 2 ? "#9ce4ff" : s < 4 ? "#2c90ec" : "#1c58b4");
        }
      }
      for (let i = 0; i < 6; i++) {
        if ((i + roll) % 2) continue;
        px(6 + i * 2, 20, "#2c90ec");
      }
    });
    // 持ち手
    part(() => {
      for (let k = 0; k < 4; k++) line(12 + k, 8 + (k > 1 ? 1 : 0), 17 + k * 0.7, 3 + k * 0.7, k < 2 ? "#ffffff" : "#c4cce4");
      box(18, 3, 2, 3, "#d8e0f4");
    });
    // 本体カバー
    part(() => {
      box(7, 8, 8, 1, "#ffffff");
      box(5, 9, 12, 2, "#ffffff");
      box(4, 11, 14, 2, "#eef2fc");
      box(4, 13, 14, 1, "#aab4d4");
      box(9, 10, 4, 2, "#2c90ec");
      px(9, 10, "#9ce4ff");
      px(15, 11, f % 24 < 16 ? "#2ce080" : "#168c54");
    });
    // 吸い込まれる糸くず
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      if (t > 18) continue;
      const u = t / 18;
      const x = [2, 3, 19][k] + ([5, 7, 14][k] - [2, 3, 19][k]) * u * u;
      const y = [12, 20, 20][k] + ([16, 17, 17][k] - [12, 20, 20][k]) * u;
      dot(x, y, "#ffffff"); dot(x + 1, y, "#7880a8"); dot(x, y - 1, "#7880a8"); dot(x - 1, y + 1, "#a8b0d0");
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
return cordless_garment_brush_8bit;
},
function(){
const tin_spinning_top_whistle_8bit = (() => {
  // 鳴るブリキの色独楽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1428";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const wob = Math.round(Math.sin(f / 24 * Math.PI * 2));
    const roll = Math.floor(f / 2);
    const cols = ["#ee3848", "#ffd22c", "#2c78e4"];
    part(() => {
      box(9 + wob, 3, 4, 2, "#e8eefc");
      box(10 + wob, 5, 2, 5, "#aab4d0");
      px(9 + wob, 3, "#ffffff"); px(12 + wob, 4, "#8892b4");
    });
    part(() => {
      const rows = [[7, 14], [5, 16], [3, 18], [2, 19], [2, 19], [3, 18], [5, 16], [7, 14], [9, 12]];
      rows.forEach(([a, b], j) => {
        for (let x = a; x <= b; x++) {
          const k = Math.floor((x - a + roll + (j > 5 ? 1 : 0)) / 3) % 3;
          let col = cols[k];
          if (j === 0 || (j < 3 && x < 8)) col = ["#ff8a8a", "#fff08c", "#7cbcff"][k];
          if (j > 5 || x > b - 2) col = ["#a81c38", "#d8941c", "#1c4ca0"][k];
          px(x + (j < 3 ? wob : 0), 9 + j, col);
        }
      });
      box(2, 12, 18, 1, "#f4f6ff");
      for (let x = 3 + (roll % 4); x < 19; x += 4) px(x, 13, "#2a1428");
    });
    part(() => { box(10, 18, 2, 1, "#c4cce4"); px(10, 19, "#8892b4"); px(10, 20, "#8892b4"); });
    // 飛び出す音符
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      if (t > 30) continue;
      const x = k ? 4 - Math.floor(t / 15) : 17 + Math.floor(t / 15);
      const y = 8 - Math.floor(t / 6);
      const c = k ? "#1c9c8c" : "#e0308c";
      dot(x, y, c); dot(x, y + 1, c); dot(x, y + 2, c); dot(x - 1, y + 2, c); dot(x - 1, y + 3, c); dot(x, y + 3, c);
      dot(x + 1, y, c); dot(x + 2, y + 1, c);
    }
    if (f % 12 < 6) { dot(1, 16, "#8c84a8"); dot(2, 17, "#8c84a8"); dot(20, 16, "#8c84a8"); dot(19, 17, "#8c84a8"); }
    else { dot(3, 18, "#8c84a8"); dot(4, 18, "#8c84a8"); dot(17, 18, "#8c84a8"); dot(18, 18, "#8c84a8"); }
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
return tin_spinning_top_whistle_8bit;
},
function(){
const ceramic_ink_dish_8bit = (() => {
  // 青い花柄の陶器インク皿　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1a1c48";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      ell(11.5, 15, 9, 5.4, "#c8d0ec");
      ell(11.5, 14, 9, 5, "#dfe6fa");
    });
    part(() => {
      ell(11.5, 11.5, 9, 5.2, "#ffffff");
      ell(11.5, 11.8, 6.8, 3.6, "#b4bede");
      ell(11.5, 12.2, 6.4, 3.2, "#1c2c84");
      ell(11.5, 13, 5, 2.2, "#14205c");
    });
    // 水面の波紋
    const t = f % 24;
    const rx = 1 + t / 24 * 5, ry = 0.5 + t / 24 * 2.4;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      if (t < 20) px(11.5 + Math.cos(a) * rx, 12.2 + Math.sin(a) * ry, t < 10 ? "#7ca4f4" : "#4466c4");
    }
    px(8, 11, "#ffffff"); px(9, 10, "#ffffff"); px(10, 10, "#a8c4ff");
    // 縁の青い小花
    for (const [x, y] of [[6, 18], [12, 19], [18, 17]]) {
      px(x, y - 1, "#2c60d8"); px(x - 1, y, "#2c60d8"); px(x + 1, y, "#2c60d8"); px(x, y + 1, "#2c60d8");
      px(x, y, "#ffd23c");
    }
    px(9, 18, "#3c9c6c"); px(15, 18, "#3c9c6c");
    for (const [x, y] of [[4, 9], [19, 12]]) px(x, y, "#2c60d8");
    // 落ちるしずく
    if (f % 24 >= 16) {
      const y = 2 + (f % 24 - 16);
      dot(11, y, "#14205c"); dot(11, y + 1, "#2c48b4"); dot(10, y + 1, "#2c48b4");
    }
    if (f % 48 >= 4 && f % 48 < 12) spark(19, 6, f % 48 >= 6 && f % 48 < 10 ? 2 : 1, "#5c8cf0");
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
return ceramic_ink_dish_8bit;
},
function(){
const foldable_camp_table_8bit = (() => {
  // 折りたたみ木製キャンプ机　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c1620";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const y = f % 24 >= 8 && f % 24 < 16 ? 1 : 0;
    // 奥の脚と手前の交差脚
    part(() => {
      line(6, 12 + y, 16, 20, "#8a4c24"); line(7, 12 + y, 17, 20, "#8a4c24");
    });
    part(() => {
      line(16, 12 + y, 6, 20, "#d48c40"); line(17, 12 + y, 7, 20, "#b06c2c");
      box(5, 19, 3, 2, "#b06c2c"); box(15, 19, 3, 2, "#8a4c24");
    });
    part(() => { box(11, 15 + y, 2, 2, "#e8eefc"); px(12, 16 + y, "#8892b4"); });
    // すのこ天板
    part(() => {
      box(5, 6 + y, 14, 2, "#f4b45c");
      box(4, 8 + y, 16, 2, "#e8a048");
      box(3, 10 + y, 18, 1, "#f4b45c");
      box(3, 11 + y, 18, 2, "#a0602c");
      for (const x of [8, 12, 15]) {
        line(x, 6 + y, x - 1, 10 + y, "#8a4c24");
      }
      box(5, 6 + y, 14, 1, "#ffd488");
    });
    // 温かな陽射し
    const s = 3 + (f % 48) * 0.6;
    for (let j = 0; j < 5; j++) {
      const x = Math.round(s - j * 0.6);
      if (x >= 5 && x <= 18) { px(x, 6 + y + j, "#fff4c0"); px(x + 1, 6 + y + j, "#ffe088"); }
    }
    const t = f % 24;
    spark(19, 3, t < 6 ? 2 : 1, "#ffac20");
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
return foldable_camp_table_8bit;
},
function(){
const magnetic_levitation_top_8bit = (() => {
  // 磁力で宙に浮かぶコマ実験　12fps・48コマ
  const S = 24, N = 48;
  const K = "#161a44";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const y = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.4);
    const roll = Math.floor(f / 2);
    part(() => {
      ell(11.5, 18.2, 8.6, 2.2, "#14388c");
      ell(11.5, 16.9, 8.6, 2.2, "#2c74e4");
      ell(11.5, 16.8, 6, 1.3, "#6cc0ff");
      box(8, 17, 4, 1, "#c8f0ff");
    });
    part(() => {
      box(11, 3 + y, 2, 3, "#c4cce4");
      px(11, 3 + y, "#ffffff");
      const rows = [[9, 14], [6, 17], [5, 18], [7, 16], [9, 14], [11, 12]];
      rows.forEach(([a, b], j) => {
        for (let x = a; x <= b; x++) {
          const s = (x - a + roll) % 5;
          let col = s === 0 ? "#ffffff" : s < 3 ? "#c4cce4" : "#8c96bc";
          if (j === 3) col = s < 2 ? "#aab4d4" : "#6c769c";
          if (j > 3) col = s < 2 ? "#8c96bc" : "#565e84";
          px(x, 6 + j + y, col);
        }
      });
    });
    // 磁力の波紋と回転線
    const t = f % 12;
    const yy = 15 - Math.floor(t / 4);
    for (const x of [7, 9, 11, 12, 14, 16]) {
      if (yy > 12 + y + (x > 9 && x < 14 ? 0 : -1)) dot(x, yy + (x < 9 || x > 14 ? -1 : 0), "#3c94f4");
    }
    const side = f % 8 < 4;
    dot(3, 8 + y + (side ? 0 : 1), "#7c84b0"); dot(2, 8 + y + (side ? 0 : 1), "#7c84b0");
    dot(20, 8 + y + (side ? 1 : 0), "#7c84b0"); dot(21, 8 + y + (side ? 1 : 0), "#7c84b0");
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
return magnetic_levitation_top_8bit;
},
function(){
const portable_vinyl_spinner_8bit = (() => {
  // スーツケース型レコード機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24101c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 開いた蓋
    part(() => {
      box(4, 3, 14, 9, "#e0343c");
      box(5, 4, 12, 7, "#ffe8bc");
      box(5, 4, 12, 1, "#d8b880");
      box(7, 6, 7, 4, "#48a4a0");
      box(8, 7, 2, 2, "#ffd23c"); box(11, 7, 2, 1, "#fffaf0"); box(11, 9, 2, 1, "#fffaf0");
    });
    // 本体
    part(() => {
      box(3, 12, 17, 7, "#f4545c");
      box(3, 19, 17, 2, "#a41c34");
      box(8, 19, 2, 1, "#ffd054"); box(14, 19, 2, 1, "#ffd054");
    });
    part(() => {
      ell(9.5, 15, 5.6, 3.2, "#2c2440");
      ell(9.5, 15, 3.8, 2, "#453a5c");
      box(8, 14, 4, 3, "#ffc02c");
      const a = f / 12 * Math.PI * 2;
      px(9.5 + Math.cos(a) * 1.4, 15 + Math.sin(a) * 0.9, "#e0343c");
      px(9.5 + Math.cos(a) * 4.6, 15 + Math.sin(a) * 2.6, "#c8c0e8");
      px(9.5 + Math.cos(a + 0.35) * 4.6, 15 + Math.sin(a + 0.35) * 2.6, "#8c80b0");
    });
    // アーム
    const n = f % 12 < 6 ? 0 : 1;
    part(() => {
      line(17, 13, 16, 16, "#e8eefc");
      line(16, 16, 13, 16 + n, "#e8eefc");
      box(16, 12, 3, 2, "#aab4d0");
    });
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      if (t > 36) continue;
      const x = 18 + Math.round(Math.sin(t / 6)), y = 11 - Math.floor(t / 5);
      const c = k ? "#1c8ce0" : "#d8288c";
      dot(x, y, c); dot(x, y + 1, c); dot(x, y + 2, c); dot(x - 1, y + 2, c); dot(x - 1, y + 3, c); dot(x, y + 3, c);
      dot(x + 1, y, c); dot(x + 2, y + 1, c);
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
return portable_vinyl_spinner_8bit;
}
]);

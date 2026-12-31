window.pixelBatch("8131-8bit",[
function(){
const floating_sauna_raft_8bit = (() => {
  // 湖上のサウナ舟　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const bob = Math.sin(f * Math.PI / 12) > 0.2 ? 1 : 0;
    // 黒い煙突
    rect(14, 6 + bob, 2, 6, "#4a4668"); rect(13, 5 + bob, 4, 1, "#6e6a90");
    // 小屋
    part(() => {
      rect(5, 10 + bob, 11, 6, "#d88a44");
      rect(5, 12 + bob, 11, 1, "#b2662c"); rect(5, 14 + bob, 11, 1, "#b2662c");
    });
    part(() => {
      poly([[10, 4.5 + bob], [17.5, 10 + bob], [3, 10 + bob]], "#3f8a62");
      rect(3, 9 + bob, 15, 1, "#2a6450"); line(5, 8 + bob, 9, 5 + bob, "#78c890");
    });
    const glow = f % 12 < 6 ? "#ffe878" : "#ffd040";
    rect(6, 11 + bob, 5, 4, "#6a3420"); rect(7, 12 + bob, 3, 2, glow); px(7, 12 + bob, "#ffffff");
    rect(12, 11 + bob, 3, 5, "#7a3e22"); rect(12, 11 + bob, 3, 1, "#f0c080"); px(14, 13 + bob, "#ffd040");
    // デッキの手すり
    rect(17, 13 + bob, 4, 1, "#f0c080"); rect(20, 14 + bob, 1, 2, "#c08048"); rect(17, 14 + bob, 1, 2, "#c08048");
    // 丸太いかだ
    part(() => {
      rect(3, 16 + bob, 18, 3, "#a85e30");
      for (let x = 3; x <= 18; x += 4) { rect(x + 1, 16 + bob, 2, 1, "#f0b870"); rect(x, 17 + bob, 4, 1, "#d8945a"); px(x + 1, 17 + bob, "#7a3e22"); px(x + 3, 18 + bob, "#5a2c20"); }
    });
    // 湖面
    part(() => {
      rect(3, 20, 18, 1, "#3090d8");
      for (let x = 3; x <= 20; x++) if ((x + Math.floor(f / 3)) % 6 < 2) px(x, 20, "#98e0ff");
    });
    // 昇る白煙
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      const x = 15.5 + t * 3.2 + Math.sin(t * 6) * 0.5, y = 3.8 - t * 1.6;
      part(() => ell(x, y, 1.4 - t * 0.5, 1.2 - t * 0.4, "#f4f0ff"));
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
return floating_sauna_raft_8bit;
},
function(){
const medical_vial_crimper_8bit = (() => {
  // 薬瓶クリンパ　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 締め具合 0..1
    const s = Math.max(0, Math.min(1, (f - 8) / 8, (34 - f) / 8));
    const q = Math.round(s * 2);
    // ガラス薬瓶
    rect(6, 11, 5, 1, "#bfe8f4");
    rect(4, 12, 9, 9, "#bfe8f4"); rect(5, 17, 7, 3, "#40c0c8");
    rect(4, 13, 9, 4, "#fff4dc"); rect(6, 14, 4, 1, "#e83850"); rect(7, 13, 2, 3, "#e83850"); px(5, 16, "#a0a0c0"); rect(8, 16, 4, 1, "#a0a0c0");
    px(5, 12, "#ffffff"); px(5, 18, "#ffffff"); px(5, 19, "#ffffff");
    // 銀蓋
    part(() => { rect(5, 8, 7, 3, "#c4cce0"); rect(5, 8, 7, 1, "#f4f8ff"); rect(5, 10 - (q > 1 ? 1 : 0), 7, 1, "#8890b0"); });
    // 上下のあご
    part(() => { line(5 , 4 + q, 10, 4 + q, "#d8e0f0"); line(5, 5 + q, 5, 6 + q, "#a8b0cc"); line(10, 4 + q, 14, 8, "#a8b0cc"); line(10, 5 + q, 13, 8, "#8890b0"); });
    part(() => { line(13, 11, 14, 9, "#a8b0cc"); line(12, 11 - q, 14, 10, "#d8e0f0"); px(12, 11 - q, "#f4f8ff"); });
    // 青い握り柄
    const up = 3 + q, lo = 16 - q;
    part(() => { line(15, 9, 19, up, "#2878e8"); line(16, 9, 20, up, "#1850b0"); line(16, 8, 19, up, "#60b8ff"); line(17, 9, 20, up + 1, "#1850b0"); });
    part(() => { line(15, 10, 19, lo, "#2878e8"); line(15, 11, 19, lo + 1, "#1850b0"); line(16, 10, 20, lo, "#60b8ff"); });
    part(() => { rect(13, 8, 3, 3, "#c4cce0"); px(14, 9, "#404868"); });
    spark(6, 8, f - 16, "#fff0a0");
    spark(11, 9, f - 21, "#fff0a0");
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
return medical_vial_crimper_8bit;
},
function(){
const baseball_bat_weight_ring_8bit = (() => {
  // バットの重りリング　12fps・36コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sw = Math.sin(f * Math.PI / 18);
    const a = -0.82 + sw * 0.2;
    const ux = Math.cos(a), uy = Math.sin(a);
    const bx = 5.2 - sw * 0.4, by = 18.6;
    const at = (t, w) => [bx + ux * t - uy * w, by + uy * t + ux * w];
    function band(t0, t1, half0, half1, cols) {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const t = (x - bx) * ux + (y - by) * uy;
          const w = -(x - bx) * uy + (y - by) * ux;
          if (t < t0 || t > t1) continue;
          const h = half0 + (half1 - half0) * (t - t0) / (t1 - t0);
          if (Math.abs(w) <= h) px(x, y, w < -h * 0.35 ? cols[0] : w > h * 0.4 ? cols[2] : cols[1]);
        }
      }
    }
    // グリップ、テーパー、太い打球部
    band(0, 5.5, 0.9, 0.9, ["#8a70b0", "#54406c", "#382848"]);
    band(5.5, 10, 0.9, 1.9, ["#ffdc98", "#e8a854", "#a86830"]);
    band(10, 19, 1.9, 2.2, ["#ffe4a8", "#eab25c", "#b06c30"]);
    const [kx, ky] = at(0, 0);
    part(() => { ell(kx, ky, 1.7, 1.7, "#e8a854"); px(kx - 0.5, ky - 0.5, "#ffe4a8"); });
    for (let t = 1.8; t < 5; t += 1.6) { const [x, y] = at(t, 0); px(x, y, "#c8b0e0"); }
    // 赤いドーナツ型の重り
    part(() => band(10.2, 14.4, 3.7, 3.7, ["#ff7a68", "#e82838", "#981838"]));
    const [rx, ry] = at(11.6, -2.2);
    px(rx, ry, "#ffc8b8");
    const [gx, gy] = at(13, -1);
    spark(Math.round(gx), Math.round(gy), f - 16, "#ffd0c0");
    // 振りの風切り
    if (Math.abs(Math.cos(f * Math.PI / 18)) > 0.6) {
      const d = Math.cos(f * Math.PI / 18) > 0 ? -1 : 1;
      for (const t of [15.5, 17, 18.5]) { const [x, y] = at(t, d * 4.6); dot(x, y, "#8ca8e0"); }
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
return baseball_bat_weight_ring_8bit;
},
function(){
const victorian_spats_gaiters_8bit = (() => {
  // クラシックな足首カバー　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const w = Math.sin(f * Math.PI / 12);
    const dx = w > 0.5 ? 1 : w < -0.5 ? -1 : 0;
    // 靴底を回る紐と金具
    line(8, 17, 9, 20, "#8a5030"); line(9, 20, 16, 20, "#8a5030"); line(16, 20, 17, 18, "#8a5030");
    rect(11, 19, 3, 2, "#ffc840"); px(12, 19, "#8a5030");
    // 生成りのフェルト（上ほどふわりと揺れる）
    for (let y = 3; y <= 17; y++) {
      const off = y < 7 ? dx : y < 10 ? Math.round(dx * 0.5) : 0;
      const left = y < 6 ? 6 : y < 11 ? 7 : y < 14 ? 8 : y < 16 ? 7 : 6;
      const right = y < 12 ? 14 : y === 12 ? 15 : y === 13 ? 16 : y === 14 ? 18 : y === 15 ? 19 : 20;
      for (let x = left; x <= right; x++) px(x + off, y, x < left + 2 ? "#fff6dc" : x > right - 2 ? "#c8a478" : "#eed8ac");
    }
    rect(6 + dx, 3, 9, 1, "#fff6dc"); rect(6 + dx, 4, 9, 1, "#d8bc8c");
    rect(6, 17, 3, 1, "#a8845c"); rect(16, 17, 5, 1, "#a8845c");
    line(9 + dx, 6, 9, 12, "#c8a478"); line(9, 12, 12, 16, "#c8a478");
    // 小さな黒ボタン四つが順に艶めく
    [[11, 6], [11, 9], [11, 12], [14, 14]].forEach(([x, y], i) => {
      const off = y < 7 ? dx : y < 10 ? Math.round(dx * 0.5) : 0;
      rect(x + off, y, 2, 2, "#382444");
      const lit = Math.floor(f / 6) % 8 === i;
      px(x + off, y, lit ? "#ffffff" : "#80689c");
      if (lit) dot(x + off + 1, y, "#c8b8e8");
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
return victorian_spats_gaiters_8bit;
},
function(){
const nordic_glogg_mug_8bit = (() => {
  // 北欧の温かいグロッグ　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 取っ手
    part(() => { rect(17, 11, 4, 2, "#f4f8ff"); rect(19, 13, 2, 3, "#c8d4f0"); rect(17, 16, 4, 2, "#a8b4dc"); });
    // 白い陶器マグ
    part(() => {
      rect(4, 11, 13, 8, "#f4f8ff"); rect(5, 19, 11, 2, "#c8d4f0");
      rect(14, 11, 3, 8, "#c8d4f0"); rect(5, 12, 1, 6, "#ffffff");
    });
    // 雪の結晶柄
    art(7, 12, ["..b..", "b.b.b", ".bwb.", "b.b.b", "..b.."], { b: "#3870d0", w: "#88c8ff" });
    rect(4, 18, 13, 1, "#3870d0");
    // 深い赤紫のスパイス酒
    part(() => { ell(10.5, 10.4, 6.6, 2.4, "#ffffff"); });
    ell(10.5, 10.4, 5.4, 1.5, "#781848");
    px(7, 10, "#c03870"); px(8, 10, "#c03870");
    // シナモンスティック
    part(() => { line(14, 10, 17, 6, "#b86830"); line(15, 10, 18, 6, "#7a3c20"); });
    // ゆれるアーモンドと干し葡萄
    const a = Math.sin(f * Math.PI / 12), b = Math.sin(f * Math.PI / 12 + 2);
    const dy1 = a > 0.3 ? -1 : 0, dy2 = b > 0.3 ? -1 : 0;
    rect(8 + (b > 0.6 ? 1 : 0), 10 + dy1, 2, 1, "#fff0c8");
    rect(11 - (a > 0.6 ? 1 : 0), 11 + dy2, 2, 1, "#fff0c8");
    px(13, 10, "#3c0c30"); px(6, 11, "#3c0c30");
    // 湯気
    for (let s = 0; s < 3; s++) {
      for (let k = 0; k < 6; k++) {
        if ((k + Math.floor(f / 2) + s * 2) % 6 >= 4) continue;
        dot(6 + s * 4 + Math.round(Math.sin(k * 1.1 + f * Math.PI / 12 + s * 2) * 0.8), 6 - k + (s === 1 ? 0 : 1), "#968db3");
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
return nordic_glogg_mug_8bit;
},
function(){
const wooden_marble_xylophone_8bit = (() => {
  // 玉ころがし木琴　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const cols = [["#ff8080", "#e02840"], ["#ffc060", "#f08018"], ["#fff080", "#e8c020"], ["#a0f070", "#38b048"], ["#70f0e0", "#18a0b0"], ["#80b8ff", "#2860d0"], ["#d0a0ff", "#8040c0"]];
    const bx = [3, 6, 8, 11, 13, 16, 18];
    // 木の坂の土台
    poly([[3, 9], [20, 21], [3, 21]], "#d89450");
    poly([[5, 14], [13, 19], [5, 19]], "#a86030");
    // 赤玉が六コマごとに一段ずつ跳ね下り、最後に上へ戻る
    const step = Math.floor(f / 6), u = (f % 6) / 6;
    let x, y, hit = -1;
    if (step < 7) {
      const n = Math.min(6, step + 1);
      x = bx[step] + (bx[n] - bx[step]) * u;
      y = 4 + step * 2 + (n - step) * 2 * u - Math.sin(u * Math.PI) * 2;
      if (f % 6 < 3) hit = step;
    } else {
      const t = (f - 42) / 6;
      x = 18 - 15 * t;
      y = 16 - 12 * t - Math.sin(t * Math.PI) * 2;
    }
    for (let i = 0; i < 7; i++) {
      const d = hit === i && i < 6 ? 1 : 0;
      part(() => { rect(bx[i], 7 + i * 2 + d, 3, 1, hit === i ? "#ffffff" : cols[i][0]); rect(bx[i], 8 + i * 2 + d, 3, 1, hit === i ? cols[i][0] : cols[i][1]); });
    }
    part(() => {
      rect(Math.round(x), Math.round(y), 3, 3, "#e81c38");
      px(Math.round(x), Math.round(y), "#ffb0a8"); px(Math.round(x) + 2, Math.round(y) + 2, "#901030");
    });
    // 弾む音符粒
    const t = f % 12;
    const ny = 7 - Math.floor(t / 3);
    part(() => { rect(16, ny + 1, 2, 2, "#9048e0"); rect(17, ny - 2, 1, 3, "#9048e0"); px(18, ny - 2, "#c890ff"); });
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
return wooden_marble_xylophone_8bit;
},
function(){
const kimekomi_brocade_ball_8bit = (() => {
  // 木目込み鞠飾り　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const cx = 11.5, cy = 10, r = 7.6;
    // 金襴布がゆっくり回る鞠
    const rot = f / N * Math.PI + Math.PI / 6;
    for (let y = 2; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r) continue;
        const half = Math.sqrt(Math.max(0.5, r * r - dy * dy));
        const lon = Math.asin(Math.max(-1, Math.min(1, dx / half))) + rot;
        const k = lon / (Math.PI / 3);
        const sec = ((Math.floor(k) % 3) + 3) % 3;
        const frac = k - Math.floor(k);
        const shade = dx + dy > 6 ? 2 : dx + dy < -6 ? 0 : 1;
        let c = [["#ff6858", "#d81c38", "#8c1038"], ["#5878e8", "#2840a8", "#1c2068"], ["#ffc830", "#e89018", "#a85c10"]][sec][shade];
        if (frac < 0.16) c = "#fff4a0";
        else if (sec !== 2 && Math.abs(frac - 0.6) < 0.2 && (Math.abs(dy) < 1 || Math.abs(Math.abs(dy) - 4) < 1)) c = "#ffe878";
        else if (sec === 2 && Math.abs(frac - 0.6) < 0.2 && Math.abs(Math.abs(dy) - 2) < 1) c = "#d81c38";
        px(x, y, c);
      }
    }
    px(8, 5, "#ffffff"); px(9, 5, "#ffd8d0"); px(8, 6, "#ffd8d0");
    // 上の留め金
    part(() => { rect(10, 2, 4, 2, "#ffc830"); px(10, 2, "#fff4a0"); });
    // ゆらりと揺れる金房
    const sw = Math.sin(f * Math.PI / 12);
    const dx = sw > 0.4 ? 1 : sw < -0.4 ? -1 : 0;
    part(() => { rect(11, 17, 2, 1, "#d81c38"); rect(10 + Math.round(dx * 0.5), 18, 4, 1, "#fff080"); rect(10 + dx, 19, 4, 2, "#f0b820"); px(11 + dx, 20, "#b87810"); px(13 + dx, 20, "#b87810"); });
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
return kimekomi_brocade_ball_8bit;
},
function(){
const raw_opalized_wood_slice_8bit = (() => {
  // オパール化した珪化木　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const cx = 11.5, cy = 10;
    // 樹皮のついた側面
    ell(cx, 13.5, 9.2, 6.8, "#6a3828");
    for (let x = 4; x <= 19; x += 3) line(x, 14, x, 19, "#48241c");
    ell(cx, cy, 9.2, 7.2, "#a86838");
    // 年輪と遊色の帯
    const opal = ["#20d0c0", "#48a8ff", "#a878f0", "#ff70b0", "#70f0a0"];
    part(() => {
      ell(cx, cy, 7.8, 5.9, (x, y) => {
        const dx = (x - cx) / 7.8, dy = (y - cy) / 5.9;
        const d = Math.hypot(dx + 0.06, dy + 0.04), a = Math.atan2(dy, dx);
        const band = Math.floor(d * 5.2 + Math.sin(a * 3) * 0.25);
        if (band % 2) return d > 0.75 ? "#5a3030" : "#7a4838";
        const k = Math.floor((a / (Math.PI * 2) + 0.5) * 5 + band + f / N * 5);
        return opal[((k % 5) + 5) % 5];
      });
    });
    // ひび割れ
    line(12, 10, 16, 7, "#3c1c20"); px(17, 7, "#3c1c20");
    px(11, 10, "#ffffff");
    // 角度で瞬く結晶
    spark(7, 8, f - 2, "#b0fff0");
    spark(15, 12, f - 18, "#ffc0e0");
    spark(12, 6, f - 32, "#c0e0ff");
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
return raw_opalized_wood_slice_8bit;
},
function(){
const japanese_shoko_gong_8bit = (() => {
  // 雅楽の鉦鼓　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const cx = 11.5, cy = 10.5;
    // 火炎の透かし枠
    const fl = Math.floor(f / 6) % 2;
    for (let y = 2; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 7.8 && d >= 5.6) px(x, y, d > 6.8 ? "#e83828" : "#ffc030");
      }
    }
    for (const [x, y, ax, ay] of [[11, 2, 1, 0], [6, 4, -1, -1], [17, 4, 1, -1], [3, 9, 0, -1], [20, 9, 0, -1], [4, 14, -1, 0], [19, 14, 1, 0]]) {
      px(x, y, "#ff7820"); px(x + ax * fl, y + ay * fl, "#ffd040");
    }
    px(12, 2, "#ffd040");
    // 台座
    part(() => { rect(10, 18, 4, 1, "#ffc030"); rect(6, 19, 12, 1, "#d82830"); rect(5, 20, 14, 1, "#8c1830"); });
    // 赤い紐と僅かに震える青銅の皿鐘
    const sh = f >= 6 && f < 22 ? (f % 4 < 2 ? 1 : 0) : 0;
    line(8, 6, 10 + sh, 7, "#e81c38"); line(15, 6, 13 + sh, 7, "#e81c38");
    part(() => {
      ell(cx + sh, cy, 4.2, 4.2, "#a89048");
      ell(cx + sh, cy, 2.9, 2.9, "#d8c870");
      ell(cx + sh, cy, 1.3, 1.3, "#68603c");
      px(10 + sh, 8, "#fff8c0"); px(9 + sh, 9, "#fff8c0"); px(11 + sh, 10, "#fff0a0");
    });
    // 広がる金色の音輪
    for (const start of [8, 24]) {
      const t = f - start;
      if (t < 0 || t >= 16) continue;
      const rr = 5 + t * 0.3;
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2 + 0.15;
        if (t > 9 && i % 2) continue;
        dot(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, "#fff6b0");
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
return japanese_shoko_gong_8bit;
},
function(){
const tatami_curved_needle_8bit = (() => {
  // 畳の曲がり針　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 畳の目と金襴の縁
    rect(3, 16, 18, 3, "#b8b850");
    for (let x = 3; x <= 20; x++) px(x, 16 + (x % 2), "#dcd878");
    rect(3, 19, 18, 2, "#283878");
    for (let x = 4; x <= 19; x += 3) px(x, 19, "#ffc840");
    // 手のひらに巻く革の針押し当て
    part(() => {
      ell(11.5, 12, 4.6, 4.2, "#a85c2c");
      ell(11.5, 11.6, 3.4, 3, "#c87c40");
      ell(11.5, 12, 1.8, 1.8, "#e8ecf8");
      px(11, 11, "#ffffff"); px(12, 13, "#9098b8");
      for (const [x, y] of [[8, 11], [9, 14], [14, 14], [15, 11], [11, 9]]) px(x, y, "#ffd8a0");
    });
    // 弧を描いて滑る長い曲がり針
    const sl = Math.sin(f * Math.PI / 24) * 0.14;
    const a0 = Math.PI * 1.02 + sl, a1 = Math.PI * 1.76 + sl;
    const at = (t, r) => [11.8 + Math.cos(a0 + (a1 - a0) * t) * r, 12.2 + Math.sin(a0 + (a1 - a0) * t) * r];
    part(() => {
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const [x, y] = at(t, 8.4);
        px(x, y, "#e4e8f8");
        if (t < 0.8) { const [x2, y2] = at(t, 7.5); px(x2, y2, "#8c94b8"); }
      }
    });
    // 針穴と緑の糸
    const [ex, ey] = at(0.05, 8);
    px(ex, ey, "#383058");
    line(ex, ey, ex + 1, ey + 3, "#38b870");
    dot(ex + 2, ey + 4, "#38b870");
    // 銀のきらめき
    const gt = (f % 24) / 12;
    if (gt <= 1) { const [x, y] = at(gt, 8.4); dot(x, y, "#ffffff"); }
    const [tx, ty] = at(1, 8.4);
    spark(Math.round(tx), Math.round(ty), f - 24, "#b8e0ff");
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
return tatami_curved_needle_8bit;
}
]);

window.pixelBatch("8781-16bit",[
function(){
const food_korean_gimbap_rolls_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 現在の層で塗られている画素だけを塗り替える
  function tint(fn) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!g[y * S + x]) continue;
        const c = fn(x, y);
        if (c) g[y * S + x] = u32(c);
      }
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const NORI = ["#0c1a14", "#16281e", "#24402e", "#3c6048"];
  const RICE = ["#d8ceb4", "#f1ead6", "#fffdf2"];
  function roll(cx, cy, turn, f, at) {
    part(() => {
      for (let h = 7; h >= 0; h--) ell(cx, cy + h, 10, 8, NORI[1]);
      tint((x, y) => y > cy && Math.abs(x - cx) <= 10 && ((x - cx) * (x - cx)) / 110 + ((y - cy - 7) * (y - cy - 7)) / 75 < 1.1 ? (x < cx - 6 ? NORI[2] : x < cx - 3 ? NORI[3] : x > cx + 5 ? NORI[0] : null) : null);
    });
    part(() => {
      ell(cx, cy, 10, 8, NORI[2]);
      ell(cx, cy, 8.4, 6.6, RICE[1]);
      ell(cx - 1, cy - 1, 6.6, 5, RICE[2]);
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4, r = 0.55 + (i % 4) * 0.12;
        px(cx + Math.cos(a) * 8 * r, cy + Math.sin(a) * 6 * r, RICE[0]);
      }
    });
    const fill = [
      [-2.5, -1.5, ["#c89000", "#ffcc18", "#fff07a"]],
      [2.5, -2, ["#b84008", "#ff7a1c", "#ffb45a"]],
      [3, 2, ["#145c24", "#2c9a3c", "#70d060"]],
      [-2, 2.5, ["#c04468", "#f4708c", "#ffb0bc"]],
      [0.5, 0, ["#5a2c14", "#8a4a22", "#bc7840"]]
    ];
    part(() => {
      const ca = Math.cos(turn), sa = Math.sin(turn);
      for (const [x, y, ramp] of fill) ell(cx + x * ca - y * sa, cy + (x * sa + y * ca) * 0.85, 2.3, 1.9, ramp);
    }, "#5a3a20");
    px(cx - 8, cy - 2, "#9ad0a8"); px(cx - 7, cy - 4, "#d8ffe0"); px(cx - 5, cy - 5, "#9ad0a8");
    const s = mod(f - at, 48);
    if (s < 12) {
      const gx = cx - 11 + s * 2;
      for (let y = -6; y <= 6; y++) {
        const x = gx - y * 0.6;
        if (((x - cx) * (x - cx)) / 90 + (y * y) / 56 < 1) { px(x, cy + y, "#ffffff"); px(x + 1, cy + y, "#fff6b0"); }
      }
    }
  }
  function art(f, t) {
    part(() => {
      ell(34, 45, 29, 17, ["#8c9ac4", "#b4c2e4", "#dce6fa", "#ffffff"]);
      ell(34, 44, 25, 14, ["#c6d2ee", "#dbe4f8", "#eef3ff"]);
    });
    for (let a = 0.25; a < 3; a += 0.3) rect(34 + Math.cos(a) * 27, 45 + Math.sin(a) * 15, 2, 1, "#3a6cc0");
    const hop = f < 16 ? Math.round(Math.sin(f / 16 * Math.PI) * 4) : 0;
    roll(20, 28, 0.3, f, 0);
    roll(48, 28, 2.2, f, 12);
    roll(34, 23, 4.1, f, 6);
    roll(24, 43, 5.2, f, 20);
    roll(44, 43 - hop, 1.2, f, 28);
    for (const [x, y] of [[17, 24], [23, 27], [33, 18], [39, 22], [50, 23], [45, 29], [22, 40], [29, 45], [41, 39 - hop], [47, 45 - hop]]) {
      px(x, y, "#fff4cc"); px(x + 1, y, "#c8a050");
    }
    twinkle(f, 14, 13, 22, "#ffe36a");
    twinkle(f, 30, 55, 20, "#ffe36a");
    twinkle(f, 40, 34, 14, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_korean_gimbap_rolls_16bit;
},
function(){
const med_pharmacy_balance_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const WOOD = ["#2e1208", "#4e2410", "#74381a", "#9e5428", "#c87c40"];
  const BRS = ["#7a4c08", "#b87c10", "#eab02c", "#ffdc68", "#fff6bc"];
  const SILVER = ["#58648a", "#8a98ba", "#bcc8e0", "#e6eefc", "#ffffff"];
  function art(f, t) {
    const tilt = f < 36 ? Math.sin(f / 36 * Math.PI * 6) * (1 - f / 36) : 0;
    part(() => {
      rect(11, 11, 46, 39, "#d8eef6");
      for (let y = 11; y < 50; y++) for (let x = 11; x < 57; x++) {
        const d = mod(x + y, 52);
        if (d < 4 || (d > 7 && d < 9)) px(x, y, "#f4fcff");
        else if (y > 44) px(x, y, "#bcdbe8");
      }
    });
    part(() => { poly([[8, 9], [13, 5], [55, 5], [60, 9]], WOOD.slice(2)); rect(7, 9, 54, 4, WOOD[2]); rect(8, 9, 52, 1, WOOD[4]); rect(8, 12, 52, 1, WOOD[1]); });
    for (const x of [7, 57]) part(() => { rect(x, 13, 4, 37, WOOD[2]); rect(x + 1, 13, 1, 37, WOOD[4]); rect(x + 3, 13, 1, 37, WOOD[1]); });
    part(() => {
      rect(6, 50, 56, 11, WOOD[2]);
      rect(6, 50, 56, 2, WOOD[4]); rect(6, 59, 56, 2, WOOD[1]);
      rect(11, 53, 21, 5, WOOD[1]); rect(12, 54, 20, 4, WOOD[3]);
      rect(36, 53, 21, 5, WOOD[1]); rect(37, 54, 20, 4, WOOD[3]);
      line(13, 56, 20, 55, WOOD[2]); line(47, 56, 54, 56, WOOD[2]);
    });
    for (const x of [22, 47]) part(() => ell(x, 55.5, 1.8, 1.5, BRS.slice(1)));
    part(() => {
      ell(34, 48, 9, 2.4, BRS.slice(0, 4));
      cap(34, 47, 34, 19, 1.8, 1.4, BRS);
      ell(34, 40, 3, 1.5, BRS);
      ell(34, 29, 2.6, 1.6, BRS);
    });
    const dy = tilt * 3.6;
    const L = [18, 21 - dy], R = [50, 21 + dy];
    for (const [x, y, side] of [[L[0], L[1], -1], [R[0], R[1], 1]]) {
      const py = Math.round(38 + side * dy);
      line(x, y + 1, x - 6, py, "#8a6a30"); line(x, y + 1, x + 6, py, "#8a6a30"); line(x, y + 1, x, py - 1, "#b89048");
      part(() => {
        ell(x, py + 1.5, 7.5, 3, SILVER);
        ell(x, py, 6.5, 1.5, SILVER[1]);
        ell(x - 1, py, 4.5, 0.8, SILVER[3]);
      });
      if (side < 0) part(() => { ell(x, py - 1, 3.5, 1.8, ["#d8d0b8", "#f4f0e0", "#ffffff"]); px(x, py - 3, W); }, "#7a6c58");
      else part(() => { rect(x - 3, py - 3, 6, 3, BRS[2]); rect(x - 3, py - 3, 6, 1, BRS[4]); rect(x - 1, py - 5, 2, 2, BRS[3]); });
    }
    part(() => { cap(L[0], L[1], 34, 21, 1.1, 1.4, BRS.slice(1)); cap(34, 21, R[0], R[1], 1.4, 1.1, BRS.slice(1)); });
    for (const p of [L, R]) part(() => ell(p[0], p[1], 1.8, 1.8, BRS.slice(1)));
    const a = tilt * 0.55;
    part(() => line(34, 21, 34 + Math.sin(a) * 15, 21 + Math.cos(a) * 15, "#d8343c"), "#701018");
    part(() => ell(34, 21, 3.2, 3.2, BRS));
    px(33, 20, W);
    part(() => { poly([[29, 36], [39, 36], [37, 39], [31, 39]], "#fff8e4"); });
    for (let x = 31; x <= 37; x += 2) px(x, 37, x === 33 ? "#c02028" : "#6a5030");
    part(() => ell(34, 15, 2, 2.4, BRS));
    twinkle(f, 36, 15, 16, "#8ac8ff", null);
    twinkle(f, 40, 52, 42, "#8ac8ff", null);
    twinkle(f, 6, 52, 7, "#ffe36a", null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_pharmacy_balance_16bit;
},
function(){
const body_hand_shadow_rabbit_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const SKIN = ["#a8584a", "#d07c62", "#f0a482", "#ffc8a0", "#ffe0c0"];
  const SHADE = "#3c3458";
  function art(f, t) {
    const a = Math.sin(t * 2) * 3, b = -a;
    const hop = Math.abs(Math.sin(t * 2));
    part(() => {
      cap(41, 24 - hop, 40 + a * 0.6, 11, 3.6, 3.8, SHADE);
      cap(49, 24 - hop, 55 + b * 0.6, 12, 3.6, 3.8, SHADE);
      ell(45, 29 - hop, 11, 10, SHADE);
      ell(38, 32 - hop, 6, 5, SHADE);
      ell(49, 45, 11, 13, SHADE);
      ell(55, 53, 6, 5, SHADE);
    }, "#211c38");
    cap(41, 22 - hop, 40 + a * 0.6, 11, 1, 1.2, "#5c5284");
    cap(49, 22 - hop, 54 + b * 0.6, 12, 1, 1.2, "#5c5284");
    part(() => ell(45, 27 - hop, 2, 2, "#fff0b0"), "#8c7ac0");
    px(44, 27 - hop, "#3c3458");
    part(() => {
      cap(46, 58, 37, 49, 6, 5.5, SKIN);
      ell(35, 48, 8, 6, SKIN);
    });
    part(() => { cap(13, 56, 23, 44, 6.5, 6, SKIN); });
    part(() => { cap(22, 38, 18 + a, 17, 4.4, 3.2, SKIN); });
    part(() => { cap(30, 37, 33 + b, 15, 4.4, 3.2, SKIN); });
    px(18 + a - 1, 16, SKIN[4]); px(18 + a, 15, "#fff2e8"); px(33 + b - 1, 14, SKIN[4]); px(33 + b, 13, "#fff2e8");
    line(20 + a * 0.5, 28, 23 + a * 0.5, 28, SKIN[1]);
    line(30 + b * 0.5, 27, 33 + b * 0.5, 27, SKIN[1]);
    part(() => ell(27, 42, 10.5, 9, SKIN));
    part(() => cap(36, 46, 28, 51, 3.6, 3, SKIN));
    part(() => cap(35, 40, 30, 46, 3.6, 3, SKIN));
    part(() => cap(17, 40, 27, 48, 3.8, 3, SKIN));
    line(23, 38, 27, 36, SKIN[1]);
    part(() => ell(26, 40, 1.8, 2.2, K), SKIN[1]);
    px(25, 39, W);
    rect(31, 44, 2, 1, "#ff8c8c");
    part(() => { poly([[6, 53], [15, 48], [24, 58], [19, 61], [10, 61]], ["#1c5c8c", "#2c82b8", "#54a8dc", "#8cccf4"]); line(15, 49, 23, 58, "#ffffff", 2); });
    part(() => { poly([[51, 52], [42, 58], [45, 61], [56, 61], [58, 58]], ["#a8324c", "#d84c64", "#f47888", "#ffa8b0"]); line(42, 58, 51, 52, "#ffffff", 2); });
    for (let i = 0; i < 2; i++) {
      const x = i ? 39 + b : 13 + a, y = i ? 8 : 11;
      if (mod(f + i * 8, 16) < 8) part(() => { line(x, y, x + (i ? 1 : -1), y - 2, "#ffb830"); line(x + (i ? 3 : -3), y + 2, x + (i ? 4 : -3), y + 1, "#ffb830"); }, "#8a5008");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_hand_shadow_rabbit_16bit;
},
function(){
const play_soma_cube_puzzle_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  const HUE = [
    null,
    ["#8c1424", "#c42a34", "#ee5248", "#ff8c78"],
    ["#10428c", "#1c68c8", "#3c96f0", "#80c4ff"],
    ["#a86c04", "#dc9c0c", "#ffca28", "#ffea80"],
    ["#0c5c34", "#188c4c", "#38bc68", "#80e498"],
    ["#a84a08", "#e0700c", "#ff9a30", "#ffc474"],
    ["#4c1c80", "#7434b4", "#9c58dc", "#c490f8"],
    ["#7a5030", "#a87444", "#d4a064", "#f0cc94"]
  ];
  // z層ごと（下から）、y行、x列の順にピース番号
  const CELLS = [
    [[1, 1, 3], [5, 1, 3], [5, 5, 3]],
    [[4, 6, 6], [4, 7, 3], [5, 7, 7]],
    [[4, 4, 6], [2, 2, 6], [2, 7, 2]]
  ];
  const TOP = [[2, 4, 4], [2, 2, 2], [6, 7, 6]];
  function voxel(i, j, k, id, lift) {
    const P = (a, b, c) => [34 + (a - b) * 8, 37 + (a + b) * 4 - c * 8.5 - lift];
    const h = HUE[id];
    part(() => {
      poly([P(i, j + 1, k + 1), P(i + 1, j + 1, k + 1), P(i + 1, j + 1, k), P(i, j + 1, k)], h[1]);
      poly([P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1), P(i + 1, j, k), P(i + 1, j + 1, k)], h[0]);
      poly([P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)], h[2]);
    });
    const a = P(i, j + 1, k + 1), b = P(i + 1, j + 1, k + 1), c = P(i + 1, j, k + 1), d = P(i, j, k + 1);
    line(a[0] + 1, a[1], b[0], b[1] - 0.6, h[3]);
    line(b[0], b[1] - 0.6, c[0] - 1, c[1], h[3]);
    line(d[0] - 3, d[1] + 3, d[0] + 2, d[1] + 5, h[3]);
    line(a[0] + 2, a[1] + 4, b[0] - 2, b[1] + 3, h[2]);
  }
  function art(f, t) {
    // 上段の青い部品が持ち上がって戻る
    const u = f < 30 ? ease((f - 4) / 14) : 1 - ease((f - 30) / 12);
    const lift = Math.round(u * 8);
    const grid = [CELLS[0], CELLS[1], TOP];
    const later = [];
    for (let sum = 0; sum <= 6; sum++) {
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) {
          const i = sum - j - k;
          if (i < 0 || i > 2) continue;
          const id = grid[k][j][i];
          if (k === 2 && id === 2) {
            if (lift >= 7) later.push([i, j, k, id]); else voxel(i, j, k, id, lift);
          } else voxel(i, j, k, id, 0);
        }
      }
    }
    for (const [i, j, k, id] of later) voxel(i, j, k, id, lift);
    if (f >= 41 && f < 47) {
      spark(8, 30, (f - 41) % 3 + 1, "#80c4ff");
      spark(60, 30, (f - 40) % 3 + 1, "#80c4ff");
    }
    twinkle(f, 14, 10, 16, "#80c4ff");
    twinkle(f, 22, 58, 12, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_soma_cube_puzzle_16bit;
},
function(){
const appl_electric_pet_dryer_box_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 現在の層で塗られている画素だけを塗り替える
  function tint(fn) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!g[y * S + x]) continue;
        const c = fn(x, y);
        if (c) g[y * S + x] = u32(c);
      }
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const SHELL = ["#98a4c8", "#c0cae6", "#e2e9f8", "#f6f9ff", "#ffffff"];
  const PUP = ["#8c4c20", "#bc7430", "#e4a050", "#ffc87c"];
  function art(f, t) {
    part(() => { cap(16, 57, 16, 60, 3, 3, SHELL.slice(0, 3)); cap(52, 57, 52, 60, 3, 3, SHELL.slice(0, 3)); });
    part(() => {
      ell(21, 19, 12, 12, SHELL[2]); ell(47, 19, 12, 12, SHELL[2]);
      rect(9, 19, 51, 33, SHELL[2]); rect(21, 7, 27, 14, SHELL[2]); ell(16, 50, 7, 7, SHELL[2]); ell(52, 50, 7, 7, SHELL[2]); rect(16, 45, 37, 13, SHELL[2]);
      tint((x, y) => {
        if (x < 13 || (y < 11 && x < 46)) return SHELL[4];
        if (x < 18 || y < 15) return SHELL[3];
        if (x > 54 || y > 54) return SHELL[1];
        return null;
      });
    });
    line(14, 45, 54, 45, SHELL[1]);
    part(() => ell(34, 27, 18, 17.5, ["#6888b8", "#90b4dc", "#c0e0f4"]));
    part(() => {
      ell(34, 27, 15, 14.5, "#ffe4c0");
      ell(34, 24, 12, 9, "#fff2da");
      tint((x, y) => y > 36 ? "#f4b880" : null);
    }, "#48648c");
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    part(() => { ell(34, 39, 9, 5, PUP); });
    part(() => { ell(34, 28 + bob, 9, 8.5, PUP); });
    for (const s of [-1, 1]) {
      const flap = Math.round(Math.sin(t * 4 + s) * 1.3);
      part(() => ell(34 + s * (9.5 + flap * 0.4), 28 + bob - flap * 0.5, 3.4, 6, PUP.slice(0, 3), s * -0.35));
    }
    part(() => { ell(34, 32 + bob, 5.5, 3.8, ["#e8c8a0", "#fff0d8", "#fffaf0"]); }, "#a86830");
    for (const s of [-1, 1]) {
      const x = 34 + s * 4;
      line(x - 1, 27 + bob, x, 26 + bob, K); px(x + 1, 27 + bob, K);
      rect(34 + s * 7 - 1, 30 + bob, 2, 2, "#ff8c78");
    }
    ell(34, 30 + bob, 1.6, 1, K);
    path([[32, 33 + bob], [34, 32 + bob], [36, 33 + bob]], "#6a3418");
    rect(33, 34 + bob, 3, 2, "#ff7890");
    rect(31, 38, 2, 3, PUP[3]); rect(36, 38, 2, 3, PUP[3]);
    // 温風の渦
    for (const [cx, cy, dir, ph] of [[23, 20, 1, 0], [45, 19, -1, 2.1], [45, 36, 1, 4.2]]) {
      const grow = mod(f / 48 * 2 + ph / TAU, 1);
      for (let i = 0; i < 22; i++) {
        const q = i / 22, a = dir * (t * 3 + ph + q * 7.5), r = 1 + q * (3.5 + grow * 1.5);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85 - grow * 2;
        px(x, y, q > 0.55 ? "#ff6a20" : "#ff9c38");
        if (q > 0.6) px(x, y + 1, "#ffb860");
      }
    }
    line(23, 20, 29, 14, W); line(24, 21, 30, 15, W); line(22, 24, 23, 23, W);
    part(() => { rect(18, 48, 26, 7, "#46547c"); for (let y = 49; y < 55; y += 2) rect(19, y, 24, 1, "#8c9cc4"); });
    part(() => ell(50, 51, 3, 3, mod(f, 24) < 16 ? ["#d85c10", "#ff9428", "#ffd870"] : ["#8c4c30", "#b86c40", "#d89460"]));
    px(49, 50, W);
    for (let i = 0; i < 3; i++) {
      const k = mod(f + i * 8, 24) / 24;
      const y = 55 + k * 6, x = 24 + i * 7 + Math.sin(k * 6) * 1.5;
      if (k < 0.8) part(() => { rect(x, y, 3, 1, "#ffc468"); px(x + 3, y + 1, "#ffc468"); }, "#c86420");
    }
    twinkle(f, 10, 52, 12, "#ffd860", null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return appl_electric_pet_dryer_box_16bit;
},
function(){
const stat_japanese_origami_case_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 透けて見える素材用。下の色と混ぜて不透明色にする
  function glass(x, y, c, a) {
    x = Math.round(x); y = Math.round(y);
    const i = y * S + x, v = g[i];
    if (!v) { px(x, y, c); return; }
    const t = u32(c);
    let o = 0xff000000;
    for (let s = 0; s < 24; s += 8) o |= Math.round(((v >>> s) & 255) * (1 - a) + ((t >>> s) & 255) * a) << s;
    g[i] = o >>> 0;
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const PAPER = [
    ["#a81830", "#e43a48", "#ff7a78"],
    ["#c85a08", "#ff8c1c", "#ffbc60"],
    ["#c89404", "#ffd21c", "#fff07c"],
    ["#1c7c34", "#38b450", "#84e088"],
    ["#0c7c98", "#1cb8d4", "#80e8f4"],
    ["#2448b0", "#3c74ec", "#88b0ff"],
    ["#6828a0", "#9c4cd8", "#cc94f8"]
  ];
  const CASE = ["#6c90b8", "#98bcdc", "#c8e2f4", "#eaf7ff"];
  function art(f, t) {
    part(() => {
      poly([[14, 6], [59, 6], [55, 17], [10, 17]], CASE.slice(1));
      poly([[16, 8], [56, 8], [53, 15], [13, 15]], "#e4f4ff");
      line(20, 14, 26, 9, W, 2); line(28, 14, 31, 11, W);
    }, "#34486c");
    part(() => { poly([[55, 34], [62, 27], [62, 53], [55, 61]], CASE.slice(0, 3)); }, "#34486c");
    for (let i = 0; i < 7; i++) {
      const [dk, md, lt] = PAPER[i];
      const y = 11 + i * 5;
      const l = Math.round(2 + 2 * Math.sin(t * 2 - i * 0.8));
      const x0 = 11 + (i % 2), x1 = 54 + (i % 3);
      part(() => {
        poly([[x0, y], [x1 - 9, y], [x1, y + 9 - l], [x1, y + 17], [x0, y + 17]], md);
        rect(x0, y, x1 - 9 - x0, 1, lt);
        rect(x0, y + 1, 2, 12, lt);
        rect(x0 + 3, y + 3, 30, 1, dk);
        for (let x = x0 + 5 + i % 3; x < x1 - 12; x += 7) { px(x, y + 2, lt); px(x + 1, y + 1, lt); }
      }, "#3a2040");
      part(() => {
        poly([[x1 - 9, y], [x1, y + 9 - l], [x1 - 10 + l, y + 8 - l * 0.5]], ["#d8d0e8", "#ffffff"]);
      }, dk);
    }
    part(() => { rect(9, 46, 45, 14, "#f4ecff"); }, null);
    for (let i = 0; i < 7; i++) {
      rect(10 + i % 2, 46 + i * 2, 43 - i % 3, 1, PAPER[i][2]);
      rect(10 + i % 2, 47 + i * 2, 43 - i % 3, 1, PAPER[i][1]);
    }
    for (let y = 45; y < 61; y++) {
      for (let x = 8; x < 56; x++) {
        const d = mod(x + y * 0.8, 46);
        glass(x, y, "#d8f0ff", d > 8 && d < 13 ? 0.7 : d > 16 && d < 18 ? 0.55 : 0.22);
      }
    }
    part(() => {
      rect(7, 44, 49, 2, CASE[3]); rect(7, 59, 49, 3, CASE[1]);
      rect(7, 44, 2, 18, CASE[2]); rect(54, 44, 2, 18, CASE[1]);
    }, "#34486c");
    rect(10, 47, 1, 10, W); rect(12, 47, 1, 4, W);
    part(() => { rect(24, 56, 15, 5, "#ffffff"); }, "#54709c");
    for (let i = 0; i < 4; i++) rect(26 + i * 3, 58, 2, 2, PAPER[i * 2][1]);
    twinkle(f, 3, 51, 49, "#8cd8ff", null);
    twinkle(f, 22, 56, 9, "#8cd8ff", null);
    twinkle(f, 34, 9, 20, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_japanese_origami_case_16bit;
},
function(){
const furn_tansu_chest_iron_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const LAC = ["#3a0c0a", "#5c1610", "#842416", "#ac3a1c", "#d86430"];
  const IRON = ["#0c0c14", "#20202e", "#3a3a50", "#6a6a88", "#b0b0cc"];
  function drawer(x, y, w, h) {
    part(() => {
      rect(x, y, w, h, LAC[2]);
      rect(x, y, w, 1, LAC[4]); rect(x, y + 1, 1, h - 1, LAC[3]);
      rect(x, y + h - 1, w, 1, LAC[1]); rect(x + w - 1, y, 1, h, LAC[1]);
      for (let i = 0; i < w - 9; i += 11) { line(x + 3 + i, y + 4, x + 8 + i, y + 4, LAC[3]); line(x + 7 + i, y + h - 4, x + 10 + i, y + h - 4, LAC[1]); }
    });
  }
  function corner(x, y, dx, dy) {
    part(() => {
      poly([[x, y], [x + 8 * dx, y], [x + 7 * dx, y + 3 * dy], [x + 3 * dx, y + 3 * dy], [x + 3 * dx, y + 7 * dy], [x, y + 8 * dy]], IRON[2]);
      px(x + 2 * dx, y + 2 * dy, IRON[4]); px(x + 5 * dx, y + 1 * dy, IRON[3]); px(x + 1 * dx, y + 5 * dy, IRON[3]);
    }, IRON[0]);
  }
  function handle(x, y, sw) {
    for (const s of [-1, 1]) part(() => { ell(x + s * 5, y, 1.8, 1.8, IRON.slice(1)); px(x + s * 5, y - 1, IRON[4]); }, IRON[0]);
    part(() => path([[x - 5, y + 1], [x - 4 + sw, y + 4], [x + 4 + sw, y + 4], [x + 5, y + 1]], IRON[2]), IRON[0]);
    px(x - 2 + sw, y + 4, IRON[4]);
  }
  function art(f, t) {
    part(() => { rect(9, 57, 7, 5, IRON[2]); rect(52, 57, 7, 5, IRON[2]); rect(10, 57, 2, 4, IRON[3]); rect(53, 57, 2, 4, IRON[3]); });
    part(() => { poly([[6, 14], [11, 8], [57, 8], [62, 14]], LAC.slice(2)); line(12, 10, 55, 10, LAC[4]); });
    part(() => rect(6, 14, 57, 44, LAC[1]));
    drawer(9, 17, 51, 12);
    drawer(9, 31, 51, 11);
    drawer(9, 44, 21, 11);
    drawer(32, 44, 28, 5);
    drawer(32, 51, 28, 5);
    corner(6, 14, 1, 1); corner(62, 14, -1, 1); corner(6, 57, 1, -1); corner(62, 57, -1, -1);
    handle(17, 21, 0); handle(52, 21, 0);
    handle(17, 34, 0); handle(52, 34, 0);
    for (const y of [46, 53]) {
      part(() => { poly([[41, y - 1], [46, y - 2], [51, y - 1], [46, y + 2]], IRON[2]); }, IRON[0]);
      px(46, y - 1, IRON[4]); rect(44, y, 5, 1, IRON[3]);
    }
    part(() => { ell(19, 49, 5.5, 4.8, IRON.slice(1, 4)); }, IRON[0]);
    rect(19, 47, 1, 3, "#e8b440"); px(19, 50, "#e8b440");
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; px(19 + Math.cos(a) * 3.8, 49 + Math.sin(a) * 3.2, IRON[4]); }
    // 中央の丸金具と揺れる引き手
    part(() => {
      ell(34.5, 28, 8, 8, IRON.slice(1, 4));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ell(34.5 + Math.cos(a) * 8, 28 + Math.sin(a) * 8, 1.2, 1.2, IRON[2]); }
    }, IRON[0]);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.39;
      px(34.5 + Math.cos(a) * 6, 28 + Math.sin(a) * 6, "#e89040");
      px(34.5 + Math.cos(a) * 4, 28 + Math.sin(a) * 4, IRON[4]);
    }
    part(() => ell(34.5, 25, 2.6, 2.6, ["#7a5a18", "#c89830", "#ffe080"]), IRON[0]);
    const sw = Math.sin(t * 2) * 0.55;
    const hx = 34.5 + Math.sin(sw) * 8, hy = 27 + Math.cos(sw) * 8;
    part(() => {
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU;
        rect(hx + Math.cos(a) * 4.6 - 0.5, hy + Math.sin(a) * 4.6 - 0.5, 2, 2, Math.sin(a + 0.7) < -0.3 ? "#fff0a0" : "#c89428");
      }
    }, IRON[0]);
    px(34, 25, "#fff4c0");
    const gx = mod(f * 3, 144) - 20;
    for (let y = 17; y < 56; y++) {
      for (let k = 0; k < 3; k++) {
        const x = gx + (56 - y) * 0.6 + k;
        const i = y * S + Math.round(x);
        if (x > 8 && x < 61 && (g[i] === u32(LAC[2]) || g[i] === u32(LAC[3]))) px(x, y, LAC[4]);
      }
    }
    twinkle(f, 12, 12, 11, "#ffd890", null);
    twinkle(f, 32, 42, 24, "#ffe8a0", null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_tansu_chest_iron_16bit;
},
function(){
const dev_pipe_inspection_camera_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const REDS = ["#6c0c18", "#a41824", "#d83034", "#f4604c", "#ff9c80"];
  const YEL = ["#a86c00", "#e4a404", "#ffd21c", "#fff27c"];
  const GREY = ["#3c4460", "#646e90", "#98a4c4", "#d0d8ec", "#ffffff"];
  function cable(p) {
    part(() => { for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.5, 1.5, YEL.slice(1)); }, "#5a3000");
  }
  function art(f, t) {
    part(() => {
      cap(21, 39, 10, 59, 2, 2, GREY); cap(21, 39, 32, 59, 2, 2, GREY);
      rect(7, 58, 30, 3, GREY[1]); rect(8, 58, 28, 1, GREY[3]);
    });
    part(() => { cap(21, 39, 21, 16, 1.6, 1.6, GREY); cap(15, 16, 27, 16, 2.4, 2.4, [REDS[0], "#20243c", "#3c4468", "#6a74a0"]); });
    part(() => ell(21, 39, 15, 15, REDS));
    part(() => ell(21, 39, 11.5, 11.5, ["#2a0810", "#4a0c18"]), REDS[0]);
    part(() => {
      ell(21, 39, 10, 10, YEL.slice(0, 3));
      for (const r of [9, 7, 5]) for (let i = 0; i < 60; i++) {
        const a = i / 60 * TAU;
        px(21 + Math.cos(a) * r, 39 + Math.sin(a) * r, a > 3.2 && a < 5.2 ? YEL[3] : YEL[0]);
      }
    }, "#5a3000");
    const spin = t;
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = spin + i * TAU / 3;
        cap(21, 39, 21 + Math.cos(a) * 13, 39 + Math.sin(a) * 13, 1.4, 1.4, REDS[2]);
      }
    }, REDS[0]);
    part(() => ell(21, 39, 4, 4, GREY));
    px(20, 38, W); px(21, 39, GREY[0]);
    const w = Math.sin(t * 2) * 1.5;
    cable(bez([28, 32], [40, 22 + w], [35, 45], 18));
    cable(bez([35, 45], [31, 63 + w * 0.5], [43, 56], 18));
    part(() => {
      rect(33, 7, 28, 22, GREY[1]);
      rect(34, 6, 26, 24, GREY[1]);
      rect(34, 7, 26, 2, GREY[3]); rect(34, 28, 26, 2, GREY[0]);
    });
    part(() => rect(36, 10, 22, 16, "#0c2c30"), "#10182c");
    for (let x = 36; x < 58; x++) if (x % 5 === 0) for (let y = 11; y < 26; y += 2) px(x, y, "#1c4c4c");
    for (let x = 36; x < 58; x += 2) px(x, 18, "#287060");
    let py = null;
    for (let x = 37; x < 57; x++) {
      const q = mod(x - f * 20 / 48 * 2, 20);
      const y = Math.round(18 + Math.sin(q / 20 * TAU * 2) * 1.6 + (q > 8 && q < 11 ? -5 : q >= 11 && q < 13 ? 3 : 0));
      if (py !== null) line(x - 1, py, x, y, "#58ffa0");
      py = y;
    }
    part(() => { cap(47, 30, 47, 33, 2, 2, GREY); rect(42, 33, 11, 2, GREY[2]); });
    cable(bez([42, 56], [46, 56], [46, 50], 8));
    part(() => {
      cap(46, 50, 51, 46, 4.6, 5.4, GREY);
      line(46, 47, 50, 53, GREY[0]); line(48, 45, 52, 52, GREY[3]);
    });
    part(() => ell(53, 45, 6, 6.4, GREY, -0.5));
    part(() => ell(54, 45, 3.8, 4.2, ["#081020", "#142850", "#2c5090"]), "#10182c");
    const lit = 0.5 + 0.5 * Math.cos(t * 2);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.3;
      px(54 + Math.cos(a) * 3, 45 + Math.sin(a) * 3.2, lit > 0.3 ? "#ffffff" : "#8ca0c8");
    }
    px(53, 43, "#9cd0ff"); px(54, 45, lit > 0.6 ? "#bfe8ff" : "#4878c0");
    if (lit > 0.35) {
      for (const a of [-1.2, -0.35, 0.5, 1.3]) {
        const r0 = 7.5, r1 = 7.5 + Math.round(lit);
        part(() => line(53 + Math.cos(a) * r0, 45 + Math.sin(a) * r0, 53 + Math.cos(a) * r1, 45 + Math.sin(a) * r1, "#fff6b0"), "#c89420");
      }
    }
    px(58, 28, mod(f, 16) < 8 ? "#ff4848" : "#701828");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_pipe_inspection_camera_16bit;
},
function(){
const street_ski_lift_ticket_gate_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const SNOW = ["#98b4dc", "#c4d8f2", "#e8f2ff", "#ffffff"];
  const POLE = ["#8c5400", "#c88800", "#f4b808", "#ffd830", "#fff088"];
  const STEEL = ["#3c4868", "#66749c", "#9cacd0", "#d8e2f6", "#ffffff"];
  const DISC = ["#0c3888", "#1864c8", "#2c9cf4", "#84d4ff"];
  function art(f, t) {
    part(() => { cap(55, 24, 55, 52, 1.5, 1.5, STEEL); }, "#28304c");
    part(() => { poly([[55, 20], [42, 23 + Math.round(Math.sin(t * 2))], [55, 29]], ["#b41828", "#e8343c", "#ff6c60"]); });
    part(() => {
      ell(34, 54, 28, 6.5, SNOW);
      ell(19, 53, 14, 5, SNOW.slice(1));
      ell(50, 54, 10, 4.5, SNOW.slice(1));
    }, "#4c5c8c");
    const q = ease((f - 14) / 26);
    const rot = q * TAU;
    const HX = 32, HY = 35;
    const arms = [0, 1, 2].map(i => {
      const a = rot + i * TAU / 3 + 0.25;
      return { a, x: HX + Math.cos(a) * 23, y: HY + Math.sin(a) * 13 + Math.cos(a) * 3, back: Math.sin(a) < -0.3 };
    });
    const bar = m => {
      part(() => {
        cap(HX, HY, m.x, m.y, 2.2, 2, STEEL);
        ell(m.x, m.y, 2.8, 2.8, STEEL.slice(1));
      }, "#28304c");
      px(m.x - 1, m.y - 1, W);
    };
    for (const m of arms) if (m.back) bar(m);
    part(() => {
      rect(13, 24, 16, 31, POLE[2]);
      rect(13, 24, 3, 31, POLE[3]); rect(14, 24, 1, 31, POLE[4]);
      rect(24, 24, 5, 31, POLE[1]); rect(27, 24, 2, 31, POLE[0]);
      rect(13, 47, 16, 3, "#262c48");
      for (let x = 14; x < 29; x += 6) line(x, 49, x + 2, 47, POLE[2], 2);
    });
    part(() => { cap(20, 13, 22, 13, 11.5, 11.5, POLE); rect(10, 14, 23, 9, POLE[2]); rect(10, 14, 3, 9, POLE[3]); rect(29, 14, 4, 9, POLE[1]); rect(10, 22, 23, 2, POLE[0]); });
    const flash = f >= 7 && f < 15 && f % 4 !== 2;
    part(() => ell(21, 14, 8, 8, STEEL), "#3c2c10");
    part(() => ell(21, 14, 6, 6, flash ? ["#40b8ff", "#8ce4ff", "#d8faff", "#ffffff"] : DISC), "#0c2860");
    const ic = flash ? "#1864c8" : "#ffffff";
    path([[19, 11], [21, 13], [21, 15], [19, 17]], ic);
    path([[22, 9], [25, 12], [25, 16], [22, 19]], ic);
    px(17, 14, ic); px(18, 14, ic);
    if (flash) for (const [x, y, dx, dy] of [[31, 7, 2, -2], [33, 13, 3, 0], [9, 5, -2, -2]]) part(() => line(x, y, x + dx, y + dy, "#8ce4ff"), "#1864c8");
    rect(16, 29, 9, 5, "#262c48"); rect(17, 30, 7, 3, f >= 12 && f < 42 ? "#54f080" : "#f04858");
    rect(16, 37, 9, 1, POLE[0]); rect(16, 40, 9, 1, POLE[0]);
    part(() => ell(HX - 1, HY, 4.5, 5, STEEL), "#28304c");
    for (const m of arms) if (!m.back) bar(m);
    part(() => ell(HX, HY, 2.8, 2.8, STEEL.slice(1)), "#28304c");
    part(() => { ell(20, 6, 6, 1.6, SNOW.slice(1)); ell(23, 5, 3, 1.4, SNOW.slice(2)); }, "#4c5c8c");
    part(() => { ell(17, 55, 8, 3, SNOW.slice(1)); ell(27, 56, 5, 2.5, SNOW.slice(1)); }, "#7c94c4");
    for (const [x, y, p] of [[43, 8, 0], [58, 40, 17], [7, 34, 31], [38, 18, 40]]) {
      const k = mod(f + p, 48) / 48;
      const sx = x + Math.sin(k * TAU * 2) * 1.5, sy = y + k * 8;
      part(() => { px(sx, sy, W); px(sx - 1, sy, W); px(sx + 1, sy, W); px(sx, sy - 1, W); px(sx, sy + 1, W); }, "#6c8cc8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_ski_lift_ticket_gate_16bit;
},
function(){
const sci_seismic_wave_globe_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 現在の層で塗られている画素だけを塗り替える
  function tint(fn) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!g[y * S + x]) continue;
        const c = fn(x, y);
        if (c) g[y * S + x] = u32(c);
      }
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  function art(f, t) {
    const CX = 36, CY = 36, R = 24;
    part(() => {
      ell(CX - 5, CY, R + 1, R + 1, ["#0c2c6c", "#14489c", "#1c6ccc", "#3c9cec", "#80d0ff"]);
      tint((x, y) => {
        const land = Math.sin(x * 0.42 + y * 0.13) + Math.sin(y * 0.37 - x * 0.21) + Math.sin((x + y) * 0.19 + 2);
        if (land < 1.1) return null;
        return y < 26 ? "#8cdc68" : y < 46 ? "#48ac48" : "#287c3c";
      });
    });
    const SX = CX + 1, SY = CY - R + 3;
    part(() => {
      ell(CX + 1, CY, R - 1, R, "#5a3418");
      tint((x, y) => {
        const dx = x - CX - 1, dy = y - CY, d = Math.sqrt(dx * dx + dy * dy);
        const lt = dx + dy < 0;
        if (d > 23.3) return "#3c8cdc";
        if (d > 21.6) return "#8c5a2c";
        if (d > 16.5) return lt ? "#c84c20" : "#a83818";
        if (d > 11.5) return lt ? "#e4701c" : "#cc5814";
        if (d > 6) return lt ? "#ffa41c" : "#f08810";
        return d < 2.5 || (dx < 0 && dy < 0 && d < 4.5) ? "#fffbe0" : "#ffdc40";
      });
      // 波面: 核を通る区間は遅れて曲がる
      tint((x, y) => {
        const dx = x - CX - 1, dy = y - CY, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 21.6) return null;
        const vx = x - SX, vy = y - SY, len = Math.sqrt(vx * vx + vy * vy) || 1;
        const ux = vx / len, uy = vy / len;
        const along = (CX + 1 - SX) * ux + (CY - SY) * uy;
        const off = Math.abs((CX + 1 - SX) * uy - (CY - SY) * ux);
        let inCore = 0;
        if (off < 11.5) {
          const half = Math.sqrt(11.5 * 11.5 - off * off);
          inCore = Math.max(0, Math.min(len, along + half) - Math.max(0, along - half));
        }
        const p = mod(len + inCore * 0.3 - f * 0.5, 12);
        if (p < 1.7) return p < 0.8 ? "#ffffb0" : "#ffe81c";
        if (!inCore && d > 11.5) {
          const s = mod(len * 1.25 - f * 0.5 + 6, 12);
          if (s < 2.6) return s < 1.4 ? "#ff1c50" : "#a8083c";
        }
        return null;
      });
    });
    for (let i = 0; i < 80; i++) {
      const a = i / 80 * TAU;
      if (i % 2 === 0) px(CX + 1 + Math.cos(a) * 11.5, CY + Math.sin(a) * 11.5, "#a44c08");
    }
    const beat = mod(f, 12);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8, r = (i % 2 ? 3 : 5) + (beat < 4 ? 1 : 0);
        line(SX, SY, SX + Math.cos(a) * r, SY + Math.sin(a) * r, beat < 6 ? "#ffffff" : "#ffe86c");
      }
      ell(SX, SY, 2, 2, "#ff3450");
    });
    px(SX, SY, "#fff0a0");
    line(CX - 25, CY - 12, CX - 22, CY - 16, "#c8f0ff");
    px(CX - 26, CY - 8, "#c8f0ff");
    for (let k = 0; k < 2; k++) {
      const rr = 7 + mod(f + k * 12, 24) / 3;
      if (rr < 13) for (let a = -2.5; a <= -0.6; a += 0.12) {
        if (Math.abs(a + 1.57) > 0.55) part(() => px(SX + Math.cos(a) * rr, SY + Math.sin(a) * rr, "#ffe040"), "#b06010");
      }
    }
    twinkle(f, 8, 9, 10, "#80d0ff");
    twinkle(f, 30, 60, 58, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_seismic_wave_globe_16bit;
}
]);

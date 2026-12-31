window.pixelBatch("8791-16bit",[
function(){
const terr_river_step_pool_cascade_16bit = (() => {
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

  const ROCK = ["#2c3048", "#4a5270", "#6e7a98", "#98a6c0", "#c4d0e0"];
  const MOSS = ["#1c5420", "#2e8030", "#56ac38", "#9cd850"];
  const AQUA = ["#0c5c9c", "#1890c4", "#38c0e0", "#8ce8f4", "#e8ffff"];
  function rock(x, y, rx, ry, moss) {
    part(() => {
      ell(x, y, rx, ry, ROCK);
      px(x - 1, y + 1, ROCK[1]); px(x, y + 2, ROCK[1]); px(x + 2, y - 1, ROCK[3]);
      if (moss) {
        tint((i, j) => {
          const edge = y - ry * 0.3 + Math.sin(i * 1.7) * 1.4;
          if (j > edge) return null;
          const k = (i < x - 1 ? 3 : i < x + 3 ? 2 : 1) - (j > edge - 1.5 ? 1 : 0);
          return MOSS[Math.max(0, k)];
        });
      }
    });
  }
  function basin(x, y, rx, ry, f) {
    part(() => {
      ell(x, y, rx, ry, AQUA[1]);
      ell(x - 1, y - 0.5, rx - 3, ry - 1.5, AQUA[2]);
      for (let k = 0; k < 3; k++) {
        const s = mod(f + k * 16, 48) / 48;
        const xx = x - rx + 4 + s * (rx * 2 - 10), yy = y - 1 + (k % 2) * 2;
        line(xx, yy, xx + 3, yy, AQUA[3]);
      }
    }, "#0c3c6c");
  }
  function fall(x, y0, y1, w, f) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        const spread = Math.round((y - y0) / (y1 - y0) * 2);
        for (let i = -spread; i < w + spread; i++) {
          const v = mod(y - f * 1.0 + [0, 5, 9, 2, 7, 11, 4][mod(i, 7)], 8);
          px(x + i, y, v < 2 ? AQUA[4] : v < 4 ? AQUA[3] : i > w - 2 ? AQUA[1] : AQUA[2]);
        }
      }
      line(x, y0, x + w - 1, y0, AQUA[4]);
    }, "#1464a0");
  }
  function foam(x, y, w, f, seed) {
    part(() => {
      for (let i = 0; i < 7; i++) {
        const px0 = x - w / 2 + i * w / 6;
        const r = 1.3 + mod(f + i * 5 + seed, 8) / 6;
        ell(px0, y + (i % 2), r, r * 0.85, ["#c4ecf8", "#ffffff"]);
      }
    }, "#3888b8");
    for (let i = 0; i < 5; i++) {
      const k = mod(f + i * 5 + seed, 16) / 16, s = i % 2 ? 1 : -1;
      const sx = x + s * (w / 2 - 2 + k * (3 + i)), sy = y - Math.sin(k * Math.PI) * (4 + i % 3 * 2);
      if (k < 0.85) part(() => { if (k < 0.5) rect(sx, sy, 2, 2, W); else px(sx, sy, W); }, "#2c80b4");
    }
  }
  function ledge(x0, x1, y, h, seed) {
    part(() => {
      poly([[x0, y], [x1, y], [x1 + 1, y + h - 3], [x1 - 3, y + h], [x0 + 3, y + h], [x0 - 1, y + h - 3]], ["#343a56", "#464e6c", "#5c6684", "#76829e"]);
      for (let x = x0 + 6; x < x1 - 2; x += 8) {
        const o = (x + seed) % 3;
        line(x, y + 2 + o, x - 1, y + h - 3, "#262a42");
        line(x + 1, y + 3 + o, x + 1, y + 6 + o, "#98a6c0");
      }
      line(x0 + 1, y + 6 + seed % 3, x0 + 8, y + 7 + seed % 3, "#262a42");
    });
  }
  function art(f) {
    ledge(7, 36, 16, 18, 1);
    rock(10, 11, 5, 5, true); rock(20, 9, 6, 4, false); rock(32, 11, 6, 6, true);
    basin(21, 16, 14, 4.5, f);
    ledge(15, 51, 34, 18, 2);
    rock(42, 27, 7, 6, true); rock(10, 32, 5, 5, true);
    basin(31, 33, 17, 5, f + 16);
    fall(15, 18, 32, 9, f);
    foam(20, 33, 12, f, 0);
    rock(52, 41, 7, 7, true); rock(13, 46, 7, 6, true);
    basin(35, 53, 24, 7, f + 32);
    fall(31, 36, 52, 12, f + 3);
    foam(37, 52, 18, f, 3);
    rock(11, 55, 6, 5, true); rock(20, 59, 5, 3, false); rock(54, 56, 7, 5, true); rock(58, 50, 4, 4, false);
    for (const [x, y] of [[40, 21], [6, 27], [58, 33]]) part(() => { line(x, y, x - 2, y - 3, MOSS[3]); line(x, y, x, y - 4, MOSS[2]); line(x, y, x + 2, y - 3, MOSS[2]); }, "#143c18");
    twinkle(f, 6, 27, 15, "#bff4ff", null);
    twinkle(f, 24, 48, 55, "#bff4ff", null);
    twinkle(f, 38, 41, 33, "#bff4ff", null);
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
return terr_river_step_pool_cascade_16bit;
},
function(){
const bg_spice_bazaar_lanterns_16bit = (() => {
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
  function mod(a, b) { return ((a % b) + b) % b; }

  const STONE = ["#6c3c30", "#985c40", "#c4845c", "#e4ac7c", "#f8d4a4"];
  const BR = ["#5c3404", "#96600c", "#d09820", "#fcd050", "#fff4a8"];
  function lantern(x, y, chain, f, ph, t) {
    const sw = Math.sin(t + ph) * 1.2;
    const cx = x + sw;
    const flick = [0, 1, 1, 2, 1, 0, 2, 1][Math.floor(mod(f + ph * 7, 24) / 3)];
    for (let i = 0; i <= chain; i++) px(x + sw * i / chain, 7 + i, i % 2 ? BR[2] : BR[1]);
    const top = y;
    for (let j = -2; j < 18; j++) for (let i = -11; i <= 11; i++) {
      const d = i * i + (j - 8) * (j - 8) * 0.85;
      const r = 75 + flick * 14;
      if (d < r && (i + j) % 2 === 0) {
        const k = (top + j) * S + Math.round(cx + i);
        if (g[k]) glass(cx + i, top + j, "#ffb040", 0.35);
      }
    }
    part(() => {
      ell(cx, y - 3, 1.5, 1.5, BR.slice(1));
      poly([[cx - 1, y - 2], [cx + 2, y - 2], [cx + 3, y + 1], [cx + 7, y + 4], [cx - 6, y + 4], [cx - 2, y + 1]], BR.slice(0, 4));
      rect(cx - 5, y + 5, 11, 8, BR[1]);
      for (const a of [-4, -1, 2]) {
        rect(cx + a, y + 6, 2, 6, flick === 2 ? "#fff8c0" : "#ffd858");
        rect(cx + a, y + 8, 2, 2 + (flick > 0), "#ffffe8");
        px(cx + a, y + 5, "#ff9428");
      }
      rect(cx - 6, y + 4, 13, 1, BR[4]); rect(cx - 6, y + 12, 13, 2, BR[2]);
      poly([[cx - 4, y + 14], [cx + 5, y + 14], [cx + 0.5, y + 18]], BR.slice(0, 4));
      px(cx, y + 18, BR[3]);
    }, "#2c1004");
  }
  function mound(cx, base, h, w, ramp) {
    part(() => {
      poly([[cx - w, base], [cx - 2, base - h + 1], [cx, base - h], [cx + 2, base - h + 1], [cx + w, base]], ramp[2]);
      tint((x, y) => {
        const u = (x - cx) / (w * (y - base + h + 1) / h + 1);
        const n = (x * 7 + y * 13) % 11;
        let k = u < -0.45 ? 3 : u < 0.15 ? 2 : u < 0.55 ? 1 : 0;
        if (n === 0) k++;
        if (n === 5) k--;
        return ramp[Math.max(0, Math.min(3, k))];
      });
    });
    part(() => {
      poly([[cx - w - 1, base], [cx + w + 1, base], [cx + w - 3, base + 8], [cx - w + 3, base + 8]], ["#4c2010", "#7c3818", "#ac5824", "#d8843c"]);
      rect(cx - w - 1, base - 1, w * 2 + 3, 2, "#e8a050");
      for (let x = cx - w + 3; x < cx + w - 2; x += 4) px(x, base + 4, "#ffd080");
    });
  }
  function art(f, t) {
    part(() => {
      ell(34, 32, 29, 28, STONE[2]);
      rect(5, 32, 59, 30, STONE[2]);
      tint((x, y) => x < 14 ? STONE[3] : x > 54 ? STONE[1] : y < 12 ? STONE[3] : null);
    });
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + i / 10 * Math.PI;
      line(34 + Math.cos(a) * 24, 32 + Math.sin(a) * 23, 34 + Math.cos(a) * 29, 32 + Math.sin(a) * 28, STONE[0]);
    }
    for (const y of [40, 50]) { line(5, y, 10, y, STONE[0]); line(58, y, 63, y, STONE[0]); }
    part(() => {
      ell(34, 32, 23, 22, "#4c1c44");
      rect(11, 32, 47, 28, "#4c1c44");
      tint((x, y) => {
        if (y < 18) return "#34103c";
        if (y > 44) return "#7c3040";
        const dx = x - 34;
        if (Math.abs(dx) < 11 && (y > 30 || dx * dx + (y - 30) * (y - 30) < 121)) {
          if (y > 40) return "#c86850";
          return y > 30 && Math.abs(dx) < 6 ? "#f4a860" : "#d8805c";
        }
        return y > 32 && mod(x, 8) < 2 ? "#642450" : null;
      });
    }, "#2c0c24");
    for (let x = 13; x < 57; x += 6) {
      const c = ["#e84860", "#38b4a0", "#f8b830"][mod((x - 13) / 6, 3)];
      part(() => poly([[x - 1, 14 + Math.abs(x - 34) * 0.2], [x + 4, 14 + Math.abs(x - 34) * 0.2], [x + 1.5, 18 + Math.abs(x - 34) * 0.2]], c), "#2c0c24");
    }
    lantern(18, 17, 8, f, 0, t);
    lantern(34, 13, 5, f, 2.1, t);
    lantern(50, 17, 8, f, 4.2, t);
    mound(34, 50, 15, 10, ["#8c0c1c", "#c41c24", "#ec3c2c", "#ff7854"]);
    mound(17, 52, 13, 9, ["#b07000", "#e4a008", "#ffcc1c", "#fff070"]);
    mound(51, 52, 13, 9, ["#a84408", "#d8660c", "#ff8c1c", "#ffbc58"]);
    for (let i = 0; i < 11; i++) {
      const k = mod(f + i * 13, 48) / 48;
      const x = 13 + (i * 17) % 43 + Math.sin(k * TAU + i) * 2, y = 46 - k * 18;
      px(x, y, k < 0.5 ? "#fff2a0" : "#ffb850");
      if (k > 0.2 && k < 0.45) { px(x - 1, y, "#ffc060"); px(x + 1, y, "#ffc060"); px(x, y - 1, "#ffc060"); px(x, y + 1, "#ffc060"); }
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
return bg_spice_bazaar_lanterns_16bit;
},
function(){
const sport_badminton_shuttle_tube_16bit = (() => {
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

  const TUBE = ["#7c88ac", "#aab6d4", "#d8e0f2", "#f6f9ff", "#ffffff"];
  const GRN = ["#08481c", "#0e6c2c", "#1c9840", "#40c460", "#90e8a0"];
  function cylinder(x0, x1, y0, y1, ramp) {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const k = u < 0.1 ? 2 : u < 0.22 ? 4 : u < 0.45 ? 3 : u < 0.72 ? 2 : u < 0.9 ? 1 : 0;
      const bulge = Math.round(Math.sin(u * Math.PI) * 3);
      for (let y = y0; y <= y1 + bulge; y++) px(x, y, ramp[k]);
    }
  }
  function shuttle(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    part(() => {
      poly([P(-3.5, 0), P(-10, -14), P(-6, -12), P(-4, -15), P(0, -13), P(4, -15), P(6, -12), P(10, -14), P(3.5, 0)], TUBE.slice(1));
      for (const u of [-6, -2, 2, 6]) {
        const a = P(u * 0.35, -1), b = P(u * 1.15, -13);
        line(a[0], a[1], b[0], b[1], TUBE[1]);
      }
      let a = P(-6.5, -7), b = P(6.5, -7);
      line(a[0], a[1], b[0], b[1], TUBE[0]);
      a = P(-5, -4); b = P(5, -4);
      line(a[0], a[1], b[0], b[1], "#e44850");
    });
    part(() => {
      const a = P(0, 1), b = P(0, 4);
      cap(a[0], a[1], b[0], b[1], 3.6, 3.6, ["#a87848", "#d8ac74", "#f8d8a4", "#fff0d0"]);
      const l = P(-3.5, 1), r = P(3.5, 1);
      line(l[0], l[1], r[0], r[1], GRN[2]);
    });
  }
  function art(f, t) {
    const hop = f < 20 ? Math.sin(f / 20 * Math.PI) : f < 28 ? Math.sin((f - 20) / 8 * Math.PI) * 0.25 : 0;
    const h = Math.round(hop * 6);
    const br = Math.round(Math.sin(t * 2));
    part(() => ell(25, 25, 11, 3.8, ["#14243c", "#243858"]));
    shuttle(25, 28 - h * 1.5, hop * 0.12);
    part(() => {
      cylinder(14, 36, 26, 58, TUBE);
    });
    part(() => { cylinder(14, 36, 33, 37, GRN); });
    part(() => { cylinder(14, 36, 50, 55, GRN); });
    for (let x = 14; x <= 36; x++) px(x, 40 + Math.round(Math.sin((x - 14) / 22 * Math.PI) * 3), GRN[x < 30 ? 3 : 2]);
    part(() => ell(25, 45, 4, 3.6, GRN.slice(1, 4)), GRN[0]);
    line(23, 45, 27, 43, W); line(23, 46, 25, 47, W);
    for (let x = 14; x <= 36; x++) {
      const bulge = Math.round(Math.sin((x - 14) / 22 * Math.PI) * 3.6);
      rect(x, 26 + bulge - 1, 1, 2, x < 30 ? GRN[3] : GRN[1]);
    }
    part(() => {
      ell(50, 58, 10.5, 3.6, GRN[1]);
      for (let x = 40; x <= 60; x++) {
        const k = x < 43 ? 2 : x < 47 ? 3 : x < 54 ? 2 : 1;
        rect(x, 52, 1, 6 + Math.round(Math.sqrt(Math.max(0, 1 - (x - 50) * (x - 50) / 111)) * 3), GRN[k]);
      }
    });
    part(() => ell(50, 52, 10.5, 3.8, GRN.slice(2)), GRN[0]);
    part(() => ell(50, 52, 7, 2.2, ["#0e6c2c", "#1c9840"]), GRN[4]);
    for (let x = 42; x <= 58; x += 3) px(x, 58, GRN[4]);
    shuttle(48, 36 + br, 0.55);
    rect(17, 29 , 1, 3, W); rect(17, 57, 1, 2, W);
    if (h > 2) for (const [x, y, dx] of [[11, 16, -3], [39, 14, 3], [12, 22, -3]]) part(() => line(x, y, x + dx, y - 1, "#ffd830"), "#8c6008");
    twinkle(f, 10, 34, 8, "#9ce8ff");
    twinkle(f, 28, 57, 18, "#ffe36a");
    twinkle(f, 38, 8, 14, "#9ce8ff");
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
return sport_badminton_shuttle_tube_16bit;
},
function(){
const cloth_victorian_lace_collar_16bit = (() => {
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

  const LACE = ["#a8a0c8", "#cfc8e4", "#ebe7f6", "#ffffff"];
  const RIB = ["#2878ac", "#48a8d8", "#7cd0f0", "#c4f0ff"];
  function art(f, t) {
    const CX = 34, CY = 22;
    const edge = (a, i) => 24.5 + Math.abs(Math.sin(a * 8.5)) * 3 + Math.sin(a * 3 - t * 2) * 1.1;
    for (const s of [-1, 1]) {
      part(() => {
        // 片側の身頃。中央下で左右が合わさる
        const outer = [], inner = [];
        for (let i = 0; i <= 60; i++) {
          const a = -0.3 + i / 60 * (Math.PI / 2 + 0.28);
          const r = edge(a, i);
          outer.push([CX + s * Math.cos(a) * r * 1.03, CY + Math.sin(a) * r * 1.05]);
          inner.push([CX + s * Math.cos(a) * 11, CY + Math.sin(a) * 9.5]);
        }
        poly(outer.concat(inner.reverse()), LACE[2]);
        tint((x, y) => {
          const dx = (x - CX) / 1.03, dy = (y - CY) / 1.05, r = Math.sqrt(dx * dx + dy * dy);
          const lit = (x - CX) + (y - CY) * 0.6;
          if (r > 23.5) return lit < 0 ? LACE[3] : LACE[2];
          if (r > 22.3) return LACE[1];
          if (r < 13.5) return r < 12.3 ? LACE[3] : LACE[1];
          return lit < -6 ? LACE[3] : lit < 22 ? LACE[2] : LACE[1];
        });
      });
      for (let i = 0; i < 4; i++) {
        const a = -0.05 + i * 0.44;
        const x = Math.round(CX + s * Math.cos(a) * 18), y = Math.round(CY + Math.sin(a) * 17);
        [".#.#.", "##.##", "..o..", "##.##", ".#.#."].forEach((row, j) => {
          for (let k = 0; k < 5; k++) if (row[k] !== ".") px(x + k - 2, y + j - 2, row[k] === "o" ? "#f0c860" : "#6c5c9c");
        });
        const a2 = a + 0.22;
        px(CX + s * Math.cos(a2) * 14.5, CY + Math.sin(a2) * 13.5, "#8c80b4");
        px(CX + s * Math.cos(a2) * 21.5, CY + Math.sin(a2) * 21, "#8c80b4");
      }
      for (let i = 0; i < 9; i++) {
        const a = -0.2 + i * 0.21;
        const x = CX + s * Math.cos(a) * 24, y = CY + Math.sin(a) * 24.3;
        rect(x - 0.5, y - 0.5, 2, 2, "#9488bc");
      }
    }
    part(() => {
      for (let i = 0; i <= 30; i++) {
        const a = Math.PI + 0.55 + i / 30 * (Math.PI - 1.1);
        ell(CX + Math.cos(a) * 14.5, CY - 1 + Math.sin(a) * 11, 2, 2, LACE);
      }
    });
    for (let i = 2; i <= 28; i += 3) {
      const a = Math.PI + 0.55 + i / 30 * (Math.PI - 1.1);
      px(CX + Math.cos(a) * 14.5, CY - 1 + Math.sin(a) * 11, "#8c80b4");
    }
    const w1 = Math.sin(t * 2) * 2.5, w2 = Math.sin(t * 2 + 1.6) * 2.5;
    for (const [s, w] of [[-1, w1], [1, w2]]) {
      part(() => {
        poly([[CX + s * 1, 36], [CX + s * 4, 37], [CX + s * 8 + w * 0.5, 49], [CX + s * 11 + w, 59], [CX + s * 7 + w, 56], [CX + s * 4 + w, 60], [CX + s * 3 + w * 0.4, 49]], RIB.slice(1));
        line(CX + s * 2, 38, CX + s * 6 + w * 0.6, 53, s < 0 ? RIB[3] : RIB[0]);
      }, "#14486c");
    }
    for (const s of [-1, 1]) {
      part(() => {
        poly([[CX, 35], [CX + s * 4, 31], [CX + s * 9, 31], [CX + s * 10, 35], [CX + s * 8, 40], [CX + s * 4, 39]], RIB.slice(1));
        line(CX + s * 2, 35, CX + s * 8, 33, RIB[0]);
        line(CX + s * 3, 37, CX + s * 8, 38, RIB[0]);
        line(CX + s * 6, 31, CX + s * 9, 31, RIB[3]);
      }, "#14486c");
    }
    part(() => ell(CX, 35.5, 3.2, 3.6, RIB), "#14486c");
    for (const [y, r] of [[30, 2.2], [42, 2.4], [47, 1.8]]) {
      part(() => { ell(CX, y, r, r, ["#b0a0c8", "#e8dcf0", "#fff8fc"]); }, "#4c3c6c");
      px(CX - 1, y - 1, W);
    }
    twinkle(f, 4, 12, 14, "#9cd8ff");
    twinkle(f, 20, 55, 12, "#ffc0e0");
    twinkle(f, 34, 52, 56, "#9cd8ff");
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
return cloth_victorian_lace_collar_16bit;
},
function(){
const drink_austrian_melange_tray_16bit = (() => {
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

  const SIL = ["#5c6688", "#8c98b8", "#bcc6de", "#e4eaf8", "#ffffff"];
  const CHINA = ["#98a0c4", "#c4cce4", "#e8edfa", "#ffffff"];
  function art(f, t) {
    part(() => {
      ell(34, 48, 29, 13, SIL);
      ell(34, 46.5, 26, 10.5, SIL[1]);
      tint((x, y) => {
        const d = ((x - 34) * (x - 34)) / 700 + ((y - 46.5) * (y - 46.5)) / 111;
        if (d > 1) return null;
        const s = mod(x - y, 34);
        return s < 3 ? SIL[3] : s < 7 || y > 51 ? SIL[2] : y < 39 ? SIL[0] : null;
      });
    });
    for (let a = 0; a < TAU; a += 0.22) px(34 + Math.cos(a) * 27.5, 47.3 + Math.sin(a) * 11.8, a > 0.4 && a < 2.8 ? SIL[1] : SIL[4]);
    part(() => { ell(24, 47, 17, 6, CHINA.slice(1)); ell(24, 46.5, 11, 3.5, CHINA[1]); }, "#2c3458");
    for (let a = 0.1; a < 3.1; a += 0.12) px(24 + Math.cos(a) * 15, 47 + Math.sin(a) * 4.8, "#d8a830");
    part(() => {
      for (let i = 0; i <= 20; i++) { const a = -1.7 + i / 20 * 3.4; ell(36 + Math.cos(a) * 5, 36 + Math.sin(a) * 5.5, 1.5, 1.5, CHINA.slice(1)); }
    }, "#4c547c");
    part(() => {
      poly([[12, 30], [37, 30], [35, 42], [31, 46], [18, 46], [14, 42]], CHINA[2]);
      tint((x, y) => x < 15 ? CHINA[2] : x < 20 ? CHINA[3] : x > 32 ? CHINA[0] : x > 28 ? CHINA[1] : null);
      rect(13, 34, 23, 2, "#d8a830"); rect(16, 34, 4, 1, "#fff0a0");
    }, "#4c547c");
    part(() => ell(24.5, 30, 12.5, 4, CHINA[3]), "#4c547c");
    part(() => ell(24.5, 30, 10.5, 2.8, "#8c5020"), null);
    part(() => {
      ell(24, 28, 9.5, 3.4, ["#e4c494", "#fbe8c8", "#fffaec"]);
      ell(21, 26, 5, 3, ["#e4c494", "#fbe8c8", "#fffaec"]);
      ell(28, 26.5, 4.5, 2.8, ["#fbe8c8", "#fffaec"]);
      ell(24.5, 24.5, 4, 2.6, ["#fbe8c8", "#fffaec"]);
    }, "#9c6838");
    for (const [x, y] of [[20, 27], [26, 25], [28, 28], [23, 29], [23, 23]]) px(x, y, "#b07840");
    part(() => {
      poly([[43, 29], [57, 29], [55, 49], [45, 49]], "#d4ecfa");
      tint((x, y) => y > 34 ? (x < 47 ? "#c4f0ff" : x > 52 ? "#4ca4d8" : "#84ccf0") : (x > 53 ? "#a8cce8" : null));
      line(45, 33, 47, 47, W); line(46, 33, 46, 38, W);
    }, "#34689c");
    const sl = Math.round(Math.sin(t * 2) * 0.6);
    line(45, 34 + sl, 55, 34 - sl, "#e8ffff");
    part(() => ell(50, 29, 7, 1.8, "#e8f8ff"), "#34689c");
    line(45, 29, 55, 29, "#a8d8f4");
    part(() => { cap(46, 27, 59, 24.5, 0.8, 1.4, SIL.slice(2)); ell(44, 27.5, 3.6, 1.9, SIL.slice(2), -0.15); }, "#38405c");
    px(43, 27, W); px(58, 24, W);
    for (const [x, y] of [[45, 54], [51, 52]]) {
      part(() => { rect(x, y, 6, 4, "#fff6e8"); rect(x, y + 3, 6, 2, "#d8c4a4"); rect(x + 4, y, 2, 5, "#ecdcc4"); }, "#6c5848");
    }
    for (let n = 0; n < 2; n++) {
      const x0 = 20 + n * 9;
      for (let k = 0; k < 16; k++) {
        if (mod(k - f * 0.5 + n * 8, 24) >= 17) continue;
        const y = 20 - k;
        const x = Math.round(x0 + Math.sin(k * 0.42 - t * 2 + n * 2.5) * 2.2);
        part(() => { px(x, y, "#ffffff"); if (k < 11) px(x + 1, y, "#e8ecfc"); }, "#a8a0c8");
      }
    }
    twinkle(f, 8, 53, 37, "#8ce0ff", null);
    twinkle(f, 24, 59, 23, "#8ce0ff");
    twinkle(f, 36, 14, 49, "#ffe36a", null);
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
return drink_austrian_melange_tray_16bit;
},
function(){
const toy_pop_tube_accordion_ring_16bit = (() => {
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

  const RAINBOW = [
    ["#7c0c1c", "#bc1828", "#f03840", "#ff8c84"],
    ["#943c00", "#d45c04", "#ff8a18", "#ffc064"],
    ["#946c00", "#d4a400", "#ffd81c", "#fff478"],
    ["#0c5c24", "#14903c", "#38c850", "#94f094"],
    ["#046474", "#0c98b0", "#24d0e0", "#9cf8f8"],
    ["#142c8c", "#2050d0", "#3c84ff", "#94c4ff"],
    ["#4c1484", "#7428c0", "#a850ec", "#d8a0ff"]
  ];
  function art(f, t) {
    const s = (1 - Math.cos(t)) / 2;
    const half = 14 + s * 8, top = 22 - s * 10, mid = 37 + s * 2;
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push([34 - half, top + (mid - top) * i / 20]);
    for (let i = 1; i <= 40; i++) {
      const a = Math.PI - i / 40 * Math.PI;
      pts.push([34 + Math.cos(a) * half, mid + Math.sin(a) * (14 + s * 2)]);
    }
    for (let i = 1; i <= 20; i++) pts.push([34 + half, mid - (mid - top) * i / 20]);
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1];
    function at(d) {
      let i = 1;
      while (i < pts.length - 1 && len[i] < d) i++;
      const a = pts[i - 1], b = pts[i], k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
      const L = len[i] - len[i - 1] || 1;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / L, (b[1] - a[1]) / L];
    }
    const n = 27, step = total / (n - 1);
    const rib = (i, r, w, dark) => {
      const [x, y, dx, dy] = at(i * step);
      const h = RAINBOW[Math.min(6, Math.floor(i / n * 7))];
      const nx = -dy, ny = dx;
      cap(x + nx * (r - w), y + ny * (r - w), x - nx * (r - w), y - ny * (r - w), w, w, dark ? [h[0], h[0], h[1]] : h);
    };
    part(() => {
      for (let i = 0; i < n - 1; i++) {
        const [x, y] = at((i + 0.5) * step), [x2, y2] = at((i + 1) * step), [x1, y1] = at(i * step);
        const h = RAINBOW[Math.min(6, Math.floor(i / n * 7))];
        cap(x1, y1, x2, y2, 4, 4, h[1]);
      }
    });
    for (let i = 0; i < n; i++) part(() => rib(i, 6.4, 1.3 + s * 0.3, false), RAINBOW[Math.min(6, Math.floor(i / n * 7))][0]);
    for (const [i, col] of [[0, 0], [n - 1, 6]]) {
      const [x, y] = at(i * step);
      part(() => ell(x, y, 6.6, 3.2, RAINBOW[col].slice(1)));
      part(() => ell(x, y, 4, 1.6, RAINBOW[col][0]), RAINBOW[col][3]);
    }
    if (mod(f, 12) < 6) {
      const k = mod(f, 12);
      const x = 34, y = top + 6;
      for (const [dx, dy] of [[-1, -1], [0, -1.4], [1, -1], [-1.3, 0.3], [1.3, 0.3]]) {
        part(() => line(x + dx * (3 + k * 0.6), y + dy * (3 + k * 0.6), x + dx * (5 + k * 0.6), y + dy * (5 + k * 0.6), "#ffd830"), "#8c5c08");
      }
    }
    const ny = Math.round(Math.sin(t * 2) * 2);
    part(() => { ell(31, 37 + ny, 2.4, 1.8, "#ff5c9c"); line(33, 37 + ny, 33, 30 + ny, "#ff5c9c"); line(34, 30 + ny, 37, 32 + ny, "#ff5c9c"); }, "#6c1444");
    twinkle(f, 5, 9, 55, "#ff9cc4");
    twinkle(f, 22, 58, 56, "#80d8ff");
    twinkle(f, 38, 34, 62, "#ffe36a");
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
return toy_pop_tube_accordion_ring_16bit;
},
function(){
const deco_korean_norigae_pendant_16bit = (() => {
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

  const JADE = ["#0c5c48", "#17906c", "#3cbc90", "#84e4bc", "#d8fff0"];
  const SILK = [
    ["#800c24", "#bc1834", "#ec3848", "#ff8884"],
    ["#10184c", "#1c2c84", "#3050c0", "#6c94f0"],
    ["#a46c00", "#e0a400", "#ffd41c", "#fff488"]
  ];
  const GOLD = ["#7c4c04", "#c08410", "#f4bc30", "#fff098"];
  function knot(x, y, r, ramp) {
    part(() => { poly([[x, y - r], [x + r + 0.5, y], [x, y + r], [x - r - 0.5, y]], ramp.slice(1)); px(x, y, ramp[0]); px(x - 1, y - 1, ramp[3]); }, ramp[0]);
  }
  function art(f, t) {
    const sw = Math.sin(t * 2);
    const red = SILK[0];
    part(() => {
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * TAU;
        rect(33.5 + Math.cos(a) * 4, 7.5 + Math.sin(a) * 3.5, 2, 2, Math.sin(a) < 0 ? red[2] : red[1]);
      }
    }, red[0]);
    knot(34, 14, 4, red);
    knot(29, 14, 2, red);
    knot(39, 14, 2, red);
    part(() => rect(33, 18, 3, 5, GOLD[2]), GOLD[0]);
    for (const s of [-1, 1]) {
      const P = (x, y) => [34 + s * x, y];
      part(() => poly([P(1, 27), P(6, 20), P(13, 18), P(19, 20), P(18, 26), P(13, 31), P(2, 32)], JADE.slice(1, 5)));
      part(() => poly([P(1, 31), P(9, 31), P(14, 35), P(12, 40), P(7, 41), P(2, 36)], JADE.slice(0, 4)));
      for (const [a, b] of [[P(3, 27), P(13, 22)], [P(5, 29), P(15, 26)], [P(3, 33), P(10, 37)]]) line(a[0], a[1], b[0], b[1], JADE[1]);
      part(() => ell(34 + s * 13, 23, 2, 2, [JADE[1], JADE[3], JADE[4]]), JADE[0]);
      part(() => ell(34 + s * 9, 36, 1.4, 1.4, JADE.slice(2)), JADE[0]);
      part(() => { path(bez(P(1, 24), P(2, 18), P(6, 17), 8), GOLD[2]); ell(P(6, 17)[0], P(6, 17)[1], 1, 1, GOLD[2]); }, GOLD[0]);
    }
    part(() => { cap(34, 25, 34, 38, 2.2, 1.6, GOLD); });
    part(() => ell(34, 24, 2.6, 2.4, GOLD));
    part(() => ell(34, 30, 1.8, 2, ["#800c24", "#ec3848", "#ff8884"]), GOLD[0]);
    const gl = mod(f * 1.5, 72) - 14;
    for (let y = 19; y < 41; y++) {
      const x = Math.round(14 + gl + (40 - y) * 0.5);
      if (x > 14 && x < 54 && Math.abs(x - 34) > 3) {
        const v = g[y * S + x];
        if (v === u32(JADE[2]) || v === u32(JADE[3]) || v === u32(JADE[1])) { px(x, y, JADE[4]); }
      }
    }
    const tassel = [[-10, 0, 1], [0, 2, 0], [10, 0, 2]];
    for (const [ox, extra, c] of tassel) {
      const ramp = SILK[c === 0 ? 0 : c === 1 ? 1 : 2];
      const s = Math.sin(t * 2 - 0.6 + ox * 0.08);
      const hx = 34 + ox + s * 1.5, hy = 44 + extra;
      part(() => path([[34 + ox * 0.25, 39], [34 + ox * 0.8, 41 + extra * 0.5], [hx, hy - 2]], ramp[2]), ramp[0]);
      knot(hx, hy, 2, ramp);
      part(() => {
        for (let y = hy + 3; y <= 61; y++) {
          const k = (y - hy - 3) / (58 - hy);
          const cx = hx + s * k * 4;
          const w = 2 + Math.min(1, k * 1.4) * 2.4;
          for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
            const d = x - Math.round(cx);
            const v = mod(d, 2) === 0 ? (d < 0 ? 3 : 2) : 1;
            if (y >= 60 && mod(d, 2)) continue;
            px(x, y, ramp[y < hy + 5 ? 2 : v]);
          }
        }
      }, ramp[0]);
      part(() => { rect(hx - 2, hy + 3, 5, 2, GOLD[2]); rect(hx - 2, hy + 3, 2, 1, GOLD[3]); }, GOLD[0]);
    }
    twinkle(f, 4, 15, 19, "#9cffd8");
    twinkle(f, 20, 53, 34, "#9cffd8");
    twinkle(f, 34, 48, 11, "#ffe36a");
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
return deco_korean_norigae_pendant_16bit;
},
function(){
const mat_raw_stained_glass_frit_16bit = (() => {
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

  const FRIT = [
    ["#8c0c24", "#d8203c", "#ff5c64", "#ffc0b8"],
    ["#b08000", "#f4c000", "#ffe448", "#fffcc0"],
    ["#0c6c30", "#18a84c", "#50e070", "#c4ffc8"],
    ["#10389c", "#1c68e0", "#54a4ff", "#c8e8ff"],
    ["#4c0c8c", "#8028cc", "#b860f8", "#ecc8ff"]
  ];
  function shard(x, y, k, r, seed) {
    const h = FRIT[k];
    const a = seed * 1.9;
    const p = [0, 1, 2, 3].map(i => {
      const q = a + i * TAU / 4 + Math.sin(seed * 3.1 + i * 2) * 0.5;
      const rr = r * (0.85 + 0.35 * Math.abs(Math.sin(seed + i * 1.3)));
      return [x + Math.cos(q) * rr * 1.15, y + Math.sin(q) * rr];
    });
    part(() => {
      poly(p, h.slice(1, 3));
      line(p[2][0], p[2][1], x, y, h[2]);
      px(x - 1, y - 1, h[3]);
    }, h[0]);
  }
  function art(f, t) {
    part(() => {
      poly([[18, 13], [50, 13], [50, 18], [56, 24], [57, 55], [52, 60], [16, 60], [11, 55], [12, 24], [18, 18]], "#d4ecf8");
      tint((x, y) => x < 16 ? "#f0fcff" : x > 52 ? "#a4cce4" : null);
    }, "#2c5080");
    for (let row = 0; row < 5; row++) {
      const k = 4 - row;
      const y = 54 - row * 6.6;
      for (let i = 0; i < 8; i++) {
        const seed = row * 8 + i;
        const x = 16 + i * 5.1 + (row % 2) * 1.5 + Math.sin(seed) * 0.6;
        shard(x, y + Math.sin(seed * 2.3) * 1.4, k, 3.6, seed + 1);
      }
      for (let i = 0; i < 6; i++) shard(19 + i * 6 + (row % 2) * 2, y + 3 - (i % 2), k, 2.4, row * 11 + i + 3);
    }
    for (let y = 20; y < 57; y++) {
      glass(15, y, "#ffffff", 0.7); glass(16, y, "#ffffff", 0.45);
      glass(53, y, "#ffffff", 0.35);
      if (y < 34) glass(19, y, "#ffffff", 0.5);
    }
    part(() => { rect(17, 9, 35, 6, "#bcdcf0"); rect(17, 9, 35, 2, "#f4fcff"); rect(17, 13, 35, 2, "#84acd0"); rect(20, 11, 9, 1, "#ffffff"); }, "#2c5080");
    part(() => ell(34, 8.5, 15, 2.6, "#6894bc"), "#2c5080");
    part(() => ell(34, 8.5, 12, 1.2, "#3c5c88"), "#dcf4ff");
    shard(9, 59, 0, 3, 5); shard(59, 58, 3, 3.4, 9); shard(56, 62, 1, 2.2, 4); shard(10, 51, 2, 2, 7);
    const spots = [[22, 27, 0], [42, 52, 6], [46, 34, 13], [28, 42, 20], [36, 25, 27], [23, 53, 33], [48, 45, 40]];
    for (const [x, y, at] of spots) twinkle(f, at, x, y, "#ffffff", null);
    twinkle(f, 10, 8, 20, "#80d0ff");
    twinkle(f, 30, 60, 30, "#ffe36a");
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
return mat_raw_stained_glass_frit_16bit;
},
function(){
const inst_african_caxixi_basket_16bit = (() => {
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
  function mod(a, b) { return ((a % b) + b) % b; }

  const CANE = ["#7c4814", "#b47828", "#e0ac4c", "#fcd888"];
  const GOURD = ["#241008", "#4c2410", "#7c421c", "#b06c30"];
  function caxixi(cx, cy, ang, f) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + i / 14 * Math.PI;
        p.push(P(Math.cos(a) * 6.5, -15 + Math.sin(a) * 9));
      }
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.4, 1.4, CANE);
    }, "#3c1c04");
    part(() => {
      poly([P(-5, -15), P(5, -15), P(7, -8), P(10.5, 6), P(11.5, 14), P(-11.5, 14), P(-10.5, 6), P(-7, -8)], CANE[2]);
      tint((x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * c + dy * s, v = -dx * s + dy * c;
        const half = v < -8 ? 5 + (v + 15) * 0.29 : v < 6 ? 7 + (v + 8) * 0.25 : 11;
        const q = u / (half + 0.5);
        const shade = q < -0.45 ? 3 : q < 0.2 ? 2 : q < 0.65 ? 1 : 0;
        const weave = (mod(Math.floor(u + 40), 4) < 2) === (mod(Math.floor(v + 40), 4) < 2);
        const band = v > -9 && v < -4 ? 0 : v > -1 && v < 4 ? 1 : v > 7 && v < 12 ? 2 : -1;
        if (band < 0) return CANE[Math.max(0, shade - (weave ? 0 : 1))];
        const ramp = [["#801020", "#b81c28", "#e8383c", "#ff7c70"], ["#a47400", "#d8a400", "#ffd420", "#fff080"], ["#0c5420", "#147c30", "#2cac44", "#70dc74"]][band];
        const zig = mod(Math.floor(u + 40) + Math.abs(mod(Math.floor(v + 40), 4) - 2), 4) === 0;
        if (zig) return CANE[shade];
        return ramp[Math.max(0, shade - (weave ? 0 : 1))];
      });
    }, "#3c1c04");
    part(() => path([P(-5.5, -15), P(5.5, -15)], CANE[1], 2), "#3c1c04");
    part(() => {
      const p = [];
      for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; p.push(P(Math.cos(a) * 12, 15.5 + Math.sin(a) * 4)); }
      poly(p, GOURD);
    });
    const a = P(-10, 15), b = P(-3, 17);
    line(a[0], a[1], b[0], b[1], GOURD[3]);
    for (let u = -10; u <= 10; u += 4) { const q = P(u, 13); px(q[0], q[1], CANE[3]); }
  }
  function art(f, t) {
    const a = Math.sin(t * 4), b = Math.sin(t * 4 + Math.PI);
    caxixi(21, 34 + Math.round(a * 2), 0.14 + a * 0.11, f);
    caxixi(47, 34 + Math.round(b * 2), -0.14 + b * 0.11, f);
    for (const [x, s, v] of [[8, -1, a], [60, 1, b]]) {
      if (Math.abs(v) > 0.6) {
        part(() => { path([[x - s, 22], [x + s, 26], [x + s, 30], [x - s, 34]], "#ffb428"); }, "#7c4404");
      }
    }
    for (let i = 0; i < 4; i++) {
      const k = mod(f + i * 3, 12) / 12, side = i % 2 ? 1 : -1;
      const x = 34 + side * (1 + k * 3), y = 54 - k * 8 + (i > 1 ? 4 : 0);
      if (k < 0.8) part(() => px(x, y, "#ffe488"), "#a4641c");
    }
    const ny = Math.round(Math.sin(t * 2) * 2);
    part(() => { ell(31, 17 + ny, 2.2, 1.7, "#e8487c"); line(33, 17 + ny, 33, 10 + ny, "#e8487c"); line(34, 10 + ny, 37, 12 + ny, "#e8487c"); }, "#601038");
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
return inst_african_caxixi_basket_16bit;
},
function(){
const daily_japanese_hinoki_bath_tray_16bit = (() => {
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

  const HINOKI = ["#9c6024", "#c8883c", "#e8b464", "#fad894", "#fff0c4"];
  const TUB = ["#8494bc", "#b4c4e0", "#dce6f6", "#f6faff", "#ffffff"];
  const BATH = ["#1c88b4", "#38b4d4", "#70d8e8", "#c4f8fc"];
  function art(f, t) {
    part(() => {
      ell(34, 45, 27, 9, TUB[3]);
      poly([[7, 45], [61, 45], [57, 54], [50, 60], [18, 60], [10, 54]], TUB[2]);
      tint((x, y) => {
        if (y < 50) return null;
        return x < 15 ? TUB[4] : x > 52 || y > 58 ? TUB[1] : x > 44 || y > 55 ? TUB[2] : TUB[3];
      });
    }, "#343c64");
    part(() => ell(34, 45, 24, 6.5, BATH[1]), "#54689c");
    part(() => {
      ell(34, 46, 22, 5, BATH[2]);
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 13 + Math.round(Math.sin(t * 2 + i * 2) * 3);
        line(x, 48 - (i % 2), x + 5, 48 - (i % 2), BATH[3]);
      }
    }, null);
    // すのこ板
    part(() => {
      poly([[12, 29], [57, 29], [62, 40], [5, 40]], HINOKI[3]);
      tint((x, y) => x < 20 ? HINOKI[4] : x > 52 ? HINOKI[2] : null);
      for (const y of [32, 36]) { rect(5, y, 58, 1, HINOKI[1]); rect(5, y + 1, 58, 1, HINOKI[4]); }
      for (let y = 29; y < 41; y++) {
        const w = (y - 29) / 11 * 7;
        for (let x = 4; x < 12 - Math.floor(w); x++) g[y * S + x] = 0;
        for (let x = 58 + Math.ceil(w); x < 66; x++) g[y * S + x] = 0;
      }
    });
    part(() => {
      rect(5, 40, 58, 5, HINOKI[2]);
      rect(5, 40, 58, 1, HINOKI[4]); rect(5, 44, 58, 1, HINOKI[0]);
      for (let x = 9; x < 60; x += 13) line(x, 42, x + 6, 42, HINOKI[1]);
      rect(8, 41, 3, 3, HINOKI[0]); rect(57, 41, 3, 3, HINOKI[0]);
    });
    part(() => { ell(19, 35, 9, 3.2, ["#6c4018", "#a86c2c", "#c8883c"]); }, HINOKI[0]);
    part(() => {
      for (let i = 0; i <= 12; i++) { const a = -1.6 + i / 12 * 3.2; rect(24 + Math.cos(a) * 4, 27.5 + Math.sin(a) * 3.5, 2, 2, "#3c6c9c"); }
    }, "#14304c");
    part(() => {
      poly([[12, 23], [26, 23], [24, 34], [21, 36], [17, 36], [14, 34]], "#4c84b4");
      tint((x, y) => x < 15 ? "#80bce0" : x < 17 ? "#a4d8f0" : x > 22 ? "#2c5c8c" : null);
      rect(13, 27, 13, 2, "#f4f0e4"); for (let x = 14; x < 26; x += 3) px(x, 31, "#f4f0e4");
    }, "#14304c");
    part(() => ell(19, 23, 7, 2.4, "#e8f4fc"), "#14304c");
    part(() => ell(19, 23.3, 5, 1.3, "#84b83c"), null);
    px(17, 23, "#c4e470");
    part(() => {
      poly([[28, 33], [35, 31], [36, 38], [28, 39]], "#fffaf0");
      poly([[36, 38], [35, 31], [42, 33], [43, 39]], "#f0e4d0");
    }, "#a03c3c");
    line(35, 31, 36, 38, "#c8a880");
    for (let i = 0; i < 3; i++) {
      line(30, 34 + i * 2, 33, 33 + i * 2, "#a89c98");
      line(38, 33 + i * 2, 41, 34 + i * 2, "#a89c98");
    }
    part(() => { ell(51, 36, 9, 3.2, HINOKI.slice(0, 3)); }, "#5c3810");
    part(() => {
      ell(51, 32, 7, 4.2, ["#b8b0c8", "#dcd8e8", "#f8f6ff", "#ffffff"]);
      line(48, 33, 54, 33, "#d0cce0");
    }, "#585078");
    px(48, 30, W); px(49, 30, W);
    for (const [x, y, p] of [[56, 27, 0], [59, 31, 9], [45, 25, 17]]) {
      const r = 1 + mod(f + p, 24) / 14;
      const yy = y - mod(f + p, 24) / 6;
      part(() => ell(x, yy, r, r, ["#c4ecfc", "#ffffff"]), "#5c94c4");
    }
    for (let n = 0; n < 2; n++) {
      const x0 = 15 + n * 9;
      for (let k = 0; k < 14; k++) {
        if (mod(k - f * 0.5 + n * 7, 24) >= 17) continue;
        const y = 19 - k;
        const x = Math.round(x0 + Math.sin(k * 0.45 - t * 2 + n * 0.5) * 1.6);
        part(() => { px(x, y, "#ffffff"); if (k < 10) px(x + 1, y, "#e8ecfc"); }, "#9c94c0");
      }
    }
    twinkle(f, 6, 46, 16, "#ffe36a");
    twinkle(f, 26, 58, 52, "#80d8ff", null);
    twinkle(f, 38, 40, 12, "#80d8ff");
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
return daily_japanese_hinoki_bath_tray_16bit;
}
]);

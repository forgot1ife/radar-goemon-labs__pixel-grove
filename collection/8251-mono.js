window.pixelBatch("8251-mono",[
function(){
const moroccan_pierced_lantern_mono = (() => {
  // 透かし星穴から光が漏れる真鍮灯籠　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function bez(a, b, c, d, n) {
    const o = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function starPts(cx, cy, R, r, n, rot) {
    const o = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, q = i & 1 ? r : R;
      o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return o;
  }
  // 左上から光が当たる球の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8);
    };
  }
  function grad(y0, y1, a, b) {
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回す層（dx は行ごとの関数も可）
  const store = {};
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g, t = [];
      g = new Uint8Array(N); fn();
      for (let i = 0; i < N; i++) if (g[i]) t.push(i, g[i]);
      L = store[key] = Int32Array.from(t);
      g = prev;
    }
    for (let k = 0; k < L.length; k += 2) {
      const i = L[k], y = (i / S) | 0;
      dot(i % S + (typeof dx === "function" ? dx(y) : dx || 0), y + (dy || 0), L[k + 1]);
    }
  }

  function body() {
    // 吊り鎖
    for (let i = 0; i < 3; i++) {
      const y = 14 + i * 9;
      if (i & 1) line([[78, y - 5], [78, y + 5]], "W", 3, 1.6);
      else line(arc(78, y, 4, 6, 0, 6.3), "W", 2, 1.4);
    }
    // 丸屋根
    poly([[78, 34], [83, 40], [94, 43], [104, 50], [108, 60], [48, 60], [52, 50], [62, 43], [73, 40]], ball(78, 56, 34, 24, 0.08, 0.85), 2.5);
    for (const k of [-20, -9, 9, 20]) line(bez([78, 37], [78 + k * 0.5, 44], [78 + k, 50], [78 + k * 1.25, 59], 10), "K", 1.4);
    line(bez([73, 41], [63, 45], [56, 50], [54, 57], 10), "W", 2);
    ell(78, 33, 4, 4, ball(78, 33, 4, 4, 0, 0.8), 2);
    // 六角の胴（三面）
    poly([[44, 66], [60, 68], [60, 112], [44, 107]], grad(60, 115, 0.4, 0.7), 2);
    poly([[60, 68], [96, 68], [96, 112], [60, 112]], cyl(60, 110, 0.55, 0.9), 2);
    poly([[96, 68], [112, 66], [112, 107], [96, 112]], 0.88, 2);
    line([[61.5, 70], [61.5, 110]], "W", 2);
    line([[95, 70], [95, 110]], "W", 1);
    line([[46, 69], [46, 105]], "W", 1);
    // 上下の帯
    for (const y of [61, 115]) {
      poly([[41, y - 2], [60, y - 1], [96, y - 1], [115, y - 2], [113, y + 5], [96, y + 7], [60, y + 7], [43, y + 5]], cyl(41, 115, 0.02, 0.75), 2);
      for (let x = 48; x <= 110; x += 8) ell(x, y + 2.5, 1.5, 1.5, "K", 0);
    }
    // 下の漏斗と飾り玉
    poly([[46, 123], [110, 123], [92, 134], [84, 137], [72, 137], [64, 134]], cyl(46, 110, 0.15, 0.9), 2);
    line([[55, 125], [68, 134]], "W", 1.6);
    line([[78, 124], [78, 136]], "K", 1.4);
    line([[101, 125], [88, 134]], "K", 1.4);
    ell(78, 140, 4, 3, ball(78, 140, 4, 3, 0, 0.8), 1.6);
  }
  function hole(x, y, r, rx) {
    poly(starPts(x, y, r, r * 0.42, 4, 0).map(p => [x + (p[0] - x) * rx, p[1]]), "W", 1.6);
    if (r > 4) poly(starPts(x, y, r * 0.66, r * 0.3, 4, Math.PI / 4).map(p => [x + (p[0] - x) * rx, p[1]]), "W", 0);
  }
  function scene(f) {
    const sway = Math.sin(f * Math.PI / 24);
    const off = y => Math.round(sway * (y - 6) / 26);
    // 放射する光（左右へ伸び縮み）
    for (const side of [-1, 1]) {
      [-0.62, -0.2, 0.22, 0.62].forEach((a, i) => {
        const p = (f / 24 + i * 0.27) % 1, r0 = 45 + p * 8, r1 = r0 + 7 + 6 * Math.sin(p * Math.PI);
        const c = Math.cos(a) * side, s = Math.sin(a);
        line([[78 + c * r0, 90 + s * r0], [78 + c * r1, 90 + s * r1]], "W", 2.4, 1.4);
      });
    }
    layer("body", body, off);
    const cells = [[78, 80, 10, 1], [69, 98, 6, 1], [87, 98, 6, 1], [52, 80, 7, 0.55], [52, 98, 5, 0.55], [104, 80, 7, 0.55], [104, 98, 5, 0.55]];
    cells.forEach(([x, y, r, rx], i) => {
      const k = Math.sin(f * Math.PI / 12 + i * 1.9);
      hole(x + off(y), y, Math.round(r + k * 1.4), rx);
    });
    for (let i = 0; i < 4; i++) {
      const x = [67, 90, 79, 89][i], y = [71, 73, 105, 86][i];
      if ((f + i * 6) % 24 < 14) { dot(x + off(y), y, 2); dot(x + off(y) + 1, y, 2); }
    }
    twinkle(f, 4, 26, 50, 6);
    twinkle(f, 20, 130, 44, 5);
    twinkle(f, 32, 30, 128, 5);
    twinkle(f, 42, 126, 126, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_pierced_lantern_mono;
},
function(){
const raw_pearl_button_blanks_mono = (() => {
  // 丸くくり抜かれた真珠貝のボタン原板　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 左上から光が当たる球の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return hi - (hi - lo) * l;
    };
  }
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  // 真珠の光沢帯：白・点・斜線が流れて入れ替わる
  const WS = new Float32Array(N), WC = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = i % S, y = (i / S) | 0, a = (x * 0.8 + y * 1.25) * 0.11 + Math.sin((x - y) * 0.07) * 1.6;
    WS[i] = Math.sin(a); WC[i] = Math.cos(a);
  }
  function nacre(cx, cy, r, f) {
    const sh = ball(cx, cy, r * 1.08, r * 1.08, 0, 0.55), c = Math.cos(f * Math.PI / 24), s = Math.sin(f * Math.PI / 24);
    return (x, y) => {
      const d = sh(x, y);
      const w = WS[y * S + x] * c - WC[y * S + x] * s;
      if (w > 0.72) return ((x + y) % 4 === 0) && d > 0.04 ? "K" : d * 0.5;
      if (w > 0.45) return d * 0.6;
      if (w < -0.7) return Math.max(d, 0.12) + 0.16;
      return d * 0.85;
    };
  }
  function scene(f) {
    const HOLES = [[52, 46, 13], [83, 42, 11], [47, 79, 12]];
    const shell = [[30, 25], [50, 13], [75, 11], [98, 20], [113, 37], [118, 58], [112, 78], [96, 98], [74, 110], [49, 111], [28, 100], [15, 80], [13, 55], [18, 40]];
    const inPearl = nacre(66, 60, 56, f);
    poly(shell, (x, y) => {
      for (const [a, b, r] of HOLES) if (Math.hypot(x - a, y - b) <= r) return null;
      const e = Math.hypot((x - 67) / 50, (y - 61) / 48);
      if (e > 1.0) return 0.55 + noise(x >> 1, y >> 1) * 0.4;
      if (e > 0.95) return "K";
      return inPearl(x, y);
    }, 3);
    // 成長線
    for (const [r, a0, a1] of [[43, 0.2, 1.5], [35, 0.0, 1.2], [42, 3.4, 4.1], [27, 0.5, 1.3]]) line(arc(67, 61, r, r * 0.96, a0, a1), "K", 1);
    // 抜き穴（透ける）
    for (const [a, b, r] of HOLES) {
      for (let y = b - r; y <= b + r; y++) for (let x = a - r; x <= a + r; x++) if (Math.hypot(x - a, y - b) <= r - 0.5) g[y * S + x] = 0;
      line(arc(a, b, r, r, 0, 6.3, 32), "K", 2.6);
      line(arc(a, b, r + 2.4, r + 2.4, 0.2, 2.3, 20), "W", 2);
      line(arc(a, b, r + 2.4, r + 2.4, 3.6, 4.8, 14), "K", 1.4);
    }
    // 丸いボタン原板（厚みあり）
    const chips = [[111, 90, 19, 0], [128, 122, 15, 3], [93, 122, 20, 1], [57, 129, 13, 2], [33, 124, 9, 4]];
    for (const [x, y, r, k] of chips) {
      ell(x + 2, y + 4, r, r * 0.92, 0.72, 2.4);
      ell(x, y, r, r * 0.92, nacre(x, y, r, f + k * 9), 2);
      line(arc(x, y, r * 0.66, r * 0.6, 0.1, 2.5), "K", 1);
      line(arc(x, y, r * 0.7, r * 0.64, 3.5, 4.7), "W", 2.4);
    }
    twinkle(f, 2, 32, 34, 7);
    twinkle(f, 14, 104, 81, 6);
    twinkle(f, 26, 85, 112, 7);
    twinkle(f, 38, 96, 68, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_pearl_button_blanks_mono;
},
function(){
const tibetan_singing_bowl_mono = (() => {
  // 木棒で縁を撫でて響かせる黄金チベット鉢　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function bez(a, b, c, d, n) {
    const o = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8);
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回す層（dx は行ごとの関数も可）
  const store = {};
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g, t = [];
      g = new Uint8Array(N); fn();
      for (let i = 0; i < N; i++) if (g[i]) t.push(i, g[i]);
      L = store[key] = Int32Array.from(t);
      g = prev;
    }
    for (let k = 0; k < L.length; k += 2) {
      const i = L[k], y = (i / S) | 0;
      dot(i % S + (typeof dx === "function" ? dx(y) : dx || 0), y + (dy || 0), L[k + 1]);
    }
  }

  function bowl() {
    // 赤い座布団
    ell(72, 133, 56, 11, (x, y) => ((x + y * 2) % 4 < 2 ? "K" : y > 135 ? "K" : "W"), 2.5);
    line(arc(72, 131, 53, 9, 0.3, 2.85, 40), "W", 1);
    // 胴
    const side = [[21, 82]].concat(bez([21, 82], [23, 112], [40, 130], [58, 132]), bez([86, 132], [104, 130], [121, 112], [123, 82]));
    poly(side, (x, y) => {
      const u = (x - 72) / 51;
      let d = 0.12 + Math.min(0.8, Math.abs(u + 0.38) * 0.72);
      if (y > 116) d += (y - 116) * 0.03;
      if (Math.abs(u + 0.42) < 0.07 && y < 121) d = 0;
      return d;
    }, 2.5);
    // 鎚目
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 10; i++) {
        const x = 29 + i * 9.6 + (j & 1) * 4.5, y = 100 + j * 8 - Math.pow((x - 72) / 50, 2) * 8;
        if (Math.abs(x - 72) > 45 - j * 8) continue;
        line(arc(x, y, 3.2, 2.6, 0.3, 2.8, 8), "K", 1.2);
        line(arc(x, y - 1.8, 2, 1.6, 3.6, 5.6, 6), "W", 1);
      }
    }
    line(bez([22, 91], [46, 105], [98, 105], [122, 91], 30), "K", 2);
    line(bez([23, 94], [46, 108], [98, 108], [121, 94], 30), "W", 1);
    // 口と内側
    ell(72, 82, 51, 15, cyl(21, 123, 0.05, 0.4), 2.5);
    ell(72, 83, 45, 11, (x, y) => 0.9 - Math.max(0, x - 60) * 0.011 - Math.max(0, y - 83) * 0.03, 1.6);
    line(arc(72, 83, 36, 7.5, 0.35, 1.6), "W", 1.6);
  }
  function scene(f) {
    // 立ちのぼる倍音の輪
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const cy = 72 - p * 50, rx = 22 + p * 30, ry = 6 + p * 5;
      const pts = arc(72, cy, rx, ry, 0, Math.PI * 2, 40);
      for (let i = 0; i < 40; i++) {
        if (p > 0.55 && (i & 1)) continue;
        if (p > 0.82 && i % 4) continue;
        line([pts[i], pts[i + 1]], "W", p < 0.4 ? 2.6 : 1.6, 1.4);
      }
    }
    layer("bowl", bowl);
    const a = f * Math.PI / 24;
    const tx = 72 + Math.cos(a) * 46, ty = 81 + Math.sin(a) * 12;
    const ex = tx + 14, ey = ty - 46;
    stroke([[tx + 3, ty - 10], [ex, ey]], 4.5, 5.5, (x, y) => ((x * 3 + y) % 9 === 0 ? "K" : 0.35), 2);
    line([[tx + 4, ty - 15], [ex - 1, ey + 1]], "W", 1.6);
    stroke([[tx, ty], [tx + 6, ty - 19]], 7, 6.5, (x, y) => ((x + y) % 3 === 0 ? "W" : "K"), 2);
    line([[tx - 4, ty - 2], [tx + 2, ty - 20]], "W", 1.6);
    for (const k of [0.3, 0.8]) line([[tx - 6 + 6 * k, ty - 19 * k - 2], [tx + 6 + 6 * k, ty - 19 * k + 2]], "W", 1.4);
    spark(tx - 3, ty + 3, 3 + (f % 6 < 3 ? 2 : 0));
    twinkle(f, 6, 34, 103, 6);
    twinkle(f, 30, 104, 116, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tibetan_singing_bowl_mono;
},
function(){
const double_oil_vinegar_cruet_mono = (() => {
  // 酢と油を一つに収める二重ガラス瓶　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8);
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function cork(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([R(-9, -9), R(9, -9), R(7, 8), R(-7, 8)], cyl(x - 9, x + 9, 0.12, 0.8), 2);
    for (let i = 0; i < 9; i++) dot(Math.round(x - 5 + (i * 7) % 11), Math.round(y - 6 + (i * 5) % 12), 1);
    line([R(-8, -8), R(8, -8)], "W", 1.6);
  }
  function scene(f) {
    const wob = f * Math.PI / 24, bob = Math.round(Math.sin(wob * 2) * 2);
    // 二本の首
    for (const s of [-1, 1]) {
      const nx = 78 + s * 26;
      poly([[78 + s * 8, 52], [nx - 9, 29], [nx + 9, 29], [78 + s * 30, 58]], (x, y) => (Math.abs(x - nx + 4) < 2 ? "W" : 0.06), 2.5);
      cork(nx + s * 2, 20 + s * bob, s * 0.2);
      ell(nx, 31, 11, 3.5, 0.2, 2);
      line([[nx - 7, 30], [nx + 3, 30]], "W", 1);
    }
    ell(78, 138, 28, 6, cyl(50, 106, 0.05, 0.75), 2.5);
    // 外の球（油）
    ell(78, 91, 52, 47, (x, y) => {
      const surf = 76 + Math.sin(x * 0.12 + wob * 2) * 2.4;
      const r = Math.hypot((x - 78) / 52, (y - 91) / 47);
      if (y > surf) {
        let d = 0.2 + Math.max(0, r - 0.62) * 1.1 + Math.max(0, (x - 78) + (y - 91)) * 0.003;
        return Math.min(d, 0.75);
      }
      return r > 0.9 && x > 78 ? 0.25 : "W";
    }, 3);
    line(Array.from({ length: 24 }, (_, i) => { const x = 30 + i * 4.2; return [x, 76 + Math.sin(x * 0.12 + wob * 2) * 2.4]; }), "K", 2);
    // 内側の螺旋瓶（黒酢）
    const tube = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      tube.push([96 - t * 14 + Math.sin(t * Math.PI * 3) * 8, 44 + t * 46]);
    }
    stroke(tube, 4, 4, "K", 1.6);
    line(tube.map(p => [p[0] - 1.6, p[1]]), "W", 1);
    ell(80, 106, 25, 23, (x, y) => {
      const surf = 96 - Math.sin(x * 0.16 + wob * 2) * 2;
      if (y > surf) return Math.hypot(x - 73, y - 104) < 6 ? 0.75 : (x + y * 2) % 11 === 0 && y > 110 ? "W" : "K";
      return y > surf - 2 ? "W" : "W";
    }, 2.5);
    line(arc(80, 106, 20, 18, 3.3, 4.4), "K", 1);
    line(arc(80, 106, 19, 17, 2.3, 3.0), "W", 2.6);
    line(arc(80, 106, 19, 17, 0.3, 1.1), "W", 1.6);
    // ガラスの反射
    line(arc(78, 91, 45, 40, 2.75, 4.0), "W", 4);
    line(arc(78, 91, 45, 40, 4.15, 4.4), "W", 4);
    line(arc(78, 91, 46, 41, 0.35, 1.25), "W", 2);
    // 油の泡
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 10) % 48) / 48;
      const x = [42, 52, 112, 118, 46][i] + Math.round(Math.sin(p * 6.3 + i) * 2);
      const y = Math.round(122 - p * 40) - (i > 1 && i < 4 ? 4 : 0);
      ell(x, y, 2.6 - (i & 1), 2.6 - (i & 1), "W", 1);
    }
    twinkle(f, 0, 46, 66, 8);
    twinkle(f, 18, 116, 78, 5);
    twinkle(f, 33, 62, 128, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return double_oil_vinegar_cruet_mono;
},
function(){
const fx_autumn_leaf_spiral_mono = (() => {
  // 紅葉と銀杏が螺旋に舞う秋風エフェクト　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function maple(cx, cy, r, a, fx) {
    const shape = [[0, -1], [0.17, -0.55], [0.48, -0.7], [0.4, -0.28], [0.98, -0.32], [0.72, 0.04], [0.86, 0.2], [0.34, 0.34], [0.4, 0.6], [0.06, 0.42], [-0.06, 0.42], [-0.4, 0.6], [-0.34, 0.34], [-0.86, 0.2], [-0.72, 0.04], [-0.98, -0.32], [-0.4, -0.28], [-0.48, -0.7], [-0.17, -0.55]];
    const c = Math.cos(a), s = Math.sin(a);
    const R = p => [cx + (p[0] * fx * c - p[1] * s) * r, cy + (p[0] * fx * s + p[1] * c) * r];
    poly(shape.map(R), (x, y) => (fx < 0 ? 0.3 : ((x - y) & 3) === 0 ? "W" : 0.82), 2);
    for (const tip of [[0, -0.8], [0.74, -0.24], [-0.74, -0.24], [0.28, 0.42], [-0.28, 0.42]]) line([R([0, 0.2]), R(tip)], fx < 0 ? "K" : "W", 1.2);
    line([R([0, 0.2]), R([0.06, 0.92])], "K", 2.6);
  }
  function ginkgo(cx, cy, r, a, fx) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = p => [cx + (p[0] * fx * c - p[1] * s) * r, cy + (p[0] * fx * s + p[1] * c) * r];
    const shape = [[0, 0.45], [-0.55, 0.12], [-0.95, -0.35], [-0.72, -0.66], [-0.34, -0.74], [-0.08, -0.56], [0, -0.3], [0.08, -0.56], [0.34, -0.74], [0.72, -0.66], [0.95, -0.35], [0.55, 0.12]];
    poly(shape.map(R), fx < 0 ? 0.45 : (x, y) => Math.hypot(x - cx + r * 0.3, y - cy + r * 0.4) < r * 0.45 ? "W" : 0.14, 2);
    for (const tip of [[-0.75, -0.42], [-0.45, -0.6], [-0.2, -0.45], [0.2, -0.45], [0.45, -0.6], [0.75, -0.42]]) line([R([0, 0.3]), R(tip)], "K", 1);
    line([R([0, 0.45]), R([-0.16, 0.95])], "K", 2.6);
  }
  function scene(f) {
    const t = f / 48;
    // 風の螺旋線
    const wind = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, a = u * Math.PI * 5.2;
      wind.push([78 + Math.sin(a) * (54 - u * 26), 134 - u * 112 + Math.cos(a) * 9]);
    }
    for (let i = 0; i < 90; i += 2) {
      const p = (i + f * 1.5) % 36;
      if (p < 24) line(wind.slice(i, i + 3), "W", p < 16 ? 2.6 : 1.4, 1.4);
    }
    const leaves = [];
    for (let i = 0; i < 6; i++) {
      const u = (t + i / 6) % 1, a = u * Math.PI * 4 + 0.6;
      leaves.push({ i, u, x: 78 + Math.sin(a) * (43 - u * 14), y: 124 - u * 98 + Math.cos(a) * 9, z: Math.cos(a) });
    }
    leaves.sort((a, b) => a.z - b.z);
    for (const L of leaves) {
      const env = Math.min(1, 0.45 + Math.min(L.u, 1 - L.u) * 3.5);
      const r = (24 + L.z * 4) * env;
      let fx = Math.cos(t * Math.PI * 4 + L.i * 1.3);
      fx = fx < 0 ? Math.min(-0.35, fx) : Math.max(0.35, fx);
      const rot = Math.sin(t * Math.PI * 2 + L.i * 2) * 0.6 + (L.i - 2.5) * 0.25;
      (L.i & 1 ? ginkgo : maple)(L.x, L.y, r, rot, fx);
    }
    twinkle(f, 5, 28, 40, 5);
    twinkle(f, 22, 130, 76, 6);
    twinkle(f, 37, 40, 138, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_autumn_leaf_spiral_mono;
},
function(){
const pottery_trimming_loop_mono = (() => {
  // ろくろの器底を削る輪刃のカンナ具　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function bez(a, b, c, d, n) {
    const o = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 左上から光が当たる球の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return hi - (hi - lo) * l;
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回す層（dx は行ごとの関数も可）
  const store = {};
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g, t = [];
      g = new Uint8Array(N); fn();
      for (let i = 0; i < N; i++) if (g[i]) t.push(i, g[i]);
      L = store[key] = Int32Array.from(t);
      g = prev;
    }
    for (let k = 0; k < L.length; k += 2) {
      const i = L[k], y = (i / S) | 0;
      dot(i % S + (typeof dx === "function" ? dx(y) : dx || 0), y + (dy || 0), L[k + 1]);
    }
  }

  function tool() {
    // 軸（金属線）
    line([[108, 49], [117, 40]], "W", 4, 2);
    line([[50, 107], [39, 117]], "W", 4, 2);
    // 丸い輪刃
    line(arc(126, 31, 13, 13, 0, 6.3, 36), (x, y) => (x + y > 162 ? 0.55 : "W"), 6, 2.4);
    line(arc(126, 31, 13, 13, 3.3, 4.7), "W", 2);
    line(arc(126, 31, 15, 15, 0.1, 1.9), "K", 2);
    // 三角の輪刃
    line([[41, 116], [16, 117], [30, 141], [41, 116]], (x, y) => (y > 128 ? 0.5 : "W"), 6, 2.4);
    line([[39, 115], [19, 115]], "W", 2);
    line([[18, 119], [29, 139]], "K", 1.4);
    // 木の柄
    const nx = Math.SQRT1_2, shade = (x, y) => {
      const w = (x - 79 + (y - 78)) * nx / 12;
      let d = 0.22 + Math.max(0, w) * 0.65 + (w < -0.75 ? 0.2 : 0) - (Math.abs(w + 0.35) < 0.14 ? 0.3 : 0);
      const u = (x - y) * nx;
      if (Math.abs(((w * 12 + Math.sin(u * 0.13) * 3 + 40) % 6) - 3) < 0.55) d += 0.45;
      return d;
    };
    stroke([[58, 99], [68, 89], [79, 78], [89, 68], [100, 57]], 9, 9, shade, 2.5);
    stroke([[66, 91], [79, 78], [92, 65]], 12, 12, shade, 0);
    line(bez([58, 92], [66, 79], [74, 71], [93, 58]), "W", 1.4);
    // 口金
    for (const [a, b] of [[[50, 107], [60, 97]], [[98, 59], [108, 49]]]) {
      stroke([a, b], 8, 8, (x, y) => {
        const w = (x + y - (a[0] + a[1])) / 14;
        return w < -0.25 && w > -0.6 ? "W" : 0.12 + Math.max(0, w) * 0.75;
      }, 2.5);
      for (const t of [0.3, 0.72]) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        line([[x - 5, y - 5], [x + 5, y + 5]], "K", 1.4);
      }
    }
  }
  function scene(f) {
    const push = Math.round(Math.sin(f * Math.PI / 12) * 2.4);
    // 削りリボン（くるりと巻いて伸びる）
    const grow = 0.6 + 0.4 * (0.5 - 0.5 * Math.cos(f * Math.PI / 24));
    const rib = [];
    const total = Math.round(52 * grow);
    for (let i = 0; i <= total; i++) {
      let x, y;
      if (i <= 18) { x = 30 + i * 2.6; y = 138 + Math.sin(i / 18 * Math.PI) * 3 - i * 0.18; }
      else {
        const a = Math.PI / 2 - (i - 18) * 0.23, r = 17 - (i - 18) * 0.38;
        x = 77 + Math.cos(a) * r; y = 135 - 17 + Math.sin(a) * r;
      }
      rib.push([x, y]);
    }
    stroke(rib, 6, 4, (x, y) => ((x * 2 + y) % 7 < 2 ? "K" : 0.3), 2.4);
    line(rib.map(p => [p[0] - 1, p[1] - 3]), "W", 1.6);
    // 削りくず
    for (const [x, y, rx, ry] of [[113, 135, 12, 7], [129, 139, 9, 5], [101, 141, 7, 4], [124, 127, 6, 4]]) {
      ell(x, y, rx, ry, ball(x, y, rx, ry, 0.1, 0.85), 2);
      line(arc(x, y + 1, rx * 0.55, ry * 0.5, 0.4, 2.4), "K", 1.2);
    }
    layer("tool", tool, push, -push);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      ell(Math.round(34 + p * 26 + k * 5), Math.round(122 + p * p * 8 - p * 14), 2, 1.6, 0.75, 1);
    }
    twinkle(f, 3, 120 + push, 20 - push, 6);
    twinkle(f, 19, 71, 72, 7);
    twinkle(f, 34, 20, 112, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_trimming_loop_mono;
},
function(){
const manta_cephalic_fins_mono = (() => {
  // 渦巻くマンタの頭びれ一対　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function bez(a, b, c, d, n) {
    const o = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }

  function fin(side, curl) {
    // 根元から伸び、先へ行くほど内へ巻く
    const pts = [];
    let x = 40, y = 108, a = -Math.PI / 2 - 0.42;
    for (let i = 0; i <= 30; i++) {
      const s = i / 30;
      pts.push([78 + side * (x - 78) * 0.95, y]);
      const h = a + curl * s * s * s;
      x += Math.cos(h) * 3.75; y += Math.sin(h) * 3.75;
    }
    stroke(pts, 14, 3.5, (px, py) => ((px * 3 + py) % 8 === 0 && py % 2 === 0 ? "W" : 0.88), 2.5);
    // 内側の白い裏地
    const inner = pts.map((p, i) => {
      const q = pts[Math.min(30, i + 1)], o = pts[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
      const w = (14 - i * 0.35) * 0.45;
      return [p[0] - side * dy / l * w, p[1] + side * dx / l * w];
    });
    stroke(inner.slice(0, 29), 6, 1.4, (px, py) => 0.04 + Math.max(0, py - 88) * 0.012, 1.6);
    for (let i = 4; i < 22; i += 3) line([inner[i], [(inner[i][0] + pts[i][0]) / 2, (inner[i][1] + pts[i][1]) / 2]], "K", 1);
    line(pts.slice(1, 24).map((p, i) => [p[0] + (p[0] - inner[i + 1][0]) * 0.55, p[1] + (p[1] - inner[i + 1][1]) * 0.55]), "W", 1.6);
  }
  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const curl = 5.5 - open * 3.3;
    fin(-1, curl);
    fin(1, curl);
    const breathe = Math.round(Math.sin(f * Math.PI / 12) * 1.6);
    const head = bez([19, 110], [34, 92], [52, 98], [78, 100], 14)
      .concat(bez([78, 100], [104, 98], [122, 92], [137, 110], 14), bez([137, 110], [128, 136], [106, 143], [78, 143], 14), bez([78, 143], [50, 143], [28, 136], [19, 110], 14));
    poly(head, (x, y) => {
      const belly = 128 + Math.pow((x - 78) / 36, 2) * 8;
      if (y > belly) return Math.max(0, (Math.abs(x - 78) - 20) * 0.008 + (y - 138) * 0.03);
      let d = 0.62 + (y - 105) * 0.008 + (x - 78) * 0.002;
      if (Math.hypot((x - 54) / 20, (y - 108) / 6) < 1) d = 0.25;
      return d;
    }, 2.5);
    line(bez([25, 109], [42, 96], [60, 103], [78, 104]), "W", 1.6);
    // 口
    ell(78, 119, 24, 8 + breathe, "K", 2);
    line(arc(78, 119, 24, 8 + breathe, 3.5, 5.9), "W", 2.4);
    ell(78, 123 + breathe, 16, 3, 0.45, 1);
    // 目
    for (const s of [-1, 1]) {
      const x = 78 + s * 45, y = 113;
      ell(x, y, 8, 9, "W", 2.5);
      ell(x + s, y + 1, 4.5, 6, "K", 0);
      ell(x + s - 1, y - 1, 1.6, 2, "W", 0);
    }
    // 鰓のすじ
    for (let i = 0; i < 4; i++) {
      for (const s of [-1, 1]) line([[78 + s * (7 + i * 7), 134 - i * 0.6], [78 + s * (9 + i * 8), 140 - i * 1.6]], "K", 1.6);
    }
    // 泡
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48, r = [3, 4, 2, 3][i];
      const x = Math.round([66, 89, 74, 84][i] + Math.sin(p * 12 + i) * 3), y = Math.round(94 - p * 76);
      line(arc(x, y, r, r, 0, 6.3, 12), "W", 2, 1.4);
      dot(x - 1, y - 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manta_cephalic_fins_mono;
},
function(){
const volcanic_obsidian_cliff_mono = (() => {
  // 貝殻状に割れた漆黒の黒曜石断崖　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回す層（dx は行ごとの関数も可）
  const store = {};
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g, t = [];
      g = new Uint8Array(N); fn();
      for (let i = 0; i < N; i++) if (g[i]) t.push(i, g[i]);
      L = store[key] = Int32Array.from(t);
      g = prev;
    }
    for (let k = 0; k < L.length; k += 2) {
      const i = L[k], y = (i / S) | 0;
      dot(i % S + (typeof dx === "function" ? dx(y) : dx || 0), y + (dy || 0), L[k + 1]);
    }
  }

  const RIDGES = [
    [[58, 14], [66, 48], [55, 82], [62, 110], [54, 134]],
    [[100, 30], [92, 58], [104, 92], [96, 134]],
    [[58, 14], [80, 40], [100, 30]],
    [[20, 76], [36, 92], [28, 134]],
    [[120, 58], [118, 100], [128, 134]]
  ];
  function cliff() {
    const body = [[14, 134], [20, 76], [34, 46], [44, 50], [58, 14], [72, 24], [84, 18], [100, 30], [108, 48], [120, 58], [126, 54], [138, 88], [142, 134]];
    poly(body, "K", 2.5);
    // 面ごとの階調
    poly([[21, 77], [34, 49], [44, 53], [58, 19], [64, 47], [52, 82], [36, 91]], (x, y) => 0.55 + (y - 20) * 0.005, 0);
    poly([[60, 17], [72, 26], [83, 21], [97, 31], [80, 39]], 0.28, 0);
    poly([[81, 43], [99, 33], [90, 58], [101, 90], [94, 130], [66, 130], [62, 108], [57, 82], [68, 48], [78, 40]], (x, y) => 0.98 - Math.max(0, 60 - y) * 0.008, 0);
    poly([[101, 33], [107, 49], [118, 60], [116, 100], [106, 92], [94, 58]], 0.78, 0);
    poly([[122, 61], [126, 58], [136, 89], [139, 130], [130, 130], [120, 100]], 0.62, 0);
    poly([[16, 130], [21, 80], [34, 93], [27, 130]], 0.72, 0);
    // 貝殻状の波紋
    const rings = [[57, 40, 7, 0.9, 2.4, 6], [34, 116, 9, -1.2, 0.5, 5], [101, 60, 9, 1.2, 2.9, 5], [64, 62, 8, -0.6, 1.2, 6], [130, 80, 7, 1.7, 3.1, 4], [53, 112, 7, 3.6, 5.2, 4]];
    for (const [x, y, r, a0, a1, n] of rings) {
      for (let k = 0; k < n; k++) {
        const R = r + k * 5.5;
        const pts = arc(x, y, R, R * 0.92, a0 + k * 0.04, a1 - k * 0.07, 22);
        for (let i = 0; i < 22; i++) {
          const p = pts[i];
          const X = Math.round(p[0]), Y = Math.round(p[1]);
          if (X < 2 || Y < 2 || X > 153 || Y > 133 || !g[Y * S + X]) continue;
          if (i > 17 && k % 2) continue;
          line([p, pts[i + 1]], "W", i > 4 && i < 14 && k < 2 ? 2 : 1);
        }
      }
    }
    for (const r of RIDGES) {
      line(r.map(p => [p[0] + 2, p[1] + 1]), "K", 2.4);
      line(r, "W", 1.6);
    }
    line([[34, 46], [44, 51], [57, 18]], "W", 1.4);
    // 足元の破片
    const shards = [[[10, 143], [20, 126], [34, 131], [40, 143]], [[38, 143], [50, 133], [60, 143]], [[96, 143], [106, 128], [116, 132], [118, 143]], [[118, 143], [132, 130], [146, 143]], [[64, 143], [70, 137], [82, 143]]];
    for (const s of shards) {
      poly(s, "K", 2);
      line([s[0], s[1], s[2]], "W", 1.4);
      poly([s[1], s[2], [s[1][0] + 3, 140]], 0.45, 0);
    }
  }
  function along(p, u) {
    const i = Math.min(p.length - 2, Math.floor(u * (p.length - 1))), t = u * (p.length - 1) - i;
    return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t];
  }
  function scene(f) {
    layer("cliff", cliff);
    // 稜線を走る冷たい光
    [[0, 0], [1, 17], [4, 33]].forEach(([r, lag]) => {
      const u = ((f + 48 - lag) % 48) / 28;
      if (u > 1) return;
      const tail = [];
      for (let k = 0; k <= 8; k++) tail.push(along(RIDGES[r], Math.max(0, u - 0.24 + k * 0.03)));
      stroke(tail, 0.8, 2.6, "W", 1.4);
      const p = along(RIDGES[r], u);
      spark(p[0], p[1], 3 + Math.sin(u * Math.PI) * 5);
    });
    twinkle(f, 12, 88, 70, 6);
    twinkle(f, 40, 36, 66, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_obsidian_cliff_mono;
},
function(){
const bg_nordic_frozen_fjord_mono = (() => {
  // 凍った鏡面入り江と赤い木造小屋景　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function hatch(gap, dx, dy, w) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? "K" : "W");
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回す層（dx は行ごとの関数も可）
  const store = {};
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g, t = [];
      g = new Uint8Array(N); fn();
      for (let i = 0; i < N; i++) if (g[i]) t.push(i, g[i]);
      L = store[key] = Int32Array.from(t);
      g = prev;
    }
    for (let k = 0; k < L.length; k += 2) {
      const i = L[k], y = (i / S) | 0;
      dot(i % S + (typeof dx === "function" ? dx(y) : dx || 0), y + (dy || 0), L[k + 1]);
    }
  }

  function land() {
    // 空
    poly([[13, 12], [143, 12], [143, 96], [13, 96]], (x, y) => Math.max(0.03, 0.42 - (y - 12) * 0.0065), 0);
    ell(116, 31, 9, 9, "W", 1.6);
    // 遠い山
    const far = [[13, 62], [30, 40], [40, 50], [56, 30], [74, 58], [88, 46], [104, 64], [124, 44], [143, 66], [143, 88], [13, 88]];
    poly(far, (x, y) => 0.5 - Math.max(0, y - 66) * 0.012, 1.6);
    for (const [p, q] of [[[30, 40], 12], [[56, 30], 18], [[88, 46], 10], [[124, 44], 13]]) {
      poly([p, [p[0] + q * 0.75, p[1] + q], [p[0] + q * 0.3, p[1] + q * 0.72], [p[0], p[1] + q * 1.05], [p[0] - q * 0.3, p[1] + q * 0.7], [p[0] - q * 0.7, p[1] + q * 0.92]], "W", 0);
      line([p, [p[0] + q * 0.25, p[1] + q * 0.5], [p[0] + q * 0.15, p[1] + q * 0.75]], "K", 1);
    }
    poly([[13, 70], [28, 66], [48, 78], [62, 88], [13, 88]], hatch(4, 1, 1, 2), 1.6);
    // 氷の入り江
    poly([[13, 88], [143, 88], [143, 144], [13, 144]], (x, y) => ((y - 88) % 5 === 0 && ((x * 3 + y * 7) % 23) < 12 ? "K" : 0.05 + (y - 88) * 0.002), 0);
    line([[13, 88], [143, 88]], "K", 1.6);
    // 山の映り込み
    for (let y = 90; y < 118; y += 3) {
      for (const [x, h] of [[30, 48], [56, 58], [124, 44]]) {
        const w = (h - (y - 88) * 2) * 0.28;
        if (w > 1) line([[Math.max(15, x - w), y], [Math.min(141, x + w), y]], "K", 1);
      }
    }
    // 氷の割れ目
    line([[20, 122], [34, 126], [40, 136], [52, 142]], "K", 1);
    line([[34, 126], [48, 121], [56, 123]], "K", 1);
    // 雪の岸
    poly([[143, 102], [128, 98], [104, 101], [80, 108], [66, 116], [76, 124], [100, 128], [118, 137], [143, 140]], (x, y) => 0.02 + Math.max(0, y - 116 - (x - 90) * 0.12) * 0.016, 2);
    line([[72, 119], [90, 123], [106, 127], [122, 135], [141, 138]], "K", 1);
    // もみの木
    for (const [x, y, h] of [[130, 108, 44], [142, 114, 30], [70, 108, 24]]) {
      const w = h * 0.34, X = Math.min(x, 132);
      line([[X, y], [X, y + 5]], "K", 3);
      for (let k = 0; k < 3; k++) {
        const by = y - k * h * 0.24, bw = w * (1 - k * 0.22);
        poly([[X - bw, by], [X, by - h * 0.42], [X + bw, by]], "K", 1.6);
        line([[X - bw * 0.75, by - 2], [X - bw * 0.2, by - h * 0.3]], "W", 1.6);
      }
    }
    // 赤い小屋（壁は密な縦板）
    poly([[82, 88], [114, 88], [114, 115], [82, 115]], (x, y) => (x % 4 === 0 ? "W" : 0.82), 2);
    poly([[114, 88], [126, 84], [126, 108], [114, 115]], "K", 2);
    for (let x = 117; x < 126; x += 4) line([[x, 90], [x, 108]], "W", 1);
    poly([[108, 68], [113, 68], [113, 82], [108, 82]], 0.75, 2);
    poly([[77, 90], [97, 70], [118, 90], [114, 92], [97, 77], [81, 92]], "W", 2);
    poly([[97, 70], [112, 68], [132, 85], [118, 90]], (x, y) => 0.05 + Math.max(0, y - 80) * 0.03, 2);
    poly([[82, 89], [97, 76], [113, 89]], (x, y) => (x % 4 === 0 ? "W" : 0.82), 0);
    ell(97, 86, 3, 3, "W", 1.4);
    for (const x of [87, 102]) {
      poly([[x, 96], [x + 8, 96], [x + 8, 105], [x, 105]], "W", 2);
      line([[x + 4, 96], [x + 4, 105]], "K", 1);
      line([[x, 100.5], [x + 8, 100.5]], "K", 1);
    }
    // 氷に映る小屋
    for (let y = 119; y < 134; y += 3) line([[80 - (y % 2) * 2, y], [96 - (y - 119), y]], "K", 1.6);
  }
  function frame() {
    const p = [[20, 12], [136, 12], [143, 19], [143, 137], [136, 144], [20, 144], [13, 137], [13, 19], [20, 12]];
    line(p, "K", 4);
    line([[20, 15], [136, 15]], "W", 1);
  }
  function scene(f) {
    layer("land", land);
    // 雲
    const dx = Math.round(Math.sin(f * Math.PI / 24) * 5);
    for (const [x, y, s] of [[44, 24, 1], [90, 44, 0.7]]) {
      for (const [a, b, r] of [[-10, 2, 6], [0, -2, 8], [10, 2, 6], [2, 4, 7]]) ell(x + dx * s + a * s, y + b * s, r * s, r * s * 0.8, "W", 1.4);
      ell(x + dx * s, y + 3 * s, 12 * s, 4 * s, "W", 0);
    }
    // 煙突の煙
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const r = 2.5 + p * 4.5;
      ell(Math.round(110 - p * 24 + Math.sin(p * 9) * 2), Math.round(64 - p * 34), r, r * 0.85, p > 0.75 ? 0.15 : "W", 1.6);
    }
    // 氷のきらめき
    twinkle(f, 0, 30, 104, 5);
    twinkle(f, 11, 58, 132, 6);
    twinkle(f, 24, 46, 98, 4);
    twinkle(f, 33, 104, 136, 4);
    // 舞う雪
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 17) % 48) / 48;
      const x = 18 + (i * 29) % 118 + Math.round(Math.sin(p * 6.3 + i) * 3), y = Math.round(18 + ((i * 41) % 60) + p * 48);
      dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 1);
    }
    layer("frame", frame);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_nordic_frozen_fjord_mono;
},
function(){
const tilt_a_whirl_gondola_mono = (() => {
  // 貝殻車が波打つ軌道で回る遊具　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  // tone: "K" / "W" / 濃さ0..1（網点） / 関数
  function ink(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に外輪郭を付けて塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const X = x + d[j][0], Y = y + d[j][1];
          if (!mk[Y * S + X]) dot(X, Y, 1);
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      const v = typeof tone === "function" ? tone(x, y) : tone;
      if (v !== null) g[i] = ink(v, x, y);
      mk[i] = 0;
    }
  }
  function paint(x0, y0, x1, y1, test, tone, lw) {
    let n = 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test(x, y)) { mk[y * S + x] = 1; list[n++] = y * S + x; }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function poly(p, tone, lw) {
    let b = 999, d = -999, n = 0;
    for (const q of p) { b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(d));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          const i = y * S + x;
          if (!mk[i]) { mk[i] = 1; list[n++] = i; }
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる折れ線
  function stroke(p, r0, r1, tone, lw) {
    let n = 0;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= m; k++) {
        const t = k / m, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const h = r0 + (r1 - r0) * (s - 1 + t) / (p.length - 1);
        for (let y = Math.ceil(cy - h - 0.3); y <= cy + h + 0.3; y++) {
          for (let x = Math.ceil(cx - h - 0.3); x <= cx + h + 0.3; x++) {
            if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
            const i = y * S + x;
            if (!mk[i] && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= h * h + 0.25) { mk[i] = 1; list[n++] = i; }
          }
        }
      }
    }
    commit(n, tone, lw || 0);
  }
  function line(p, tone, w, lw) { stroke(p, (w || 1) / 2, (w || 1) / 2, tone, lw); }
  function bez(a, b, c, d, n) {
    const o = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function starPts(cx, cy, R, r, n, rot) {
    const o = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, q = i & 1 ? r : R;
      o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return o;
  }
  // 左上から光が当たる球の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8);
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function car(x, y, spin) {
    const o = Math.round(Math.sin(spin) * 9);
    const k = 1 - Math.abs(Math.sin(spin)) * 0.14;
    // 貝殻の屋根
    const rim = [[x - 23 * k, y - 4]];
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + i * Math.PI / 6;
      rim.push([x + Math.cos(a) * 23 * k, y - 8 + Math.sin(a) * 25]);
      if (i < 6) rim.push([x + Math.cos(a + 0.26) * 25 * k, y - 8 + Math.sin(a + 0.26) * 27]);
    }
    rim.push([x + 23 * k, y - 4]);
    poly(rim, (px, py) => (((px - x) * 0.7 + (py - y)) % 3 === 0 ? "W" : 0.75), 2.2);
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + i * Math.PI / 6;
      line([[x + o, y - 2], [x + Math.cos(a) * 22 * k, y - 8 + Math.sin(a) * 24]], "W", 1.8);
    }
    // 座席の開口と乗客
    ell(x + o, y - 7, 11 * k, 11, "K", 1.4);
    ell(x + o, y - 8, 5, 5, "W", 0);
    dot(x + o - 2, y - 8, 1); dot(x + o + 2, y - 8, 1);
    // 胴
    const tub = [[x - 23 * k, y - 4], [x + 23 * k, y - 4]].concat(bez([x + 23 * k, y - 4], [x + 21 * k, y + 14], [x - 21 * k, y + 14], [x - 23 * k, y - 4], 16));
    poly(tub, cyl(x - 23, x + 23, 0.02, 0.6), 2.2);
    line(bez([x - 19 * k, y + 2], [x - 9, y + 7], [x + 9, y + 7], [x + 19 * k, y + 2]), "K", 2.4);
    line([[x - 21 * k, y - 3], [x + 21 * k, y - 3]], "K", 1.4);
    const sx = x + Math.round(Math.cos(spin) * 14);
    if (Math.sin(spin + 1.57) > -0.6) poly(starPts(sx, y + 1, 5, 2.2, 5, 0), "W", 1.4);
  }
  function scene(f) {
    const t = f / 48;
    // 波打つ円形の床
    const wave = a => Math.sin(a * 3 - t * Math.PI * 4) * 4;
    const top = [], bot = [];
    for (let i = 0; i <= 48; i++) {
      const a = i / 48 * Math.PI * 2;
      top.push([78 + Math.cos(a) * 65, 108 + Math.sin(a) * 24 + wave(a)]);
    }
    for (let i = 0; i <= 24; i++) {
      const p = top[i];
      bot.push([p[0], p[1] + 15]);
    }
    poly(top.slice(0, 25).concat(bot.reverse()), (x, y) => (x % 9 < 2 ? "K" : 0.3 + Math.abs(x - 52) * 0.006), 2.2);
    poly(top, (x, y) => {
      const u = (x - 78) / 65, v = (y - 108) / 24;
      const r = Math.hypot(u, v);
      if (r > 0.88) return 0.08;
      return ((x - 78) * 0.9 + (y - 108) * 2.2 + 200) % 14 < 2 ? "K" : 0.2 + Math.max(0, Math.sin(Math.atan2(v, u) * 3 - t * Math.PI * 4)) * 0.25;
    }, 2.2);
    for (let i = 1; i < 12; i++) {
      const p = top[i * 2];
      ell(p[0], p[1] + 8, 2, 2, (i + Math.floor(f / 4)) & 1 ? "W" : "K", 1.4);
    }
    // 中央の柱と旗
    const cars = [0, 1, 2].map(i => {
      const a = t * Math.PI * 2 / 3 + i * Math.PI * 2 / 3 + 0.5;
      return { a, x: Math.round(78 + Math.cos(a) * 42), y: Math.round(100 + Math.sin(a) * 15 + wave(a)), s: t * Math.PI * 4 + a * 3 };
    }).sort((p, q) => p.y - q.y);
    let pole = false;
    const drawPole = () => {
      stroke([[78, 108], [78, 24]], 3.5, 2.5, (x, y) => ((x + y) % 10 < 4 ? "K" : "W"), 2);
      const flag = [];
      for (let i = 0; i <= 8; i++) flag.push([80 + i * 4.4, 24 + Math.sin(i * 0.8 - t * Math.PI * 6) * i * 0.36 + i * 0.9]);
      for (let i = 8; i >= 0; i--) flag.push([80 + i * 4.4, 42 + Math.sin(i * 0.8 - t * Math.PI * 6) * i * 0.36 - i * 0.9]);
      poly(flag, (x, y) => ((x + y) % 6 < 2 ? "K" : 0.1), 2);
      ell(78, 19, 5, 5, ball(78, 19, 5, 5, 0, 0.8), 2);
      pole = true;
    };
    for (const c of cars) {
      if (!pole && c.y > 101) drawPole();
      ell(c.x, c.y + 13, 22, 5, 0.75, 0);
      car(c.x, c.y, c.s);
    }
    if (!pole) drawPole();
    twinkle(f, 7, 24, 52, 6);
    twinkle(f, 29, 130, 62, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tilt_a_whirl_gondola_mono;
}
]);

window.pixelBatch("8261-mono",[
function(){
const electric_twin_pie_maker_mono = (() => {
  // 二つの丸パイを焼く電気パイ焼き器　1bit 12fps 48コマ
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
  // ゆらいで昇る湯気・煙（48コマで一周）
  function steam(x, y, h, f, seed) {
    const pts = [];
    for (let k = 0; k <= h; k += 0.5) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      pts.push([Math.round(x + Math.sin(k * 0.3 - f * Math.PI / 12 + seed) * 3), Math.round(y - k), k < h - 5 ? 1.5 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const q of pts) {
        for (const o of disc(pass ? q[2] : q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], pass ? 2 : 1);
      }
    }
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

  function cooker() {
    // 開いた二枚の蓋
    for (const x of [47, 109]) {
      stroke([[x - 16, 90], [x - 16, 60]], 4, 4, 0.7, 2);
      stroke([[x + 16, 90], [x + 16, 60]], 4, 4, 0.7, 2);
      ell(x, 41, 30, 27, ball(x, 41, 30, 27, 0.02, 0.62), 2.5);
      ell(x, 43, 23, 20, (px, py) => 0.72 + (x - px) * 0.006 + (43 - py) * 0.006, 2);
      line(arc(x, 43, 14, 12, 0, 6.3, 28), "W", 1);
      line(arc(x, 41, 26, 23, 3.4, 4.6), "W", 2.4);
    }
    // 本体
    poly([[20, 94], [30, 84], [126, 84], [136, 94]], 0.04, 2.5);
    poly([[20, 94], [136, 94], [136, 126], [128, 134], [28, 134], [20, 126]], (x, y) => {
      let d = 0.05 + Math.max(0, (x - 100) * 0.012) + Math.max(0, (y - 120) * 0.025);
      if (x < 26) d += 0.2;
      return d;
    }, 2.5);
    line([[24, 98], [132, 98]], "K", 1.6);
    for (const x of [30, 112]) poly([[x, 135], [x + 14, 135], [x + 12, 142], [x + 2, 142]], 0.8, 2);
    // つまみと表示窓
    ell(106, 115, 10, 10, ball(106, 115, 10, 10, 0, 0.75), 2.4);
    line([[106, 115], [111, 109]], "K", 2.6);
    for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.7; dot(Math.round(106 + Math.cos(a) * 14), Math.round(115 + Math.sin(a) * 14), 1); }
    poly([[34, 110], [56, 110], [56, 122], [34, 122]], "K", 2);
    line([[37, 113], [46, 113]], "W", 1);
    // パイ
    for (const x of [49, 107]) {
      ell(x, 92, 27, 9, "K", 2);
      ell(x, 91, 23, 7, 0.6, 0);
      const top = bez([x - 24, 88], [x - 22, 62], [x + 22, 62], [x + 24, 88], 18)
        .concat(bez([x + 24, 88], [x + 14, 96], [x - 14, 96], [x - 24, 88], 14));
      poly(top, ball(x, 82, 27, 20, 0.0, 0.62), 2.4);
      for (let k = -1; k <= 1; k++) {
        line([[x + k * 9 - 2, 82 + Math.abs(k) * 2], [x + k * 9 + 3, 73 + Math.abs(k) * 3]], "K", 3.2);
        line([[x + k * 9 + 1, 83 + Math.abs(k) * 2], [x + k * 9 + 5, 76 + Math.abs(k) * 3]], "W", 1.4);
      }
      // ひだ状の縁
      for (let i = 0; i <= 8; i++) {
        const a = 0.12 + i / 8 * (Math.PI - 0.24);
        ell(x - Math.cos(a) * 23, 87 + Math.sin(a) * 7, 3.4, 2.8, i < 5 ? 0.08 : 0.4, 1.4);
      }
    }
  }
  function scene(f) {
    layer("cooker", cooker);
    // 赤い加熱灯
    const on = f % 24 < 16;
    ell(78, 111, 7, 7, on ? (x, y) => (Math.hypot(x - 76, y - 109) < 2.6 ? "W" : 0.6) : 0.92, 2.6);
    if (on) {
      const p = (f % 8) / 8;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.52, r = 11 + p * 2;
        line([[78 + Math.cos(a) * r, 111 + Math.sin(a) * r], [78 + Math.cos(a) * (r + 3), 111 + Math.sin(a) * (r + 3)]], "K", 1.6);
      }
    }
    steam(49, 62, 38, f, 0);
    steam(107, 62, 38, f, 3);
    twinkle(f, 6, 130, 22, 6);
    twinkle(f, 28, 30, 100, 5);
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
return electric_twin_pie_maker_mono;
},
function(){
const pocket_brass_watercolor_tin_mono = (() => {
  // 手帳に挟む極小の真鍮絵の具箱　1bit 12fps 48コマ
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

  function tin() {
    // 立てた蓋
    poly([[28, 17], [128, 17], [134, 23], [134, 72], [22, 72], [22, 23]], cyl(22, 134, 0.1, 0.65), 2.5);
    poly([[32, 26], [124, 26], [126, 66], [30, 66]], (x, y) => 0.5 - (y - 26) * 0.007 + (x - 30) * 0.0015, 2);
    line([[32, 28], [123, 28]], "K", 2);
    line([[25, 25], [30, 20], [126, 20]], "W", 1.6);
    poly(starPts(78, 46, 13, 5.5, 6, 0), "W", 1.6);
    ell(78, 46, 4, 4, 0.5, 1);
    // 蝶番
    for (const x of [34, 70, 106]) poly([[x, 70], [x + 16, 70], [x + 16, 78], [x, 78]], cyl(x, x + 16, 0, 0.8), 2);
    // 身
    poly([[22, 79], [134, 79], [142, 122], [14, 122]], (x, y) => 0.15 + Math.max(0, x - 90) * 0.005, 2.5);
    poly([[14, 122], [142, 122], [139, 134], [17, 134]], cyl(14, 142, 0.3, 0.85), 2.5);
    line([[17, 124], [139, 124]], "W", 1.4);
    line([[24, 81], [132, 81]], "W", 1.4);
    poly([[68, 119], [88, 119], [86, 131], [70, 131]], ball(78, 123, 12, 9, 0, 0.7), 2);
    line([[73, 127], [83, 127]], "K", 1.6);
    // 八色の固形絵の具
    const tones = [
      () => "K",
      (x, y) => ((x + y) & 1 ? "K" : "W"),
      (x, y) => ((x + y) % 4 < 2 ? "K" : "W"),
      (x, y) => (y % 3 === 0 ? "K" : "W"),
      (x, y) => (x % 4 < 2 && y % 4 < 2 ? "K" : "W"),
      (x, y) => ((x - y + 160) % 4 === 0 || (x + y) % 4 === 0 ? "K" : "W"),
      (x, y) => (x % 3 === 0 ? "K" : "W"),
      () => 0.82
    ];
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 4; i++) {
        const y = 84 + j * 18, h = 15;
        const x0 = 27 - j * 2 + i * (26 + j), w = 23 + j;
        poly([[x0, y], [x0 + w, y], [x0 + w, y + h], [x0, y + h]], "K", 1.6);
        poly([[x0 + 2, y + 2], [x0 + w - 2, y + 2], [x0 + w - 2, y + h - 2], [x0 + 2, y + h - 2]], tones[j * 4 + i], 0);
        line([[x0 + 1, y + 1], [x0 + w - 2, y + 1]], "W", 1);
        line([[x0 + 1, y + 1], [x0 + 1, y + h - 2]], "W", 1);
        line([[x0 + 4, y + 4], [x0 + 8, y + 4]], "W", 2, 1);
      }
    }
    // 細筆
    stroke([[24, 141], [98, 141]], 2.4, 3, (x, y) => (y < 141 ? "W" : 0.55), 2);
    poly([[98, 138], [110, 138], [110, 144], [98, 144]], cyl(98, 110, 0, 0.6), 1.6);
    stroke([[111, 141], [122, 141], [132, 141]], 3.2, 0.5, "K", 1);
    line([[112, 139], [122, 139]], "W", 1);
  }
  function scene(f) {
    layer("tin", tin);
    // 蓋の内側を走る光
    const sx = 8 + (f % 48) * 4.4;
    for (let y = 29; y <= 64; y++) {
      const x = Math.round(sx - (y - 29) * 0.6);
      for (let k = 0; k < 15; k++) {
        const X = x + (k < 10 ? k : k + 3);
        if (X > 33 && X < 122 && Math.hypot(X - 78, y - 46) > 16) dot(X, y, 2);
      }
    }
    [[32, 87], [58, 87], [84, 87], [110, 87], [108, 106], [82, 106], [55, 106], [30, 106]].forEach(([x, y], i) => {
      twinkle(f, i * 6, x + 10, y + 7, 6);
    });
    twinkle(f, 14, 130, 24, 7);
    twinkle(f, 38, 24, 70, 5);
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
return pocket_brass_watercolor_tin_mono;
},
function(){
const antique_map_flat_file_mono = (() => {
  // 大地図を平らに収める幅広浅引出し棚　1bit 12fps 48コマ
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

  function drawer(y, dy, x0, x1) {
    poly([[x0, y + dy], [x1, y + dy], [x1, y + 11 + dy], [x0, y + 11 + dy]], (x, py) => {
      const gr = Math.sin((py - y - dy) * 1.7 + Math.sin(x * 0.07 + y) * 2.4);
      return gr > 0.55 ? 0.92 : 0.6;
    }, 1.6);
    line([[x0 + 1, y + dy + 1], [x1 - 1, y + dy + 1]], "W", 1);
    for (const x of [x0 + 24, x1 - 24]) {
      line([[x - 6, y + dy + 5], [x - 4, y + dy + 8], [x + 4, y + dy + 8], [x + 6, y + dy + 5]], "W", 2, 1.4);
      ell(x - 6, y + dy + 4, 1.6, 1.6, "W", 1);
      ell(x + 6, y + dy + 4, 1.6, 1.6, "W", 1);
    }
    poly([[75, y + dy + 3], [81, y + dy + 3], [81, y + dy + 7], [75, y + dy + 7]], "W", 1.4);
  }
  function cabinet() {
    // 天板
    poly([[24, 34], [132, 34], [144, 45], [12, 45]], (x, y) => ((x + Math.round(Math.sin(y * 0.8) * 6)) % 11 < 1 ? "K" : 0.16), 2.5);
    poly([[12, 45], [144, 45], [144, 51], [12, 51]], cyl(12, 144, 0.2, 0.75), 2.5);
    poly([[18, 51], [138, 51], [138, 134], [18, 134]], cyl(18, 138, 0.45, 0.85), 2.5);
    line([[21, 53], [21, 131]], "W", 1.6);
    for (let i = 0; i < 6; i++) drawer(53 + i * 13.4 | 0, 0, 24, 132);
    for (const x of [18, 124]) poly([[x, 135], [x + 14, 135], [x + 10, 144], [x + 4, 144]], 0.85, 2);
    line([[32, 135], [124, 135]], "K", 3);
    // 天板の上：巻き地図と羅針盤
    stroke([[34, 36], [78, 25]], 6.5, 6.5, (x, y) => ((y + x * 0.25) % 8 < 3 ? 0.3 : 0.04), 2);
    ell(34, 36, 5, 6.5, "W", 2);
    line(arc(34, 36, 2.6, 3.4, 0, 5), "K", 1.2);
    line([[54, 24], [58, 37]], "K", 3.5);
    stroke([[42, 41], [88, 33]], 4.5, 4.5, (x, y) => (y > 38 - (x - 42) * 0.17 ? 0.4 : 0.02), 2);
    ell(112, 31, 14, 9, ball(112, 31, 14, 9, 0.1, 0.8), 2);
    ell(112, 29, 10, 6, "W", 1.6);
    for (const [a, b] of [[0, 9], [1.57, 5], [3.14, 9], [4.71, 5]]) dot(Math.round(112 + Math.cos(a) * b), Math.round(29 + Math.sin(a) * b * 0.6), 1);
  }
  function scene(f) {
    layer("cabinet", cabinet);
    const p = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const o = Math.round(Math.min(1, p * 1.35) * 20);
    if (o > 0) {
      const y = 66;
      // 引き出しの箱と古地図
      poly([[25, y], [131, y], [134, y + o], [22, y + o]], "K", 1.6);
      if (o > 4) {
        poly([[29, y + 1], [127, y + 1], [130, y + o - 1], [26, y + o - 1]], (x, py) => 0.02 + (py < y + 3 ? 0.45 : 0) + (noise(x >> 1, py >> 1) > 0.88 ? 0.4 : 0), 1);
        const map = [[34, 0.7], [42, 0.45], [50, 0.6], [56, 0.3], [66, 0.5], [70, 0.8], [62, 0.95]].map(([x, k]) => [x, y + k * o]);
        line(map, "K", 1.4);
        line([[92, y + o * 0.85], [96, y + o * 0.45], [106, y + o * 0.35], [112, y + o * 0.7], [104, y + o * 0.9], [92, y + o * 0.85]], "K", 1.4);
        for (let x = 72; x < 94; x += 5) dot(x, Math.round(y + o * 0.6 + Math.sin(x) * 2), 1);
        if (o > 12) poly(starPts(120, y + o * 0.55, 6, 1.8, 4, 0), "K", 0);
      }
      drawer(66, o, 22, 134);
      line([[23, 66 + o + 13], [133, 66 + o + 13]], "K", 2);
    }
    twinkle(f, 4, 50, 58, 5);
    twinkle(f, 20, 118, 27, 6);
    twinkle(f, 34, 110, 100, 5);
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
return antique_map_flat_file_mono;
},
function(){
const vintage_wire_recorder_mono = (() => {
  // 極細鋼線を巻き取る古典ワイヤー録音機　1bit 12fps 48コマ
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

  function deck() {
    poly([[24, 62], [132, 62], [142, 84], [14, 84]], (x, y) => 0.14 + Math.max(0, x - 96) * 0.006, 2.5);
    poly([[14, 84], [142, 84], [142, 134], [136, 139], [20, 139], [14, 134]], (x, y) => ((x + y) % 4 === 0 ? "K" : 0.34 + Math.max(0, x - 112) * 0.015 + Math.max(0, y - 126) * 0.03), 2.5);
    line([[17, 87], [139, 87]], "W", 1.6);
    for (const x of [24, 118]) poly([[x, 140], [x + 14, 140], [x + 12, 144], [x + 2, 144]], "K", 1.6);
    // スピーカー格子
    poly([[24, 94], [80, 94], [80, 130], [24, 130]], "K", 2.2);
    for (let y = 98; y < 129; y += 5) {
      line([[28, y], [76, y]], "W", 2);
      line([[29, y + 2], [77, y + 2]], 0.5, 1);
    }
    // つまみ
    for (const x of [96, 122]) {
      ell(x, 117, 10, 10, "K", 2);
      ell(x - 1, 115, 8, 8, ball(x - 1, 115, 8, 8, 0, 0.85), 1.4);
      for (let i = 0; i < 9; i++) { const a = 2.4 + i * 0.58; dot(Math.round(x + Math.cos(a) * 13.5), Math.round(117 + Math.sin(a) * 13.5), 2); }
    }
    poly([[90, 92], [130, 92], [130, 100], [90, 100]], "W", 2);
    for (let x = 93; x < 129; x += 4) line([[x, 93], [x, x % 3 ? 95 : 97]], "K", 1);
    // 録音ヘッド
    poly([[68, 66], [88, 66], [86, 80], [70, 80]], cyl(68, 88, 0, 0.75), 2.2);
    ell(78, 71, 3, 3, "K", 0);
  }
  function reel(x, y, rot, fill) {
    ell(x, y, 29, 29, ball(x, y, 29, 29, 0.02, 0.6), 2.5);
    for (let i = 0; i < 3; i++) {
      const a = rot + i * Math.PI * 2 / 3;
      poly(arc(x, y, 23, 23, a + 0.2, a + 1.75, 10).concat(arc(x, y, 9, 9, a + 1.55, a + 0.45, 6)), "K", 1);
      line(arc(x, y, 14 + fill, 14 + fill, a + 0.3, a + 1.7, 8), "W", 1);
      line(arc(x, y, 17 + fill, 17 + fill, a + 0.45, a + 1.55, 8), 0.5, 1);
      dot(Math.round(x + Math.cos(a) * 25), Math.round(y + Math.sin(a) * 25), 1);
    }
    ell(x, y, 7, 7, ball(x, y, 7, 7, 0, 0.7), 2);
    poly(starPts(x, y, 4, 1.6, 3, rot), "K", 0);
    line(arc(x, y, 26, 26, 3.5, 4.5), "W", 2);
  }
  function scene(f) {
    layer("deck", deck);
    // 鋼線
    for (const [a, b] of [[[46, 70], [70, 74]], [[86, 74], [110, 70]]]) {
      line([a, b], "K", 3);
      line([a, b], "W", 1);
    }
    const fill = Math.sin(f * Math.PI / 24) * 2;
    reel(44, 42, f * Math.PI / 12, fill);
    reel(112, 42, f * Math.PI / 12 + 1, -fill);
    line([[22, 56], [46, 70], [70, 74]], "K", 2);
    line([[86, 74], [110, 70], [134, 56]], "K", 2);
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 3) % 12) / 12;
      dot(Math.round(24 + p * 20), Math.round(57 + p * 12), 2);
      dot(Math.round(112 + p * 20), Math.round(69 - p * 12), 2);
    }
    // 録音灯
    const on = f % 16 < 10;
    ell(78, 56, 6, 6, on ? (x, y) => (Math.hypot(x - 76, y - 54) < 2.4 ? "W" : 0.5) : "K", 2);
    if (on) for (let i = 0; i < 5; i++) {
      const a = Math.PI + i * Math.PI / 4;
      line([[78 + Math.cos(a) * 10, 56 + Math.sin(a) * 10], [78 + Math.cos(a) * 14, 56 + Math.sin(a) * 14]], "W", 2, 1.4);
    }
    // 針の振れ
    const nx = 110 + Math.round(Math.sin(f * Math.PI / 6) * 9 + Math.sin(f * Math.PI / 4) * 4);
    line([[nx, 92], [nx, 100]], "K", 2.4);
    // 音の粒
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const x = Math.round(30 + k * 90 + Math.sin(p * 6) * 4), y = Math.round(20 - p * 6);
      if (p < 0.8) {
        ell(x, y, 3, 2.4, "K", 1.4);
        line([[x + 3, y], [x + 3, y - 9], [x + 7, y - 6]], "K", 1.6);
      }
    }
    twinkle(f, 9, 26, 90, 5);
    twinkle(f, 31, 134, 108, 4);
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
return vintage_wire_recorder_mono;
},
function(){
const bus_overhead_pantograph_mono = (() => {
  // バスを上から充電する青い急速充電門　1bit 12fps 48コマ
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

  function gantry() {
    // 路面
    poly([[12, 136], [144, 136], [144, 144], [12, 144]], (x, y) => (y === 140 && (x % 16) < 9 ? "W" : 0.82), 1.6);
    // 門
    const blue = (x, y) => ((x + y) % 4 < 2 ? 0.75 : 0.45);
    poly([[14, 16], [20, 11], [126, 11], [134, 18], [134, 27], [30, 27], [30, 136], [14, 136]], blue, 2.5);
    line([[18, 134], [18, 18], [23, 15], [124, 15]], "W", 2);
    line([[26, 134], [26, 28]], "K", 1.6);
    poly([[30, 27], [52, 27], [30, 46]], blue, 2);
    poly([[10, 130], [34, 130], [34, 137], [10, 137]], cyl(10, 34, 0, 0.7), 2);
    poly([[18, 66], [27, 66], [27, 92], [18, 92]], "W", 1.6);
    poly([[20, 70], [25, 70], [25, 78], [20, 78]], "K", 0);
    for (let y = 82; y < 90; y += 3) dot(22, y, 1);
    poly([[90, 27], [126, 27], [122, 36], [94, 36]], cyl(90, 126, 0.05, 0.8), 2);
  }
  function bus() {
    poly([[46, 83], [134, 83], [141, 90], [141, 123], [137, 127], [40, 127], [36, 120], [36, 94]], (x, y) => (y > 114 ? 0.55 + (x - 90) * 0.003 : 0.03 + Math.max(0, x - 124) * 0.02), 2.5);
    poly([[52, 77], [78, 77], [80, 83], [50, 83]], cyl(50, 80, 0.2, 0.7), 2);
    poly([[84, 76], [132, 76], [134, 83], [82, 83]], cyl(82, 134, 0.1, 0.7), 2);
    line([[90, 75], [126, 75]], "K", 3);
    // 窓
    for (const [a, b] of [[40, 58], [62, 82], [86, 106], [110, 134]]) {
      poly([[a, 91], [b, 91], [b, 108], [a, 108]], (x, y) => ((x - a + y - 91) % 22 < 4 && x - a < 14 ? "W" : 0.85), 2);
    }
    line([[49, 92], [49, 124]], "K", 1.6);
    line([[38, 113], [140, 113]], "K", 2);
    line([[60, 118], [106, 118]], "W", 2);
    ell(40, 119, 3, 3, "W", 1.6);
    for (const x of [58, 122]) {
      ell(x, 127, 11, 11, "K", 2);
      ell(x, 127, 6, 6, ball(x, 127, 6, 6, 0, 0.6), 0);
      ell(x, 127, 2, 2, "K", 0);
    }
  }
  function scene(f) {
    layer("gantry", gantry);
    const p = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const d = Math.min(1, p * 1.3);
    const tip = Math.round(52 + d * 17);
    // 折りたたみ式の充電腕
    const mid = (36 + tip) / 2;
    for (const s of [-1, 1]) {
      line([[108 + s * 9, 37], [108 - s * 15, mid], [108 + s * 9, tip]], 0.04, 3, 2);
      ell(108 - s * 15, mid, 2.8, 2.8, "K", 1.4);
    }
    line([[101, mid], [115, mid]], "K", 1.4);
    poly([[92, tip], [124, tip], [120, tip + 5], [96, tip + 5]], cyl(92, 124, 0, 0.75), 2);
    layer("bus", bus);
    // 電力の光
    if (d > 0.9) {
      for (const s of [-1, 1]) {
        const x = 108 + s * 17;
        const z = [[x, 73], [x + s * 7, 68 - (f % 3)], [x + s * 5, 66], [x + s * 13, 59 + (f % 4)]];
        line(z, "W", 2, 1.6);
        if (f % 4 < 2) line([[x + s * 2, 76], [x + s * 14, 74]], "W", 2, 1.4);
      }
      spark(92, 74, 4 + (f % 4));
      spark(124, 74, 7 - (f % 4));
    }
    // 腕を流れる光点
    const q = (f % 16) / 16;
    dot(Math.round(32 + q * 76), 21, 2); dot(Math.round(33 + q * 76), 21, 2);
    dot(Math.round(32 + q * 76), 22, 2); dot(Math.round(33 + q * 76), 22, 2);
    // 充電量の目盛
    for (let i = 0; i < 4; i++) if (i <= (f % 48) / 12) line([[66 + i * 8, 122], [70 + i * 8, 122]], "W", 2, 1);
    twinkle(f, 10, 62, 94, 5);
    twinkle(f, 34, 130, 14, 5);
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
return bus_overhead_pantograph_mono;
},
function(){
const pythagorean_water_wheel_mono = (() => {
  // 水量で三平方を示す回転水槽盤　1bit 12fps 48コマ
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

  const BIG = [[-20, 0], [20, 0], [20, 40], [-20, 40]];
  const SA = [[-20, 0], [-5.6, -19.2], [-24.8, -33.6], [-39.2, -14.4]];
  const SB = [[-5.6, -19.2], [20, 0], [39.2, -25.6], [13.6, -44.8]];
  const TRI = [[-20, 0], [20, 0], [-5.6, -19.2]];
  const ease = u => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
  function board() {
    ell(78, 78, 68, 68, (x, y) => {
      const r = Math.hypot(x - 78, y - 78);
      if (r > 60) return 0.25 + Math.max(0, (x - 78 + y - 78) / 130) + (Math.abs(r - 64) < 0.8 ? 0.4 : 0);
      if (r > 58) return "K";
      return Math.sin(y * 0.55 + Math.sin(x * 0.05) * 3) > 0.9 ? 0.45 : 0.14;
    }, 2.5);
    line(arc(78, 78, 65, 65, 3.3, 4.7), "W", 2);
    for (let i = 0; i < 12; i++) ell(78 + Math.cos(i * Math.PI / 6 + 0.26) * 63.5, 78 + Math.sin(i * Math.PI / 6 + 0.26) * 63.5, 1.6, 1.6, "W", 1.2);
  }
  function tank(pts, q, f) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    poly(pts, "W", 3);
    const level = hi - (hi - lo) * q;
    if (q > 0.02) {
      poly(pts, (x, y) => {
        const s = level + Math.sin(x * 0.3 + f * Math.PI / 6) * 1.4;
        if (y < s) return null;
        if (y < s + 2.2) return "K";
        if (y < s + 4) return "W";
        return ((y + Math.round(Math.sin((x + f) * Math.PI / 8) * 2)) % 5 < 2) ? "K" : 0.45;
      }, 0);
    }
    // ガラスの反射
    const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
    const m = p => [p[0] + (c[0] - p[0]) * 0.2, p[1] + (c[1] - p[1]) * 0.2];
    line([m(pts[0]), m(pts[3])], "W", 2);
    line([pts[0], pts[1], pts[2], pts[3], pts[0]], "K", 2);
  }
  function scene(f) {
    layer("board", board);
    let ang = 0, big, small;
    if (f < 16) { big = ease((f - 1) / 13); small = 1 - big; }
    else if (f < 24) { big = 1; small = 0; ang = ease((f - 16) / 8) * Math.PI; }
    else if (f < 40) { small = ease((f - 25) / 13); big = 1 - small; ang = Math.PI; }
    else { small = 1; big = 0; ang = Math.PI + ease((f - 40) / 8) * Math.PI; }
    const c = Math.cos(ang), s = Math.sin(ang);
    const R = p => [78 + (p[0] * c - (p[1] + 3) * s) * 1.3, 78 + (p[0] * s + (p[1] + 3) * c) * 1.3];
    tank(SA.map(R), small, f);
    tank(SB.map(R), small, f);
    tank(BIG.map(R), big, f);
    poly(TRI.map(R), (x, y) => ((x + y) % 5 === 0 ? "K" : 0.06), 2.6);
    // 直角の印と水の通り道
    line([[-9.2, -16.5], [-6.5, -12.9], [-2.9, -15.6]].map(R), "K", 1.4);
    const flowing = (f > 1 && f < 14) || (f > 25 && f < 38);
    if (flowing) {
      const from = f < 16 ? [[-20, -14], [12, -18]] : [[0, 18], [0, 18]];
      const to = f < 16 ? [[-8, 14], [8, 14]] : [[-22, -16], [16, -22]];
      from.forEach((a, i) => {
        for (let k = 0; k < 4; k++) {
          const u = ((f + k * 2) % 8) / 8;
          const p = R([a[0] + (to[i][0] - a[0]) * u, a[1] + (to[i][1] - a[1]) * u]);
          ell(p[0], p[1], 2.4, 2.4, "K", 1.4);
          dot(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2);
        }
      });
    }
    ell(78, 82, 5, 5, ball(78, 82, 5, 5, 0, 0.8), 2);
    dot(78, 82, 1);
    twinkle(f, 12, 36, 34, 6);
    twinkle(f, 36, 122, 116, 6);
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
return pythagorean_water_wheel_mono;
},
function(){
const ui_crafting_quality_star_mono = (() => {
  // 出来栄えを示す虹色の品質星枠UI　1bit 12fps 48コマ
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

  function diamond(k) { return [[78, 71 - 57 * k], [78 + 60 * k, 71], [78, 71 + 57 * k], [78 - 60 * k, 71]]; }
  function medal() {
    poly(diamond(1), (x, y) => {
      const e = Math.abs(x - 78) / 60 + Math.abs(y - 71) / 57;
      const lit = (x - 78) + (y - 71);
      if (e > 0.91) return lit < 0 ? 0.08 : 0.55;
      if (e > 0.88) return "K";
      return lit < 0 ? 0.3 : 0.7;
    }, 3);
    line(diamond(0.955).concat([diamond(0.955)[0]]).slice(3), "W", 1.6);
    poly(diamond(0.79), "K", 1.6);
    poly(diamond(0.75), "K", 0);
    line(diamond(0.75).concat([diamond(0.75)[0]]), "W", 1);
    for (const [x, y] of [[78, 14], [138, 71], [18, 71]]) {
      ell(x, y + (y < 20 ? 3 : 0), 6.5, 6.5, ball(x, y + (y < 20 ? 3 : 0), 6.5, 6.5, 0, 0.85), 2.4);
    }
  }
  function scene(f) {
    layer("medal", medal);
    const rot = f * Math.PI / 96;
    // 光条
    for (let i = 0; i < 12; i++) {
      const a = rot + i * Math.PI / 6 * 1, len = i & 1 ? 45 : 52;
      for (let r = 30; r < len; r++) {
        const x = Math.round(78 + Math.cos(a) * r), y = Math.round(68 + Math.sin(a) * r);
        if (Math.abs(x - 78) / 60 + Math.abs(y - 71) / 57 > 0.7) break;
        if (i & 1 ? r % 4 < 2 : true) { dot(x, y, 2); if (r < 40 && !(i & 1)) dot(x + 1, y, 2); }
      }
    }
    // 虹色の大星：模様の帯が中心から外へ流れる
    const R = 40 + Math.sin(f * Math.PI / 12) * 1.5;
    const big = starPts(78, 68, R, R * 0.46, 5, Math.sin(f * Math.PI / 24) * 0.1);
    const ring = big.concat([big[0]]);
    line(ring, "K", 13);
    line(ring, "W", 8);
    poly(big, (x, y) => {
      const d = Math.hypot(x - 78, y - 68);
      const band = Math.floor((d - f / 2 + 96) / 6) % 4;
      if (band === 0) return "W";
      if (band === 1) return 0.22;
      if (band === 2) return (x + y) % 4 < 2 ? "K" : "W";
      return 0.75;
    }, 1.6);
    for (let i = 0; i < 5; i++) line([[78, 68], big[i * 2]], "K", 1);
    poly(starPts(78, 68, 11, 4.5, 5, 0), "W", 2);
    [[45, 121, 13], [78, 129, 14], [111, 121, 13]].forEach(([x, y, r], i) => {
      const p = Math.max(0, Math.sin(f * Math.PI / 12 - i * 2.1));
      const rr = r - 1 + p * 2.5;
      const st = starPts(x, y, rr, rr * 0.48, 5, 0);
      poly(st, ball(x, y, r, r, 0, 0.6), 2.6);
      line([st[8], st[9], st[0]], "W", 1.6);
      if (p > 0.6) spark(x - 4, y - 5, 2 + p * 3);
    });
    twinkle(f, 0, 100, 38, 9);
    twinkle(f, 16, 52, 58, 6);
    twinkle(f, 30, 128, 32, 7);
    twinkle(f, 40, 22, 28, 6);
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
return ui_crafting_quality_star_mono;
},
function(){
const harbor_trash_skimmer_mono = (() => {
  // 網かごで海面を掃除する港の清掃船　1bit 12fps 48コマ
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

  function ship() {
    // 操舵室
    poly([[78, 64], [122, 64], [126, 100], [74, 100]], (x, y) => (x > 112 ? 0.3 : 0.03), 2.5);
    poly([[72, 56], [126, 56], [129, 65], [70, 65]], cyl(70, 129, 0.25, 0.85), 2.5);
    for (const [a, b] of [[80, 95], [99, 114]]) {
      poly([[a, 70], [b, 70], [b, 86], [a, 86]], (x, y) => ((x - a + y - 70) % 20 < 4 ? "W" : 0.78), 2);
    }
    ell(88, 80, 4, 4, "W", 1.4);
    poly([[83, 86], [93, 86], [92, 83], [84, 83]], "W", 1.4);
    line([[114, 56], [114, 30]], "K", 3);
    line([[104, 42], [124, 42]], "K", 2.4);
    ell(124, 79, 6, 6, "W", 2);
    ell(124, 79, 2.5, 2.5, "K", 0);
    // 双胴の船体
    poly([[50, 100], [142, 96], [139, 118], [130, 130], [62, 130], [52, 120]], (x, y) => {
      if (y < 106) return 0.04;
      if (y < 116) return (x + y) % 4 < 2 ? 0.7 : 0.45;
      return 0.1 + Math.max(0, y - 120) * 0.05;
    }, 2.5);
    line([[52, 106], [141, 103]], "K", 1.4);
    line([[55, 118], [138, 116]], "K", 1.4);
    for (let x = 70; x < 136; x += 16) ell(x, 123, 3, 3, "K", 0);
    // 手すり
    line([[52, 92], [74, 91]], "K", 2);
    for (let x = 56; x <= 72; x += 8) line([[x, 92], [x, 100]], "K", 1.6);
  }
  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 1.6);
    layer("ship", ship, 0, bob);
    // 信号灯と旗
    const on = f % 16 < 9;
    ell(114, 28 + bob, 5, 5, on ? (x, y) => (Math.hypot(x - 112, y - 26 - bob) < 2 ? "W" : 0.45) : "K", 2);
    if (on) for (const a of [3.14, 3.9, 4.71, 5.5, 6.28]) line([[114 + Math.cos(a) * 9, 28 + bob + Math.sin(a) * 9], [114 + Math.cos(a) * 13, 28 + bob + Math.sin(a) * 13]], "W", 2, 1.4);
    // 網かごベルト
    const A = [12, 132], B = [60, 84];
    const belt = [[A[0], A[1] - 8], [B[0] - 4, B[1] - 4 + bob], [B[0] + 12, B[1] + 12 + bob], [A[0] + 18, A[1] + 8]];
    poly(belt, (x, y) => {
      const u = (x - y + 200 - Math.floor(f / 1.5)) % 8, v = (x + y) % 8;
      return u < 2 || v < 2 ? "K" : "W";
    }, 2.5);
    for (const [a, b] of [[belt[0], belt[1]], [belt[3], belt[2]]]) {
      line([a, b], "K", 6);
      line([a, b], "W", 2);
    }
    ell(62, 90 + bob, 6, 6, "K", 2);
    ell(62, 90 + bob, 2, 2, "W", 0);
    // 拾ったごみが登る
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = Math.round(24 + p * 30), y = Math.round(122 - p * 30);
      if (k === 0) {
        stroke([[x - 6, y + 5], [x + 3, y - 3]], 4.5, 4.5, "W", 2);
        line([[x + 4, y - 4], [x + 7, y - 7]], "K", 3);
        line([[x - 4, y + 2], [x, y - 2]], "K", 1.4);
      } else if (k === 1) {
        poly([[x - 7, y], [x, y - 7], [x + 7, y - 3], [x + 2, y + 5]], 0.55, 2);
        line([[x - 6, y], [x + 5, y - 3]], "K", 1.2);
      } else {
        poly([[x - 5, y - 4], [x + 5, y - 6], [x + 6, y + 4], [x - 4, y + 6]], 0.15, 2);
        ell(x, y, 2.4, 2.4, "K", 0);
      }
    }
    // 波
    const top = [];
    for (let x = 10; x <= 146; x += 4) top.push([x, 131 + Math.sin((x + f * 2) * Math.PI / 24) * 3]);
    poly(top.concat([[144, 140], [136, 144], [20, 144], [12, 140]]), (x, y) => {
      const s = (y * 1 + Math.round(Math.sin((x - f * 2) * Math.PI / 12) * 1.6)) % 5;
      return s === 0 ? "W" : s < 3 ? 0.75 : 0.45;
    }, 2);
    line(top, "W", 2);
    // しぶき
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 4) % 24) / 24;
      const x = Math.round(30 + i * 4 - p * (i % 3) * 6), y = Math.round(131 - Math.sin(p * Math.PI) * (10 + i * 1.6));
      ell(x, y, 2, 2, "W", 1.4);
    }
    twinkle(f, 8, 104, 74 + bob, 5);
    twinkle(f, 28, 46, 44, 6);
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
return harbor_trash_skimmer_mono;
},
function(){
const japanese_miso_kura_mono = (() => {
  // 白漆喰と黒腰壁の老舗の味噌蔵　1bit 12fps 48コマ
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
  // ゆらいで昇る湯気・煙（48コマで一周）
  function steam(x, y, h, f, seed) {
    const pts = [];
    for (let k = 0; k <= h; k += 0.5) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      pts.push([Math.round(x + Math.sin(k * 0.3 - f * Math.PI / 12 + seed) * 3), Math.round(y - k), k < h - 5 ? 1.5 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const q of pts) {
        for (const o of disc(pass ? q[2] : q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], pass ? 2 : 1);
      }
    }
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

  function kura() {
    // 石の基礎
    poly([[16, 132], [140, 132], [142, 143], [14, 143]], ball(60, 130, 100, 20, 0.15, 0.7), 2.5);
    for (let x = 30; x < 136; x += 17) line([[x, 133], [x - 2, 142]], "K", 1.4);
    // 白漆喰の壁
    poly([[24, 58], [78, 24], [132, 58], [132, 100], [24, 100]], (x, y) => {
      const roof = 24 + Math.abs(x - 78) * 0.63;
      if (y < roof + 17) return 0.3;
      return x > 120 ? 0.22 : noise(x, y) > 0.975 ? 0.5 : "W";
    }, 2.5);
    // 黒い腰板
    poly([[22, 99], [134, 99], [134, 132], [22, 132]], (x, y) => ((x - 22) % 9 === 0 ? "W" : (x - 22) % 9 === 1 ? "K" : 0.86), 2.5);
    line([[22, 102], [134, 102]], "W", 2);
    line([[22, 105], [134, 105]], "K", 2);
    // 戸口と暖簾
    poly([[40, 102], [72, 102], [72, 132], [40, 132]], "K", 2);
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 11;
      poly([[x, 103], [x + 9.5, 103], [x + 9.5, 118], [x, 118]], 0.35, 1.4);
      line([[x + 1, 105], [x + 9, 105]], "W", 1.6);
    }
    ell(55.5, 111, 4.5, 4.5, "W", 1.4);
    dot(55, 111, 1); dot(56, 111, 1);
    // 格子窓
    poly([[63, 62], [93, 62], [93, 84], [63, 84]], "W", 3);
    poly([[66, 65], [90, 65], [90, 81], [66, 81]], "K", 0);
    for (let x = 70; x < 90; x += 5) line([[x, 65], [x, 81]], "W", 1.6);
    poly([[60, 57], [96, 57], [93, 61], [63, 61]], 0.7, 1.6);
    ell(78, 46, 6, 6, "W", 2);
    line([[74, 46], [82, 46]], "K", 2);
    // 瓦屋根
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      poly([[X(0), 12], [X(68), 55], [X(65), 67], [X(0), 27]], (x, y) => {
        const v = Math.abs(x - 78), d = y - (12 + v * 0.63);
        if (v % 8 < 1) return "W";
        if (v % 8 < 3) return "K";
        return d < 6 ? 0.7 : 0.88;
      }, 2.5);
      line([[X(1), 13], [X(68), 55]], "W", 2);
      for (let v = 8; v <= 64; v += 8) {
        ell(X(v), 25 + v * 0.62, 3, 3, "W", 1.6);
        dot(X(v), Math.round(25 + v * 0.62), 1);
      }
    }
    ell(78, 13, 7, 5, ball(78, 13, 7, 5, 0.1, 0.9), 2);
    // 木桶
    poly([[106, 108], [134, 108], [131, 140], [109, 140]], (x, y) => (x % 5 === 0 ? "K" : cyl(106, 134, 0.05, 0.75)(x)), 2.5);
    for (const y of [114, 132]) {
      line([[107, y], [133, y]], "K", 3.5);
      line([[108, y - 1], [122, y - 1]], "W", 1);
    }
    ell(120, 108, 14, 4, 0.3, 2);
    ell(120, 108, 10, 2.5, 0.75, 0);
  }
  function scene(f) {
    layer("kura", kura);
    // 杉玉
    const sw = Math.sin(f * Math.PI / 24) * 3;
    const x = Math.round(105 + sw), y = 86;
    line([[105, 64], [x, y - 12]], "K", 2.4);
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18, r = 13.5 + (i % 2) * 2;
      line([[x + Math.cos(a) * 8, y + Math.sin(a) * 8], [x + Math.cos(a) * r, y + Math.sin(a) * r]], "K", 2);
    }
    ell(x, y, 12, 12, (px, py) => {
      const d = ball(x, y, 12, 12, 0.05, 0.75)(px, py);
      return noise(px - x, py - y) > 0.72 ? Math.min(1, d + 0.45) : d;
    }, 1.6);
    // 味噌の香りの湯気
    steam(120, 101, 14, f, 2);
    twinkle(f, 6, 34, 76, 5);
    twinkle(f, 26, 120, 62, 4);
    twinkle(f, 40, 52, 34, 5);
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
return japanese_miso_kura_mono;
},
function(){
const ceramic_kintsugi_mask_mono = (() => {
  // 金継ぎの稲妻線が輝く白磁の戦仮面　1bit 12fps 48コマ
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

  const SEAM = [[48, 108], [57, 92], [51, 88], [68, 68], [62, 64], [78, 46], [74, 42], [88, 28], [86, 24], [94, 14]];
  const BRANCH = [[68, 68], [82, 76], [80, 82], [96, 90]];
  const FACE = [[78, 14], [99, 16], [117, 27], [126, 46], [126, 70], [119, 96], [104, 120], [90, 135], [78, 140], [66, 135], [52, 120], [37, 96], [30, 70], [30, 46], [39, 27], [57, 16]];
  function mask() {
    // 飾り紐と房
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      line(bez([X(46), 52], [X(68), 60], [X(58), 84], [X(62), 96]), "K", 5);
      line(bez([X(46), 52], [X(68), 60], [X(58), 84], [X(62), 96]), "W", 1.6);
      ell(X(62), 99, 6, 6, ball(X(62), 99, 6, 6, 0.1, 0.9), 2);
      poly([[X(57), 104], [X(67), 104], [X(68), 134], [X(63), 128], [X(61), 138], [X(56), 130]], (x, y) => (x % 3 === 0 ? "W" : 0.85), 2);
      line([[X(56), 108], [X(68), 108]], "W", 2);
    }
    poly(FACE, (x, y) => {
      const u = (x - 78) / 50, v = (y - 74) / 68;
      const r = u * u + v * v;
      return Math.max(0, r - 0.4) * 0.55 * Math.max(0.15, u + v * 0.6 + 0.35);
    }, 3);
    line(bez([37, 66], [33, 36], [52, 19], [68, 17]), "K", 1);
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      // 眉と目元の紅
      poly([[X(9), 57], [X(22), 46], [X(44), 40], [X(30), 50], [X(13), 61]], "K", 1);
      poly([[X(8), 72], [X(20), 63], [X(36), 62], [X(48), 53], [X(40), 74], [X(22), 80]], (x, y) => ((x + y) % 4 < 2 ? 0.8 : 0.45), 1.4);
      poly([[X(11), 73], [X(21), 68], [X(35), 68], [X(38), 71], [X(28), 76], [X(17), 77]], "K", 2);
      line([[X(17), 72], [X(30), 72]], "W", 1.6);
      line([[X(12), 81], [X(30), 84]], "K", 1);
      line([[X(30), 94], [X(36), 90]], "K", 2);
      line([[X(28), 99], [X(36), 95]], "K", 2);
    }
    // 鼻筋と唇
    line([[74, 64], [72, 90], [68, 100], [74, 103], [78, 101]], "K", 1.6);
    line([[82, 102], [88, 100]], "K", 1.6);
    poly([[62, 117], [71, 112], [78, 115], [85, 112], [94, 117], [86, 118], [78, 119], [70, 118]], "K", 1);
    poly([[65, 120], [78, 122], [91, 120], [84, 128], [72, 128]], 0.8, 1.6);
    line([[71, 123], [80, 124]], "W", 2);
    line([[70, 135], [86, 135]], "K", 1);
  }
  function seamAt(u) {
    const t = u * (SEAM.length - 1), i = Math.min(SEAM.length - 2, Math.floor(t)), k = t - i;
    return [SEAM[i][0] + (SEAM[i + 1][0] - SEAM[i][0]) * k, SEAM[i][1] + (SEAM[i + 1][1] - SEAM[i][1]) * k];
  }
  function scene(f) {
    layer("mask", mask);
    // 金継ぎの線
    for (const p of [SEAM, BRANCH]) {
      line(p, "K", 6);
      stroke(p, 1.6, 1.6, (x, y) => ((x + y) % 3 === 0 ? "K" : "W"), 0);
    }
    // 駆け抜ける光
    const u = f / 34;
    if (u <= 1.2) {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push(seamAt(Math.max(0, Math.min(1, u - 0.22 + i * 0.02))));
      stroke(pts, 1.5, 3.2, "W", 1.6);
      if (u <= 1) {
        const p = seamAt(u);
        spark(p[0], p[1], 8);
      }
      if (u > 0.33 && u < 0.75) {
        const k = (u - 0.33) / 0.42;
        spark(68 + 28 * k, 68 + 22 * k, 5);
      }
    }
    twinkle(f, 34, 96, 22, 7);
    twinkle(f, 38, 46, 34, 6);
    twinkle(f, 20, 108, 104, 5);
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
return ceramic_kintsugi_mask_mono;
}
]);

window.pixelBatch("8271-mono",[
function(){
const sea_buckthorn_twig_mono = (() => {
  // 鮮やかな橙の実がびっしり付く沙棘枝　1bit 12fps 48コマ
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

  function leaf(x, y, a, len, sway, back) {
    const c = Math.cos(a + sway), s = Math.sin(a + sway);
    const R = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([R(0, 0), R(len * 0.3, -4.6), R(len * 0.65, -4.2), R(len, 0), R(len * 0.65, 3.8), R(len * 0.3, 4)], back ? (px, py) => ((px + py) % 4 < 2 ? "K" : "W") : (px, py) => ((px - x) * -s + (py - y) * c > 0 ? 0.42 : 0.06), 1.8);
    line([R(1, 0), R(len * 0.82, 0)], "K", 1);
  }
  function berry(x, y) {
    ell(x, y, 7.2, 7.6, ball(x, y, 7.2, 7.6, 0.04, 0.82), 2);
    ell(x - 2.5, y - 3, 1.7, 1.7, "W", 0);
    dot(x + 1, y + 5, 1); dot(x + 2, y + 5, 1); dot(x + 1, y + 4, 1);
  }
  function scene(f) {
    const w = Math.sin(f * Math.PI / 24);
    // 先端ほど大きくしなる
    const P = (x, y) => {
      const k = Math.pow(Math.max(0, (x - 20) / 115), 2);
      return [Math.round(x + w * 2 * k), Math.round(y + w * 5 * k)];
    };
    const main = bez([17, 139], [48, 114], [82, 92], [132, 24], 20).map(p => P(p[0], p[1]));
    const sides = [[[50, 112], [92, 116], [134, 100]], [[68, 97], [48, 66], [22, 52]], [[96, 70], [70, 38], [56, 24]]];
    // 葉（枝の裏側）
    const LEAVES = [[34, 126, -2.5, 26], [40, 121, 0.5, 28], [58, 108, -2.8, 30], [80, 118, 1.2, 24], [104, 114, 0.9, 27], [124, 104, -0.2, 20], [128, 100, -1.5, 22],
      [54, 76, -3.1, 28], [40, 64, 1.9, 24], [27, 55, -2.2, 17], [28, 52, -1.3, 24], [82, 85, 0.1, 34], [100, 66, 0.6, 30], [76, 46, -2.6, 28], [62, 30, -1.9, 17], [60, 27, -0.6, 22],
      [116, 45, 0.2, 24], [128, 30, -1.3, 17], [129, 30, 0.1, 15], [108, 56, -0.4, 30], [94, 72, -2.1, 24], [60, 98, -1.7, 26]];
    LEAVES.forEach(([x, y, a, l], i) => {
      const p = P(x, y);
      leaf(p[0], p[1], a, l, Math.sin(f * Math.PI / 12 + i * 1.3) * 0.08, i % 3 === 1);
    });
    for (const s of sides) stroke(s.map(p => P(p[0], p[1])), 3.6, 1.8, 0.7, 2);
    stroke(main, 6.5, 2.4, (x, y) => ((x + y * 2) % 7 < 2 ? "K" : 0.45), 2.4);
    line(main.slice(1, 16).map(p => [p[0] - 2, p[1] - 2]), "W", 1.4);
    const BERRIES = [[44, 108], [54, 118], [58, 102], [68, 108], [67, 92], [80, 96], [78, 82], [92, 84], [88, 70], [102, 74], [101, 57], [112, 60], [110, 45], [122, 46], [118, 33],
      [76, 111], [89, 112], [99, 104], [114, 108], [57, 87], [58, 73], [45, 78], [43, 62], [31, 62], [85, 60], [78, 50], [86, 45], [68, 46], [66, 32]];
    for (const [x, y] of BERRIES) {
      const p = P(x, y);
      berry(p[0], p[1]);
    }
    [[58, 102], [101, 57], [43, 62], [114, 108], [86, 45], [78, 82]].forEach(([x, y], i) => {
      const p = P(x, y);
      twinkle(f, i * 8, p[0] - 3, p[1] - 4, 6);
    });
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
return sea_buckthorn_twig_mono;
},
function(){
const mon_pine_needle_fae_mono = (() => {
  // 松葉の針と赤い実を背負う森針精霊　1bit 12fps 48コマ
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

  function needle(x, y, a, len) {
    const e = [x + Math.cos(a) * len, y + Math.sin(a) * len];
    stroke([[x, y], e], 3.4, 0.6, "K", 1.6);
    line([[x + Math.cos(a) * 6, y + Math.sin(a) * 6], [x + Math.cos(a) * len * 0.82, y + Math.sin(a) * len * 0.82]], "W", 1);
  }
  function scene(f) {
    const t = f % 24;
    const shiver = t >= 6 && t < 14 ? (t & 1 ? 2 : -2) : 0;
    const open = t >= 8 ? Math.sin(Math.min(1, (t - 8) / 14) * Math.PI) : 0;
    const X = 78 + shiver, breath = Math.round(Math.sin(f * Math.PI / 12));
    // 背中の針冠
    for (let i = 0; i < 21; i++) {
      const a = -Math.PI / 2 + (i - 10) * (0.2 + open * 0.035);
      needle(X + Math.cos(a) * 26, 86 + Math.sin(a) * 26, a, 29 + (i % 2) * 7 + open * 7 - Math.abs(i - 10) * 0.5);
    }
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (i - 7.5) * (0.22 + open * 0.02);
      needle(X + Math.cos(a) * 24, 88 + Math.sin(a) * 24, a, 24 + (i % 3) * 3 + open * 5);
    }
    // 足
    for (const s of [-1, 1]) ell(78 + s * 20, 134, 12, 7, ball(78 + s * 20, 134, 12, 7, 0.35, 0.9), 2.4);
    // 丸い体
    ell(X, 101 - breath, 43, 37 + breath, (x, y) => {
      const u = (x - X) / 43, v = (y - 101) / 37;
      if (Math.hypot(u / 0.72, (v - 0.18) / 0.66) < 1) return Math.max(0, u * 0.3 + v * 0.3 - 0.02);
      return ball(X, 101, 45, 40, 0.2, 0.8)(x, y);
    }, 2.8);
    for (let i = 0; i < 26; i++) {
      const a = i * 0.242 + 0.02, x = X + Math.cos(a) * 37, y = 101 + Math.sin(a) * 31;
      line([[x, y], [x + Math.cos(a) * 3 - 2, y + 5]], i < 13 ? "K" : "W", 1.4);
    }
    // 額の針の前髪
    for (let i = -3; i <= 3; i++) {
      poly([[X + i * 9 - 6, 70 + Math.abs(i) * 2.4], [X + i * 9 + 6, 70 + Math.abs(i) * 2.4], [X + i * 10, 84 + (i & 1) * 4 + Math.abs(i) * 2]], (x, y) => ((x + y) % 4 === 0 ? "W" : "K"), 1.6);
    }
    // 目・口・頬
    const blink = f >= 30 && f < 33;
    for (const s of [-1, 1]) {
      const x = X + s * 16, y = 99;
      if (blink) line([[x - 7, y], [x, y + 3], [x + 7, y]], "K", 3);
      else {
        ell(x, y, 8, 9.5, "K", 1.6);
        ell(x - 2.5, y - 3.5, 3, 3, "W", 0);
        ell(x + 3, y + 4, 1.4, 1.4, "W", 0);
      }
      for (let k = 0; k < 3; k++) line([[X + s * (24 + k * 4) - 1, 113], [X + s * (24 + k * 4) + 1, 109]], "K", 1.4);
    }
    poly([[X - 4, 111], [X + 4, 111], [X, 116 + (shiver ? 3 : 0)]], "K", 1);
    // 手
    for (const s of [-1, 1]) ell(X + s * 13, 124, 7, 6, ball(X + s * 13, 124, 7, 6, 0.05, 0.6), 2.2);
    // 赤い実
    [[-38, 62], [-27, 68], [36, 58], [26, 67], [45, 72], [3, 58]].forEach(([dx, y], i) => {
      const x = Math.round(X + dx * (1 + open * 0.08)), yy = Math.round(y - open * 5);
      ell(x, yy, 8, 8, ball(x, yy, 8, 8, 0.35, 1), 2.4);
      ell(x - 3, yy - 3, 2, 2, "W", 0);
      line(arc(x, yy, 5, 5, 0.3, 1.5), "W", 1);
    });
    twinkle(f, 2, 24, 40, 6);
    twinkle(f, 18, 134, 108, 5);
    twinkle(f, 36, 26, 112, 4);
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
return mon_pine_needle_fae_mono;
},
function(){
const web_regex_pattern_lens_mono = (() => {
  // 記号の並びを青帯で照らす検索式UI　1bit 12fps 48コマ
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

  function lens() {
    // 持ち手
    stroke([[102, 101], [133, 132]], 9, 9, (x, y) => {
      const w = (y - x + 2) / 12;
      return 0.6 + w * 0.4;
    }, 3);
    line([[108, 103], [130, 125]], "W", 2);
    for (let k = 0; k < 4; k++) line([[111 + k * 6, 122 + k * 6], [122 + k * 6, 111 + k * 6]], "K", 2);
    stroke([[99, 98], [106, 105]], 11, 11, ball(102, 101, 12, 12, 0.1, 0.8), 2.4);
    // レンズ枠
    ell(65, 64, 54, 54, (x, y) => {
      const a = (x - 65) + (y - 64);
      return a < -30 ? "W" : 0.12 + Math.max(0, a) / 130;
    }, 3);
    ell(65, 64, 46, 46, "W", 2);
    line(arc(65, 64, 50, 50, 0.1, 1.5), "K", 1);
    line(arc(65, 64, 43, 43, 3.5, 4.4), 0.5, 1);
  }
  function symbol(kind, x, y, big, tone, edge) {
    const r = big ? 7 : 5;
    if (kind === 0) ell(x, y, r - 1, r - 1, tone, edge);
    else if (kind === 1) poly(starPts(x, y, r + 1.4, (r + 1.4) * 0.46, 5, 0), tone, edge);
    else if (kind === 2) poly([[x, y - r], [x + r, y + r - 1], [x - r, y + r - 1]], tone, edge);
    else poly([[x - r + 1, y - r + 1], [x + r - 1, y - r + 1], [x + r - 1, y + r - 1], [x - r + 1, y + r - 1]], tone, edge);
  }
  function scene(f) {
    layer("lens", lens);
    const inside = (x, y) => Math.hypot(x - 65, y - 64) < 47;
    const xs = [28, 46, 65, 84, 102];
    // 上下の薄い記号列
    [[36, [0, 2, 3, 0, 2]], [92, [3, 0, 2, 3, 0]]].forEach(([y, row]) => {
      row.forEach((k, i) => {
        if (i === 0 || i === 4) { if (Math.hypot(xs[i] - 65, y - 64) > 40) return; }
        symbol(k, xs[i], y, false, 0.5, 1);
      });
    });
    for (let x = 30; x <= 100; x += 3) { if (inside(x, 50)) dot(x, 50, 1); if (inside(x, 78)) dot(x, 78, 1); }
    // 青い強調帯：一致1 → 一致2 → 右へ抜けて左から戻る
    const ease = u => u * u * (3 - 2 * u);
    let cx;
    if (f < 14) cx = 37;
    else if (f < 24) cx = 37 + ease((f - 14) / 10) * 56;
    else if (f < 38) cx = 93;
    else if (f < 43) cx = 93 + ease((f - 38) / 5) * 45;
    else cx = -8 + ease((f - 43) / 5) * 45;
    const row = [1, 1, 0, 1, 1];
    row.forEach((k, i) => symbol(k, xs[i], 64, true, k === 1 ? 0.18 : "W", 2));
    const x0 = Math.round(cx - 19), x1 = Math.round(cx + 19);
    paint(x0, 49, x1, 79, (x, y) => inside(x, y) && Math.hypot(Math.max(0, Math.abs(x - cx) - 7), y - 64) <= 13, (x, y) => (y < 54 ? "K" : (x - y + f + 200) % 6 < 2 ? "W" : 0.78), 2);
    row.forEach((k, i) => {
      if (Math.abs(xs[i] - cx) > 12 || k !== 1) return;
      const hop = Math.round(Math.abs(Math.sin(f * Math.PI / 8 + (xs[i] > cx ? 1.2 : 0))) * 5);
      symbol(1, xs[i], 64 - hop, true, "W", 2.6);
      dot(xs[i] - 2, 63 - hop, 1); dot(xs[i] + 2, 63 - hop, 1);
    });
    // レンズの反射
    line(arc(65, 64, 41, 41, 3.55, 4.25), "K", 3);
    line(arc(65, 64, 41, 41, 3.55, 4.25), "W", 1);
    line(arc(65, 64, 41, 41, 0.55, 1.05), "K", 1.4);
    twinkle(f, 5, 30, 26, 8);
    twinkle(f, 22, 110, 40, 5);
    twinkle(f, 36, 136, 22, 6);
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
return web_regex_pattern_lens_mono;
},
function(){
const animal_golden_lion_tamarin_mono = (() => {
  // 黄金のたてがみが輝くライオンタマリン　1bit 12fps 48コマ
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

  // 毛筋の濃さは最初に一度だけ計算
  const OUTER = new Float32Array(N), INNER = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = i % S, y = (i / S) | 0, d = Math.hypot(x - 68, y - 64), a = Math.atan2(y - 64, x - 68);
    const lit = Math.max(0, ((x - 68) + (y - 64)) / 110);
    OUTER[i] = Math.sin(a * 34 + Math.sin(d * 0.2) * 2) > 0.55 && d > 35 ? 0.85 : 0.14 + lit;
    INNER[i] = Math.sin(a * 28) > 0.75 && d > 29 ? 0.6 : 0.03 + Math.max(0, (y - 82) * 0.012);
  }
  function tuft(cx, cy, rx, ry, n, depth, sway, tone, lw) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n + (i & 1 ? 0 : sway * Math.sin(i * 0.9 + 1));
      const k = i & 1 ? 1 - depth : 1 + Math.sin(i * 2.3) * 0.05;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + (i & 1 ? 0 : Math.abs(Math.cos(a)) * 5)]);
    }
    poly(p, tone, lw);
  }
  function scene(f) {
    const sway = Math.sin(f * Math.PI / 12) * 0.045;
    // 長い尾
    const tw = Math.sin(f * Math.PI / 24) * 4;
    const tail = bez([88, 128], [130, 148], [150, 108], [130, 90], 18).concat(bez([130, 90], [116, 76], [120 + tw, 56], [134 + tw, 62], 12).slice(1));
    stroke(tail, 9, 6, (x, y) => ((x + y * 2) % 6 < 2 ? 0.55 : 0.12), 2.6);
    for (let i = 2; i < tail.length - 2; i += 2) {
      const [x, y] = tail[i];
      line([[x - 3, y - 2], [x + 2, y + 3]], "K", 1.2);
    }
    // 止まり木
    stroke([[19, 136], [137, 139]], 5, 5, (x, y) => ((x + Math.round(Math.sin(y) * 4)) % 10 < 2 ? "K" : 0.62), 2.4);
    line([[22, 133], [78, 135]], "W", 1.4);
    // 胴と脚
    ell(68, 113, 30, 27, ball(68, 110, 34, 32, 0.02, 0.65), 2.5);
    for (const s of [-1, 1]) {
      ell(68 + s * 24, 123, 13, 14, ball(68 + s * 24, 120, 15, 17, 0.05, 0.7), 2.2);
      ell(68 + s * 20, 136, 11, 6, 0.75, 2.2);
      for (let k = -1; k <= 1; k++) line([[68 + s * 20 + k * 6, 137], [68 + s * 20 + k * 6, 142]], "K", 2.4);
    }
    // たてがみ
    tuft(68, 66, 54, 49, 21, 0.17, sway, (x, y) => OUTER[y * S + x], 2.8);
    tuft(68, 68, 40, 38, 17, 0.16, -sway, (x, y) => INNER[y * S + x], 1.8);
    // 顔
    const face = bez([68, 52], [80, 38], [102, 50], [94, 72], 12).concat(bez([94, 72], [90, 92], [78, 98], [68, 98], 8), bez([68, 98], [58, 98], [46, 92], [42, 72], 8), bez([42, 72], [34, 50], [56, 38], [68, 52], 12));
    poly(face, (x, y) => (Math.hypot((x - 68) / 17, (y - 84) / 12) < 1 ? 0.16 : ball(68, 68, 34, 34, 0.35, 0.8)(x, y)), 2.4);
    // 瞳
    const blink = (f >= 20 && f < 23) || (f >= 27 && f < 29);
    for (const s of [-1, 1]) {
      const x = 68 + s * 13, y = 68;
      if (blink) {
        line([[x - 7, y], [x, y + 4], [x + 7, y]], "K", 5);
        line([[x - 6, y], [x, y + 3], [x + 6, y]], "W", 1);
      } else {
        ell(x, y, 8, 8.5, "W", 1.6);
        ell(x - s, y + 1, 5.5, 6, "K", 0);
        ell(x - s - 2, y - 2, 2.2, 2.2, "W", 0);
        dot(x - s + 2, y + 4, 2);
      }
      line([[x - 6, y - 12], [x + 2, y - 13]], "K", 2);
    }
    // 鼻と口
    poly([[63, 79], [73, 79], [68, 84]], "K", 1);
    line([[68, 84], [68, 88]], "K", 1.4);
    line([[60, 88], [64, 91], [68, 88], [72, 91], [76, 88]], "K", 1.6);
    // 胸に抱えた手
    for (const s of [-1, 1]) {
      stroke([[68 + s * 22, 106], [68 + s * 8, 121]], 6.5, 5, 0.1, 2.2);
      ell(68 + s * 7, 122, 6, 5, 0.72, 2);
      line([[68 + s * 6, 123], [68 + s * 5, 127]], "K", 1.4);
    }
    twinkle(f, 3, 28, 32, 7);
    twinkle(f, 17, 108, 22, 6);
    twinkle(f, 33, 20, 92, 5);
    twinkle(f, 41, 116, 94, 4);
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
return animal_golden_lion_tamarin_mono;
},
function(){
const food_patatas_bravas_mono = (() => {
  // 赤ソースが掛かる揚げ芋パタタスブラバス　1bit 12fps 48コマ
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

  function cube(x, y, w, h, tilt) {
    const A = [x - w, y + tilt], B = [x - tilt, y - h * 0.62], C = [x + w, y - tilt], D = [x + tilt, y + h * 0.62];
    const E = [A[0] + 2, A[1] + h], F = [D[0], D[1] + h], G = [C[0] - 2, C[1] + h];
    poly([A, B, C, G, F, E], "W", 2.4);
    poly([A, D, F, E], (px, py) => (noise(px, py) > 0.88 ? 0.85 : 0.3), 0);
    poly([D, C, G, F], (px, py) => (noise(px, py) > 0.9 ? 0.2 : 0.68), 0);
    poly([A, B, C, D], (px, py) => (noise(px >> 1, py >> 1) > 0.86 ? 0.55 : 0.07), 0);
    line([A, D, C], "K", 1.4);
    line([D, F], "K", 1.4);
    line([[A[0] + 2, A[1] - 1], [B[0], B[1] + 1]], "W", 1);
  }
  function dish() {
    // 素焼きの小皿
    const under = [[10, 112]].concat(bez([10, 112], [18, 134], [42, 144], [78, 144], 16), bez([78, 144], [114, 144], [138, 134], [146, 112], 16));
    poly(under, (x, y) => {
      let d = 0.45 + Math.abs(x - 52) * 0.004 + Math.max(0, y - 134) * 0.03;
      if (noise(x, y) > 0.93) d += 0.35;
      return d;
    }, 2.5);
    line(bez([20, 125], [50, 142], [106, 142], [136, 125], 30), "W", 1.4);
    ell(78, 111, 68, 22, cyl(10, 146, 0.05, 0.6), 2.5);
    ell(78, 112, 59, 17, (x, y) => (y < 108 ? 0.8 : 0.45), 1.6);
    line(arc(78, 111, 64, 20, 0.5, 1.7), "K", 1);
    // 揚げ芋の山
    const CUBES = [[58, 80, 16, 14, 2], [97, 79, 16, 14, -3], [78, 66, 17, 14, 1], [37, 100, 16, 14, -2], [119, 100, 16, 14, 2], [65, 96, 17, 15, -3], [96, 97, 17, 15, 3], [50, 112, 15, 13, 2], [80, 112, 16, 13, -1], [109, 114, 14, 12, -2]];
    for (const c of CUBES) cube(c[0], c[1], c[2], c[3], c[4]);
  }
  function sauce(p, r) {
    stroke(p, r, r * 0.8, (x, y) => ((x + y) % 3 === 0 ? 0.3 : "K"), 2);
    line(p.map(q => [q[0] - 1.5, q[1] - r * 0.45]), "W", 1.4);
  }
  function scene(f) {
    layer("dish", dish);
    // 赤いトマト辛ソース（斜線で赤を表し、芋の面が見えるように少量ずつ）
    const glaze = (x, y) => ((x + y) % 4 < 2 ? "K" : "W");
    poly([[67, 60], [75, 55], [86, 57], [90, 62], [84, 65], [84, 72], [80, 73], [78, 65], [71, 65]], glaze, 2.4);
    poly([[55, 92], [63, 88], [73, 91], [69, 95], [68, 103], [64, 104], [62, 97], [57, 96]], glaze, 2.4);
    poly([[89, 94], [97, 89], [107, 93], [103, 97], [99, 97], [99, 105], [95, 106], [94, 97]], glaze, 2.4);
    sauce([[36, 95], [42, 98], [43, 103]], 2.6);
    sauce([[117, 95], [123, 97], [122, 103]], 2.6);
    for (const [x, y] of [[73, 59], [59, 92], [93, 93]]) line([[x, y], [x + 6, y - 1]], "W", 2);
    // 白いマヨネーズ
    const mayo = [];
    for (let x = 57; x <= 101; x += 2) mayo.push([x, 82 - Math.sin((x - 57) / 44 * Math.PI) * 7 + Math.sin((x - 57) * 0.45) * 4]);
    line(mayo, "K", 6);
    line(mayo, "W", 2.8);
    // 刻みパセリ
    for (const [x, y] of [[70, 58], [90, 70], [52, 84], [106, 85], [80, 101], [33, 106], [124, 107]]) {
      ell(x, y, 2.6, 2, "K", 1.4);
      dot(x - 1, y - 1, 2); dot(x, y - 1, 2);
    }
    // ソースの艶が動く
    const p = (f % 24) / 24;
    for (const [a, b] of [[[72, 59], [86, 61]], [[58, 92], [70, 93]]]) spark(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, Math.sin(p * Math.PI) * 5);
    steam(44, 70, 40, f, 0);
    steam(78, 46, 32, f, 3);
    steam(114, 70, 42, f, 1);
    twinkle(f, 10, 40, 93, 5);
    twinkle(f, 30, 118, 93, 6);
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
return food_patatas_bravas_mono;
},
function(){
const hospital_chart_rack_cart_mono = (() => {
  // カルテが縦に並ぶ回診カルテ台　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const LIFT = [6, 1, 9, 3, 7, 0, 4, 8, 2, 5];
  function frameBack() {
    // 押し手
    for (const p of [[124, 94, 141, 86], [141, 86, 141, 36], [141, 36, 131, 32]]) cap(p[0], p[1], p[2], p[3], 3, 3, chrome, 2);
    cap(132, 32, 126, 32, 4, 4, mix(0.05, 0.35), 2);
    box(17, 62, 116, 30, 3, (l, x, y) => (((x + y) % 6) < 2 ? 0.35 : 0.08), 2);
  }
  function file(i, f, t) {
    const x = 19 + i * 11.3, lift = Math.sin(t * 2 - i * 0.65) * 1.8, lean = Math.sin(t - i * 0.5) * 1.6;
    const top = 26 + LIFT[i] + lift, kind = i % 3;
    const tone = (l, X, Y) => {
      const d = (X - x - lean * (92 - Y) / 70) / 10;
      if (d < 0.18) return 0.95;
      if (d > 0.82) return "K";
      if (kind === 0) return ((X + Y) % 5) < 2 ? "K" : 0.7;
      if (kind === 1) return 0.2 + (1 - d) * 0.14;
      return 0.9 - d * 0.18;
    };
    poly([[x + lean, top], [x + 9.6 + lean, top], [x + 9.6, 94], [x, 94]], tone, 2);
    const lx = x + lean * 0.65;
    box(lx + 2, top + 8, 6, 22, 1, "W", 1);
    for (let k = 0; k < 4; k++) seg(lx + 3.5, top + 12 + k * 4, lx + 6.5 - (k + i) % 2, top + 12 + k * 4, "K", 1.2);
    ell(lx + 5, top + 39, 2.8, 2.8, "K", 0);
    ell(lx + 5, top + 39, 1.2, 1.2, "W", 0);
    box(x + lean + 1 + (i % 2) * 3, top - 5, 5, 5, 1, kind === 1 ? 0.25 : "W", 1.5);
  }
  function frameFront() {
    box(13, 86, 122, 16, 4, (l, x, y, u, v) => (v < 0.2 ? "W" : v < 0.45 ? 0.75 : v < 0.6 ? 0.3 : v < 0.85 ? 0.62 : 0.2), 2);
    for (const x of [20, 49, 99, 128]) { ell(x, 94, 2.6, 2.6, "W", 1.5); dot(x + 1, 95, 1); dot(x, 95, 1); }
    box(62, 91, 24, 7, 2, "W", 1.5);
    seg(66, 94.5, 82, 94.5, "K", 1.4);
    for (const x of [24, 124]) cap(x, 103, x, 128, 3.6, 3.6, (l, X, Y, s, v) => chrome(clamp(0.55 - v * 0.5)), 2);
    cap(24, 118, 124, 118, 3, 3, chrome, 2);
    // 下段の書類束
    box(44, 108, 42, 7, 1, (l, x, y) => (y % 3 === 0 ? 0.35 : "W"), 1.5);
    box(90, 105, 24, 10, 1, (l, x, y) => (((x - y + 160) % 4) < 2 ? 0.25 : 0.7), 1.5);
    seg(96, 108, 108, 108, "W", 2);
  }
  function wheel(x, y, t) {
    cap(x, 120, x, 130, 3, 3, mix(0.2, 0.8), 1.5);
    ell(x, y, 11, 11, (l, X, Y, u, v) => (u * u + v * v > 0.55 ? (l > 0.72 ? 0.55 : 0.08) : l), 2);
    ell(x, y, 6.6, 6.6, "W", 1);
    for (let k = 0; k < 3; k++) {
      const a = t * 2 + k * TAU / 3;
      seg(x, y, x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, "K", 1.8);
    }
    ell(x, y, 2.2, 2.2, "W", 1.5);
  }
  function scene(f, t) {
    bake("back", frameBack);
    for (let i = 0; i < 10; i++) file(i, f, t);
    bake("front", frameFront);
    wheel(24, 135, t);
    wheel(124, 135, t);
    twinkle(f, 5, 36, 89, 5);
    twinkle(f, 29, 141, 52, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_chart_rack_cart_mono;
},
function(){
const fencing_lame_vest_mono = (() => {
  // 銀糸が輝くフェンシングの通電胴衣　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const VEST = [[60, 30], [68, 37], [88, 37], [96, 30], [109, 35], [104, 48], [103, 62], [110, 74], [111, 92], [108, 112], [98, 120], [86, 139], [70, 139], [58, 120], [48, 112], [45, 92], [46, 74], [53, 62], [52, 48], [47, 35]];
  function jacket() {
    const cloth = (l, x, y) => (l > 0.55 ? "W" : 0.78 + l * 0.3);
    // 袖
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      poly([[X(24), 29], [X(38), 34], [X(46), 44], [X(56), 76], [X(63), 108], [X(48), 114], [X(40), 86], [X(31), 66], [X(22), 46]], cloth, 2);
      path([[X(35), 42], [X(42), 62], [X(50), 74]], "K", 1.4);
      path([[X(46), 80], [X(52), 95]], "K", 1.4);
      path([[X(42), 76], [X(51), 71]], "K", 1.2);
      poly([[X(48), 104], [X(62), 99], [X(65), 110], [X(50), 116]], (l, x, y) => ((x + y) % 3 === 0 ? 0.2 : "W"), 2);
    }
    // 立ち襟
    poly([[62, 13], [94, 13], [97, 33], [87, 39], [69, 39], [59, 33]], cloth, 2);
    path([[63, 18], [78, 21], [93, 18]], "K", 1.4);
    seg(78, 21, 78, 37, "K", 1.6);
    path([[64, 25], [70, 28]], "K", 1.2);
    path([[92, 25], [86, 28]], "K", 1.2);
    poly([[70, 134], [86, 134], [83, 143], [73, 143]], cloth, 2);
  }
  function scene(f, t) {
    bake("jacket", jacket);
    const pos = 10 + ((f % 48) / 48) * 250;
    poly(VEST, (l, x, y) => {
      const d = (x - 78) / 34;
      let v = 0.66 - Math.abs(d + 0.25) * 0.42 - (y - 80) * 0.0016;
      v += Math.sin(y * 0.11 + d * 3) * 0.08;
      // 銀糸の織り目
      const a = (x + y) % 4 === 0, b = (x - y + 400) % 4 === 0;
      if (a) v += 0.28;
      if (b) v -= 0.22;
      const sh = x + y * 0.6 - pos;
      if (sh > -13 && sh < 13) v += 0.62 * (1 - Math.abs(sh) / 13);
      if (sh > 19 && sh < 25) v += 0.3;
      return clamp(v);
    }, 2.6);
    // 縁取り
    path([[48, 36], [53, 48], [54, 62], [47, 74]], "W", 2, 1);
    path([[108, 36], [103, 48], [102, 62], [109, 74]], "W", 2, 1);
    path([[61, 32], [69, 39], [87, 39], [95, 32]], "W", 2.4, 1);
    path([[49, 111], [59, 118], [71, 136], [85, 136], [97, 118], [107, 111]], "K", 1.4);
    // 脇の留めと縫い目
    path([[96, 40], [94, 60], [99, 84], [97, 112]], "K", 2);
    for (let k = 0; k < 9; k++) seg(95.5 + (k > 3 ? 2 : 0), 46 + k * 7.6, 98.5 + (k > 3 ? 2 : 0), 46 + k * 7.6, "W", 1.6);
    path([[58, 119], [78, 114], [98, 119]], "K", 1.6);
    path([[60, 75], [65, 92], [62, 108]], "K", 1.2);
    // 肩の留め具
    for (const x of [56, 100]) { ell(x, 36, 2.6, 2.6, "W", 1.5); dot(x, 36, 1); }
    twinkle(f, 4, 62, 54, 5);
    twinkle(f, 20, 89, 77, 4);
    twinkle(f, 34, 68, 102, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fencing_lame_vest_mono;
},
function(){
const arctic_mukluk_boots_mono = (() => {
  // 毛皮縁とビーズ飾りの極地ソフト靴　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function body(ox, oy, dim) {
    const P = a => a.map(q => [q[0] + ox, q[1] + oy]);
    const skin = (l, x, y) => {
      let v = 0.5 + l * 0.42 - dim;
      if (hash(x, y) < 0.07) v -= 0.4;
      return clamp(v);
    };
    // 底
    poly(P([[1, 90], [20, 94], [74, 90], [76, 100], [68, 106], [14, 106], [2, 100]]), mix(0.05, 0.45), 2);
    poly(P([[28, 6], [70, 6], [71, 40], [70, 66], [76, 82], [74, 92], [50, 96], [16, 96], [2, 91], [1, 82], [8, 74], [24, 68], [31, 58], [30, 36]]), skin, 2);
    // 甲の縫い目と皺
    path(P(bez([9, 82], [22, 72], [46, 76], [44, 94], 10)), "K", 1.6);
    path(P(bez([13, 84], [24, 77], [41, 80], [40, 93], 10)), "W", 1.2);
    for (let k = 0; k < 6; k++) seg(ox + 12 + k * 6, oy + 75 + (k % 2), ox + 13 + k * 6, oy + 79, "K", 1.2);
    path(P([[33, 62], [42, 68], [54, 66]]), "K", 1.4);
    path(P([[62, 60], [69, 70]]), "K", 1.4);
    path(P([[60, 66], [62, 80], [70, 88]]), "K", 1.2);
    for (let x = 7; x < 72; x += 5) seg(ox + x, oy + 99 - (x > 60 ? 1 : 0), ox + x + 2, oy + 99 - (x > 60 ? 1 : 0), "W", 1.2);
    // ビーズ帯
    poly(P([[30, 28], [72, 30], [72, 48], [30, 46]]), "K", 1.5);
    for (let k = 0; k < 4; k++) {
      const cx = ox + 36 + k * 10, cy = oy + 37.4 + k * 0.5;
      poly([[cx - 5, cy], [cx, cy - 6], [cx + 5, cy], [cx, cy + 6]], k % 2 ? 0.55 : "W", 0);
      poly([[cx - 2, cy], [cx, cy - 2.6], [cx + 2, cy], [cx, cy + 2.6]], "K", 0);
      dot(cx, cy, 2);
    }
    for (let x = 32; x < 71; x += 3) {
      const d = (x - 30) / 21;
      dot(ox + x, oy + 29.5 + d, 2); dot(ox + x, oy + 45.5 + d, 2);
    }
    path(P([[31, 52], [72, 54]]), "K", 3.6);
    for (let x = 33; x < 71; x += 5) beads([[ox + x, oy + 52 + (x - 30) / 21, 1]], 1);
  }
  function fur(ox, oy, t, ph) {
    const sway = Math.sin(t * 2 + ph) * 1.6;
    area(ox + 16, oy - 10, ox + 86, oy + 32, (x, y) => {
      const u = x - ox - sway * (y < oy + 10 ? 1 : 0.4), v = y - oy - 10;
      const dx = u - Math.max(34, Math.min(66, u)), d = Math.hypot(dx, v);
      const a = dx ? Math.atan2(v, dx) * 2.6 : (u * (v < 0 ? 1 : -1)) * 0.22;
      const r = 13 + Math.abs(Math.sin(a * 2.3 + Math.sin(t * 2 + u * 0.1 + ph) * 0.35)) * 4.2;
      if (d > r) return null;
      const row = Math.floor((v + 40) / 5), q = ((u + row * 3.5 + Math.sin(t * 2 + row + ph) * 1.2) % 7 + 7) % 7;
      const k = (v + 40) % 5;
      if (d < r - 2.5 && Math.abs(q - 1 - k * 0.55) < 0.75 && k < 3.2 && hash(row, Math.floor((u + row * 3.5) / 7)) > 0.28) return v > 4 ? "K" : 0.45;
      return v > 9 ? 0.72 : v > 4 ? 0.88 : "W";
    }, 2);
  }
  function pom(x, y, t, ph) {
    const s = Math.sin(t * 2 + ph) * 3;
    path(bez([x, y], [x, y + 10], [x + s * 0.5, y + 14], [x + s, y + 21], 8), "W", 1.6, 1);
    ell(x + s, y + 25, 5.5, 5.5, l => (l > 0.4 ? "W" : 0.6), 1.5);
    for (let k = 0; k < 5; k++) dot(x + s - 2 + hash(k, 3) * 5, y + 23 + hash(3, k) * 5, 1);
  }
  function scene(f, t) {
    bake("back", () => body(64, 18, 0.18));
    fur(64, 18, t, 1.8);
    bake("front", () => body(12, 34, 0));
    fur(12, 34, t, 0);
    pom(44, 54, t, 0.4);
    twinkle(f, 5, 58, 72, 4);
    twinkle(f, 19, 112, 56, 4);
    twinkle(f, 33, 78, 73, 5);
    twinkle(f, 42, 132, 57, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arctic_mukluk_boots_mono;
},
function(){
const brazilian_cafezinho_cup_mono = (() => {
  // 小さな白カップに濃い泡のブラジル珈琲　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const china = l => (l > 0.58 ? "W" : clamp(0.42 + l));
  function saucer() {
    ell(76, 125, 64, 19, mix(0.2, 0.55), 2);
    ell(76, 120, 64, 19, (l, x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.82) return v < -0.1 ? "W" : 0.86;
      if (d > 0.7) return "K";
      if (d > 0.45) return "W";
      return v < 0 ? 0.55 + u * 0.1 : 0.82;
    }, 2);
    ell(78, 124, 36, 8, 0.3, 0);
    // 小さな匙
    cap(104, 132, 133, 118, 1.6, 2.8, chrome, 1.6);
    ell(100, 133, 9, 4.5, chrome, 1.6, -0.3);
  }
  function cup() {
    // 持ち手
    path(bez([108, 78], [138, 72], [138, 108], [102, 110], 16), "W", 8, 2);
    path(bez([110, 83], [128, 80], [128, 101], [105, 105], 14), 0.55, 1.6);
    poly([[42, 70], [114, 70], [112, 90], [105, 108], [96, 120], [86, 125], [70, 125], [60, 120], [51, 108], [44, 90]], (l, x, y) => {
      const d = (x - 78) / 36;
      if (d < -0.82) return 0.72;
      if (d > -0.62 && d < -0.45) return "W";
      return clamp(1.12 - Math.max(0, d + 0.1) * 0.95 - Math.max(0, y - 108) * 0.02);
    }, 2.4);
    path(arcPts(78, 82, 36, 10, 0.12, Math.PI - 0.12, 24), "K", 3);
    path(arcPts(78, 88, 34, 10, 0.2, Math.PI - 0.2, 24), "K", 1.2);
    ell(78, 70, 36, 12, china, 2);
    ell(78, 70, 31, 9, "K", 0);
  }
  function crema(f, t) {
    ell(78, 66, 29, 12, (l, x, y, u, v) => {
      let c = 0.05 + Math.pow(l, 1.6) * 0.55;
      const sw = Math.sin(Math.hypot(u * 1.6, v) * 7 - Math.atan2(v, u) * 2 + t);
      if (sw > 0.55) c += 0.22;
      return clamp(c);
    }, 1.5);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.2 + hash(i, 7) * 0.68;
      const x = 78 + Math.cos(a) * r * 27, y = 66 + Math.sin(a) * r * 10;
      const s = 1 + hash(i, 2) * 1.6 + Math.sin(t * 2 + i) * 0.4;
      ell(x, y, s, s, 0.75, 0.8);
      dot(x - 1, y - 1, 2);
    }
    path(arcPts(74, 64, 18, 8, 3.5, 4.6, 10), "W", 2);
  }
  function steam(f) {
    const main = [], side = [];
    for (let i = 0; i <= 80; i++) {
      const s = i / 80;
      const x = 78 + Math.sin(s * 7.2 - f * TAU / 24) * (2 + s * 14);
      const y = 49 - s * 36;
      const gap = (s * 2.4 - f / 24 + 4) % 1;
      if (gap > 0.82) continue;
      main.push([x, y, s < 0.12 ? 1 : s > 0.8 ? 1 : 2]);
      if (s < 0.6) side.push([x + 17 - s * 6, y + 4, 1]);
    }
    beads(main, 1.6);
    beads(side, 1.3);
  }
  function scene(f, t) {
    bake("saucer", saucer);
    bake("cup", cup);
    crema(f, t);
    steam(f);
    twinkle(f, 4, 54, 92, 6);
    twinkle(f, 24, 40, 119, 4);
    twinkle(f, 36, 118, 82, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brazilian_cafezinho_cup_mono;
},
function(){
const tin_carousel_airplanes_mono = (() => {
  // 塔の周りを三機の飛行機が回る玩具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function tower() {
    // 台座
    ell(78, 137, 36, 8, mix(0.05, 0.5), 2);
    ell(78, 131, 32, 7, mix(0.55, 1), 2);
    poly([[62, 116], [94, 116], [102, 132], [54, 132]], (l, x, y) => (Math.floor((x - 78) / 8 + 40) % 2 ? "W" : 0.18), 2);
    // 縞の塔
    poly([[69, 46], [87, 46], [93, 117], [63, 117]], (l, x, y) => {
      const d = (x - 78) / 16, red = Math.floor((y + d * d * 6) / 10) % 2 === 0;
      const shade = d < -0.45 && d > -0.68 ? 0.28 : -Math.max(0, d) * 0.5;
      return clamp((red ? 0.2 : 0.97) + shade);
    }, 2);
    box(73, 98, 10, 18, 5, "K", 1.5);
    seg(78, 101, 78, 114, "W", 1);
    for (const y of [59, 79]) { ell(78, y, 3.4, 3.4, "W", 1.5); dot(78, y, 1); }
    box(60, 114, 36, 5, 2, chrome, 1.5);
    // 屋根
    poly([[78, 24], [100, 43], [56, 43]], (l, x, y) => {
      const k = Math.floor((x - 78) / Math.max(3, (y - 22) * 0.42) + 8);
      return k % 2 ? (x > 84 ? 0.12 : 0.28) : (x > 86 ? 0.72 : "W");
    }, 2);
    for (let x = 59; x <= 97; x += 7.6) ell(x, 45, 3.8, 3.2, "W", 1.2);
    cap(78, 24, 78, 15, 1.5, 1.5, "W", 1.5);
    ell(78, 14, 4.2, 4.2, chrome, 1.5);
  }
  function plane(x, y, dir, len, size, kind, f) {
    const P = (u, v) => [x + dir * u * len * size, y + v * size - u * 0.09 * size];
    const skin = [
      (l, X, Y) => ((X + Y) % 4 < 2 ? 0.12 : 0.3 + l * 0.6),
      l => 0.08 + l * 0.3,
      l => 0.55 + l * 0.5
    ][kind];
    // 奥の翼
    poly([P(-1, -3), P(7, -3), P(2, -13), P(-6, -12)], skin, 1.6);
    // 尾翼
    poly([P(-17, -2), P(-22, -12), P(-16, -12), P(-9, -2)], skin, 1.6);
    const a = P(-16, 0), b = P(12, 0);
    cap(a[0], a[1], b[0], b[1], 2.6 * size, 6.8 * size, skin, 1.8);
    const n = P(12, 0), m = P(16, 0);
    cap(n[0], n[1], m[0], m[1], 6 * size, 4 * size, chrome, 1.5);
    const c = P(2, -6);
    ell(c[0], c[1], 4 * size * len + 1, 3.6 * size, "W", 1.4);
    dot(c[0] + dir, c[1], 1);
    // 手前の翼
    poly([P(-1, 1), P(9, 1), P(1, 13), P(-9, 12)], skin, 1.8);
    const w0 = P(2, 3), w1 = P(-6, 11);
    seg(w0[0], w0[1], w1[0], w1[1], kind === 2 ? "K" : "W", 1.4);
    // プロペラ
    const h = P(18, 0), ph = f * Math.PI / 4, r = 11 * size * Math.sin(ph + kind);
    seg(h[0], h[1] - r, h[0] + dir * Math.cos(ph) * 2, h[1] + r, "W", 2, 1);
    ell(h[0], h[1], 2.2, 2.2, "K", 0);
    dot(h[0], h[1], 2);
    const g0 = P(0, 10);
    ell(g0[0], g0[1] + 3, 2.6, 2.6, "K", 0);
  }
  function scene(f, t) {
    const planes = [0, 1, 2].map(k => {
      const a = t + k * TAU / 3 + 0.35;
      return { k, a, z: Math.sin(a), x: 78 + Math.cos(a) * 46, y: 76 + Math.sin(a) * 17 };
    }).sort((p, q) => p.z - q.z);
    const draw = p => {
      path(bez([78, 33], [78 + (p.x - 78) * 0.45, 24 + p.z * 7], [p.x - (p.x - 78) * 0.05, 34 + p.z * 12], [p.x, p.y - 7], 16), "W", 1.6, 1);
      plane(p.x, p.y, -Math.sin(p.a) >= 0 ? 1 : -1, 0.55 + 0.45 * Math.abs(p.z), 1.1 + p.z * 0.1, p.k, f);
    };
    planes.filter(p => p.z < 0).forEach(draw);
    bake("tower", tower);
    planes.filter(p => p.z >= 0).forEach(draw);
    ell(78, 33, 4, 4, chrome, 1.5);
    twinkle(f, 8, 72, 62, 4);
    twinkle(f, 32, 75, 13, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_carousel_airplanes_mono;
}
]);

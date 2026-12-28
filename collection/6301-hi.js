window.pixelBatch("6301-hi",[
function(){
const braided_side_tail_hi = (() => {
  // 肩に垂れる横三つ編み　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const HAIR = pal("3f1d24 562a28 70392b 8c4c32 aa653d c7844e e0a768 f3cd92");
  const RIB = pal("621529 8c1d33 b52a37 dc3f42 f4655a ff9d86");
  const OL = hex("2a1220"), ROL = hex("3c0c1c");
  // 毛束: 中心線に沿った管。断面方向に細い毛の筋を入れる
  function lock(path, rad, lift, seed) {
    const a = path[0], b = path[path.length - 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    begin();
    tube(path, rad, (u, v, x, y, k) => {
      const across = u * nx + v * ny;
      const strand = Math.sin(across * 11 + seed + Math.sin(k * 5) * 0.8);
      let t = lum(u * 0.95, v * 0.95) + lift + (strand > 0.78 ? 0.14 : strand < -0.72 ? -0.15 : 0);
      if (k < 0.14 || k > 0.9) t -= 0.14;
      return tone(HAIR, t, x, y);
    });
    end(OL);
  }
  // 一周分のコマは一度描いたら使い回す
  function art(f, k) { keep("frame" + f, 0, 0, () => paint(k)); }
  function paint(k) {
    const T = k * TAU;
    const sway = d => Math.sin(T - d * 1.6) * 6.5 * d * d;
    const spine = d => [46 + 54 * d + 10 * Math.sin(d * 2.6), 34 + 80 * d];
    // 根元の髪の流れ
    keep("root", 0, 0, () => {
      lock(bez([22, 40], [20, 16], [52, 10], [62, 34]), k2 => 4 + 9 * Math.sin(Math.min(1, k2 * 1.1) * Math.PI * 0.62), -0.06, 1);
      lock(bez([30, 56], [20, 34], [34, 18], [56, 32]), k2 => 3 + 8 * k2, 0, 3);
      lock(bez([34, 17], [66, 16], [72, 34], [58, 48]), k2 => 4 + 8 * Math.sin(k2 * 2.6), 0.08, 5);
    });
    // 三つ編み: 左右の房が交互に重なる
    const COUNT = 8;
    const plait = i => {
      const d = i / (COUNT - 0.2), side = i % 2 ? 1 : -1;
      const c = spine(d), n = spine(d + 0.06);
      let tx = n[0] - c[0], ty = n[1] - c[1];
      const l = Math.hypot(tx, ty); tx /= l; ty /= l;
      const ox = -ty * side, oy = tx * side, w = 19 - 9 * d;
      lock(bez(
        [c[0] + ox * w * 0.5 - tx * w * 0.55, c[1] + oy * w * 0.5 - ty * w * 0.55],
        [c[0] + ox * w * 1.05, c[1] + oy * w * 1.05],
        [c[0] + ox * w * 0.55 + tx * w * 0.55, c[1] + oy * w * 0.55 + ty * w * 0.55],
        [c[0] - ox * w * 0.3 + tx * w * 0.8, c[1] - oy * w * 0.3 + ty * w * 0.8], 8),
        k2 => w * (0.22 + 0.34 * Math.sin(k2 * 2.7 + 0.25)), side > 0 ? -0.05 : 0.06, i * 2);
    };
    for (let i = 0; i < COUNT; i++) keep("plait" + i, sway(i / (COUNT - 0.2)), 0, () => plait(i));
    const tie = spine(1.0);
    const tx = Math.round(tie[0] + sway(1)), ty = Math.round(tie[1]) + 1;
    const sw = sway(1.25);
    // 毛先
    [[-15, 26, 0], [-6, 33, 2], [5, 31, 4], [14, 23, 6]].forEach((q, i) => {
      lock(bez([tx, ty + 2], [tx + q[0] * 0.3, ty + 12], [tx + q[0] * 0.9 + sw * 0.4, ty + 18], [tx + q[0] + sw * 0.8, ty + q[1]], 14),
        k2 => 1 + 6 * Math.sin(Math.min(1, k2 + 0.18) * Math.PI) * (1 - k2 * 0.3), i === 1 ? 0.08 : -0.03, q[2]);
    });
    // 赤いリボン
    const rib = (u, v, x, y) => tone(RIB, lum(u * 0.8, v * 0.8), x, y);
    for (const s of [-1, 1]) {
      begin();
      tube(bez([tx, ty], [tx + s * 8, ty + 8], [tx + s * 8 + sw * 0.4, ty + 14], [tx + s * 13 + sw, ty + 23], 12), k2 => 2.4 + 2.2 * k2, rib);
      px(tx + s * 13 + sw, ty + 25, hex("621529"));
      end(ROL);
    }
    for (const s of [-1, 1]) {
      begin();
      const lift = Math.round(Math.sin(T * 2 + s) * 1.2);
      tube(bez([tx, ty], [tx + s * 14, ty - 16 - lift], [tx + s * 30, ty - 2], [tx + s * 2, ty + 1]), k2 => 2 + 3.6 * Math.sin(k2 * Math.PI), rib);
      line(tx + s * 4, ty - 2, tx + s * 13, ty - 5 - lift, hex("8c1d33"));
      end(ROL);
    }
    begin();
    ell(tx, ty, 6, 6, ball(RIB));
    line(tx - 3, ty - 2, tx - 1, ty - 3, hex("ffc7b0"));
    end(ROL);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return braided_side_tail_hi;
},
function(){
const reflex_pinwheel_hi = (() => {
  // 神経検査の歯車ピン輪　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const STEEL = pal("2b2f4a 434a68 5f6a88 8390aa a7b4c8 c9d5e2 e6eef4 ffffff");
  const OL = hex("171a2e");
  function art(f, k) {
    const A = [27, 139], B = [99, 67], C = [107, 55];
    const dx = 0.707, dy = -0.707;
    keep("handle", 0, 0, () => {
      const metal = (bias) => (u, v, x, y, s) => {
        const c = u * 0.707 + v * 0.707;
        let t = 0.52 - c * 0.55 + bias;
        if (c > 0.72) t += 0.2;
        if (Math.abs(c + 0.42) < 0.14) t = 1;
        return tone(STEEL, t, x, y);
      };
      begin();
      tube([A, [45, 121]], s => 7.5 - (s < 0.1 ? 1.5 : 0), metal(-0.05));
      end(OL);
      // 滑り止めの綾目
      begin();
      tube([[43, 123], [68, 98]], 8.5, (u, v, x, y) => {
        const c = u * 0.707 + v * 0.707;
        const g = ((x + 200) % 5 === 0) || ((y + 200) % 5 === 0);
        return tone(STEEL, 0.5 - c * 0.45 + (g ? -0.28 : 0.04), x, y);
      });
      end(OL);
      for (const p of [[43, 123], [68, 98]]) {
        begin(); tube([[p[0] - 5, p[1] - 5], [p[0] + 5, p[1] + 5]], 2.6, metal(0.12)); end(OL);
      }
      begin(); tube([[70, 96], B], s => 5.5 - s * 1.5, metal(0.02)); end(OL);
      begin(); ell(A[0], A[1], 8, 8, ball(STEEL)); ell(A[0], A[1], 3, 3, OL); px(A[0] - 1, A[1] - 1, STEEL[3]); end(OL);
      begin(); tube([[95, 71], [99, 67]], 7, metal(0)); end(OL);
    });
    // 回転する小輪
    const rot = k * TAU / 3;
    begin();
    for (let i = 0; i < 18; i++) {
      const a = rot + i * TAU / 18, c = Math.cos(a), s = Math.sin(a);
      const lit = 0.55 - (c * 0.45 + s * 0.6) * 0.45;
      poly([[C[0] + c * 25 - s * 4.2, C[1] + s * 25 + c * 4.2], [C[0] + c * 42, C[1] + s * 42], [C[0] + c * 25 + s * 4.2, C[1] + s * 25 - c * 4.2]],
        (x, y) => tone(STEEL, lit + ((x - C[0]) * -s + (y - C[1]) * c > 0 ? -0.14 : 0.2), x, y));
    }
    end(OL);
    begin();
    ell(C[0], C[1], 28, 28, (u, v, x, y) => {
      const r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u) - rot;
      const m = ((a % (TAU / 3)) + TAU / 3) % (TAU / 3);
      if (r > 0.42 && r < 0.7 && m > 0.3 && m < 1.75) return 0;
      if (r > 0.86) return tone(STEEL, 0.55 - (u + v) * 0.42, x, y);
      if (r > 0.8) return STEEL[2];
      const brush = Math.sin(r * 62) * 0.04;
      const sheen = Math.cos(Math.atan2(v, u) * 2 + 1.6);
      return tone(STEEL, 0.55 + brush + sheen * 0.24 - (u + v) * 0.1, x, y);
    });
    end(OL);
    // 腕と軸
    begin();
    tube([[95, 71], C], s => 4.6 - s, (u, v, x, y) => tone(STEEL, 0.55 - (u + v) * 0.45, x, y));
    end(OL);
    begin();
    ell(C[0], C[1], 8, 8, ball(STEEL));
    ell(C[0], C[1], 3, 3, ball(STEEL.slice(0, 5)));
    px(C[0] - 3, C[1] - 4, STEEL[7]); px(C[0] - 2, C[1] - 4, STEEL[7]);
    end(OL);
    // 走る光沢
    const g = (k * 2) % 1;
    spark(A[0] + 2 + g * 70 * dx - 3, A[1] - 4 + g * 70 * dy, Math.round(Math.sin(g * Math.PI) * 5), STEEL[7], hex("bfe8ff"));
    if (f >= 12) spark(C[0] - 20, C[1] - 20, Math.round(Math.sin((f - 12) / 12 * Math.PI) * 8), STEEL[7], hex("9fd8ff"));
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return reflex_pinwheel_hi;
},
function(){
const mini_rice_steamer_hi = (() => {
  // 二段の電気蒸し器　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const WHITE = pal("55587a 767a9a 9a9fb9 bcc3d6 d9dfea eef2f7 ffffff");
  const GLASS = pal("5d86ad 7fadcf a2cde4 c2e3f0 dcf0f6 f2fbfd");
  const OL = hex("27233c");
  function tier(y0, y1, rx, food) {
    const cx = 80;
    begin();
    poly([[cx - rx, y0], [cx + rx, y0], [cx + rx - 3, y1], [cx - rx + 3, y1]], (x, y) => {
      const u = (x - cx) / rx;
      let t = 0.72 - u * 0.2 - Math.pow(Math.abs(u), 4) * 0.45;
      if (u > -0.78 && u < -0.66) t = 1;
      if (u > -0.6 && u < -0.56) t = 0.95;
      if (u > 0.7 && u < 0.76) t = 0.85;
      return tone(GLASS, t, x, y);
    });
    ell(cx, y1, rx - 3, 6, (u, v, x, y) => v > 0 ? tone(GLASS, 0.45 - u * 0.2, x, y) : 0);
    food();
    // 手前の反射
    line(cx - rx + 7, y0 + 7, cx - rx + 7, y1 - 4, GLASS[5]);
    line(cx - rx + 10, y0 + 9, cx - rx + 10, y0 + 18, GLASS[5]);
    end(OL);
    // 縁と持ち手
    for (const s of [-1, 1]) {
      begin();
      tube([[cx + s * rx, y0 + 4], [cx + s * (rx + 9), y0 + 5], [cx + s * (rx + 9), y0 + 9], [cx + s * rx, y0 + 10]], 2.6, ball(WHITE));
      end(OL);
    }
    begin();
    ell(cx, y0, rx + 2, 6, (u, v, x, y) => v > -0.2 || Math.abs(u) > 0.9 ? tone(WHITE, 0.72 - u * 0.3 + (v > 0.55 ? -0.18 : 0.1), x, y) : tone(GLASS, 0.5 - u * 0.2, x, y));
    end(OL);
  }
  function art(f, k) {
    const T = k * TAU;
    keep("base", 0, 0, () => {
      for (const s of [-1, 1]) { begin(); rect(80 + s * 36 - 5, 143, 11, 6, OL); rect(80 + s * 36 - 4, 143, 9, 4, WHITE[1]); end(OL); }
      begin();
      poly([[33, 111], [127, 111], [129, 132], [123, 143], [114, 146], [46, 146], [37, 143], [31, 132]], (x, y) => {
        const u = (x - 80) / 49;
        return tone(WHITE, 0.78 - u * 0.28 - Math.pow(Math.abs(u), 5) * 0.3 - (y > 138 ? 0.18 : 0) + (u > -0.75 && u < -0.6 ? 0.2 : 0), x, y);
      });
      ell(80, 111, 47, 6, (u, v, x, y) => tone(WHITE, 0.55 - u * 0.25 + v * 0.3, x, y));
      end(OL);
      // 操作パネル
      begin();
      poly([[50, 122], [110, 122], [106, 140], [54, 140]], (x, y) => tone(WHITE, 0.4 - (x - 80) / 160 - (y - 122) / 60, x, y));
      end(WHITE[1]);
      begin(); ell(67, 131, 8, 8, ball(WHITE)); ell(67, 131, 4, 4, ball(WHITE.slice(1))); line(67, 125, 67, 130, OL, 2); end(OL);
      for (let i = 0; i < 3; i++) { rect(80 + i * 4, 128, 2, 2, WHITE[1]); rect(80 + i * 4, 133, 2, 2, WHITE[5]); }
    });
    // 緑の電源灯
    const on = Math.sin(T * 2) > -0.3;
    begin(); ell(99, 131, 4, 4, ball(pal(on ? "1d7a45 27a851 3fd163 7df084 d6ffcb" : "154d37 1d6b45 278a52 3aa863 7fcf92"))); px(98, 129, hex("ffffff")); end(OL);
    if (on) for (const [a, b] of [[93, 131], [105, 131], [99, 125], [99, 137]]) rect(a, b, 1 + (b === 131), 1 + (a === 99), hex("5fe07a"));
    // 下段: ブロッコリー・にんじん・卵
    keep("low", 0, 0, () => tier(84, 107, 42, () => {
      const G = pal("1f5c35 2f7d3a 47a043 6cbf4e 9bda68");
      for (const [x, y] of [[53, 99], [62, 101]]) { rect(x - 2, y, 5, 8, G[3]); rect(x + 1, y, 2, 8, G[2]); ell(x, y - 2, 7, 5, ball(G)); ell(x - 4, y + 1, 4, 3, ball(G)); ell(x + 4, y + 1, 4, 3, ball(G)); for (let i = 0; i < 9; i++) px(x - 6 + (i * 5) % 13, y - 4 + (i * 3) % 6, G[i % 2 ? 4 : 1]); }
      for (const [x, y] of [[97, 103], [108, 100]]) { ell(x, y, 8, 5, ball(pal("a8431f d35e22 ef7e2a ffa23c ffc86a"))); ell(x, y - 1, 3, 2, hex("ffb955")); px(x, y - 1, hex("d9621f")); }
      ell(79, 100, 8, 10, ball(pal("b9a58e d6c5ad eee2cc fbf5e6 ffffff")));
    }));
    // 上段: 焼売
    keep("up", 0, 0, () => tier(53, 80, 40, () => {
      const S = pal("a9712f cc9648 e8ba66 f8da8e fff0bd");
      for (const x of [58, 80, 101]) {
        ell(x, 72, 10, 7, ball(S));
        for (let i = -8; i <= 8; i += 4) line(x + i, 68 + Math.abs(i) / 4, x + i * 0.8, 76, S[1]);
        ell(x, 66, 8, 4, ball(pal("a05a52 c57a66 e2a085 f4c4a5")));
        ell(x, 64, 3, 2, ball(pal("2f7d3a 47a043 8fd35c")));
      }
    }));
    // ふた
    keep("lid", 0, 0, () => {
      begin();
      poly([[38, 50], [40, 40], [46, 32], [58, 27], [72, 25], [90, 25], [104, 28], [115, 34], [121, 42], [122, 50]], (x, y) => {
        const u = (x - 80) / 43, v = (y - 50) / 26;
        return tone(GLASS, lum(u * 0.85, v * 0.85) * 0.8 + 0.2, x, y);
      });
      ell(80, 50, 42, 5, (u, v, x, y) => v > 0 ? tone(GLASS, 0.6 - u * 0.25, x, y) : 0);
      tube(bez([47, 44], [50, 33], [60, 30], [72, 29]), 1.2, hex("ffffff"));
      line(108, 37, 113, 43, hex("ffffff"));
      end(OL);
      begin(); poly([[72, 18], [88, 18], [86, 26], [74, 26]], (x, y) => tone(WHITE, 0.75 - (x - 80) / 24, x, y)); ell(80, 18, 9, 3, ball(WHITE)); end(OL);
    });
    // ふたの中の湯気
    for (let i = 0; i < 4; i++) {
      const p = (k * 2 + i / 4) % 1;
      const x = 56 + i * 15 + Math.sin(p * TAU + i) * 3, y = 48 - p * 14, r = 2 + Math.sin(p * Math.PI) * 4;
      ell(x, y, r, r * 0.75, hex("f4fbfd"));
      ell(x + r * 0.7, y + 1, r * 0.55, r * 0.45, hex("f4fbfd"));
    }
    // 水滴
    const drops = [[50, 40], [64, 34], [100, 34], [112, 46], [92, 43]];
    drops.forEach(([x, y], i) => {
      const dy = Math.round(((k + i * 0.2) % 1) * 3);
      ell(x, y + dy, 1.6, 2.2, GLASS[1]);
      px(x - 1, y - 1 + dy, hex("ffffff"));
      if ((f + i * 10) % 48 < 6) spark(x - 1, y - 1 + dy, 3, hex("ffffff"), GLASS[4]);
    });
    // 立ちのぼる湯気
    for (let i = 0; i < 3; i++) {
      const p = (k + i / 3) % 1, side = i % 2 ? 1 : -1;
      const x = 80 + side * (12 + p * 14) + Math.sin(p * 7 + i) * 3, y = 28 - p * 14, r = Math.sin(p * Math.PI) * 6;
      if (r < 1.5) continue;
      begin();
      ell(x, y, r, r * 0.8, (u, v, a, b) => tone(WHITE, 0.82 - v * 0.2 - u * 0.1, a, b));
      ell(x - r * 0.7, y + 2, r * 0.6, r * 0.5, WHITE[5]);
      ell(x + r * 0.6, y - 2, r * 0.55, r * 0.5, WHITE[5]);
      end(WHITE[3]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mini_rice_steamer_hi;
},
function(){
const wooden_marbles_run_hi = (() => {
  // 木製ビー玉からくり坂　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const WOOD = pal("4a2320 653022 844326 a35a2e c0763a da974e eeb96d f9d994");
  const BLUE = pal("142a6e 1d45a3 2668d0 3b93ee 74c3fb c4eeff");
  const GOLD = pal("7a4516 a96a1c d29526 f0bd36 ffe063 fff6b0");
  const OL = hex("2b1318");
  function wood(seed, base) {
    return (x, y) => {
      const g = noise(x * 0.07 + seed, y * 0.55 + noise(x * 0.12, seed) * 2.4);
      return tone(WOOD, base + (g > 0.66 ? -0.16 : g < 0.3 ? 0.11 : 0), x, y);
    };
  }
  // 坂の端点（上面の溝の中心）
  const RAMPS = [[[31, 36], [116, 54]], [[129, 70], [44, 88]], [[31, 104], [112, 121]]];
  function onRamp(i, s) {
    const [a, b] = RAMPS[i];
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - 8];
  }
  function marblePos(f) {
    const hop = (a, b, s, h) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s * s - Math.sin(s * Math.PI) * h];
    if (f < 11) return onRamp(0, Math.pow(f / 11, 1.3));
    if (f < 14) return hop(onRamp(0, 1), onRamp(1, 0.04), (f - 11) / 3, 7);
    if (f < 24) return onRamp(1, 0.04 + 0.96 * Math.pow((f - 14) / 10, 1.3));
    if (f < 27) return hop(onRamp(1, 1), onRamp(2, 0.05), (f - 24) / 3, 7);
    if (f < 37) return onRamp(2, 0.05 + 0.95 * Math.pow((f - 27) / 10, 1.3));
    if (f < 40) return [112 + (f - 36) * 3, 113 + (f - 36) * 3];
    if (f < 46) return [121 - (f - 40) * 1.2, 122 - Math.abs(Math.sin((f - 40) / 6 * Math.PI)) * 6];
    return hop([114, 122], onRamp(0, 0), (f - 45) / 3, 20);
  }
  function art(f, k) {
    keep("frame", 0, 0, () => {
      for (const x of [24, 128]) {
        begin();
        rect(x, 20, 12, 122, (a, b) => wood(x, 0.64 - (a - x) / 24)(b, a));
        line(x + 2, 24, x + 2, 138, WOOD[6]);
        end(OL);
        begin(); ell(x + 5.5, 20, 8, 6, ball(WOOD)); end(OL);
      }
      begin();
      poly([[14, 138], [150, 138], [150, 147], [144, 151], [20, 151], [14, 147]], (x, y) => wood(7, y < 142 ? 0.72 - (x - 14) / 600 : 0.36)(x, y));
      line(17, 138, 147, 138, WOOD[7]);
      end(OL);
      RAMPS.forEach(([a, b], i) => {
        const sl = (b[1] - a[1]) / (b[0] - a[0]);
        const x0 = Math.min(a[0], b[0]) - 6, x1 = Math.max(a[0], b[0]) + 6;
        const Y = x => a[1] + (x - a[0]) * sl;
        begin();
        poly([[x0, Y(x0) - 4], [x1, Y(x1) - 4], [x1, Y(x1) + 9], [x0, Y(x0) + 9]], (x, y) => {
          const d = y - Y(x);
          const along = wood(i * 5 + 1, d < -2 ? 0.86 : d < 1 ? 0.24 : d < 2.2 ? 0.92 : d > 6.5 ? 0.34 : 0.62);
          return along(x, y - (x - a[0]) * sl);
        });
        end(OL);
        // 継ぎ目の木ねじ
        for (const x of [x0 + 8, x1 - 8]) { ell(x, Y(x) + 5, 2, 2, WOOD[1]); px(x - 1, Y(x) + 4, WOOD[6]); }
      });
      // 鈴の支え
      begin(); tube([[140, 92], [140, 100], [134, 103]], 2, ball(WOOD)); end(OL);
    });
    // 鈴
    const hit = f >= 39 ? f - 39 : -1;
    const swing = hit >= 0 ? Math.round(Math.sin(hit * 1.5) * (9 - hit) * 0.55) : 0;
    begin();
    line(134, 104, 134 + swing, 112, GOLD[1], 2);
    poly([[131 + swing, 111], [139 + swing, 111], [142 + swing, 118], [143 + swing, 126], [146 + swing, 130], [124 + swing, 130], [127 + swing, 126], [128 + swing, 118]],
      (x, y) => tone(GOLD, 0.62 - (x - 135 - swing) / 20 + (Math.abs(x - 130 - swing) < 1.5 ? 0.3 : 0), x, y));
    line(125 + swing, 129, 145 + swing, 129, GOLD[1]);
    ell(135 - swing, 133, 3, 3, ball(GOLD));
    end(OL);
    // 玉
    const p = marblePos(f);
    begin();
    ell(p[0], p[1], 8, 8, ball(BLUE));
    const spin = f * 0.9 * (f >= 14 && f < 24 ? -1 : 1);
    tube(bez([p[0] + Math.cos(spin) * 5, p[1] + Math.sin(spin) * 5], [p[0] + 2, p[1] - 2], [p[0] - 2, p[1] + 2], [p[0] - Math.cos(spin) * 5, p[1] - Math.sin(spin) * 5], 8), 0.8, BLUE[4]);
    rect(Math.round(p[0]) - 4, Math.round(p[1]) - 5, 3, 2, hex("ffffff"));
    px(p[0] - 5, p[1] - 3, hex("ffffff"));
    end(hex("0e1440"));
    if (hit >= 0) {
      const s = hit < 3 ? 4 + hit * 2 : 10 - hit;
      spark(146, 108, Math.min(7, Math.max(0, s)), hex("ffffff"), GOLD[3]);
      spark(116, 112, Math.min(5, Math.max(0, s - 2)), hex("ffffff"), GOLD[3]);
      if (hit < 7) for (const d of [-1, 1]) for (let r = 0; r < 2; r++) {
        const R = 14 + hit + r * 5;
        for (let a = -0.45; a <= 0.45; a += 0.07) px(135 + d * Math.cos(a) * R, 120 + Math.sin(a) * R, GOLD[r ? 2 : 3]);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marbles_run_hi;
},
function(){
const brass_ruler_bookmark_hi = (() => {
  // 真鍮の定規しおり　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  const P = 48;

  const BRASS = pal("5c3112 82491a ab6a20 cf8e2a e9b23a f8d356 ffe98a fff8c8");
  const RED = pal("5e1024 8a1830 b82438 e03c45 f8665c ffa08c");
  const OL = hex("33170f");
  const O = [33, 137], AX = [0.632, -0.775], SD = [0.775, 0.632], LEN = 140, W = 17;
  const at = (s, w) => [O[0] + AX[0] * s + SD[0] * w, O[1] + AX[1] * s + SD[1] * w];
  const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001"];
  function art(f, k) {
    const T = k * TAU;
    begin();
    poly([at(0, -W + 3), at(3, -W), at(LEN - 6, -W), at(LEN, -W + 6), at(LEN, W - 6), at(LEN - 6, W), at(3, W), at(0, W - 3)], (x, y) => {
      const s = (x - O[0]) * AX[0] + (y - O[1]) * AX[1], w = (x - O[0]) * SD[0] + (y - O[1]) * SD[1];
      const hair = noise(w * 1.3, s * 0.06);
      let t = 0.6 - w / 75 + Math.sin(s * 0.045 + 1) * 0.1 + (hair - 0.5) * 0.22;
      if (w < -W + 2.2) t = 0.95;
      else if (w < -W + 4) t -= 0.16;
      if (w > W - 2.5) t = 0.2;
      else if (w > W - 4) t = 0.82;
      const glint = s - w * 0.7 - (k * 230 - 45);
      if (glint > 0 && glint < 9) t += 0.3;
      if (glint > 13 && glint < 16) t += 0.22;
      return tone(BRASS, t, x, y);
    });
    // 目盛りと数字
    for (let i = 0, s = 7; s <= LEN - 26; s += 3.6, i++) {
      const l = i % 10 === 0 ? 13 : i % 5 === 0 ? 10 : 6;
      const a = at(s, -W + 3), b = at(s, -W + 3 + l);
      line(a[0], a[1], b[0], b[1], BRASS[0]);
      line(a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, BRASS[6]);
    }
    for (let n = 0; n < 6; n++) {
      const p = at(8 + n * 18, 7);
      const d = DIG[n];
      for (let i = 0; i < 15; i++) if (d[i] === "1") {
        const x = Math.round(p[0]) - 1 + (i % 3), y = Math.round(p[1]) - 2 + ((i / 3) | 0);
        px(x, y, BRASS[0]);
      }
    }
    // 端の透かし模様と紐穴
    const leaf = at(LEN - 22, 2);
    for (let a = 0; a < 4; a++) { const c = Math.cos(a * 1.571 + 0.89), s = Math.sin(a * 1.571 + 0.89); line(leaf[0], leaf[1], leaf[0] + c * 5, leaf[1] + s * 5, BRASS[1]); ell(leaf[0] + c * 5, leaf[1] + s * 5, 1.4, 1.4, BRASS[1]); }
    const hole = at(LEN - 9, 0);
    ell(hole[0], hole[1], 5.5, 5.5, BRASS[6]);
    ell(hole[0], hole[1], 4, 4, OL);
    end(OL);
    // 紐と房飾り
    const sw = Math.sin(T) * 7;
    const knot = [136 + sw * 0.45, 62 + Math.cos(T * 2) * 1.2];
    begin();
    tube(bez([hole[0], hole[1]], [hole[0] + 6, hole[1] - 14], [144, 22], [knot[0], knot[1]], 24), 1.6, (u, v, x, y, s) => (Math.floor(s * 40) % 2 ? RED[3] : RED[2]));
    end(OL);
    for (let i = 0; i < 9; i++) {
      const q = i - 4, ex = knot[0] + q * 3.2 + sw * 0.9 + Math.sin(T * 2 + i) * 1.3;
      const ey = knot[1] + 46 - Math.abs(q) * 1.6 + (i % 2) * 3;
      begin();
      tube(bez([knot[0] + q * 0.5, knot[1] + 10], [knot[0] + q * 2.2, knot[1] + 22], [ex - sw * 0.35, ey - 14], [ex, ey], 12), 1.7,
        (u, v, x, y, s) => tone(RED, 0.62 - u * 0.4 - q * 0.05 - (s > 0.85 ? 0.15 : 0), x, y));
      end(i % 2 ? RED[0] : OL);
    }
    begin();
    ell(knot[0], knot[1] + 4, 6, 7, ball(RED));
    end(OL);
    begin();
    rect(Math.round(knot[0]) - 6, Math.round(knot[1]) + 8, 13, 5, (x, y) => tone(BRASS, 0.7 - (x - knot[0]) / 18 + (y === Math.round(knot[1]) + 10 ? -0.35 : 0), x, y));
    end(OL);
    if (f % 24 < 10) { const g = at(100, -W + 1); spark(g[0], g[1], Math.round(Math.sin((f % 24) / 10 * Math.PI) * 7), BRASS[7], hex("ffffff")); }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_ruler_bookmark_hi;
},
function(){
const bentwood_coat_stand_hi = (() => {
  // 曲げ木のコート掛け柱　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const WOOD = pal("2b1217 44201c 602d20 7e3e25 9d552e bc733d da9a58 f4c886");
  const OL = hex("1c0a12");
  function woodT(seed, x, y, k) {
    return (noise(k * 30 + seed, (x - y) * 0.35) - 0.5) * 0.28;
  }
  function bent(path, rad, dim, shine) {
    begin();
    tube(path, rad, (u, v, x, y, k) => {
      let t = lum(u, v) * 0.92 + dim + woodT(path[0][0], x, y, k);
      const q = u * 0.6 + v * 0.7;
      if (q < -0.3 && q > -0.62 && Math.abs(k - shine) < 0.14) t = 1;
      return tone(WOOD, t, x, y);
    });
    end(OL);
  }
  // 一周分のコマは一度描いたら使い回す
  function art(f, k) { keep("frame" + f, 0, 0, () => paint(f, k)); }
  function paint(f, k) {
    const T = k * TAU, gl = k * 1.6 - 0.3;
    const sw = Math.round(Math.sin(T) * 2.4);
    const tip = (x, y, r) => { begin(); ell(x, y, r, r, ball(WOOD)); px(x - 2, y - 3, WOOD[7]); px(x - 3, y - 2, WOOD[7]); end(OL); };
    // 奥の脚とフック
    bent(bez([81, 112], [82, 122], [88, 130], [96, 138]), 2.6, -0.2, gl);
    tip(96, 138, 3);
    for (const s of [-1, 1]) {
      bent(bez([81, 40], [81 + s * 8, 30], [81 + s * 18 + sw, 16], [81 + s * 24 + sw, 26]), 2.6, -0.18, gl);
      tip(81 + s * 24 + sw, 27, 4);
    }
    // 支柱
    bent([[81, 24], [81, 75], [81, 128]], 5.2, 0, gl);
    // 手前の脚（曲げ木）
    for (const s of [-1, 1]) {
      bent(bez([81 + s * 2, 92], [81 + s * 2, 122], [81 + s * 24, 116], [81 + s * 38, 148], 24), r => 4.6 - r * 0.8, s < 0 ? 0.04 : -0.06, gl);
      tip(81 + s * 39, 148, 4.5);
    }
    bent(bez([81, 106], [80, 126], [78, 134], [74, 150]), 3.6, 0.04, gl);
    tip(74, 150, 4.5);
    // 補強の輪
    keep("hoop", 0, 0, () => {
      const hoop = [];
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; hoop.push([81 + Math.cos(a) * 21, 122 + Math.sin(a) * 7]); }
      bent(hoop.slice(0, 21), 2.6, 0.05, -1);
    });
    // 手前のフック
    for (const s of [-1, 1]) {
      const e = sw * 1.2;
      bent(bez([81 + s * 3, 62], [81 + s * 24, 56], [81 + s * 48 + e, 20], [81 + s * 52 + e, 46], 24), r => 4.4 - r, s < 0 ? 0.05 : -0.04, gl);
      tip(81 + s * 52 + e, 48, 6);
      bent(bez([81 + s * 3, 66], [81 + s * 14, 72], [81 + s * 30 + e, 76], [81 + s * 32 + e, 58]), 2.8, -0.04, gl);
      tip(81 + s * 32 + e, 57, 4);
    }
    // 中央の継ぎ輪と頂部の玉
    keep("boss", 0, 0, () => {
      for (const [y, w] of [[40, 8], [63, 10], [95, 9]]) {
        begin();
        tube([[81 - w + 3, y], [81 + w - 3, y]], 4, (u, v, x, yy) => tone(WOOD, lum((x - 81) / (w + 1), v * 0.8), x, yy));
        line(81 - w + 2, y + 1, 81 + w - 2, y + 1, WOOD[1]);
        end(OL);
      }
      begin(); ell(81, 19, 8, 8, ball(WOOD)); ell(81, 28, 6, 2.5, ball(WOOD)); px(78, 15, hex("ffe9bd")); px(79, 14, hex("ffe9bd")); end(OL);
    });
    if (f > 4 && f < 12) spark(78, 15, Math.round(Math.sin((f - 4) / 8 * Math.PI) * 6), hex("fff8dc"), hex("ffcf7a"));
    if (f > 15 && f < 22) spark(29 + sw, 45, Math.round(Math.sin((f - 15) / 7 * Math.PI) * 5), hex("fff8dc"), hex("ffcf7a"));
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bentwood_coat_stand_hi;
},
function(){
const galvanometer_dial_hi = (() => {
  // 検流計の揺れる針盤　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const BRASS = pal("5a3514 80501a a97022 cd9430 e6b844 f6d866 ffee9e fffbd8");
  const DIAL = pal("b9a98c d6c8a8 ebe0c2 f7efd8 fffaeb");
  const BASE = pal("150f1c 241b2c 372a3d 4f3d52 6c566a 8e7688");
  const OL = hex("1f1016");
  function art(f, k) {
    const T = k * TAU, cx = 82, cy = 71;
    keep("body", 0, 0, () => {
      begin();
      poly([[30, 122], [134, 122], [142, 132], [142, 147], [136, 151], [28, 151], [22, 147], [22, 132]], (x, y) => {
        const u = (x - 82) / 60;
        if (y < 133) return tone(BASE, 0.78 - u * 0.2 + (y === 132 ? 0.2 : 0), x, y);
        return tone(BASE, 0.42 - u * 0.25 + (noise(x * 0.3, y * 2) - 0.5) * 0.15, x, y);
      });
      line(24, 133, 140, 133, BASE[5]);
      end(OL);
      for (const s of [-1, 1]) {
        begin();
        poly([[cx + s * 20, 112], [cx + s * 36, 108], [cx + s * 44, 126], [cx + s * 24, 126]], (x, y) => tone(BRASS, 0.55 - (x - cx) / 120, x, y));
        end(OL);
      }
      begin();
      ell(cx, cy, 58, 58, (u, v, x, y) => {
        const r = Math.sqrt(u * u + v * v), d = -(u * 0.64 + v * 0.77) / (r || 1);
        if (r > 0.93) return tone(BRASS, 0.45 + d * 0.4, x, y);
        if (r > 0.86) return tone(BRASS, 0.68 + d * 0.32 + (noise(Math.atan2(v, u) * 30, r * 5) - 0.5) * 0.2, x, y);
        if (r > 0.83) return tone(BRASS, 0.2 - d * 0.1, x, y);
        return tone(BRASS, 0.5 - d * 0.45, x, y);
      });
      end(OL);
      begin();
      ell(cx, cy, 45, 45, (u, v, x, y) => tone(DIAL, 0.95 - (u * u + v * v) * 0.35 - (v < -0.7 ? 0.2 : 0) + (noise(x * 0.8, y * 0.8) - 0.5) * 0.08, x, y));
      end(BRASS[0]);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.52, x = cx + Math.cos(a) * 52, y = cy + Math.sin(a) * 52;
        ell(x, y, 2.6, 2.6, ball(BRASS)); line(x - 1, y + 1, x + 1, y - 1, BRASS[0]);
      }
      // 目盛り
      const py = 90;
      for (let i = -20; i <= 20; i++) {
        const a = i / 20 * 0.86 - Math.PI / 2, r0 = i % 10 === 0 ? 43 : i % 5 === 0 ? 46 : 48;
        line(cx + Math.cos(a) * r0, py + Math.sin(a) * r0, cx + Math.cos(a) * 52, py + Math.sin(a) * 52, i % 5 ? BASE[4] : BASE[1]);
      }
      for (let a = -0.86; a <= 0.86; a += 0.012) px(cx + Math.sin(a) * 52, py - Math.cos(a) * 52, BASE[1]);
      // 左右の − ＋ と G の字
      rect(52, 76, 8, 2, BASE[2]);
      rect(104, 76, 8, 2, BASE[2]); rect(107, 73, 2, 8, BASE[2]);
      const G = ["01110", "10001", "10000", "10111", "10001", "10001", "01110"];
      G.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === "1") rect(cx - 5 + i * 2, 99 + j * 2, 2, 2, BASE[2]); });
      // 端子
      for (const [x, c] of [[40, pal("5e1024 9c2032 d63a40 ff7a68 ffc0b0")], [124, pal("150f1c 2c2438 4a3e58 776a86 b4a8c0")]]) {
        begin(); rect(x - 6, 140, 13, 5, (a, b) => tone(BRASS, 0.7 - (a - x) / 20, a, b)); end(OL);
        begin(); ell(x, 137, 7, 5, ball(c)); px(x - 3, 135, hex("ffffff")); end(OL);
      }
      begin(); rect(68, 138, 29, 8, (x, y) => tone(BRASS, 0.75 - (x - 68) / 70, x, y)); for (let i = 0; i < 6; i++) rect(71 + i * 4, 141, 2, 2, BRASS[0]); end(OL);
    });
    // 指針
    const env = Math.sin(T) * 0.62 + Math.sin(T * 3 + 0.7) * 0.14;
    const a = env + (f % 3 === 0 ? 0.035 : f % 3 === 1 ? -0.025 : 0);
    const sx = Math.sin(a), sy = -Math.cos(a), py = 90;
    line(cx + 2 + sx * 4, py + 3 + sy * 4, cx + 2 + sx * 49, py + 3 + sy * 49, DIAL[0]);
    begin();
    poly([[cx - sy * 2, py + sx * 2], [cx + sx * 50, py + sy * 50], [cx + sy * 2, py - sx * 2]], hex("d8283a"));
    line(cx, py, cx + sx * 48, py + sy * 48, hex("ff5a50"));
    line(cx, py, cx - sx * 10, py - sy * 10, BASE[1], 2);
    end(hex("7a1024"));
    begin(); ell(cx, py, 6, 6, ball(BRASS)); ell(cx, py, 2, 2, BRASS[0]); end(OL);
    // ガラスの反射
    for (let an = 3.5; an <= 4.4; an += 0.015) { px(cx + Math.cos(an) * 40, cy + Math.sin(an) * 40, hex("ffffff")); if (an > 3.65 && an < 4.2) px(cx + Math.cos(an) * 39, cy + Math.sin(an) * 39, hex("ffffff")); }
    for (let an = 0.5; an <= 0.9; an += 0.02) px(cx + Math.cos(an) * 40, cy + Math.sin(an) * 40, hex("ffffff"));
    if (Math.abs(env) > 0.55) spark(cx + sx * 55, py + sy * 55, 3, hex("ffffff"), hex("ffd34a"));
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return galvanometer_dial_hi;
},
function(){
const pocket_synthesizer_hi = (() => {
  // 小型ポケットシンセ機器　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const BODY = pal("0d0b16 191627 26223a 363050 4b4368 696088 9288ae c6bedb");
  const KEY = pal("77789a a4a7c2 cdd0e0 eceef5 ffffff");
  const RED = pal("540c22 85132c b92036 e63a40 ff6e5c ffb6a0");
  const SCR = pal("04201d 0a3c34 126b52 21a772 4fe398 c8ffdc");
  const OL = hex("07050d");
  function art(f, k) {
    keep("body", 0, 0, () => {
      begin();
      poly([[18, 44], [146, 44], [152, 50], [152, 118], [146, 126], [18, 126], [12, 118], [12, 50]], (x, y) => {
        let t = 0.46 - (x - 82) / 400 - (y - 80) / 260 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.08;
        if (y < 47) t = 0.85; else if (y > 116) t = 0.16; else if (y > 114) t = 0.68;
        if (x < 15 && y < 116) t = 0.66;
        return tone(BODY, t, x, y);
      });
      end(OL);
      // 側面の端子
      for (const x of [30, 46, 122]) { begin(); rect(x, 39, 10, 4, (a, b) => tone(BODY, 0.75 - (a - x) / 20, a, b)); end(OL); }
      // 液晶の枠
      rect(92, 49, 51, 29, BODY[0]);
      rect(94, 51, 47, 25, SCR[0]);
      for (let x = 98; x < 141; x += 8) for (let y = 52; y < 76; y += 1) px(x, y, SCR[1]);
      rect(94, 63, 47, 1, SCR[1]);
      line(93, 78, 143, 78, BODY[5]);
      // 鍵盤の溝と白鍵
      rect(19, 84, 126, 30, BODY[0]);
      // スピーカー穴
      for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { const x = 20 + i * 4 + j * 2, y = 74 + j * 4; rect(x, y, 2, 2, BODY[0]); px(x + 1, y + 2, BODY[5]); }
      line(70, 76, 86, 76, BODY[6]); line(70, 79, 80, 79, BODY[5]);
    });
    const step = Math.floor(f / 6) % 8;
    const hit = [0, 4, 7, 4, 2, 9, 5, 11][step];
    for (let i = 0; i < 14; i++) {
      const x = 20 + i * 9, on = i === hit, d = on ? 2 : 0;
      rect(x, 85 + d, 8, 28 - d, (a, b) => on
        ? tone(SCR, a === x ? 1 : 0.78 - (b - 85) / 130, a, b)
        : tone(KEY, a === x ? 0.99 : a === x + 7 ? 0.32 : b > 108 ? 0.45 : 0.86 - (b - 85) / 200, a, b));
      rect(x + 1, 111, 6, 1, on ? SCR[2] : KEY[0]);
    }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach(i => {
      const x = 26 + i * 9;
      rect(x, 85, 6, 17, BODY[0]);
      rect(x + 1, 85, 4, 15, BODY[2]);
      rect(x + 1, 85, 1, 14, BODY[5]);
      rect(x + 1, 98, 4, 2, BODY[4]);
    });
    // 赤いノブ
    [30, 52, 74].forEach((x, i) => {
      const a = -Math.PI / 2 + Math.sin(k * TAU + i * 2.1) * 1.9;
      for (let t = 0; t < 7; t++) { const g = -Math.PI * 1.25 + t * Math.PI * 0.25; px(x + Math.cos(g) * 12, 59 + Math.sin(g) * 12, BODY[6]); }
      begin(); ell(x, 61, 9, 9, ball(BODY)); end(OL);
      begin(); ell(x, 59, 8, 8, ball(RED)); ell(x, 59, 5, 5, (u, v, a2, b2) => tone(RED, 0.62 + (u + v) * 0.2, a2, b2)); end(RED[0]);
      line(x + Math.cos(a) * 2, 59 + Math.sin(a) * 2, x + Math.cos(a) * 7, 59 + Math.sin(a) * 7, KEY[4], 2);
      px(x - 4, 54, RED[5]); px(x - 3, 53, RED[5]);
    });
    // 波形
    const amp = 5 + 5 * Math.abs(Math.sin(k * TAU * 4));
    let prev = 63;
    for (let x = 95; x <= 139; x++) {
      const env = Math.sin((x - 95) / 44 * Math.PI);
      const y = 63 + Math.round((Math.sin((x - 95) * 0.34 - k * TAU * 4) + 0.4 * Math.sin((x - 95) * 0.9 + k * TAU * 6)) * amp * env * 0.75);
      for (let q = Math.min(prev, y); q <= Math.max(prev, y); q++) { px(x, q, SCR[4]); }
      px(x, y + 1, SCR[2]);
      prev = y;
    }
    rect(96, 53, 2 + step * 2, 2, SCR[3]);
    // 中央のリズムランプ
    for (let i = 0; i < 4; i++) {
      const on = i === step % 4;
      rect(96 + i * 11, 80, 7, 3, on ? hex(i === 0 ? "ff6e5c" : "ffd95a") : BODY[1]);
      if (on) { rect(97 + i * 11, 80, 3, 1, hex("ffffff")); }
    }
    if (f % 24 < 8) spark(20, 47, Math.round(Math.sin(f % 24 / 8 * Math.PI) * 4), KEY[4], BODY[7]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pocket_synthesizer_hi;
},
function(){
const water_level_bell_hi = (() => {
  // 水位警報の回転灯柱　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const YEL = pal("7a4a0c a9700e d69c12 f6c71e ffe24a fff39a");
  const BLK = pal("0e0c16 1c1a2a 2e2b42 454260 66648a");
  const RED = pal("4d0719 7e0e22 b51a2a e22e32 ff5c46 ffa47c ffe2c4");
  const MET = pal("333b54 505b76 76849c a3b1c2 ccd8e0 f0f6f8");
  const STONE = pal("3a3440 554e5a 746d74 968e8e b8b0a8 d8d0c0");
  const WAT = pal("12386a 1a5a94 2586ba 4cb6d6 9ce4ee e8fdff");
  const OL = hex("150e18");
  function art(f, k) {
    const T = k * TAU;
    // 回転する閃光（奥側）
    const beam = (dir, len, wide) => {
      if (len < 8) return;
      const x = 80 + dir * 16;
      poly([[x, 31], [80 + dir * len, 31 - wide], [80 + dir * len, 31 + wide]], (a, b) => {
        const d = Math.abs(a - x) / Math.max(1, len - 16), c = Math.abs(b - 31) / (wide * d + 1);
        if ((a + b) % 2 === 0 && d > 0.62) return 0;
        if (d > 0.82 && (a % 2 || b % 2)) return 0;
        return c < 0.3 ? RED[5] : c < 0.68 ? RED[4] : RED[3];
      });
    };
    const c = Math.cos(T);
    if (Math.abs(c) > 0.2) {
      beam(1, 18 + Math.abs(c) * 52, 5 + 10 * Math.abs(c));
      beam(-1, 18 + Math.abs(c) * 52, 5 + 10 * Math.abs(c));
    }
    keep("pole", 0, 0, () => {
      begin();
      rect(71, 42, 18, 92, (x, y) => {
        const stripe = Math.floor((y + (x - 71) * 0.7) / 10) % 2;
        const s = 0.7 - (x - 71) / 26 + (x === 73 || x === 74 ? 0.3 : 0);
        return tone(stripe ? BLK : YEL, s, x, y);
      });
      end(OL);
      // 水位目盛り板
      begin(); rect(98, 62, 14, 66, (x, y) => tone(MET, 0.96 - (x - 98) / 34, x, y)); end(OL);
      for (let y = 66, i = 0; y < 126; y += 4, i++) rect(98, y, i % 3 ? 5 : 9, 1, i < 5 ? RED[3] : BLK[2]);
      begin(); rect(88, 72, 10, 4, MET[1]); rect(88, 112, 10, 4, MET[1]); end(OL);
      // 制御箱
      begin(); rect(50, 66, 22, 30, (x, y) => tone(MET, 0.68 - (x - 50) / 50 - (y > 92 ? 0.2 : 0) + (y < 69 ? 0.25 : 0), x, y)); end(OL);
      for (let y = 80; y < 92; y += 4) rect(54, y, 13, 2, MET[1]);
      for (const [x, y] of [[52, 68], [69, 68], [52, 93], [69, 93]]) { px(x, y, BLK[1]); px(x, y - 1, MET[5]); }
      // 台座
      begin();
      poly([[64, 126], [96, 126], [100, 140], [60, 140]], (x, y) => tone(STONE, 0.66 - (x - 80) / 60 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.35, x, y));
      ell(80, 126, 16, 3, ball(STONE));
      end(OL);
      // 灯の座金
      begin(); rect(64, 40, 32, 7, (x, y) => tone(MET, 0.8 - (x - 64) / 45 - (y > 44 ? 0.25 : 0), x, y)); end(OL);
    });
    // 水位警報灯
    begin();
    poly([[67, 40], [67, 27], [70, 21], [75, 18], [85, 18], [90, 21], [93, 27], [93, 40]], (x, y) => {
      const u = (x - 80) / 13;
      const ref = Math.abs(u - Math.sin(T)) < 0.35 && Math.cos(T) > -0.3;
      let t = 0.55 - u * 0.25 - Math.pow(Math.abs(u), 3) * 0.3 + (ref ? 0.4 : 0) + (x % 5 === 0 ? -0.1 : 0);
      if (y < 23) t += 0.08;
      return tone(RED, t, x, y);
    });
    line(71, 25, 71, 34, RED[6]);
    end(OL);
    begin(); rect(74, 14, 13, 4, (x, y) => tone(MET, 0.85 - (x - 74) / 18, x, y)); ell(80, 13, 3, 3, ball(MET)); end(OL);
    if (c <= 0.2 && Math.sin(T) > 0) spark(80, 30, 9, hex("ffffff"), RED[5]);
    // 川面
    begin();
    poly([[14, 140], [30, 136], [130, 136], [150, 140], [150, 148], [140, 152], [24, 152], [14, 148]], (x, y) => {
      const w = Math.sin(x * 0.18 + y * 0.9 - T * 2) + Math.sin(x * 0.07 - y * 0.4 + T);
      return tone(WAT, 0.52 - (y - 144) / 30 + (w > 1.25 ? 0.45 : w > 0.8 ? 0.2 : w < -1.1 ? -0.22 : 0), x, y);
    });
    end(WAT[0]);
    keep("rocks", 0, 0, () => {
      for (const [x, y, rx, ry] of [[58, 140, 11, 7], [102, 141, 13, 7], [80, 142, 20, 6], [33, 143, 8, 5], [128, 143, 9, 5]]) {
        begin();
        ell(x, y, rx, ry, (u, v, a, b) => tone(STONE, lum(u, v) * 0.85 + (noise(a * 0.45, b * 0.45) - 0.5) * 0.35, a, b));
        end(OL);
      }
    });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 17 + Math.round(Math.sin(T + i * 2) * 3); rect(x, 149 - (i % 3), 4, 1, WAT[4]); }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return water_level_bell_hi;
},
function(){
const misty_bamboo_bridge_hi = (() => {
  // 朝霧の竹橋と渓流　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const SKY = pal("9cc4c2 b6d6cc cde5d6 e0f0df eef8e8 fbfdf2");
  const FAR = pal("7fae9c 97c2a8 b0d3b6");
  const CUL = pal("14402e 1f5c36 2f7b3e 4a9c45 72bb4e a6d666 d8ee8c");
  const LOG = pal("4a2c22 6e4228 935c2e b77d36 d8a44a f0c96a fbe59a");
  const WAT = pal("0f3a68 165689 1f78a8 36a0c2 6fcbd8 b9ecea f2fffc");
  const ROCK = pal("232b34 38444a 526060 71807a 96a294");
  const OL = hex("10261f");
  const inside = (x, y) => {
    const dx = Math.max(0, 28 - x, x - 136), dy = Math.max(0, 30 - y, y - 134);
    return dx * dx + dy * dy <= 196;
  };
  const clip = (x, y, c) => { if (inside(x, y)) px(x, y, c); };
  function leafShape(x, y, a, len, c, hi) {
    const ux = Math.cos(a), uy = Math.sin(a);
    for (let i = 0; i <= len; i++) {
      const w = Math.round(Math.sin(i / len * Math.PI) * 2.4);
      for (let j = -w; j <= w; j++) clip(x + ux * i - uy * j * 0.8, y + uy * i + ux * j * 0.8, j < 0 ? hi : c);
    }
  }
  function culm(x0, w, lean, seed) {
    for (let y = 16; y < 130; y++) {
      const cx = x0 + lean * (y - 70) / 60;
      const node = (y + seed) % 24;
      for (let i = -w; i <= w; i++) {
        let t = 0.58 - i / (w * 2.4) + (i === -w + 2 ? 0.26 : 0);
        if (Math.abs(i) === w) t = i < 0 ? 0.28 : 0.04;
        if (node === 0) t = 0.95; else if (node === 1) t = 0.05; else if (node === 2) t -= 0.2;
        clip(cx + i, y, tone(CUL, t, Math.round(cx) + i, y));
      }
      if (node < 2) { clip(cx - w - 1, y, CUL[1]); clip(cx + w + 1, y, CUL[1]); }
    }
  }
  function art(f, k) {
    const T = k * TAU;
    keep("sky", 0, 0, () => {
      for (let y = 16; y <= 148; y++) for (let x = 14; x <= 150; x++) {
        if (!inside(x, y)) continue;
        const hill = 82 + Math.sin(x * 0.05) * 9 + noise(x * 0.12, 3) * 9;
        let c = tone(SKY, 1 - (y - 16) / 80, x, y);
        if (y > hill) c = tone(SKY, 0.18 + noise(x * 0.09, y * 0.09) * 0.3, x, y);
        px(x, y, c);
      }
      // 遠くの竹
      for (const [x0, w] of [[48, 2], [62, 1], [99, 2], [111, 1], [74, 1], [90, 1]]) {
        for (let y = 18; y < 108; y++) for (let i = -w; i <= w; i++) clip(x0 + i + Math.sin(y * 0.02 + x0) * 2, y, FAR[(y + x0) % 19 < 2 ? 0 : y > 84 ? 2 : 1]);
        for (let j = 0; j < 5; j++) leafShape(x0, 26 + j * 15, (j % 2 ? 0.5 : 2.6), 9, FAR[1], FAR[2]);
      }
      culm(28, 5, 2, 3); culm(136, 6, -2, 11); culm(42, 3, -3, 17); culm(122, 3, 4, 7);
    });
    // 朝もや
    for (let b = 0; b < 3; b++) {
      const y0 = 58 + b * 16, shift = Math.sin(T + b * 2) * 8;
      for (let y = -4; y <= 4; y++) for (let x = 46; x <= 118; x++) {
        const d = Math.pow((x - 82 - shift) / 36, 2) + Math.pow(y / 4.2, 2);
        if (d < 1 && (d < 0.45 || (x + y) % 2 === 0)) clip(x, y0 + y, d < 0.3 ? SKY[5] : SKY[4]);
      }
    }
    // 渓流
    for (let y = 104; y <= 148; y++) for (let x = 14; x <= 150; x++) {
      if (!inside(x, y)) continue;
      const depth = (y - 104) / 44;
      const w = Math.sin((x - 82) * 0.11 / (0.5 + depth) + y * 0.75 - T * 2) + Math.sin(x * 0.047 + y * 0.31 + T) * 0.9;
      let t = 0.62 - depth * 0.45 + (w > 1.45 ? 0.45 : w > 1 ? 0.22 : w < -1.2 ? -0.2 : 0);
      if (y < 107) t = 0.85;
      px(x, y, tone(WAT, t, x, y));
    }
    keep("bank", 0, 0, () => {
      for (const [x, y, rx, ry] of [[24, 108, 16, 10], [142, 110, 16, 11], [34, 140, 14, 8], [128, 142, 17, 8]]) {
        for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
          const u = i / rx, v = j / ry;
          if (u * u + v * v <= 1) clip(x + i, y + j, v < -0.55 + noise((x + i) * 0.2, 5) * 0.3 ? tone(CUL, 0.62 - u * 0.2 + (noise((x + i) * 0.7, (y + j) * 0.7) - 0.5) * 0.5, x + i, y + j) : tone(ROCK, lum(u, v) + (noise((x + i) * 0.35, (y + j) * 0.35) - 0.5) * 0.4, x + i, y + j));
        }
      }
      // 丸木の太鼓橋
      const arc = x => 112 - Math.sin((x - 26) / 112 * Math.PI) * 24;
      for (let x = 34; x <= 130; x += 24) {
        begin(); tube([[x, arc(x) - 2], [x, arc(x) - 17]], 1.8, (u, v, a, b) => tone(LOG, 0.55 - u * 0.4, a, b)); end(OL);
      }
      const rail = [], deck = [], under = [];
      for (let x = 26; x <= 138; x += 7) { rail.push([x, arc(x) - 17]); deck.push([x, arc(x)]); under.push([x, arc(x) + 7]); }
      begin(); tube(under, 3, (u, v, a, b) => tone(LOG, lum(u, v) * 0.6, a, b)); end(OL);
      begin(); tube(deck, 4.6, (u, v, a, b, s) => tone(LOG, lum(u, v) + ((s * 100) % 7 < 1 ? -0.35 : 0) + (noise(s * 60, v * 3) - 0.5) * 0.25, a, b)); end(OL);
      begin(); tube(rail, 2.2, (u, v, a, b, s) => (s * 112) % 16 < 2 ? LOG[1] : tone(LOG, lum(u, v), a, b)); end(OL);
    });
    // 水面に映る橋と白い泡
    for (let x = 40; x <= 124; x++) if ((x + f) % 8 < 4) clip(x, 122 + Math.round(Math.sin(x * 0.2 + T) * 1.2), WAT[1]);
    for (let i = 0; i < 9; i++) {
      const p = (k + i * 0.37) % 1, x = 30 + p * 104, y = 126 + (i * 7) % 18 + Math.sin(p * TAU * 2 + i) * 1.5;
      for (let j = 0; j < 4; j++) clip(x + j, y, WAT[6]);
      clip(x + 1, y + 1, WAT[5]);
    }
    // 揺れる竹の葉
    const clusters = [[30, 34, 1], [33, 66, 1], [132, 30, -1], [129, 58, -1], [46, 24, 1], [118, 22, -1], [134, 84, -1]];
    clusters.forEach(([x, y, s], i) => {
      const sw = Math.sin(T + i * 1.3) * 0.13;
      for (const [da, len] of [[-0.45, 15], [0.15, 19], [0.75, 14]]) {
        const a = (s > 0 ? da + 0.15 : Math.PI - da - 0.15) + sw * (1 + da);
        leafShape(x + 1, y + 2, a, len, CUL[1], CUL[1]);
        leafShape(x, y, a, len, CUL[3], CUL[5]);
      }
    });
    // 落ちる笹の葉
    const q = k;
    leafShape(56 + Math.sin(q * TAU) * 9 + q * 20, 24 + q * 92, 0.6 + Math.sin(q * TAU * 2) * 0.9, 7, CUL[2], CUL[5]);
    // 丸い縁
    for (let y = 15; y <= 149; y++) for (let x = 13; x <= 151; x++) {
      if (!inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) px(x, y, OL);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return misty_bamboo_bridge_hi;
}
]);

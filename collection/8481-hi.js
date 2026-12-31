window.pixelBatch("8481-hi",[
function(){
const glass_pickle_press_jar_hi = (() => {
  // ねじで浅漬けを押すガラスの漬物重石器　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const GREEN = R("0e3a22 1a6434 2a9644 4cc454 86e474 d0ffba");
  const GLASS = R("5e8aa8 86b4cc acd6e6 cfeef6 eafcff");
  const BRINE = R("5c9484 7cb89c 9cd4ae bce8c0 daf6d4");
  const CUKE = R("0c3418 175a26 2a7e30 4aa43c 80c850");
  const PULP = R("7ab050 a4d068 c8e88c e6f8b4 f8ffdc");
  const CARROT = R("7a2606 b4440a e8680e ff8c1c ffb448 ffd880");
  const bumps = (x, y) => (hash(x, y) > 0.84 ? 0.24 : hash(x, y) < 0.1 ? -0.18 : 0);

  function slice(x, y, r, tilt) {
    part(() => ell(x, y, r, r * 0.86, CUKE, tilt, bumps));
    ell(x - 0.6, y - 0.6, r - 2, r * 0.86 - 2, PULP, tilt);
    for (let k = 0; k < 3; k++) {
      const t = k * TAU / 3 + tilt;
      line(x, y, x + Math.cos(t) * (r - 4), y + Math.sin(t) * (r - 4), PULP[1], 2);
      for (let j = -1; j <= 1; j++) dot(x + Math.cos(t + 1 + j * 0.35) * r * 0.42, y + Math.sin(t + 1 + j * 0.35) * r * 0.38, C("#fffdf0"));
    }
  }
  function coin(x, y, r) {
    part(() => ell(x, y, r, r * 0.9, CARROT));
    ell(x, y, r - 2.4, r * 0.9 - 2.4, (px, py, u, v) => tone(CARROT, 0.78 - (u + v) * 0.16 + (Math.hypot(u, v) > 0.62 && Math.hypot(u, v) < 0.8 ? -0.24 : 0), px, py));
    ell(x, y, 2, 1.8, CARROT[10]);
    for (let k = 0; k < 6; k++) { const t = k * TAU / 6 + 0.4; line(x, y, x + Math.cos(t) * (r - 4), y + Math.sin(t) * (r - 4.5), CARROT[9]); }
  }
  function stick(x0, y0, x1, y1, r, ramp, tex) {
    part(() => cap(x0, y0, x1, y1, r, r * 0.72, ramp, tex));
    line(x0 - 2, y0 - 1, x1 - 2, y1 - 1, ramp[ramp.length - 1]);
  }
  function vegA() {
    stick(44, 134, 92, 126, 9, CUKE, bumps);
    stick(122, 112, 108, 82, 8, CUKE, bumps);
    slice(76, 114, 15, 0.3);
    slice(60, 92, 12, 0.9);
    coin(112, 133, 9);
    for (const [x, y] of [[50, 102], [100, 88]]) {
      line(x, y, x + 5, y - 4, C("#2a7e30"), 2); line(x + 5, y - 4, x + 9, y - 2, C("#80c850"), 2);
    }
  }
  function vegB() {
    stick(92, 138, 124, 122, 7, CARROT);
    stick(40, 116, 66, 96, 8, CARROT);
    slice(104, 116, 13, -0.5);
    coin(61, 129, 11);
    coin(91, 100, 11);
    slice(83, 135, 10, 1.7);
    for (const [x, y] of [[74, 138], [118, 100]]) {
      line(x, y, x + 5, y - 4, C("#2a7e30"), 2); line(x + 5, y - 4, x + 9, y - 2, C("#80c850"), 2);
    }
  }
  function tub() {
    part(() => {
      poly([[34, 54], [130, 54], [134, 60], [134, 140], [126, 148], [38, 148], [30, 140], [30, 60]], GLASS);
    }, C("#28486a"));
  }
  function body(f, a) {
    const bob = Math.sin(a * 2) * 1.2;
    const surf = x => 66 + Math.sin(x * 0.15 + a * 2) * 1.6 + Math.sin(x * 0.07 - a) * 0.8;
    // 容器の奥と漬け液
    still("tub", tub);
    for (let x = 34; x <= 130; x++) {
      const s = Math.round(surf(x));
      for (let y = s; y <= 143; y++) put(x, y, tone(BRINE, 0.86 - (y - 64) / 110 - Math.abs(x - 70) / 260, x, y));
      put(x, s, C("#f4ffe8")); put(x, s + 1, C("#dcf8d8"));
    }
    still("vegA", vegA, 0, bob);
    still("vegB", vegB, 0, -bob);
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 17) % 48) / 48, x = 42 + k * 13 + Math.sin(t * TAU * 2 + k) * 2, y = 140 - t * 70;
      if (y > surf(x) + 4) { ell(x, y, 1.8, 1.8, C("#e8fff4")); dot(x, y, BRINE[3]); }
    }
  }
  function press(f, a) {
    const bob = Math.round(Math.sin(a) * 1.5);
    part(() => {
      poly([[38, 68 + bob], [126, 68 + bob], [130, 74 + bob], [34, 74 + bob]], R("5c8c74 8cbc9c bce0c4 e4f8e4 ffffff"));
    });
    for (let x = 44; x < 124; x += 11) ell(x, 72 + bob, 2.6, 1, C("#5c8c74"));
    part(() => box(77, 36, 11, 33 + bob, (x, y) => {
      const u = (x - 77) / 10, thread = (((y + x * 0.5 - f / 2) % 6) + 6) % 6 < 2;
      return tone(GREEN, 0.9 - Math.abs(u - 0.3) * 0.9 - (thread ? 0.32 : 0), x, y);
    }));
  }
  function lid() {
    part(() => {
      poly([[28, 46], [136, 46], [142, 52], [22, 52]], GREEN);
      box(22, 52, 121, 8, (x, y) => tone(GREEN, 0.78 - (y - 52) * 0.07 - (x - 22) / 340, x, y));
    }, undefined, true);
    line(26, 52, 138, 52, GREEN[10]);
    for (const x of [24, 134]) {
      part(() => poly([[x, 50], [x + 7, 50], [x + 7, 72], [x + 5, 76], [x + 1, 76], [x, 72]], GREEN));
      box(x + 2, 62, 3, 6, GREEN[1]);
    }
    part(() => ell(82, 49, 13, 4, GREEN));
  }
  function knob(f) {
    part(() => box(74, 30, 17, 14, (x, y) => tone(GREEN, 0.86 - Math.abs(x - 79) / 17, x, y)));
    part(() => {
      ell(82, 30, 30, 9, GREEN);
      box(52, 21, 61, 10, (x, y) => tone(GREEN, 0.82 - Math.abs(x - 72) / 70, x, y));
    }, undefined, true);
    const turn = f / 48 * TAU / 2;
    for (let k = 0; k < 16; k++) {
      const t = k * TAU / 16 + turn, s = Math.sin(t);
      if (s < 0.05) continue;
      const x = Math.round(82 + Math.cos(t) * 29);
      box(x - 1, 23 + Math.round(s * 7), 2, 8, GREEN[2]);
      box(x + 1, 23 + Math.round(s * 7), 1, 8, GREEN[9]);
    }
    ell(82, 20, 30, 9, (x, y, u, v) => tone(GREEN, 0.74 - u * 0.2 - v * 0.2 + (u * u + v * v > 0.72 ? 0.18 : 0), x, y));
    for (let k = 0; k < 4; k++) {
      const t = k * TAU / 4 + turn * 2;
      line(82, 20, 82 + Math.cos(t) * 23, 20 + Math.sin(t) * 6, GREEN[3], 2);
    }
    ell(82, 20, 8, 3, GREEN);
    box(64, 15, 9, 2, C("#f0ffe0"));
  }
  function front() {
    for (let y = 80; y < 138; y++) {
      if (y % 23 > 19) continue;
      put(36, y, C("#ffffff")); put(37, y, C("#ffffff")); put(38, y, GLASS[7]);
      put(127, y, GLASS[6]);
    }
    line(41, 92, 52, 78, C("#ffffff"), 2); line(41, 104, 46, 97, C("#ffffff"));
    line(33, 142, 41, 146, GLASS[8], 2); line(44, 146, 120, 146, GLASS[7]); line(43, 143, 121, 143, GLASS[2]);
  }
  function scene(f, a) {
    body(f, a);
    press(f, a);
    still("front", front);
    still("lid", lid);
    knob(f);
    twinkle(f, 4, 48, 86, 5, C("#cff6ff"), 0);
    twinkle(f, 28, 118, 128, 4, C("#cff6ff"), 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_pickle_press_jar_hi;
},
function(){
const fx_constellation_link_hi = (() => {
  // 白い星同士が金の光線で結ばれる星座　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }

  const GOLD = R("7a4a0c b87c10 f0b824 ffe05a fff6b0 ffffff");
  const STAR = R("3a4aa0 6c8ae0 a8c4ff dce8ff ffffff");
  const INK = C("#1c1c52");
  const PTS = [[27, 34], [57, 62], [50, 108], [88, 84], [90, 132], [134, 122], [131, 56]];
  const RAD = [15, 12, 12, 14, 11, 13, 16];

  function halo(x, y, r, phase) {
    ell(x, y, r, r, (px, py, u, v) => {
      const d = Math.hypot(u, v), b = BY[((py & 3) << 2) | (px & 3)];
      if (d > 0.84) return b < 0.34 + phase * 0.2 ? STAR[2] : 0;
      return b < (1 - d) * 0.9 ? STAR[3] : 0;
    });
  }
  function star(x, y, r, f, i, flash) {
    const pulse = Math.sin(f / 48 * TAU * 2 + i * 1.8);
    const s = r + pulse * 1.2 + flash * 4;
    halo(x, y, s * 0.82, flash);
    part(() => {
      const pts = [];
      for (let k = 0; k < 16; k++) {
        const t = k * TAU / 16 - Math.PI / 2;
        const q = k % 4 === 0 ? s : k % 2 === 0 ? s * 0.46 : s * 0.22;
        pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
      }
      poly(pts, (px, py) => {
        const d = Math.hypot(px - x, py - y) / s;
        return tone(flash > 0.5 ? GOLD : STAR, 1.12 - d * 1.05 + ((px - x) * (py - y) > 0 ? 0.06 : -0.1), px, py);
      });
    }, INK);
    line(x - s * 0.72, y, x + s * 0.72, y, STAR[8]);
    line(x, y - s * 0.72, x, y + s * 0.72, STAR[8]);
    ell(x, y, s * 0.24, s * 0.24, 0xffffffff);
    dot(x, y, GOLD[8]);
  }
  function ray(a, b, from, to, flash) {
    if (to - from <= 0) return;
    const x0 = a[0] + (b[0] - a[0]) * from, y0 = a[1] + (b[1] - a[1]) * from;
    const x1 = a[0] + (b[0] - a[0]) * to, y1 = a[1] + (b[1] - a[1]) * to;
    part(() => cap(x0, y0, x1, y1, 2.2 + flash * 0.8, 2.2 + flash * 0.8, GOLD[5]), C("#7a4a0c"));
    line(x0, y0, x1, y1, GOLD[flash > 0.3 ? 10 : 8], flash > 0.3 ? 2 : 1);
  }
  function scene(f) {
    // 背景の小星
    for (let i = 0; i < 26; i++) {
      const x = 16 + hash(i, 5) * 132, y = 16 + hash(9, i) * 132;
      if (PTS.some(p => Math.hypot(p[0] - x, p[1] - y) < 20)) continue;
      const s = Math.sin((f / 48 + hash(i, i)) * TAU * 2);
      dot(x, y, STAR[1]);
      if (s > 0.2) { dot(x - 1, y, STAR[3]); dot(x + 1, y, STAR[3]); dot(x, y - 1, STAR[3]); dot(x, y + 1, STAR[3]); }
    }
    // 下書きの点線
    for (let i = 0; i < 6; i++) {
      const a = PTS[i], b = PTS[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = (f % 6); d < n; d += 6) dot(a[0] + (b[0] - a[0]) * d / n, a[1] + (b[1] - a[1]) * d / n, STAR[2]);
    }
    const t = (f + 33) % 48;
    const flash = t >= 30 && t < 40 ? Math.sin((t - 30 + 0.5) / 10 * Math.PI) : 0;
    const erase = t >= 39 ? (t - 39) / 9 * 6 : 0;
    const grow = Math.min(6, t / 5);
    for (let i = 0; i < 6; i++) ray(PTS[i], PTS[i + 1], Math.max(0, Math.min(1, erase - i)), Math.max(0, Math.min(1, grow - i)), flash);
    PTS.forEach((p, i) => star(p[0], p[1], RAD[i], f, i, flash));
    if (t < 30) {
      const i = Math.min(5, Math.floor(grow)), k = grow - i, a = PTS[i], b = PTS[i + 1];
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      spark(x, y, 8, GOLD[6], GOLD[0]);
      for (let j = 1; j < 5; j++) dot(x - (b[0] - a[0]) * j * 0.04 + Math.sin(j * 3 + f) * 3, y - (b[1] - a[1]) * j * 0.04 + Math.cos(j * 2 + f) * 3, GOLD[8]);
    }
    if (flash > 0.7) PTS.forEach((p, i) => spark(p[0] + 9, p[1] - 9, 4 * flash, GOLD[6], 0));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_constellation_link_hi;
},
function(){
const norway_hardanger_fiddle_hi = (() => {
  // 螺鈿と竜頭が華麗な北欧の共鳴バイオリン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const HONEY = R("4a1c08 7a3608 ac5a0c d88416 f4ac2a ffd055 ffee9c");
  const BLACK = R("0e0810 1e1420 342434 52404e 766272");
  const PEARL = [C("#ffffff"), C("#c4f4ff"), C("#e0d0ff"), C("#ffd4ec"), C("#fff6c0"), C("#d0ffe0")];
  const flame = (x, y) => Math.sin((y + Math.abs(x - 82) * 0.45) * 0.72 + noise(x * 0.08, y * 0.08) * 4) * 0.09 + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1;
  const OUT = [[82, 66], [97, 68], [106, 78], [105, 88], [96, 96], [95, 103], [106, 112], [112, 125], [108, 139], [96, 148], [82, 150], [68, 148], [56, 139], [52, 125], [58, 112], [69, 103], [68, 96], [59, 88], [58, 78], [67, 68], [82, 66]];

  function vine(pts, c) {
    curve(pts, c, 1);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      dot(p[0] + 1, p[1] - 1, c); dot(p[0] + 2, p[1] - 1, c); dot(p[0] + 2, p[1], c); dot(p[0] + 1, p[1] + 1, c);
    }
  }
  function bodyArt() {
    const big = spline(OUT, 5);
    part(() => poly(big.map(p => [p[0] + 3, p[1] + 2]), R("2a0e06 4a1c08 6a3008 8a4410")), C("#220c10"));
    part(() => poly(big, HONEY, flame), C("#220c10"));
    const inner = big.map(p => [82 + (p[0] - 82) * 0.88, 108 + (p[1] - 108) * 0.93]);
    path(inner.concat([inner[0]]), BLACK[2], 2);
    for (const s of [-1, 1]) {
      const X = d => 82 + s * d;
      vine([[X(6), 74], [X(13), 72], [X(19), 77], [X(18), 84], [X(13), 85], [X(13), 80], [X(16), 80]], BLACK[1]);
      vine([[X(5), 140], [X(12), 144], [X(21), 139], [X(25), 130], [X(22), 122], [X(17), 124], [X(18), 129], [X(20), 127]], BLACK[1]);
      vine([[X(24), 130], [X(19), 137], [X(14), 134], [X(13), 130]], BLACK[2]);
      // f字孔
      curve([[X(17), 93], [X(13), 96], [X(16), 104], [X(19), 112], [X(17), 119], [X(21), 118]], BLACK[0], 3);
      ell(X(17), 93, 2, 2, BLACK[0]); ell(X(20), 118, 2.2, 2.2, BLACK[0]);
      line(X(13), 105, X(19), 103, BLACK[0]);
      for (const [d, y] of [[14, 76], [17, 141], [23, 127], [9, 143]]) ell(X(d), y, 1.6, 1.6, PEARL[0]);
    }
    part(() => poly([[76, 126], [88, 126], [86, 142], [82, 146], [78, 142]], BLACK), C("#220c10"));
    for (const y of [131, 137]) { poly([[82, y - 3], [85, y], [82, y + 3], [79, y]], PEARL[1]); dot(82, y, PEARL[3]); }
    part(() => poly([[72, 114], [92, 114], [94, 119], [89, 118], [85, 116], [79, 116], [75, 118], [70, 119]], R("a8764a d0a470 eccc94 fff0c8")), C("#3a1808"));
  }
  function neck() {
    part(() => poly([[76, 42], [88, 42], [89, 96], [75, 96]], HONEY, flame));
    part(() => poly([[77, 44], [87, 44], [88, 104], [76, 104]], BLACK), C("#220c10"));
    for (let y = 52; y < 100; y += 12) {
      poly([[82, y - 4], [85, y], [82, y + 4], [79, y]], PEARL[0]);
      dot(82, y, PEARL[2]); dot(81, y - 1, PEARL[1]);
    }
    // 糸巻き箱と糸巻き
    part(() => poly([[75, 30], [89, 30], [89, 46], [75, 46]], HONEY, flame));
    box(79, 33, 6, 11, BLACK[1]);
    for (const [y, s] of [[33, -1], [41, -1], [37, 1], [45, 1]]) {
      part(() => {
        cap(82 + s * 7, y, 82 + s * 12, y, 1.6, 1.6, BLACK);
        ell(82 + s * 15, y, 4, 3.4, BLACK);
      });
      ell(82 + s * 15, y, 1.6, 1.4, PEARL[0]);
    }
    // 獅子頭
    part(() => {
      for (let k = 0; k < 11; k++) {
        const t = k * TAU / 11;
        ell(82 + Math.cos(t) * 10, 23 + Math.sin(t) * 9, 5, 5, R("5a2608 8a440a c06c10 e89420 ffc048"));
      }
    }, C("#2c1008"), true);
    part(() => { ell(74, 15, 3.4, 4, HONEY); ell(90, 15, 3.4, 4, HONEY); });
    part(() => ell(82, 23, 9, 9, HONEY), C("#4a1c08"));
    for (const x of [78, 86]) { box(x - 1, 20, 3, 3, BLACK[0]); dot(x - 1, 20, PEARL[0]); line(x - 2, 18, x + 2, 18, HONEY[1]); }
    ell(82, 28, 5, 3.6, HONEY[11]); poly([[80, 25], [85, 25], [82, 28]], C("#4a1c08"));
    line(82, 28, 82, 30, C("#4a1c08")); curve([[78, 30], [80, 31], [82, 30], [84, 31], [86, 30]], C("#4a1c08"));
  }
  function strings(f, a) {
    for (let k = 0; k < 4; k++) {
      const x0 = 78.5 + k * 2.4, x1 = 76 + k * 4, amp = 1.1 * Math.abs(Math.sin(a * 2));
      for (let y = 40; y <= 126; y++) {
        const u = (y - 40) / 86;
        const x = x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * Math.sin(y * 0.5 + a * 12 + k) * amp * 0.6;
        put(Math.round(x), y, (y + f * 3 + k * 7) % 36 < 5 ? PEARL[0] : C(k % 2 ? "#e8e0d0" : "#c8bca8"));
      }
    }
  }
  function inlay(f) {
    const pts = spline(OUT, 8);
    for (let i = 0; i < pts.length; i += 5) {
      const p = pts[i], x = 82 + (p[0] - 82) * 0.94, y = 108 + (p[1] - 108) * 0.962;
      const c = PEARL[(i / 5 + Math.floor(f / 4)) % 6];
      box(x - 1, y - 1, 2, 2, c);
      dot(x + 1, y + 1, BLACK[1]);
    }
  }
  function bow(f, a) {
    const s = Math.sin(a) * 11;
    const at = (d, o) => [82 + (d + s) * 0.945 - o * -0.327, 107 + (d + s) * -0.327 + o * 0.945];
    const P = (d, o) => at(d, o);
    part(() => { const p = P(-52, 3), q = P(54, 3); line(p[0], p[1], q[0], q[1], C("#f6f0e0"), 2); });
    part(() => {
      curve([P(-55, -5), P(-20, -2.4), P(20, -2.4), P(52, -4), P(57, 2)], C("#7a2c14"), 3);
      const p = P(-53, -4), q = P(-53, 3); line(p[0], p[1], q[0], q[1], BLACK[2], 4);
      const g = P(-48, 0); ell(g[0], g[1], 4.6, 3, BLACK, -0.33);
    }, C("#220c10"));
    curve([P(-44, -5), P(-20, -3.4), P(20, -3.4), P(48, -5)], C("#d47838"));
    const g = P(-48, 0); ell(g[0], g[1], 1.6, 1.6, PEARL[f % 12 < 6 ? 1 : 3]);
  }
  function scene(f, a) {
    still("body", bodyArt);
    still("neck", neck);
    strings(f, a);
    inlay(f);
    bow(f, a);
    for (const [x, y, at] of [[52, 58, 0], [115, 76, 12], [46, 140, 24], [116, 146, 36]]) twinkle(f, at, x, y, 6, C("#c4f4ff"), C("#4a5a9a"));
    twinkle(f, 18, 66, 80, 4, C("#ffd4ec"), 0);
    twinkle(f, 40, 98, 132, 4, C("#c4f4ff"), 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return norway_hardanger_fiddle_hi;
},
function(){
const ski_slalom_hinged_gate_hi = (() => {
  // 倒れて弾み戻る競技用スラローム旗門　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき

  const SNOW = R("6c7cb8 92a8d8 b8cef0 d8e8fc eef7ff ffffff");
  const RED = R("56081e 8c0e24 c41a28 ee3a30 ff705a ffc0a8");
  const BLK = R("14121e 26243a 3e3c58 62607e 9290ac");
  const STEEL = R("484c66 7a809c aeb6cc dce2ee ffffff");
  const PX = 62, PY = 126;
  const grain = (x, y) => (noise(x * 0.18, y * 0.3) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.2 : 0);

  function snowbase() {
    part(() => {
      ell(72, 136, 60, 13, SNOW, 0, grain);
      ell(44, 134, 24, 9, SNOW, 0, grain); ell(106, 135, 28, 10, SNOW, 0, grain);
    }, C("#4a5a90"));
    for (const off of [0, 4]) {
      curve([[20, 137 + off], [44, 142 + off * 0.6], [78, 140 + off * 0.5], [118, 143 - off * 0.4]], SNOW[2], 2);
      curve([[20, 139 + off], [44, 144 + off * 0.6], [78, 142 + off * 0.5], [118, 145 - off * 0.4]], SNOW[10]);
    }
    for (let i = 0; i < 60; i++) dot(16 + hash(i, 2) * 116, 129 + hash(3, i) * 17, i % 3 ? SNOW[10] : SNOW[4]);
    part(() => ell(PX, PY + 7, 13, 5.4, BLK), undefined, true);
    for (const x of [PX - 9, PX + 9]) { dot(x, PY + 7, STEEL[8]); dot(x, PY + 8, BLK[0]); }
    ell(PX, PY + 4, 7, 2.6, BLK[5]);
  }
  function angle(f) {
    if (f < 8) return 0;
    if (f < 19) { const t = (f - 8) / 11; return 0.9 * t * t * (3 - 2 * t); }
    if (f < 22) return 0.9;
    const t = f - 22, k = Math.max(0, 1 - t / 24);
    return 0.9 * Math.cos(t * 0.46) * k * k * k;
  }
  function pole(f) {
    const th = angle(f);
    const at = (d, o) => [PX + Math.sin(th) * d + Math.cos(th) * o, PY - Math.cos(th) * d + Math.sin(th) * o];
    // 残像
    const prev = angle((f + 47) % 48);
    if (Math.abs(th - prev) > 0.07) {
      for (const d of [58, 74, 91]) {
        for (let k = 0; k < 14; k++) {
          const t = prev + (th - prev) * k / 14 - (th - prev) * 0.8;
          if (k % 3 !== 2) box(PX + Math.sin(t) * d, PY - Math.cos(t) * d, 2, 2, k > 7 ? C("#ee5a48") : C("#ffa894"));
        }
      }
    }
    // バネ関節
    const bend = th * 0.5;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const d = 1 + k * 4.2, t = bend * k / 5;
        const cx = PX + Math.sin(t) * d, cy = PY + 2 - Math.cos(t) * d;
        cap(cx - Math.cos(t) * 6, cy - Math.sin(t) * 6 - 1, cx + Math.cos(t) * 6, cy + Math.sin(t) * -0.2 + Math.sin(t) * 6 + 1, 2, 2, STEEL);
      }
    }, C("#2a2c48"));
    part(() => { const p = at(22, 0), q = at(29, 0); cap(p[0], p[1], q[0], q[1], 6, 5, BLK); });
    part(() => { const p = at(28, 0), q = at(100, 0); cap(p[0], p[1], q[0], q[1], 4.4, 4.4, RED); });
    { const p = at(32, -2), q = at(96, -2); line(p[0], p[1], q[0], q[1], RED[9]); }
    for (const d of [44, 50]) {
      const p = at(d, -4), q = at(d, 4);
      line(p[0], p[1], q[0], q[1], STEEL[6], 3);
    }
    // 旗
    const wave = k => Math.sin(f / 48 * TAU * 3 - k * 1.4) * (1.2 + Math.abs(th - prev) * 10) * k / 3;
    const top = [], bot = [];
    for (let k = 0; k <= 4; k++) {
      top.push(at(98 + wave(k), -3 - k * 8.5));
      bot.push(at(68 + wave(k), -3 - k * 8.5));
    }
    part(() => poly(top.concat(bot.reverse()), (x, y) => {
      const dx = x - PX, dy = PY - y;
      const o = dx * Math.cos(th) - dy * Math.sin(th), d = dx * Math.sin(th) + dy * Math.cos(th);
      const k = (-o - 3) / 8.5, h = d - wave(k);
      const t = 0.64 + Math.sin(k * 1.4 - f / 48 * TAU * 3) * 0.17 + (h - 83) / 90 + ((x + y) % 4 === 0 ? -0.05 : 0);
      if (Math.abs(h - 83) < 4.6) return tone(SNOW, t + 0.18, x, y);
      if (Math.abs(h - 83) < 6.2) return RED[2];
      return tone(RED, t, x, y);
    }), C("#3c061c"), true);
    for (const d of [71, 83, 95]) { const p = at(d, -4); dot(p[0], p[1], STEEL[8]); }
    part(() => { const p = at(103, 0); ell(p[0], p[1], 5.6, 5.6, RED); });
    { const p = at(105, -2); box(p[0] - 1, p[1] - 1, 2, 2, 0xffffffff); }
  }
  function scene(f) {
    still("snow", snowbase);
    pole(f);
    part(() => ell(PX - 11, PY + 10, 7, 3, SNOW), C("#6c7cb8"));
    part(() => ell(PX + 10, PY + 11, 9, 3, SNOW), C("#6c7cb8"));
    if (f >= 17 && f < 33) {
      const t = (f - 17) / 16;
      for (let k = 0; k < 18; k++) {
        const s = k % 2 ? 1 : -1, v = 16 + hash(k, 8) * 30;
        const x = PX + 8 + s * v * t * (s > 0 ? 1.5 : 0.8), y = PY + 6 - Math.sin(t * Math.PI * 0.9) * (8 + hash(8, k) * 26);
        const r = 3.2 * (1 - t) + 0.5;
        part(() => ell(x, y, r, r, SNOW), C("#6c7cb8"));
      }
    }
    for (let k = 0; k < 9; k++) {
      const y = 20 + ((f + k * 16) % 48) / 48 * 102, x = 20 + k * 15 + Math.sin((f / 48 + k / 9) * TAU) * 4;
      part(() => { dot(x, y, 0xffffffff); dot(x - 1, y, SNOW[6]); dot(x + 1, y, SNOW[6]); dot(x, y - 1, SNOW[6]); dot(x, y + 1, SNOW[6]); }, C("#8aa0d0"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ski_slalom_hinged_gate_hi;
},
function(){
const australian_cork_hat_hi = (() => {
  // コルク栓がぶら下がるつば広荒野帽　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const FELT = R("2c140e 4c2614 704018 955a24 b87a34 d89c4c f0c070");
  const BAND = R("140a0c 2a1614 46241a 643824");
  const BRASS = R("6a3c08 a86a10 e0a420 ffd24a fff4ac");
  const CORK = R("6e4420 9a6a34 c29050 e0b474 f4d49a ffeec4");
  const felt = (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.13, y * 0.16) - 0.5) * 0.24;
  const speck = (x, y) => (hash(x, y) > 0.82 ? -0.24 : hash(x, y) < 0.08 ? 0.2 : 0) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.14;
  // つば周りの紐の付け根(x, y, 長さ, 位相)
  const BACK = [[40, 52, 23, 2.2], [124, 52, 23, 4.1]];
  const FRONT = [[27, 71, 32, 0], [44, 81, 37, 1.3], [65, 87, 41, 3.1], [99, 87, 41, 0.7], [120, 81, 37, 2.6], [137, 71, 32, 4.9]];

  function cork(v, a) {
    const [x, y, len, ph] = v;
    const th = Math.sin(a * 2 - ph) * 0.19;
    const ex = x + Math.sin(th) * len, ey = y + Math.cos(th) * len;
    part(() => line(x, y, ex, ey, C("#ecd8b0")), C("#6a4a30"));
    const dx = Math.sin(th), dy = Math.cos(th);
    part(() => {
      cap(ex + dx * 6, ey + dy * 6, ex + dx * 14, ey + dy * 14, 6, 6.8, CORK, speck);
    }, C("#4a2a14"), true);
    ell(ex + dx * 3, ey + dy * 3, 5, 2.6, CORK[8], -th);
    ell(ex + dx * 3, ey + dy * 3, 2.6, 1.2, CORK[5], -th);
    line(ex + dx * 10 - 6, ey + dy * 10 + 1 - th * 4, ex + dx * 10 + 6, ey + dy * 10 + 1 + th * 4, CORK[3]);
    ell(ex, ey + 1, 1.6, 1.6, C("#8a6a44"));
  }
  function brim() {
    part(() => ell(82, 68, 61, 22, (x, y, u, v) => {
      const d = u * u + v * v;
      let t = 0.6 - u * 0.2 - v * 0.14 + felt(x, y);
      if (d > 0.86) t += v > 0 ? -0.18 : 0.16;
      if (Math.hypot(u * 1.4, (v + 0.18) * 1.5) < 0.98 && v > -0.2) t -= 0.3;
      return tone(FELT, t, x, y);
    }), C("#1e0c0a"));
    for (let k = 0; k < 90; k++) {
      const t = k * TAU / 90;
      if (k % 2) continue;
      line(82 + Math.cos(t) * 56, 68 + Math.sin(t) * 19, 82 + Math.cos(t + 0.035) * 56, 68 + Math.sin(t + 0.035) * 19, FELT[10]);
    }
    curve([[23, 72], [45, 86], [82, 91], [119, 86], [141, 72]], FELT[2], 2);
  }
  function crown() {
    part(() => {
      const top = spline([[46, 68], [49, 44], [56, 24], [70, 19], [82, 26], [95, 19], [109, 24], [116, 44], [119, 68]], 6);
      const bottom = spline([[119, 68], [104, 76], [82, 79], [60, 76], [46, 68]], 6);
      poly(top.concat(bottom), (x, y) => {
        const u = (x - 82) / 37;
        let t = 0.68 - u * 0.34 - u * u * 0.18 + felt(x, y);
        const dent = Math.abs(x - 82 - (y - 26) * 0.06);
        if (y < 46 && dent < 9) t -= (1 - dent / 9) * 0.34 * (1 - (y - 26) / 24);
        if (y < 30) t += 0.14;
        if (Math.abs(x - 59 - Math.sin(y * 0.1) * 2) < 3 && y > 30 && y < 56) t += 0.16;
        return tone(FELT, t, x, y);
      });
    }, C("#1e0c0a"), true);
    curve([[70, 24], [76, 33], [82, 36], [89, 33], [95, 24]], FELT[2]);
    curve([[108, 34], [106, 46], [111, 54]], FELT[2]);
    const hi = spline([[46.5, 57], [60, 64], [82, 67], [104, 64], [118.5, 57]], 6);
    const lo = spline([[119, 68], [104, 76], [82, 79], [60, 76], [46, 68]], 6);
    part(() => poly(hi.concat(lo), (x, y) => tone(BAND, 0.72 - (x - 60) / 110 + ((x + (y >> 1)) % 5 === 0 ? -0.25 : 0), x, y)), C("#140a0c"));
    for (let x = 52; x < 115; x += 4) {
      const y = 57 + (1 - Math.pow((x - 82) / 37, 2)) * 10 + 2;
      dot(x, y, BAND[6]); dot(x + 1, y, BAND[6]);
    }
    part(() => box(92, 62, 14, 13, (x, y) => tone(BRASS, 0.95 - (x - 92 + y - 62) / 27, x, y)));
    box(95, 65, 8, 7, BAND[1]); box(98, 65, 2, 7, BRASS[6]); box(92, 62, 14, 1, BRASS[8]);
  }
  function scene(f, a) {
    for (const v of BACK) cork(v, a);
    still("brim", brim);
    still("crown", crown);
    for (const v of FRONT) {
      cork(v, a);
      part(() => ell(v[0], v[1] - 1, 2.4, 2, BRASS), C("#3a1c08"));
    }
    twinkle(f, 8, 95, 64, 5, C("#ffd24a"), 0);
    // ブンブン飛ぶ虫
    const x = 132 + Math.cos(a) * 9, y = 32 + Math.sin(a * 2) * 7, w = f % 4 < 2 ? 3 : 1;
    part(() => { ell(x - 2, y - w, 2.4, 1.6, C("#e8f4ff")); ell(x + 3, y - w, 2.4, 1.6, C("#e8f4ff")); }, C("#7a8aa8"));
    part(() => ell(x, y, 3, 2.2, C("#2a2838")), C("#0e0c18"));
    for (let k = 1; k < 6; k++) if (k % 2) dot(132 + Math.cos(a - k * 0.16) * 9, 32 + Math.sin((a - k * 0.16) * 2) * 7, C("#8a7a68"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return australian_cork_hat_hi;
},
function(){
const argentine_terere_guampa_hi = (() => {
  // 角杯に氷とハーブを注ぐ冷たいテレレ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function rot(cx, cy, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const HORN = R("2a100a 4c2010 7a3a14 a8601e d08c34 ecb858 ffdc90 fff2c8");
  const SILVER = R("3e4460 6a7290 9ca6c0 ccd6e8 eef4ff ffffff");
  const HERB = R("143a14 2a5c1c 468026 6aa632 9ccc48 cce878");
  const ICE = R("4a88b8 74b0d8 a0d4ee ccecfa ecfaff ffffff");
  const streak = (x, y) => (noise((x + y * 0.55) * 0.34, (y - x * 0.5) * 0.045) - 0.5) * 0.52 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08;
  const BODY = [[37, 68], [125, 68], [121, 88], [112, 108], [97, 125], [76, 135], [55, 138], [38, 136], [26, 141], [17, 139], [19, 132], [34, 122], [42, 106], [39, 88]];

  function horn() {
    part(() => {
      const pts = spline(BODY.concat([BODY[0]]), 5);
      poly(pts, (x, y) => {
        const cx = 82 - Math.max(0, y - 88) * 0.55;
        const hw = y < 90 ? 43 : Math.max(9, 43 - (y - 90) * 0.72);
        const u = Math.max(-1.1, Math.min(1.1, (x - cx) / hw));
        let t = 0.68 - u * 0.3 - u * u * 0.16 + streak(x, y) - (y - 68) / 420;
        if (Math.abs(u + 0.5 - (y - 100) * 0.002) < 0.07) t += 0.24;
        if (x < 56 && y > 118) t -= (56 - x) / 80;
        return tone(HORN, t, x, y);
      });
    }, C("#1c0a08"));
    for (const [x0, y0, x1, y1] of [[34, 125, 45, 137], [28, 128, 36, 140]]) {
      curve([[x0, y0], [(x0 + x1) / 2 + 2, (y0 + y1) / 2 - 1], [x1, y1]], HORN[2], 2);
    }
    // 銀の帯飾り
    for (const [y, w, h, x0] of [[78, 43, 11, 82], [112, 29, 6, 72]]) {
      part(() => {
        for (let x = x0 - w; x <= x0 + w; x++) {
          const u = (x - x0) / w, sag = Math.round((1 - u * u) * 7);
          for (let j = 0; j < h; j++) put(x, y + sag + j, tone(SILVER, 0.84 - u * 0.26 - u * u * 0.3 - (j === 0 || j === h - 1 ? -0.16 : 0) - (j / h) * 0.2, x, y + j));
        }
      }, C("#242a44"), true);
      for (let x = x0 - w + 4; x < x0 + w - 3; x += 8) {
        const u = (x - x0) / w, yy = y + Math.round((1 - u * u) * 7) + (h >> 1);
        if (h > 8) {
          curve([[x - 3, yy], [x - 1, yy - 3], [x + 2, yy - 1], [x, yy + 1]], SILVER[2]);
          curve([[x + 1, yy], [x + 3, yy + 3], [x + 5, yy + 1]], SILVER[2]);
          dot(x, yy - 1, SILVER[10]);
        } else { dot(x, yy, SILVER[2]); dot(x, yy - 1, SILVER[10]); }
      }
    }
    part(() => ell(19, 137, 6, 6, SILVER), undefined, true);
    dot(17, 135, 0xffffffff);
  }
  function rimAndHerb() {
    part(() => ell(81, 67, 46, 17, SILVER, 0, (x, y) => (Math.abs((x + y) % 7) < 1 ? -0.1 : 0)), C("#242a44"), true);
    ell(81, 67, 39, 12, C("#2a1408"));
    part(() => ell(81, 68, 37, 10.6, (x, y) => tone(HERB, 0.42 + noise(x * 0.45, y * 0.6) * 0.5 - 0.1, x, y)), 0);
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 90);
      const x = 81 + Math.cos(a) * r * 35, y = 66 + Math.sin(a) * r * 9;
      const t = hash(i, 9) * TAU;
      line(x, y, x + Math.cos(t) * 3, y + Math.sin(t) * 1.6, HERB[2 + (i * 7) % 9], i % 3 ? 1 : 2);
    }
    curve([[36, 67], [46, 77], [81, 82], [114, 78], [126, 67]], SILVER[9]);
  }
  function cube(x, y, s, rotA) {
    const P = (dx, dy) => rot(x, y, x + dx, y + dy, rotA);
    part(() => {
      poly([P(-s, -s * 0.5), P(0, -s), P(s, -s * 0.5), P(s, s * 0.6), P(0, s), P(-s, s * 0.6)], ICE);
      poly([P(-s, -s * 0.5), P(0, -s), P(s, -s * 0.5), P(0, -0.05 * s)], ICE[8]);
      poly([P(0, -0.05 * s), P(s, -s * 0.5), P(s, s * 0.6), P(0, s)], (px, py) => tone(ICE, 0.36 + (py - y) / (s * 5), px, py));
    }, C("#2a5c88"), true);
    const a = P(-s + 2, -s * 0.4), b = P(-s + 2, s * 0.4), c = P(0, 0), d = P(0, s - 2), e = P(-s + 3, -s * 0.52), g = P(0, -s + 2);
    line(a[0], a[1], b[0], b[1], 0xffffffff);
    line(c[0], c[1], d[0], d[1], ICE[9]);
    line(e[0], e[1], g[0], g[1], 0xffffffff);
    const h = P(s * 0.45, s * 0.25);
    dot(h[0], h[1], 0xffffffff); dot(h[0] + 1, h[1] - 2, ICE[9]);
  }
  function straw() {
    part(() => { cap(92, 70, 112, 42, 4, 4, SILVER); cap(112, 42, 126, 27, 4, 3.8, SILVER); cap(126, 27, 141, 22, 3.8, 4.4, SILVER); });
    line(91, 68, 111, 40, 0xffffffff); line(112, 40, 125, 26, 0xffffffff);
    for (const [x, y] of [[109, 46], [113, 41]]) part(() => ell(x, y, 5.6, 2.6, R("7a4c08 c08818 ffc830 ffee90"), 0.62), C("#4a2a08"));
    part(() => ell(142, 22, 4, 5.4, SILVER, -0.3));
    for (let k = 0; k < 4; k++) line(130 + k * 2, 22 - k, 131 + k * 2, 27 - k, SILVER[3]);
  }
  function mist(f) {
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 48) / 48, side = k % 2 ? 1 : -1;
      const x = 66 + side * (30 + t * 16) + Math.sin(t * TAU * 1.5 + k) * 5 - (side > 0 ? 6 : 6);
      const y = 56 - t * 34;
      const r = 6.4 * Math.sin(Math.PI * (0.08 + t * 0.86));
      if (r < 1.4) continue;
      part(() => {
        ell(x, y, r, r * 0.55, ICE[9]);
        ell(x + r * 0.8, y - r * 0.3, r * 0.6, r * 0.45, ICE[10]);
        ell(x - r * 0.8, y + r * 0.15, r * 0.55, r * 0.35, ICE[8]);
      }, C("#6c98c4"));
    }
  }
  function scene(f, a) {
    still("horn", horn);
    still("rim", rimAndHerb);
    still("straw", straw);
    const b = Math.sin(a) * 1.4;
    cube(58, 58 + b, 12, -0.25 + Math.sin(a) * 0.05);
    cube(100, 62 - b * 0.6, 10, 0.34);
    cube(79, 52 - b, 13, 0.08 - Math.sin(a) * 0.05);
    part(() => { ell(68, 70, 6, 2.6, HERB, -0.4); ell(92, 73, 6, 2.6, HERB, 0.5); });
    line(64, 71, 72, 69, HERB[10]); line(88, 72, 96, 75, HERB[10]);
    mist(f);
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 19) % 48) / 48, x = [52, 66, 108, 92, 80][k], y = 94 + t * 20 + (k % 2) * 8;
      if (t < 0.8) { part(() => ell(x, y, 1.6, 2.4, ICE), C("#3a6a98")); dot(x - 1, y - 1, 0xffffffff); }
    }
    twinkle(f, 4, 72, 46, 7, C("#cff2ff"), C("#3a7ab0"));
    twinkle(f, 20, 106, 57, 5, C("#cff2ff"), C("#3a7ab0"));
    twinkle(f, 34, 52, 54, 6, C("#cff2ff"), C("#3a7ab0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return argentine_terere_guampa_hi;
},
function(){
const wooden_stacking_cactus_hi = (() => {
  // 枝を挿してバランスを競うサボテン積み木　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function rot(cx, cy, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WOOD = R("3c1a0c 643014 90501e bc7a32 e0a654 f8ce84 ffeab8");
  const TRUNK = R("08301c 10542a 1c7c38 34a444 68c854 b0e878");
  const PINK = R("5c0a34 961654 d02c74 f45898 ff92bc ffcce0");
  const TEAL = R("043838 0a6060 148c88 2cb8a8 68dcc8 b8f8e8");
  const YEL = R("7a4404 b47008 e8a410 ffd028 ffe86a fff8b8");
  const ORG = R("6c1c04 a8340a e05610 ff801c ffac48 ffd898");
  const PUR = R("28104c 46207c 6c38ac 9860d4 c494f0 e8ccff");
  const grain = (x, y) => (Math.abs(((x * 0.62 + noise(x * 0.07, y * 0.07) * 6) % 5 + 5) % 5 - 1) < 0.6 ? -0.13 : 0.02) + (noise(x * 0.6, y * 0.6) - 0.5) * 0.08;

  function pot() {
    part(() => {
      const pts = spline([[46, 122], [50, 136], [60, 147], [82, 151], [104, 147], [114, 136], [118, 122]], 6);
      poly(pts, (x, y) => {
        const u = (x - 82) / 37;
        const ring = Math.abs(((y - (1 - u * u) * 6 + noise(x * 0.1, y * 0.1) * 3) % 6 + 6) % 6 - 1) < 0.7;
        return tone(WOOD, 0.68 - u * 0.3 - u * u * 0.22 - (ring ? 0.16 : 0) - (y - 122) / 130 + (noise(x * 0.3, y * 0.9) - 0.5) * 0.14, x, y);
      });
    }, C("#24100a"));
    curve([[48, 129], [62, 135], [82, 137], [102, 135], [116, 129]], WOOD[2], 2);
    curve([[48, 131], [62, 137], [82, 139], [102, 137], [116, 131]], WOOD[10]);
    part(() => ell(82, 122, 39, 10, WOOD, 0, grain), C("#24100a"), true);
    ell(82, 122, 33, 7, C("#3c1a0c"));
    ell(82, 123, 31, 5.6, (x, y) => tone(R("5a3418 8a5a2c b88848 e0b874"), 0.45 + (hash(x, y) - 0.5) * 0.7, x, y));
    for (let i = 0; i < 14; i++) {
      const x = 56 + hash(i, 2) * 52, y = 121 + hash(3, i) * 5;
      part(() => ell(x, y, 2.6, 1.8, R("6a5a58 9a8a84 c8bab0 f0e6da")));
    }
  }
  function spines(pts, ramp) {
    for (const [x, y] of pts) {
      dot(x, y, C("#fff8d8")); dot(x + 1, y + 1, ramp[1]);
    }
  }
  function loose(x, y, s, ramp) {
    part(() => { cap(x - 7 * s, y, x + 4 * s, y + 2, 5, 5, ramp, grain); cap(x + 4 * s, y + 2, x + 8 * s, y - 9, 5, 4.6, ramp, grain); }, undefined, true);
    spines([[x - 5 * s, y - 2], [x + 1 * s, y - 1], [x + 7 * s, y - 7]], ramp);
    part(() => cap(x - 12 * s, y, x - 10 * s, y, 2.4, 2.4, WOOD));
  }
  function scene(f, a) {
    still("pot", pot);
    const sway = Math.sin(a) * 0.085;
    const at = (x, y) => rot(82, 124, x, y, sway * Math.min(1.25, (124 - y) / 80));
    const limb = (p, r, ramp) => {
      for (let i = 0; i < p.length - 1; i++) {
        const u = at(p[i][0], p[i][1]), v = at(p[i + 1][0], p[i + 1][1]);
        cap(u[0], u[1], v[0], v[1], r, r - (i === p.length - 2 ? 0.6 : 0), ramp, grain);
      }
    };
    part(() => limb([[82, 124], [82, 78], [82, 36]], 9.6, TRUNK), undefined);
    const rib = [];
    for (let y = 40; y < 120; y += 2) rib.push(at(78, y));
    path(rib, TRUNK[8]);
    for (let y = 42; y < 118; y += 9) spines([at(77, y), at(86, y + 4)], TRUNK);
    const branch = (pts, ramp, hole) => {
      const flex = Math.sin(a * 2 + hole[1] * 0.07) * 1.2;
      const q = pts.map((p, i) => [p[0], p[1] + flex * i / pts.length]);
      const s = pts[0][0] < 82 ? -1 : 1;
      part(() => limb(q, 7, ramp), undefined, true);
      const h = at(hole[0], hole[1]);
      part(() => ell(h[0], h[1], 2.6, 7.4, WOOD), C("#24100a"));
      const list = [];
      for (let i = 1; i < q.length; i++) {
        const m = [(q[i - 1][0] + q[i][0]) / 2, (q[i - 1][1] + q[i][1]) / 2];
        list.push(at(m[0] - 2, m[1] - 2), at(m[0] + 3 * s, m[1] + 2));
      }
      spines(list, ramp);
      const t = q[q.length - 1], e = at(t[0], t[1] - 3);
      ell(e[0] - 1, e[1], 2.6, 1.6, ramp[ramp.length - 1]);
    };
    branch([[73, 100], [50, 100], [46, 76]], TEAL, [72, 100]);
    branch([[91, 88], [114, 88], [118, 66]], ORG, [92, 88]);
    branch([[73, 70], [58, 68], [55, 46]], YEL, [72, 70]);
    branch([[91, 58], [108, 56], [111, 32]], PINK, [92, 58]);
    branch([[91, 108], [106, 110], [112, 100]], PUR, [92, 108]);
    // てっぺんの花
    const top = at(82, 29);
    part(() => {
      for (let k = 0; k < 7; k++) {
        const t = k * TAU / 7 - Math.PI / 2 + sway;
        ell(top[0] + Math.cos(t) * 8, top[1] + Math.sin(t) * 6.4, 6.2, 4.2, PINK, t);
      }
    }, C("#4a0828"), true);
    part(() => ell(top[0], top[1], 5, 4, YEL), C("#7a3404"));
    for (let k = 0; k < 4; k++) dot(top[0] - 2 + k * 1.6, top[1] - 1 + (k % 2) * 2, C("#a8340a"));
    loose(28, 146, 1, PINK);
    loose(135, 146, -1, TRUNK);
    twinkle(f, 6, 40, 40, 5, C("#ffe86a"), C("#a86a10"));
    twinkle(f, 30, 134, 92, 5, C("#ffe86a"), C("#a86a10"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_stacking_cactus_hi;
},
function(){
const ceramic_sleeping_fox_bookend_hi = (() => {
  // 丸まって眠る狐を象る白磁ブックエンド　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const s = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, s); x < Math.min(N - 2, s + w + 4); x++) {
        if (x >= s + w && x < s + w + 2) continue;
        const i = y * N + x, c = cur[i];
        if (!c || (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 190) continue;
        if (test && !test(x, y)) continue;
        cur[i] = mix(c, 0xffffffff, k);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const PORC = R("5c5c8c 8486b0 acb0d0 ced4e8 e6ecf8 f6f9ff ffffff");
  const BASE = R("46486c 6c6e98 9496bc bcc0da dee2f0 f8f9ff");
  const GOLD = R("7a4a08 b87c14 eeb428 ffe06a fff8c0");
  const LINE = C("#2e2a52");
  const glaze = (x, y) => (noise(x * 0.06, y * 0.06) - 0.5) * 0.07;

  function base() {
    part(() => {
      // 背板
      poly([[18, 30], [24, 24], [36, 24], [42, 30], [42, 126], [18, 126]], BASE);
    }, LINE);
    box(20, 32, 3, 90, BASE[10]); box(38, 34, 3, 90, BASE[3]);
    path([[26, 34], [34, 34], [34, 116], [26, 116], [26, 34]], GOLD[5]);
    for (const y of [46, 76, 104]) { poly([[30, y - 5], [33, y], [30, y + 5], [27, y]], GOLD); }
    // 底板
    part(() => {
      poly([[18, 124], [142, 124], [148, 130], [24, 130]], BASE);
      box(18, 130, 131, 14, (x, y) => tone(BASE, 0.74 - (y - 130) / 30 - (x - 18) / 500, x, y));
    }, LINE, true);
    line(19, 130, 148, 130, BASE[10]);
    box(20, 135, 127, 2, GOLD[4]); box(20, 135, 127, 1, GOLD[7]);
    for (let x = 30; x < 140; x += 14) { dot(x, 140, BASE[2]); dot(x + 1, 140, BASE[2]); dot(x, 139, 0xffffffff); }
  }
  function body(breath) {
    part(() => ell(92, 92 - breath, 48, 35 + breath, PORC, -0.04, glaze), LINE);
    curve([[64, 70 - breath], [88, 62 - breath * 2], [116, 68 - breath * 2], [133, 88 - breath]], PORC[10], 2);
    curve([[108, 72 - breath], [126, 90], [122, 112]], PORC[3], 1);
    curve([[112, 70 - breath], [130, 88], [128, 108]], PORC[4], 1);
    // 後ろ足のふくらみ
    part(() => ell(115, 104, 20, 18, PORC, 0, glaze), C("#6a6a9c"), true);
  }
  function tail(flick) {
    const p = [[136, 98], [134, 114], [118, 121], [94, 119], [70, 116], [56 - flick, 112 - flick]];
    part(() => {
      const s = spline(p, 8), n = s.length - 1;
      for (let i = 0; i < n; i++) {
        const u = i / n, w = 6 + Math.sin(u * Math.PI * 0.86 + 0.25) * 8.6;
        ell(s[i][0], s[i][1], w, w, PORC, 0, glaze);
      }
    }, LINE, true);
    curve([[134, 104], [126, 116], [108, 117], [86, 113], [70, 108]], PORC[10], 2);
    curve([[82, 109], [74, 116], [78, 123]], PORC[3]);
    curve([[86, 109], [80, 116], [83, 123]], PORC[5]);
  }
  function head(dy, f) {
    const ear = (pts, inner) => {
      part(() => poly(pts, PORC), LINE, true);
      poly(inner, R("b86a88 dc92a8 f4bccb ffdde4"));
    };
    ear([[50, 80 + dy], [47, 45 + dy], [70, 68 + dy]], [[52, 72 + dy], [50, 53 + dy], [62, 68 + dy]]);
    ear([[76, 68 + dy], [97, 48 + dy], [96, 82 + dy]], [[82, 69 + dy], [92, 58 + dy], [91, 74 + dy]]);
    part(() => {
      ell(71, 89 + dy, 28, 22, PORC, 0.12, glaze);
      poly([[46, 90 + dy], [36, 103 + dy], [43, 107 + dy], [62, 108 + dy]], PORC);
      poly([[92, 86 + dy], [103, 98 + dy], [92, 100 + dy], [97, 106 + dy], [82, 108 + dy]], PORC);
    }, LINE, true);
    ell(56, 103 + dy, 14, 6, (x, y) => tone(PORC, 0.96 - (y - 100 - dy) / 26, x, y), 0.1);
    // 閉じた目
    for (const [x, y, w] of [[57, 89, 7], [82, 92, 7]]) {
      curve([[x - w, y + dy], [x - w / 2, y + 3 + dy], [x, y + 4 + dy], [x + w / 2, y + 3 + dy], [x + w, y + dy]], LINE, 2);
      for (let k = -1; k <= 1; k++) line(x + k * 4, y + 4 + dy, x + k * 5, y + 7 + dy, LINE);
    }
    ell(52, 98 + dy, 5.4, 3, C("#ffc4d0"), 0.1);
    ell(89, 101 + dy, 5.4, 3, C("#ffc4d0"), 0.1);
    part(() => ell(41, 103 + dy, 4.4, 3.4, R("181430 302a54 565084 8a86b8")), LINE);
    dot(39, 102 + dy, 0xffffffff);
    curve([[44, 108 + dy], [50, 110 + dy], [55, 107 + dy]], C("#6a6a9c"));
    curve([[60, 72 + dy], [72, 69 + dy], [84, 74 + dy]], PORC[12], 2);
    part(() => { poly([[70, 72 + dy], [74, 78 + dy], [70, 84 + dy], [66, 78 + dy]], GOLD); }, C("#8a5a10"));
  }
  function zed(x, y, s) {
    part(() => {
      line(x - s, y - s, x + s, y - s, C("#8a9cf0"), 2);
      line(x + s, y - s, x - s, y + s, C("#8a9cf0"), 2);
      line(x - s, y + s, x + s, y + s, C("#8a9cf0"), 2);
    }, C("#2e2a70"));
  }
  function scene(f, a) {
    still("base", base);
    const breath = Math.round((1 - Math.cos(a)) * 1.6);
    still("body" + breath, () => body(breath));
    tail(Math.max(0, Math.sin(a * 2)) * 4);
    head(Math.round((1 - Math.cos(a - 0.5)) * 0.9), f);
    // 白磁を滑る光沢
    const t = f % 48;
    if (t < 32) gleam(30 + t * 6.2, 9, 0.66);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      zed(108 + p * 26 + Math.sin(p * TAU) * 3, 56 - p * 36, 2.4 + p * 3.4);
    }
    twinkle(f, 12, 108, 74, 6, C("#cfe4ff"), C("#5c6ab0"));
    twinkle(f, 36, 34, 30, 5, C("#fff0a0"), C("#a87010"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_sleeping_fox_bookend_hi;
},
function(){
const raw_millefiori_glass_cane_hi = (() => {
  // 断面に花模様が詰まる硝子細工の棒　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const s = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, s); x < Math.min(N - 2, s + w + 4); x++) {
        if (x >= s + w && x < s + w + 2) continue;
        const i = y * N + x, c = cur[i];
        if (!c || (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 190) continue;
        if (test && !test(x, y)) continue;
        cur[i] = mix(c, 0xffffffff, k);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const BLUE = R("081048 10207c 1a38b4 2860e0 4c94f8 90ccff e4f6ff");
  const WHITE = R("8a94c0 b8c0e0 e0e6f8 ffffff");
  const RED = R("6a0820 a81030 e02c38 ff6450 ffa890");
  const YEL = R("9a5c04 d89408 ffc818 ffe658 fffac0");
  const AX = Math.atan2(40, 46), CA = Math.cos(AX), SA = Math.sin(AX);
  const BK = [52, 50], FC = [98, 90], RAD = 39;

  function skin(roll) {
    part(() => {
      for (let y = 6; y < 135; y++) {
        for (let x = 6; x < 140; x++) {
          const dx = x - BK[0], dy = y - BK[1];
          const l = dx * CA + dy * SA, q = dy * CA - dx * SA;
          const len = Math.hypot(FC[0] - BK[0], FC[1] - BK[1]);
          if (Math.abs(q) > RAD) continue;
          const cap0 = -Math.sqrt(RAD * RAD - q * q) * 0.42;
          if (l < cap0 || l > len) continue;
          const u = q / RAD;
          let t = 0.6 - u * 0.34 - u * u * 0.3 + (noise(l * 0.04, q * 0.14) - 0.5) * 0.12;
          const ph = Math.asin(Math.max(-1, Math.min(1, u))) + roll;
          const s = ((ph * 3.4) % 1 + 1) % 1;
          if (s < 0.2) t += 0.13;
          if (Math.abs(u + 0.52) < 0.085) t += 0.48;
          if (Math.abs(u + 0.34) < 0.035) t += 0.3;
          if (Math.abs(u - 0.82) < 0.05) t += 0.22;
          if (l - cap0 < 2.4) t += 0.2;
          put(x, y, tone(BLUE, t, x, y));
        }
      }
    }, C("#060a30"));
  }
  function flower(x, y, r, petals, ramp, core, spin) {
    for (let k = 0; k < petals; k++) {
      const t = k * TAU / petals + spin;
      ell(x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.66, r * 0.66, ramp);
    }
    ell(x, y, r * 0.62, r * 0.62, core);
  }
  // 花模様の断面。rx が軸方向のつぶれ
  function face(cx, cy, r, sq, spin) {
    const P = (rad, t) => {
      const l = Math.cos(t) * rad * sq, q = Math.sin(t) * rad;
      return [cx + l * CA - q * SA, cy + l * SA + q * CA];
    };
    part(() => ell(cx, cy, r * sq, r, BLUE, AX), C("#060a30"), true);
    ell(cx, cy, (r - 4) * sq, r - 4, WHITE, AX);
    ell(cx, cy, (r - 6.4) * sq, r - 6.4, BLUE[3], AX);
    const k = r / 39;
    for (let i = 0; i < 24; i++) {
      const p = P(r - 10.4 * k, i * TAU / 24 + spin);
      ell(p[0], p[1], 2.6 * k, 2.6 * k, i % 2 ? WHITE : YEL);
      dot(p[0], p[1], C(i % 2 ? "#e02c38" : "#a85c04"));
    }
    ell(cx, cy, (r - 14.6 * k) * sq, r - 14.6 * k, WHITE[5], AX);
    for (let i = 0; i < 8; i++) {
      const p = P(r - 20.4 * k, i * TAU / 8 + spin);
      flower(p[0], p[1], 3.4 * k, 5, i % 2 ? RED : BLUE, i % 2 ? YEL[8] : WHITE[6], spin * 2 + i);
      const q = P(r - 22 * k, (i + 0.5) * TAU / 8 + spin);
      ell(q[0], q[1], 1.4 * k, 1.4 * k, C("#1c7c48"));
    }
    ell(cx, cy, 11.4 * k * sq, 11.4 * k, RED, AX);
    flower(cx, cy, 5.6 * k, 8, WHITE, YEL, -spin);
    ell(cx, cy, 2 * k, 2 * k, RED[4]);
    curve([P(r - 2, Math.PI * 0.95), P(r - 2, Math.PI * 1.25), P(r - 2, Math.PI * 1.55)], C("#e4f6ff"), 2);
  }
  function table() {
    for (let k = 0; k < 70; k++) {
      const x = 32 + hash(k, 3) * 90, y = 136 + hash(4, k) * 8 + Math.abs(x - 80) / 40;
      if (k % 3 === 0) dot(x, y, C("#a8b8e8"));
    }
  }
  function scene(f, a) {
    const roll = Math.sin(a) * 0.42;
    still("table", table);
    skin(roll);
    face(FC[0], FC[1], 40, 0.82, roll);
    face(132, 131, 17, 0.8, -roll * 1.4 + 0.3);
    part(() => ell(31, 131, 8, 6, RED, 0.4), C("#3a0410"), true);
    dot(28, 128, 0xffffffff); dot(29, 128, 0xffffffff);
    part(() => ell(46, 140, 6, 4.4, YEL, -0.3), C("#5a3004"), true);
    dot(44, 138, 0xffffffff);
    // 面をなぞる光
    const t = f % 48;
    if (t < 24) gleam(92 + t * 5, 7, 0.55, (x, y) => Math.hypot(x - FC[0], y - FC[1]) < 33);
    for (const [x, y, r, at] of [[124, 66, 9, 2], [74, 76, 6, 18], [30, 30, 7, 30], [140, 116, 6, 40], [112, 116, 5, 10]]) twinkle(f, at, x, y, r, C("#c4e8ff"), C("#2850b0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_millefiori_glass_cane_hi;
},
function(){
const vintage_mutoscope_peep_hi = (() => {
  // ハンドルを回して覗く回転写真箱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const IRON = R("3c0814 6a0c1c 9c1824 c82c2c ea4c38 ff8260 ffc0a0");
  const BRASS = R("4c2804 86520a c0881a ecb830 ffdc5c fff4a8 ffffe8");
  const CARD = R("a89470 ccb890 e8d8b0 f8eccc fffbe8");
  const WOOD = R("2a100a 4e2012 76361a a05428 c87c40");
  const INK = C("#2a1410");

  function stand() {
    for (const [x0, x1] of [[68, 38], [96, 126]]) {
      part(() => {
        const s = spline([[x0, 108], [x0 + (x1 - x0) * 0.35, 118], [x0 + (x1 - x0) * 0.6, 136], [x1, 146]], 8);
        for (let i = 1; i < s.length; i++) cap(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], 5.4, 5.4, IRON);
        ell(x1, 147, 10, 4.6, IRON);
      }, C("#1c040c"), true);
      curve([[x0 - 1, 112], [x0 + (x1 - x0) * 0.35, 120], [x0 + (x1 - x0) * 0.62, 136]], IRON[9]);
      dot(x1 - 3, 146, BRASS[8]); dot(x1 + 3, 146, BRASS[8]);
    }
    part(() => { poly([[74, 106], [90, 106], [88, 140], [94, 148], [70, 148], [76, 140]], IRON); }, C("#1c040c"), true);
    for (const y of [112, 136]) part(() => ell(82, y, 10, 3.6, BRASS));
    line(79, 116, 79, 132, IRON[10]);
  }
  function drum() {
    part(() => ell(78, 72, 45, 45, IRON), C("#1c040c"), true);
    part(() => ell(78, 72, 38, 38, IRON, 3.14), C("#4c0814"));
    ell(78, 72, 35, 35, IRON);
    for (let k = 0; k < 16; k++) {
      const t = k * TAU / 16;
      const x = 78 + Math.cos(t) * 41.6, y = 72 + Math.sin(t) * 41.6;
      ell(x, y, 2.4, 2.4, BRASS);
      dot(x + 1, y + 1, BRASS[0]);
    }
    for (const s of [-1, 1]) {
      curve([[78 + s * 14, 101], [78 + s * 26, 96], [78 + s * 31, 86], [78 + s * 26, 84], [78 + s * 23, 89], [78 + s * 26, 91]], BRASS[6], 2);
    }
    // 絵札の枠
    part(() => poly([[53, 52], [103, 52], [103, 98], [53, 98]], BRASS), C("#3a1a04"), true);
    box(57, 56, 43, 39, INK);
    part(() => poly([[64, 101], [92, 101], [89, 108], [67, 108]], BRASS), C("#3a1a04"));
    // 覗き口
    part(() => { poly([[63, 28], [93, 28], [98, 45], [58, 45]], BRASS); }, C("#3a1a04"), true);
    part(() => ell(78, 24, 18, 8, BRASS), C("#3a1a04"), true);
    ell(78, 23, 13, 5, C("#1a0c20"));
    ell(73, 22, 4, 1.6, C("#8ac8e8"));
    box(62, 44, 33, 4, (x, y) => tone(BRASS, 0.8 - (x - 62) / 60 - (y - 44) * 0.1, x, y));
    for (let x = 67; x < 92; x += 8) line(x, 32, x - 2, 41, BRASS[2]);
  }
  const PHASE = [[-8, 6, -3, 9], [-4, 9, 2, 7], [2, 8, 7, 3], [6, 3, 8, -1], [1, 7, 4, 6], [-6, 8, -1, 9]];
  function horse(n) {
    const [a, b, c, d] = PHASE[n % 6];
    const bob = n % 3 === 1 ? -2 : 0, y = 76 + bob;
    const K = C("#3a1c14"), M = C("#6a3a22");
    // 脚
    for (const [hx, kx, fy, col] of [[70, a, b, M], [86, c, d, M], [68, -c, d, K], [84, -a, b, K]]) {
      const kX = hx + kx * 0.5, kY = y + 7;
      line(hx, y + 2, kX, kY, col, 3);
      line(kX, kY, hx + kx, y + 5 + fy, col, 2);
    }
    ell(77, y, 12, 6.4, K); ell(70, y - 1, 6, 6, K);
    poly([[82, y - 4], [88, y - 14], [93, y - 12], [90, y - 2], [85, y + 2]], K);
    ell(92, y - 13, 5, 3, K, 0.5);
    line(89, y - 16, 90, y - 19, K, 2);
    line(83, y - 6, 87, y - 15, M, 2);
    curve([[65, y - 2], [61, y - 4 - (n % 2) * 2], [59, y + 2 + (n % 3)]], K, 2);
    dot(92, y - 14, CARD[8]);
    // 騎手
    line(75, y - 5, 78, y - 13, M, 3); ell(80, y - 15, 3, 3, K); line(77, y - 11, 85, y - 10, M, 2);
  }
  function cards(f) {
    const n = Math.floor(f / 4) % 6, sub = f % 4;
    box(58, 57, 41, 37, (x, y) => tone(CARD, 0.92 - Math.hypot(x - 76, y - 72) / 60 + (hash(x, y) - 0.5) * 0.2, x, y));
    horse(n);
    for (let x = 59; x < 98; x++) { if ((x + n * 3) % 5 < 3) put(x, 88, CARD[1]); }
    box(58, 90, 41, 1, C("#8a7050"));
    // めくれる札
    if (sub >= 2) {
      const edge = sub === 2 ? 66 : 80;
      part(() => poly([[58, 57], [99, 57], [99, edge - 5], [78, edge + 2], [58, edge - 2]], CARD), C("#8a7050"));
      for (let k = 0; k < 3; k++) line(64, edge - 9 - k * 3, 92, edge - 11 - k * 3, CARD[3]);
    }
    for (let k = 0; k < 3; k++) {
      const y = 96 + k * 1;
      if (k === f % 3) box(58, y - 1, 41, 1, CARD[6]);
    }
    line(60, 68, 70, 58, 0xffffffff, 2); line(60, 75, 64, 71, 0xffffffff);
  }
  function crank(f) {
    const t = f / 48 * TAU * 2, ox = 122, oy = 76;
    part(() => ell(ox, oy, 8, 9, BRASS), C("#3a1a04"), true);
    const x = ox + 5 + Math.cos(t) * 7, y = oy + Math.sin(t) * 19;
    part(() => cap(ox + 1, oy, x, y, 3.6, 3, BRASS), C("#3a1a04"), true);
    part(() => { cap(x, y, x + 14, y, 4.6, 5, WOOD); }, INK, true);
    line(x + 2, y - 2, x + 12, y - 2, WOOD[7]);
    part(() => ell(x, y, 3, 3, BRASS), C("#3a1a04"));
    part(() => ell(ox, oy, 3.4, 3.4, BRASS), C("#3a1a04"));
    dot(ox - 1, oy - 1, 0xffffffff);
  }
  function scene(f) {
    still("stand", stand);
    still("drum", drum);
    cards(f);
    crank(f);
    curve([[46, 60], [52, 42], [66, 33]], IRON[12], 2);
    twinkle(f, 0, 62, 36, 6, C("#fff4a8"), C("#86520a"));
    twinkle(f, 20, 42, 74, 5, C("#fff4a8"), C("#86520a"));
    twinkle(f, 34, 99, 53, 5, C("#fff4a8"), C("#86520a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_mutoscope_peep_hi;
}
]);

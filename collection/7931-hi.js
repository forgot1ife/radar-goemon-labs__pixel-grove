window.pixelBatch("7931-hi",[
function(){
const mon_windmill_scarab_hi = (() => {
  // 風見甲虫　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const PATINA = R("08282c 0e4a46 14705e 26987a 50c098 98e4bc e0fce0");
  const BRONZE = R("24100c 482410 744018 a86820 d89a38 f8d070");
  const SAIL = R("646a9c 969cc4 c4cae4 e8ecfa ffffff");
  const WOODR = R("2c100c 542414 884222 bc6c32 e4a05c");
  const RED = R("58081c 9a1426 d8302e f86848 ffb490");
  const art = (t, a) => {
    const bob = Math.round(Math.abs(Math.sin(a * 2)) * -2.4);
    const leg = (hx, hy, phase, far) => {
      const s = Math.sin(a * 4 + phase), lift = Math.max(0, Math.cos(a * 4 + phase)) * 6;
      const kx = hx + s * 4 + (hx > 80 ? 6 : -6), ky = hy + 13 - lift * 0.5 + bob * 0.4;
      const fx = kx + s * 5 + (hx > 80 ? 4 : -4), fy = 148 - lift - (far ? 5 : 0);
      part(() => {
        const ramp = far ? R("1c0c0c 34180c 50280e 704214 8e5a20") : BRONZE;
        cap(hx, hy + bob, kx, ky, 4.5, 3.5, cyl(hx, hy + bob, kx, ky, 5, ramp));
        cap(kx, ky, fx, fy - 2, 3.5, 2.5, cyl(kx, ky, fx, fy, 4, ramp));
        cap(fx - 2, fy, fx + 5, fy, 2.2, 1.6, cyl(fx - 2, fy, fx + 5, fy, 3, ramp));
        ell(kx, ky, 3.5, 3.5, ball(kx, ky, 4, 4, ramp));
      });
    };
    leg(52, 114, Math.PI, true); leg(78, 118, 0, true); leg(104, 114, Math.PI, true);
    // 腹
    part(() => { ell(76, 113, 52, 14, ball(70, 108, 58, 20, BRONZE, speck(0.18))); }, { key: "belly", dy: bob });
    leg(44, 116, 0, false); leg(72, 120, Math.PI, false); leg(100, 117, 0, false);
    // 頭
    part(() => {
      ell(127, 103, 19, 18, ball(125, 100, 22, 21, BRONZE, speck(0.16)));
      poly([[129, 88], [137, 79], [134, 89], [146, 84], [141, 94], [134, 96]], lin(130, 80, 0.95, 144, 96, 0.3, BRONZE));
    }, { key: "head", dy: bob, shadow: true });
    const wig = Math.sin(a * 2) * 3;
    part(() => {
      path(bez([128, 90], [126, 74], [136, 70 + wig], [144, 66 + wig]), cyl(126, 70, 146, 70, 5, BRONZE), 3);
      path(bez([137, 91], [144, 80], [150, 82 - wig], [152, 74 - wig]), cyl(140, 80, 154, 80, 5, BRONZE), 3);
      ell(144, 66 + wig, 3.5, 3.5, ball(144, 66 + wig, 4, 4, RED));
      ell(151, 74 - wig, 3.5, 3.5, ball(151, 74 - wig, 4, 4, RED));
    }, { dy: bob });
    const blink = t >= 30 && t < 33;
    part(() => {
      if (blink) { path([[132, 102], [137, 105], [142, 102]], C("#1a0c14"), 2); return; }
      ell(137, 102, 5, 6.5, flat(0.2, R("120818 1c1028 2c1a3c")));
      rect(135, 98, 3, 3, C("#ffffff")); px(139, 106, C("#ffc890")); px(138, 106, C("#ffc890"));
    }, { dy: bob, line: "#f8d070", rim: 0 });
    rect(143, 110 + bob, 2, 4, C("#2a1008")); rect(140, 113 + bob, 3, 2, C("#2a1008"));
    ell(129, 112 + bob, 4, 2, C("#e86c4c"));
    // 緑青の甲羅
    part(() => {
      const shell = [[20, 110], [22, 90], [32, 74], [48, 63], [70, 58], [92, 62], [108, 74], [116, 92], [117, 108], [96, 114], [68, 117], [40, 115]];
      const base = ball(66, 88, 56, 40, PATINA, (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.16 : 0));
      const rust = ball(66, 88, 56, 40, BRONZE);
      poly(shell, (x, y) => (noise(x * 0.12 + 9, y * 0.14) + (y - 70) * 0.004 > 0.84 ? rust(x, y) : base(x, y)));
      path(bez([68, 59], [56, 72], [50, 94], [54, 115]), C("#08302e"), 2);
      path(bez([71, 59], [59, 72], [53, 94], [57, 115]), C("#a8f0c8"));
      path(bez([98, 66], [92, 80], [92, 96], [94, 113]), C("#0e4a46"), 2);
      path(bez([30, 86], [38, 74], [46, 68], [58, 65]), C("#e8fff0"), 3);
      for (let i = 0; i < 9; i++) { const x = 26 + i * 11, y = 108 + Math.round(Math.sin(i / 8 * Math.PI) * 6); ell(x, y, 2, 2, ball(x, y, 3, 3, BRONZE)); px(x - 1, y - 1, C("#fff0b0")); }
    }, { key: "shell", dy: bob, shadow: true, rim: 0.32 });
    part(() => {
      path(bez([19, 111], [46, 121], [90, 119], [118, 107]), cyl(20, 115, 118, 112, 5, BRONZE), 6);
    }, { key: "rim", dy: bob });
    // 風車の支柱
    part(() => {
      poly([[64, 60], [70, 38], [76, 38], [83, 61]], lin(64, 48, 0.85, 82, 48, 0.2, WOODR, wood(1.5)));
      path([[66, 52], [79, 46]], C("#3c1810"), 2); path([[68, 43], [77, 51]], C("#3c1810"));
      ell(73, 61, 13, 4, ball(73, 60, 15, 6, BRONZE));
    }, { key: "mast", dy: bob, shadow: true });
    // 四枚の白い帆（48コマで90度ずつ2回）
    const ang = a * 2 / 4 * 2;
    for (let i = 0; i < 4; i++) {
      const q = ang + i * Math.PI / 2 + 0.35, c = Math.cos(q), s = Math.sin(q);
      const P = (r, w) => [73 + c * r * 0.84 - s * w * 0.84, 38 + bob + s * r * 0.84 + c * w * 0.84];
      part(() => {
        cap(73, 38 + bob, P(31, 0)[0], P(31, 0)[1], 1.5, 1.2, flat(0.55, WOODR));
        const paint = lin(P(8, 0)[0], P(8, 0)[1], 0.62, P(30, 13)[0], P(30, 13)[1], 1, SAIL, weave);
        poly([P(8, 1), P(30, 1), P(30, 13), P(11, 11)], paint);
        path([P(15, 2), P(17, 11)], C("#8a5a38")); path([P(23, 2), P(24, 12)], C("#8a5a38"));
        path([P(10, 7), P(30, 7)], C("#8a5a38"));
      }, { rim: 0.2 });
    }
    part(() => {
      ell(73, 38, 6, 6, ball(73, 38, 8, 8, RED));
      ell(73, 38, 2.5, 2.5, C("#ffd850")); px(72, 37, C("#ffffff"));
    }, { key: "hub", dy: bob });
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24;
      if (k < 0.75) part(() => { const r = 3.5 * (1 - k); ell(30 - k * 16 + i * 2, 146 - k * 9 - i * 2, r, r, C("#e4d4b4")); }, { line: "#8a6a50", rim: 0 });
    }
    twinkle(t, 12, 40, 76, "#d0ffe0", "#14705e");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_windmill_scarab_hi;
},
function(){
const toy_tin_fire_truck_hi = (() => {
  // ブリキ消防車　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const RED = R("4a0620 820c24 bc1826 e8302c ff6448 ffa484 ffe0cc");
  const TIN = R("303454 586084 8a94b4 bcc6da e6ecfa ffffff");
  const TIRE = R("120a1a 221630 362848 504060 705c7c");
  const GOLD = R("5c2e04 9a5c0a d8960e ffc82c ffee80 fffbd8");
  const GLASS = R("14468c 1e78c0 40aee4 8adcf8 e0fcff");
  function wheel(cx, cy, ang) {
    part(() => {
      ell(cx, cy, 20, 20, ball(cx - 2, cy - 2, 24, 24, TIRE, (x, y) => (Math.floor(Math.atan2(y - cy, x - cx) * 9 - ang * 9) % 2 ? -0.08 : 0.05)));
      ell(cx, cy, 13.5, 13.5, ball(cx, cy, 16, 16, TIN, brushed));
      ell(cx, cy, 10, 10, lin(cx - 7, cy - 7, 0.25, cx + 7, cy + 7, 0.85, TIN));
      for (let i = 0; i < 5; i++) {
        const q = ang + i * TAU / 5;
        cap(cx, cy, cx + Math.cos(q) * 9, cy + Math.sin(q) * 9, 2.4, 1.4, flat(0.55, RED));
      }
      ell(cx, cy, 4.5, 4.5, ball(cx, cy, 6, 6, RED));
      px(cx - 2, cy - 2, C("#ffffff"));
    });
  }
  const art = (t, a) => {
    const ext = 0.5 - 0.5 * Math.cos(a);
    const jig = t % 6 < 3 ? 0 : 1;
    // はしご
    const base = [74, 77 + jig], q = Math.PI + 0.6 + ext * 0.1;
    const c = Math.cos(q), s = Math.sin(q);
    const P = (r, w) => [base[0] + c * r - s * w, base[1] + s * r + c * w];
    part(() => {
      const L0 = 12 + ext * 18, L1 = L0 + 43;
      for (const w of [-4, 4]) cap(P(L0, w)[0], P(L0, w)[1], P(L1, w)[0], P(L1, w)[1], 1.6, 1.6, cyl(P(L0, w)[0], P(L0, w)[1], P(L1, w)[0], P(L1, w)[1], 2.4, TIN));
      for (let r = L0 + 3; r < L1; r += 7) path([P(r, -4), P(r, 4)], C("#c8d0e8"), 2);
      for (const w of [-7, 7]) cap(P(0, w)[0], P(0, w)[1], P(50, w)[0], P(50, w)[1], 2, 2, cyl(P(0, w)[0], P(0, w)[1], P(50, w)[0], P(50, w)[1], 3, TIN));
      for (let r = 6; r < 50; r += 8) path([P(r, -7), P(r, 7)], cyl(P(r, -7)[0], P(r, -7)[1], P(r, 7)[0], P(r, 7)[1], 3, TIN), 3);
      ell(P(L1, 0)[0], P(L1, 0)[1], 4, 4, ball(P(L1, 0)[0], P(L1, 0)[1], 5, 5, GOLD));
    }, { shadow: true });
    // ぜんまいの鍵
    const kw = Math.abs(Math.cos(a * 3)) * 9 + 2;
    part(() => {
      cap(22, 98 + jig, 17, 98 + jig, 2.5, 2.5, cyl(22, 98, 16, 98, 4, GOLD));
      ell(17, 98 - kw + jig, 4, kw * 0.75 + 1, ball(17, 98 - kw, 6, kw + 2, GOLD));
      ell(17, 98 + kw + jig, 4, kw * 0.75 + 1, ball(17, 98 + kw, 6, kw + 2, GOLD));
    });
    // 車体
    part(() => {
      poly([[20, 86], [25, 79], [94, 79], [96, 60], [102, 52], [132, 52], [139, 60], [143, 84], [150, 90], [150, 118], [144, 124], [24, 124], [20, 118]],
        lin(78, 50, 0.95, 94, 128, 0.18, RED, speck(0.06)));
      rect(22, 101, 128, 3, C("#ffd848")); rect(22, 104, 128, 1, C("#9a5c0a"));
      path([[24, 83], [92, 83]], C("#ffb098"), 2);
      path([[99, 57], [105, 55], [128, 55]], C("#ffc8b0"), 2);
      for (const x of [27, 47, 67, 87]) { px(x, 110, C("#ffd0b8")); px(x + 1, 111, C("#4a0620")); }
      for (let x = 26; x < 92; x += 8) { px(x, 87, C("#ffd0b8")); px(x + 1, 88, C("#4a0620")); }
      path([[94, 82], [94, 122]], C("#5a0820"), 2);
      path([[96, 82], [96, 122]], C("#ff8060"));
      for (let k = 0; k < 4; k++) rect(143, 108 + k * 3, 6, 1, C("#4a0620"));
    }, { key: "body", dy: jig, rim: 0.34 });
    // 運転席の窓
    part(() => {
      poly([[102, 60], [130, 60], [135, 66], [137, 86], [101, 86]], lin(102, 58, 0.92, 136, 90, 0.25, GLASS));
      path([[106, 80], [120, 63]], C("#f0ffff"), 3);
      path([[114, 83], [127, 68]], C("#c8f4ff"));
      path([[118, 60], [118, 86]], C("#8a0c24"), 3);
    }, { line: "#ffd848", key: "pane", dy: jig, rim: 0 });
    // 放水巻き胴と扉の星
    part(() => {
      ell(52, 93, 15, 7, flat(0.2, RED));
      for (let i = 0; i < 4; i++) path(arc(52, 93, 13 - i * 3.2, 6 - i * 1.4, 0, TAU), C(i % 2 ? "#c89438" : "#ffe090"), 2);
    }, { key: "hose", dy: jig });
    part(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) { const k = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.5 : 8; pts.push([118 + Math.cos(k) * r, 113 + Math.sin(k) * r]); }
      poly(pts, ball(118, 113, 10, 10, GOLD));
      rect(101, 92, 9, 3, cyl(101, 93, 110, 93, 3, TIN));
    }, { key: "badge", dy: jig });
    part(() => {
      cap(60, 78, 90, 78, 3, 3, cyl(60, 78, 90, 78, 4, TIN));
      ell(74, 77, 8, 4, ball(74, 76, 10, 6, TIN));
    }, { key: "turntable", dy: jig });
    part(() => {
      cap(145, 122, 152, 122, 3, 3, cyl(145, 122, 154, 122, 4, TIN));
      ell(146, 95, 4, 5, ball(146, 95, 6, 7, GOLD));
      cap(20, 122, 28, 122, 3, 3, cyl(20, 122, 28, 122, 4, TIN));
    }, { key: "bumper", dy: jig });
    // 揺れる屋根ベル
    const sw = Math.sin(a * 4) * 0.35;
    part(() => {
      cap(108, 52, 108, 39, 2, 2, cyl(108, 52, 108, 39, 3, TIN));
      cap(128, 52, 128, 39, 2, 2, cyl(128, 52, 128, 39, 3, TIN));
      cap(108, 39, 128, 39, 2, 2, cyl(108, 39, 128, 39, 3, TIN));
    }, { key: "yoke", dy: jig });
    part(() => {
      const T = (x, y) => turn(x, y, 118, 40 + jig, sw);
      poly([T(114, 41), T(122, 41), T(124, 46), T(125, 49), T(127, 52), T(109, 52), T(111, 49), T(112, 46)], ball(116, 45, 11, 11, GOLD));
      path([T(109, 52), T(127, 52)], cyl(109, 52, 127, 52, 3, GOLD), 3);
      const cl = turn(118, 55, 118, 46, -sw);
      ell(T(118, 54)[0] + (cl[0] - 118), T(118, 54)[1], 2, 2, flat(0.4, GOLD));
    }, { shadow: true });
    if (Math.abs(sw) > 0.28) {
      const d = sw > 0 ? -1 : 1;
      part(() => { path(arc(118, 46, 17, 11, d > 0 ? -0.5 : Math.PI - 0.4, d > 0 ? 0.4 : Math.PI + 0.5), C("#ffee80"), 2); }, { line: "#9a5c0a", rim: 0 });
    }
    const ang = a * 2;
    wheel(48, 126, ang);
    wheel(120, 126, ang);
    for (let i = 0; i < 2; i++) {
      part(() => { path(arc(i ? 120 : 48, 125, 25, 24, Math.PI * 1.08, Math.PI * 1.92), cyl(20, 100, 150, 100, 14, RED), 5); }, { key: "fender" + i, dy: jig });
    }
    twinkle(t, 8, 134, 58);
    twinkle(t, 30, 40, 104, "#ffffff", "#8a0c24");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_tin_fire_truck_hi;
},
function(){
const korfball_wicker_basket_hi = (() => {
  // コーフボール籠　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const YEL = R("6a3404 a86004 dc9408 ffc416 ffe448 fff8a4");
  const POLE = R("545c84 848cb0 b4bcd6 dce2f2 f8faff ffffff");
  const ORANGE = R("5a1408 98300a d85410 ff7c1c ffa844 ffd490");
  const METAL = R("22203c 40405e 686c8c 9ca2c0 d8def0");
  const GRASS = R("10342a 1a562e 2a7e34 4aaa3c 86d04c d0f07c");
  function ballAt(x, y, r, spin) {
    part(() => {
      ell(x, y, r, r, ball(x - 2, y - 2, r + 3, r + 3, ORANGE, speck(0.16)));
      for (const off of [0, Math.PI / 2]) {
        const q = spin + off;
        const p0 = [x + Math.cos(q) * r, y + Math.sin(q) * r], p1 = [x - Math.cos(q) * r, y - Math.sin(q) * r];
        const m = [x - Math.sin(q) * r * 0.55, y + Math.cos(q) * r * 0.55];
        path(bez(p0, m, m, p1), C("#6a1c08"));
      }
      ell(x - 5, y - 6, 3, 2, C("#ffe0b0"), -0.6);
    }, { rim: 0.2 });
  }
  function weaveWall(front) {
    const cx = 72, top = 52, bot = 94;
    for (let y = top; y <= bot + 9; y++) {
      const k = (y - top) / (bot - top), rx = 30 - Math.min(1, k) * 4;
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, lip = Math.sqrt(Math.max(0, 1 - u * u)) * 8;
        const yt = top + lip * (front ? 1 : -1), yb = bot + lip;
        if (front ? (y < yt || y > yb) : (y < yt || y > top + lip)) continue;
        const col = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * 8), row = Math.floor((y - lip) / 6);
        const over = (col + row) & 1, vy = ((y - lip) % 6 + 6) % 6;
        let l = 0.66 - u * 0.3 - u * u * 0.22 + (over ? (vy < 2 ? 0.2 : vy > 4 ? -0.3 : 0.02) : -0.22) + (noise(x * 0.5, y * 0.2) - 0.5) * 0.18;
        if (!front) l -= 0.42;
        px(x, y, pick(YEL, l, x, y));
      }
    }
  }
  const art = (t, a) => {
    // 芝と土台
    part(() => {
      ell(94, 147, 46, 7, ball(94, 144, 52, 14, GRASS, speck(0.4)));
      for (let i = 0; i < 26; i++) { const x = 52 + i * 3.3, h = 4 + hash(i, 2) * 6; cap(x, 147, x + (hash(2, i) - 0.5) * 4, 147 - h, 1, 0.5, flat(0.4 + hash(i, i) * 0.5, GRASS)); }
    }, { key: "grass" });
    part(() => {
      ell(112, 143, 17, 6, ball(108, 140, 20, 9, METAL));
      for (const x of [101, 123]) { ell(x, 143, 2, 1.5, C("#e8ecfa")); }
      cap(112, 141, 112, 36, 5, 5, cyl(112, 141, 112, 36, 6, POLE, speck(0.05)));
      ell(112, 34, 7, 5, ball(111, 33, 9, 7, METAL));
      for (const y of [124, 130]) rect(107, y, 11, 2, C("#e8443c"));
      cap(96, 70, 112, 70, 3, 3, cyl(96, 70, 112, 70, 4, METAL));
      cap(97, 90, 111, 108, 2.5, 2.5, cyl(97, 90, 111, 108, 4, METAL));
      rect(105, 64, 14, 4, flat(0.5, METAL)); rect(105, 106, 14, 4, flat(0.45, METAL));
    }, { key: "pole" });
    // 籠の奥側
    part(() => {
      weaveWall(false);
      ell(72, 52, 28, 7, flat(0.1, R("301804 4a2804 643808 7e4c0c")));
      path(arc(72, 52, 30, 8, Math.PI, TAU), cyl(42, 48, 102, 48, 8, YEL), 4);
    }, { key: "back" });
    // ボールの道筋：上から籠を抜けて落ち、弾んで戻る
    let x, y, spin = a * 2;
    if (t < 12) { x = 72; y = 27 + (t / 12) ** 2 * 15; }
    else if (t < 24) { x = 72; y = 42 + (t - 12) * 5.03; }
    else if (t < 31) { x = 72; y = 102.4 + ((t - 24) / 7) * 32; }
    else {
      const k = (t - 31) / 17, s = 1 - k;
      const P0 = [72, 134], P1 = [10, 122], P2 = [20, 14], P3 = [72, 27];
      x = s * s * s * P0[0] + 3 * s * s * k * P1[0] + 3 * s * k * k * P2[0] + k * k * k * P3[0];
      y = s * s * s * P0[1] + 3 * s * s * k * P1[1] + 3 * s * k * k * P2[1] + k * k * k * P3[1];
    }
    const squash = t === 31 ? 1 : 0;
    ballAt(x, y + squash * 2, 13, spin);
    // 籠の前側と縁
    const shake = t >= 17 && t < 26 ? (t % 2 ? 1 : -1) : 0;
    part(() => { weaveWall(true); }, { key: "front", dx: shake, rim: 0.22 });
    part(() => {
      path(arc(72, 52, 30, 8, 0, Math.PI), cyl(42, 60, 102, 60, 9, YEL), 5);
      path(arc(72, 94, 26, 8, 0, Math.PI), cyl(46, 101, 98, 101, 8, YEL), 5);
      for (let i = 1; i < 12; i++) {
        const q = i / 12 * Math.PI;
        px(72 + Math.cos(q) * 30, 52 + Math.sin(q) * 8, C("#8a4c04"));
        px(72 + Math.cos(q) * 26, 94 + Math.sin(q) * 8, C("#8a4c04"));
      }
      ell(42, 52, 2.5, 2.5, C("#ffe448")); ell(102, 52, 2.5, 2.5, C("#ffc416"));
    }, { key: "rims", dx: shake });
    if (t >= 24 && t < 30) part(() => { path([[58, 106], [55, 118]], C("#ffffff"), 2); path([[86, 106], [89, 118]], C("#ffffff"), 2); }, { line: "#d85410", rim: 0 });
    if (t >= 30 && t < 36) {
      const k = t - 30;
      part(() => { for (const d of [-1, 1]) ell(72 + d * (16 + k * 4), 143 - k, 4 - k * 0.5, 3 - k * 0.4, C("#e8d8a8")); }, { line: "#7a6040", rim: 0 });
    }
    twinkle(t, 18, 98, 46);
    twinkle(t, 40, 112, 31, "#d8e8ff", "#545c84");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return korfball_wicker_basket_hi;
},
function(){
const fishing_chest_waders_hi = (() => {
  // 胴長靴　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const GREEN = R("08201c 0e382a 165438 227446 3c9656 6cba70 b0e098");
  const BOOT = R("1c0c10 36181a 5a2a20 824228 ac6234 d89050");
  const STRAP = R("121a22 1e2c34 304248 486064 688480 98b4a8");
  const METAL = R("3a3450 686488 9c9cbc d0d4e8 ffffff");
  const WATER = R("1a64b4 34a0e0 74d0f8 c4f2ff ffffff");
  const cloth = (x, y) => (((x + y * 2) & 3) === 0 ? -0.05 : 0) + (noise(x * 0.2, y * 0.08) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.08 : 0);
  const art = (t, a) => {
    const sw = Math.round(Math.sin(a) * 2.4);
    // 肩紐
    part(() => {
      const l = bez([63, 58], [60, 42], [50 + sw, 30], [58 + sw, 20]);
      const r = bez([101, 58], [104, 42], [114 + sw, 30], [106 + sw, 20]);
      for (const pts of [l, r]) {
        path(pts, cyl(pts[0][0], 58, pts[20][0], 20, 6, STRAP, weave), 9);
        path(pts, (x, y) => (y % 5 < 3 ? C("#a8c8b4") : 0));
      }
      cap(58 + sw, 20, 72 + sw, 27, 4, 4, cyl(58, 20, 72, 27, 5, STRAP));
      cap(106 + sw, 20, 92 + sw, 27, 4, 4, cyl(92, 27, 106, 20, 5, STRAP));
    });
    // 本体
    part(() => {
      const body = [[56, 52], [108, 52], [112, 72], [114, 92], [112, 112], [108, 134], [89, 134], [86, 110], [82, 96], [78, 110], [75, 134], [56, 134], [52, 112], [50, 92], [52, 72]];
      poly(body, lin(54, 80, 0.82, 114, 96, 0.22, GREEN, cloth));
      path(bez([64, 100], [66, 112], [62, 122], [66, 132]), C("#0e382a"), 2);
      path(bez([60, 100], [60, 112], [57, 122], [60, 130]), C("#6cba70"));
      path(bez([99, 102], [96, 114], [101, 122], [97, 132]), C("#0c2e24"), 2);
      path([[82, 78], [82, 96]], C("#0e382a"), 2);
      path([[84, 80], [84, 95]], C("#6cba70"));
      for (const [x0, x1] of [[58, 70], [94, 108]]) { path(bez([x0, 112], [x0 + 3, 116], [x1 - 4, 108], [x1, 112]), C("#0c2e24")); }
    }, { key: "body", rim: 0.32 });
    // 胸当ての縁と胸ポケット
    part(() => {
      cap(57, 53, 107, 53, 3, 3, cyl(57, 53, 107, 53, 5, GREEN));
      for (let x = 60; x < 106; x += 5) rect(x, 57, 3, 1, C("#c4e8a8"));
    }, { key: "hem" });
    part(() => {
      poly([[66, 61], [98, 61], [97, 79], [93, 83], [71, 83], [67, 79]], lin(66, 60, 0.75, 98, 86, 0.3, GREEN, cloth));
      poly([[65, 60], [99, 60], [99, 67], [82, 72], [65, 67]], lin(66, 60, 0.95, 98, 72, 0.5, GREEN, cloth));
      path([[68, 70], [82, 74], [96, 70]], (x, y) => (x % 4 < 2 ? C("#c4e8a8") : 0));
      ell(82, 68, 2.5, 2.5, ball(82, 68, 3, 3, METAL));
    }, { key: "pocket", shadow: true });
    part(() => {
      rect(50, 87, 65, 8, cyl(50, 91, 114, 91, 7, STRAP, weave));
      poly([[75, 85], [90, 85], [90, 97], [75, 97]], lin(75, 84, 0.95, 90, 99, 0.25, METAL));
      rect(79, 89, 7, 4, C("#304248")); rect(79, 90, 10, 2, C("#d0d4e8"));
      for (const x of [56, 62, 68, 98, 104]) px(x, 91, C("#d0d4e8"));
    }, { key: "belt", shadow: true });
    // 肩の留め金
    part(() => {
      for (const x of [62, 102]) {
        poly([[x - 7, 46], [x + 7, 46], [x + 6, 60], [x - 6, 60]], lin(x - 6, 46, 0.95, x + 7, 62, 0.25, METAL));
        rect(x - 3, 49, 6, 4, C("#1e2c34")); rect(x - 3, 56, 6, 2, C("#686488"));
        px(x - 5, 48, C("#ffffff"));
      }
    }, { key: "buckle", shadow: true });
    // 長靴
    for (const side of [-1, 1]) {
      const cx = 82 + side * 17;
      part(() => {
        poly([[cx - 11, 128], [cx + 11, 128], [cx + 11, 138], [cx + 11 + side * 9, 141], [cx + 11 + side * 11, 147], [cx - 11 + side * 9, 147], [cx - 11 + side * 2, 138]],
          ball(cx - 4, 134, 24, 18, BOOT, grainy));
        cap(cx - 11 + side * 8, 150, cx + 11 + side * 9, 150, 3, 3, cyl(cx - 12, 150, cx + 12, 150, 5, R("160c10 2a1a1c 443030 644a40")));
        for (let k = -2; k <= 2; k++) rect(cx + side * 8 + k * 6 - 1, 152, 3, 2, C("#1c0c10"));
        cap(cx - 11, 129, cx + 11, 129, 2.5, 2.5, cyl(cx - 11, 129, cx + 11, 129, 4, GREEN));
        for (let k = 0; k < 3; k++) { path([[cx - 4, 133 + k * 3], [cx + 4, 134 + k * 3]], C("#e8b868")); }
      }, { key: "boot" + side });
    }
    // 足元の水しぶき
    for (let i = 0; i < 14; i++) {
      const k = ((t + i * 41 % 24) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 82 + side * (26 + (i % 7) * 3 + k * 15);
      const y = 148 - Math.sin(k * Math.PI) * (10 + (i * 7) % 20);
      const r = 3.6 - k * 2.4;
      part(() => {
        ell(x, y, r, r * 1.25, ball(x, y, r + 1, r + 2, WATER));
        px(x - 1, y - 1, C("#ffffff"));
      }, { line: "#165090", rim: 0 });
    }
    for (const side of [-1, 1]) {
      const w = 13 + (t % 12);
      part(() => { path(arc(82 + side * 23, 154, w, 3.5, side > 0 ? -0.6 : Math.PI - 0.6, side > 0 ? 0.9 : Math.PI + 0.6), C("#74d0f8"), 2); }, { line: "#1a64b4", rim: 0 });
    }
    twinkle(t, 10, 102, 50);
    twinkle(t, 32, 54, 140, "#c4f2ff", "#1a64b4");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fishing_chest_waders_hi;
},
function(){
const black_currant_cassis_hi = (() => {
  // カシスオレンジ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const GLASSR = R("3c5c8c 6a92bc 9cc4e0 cceaf6 f4ffff");
  const ORANGE = R("8a2804 c84a08 f46c10 ff9220 ffb83c ffd870 fff0b0");
  const CASSIS = R("1a0422 340838 520e52 78166a a42078 cc3884");
  const BERRY = R("0e0620 1e0e38 341c58 543484 8460b4 c0a0e0");
  const LEAF = R("0e3420 1a5c2c 2e8a34 58b83c a0e060");
  const STRAW = R("5a0c24 9c1830 dc3448 ff6c70 ffc0b8");
  const half = y => 35 - (y - 34) * 0.1;
  const art = (t, a) => {
    const boundary = x => 82 + Math.sin(x * 0.13 + a) * 3 + Math.sin(x * 0.29 - a * 2) * 1.6;
    // 奥の縁とストロー
    part(() => { path(arc(72, 34, 35, 7, Math.PI, TAU), flat(0.6, GLASSR), 3); }, { key: "backrim", line: "#2a4470" });
    part(() => {
      cap(78, 112, 108, 12, 3.5, 3.5, cyl(78, 112, 108, 12, 4, STRAW));
      for (let k = 0; k < 6; k++) { const y = 20 + k * 11, x = 108 - (y - 12) * 0.3; path([[x - 4, y], [x + 3, y - 2]], C("#fff0e8"), 2); }
    }, { key: "straw" });
    // 液体二層
    part(() => {
      for (let y = 44; y <= 139; y++) {
        const h = half(y) - 4;
        for (let x = Math.ceil(72 - h); x <= 72 + h; x++) {
          const u = (x - 72) / h, b = boundary(x);
          const d = y - b + (noise(x * 0.14 + Math.sin(a), y * 0.09) - 0.5) * 16;
          let l = 0.72 - u * 0.2 - u * u * 0.34 + (noise(x * 0.18, y * 0.07 - Math.cos(a)) - 0.5) * 0.24;
          if (d < -7) px(x, y, pick(ORANGE, l + (y < 50 ? 0.2 : 0) + 0.06, x, y));
          else if (d < 0) px(x, y, pick(ORANGE, l - 0.3, x, y));
          else if (d < 8) px(x, y, pick(CASSIS, l + 0.34 - d * 0.02, x, y));
          else px(x, y, pick(CASSIS, l - Math.min(0.35, (d - 8) * 0.008) + (y > 130 ? 0.12 : 0), x, y));
        }
      }
      ell(72, 44, half(44) - 4, 4, lin(46, 40, 0.95, 100, 48, 0.55, ORANGE));
    }, { rim: 0, line: "" });
    // 氷
    for (const [cx, cy, s, rot, ph] of [[55, 56, 13, -0.3, 0], [82, 52, 14, 0.25, 2], [72, 71, 11, 0.6, 4]]) {
      const oy = Math.round(Math.sin(a + ph) * 2);
      const pts = [[-1, -0.8], [-0.7, -1], [0.8, -0.95], [1, -0.7], [0.95, 0.75], [0.7, 1], [-0.8, 0.95], [-1, 0.7]].map(p => turn(cx + p[0] * s, cy + oy + p[1] * s, cx, cy + oy, rot));
      part(() => {
        const face = lin(cx - s, cy - s, 0.98, cx + s, cy + s, 0.35, R("e06a10 ff9a28 ffc050 ffe090 fff8d8"));
        poly(pts, (x, y) => ((x + y) % 2 === 0 && Math.hypot(x - cx, y - cy - oy) < s * 0.55 ? pick(ORANGE, 0.62, x, y) : face(x, y)));
        path([pts[0], turn(cx - s * 0.6, cy + oy - s * 0.6, cx, cy + oy, rot), turn(cx + s * 0.6, cy + oy - s * 0.55, cx, cy + oy, rot)], C("#ffffff"));
        path([turn(cx - s * 0.6, cy + oy - s * 0.6, cx, cy + oy, rot), turn(cx - s * 0.55, cy + oy + s * 0.6, cx, cy + oy, rot)], C("#fff4c8"));
      }, { line: "#c85a10", rim: 0.45 });
    }
    // 泡
    for (let i = 0; i < 11; i++) {
      const k = ((t + i * 13) % 48) / 48;
      const y = 134 - k * 62, x = 46 + hash(i, 4) * 52 + Math.sin(k * TAU * 2 + i) * 2;
      const c = y > 88 ? C("#f094d8") : C("#fff0c0");
      if (i % 3 === 0) { path(arc(x, y, 2.4, 2.4, 0, TAU), c); px(x - 1, y - 1, C("#ffffff")); } else rect(x, y, 2, 2, c);
    }
    // グラス
    part(() => {
      for (const s of [-1, 1]) cap(72 + s * 35, 34, 72 + s * 25, 138, 2, 2, flat(s < 0 ? 0.85 : 0.5, GLASSR));
      path(arc(72, 34, 35, 7, 0, Math.PI), cyl(37, 44, 107, 44, 7, GLASSR), 3);
      poly([[47, 139], [97, 139], [96, 149], [88, 153], [56, 153], [48, 149]], lin(48, 138, 0.95, 98, 155, 0.2, GLASSR));
      path(arc(72, 140, 25, 4, 0, Math.PI), C("#f4ffff"), 2);
      path([[57, 147], [57, 150]], C("#ffffff"), 2); path([[76, 149], [86, 147]], C("#ffffff"));
    }, { key: "glass", line: "#24365c", rim: 0.2 });
    path([[44, 46], [49, 100]], C("#ffffff"), 3); path([[50, 108], [52, 130]], C("#fff0ff"), 2);
    path([[98, 50], [93, 118]], C("#ffd8a0"));
    for (let i = 0; i < 12; i++) {
      const x = 44 + hash(i, 9) * 54, y = 60 + hash(9, i) * 70, k = (t + i * 7) % 48;
      if (k < 12) { px(x, y, C("#ffffff")); px(x, y + 1, C("#ffffff")); if (k > 3 && k < 9) { px(x - 1, y, C("#ffffff")); px(x + 1, y, C("#ffffff")); px(x, y - 1, C("#ffffff")); } }
    }
    // オレンジの輪切り
    part(() => {
      ell(37, 36, 21, 21, ball(34, 32, 30, 30, ORANGE, speck(0.2)));
      ell(37, 36, 17.5, 17.5, C("#fff0c4"));
      for (let i = 0; i < 9; i++) {
        const q = i / 9 * TAU + 0.2;
        const P = (r, d) => [37 + Math.cos(q + d) * r, 36 + Math.sin(q + d) * r];
        poly([P(3, 0), P(14, -0.29), P(15.5, 0), P(14, 0.29)], lin(24, 24, 0.95, 52, 52, 0.45, ORANGE, speck(0.4)));
        px(...P(11, -0.1), C("#fff0b0")); px(...P(9, 0.06), C("#fff0b0"));
      }
      ell(37, 36, 3, 3, C("#ffe49c"));
    }, { key: "slice", shadow: true });
    // 黒すぐりの実と葉
    part(() => {
      poly([[118, 126], [128, 108], [146, 104], [154, 110], [146, 124], [132, 130]], lin(122, 108, 0.95, 148, 128, 0.25, LEAF, speck(0.2)));
      path([[120, 126], [136, 116], [150, 110]], C("#c8f078"));
      for (const [x, y] of [[130, 116], [138, 112], [142, 118]]) path([[x, y], [x + 2, y + 5]], C("#1a5c2c"));
      path(bez([120, 130], [118, 118], [112, 116], [108, 112]), C("#6a8a2c"), 2);
    }, { key: "leaf" });
    part(() => { ell(116, 140, 11, 11, ball(113, 137, 13, 13, BERRY)); rect(112, 135, 3, 2, C("#f0e0ff")); ell(119, 146, 2, 1.5, C("#0e0620")); px(118, 145, C("#c0a0e0")); }, { key: "b1" });
    part(() => { ell(137, 141, 11, 11, ball(134, 138, 13, 13, BERRY)); rect(133, 136, 3, 2, C("#f0e0ff")); ell(141, 146, 2, 1.5, C("#0e0620")); px(140, 145, C("#c0a0e0")); }, { key: "b2" });
    part(() => { ell(128, 129, 10, 10, ball(125, 126, 12, 12, BERRY)); rect(124, 124, 3, 2, C("#f0e0ff")); ell(131, 133, 1.5, 1.5, C("#0e0620")); }, { key: "b3", shadow: true });
    twinkle(t, 4, 100, 36, "#e0f8ff", "#3c5c8c");
    twinkle(t, 28, 45, 70);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return black_currant_cassis_hi;
},
function(){
const ceramic_house_incense_hi = (() => {
  // 陶器の家香炉　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const ROOFR = R("4e0618 82101c bc2420 e63e2c ff704c ffac84");
  const WALL = R("8a7498 bcaabc e4d6d4 f8eee0 fffcf2");
  const WOODR = R("2a0e12 4c1e18 78361c a85a28 d48a48");
  const TEAL = R("0a2c40 10506a 1a7e90 2cacb0 68d8cc c0fae8");
  const SMOKE = R("9c98c0 c0bedc e0e0f4 f6f6ff ffffff");
  const art = (t, a) => {
    // 受け皿
    part(() => {
      ell(78, 139, 66, 15, lin(20, 128, 0.85, 130, 156, 0.2, TEAL, speck(0.08)));
      ell(78, 135, 60, 11, lin(30, 126, 0.3, 120, 146, 0.85, TEAL));
      path(arc(78, 139, 63, 13, 0.15, Math.PI - 0.15), C("#1a7e90"), 2);
      path(arc(78, 141, 59, 12, 0.5, 2.0), C("#c0fae8"), 2);
      for (let i = 0; i < 9; i++) { const q = 0.35 + i * 0.3, x = 78 + Math.cos(q) * 64, y = 141 + Math.sin(q) * 13; ell(x, y, 2, 1.5, C("#e8fff8")); }
    }, { key: "dish" });
    // 煙突
    part(() => {
      poly([[104, 38], [120, 38], [120, 80], [104, 68]], cyl(112, 30, 112, 90, 10, ROOFR, speck(0.14)));
      for (let y = 48; y < 76; y += 7) path([[104, y], [120, y]], C("#e8b8a0"));
      for (let y = 41; y < 72; y += 7) path([[110 + ((y / 7 | 0) % 2) * 4, y], [110 + ((y / 7 | 0) % 2) * 4, y + 6]], C("#e8b8a0"));
      rect(101, 32, 22, 7, cyl(101, 35, 123, 35, 6, ROOFR));
      ell(112, 32, 9, 2.5, C("#2a0810"));
    }, { key: "chimney" });
    // 壁
    part(() => {
      poly([[35, 76], [78, 42], [121, 76], [121, 136], [35, 136]], lin(40, 70, 0.92, 128, 126, 0.34, WALL, speck(0.07)));
      path([[44, 96], [48, 103], [46, 108], [50, 114]], C("#bcaabc")); path([[48, 103], [54, 105]], C("#bcaabc"));
      path([[112, 122], [106, 126], [109, 133]], C("#8a7498"));
      for (let x = 35; x < 121; x += 14) { poly([[x, 128], [x + 12, 128], [x + 12, 136], [x, 136]], lin(x, 128, 0.7, x + 12, 138, 0.2, WALL, speck(0.3))); }
    }, { key: "wall", shadow: true });
    // 灯る小窓と扉
    const flick = (t % 16 < 8 ? 0 : 0.07) + Math.sin(a * 4) * 0.04;
    const glow = R("b85a08 e88a10 ffb828 ffe060 fff8c0");
    const pane = (cx, cy, rx, ry) => {
      part(() => {
        ell(cx, cy, rx + 3, ry + 3, ball(cx, cy, rx + 6, ry + 6, WOODR));
        const paint = lin(cx, cy - ry, 0.72 + flick, cx + rx, cy + ry, 0.45 + flick, glow);
        ell(cx, cy, rx, ry, (x, y) => (Math.hypot(x - cx, y - cy) < rx * 0.6 ? pick(glow, 0.92 + flick, x, y) : paint(x, y)));
        path([[cx, cy - ry], [cx, cy + ry]], C("#6a2a14"), 2); path([[cx - rx, cy], [cx + rx, cy]], C("#6a2a14"), 2);
      }, { rim: 0.2 });
    };
    pane(51, 106, 9, 10);
    pane(105, 106, 9, 10);
    pane(78, 70, 7, 7);
    part(() => {
      const door = lin(66, 96, 0.8, 92, 136, 0.2, WOODR, wood(Math.PI / 2));
      ell(78, 104, 12, 12, door); rect(66, 104, 25, 32, door);
      path([[72, 95], [72, 134]], C("#4c1e18")); path([[78, 93], [78, 134]], C("#4c1e18")); path([[84, 95], [84, 134]], C("#4c1e18"));
      rect(67, 109, 8, 3, C("#3c2838")); rect(67, 124, 8, 3, C("#3c2838"));
      ell(86, 117, 2.5, 2.5, ball(86, 117, 3, 3, R("7a4a08 d89a1c ffd84a fff6b0")));
    }, { key: "door", line: "#2a0e12" });
    part(() => {
      rect(62, 135, 33, 5, lin(62, 135, 0.8, 95, 140, 0.35, WALL, speck(0.2)));
      for (const [x, s] of [[36, 1], [120, -1]]) {
        for (let i = 0; i < 6; i++) ell(x + s * (i % 3) * 5, 132 - Math.floor(i / 3) * 5, 5, 4, ball(x + s * (i % 3) * 5 - 1, 130 - Math.floor(i / 3) * 5, 7, 6, R("0e3420 1a5c2c 2e8a34 58b83c a0e060"), speck(0.3)));
        for (const [ox, oy] of [[1, -6], [9, -1], [4, 2]]) { ell(x + s * ox, 130 + oy, 2, 2, C("#ff8ab0")); px(x + s * ox, 130 + oy, C("#ffe870")); }
      }
    }, { key: "shrub" });
    // 三角屋根
    part(() => {
      const p = [[78, 24], [140, 74], [136, 84], [126, 86], [78, 47], [30, 86], [20, 84], [16, 74]];
      poly(p, (x, y) => {
        const s = Math.abs(x - 78), v = y - 24 - s * 0.8;
        const row = Math.floor(v / 8), u = ((s + row * 4) % 9 + 9) % 9, fr = v - row * 8;
        const scal = fr + Math.abs(u - 4) * 0.5;
        const l = (x < 78 ? 0.72 : 0.5) + (scal > 7.5 ? -0.3 : scal < 3 ? 0.14 : 0) + (u === 0 ? -0.18 : 0) + (hash(Math.floor((s + row * 4) / 9), row) - 0.5) * 0.12;
        return pick(ROOFR, l, x, y);
      });
      cap(78, 25, 18, 74, 3.5, 3.5, cyl(78, 25, 18, 74, 4, ROOFR));
      cap(78, 25, 138, 74, 3.5, 3.5, cyl(78, 25, 138, 74, 4, ROOFR));
      ell(78, 25, 6, 6, ball(78, 25, 7, 7, TEAL));
    }, { key: "roof", shadow: true, rim: 0.3 });
    // くるんと昇るお香の煙
    for (let i = 7; i >= 0; i--) {
      const k = ((t + i * 6) % 48) / 48;
      const x = 112 + Math.sin(k * TAU * 1.4) * (3 + k * 13) + k * 8;
      const y = 29 - k * 19;
      const r = k < 0.75 ? 2.6 + k * 6 : 7.1 - (k - 0.75) * 24;
      if (r < 1) continue;
      part(() => { ell(x, y + 1, r, r * 0.85, ball(x - 1, y - 1, r + 2, r + 2, SMOKE)); }, { line: "#605c98", rim: 0 });
    }
    path(bez([112, 30], [106, 22], [118, 18], [114, 12 + Math.sin(a * 2) * 2]), C("#ffffff"), 2);
    twinkle(t, 14, 36, 62);
    twinkle(t, 36, 134, 126, "#c0fae8", "#10506a");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_house_incense_hi;
},
function(){
const flint_nodule_split_hi = (() => {
  // 火打石の割れ原石　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const CHALK = R("5c4c5c 8c7a7c bcaa9c ded0b8 f4ecd8 fffcf0");
  const FLINT = R("0c0c1a 191a2e 2a2c46 404462 5e6486 868eae c0c8e0");
  const EARTH = R("1c1420 342a38 524654 7a6c78 a89ca0");
  const art = (t, a) => {
    const gap = Math.round(1.5 - 1.5 * Math.cos(a));
    // 左：石灰皮の塊
    part(() => {
      const p = [[18, 92], [22, 68], [34, 48], [52, 36], [69, 40], [76, 54], [73, 80], [78, 108], [69, 130], [48, 138], [30, 128], [20, 112]];
      const base = ball(42, 80, 48, 62, CHALK, (x, y) => grainy(x, y) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.34);
      poly(p, base);
      for (let i = 0; i < 22; i++) {
        const x = 24 + hash(i, 21) * 42, y = 50 + hash(21, i) * 76, r = 1 + hash(i, i) * 2.6;
        ell(x, y, r, r * 0.8, C("#8c7a7c"));
        path(arc(x, y, r, r * 0.8, 0.2, 2.4), C("#fffcf0"));
        if (r > 2) ell(x - 0.5, y - 0.5, r * 0.5, r * 0.4, C("#5c4c5c"));
      }
      path(bez([30, 52], [40, 66], [32, 74], [38, 90]), C("#8c7a7c"));
      path(bez([52, 104], [46, 112], [54, 120], [48, 132]), C("#8c7a7c"));
    }, { key: "cortex", dx: -gap, rim: 0.3 });
    // 右：貝殻状の断面
    const face = [[86, 40], [102, 25], [122, 29], [137, 45], [147, 72], [142, 100], [130, 122], [110, 136], [90, 128], [83, 108], [88, 84], [81, 62]];
    const inner = face.map(p => [116 + (p[0] - 116) * 0.84, 80 + (p[1] - 80) * 0.87]);
    part(() => {
      poly(face.map(p => [p[0] + 5, p[1] + 5]), ball(116, 80, 46, 66, CHALK, grainy));
      poly(face, lin(90, 30, 1.0, 142, 130, 0.4, CHALK, speck(0.3)));
      poly(inner, (x, y) => {
        const r = Math.hypot((x - 90) * 0.9, y - 46) + noise(x * 0.07, y * 0.07) * 9;
        const w = (r % 15) / 15;
        const l = 0.62 - (x - 84) / 260 - (y - 40) / 360 + (w < 0.16 ? 0.24 : w < 0.34 ? 0.08 : w > 0.78 ? -0.2 : -0.02) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.985 ? 0.3 : 0);
        return pick(FLINT, l, x, y);
      });
      path([inner[0], inner[1], inner[2]], C("#e8f0ff"), 2);
      path([inner[11], inner[0]], C("#aeb8d8"), 2);
      path([inner[7], inner[8], inner[9]], C("#05050f"), 2);
      path([inner[3], inner[4], inner[5]], C("#0c0c1a"));
      path([[94, 56], [100, 46], [112, 40]], C("#c0c8e0"), 2);
      ell(96, 54, 4, 2, C("#868eae"), -0.8);
    }, { key: "face", dx: gap, shadow: true, rim: 0.2 });
    // 鋭い縁を走る銀光
    const edge = [inner[9], inner[10], inner[11], inner[0], inner[1], inner[2], inner[3], inner[4]];
    const lens = [];
    let total = 0;
    for (let i = 1; i < edge.length; i++) { lens.push(Math.hypot(edge[i][0] - edge[i - 1][0], edge[i][1] - edge[i - 1][1])); total += lens[i - 1]; }
    const head = (t / 32) * total;
    if (t < 36) {
      for (let k = 0; k < 26; k++) {
        let s = head - k;
        if (s < 0 || s > total) continue;
        let i = 0;
        while (s > lens[i] && i < lens.length - 1) { s -= lens[i]; i++; }
        const x = edge[i][0] + (edge[i + 1][0] - edge[i][0]) * s / lens[i] + gap, y = edge[i][1] + (edge[i + 1][1] - edge[i][1]) * s / lens[i];
        rect(x - 1, y - 1, k < 8 ? 3 : 2, k < 8 ? 3 : 2, C(k < 10 ? "#ffffff" : "#c8d4f4"));
      }
    }
    // 剥片
    const chip = (pts, ramp, key) => part(() => {
      poly(pts, lin(pts[0][0], pts[0][1] - 4, 0.9, pts[2][0], pts[2][1] + 4, 0.15, ramp, speck(0.2)));
      path([pts[0], pts[1]], C("#e8f0ff"));
      path([pts[1], [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2 + 2]], ramp[ramp.length - 4]);
    }, { key, shadow: true });
    chip([[70, 148], [82, 132], [94, 147], [82, 153]], FLINT, "c1");
    chip([[98, 150], [104, 141], [118, 148], [108, 154]], FLINT, "c2");
    chip([[126, 146], [136, 134], [147, 145], [137, 153]], CHALK, "c3");
    chip([[28, 148], [36, 141], [46, 150], [36, 154]], CHALK, "c4");
    for (let i = 0; i < 9; i++) { const x = 46 + i * 12 + hash(i, 33) * 6, y = 150 + hash(33, i) * 4; part(() => { ell(x, y, 2.5, 1.8, ball(x, y, 4, 3, EARTH)); }, { key: "d" + i }); }
    twinkle(t, 6, 105 + gap, 34, "#d8e4ff", "#404462");
    twinkle(t, 20, 90 + gap, 70, "#d8e4ff", "#404462");
    twinkle(t, 34, 140 + gap, 52, "#d8e4ff", "#404462");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return flint_nodule_split_hi;
},
function(){
const sistrum_egypt_rattle_hi = (() => {
  // 古代楽器シストラム　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const GOLD = R("4a2204 7e4408 b87410 e8a81c ffd444 fff29c ffffe0");
  const BRONZE = R("2c1408 54280a 845014 b07c24 d8ac48");
  const LAPIS = R("08104a 10207c 1c3cb4 2c68dc 60a4f4 b8e0ff");
  const RED = R("58081c 9a1426 d8302e f86848 ffb490");
  const art = (t, a) => {
    const sw = Math.sin(a * 3) * 0.17;
    const T = (x, y) => turn(82 + (x - 82) * 0.92, 144 + (y - 144) * 0.92, 82, 144, sw);
    const rod = (x0, y0, x1, y1, r, ramp) => { const p = T(x0, y0), q = T(x1, y1); cap(p[0], p[1], q[0], q[1], r, r, cyl(p[0], p[1], q[0], q[1], r + 0.5, ramp, brushed)); };
    const orb = (x, y, rx, ry, ramp) => { const p = T(x, y); ell(p[0], p[1], rx, ry, ball(p[0], p[1], rx + 2, ry + 2, ramp), sw); };
    const shape = (pts, paint) => poly(pts.map(p => T(p[0], p[1])), paint);
    // U字の枠
    part(() => {
      const L = bez([62, 100], [52, 74], [42, 46], [54, 28], 14), Top = bez([54, 28], [66, 10], [98, 10], [110, 28], 16), Rr = bez([110, 28], [122, 46], [112, 74], [102, 100], 14);
      const pts = L.concat(Top.slice(1), Rr.slice(1)).map(p => T(p[0], p[1]));
      for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4.6, 4.6, cyl(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 5.4, GOLD, speck(0.08)));
      for (const [x, y] of [[50, 46], [59, 23], [105, 23], [114, 46], [59, 90], [105, 90]]) orb(x, y, 2, 2, LAPIS);
      orb(82, 12, 6, 6, RED);
    }, { rim: 0.2 });
    // 三本の横棒と円盤
    const bars = [40, 59, 78];
    for (let i = 0; i < 3; i++) {
      const y = bars[i];
      const slide = Math.sin(a * 3 + 1.1 + i * 0.7) * 4;
      part(() => {
        rod(38, y + 1, 126, y - 1, 2, BRONZE);
        const h0 = T(38, y + 1), h1 = T(126, y - 1);
        path(arc(h0[0] - 2, h0[1] + 3, 3.5, 3.5, Math.PI * 0.2, Math.PI * 1.6), flat(0.75, GOLD), 3);
        path(arc(h1[0] + 2, h1[1] - 3, 3.5, 3.5, Math.PI * 1.2, Math.PI * 2.6), flat(0.6, GOLD), 3);
      });
      for (let j = 0; j < 2; j++) {
        const x = 68 + j * 27 + slide * (j ? 1 : 0.8) + (i % 2) * 2;
        part(() => {
          orb(x + 3, y, 5, 10, BRONZE);
          orb(x - 2, y, 5.5, 11, GOLD);
          orb(x - 2, y, 2, 4, BRONZE);
          const p = T(x - 4, y - 6); rect(p[0], p[1], 2, 3, C("#ffffff"));
        }, { shadow: true });
      }
    }
    // ハトホル女神の飾り
    part(() => {
      for (const s of [-1, 1]) {
        shape([[82 + s * 11, 104], [82 + s * 22, 108], [82 + s * 26, 122], [82 + s * 20, 130], [82 + s * 17, 122], [82 + s * 10, 120]], lin(56, 104, 0.8, 110, 130, 0.25, LAPIS));
        for (let k = 0; k < 3; k++) path([T(82 + s * 13, 108 + k * 6), T(82 + s * 23, 111 + k * 6)], C("#ffd444"));
        orb(82 + s * 22, 130, 3.5, 3.5, GOLD);
      }
      shape([[62, 96], [102, 96], [96, 108], [68, 108]], lin(64, 94, 0.9, 100, 110, 0.25, GOLD, brushed));
      for (let k = 0; k < 6; k++) orb(68 + k * 5.6, 102, 2, 2.5, k % 2 ? RED : LAPIS);
      orb(82, 116, 11, 11, R("9a5a14 cc8a28 f0b848 ffdc80 fff4c0"));
      shape([[71, 110], [82, 105], [93, 110], [90, 112], [74, 112]], flat(0.4, LAPIS));
      for (const s of [-1, 1]) {
        path([T(82 + s * 7, 114), T(82 + s * 2.5, 114)], C("#2a0e0c"), 2);
        const e = T(82 + s * 4, 116); px(e[0], e[1], C("#2a0e0c"));
      }
      path([T(82, 116), T(82, 120)], C("#b87410"));
      path([T(78, 122), T(82, 123), T(86, 122)], C("#9a1426"), 2);
    }, { shadow: true });
    // 持ち手
    part(() => {
      shape([[73, 127], [91, 127], [88, 136], [87, 148], [91, 152], [73, 152], [77, 148], [76, 136]], cyl(...T(82, 120), ...T(82, 155), 11, GOLD, brushed));
      for (const y of [130, 135, 147]) { path([T(75, y), T(89, y)], C("#7e4408"), 2); path([T(76, y - 2), T(88, y - 2)], C("#fff29c")); }
      orb(82, 141, 3, 4, LAPIS);
      orb(82, 153, 9, 3.5, GOLD);
    }, { rim: 0.3 });
    // しゃらんと鳴る音の波
    const ring = (t % 8) / 8;
    if (Math.abs(sw) > 0.07) {
      const s = sw > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) {
        const r = 47 + k * 8 + ring * 3;
        part(() => { path(arc(82 + s * 6, 64, r, r * 0.85, s > 0 ? -0.34 : Math.PI - 0.34, s > 0 ? 0.34 : Math.PI + 0.34), C(k ? "#ffd444" : "#fff29c"), 2); }, { line: "#a86a10", rim: 0 });
      }
    }
    twinkle(t, 3, 46, 36);
    twinkle(t, 19, 116, 56);
    twinkle(t, 35, 96, 16);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sistrum_egypt_rattle_hi;
},
function(){
const park_dog_waste_station_hi = (() => {
  // 愛犬マナー柱　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const GREEN = R("061c18 0c3428 145038 1e724a 34985c 68c078 b4e8a8");
  const BAG = R("0c2c80 1650c0 2680ec 50b0ff a0dcff e8fbff");
  const METAL = R("26243c 46465e 72728c a4a8bc dce0ec");
  const GRASSR = R("10342a 1a562e 2a7e34 4aaa3c 86d04c d0f07c");
  const art = (t, a) => {
    // 地面
    part(() => {
      ell(78, 148, 52, 6, ball(74, 144, 62, 15, R("2c1a20 4c3230 705040 98745a c4a07c"), speck(0.4)));
      poly([[68, 139], [96, 139], [100, 150], [64, 150]], lin(70, 136, 0.85, 96, 154, 0.2, METAL, speck(0.14)));
      for (const x of [72, 92]) ell(x, 147, 2.5, 2, ball(x, 148, 3, 3, METAL));
    }, { key: "ground" });
    // 支柱
    part(() => {
      cap(82, 34, 82, 142, 6, 6, cyl(82, 34, 82, 142, 7, GREEN, speck(0.08)));
      for (const y of [76, 138]) rect(75, y, 15, 4, cyl(82, y - 20, 82, y + 20, 8, METAL));
    }, { key: "post" });
    // 袋の箱
    part(() => {
      poly([[56, 24], [62, 16], [102, 16], [108, 24], [108, 72], [104, 76], [60, 76], [56, 72]], lin(60, 24, 0.82, 110, 76, 0.22, GREEN, speck(0.08)));
      poly([[52, 24], [60, 12], [104, 12], [112, 24], [108, 27], [56, 27]], lin(60, 10, 1.0, 108, 28, 0.35, GREEN));
      path([[59, 30], [59, 70]], C("#68c078")); path([[105, 30], [105, 70]], C("#0c3428"));
      for (const [x, y] of [[61, 31], [103, 31], [61, 71], [103, 71]]) { ell(x, y, 1.5, 1.5, C("#a4a8bc")); px(x - 1, y - 1, C("#ffffff")); }
    }, { key: "box", shadow: true });
    // 肉球マーク
    part(() => {
      ell(82, 45, 17, 17, ball(80, 42, 24, 24, R("9aa89c c4d0bc e4ecd8 f8fcee ffffff")));
      const pad = ball(82, 48, 14, 14, GREEN);
      ell(82, 50, 7.5, 6, pad); ell(77, 52, 3.5, 3.5, pad); ell(87, 52, 3.5, 3.5, pad);
      ell(72, 44, 3, 4, pad, -0.5); ell(78, 37, 3.2, 4.4, pad, -0.15); ell(86, 37, 3.2, 4.4, pad, 0.15); ell(92, 44, 3, 4, pad, 0.5);
    }, { key: "paw", rim: 0.2 });
    // 取り出し口と青い袋
    part(() => { rect(69, 65, 26, 6, flat(0.35, METAL)); rect(71, 67, 22, 2, C("#12101c")); }, { key: "slot" });
    const f1 = Math.sin(a * 2) * 5, f2 = Math.sin(a * 2 - 1.3) * 7;
    part(() => {
      const top = bez([86, 67], [100, 66], [108, 74 + f1], [126, 70 + f2], 14);
      const bot = bez([80, 69], [92, 84], [106, 84 + f1], [118, 90 + f2], 14);
      const paint = lin(84, 66, 0.9, 120, 92, 0.3, BAG, (x, y) => Math.sin((x * 0.5 - y * 0.2) - a * 4) * 0.2);
      poly(top.concat(bot.slice().reverse()), paint);
      path(bez([84, 69], [96, 74], [106, 78 + f1], [120, 81 + f2]), C("#e8fbff"));
      path(bez([86, 72], [94, 80], [102, 81 + f1], [112, 85 + f2]), C("#1650c0"));
    }, { line: "#0a1c58" });
    // 回収箱
    part(() => {
      poly([[57, 94], [107, 94], [104, 134], [100, 137], [64, 137], [60, 134]], cyl(82, 80, 82, 150, 30, GREEN, speck(0.1)));
      for (let x = 67; x <= 97; x += 10) { path([[x, 100], [x + (82 - x) * 0.07, 131]], C("#0c3428"), 2); path([[x + 2, 100], [x + 2 + (82 - x) * 0.07, 131]], C("#68c078")); }
      path([[62, 133], [102, 133]], C("#0c3428"), 2);
    }, { key: "bin", shadow: true });
    part(() => {
      cap(57, 91, 107, 91, 4, 4, cyl(57, 91, 107, 91, 5, METAL));
      poly([[61, 87], [67, 82], [97, 82], [103, 87]], lin(64, 80, 0.95, 100, 90, 0.3, GREEN));
      cap(76, 82, 88, 82, 2, 2, cyl(76, 82, 88, 82, 3, METAL));
    }, { key: "lid", shadow: true });
    // 草と花
    for (const [gx, gy, n, ph] of [[36, 150, 8, 0], [120, 150, 9, 2], [60, 152, 4, 4]]) {
      part(() => {
        for (let i = 0; i < n; i++) {
          const x = gx + (i - n / 2) * 3.2, h = 9 + hash(i, gx) * 13, lean = (i - n / 2) * 1.4 + Math.sin(a + ph + i * 0.3) * 2;
          cap(x, gy, x + lean, gy - h, 1.8, 0.4, flat(0.35 + hash(gx, i) * 0.6, GRASSR));
        }
      }, { line: "#0c2820" });
    }
    for (const [x, y, c, ph] of [[36, 128, "#ff8ab0", 0], [128, 132, "#fff0f8", 2], [116, 140, "#ffa8c8", 4]]) {
      const fx = x + Math.round(Math.sin(a + ph) * 1.6);
      part(() => {
        path([[x, 148], [fx, y]], C("#4aaa3c"), 2);
      }, { line: "#0c2820", rim: 0 });
      part(() => {
        for (let i = 0; i < 5; i++) { const q = i * TAU / 5 - 1.57; ell(fx + Math.cos(q) * 4, y + Math.sin(q) * 4, 3, 3, C(c)); }
        ell(fx, y, 2.5, 2.5, C("#ffd030")); px(fx - 1, y - 1, C("#fff8c0"));
      }, { line: "#8a2a5c" });
    }
    twinkle(t, 12, 64, 16, "#d0ffd8", "#1e724a");
    twinkle(t, 34, 108, 91, "#d8e8ff", "#46465e");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return park_dog_waste_station_hi;
},
function(){
const hot_spring_mud_pot_hi = (() => {
  // 坊主地獄の泥池　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const ROCK = R("26080c 4a1410 7a2816 a84420 d26c34 ee9c58 ffcc8c");
  const MUD = R("4c4458 6e6878 928e98 b4b0b4 d2cec8 ece8dc fffcf0");
  const STEAM = R("a8a4c8 c8c8e4 e4e6f6 f8faff ffffff");
  const rockAt = (x, y, rx, ry, seed) => {
    const pts = [];
    for (let i = 0; i < 9; i++) { const q = i / 9 * TAU, k = 0.82 + hash(i, seed) * 0.34; pts.push([x + Math.cos(q) * rx * k, y + Math.sin(q) * ry * k]); }
    part(() => {
      poly(pts, ball(x - 2, y - 2, rx * 1.3, ry * 1.3, ROCK, (a, b) => grainy(a, b) * 1.3 + (noise(a * 0.13, b * 0.13) - 0.5) * 0.24));
      path([[x - rx * 0.5, y - ry * 0.2], [x - rx * 0.1, y + ry * 0.1], [x + rx * 0.1, y + ry * 0.5]], C("#4a1410"));
      path([[x - rx * 0.6, y - ry * 0.45], [x - rx * 0.1, y - ry * 0.65]], C("#ffcc8c"), 2);
    }, { key: "rk" + seed, rim: 0.3, shadow: true });
  };
  const art = (t, a) => {
    // 奥の岩
    for (let i = 0; i < 9; i++) { const q = Math.PI + (i + 0.5) / 9 * Math.PI; rockAt(82 + Math.cos(q) * 54, 105 + Math.sin(q) * 32, 12 + hash(i, 1) * 3, 11 + hash(1, i) * 3, i + 3); }
    // 泥の面
    const grow = t < 30 ? t / 30 : 0;
    part(() => {
      ell(82, 108, 55, 31, (x, y) => {
        const dx = (x - 82) / 55, dy = (y - 108) / 32, d = Math.hypot(dx, dy);
        const rip = Math.sin(Math.hypot(x - 80, (y - 108) * 1.75) * 0.42 - a * 4);
        let l = 0.62 - dy * 0.12 - dx * 0.1 + rip * 0.12 * (1 - d * 0.5) + (noise(x * 0.07 + Math.sin(a) * 0.8, y * 0.11 + Math.cos(a) * 0.8) - 0.5) * 0.3;
        if (d > 0.88) l -= 0.28;
        return pick(MUD, l, x, y);
      });
    }, { line: "#32283c", rim: 0 });
    // 小さな泡
    for (const [x, y, ph, m] of [[50, 100, 0, 5], [112, 104, 17, 6], [104, 124, 31, 5], [58, 122, 40, 4.5], [112, 88, 9, 3.5]]) {
      const k = ((t + ph) % 48);
      if (k < 26) {
        const r = 1.5 + (k / 26) * m;
        part(() => { ell(x, y - r * 0.35, r, r * 0.8, ball(x - 1, y - r * 0.6, r + 2, r + 2, MUD)); px(x - r * 0.4, y - r * 0.8, C("#ffffff")); }, { line: "#5c5468", rim: 0 });
      } else if (k < 34) {
        const r = m + (k - 26) * 1.3;
        path(arc(x, y, r, r * 0.45, 0, TAU), C("#ece8dc"));
        path(arc(x, y, r - 2, (r - 2) * 0.45, 0, TAU), C("#6e6878"));
      }
    }
    // 中央の大泡
    if (t < 31) {
      const r = 7 + Math.pow(grow, 0.8) * 24;
      const wob = Math.sin(t * 1.4) * grow;
      part(() => {
        const paint = ball(78, 106 - r * 0.7, r * 1.35, r * 1.3, MUD, (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12);
        ell(82, 112 - r * 0.45, r + wob, r * 0.82 - wob, (x, y) => (y <= 112 + Math.sqrt(Math.max(0, 1 - ((x - 82) / (r + wob)) ** 2)) * r * 0.24 ? paint(x, y) : 0));
        ell(82 - r * 0.42, 112 - r * 0.86, r * 0.22, r * 0.12, C("#ffffff"), -0.6);
        px(82 - r * 0.62, 112 - r * 0.6, C("#ffffff"));
      }, { line: "#4c4458", rim: 0.2, shadow: true });
      path(arc(82, 112, r + 4, r * 0.32 + 2, 0.1, Math.PI - 0.1), C("#6e6878"), 2);
    } else {
      const k = (t - 31) / 17;
      const r = 24 + k * 24;
      path(arc(82, 110, r, r * 0.45, 0, TAU), C("#fffcf0"), k < 0.5 ? 3 : 1);
      path(arc(82, 110, r * 0.66, r * 0.3, 0, TAU), C("#6e6878"), 2);
      if (k < 0.6) {
        for (let i = 0; i < 11; i++) {
          const q = i / 11 * TAU + 0.3, s = k / 0.6;
          const x = 82 + Math.cos(q) * (14 + s * 28), y = 108 + Math.sin(q) * (6 + s * 10) - Math.sin(s * Math.PI) * (20 + hash(i, 8) * 18);
          const rr = 4.5 - s * 2.4;
          part(() => { ell(x, y, rr, rr, ball(x - 1, y - 1, rr + 2, rr + 2, MUD)); }, { line: "#4c4458", rim: 0 });
        }
      }
      if (k > 0.15) { const rr = 7 * (k - 0.15); part(() => { ell(82, 108, rr * 1.6 + 2, rr * 0.5 + 2, ball(80, 105, 14, 8, MUD)); }, { line: "#6e6878" }); }
    }
    // 手前の岩
    for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9 * Math.PI; rockAt(82 + Math.cos(q) * 55, 112 + Math.sin(q) * 29, 13 + hash(i, 6) * 2, 10 + hash(6, i) * 3, i + 40); }
    rockAt(27, 108, 10, 12, 61); rockAt(137, 108, 10, 12, 62);
    // 湯気
    for (const [bx, by, ph, amp] of [[46, 72, 0, 1], [82, 62, 16, 1.25], [118, 74, 32, 1]]) {
      for (let i = 2; i >= 0; i--) {
        const k = ((t + ph + i * 16) % 48) / 48;
        const x = bx + Math.sin(k * TAU + ph) * 6, y = by - k * 44 * amp;
        const r = (2 + Math.sin(k * Math.PI) * 6) * amp;
        if (y - r < 16) continue;
        part(() => {
          const paint = ball(x - 2, y - 2, r * 2, r * 2, STEAM);
          ell(x, y, r, r * 0.8, paint); ell(x + r * 0.7, y + 2, r * 0.65, r * 0.55, paint); ell(x - r * 0.6, y + 3, r * 0.55, r * 0.5, paint);
        }, { line: "#76729c", rim: 0 });
      }
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hot_spring_mud_pot_hi;
}
]);

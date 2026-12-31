window.pixelBatch("8611-mono",[
function(){
const gui_ship_wind_compass_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };

  const draw = t => {
    const ph = t / 48 * TAU;
    // 外周をめぐる風矢印
    for (let k = 0; k < 3; k++) {
      const a = ph / 3 * 1 + k * TAU / 3 + Math.sin(ph * 2) * 0.05;
      const band = [];
      for (let i = 0; i <= 14; i++) { const b = a + i * 0.105; band.push([78 + Math.cos(b) * 66, 78 + Math.sin(b) * 66, b]); }
      const out = band.map(([x, y, b], i) => [78 + Math.cos(b) * (63 + i * 0.6), 78 + Math.sin(b) * (63 + i * 0.6)]);
      const inn = band.map(([x, y, b], i) => [78 + Math.cos(b) * (61 - i * 0.12), 78 + Math.sin(b) * (61 - i * 0.12)]).reverse();
      P(out.concat(inn), (x, y) => (hash(x >> 1, y >> 1) < 0.15 ? 0.15 : 0.68), 2);
      const b = a + 14 * 0.105, h = b + 0.27;
      P([[78 + Math.cos(b) * 74, 78 + Math.sin(b) * 74], [78 + Math.cos(h) * 66, 78 + Math.sin(h) * 66], [78 + Math.cos(b) * 55, 78 + Math.sin(b) * 55]], 0.12 + 0.5 * flash(t, k * 16, 16), 2);
      A(78, 78, 65, 65, a + 0.35, a + 1.25, 1.4, 0);
    }
    // 真鍮の丸枠
    E(78, 78, 53, 53, (x, y) => {
      const l = ((x - 78) + (y - 78)) / 106;
      return clamp(0.34 + l * 0.6);
    }, 3);
    A(78, 78, 49, 49, 3.3, 4.6, 2.5, 0);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      E(78 + Math.cos(a) * 47.5, 78 + Math.sin(a) * 47.5, 2.4, 2.4, i % 4 ? 0.05 : 1, 1);
    }
    E(78, 78, 42, 42, (x, y) => (y > 98 ? 0.6 : clamp(0.42 - (y - 40) / 150)), 2);
    // 帆船
    const roll = Math.sin(ph * 2) * 0.07;
    at(78, 98 + Math.sin(ph * 2 + 1) * 1.6, roll, () => {
      L([[0, -4], [0, -52]], 3, 1, 1);
      L([[-18, -6], [-18, -38]], 2.4, 1, 1);
      const puff = 4 + Math.sin(ph * 2) * 2;
      const sail = (x0, x1, y0, y1) => {
        P([[x0, y0], [x1, y0], [x1 + puff, (y0 + y1) / 2], [x1, y1], [x0, y1], [x0 + puff, (y0 + y1) / 2]], (u, v) => (u > x1 - 4 + puff * 0.5 ? 0.3 : v > y1 - 3 ? 0.2 : 0), 2);
      };
      sail(-8, 12, -46, -32); sail(-11, 15, -28, -9);
      sail(-28, -14, -34, -10);
      P([[18, -8], [19, -34], [31, -10]], 0.05, 2);
      P([[0, -52], [13, -49], [0, -45]], 0.75, 1);
      P([[-33, -5], [34, -7], [24, 7], [-24, 8]], (u, v) => (v < -2 ? 0.2 : 0.75), 2);
      for (let i = -16; i <= 16; i += 8) E(i, 2, 1.8, 1.8, 0, 0);
      L([[32, -7], [39, -13]], 2, 1);
    });
    // 波
    for (let row = 0; row < 3; row++) {
      const p = [];
      for (let x = -30 + row * 5; x <= 30 - row * 5; x += 3) p.push([78 + x, 104 + row * 6 + Math.sin(x / 5 + ph * 2 + row * 2) * 2]);
      L(p, 1.8, 0, 1);
    }
    // 方位の指針
    P([[78, 17], [85, 31], [78, 28], [71, 31]], 0.85, 2);
    spark(48, 40, 9 * flash(t, 8)); spark(112, 114, 8 * flash(t, 30));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.91);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_ship_wind_compass_mono;
},
function(){
const veh_grape_harvest_tractor_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }
  function grad(y0, y1, a, b) { return (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0)); }

  const draw = t => {
    const ph = t / 48 * TAU, hop = Math.round(Math.abs(Math.sin(ph * 2)) * 4);
    const bunch = (x, y) => {
      [[-5, 0], [0, -1], [5, 0], [-2.5, 5], [2.5, 5], [0, 10]].forEach(([a, b]) => E(x + a, y + b, 3.6, 3.6, sph(x + a, y + b, 3.6, 3.6, 0.3, 1), 1));
    };
    const leaf = (x, y, r, a) => {
      at(x, y, a, () => {
        P([[0, -r], [r * 0.45, -r * 0.4], [r, -r * 0.3], [r * 0.6, r * 0.2], [r * 0.6, r * 0.8], [0, r * 0.5], [-r * 0.6, r * 0.8], [-r * 0.6, r * 0.2], [-r, -r * 0.3], [-r * 0.45, -r * 0.4]],
          (u, v) => (u < 0 ? 0.12 : 0.42), 2);
        L([[0, r * 0.5], [0, -r * 0.6]], 1, 1);
      });
    };
    // 中央のぶどう垣根
    for (const x of [66, 90]) R(x - 2, 92, 4, 46, 0.6, 2);
    for (let i = 0; i < 9; i++) leaf(56 + i * 5.5, 98 + (i % 3) * 8, 9, Math.sin(ph * 2 + i) * 0.18 + (i % 2 ? 0.4 : -0.4));
    bunch(64, 118); bunch(80, 112); bunch(92, 122);
    at(0, -hop, 0, () => {
      // 長い脚柱
      for (const x of [34, 112]) {
        R(x, 62, 12, 58, cyl(x, x + 12, 0.15, 0.85), 2, 2);
        R(x + 2, 80, 8, 4, 0.1, 1); R(x + 2, 96, 8, 4, 0.1, 1);
      }
      // 上の車体
      R(26, 55, 104, 18, (x, y) => (y < 60 ? 0.15 : 0.66), 3, 5);
      for (let x = 34; x < 124; x += 11) E(x, 67, 1.6, 1.6, 0, 1);
      // 運転席
      P([[46, 54], [50, 22], [104, 22], [112, 54]], 0.68, 3);
      P([[54, 49], [57, 28], [76, 28], [76, 49]], grad(28, 49, 0.02, 0.3), 2);
      P([[81, 28], [99, 28], [105, 49], [81, 49]], grad(28, 49, 0.02, 0.3), 2);
      L([[58, 44], [68, 31]], 2, 0); L([[86, 45], [96, 31]], 1.6, 0);
      E(68, 40, 6, 6, 0.25, 2); P([[60, 49], [63, 45], [73, 45], [76, 49]], 0.8, 1);
      R(44, 16, 66, 8, (x, y) => (y < 19 ? 0 : 0.3), 2, 3);
      E(66, 13, 5, 4, sph(66, 13, 5, 4, 0, 0.9), 2);
      R(110, 34, 6, 22, cyl(110, 116, 0.2, 0.9), 2);
    });
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48;
      E(116 + q * 0.5, 30 - q * 0.45, 2 + q * 0.11, 2 + q * 0.09, q < 26 ? 0.1 : 0.5, 1);
    }
    // 回転する大きなタイヤ
    const wheel = (x, y, r, spin) => {
      E(x, y, r, r, 0.88, 3);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + spin;
        L([[x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)], [x + Math.cos(a + 0.18) * r, y + Math.sin(a + 0.18) * r]], 2, 0);
      }
      E(x, y, r * 0.55, r * 0.55, sph(x, y, r * 0.55, r * 0.55, 0, 0.6), 2);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + spin;
        L([[x, y], [x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45]], 2.4, 1);
      }
      E(x, y, 3.5, 3.5, 0, 2);
    };
    const spin = t / 48 * TAU / 5 * 2;
    wheel(50, 122, 13, spin); wheel(108, 122, 13, spin);
    wheel(31, 124 - hop / 3, 19, spin); wheel(127, 124 - hop / 3, 19, spin);
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 12) % 24;
      E(20 - q * 0.4, 142 - q * 0.3, 3 - q * 0.1, 2.5 - q * 0.08, 0.3, 1);
    }
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.95);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_grape_harvest_tractor_mono;
},
function(){
const med_sterile_tray_wrap_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };

  const art = t => {
    const ph = t / 48 * TAU, br = Math.sin(ph) * 2.2;
    const cloth = (base) => (x, y) => base + (hash(x, y) < 0.1 ? 0.28 : 0) + ((x + y) % 4 === 0 ? 0.06 : 0);
    // 側面・前面・上面
    P([[106, 74], [140, 48 - br], [142, 92 - br], [108, 128]], cloth(0.66), 3);
    P([[16, 72 - br], [106, 74 - br], [108, 128], [20, 122]], cloth(0.36), 3);
    P([[16, 72 - br], [52, 38 - br], [140, 48 - br], [106, 74 - br]], cloth(0.1), 3);
    // 折り重なる布の角
    P([[16, 72 - br], [68, 72.5 - br], [52, 100], [19, 108]], cloth(0.22), 2);
    P([[106, 74 - br], [58, 73 - br], [78, 104], [107, 114]], cloth(0.46), 2);
    L([[20, 74 - br], [50, 97]], 1.4, 0); L([[104, 77 - br], [80, 100]], 1.4, 0);
    L([[52, 40 - br], [66, 56 - br], [98, 60 - br], [138, 49 - br]], 1.4, 1);
    L([[110, 122], [128, 92], [139, 90 - br]], 1.4, 1);
    L([[24, 118], [46, 110], [70, 118], [104, 122]], 1.4, 1);
    // 白い封テープ
    P([[62, 73 - br], [98, 42.8 - br], [120, 45.5 - br], [86, 74 - br]], 0, 2);
    P([[62, 73 - br], [86, 74 - br], [88, 127], [64, 126]], (x, y) => (x > 82 ? 0.14 : 0), 2);
    for (let y = 80; y < 124; y += 6) { L([[65, y - br * 0.4], [68, y - br * 0.4]], 1.4, 1); L([[81, y - br * 0.4], [84, y - br * 0.4]], 1.4, 1); }
    // 小さな印(滅菌インジケータ)
    R(68, 86, 13, 13, 0.6, 2, 3);
    L([[71, 93], [74, 96], [79, 89]], 2.2, 0);
    for (const y of [106, 111, 116]) L([[69, y], [80, y + 0.3]], 1.4, 1);
    // 通り抜ける光沢
    const g0 = -10 + (t / 48) * 90;
    const y0 = 126 - g0;
    if (y0 > 80 && y0 < 122) L([[65, y0 + 3], [85, y0 - 5]], 3.5, 0, 1);
    spark(62 + (t / 48) * 56, 73 - (t / 48) * 28 - br, 10 * Math.sin(t / 48 * Math.PI));
    spark(30, 40, 9 * flash(t, 6)); spark(132, 126, 9 * flash(t, 24)); spark(116, 26, 8 * flash(t, 36));
    E(72, 130, 46, 3.5, 0.55, 0);
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_sterile_tray_wrap_mono;
},
function(){
const body_duck_serrated_bill_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 両端の太さが違う丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, ol) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function grad(y0, y1, a, b) { return (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0)); }

  const draw = t => {
    const ph = t / 48 * TAU, open = (1 - Math.cos(ph * 2)) / 2;
    // 頭と首
    C(40, 66, 28, 134, 18, 21, sph(28, 96, 34, 60, 0, 0.55), 3);
    E(46, 56, 34, 33, sph(38, 46, 46, 44, 0, 0.55), 3);
    for (let i = 0; i < 6; i++) A(24 + (i % 3) * 9, 100 + i * 6, 6, 4, 0.3, 2.6, 1.3, 1);
    L([[40, 25], [34, 12], [44, 17], [48, 10], [51, 22]], 2.4, 1, 1);
    E(50, 46, 10, 11, 0, 2);
    if (t % 48 < 43) { E(52, 47, 6.5, 8, 1, 0); E(49.5, 43, 2.6, 3, 0, 0); E(54, 51, 1.2, 1.2, 0, 0); }
    else { L([[43, 47], [51, 50], [59, 47]], 3, 1); }
    for (let i = 0; i < 3; i++) L([[38 + i * 6, 66], [34 + i * 6, 72]], 1.6, 1);
    const teeth = (x0, x1, y, dir) => {
      for (let x = x0; x < x1; x += 7) P([[x, y], [x + 3, y + dir * 8], [x + 6, y]], 0, 1);
    };
    // 下くちばし
    at(66, 78, open * 0.34, () => {
      P([[-2, -2], [70, 0], [76, 6], [68, 16], [40, 20], [10, 16], [-4, 8]], grad(0, 20, 0.35, 0.82), 3);
      P([[4, -1], [68, 1], [66, 6], [6, 6]], 0.92, 1);
      teeth(12, 66, 2, -1);
      L([[14, 14], [46, 17], [66, 12]], 1.6, 0);
    });
    // 上くちばし
    at(66, 70, -open * 0.12, () => {
      P([[-4, -20], [14, -22], [34, -8], [60, -6], [76, -2], [80, 6], [72, 10], [60, 6], [-2, 6]], (x, y) => {
        let k = 0.08 + clamp((y + 14) / 24) * 0.45;
        return hash(x | 0, y | 0) < 0.06 ? k + 0.4 : k;
      }, 3);
      P([[6, 4], [60, 4], [60, 9], [8, 9]], 0.75, 1);
      teeth(9, 62, 7, 1);
      E(24, -10, 7, 3, 1, 1, 0.35);
      P([[66, -3], [77, 1], [79, 6], [70, 8]], 0.82, 1);
      L([[0, -17], [13, -18], [32, -5], [58, -2]], 2.4, 0);
      L([[2, 1], [58, 1]], 1.4, 1);
    });
    // ぽろりと落ちる水滴
    for (const [o, x] of [[0, 128], [24, 106]]) {
      const q = (t + o) % 48, y = 96 + q * q * 0.028 + (x < 120 ? 4 : 0);
      if (q < 38) {
        const r = Math.min(6, 2 + q * 0.3);
        P([[x, y - r * 2], [x + r * 0.9, y - r * 0.3], [x + r * 0.7, y + r * 0.7], [x, y + r], [x - r * 0.7, y + r * 0.7], [x - r * 0.9, y - r * 0.3]], (u, v) => (u < x && v < y + 1 ? 0 : 0.3), 2);
      } else {
        const d = q - 38;
        for (const s of [-1, 0, 1]) E(x + s * (4 + d), 138 - (s ? d * 0.5 : d), 1.8, 1.8, 0, 1);
      }
    }
    A(116, 142, 20 + open * 6, 4, 0, TAU, 1.8, 1);
    A(116, 142, 9 + open * 3, 2, 0, TAU, 1.4, 1);
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.91);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_duck_serrated_bill_mono;
},
function(){
const play_japanese_karuta_fly_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };

  const draw = t => {
    // 畳
    const mat = [[30, 96], [126, 96], [150, 140], [6, 140]];
    P(mat, (x, y) => {
      const k = (y - 96) / 44, u = (x - 78) / (48 + k * 24);
      const weave = ((y | 0) % 3 === 0 ? 0.3 : 0) + ((Math.floor(u * 34) + (y | 0 >> 1)) % 5 === 0 ? 0.2 : 0);
      return 0.24 + weave;
    }, 3);
    P([[6, 140], [150, 140], [150, 147], [6, 147]], (x, y) => (((x | 0) % 6 < 3) === ((y | 0) % 6 < 3) ? 0.95 : 0.6), 2);
    // 並んだ絵札
    const card = (x, y, rot, kind, sx, sy) => {
      at(x, y, rot, () => {
        R(-13, -18, 26, 36, 0.88, 2, 2);
        R(-9, -14, 18, 28, 0, 0);
        R(-13, -18, 26, 2, 0.2, 0);
        if (kind === 0) {
          for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; E(Math.cos(a) * 4.5, -3 + Math.sin(a) * 4.5, 3, 3, 0.45, 1); }
          E(0, -3, 2, 2, 1, 0); L([[-7, 11], [-2, 6], [7, 9]], 1.6, 1);
        } else if (kind === 1) {
          E(2, -6, 5, 5, 0.3, 1);
          P([[-9, 14], [-2, 0], [3, 7], [5, 4], [9, 14]], 0.75, 0);
        } else if (kind === 2) {
          P([[0, -11], [7, -3], [0, 2], [-7, -3]], 0.6, 1);
          for (const k of [-5, 0, 5]) L([[k, 3], [k, 11]], 1.4, 1);
        } else {
          for (let i = 0; i < 3; i++) A(-4 + i * 4, -6 + i * 7, 5, 3.5, 3.4, 6, 1.6, 1);
          L([[5, -12], [5, -2]], 1.4, 1);
        }
      }, sx, sy);
    };
    [[38, 111, -0.1, 0], [62, 108, 0.04, 1], [95, 108, -0.03, 3], [119, 112, 0.12, 2]].forEach(([x, y, r, k]) => card(x, y, r, k, 0.92, 0.66));
    card(50, 130, 0.06, 2, 0.95, 0.62); card(107, 130, -0.08, 1, 0.95, 0.62);
    // 弾かれた札が弧を描いて飛ぶ
    const q = ((t + 15) % 48) / 48, air = q < 0.85 ? q / 0.85 : 1;
    const h = Math.sin(air * Math.PI);
    const x = 79 + Math.sin(air * TAU) * 24, y = 122 - h * 78;
    if (h > 0.15) {
      E(79 + Math.sin(air * TAU) * 14, 122, 15 - h * 6, 4 - h, 0.85, 0);
      for (let i = 1; i <= 2; i++) {
        const p = Math.max(0, air - i * 0.07);
        L([[79 + Math.sin(p * TAU) * 24 - 6, 126 - Math.sin(p * Math.PI) * 70], [79 + Math.sin(p * TAU) * 24 + 6, 124 - Math.sin(p * Math.PI) * 70]], 2.6 - i * 0.6, 1, 1);
      }
    }
    const flip = Math.cos(air * Math.PI);
    card(x, y, air * TAU + 0.12, 0, 1.3, 1.3 * (0.62 + 0.38 * Math.abs(flip) + h * 0.2));
    const hit = flash(t, 33, 12);
    if (hit > 0.2) for (const s of [-1, 1]) {
      for (const [a, b] of [[20, 0], [16, -12], [8, -20]]) L([[79 + s * a, 114 + b], [79 + s * (a + 12 * hit), 114 + b * (1 + hit * 0.6)]], 2.6, 1, 1);
    }
    spark(34, 52, 9 * flash(t, 14)); spark(124, 40, 10 * flash(t, 24)); spark(130, 78, 7 * flash(t, 36));
    spark(28, 24, 6 * flash(t, 30, 18));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.93);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_japanese_karuta_fly_mono;
},
function(){
const appl_electric_samovar_urn_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 両端の太さが違う丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, ol) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const art = t => {
    const ph = t / 48 * TAU;
    const steel = (x0, x1) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      if (u < 0.1) return 0.45;
      if (u < 0.22) return 0.14;
      if (u < 0.42) return 0;
      if (u < 0.62) return 0.2;
      if (u < 0.78) return 0.68;
      if (u < 0.88) return 0.92;
      return 0.3;
    };
    // 脚と台座
    for (const x of [46, 96]) P([[x + 3, 130], [x + 11, 130], [x + 14, 147], [x, 147]], cyl(x, x + 14, 0.2, 0.9), 2);
    R(40, 124, 76, 12, steel(40, 116), 3, 4);
    // 胴
    P([[50, 58], [106, 58], [117, 72], [115, 100], [104, 124], [52, 124], [41, 100], [39, 72]], steel(39, 117), 3);
    R(46, 56, 64, 8, steel(46, 110), 2, 3);
    A(78, 66, 40, 9, 0.25, 2.9, 1.6, 1); A(78, 108, 34, 9, 0.3, 2.85, 1.6, 1);
    for (let x = 54; x <= 102; x += 8) E(x, 117 + Math.sin((x - 54) / 48 * Math.PI) * 2, 1.8, 1.8, 0, 1);
    // 取っ手
    for (const s of [-1, 1]) {
      L(arcPts(78 + s * 41, 82, 14, 14, s > 0 ? -1.4 : 1.74, s > 0 ? 1.4 : 4.54, 14), 5, 1);
      E(78 + s * 42, 68, 5, 4, 0.7, 2); E(78 + s * 42, 96, 5, 4, 0.7, 2);
    }
    // 注ぎ口とレバー
    E(78, 84, 10, 10, sph(78, 84, 10, 10, 0.1, 0.8), 2);
    C(78, 85, 78, 99, 5.5, 4, cyl(72, 84, 0.2, 0.9), 2);
    L([[78, 80], [78, 72]], 4, 1);
    R(68, 70, 20, 7, 0.92, 2, 3); L([[71, 72], [80, 72]], 1.4, 0);
    const drop = (t % 16) / 16;
    E(78, 105 + drop * 14, 2.4, 3.2, 0.2, 2);
    // 赤ランプ
    const on = (Math.sin(ph * 2) + 1) / 2;
    E(98, 98, 5, 5, 0.75, 2); E(96.5, 96.5, 1.8, 1.8, 0, 0);
    if (on > 0.45) for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      L([[98 + Math.cos(a) * 8, 98 + Math.sin(a) * 8], [98 + Math.cos(a) * (8 + 4 * on), 98 + Math.sin(a) * (8 + 4 * on)]], 1.6, 1, 1);
    }
    // 上の小さな茶壺
    R(62, 47, 32, 10, steel(62, 94), 2, 2);
    L(arcPts(97, 35, 9, 10, -1.5, 1.6, 14), 4, 1);
    P([[64, 38], [52, 30], [46, 20], [53, 19], [58, 27], [68, 31]], 0.7, 2);
    E(79, 37, 19, 13, sph(74, 33, 23, 17, 0.12, 0.95), 3);
    for (let i = 0; i < 5; i++) E(67 + i * 6, 39 + Math.sin(i / 4 * Math.PI) * 2, 2, 2, 0, 0);
    E(79, 24, 10, 4, 0.55, 2);
    E(79, 18, 4, 4, sph(79, 18, 4, 4, 0, 0.8), 2);
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % 48) / 48;
      const x = 40 - q * 6 + Math.sin(q * 7 + i) * 6, y = 20 - q * 6 - i;
      const p = [];
      for (let k = 0; k <= 8; k++) p.push([x + Math.sin(k * 0.8 + ph * 2 + i * 2) * 3 - i * 6, y + 16 - k * 2 - q * 6]);
      if (q < 0.75) L(p, 3 - q * 2, 0, 1);
    }
    spark(56, 74, 8 * flash(t, 8)); spark(126, 46, 8 * flash(t, 28)); spark(28, 116, 7 * flash(t, 38));
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_samovar_urn_mono;
},
function(){
const stat_slide_index_card_box_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };

  let base = null, over, overAt;
  const draw = t => {
    const up = (1 - Math.cos(t / 48 * TAU)) / 2, lift = Math.round(up * 22);
    const wood = base => (x, y) => {
      let k = base;
      if ((((y + Math.sin(x / 11) * 2.5 + 300) % 7)) < 1.1) k += 0.24;
      return hash(x >> 2, y) < 0.06 ? k + 0.2 : k;
    };
    // 見出し付きカード
    const card = (x, y, tab, dark, raise) => {
      P([[x, y - raise], [x + 88, y - raise], [x + 88, y + 40], [x, y + 40]], 0.02, 2);
      R(x + tab, y - raise - 10, 24, 11, dark, 2, 2);
      R(x + tab + 5, y - raise - 6, 14, 2, dark > 0.5 ? 0 : 1, 0);
      for (let k = 7; k < 30; k += 6) L([[x + 7, y - raise + k], [x + 80, y - raise + k]], 1.2, 1);
    };
    // 動かない部分は初回だけ描き、下地と手前の2枚に分けて使い回す
    if (!base) {
      // 開いた蓋
      P([[30, 60], [38, 18], [138, 18], [130, 60]], wood(0.56), 3);
      P([[38, 56], [44, 25], [130, 25], [123, 56]], wood(0.3), 2);
      L([[41, 22], [135, 22]], 1.6, 0);
      for (const x of [58, 104]) R(x, 55, 12, 7, 0.1, 2, 2);
      // 箱の内側
      P([[16, 82], [32, 58], [130, 58], [142, 72], [122, 96]], 0.92, 3);
      card(36, 68, 6, 0.8, 0);
      card(33, 73, 34, 0.25, 0);
      card(30, 78, 58, 0.5, 0);
      base = g.slice(); g.fill(0);
      card(24, 89, 4, 0.82, 0);
      card(21, 94, 44, 0.22, 0);
      // 前板と側板
      P([[122, 96], [142, 72], [142, 122], [122, 146]], wood(0.7), 3);
      P([[14, 98], [122, 98], [122, 146], [14, 146]], wood(0.36), 3);
      L([[16, 101], [120, 101]], 2, 0);
      for (const x of [18, 108]) { R(x, 134, 11, 9, 0.12, 2, 1); E(x + 5.5, 138.5, 1.5, 1.5, 1, 0); }
      R(46, 109, 44, 20, 0.15, 2, 2);
      R(51, 113, 34, 12, 0, 1);
      L([[55, 117], [80, 117]], 1.6, 1); L([[58, 122], [76, 122]], 1.2, 1);
      A(68, 136, 9, 5, 0, Math.PI, 3, 1);
      over = g.slice(); overAt = over.reduce((a, v, i) => (v && a.push(i), a), []);
    }
    g.set(base);
    card(28, 82, 20, 0.55, lift);
    for (const i of overAt) g[i] = over[i];
    if (lift > 8) {
      for (const s of [-1, 1]) L([[60 + s * 30, 70 - lift], [60 + s * 30, 62 - lift]], 2, 1, 1);
    }
    spark(20, 42, 9 * flash(t, 16)); spark(146, 36, 7 * flash(t, 30)); spark(16, 70, 6 * flash(t, 2));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.94);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_slide_index_card_box_mono;
},
function(){
const furn_iron_bed_frame_brass_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }

  const draw = t => {
    const br = Math.sin(t / 24 * TAU), h = Math.round(br * 2.5);
    const pipe = (p, w = 5) => { L(p, w, 0, 2); };
    const knob = (x, y, r) => {
      E(x, y, r, r, sph(x, y, r, r, 0, 1), 2);
      E(x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.25, 0, 0);
      R(x - 3, y + r - 1, 6, 3, 0.6, 1);
    };
    // ヘッドボード
    pipe(arcPts(78, 46, 48, 24, Math.PI, TAU, 20), 6);
    pipe([[30, 88], [30, 42]], 7); pipe([[126, 88], [126, 42]], 7);
    pipe([[30, 58], [126, 58]], 4);
    for (const x of [48, 63, 93, 108]) pipe([[x, 84], [x, x === 48 || x === 108 ? 28 : 23]], 3.5);
    pipe(arcPts(78, 41, 14, 14, 0, TAU, 24), 3.5);
    E(78, 41, 4, 4, 0.55, 2);
    knob(30, 36, 8); knob(126, 36, 8); knob(56, 22, 7); knob(100, 22, 7);
    // 枕
    for (const x of [56, 100]) {
      E(x, 76 - h, 21, 11 + h * 0.4, sph(x - 4, 72 - h, 26, 16, 0, 0.55), 3);
      A(x, 76 - h, 15, 6, 0.5, 2.5, 1.2, 1);
    }
    // 格子布団
    const top = [[30, 84 - h], [126, 84 - h], [140, 116 - h], [16, 116 - h]];
    const check = (x, y) => {
      const d = (y - 84 + h) / 32, u = (x - 78) / (48 + d * 14);
      const a = ((Math.floor(u * 4.5 + 20) % 2) === 0), b = ((Math.floor(d * 3.2 + 10) % 2) === 0);
      return a && b ? 0.9 : a || b ? 0.5 : 0.06;
    };
    P(top, check, 3);
    P([[31, 84 - h], [125, 84 - h], [128, 92 - h], [28, 92 - h]], 0.04, 2);
    R(16, 116 - h, 124, 16 + h, (x, y) => clamp(0.55 + Math.sin(x / 8) * 0.28), 2, 3);
    A(78, 104 - h, 40, 7 + br, 0.3, 2.84, 1.2, 0);
    // フットボード
    pipe([[14, 146], [14, 106]], 7); pipe([[142, 146], [142, 106]], 7);
    pipe([[14, 130], [142, 130]], 4); pipe([[14, 141], [142, 141]], 3);
    for (let x = 30; x <= 126; x += 16) pipe([[x, 130], [x, 141]], 2.5);
    knob(14, 101, 7); knob(142, 101, 7);
    spark(27, 32, 10 * flash(t, 4)); spark(103, 18, 9 * flash(t, 18)); spark(129, 32, 8 * flash(t, 32));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.94);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_iron_bed_frame_brass_mono;
},
function(){
const dev_spring_reverb_tank_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU, ring = 0.3 + 0.7 * flash(t, 0, 36);
    // 奥の立ち上がりと箱
    P([[24, 36], [132, 36], [132, 50], [24, 50]], cyl(-30, 186, 0.1, 0.7), 3);
    P([[24, 50], [132, 50], [146, 112], [10, 112]], (x, y) => 0.82 + (y < 56 ? 0.15 : 0), 3);
    // 二本のばね
    const spring = (y, off) => {
      const amp = s => Math.sin(s * Math.PI) * Math.sin(ph * 4 + off) * 6 * ring + Math.sin(s * Math.PI * 3 - ph * 6 + off) * 2 * ring;
      const x0 = 38, x1 = 118;
      L([[26, y], [x0, y]], 2.4, 0);
      L([[x1, y], [130, y]], 2.4, 0);
      for (let i = 0; i < 17; i++) {
        const s = i / 17, x = x0 + s * (x1 - x0), yy = y + amp(s), y2 = y + amp(s + 1 / 17);
        L([[x, yy + 7], [x + 4, yy - 7]], 2.2, 0);
        L([[x + 4, yy - 7], [x + (x1 - x0) / 17, y2 + 7]], 1.2, 0);
      }
      // 両端の赤いコイル
      for (const x of [30, 126]) {
        R(x - 7, y - 10, 14, 20, cyl(x - 7, x + 7, 0.25, 0.85), 2, 3);
        for (let k = -6; k <= 6; k += 4) L([[x - 7, y + k], [x + 7, y + k + 1]], 1.6, 0);
        R(x - 8, y - 12, 16, 3, 0.05, 1); R(x - 8, y + 9, 16, 3, 0.05, 1);
      }
    };
    spring(66, 0); spring(95, 2.2);
    // 手前の金属の縁
    P([[10, 112], [146, 112], [144, 134], [12, 134]], (x, y) => {
      let k = y < 116 ? 0 : 0.14 + clamp((y - 116) / 20) * 0.45;
      return hash(x >> 3, y) < 0.14 ? k + 0.22 : k;
    }, 3);
    L([[24, 52], [12, 108]], 2.4, 0); L([[132, 52], [144, 108]], 1.6, 0);
    for (const x of [22, 134]) {
      E(x, 123, 6, 6, sph(x, 123, 6, 6, 0.05, 0.85), 2);
      L([[x - 3, 126], [x + 3, 120]], 1.6, 1);
    }
    R(40, 118, 40, 11, 0.9, 1, 3);
    for (let i = 0; i < 6; i++) E(46 + i * 6, 123.5, 1.8, 1.8, i <= Math.floor(ring * 5.5) ? 0 : 0.6, 0);
    for (const x of [94, 108]) { E(x, 123, 5, 5, 0.75, 2); E(x, 123, 1.8, 1.8, 0, 0); }
    // 共鳴の波
    const wavy = (y, dir) => {
      const p = [];
      for (let x = 48; x <= 108; x += 3) p.push([x, y + Math.sin(x / 5 - ph * 4 * dir) * 4 * ring]);
      L(p, 2, 1, 1);
    };
    wavy(24, 1); wavy(146, -1);
    for (const s of [-1, 1]) {
      A(78 + s * 40, 24, 10 + 4 * ring, 10, s > 0 ? -0.8 : 2.35, s > 0 ? 0.8 : 3.95, 2, 1, 1);
    }
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.97);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_spring_reverb_tank_mono;
},
function(){
const street_european_morris_column_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU;
    // 石畳と台座
    E(78, 139, 52, 9, (x, y) => (((x + (y >> 2) * 5) % 11) < 1.5 || (y % 4) < 1 ? 0.75 : 0.2), 2);
    R(45, 122, 66, 18, cyl(45, 111, 0.2, 0.9), 3, 4);
    R(49, 118, 58, 6, cyl(49, 107, 0.05, 0.8), 2, 2);
    // 円筒の柱とポスター
    R(50, 52, 56, 66, cyl(50, 106, 0.35, 0.95), 3);
    const poster = (x, w, base, kind) => {
      R(x, 60, w, 52, (u, v) => clamp(base + Math.max(0, (u - 92) / 30)), 2);
      const c = x + w / 2, ink = base > 0.4 ? 0 : 1;
      if (kind === 0) {
        E(c, 76, 6, 6, ink, 1);
        P([[c - 7, 104], [c - 3, 84], [c + 3, 84], [c + 7, 104]], ink, 1);
      } else if (kind === 1) {
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L([[c, 80], [c + Math.cos(a) * 10, 80 + Math.sin(a) * 10]], 2, ink); }
        E(c, 80, 4.5, 4.5, 1 - ink, 1);
        R(x + 3, 97, w - 6, 3, ink, 0); R(x + 5, 104, w - 10, 3, ink, 0);
      } else {
        P([[c - 5, 68], [c + 4, 74], [c - 3, 86], [c + 5, 100], [c - 6, 108]], ink, 1);
      }
    };
    poster(52, 13, 0.55, 2);
    poster(68, 24, 0.06, 1);
    poster(95, 9, 0.8, 0);
    // 軒の装飾
    R(44, 42, 68, 12, cyl(44, 112, 0.2, 0.95), 3, 2);
    for (let x = 48; x < 110; x += 8) E(x, 55, 3.6, 4, cyl(x - 4, x + 4, 0.1, 0.8), 1);
    for (let x = 52; x < 106; x += 12) R(x, 45, 6, 5, 0.05, 1);
    R(40, 37, 76, 6, cyl(40, 116, 0.05, 0.8), 2, 2);
    // 丸屋根
    shape(44, 12, 112, 38, (x, y) => ((x - 78) / 33) ** 2 + ((y - 37) / 24) ** 2 <= 1 && y <= 37, sph(70, 28, 44, 30, 0.2, 0.95), 3);
    for (const k of [-0.75, -0.35, 0.1, 0.55]) L(arcPts(78, 37, 33 * Math.abs(k) + 1, 23, k < 0 ? Math.PI : -1.571, k < 0 ? 4.712 : 0, 12), 1.4, 1);
    for (let x = 48; x <= 108; x += 6) P([[x - 3, 37], [x, 31], [x + 3, 37]], 0.1, 1);
    // 頂の飾り
    R(73, 11, 10, 5, 0.5, 2);
    E(78, 8, 5, 4, sph(78, 8, 5, 4, 0, 0.9), 2);
    // 光沢が柱をゆっくり通る
    const g0 = 52 + ((t % 48) / 48) * 52;
    L([[g0, 55], [g0, 57]], 2, 0);
    L([[g0, 62], [g0, 108]], 1.6, 0, 1);
    spark(78, 7, 10 * flash(t, 0, 18)); spark(56, 24, 8 * flash(t, 16)); spark(108, 44, 7 * flash(t, 30));
    // 舞う落ち葉
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % 48) / 48;
      const x = [22, 134, 30][i] + Math.sin(q * TAU + i) * 7, y = 44 + i * 16 + q * 46;
      at(x, y, Math.sin(q * TAU) * 1.2 + i, () => {
        E(0, 0, 6, 3.4, i % 2 ? 0.3 : 0.65, 2);
        L([[-9, 0], [4, 0]], 1.2, 1);
      });
    }
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.89);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_european_morris_column_mono;
}
]);

window.pixelBatch("8601-mono",[
function(){
const sport_weightlifting_belt_mono = (() => {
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
  function grad(y0, y1, a, b) { return (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0)); }

  const art = t => {
    const ph = t / 48 * TAU, turn = Math.sin(ph), bob = Math.round(Math.sin(ph * 2) * 2);
    at(78, 80 + bob, turn * 0.07, () => {
      const hole = (x, y) => (x * x) / (52 * 52) + ((y + 14) * (y + 14)) / (19 * 19) <= 1;
      // 背中側の幅広い革(外面)と内側の裏革
      shape(-66, -46, 66, 48, (x, y) => {
        const k = (x * x) / (66 * 66);
        const top = -14 - 30 * Math.sqrt(Math.max(0, 1 - k)), bot = -4 + 46 * Math.sqrt(Math.max(0, 1 - k * 0.92));
        return k <= 1 && y >= top && y <= bot && !hole(x, y);
      }, (x, y) => {
        if (y < -10 && (x * x) / (58 * 58) + ((y + 14) * (y + 14)) / (25 * 25) < 1) return y < -22 ? 0.42 : 0.3;
        let k = 0.56 + Math.abs(x + 22) / 190;
        if (y > 30 - x * x / 190) k += 0.2;
        return hash(x | 0, y | 0) < 0.07 ? k - 0.35 : k;
      }, 3);
      A(0, -14, 52, 19, 0, TAU, 3, 1);
      // 縫い目
      for (let i = 0; i < 42; i++) {
        const a = 0.1 + i * 0.07, b = a + 0.04;
        L([[Math.cos(a) * 62, -9 + Math.sin(a) * 40], [Math.cos(b) * 62, -9 + Math.sin(b) * 40]], 2, 0, 1);
      }
      for (let i = 0; i < 30; i++) {
        const a = 3.3 + i * 0.096;
        L([[Math.cos(a) * 59, -14 + Math.sin(a) * 25], [Math.cos(a + 0.05) * 59, -14 + Math.sin(a + 0.05) * 25]], 1.6, 0, 1);
      }
      // 差し込み側の帯先
      P([[6, 14], [44, 9], [52, 18], [45, 30], [8, 36]], grad(9, 36, 0.22, 0.6), 2);
      L([[14, 19], [43, 15]], 1.4, 0); L([[14, 30], [43, 25]], 1.4, 1);
      for (const x of [24, 34]) E(x, 22 - (x - 24) * 0.15, 2.6, 2.6, 1, 1);
      // 二本爪の銀バックル
      R(-30, 6, 40, 40, sph(-10, 26, 30, 30, 0, 0.7), 3, 7);
      R(-22, 13, 24, 26, (x, y) => 0.62 + (hash(x | 0, y | 0) < 0.08 ? -0.4 : 0), 2, 4);
      for (const y of [20, 32]) {
        C(-25, y, 10, y, 3, 2.2, 0.08, 2);
        L([[-22, y - 1], [4, y - 1]], 1.2, 0);
      }
      R(-28, 9, 36, 2, 0, 0); R(-28, 9, 2, 32, 0, 0);
      R(12, 10, 8, 32, cyl(12, 20, 0.05, 0.75), 2, 2);
    });
    spark(58, 93 + bob, 11 * flash(t, 4));
    spark(78, 108 + bob, 8 * flash(t, 20));
    spark(128, 40, 9 * flash(t, 32, 16));
    spark(26, 36, 7 * flash(t, 40, 14));
    // 力のかかる瞬間の線
    const k = flash(t, 8, 18);
    if (k > 0.2) for (const s of [-1, 1]) {
      L([[78 + s * 58, 128], [78 + s * (58 + 10 * k), 132 + 4 * k]], 3, 1, 1);
      L([[78 + s * 44, 134], [78 + s * (44 + 5 * k), 141 + 3 * k]], 3, 1, 1);
    }
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_weightlifting_belt_mono;
},
function(){
const cloth_japanese_snow_straw_boots_mono = (() => {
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

  const art = t => {
    const boot = (x, y, hop) => {
      at(x, y - hop, 0, () => {
        const weave = (u, v) => {
          const row = Math.floor(v / 6), q = ((u + row * 4) % 8 + 8) % 8, r = v - row * 6;
          let k = 0.1 + clamp((u + 14) / 60) * 0.5;
          if (r < 1.2) return 1;
          if (q < 1.3) return 0.85;
          if (Math.abs(q - r - 1) < 1) k += 0.3;
          return k;
        };
        // 脛の筒と爪先
        P([[-23, -44], [19, -44], [22, 4], [38, 12], [46, 22], [46, 30], [38, 36], [-20, 36], [-26, 28], [-21, 6]], weave, 3);
        // 底の藁束
        R(-25, 29, 70, 10, (u, v) => (((u + v * 1.3) % 7 + 7) % 7 < 1.6 ? 1 : 0.45), 2, 5);
        A(18, 24, 20, 17, 3.7, 4.9, 2, 1);
        // 履き口
        E(-2, -44, 23, 8, (u, v) => (((u * 1 + v * 2) % 6 + 6) % 6 < 2 ? 0.8 : 0.12), 2);
        E(-2, -45, 15, 4, 0.92, 1);
        // 赤い布紐(濃い網点)と結び目
        P([[-24, -37], [20, -37], [21, -27], [-23, -27]], (u, v) => (v < -34 ? 0.45 : 0.75), 2);
        L([[-22, -33], [19, -33]], 1.2, 0);
        P([[8, -31], [-2, -40], [-6, -27]], 0.7, 2);
        P([[8, -31], [21, -40], [24, -27]], 0.75, 2);
        C(7, -30, 1, -14, 3, 4, 0.7, 2); C(10, -30, 16, -15, 3, 4, 0.7, 2);
        E(8, -31, 5, 5, sph(8, -31, 5, 5, 0.1, 0.9), 2);
        for (let i = -18; i < 40; i += 9) L([[i, 38], [i - 3, 42]], 1.4, 1);
      });
    };
    const a = Math.max(0, Math.sin(t / 24 * TAU)), b = Math.max(0, -Math.sin(t / 24 * TAU));
    boot(48, 82, Math.round(a * 7));
    boot(93, 98, Math.round(b * 7));
    // 着地の雪けむり
    for (const [s, x, y] of [[12, 22, 122], [0, 138, 134], [12, 60, 130], [0, 68, 140]]) {
      const q = (t + s) % 24;
      if (q < 9) E(x + (x < 70 ? -q * 0.6 : q * 0.4), y - q * 0.4, 5 - q * 0.45, 4 - q * 0.35, 0, 1);
    }
    const flake = (x, y, r) => {
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3;
        L([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 1.4, 1, 1);
      }
    };
    for (let i = 0; i < 5; i++) {
      const q = (t + i * 11) % 48;
      flake([20, 112, 132, 72, 142][i] + Math.sin(q / 48 * TAU) * 3, 14 + i * 7 + q * 0.5, [6, 7, 5, 4, 4][i]);
    }
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_japanese_snow_straw_boots_mono;
},
function(){
const drink_taiwan_winter_melon_tea_mono = (() => {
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

  const draw = t => {
    const ph = t / 48 * TAU;
    // ストロー
    C(96, 46, 111, 13, 5, 5, (x, y) => (((y + x * 0.5) % 9 + 9) % 9 < 4 ? 0.85 : 0.05), 2);
    const glass = [[36, 30], [116, 30], [106, 140], [46, 140]];
    P(glass, 0, 3);
    // 茶(下ほど濃い琥珀)
    const surf = x => 49 + Math.sin(x / 11 + ph) * 1.6;
    shape(39, 44, 113, 134, (x, y) => inPoly([[41, 40], [111, 40], [103, 132], [49, 132]], x, y) && y >= surf(x), (x, y) => {
      let k = 0.42 + clamp((y - 55) / 75) * 0.38;
      if (x < 54 && x > 45) k -= 0.28;
      if (x > 96) k += 0.12;
      return k;
    }, 1);
    L(arcPts(76, 49, 35, 4, 0, Math.PI), 1.6, 0);
    // 氷
    const ice = (x, y, r, rot) => at(x, y + Math.sin(ph + x) * 1.6, rot, () => {
      R(-r, -r, r * 2, r * 2, (u, v) => (u + v > r * 0.5 ? 0.42 : 0.14), 2, 4);
      L([[-r + 3, r - 4], [-r + 3, -r + 3], [r - 4, -r + 3]], 2, 0);
      L([[-r + 2, -r + 2], [-2, -2], [r - 2, -2]], 1, 1);
      L([[-2, -2], [-2, r - 2]], 1, 1);
    });
    ice(61, 62, 12, -0.3); ice(89, 58, 11, 0.42); ice(80, 81, 11, 0.12);
    // 白いタピオカ
    [[56, 124], [68, 126], [80, 124], [92, 126], [62, 115], [75, 116], [88, 115], [99, 118], [53, 114], [83, 107], [69, 106]]
      .forEach(([x, y], i) => {
        const yy = y + Math.round(Math.sin(ph + i * 1.7) * 1);
        E(x, yy, 6, 6, sph(x, yy, 6, 6, 0, 0.6), 2);
      });
    // ガラスの縁・底・反射
    A(76, 30, 40, 7, 0, TAU, 2, 1);
    A(76, 30, 36, 4.5, 0.2, 2.9, 1.2, 1);
    P([[47, 134], [105, 134], [104, 141], [48, 141]], (x) => (((x | 0) % 7) < 2 ? 1 : 0.2), 1);
    L([[43, 40], [50, 122]], 3, 0);
    L([[49, 40], [52, 66]], 1.4, 0);
    L([[108, 42], [102, 110]], 1.6, 0);
    // 水滴が一筋伝う
    const dy = 52 + (t / 48) * 78, dx = 101 - (t / 48) * 4;
    L([[101, 52], [dx, dy]], 1.6, 0, 1);
    E(dx, dy, 3.5, 4.5, (x, y) => (x < dx ? 0 : 0.3), 2);
    for (const [x, y, r] of [[44, 60, 2], [46, 94, 3], [106, 74, 2.5], [54, 101, 1.8], [103, 100, 2]]) E(x, y, r, r + 0.6, 0, 1);
    spark(66, 57, 9 * flash(t, 2)); spark(92, 79, 8 * flash(t, 18)); spark(126, 58, 9 * flash(t, 30));
    spark(27, 98, 8 * flash(t, 12));
    E(76, 147, 40, 3, 0.6, 0);
  };
  const art = t => at(78, 78, 0, () => at(-78, -80, 0, () => draw(t)), 0.93);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_taiwan_winter_melon_tea_mono;
},
function(){
const toy_wooden_balance_boat_mono = (() => {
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
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const art = t => {
    const tilt = Math.sin(t / 48 * TAU) * 0.19;
    at(78, 71, tilt, () => at(0, -9, 0, () => {
      // 象
      E(-21, 14, 20, 17, sph(-25, 8, 26, 22, 0.15, 0.75), 2);
      for (const x of [-32, -12]) R(x, 22, 9, 14, cyl(x, x + 9, 0.2, 0.7), 2, 2);
      E(-33, 4, 14, 13, sph(-36, 0, 16, 15, 0.12, 0.65), 2);
      L([[-42, 9], [-48, 18], [-47, 27], [-41, 27]], 8, 1);
      L([[-42, 9], [-48, 18], [-47, 27], [-42, 27]], 4, 0);
      E(-25, 4, 8, 11, 0.55, 2, -0.25); E(-25, 4, 4, 7, 0.2, 0, -0.25);
      E(-38, 0, 2.4, 2.4, 1, 0); R(-39, -2, 2, 2, 0, 0);
      // キリン
      const spots = (x, y) => {
        const cx = Math.floor((x + (Math.floor(y / 8) % 2) * 4) / 8), lx = x + (Math.floor(y / 8) % 2) * 4 - cx * 8, ly = ((y % 8) + 8) % 8;
        return lx > 1.5 && ly > 1.5 && lx < 7 && ly < 7 ? 0.8 : 0.04;
      };
      C(30, 24, 25, -26, 9, 6, spots, 2);
      E(30, 24, 15, 11, spots, 2);
      E(23, -31, 12, 8, spots, 2, 0.35);
      E(14, -27, 7, 5.5, 0.12, 2, 0.35);
      L([[24, -38], [22, -46]], 3, 1); L([[31, -37], [33, -45]], 3, 1);
      E(22, -46, 2.5, 2.5, 1, 0); E(33, -45, 2.5, 2.5, 1, 0);
      P([[33, -33], [43, -38], [37, -27]], 0.3, 2);
      E(23, -33, 2, 2.4, 1, 1); E(11, -26, 1, 1, 1, 0);
      // ライオン
      E(3, 8, 13, 12, sph(0, 5, 14, 13, 0.05, 0.6), 2);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        E(2 + Math.cos(a) * 12, -10 + Math.sin(a) * 12, 6, 6, i % 2 ? 0.72 : 0.56, 2);
      }
      E(2, -10, 11, 11, sph(-1, -13, 14, 14, 0, 0.45), 2);
      E(-3, -12, 1.8, 2.2, 1, 0); E(7, -12, 1.8, 2.2, 1, 0);
      E(2, -5, 6, 4.5, 0, 1);
      P([[-1, -8], [5, -8], [2, -5]], 1, 0);
      L([[2, -5], [2, -3], [-1, -2]], 1.2, 1); L([[2, -3], [5, -2]], 1.2, 1);
      // 三日月の舟
      const lower = x => 34 + 36 * Math.sqrt(Math.max(0, 1 - x * x / (66 * 66)));
      const upper = x => 26 + 14 * (1 - x * x / (66 * 66));
      shape(-66, 24, 66, 72, (x, y) => Math.abs(x) <= 66 && y >= upper(x) && y <= lower(x), (x, y) => {
        const d = y - upper(x);
        if (d < 5) return 0.12;
        if (d < 7) return 1;
        let k = 0.5 + clamp((x + 20) / 110) * 0.3;
        if (Math.abs(((y - x * x / 260) % 8 + 8) % 8 - 4) < 0.8) k += 0.28;
        if (Math.abs(x + 26) < 16 && Math.abs(d - 13) < 1.6) k = 0;
        return k;
      }, 3);
      for (const x of [-64, 64]) E(x, 27, 5, 5, sph(x, 27, 5, 5, 0, 0.8), 2);
      for (let x = -40; x <= 40; x += 20) E(x, upper(x) + 12, 2.2, 2.2, 0, 1);
    }), 0.88);
    // 支点
    P([[62, 144], [78, 127], [94, 144]], (x) => (x < 78 ? 0.25 : 0.7), 2);
    const s = Math.cos(t / 48 * TAU);
    if (Math.abs(s) < 0.75) {
      A(78, 71, 66, 60, 0.55, 0.85, 2.5, 1, 1);
      A(78, 71, 66, 60, 2.3, 2.6, 2.5, 1, 1);
    }
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_balance_boat_mono;
},
function(){
const deco_swedish_wooden_rooster_mono = (() => {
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
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const art = t => {
    const tilt = Math.sin(t / 48 * TAU) * 0.14, sway = Math.sin(t / 48 * TAU + 1.2) * 0.05;
    const flower = (x, y, r, petal) => {
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU;
        E(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.66, r * 0.66, petal, 1);
      }
      E(x, y, r * 0.62, r * 0.62, 0.12, 2);
      E(x, y, 1, 1, 1, 0);
    };
    // 台座
    P([[42, 130], [112, 130], [122, 146], [32, 146]], (x, y) => (y < 134 ? 0.15 : 0.55), 3);
    for (let x = 45; x < 112; x += 13) { E(x, 140, 3, 3, 0, 1); E(x + 6.5, 140, 1.4, 1.4, 0, 0); }
    // 尾羽
    [[[96, 90], [110, 36], [132, 24], [128, 50], [108, 92]], [[100, 94], [126, 50], [148, 46], [138, 72], [110, 100]],
      [[102, 100], [132, 74], [149, 80], [136, 96], [110, 108]]].forEach((p, i) => {
      at(98, 96, sway * (1 + i * 0.4), () => {
        const q = p.map(([x, y]) => [x - 98, y - 96]);
        P(q, i === 1 ? 0.28 : (x, y) => (((x - y) % 6 + 6) % 6 < 2 ? 1 : 0.55), 2);
        L([q[0], [(q[1][0] + q[3][0]) / 2, (q[1][1] + q[3][1]) / 2], q[2]], 1.6, i === 1 ? 1 : 0);
      });
    });
    // 脚と胴
    for (const x of [62, 84]) { R(x, 116, 9, 16, cyl(x, x + 9, 0.15, 0.7), 2, 1); }
    E(77, 98, 39, 27, sph(70, 90, 48, 36, 0, 0.6), 3, -0.12);
    // 首と頭は首をかしげる
    at(58, 88, tilt, () => {
      P([[-20, 2], [-14, -34], [-12, -48], [8, -50], [14, -30], [28, -4], [10, 10], [-8, 14]], (x, y) => 0.05 + clamp((x - 2) / 40) * 0.45, 3);
      // とさか
      for (const [x, y, r] of [[-9, -63, 6], [0, -68, 7.5], [10, -63, 6.5]]) E(x, y, r, r + 2, sph(x - 1, y - 1, r, r + 2, 0.3, 0.95), 2);
      E(-1, -48, 16, 15, sph(-6, -53, 20, 19, 0, 0.45), 2);
      P([[-13, -52], [-34, -45], [-13, -40]], (x, y) => (y < -45 ? 0.15 : 0.55), 2);
      L([[-30, -45], [-13, -45]], 1.2, 1);
      E(-10, -32, 4.5, 9, 0.75, 2, 0.1);
      E(-5, -51, 4.5, 5, 0, 1); E(-5.5, -51, 2.6, 3, 1, 0); R(-7, -54, 2, 2, 0, 0);
      E(3, -44, 4, 3, 0.35, 0);
      for (let i = 0; i < 4; i++) A(-2 + i * 2, -26 + i * 8, 13, 7, 0.5, 2.3, 1.4, 1);
    });
    // 絵付けの翼と花
    P([[66, 90], [106, 86], [112, 96], [100, 110], [80, 114], [68, 104]], (x, y) => 0.06 + clamp((y - 92) / 30) * 0.4, 2);
    for (let i = 0; i < 4; i++) L([[86 + i * 7, 104 - i * 2], [96 + i * 6, 98 - i * 3]], 2, 1);
    flower(79, 99, 6.5, 0.78);
    flower(52, 101, 4.5, 0.55);
    flower(103, 94, 3.5, 0.9);
    for (const [x, y, a] of [[64, 112, 0.6], [92, 116, -0.4], [68, 85, -0.6]]) {
      E(x, y, 6, 2.8, 0.72, 1, a); L([[x - 4 * Math.cos(a), y - 4 * Math.sin(a)], [x + 4 * Math.cos(a), y + 4 * Math.sin(a)]], 1, 0);
    }
    A(77, 98, 34, 23, 0.6, 2.4, 1.4, 1);
    spark(26, 92, 8 * flash(t, 6)); spark(118, 120, 7 * flash(t, 22)); spark(82, 26, 8 * flash(t, 34));
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_swedish_wooden_rooster_mono;
},
function(){
const mat_raw_pyromorphite_green_mono = (() => {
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

  const still = () => {
    // 母岩
    const rock = [[14, 112], [24, 92], [48, 98], [76, 90], [106, 96], [130, 88], [144, 112], [132, 134], [108, 144], [70, 140], [40, 144], [20, 132]];
    P(rock, (x, y) => {
      const n = hash(x >> 2, y >> 2);
      return clamp(0.52 + clamp((y - 100) / 50) * 0.35 + (n - 0.5) * 0.55);
    }, 3);
    L([[30, 120], [48, 126], [56, 140]], 1.6, 1); L([[104, 118], [118, 112], [138, 116]], 1.6, 1); L([[70, 122], [84, 134], [100, 134]], 1.4, 1);
    L([[30, 117], [46, 122]], 1.2, 0); L([[106, 115], [118, 109]], 1.2, 0);
    // 六角樽状の結晶
    const list = [[46, 96, -0.55, 46, 9], [64, 92, -0.2, 70, 11], [94, 94, 0.18, 62, 11], [112, 98, 0.55, 46, 9], [79, 96, 0.02, 78, 11],
      [30, 108, -0.9, 26, 8], [128, 104, 0.95, 24, 8], [52, 108, -0.35, 38, 9], [101, 110, 0.35, 40, 9], [75, 112, -0.08, 38, 10],
      [38, 122, -0.6, 20, 7], [63, 126, -0.1, 18, 8], [90, 126, 0.15, 22, 8], [117, 122, 0.55, 20, 7]];
    list.forEach(([x, y, a, h, r], i) => {
      at(x, y, a, () => {
        const barrel = [[-r * 0.72, 0], [-r, -h * 0.5], [-r * 0.78, -h], [r * 0.78, -h], [r, -h * 0.5], [r * 0.72, 0]];
        P(barrel, (u, v) => {
          const w = u / r;
          return w < -0.35 ? 0.04 : w < 0.3 ? 0.3 : 0.68;
        }, 2);
        L([[-r * 0.34, -h + 2], [-r * 0.42, -h * 0.5], [-r * 0.3, 0]], 1.2, 1);
        L([[r * 0.3, -h + 2], [r * 0.38, -h * 0.5], [r * 0.28, 0]], 1.2, 1);
        P([[-r * 0.78, -h], [-r * 0.36, -h - r * 0.45], [r * 0.36, -h - r * 0.45], [r * 0.78, -h], [r * 0.36, -h + r * 0.4], [-r * 0.36, -h + r * 0.4]], 0.14, 1.5 | 0);
        E(0, -h, r * 0.24, r * 0.16, 0.7, 0);
        L([[-r * 0.66, -h * 0.8], [-r * 0.74, -h * 0.55]], 1.6, 0);
      });
    });
    // 根元の小粒の群れ
    for (let i = 0; i < 26; i++) {
      const x = 28 + i * 4.1, y = 116 + Math.sin(i * 2.3) * 7 + (i % 3) * 3;
      if (i % 2) E(x, y, 3.4, 4.4, sph(x, y, 3.4, 4.4, 0, 0.8), 1, Math.sin(i) * 0.5);
    }
    return list;
  };
  let base = null, tips = null;
  const draw = t => {
    if (!base) { tips = still(); base = g.slice(); }
    g.set(base);
    tips.slice(0, 10).forEach(([x, y, a, h], i) => {
      spark(x + Math.sin(a) * h * 0.9 - 3, y - Math.cos(a) * h * 0.9, 9 * flash(t, (i % 2) * 24 + (i * 5) % 14, 16));
    });
    spark(20, 56, 8 * flash(t, 8)); spark(136, 62, 8 * flash(t, 32));
  };
  const art = t => at(78, 80, 0, () => at(-78, -80, 0, () => draw(t)), 0.9);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_pyromorphite_green_mono;
},
function(){
const inst_indian_veena_twin_mono = (() => {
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

  const draw = t => {
    const ph = t / 48 * TAU;
    const tw = Math.round(Math.sin(ph * 6) * 1.6 * flash(t, 0, 30));
    // 音の輪
    for (const [cx, cy, r0] of [[45, 108, 32], [111, 52, 24]]) {
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 24) % 48) / 48, r = r0 + 6 + q * 12;
        const gap = q > 0.55 ? 2 : 1;
        for (let i = 0; i < 26; i += gap) {
          const a = i / 26 * TAU + k * 0.12;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (x > 8 && y > 8 && x < 148 && y < 148) E(x, y, 1.5 - q * 0.6, 1.5 - q * 0.6, 1, 0);
        }
      }
    }
    const gourd = (x, y, r) => {
      E(x, y, r, r, sph(x, y, r, r, 0.3, 1), 3);
      A(x, y, r - 5, r - 5, 0, TAU, 1.6, 0);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        E(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9), 2, 2, 0.08, 1);
      }
      E(x, y, r * 0.28, r * 0.28, sph(x, y, r * 0.28, r * 0.28, 0, 0.7), 2);
      A(x, y, r - 3, r - 3, 3.5, 4.4, 2.5, 0);
    };
    gourd(111, 52, 23);
    // 棹
    C(50, 104, 122, 34, 14, 10, (x, y) => {
      const d = (x - 50) * 0.7 + (y - 104) * 0.72;
      return d < -5 ? 0.16 : d < 4 ? 0.62 : 0.86;
    }, 3);
    gourd(45, 108, 31);
    // 指板とフレット
    P([[54, 91], [113, 34], [122, 43], [65, 101]], 0.78, 2);
    for (let i = 0; i < 11; i++) {
      const x = 60 + i * 5.4, y = 93 - i * 5.3;
      L([[x - 4, y - 4], [x + 6, y + 6]], 1.8, 0);
    }
    // 龍頭
    at(122, 33, -0.15, () => {
      P([[-12, 2], [-6, -12], [6, -19], [18, -15], [24, -5], [14, -3], [20, 4], [8, 4], [4, 12], [-6, 12]], (x, y) => 0.12 + clamp((y + 6) / 22) * 0.5, 3);
      for (const [x, y] of [[-8, -8], [-2, -16], [7, -22]]) P([[x, y + 4], [x - 5, y - 4], [x + 6, y]], 0.4, 2);
      E(8, -10, 3.6, 3.6, 0, 2); E(9, -10, 1.6, 1.6, 1, 0);
      L([[14, -3], [23, -5]], 1.6, 1);
      for (let i = 0; i < 4; i++) P([[11 + i * 3, -3], [13 + i * 3, 0], [14 + i * 3, -4]], 0, 1);
      A(0, 0, 7, 7, 1, 4, 1.4, 1);
    });
    // 糸巻き
    for (const [x, y] of [[97, 49], [107, 39]]) {
      C(x, y, x - 13, y - 13, 2.5, 2.5, 0.4, 2);
      E(x - 14, y - 14, 5, 5, sph(x - 14, y - 14, 5, 5, 0, 0.7), 2);
    }
    // 弦(弾かれて震える)
    for (let i = 0; i < 3; i++) {
      const o = i * 3.4 - 3.4;
      L([[40 + o, 111 + o], [82 + o + tw * (i - 1 || 1), 70 + o + tw], [118 + o, 34 + o]], 1.2, 0, 1);
    }
    R(33, 108, 14, 6, 0.1, 2, 2);
    spark(22, 84, 8 * flash(t, 3)); spark(138, 82, 8 * flash(t, 19)); spark(74, 40, 7 * flash(t, 34));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.96);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_indian_veena_twin_mono;
},
function(){
const tool_wood_drawknife_curved_mono = (() => {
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
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU, pull = Math.sin(ph), dy = Math.round(pull * 8);
    // 削られる丸太
    R(16, 104, 124, 34, (x, y) => {
      let k = 0.18 + clamp((y - 108) / 28) * 0.62;
      const n = hash((x + 200) >> 3, y >> 1);
      if (n < 0.16) k += 0.35;
      return k;
    }, 3, 8);
    E(132, 121, 10, 16.5, (x, y) => (Math.sin(Math.hypot((x - 132) * 1.7, y - 121) * 1.25) > 0.45 ? 0.8 : 0.08), 2);
    R(22, 101, 86, 8, (x, y) => (hash(x >> 2, y) < 0.14 ? 0.6 : 0.06), 2, 3);
    // くるりと出る削りくず
    const curl = (x, y, r, rot) => {
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const a = i / 26 * TAU * 1.7 + rot, q = r * (1 - i / 40);
        p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      }
      L(p, 4.5, 1); L(p, 2, 0);
    };
    curl(58, 95 + dy * 0.25, 9 + pull * 2, t / 48 * TAU);
    curl(94, 96 + dy * 0.2, 8 - pull * 2, -t / 48 * TAU + 2);
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48;
      curl([30, 112, 74][i] + q * 0.2, 132 + i * 3 + q * 0.12, 4.5, i + q / 8);
    }
    at(0, dy, 0, () => {
      // 柄
      for (const s of [-1, 1]) {
        at(78 + s * 52, 42, -s * 0.1, () => {
          C(0, -2, 0, 14, 4, 4, cyl(-4, 4, 0, 0.8), 2);
          C(0, 18, 0, 47, 9, 11.5, (x, y) => {
            let k = 0.12 + clamp((x + 5) / 18) * 0.6;
            if (Math.abs((x + Math.sin(y / 9) * 2 + 40) % 6 - 3) < 0.7) k += 0.3;
            return k;
          }, 3);
          R(-10, 13, 20, 8, cyl(-10, 10, 0.05, 0.85), 2, 2);
          L([[-7, 16], [3, 16]], 1.4, 0);
          L([[-5, 27], [-7, 44]], 2, 0);
          E(0, 58, 5, 3.5, 0.7, 2);
        });
      }
      // 湾曲した鋼の刃
      const top = arcPts(78, 2, 58, 38, Math.PI * 0.86, Math.PI * 0.14, 28);
      const low = arcPts(78, 10, 54, 52, Math.PI * 0.15, Math.PI * 0.85, 28);
      P(top.concat(low), (x, y) => {
        const k = (x - 78) / 58, mid = 2 + 38 * Math.sqrt(1 - clamp(k * k));
        if (y > mid + 11) return 0.02;
        return 0.28 + clamp((y - mid) / 14) * 0.3 + (((x + y * 2) % 23 + 23) % 23 < 5 ? -0.26 : 0);
      }, 3);
      L(arcPts(78, 6, 55, 50, Math.PI * 0.82, Math.PI * 0.18), 1.4, 1);
      L(arcPts(78, 5, 53, 39, Math.PI * 0.78, Math.PI * 0.52), 2, 0);
    });
    const gx = 36 + ((t % 24) / 24) * 84;
    spark(gx, 47 + dy + 10 * Math.sin((gx - 30) / 96 * Math.PI) * 3.4, 10 * Math.sin((t % 24) / 24 * Math.PI));
    if (Math.abs(pull) < 0.7) for (const s of [-1, 1]) for (const y of [52, 66]) L([[78 + s * 66, y + dy], [78 + s * 72, y + dy - pull * 8]], 2.2, 1, 1);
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
return tool_wood_drawknife_curved_mono;
},
function(){
const daily_wood_spaghetti_spoon_mono = (() => {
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

  const draw = t => {
    const sway = Math.sin(t / 48 * TAU) * 0.13;
    at(78, 80, sway + 0.68, () => {
      const wood = (x, y) => {
        let k = 0.14 + clamp((x + 14) / 34) * 0.48;
        const q = ((x + Math.sin(y / 13) * 3.5) % 7 + 7) % 7;
        if (q < 1.1) k += 0.34;
        return k;
      };
      // 縁に並ぶ丸い歯
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 0.72 + i * Math.PI * 1.56 / 8;
        const x = Math.cos(a) * 27, y = -40 + Math.sin(a) * 27;
        C(x, y, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 6.5, 5, sph(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 9, 9, 0.1, 0.8), 3);
      }
      // 柄
      C(0, -18, 0, 66, 8, 10.5, wood, 3);
      E(0, -40, 29, 28, wood, 3);
      // くぼみと水切り穴
      A(0, -40, 21, 20, 0.2, 2.6, 2, 0);
      A(0, -40, 21, 20, 3.4, 5.6, 2.4, 1);
      E(0, -40, 11, 11, 1, 1);
      E(1.5, -38.5, 8, 8, null, 0);
      shape(-12, -52, 12, -28, (x, y) => x * x + (y + 40) * (y + 40) <= 90, 0, 0);
      A(0, -40, 9.5, 9.5, 2.4, 5.5, 3, 1);
      // 吊り穴と持ち手の輪
      E(0, 60, 4, 4.5, 0, 2);
      R(-9, 42, 18, 4, 0.85, 1, 1);
      L([[-4, -8], [-5, 36]], 2.4, 0);
      const k = -14 + ((t % 48) / 48) * 62;
      L([[-6, k], [6, k - 8]], 2.5, 0);
    });
    spark(122, 30, 10 * flash(t, 4)); spark(40, 52, 9 * flash(t, 20)); spark(118, 98, 8 * flash(t, 33));
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, x = 110 + i * 12, y = 66 + q * 0.9 + i * 8;
      if (q < 40) P([[x, y - 7], [x + 4, y], [x + 3, y + 3], [x, y + 4.5], [x - 3, y + 3], [x - 4, y]], (u, v) => (u < x && v < y + 2 ? 0 : 0.35), 2);
    }
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.92);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_wood_spaghetti_spoon_mono;
},
function(){
const fx_goldfish_water_ripple_mono = (() => {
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

  const draw = t => {
    const ph = t / 48 * TAU;
    E(78, 80, 66, 63, (x, y) => {
      const d = Math.hypot((x - 78) / 66, (y - 80) / 63);
      return 0.06 + clamp((d - 0.72) * 1.7);
    }, 2);
    // 同心円の波紋
    for (let k = 0; k < 3; k++) {
      const q = (((t + k * 16) % 48) / 48), r = 10 + q * 52;
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + k * 0.8 + 0.2;
        A(78, 80, r, r * 0.95, a, a + 1.25 - q * 0.6, q < 0.6 ? 1.8 : 1.2, 1);
      }
    }
    const fish = (a, dark) => {
      const x = 78 + Math.cos(a) * 29, y = 80 + Math.sin(a) * 28;
      at(x, y, a + Math.PI / 2, () => {
        const wag = Math.sin(ph * 4 + (dark ? 2 : 0)) * 6;
        // ひれのような尾
        P([[-14, -2], [-24, -13 + wag], [-37, -16 + wag * 1.6], [-29, -1 + wag], [-38, 13 + wag * 1.6], [-23, 9 + wag], [-13, 3]],
          (u, v) => (((v * 2 + u) % 7 + 7) % 7 < 2 ? 0.8 : dark ? 0.35 : 0), 2);
        P([[2, -8], [-8, -18], [-10, -7]], dark ? 0.5 : 0.1, 2);
        P([[2, 8], [-8, 18], [-10, 7]], dark ? 0.5 : 0.1, 2);
        shape(-17, -11, 21, 11, (u, v) => {
          const w = u > 0 ? 21 : 17;
          return (u / w) * (u / w) + (v / (u > 0 ? 10.5 : 10.5 + u * 0.3)) ** 2 <= 1;
        }, (u, v) => {
          if (dark) return ((u - 8) ** 2 + v * v < 30 || (u + 7) ** 2 + (v - 2) ** 2 < 42) ? 0.05 : 0.82;
          return ((u - 9) ** 2 + (v + 2) ** 2 < 36 || (u + 6) ** 2 + (v + 1) ** 2 < 40) ? 0.8 : 0.03;
        }, 2);
        for (let i = 0; i < 3; i++) A(-8 + i * 6, 0, 4, 5, -1, 1, 1, dark ? 0 : 1);
        for (const s of [-1, 1]) { E(14, s * 7, 3.2, 3.2, 0, 1); E(14.5, s * 7, 1.5, 1.5, 1, 0); }
      }, 1.3);
    };
    fish(ph, false);
    fish(ph + Math.PI, true);
    // はじける水泡
    [[78, 80, 0], [58, 62, 12], [100, 96, 24], [96, 58, 36], [56, 100, 6], [128, 36, 18], [24, 126, 30], [30, 34, 42], [126, 128, 8]].forEach(([x, y, o], i) => {
      const q = (t + o) % 48;
      if (q < 30) {
        const r = 2 + q * 0.14;
        E(x, y - q * 0.25, r, r, 0, 1); A(x, y - q * 0.25, r - 1.5, r - 1.5, 0.2, 1.6, 1, 1);
      } else if (q < 36) {
        for (let j = 0; j < 6; j++) {
          const a = j * TAU / 6 + i, r = 5 + (q - 30);
          E(x + Math.cos(a) * r, y - 8 + Math.sin(a) * r, 1.4, 1.4, 1, 0);
        }
      }
    });
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.85);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_goldfish_water_ripple_mono;
}
]);

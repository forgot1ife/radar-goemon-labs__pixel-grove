window.pixelBatch("9131-hi",[
function(){
const ani_scottish_fold_hi = (() => {
  // スコティッシュフォールド 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#261922");
  const INK_W = hex("#4d3026");
  const CR = rp("#734529", "#9c643b", "#bd8653", "#d6a66e", "#e8c48d", "#f5ddb0", "#fff0d1");
  const ST = rp("#4f2a16", "#6e3e22", "#8f5631", "#ad7044", "#c78958");
  const WH = rp("#918782", "#b8afa8", "#d9d0c7", "#ebe3da", "#f7f2eb", "#ffffff");
  const EY = rp("#421a05", "#7a380c", "#b56018", "#e08d24", "#fab846", "#ffe07a");
  const PK = rp("#9e4a5c", "#c96f82", "#ed94a6", "#ffc4cf");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function plush(x, y) {
    return (nh(Math.floor(x * 0.45), Math.floor(y * 0.65)) - 0.5) * 0.14 + (nh(x, y) - 0.5) * 0.05;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dp(r, 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.71 * z) + plush(x, y), x, y, 0.62);
    };
  }

  function paw(cx, cy) {
    ell(cx, cy, 11.2, 8.2, sphere(cx, cy, 11.2, 8.2, WH));
    for (const dx of [-4, 3]) {
      for (let k = 0; k < 5; k++) px(Math.round(cx + dx), Math.round(cy + 3 + k), INK_W);
    }
  }

  // Pre-build static plump sitting tabby body & front paws & giant dumpling head + folded ears
  const bodyBuf = new Uint32Array(S * S);
  const headBuf = new Uint32Array(S * S);

  (function buildStatic() {
    buf.fill(0);
    // Plump mochi sitting body with cream caramel tabby stripes & snowy chest bib
    layer(() => {
      ell(84, 111, 38.0, 33.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.70 * z) + plush(x, y);
        if (Math.pow((x - 88) / 18.8, 2) + Math.pow((y - 109) / 22.0, 2) < 1) {
          return dp(WH, l, x, y, 0.52);
        }
        const stripe = Math.sin((y - 84) * 0.30 + Math.abs(x - 87) * 0.12) > 0.62;
        return dp(stripe ? ST : CR, l, x, y, 0.62);
      });
      // Soft overlapping chest bib fur tufts
      for (let i = -3; i <= 3; i++) {
        const sx = 88 + i * 4.2, sy = 114 + Math.abs(i) * -1.8;
        px(Math.round(sx), Math.round(sy), WH[2]);
        px(Math.round(sx), Math.round(sy + 2), WH[1]);
        px(Math.round(sx + 1), Math.round(sy + 3), WH[0]);
      }
    }, INK_W, INK, 2);

    // Two adorable neatly-aligned round white front paws
    layer(() => { paw(74, 141); }, INK_W, INK, 2);
    layer(() => { paw(100, 141); }, INK_W, INK, 2);
    bodyBuf.set(buf);

    // Dumpling round head base (without blinking eyes & twitching whiskers)
    buf.fill(0);
    layer(() => {
      ell(86, 62, 39.5, 32.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + plush(x, y);
        if (y > 65 && Math.pow((x - 87) / 25.0, 2) + Math.pow((y - 78) / 14.8, 2) < 1) {
          return dp(WH, l, x, y, 0.52);
        }
        const cheekStripe = (Math.abs(y - 69) < 1.5 || Math.abs(y - 77) < 1.4) && (x < 62 || x > 111);
        // Delicate classic tabby "M" forehead mark
        const fy = y - 41, fx = Math.abs(x - 86);
        const mMark = fy >= 0 && fy <= 11.5 && (Math.abs(fx) < 1.3 || Math.abs(fx - (4.6 + fy * 0.32)) < 1.25 || (fy < 7.0 && Math.abs(fx - 11.2) < 1.3));
        return dp(cheekStripe || mMark ? ST : CR, l, x, y, 0.62);
      });
      // Soft rosy cheek blush
      ell(62, 74, 6.2, 3.2, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));
      ell(112, 74, 6.2, 3.2, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));
      // Sweet pink triangle nose & cute "w" smile
      ell(86.5, 72, 4.6, 2.9, (x, y, u, v) => dp(PK, 0.65 - v * 0.32 - u * 0.14, x, y, 0.3));
      px(85, 71, PK[3]); px(86, 70, W);
      for (let k = 0; k < 4; k++) px(86, 75 + k, INK);
      for (let dx = -8; dx <= 8; dx++) {
        const my = Math.round(78 + (Math.abs(dx) > 5 ? -2 : 0) + (dx === 0 ? -1 : 0));
        px(86 + dx, my, INK); px(86 + dx, my + 1, INK);
      }
    }, INK_W, INK, 2);

    // Signature tiny FOLDED-FORWARD rounded owl-like ears!
    for (const [ex, ang, side] of [[54, -0.65, -1], [119, 0.65, 1]]) {
      layer(() => {
        ell(ex, 40.5, 12.5, 10.6, (x, y, u, v) => {
          const tip = v > 0.25 && (side < 0 ? u < 0.2 : u > -0.2);
          return dp(tip ? ST : CR, 0.66 - v * 0.28 + plush(x, y), x, y, 0.55);
        }, ang);
        ell(ex + side * 4.5, 45, 2.4, 1.8, () => PK[1]);
      }, INK_W, INK, 2);
    }
    headBuf.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const purr = Math.sin(ph) * 1.8;
    const tailSw = Math.sin(ph) * 11.4;
    const blink = f >= 26 && f <= 28;
    const whiskTw = (f >= 12 && f <= 16) ? 2 : 0;
    const hy = Math.round(purr * 0.8);

    // 1. Fluffy striped cream tabby tail curving lazily beside body
    layer(() => {
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const tx = 44 - Math.sin(t * 2.1) * 18.0 + tailSw * t;
        const ty = 130 - t * 55.0;
        const r = 10.2 - t * 1.5;
        const stripe = ((i % 9) < 3) && i > 3;
        ell(tx, ty, r, r * 0.92, (x, y, u, v) => {
          return dp(stripe ? ST : CR, 0.72 - u * 0.24 - v * 0.16 + plush(x, y), x, y, 0.52);
        });
      }
    }, INK_W, INK, 2);

    // 2. Cached chubby body & neat white front paws
    buf.set(bodyBuf);

    // 3. Cached dumpling head & folded owl ears
    for (let y = 20; y < 104; y++) {
      const ty = y + hy;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 36; x < 140; x++) {
        const c = headBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Huge round lustrous amber-copper Scottish Fold eyes with radial iris shading
    target = buf;
    for (const ex of [71, 102]) {
      const ey = 62 + hy;
      if (blink) {
        for (let i = -7; i <= 7; i++) {
          const arch = Math.abs(i) >= 4 ? 2 : (Math.abs(i) >= 2 ? 1 : 0);
          px(ex + i, ey + arch, INK); px(ex + i, ey + arch + 1, INK);
        }
      } else {
        ell(ex, ey, 8.6, 9.0, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d > 0.86) return INK;
          if (d < 0.52) return hex("#170b10");
          const ray = Math.sin(Math.atan2(v, u) * 14) * 0.08;
          return dp(EY, 0.34 + (v + 1) * 0.34 + ray, x, y, 0.42);
        });
        ell(ex - 3.2, ey - 3.2, 2.5, 2.3, () => W);
        px(ex - 1, ey - 5, W);
        ell(ex + 3.2, ey + 3.6, 1.5, 1.2, () => EY[5]);
      }
    }

    // 5. Delicate twitching whiskers
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 50 : 123;
      for (let k = 0; k < 10; k++) {
        px(bx + side * k, 70 + hy + (k > 5 ? whiskTw : 0), INK);
        px(bx + side * k, 77 + hy + Math.round(k * 0.3), INK);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_scottish_fold_hi;
},
function(){
const ani_russian_blue_hi = (() => {
  // ロシアンブルー 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#181d2e");
  const INK_S = hex("#2e3752");
  const RB = rp("#242e42", "#374661", "#4d6080", "#687fa1", "#889fbf", "#acc0db", "#cfddf0", "#e8f0fa");
  const EAR_IN = rp("#3e3652", "#5c5070", "#827496", "#ab9bbf");
  const EM = rp("#083b24", "#0f6939", "#1e9e54", "#46d67a", "#85f2a8", "#ccffda");
  const NOSE = hex("#2e364d");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function velvet(x, y) {
    return (nh(Math.floor(x * 0.5), Math.floor(y * 0.7)) - 0.5) * 0.09 + (nh(x, y) - 0.5) * 0.03;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.22 + 0.78 * Math.max(0, -0.46 * u - 0.54 * v + 0.72 * z) + velvet(x, y);
      if (Math.abs(u) > 0.74) l += 0.22; // iconic silver-tip sheen!
      return dp(r, l, x, y, 0.56);
    };
  }

  // Pre-build static poised body & slender neck/paws & elegant wedge head + tall pointed ears
  const bodyBuf = new Uint32Array(S * S);
  const headBuf = new Uint32Array(S * S);

  (function buildStatic() {
    buf.fill(0);
    // Slender seated hind haunch
    layer(() => {
      ell(66, 119, 22.0, 25.5, sphere(66, 119, 22.0, 25.5, RB));
      ell(61, 142, 10.6, 6.8, sphere(61, 142, 10.6, 6.8, RB));
    }, INK_S, INK, 2);

    // Sleek refined upright torso with iconic Russian Blue silver frost sheen
    layer(() => {
      ell(85, 109, 25.5, 33.2, sphere(85, 109, 25.5, 33.2, RB));
      // Proud slender upright neck
      poly([[80, 65], [104, 65], [101, 94], [75, 94]], (x, y) => {
        const u = (x - 90) / 14;
        return dp(RB, 0.65 - u * 0.28 + (Math.abs(u) > 0.72 ? 0.20 : 0) + velvet(x, y), x, y, 0.5);
      });
    }, INK_S, INK, 2);

    // Graceful slender front legs & neatly tucked dainty paws
    for (const [lx, px0, bL] of [[80, 87, 0.70], [97, 104, 0.62]]) {
      layer(() => {
        const cxTop = lx + 6.6;
        for (let y = 94; y <= 142; y++) {
          const t = (y - 94) / 48;
          const hw = 6.8 - t * 1.4 + Math.sin(t * Math.PI) * 0.8;
          const cx = cxTop + (px0 - cxTop) * t * 0.5;
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const u = (x - cx) / hw;
            const z = Math.sqrt(Math.max(0, 1 - u * u));
            const rim = Math.abs(u) > 0.74 ? 0.18 : 0;
            px(x, y, dp(RB, bL * (0.35 + 0.65 * z) - u * 0.22 + rim + velvet(x, y), x, y, 0.45));
          }
        }
        ell(cxTop, 96, 6.8, 4.2, sphere(cxTop, 96, 6.8, 4.2, RB));
        ell(px0, 143, 8.8, 5.8, sphere(px0, 143, 8.8, 5.8, RB));
        px(px0 - 3, 145, INK); px(px0 + 2, 145, INK);
      }, INK_S, INK, 2);
    }
    bodyBuf.set(buf);

    // Tall elegant pointed ears + wedge head base
    buf.fill(0);
    layer(() => {
      poly([[70, 48], [60, 17], [90, 34]], (x, y) => dp(RB, 0.72 - (y - 17) * 0.014 + velvet(x, y), x, y, 0.45));
      poly([[73, 43], [67, 24], [83, 35]], (x, y) => dp(EAR_IN, 0.72 - (y - 24) * 0.02 + velvet(x, y), x, y, 0.45));
    }, INK_S, INK, 2);
    layer(() => {
      poly([[99, 34], [125, 17], [121, 48]], (x, y) => dp(RB, 0.65 - (y - 17) * 0.014 + velvet(x, y), x, y, 0.45));
      poly([[105, 35], [120, 24], [117, 43]], (x, y) => dp(EAR_IN, 0.66 - (y - 24) * 0.02 + velvet(x, y), x, y, 0.45));
    }, INK_S, INK, 2);

    layer(() => {
      ell(97, 54, 27.4, 23.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z) + velvet(x, y);
        if (Math.abs(u) > 0.72 && v < 0.25) l += 0.24;
        return dp(RB, l, x, y, 0.55);
      });
      // Delicate silver-blue whisker pads & gentle Mona Lisa smile
      ell(99, 64, 15.0, 10.2, sphere(99, 64, 15.0, 10.2, RB.slice(2)));
      ell(101, 68.5, 10.6, 7.2, sphere(101, 68.5, 10.6, 7.2, RB.slice(3)));
      // Sleek slate nose & upturned subtle smile
      ell(99, 61.5, 4.4, 2.9, () => NOSE);
      px(97, 60, RB[7]);
      for (let k = 0; k < 4; k++) px(99, 64 + k, INK);
      for (let dx = -7; dx <= 7; dx++) {
        const my = Math.round(67 + (Math.abs(dx) > 4 ? -2 : 0) + (dx === 0 ? -1 : 0));
        px(99 + dx, my, INK); px(99 + dx, my + 1, INK);
      }
      // Fine silver-tipped whiskers
      for (const side of [-1, 1]) {
        const bx = side < 0 ? 74 : 122;
        for (let k = 0; k < 8; k++) {
          px(bx + side * k, 63, k < 5 ? RB[7] : RB[5]);
          px(bx + side * k, 68 + Math.round(k * 0.25), k < 5 ? RB[7] : RB[5]);
        }
      }
    }, INK_S, INK, 2);
    headBuf.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 1.4;
    const tailWave = Math.sin(ph) * 9.0;
    const blink = (f >= 18 && f <= 20) || (f >= 41 && f <= 42);
    const hy = Math.round(breath * 0.7);

    // 1. Graceful long S-curve Russian Blue tail flowing up behind
    layer(() => {
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const tx = 48 - Math.sin(t * Math.PI * 1.15) * 22.8 + tailWave * t * t;
        const ty = 135 - t * 81.5;
        const r = 7.2 - t * 2.4;
        ell(tx, ty, r, r, (x, y, u) => {
          const edgeRim = u < -0.2 ? 0.22 : 0;
          return dp(RB, 0.56 - u * 0.26 + edgeRim + velvet(x, y), x, y, 0.45);
        });
      }
    }, INK_S, INK, 2);

    // 2. Cached poised slender body & paws
    buf.set(bodyBuf);

    // 3. Cached wedge head & tall ears
    for (let y = 14; y < 86; y++) {
      const ty = y + hy;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 56; x < 132; x++) {
        const c = headBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Luminous emerald-green almond eyes
    target = buf;
    for (const [ex, flip] of [[85, -1], [110, 1]]) {
      const ey = 52.5 + hy;
      if (blink) {
        for (let i = -7; i <= 6; i++) { px(ex + i, ey, INK); px(ex + i, ey + 1, INK); }
      } else {
        ell(ex, ey, 7.0, 5.2, (x, y, u, v) => {
          if (Math.hypot(u, v) > 0.90) return INK;
          if (Math.abs(u) < 0.28 && Math.abs(v) < 0.85) return INK;
          return dp(EM, 0.34 + (v + 1) * 0.32 + Math.sin(u * 6) * 0.05, x, y, 0.35);
        }, flip * 0.16);
        ell(ex - 2.2, ey - 1.8, 1.8, 1.4, () => W);
        px(ex + 2, ey + 2, EM[5]);
      }
    }

    // 5. Subtle shimmering emerald sparkle
    const st = (f + 4) % P;
    if (st < 10 && !blink) {
      const r = [0, 2, 4, 3, 2, 1, 0, 0, 0, 0][st];
      if (r > 0) {
        px(130, 41, W);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.5 ? EM[5] : W;
          px(130 - k, 41, c); px(130 + k, 41, c); px(130, 41 - k, c); px(130, 41 + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_russian_blue_hi;
},
function(){
const ani_lop_eared_rabbit_hi = (() => {
  // ロップイヤーうさぎ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#2b1c20");
  const INK_W = hex("#523328");
  const BR = rp("#54311e", "#78492e", "#9c6742", "#bd8659", "#d6a678", "#e8c499", "#f7e0be");
  const WH = rp("#918782", "#b8afa8", "#d6cec7", "#ebe4dc", "#f7f3ed", "#ffffff");
  const PK = rp("#9e4a5c", "#c96e81", "#eb93a5", "#ffc4cf");
  const EYE = hex("#1f1117");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function fluff(x, y) {
    return (n2(Math.floor(x * 0.45), Math.floor(y * 0.65)) - 0.5) * 0.14 + (n2(x, y) - 0.5) * 0.05;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dp(r, 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.71 * z) + fluff(x, y), x, y, 0.62);
    };
  }

  // Pre-build static fluffy body, feet, and head base
  const bodyBuf = new Uint32Array(S * S);
  const headBuf = new Uint32Array(S * S);

  (function buildStatic() {
    buf.fill(0);
    // Plump sitting brown-and-white bunny body
    layer(() => {
      ell(80, 114, 38.0, 30.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.71 * z) + fluff(x, y);
        const wBelly = Math.pow((x - 94) / 22.0, 2) + Math.pow((y - 118) / 23.6, 2) < 1;
        const wPatch = Math.pow((x - 58) / 14.5, 2) + Math.pow((y - 109) / 12.6, 2) < 1;
        return dp(wBelly || wPatch ? WH : BR, l, x, y, 0.62);
      });
    }, INK_W, INK, 2);

    // Big fluffy hind foot & cute tucked front mittens
    layer(() => {
      ell(58, 139, 15.8, 8.6, sphere(58, 139, 15.8, 8.6, WH));
      for (const dx of [-6, 1]) { for (let k = 0; k < 5; k++) px(58 + dx, 142 + k, INK_W); }
    }, INK_W, INK, 2);
    layer(() => {
      ell(84, 139, 10.6, 8.4, sphere(84, 139, 10.6, 8.4, WH));
      ell(104, 139, 10.6, 8.4, sphere(104, 139, 10.6, 8.4, WH));
      for (let k = 0; k < 4; k++) { px(82, 142 + k, INK_W); px(102, 142 + k, INK_W); }
    }, INK_W, INK, 2);
    bodyBuf.set(buf);

    // Soft round bunny head base (patched brown & snowy white blaze)
    buf.fill(0);
    layer(() => {
      ell(89, 65, 34.2, 29.4, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.25 + 0.75 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z) + fluff(x, y);
        const wBlaze = Math.abs(x - 92.5) < (y - 43) * 0.66 + 5.2 && y > 48;
        return dp(wBlaze ? WH : BR, l, x, y, 0.6);
      });
      // Chubby fluffy white cheeks
      ell(70, 77, 12.6, 11.0, sphere(70, 77, 12.6, 11.0, WH));
      ell(108, 77, 12.6, 11.0, sphere(108, 77, 12.6, 11.0, WH));
      // Soft rosy blush
      ell(67, 73, 5.2, 3.0, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));
      ell(111, 73, 5.2, 3.0, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));
      // Little crown tuft hair
      for (const [fx, fy] of [[84, 38], [89, 36], [95, 38]]) {
        ell(fx, fy, 2.2, 1.3, () => BR[5]);
      }
    }, INK_W, INK, 2);
    headBuf.set(buf);
  })();

  function drawLopEar(pivotX, pivotY, ang, isRight) {
    layer(() => {
      // Teardrop velvety lop ear hanging smoothly from upper temple alongside cheek
      const dir = isRight ? 1 : -1;
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const reach = t * 59.0;
        const sway = Math.sin(ang) * reach * 0.45;
        const droopX = pivotX + dir * (Math.sin(t * 1.45) * 9.5 + t * 5.0) + sway;
        const droopY = pivotY + t * 56.0;
        // Narrow root attaching smoothly to head temple, plush broad velvety tip lower down
        const rad = 6.2 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.86) * 8.2;
        ell(droopX, droopY, rad * 0.86, rad, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let lum = (isRight ? 0.56 : 0.66) + 0.28 * z - t * 0.14 - u * 0.16 * dir + fluff(x, y);
          if (u * dir > 0.58 && t > 0.15 && t < 0.85) lum += 0.16;
          return dp(BR, lum, x, y, 0.58);
        });
      }
      // Subtle peeking rosy inner fold at lower curl of right ear
      if (isRight) {
        ell(pivotX + 8.5, pivotY + 46, 3.6, 8.2, (x, y, u, v) => dp(PK, 0.40 - v * 0.2, x, y, 0.35), -0.18);
      }
    }, INK_W, INK, 2);
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 2.0;
    const earSw = Math.sin(ph) * 0.13;
    const sniff = Math.round(Math.max(0, Math.sin(ph * 6)) * -2.2);
    const blink = f === 22 || f === 23;
    const hy = Math.round(breath * 0.75);

    // 1. Fluffy snowy cotton puff tail behind haunch
    layer(() => {
      const tx = 38, ty = 115 + Math.sin(ph * 2) * 1.4;
      ell(tx, ty, 14.8, 14.0, sphere(tx, ty, 14.8, 14.0, WH));
      ell(tx - 4.8, ty - 4.8, 7.6, 7.2, () => WH[5]);
    }, INK_W, INK, 2);

    // 2. Cached plump bunny body & paws
    buf.set(bodyBuf);

    // 3. Cached head base
    for (let y = 28; y < 100; y++) {
      const ty = y + hy;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 50; x < 130; x++) {
        const c = headBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Big glossy chocolate eyes + adorable twitching pink Y-nose!
    target = buf;
    for (const ex of [80, 104]) {
      const ey = 62.5 + hy;
      if (blink) {
        for (let i = -6; i <= 6; i++) { px(ex + i, ey, INK); px(ex + i, ey + 1, INK); }
      } else {
        ell(ex, ey, 6.2, 6.8, (x, y, u, v) => (v > 0.3 && Math.hypot(u, v) > 0.5) ? BR[2] : EYE);
        ell(ex - 2.2, ey - 2.4, 2.0, 2.0, () => W);
        px(ex + 2, ey + 3, BR[4]);
      }
    }
    ell(92.5, 71.5 + hy + sniff, 4.8, 3.4, (x, y, u, v) => dp(PK, 0.72 - v * 0.25 - u * 0.14, x, y, 0.3));
    px(91, 70 + hy + sniff, PK[3]);
    for (let k = 0; k < 5; k++) px(92, 74 + hy + k, INK);
    for (let dx = -6; dx <= 6; dx++) {
      const my = Math.round(78 + hy + (Math.abs(dx) > 3 ? -1 : 0));
      px(92 + dx, my, INK); px(92 + dx, my + 1, INK);
    }

    // 5. Long velvety DROOPING LOP EARS framing both cheeks
    drawLopEar(55, 48 + hy, 0.14 + earSw, false);
    drawLopEar(121, 48 + hy, -0.14 - earSw * 0.9, true);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lop_eared_rabbit_hi;
},
function(){
const ani_djungarian_hamster_hi = (() => {
  // ジャンガリアンハムスター 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#211a26");
  const INK_S = hex("#3a3242");
  const GR = rp("#4a5066", "#666e85", "#8891a8", "#aab3c7", "#c9d0e0", "#e3e7f2");
  const ST = rp("#212130", "#323347", "#46475e", "#5e5f78", "#797a96");
  const WH = rp("#9aa0b3", "#bcc2d4", "#dbe0eb", "#edf0f7", "#f8f9fc", "#ffffff");
  const PK = rp("#9c495d", "#c96e83", "#ed94a8", "#ffc4d2");
  const SD = rp("#181621", "#2e2c3b", "#4f4d5e", "#c9c6d4", "#ebe8e1", "#fffdf7");
  const EYE = hex("#120d17");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function plush(x, y) {
    return (hh(Math.floor(x * 0.45), Math.floor(y * 0.65)) - 0.5) * 0.14 + (hh(x, y) - 0.5) * 0.05;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dp(r, 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.71 * z) + plush(x, y), x, y, 0.58);
    };
  }

  // Pre-build static bottom feet & nub tail
  const feetBuf = new Uint32Array(S * S);
  (function buildFeet() {
    buf.fill(0);
    layer(() => {
      ell(42, 125, 8.6, 7.6, sphere(42, 125, 8.6, 7.6, WH));
    }, INK_S, INK, 2);
    feetBuf.set(buf);
  })();

  const frontFeet = new Uint32Array(S * S);
  (function buildFrontFeet() {
    buf.fill(0);
    for (const fx of [62, 102]) {
      layer(() => {
        ell(fx, 142, 10.6, 6.2, sphere(fx, 142, 10.6, 6.2, PK));
        for (const dx of [-4, 0, 4]) px(fx + dx, 143, INK);
      }, hex("#5c2635"), INK, 2);
    }
    frontFeet.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const munch = Math.round(Math.sin(ph * 8));
    const puff = Math.sin(ph * 8) * 2.2;
    const earWig = (f >= 14 && f <= 18) ? -2 : 0;
    const blink = f === 28 || f === 29;

    // 1. Cached tiny cotton nub tail
    buf.set(feetBuf);

    // 2. Teeny round pink-lined ears
    for (const [ex, ey, lum] of [[53, 46 + earWig, 0.62], [111, 46, 0.56]]) {
      layer(() => {
        ell(ex, ey, 12.6, 12.0, (x, y, u, v) => dp(GR, lum - v * 0.25 + plush(x, y), x, y, 0.5));
        ell(ex + (ex < 82 ? 1 : -1), ey + 2, 7.6, 7.2, (x, y, u, v) => dp(PK, 0.68 - v * 0.28, x, y, 0.4));
      }, INK_S, INK, 2);
    }

    // 3. Ultra-plump mochi pear-shaped pearl-gray & snowy-white Djungarian body
    layer(() => {
      ell(82, 94, 47.0 + puff * 0.9, 51.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.52 * v + 0.72 * z) + plush(x, y);
        // Crisp dark charcoal dorsal stripe down crown & back!
        const inStripe = Math.abs(x - 82) < (y < 58 ? 5.8 : 7.6) && y < 77;
        const backStripe = x < 58 && Math.abs(y - 82) < 8.6 && y > 58;
        if (inStripe || backStripe) return dp(ST, l, x, y, 0.52);
        // Classic scalloped pearl-gray / snowy-white side boundary!
        const whiteLine = 62 + Math.pow((x - 84) / 29, 2) * 24 - Math.sin((x - 48) * 0.165) * 3.6;
        if (y > whiteLine) return dp(WH, l, x, y, 0.55);
        return dp(GR, l, x, y, 0.62);
      });

      // Stuffed rounded cheek pouches puffing rhythmically!
      ell(55 - puff * 0.8, 82, 19.6 + puff * 1.1, 16.2, sphere(55, 82, 20.5, 16.2, WH));
      ell(109 + puff * 0.8, 82, 19.6 + puff * 1.1, 16.2, sphere(109, 82, 20.5, 16.2, WH));

      // Rosy blush
      ell(51, 82, 7.2, 4.2, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));
      ell(113, 82, 7.2, 4.2, (x, y, u, v) => dp(PK, 0.8 - (u * u + v * v) * 0.35, x, y, 0.3));

      // Shiny glossy black bead eyes
      for (const ex of [62, 102]) {
        if (blink) {
          for (let i = -5; i <= 5; i++) { px(ex + i, 65, INK); px(ex + i, 66, INK); }
        } else {
          ell(ex, 65, 6.4, 7.0, () => EYE);
          ell(ex - 2.2, 62.6, 2.0, 2.0, () => W);
          px(ex + 2, 67, GR[4]);
        }
      }

      // Adorable tiny pink nose & delicate whiskers
      ell(82, 76, 4.6, 3.1, (x, y, u, v) => dp(PK, 0.72 - v * 0.25, x, y, 0.3));
      px(80, 75, W);
      for (const side of [-1, 1]) {
        const bx = side < 0 ? 41 : 123;
        for (let k = 0; k < 10; k++) {
          px(bx + side * k, 76 - Math.round(k * 0.2), INK);
          px(bx + side * k, 82 + Math.round(k * 0.25), INK);
        }
      }
    }, INK_S, INK, 2);

    // 4. Cached cute tiny pink hind feet anchored beneath belly
    for (let i = 130 * S; i < 156 * S; i++) {
      if (frontFeet[i]) buf[i] = frontFeet[i];
    }

    // 5. Crisp striped black-and-white sunflower seed tilting as it nibbles
    const sx = 82, sy = 96 + munch * 1.4;
    const sAng = -0.35 + Math.sin(ph * 4) * 0.14;
    layer(() => {
      ell(sx, sy, 11.2, 19.8, (x, y) => {
        const dx = x - sx, dy = y - sy;
        const ca = Math.cos(sAng), sa = Math.sin(sAng);
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly < -13.8) return SD[5];
        const stripe = Math.abs(lx) < 2.2 || Math.abs(lx - 6.2) < 1.7 || Math.abs(lx + 6.2) < 1.7;
        return stripe ? dp(SD.slice(3), 0.75 - Math.abs(ly) * 0.015, x, y, 0.3) : (lx < 0 ? SD[1] : SD[0]);
      }, sAng);
      ell(sx - 2.5, sy - 6.5, 2.0, 3.2, () => W);
    }, INK_S, INK, 2);

    // 6. Tiny pink front paws clutching both sides of the sunflower seed
    layer(() => {
      ell(70.5, 99 + munch * 1.2, 7.2, 5.8, sphere(70.5, 99 + munch * 1.2, 7.2, 5.8, PK));
      px(74, 99 + munch, PK[0]); px(74, 101 + munch, PK[0]);
    }, hex("#5c2635"), INK, 2);
    layer(() => {
      ell(93.5, 99 - munch * 1.2, 7.2, 5.8, sphere(93.5, 99 - munch * 1.2, 7.2, 5.8, PK));
      px(90, 99 - munch, PK[0]); px(90, 101 - munch, PK[0]);
    }, hex("#5c2635"), INK, 2);

    // 7. Tiny flying seed crumbs when crunching!
    if ((f % 12) < 5) {
      target = buf;
      const k = (f % 12) * 2.4;
      ell(62 - k, 84 - k, 1.5, 1.2, () => SD[4]);
      ell(103 + k, 86 - k * 0.5, 1.5, 1.2, () => SD[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_djungarian_hamster_hi;
},
function(){
const ani_lovebird_green_hi = (() => {
  // コザクラインコ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#211a26");
  const GR = rp("#14451d", "#206924", "#35942d", "#5bc435", "#8ce349", "#befa6e", "#e0ffa3");
  const RD = rp("#631018", "#911c24", "#c42b2d", "#eb463b", "#ff755c", "#ffaa8f", "#ffd6c2");
  const BL = rp("#10265c", "#1c4294", "#2e6bd4", "#559cf5", "#8cc7ff", "#c7e5ff");
  const BK = rp("#8f6250", "#b88a70", "#dbaf92", "#f5d7bf", "#fff0e3");
  const FT = rp("#4b5263", "#6d768c", "#97a1b8", "#c4cde0");
  const TW = rp("#2e1810", "#4d2b1b", "#704229", "#965e3a", "#bd8154");
  const LF = rp("#16401e", "#2b6e2a", "#4ca338", "#7fd44e", "#b5f27c");
  const EYE = hex("#120d17");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  // Pre-build natural cracked wood-bark twig perch with veined spring leaf
  const twigBuf = new Uint32Array(S * S);
  (function buildTwig() {
    buf.fill(0);
    layer(() => {
      seg(24, 136, 136, 126, 6.2, (x, y, u, v) => {
        const bark = Math.sin(x * 0.25 + n2(x >> 2, y >> 2) * 3.5) * 0.14 + (n2(x >> 1, y >> 1) - 0.5) * 0.12;
        return dp(TW, 0.72 - v * 0.34 + bark, x, y, 0.55);
      });
      // Veined spring sprout leaf on right end of twig
      ell(129, 114, 10.6, 5.4, (x, y, u, v) => {
        const vein = Math.abs(v) < 0.14 || Math.abs(Math.sin(u * 4.5 + Math.abs(v) * 2.5)) < 0.12;
        return dp(LF, 0.74 - v * 0.28 + (vein ? 0.16 : -0.04), x, y, 0.45);
      }, -0.6);
    }, hex("#291a16"), INK, 2);
    twigBuf.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const headTilt = Math.sin(ph) * 0.14;
    const flap = Math.sin(ph * 4) * 7.6;
    const tailBob = Math.sin(ph * 2) * 4.8;
    const blink = f === 22 || f === 23;

    // 1. Cached natural bark twig perch
    buf.set(twigBuf);

    // 2. Electric cobalt-blue fanned tail feathers bobbing behind body
    layer(() => {
      const ty = 111 + tailBob;
      poly([[70, 94 + bob], [31, ty - 5], [27, ty + 7], [38, ty + 17], [70, 111 + bob]], (x, y) => {
        const u = (x - 27) / 43;
        const shaft = Math.abs((y - ty) - (x - 38) * 0.15) < 1.3;
        const barb = Math.sin((y - ty) * 0.9 + x * 0.25) * 0.06;
        return shaft ? BL[0] : dp(BL, 0.42 + u * 0.48 - (y - (ty - 5)) * 0.015 + barb, x, y, 0.52);
      });
      ell(58, 99 + bob, 12.6, 10.2, (x, y, u, v) => dp(BL, 0.80 - v * 0.28, x, y, 0.45), 0.3);
    }, hex("#141b36"), INK, 2);

    // 3. Plump yellow-green lovebird body with soft downy plumage
    layer(() => {
      ell(82, 92 + bob, 32.5, 32.5, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const plum = (Math.sin(y * 0.6 + x * 0.2) * 0.04) + (n2(x >> 1, y >> 1) - 0.5) * 0.08;
        const l = 0.22 + 0.78 * Math.max(0, -0.42 * u - 0.56 * v + 0.71 * z) + plum;
        if (y < 80 + bob && x > 74) return dp(RD, l, x, y, 0.65);
        return dp(GR, l, x, y, 0.58);
      });
    }, hex("#1c2e1c"), INK, 2);

    // 4. Fluttering scalloped layered green wing with emerald-teal flight primaries
    layer(() => {
      const wx = 62, wy = 89 + bob - Math.abs(flap) * 0.6;
      const wAng = -0.35 - flap * 0.045;
      ell(wx, wy, 25.6, 15.0, (x, y) => {
        const dx = x - wx, dy = y - wy;
        const ca = Math.cos(wAng), sa = Math.sin(wAng);
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        let l = 0.68 - ly * 0.028 + lx * 0.012;
        if (lx < -12.5) l -= 0.26;
        // Layered overlapping scalloped wing covert feathers
        const scallop = Math.abs(Math.sin(lx * 0.44) * 4.2 - ly);
        if (scallop < 1.3 && lx < 8 && ly > -2) return GR[0];
        if (scallop < 2.2 && lx < 8 && ly > -2) l += 0.14;
        return dp(GR, l, x, y, 0.52);
      }, wAng);
    }, hex("#152915"), INK, 2);

    // 5. Scaly slate-gray zygodactyl bird feet gripping twig
    for (const [fx, fy] of [[75, 126], [94, 124]]) {
      layer(() => {
        ell(fx, fy, 6.8, 4.8, (x, y, u, v) => {
          const sc = (y % 3 === 0) ? -0.1 : 0.05;
          return dp(FT, 0.68 - v * 0.28 + sc, x, y, 0.35);
        });
        px(fx - 3, fy + 3, FT[0]); px(fx + 2, fy + 3, FT[0]);
      }, INK, INK, 1);
    }

    // 6. Tilting cheerful head with fiery scarlet-peach face mask & hooked keratin beak
    const hcx = 87, hcy = 60 + bob;
    const ca = Math.cos(headTilt), sa = Math.sin(headTilt);
    function rot(x, y) {
      const dx = x - hcx, dy = y - hcy;
      return [hcx + dx * ca - dy * sa, hcy + dx * sa + dy * ca];
    }

    layer(() => {
      const hc = rot(92, 51 + bob);
      ell(hc[0], hc[1], 27.5, 25.5, (x, y) => {
        const dx = x - hcx, dy = y - hcy;
        const lx = hcx + dx * ca + dy * sa;
        const ly = hcy - dx * sa + dy * ca;
        const u = (lx - 92) / 27.5, v = (ly - (51 + bob)) / 25.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.54 * v + 0.72 * z) + (n2(x >> 1, y >> 1) - 0.5) * 0.07;
        const redMask = lx > 80 - (ly - (38 + bob)) * 0.15 || (ly < 43 + bob && lx > 72);
        return dp(redMask ? RD : GR, l, x, y, 0.58);
      }, headTilt);

      // Hooked glossy peach-horn lovebird beak
      const b1 = rot(115, 54 + bob);
      const b2 = rot(132, 61.5 + bob);
      const b3 = rot(117, 67.5 + bob);
      poly([b1, b2, b3], (x, y) => {
        const v = (y - b1[1]) / 14;
        return dp(BK, 0.86 - v * 0.55, x, y, 0.4);
      });
      // Nostril cere & glossy keratin ridge
      ell(b1[0] + 4, b1[1] + 2.6, 2.2, 1.3, () => W);
      px(Math.round(b1[0] + 2), Math.round(b1[1] + 5), BK[0]);

      // Crisp signature white scaly eye-ring & bright glossy black eye
      const ep = rot(102.5, 48 + bob);
      ell(ep[0], ep[1], 7.4, 7.4, () => W);
      if (blink) {
        for (let i = -5; i <= 5; i++) { px(Math.round(ep[0] + i), Math.round(ep[1]), INK); px(Math.round(ep[0] + i), Math.round(ep[1] + 1), INK); }
      } else {
        ell(ep[0], ep[1], 5.1, 5.3, () => EYE);
        ell(ep[0] - 1.8, ep[1] - 1.8, 1.6, 1.6, () => W);
      }
    }, hex("#291c22"), INK, 2);

    // 7. Rising cheerful tiny red musical note chirp
    const st = (f + 12) % P;
    if (st < 16) {
      target = buf;
      const my = 36 - Math.round(st * 1.1);
      ell(136, my, 2.8, 2.2, () => RD[4]);
      for (let k = 0; k < 9; k++) px(138, my - k, RD[3]);
      for (let k = 0; k < 5; k++) px(138 + k, my - 9 + Math.round(k * 0.35), RD[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lovebird_green_hi;
},
function(){
const ani_moon_jellyfish_hi = (() => {
  // ミズクラゲ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  const W = hex("#ffffff");
  const INK = hex("#172447");
  const INK_T = hex("#284f8a");
  const JEL = rp("#1c467a", "#2b64a3", "#4289c7", "#69b4e3", "#9ad9f5", "#c7efff", "#e6f9ff", "#ffffff");
  const CLV = rp("#633775", "#8f52a3", "#b878c9", "#dba3e8", "#f7d4ff");
  const ARM = rp("#456a9c", "#6c96c7", "#99c3e8", "#c9e8ff", "#edf9ff");
  const BUB = rp("#3d7cb5", "#8cd4fa", "#d9f5ff", "#ffffff");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const pulse = Math.sin(ph);
    const rx = 49.0 + pulse * 8.5;
    const ry = 34.8 - pulse * 5.6;
    const cx = 82;
    const cy = 62 - Math.round(pulse * 6.0);

    // 1. Slender filamentous trailing outer tentacles waving in delayed sine phase
    layer(() => {
      const anchors = [-0.84, -0.60, -0.36, -0.12, 0.12, 0.36, 0.60, 0.84];
      for (let i = 0; i < anchors.length; i++) {
        const ax = cx + anchors[i] * (rx - 4.8);
        const ay = cy + 14;
        const len = 56 + (i % 3) * 8;
        for (let k = 0; k < len; k++) {
          const t = k / len;
          const sway = Math.sin(t * 4.5 - ph + i * 0.9) * (6.2 + t * 6.6);
          const x = Math.round(ax + sway);
          const y = Math.round(ay + k);
          if (y > 151) break;
          const col = k < 14 ? JEL[3] : (k % 5 < 2 ? JEL[6] : JEL[4]);
          px(x, y, col);
          if (k < 28 && (i % 2 === 0)) px(x + 1, y, JEL[2]);
        }
      }
    }, INK_T, INK_T, 1);

    // 2. Four lush ruffled pleated lacy oral arms dangling gracefully below dome
    layer(() => {
      const arms = [[-15.6, 52, 0.4], [-5.2, 64, 1.5], [5.8, 62, 2.7], [16.2, 50, 3.8]];
      for (const [offX, len, seed] of arms) {
        for (let k = 0; k < len; k++) {
          const t = k / len;
          const w = (1 - t * 0.62) * 7.2 + Math.sin(k * 0.38 - ph * 2) * 2.2;
          const ax = cx + offX + Math.sin(t * 3.6 - ph + seed) * (5.2 + t * 6.0);
          const ay = cy + 12 + k;
          if (ay > 149) break;
          const iw = Math.ceil(w);
          for (let dx = -iw; dx <= iw; dx++) {
            const u = dx / Math.max(1, w);
            const pleat = Math.sin(k * 0.48 + u * 2.5) * 0.14;
            px(Math.round(ax + dx), Math.round(ay), dp(ARM, 0.72 - Math.abs(u) * 0.46 - t * 0.14 + pleat, Math.round(ax + dx), Math.round(ay), 0.5));
          }
        }
      }
    }, INK_T, INK, 1);

    // 3. Glowing translucent-illusion Moon Jellyfish dome umbrella bell
    layer(() => {
      // Soft dark glowing inner bell underside peeking behind scalloped skirt
      ell(cx, cy + 13, rx * 0.92, 12.2, (x, y, u) => dp(JEL, 0.16 + (1 - Math.abs(u)) * 0.24, x, y, 0.45));

      // Main scalloped translucent-look umbrella dome
      const yStart = Math.floor(cy - ry - 2), yEnd = Math.ceil(cy + 19);
      const xStart = Math.floor(cx - rx - 3), xEnd = Math.ceil(cx + rx + 3);
      for (let y = yStart; y <= yEnd; y++) {
        const v = (y - cy) / ry;
        for (let x = xStart; x <= xEnd; x++) {
          const u = (x - cx) / rx;
          const skirt = 10.2 + Math.sin(u * 9.5 + ph * 0.5) * 2.6 - u * u * 3.8;
          if (y > cy + skirt) continue;
          if (v < 0 && u * u + v * v > 1.0) continue;
          if (v >= 0 && Math.abs(u) > 1.0 + v * 0.15) continue;

          const dEdge = v < 0 ? 1 - Math.hypot(u, v) : 1 - Math.abs(u);
          let lum = 0.24 + Math.pow(1 - dEdge, 1.75) * 0.62;
          if (v < -0.35 && u < 0.2 && u > -0.72) lum += 0.30;
          if (y > cy + skirt - 4.6) lum = 0.86 - Math.abs(u) * 0.20;
          // Delicate branching radial gastrovascular canals
          const ang = Math.atan2(v, u);
          const vein = Math.abs(Math.sin(ang * 8));
          if (vein < 0.08 && v < 0.15 && dEdge > 0.16) lum += 0.20;
          px(x, y, dp(JEL, lum, x, y, 0.7));
        }
      }

      // Signature luminous FOUR-LEAF CLOVER horseshoe gonads visible inside dome
      const clovers = [[-11.5, -3.8], [11.5, -3.8], [-7.6, -12.6], [7.6, -12.6]];
      for (const [ox, oy] of clovers) {
        const lx = cx + ox * (rx / 50);
        const ly = cy + oy * (ry / 36) + 3.5;
        ell(lx, ly, 10.2, 8.0, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d < 0.36) return JEL[4];
          return dp(CLV, 0.78 - d * 0.42 - v * 0.24, x, y, 0.48);
        });
      }

      // Crisp glossy top-left ice-white crescent rim highlight
      for (let a = 3.52; a <= 4.72; a += 0.02) {
        const hx = Math.round(cx + Math.cos(a) * (rx - 6.8));
        const hy = Math.round(cy + Math.sin(a) * (ry - 5.8));
        px(hx, hy, W); px(hx, hy + 1, JEL[6]);
      }
      ell(cx - rx * 0.42, cy - ry * 0.52, 5.8, 3.4, () => W);
    }, INK_T, INK, 2);

    // 4. Rising crisp refractive aquarium micro-bubbles
    const bubs = [[24, 106, 0, 5.0], [136, 88, 16, 4.6], [126, 134, 30, 3.8], [36, 54, 38, 3.6]];
    for (const [bx0i, by0i, off, r] of bubs) {
      const bt = (f + off) % P;
      const by = by0i - (bt / P) * 38;
      const bx = bx0i + Math.sin(bt * 0.22) * 2.6;
      if (by > 10 && by < 152) {
        layer(() => {
          ell(bx, by, r, r, (x, y, u, v) => {
            if (u < -0.1 && v < -0.1 && Math.hypot(u + 0.3, v + 0.3) < 0.45) return W;
            return dp(BUB, 0.55 - v * 0.25 + Math.hypot(u, v) * 0.28, x, y, 0.3);
          });
        }, BUB[0], BUB[0], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_moon_jellyfish_hi;
},
function(){
const ani_spiny_lobster_hi = (() => {
  // イセエビ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#240c14");
  const INK_W = hex("#47171a");
  const SH = rp("#380911", "#5e1118", "#8f1f1d", "#bf3324", "#e35432", "#fa8043", "#ffb666", "#ffe0a3");
  const CR = rp("#9e8356", "#bfa473", "#ebd29b", "#fff2cc");
  const LEG = rp("#4a0e15", "#7a1d1a", "#b03624", "#db6237", "#f59651");
  const EYE = hex("#12090e");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const wave1 = Math.sin(ph) * 14.5;
    const wave2 = Math.sin(ph + 1.1) * 13.0;
    const tailFlex = Math.sin(ph * 2) * 4.2;
    const legShift = Math.sin(ph * 2) * 2.4;

    // 1. Two grand sweeping iconic spiny antennae waving across upper canvas
    layer(() => {
      for (let i = 0; i <= 68; i++) {
        const t = i / 68;
        const ax = 115 - t * 82 + Math.sin(t * 2.5) * 7.2;
        const ay = 62 - Math.pow(t, 0.72) * 41 + wave1 * t * t * 0.65;
        const r = Math.max(1.6, 4.4 - t * 2.6);
        ell(ax, ay, r, r, (x, y, u, v) => (i % 5 === 0) ? CR[2] : dp(SH, 0.74 - t * 0.25 - v * 0.2, x, y, 0.35));
      }
    }, INK_W, INK, 2);

    layer(() => {
      for (let i = 0; i <= 76; i++) {
        const t = i / 76;
        const ax = 122 - t * 98;
        const ay = 70 - Math.sin(t * 2.4) * 35 - t * 11 + wave2 * t * t * 0.9;
        const r = Math.max(1.6, 5.2 - t * 3.1);
        ell(ax, ay, r, r, (x, y, u, v) => (i % 6 === 0) ? SH[7] : dp(SH, 0.80 - t * 0.20 - v * 0.2, x, y, 0.35));
      }
    }, INK_W, INK, 2);

    // 2. Articulated armored walking legs with cream joint membranes
    const legs = [
      [101, 99, 113, 120, 125 + legShift, 140],
      [84, 104, 94, 128, 101 - legShift, 144],
      [70, 106, 72, 130, 75 + legShift, 144],
      [55, 104, 51, 128, 46 - legShift, 142]
    ];
    for (const L of legs) {
      layer(() => {
        seg(L[0], L[1], L[2], L[3], 4.5, (x, y, u, v) => dp(LEG, 0.66 - v * 0.28 - (y - L[1]) * 0.012, x, y, 0.4));
        ell(L[2], L[3], 4.4, 3.4, () => CR[1]);
        seg(L[2], L[3], L[4], L[5], 3.3, (x, y, u, v) => dp(LEG, 0.52 - v * 0.24 - (y - L[3]) * 0.015, x, y, 0.4));
        ell(L[4], L[5], 1.8, 1.8, () => CR[0]);
      }, INK_W, INK, 2);
    }

    // 3. Widely fanned rayed tail-fin (telson & uropods) with cream scalloped fringes
    layer(() => {
      const fanCx = 39, fanCy = 111 + tailFlex;
      const blades = [[-0.55, 26.5], [-0.18, 30.0], [0.22, 30.0], [0.6, 25.0]];
      for (const [aOff, rad] of blades) {
        const ang = Math.PI + aOff - 0.18 + tailFlex * 0.02;
        const bx = fanCx + Math.cos(ang) * (rad * 0.45);
        const by = fanCy + Math.sin(ang) * (rad * 0.45);
        ell(bx, by, 12.6, 7.2, (x, y, u, v) => {
          const d = Math.hypot(x - fanCx, y - fanCy);
          const ray = Math.sin(Math.atan2(y - fanCy, x - fanCx) * 18) * 0.08;
          if (d > rad - 6.0) return dp(CR, 0.72 - v * 0.22, x, y, 0.35);
          return dp(SH, 0.68 - v * 0.2 + ray, x, y, 0.48);
        }, ang);
      }
      for (const [dx, dy] of [[-10, 0], [-2, 10], [-2, -10]]) ell(fanCx + dx, fanCy + dy, 2.0, 1.4, () => CR[3]);
    }, INK_W, INK, 2);

    // 4. Five overlapping beveled armored abdominal tail plates with iconic cream spots
    for (let s = 4; s >= 0; s--) {
      const sx = 48 + s * 10.8;
      const sy = 101 - Math.sin(s / 4 * 1.1) * 10.8 + (4 - s) * 0.3 * tailFlex;
      const rx = 13.0 + s * 1.55;
      const ry = 14.8 + s * 1.7;
      layer(() => {
        ell(sx, sy, rx, ry, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const tex = (n2(x >> 1, y >> 1) - 0.5) * 0.08;
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) + tex;
          if (Math.abs(u - 0.25) < 0.28 && Math.abs(v - 0.45) < 0.26) return dp(CR, 0.82 - v * 0.2, x, y, 0.35);
          if (Math.abs(u - 0.55) < 0.22 && v < -0.1) return dp(SH, l + 0.14, x, y, 0.35);
          return dp(SH, l, x, y, 0.58);
        }, -0.25);
        ell(sx - 2, sy - ry + 5.8, 3.0, 1.5, () => W);
      }, INK_W, INK, 2);
    }

    // 5. Thick lacquered vermilion cephalothorax carapace with ivory marble flecks & spines
    layer(() => {
      ell(108, 82, 28.5, 23.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const fleck = n2(x >> 1, y >> 1) > 0.91 && v > -0.2;
        if (fleck) return CR[2];
        const l = 0.20 + 0.80 * Math.max(0, -0.42 * u - 0.58 * v + 0.72 * z) + (n2(x, y) - 0.5) * 0.06;
        return dp(SH, l, x, y, 0.6);
      }, -0.18);

      // Sharp dorsal & rostral horns
      const spines = [[96, 62], [106, 58], [116, 58], [125, 62], [132, 70]];
      for (const [hx, hy] of spines) {
        ell(hx, hy, 2.4, 2.0, () => CR[2]);
        px(hx + 2, hy - 2, SH[7]); px(hx + 1, hy - 1, CR[3]);
      }

      // Glossy specular sheen traveling smoothly across carapace
      const glX = 98 + Math.sin(ph) * 14.5;
      ell(glX, 69, 4.2, 2.0, () => W);
      ell(glX - 3, 72, 2.6, 1.4, () => SH[7]);

      // Stalked glossy black compound eyes
      ell(130, 72, 7.6, 6.2, (x, y, u, v) => dp(SH, 0.72 - v * 0.3, x, y, 0.4));
      ell(130, 64.5, 5.0, 5.2, () => EYE);
      ell(128, 62.5, 1.6, 1.6, () => W);
      ell(139, 72, 4.5, 4.5, () => EYE);
      ell(137.5, 70.5, 1.4, 1.4, () => W);
    }, INK_W, INK, 2);

    // 6. Shorter forked inner antennules sensing in front
    target = buf;
    const aWig = Math.sin(ph * 2) * 3.4;
    seg(134, 82, 148, 79 + aWig, 1.4, () => SH[4]);
    seg(134, 84, 148, 89 - aWig * 0.6, 1.4, () => SH[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_spiny_lobster_hi;
},
function(){
const ani_rainbow_trout_hi = (() => {
  // ニジマス 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  const W = hex("#ffffff");
  const INK = hex("#16232e");
  const SPOT = hex("#182624");
  const DK = rp("#18302c", "#264740", "#3a6357", "#568274", "#7da396", "#a3c2b7");
  const SL = rp("#5c7887", "#7d9aa8", "#a2bdc7", "#c7d9de", "#e6f2f5", "#f5fbfc", "#ffffff");
  const RB = rp("#b8336e", "#de528a", "#f578a5", "#ffa6c4", "#c78ae8");
  const FIN = rp("#2c4a47", "#48706a", "#6e998e", "#9ec4b6", "#eba3b5");
  const EYE_G = rp("#99701c", "#cfa030", "#f2cb52", "#fff09c");
  const BUB = rp("#32729c", "#82d2f7", "#d9f5ff", "#ffffff");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function diamondScale(x, y) {
    const row = Math.floor(y / 4.2);
    const u = ((x / 5.0 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5;
    const v = ((y / 4.2) % 1 + 1) % 1 - 0.5;
    return (u * u * 3.8 + v * v * 3.2 > 0.85) ? -0.11 : 0.04;
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const swimY = (x) => Math.sin((x - 120) * 0.058 + ph * 2) * (2.8 + Math.max(0, (106 - x) / 72) * 5.6);
    const tailWag = Math.sin(ph * 2) * 9.0;
    const bob = Math.sin(ph) * 3.2;
    const finFlap = Math.sin(ph * 4) * 3.2;

    // 1. Rayed dorsal fin + salmonid adipose fin
    layer(() => {
      const dy0 = swimY(82) + bob;
      poly([[70, 60 + dy0], [82, 36 + dy0], [99, 43 + dy0], [94, 62 + dy0]], (x, y) => {
        const ray = Math.sin(x * 1.1) > 0.25;
        if (y < 46 + dy0 && ((x * 5 + y * 3) % 17 === 0)) return SPOT;
        return dp(FIN, (ray ? 0.68 : 0.40) - (y - 38) * 0.014, x, y, 0.38);
      });
      const adY = swimY(50) + bob;
      ell(50, 65 + adY, 6.8, 5.0, (x, y, u, v) => dp(FIN, 0.52 - v * 0.24, x, y, 0.3));
    }, INK, INK, 2);

    // 2. Rosy-edged ventral pelvic & anal fins
    layer(() => {
      const py0 = swimY(65) + bob;
      poly([[53, 99 + py0], [62, 116 + py0], [72, 111 + py0], [67, 96 + py0]], (x, y) => {
        return y > 109 + py0 ? FIN[4] : dp(FIN, 0.62 - (y - 98) * 0.015, x, y, 0.38);
      });
      const vy0 = swimY(89) + bob;
      poly([[80, 104 + vy0], [89, 120 + vy0], [101, 113 + vy0], [94, 101 + vy0]], (x, y) => {
        return y > 113 + vy0 ? FIN[4] : dp(FIN, 0.64 - (y - 102) * 0.015, x, y, 0.38);
      });
    }, INK, INK, 2);

    // 3. Broad forked spotted Rainbow Trout tail fin flexing dynamically
    layer(() => {
      const tx = 43, ty = 82 + swimY(tx) + bob;
      const wTop = tailWag * 0.65, wBot = tailWag * 0.85;
      poly([
        [48, ty - 10],
        [17, ty - 26 + wTop],
        [24, ty + wTop * 0.4],
        [17, ty + 26 + wBot],
        [48, ty + 10]
      ], (x, y) => {
        const ray = Math.abs(Math.sin((y - ty) * 0.38)) < 0.26;
        const sp = ((x * 7 + Math.round(y) * 11) % 37 === 0) && x < 41;
        if (sp) return SPOT;
        return dp(FIN, ray ? 0.72 : 0.45, x, y, 0.4);
      });
    }, INK, INK, 2);

    // 4. Sculpted metallic Rainbow Trout body with overlapping diamond scales & iridescent rainbow band
    layer(() => {
      for (let x = 38; x <= 137; x++) {
        const t = (x - 38) / 99;
        const hh = t < 0.14 ? 10.0 + t * 67 : Math.sin(Math.pow((t - 0.05) / 0.95, 0.82) * Math.PI) * 26.8 + (t > 0.88 ? 0 : 2.4);
        const cy = 82 + swimY(x) + bob + (t > 0.7 ? (t - 0.7) * 6.0 : 0);
        const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / Math.max(1, hh);
          const sc = diamondScale(x, y);
          const stripeCenter = 0.06 + Math.sin(t * 2.5) * 0.05;
          const distS = Math.abs(v - stripeCenter);
          if (distS < 0.28 && t > 0.08 && t < 0.84) {
            const shimmer = Math.sin(t * 8.5 - ph * 2) * 0.16;
            const colIdx = distS < 0.11 ? (t > 0.65 ? 3 : 1) : (v < stripeCenter ? 4 : 0);
            px(x, y, (shimmer > 0.13 && distS < 0.13) ? W : RB[colIdx]);
            continue;
          }
          if (v < -0.18) {
            // Crisp dark trout dorsal speckles
            const sp = ((x * 13 + y * 7) % 41 === 0) && t > 0.05 && t < 0.78;
            if (sp) { px(x, y, SPOT); continue; }
            px(x, y, dp(DK, 0.56 + (v + 1) * 0.35 + (v < -0.7 ? -0.18 : 0) + sc, x, y, 0.58));
          } else {
            const lBase = 0.76 - v * 0.22 - Math.abs(v) * 0.18 + sc;
            px(x, y, dp(SL, lBase + (v > 0.5 ? 0.16 : 0), x, y, 0.58));
          }
        }
      }

      // Glossy top-back stream light reflection line
      for (let x = 60; x <= 116; x++) {
        const t = (x - 38) / 99;
        const hh = Math.sin(Math.pow((t - 0.05) / 0.95, 0.82) * Math.PI) * 26.8 + 2.4;
        const cy = 82 + swimY(x) + bob;
        px(x, Math.round(cy - hh * 0.68), SL[5]);
        px(x, Math.round(cy - hh * 0.68) + 1, SL[4]);
      }

      // Sculpted layered operculum gill cover & crisp smiling trout jaw
      const gy0 = swimY(111) + bob;
      for (let a = -1.1; a <= 1.2; a += 0.05) {
        const gx = Math.round(113 - Math.cos(a) * 9.2);
        const gy = Math.round(82 + gy0 + Math.sin(a) * 16.4);
        px(gx, gy, DK[0]); px(gx + 1, gy, SL[4]);
      }
      const my0 = swimY(132) + bob;
      for (let k = 0; k < 10; k++) {
        px(134 - k, Math.round(86 + my0 + k * 0.3), INK);
        px(134 - k, Math.round(87 + my0 + k * 0.3), INK);
      }

      // Golden-ringed bright trout eye
      const ey0 = swimY(122) + bob;
      ell(121.5, 76.5 + ey0, 6.4, 6.4, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.54) return INK;
        return dp(EYE_G, 0.72 - v * 0.32, x, y, 0.32);
      });
      ell(119.2, 74.2 + ey0, 1.8, 1.6, () => W);

      // Fluttering rosy-edged pectoral fin
      const pfY = swimY(103) + bob;
      ell(101, 94 + pfY + finFlap * 0.5, 12.6, 6.2, (x, y, u, v) => {
        return u < -0.55 ? FIN[4] : dp(FIN, 0.72 - v * 0.25, x, y, 0.35);
      });
    }, INK, INK, 2);

    // 5. Sparkling stream water bubbles rising behind & above trout
    const bubs = [[34, 58, 0, 5.0], [26, 44, 18, 3.6], [140, 53, 30, 4.4], [58, 34, 40, 3.4]];
    for (const [bx0i, by0i, off, r] of bubs) {
      const bt = (f + off) % P;
      const by = by0i - (bt / P) * 26;
      const bx = bx0i + Math.sin(bt * 0.24) * 2.2;
      if (by > 10 && by < 150) {
        layer(() => {
          ell(bx, by, r, r, (x, y, u, v) => {
            if (u < -0.1 && v < -0.1 && Math.hypot(u + 0.3, v + 0.3) < 0.45) return W;
            return dp(BUB, 0.55 - v * 0.22 + Math.hypot(u, v) * 0.28, x, y, 0.28);
          });
        }, BUB[0], BUB[0], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_rainbow_trout_hi;
},
function(){
const ani_cabbage_butterfly_hi = (() => {
  // モンシロチョウ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#212233");
  const WG = rp("#7d8ca8", "#a6b3cc", "#c7d1e3", "#e1e8f2", "#f2f6fc", "#fafcff", "#ffffff");
  const CR = rp("#c9be97", "#e3dac0", "#f2ebd0", "#fff9e8");
  const SP = rp("#181726", "#28273b", "#3d3c52", "#585770");
  const BD = rp("#1e202b", "#323542", "#4d5061", "#6e7382", "#9ca2b0");
  const PL = rp("#ffd15c", "#fff09c");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawWing(side, scaleX, bobY, isFore) {
    const bx = 82, by = (isFore ? 82 : 91) + bobY;
    const rx = (isFore ? 38.5 : 29.5) * scaleX;
    const ry = isFore ? 29.8 : 25.4;
    const ox = bx + side * rx * 0.78;
    const oy = by + (isFore ? -17.2 : 16.4);
    const tilt = side * (isFore ? -0.52 : 0.48);

    layer(() => {
      ell(ox, oy, Math.max(7.0, rx * 0.94), ry * 0.86, (x, y) => {
        const dx = (x - bx) * side;
        const dy = y - by;
        const u = dx / Math.max(10, rx * 1.45);
        const v = dy / (ry * 1.25);
        // Powdery micro-scale wing stippling texture
        const dust = (nh(x, y) - 0.5) * 0.08 + (nh(x >> 1, y >> 1) - 0.5) * 0.05;
        // Bold charcoal-black apical corner tip on Cabbage White forewings
        if (isFore && u > 0.62 && v < -0.58) {
          return dp(SP, 0.38 - v * 0.25 + dust, x, y, 0.45);
        }
        // Subtle dark margin tick on hindwing upper edge
        if (!isFore && u > 0.70 && v < -0.05 && v > -0.30) return SP[3];
        // Iconic pair of velvety black forewing spots
        if (isFore) {
          const s1 = Math.pow((u - 0.56) / 0.14, 2) + Math.pow((v + 0.34) / 0.14, 2) < 1;
          const s2 = Math.pow((u - 0.50) / 0.13, 2) + Math.pow((v + 0.04) / 0.12, 2) < 1;
          if (s1 || s2) return dp(SP, 0.26 + Math.abs(v) * 0.22 + dust, x, y, 0.35);
        }
        // Soft creamy-butter dusting near thorax base
        if (u < 0.26) return dp(CR, 0.74 - v * 0.22 + dust, x, y, 0.55);
        // Delicate slate-blue branching wing veins radiating outward
        const ang = Math.atan2(dy, dx);
        const vein = Math.abs(Math.sin(ang * 7.5)) < 0.052;
        if (vein && u > 0.16 && u < 0.86) return WG[2];
        const lum = 0.88 - u * 0.16 - Math.abs(v) * 0.10 + (scaleX < 0.65 ? -0.14 : 0) + dust;
        return dp(WG, lum, x, y, 0.55);
      }, tilt);
      if (isFore && scaleX > 0.60) {
        ell(ox - side * 5, oy - 12, 3.0, 1.5, () => W);
      }
    }, hex("#34394f"), INK, 2);
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const flap = Math.sin(ph * 2);
    const scaleX = 0.44 + (flap * 0.5 + 0.5) * 0.58;
    const bobY = Math.round(-Math.cos(ph * 2) * 5.2);

    // 1. Floating sunlit golden pollen motes staying well inside margins
    target = buf;
    const motes = [[34, 52, 0], [130, 50, 16], [38, 118, 28], [126, 113, 38]];
    for (const [mx0, my0, off] of motes) {
      const mt = (f + off) % P;
      const mx = Math.round(mx0 + Math.sin(mt / P * Math.PI * 2) * 3.5);
      const my = Math.round(my0 - Math.cos(mt / P * Math.PI * 2) * 4.2);
      ell(mx, my, 1.8, 1.8, () => PL[mt % 2]);
      if (mt < 18) {
        px(mx + 2, my, W); px(mx - 2, my, W); px(mx, my - 2, W); px(mx, my + 2, W);
      }
    }

    // 2. Hindwings drawn behind forewings
    drawWing(-1, scaleX * 0.96, bobY, false);
    drawWing(1, scaleX * 0.96, bobY, false);

    // 3. Forewings with bold apical black tips & twin velvety spots
    drawWing(-1, scaleX, bobY, true);
    drawWing(1, scaleX, bobY, true);

    // 4. Delicate curved clubbed antennae reaching forward
    layer(() => {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const lx = 80 - t * 14 - Math.sin(t * 1.8) * 3.4;
        const ly = 56 + bobY - t * 23;
        px(Math.round(lx), Math.round(ly), BD[0]);
        px(Math.round(lx + 1), Math.round(ly), BD[1]);
        const rx = 84 + t * 14 + Math.sin(t * 1.8) * 3.4;
        px(Math.round(rx), Math.round(ly), BD[0]);
        px(Math.round(rx - 1), Math.round(ly), BD[1]);
      }
      ell(63, 33 + bobY, 3.2, 2.8, () => BD[2]);
      ell(101, 33 + bobY, 3.2, 2.8, () => BD[2]);
    }, INK, INK, 1);

    // 5. Fuzzy olive-charcoal segmented thorax, abdomen & head
    layer(() => {
      ell(82, 101 + bobY, 6.0, 20.6, (x, y, u, v) => {
        const seg = (Math.floor(y) % 6 < 2) ? -0.15 : 0.05;
        return dp(BD, 0.65 - u * 0.28 + seg, x, y, 0.45);
      });
      ell(82, 77 + bobY, 8.0, 11.8, (x, y, u) => {
        const fuzz = (nh(x, y) - 0.5) * 0.14;
        return dp(BD, 0.72 - u * 0.30 + fuzz, x, y, 0.5);
      });
      ell(82, 59 + bobY, 6.2, 5.5, (x, y, u) => dp(BD, 0.65 - u * 0.28, x, y, 0.38));
      ell(76, 58 + bobY, 2.2, 2.4, () => INK); px(75, 57 + bobY, W);
      ell(88, 58 + bobY, 2.2, 2.4, () => INK); px(87, 57 + bobY, W);
    }, INK, INK, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cabbage_butterfly_hi;
},
function(){
const ani_sawtooth_stag_hi = (() => {
  // ノコギリクワガタ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hs(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#210c12");
  const INK_W = hex("#3d1614");
  const SH = rp("#2c090a", "#4f1310", "#7a1f16", "#a8331e", "#d15129", "#ed7a3e", "#ffad66", "#ffd99e");
  const JAW = rp("#26080a", "#47110e", "#731e16", "#a3331e", "#cc5129", "#f08446");
  const LEG = rp("#240b0c", "#451612", "#70261c", "#a34028", "#cf633a");
  const EYE = hex("#12090d");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  function drawMandible(side, openAng, bodyY) {
    const bx = 82 + side * 18.8;
    const by = 70 + bodyY;
    layer(() => {
      for (let i = 0; i <= 54; i++) {
        const t = i / 54;
        const reach = t * 51.5;
        const archOut = Math.sin(t * Math.PI * 1.15) * (14.8 + openAng * 9.0);
        const curveIn = Math.pow(t, 2.2) * (22.8 - openAng * 10.6);
        const x = bx + side * (archOut - curveIn + openAng * 9.5 * t);
        const y = by - reach;
        const thick = Math.max(1.7, 6.0 - t * 3.4);
        ell(x, y, thick, thick, (px0, py0, u, v) => {
          const lum = 0.78 - t * 0.22 - u * side * 0.28 - v * 0.14;
          return dp(JAW, lum, px0, py0, 0.4);
        });
        // Iconic sharp SAWTOOTH serrations along inner curve
        if (i === 12 || i === 20 || i === 28 || i === 36 || i === 44) {
          const toothLen = i === 28 ? 7.6 : 5.0;
          seg(x, y, x - side * toothLen, y + (i > 32 ? 1.2 : -1.4), 1.3, () => JAW[1]);
          px(Math.round(x - side * toothLen * 0.6), Math.round(y - 1), JAW[4]);
        }
        // Glossy chitin outer specular ridge
        if (i % 5 === 1 && i < 42) px(Math.round(x + side * 2.5), Math.round(y), SH[7]);
      }
    }, INK_W, INK, 2);
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const raw = Math.sin(ph);
    const clamp = raw > 0.35 ? -0.35 : (raw < -0.4 ? 0.45 : raw * 0.8);
    const rockY = Math.round(clamp < 0 ? -2.4 : 0);
    const legFlex = Math.round(Math.sin(ph * 2) * 2.2);

    // 1. Six jointed spiked armored beetle legs symmetrically splayed
    const legPairs = [
      [60, 82 + rockY, 36, 70 + rockY, 29, 48 + rockY - legFlex],
      [104, 82 + rockY, 128, 70 + rockY, 135, 48 + rockY + legFlex],
      [55, 99 + rockY, 29, 99 + rockY, 22, 111 + rockY + legFlex],
      [109, 99 + rockY, 135, 99 + rockY, 142, 111 + rockY - legFlex],
      [60, 115 + rockY, 36, 127 + rockY, 29, 144 + rockY - legFlex],
      [104, 115 + rockY, 128, 127 + rockY, 135, 144 + rockY + legFlex]
    ];
    for (const L of legPairs) {
      layer(() => {
        seg(L[0], L[1], L[2], L[3], 4.3, (x, y, u, v) => dp(LEG, 0.72 - v * 0.25 - (y - L[1]) * 0.01, x, y, 0.38));
        seg(L[2], L[3], L[4], L[5], 2.9, (x, y, u, v) => dp(LEG, 0.56 - v * 0.22 - (y - L[3]) * 0.012, x, y, 0.38));
        // Leg spines & hooked tarsus claw
        const sx = Math.round((L[2] + L[4]) * 0.5), sy = Math.round((L[3] + L[5]) * 0.5);
        px(sx, sy - 3, LEG[4]); px(sx + 1, sy - 2, LEG[3]);
        ell(L[4], L[5], 1.6, 1.6, () => LEG[0]);
      }, INK_W, INK, 2);
    }

    // 2. Little elbowed clubbed antennae beside head
    layer(() => {
      for (const side of [-1, 1]) {
        seg(82 + side * 24, 72 + rockY, 82 + side * 36, 62 + rockY, 1.4, () => LEG[2]);
        seg(82 + side * 36, 62 + rockY, 82 + side * 41, 53 + rockY, 1.4, () => LEG[3]);
        ell(82 + side * 41, 52 + rockY, 2.2, 1.8, () => LEG[4]);
      }
    }, INK, INK, 1);

    // 3. Glossy domed chestnut-mahogany wing-covers (elytra)
    layer(() => {
      ell(82, 115 + rockY, 27.5, 33.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const micro = (hs(x >> 1, y >> 1) - 0.5) * 0.04;
        const l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z) + micro;
        if (Math.abs(x - 82) < 1.5 && y > 93 + rockY) return SH[0];
        return dp(SH, l, x, y, 0.55);
      });
      // Dramatic razor-sharp lacquered beetle specular reflection arcs
      const glShift = Math.round(Math.sin(ph) * 2.0);
      for (let i = 0; i <= 24; i++) {
        const y = 98 + rockY + i;
        const x = 67 + Math.round(Math.sin(i / 24 * Math.PI) * -3.5) + glShift;
        px(x, y, i < 10 ? W : SH[7]);
        px(x + 1, y, i < 7 ? W : SH[6]);
        if (i >= 2 && i <= 14) px(x + 2, y, SH[7]);
      }
      ell(93, 105 + rockY, 3.0, 2.2, () => SH[6]);
    }, INK_W, INK, 2);

    // 4. Sculpted beveled pronotum (chest shield plate)
    layer(() => {
      ell(82, 87.5 + rockY, 29.4, 15.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.18 + 0.82 * Math.max(0, -0.42 * u - 0.55 * v + 0.72 * z);
        return dp(SH, l, x, y, 0.52);
      });
      for (let x = 62; x <= 91; x++) {
        px(x, 79 + rockY, x < 74 ? W : SH[7]);
        if (x < 84) px(x, 80 + rockY, SH[6]);
      }
    }, INK_W, INK, 2);

    // 5. Fierce wide stag head with shiny bead eyes
    layer(() => {
      ell(82, 73 + rockY, 23.0, 12.0, (x, y, u, v) => dp(SH, 0.72 - u * 0.24 - v * 0.34, x, y, 0.45));
      for (const ex of [60, 104]) {
        ell(ex, 74 + rockY, 4.4, 4.6, () => EYE);
        ell(ex - 1.2, 72.4 + rockY, 1.4, 1.4, () => W);
      }
    }, INK_W, INK, 2);

    // 6. Mighty curved serrated water-buffalo mandibles (大アゴ) clamping & opening!
    drawMandible(-1, clamp, rockY);
    drawMandible(1, clamp, rockY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_sawtooth_stag_hi;
}
]);

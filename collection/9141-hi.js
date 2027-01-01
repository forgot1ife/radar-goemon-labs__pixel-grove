window.pixelBatch("9141-hi",[
function(){
const char_black_mage_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tintR = 16, tintG = 10, tintB = 28, k = 0.28) {
    return pack(
      (tintR + (c & 255) * k) | 0,
      (tintG + ((c >> 8) & 255) * k) | 0,
      (tintB + ((c >> 16) & 255) * k) | 0
    );
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.36) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    hat: ["#111538", "#1a2458", "#253b84", "#3657b0", "#4d74d2", "#7299ea", "#a4c4ff"].map(hex),
    robe: ["#101334", "#192152", "#233478", "#304a9e", "#4568c4", "#688ee0", "#95b6f5"].map(hex),
    cape: ["#0d0f2b", "#161d46", "#1f2c68", "#2c408c", "#3e58ad"].map(hex),
    gold: ["#4c2b0e", "#7c4c15", "#b2761d", "#dea32a", "#f7cc48", "#ffea88", "#fff9cf"].map(hex),
    wood: ["#25120e", "#3e2014", "#5c321b", "#7d4825", "#a46434", "#c98952"].map(hex),
    boot: ["#1a0f12", "#301b1a", "#4a2a22", "#683d2c", "#8d583c"].map(hex),
    glv: ["#281d38", "#423059", "#60487c", "#8268a0", "#b096cc"].map(hex),
    voids: ["#090512", "#120a24", "#1e1238"].map(hex),
    eye: ["#d86c08", "#ffaa14", "#ffdc3c", "#fff8a8"].map(hex),
    orb: ["#310a5e", "#5b1a99", "#8c35d0", "#bc66f2", "#e2adff", "#fff2ff"].map(hex),
    w: hex("#fffdf8"),
    ink: hex("#1a1026"),
    inkW: hex("#26120c"),
    inkG: hex("#3b220a"),
    inkO: hex("#3a0b68")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / a;
        px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rmax = Math.max(r0, r1) + 1;
    const ya = Math.floor(Math.min(y0, y1) - Rmax), yb = Math.ceil(Math.max(y0, y1) + Rmax);
    const xa = Math.floor(Math.min(x0, x1) - Rmax), xb = Math.ceil(Math.max(x0, x1) + Rmax);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        const d2 = (ex * ex + ey * ey) / (rad * rad);
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, Math.sqrt(1 - d2), s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 8) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }

  function woolTex(x, y) {
    const weave = ((x + y) & 1) ? 0.025 : -0.02;
    return weave + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  }

  function part(fn, edgeMode = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) {
          buf[i] = lay[i];
          continue;
        }
        if (edgeMode) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) {
            buf[i] = edgeMode === "sel" ? darkInk(nb) : edgeMode;
          } else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) {
            buf[i] = dim(buf[i], 0.72);
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function bake(fn, edgeMode = "sel", shadow = true) {
    const prev = buf.slice();
    buf.fill(0);
    part(fn, edgeMode, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); }
    }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), shadow };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = (Math.round(dy) * N + Math.round(dx));
    const idx = spr.idx, col = spr.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = col[i];
    }
  }

  // Pre-bake detailed boots (firm grounded stance)
  const bootsSpr = bake(() => {
    // Left leather boot
    poly([[55, 134], [72, 134], [74, 145], [50, 147], [49, 141]], (x, y) => {
      if (y > 144) return R.boot[0];
      const t = 0.25 + (146 - y) / 16 * 0.45 + (72 - x) / 30 * 0.3 + (hash2(x, y) - 0.5) * 0.08;
      return pick(R.boot, t, x, y);
    });
    seg(53, 145, 72, 144, R.boot[0], 1);
    seg(53, 137, 67, 136, R.boot[4], 1);
    // Right leather boot
    poly([[84, 134], [103, 134], [112, 143], [111, 148], [84, 147]], (x, y) => {
      if (y > 144) return R.boot[0];
      const t = 0.2 + (147 - y) / 16 * 0.45 + (108 - x) / 32 * 0.35 + (hash2(x, y) - 0.5) * 0.08;
      return pick(R.boot, t, x, y);
    });
    seg(86, 145, 110, 145, R.boot[0], 1);
    seg(88, 137, 102, 138, R.boot[3], 1);
    seg(96, 139, 108, 142, R.boot[4], 1);
  }, R.inkW);

  // Pre-bake sculpted main bell robe torso & trim
  const torsoSpr = bake(() => {
    const robePts = curvePts([
      [63, 73], [96, 73], [107, 94], [118, 136],
      [104, 140], [89, 138], [76, 141], [60, 138], [46, 137],
      [54, 102]
    ], 5);
    poly(robePts, (x, y) => {
      const ny = (y - 73) / 68;
      const cx = 78 + (ny - 0.2) * 8;
      const rx = 20 + ny * 21;
      const u = (x - cx) / rx;
      // Rich vertical drapery folds
      const fold = Math.sin((u * 3.1 + Math.sin(ny * 2.2) * 0.25) * Math.PI) * 0.16;
      const foldCrease = Math.sin((u * 6.2 - 0.5) * Math.PI) * 0.07;
      let l = 0.52 - u * 0.36 + fold + foldCrease + (1 - ny) * 0.12 + woolTex(x, y);
      // Hem ambient occlusion
      if (ny > 0.90) return pick(R.robe, 0.06 + (1 - ny) * 1.2, x, y);
      // Intricate ornate gold embroidered hem border
      if (ny > 0.81 && ny <= 0.90) {
        const diamond = Math.abs(((x * 0.22 + y * 0.08) % 2) - 1);
        const rim = (ny < 0.825 || ny > 0.885);
        const g = rim ? 0.65 - u * 0.28 : (diamond < 0.36 ? 0.88 : 0.42 - u * 0.24);
        return pick(R.gold, g + (hash2(x, y) - 0.5) * 0.06, x, y);
      }
      // Subtle gold center rune stripe down front robe
      if (Math.abs(u - 0.04) < 0.06 && ny > 0.42 && ny <= 0.81) {
        return pick(R.gold, ((y % 8 < 4) ? 0.72 : 0.44) - u * 0.15, x, y);
      }
      if (ny < 0.14) l -= 0.14;
      return pick(R.robe, l, x, y);
    });
    // Heavy leather belt with ornate hammered brass buckle & hanging potion pouch
    poly([[58, 93], [103, 93], [104, 100], [57, 100]], (x, y) => {
      const t = 0.25 + (100 - y) / 9 * 0.42 + (78 - x) / 60 * 0.22 + (hash2(x, y) - 0.5) * 0.08;
      return pick(R.boot, t, x, y);
    });
    seg(58, 94, 102, 94, R.boot[4], 1);
    // Hanging side spell pouch on right hip
    poly([[89, 98], [100, 99], [103, 114], [91, 115], [88, 107]], (x, y) => {
      const t = 0.34 + (114 - y) / 22 * 0.3 + (94 - x) / 18 * 0.25 + (hash2(x, y) - 0.5) * 0.09;
      return pick(R.boot, t, x, y);
    });
    poly([[88, 99], [100, 99], [96, 106], [90, 105]], (x, y) => pick(R.boot, 0.58 - (y - 99) * 0.06, x, y));
    ell(94, 106, 2.2, 2.2, (x, y, u, v) => pick(R.gold, 0.72 - u * 0.25 - v * 0.25, x, y));
    // Ornate square gold belt buckle
    poly([[72, 91], [86, 91], [86, 102], [72, 102]], (x, y) => {
      const border = x < 75 || x > 83 || y < 94 || y > 99;
      if (!border) return R.boot[0];
      return pick(R.gold, 0.78 - (x - 72) * 0.025 - (y - 91) * 0.035, x, y);
    });
    px(79, 96, R.gold[5]); px(78, 96, R.gold[4]);
    // Cozy draped cowl scarf collar with gold piping
    poly(curvePts([[56, 70], [82, 68], [104, 71], [100, 81], [81, 86], [59, 80]], 4), (x, y) => {
      const u = (x - 80) / 24;
      const v = (y - 70) / 16;
      const fold = Math.sin(v * Math.PI * 3 + u * 1.4) * 0.14;
      if (v > 0.82) return pick(R.gold, 0.65 - u * 0.25, x, y);
      return pick(R.robe, 0.62 - u * 0.34 + fold + woolTex(x, y), x, y);
    });
  });

  // Back right sleeve resting at side
  const backArmSpr = bake(() => {
    poly(curvePts([[96, 74], [111, 78], [120, 99], [106, 106], [96, 92]], 4), (x, y) => {
      const t = 0.38 - (x - 102) * 0.022 + (90 - y) * 0.008 + woolTex(x, y);
      return pick(R.robe, t, x, y);
    });
    seg(105, 101, 118, 95, R.gold[3], 2);
    seg(105, 99, 117, 94, R.gold[5], 1);
    ell(115, 103, 5.5, 5.2, (x, y, u, v) => pick(R.glv, 0.56 - u * 0.3 - v * 0.28, x, y));
    seg(112, 102, 116, 105, R.glv[0], 1);
  });

  // Shadowed face cavity (eyes animated dynamically)
  const headVoidSpr = bake(() => {
    ell(80, 61, 19.5, 16.5, (x, y, u, v) => {
      const d = u * u + v * v;
      return d > 0.72 ? R.voids[2] : (d > 0.42 ? R.voids[1] : R.voids[0]);
    });
  }, R.ink);

  // Gnarled twisted oak wizard staff with brass collar & prongs
  const staffSpr = bake(() => {
    const shaft = curvePts([[37, 57], [40, 76], [42, 102], [44, 126], [45, 146]], 6);
    for (let i = 0; i < shaft.length - 1; i++) {
      const a = shaft[i], b = shaft[i + 1];
      const u = i / shaft.length;
      const rad = 3.8 - u * 0.6;
      cap(a[0], a[1], b[0], b[1], rad, rad, (x, y, nx, ny) => {
        const bark = Math.sin((y * 0.36 + snoise(x * 0.25, y * 0.08) * 5.2)) * 0.14;
        const l = 0.56 - nx * 0.38 - ny * 0.12 + bark;
        return pick(R.wood, l, x, y);
      });
    }
    // Gnarled root fork cradling the mana orb
    const leftProng = curvePts([[37, 58], [30, 50], [25, 38], [29, 27]], 5);
    const rightProng = curvePts([[37, 58], [45, 51], [49, 39], [44, 28]], 5);
    for (const pr of [leftProng, rightProng]) {
      for (let i = 0; i < pr.length - 1; i++) {
        const u = i / pr.length;
        const r = 3.3 * (1 - u * 0.45);
        cap(pr[i][0], pr[i][1], pr[i + 1][0], pr[i + 1][1], r, r, (x, y, nx, ny) => {
          return pick(u > 0.45 ? R.gold : R.wood, 0.62 - nx * 0.38 - ny * 0.22, x, y);
        });
      }
    }
    // Brass binding collar wrapped around head of staff
    poly([[32, 55], [43, 55], [43, 62], [32, 62]], (x, y) => {
      const l = 0.64 - (x - 32) * 0.042 + ((y === 58) ? -0.25 : 0);
      return pick(R.gold, l, x, y);
    });
    // Small hanging amulet tassel under collar
    seg(43, 61, 46, 68, R.gold[3], 1);
    ell(46, 70, 2.2, 2.8, (x, y, u, v) => pick(R.gold, 0.65 - u * 0.3 - v * 0.2, x, y));
  }, R.inkW);

  // Front arm & gloved hand gripping the staff
  const frontArmSpr = bake(() => {
    poly(curvePts([[65, 74], [52, 77], [38, 86], [42, 99], [58, 92], [65, 86]], 4), (x, y) => {
      const t = 0.56 + (86 - y) * 0.015 - (x - 42) * 0.008 + woolTex(x, y);
      return pick(R.robe, t, x, y);
    });
    // Wide flared cuff gold embroidery
    seg(44, 83, 47, 97, R.gold[2], 3);
    seg(43, 84, 46, 96, R.gold[4], 1);
    // Detailed gloved hand gripping shaft
    ell(41, 91, 6.2, 5.4, (x, y, u, v) => pick(R.glv, 0.58 - u * 0.25 - v * 0.35, x, y));
    for (let k = 0; k < 3; k++) {
      seg(36, 88 + k * 2.5, 42, 89 + k * 2.5, R.glv[4], 1);
      seg(36, 89 + k * 2.5, 42, 90 + k * 2.5, R.glv[0], 1);
    }
  });

  // Hat brim + base band (cone tip sways dynamically!)
  const hatBaseSpr = bake(() => {
    // Underside wide floppy brim
    ell(81, 56, 44, 13.5, (x, y, u, v) => {
      if (v > 0.24) {
        const inner = Math.abs(u) < 0.55 && v < 0.6;
        return inner ? R.voids[1] : pick(R.hat, 0.08 + (1 - Math.abs(u)) * 0.14, x, y);
      }
      const wave = Math.sin(u * 4.2) * 0.08;
      return pick(R.hat, 0.54 - u * 0.34 - v * 0.25 + wave + woolTex(x, y), x, y);
    });
    // Crisp brim edge rim highlight
    for (let x = 40; x <= 122; x++) {
      const u = (x - 81) / 42;
      const y = Math.round(56 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      px(x, y, pick(R.hat, 0.72 - u * 0.3, x, y));
    }
  });

  function drawSpark(cx, cy, r, c1, c2, edge) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, c1); px(cx + 1, cy - 1, c1);
        px(cx - 1, cy + 1, c1); px(cx + 1, cy + 1, c1);
      }
    }, edge, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 2);
    const sway = Math.sin(ph - 0.5) * 4.2;
    const tipDx = Math.round(Math.sin(ph - 0.8) * 6.5);
    const tipDy = Math.round(Math.cos(ph - 0.8) * 2.5);
    const staffBob = Math.round(Math.sin(ph + 0.7) * 2.5);
    const pulse = (Math.sin(ph * 3) + 1) * 0.5;
    const blink = (f >= 28 && f <= 31);

    buf.fill(0);

    // Billowing back wizard cape
    part(() => {
      const capePts = curvePts([
        [68, 76 + bob], [104, 78 + bob],
        [118 + sway, 108 + bob], [126 + sway * 1.4, 136 + bob],
        [106 + sway * 0.9, 139 + bob], [74, 136 + bob], [58, 128 + bob]
      ], 4);
      poly(capePts, (x, y) => {
        const u = (x - 62) / 62;
        const v = (y - 76) / 60;
        const fold = Math.sin(u * 8 - ph) * 0.12;
        return pick(R.cape, 0.42 - u * 0.25 - v * 0.2 + fold + woolTex(x, y), x, y);
      });
    }, R.ink);

    stamp(bootsSpr, 0, 0);
    stamp(torsoSpr, 0, bob);
    stamp(backArmSpr, 0, bob);
    stamp(headVoidSpr, 0, bob);

    // Expressive luminous amber-yellow glowing eyes!
    part(() => {
      if (blink) {
        seg(66, 61 + bob, 74, 61 + bob, R.eye[2], 2);
        seg(84, 61 + bob, 92, 61 + bob, R.eye[2], 2);
        px(70, 61 + bob, R.eye[3]); px(88, 61 + bob, R.eye[3]);
      } else {
        for (const ex of [70, 88]) {
          ell(ex, 61 + bob, 4.6, 6.2, (x, y, u, v) => {
            const d = Math.hypot(u * 1.1, v * 0.9);
            if (d < 0.36 && v < 0.2) return R.eye[3];
            if (d < 0.65) return R.eye[2];
            return v > 0.35 ? R.eye[0] : R.eye[1];
          });
          px(ex - 1, 58 + bob, R.w);
          if (pulse > 0.55) {
            px(ex, 53 + bob, R.eye[1]); px(ex, 69 + bob, R.eye[0]);
          }
        }
      }
    }, R.voids[0], false);

    // Floppy pointed blue wizard hat (brim baked + dynamic swaying cone)
    stamp(hatBaseSpr, 0, bob);
    part(() => {
      const conePts = curvePts([
        [54, 53 + bob], [59, 36 + bob], [74, 21 + bob], [96, 15 + bob],
        [118 + tipDx, 23 + bob + tipDy], [132 + tipDx, 37 + bob + tipDy],
        [114 + tipDx * 0.8, 34 + bob + tipDy * 0.5], [100, 29 + bob],
        [98, 41 + bob], [107, 53 + bob]
      ], 6);
      poly(conePts, (x, y) => {
        const u = (x - 55) / 72;
        const v = (y - 16) / 38;
        const crease = Math.sin((v * 3.8 + u * 2.2) * Math.PI) * 0.1;
        let l = 0.64 - u * 0.36 - v * 0.12 + crease + woolTex(x, y);
        // Shadow underside near drooping tip
        if (x > 100 && y > 26 + bob) l -= 0.18;
        return pick(R.hat, l, x, y);
      });
      // Dramatic sculpted hat fold highlight
      seg(67, 36 + bob, 94, 28 + bob, R.hat[1], 2);
      seg(69, 33 + bob, 94, 25 + bob, R.hat[6], 1.5);
      // Golden hat band wrapping cone base
      poly([[55, 48 + bob], [106, 48 + bob], [108, 55 + bob], [53, 55 + bob]], (x, y) => {
        const u = (x - 55) / 52;
        const v = (y - 48) / 7;
        return pick(R.gold, 0.72 - u * 0.38 - v * 0.25 + (v < 0.2 ? 0.16 : 0), x, y);
      });
      // Ornate gold buckle star clasp on hat band
      poly([[71, 45 + bob], [83, 45 + bob], [83, 56 + bob], [71, 56 + bob]], (x, y) => {
        const edge = x < 74 || x > 80 || y < 48 + bob || y > 53 + bob;
        if (!edge) return R.hat[0];
        return pick(R.gold, 0.85 - (x - 71) * 0.03 - (y - 45 - bob) * 0.03, x, y);
      });
      px(77, 50 + bob, R.gold[6]);
    });

    // Staff & front hand gripping
    stamp(staffSpr, 0, staffBob);
    stamp(frontArmSpr, 0, Math.round((bob + staffBob) * 0.5));

    // Crackling purple mana orb floating between staff prongs
    const ox = 37, oy = 37 + staffBob;
    const orad = 9.5 + pulse * 1.8;
    part(() => {
      ell(ox, oy, orad, orad, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.28 && u < 0.2 && v < 0.2) return R.orb[5];
        if (d < 0.50) return R.orb[4];
        if (d < 0.72) return R.orb[3];
        if (d < 0.88) return R.orb[2];
        return R.orb[1];
      });
      ell(ox - 3.2, oy - 3.2, 2.8, 2.2, R.w);
    }, R.inkO, false);

    // 3 orbiting mana motes + crackling electric zap arcs
    for (let i = 0; i < 3; i++) {
      const a = ph * 2 + i * 2.094;
      const mx = Math.round(ox + Math.cos(a) * (15 + pulse * 2.5));
      const my = Math.round(oy + Math.sin(a) * (12 + pulse * 2));
      part(() => {
        ell(mx, my, 2.4, 2.4, (x, y, u, v) => (Math.hypot(u, v) < 0.5 ? R.orb[5] : R.orb[3]));
      }, R.inkO, false);
    }
    if (f % 6 < 3) {
      const ang = f * 1.3;
      const zx = Math.round(ox + Math.cos(ang) * 14);
      const zy = Math.round(oy + Math.sin(ang) * 12);
      const mx = Math.round((ox + zx) * 0.5 + ((f & 1) ? 3 : -3));
      const my = Math.round((oy + zy) * 0.5 + ((f & 2) ? -2 : 2));
      part(() => {
        seg(ox, oy, mx, my, R.orb[4], 1);
        seg(mx, my, zx, zy, R.orb[5], 1);
      }, null, false);
    }

    // Twinkling starlight sparkles
    const s1 = (f + 4) % 48;
    if (s1 < 10) drawSpark(57, 25 + staffBob, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][s1], R.orb[4], R.orb[2], R.inkO);
    const s2 = (f + 26) % 48;
    if (s2 < 10) drawSpark(128, 56 + bob, [0, 2, 3, 5, 4, 3, 2, 1, 0, 0][s2], R.gold[5], R.gold[3], R.inkG);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_black_mage_hi;
},
function(){
const char_archer_girl_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 24, tg = 12, tb = 22, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.36) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#b96d5c", "#d88a74", "#eea88d", "#f9c5ac", "#ffe0cc", "#fff2e6"].map(hex),
    cheek: hex("#ee838c"),
    hair: ["#311412", "#4e2219", "#723621", "#9b4e29", "#c76e37", "#e89854", "#ffc47c"].map(hex),
    eye: ["#1a221c", "#2d4c2c", "#4b8238", "#7cc252", "#b8ee80"].map(hex),
    cape: ["#4b0e1e", "#741528", "#9e1f30", "#cc3038", "#ea4e4a", "#ff806a"].map(hex),
    tunic: ["#102a1d", "#1a4229", "#246036", "#358046", "#50a456", "#80c86d"].map(hex),
    leather: ["#261310", "#422217", "#643521", "#8a4d2f", "#b26d42", "#d69464"].map(hex),
    cream: ["#b4a690", "#d6c8b0", "#eee4cf", "#fcf7ea"].map(hex),
    gold: ["#6b4012", "#a86b1c", "#e0a52c", "#ffd65c", "#fff6b0"].map(hex),
    bow: ["#33190f", "#562c18", "#7e4422", "#a96534", "#d08c50", "#eab47a"].map(hex),
    steel: ["#435068", "#6f809e", "#a2b4cf", "#d4e2f4", "#ffffff"].map(hex),
    feathR: ["#7d1a20", "#c43034", "#f26056"].map(hex),
    feathY: ["#9e6c18", "#e0a832", "#ffdf70"].map(hex),
    str0: hex("#c4c0b4"),
    str1: hex("#f0f4fa"),
    w: hex("#fffdf8"),
    ink: hex("#261522")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        const d2 = (ex * ex + ey * ey) / (rad * rad);
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 7) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function clothTex(x, y) {
    return (((x + y) & 1) ? 0.022 : -0.02) + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.74);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  // Quiver with feathered arrows peeking over left shoulder
  const quiverSpr = bake(() => {
    poly([[53, 52], [65, 48], [73, 82], [60, 86]], (x, y) => {
      const u = (x - 53) / 18;
      return pick(R.leather, 0.62 - u * 0.4 + (hash2(x, y) - 0.5) * 0.08, x, y);
    });
    seg(54, 54, 65, 51, R.leather[5], 2);
    seg(56, 67, 70, 63, R.gold[2], 2);
    // Arrow shafts & feather fletchings
    for (const [ax, ay, rx, ry, fe] of [[55, 51, 47, 36, R.feathR], [60, 49, 55, 33, R.feathY], [63, 50, 61, 35, R.feathR]]) {
      seg(ax, ay, rx, ry, R.bow[4], 2);
      poly([[rx, ry], [rx - 4, ry + 1], [rx - 1, ry + 8], [rx + 3, ry + 6]], (x, y) => pick(fe, 0.72 - (y - ry) * 0.06, x, y));
      seg(rx - 2, ry + 3, rx + 2, ry + 5, fe[0], 1);
    }
  });

  // Grounded boots & ranger legs in athletic wide stance
  const legsSpr = bake(() => {
    // Back (left) leg
    poly([[65, 96], [76, 96], [68, 122], [56, 122]], (x, y) => {
      return pick(R.tunic, 0.25 + (68 - x) * 0.025 + clothTex(x, y), x, y);
    });
    poly([[54, 114], [69, 114], [68, 139], [72, 146], [51, 146], [49, 141], [54, 134]], (x, y) => {
      if (y > 143) return R.leather[0];
      const cuff = y < 121;
      const l = (cuff ? 0.62 : 0.45) - (x - 53) * 0.026 + (hash2(x, y) - 0.5) * 0.08;
      return pick(R.leather, l, x, y);
    });
    seg(53, 121, 69, 121, R.leather[0], 1);
    seg(55, 116, 66, 116, R.leather[5], 1.5);
    // Front (right) leg
    poly([[79, 96], [91, 96], [98, 121], [86, 121]], (x, y) => {
      return pick(R.tunic, 0.42 - (x - 84) * 0.02 + clothTex(x, y), x, y);
    });
    poly([[85, 114], [100, 114], [102, 136], [112, 143], [110, 147], [86, 146], [85, 136]], (x, y) => {
      if (y > 144) return R.leather[0];
      const cuff = y < 121;
      const l = (cuff ? 0.68 : 0.5) - (x - 86) * 0.022 + (hash2(x, y) - 0.5) * 0.08;
      return pick(R.leather, l, x, y);
    });
    seg(85, 121, 100, 121, R.leather[0], 1);
    seg(87, 116, 98, 116, R.leather[5], 1.5);
    seg(92, 135, 105, 141, R.leather[5], 1);
  });

  // Forest-green tunic, laced cream collar, leather baldric strap & brass belt
  const torsoSpr = bake(() => {
    poly(curvePts([
      [66, 63], [88, 63], [92, 85], [100, 104], [87, 108],
      [78, 103], [67, 108], [58, 104], [64, 84]
    ], 4), (x, y) => {
      const ny = (y - 63) / 45;
      const u = (x - 78) / (15 + ny * 7);
      const pleat = Math.sin((u * 3.4) * Math.PI) * 0.14;
      let l = 0.56 - u * 0.34 + (ny > 0.72 ? pleat : pleat * 0.4) + clothTex(x, y);
      if (ny > 0.90) l -= 0.22;
      if (ny > 0.84 && ny < 0.89) return pick(R.gold, 0.55 - u * 0.25, x, y);
      return pick(R.tunic, l, x, y);
    });
    // Cream linen collar & criss-cross laces
    poly([[70, 62], [85, 62], [81, 74], [74, 74]], (x, y) => pick(R.cream, 0.72 - (x - 70) * 0.025 + clothTex(x, y), x, y));
    for (let i = 0; i < 3; i++) {
      seg(74, 65 + i * 3, 81, 67 + i * 3, R.leather[1], 1);
      seg(81, 65 + i * 3, 74, 67 + i * 3, R.leather[2], 1);
    }
    // Diagonal leather quiver baldric across chest
    seg(67, 65, 91, 86, R.leather[2], 5);
    seg(67, 64, 90, 84, R.leather[4], 2);
    // Waist leather belt + gold buckle
    poly([[63, 84], [93, 84], [94, 91], [62, 91]], (x, y) => pick(R.leather, 0.52 - (y - 84) * 0.05 - (x - 63) * 0.008, x, y));
    poly([[77, 83], [86, 83], [86, 92], [77, 92]], (x, y) => {
      const b = x < 79 || x > 84 || y < 85 || y > 90;
      return b ? pick(R.gold, 0.78 - (x - 77) * 0.04, x, y) : R.leather[0];
    });
    px(81, 87, R.gold[4]);
    // Side belt pouch
    poly([[61, 90], [69, 90], [70, 100], [60, 99]], (x, y) => pick(R.leather, 0.5 - (x - 60) * 0.04, x, y));
    px(65, 93, R.gold[3]);
  });

  // Crimson shoulder mantle clasp
  const mantleSpr = bake(() => {
    poly(curvePts([[60, 61], [92, 61], [94, 69], [77, 75], [58, 70]], 4), (x, y) => {
      const u = (x - 76) / 18;
      const v = (y - 61) / 14;
      return pick(R.cape, 0.64 - u * 0.28 - v * 0.28 + clothTex(x, y), x, y);
    });
    // Brass leaf cloak brooch
    ell(78, 67, 4.2, 4.2, (x, y, u, v) => pick(R.gold, 0.72 - u * 0.32 - v * 0.32, x, y));
    px(77, 66, R.w);
  });

  // Extended left arm holding the bow grip
  const fwdArmSpr = bake(() => {
    cap(86, 67, 115, 69, 4.8, 4.2, (x, y, nx, ny) => {
      const bracer = x > 99;
      return pick(bracer ? R.leather : R.tunic, 0.6 - ny * 0.34 - nx * 0.1 + (bracer ? 0 : clothTex(x, y)), x, y);
    });
    seg(99, 64, 99, 73, R.gold[2], 1.5);
    // Leather shooting glove gripping riser
    ell(117, 69, 4.6, 4.4, (x, y, u, v) => pick(R.leather, 0.62 - u * 0.25 - v * 0.32, x, y));
  });

  function drawHead(bob, blink) {
    part(() => {
      // Soft neck
      poly([[73, 55 + bob], [82, 55 + bob], [82, 64 + bob], [73, 64 + bob]], (x, y) => pick(R.skin, 0.35 + (80 - x) * 0.04, x, y));
      // 3/4 right-facing sculpted head
      ell(76, 43 + bob, 16.5, 16.8, (x, y, u, v) => {
        const l = 0.62 + u * 0.22 - v * 0.24 - Math.max(0, u * u + v * v - 0.5) * 0.3;
        return pick(R.skin, l, x, y, 0.22);
      });
      // Small delicate ear
      ell(61, 44 + bob, 3.2, 4.5, (x, y, u, v) => pick(R.skin, 0.48 - v * 0.2, x, y));
      // Rosy warm cheek blush
      ell(86, 49 + bob, 4.2, 2.2, R.cheek);
      ell(70, 49 + bob, 3.2, 2.0, R.cheek);
      // Expressive emerald ranger eyes
      if (blink) {
        seg(73, 44 + bob, 79, 44 + bob, R.eye[0], 2);
        seg(84, 44 + bob, 89, 44 + bob, R.eye[0], 2);
      } else {
        for (const [ex, w] of [[75, 3.6], [86, 3.2]]) {
          ell(ex, 43 + bob, w, 4.8, R.w);
          ell(ex + 0.6, 43 + bob, w * 0.72, 4.0, (x, y, u, v) => {
            if (v < -0.35) return R.eye[0];
            if (Math.hypot(u, v) < 0.35) return R.eye[0];
            return v > 0.35 ? R.eye[4] : R.eye[2];
          });
          seg(ex - w, 39 + bob, ex + w, 39 + bob, R.hair[0], 2);
          px(ex - 1, 41 + bob, R.w); px(ex, 41 + bob, R.w);
        }
      }
      // Determined brows + tiny nose + confident smile
      seg(71, 37 + bob, 79, 36 + bob, R.hair[1], 1.5);
      seg(83, 36 + bob, 90, 37 + bob, R.hair[1], 1.5);
      px(83, 47 + bob, R.skin[1]); px(82, 48 + bob, R.skin[2]);
      seg(77, 52 + bob, 83, 52 + bob, R.skin[0], 1);
      // Sculpted layered chestnut hair + curved bangs
      poly(curvePts([
        [57, 45 + bob], [57, 32 + bob], [66, 22 + bob], [80, 21 + bob],
        [92, 27 + bob], [95, 38 + bob], [89, 34 + bob], [86, 39 + bob],
        [81, 33 + bob], [76, 40 + bob], [70, 34 + bob], [65, 42 + bob],
        [63, 52 + bob]
      ], 4), (x, y) => {
        const u = (x - 75) / 19;
        const v = (y - 22 - bob) / 26;
        const strand = Math.sin((x * 0.45 + y * 0.12)) * 0.1;
        const halo = Math.abs(v - 0.28) < 0.1 ? 0.18 : 0;
        return pick(R.hair, 0.56 - u * 0.28 - v * 0.18 + strand + halo, x, y);
      });
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const drawAmt = 0.5 + 0.5 * Math.sin(ph - 0.5);
    const pull = Math.round(drawAmt * 14);
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    const blink = (f >= 34 && f <= 36);

    buf.fill(0);

    // Billowing crimson cape waving dynamically behind her
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        const x = 71 - u * 56;
        const w1 = Math.sin(ph * 2 - u * 3.8) * (3 + u * 8);
        const w2 = Math.sin(ph * 2 - u * 3.3 - 0.5) * (4 + u * 9);
        top.push([x, 66 + bob + u * 8 + w1]);
        bot.push([x, 96 + bob + u * 15 + w2]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const u = (71 - x) / 56;
        const w = Math.sin(u * 9 - ph * 2);
        const l = 0.52 + w * 0.22 - (y - 70) * 0.008 + clothTex(x, y);
        return pick(R.cape, l, x, y);
      });
      // Gold embroidered cape hem trim
      for (let i = 0; i < bot.length - 1; i++) {
        const a = bot[i], b = bot[i + 1];
        seg(a[0], a[1] - 2, b[0], b[1] - 2, R.gold[2], 1.5);
      }
    });

    // Quiver & legs
    stamp(quiverSpr, 0, bob);
    stamp(legsSpr, 0, 0);
    stamp(torsoSpr, 0, bob);

    // Fluttering chestnut ponytail & crimson ribbon behind head
    part(() => {
      const pw = Math.sin(ph * 2 - 0.6) * 4.5;
      const tailPts = curvePts([
        [58, 33 + bob], [48, 33 + bob + pw * 0.5], [34, 42 + bob + pw],
        [43, 47 + bob + pw], [39, 55 + bob + pw * 1.1], [52, 49 + bob + pw * 0.5],
        [60, 41 + bob]
      ], 4);
      poly(tailPts, (x, y) => {
        const l = 0.54 - (y - 34 - bob) * 0.018 + Math.sin(x * 0.35 + y * 0.2) * 0.1;
        return pick(R.hair, l, x, y);
      });
      // Crimson bow tie holding ponytail
      ell(57, 35 + bob, 4.5, 4.5, (x, y, u, v) => pick(R.cape, 0.7 - u * 0.2 - v * 0.3, x, y));
      seg(55, 36 + bob, 47, 46 + bob + pw * 0.4, R.cape[3], 2.5);
    });

    drawHead(bob, blink);
    stamp(mantleSpr, 0, bob);
    stamp(fwdArmSpr, 0, bob);

    // Tall flexing recurve ash-wood longbow + taut bowstring
    const tipX = 109 - Math.round(drawAmt * 7);
    const midX = 123;
    const strX = tipX - 11 - pull;
    const topY = 17 + bob, botY = 123 + bob, ay = 69 + bob;
    part(() => {
      // Taut string
      seg(tipX, topY, strX, ay, R.str1, 1);
      seg(tipX, botY, strX, ay, R.str0, 1);
      // Smoothly bending recurve wood limbs
      let prev = null;
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const y = topY + u * (botY - topY);
        const b = Math.sin(u * Math.PI);
        const recurve = -Math.sin(u * Math.PI * 2) * (u < 0.15 || u > 0.85 ? 2.5 : 0);
        const x = tipX + Math.pow(b, 0.76) * (midX - tipX) + recurve;
        if (prev) {
          cap(prev[0], prev[1], x, y, 2.8, 2.8, (px0, py0, nx) => {
            const grain = Math.sin(py0 * 0.3 + snoise(px0 * 0.3, py0 * 0.1) * 3.5) * 0.12;
            const grip = Math.abs(u - 0.5) < 0.08;
            return pick(grip ? R.leather : R.bow, 0.62 - nx * 0.36 + grain, px0, py0);
          });
        }
        prev = [x, y];
      }
      // Gold limb nock caps
      ell(tipX, topY, 3.2, 2.8, (x, y, u, v) => pick(R.gold, 0.75 - v * 0.3, x, y));
      ell(tipX, botY, 3.2, 2.8, (x, y, u, v) => pick(R.gold, 0.75 - v * 0.3, x, y));
    });

    // Notched wooden arrow with feathered fletching & broadhead steel tip
    const headX = strX + 57;
    part(() => {
      seg(strX, ay, headX, ay, R.bow[4], 2);
      seg(strX, ay - 1, headX, ay - 1, R.bow[5], 1);
      // Crisp fletching feathers
      poly([[strX + 2, ay - 1], [strX + 10, ay - 6], [strX + 13, ay - 2], [strX + 4, ay - 1]], (x, y) => pick(R.feathR, 0.68 - (ay - y) * 0.06, x, y));
      poly([[strX + 2, ay + 1], [strX + 10, ay + 6], [strX + 13, ay + 2], [strX + 4, ay + 1]], (x, y) => pick(R.feathY, 0.72 - (y - ay) * 0.06, x, y));
      // Broadhead steel arrowhead
      poly([[headX - 1, ay - 6], [headX + 13, ay], [headX - 1, ay + 6], [headX + 2, ay]], (x, y) => {
        return pick(R.steel, y <= ay ? 0.78 + (x - headX) * 0.015 : 0.34, x, y);
      });
      px(headX + 8, ay - 1, R.w);
    });

    // Pulling right arm drawing bowstring back
    part(() => {
      cap(74, 67 + bob, strX + 3, ay, 4.8, 4.0, (x, y, nx, ny) => {
        const bracer = x > strX - 5 && Math.abs(x - 74) < 15;
        return pick(bracer ? R.leather : R.tunic, 0.62 - ny * 0.34 + clothTex(x, y), x, y);
      });
      ell(strX + 3, ay, 4.6, 4.2, (x, y, u, v) => pick(R.leather, 0.66 - u * 0.2 - v * 0.35, x, y));
      seg(strX + 1, ay - 2, strX + 5, ay - 2, R.leather[5], 1);
    });

    // Gentle wind-borne leaf sparkle behind cape
    const sp = (f + 8) % 48;
    if (sp < 12) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][sp];
      if (r > 0) part(() => {
        const cx = 32, cy = 54 + bob;
        px(cx, cy, R.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? R.gold[3] : R.str1;
          px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
        }
      }, R.ink, false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_archer_girl_hi;
},
function(){
const char_paladin_shield_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 20, tg = 16, tb = 34, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    plate: ["#4e5a7c", "#7889b2", "#a8b8d6", "#d2ddf0", "#edf3fc", "#ffffff"].map(hex),
    gold: ["#52300e", "#875315", "#bc7f1c", "#e4ae2c", "#f9d650", "#ffec94", "#fffce0"].map(hex),
    blue: ["#112454", "#1d3d85", "#2d60bc", "#4a8be0", "#82bfff", "#c0e2ff"].map(hex),
    skin: ["#b96f5b", "#db9076", "#f2b498", "#ffd4b8", "#ffead8"].map(hex),
    ruby: ["#52091c", "#8f122c", "#ce2440", "#f4586a", "#ffb0b8"].map(hex),
    eye: hex("#261a2c"),
    iris: hex("#3b70d0"),
    w: hex("#fffdf8"),
    inkG: hex("#3e2408"),
    inkB: hex("#14224a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  // Heroic planted armored greaves & angled sabaton boots
  const bootsSpr = bake(() => {
    // Back/left armored leg angled outward slightly
    cap(56, 108, 49, 134, 8.6, 6.8, (x, y, nx) => pick(R.plate, 0.74 - nx * 0.44, x, y));
    ell(53, 118, 7.6, 6.0, (x, y, u, v) => pick(R.gold, 0.78 - u * 0.32 - v * 0.3, x, y));
    poly(curvePts([[43, 131], [56, 131], [57, 144], [38, 145], [37, 140]], 3), (x, y) => {
      if (y > 142) return R.plate[0];
      return pick(R.plate, 0.72 - (x - 37) * 0.025, x, y);
    });
    seg(39, 140, 56, 140, R.gold[3], 1.5);
    // Front/right armored leg planted firmly forward
    cap(77, 108, 86, 134, 8.8, 7.0, (x, y, nx) => pick(R.plate, 0.68 - nx * 0.44, x, y));
    ell(81, 118, 7.8, 6.0, (x, y, u, v) => pick(R.gold, 0.72 - u * 0.32 - v * 0.3, x, y));
    poly(curvePts([[79, 131], [92, 131], [102, 141], [100, 146], [79, 146]], 3), (x, y) => {
      if (y > 143) return R.plate[0];
      return pick(R.plate, 0.68 - (x - 79) * 0.022, x, y);
    });
    seg(81, 140, 99, 142, R.gold[2], 1.5);
  });

  // Sculpted V-tapered enameled white & gold cuirass + layered tassets + royal blue tabard
  const armorSpr = bake(() => {
    // Tapered heroic breastplate
    poly(curvePts([
      [44, 66], [90, 66], [87, 81], [83, 96],
      [90, 106], [47, 106], [53, 96], [48, 81]
    ], 4), (x, y) => {
      const u = (x - 44) / 46;
      const v = (y - 66) / 40;
      const chest = v < 0.45 ? Math.sin(u * Math.PI) * 0.14 : 0;
      return pick(R.plate, 0.82 - u * 0.56 - v * 0.14 + chest, x, y);
    });
    // Royal-blue hanging waist tabard with gold borders
    poly(curvePts([[58, 94], [79, 94], [81, 128], [69, 133], [56, 128]], 3), (x, y) => {
      const u = (x - 56) / 25;
      const weave = ((x + y) & 1) ? 0.022 : -0.018;
      if (y > 123 || x < 59 || x > 78) return pick(R.gold, 0.68 - u * 0.3, x, y);
      return pick(R.blue, 0.56 - u * 0.28 + weave, x, y);
    });
    // Curved sculpted tasset hip armor plates
    poly(curvePts([[45, 95], [58, 95], [56, 114], [40, 111], [41, 100]], 3), (x, y) => pick(R.plate, 0.78 - (x - 40) * 0.028, x, y));
    seg(42, 110, 56, 112, R.gold[3], 2);
    // Gold gorget trim & curved waist belt with ruby clasp
    const vpts = curvePts([[47, 68], [69, 82], [87, 68]], 4);
    for (let i = 0; i < vpts.length - 1; i++) seg(vpts[i][0], vpts[i][1], vpts[i + 1][0], vpts[i + 1][1], i < 4 ? R.gold[4] : R.gold[2], 3);
    poly([[49, 89], [86, 89], [86, 96], [49, 96]], (x, y) => pick(R.gold, 0.74 - (x - 49) * 0.01 - (y - 89) * 0.05, x, y));
    ell(68, 93, 7.2, 6.2, (x, y, u, v) => pick(R.gold, 0.84 - u * 0.3 - v * 0.3, x, y));
    ell(68, 93, 4.2, 4.2, (x, y, u, v) => pick(R.ruby, 0.72 - u * 0.4 - v * 0.4, x, y));
    px(66, 91, R.w);
  });

  // Sculpted layered left shoulder pauldron & articulated gauntlet
  const leftArmSpr = bake(() => {
    cap(44, 72, 34, 93, 7.2, 5.8, (x, y, nx) => pick(R.plate, 0.78 - nx * 0.4, x, y));
    cap(34, 93, 38, 108, 6.0, 5.2, (x, y, nx) => pick(R.plate, 0.74 - nx * 0.42, x, y));
    seg(29, 94, 41, 94, R.gold[3], 2);
    ell(39, 111, 6.2, 5.5, (x, y, u, v) => pick(R.plate, 0.68 - u * 0.3 - v * 0.3, x, y));
    // Curved layered dome pauldron overlapping shoulder
    ell(41, 70, 14.5, 11.2, (x, y, u, v) => {
      if (v > 0.42) return pick(R.gold, 0.68 - u * 0.36, x, y);
      return pick(R.plate, 0.88 - u * 0.42 - v * 0.28, x, y);
    });
    seg(28, 74, 53, 74, R.gold[4], 2);
    ell(41, 65, 2.5, 2.5, R.gold[5]);
  });

  // Sculpted winged open paladin helm
  const helmSpr = bake(() => {
    poly(curvePts([
      [50, 57], [48, 39], [56, 25], [71, 22], [84, 28], [89, 43],
      [86, 59], [79, 59], [81, 43], [69, 44], [57, 40], [56, 58]
    ], 4), (x, y) => {
      const u = (x - 48) / 42;
      const v = (y - 22) / 36;
      return pick(R.plate, 0.9 - u * 0.52 - v * 0.14 + (v < 0.2 ? 0.14 : 0), x, y);
    });
    seg(51, 40, 86, 43, R.gold[4], 3);
    seg(51, 43, 86, 46, R.gold[1], 1.5);
    poly([[64, 23], [70, 11], [77, 23]], (x, y) => pick(R.gold, x <= 70 ? 0.86 : 0.48, x, y));
    px(70, 13, R.w);
    poly(curvePts([[50, 41], [35, 27], [39, 37], [31, 35], [47, 49]], 3), (x, y) => pick(R.gold, 0.84 - (y - 27) * 0.025, x, y));
  });

  const rShoulderSpr = bake(() => {
    ell(88, 67, 11, 8.8, (x, y, u, v) => v > 0.3 ? pick(R.gold, 0.58 - u * 0.25, x, y) : pick(R.plate, 0.72 - u * 0.35, x, y));
  });

  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, c1); px(cx + 1, cy - 1, c1);
        px(cx - 1, cy + 1, c1); px(cx + 1, cy + 1, c1);
      }
    }, R.inkG, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 2.2);
    const shdBob = Math.round(Math.sin(ph - 0.5) * 3.0);
    const plume = Math.sin(ph * 2 - 0.6) * 4.5;
    const sweep = ((f % 48) / 48) * 145 - 50;
    const blink = (f >= 30 && f <= 32);

    buf.fill(0);

    // Royal blue billowing cape behind armor
    part(() => {
      poly(curvePts([
        [47, 68 + bob], [82, 68 + bob], [76, 128 + bob],
        [33 + plume, 126 + bob], [39, 96 + bob]
      ], 4), (x, y) => {
        const u = (x - 36) / 44;
        const v = (y - 68) / 58;
        const fold = Math.sin(u * 9 + ph) * 0.14;
        if (v > 0.9) return pick(R.gold, 0.6 - u * 0.25, x, y);
        return pick(R.blue, 0.44 - u * 0.2 - v * 0.2 + fold, x, y);
      });
    }, R.inkB);

    stamp(bootsSpr, 0, 0);
    stamp(armorSpr, 0, bob);
    stamp(leftArmSpr, 0, bob);

    // Flowing sky-blue helmet plume waving smoothly
    part(() => {
      poly(curvePts([
        [62, 25 + bob], [48, 16 + bob + plume * 0.6], [33, 24 + bob + plume],
        [28, 36 + bob + plume * 1.1], [37, 30 + bob + plume * 0.8],
        [46, 36 + bob + plume * 0.5], [56, 33 + bob]
      ], 4), (x, y) => pick(R.blue, 0.78 - (y - 16 - bob) * 0.02 + Math.sin(x * 0.3) * 0.08, x, y));
    }, R.inkB);

    // Sculpted face inside open helm
    part(() => {
      poly(curvePts([
        [56, 40 + bob], [82, 40 + bob], [83, 53 + bob], [76, 62 + bob],
        [69, 64 + bob], [61, 61 + bob], [55, 53 + bob]
      ], 4), (x, y) => pick(R.skin, 0.66 - (x - 56) * 0.01 - (y - 40 - bob) * 0.01, x, y));
      if (blink) {
        seg(61, 51 + bob, 67, 51 + bob, R.eye, 2);
        seg(73, 51 + bob, 79, 51 + bob, R.eye, 2);
      } else {
        for (const ex of [64, 76]) {
          ell(ex, 50 + bob, 3.0, 3.8, R.w);
          ell(ex + 0.5, 50 + bob, 2.0, 3.0, R.iris);
          px(ex + 1, 50 + bob, R.eye);
          px(ex - 1, 48 + bob, R.w);
          seg(ex - 3, 47 + bob, ex + 3, 47 + bob, R.eye, 1.5);
        }
      }
      seg(67, 58 + bob, 73, 58 + bob, R.skin[0], 1);
    });
    stamp(helmSpr, 0, bob);
    stamp(rShoulderSpr, 0, bob);

    // Grand tower kite shield with sweeping golden guardian light!
    const sx = 110, sy = 90 + shdBob;
    part(() => {
      const shdPts = curvePts([
        [sx - 30, sy - 37], [sx, sy - 46], [sx + 30, sy - 37],
        [sx + 32, sy + 6], [sx + 21, sy + 33], [sx, sy + 49],
        [sx - 21, sy + 33], [sx - 32, sy + 6]
      ], 3);
      poly(shdPts, (x, y) => {
        const lx = x - sx, ly = y - sy;
        const ax = Math.abs(lx);
        const rim = ax >= 24 || ly < -34 || (ly > 20 && ax + ly * 0.72 > 36) || (ly < -28 && ax + (-ly - 28) * 2.2 > 28);
        const inV = ax <= 5.5 && ly >= -30 && ly <= 34;
        const inH = Math.abs(ly + 5) <= 5.5 && ax <= 22;
        let col;
        if (rim) {
          const innerStep = ax === 24 || ly === -34;
          col = pick(R.gold, innerStep ? 0.35 : (0.76 - lx * 0.012 - ly * 0.008), x, y);
        } else if (inV || inH) {
          const bevel = (lx <= -2 || ly <= -8) ? 0.2 : (lx >= 3 || ly >= -2 ? -0.22 : 0);
          col = pick(R.gold, 0.64 + bevel - lx * 0.008, x, y);
        } else {
          col = pick(R.plate, 0.78 - lx * 0.012 - ly * 0.006 + (hash2(x, y) - 0.5) * 0.03, x, y);
        }
        const d = (lx * 1.0 + ly * 0.85) - sweep;
        if (d > -8 && d < 8) {
          const g = Math.abs(d);
          if (g < 2.6) return R.gold[6];
          if (g < 5.2) return R.gold[5];
          return (inV || inH) ? R.gold[5] : R.gold[4];
        }
        return col;
      });
      ell(sx, sy - 5, 7.2, 7.2, (x, y, u, v) => pick(R.gold, 0.78 - u * 0.3 - v * 0.3, x, y));
      ell(sx, sy - 5, 5.2, 5.2, (x, y, u, v) => pick(R.ruby, 0.72 - u * 0.4 - v * 0.4, x, y));
      px(sx - 2, sy - 7, R.w); px(sx - 1, sy - 7, R.w);
      for (const [rx, ry] of [[-21, -28], [21, -28], [-22, 10], [22, 10]]) {
        ell(sx + rx, sy + ry, 2.2, 2.2, (x, y, u, v) => pick(R.gold, 0.82 - u * 0.3 - v * 0.3, x, y));
      }
    }, R.inkG);

    // Golden holy sparkles twinkling around shield
    const s1 = (f + 2) % 48;
    if (s1 < 10) drawSpark(139, 49 + shdBob, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][s1], R.gold[5], R.gold[3]);
    const s2 = (f + 22) % 48;
    if (s2 < 10) drawSpark(82, 123 + shdBob, [0, 2, 3, 5, 4, 3, 2, 1, 0, 0][s2], R.gold[6], R.gold[3]);
    const s3 = (f + 12) % 48;
    if (s3 < 8) drawSpark(111, 34 + shdBob, [0, 2, 3, 4, 3, 2, 1, 0][s3], R.w, R.gold[4]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_paladin_shield_hi;
},
function(){
const char_ninja_kunoichi_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 22, tg = 10, tb = 30, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    suit: ["#190f2b", "#2a194a", "#412770", "#5f3b98", "#8358c2", "#ad84e2"].map(hex),
    scarf: ["#540c1e", "#871429", "#be2034", "#e43a3e", "#ff685c", "#ffa494"].map(hex),
    hair: ["#160f26", "#271c40", "#3d2d62", "#5c458c", "#846ab8"].map(hex),
    skin: ["#b8715c", "#db967e", "#f4c0a4", "#ffdec8"].map(hex),
    gold: ["#6e4814", "#b27c24", "#e8b93c", "#fff098"].map(hex),
    steel: ["#3a425c", "#627092", "#96a8c8", "#c8d8f0", "#f6faff"].map(hex),
    eye: hex("#e43448"),
    eyeD: hex("#221224"),
    w: hex("#fffdf8"),
    ink: hex("#1a0e26")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, c1); px(cx + 1, cy - 1, c1);
        px(cx - 1, cy + 1, c1); px(cx + 1, cy + 1, c1);
      }
    }, R.ink, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const hop = Math.round(-Math.abs(Math.sin(ph)) * 13);
    const lean = Math.round(Math.sin(ph) * 2.5);
    const lt = Math.round(Math.sin(ph) * 4);
    const blink = (f >= 20 && f <= 22);

    buf.fill(0);

    // Lower dynamic streaming crimson scarf tail
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        const x = 84 - u * 68;
        const wave = Math.sin(ph * 2 - u * 4.2) * (3 + u * 9);
        const y = 84 + hop + u * 12 + wave;
        top.push([x, y - 5 + u * 1.4]);
        bot.push([x, y + 6 - u * 1.2]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const w = Math.sin(x * 0.16 - ph * 2);
        return pick(R.scarf, 0.54 + w * 0.28 + (hash2(x, y) - 0.5) * 0.05, x, y);
      });
    });

    // Upper fluttering crimson scarf tail
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const x = 82 - u * 54;
        const wave = Math.sin(ph * 2 - u * 3.6 + 1.0) * (3 + u * 7);
        const y = 76 + hop - u * 10 + wave;
        top.push([x, y - 4 + u]);
        bot.push([x, y + 4.5 - u * 0.8]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const w = Math.cos(x * 0.16 - ph * 2);
        return pick(R.scarf, 0.58 + w * 0.26, x, y);
      });
    });

    // Spiky high kunoichi ponytail bouncing
    part(() => {
      const pw = Math.sin(ph * 2 - 0.9) * 5;
      poly(curvePts([
        [78 + lean, 36 + hop], [62, 23 + hop + pw * 0.5], [44, 29 + hop + pw],
        [56, 36 + hop + pw * 0.7], [42, 46 + hop + pw], [63, 46 + hop + pw * 0.4],
        [75 + lean, 44 + hop]
      ], 3), (x, y) => pick(R.hair, 0.65 - (y - 24 - hop) * 0.025 + Math.sin(x * 0.3) * 0.08, x, y));
      ell(74 + lean, 38 + hop, 4.5, 5.2, (x, y, u, v) => pick(R.scarf, 0.7 - u * 0.25 - v * 0.3, x, y));
    });

    // Back bent ninja leg (mid-leap tuck)
    part(() => {
      cap(80, 102 + hop, 68, 121 + hop + lt, 8.2, 6.2, (x, y, nx, ny) => pick(R.suit, 0.5 - nx * 0.3 - ny * 0.15, x, y));
      cap(68, 121 + hop + lt, 58, 138 + hop + lt, 6.0, 4.6, (x, y, nx, ny, s) => {
        const wrap = s > 0.22 && ((Math.round(s * 16)) & 1);
        return pick(wrap ? R.scarf : R.suit, 0.48 - nx * 0.3, x, y);
      });
      ell(56, 139 + hop + lt, 6.2, 3.6, (x, y, u, v) => pick(R.suit, 0.25 - v * 0.2, x, y));
    });

    // Front springy ninja leg with crimson shin wraps & tabi boot
    part(() => {
      cap(96, 101 + hop, 114, 116 + hop - lt * 0.5, 8.5, 6.6, (x, y, nx, ny) => pick(R.suit, 0.6 - nx * 0.32 - ny * 0.18, x, y));
      cap(114, 116 + hop - lt * 0.5, 110, 138 + hop - lt, 6.2, 4.5, (x, y, nx, ny, s) => {
        const wrap = s > 0.15 && s < 0.85 && (((Math.round(s * 12)) % 2) === 0);
        return pick(wrap ? R.scarf : R.suit, 0.54 - nx * 0.28, x, y);
      });
      ell(112, 139 + hop - lt, 6.8, 3.8, (x, y, u, v) => pick(R.suit, 0.3 - v * 0.2, x, y));
    });

    // Fitted purple shinobi torso & crimson sash
    part(() => {
      poly(curvePts([
        [75 + lean, 69 + hop], [103 + lean, 70 + hop], [104, 96 + hop],
        [111, 107 + hop], [92, 104 + hop], [79, 107 + hop],
        [70, 106 + hop], [76, 91 + hop]
      ], 4), (x, y) => {
        const u = (x - 89) / 18;
        const v = (y - 70 - hop) / 36;
        const fold = Math.sin((u * 3 + v * 2) * Math.PI) * 0.08;
        return pick(R.suit, 0.58 - u * 0.32 + fold, x, y);
      });
      // Crimson chest diagonal ribbon & waist sash
      seg(78 + lean, 72 + hop, 100, 91 + hop, R.suit[5], 3);
      poly([[75, 89 + hop], [104, 89 + hop], [105, 97 + hop], [74, 97 + hop]], (x, y) => pick(R.scarf, 0.62 - (x - 75) * 0.015 - (y - 89 - hop) * 0.04, x, y));
      ell(89, 93 + hop, 3.5, 3.5, (x, y, u, v) => pick(R.gold, 0.78 - u * 0.3 - v * 0.3, x, y));
      // Small crimson sash tail knot
      poly([[76, 94 + hop], [68, 105 + hop], [74, 106 + hop], [79, 97 + hop]], (x, y) => pick(R.scarf, 0.56 - (y - 94 - hop) * 0.03, x, y));
    });

    // Left off-hand back holding reversed secondary kunai
    part(() => {
      cap(78 + lean, 74 + hop, 58, 86 + hop, 5.2, 4.0, (x, y, nx, ny) => {
        return pick(x < 68 ? R.scarf : R.suit, 0.54 - ny * 0.25, x, y);
      });
      ell(57, 87 + hop, 4.5, 4.2, (x, y, u, v) => pick(R.skin, 0.64 - u * 0.2 - v * 0.3, x, y));
      // Reversed secondary kunai
      poly([[53, 89 + hop], [40, 104 + hop], [46, 99 + hop], [54, 93 + hop]], (x, y) => pick(R.steel, (x - y) < -45 + hop ? 0.85 : 0.35, x, y));
      seg(53, 90 + hop, 41, 103 + hop, R.w, 1);
    });

    // Masked kunoichi head + gold headband + sharp fierce eyes
    const hx = 92 + lean, hy = 51 + hop;
    part(() => {
      ell(hx, hy, 17.5, 17.0, (x, y, u, v) => pick(R.skin, 0.62 + u * 0.16 - v * 0.25, x, y));
      // Dark indigo layered hair framing face
      poly(curvePts([
        [hx - 18, hy + 1], [hx - 17, hy - 14], [hx - 5, hy - 22], [hx + 11, hy - 20],
        [hx + 20, hy - 9], [hx + 18, hy + 2], [hx + 13, hy - 7],
        [hx + 4, hy - 2], [hx - 4, hy - 9], [hx - 12, hy + 2]
      ], 4), (x, y) => pick(R.hair, 0.68 - (x - hx + 15) * 0.015 - (y - hy + 20) * 0.015, x, y));
      // Crimson headband & brushed gold plate
      poly([[hx - 17, hy - 11], [hx + 17, hy - 11], [hx + 17, hy - 5], [hx - 17, hy - 5]], (x, y) => pick(R.scarf, 0.68 - (x - hx) * 0.015, x, y));
      poly([[hx - 6, hy - 13], [hx + 11, hy - 13], [hx + 11, hy - 4], [hx - 6, hy - 4]], (x, y) => pick(R.gold, 0.85 - (x - hx + 6) * 0.025 - (y - hy + 13) * 0.04, x, y));
      px(hx - 3, hy - 11, R.w); px(hx - 2, hy - 11, R.w);
      // Fierce eyes peering above red mask
      if (blink) {
        seg(hx - 8, hy + 2, hx - 2, hy + 2, R.eyeD, 2);
        seg(hx + 5, hy + 2, hx + 11, hy + 2, R.eyeD, 2);
      } else {
        for (const ex of [hx - 5, hx + 8]) {
          ell(ex, hy + 1, 3.6, 3.8, R.w);
          ell(ex + 0.6, hy + 1, 2.5, 3.2, R.eyeD);
          px(ex + 1, hy + 2, R.eye);
          px(ex - 1, hy - 1, R.w);
          seg(ex - 4, hy - 2, ex + 4, hy - 1, R.eyeD, 2);
        }
      }
      // Red cloth face mask & wrapped neck collar
      poly(curvePts([
        [hx - 18, hy + 5], [hx + 18, hy + 5], [hx + 17, hy + 19],
        [hx, hy + 25], [hx - 17, hy + 19]
      ], 3), (x, y) => {
        const fold = Math.sin((y - hy) * 0.45) * 0.08;
        return pick(R.scarf, 0.6 - (x - hx) * 0.015 - (y - hy) * 0.016 + fold, x, y);
      });
      seg(hx - 15, hy + 11, hx + 15, hy + 13, R.scarf[1], 1.5);
    });

    // Right throwing arm holding gleaming primary diamond steel kunai!
    const kx = 122, ky = 77 + hop;
    part(() => {
      cap(102 + lean, 74 + hop, kx - 2, ky + 3, 5.4, 4.4, (x, y, nx, ny, s) => {
        return pick(s > 0.5 ? R.scarf : R.suit, 0.6 - ny * 0.25, x, y);
      });
      // Pommel ring
      ell(kx - 10, ky + 8, 4.0, 4.0, R.scarf[3]);
      ell(kx - 10, ky + 8, 2.0, 2.0, R.ink);
      // Wrapped hilt
      seg(kx - 8, ky + 6, kx + 4, ky - 2, R.scarf[2], 4);
      // Gleaming sharp diamond blade angled up-right
      poly([[kx + 2, ky - 6], [kx + 26, ky - 21], [kx + 12, ky + 2], [kx + 5, ky + 2]], (x, y) => {
        const upper = ((x - kx) * 0.68 + (y - ky)) < -2;
        return pick(R.steel, upper ? 0.85 : 0.34, x, y);
      });
      seg(kx + 4, ky - 4, kx + 24, ky - 19, R.w, 1);
      // Hand gripping kunai hilt
      ell(kx, ky + 1, 4.8, 4.4, (x, y, u, v) => pick(R.skin, 0.68 - u * 0.22 - v * 0.28, x, y));
    });

    // Kunai edge sparkle glint & speed dust lines during leap apex
    const sp = (f + 4) % 48;
    if (sp < 10) drawSpark(146, ky - 23, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][sp], R.steel[4], R.steel[2]);
    if (hop < -5) {
      part(() => {
        seg(46, 146, 70, 146, R.suit[5], 2);
        seg(94, 148, 122, 148, R.suit[4], 2);
      }, null, false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_ninja_kunoichi_hi;
},
function(){
const char_pirate_sailor_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 24, tg = 12, tb = 20, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#9e5c44", "#c67b5c", "#e49d78", "#f7be98", "#ffdec0"].map(hex),
    cheek: hex("#ea7b7b"),
    band: ["#520c1c", "#841526", "#b62030", "#dc3438", "#f65e54", "#ff9684"].map(hex),
    hair: ["#1a1118", "#34201f", "#56362c", "#7c5240"].map(hex),
    navy: ["#121c3c", "#1f3264", "#2e4b90", "#486ec0"].map(hex),
    cream: ["#b6b0a2", "#d8d3c6", "#eeebe2", "#fcfbf6"].map(hex),
    vest: ["#24110e", "#402116", "#623522", "#884d30", "#b26e46"].map(hex),
    pants: ["#1b172c", "#2e2846", "#463e64", "#665c8a"].map(hex),
    boots: ["#180f12", "#2d1a16", "#4a2b20", "#6c422f", "#926044"].map(hex),
    gold: ["#5e390e", "#9a6318", "#d29624", "#f4c842", "#fff098"].map(hex),
    steel: ["#3a4660", "#647696", "#98aec9", "#ccdcf0", "#ffffff"].map(hex),
    w: hex("#fffdf8"),
    ink: hex("#221320")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  // Wide jaunty stance cuffed leather pirate sea boots
  const legsSpr = bake(() => {
    for (const [tx, bx, dir] of [[56, 48, -1], [82, 92, 1]]) {
      poly([[tx, 96], [tx + 17, 96], [bx + 17, 122], [bx, 122]], (x, y) => {
        const u = (x - bx) / 18;
        return pick(R.pants, 0.65 - u * 0.42 + (hash2(x, y) - 0.5) * 0.06, x, y);
      });
      poly([[bx - 2, 114], [bx + 19, 114], [bx + 20 + (dir > 0 ? 7 : 0), 141], [bx + 19, 147], [bx - 2 + (dir < 0 ? -5 : 0), 146]], (x, y) => {
        if (y > 142) return R.boots[0];
        const cuff = y < 123;
        const u = (x - bx) / 22;
        return pick(R.boots, (cuff ? 0.68 : 0.48) - u * 0.42 + (hash2(x, y) - 0.5) * 0.08, x, y);
      });
      seg(bx - 1, 123, bx + 18, 123, R.boots[0], 1);
      seg(bx, 116, bx + 17, 116, R.boots[4], 1.5);
    }
  });

  // Left arm resting jauntily at hip + tucked cutlass scabbard
  const hipArmSpr = bake(() => {
    // Tucked leather scabbard hanging left hip
    seg(31, 112, 54, 96, R.vest[1], 5);
    seg(31, 111, 54, 95, R.vest[3], 1.5);
    ell(31, 112, 3.2, 3.2, R.gold[3]);
    // Bent striped sleeve
    cap(54, 71, 41, 86, 6.2, 5.2, (x, y, nx, ny) => {
      const stripe = (Math.floor(y / 6) & 1);
      return pick(stripe ? R.navy : R.cream, 0.65 - ny * 0.3, x, y);
    });
    cap(41, 86, 54, 92, 5.2, 4.5, (x, y, nx, ny) => pick(R.cream, 0.62 - ny * 0.3, x, y));
    ell(55, 92, 5.0, 4.8, (x, y, u, v) => pick(R.skin, 0.64 - u * 0.25 - v * 0.32, x, y));
  });

  // Striped sailor jersey + open brown leather vest + crimson waist sash & brass buckle
  const torsoSpr = bake(() => {
    poly([[54, 66], [98, 66], [100, 102], [52, 102]], (x, y) => {
      const u = (x - 53) / 46;
      const stripe = ((y - 66) % 10) < 5;
      const fold = Math.sin(u * 9) * 0.08;
      return pick(stripe ? R.navy : R.cream, 0.72 - u * 0.42 + fold, x, y);
    });
    // Open distressed brown leather vest panels
    poly([[51, 66], [68, 66], [64, 91], [50, 91]], (x, y) => pick(R.vest, 0.66 - (x - 50) * 0.02 + (hash2(x, y) - 0.5) * 0.08, x, y));
    poly([[85, 66], [101, 66], [102, 91], [87, 91]], (x, y) => pick(R.vest, 0.52 - (x - 85) * 0.02 + (hash2(x, y) - 0.5) * 0.08, x, y));
    // Brass buttons
    for (const [bx, by] of [[63, 73], [62, 82], [89, 73], [90, 82]]) {
      ell(bx, by, 2.2, 2.2, (x, y, u, v) => pick(R.gold, 0.78 - u * 0.3 - v * 0.3, x, y));
    }
    // Thick crimson pirate waist sash + hanging side knot
    poly([[51, 89], [101, 89], [102, 99], [50, 99]], (x, y) => {
      const u = (x - 50) / 52;
      const fold = Math.sin((y - 89) * 0.8) * 0.1;
      return pick(R.band, 0.64 - u * 0.34 + fold, x, y);
    });
    // Heavy brass belt buckle
    poly([[69, 87], [84, 87], [84, 99], [69, 99]], (x, y) => {
      const border = x < 72 || x > 81 || y < 90 || y > 96;
      return border ? pick(R.gold, 0.84 - (x - 69) * 0.03 - (y - 87) * 0.03, x, y) : R.vest[0];
    });
    px(76, 93, R.gold[4]);
  });

  // Cheerful hearty pirate head + polka-dot crimson bandana + gold hoop earring
  const headSpr = bake(() => {
    // Neck
    poly([[69, 58], [82, 58], [82, 68], [69, 68]], (x, y) => pick(R.skin, 0.38 - (x - 70) * 0.03, x, y));
    // Gold hoop earring dangling on left
    ell(54, 57, 4.2, 4.2, R.gold[3]);
    ell(54, 57, 2.0, 2.0, R.ink);
    // Warm tanned head
    ell(76, 46, 18.5, 17.5, (x, y, u, v) => pick(R.skin, 0.62 + u * 0.16 - v * 0.25, x, y));
    // Windswept dark hair tufts peeking below bandana
    poly([[55, 42], [60, 52], [63, 42]], R.hair[1]);
    poly([[91, 41], [95, 51], [87, 44]], R.hair[0]);
    // Rosy cheeks
    ell(64, 51, 4.0, 2.2, R.cheek);
    ell(88, 51, 4.0, 2.2, R.cheek);
    // Joyful laughing squinted eyes + brows
    seg(64, 44, 68, 40, R.ink, 2); seg(68, 40, 72, 44, R.ink, 2);
    seg(80, 44, 84, 40, R.ink, 2); seg(84, 40, 88, 44, R.ink, 2);
    seg(63, 38, 72, 37, R.hair[1], 1.5);
    seg(80, 37, 89, 38, R.hair[1], 1.5);
    // Big hearty toothy grin!
    poly([[68, 51], [85, 51], [82, 59], [71, 59]], (x, y) => (y <= 54 ? R.w : R.band[1]));
    seg(69, 55, 83, 55, R.ink, 1);
    // Red polka-dot pirate bandana
    poly([
      [54, 41], [56, 26], [68, 18], [86, 19], [95, 29], [96, 41],
      [84, 36], [68, 36]
    ], (x, y) => {
      const u = (x - 54) / 42;
      const v = (y - 18) / 24;
      return pick(R.band, 0.72 - u * 0.36 - v * 0.24, x, y);
    });
    seg(56, 37, 94, 36, R.band[0], 1.5);
    // White polka dots
    for (const [dx, dy] of [[66, 26], [81, 27], [74, 32], [62, 32], [89, 32]]) {
      ell(dx, dy, 2.2, 2.0, R.cream[3]);
    }
    // Side bandana knot
    ell(55, 38, 4.8, 4.8, (x, y, u, v) => pick(R.band, 0.68 - u * 0.3 - v * 0.3, x, y));
  });

  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, c1); px(cx + 1, cy - 1, c1);
        px(cx - 1, cy + 1, c1); px(cx + 1, cy + 1, c1);
      }
    }, R.gold[0], false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const laugh = Math.round(Math.sin(ph * 2) * 2.2);
    const raise = Math.round(Math.sin(ph) * 5.0);
    const fl = Math.sin(ph * 2 - 0.8) * 5.0;
    const glintPos = ((f % 48) / 48) * 42 - 6;

    buf.fill(0);

    // Bandana fluttering ends on left
    part(() => {
      poly([
        [54, 38 + laugh], [35, 33 + laugh + fl], [22, 43 + laugh + fl],
        [37, 44 + laugh + fl * 0.6], [26, 54 + laugh + fl], [42, 49 + laugh + fl * 0.4],
        [55, 44 + laugh]
      ], (x, y) => pick(R.band, 0.62 - (y - 34 - laugh) * 0.025 + Math.sin(x * 0.25) * 0.1, x, y));
    });

    stamp(legsSpr, 0, 0);
    stamp(hipArmSpr, 0, laugh);
    stamp(torsoSpr, 0, laugh);
    stamp(headSpr, 0, laugh);

    // Raised right arm brandishing gleaming curved cutlass saber!
    const hx = 114, hy = 63 + laugh - raise;
    part(() => {
      cap(96, 70 + laugh, hx - 2, hy + 2, 6.2, 5.0, (x, y, nx, ny) => {
        const stripe = ((Math.floor(x / 6) + Math.floor(y / 6)) & 1);
        return pick(stripe ? R.cream : R.navy, 0.68 - ny * 0.28, x, y);
      });
      // Smooth forged curved steel cutlass blade sweeping skyward
      const spine = [], edge = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const bx = hx + 2 + u * 23 - Math.sin(u * Math.PI) * 6.5;
        const by = hy - 2 - u * 44;
        const w = u < 0.72 ? 5.2 + u * 2.2 : (1 - u) * 24.5;
        spine.push([bx - w * 0.4, by - w * 0.15]);
        edge.push([bx + w * 0.7, by + w * 0.25]);
      }
      poly(spine.concat(edge.reverse()), (x, y) => {
        const t = ((hy - y) / 44) * 32;
        if (Math.abs(t - glintPos) < 3.6) return R.steel[4];
        const edgeSide = (x - (hx + 2 + ((hy - y) / 44) * 20)) > 0;
        return pick(R.steel, edgeSide ? 0.34 : 0.78, x, y);
      });
      for (let i = 0; i < spine.length - 1; i++) {
        seg(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], R.steel[4], 1);
      }
      // Curved ornate brass basket guard & leather hilt
      seg(hx - 4, hy + 6, hx + 4, hy - 5, R.vest[1], 3);
      seg(hx - 1, hy - 5, hx + 11, hy + 3, R.gold[3], 3);
      seg(hx + 10, hy + 2, hx + 7, hy + 8, R.gold[2], 2);
      seg(hx - 3, hy + 7, hx + 7, hy + 8, R.gold[1], 2);
      // Hand gripping saber hilt
      ell(hx, hy, 5.2, 4.8, (x, y, u, v) => pick(R.skin, 0.66 - u * 0.25 - v * 0.3, x, y));
    });

    // Sea-sun sparkles gleaming off blade & gold earring
    const s1 = (f + 10) % 48;
    if (s1 < 10) drawSpark(137, 23 - raise, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][s1], R.steel[4], R.gold[3]);
    const s2 = (f + 32) % 48;
    if (s2 < 8) drawSpark(47, 60 + laugh, [0, 2, 3, 4, 3, 2, 1, 0][s2], R.gold[4], R.gold[2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_pirate_sailor_hi;
},
function(){
const char_bakery_staff_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 28, tg = 16, tb = 18, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#b9705b", "#da927a", "#f2b69a", "#ffd6bc", "#fff0e2"].map(hex),
    cheek: hex("#f28b92"),
    hair: ["#281312", "#47231a", "#6e3924", "#985432", "#c47846", "#e4a26c"].map(hex),
    kerchief: ["#7d654b", "#a98e6b", "#cfb48d", "#e9d4b0", "#f8ebd2"].map(hex),
    blouse: ["#aba292", "#cfc7b6", "#ebe4d6", "#fcf9f2"].map(hex),
    apron: ["#2b140d", "#482417", "#693722", "#8e4f30", "#b86e46"].map(hex),
    pants: ["#2a1c19", "#463029", "#64473a"].map(hex),
    shoe: ["#22100e", "#3d1e17", "#5e3322", "#855036"].map(hex),
    wicker: ["#3d200d", "#643616", "#915323", "#be7737", "#e0a259", "#f4ca88"].map(hex),
    bread: ["#54240d", "#864015", "#bc661f", "#e39232", "#f6be58", "#ffdf8c", "#fff5cc"].map(hex),
    steam: ["#f2e6c8", "#fff9e4", "#ffffff"].map(hex),
    eye: hex("#261820"),
    iris: hex("#6e432c"),
    w: hex("#fffdf8"),
    inkB: hex("#42200d"),
    inkG: hex("#946218")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function clothTex(x, y) {
    return (((x + y) & 1) ? 0.022 : -0.02) + (snoise(x * 0.15, y * 0.15) - 0.5) * 0.07;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.74);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  // Artisan French baguette helper with diagonal bakery slashes & flour dusting
  function drawBaguette(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let i = -24; i <= 24; i++) {
        const u = i / 24;
        const bx = cx + ca * i, by = cy + sa * i;
        const r = Math.sqrt(Math.max(0.25, 1 - u * u * 0.85)) * 7.8;
        ell(bx, by, r, r * 0.88, (x, y, pxu, pyv) => {
          const blister = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16;
          const dust = (hash2(x, y) > 0.94 && pyv < -0.1) ? 0.25 : 0;
          return pick(R.bread, 0.58 - pxu * 0.25 - pyv * 0.36 + blister + dust, x, y);
        });
      }
      // Diagonal caramelized score slashes
      for (const s of [-13, -3, 7, 16]) {
        const sx = cx + ca * s, sy = cy + sa * s;
        seg(sx - sa * 4 - ca * 2, sy + ca * 4 - sa * 2, sx + sa * 4 + ca * 2, sy - ca * 4 + sa * 2, R.bread[0], 2);
        seg(sx - sa * 3 - ca * 1, sy + ca * 3 - sa * 1, sx + sa * 3 + ca * 1, sy - ca * 3 + sa * 1, R.bread[5], 1);
      }
    }, R.inkB);
  }

  const legsSpr = bake(() => {
    for (const [lx, sx] of [[49, 46], [77, 79]]) {
      poly([[lx, 114], [lx + 16, 114], [lx + 15, 138], [lx + 1, 138]], (x, y) => pick(R.pants, 0.62 - (x - lx) * 0.03 + clothTex(x, y), x, y));
      ell(sx + 8, 141, 11.5, 6.2, (x, y, u, v) => v > 0.35 ? R.shoe[0] : pick(R.shoe, 0.68 - u * 0.25 - v * 0.35, x, y));
      seg(sx + 1, 138, sx + 15, 138, R.shoe[3], 1);
    }
  });

  const bodySpr = bake(() => {
    // Ivory blouse + pleated gingham skirt hem
    poly(curvePts([[45, 68], [94, 68], [104, 119], [36, 119]], 4), (x, y) => {
      if (y > 110) {
        const check = (((Math.floor(x / 6) + Math.floor(y / 6)) & 1) === 0);
        return pick(R.kerchief, check ? 0.72 : 0.42, x, y);
      }
      const u = (x - 40) / 62;
      return pick(R.blouse, 0.76 - u * 0.42 + clothTex(x, y), x, y);
    });
    // Puffy cream blouse sleeves
    ell(42, 82, 10.5, 12.0, (x, y, u, v) => pick(R.blouse, 0.78 - u * 0.3 - v * 0.24 + clothTex(x, y), x, y));
    ell(98, 82, 10.5, 12.0, (x, y, u, v) => pick(R.blouse, 0.64 - u * 0.32 - v * 0.24 + clothTex(x, y), x, y));
    // Warm cocoa-brown woven canvas apron + shoulder straps
    poly([[52, 68], [60, 68], [62, 84], [54, 84]], (x, y) => pick(R.apron, 0.68 - (x - 52) * 0.03, x, y));
    poly([[79, 68], [87, 68], [85, 84], [77, 84]], (x, y) => pick(R.apron, 0.52 - (x - 77) * 0.03, x, y));
    poly([[49, 81], [91, 81], [99, 115], [41, 115]], (x, y) => {
      const u = (x - 42) / 56;
      const v = (y - 81) / 34;
      const fold = Math.sin(u * 10) * 0.08;
      return pick(R.apron, 0.68 - u * 0.42 - v * 0.1 + fold + clothTex(x, y), x, y);
    });
    // Stitched front pocket
    poly([[54, 96], [82, 96], [83, 108], [53, 108]], (x, y) => pick(R.apron, 0.55 - (x - 54) * 0.015, x, y));
    for (let x = 55; x <= 81; x += 4) px(x, 97, R.kerchief[3]);
    // Neat collar bow ribbon
    ell(69, 71, 4.5, 3.0, R.kerchief[3]);
    px(69, 71, R.bread[3]);
  });

  const basketSpr = bake(() => {
    // Overflowing golden baguettes
    drawBaguette(98, 76, -1.16);
    drawBaguette(112, 73, -0.96);
    drawBaguette(122, 81, -0.78);
    // Crisscross handwoven wicker basket
    part(() => {
      poly([[75, 92], [134, 92], [126, 123], [83, 123]], (x, y) => {
        const wy = y - 92, wx = x - 75;
        const row = Math.floor(wy / 6), col = Math.floor((wx + (row & 1) * 5) / 10);
        const fy = (wy % 6) / 6, fx = ((wx + (row & 1) * 5) % 10) / 10;
        const dome = Math.sin(fx * Math.PI) * 0.22 + Math.sin(fy * Math.PI) * 0.14;
        const gap = (fy < 0.14 || fx < 0.1) ? -0.3 : 0;
        const l = 0.44 + dome + gap - (wx / 60) * 0.28 + (col % 2 ? 0.04 : -0.04);
        return pick(R.wicker, l, x, y);
      });
      // Braided thick wicker rim
      poly([[72, 88], [137, 88], [136, 95], [73, 95]], (x, y) => {
        const braid = Math.sin((x + y) * 0.55) * 0.16;
        return pick(R.wicker, 0.72 + braid - (x - 72) * 0.005, x, y);
      });
    }, R.inkB);
    // Cute hands hugging basket sides
    part(() => {
      ell(76, 102, 6.2, 5.6, (x, y, u, v) => pick(R.skin, 0.68 - u * 0.22 - v * 0.3, x, y));
      ell(132, 101, 6.2, 5.6, (x, y, u, v) => pick(R.skin, 0.62 - u * 0.25 - v * 0.3, x, y));
    });
  });

  function drawHead(bob, blink) {
    part(() => {
      // Soft chestnut bob hair back volume
      ell(70, 48 + bob, 24.5, 22.5, (x, y, u, v) => pick(R.hair, 0.45 - u * 0.25 - v * 0.25, x, y));
      // Warm face
      ell(70, 50 + bob, 19.2, 18.0, (x, y, u, v) => pick(R.skin, 0.64 - u * 0.16 - v * 0.25, x, y));
      ell(56, 56 + bob, 4.8, 2.8, R.cheek);
      ell(84, 56 + bob, 4.8, 2.8, R.cheek);
      if (blink) {
        seg(58, 51 + bob, 65, 51 + bob, R.eye, 2);
        seg(75, 51 + bob, 82, 51 + bob, R.eye, 2);
      } else {
        for (const ex of [62, 78]) {
          ell(ex, 49 + bob, 3.8, 5.0, R.w);
          ell(ex, 50 + bob, 2.8, 4.0, (x, y, u, v) => v < -0.2 ? R.eye : R.iris);
          seg(ex - 4, 45 + bob, ex + 4, 45 + bob, R.eye, 2);
          px(ex - 1, 47 + bob, R.w); px(ex, 47 + bob, R.w);
        }
      }
      // Warm gentle bakery smile
      poly([[66, 59 + bob], [74, 59 + bob], [72, 63 + bob], [68, 63 + bob]], R.cheek);
      seg(65, 58 + bob, 75, 58 + bob, R.eye, 1.5);
      // Layered chestnut bangs
      poly(curvePts([
        [48, 48 + bob], [50, 32 + bob], [62, 26 + bob], [78, 26 + bob],
        [90, 33 + bob], [92, 48 + bob], [84, 41 + bob], [76, 46 + bob],
        [69, 39 + bob], [61, 46 + bob], [54, 40 + bob]
      ], 4), (x, y) => pick(R.hair, 0.64 - (x - 50) * 0.008 + Math.sin(x * 0.4) * 0.1, x, y));
      // Beige triangular kerchief wrapping crown
      poly(curvePts([
        [44, 44 + bob], [48, 24 + bob], [64, 15 + bob], [79, 15 + bob],
        [92, 24 + bob], [96, 44 + bob], [82, 37 + bob], [58, 37 + bob]
      ], 4), (x, y) => {
        const u = (x - 44) / 52;
        const v = (y - 15 - bob) / 30;
        const fold = Math.sin(v * 9 + u * 2) * 0.08;
        return pick(R.kerchief, 0.78 - u * 0.34 - v * 0.2 + fold + clothTex(x, y), x, y);
      });
      seg(47, 36 + bob, 93, 36 + bob, R.kerchief[0], 2);
      seg(51, 33 + bob, 88, 33 + bob, R.kerchief[4], 1);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.abs(Math.sin(ph)) * -4);
    const sway = Math.sin(ph) * 2.5;
    const blink = (f >= 32 && f <= 34);

    buf.fill(0);

    // Fluttering kerchief knot tails behind head
    part(() => {
      poly([[45, 42 + bob], [31, 52 + bob + sway], [40, 56 + bob + sway], [49, 48 + bob]], (x, y) => pick(R.kerchief, 0.62 - (y - 42 - bob) * 0.03, x, y));
      poly([[46, 44 + bob], [35, 62 + bob + sway], [46, 62 + bob + sway], [51, 49 + bob]], (x, y) => pick(R.kerchief, 0.48 - (y - 44 - bob) * 0.03, x, y));
    });

    stamp(legsSpr, 0, 0);
    stamp(bodySpr, 0, bob);
    drawHead(bob, blink);
    stamp(basketSpr, 0, bob);

    // Warm rising golden bakery aroma wisps!
    for (let s = 0; s < 3; s++) {
      const u = ((f + s * 16) % 48) / 48;
      if (u > 0.88) continue;
      const sx = 98 + s * 13 + Math.sin(u * Math.PI * 3 + s) * 5;
      const sy = Math.round(57 + bob - u * 35);
      const r = 2.6 * Math.sin(u * Math.PI);
      if (r >= 0.7) {
        part(() => {
          ell(sx, sy, r, r * 1.3, (x, y, pxu, pyv) => pick(R.steam, 0.75 - pyv * 0.25, x, y));
        }, R.bread[5], false);
      }
    }

    // Golden freshly-baked sparkle
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][sp];
      if (r > 0) part(() => {
        const cx = 136, cy = 44;
        px(cx, cy, R.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? R.bread[5] : R.w;
          px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
        }
      }, R.inkG, false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_bakery_staff_hi;
},
function(){
const char_florist_staff_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 22, tg = 16, tb = 20, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#b96f5b", "#da927a", "#f2b69a", "#ffd6bc", "#fff0e2"].map(hex),
    cheek: hex("#f48fa0"),
    hair: ["#3a1e12", "#62351b", "#925529", "#c47d3e", "#e8b068", "#ffe0a4"].map(hex),
    shirt: ["#b4ae9e", "#d6d0c0", "#f0ebe0", "#fdfbf4"].map(hex),
    apron: ["#10331e", "#1b542f", "#2a7b42", "#42a454", "#70cc6e"].map(hex),
    leaf: ["#113c1d", "#206630", "#349442", "#62c456"].map(hex),
    kraft: ["#6c4d32", "#9a7450", "#c69e74", "#e4c49c", "#f5e0c2"].map(hex),
    ribbon: ["#701428", "#b2223c", "#e6445c", "#ff8496"].map(hex),
    tulipR: ["#75102a", "#bb1f42", "#ee4662", "#ff8fa4"].map(hex),
    tulipP: ["#7e2854", "#c24882", "#f278ae", "#ffc2dc"].map(hex),
    sun: ["#8c4b0e", "#d07c16", "#f4ad20", "#ffda48", "#fff6a8"].map(hex),
    seed: ["#28140d", "#482616", "#6e3d22"].map(hex),
    boot: ["#241412", "#44281d", "#6a4230", "#946244"].map(hex),
    eye: hex("#261a24"),
    iris: hex("#4e843c"),
    w: hex("#fffdf8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.74);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  function drawTulip(cx, cy, ramp) {
    part(() => {
      poly([
        [cx - 10, cy - 3], [cx - 8, cy - 14], [cx - 3, cy - 7],
        [cx, cy - 17], [cx + 3, cy - 7], [cx + 8, cy - 14],
        [cx + 10, cy - 3], [cx + 7, cy + 6], [cx - 7, cy + 6]
      ], (x, y) => {
        const u = (x - cx) / 10;
        const v = (y - (cy - 16)) / 22;
        return pick(ramp, 0.78 - u * 0.25 - v * 0.45 + (hash2(x, y) - 0.5) * 0.06, x, y);
      });
      seg(cx - 5, cy - 8, cx - 2, cy + 4, ramp[0], 1);
      seg(cx + 5, cy - 8, cx + 2, cy + 4, ramp[0], 1);
      ell(cx - 4, cy - 7, 1.5, 2.5, R.w);
    }, ramp[0]);
  }
  function drawSunflower(cx, cy) {
    part(() => {
      for (let k = 0; k < 14; k++) {
        const a = k * Math.PI * 2 / 14;
        const ca = Math.cos(a), sa = Math.sin(a);
        const bx = cx + ca * 6.5, by = cy + sa * 6.5;
        const tx = cx + ca * 17.5, ty = cy + sa * 17.5;
        poly([
          [bx - sa * 2.8, by + ca * 2.8],
          [cx + ca * 12.5 - sa * 3.6, cy + sa * 12.5 + ca * 3.6],
          [tx, ty],
          [cx + ca * 12.5 + sa * 3.6, cy + sa * 12.5 - ca * 3.6],
          [bx + sa * 2.8, by - ca * 2.8]
        ], (x, y) => pick(R.sun, 0.72 + (k < 7 ? 0.1 : -0.1) - ((y - cy) * 0.01), x, y));
      }
      ell(cx, cy, 8.2, 8.2, (x, y, u, v) => {
        const spiral = ((x + y) & 1) ? 0.14 : -0.14;
        return pick(R.seed, 0.45 - u * 0.2 - v * 0.2 + spiral, x, y);
      });
      px(cx - 3, cy - 3, R.sun[4]); px(cx - 2, cy - 4, R.sun[3]);
    }, R.sun[0]);
  }

  const legsSpr = bake(() => {
    for (const [lx, sx] of [[44, 41], [70, 72]]) {
      poly([[lx, 114], [lx + 15, 114], [lx + 14, 138], [lx + 1, 138]], (x, y) => pick(R.kraft, 0.56 - (x - lx) * 0.03, x, y));
      ell(sx + 8, 141, 11.2, 6.0, (x, y, u, v) => v > 0.35 ? R.boot[0] : pick(R.boot, 0.65 - u * 0.25 - v * 0.35, x, y));
      seg(sx + 1, 138, sx + 15, 138, R.boot[3], 1);
    }
  });

  const bodySpr = bake(() => {
    // Crisp collared white blouse
    poly(curvePts([[40, 68], [88, 68], [96, 117], [32, 117]], 4), (x, y) => pick(R.shirt, 0.78 - (x - 32) * 0.008, x, y));
    ell(37, 81, 10, 12, (x, y, u, v) => pick(R.shirt, 0.78 - u * 0.3 - v * 0.2, x, y));
    // Botanical green canvas apron + straps
    poly([[46, 68], [54, 68], [54, 83], [46, 83]], (x, y) => pick(R.apron, 0.68 - (x - 46) * 0.03, x, y));
    poly([[74, 68], [82, 68], [82, 83], [74, 83]], (x, y) => pick(R.apron, 0.52 - (x - 74) * 0.03, x, y));
    poly([[44, 80], [85, 80], [93, 115], [36, 115]], (x, y) => {
      const u = (x - 36) / 56;
      const fold = Math.sin(u * 9) * 0.08;
      return pick(R.apron, 0.68 - u * 0.42 + fold, x, y);
    });
    // Apron pocket holding colorful seed packet tabs
    poly([[48, 96], [76, 96], [77, 109], [47, 109]], (x, y) => pick(R.apron, 0.56 - (x - 48) * 0.015, x, y));
    poly([[52, 91], [59, 91], [59, 96], [52, 96]], R.tulipR[2]);
    poly([[62, 92], [69, 92], [69, 96], [62, 96]], R.sun[3]);
    // White folded collar
    poly([[52, 68], [76, 68], [64, 78]], R.shirt[3]);
  });

  const bouquetSpr = bake(() => {
    const fx = 113, fy = 78;
    // Wrapping kraft paper cone & layered folds
    part(() => {
      poly([[fx - 28, fy + 2], [fx + 29, fy + 2], [fx + 8, fy + 53], [fx - 8, fy + 53]], (x, y) => {
        const u = (x - (fx - 28)) / 56;
        const v = (y - fy) / 53;
        return pick(R.kraft, 0.78 - u * 0.34 - v * 0.25 + Math.sin(u * 8) * 0.06, x, y);
      });
      // Lush layered foliage leaves
      ell(fx - 18, fy - 4, 13, 9, (x, y, u, v) => pick(R.leaf, 0.7 - u * 0.2 - v * 0.3, x, y));
      ell(fx + 18, fy - 4, 13, 9, (x, y, u, v) => pick(R.leaf, 0.55 - u * 0.3 - v * 0.3, x, y));
      ell(fx, fy - 10, 14, 10, (x, y, u, v) => pick(R.leaf, 0.76 - u * 0.2 - v * 0.3, x, y));
      // Satin coral ribbon bow
      poly([[fx - 15, fy + 24], [fx + 15, fy + 24], [fx + 13, fy + 31], [fx - 13, fy + 31]], (x, y) => pick(R.ribbon, 0.68 - (x - fx) * 0.02, x, y));
      ell(fx - 9, fy + 28, 7.5, 4.8, (x, y, u, v) => pick(R.ribbon, 0.78 - u * 0.2 - v * 0.3, x, y));
      ell(fx + 9, fy + 28, 7.5, 4.8, (x, y, u, v) => pick(R.ribbon, 0.62 - u * 0.25 - v * 0.3, x, y));
      ell(fx, fy + 28, 3.6, 3.6, R.ribbon[3]);
      // Flowing ribbon tails
      poly([[fx - 4, fy + 31], [fx - 12, fy + 45], [fx - 6, fy + 43]], R.ribbon[2]);
      poly([[fx + 4, fy + 31], [fx + 11, fy + 45], [fx + 5, fy + 43]], R.ribbon[1]);
    });
    // Bursting tulips + central sunflower + baby's breath dots
    drawTulip(fx - 20, fy - 18, R.tulipR);
    drawTulip(fx + 20, fy - 16, R.tulipP);
    drawSunflower(fx, fy - 19);
    for (const [bx, by] of [[fx - 12, fy - 2], [fx + 13, fy - 1], [fx - 25, fy - 5], [fx + 26, fy - 4]]) {
      ell(bx, by, 2.2, 2.2, R.w);
    }
    // Hands cradling bouquet waist
    part(() => {
      ell(fx - 15, fy + 27, 6.2, 5.5, (x, y, u, v) => pick(R.skin, 0.68 - u * 0.22 - v * 0.3, x, y));
      ell(fx + 15, fy + 26, 6.0, 5.4, (x, y, u, v) => pick(R.skin, 0.62 - u * 0.25 - v * 0.3, x, y));
    });
  });

  function drawHead(bob, blink) {
    part(() => {
      // Soft wavy honey-brown back hair
      ell(64, 48 + bob, 25, 24, (x, y, u, v) => pick(R.hair, 0.45 - u * 0.25 - v * 0.25, x, y));
      poly([[40, 56 + bob], [36, 74 + bob], [50, 68 + bob]], (x, y) => pick(R.hair, 0.48 - (y - 56 - bob) * 0.02, x, y));
      // Warm face
      ell(64, 49 + bob, 19.5, 18.2, (x, y, u, v) => pick(R.skin, 0.65 - u * 0.16 - v * 0.25, x, y));
      ell(50, 55 + bob, 4.6, 2.6, R.cheek);
      ell(78, 55 + bob, 4.6, 2.6, R.cheek);
      if (blink) {
        seg(52, 50 + bob, 59, 50 + bob, R.eye, 2);
        seg(69, 50 + bob, 76, 50 + bob, R.eye, 2);
      } else {
        for (const ex of [56, 72]) {
          ell(ex, 48 + bob, 3.8, 5.0, R.w);
          ell(ex, 49 + bob, 2.8, 4.0, (x, y, u, v) => v < -0.2 ? R.eye : R.iris);
          seg(ex - 4, 44 + bob, ex + 4, 44 + bob, R.eye, 2);
          px(ex - 1, 46 + bob, R.w); px(ex, 46 + bob, R.w);
        }
      }
      poly([[60, 58 + bob], [68, 58 + bob], [66, 62 + bob], [62, 62 + bob]], R.ribbon[2]);
      seg(59, 57 + bob, 69, 57 + bob, R.eye, 1.5);
      // Honey-brown layered bangs & sunlit crown
      poly(curvePts([
        [40, 48 + bob], [40, 29 + bob], [54, 19 + bob], [74, 19 + bob],
        [88, 30 + bob], [88, 48 + bob], [80, 39 + bob], [71, 45 + bob],
        [63, 36 + bob], [55, 44 + bob], [47, 38 + bob]
      ], 4), (x, y) => pick(R.hair, 0.72 - (x - 42) * 0.008 - (y - 19 - bob) * 0.012 + Math.sin(x * 0.35) * 0.1, x, y));
      // Green leaf hairclip
      ell(47, 29 + bob, 5.8, 3.2, (x, y, u, v) => pick(R.leaf, 0.72 - u * 0.2 - v * 0.3, x, y));
      seg(43, 29 + bob, 51, 29 + bob, R.leaf[0], 1);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const sway = Math.round(Math.sin(ph) * 3.2);
    const blink = (f >= 24 && f <= 26);

    buf.fill(0);
    stamp(legsSpr, 0, 0);
    stamp(bodySpr, 0, bob);
    drawHead(bob, blink);
    stamp(bouquetSpr, sway, bob);

    // Floating twinkling flower petals drifting gently around bouquet
    const pRamps = [R.tulipP, R.sun, R.tulipR];
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const px0 = 88 + i * 17 + sway + Math.sin(u * Math.PI * 2 + i) * 8;
      const py0 = 32 + u * 44;
      part(() => {
        ell(px0, py0, 2.8, 1.8, (x, y, ux, vy) => pick(pRamps[i % 3], 0.8 - vy * 0.2, x, y));
        px(px0 - 1, py0 - 1, R.w);
      }, pRamps[i % 3][0], false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_florist_staff_hi;
},
function(){
const char_train_driver_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 14, tg = 16, tb = 32, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    navy: ["#0d132b", "#18244d", "#243975", "#3553a2", "#5074c8", "#7ea4eb"].map(hex),
    visor: ["#090c18", "#181e36", "#364468", "#788cb8", "#dbe8ff"].map(hex),
    gold: ["#5e3b0e", "#9a6618", "#d29a24", "#f7cc4a", "#fff6b0"].map(hex),
    red: ["#5e1020", "#9e1c2e", "#d6323e", "#f45c5c"].map(hex),
    skin: ["#b96f5b", "#da9076", "#f2b498", "#ffd4b8", "#ffead8"].map(hex),
    hair: ["#16101c", "#2d202a", "#4a363c"].map(hex),
    glove: ["#b0b8cc", "#d4dceb", "#eef2fc", "#ffffff"].map(hex),
    shoe: ["#0e0c16", "#221e30", "#3e3854", "#6b6688", "#c2cae0"].map(hex),
    eye: hex("#221628"),
    w: hex("#fffdf8"),
    inkG: hex("#422608")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  // Natural poised standing stride in pressed navy trousers & polished leather shoes
  const legsSpr = bake(() => {
    cap(60, 106, 54, 136, 8.2, 6.4, (x, y, nx) => pick(R.navy, 0.58 - nx * 0.36 + (Math.abs(nx + 0.15) < 0.16 ? 0.16 : 0), x, y));
    ell(50, 141, 11.8, 5.6, (x, y, u, v) => {
      const sheen = (u < -0.1 && v < -0.1 && u > -0.65) ? 0.38 : 0;
      return v > 0.38 ? R.shoe[0] : pick(R.shoe, 0.42 - u * 0.22 - v * 0.3 + sheen, x, y);
    });
    cap(77, 106, 85, 136, 8.2, 6.4, (x, y, nx) => pick(R.navy, 0.5 - nx * 0.36 + (Math.abs(nx + 0.15) < 0.16 ? 0.14 : 0), x, y));
    ell(91, 141, 12.2, 5.6, (x, y, u, v) => {
      const sheen = (u < -0.1 && v < -0.1 && u > -0.65) ? 0.38 : 0;
      return v > 0.38 ? R.shoe[0] : pick(R.shoe, 0.38 - u * 0.22 - v * 0.3 + sheen, x, y);
    });
  });

  // Left arm angled naturally at side with cuff stripe & white glove
  const leftArmSpr = bake(() => {
    cap(50, 72, 41, 91, 6.8, 5.6, (x, y, nx) => pick(R.navy, 0.66 - nx * 0.34, x, y));
    cap(41, 91, 43, 108, 5.5, 4.8, (x, y, nx) => pick(R.navy, 0.62 - nx * 0.34, x, y));
    seg(38, 102, 48, 102, R.gold[3], 2);
    ell(44, 111, 5.6, 5.6, (x, y, u, v) => pick(R.glove, 0.8 - u * 0.25 - v * 0.3, x, y));
    seg(42, 109, 42, 114, R.glove[0], 1);
  });

  // Tailored double-breasted uniform jacket (broad shoulders, tapered waist, flared coat hem)
  const jacketSpr = bake(() => {
    poly(curvePts([
      [48, 68], [69, 64], [91, 68], [88, 86], [85, 98],
      [91, 114], [70, 117], [48, 114], [53, 98], [51, 86]
    ], 4), (x, y) => {
      const u = (x - 48) / 44;
      const v = (y - 64) / 52;
      if (v > 0.9) return pick(R.navy, 0.28 - u * 0.14, x, y);
      return pick(R.navy, 0.68 - u * 0.4 + (Math.abs(u - 0.52) < 0.03 ? -0.18 : 0), x, y);
    });
    // Tailored lapels + white shirt V + crimson tie
    poly([[60, 66], [79, 66], [70, 86]], R.w);
    seg(69, 69, 69, 87, R.red[2], 3.5);
    seg(69, 69, 69, 87, R.red[3], 1);
    px(69, 88, R.red[0]);
    seg(59, 67, 68, 86, R.navy[4], 1.5);
    seg(79, 67, 71, 86, R.navy[3], 1.5);
    // Gold shoulder epaulets
    poly([[46, 68], [59, 65], [58, 70], [46, 73]], (x, y) => pick(R.gold, 0.82 - (x - 46) * 0.02, x, y));
    poly([[80, 65], [93, 68], [92, 73], [79, 70]], (x, y) => pick(R.gold, 0.68 - (x - 79) * 0.02, x, y));
    // Double-breasted brass buttons
    for (const [bx, by] of [[61, 85], [78, 85], [62, 95], [77, 95]]) {
      ell(bx, by, 2.3, 2.3, (x, y, u, v) => pick(R.gold, 0.84 - u * 0.35 - v * 0.3, x, y));
    }
    // Tailored belt & buckle
    poly([[52, 99], [87, 99], [87, 104], [52, 104]], (x, y) => pick(R.shoe, 0.42 - (y - 99) * 0.04, x, y));
    poly([[65, 98], [74, 98], [74, 105], [65, 105]], (x, y) => pick(R.gold, 0.82 - (x - 65) * 0.03, x, y));
  });

  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, c1); px(cx + 1, cy - 1, c1);
        px(cx - 1, cy + 1, c1); px(cx + 1, cy + 1, c1);
      }
    }, R.inkG, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const nod = (f >= 6 && f <= 18) ? 2 : 0;
    const snap = Math.sin(ph) > 0.3 ? -5 : 0;
    const sheen = ((f % 48) / 48) * 76 - 16;
    const blink = (f >= 34 && f <= 36);

    buf.fill(0);
    stamp(legsSpr, 0, 0);
    stamp(leftArmSpr, 0, 0);
    stamp(jacketSpr, 0, 0);

    // Sculpted earnest head with clean tapered jawline
    part(() => {
      poly([[64, 57 + nod], [75, 57 + nod], [75, 67 + nod], [64, 67 + nod]], (x, y) => pick(R.skin, 0.44 - (x - 64) * 0.03, x, y));
      poly(curvePts([
        [54, 37 + nod], [85, 37 + nod], [87, 50 + nod], [79, 61 + nod],
        [70, 64 + nod], [60, 61 + nod], [52, 50 + nod]
      ], 4), (x, y) => pick(R.skin, 0.66 - (x - 54) * 0.01 - (y - 37 - nod) * 0.01, x, y));
      // Neatly cropped dark hair at temples
      poly([[51, 41 + nod], [53, 53 + nod], [57, 45 + nod]], R.hair[1]);
      poly([[85, 41 + nod], [86, 53 + nod], [81, 45 + nod]], R.hair[0]);
      if (blink) {
        seg(59, 49 + nod, 66, 49 + nod, R.eye, 2);
        seg(73, 49 + nod, 80, 49 + nod, R.eye, 2);
      } else {
        for (const ex of [63, 77]) {
          ell(ex, 47 + nod, 3.2, 4.0, R.w);
          ell(ex + 0.5, 47 + nod, 2.2, 3.2, R.eye);
          px(ex - 1, 45 + nod, R.w);
          seg(ex - 4, 43 + nod, ex + 4, 43 + nod, R.hair[0], 2);
        }
      }
      seg(58, 41 + nod, 67, 41 + nod, R.hair[1], 1.5);
      seg(72, 41 + nod, 81, 41 + nod, R.hair[1], 1.5);
      seg(67, 56 + nod, 74, 56 + nod, R.skin[0], 1.5);
    });

    // Sleek peaked navy conductor cap with sweeping sheen & winged emblem
    part(() => {
      poly(curvePts([
        [46, 37 + nod], [41, 22 + nod], [56, 13 + nod], [85, 13 + nod],
        [99, 22 + nod], [93, 37 + nod]
      ], 4), (x, y) => {
        const d = (x - 42) + (y - 13 - nod) * 0.45 - sheen;
        if (Math.abs(d) < 4) return R.navy[5];
        return pick(R.navy, 0.74 - (x - 42) * 0.007 - (y - 13 - nod) * 0.008, x, y);
      });
      poly([[47, 29 + nod], [92, 29 + nod], [92, 34 + nod], [47, 34 + nod]], (x, y) => pick(R.gold, 0.78 - (x - 47) * 0.012, x, y));
      ell(70, 23 + nod, 6.0, 4.8, (x, y, u, v) => pick(R.gold, 0.85 - u * 0.28 - v * 0.3, x, y));
      seg(60, 22 + nod, 66, 24 + nod, R.gold[4], 2);
      seg(74, 24 + nod, 80, 22 + nod, R.gold[3], 2);
      ell(70, 23 + nod, 2.2, 2.2, R.red[2]);
      // Curved glossy visor
      poly(curvePts([[49, 34 + nod], [96, 34 + nod], [102, 41 + nod], [55, 41 + nod]], 3), (x, y) => {
        const d = (x - 49) - sheen;
        if (Math.abs(d) < 5) return R.visor[4];
        if (Math.abs(d) < 9) return R.visor[3];
        return pick(R.visor, 0.4 - (y - 34 - nod) * 0.08, x, y);
      });
    });

    // Crisp bent pointing arm ("Shisa Kanko" safety check!)
    const tipX = 142, tipY = 72 + snap;
    part(() => {
      cap(89, 72, 102, 81 + snap * 0.5, 6.8, 5.8, (x, y, nx, ny) => pick(R.navy, 0.68 - ny * 0.34, x, y));
      cap(102, 81 + snap * 0.5, 119, 75 + snap, 5.8, 5.2, (x, y, nx, ny) => pick(R.navy, 0.72 - ny * 0.34, x, y));
      seg(111, 70 + snap, 114, 83 + snap, R.gold[3], 2);
      seg(114, 69 + snap, 117, 82 + snap, R.gold[4], 1.5);
      // White cotton glove & sharp pointing index finger
      ell(124, 73 + snap, 6.8, 6.0, (x, y, u, v) => pick(R.glove, 0.85 - u * 0.2 - v * 0.32, x, y));
      cap(128, 72 + snap, tipX, tipY, 2.8, 2.2, (x, y, nx, ny) => pick(R.glove, 0.9 - ny * 0.3, x, y));
      cap(123, 68 + snap, 127, 63 + snap, 2.3, 1.9, R.glove[3]);
      seg(121, 74 + snap, 127, 74 + snap, R.glove[0], 1);
      seg(121, 77 + snap, 126, 77 + snap, R.glove[0], 1);
    });

    // Crisp confirmation sparkles on pointing fingertip & brass badge
    const s1 = (f + 4) % 48;
    if (s1 < 10) drawSpark(tipX + 2, tipY - 12, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][s1], R.gold[4], R.gold[2]);
    const s2 = (f + 28) % 48;
    if (s2 < 10) drawSpark(86, 17 + nod, [0, 2, 3, 4, 3, 2, 1, 0, 0, 0][s2], R.w, R.navy[5]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_train_driver_hi;
},
function(){
const char_lifeguard_beach_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 24, tg = 12, tb = 18, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.32) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#8f4d36", "#b86b4a", "#db8f66", "#f2b48c", "#ffd6b4"].map(hex),
    hair: ["#21110e", "#3d2116", "#643722", "#8e5332", "#bc7848"].map(hex),
    red: ["#540d1b", "#8a1626", "#c02230", "#e63c3e", "#ff7062", "#ffa496"].map(hex),
    navy: ["#101836", "#1d2e62", "#2c4a90", "#466ec0"].map(hex),
    buoy: ["#6e210a", "#aa3a10", "#e25d18", "#ff8b28", "#ffbe58", "#ffea98"].map(hex),
    chrome: ["#4a5876", "#8092b0", "#b8c8e2", "#e8f0fc", "#ffffff"].map(hex),
    glass: ["#101424", "#242e4a", "#4e6494", "#a8c4ec"].map(hex),
    eye: hex("#22141e"),
    gold: hex("#ffe45c"),
    w: hex("#fffdf8"),
    inkO: hex("#4d1c0a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, R.navy[0], false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.round(Math.max(0, Math.sin(ph * 2)) * -7);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 2)) * -7);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -3);
    const tb = Math.round(Math.sin(ph * 2 - 0.5) * 2.5);
    const blink = (f >= 28 && f <= 30);

    buf.fill(0);

    // Athletic stepping tanned legs with calves & sport sandals
    part(() => {
      cap(59, 108 + bob, 53, 124 + stepL * 0.5, 7.6, 5.8, (x, y, nx) => pick(R.skin, 0.72 - nx * 0.34, x, y));
      cap(53, 124 + stepL * 0.5, 51, 139 + stepL, 5.8, 4.8, (x, y, nx) => pick(R.skin, 0.7 - nx * 0.34, x, y));
      ell(49, 142 + stepL, 11.4, 4.8, (x, y, u, v) => v > 0.2 ? R.navy[0] : pick(R.navy, 0.65 - v * 0.2, x, y));
      seg(42, 139 + stepL, 56, 139 + stepL, R.red[3], 2.5);
    });
    part(() => {
      cap(79, 108 + bob, 86, 124 + stepR * 0.5, 7.6, 5.8, (x, y, nx) => pick(R.skin, 0.64 - nx * 0.34, x, y));
      cap(86, 124 + stepR * 0.5, 89, 139 + stepR, 5.8, 4.8, (x, y, nx) => pick(R.skin, 0.62 - nx * 0.34, x, y));
      ell(93, 142 + stepR, 11.6, 4.8, (x, y, u, v) => v > 0.2 ? R.navy[0] : pick(R.navy, 0.52 - v * 0.2, x, y));
      seg(86, 139 + stepR, 100, 139 + stepR, R.red[3], 2.5);
    });

    // Athletic tapered navy boardshorts
    part(() => {
      poly(curvePts([
        [50, 96 + bob], [89, 96 + bob], [94, 116 + bob], [73, 112 + bob], [69, 116 + bob], [45, 116 + bob]
      ], 3), (x, y) => pick(R.navy, 0.68 - (x - 45) * 0.009, x, y));
      seg(49, 98 + bob, 90, 98 + bob, R.navy[3], 2);
      seg(67, 99 + bob, 66, 106 + bob, R.w, 1.5);
      seg(72, 99 + bob, 73, 105 + bob, R.w, 1.5);
    });

    // Left muscular arm poised out
    part(() => {
      cap(50, 72 + bob, 37, 83 + bob, 6.2, 5.4, (x, y, nx, ny) => pick(R.skin, 0.72 - ny * 0.3, x, y));
      cap(37, 83 + bob, 35, 96 + bob, 5.4, 4.8, (x, y, nx) => pick(R.skin, 0.7 - nx * 0.3, x, y));
      poly(curvePts([[40, 68 + bob], [53, 68 + bob], [50, 81 + bob], [37, 79 + bob]], 3), (x, y) => pick(R.red, 0.74 - (y - 68 - bob) * 0.03, x, y));
      ell(35, 99 + bob, 5.8, 5.4, (x, y, u, v) => pick(R.skin, 0.68 - u * 0.25 - v * 0.3, x, y));
    });

    // Tapered athletic red lifeguard T-shirt with crisp white cross & chrome whistle below
    part(() => {
      poly(curvePts([
        [46, 67 + bob], [70, 64 + bob], [93, 67 + bob], [90, 84 + bob],
        [89, 99 + bob], [50, 99 + bob], [49, 84 + bob]
      ], 4), (x, y) => {
        const u = (x - 46) / 48;
        const v = (y - 64 - bob) / 36;
        return pick(R.red, 0.74 - u * 0.4 - v * 0.14 + Math.sin(u * 6) * 0.05, x, y);
      });
      seg(59, 65 + bob, 80, 65 + bob, R.w, 2.5);
      // Clean unobstructed lifeguard cross emblem on right chest
      poly([[64, 78 + bob], [76, 78 + bob], [76, 82 + bob], [64, 82 + bob]], R.w);
      poly([[68, 74 + bob], [72, 74 + bob], [72, 86 + bob], [68, 86 + bob]], R.w);
      // Curved navy lanyard cord & silver whistle hanging cleanly below cross
      seg(61, 66 + bob, 70, 92 + bob, R.navy[0], 1.5);
      seg(78, 66 + bob, 70, 92 + bob, R.navy[0], 1.5);
      ell(70, 93 + bob, 5.0, 4.0, (x, y, u, v) => pick(R.chrome, 0.88 - u * 0.3 - v * 0.32, x, y));
      poly([[73, 91 + bob], [78, 91 + bob], [78, 94 + bob], [73, 94 + bob]], R.chrome[3]);
      px(68, 91 + bob, R.w);
    });

    // Sculpted head with clean jaw, spiky hair & sleek sporty sunglasses
    part(() => {
      poly([[64, 57 + bob], [76, 57 + bob], [76, 66 + bob], [64, 66 + bob]], (x, y) => pick(R.skin, 0.45 - (x - 64) * 0.03, x, y));
      poly(curvePts([
        [54, 34 + bob], [86, 34 + bob], [88, 48 + bob], [80, 59 + bob],
        [70, 62 + bob], [60, 59 + bob], [52, 48 + bob]
      ], 4), (x, y) => pick(R.skin, 0.7 - (x - 54) * 0.01 - (y - 34 - bob) * 0.01, x, y));
      if (blink) {
        seg(60, 47 + bob, 66, 47 + bob, R.eye, 2);
        seg(74, 47 + bob, 80, 47 + bob, R.eye, 2);
      } else {
        for (const ex of [63, 77]) {
          ell(ex, 45 + bob, 3.2, 4.0, R.w);
          ell(ex + 0.5, 45 + bob, 2.2, 3.2, R.eye);
          px(ex - 1, 43 + bob, R.w);
          seg(ex - 4, 41 + bob, ex + 4, 41 + bob, R.hair[0], 2);
        }
      }
      poly([[63, 54 + bob], [77, 54 + bob], [74, 58 + bob], [66, 58 + bob]], R.w);
      seg(62, 53 + bob, 78, 53 + bob, R.eye, 1.2);
      poly(curvePts([
        [49, 43 + bob], [44, 28 + bob], [56, 19 + bob], [71, 11 + bob],
        [77, 19 + bob], [91, 21 + bob], [94, 35 + bob], [89, 46 + bob],
        [83, 36 + bob], [72, 38 + bob], [60, 36 + bob], [52, 42 + bob]
      ], 3), (x, y) => pick(R.hair, 0.72 - (x - 46) * 0.01 - (y - 11 - bob) * 0.015, x, y));
      for (const gx of [57, 74]) {
        poly([[gx, 30 + bob], [gx + 13, 30 + bob], [gx + 12, 37 + bob], [gx + 1, 37 + bob]], (x, y) => {
          const refl = ((x - gx) + (y - 30 - bob)) < 7;
          return refl ? R.glass[2] : ((x - gx) < 3 ? R.glass[3] : R.glass[0]);
        });
        px(gx + 2, 31 + bob, R.chrome[4]);
      }
      seg(70, 33 + bob, 74, 33 + bob, R.glass[0], 2);
    });

    // Sleek smooth molded orange torpedo rescue buoy (continuous curved capsule polygon!)
    part(() => {
      const bx = 117, by0 = 42 + tb, by1 = 122 + tb;
      poly(curvePts([
        [bx, by0], [bx + 11, by0 + 8], [bx + 14, by0 + 28],
        [bx + 14, by1 - 24], [bx + 11, by1 - 7], [bx, by1],
        [bx - 11, by1 - 7], [bx - 14, by1 - 24], [bx - 14, by0 + 28],
        [bx - 11, by0 + 8]
      ], 5), (x, y) => {
        const u = (x - bx) / 14;
        const spec = (u > -0.58 && u < -0.26) ? 0.24 : 0;
        const v = (y - by0) / (by1 - by0);
        const capSh = (v < 0.1 || v > 0.9) ? -0.14 : 0;
        return pick(R.buoy, 0.64 - u * 0.44 + spec + capSh, x, y);
      });
      // Smooth continuous glossy vertical specular streak
      seg(bx - 6, by0 + 16, bx - 6, by1 - 18, R.buoy[5], 2);
      // Clean nylon harness straps
      poly([[bx - 14, by0 + 34], [bx + 14, by0 + 36], [bx + 14, by0 + 41], [bx - 14, by0 + 39]], R.navy[0]);
      poly([[bx - 14, by0 + 57], [bx + 14, by0 + 59], [bx + 14, by0 + 63], [bx - 14, by0 + 61]], R.navy[0]);
      // Top rescue rope loop
      ell(bx, by0 - 3, 5.2, 4.2, R.navy[1]);
      ell(bx, by0 - 3, 2.2, 1.8, R.buoy[2]);
    }, R.inkO);

    // Right arm hugging around the rescue buoy
    part(() => {
      cap(89, 73 + bob, 113, 88 + tb, 6.2, 5.2, (x, y, nx, ny) => pick(R.skin, 0.72 - ny * 0.34, x, y));
      poly(curvePts([[83, 67 + bob], [96, 69 + bob], [95, 80 + bob], [82, 78 + bob]], 3), (x, y) => pick(R.red, 0.62 - (y - 67 - bob) * 0.03, x, y));
      ell(114, 88 + tb, 6.2, 5.6, (x, y, u, v) => pick(R.skin, 0.7 - u * 0.24 - v * 0.3, x, y));
    });

    // Chrome whistle glint & buoy sun sparkle
    const s1 = (f + 6) % 48;
    if (s1 < 10) drawSpark(66, 95 + bob, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][s1], R.chrome[4], R.gold);
    const s2 = (f + 26) % 48;
    if (s2 < 8) drawSpark(109, 51 + tb, [0, 2, 3, 4, 3, 2, 1, 0][s2], R.w, R.buoy[4]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_lifeguard_beach_hi;
},
function(){
const char_baseball_batter_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 18, tg = 16, tb = 32, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.32) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    blue: ["#0d1b44", "#183072", "#2650b0", "#3e76dc", "#74a8f4", "#c6e0ff"].map(hex),
    uni: ["#9aa6c0", "#c2cce0", "#e4e9f5", "#fcfdff"].map(hex),
    red: ["#751424", "#be2434", "#ea4652", "#ff848c"].map(hex),
    skin: ["#b96f5b", "#da9076", "#f2b498", "#ffd4b8", "#ffead8"].map(hex),
    hair: ["#1a1216", "#36221e", "#5a3a2e"].map(hex),
    maple: ["#4d2b12", "#78461c", "#aa6d32", "#d89c54", "#f4cc88", "#ffefc4"].map(hex),
    grip: ["#14121e", "#2a263a", "#4a445e"].map(hex),
    cleat: ["#101526", "#232e4f", "#3f5280", "#8ea4c8"].map(hex),
    eye: hex("#221622"),
    w: hex("#fffdf8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const flex = Math.round(Math.sin(ph) * 2.8);
    const wobble = Math.sin(ph * 2) * 0.22;
    const blink = (f >= 40 && f <= 42);

    buf.fill(0);

    // Athletic coiled batter stance (curved thighs, bent knees, stirrup socks & cleats)
    part(() => {
      cap(72, 102 + flex, 62, 120 + flex * 0.5, 9.2, 7.6, (x, y, nx) => {
        const st = (Math.round(nx * 5) % 3 === 0);
        return st ? R.blue[2] : pick(R.uni, 0.78 - nx * 0.34, x, y);
      });
      cap(62, 120 + flex * 0.5, 58, 138, 6.4, 5.2, (x, y, nx, ny, s) => {
        if (s > 0.15) return ((y & 3) < 2) ? R.blue[2] : R.uni[3];
        return pick(R.uni, 0.72 - nx * 0.3, x, y);
      });
      ell(56, 141, 12.6, 5.4, (x, y, u, v) => v > 0.3 ? R.cleat[0] : pick(R.cleat, 0.68 - u * 0.25 - v * 0.3, x, y));
      for (const sx of [48, 56, 64]) seg(sx, 145, sx, 147, R.cleat[3], 2);
    });
    part(() => {
      cap(92, 102 + flex, 106, 119 + flex * 0.5, 9.2, 7.6, (x, y, nx) => {
        const st = (Math.round(nx * 5) % 3 === 0);
        return st ? R.blue[2] : pick(R.uni, 0.7 - nx * 0.34, x, y);
      });
      cap(106, 119 + flex * 0.5, 111, 138, 6.4, 5.2, (x, y, nx, ny, s) => {
        if (s > 0.15) return ((y & 3) < 2) ? R.blue[2] : R.uni[3];
        return pick(R.uni, 0.66 - nx * 0.3, x, y);
      });
      ell(115, 141, 12.6, 5.4, (x, y, u, v) => v > 0.3 ? R.cleat[0] : pick(R.cleat, 0.62 - u * 0.25 - v * 0.3, x, y));
      for (const sx of [107, 115, 123]) seg(sx, 145, sx, 147, R.cleat[3], 2);
    });

    // Sculpted coiled pinstripe baseball jersey torso
    part(() => {
      poly(curvePts([
        [63, 68 + flex], [84, 65 + flex], [104, 69 + flex],
        [100, 88 + flex], [103, 106 + flex], [64, 106 + flex], [66, 88 + flex]
      ], 4), (x, y) => {
        const u = (x - 63) / 40;
        if (y > 97 + flex) return pick(R.blue, 0.48 - u * 0.25, x, y);
        const stripe = ((x - 64) % 8) === 0;
        return stripe ? pick(R.blue, 0.68 - u * 0.3, x, y) : pick(R.uni, 0.86 - u * 0.4, x, y);
      });
      poly([[78, 97 + flex], [88, 97 + flex], [88, 104 + flex], [78, 104 + flex]], R.uni[3]);
      // Crisp red chest stripe accent
      seg(76, 75 + flex, 97, 79 + flex, R.red[2], 3);
    });

    // Focused sculpted batter head looking right toward pitch
    part(() => {
      poly([[76, 58 + flex], [86, 58 + flex], [86, 67 + flex], [76, 67 + flex]], (x, y) => pick(R.skin, 0.45 - (x - 76) * 0.03, x, y));
      poly(curvePts([
        [69, 36 + flex], [99, 36 + flex], [102, 50 + flex], [95, 61 + flex],
        [85, 64 + flex], [74, 60 + flex], [67, 50 + flex]
      ], 4), (x, y) => pick(R.skin, 0.68 + (x - 84) * 0.01 - (y - 36 - flex) * 0.01, x, y));
      poly([[66, 49 + flex], [67, 58 + flex], [73, 54 + flex]], R.hair[1]);
      if (blink) {
        seg(80, 49 + flex, 87, 49 + flex, R.eye, 2);
        seg(93, 49 + flex, 99, 49 + flex, R.eye, 2);
      } else {
        for (const ex of [84, 96]) {
          ell(ex, 48 + flex, 3.2, 4.0, R.w);
          ell(ex + 1.0, 48 + flex, 2.0, 3.2, R.eye);
          px(ex + 0.5, 46 + flex, R.w);
        }
      }
      seg(79, 42 + flex, 88, 43 + flex, R.hair[0], 2);
      seg(92, 43 + flex, 100, 42 + flex, R.hair[0], 2);
      seg(88, 57 + flex, 95, 57 + flex, R.skin[0], 1.5);
    });

    // Glossy royal-blue batting helmet with sculpted ear-flap & bill
    part(() => {
      poly(curvePts([
        [62, 54 + flex], [62, 34 + flex], [73, 21 + flex], [92, 21 + flex],
        [105, 32 + flex], [107, 43 + flex], [80, 40 + flex], [76, 56 + flex]
      ], 4), (x, y) => {
        const u = (x - 62) / 45;
        const v = (y - 21 - flex) / 34;
        const spec = (v < 0.28 && u > 0.14 && u < 0.65) ? 0.34 : 0;
        return pick(R.blue, 0.72 - u * 0.42 - v * 0.16 + spec, x, y);
      });
      poly(curvePts([[89, 36 + flex], [116, 38 + flex], [114, 44 + flex], [87, 42 + flex]], 3), (x, y) => pick(R.blue, 0.7 - (y - 36 - flex) * 0.1, x, y));
      ell(70, 50 + flex, 7.2, 7.8, (x, y, u, v) => pick(R.blue, 0.58 - u * 0.3 - v * 0.2, x, y));
      ell(70, 50 + flex, 2.0, 2.0, R.blue[0]);
      seg(71, 25 + flex, 89, 24 + flex, R.w, 2);
      poly([[94, 28 + flex], [99, 28 + flex], [99, 32 + flex], [94, 32 + flex]], R.w);
      px(96, 30 + flex, R.red[2]);
    });

    // Smooth continuous tapered golden-maple baseball bat polygon!
    const gx = 63, gy = 65 + flex;
    const ang = -2.26 + wobble;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    part(() => {
      const topSide = [], botSide = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const dist = -4 + u * 59;
        const r = dist < 13 ? 3.2 : (3.2 + ((dist - 13) / 42) * 5.2) * (u > 0.94 ? 0.85 : 1);
        topSide.push([gx + ca * dist + nx * r, gy + sa * dist + ny * r]);
        botSide.push([gx + ca * dist - nx * r, gy + sa * dist - ny * r]);
      }
      poly(topSide.concat(botSide.reverse()), (x, y) => {
        const dist = (x - gx) * ca + (y - gy) * sa;
        const lat = (x - gx) * nx + (y - gy) * ny;
        const r = dist < 13 ? 3.2 : 3.2 + ((dist - 13) / 42) * 5.2;
        if (dist < 13) return ((Math.floor(dist / 3) & 1) ? R.grip[2] : R.grip[0]);
        if (Math.abs(dist - 31) < 1.5) return R.red[2];
        const grain = Math.sin(snoise(x * 0.14, y * 0.14) * 5 + dist * 0.1) * 0.1;
        return pick(R.maple, 0.68 - (lat / (r || 1)) * 0.36 + grain, x, y);
      });
      ell(gx - ca * 7, gy - sa * 7, 4.2, 4.2, (x, y, u, v) => pick(R.maple, 0.68 - u * 0.3 - v * 0.3, x, y));
    });

    // Arms & leather batting gloves gripping handle
    part(() => {
      cap(66, 72 + flex, gx, gy + 2, 5.6, 4.6, (x, y, u, v) => pick(R.blue, 0.64 - v * 0.3, x, y));
      cap(96, 72 + flex, gx + 10, gy + 6, 5.6, 4.6, (x, y, u, v) => pick(R.blue, 0.72 - v * 0.3, x, y));
      ell(gx + 2, gy + 2, 5.6, 5.2, (x, y, u, v) => v > 0.25 ? R.red[2] : pick(R.uni, 0.85 - u * 0.2, x, y));
      ell(gx + 9, gy + 5, 5.2, 4.8, (x, y, u, v) => v > 0.25 ? R.red[2] : pick(R.uni, 0.8 - u * 0.2, x, y));
    });

    // Subtle timing motion arc near barrel
    const tx = Math.round(gx + ca * 54), ty = Math.round(gy + sa * 54);
    if (Math.abs(Math.cos(ph * 2)) > 0.4 && tx > 12 && ty > 12) {
      part(() => {
        seg(tx - 7, ty - 2, tx - 11, ty + 8, R.uni[3], 2);
      }, null, false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_baseball_batter_hi;
}
]);

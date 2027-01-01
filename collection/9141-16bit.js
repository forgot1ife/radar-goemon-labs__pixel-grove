window.pixelBatch("9141-16bit",[
function(){
const char_black_mage_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K),
    hat0: c32("#18214e"), hat1: c32("#25397e"), hat2: c32("#3659b0"), hat3: c32("#5483d8"), hat4: c32("#80b2f0"),
    band0: c32("#8a5418"), band1: c32("#c88820"), band2: c32("#f0be38"), band3: c32("#fff09a"),
    void0: c32("#0f0919"), void1: c32("#1c1130"),
    eye0: c32("#ff9818"), eye1: c32("#ffd438"), eye2: c32("#fff8b0"),
    robe0: c32("#141a3f"), robe1: c32("#21306c"), robe2: c32("#2f4a99"), robe3: c32("#4c72c8"), robe4: c32("#769ee8"),
    wood0: c32("#3b1d12"), wood1: c32("#5e321a"), wood2: c32("#8b4f26"), wood3: c32("#be7c42"),
    boot0: c32("#2f1a16"), boot1: c32("#543022"), boot2: c32("#7f4d32"),
    orb0: c32("#4b1280"), orb1: c32("#7b28c4"), orb2: c32("#b056ee"), orb3: c32("#df9eff"), orb4: c32("#fff2ff"),
    glv0: c32("#4a3a58"), glv1: c32("#725d82"), glv2: c32("#a892b8"),
    w: c32("#fffefd")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph));
    const sway = Math.round(Math.sin(ph - 0.6) * 1.4);
    const hatTip = Math.round(Math.sin(ph - 0.9) * 2.2);
    const staffBob = Math.round(Math.sin(ph + 0.5) * 1.2);
    const pulse = (Math.sin(ph * 3) + 1) * 0.5;
    const blink = (f >= 28 && f <= 31);

    // Back cape fold
    part(() => {
      poly([[29, 39 + bob], [50 + sway, 42 + bob], [54 + sway, 57 + bob], [26, 56 + bob]], (x, y) => {
        if (y > 53 + bob) return COL.robe0;
        if (x > 46 + sway) return COL.robe0;
        return COL.robe1;
      });
    });

    // Boots peeking below robe
    part(() => {
      ell(31, 60, 4.2, 2.8, (x, y, u, v) => v > 0.3 ? COL.boot0 : (u < -0.2 && v < 0 ? COL.boot2 : COL.boot1));
    });
    part(() => {
      ell(43, 60, 4.4, 2.8, (x, y, u, v) => v > 0.3 ? COL.boot0 : (u < -0.2 && v < 0 ? COL.boot2 : COL.boot1));
    });

    // Main bell robe body
    part(() => {
      const top = 36 + bob, bot = 59 + Math.max(0, bob);
      poly([
        [27, top], [45, top], [49 + sway, 48 + bob], [52 + sway, bot],
        [45 + sway, bot - 1], [39, bot + 1], [31, bot], [24 + Math.min(0, sway), bot - 1], [24, 48 + bob]
      ], (x, y) => {
        const ny = (y - top) / (bot - top);
        if (ny > 0.82 && ny < 0.91) {
          return (x + y) % 4 === 0 ? COL.band3 : (x < 34 ? COL.band2 : COL.band1);
        }
        if (ny >= 0.91) return COL.robe0;
        if (x < 29) return COL.robe3;
        if (x < 33 && y < top + 12) return COL.robe4;
        if (x > 43 + sway) return COL.robe0;
        if (x > 38 + sway) return COL.robe1;
        if (x === 33 || x === 34) return COL.robe1;
        if (x === 40 && y > top + 6) return COL.robe0;
        return COL.robe2;
      });
      // Golden belt + pouch
      box(27, 45 + bob, 19, 3, COL.band1);
      box(27, 45 + bob, 10, 1, COL.band2);
      box(27, 47 + bob, 19, 1, COL.band0);
      box(33, 44 + bob, 5, 4, COL.band2);
      box(34, 45 + bob, 3, 2, COL.band0);
      px(35, 45 + bob, COL.band3);
      // Scarf collar
      poly([[26, 36 + bob], [46, 36 + bob], [44, 41 + bob], [35, 43 + bob], [28, 41 + bob]], (x, y) => {
        if (y >= 41 + bob) return COL.band1;
        return x < 34 ? COL.robe4 : (x > 42 ? COL.robe1 : COL.robe3);
      });
      seg(29, 41 + bob, 43, 41 + bob, COL.band2);
    });

    // Right arm behind/side sleeve
    part(() => {
      poly([[42, 38 + bob], [50, 41 + bob], [53, 49 + bob], [46, 51 + bob], [42, 46 + bob]], (x, y) => {
        if (y > 47 + bob) return COL.robe0;
        return x < 46 ? COL.robe2 : COL.robe1;
      });
      seg(46, 48 + bob, 52, 47 + bob, COL.band2);
      ell(51, 50 + bob, 2.5, 2.3, (x, y, u, v) => v < 0 ? COL.glv2 : COL.glv0);
    });

    // Shadowed head void inside collar
    part(() => {
      ell(36, 32 + bob, 11.2, 8.6, (x, y, u, v) => (u * u + v * v > 0.65 ? COL.void1 : COL.void0));
      // Glowing eyes
      if (blink) {
        box(29, 32 + bob, 4, 1, COL.eye1);
        box(38, 32 + bob, 4, 1, COL.eye1);
        px(30, 32 + bob, COL.eye2);
        px(39, 32 + bob, COL.eye2);
      } else {
        ell(31, 32 + bob, 2.3, 3.1, (x, y, u, v) => Math.abs(u) < 0.45 && v < 0.15 ? COL.eye2 : (v > 0.55 ? COL.eye0 : COL.eye1));
        ell(40, 32 + bob, 2.4, 3.2, (x, y, u, v) => Math.abs(u) < 0.45 && v < 0.15 ? COL.eye2 : (v > 0.55 ? COL.eye0 : COL.eye1));
        if (pulse > 0.65) {
          px(31, 28 + bob, COL.eye1);
          px(40, 28 + bob, COL.eye1);
        }
      }
    });

    // Wide-brimmed floppy blue wizard hat
    part(() => {
      // Wide brim
      ell(36, 26 + bob, 20.5, 6.8, (x, y, u, v) => {
        if (v > 0.38) return COL.void0;
        if (v > 0.14) return x < 30 ? COL.hat1 : COL.hat0;
        if (u < -0.35) return COL.hat4;
        if (u < 0.15) return COL.hat3;
        if (u < 0.58) return COL.hat2;
        return COL.hat1;
      });
      // Underside rim shine
      seg(19, 27 + bob, 27, 29 + bob, COL.hat2);
      // Tall curved cone drooping right
      const cone = [
        [23, 25 + bob], [26, 17 + bob], [33, 11 + bob], [42, 7 + bob],
        [52 + hatTip, 10 + bob], [57 + hatTip, 16 + bob], [50 + hatTip, 15 + bob],
        [45, 13 + bob], [43, 19 + bob], [48, 25 + bob]
      ];
      poly(cone, (x, y) => {
        if (y > 22 + bob) return COL.band1;
        if (x < 30 && y < 22 + bob) return COL.hat4;
        if (x < 36 && y < 18 + bob) return COL.hat3;
        if (x > 46 || y > 18 + bob) return COL.hat1;
        if (x > 49 + hatTip) return COL.hat0;
        return COL.hat2;
      });
      // Hat crease fold
      seg(31, 17 + bob, 41, 15 + bob, COL.hat1);
      seg(33, 16 + bob, 42, 14 + bob, COL.hat4);
      // Gold hat band & star buckle
      poly([[23, 22 + bob], [48, 22 + bob], [49, 25 + bob], [23, 25 + bob]], (x, y) => {
        if (y === 22 + bob) return COL.band3;
        if (y === 25 + bob) return COL.band0;
        return x < 34 ? COL.band2 : COL.band1;
      });
      box(31, 21 + bob, 5, 5, COL.band2);
      box(32, 22 + bob, 3, 3, COL.band0);
      px(33, 23 + bob, COL.band3);
      px(32, 21 + bob, COL.band3);
    });

    // Crooked wooden staff (front-left)
    const sx = 16, sy = 20 + staffBob;
    part(() => {
      seg(sx + 1, sy + 12, sx + 4, 60, COL.wood1, 1.5);
      seg(sx, sy + 12, sx + 3, 60, COL.wood2, 1);
      seg(sx + 2, sy + 15, sx + 5, 60, COL.wood0, 1);
      seg(sx + 1, sy + 12, sx - 2, sy + 6, COL.wood2, 1.4);
      // Claw prongs cradling the purple orb
      seg(sx - 2, sy + 6, sx - 5, sy + 1, COL.band2, 1.1);
      seg(sx - 2, sy + 6, sx + 3, sy + 2, COL.band1, 1.1);
      seg(sx - 5, sy + 1, sx - 4, sy - 4, COL.band3, 0.9);
      seg(sx + 3, sy + 2, sx + 3, sy - 3, COL.band2, 0.9);
      // Brass collar binding
      box(sx - 1, sy + 8, 5, 3, COL.band1);
      box(sx - 1, sy + 8, 3, 1, COL.band3);
    });

    // Left arm & gloved hand gripping the staff
    part(() => {
      poly([[29, 39 + bob], [22, 40 + bob], [16, 42 + staffBob], [18, 49 + staffBob], [27, 46 + bob]], (x, y) => {
        if (y > 46 + bob) return COL.robe0;
        if (y < 41 + bob) return COL.robe4;
        return COL.robe2;
      });
      seg(21, 41 + staffBob, 21, 48 + staffBob, COL.band2);
      ell(17, 44 + staffBob, 2.8, 2.5, (x, y, u, v) => v < 0 ? COL.glv2 : COL.glv1);
      px(16, 43 + staffBob, COL.w);
    });

    // Crackling purple magic orb at staff tip
    const ox = sx - 1, oy = sy - 3;
    const orad = 4.6 + pulse * 0.9;
    part(() => {
      ell(ox, oy, orad, orad, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.34 && u < 0.2 && v < 0.2) return COL.orb4;
        if (d < 0.56) return COL.orb3;
        if (d < 0.8) return COL.orb2;
        return COL.orb1;
      });
      px(ox - 2, oy - 2, COL.w);
      px(ox - 1, oy - 2, COL.orb4);
      px(ox + 2, oy + 2, COL.orb0);
    }, COL.orb0);

    // Orbiting purple mana sparks & crackling zap
    for (let i = 0; i < 3; i++) {
      const a = ph * 2 + i * 2.094;
      const px0 = Math.round(ox + Math.cos(a) * (7.2 + pulse * 1.4));
      const py0 = Math.round(oy + Math.sin(a) * (5.8 + pulse));
      part(() => {
        px(px0, py0, i === 0 ? COL.orb4 : COL.orb3);
        px(px0 + 1, py0, COL.orb2);
      }, COL.orb0);
    }
    if (f % 6 < 3) {
      const ang = f * 1.1;
      const zx = Math.round(ox + Math.cos(ang) * 7), zy = Math.round(oy + Math.sin(ang) * 6);
      part(() => {
        px(Math.round((ox + zx) / 2) + ((f % 2) ? 1 : -1), Math.round((oy + zy) / 2), COL.orb4);
        px(zx, zy, COL.orb3);
      }, null);
    }

    // Sparkles near hat & orb
    const s1 = (f + 4) % 48;
    if (s1 < 10) spark(ox + 9, oy - 5, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1], COL.orb3, COL.orb2);
    const s2 = (f + 26) % 48;
    if (s2 < 10) spark(56, 26, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][s2], COL.band3, COL.band2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_black_mage_16bit;
},
function(){
const char_archer_girl_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sk0: c32("#d89078"), sk1: c32("#f4baa0"), sk2: c32("#ffdcc6"), sk3: c32("#fff0e2"),
    chk: c32("#f28b92"),
    hr0: c32("#4d2219"), hr1: c32("#7d3b22"), hr2: c32("#b05a2c"), hr3: c32("#df8848"),
    ey0: c32("#2b1c26"), ey1: c32("#4e7c38"), ey2: c32("#8ed058"),
    cp0: c32("#6e1424"), cp1: c32("#a82230"), cp2: c32("#d83c3e"), cp3: c32("#f76b5c"),
    tn0: c32("#194026"), tn1: c32("#266537"), tn2: c32("#3c9248"), tn3: c32("#68be5e"),
    lt0: c32("#3b2016"), lt1: c32("#683a24"), lt2: c32("#9c5d38"), lt3: c32("#cc8c5a"),
    gd0: c32("#945e18"), gd1: c32("#e0a832"), gd2: c32("#fff096"),
    bw0: c32("#4a2515"), bw1: c32("#7c4322"), bw2: c32("#b46e38"), bw3: c32("#df9c60"),
    st0: c32("#d8d4c8"), st1: c32("#eef2f8"),
    fe0: c32("#b02a2a"), fe1: c32("#f4d068"),
    cr0: c32("#c8bba4"), cr1: c32("#f2ebd8"),
    tip0: c32("#6b7a98"), tip1: c32("#b2c4de")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const draw = 0.5 + 0.5 * Math.sin(ph - 0.5);
    const pull = Math.round(draw * 5);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const blink = (f >= 36 && f <= 38);

    // Billowing crimson cape behind character (waving sine contour)
    part(() => {
      const pts = [[30, 34 + bob], [35, 34 + bob], [32, 47 + bob]];
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        const w = Math.sin(ph * 2 - u * 3.1) * (1.8 + u * 2.5);
        pts.push([Math.round(28 - u * 18), Math.round(52 - u * 2 + w)]);
      }
      for (let i = 6; i >= 0; i--) {
        const u = i / 6;
        const w = Math.sin(ph * 2 - u * 3.1 - 0.4) * (1.4 + u * 2.1);
        pts.push([Math.round(30 - u * 20), Math.round(36 + u * 4 + w)]);
      }
      poly(pts, (x, y) => {
        const wave = Math.sin((x * 0.32) - ph * 2);
        if (y > 46 + bob || wave < -0.45) return COL.cp0;
        if (wave > 0.45 && y < 44) return COL.cp3;
        return y < 41 ? COL.cp2 : COL.cp1;
      });
    });

    // Quiver with feathered arrows behind shoulder
    part(() => {
      poly([[22, 27 + bob], [27, 25 + bob], [31, 41 + bob], [25, 42 + bob]], (x, y) => (x < 25 ? COL.lt2 : COL.lt1));
      seg(22, 27 + bob, 20, 21 + bob, COL.bw2, 0.7);
      seg(24, 26 + bob, 23, 20 + bob, COL.bw2, 0.7);
      box(19, 19 + bob, 2, 3, COL.fe0);
      box(22, 18 + bob, 2, 3, COL.fe1);
    });

    // Legs & tall leather boots
    part(() => {
      poly([[27, 49 + bob], [32, 49 + bob], [30, 56], [24, 56]], COL.tn0);
      poly([[24, 53], [30, 53], [31, 61], [23, 61]], (x, y) => (y > 59 ? COL.lt0 : (x < 27 ? COL.lt2 : COL.lt1)));
      box(24, 53, 6, 2, COL.lt3);
    });
    part(() => {
      poly([[34, 49 + bob], [39, 49 + bob], [42, 56], [37, 56]], COL.tn1);
      poly([[37, 53], [43, 53], [45, 61], [37, 61]], (x, y) => (y > 59 ? COL.lt0 : (x < 40 ? COL.lt2 : COL.lt1)));
      box(37, 53, 6, 2, COL.lt3);
    });

    // Green tunic & skirt hem
    part(() => {
      poly([
        [27, 35 + bob], [39, 35 + bob], [42, 49 + bob], [44, 52 + bob],
        [37, 53 + bob], [32, 51 + bob], [25, 52 + bob], [26, 46 + bob]
      ], (x, y) => {
        if (y > 50 + bob) return COL.tn0;
        if (x < 30) return COL.tn3;
        if (x > 39) return COL.tn0;
        return x < 35 ? COL.tn2 : COL.tn1;
      });
      // Cream collar & laces
      poly([[30, 35 + bob], [37, 35 + bob], [35, 39 + bob], [31, 39 + bob]], COL.cr1);
      px(33, 37 + bob, COL.lt0); px(33, 38 + bob, COL.lt0);
      // Brown belt & brass buckle
      box(27, 45 + bob, 14, 3, COL.lt1);
      box(27, 47 + bob, 14, 1, COL.lt0);
      box(34, 44 + bob, 4, 4, COL.gd1);
      box(35, 45 + bob, 2, 2, COL.lt0);
      px(35, 44 + bob, COL.gd2);
      // Diagonal strap
      seg(29, 36 + bob, 39, 45 + bob, COL.lt2, 1);
    });

    // Ponytail blowing behind head
    part(() => {
      const pw = Math.round(Math.sin(ph * 2 - 0.5) * 1.5);
      poly([
        [24, 21 + bob], [20, 22 + bob + pw], [14, 27 + bob + pw], [18, 28 + bob + pw],
        [21, 31 + bob + pw], [24, 27 + bob], [26, 24 + bob]
      ], (x, y) => (y < 24 + bob ? COL.hr3 : (y > 28 + bob ? COL.hr0 : COL.hr2)));
      // Red ribbon tie
      box(22, 20 + bob, 3, 4, COL.cp2);
      px(23, 21 + bob, COL.cp3);
    });

    // Head (3/4 right facing)
    part(() => {
      ell(33, 25 + bob, 9.6, 9.3, (x, y, u, v) => {
        if (v > 0.65 || u < -0.55) return COL.sk0;
        if (u > 0.25 && v < 0.05) return COL.sk3;
        return v < 0.25 ? COL.sk2 : COL.sk1;
      });
      // Soft cheek blush
      box(38, 28 + bob, 3, 2, COL.chk);
      box(28, 28 + bob, 2, 2, COL.chk);
      // Expressive eyes
      if (blink) {
        box(30, 26 + bob, 3, 1, COL.ey0);
        box(37, 26 + bob, 3, 1, COL.ey0);
      } else {
        box(30, 23 + bob, 3, 4, COL.ey0);
        box(31, 25 + bob, 2, 2, COL.ey1);
        px(30, 23 + bob, COL.w);
        px(31, 26 + bob, COL.ey2);
        box(37, 23 + bob, 3, 4, COL.ey0);
        box(38, 25 + bob, 2, 2, COL.ey1);
        px(37, 23 + bob, COL.w);
        px(38, 26 + bob, COL.ey2);
      }
      // Small determined mouth & brows
      box(34, 30 + bob, 3, 1, COL.hr1);
      seg(29, 22 + bob, 33, 21 + bob, COL.hr0);
      seg(36, 21 + bob, 40, 22 + bob, COL.hr0);
      // Sculpted layered chestnut hair + bangs
      poly([
        [23, 26 + bob], [22, 19 + bob], [26, 13 + bob], [33, 11 + bob],
        [41, 13 + bob], [44, 19 + bob], [42, 23 + bob], [39, 19 + bob],
        [36, 22 + bob], [33, 18 + bob], [29, 23 + bob], [26, 21 + bob], [25, 29 + bob]
      ], (x, y) => {
        if (y < 15 + bob && x > 26 && x < 39) return COL.hr3;
        if (y < 19 + bob) return COL.hr2;
        if (x > 40 || y > 24 + bob) return COL.hr0;
        return COL.hr1;
      });
      // Hair highlight tufts
      seg(27, 15 + bob, 33, 13 + bob, COL.hr3);
      seg(35, 14 + bob, 40, 16 + bob, COL.hr3);
    });

    // Red shoulder cape clasp mantle
    part(() => {
      poly([[26, 33 + bob], [41, 33 + bob], [42, 38 + bob], [35, 41 + bob], [25, 38 + bob]], (x, y) => {
        if (y > 38 + bob) return COL.cp0;
        return x < 34 ? COL.cp3 : (x > 39 ? COL.cp1 : COL.cp2);
      });
      ell(35, 36 + bob, 2.1, 2.1, (x, y, u, v) => v < 0 ? COL.gd2 : COL.gd1);
    });

    // Left arm extended forward holding the longbow
    const bowX = 48;
    part(() => {
      poly([[37, 36 + bob], [48, 36 + bob], [49, 40 + bob], [38, 40 + bob]], (x, y) => (y < 38 + bob ? COL.tn3 : COL.tn1));
      ell(bowX, 38 + bob, 2.3, 2.3, (x, y, u, v) => (v < 0 ? COL.lt3 : COL.lt1));
    });

    // Tall curved wooden longbow (flexing as string pulls!)
    const tipX = 44 - Math.round(draw * 3);
    const midX = 52;
    const strX = tipX - 5 - pull;
    part(() => {
      // Taut bowstring
      seg(tipX, 11 + bob, strX, 37 + bob, COL.st1);
      seg(tipX, 59 + bob, strX, 37 + bob, COL.st0);
      // Curved limbs
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const y = 11 + bob + u * 48;
        const b = Math.sin(u * Math.PI);
        const x = tipX + Math.pow(b, 0.72) * (midX - tipX);
        ell(x, y, 1.5, 1.3, b > 0.7 ? COL.bw2 : (u < 0.4 ? COL.bw3 : COL.bw1));
        if (Math.abs(u - 0.5) < 0.08) ell(x, y, 1.7, 1.4, COL.lt1);
      }
      // Gold limb tips
      box(tipX - 1, 10 + bob, 3, 2, COL.gd1);
      box(tipX - 1, 58 + bob, 3, 2, COL.gd1);
    });

    // Arrow notched on string
    const ay = 37 + bob;
    part(() => {
      const headX = strX + 24;
      seg(strX, ay, headX, ay, COL.bw3);
      // Feather fletching
      box(strX + 1, ay - 2, 4, 1, COL.fe0);
      box(strX + 1, ay + 2, 4, 1, COL.fe0);
      box(strX + 2, ay - 1, 3, 1, COL.fe1);
      box(strX + 2, ay + 1, 3, 1, COL.fe1);
      // Gleaming steel arrowhead
      poly([[headX, ay - 3], [headX + 5, ay], [headX, ay + 3]], (x, y) => (y <= ay ? COL.tip1 : COL.tip0));
      px(headX + 3, ay, COL.w);
    });

    // Right arm pulling bowstring back
    part(() => {
      seg(31, 37 + bob, strX + 1, ay, COL.tn2, 2.2);
      seg(31, 36 + bob, strX + 1, ay - 1, COL.tn3, 1);
      ell(strX + 1, ay, 2.3, 2.2, (x, y, u, v) => (v < 0 ? COL.lt3 : COL.lt1));
    });

    // Gentle wind breeze ticks behind cape
    if (f % 16 < 10) {
      const t = (f % 16) / 10;
      const wx = Math.round(16 - t * 9);
      seg(wx, 31 + bob, wx + 4, 31 + bob, COL.w);
      if (t < 0.7) seg(wx + 2, 48 + bob, wx + 6, 48 + bob, COL.st1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_archer_girl_16bit;
},
function(){
const char_paladin_shield_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    ar0: c32("#6b7496"), ar1: c32("#9ba8ca"), ar2: c32("#cfd8ec"), ar3: c32("#edf2fc"), ar4: c32("#fffefd"),
    gd0: c32("#7d4c14"), gd1: c32("#bd7d1e"), gd2: c32("#f0b832"), gd3: c32("#ffe46e"), gd4: c32("#fffad0"),
    bl0: c32("#183268"), bl1: c32("#2a5ab0"), bl2: c32("#5492e8"), bl3: c32("#9cd0ff"),
    sk0: c32("#d69076"), sk1: c32("#f4bca2"), sk2: c32("#ffdec8"),
    ey0: c32("#261a28"), ey1: c32("#4070c8"),
    gem0: c32("#781228"), gem1: c32("#d82a44"), gem2: c32("#ff7888"),
    dr0: c32("#36304c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 1.1);
    const shdBob = Math.round(Math.sin(ph - 0.5) * 1.4);
    const plume = Math.round(Math.sin(ph * 2 - 0.6) * 1.6);
    const sweep = ((f % 48) / 48) * 76 - 20;
    const blink = (f >= 30 && f <= 32);

    // Royal blue cape behind armor
    part(() => {
      poly([[19, 34 + bob], [35, 34 + bob], [32, 56 + bob], [14 + plume, 55 + bob], [16, 44 + bob]], (x, y) => {
        if (y > 51 + bob) return COL.bl0;
        return x < 21 ? COL.bl2 : (x > 29 ? COL.bl0 : COL.bl1);
      });
      seg(15 + plume, 52 + bob, 31, 53 + bob, COL.gd2);
    });

    // Armored sabaton boots
    part(() => {
      poly([[19, 53], [27, 53], [29, 61], [18, 61]], (x, y) => {
        if (y > 59) return COL.ar0;
        return x < 22 ? COL.ar3 : (x > 26 ? COL.ar1 : COL.ar2);
      });
      box(19, 54, 8, 2, COL.gd2);
      seg(21, 59, 27, 59, COL.gd1);
    });
    part(() => {
      poly([[30, 53], [38, 53], [40, 61], [30, 61]], (x, y) => {
        if (y > 59) return COL.ar0;
        return x < 33 ? COL.ar3 : (x > 37 ? COL.ar1 : COL.ar2);
      });
      box(30, 54, 8, 2, COL.gd2);
    });

    // White & gold breastplate + blue tabard
    part(() => {
      poly([[18, 34 + bob], [38, 34 + bob], [40, 51 + bob], [17, 51 + bob]], (x, y) => {
        if (y > 47 + bob) return COL.gd1;
        if (x < 23) return COL.ar3;
        if (x > 34) return COL.ar0;
        return x < 30 ? COL.ar2 : COL.ar1;
      });
      // Blue waist tabard panel
      poly([[25, 44 + bob], [33, 44 + bob], [34, 55 + bob], [24, 55 + bob]], (x, y) => {
        if (y > 52 + bob) return COL.gd2;
        return x < 28 ? COL.bl2 : COL.bl1;
      });
      // Chest gold trim & belt
      seg(20, 36 + bob, 29, 41 + bob, COL.gd2);
      seg(36, 36 + bob, 29, 41 + bob, COL.gd1);
      box(18, 43 + bob, 22, 3, COL.gd2);
      box(18, 45 + bob, 22, 1, COL.gd0);
      box(26, 42 + bob, 6, 4, COL.gd3);
      box(28, 43 + bob, 2, 2, COL.gem1);
    });

    // Left shoulder pauldron + gauntlet
    part(() => {
      ell(17, 36 + bob, 6.2, 4.8, (x, y, u, v) => {
        if (v > 0.4) return COL.gd1;
        return u < -0.2 ? COL.ar4 : (u > 0.35 ? COL.ar1 : COL.ar2);
      });
      seg(12, 38 + bob, 22, 38 + bob, COL.gd2);
      px(17, 34 + bob, COL.gd3);
      poly([[12, 40 + bob], [19, 40 + bob], [19, 49 + bob], [13, 49 + bob]], (x, y) => (y > 46 + bob ? COL.gd2 : (x < 15 ? COL.ar3 : COL.ar1)));
    });

    // Flowing sky-blue helmet plume
    part(() => {
      poly([
        [24, 13 + bob], [19, 10 + bob + plume], [13, 14 + bob + plume],
        [12, 20 + bob + plume], [17, 17 + bob + plume], [22, 18 + bob]
      ], (x, y) => (y < 14 + bob ? COL.bl3 : (y > 17 + bob ? COL.bl0 : COL.bl2)));
    });

    // Winged white-and-gold open paladin helm
    part(() => {
      // Face inside helm
      ell(29, 27 + bob, 7.6, 7.1, (x, y, u, v) => (v > 0.55 ? COL.sk0 : (u > 0.25 && v < 0 ? COL.sk2 : COL.sk1)));
      if (blink) {
        box(26, 27 + bob, 3, 1, COL.ey0);
        box(32, 27 + bob, 3, 1, COL.ey0);
      } else {
        box(26, 25 + bob, 3, 3, COL.ey0);
        box(27, 26 + bob, 2, 2, COL.ey1);
        px(26, 25 + bob, COL.w);
        box(32, 25 + bob, 3, 3, COL.ey0);
        box(33, 26 + bob, 2, 2, COL.ey1);
        px(32, 25 + bob, COL.w);
      }
      box(30, 30 + bob, 2, 1, COL.sk0);
      // Helmet dome & side cheek guards
      poly([
        [19, 29 + bob], [18, 20 + bob], [23, 13 + bob], [31, 12 + bob],
        [37, 15 + bob], [39, 22 + bob], [37, 30 + bob], [34, 30 + bob],
        [35, 22 + bob], [29, 23 + bob], [24, 21 + bob], [23, 30 + bob]
      ], (x, y) => {
        if (y < 16 + bob) return COL.ar4;
        if (x < 25) return COL.ar3;
        if (x > 34) return COL.ar0;
        return COL.ar2;
      });
      // Golden brow visor & tall crown crest
      seg(21, 21 + bob, 37, 22 + bob, COL.gd2, 1);
      seg(21, 22 + bob, 37, 23 + bob, COL.gd1);
      poly([[26, 13 + bob], [29, 7 + bob], [33, 13 + bob]], (x, y) => (x <= 29 ? COL.gd3 : COL.gd1));
      px(29, 8 + bob, COL.gd4);
      // Side gold wing fin on helm
      poly([[20, 21 + bob], [14, 15 + bob], [15, 20 + bob], [19, 24 + bob]], (x, y) => (y < 19 + bob ? COL.gd3 : COL.gd1));
    });

    // Huge sacred tower kite shield (front right) with animated golden guardian sweep!
    const sx = 45, sy = 40 + shdBob;
    part(() => {
      const shd = [
        [sx - 13, sy - 16], [sx, sy - 20], [sx + 13, sy - 16],
        [sx + 14, sy + 2], [sx + 9, sy + 14], [sx, sy + 21],
        [sx - 9, sy + 14], [sx - 14, sy + 2]
      ];
      poly(shd, (x, y) => {
        const lx = x - sx, ly = y - sy;
        // Edge bevel distance approx
        const edgeX = Math.abs(lx);
        const isRim = edgeX >= 10 || ly < -14 || (ly > 9 && edgeX + ly * 0.65 > 14);
        if (isRim) {
          if (lx < -2 && ly < 4) return COL.gd3;
          if (lx > 6 || ly > 12) return COL.gd0;
          return COL.gd2;
        }
        // Cross emblem
        const inVert = Math.abs(lx) <= 2 && ly >= -13 && ly <= 14;
        const inHoriz = Math.abs(ly + 2) <= 2 && Math.abs(lx) <= 9;
        let col;
        if (inVert || inHoriz) {
          col = (lx <= 0 && ly <= -1) ? COL.gd3 : (lx >= 2 || ly >= 1 ? COL.gd0 : COL.gd2);
        } else {
          col = lx < -4 ? COL.ar4 : (lx > 5 ? COL.ar1 : (ly < -4 ? COL.ar3 : COL.ar2));
        }
        // Sweeping golden guardian light band
        const d = (lx * 1.0 + ly * 0.85) - (sweep - 20);
        if (d > -3 && d < 3) {
          if (Math.abs(d) < 1.2) return COL.gd4;
          return (inVert || inHoriz) ? COL.gd4 : COL.gd3;
        }
        return col;
      });
      // Center ruby gem on cross intersection
      ell(sx, sy - 2, 2.7, 2.7, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return COL.gem2;
        return v > 0.35 ? COL.gem0 : COL.gem1;
      });
      px(sx - 1, sy - 3, COL.w);
      // Four corner gold rivets
      px(sx - 9, sy - 12, COL.gd4); px(sx + 9, sy - 12, COL.gd1);
      px(sx - 9, sy + 4, COL.gd4); px(sx + 9, sy + 4, COL.gd0);
    });

    // Right shoulder peaking behind top of shield
    part(() => {
      ell(37, 34 + bob, 4.4, 3.6, (x, y, u, v) => (v > 0.3 ? COL.gd1 : (u < 0 ? COL.ar3 : COL.ar1)));
    });

    // Guardian aura sparkles
    const s1 = (f + 2) % 48;
    if (s1 < 10) spark(57, 22 + shdBob, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1], COL.gd3, COL.gd2);
    const s2 = (f + 24) % 48;
    if (s2 < 10) spark(34, 53 + shdBob, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][s2], COL.gd4, COL.gd2);
    const s3 = (f + 12) % 48;
    if (s3 < 8) spark(46, 15 + shdBob, [0, 1, 2, 2, 1, 1, 0, 0][s3], COL.w, COL.gd3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_paladin_shield_16bit;
},
function(){
const char_ninja_kunoichi_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    pr0: c32("#231538"), pr1: c32("#3c2262"), pr2: c32("#5b388c"), pr3: c32("#8358bd"), pr4: c32("#ae84e0"),
    sc0: c32("#761224"), sc1: c32("#b41c30"), sc2: c32("#e2363c"), sc3: c32("#ff6c5c"),
    hr0: c32("#1e1630"), hr1: c32("#362652"), hr2: c32("#563b80"), hr3: c32("#8058b0"),
    sk0: c32("#d8947c"), sk1: c32("#f4c2a8"), sk2: c32("#ffe0cc"),
    ey0: c32("#241524"), ey1: c32("#d83848"),
    gd0: c32("#8f6220"), gd1: c32("#d8aa38"), gd2: c32("#fff096"),
    mt0: c32("#4d5672"), mt1: c32("#8290b0"), mt2: c32("#bfd0e8"), mt3: c32("#f2f7ff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const hop = Math.round(-Math.abs(Math.sin(ph)) * 5.2);
    const bodyTilt = Math.round(Math.sin(ph) * 1.1);
    const blink = (f >= 21 && f <= 23);

    // Streaming crimson scarf tail 1 (lower dynamic wave)
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const x = 35 - u * 27;
        const w = Math.sin(ph * 2 - u * 3.8) * (1.5 + u * 3.2);
        const y = 37 + hop + u * 5 + w;
        top.push([x, y - 2.3 + u * 0.4]);
        bot.push([x, y + 2.8 - u * 0.5]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const wave = Math.sin(x * 0.35 - ph * 2);
        if (wave > 0.4) return COL.sc3;
        if (wave < -0.5) return COL.sc0;
        return COL.sc2;
      });
    });

    // Streaming crimson scarf tail 2 (upper shorter flutter)
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        const x = 34 - u * 22;
        const w = Math.sin(ph * 2 - u * 3.2 + 0.9) * (1.5 + u * 2.5);
        const y = 34 + hop - u * 4 + w;
        top.push([x, y - 1.9]);
        bot.push([x, y + 2.1]);
      }
      poly(top.concat(bot.reverse()), (x, y) => (y < 33 + hop ? COL.sc3 : COL.sc1));
    });

    // High spiky kunoichi ponytail bouncing
    part(() => {
      const pw = Math.round(Math.sin(ph * 2 - 0.8) * 1.8);
      poly([
        [32, 16 + hop], [26, 11 + hop + pw], [19, 13 + hop + pw], [24, 16 + hop + pw],
        [18, 20 + hop + pw], [27, 20 + hop], [31, 20 + hop]
      ], (x, y) => (y < 15 + hop ? COL.hr3 : (y > 19 + hop ? COL.hr0 : COL.hr2)));
      box(30, 14 + hop, 3, 4, COL.sc2);
      px(31, 15 + hop, COL.sc3);
    });

    // Back bent leg (jumping ninja tuck)
    const lt = Math.round(Math.sin(ph) * 1.5);
    part(() => {
      poly([[31, 46 + hop], [27, 52 + hop + lt], [23, 57 + hop + lt], [27, 59 + hop + lt], [33, 53 + hop], [36, 47 + hop]], (x, y) => {
        if (y > 53 + hop + lt) return COL.pr0;
        return x < 28 ? COL.pr2 : COL.pr1;
      });
      seg(25, 55 + hop + lt, 30, 56 + hop + lt, COL.sc2);
    });

    // Front springy leg
    part(() => {
      poly([[40, 45 + hop], [47, 50 + hop], [49, 57 + hop - lt], [44, 59 + hop - lt], [42, 52 + hop], [37, 48 + hop]], (x, y) => {
        if (y > 54 + hop - lt) return COL.pr0;
        return x < 44 ? COL.pr3 : COL.pr1;
      });
      seg(43, 53 + hop - lt, 48, 53 + hop - lt, COL.sc2);
      seg(44, 56 + hop - lt, 49, 56 + hop - lt, COL.sc1);
    });

    // Purple shinobi tunic torso
    part(() => {
      poly([
        [32 + bodyTilt, 33 + hop], [46 + bodyTilt, 33 + hop], [46, 46 + hop],
        [49, 50 + hop], [41, 49 + hop], [36, 48 + hop], [30, 50 + hop], [33, 44 + hop]
      ], (x, y) => {
        if (y > 46 + hop) return COL.pr0;
        if (x < 36) return COL.pr3;
        if (x > 44) return COL.pr0;
        return COL.pr2;
      });
      // Crimson waist sash
      box(32, 42 + hop, 15, 3, COL.sc2);
      box(32, 44 + hop, 15, 1, COL.sc0);
      px(39, 43 + hop, COL.gd2);
      // Shoulder strap & white cloth chest edge
      seg(34 + bodyTilt, 34 + hop, 43, 42 + hop, COL.pr4);
    });

    // Left off-hand raised behind holding small kunai
    part(() => {
      poly([[33, 35 + hop], [25, 38 + hop], [24, 42 + hop], [31, 40 + hop]], (x, y) => (y < 38 + hop ? COL.pr3 : COL.pr1));
      ell(24, 40 + hop, 2.2, 2.1, COL.sk1);
      // Off-hand kunai angled down-left
      seg(22, 42 + hop, 16, 48 + hop, COL.mt2, 0.8);
      px(17, 47 + hop, COL.mt3);
    });

    // Head with masked scarf & golden forehead plate
    part(() => {
      ell(39 + bodyTilt, 24 + hop, 9.2, 8.8, (x, y, u, v) => (v > 0.4 ? COL.sc1 : (u > 0.25 && v < 0 ? COL.sk2 : COL.sk1)));
      // Hair framing face
      poly([
        [30 + bodyTilt, 23 + hop], [30 + bodyTilt, 16 + hop], [35 + bodyTilt, 12 + hop],
        [43 + bodyTilt, 13 + hop], [49 + bodyTilt, 18 + hop], [48 + bodyTilt, 24 + hop],
        [45 + bodyTilt, 20 + hop], [40 + bodyTilt, 22 + hop], [36 + bodyTilt, 19 + hop], [32 + bodyTilt, 24 + hop]
      ], (x, y) => (y < 16 + hop ? COL.hr3 : (x > 46 ? COL.hr0 : COL.hr2)));
      // Golden headband plate
      box(31 + bodyTilt, 17 + hop, 16, 3, COL.sc2);
      box(37 + bodyTilt, 16 + hop, 7, 4, COL.gd1);
      box(38 + bodyTilt, 17 + hop, 5, 2, COL.gd2);
      px(39 + bodyTilt, 17 + hop, COL.w);
      // Fierce kunoichi eyes
      if (blink) {
        box(35 + bodyTilt, 24 + hop, 3, 1, COL.ey0);
        box(42 + bodyTilt, 24 + hop, 3, 1, COL.ey0);
      } else {
        box(35 + bodyTilt, 22 + hop, 3, 3, COL.ey0);
        px(36 + bodyTilt, 24 + hop, COL.ey1);
        px(35 + bodyTilt, 22 + hop, COL.w);
        box(42 + bodyTilt, 22 + hop, 3, 3, COL.ey0);
        px(43 + bodyTilt, 24 + hop, COL.ey1);
        px(42 + bodyTilt, 22 + hop, COL.w);
      }
      // Red ninja face mask covering lower face & neck
      poly([
        [31 + bodyTilt, 26 + hop], [48 + bodyTilt, 26 + hop], [47 + bodyTilt, 33 + hop],
        [39 + bodyTilt, 35 + hop], [31 + bodyTilt, 33 + hop]
      ], (x, y) => {
        if (y > 31 + hop) return COL.sc0;
        if (x < 37 + bodyTilt) return COL.sc3;
        return COL.sc2;
      });
      seg(33 + bodyTilt, 29 + hop, 45 + bodyTilt, 30 + hop, COL.sc0);
    });

    // Right throwing arm holding primary gleaming steel kunai
    const ky = 36 + hop;
    part(() => {
      seg(45, 35 + hop, 51, ky + 1, COL.pr2, 2.3);
      ell(52, ky + 1, 2.2, 2.1, COL.sk1);
      // Kunai ring & red grip wrap
      box(48, ky, 3, 3, COL.sc2);
      px(49, ky + 1, COL.K);
      seg(51, ky + 1, 55, ky - 2, COL.sc1, 0.9);
      // Sharp diamond blade pointing up-right
      poly([[53, ky - 3], [63, ky - 9], [58, ky], [55, ky + 1]], (x, y) => {
        return (x - y > 22 - hop) ? COL.mt3 : (x > 57 ? COL.mt2 : COL.mt0);
      });
      seg(54, ky - 2, 62, ky - 8, COL.w);
    });

    // Gleaming kunai glint sparkle + motion speed lines
    const s = (f + 4) % 48;
    if (s < 10) spark(62, ky - 11, [0, 1, 2, 2, 2, 1, 1, 0, 0, 0][s], COL.mt3, COL.mt2);
    if (hop < -2) {
      seg(21, 61, 29, 61, COL.pr4);
      seg(35, 62, 46, 62, COL.pr3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_ninja_kunoichi_16bit;
},
function(){
const char_pirate_sailor_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sk0: c32("#c87c5c"), sk1: c32("#e8a27c"), sk2: c32("#fcc6a0"),
    chk: c32("#ee7d7d"),
    bd0: c32("#6c1420"), bd1: c32("#a81c2c"), bd2: c32("#de3438"), bd3: c32("#ff6c5c"),
    hr0: c32("#20161b"), hr1: c32("#3f2722"), hr2: c32("#664032"),
    sh0: c32("#182448"), sh1: c32("#2a407a"), sh2: c32("#d8d4ca"), sh3: c32("#faf8f2"),
    vs0: c32("#3a1e12"), vs1: c32("#64341e"), vs2: c32("#925230"),
    gd0: c32("#8f5c14"), gd1: c32("#d8a22c"), gd2: c32("#ffe466"), gd3: c32("#fff8c0"),
    bt0: c32("#261614"), bt1: c32("#4a2b20"), bt2: c32("#784834"),
    pn0: c32("#262236"), pn1: c32("#423c58"), pn2: c32("#625a7e"),
    mt0: c32("#54627e"), mt1: c32("#8ea2c2"), mt2: c32("#cddcf0"), mt3: c32("#ffffff"),
    mtH: c32("#422014")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const laugh = Math.round(Math.sin(ph * 2) * 1.1);
    const raise = Math.round(Math.sin(ph) * 2.5);
    const flutter = Math.sin(ph * 2 - 0.8) * 2.2;
    const glintPos = ((f % 48) / 48) * 26 - 4;

    // Bandana fluttering ends on left
    part(() => {
      poly([
        [22, 22 + laugh], [14, 20 + laugh + flutter], [9, 25 + laugh + flutter],
        [15, 25 + laugh + flutter * 0.7], [11, 30 + laugh + flutter], [18, 28 + laugh + flutter * 0.5],
        [23, 26 + laugh]
      ], (x, y) => (y < 23 + laugh ? COL.bd3 : (y > 27 + laugh ? COL.bd0 : COL.bd2)));
    });

    // Trousers & cuffed pirate sea boots
    part(() => {
      poly([[23, 49 + laugh], [30, 49 + laugh], [29, 56], [22, 56]], (x, y) => (x < 25 ? COL.pn2 : COL.pn1));
      poly([[21, 54], [30, 54], [31, 61], [20, 61]], (x, y) => (y > 59 ? COL.bt0 : (x < 25 ? COL.bt2 : COL.bt1)));
      box(21, 53, 9, 3, COL.bt2);
    });
    part(() => {
      poly([[33, 49 + laugh], [41, 49 + laugh], [43, 56], [35, 56]], (x, y) => (x < 38 ? COL.pn2 : COL.pn0));
      poly([[35, 54], [44, 54], [45, 61], [35, 61]], (x, y) => (y > 59 ? COL.bt0 : (x < 39 ? COL.bt2 : COL.bt1)));
      box(35, 53, 9, 3, COL.bt2);
    });

    // Left arm resting jauntily at hip
    part(() => {
      poly([[23, 37 + laugh], [17, 42 + laugh], [20, 47 + laugh], [25, 44 + laugh]], (x, y) => (y % 4 < 2 ? COL.sh1 : COL.sh2));
      ell(21, 46 + laugh, 2.3, 2.2, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Striped sailor shirt, open vest, red sash & belt
    part(() => {
      poly([[23, 35 + laugh], [42, 35 + laugh], [43, 50 + laugh], [22, 50 + laugh]], (x, y) => {
        const stripe = ((y - laugh) % 6) < 3;
        if (x < 27) return stripe ? COL.sh1 : COL.sh3;
        if (x > 38) return stripe ? COL.sh0 : COL.sh2;
        return stripe ? COL.sh1 : COL.sh3;
      });
      // Open brown leather vest sides
      poly([[22, 35 + laugh], [28, 35 + laugh], [27, 46 + laugh], [21, 46 + laugh]], (x, y) => (x < 25 ? COL.vs2 : COL.vs1));
      poly([[37, 35 + laugh], [43, 35 + laugh], [44, 46 + laugh], [38, 46 + laugh]], (x, y) => (x > 41 ? COL.vs0 : COL.vs1));
      px(26, 39 + laugh, COL.gd2); px(26, 43 + laugh, COL.gd2);
      px(39, 39 + laugh, COL.gd1); px(39, 43 + laugh, COL.gd1);
      // Red waist sash + brass belt buckle
      box(21, 45 + laugh, 23, 4, COL.bd2);
      box(21, 45 + laugh, 12, 1, COL.bd3);
      box(21, 48 + laugh, 23, 1, COL.bd0);
      box(30, 44 + laugh, 6, 5, COL.gd1);
      box(31, 45 + laugh, 4, 3, COL.vs0);
      px(31, 44 + laugh, COL.gd3);
      // Small tucked scabbard at left hip
      seg(15, 50 + laugh, 24, 47 + laugh, COL.vs0, 1.3);
      px(14, 50 + laugh, COL.gd2);
    });

    // Head with cheerful pirate grin & red bandana
    part(() => {
      ell(32, 26 + laugh, 9.8, 9.2, (x, y, u, v) => (v > 0.55 || u < -0.5 ? COL.sk0 : (u > 0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      // Messy dark hair tufts peeking under bandana
      poly([[22, 25 + laugh], [24, 28 + laugh], [26, 24 + laugh]], COL.hr1);
      poly([[41, 24 + laugh], [43, 28 + laugh], [39, 24 + laugh]], COL.hr0);
      // Cheerful rosy cheeks
      box(25, 29 + laugh, 3, 2, COL.chk);
      box(36, 29 + laugh, 3, 2, COL.chk);
      // Joyful squinting/happy eyes + wide toothy laugh!
      seg(27, 25 + laugh, 28, 24 + laugh, COL.K); seg(28, 24 + laugh, 30, 25 + laugh, COL.K);
      seg(34, 25 + laugh, 35, 24 + laugh, COL.K); seg(35, 24 + laugh, 37, 25 + laugh, COL.K);
      poly([[29, 29 + laugh], [36, 29 + laugh], [35, 33 + laugh], [30, 33 + laugh]], (x, y) => (y === 29 + laugh || y === 30 + laugh ? COL.w : COL.bd1));
      // Gold hoop earring
      ell(22, 30 + laugh, 1.8, 1.8, COL.gd2);
      px(22, 30 + laugh, COL.K);
      // Red bandana with light crease folds & white dots
      poly([
        [21, 24 + laugh], [22, 17 + laugh], [27, 12 + laugh], [36, 12 + laugh],
        [42, 16 + laugh], [43, 23 + laugh], [36, 21 + laugh], [28, 21 + laugh]
      ], (x, y) => {
        if (y < 16 + laugh) return COL.bd3;
        if (y > 20 + laugh && x > 34) return COL.bd0;
        return COL.bd2;
      });
      seg(23, 21 + laugh, 41, 20 + laugh, COL.bd1);
      px(27, 15 + laugh, COL.sh3); px(35, 16 + laugh, COL.sh3); px(31, 18 + laugh, COL.sh3);
      // Side knot
      ell(22, 22 + laugh, 2.3, 2.3, COL.bd1);
      px(21, 21 + laugh, COL.bd3);
    });

    // Right arm raising curved cutlass/saber jauntily!
    const hx = 49, hy = 31 + laugh - raise;
    part(() => {
      seg(41, 36 + laugh, hx - 1, hy + 2, COL.sh2, 2.6);
      seg(41, 35 + laugh, hx - 1, hy + 1, COL.sh1, 1.3);
      // Saber curved silver blade pointing up-right
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const bx = hx + 2 + u * 8 - Math.sin(u * Math.PI) * 2.2;
        const by = hy - 2 - u * 18;
        const w = u < 0.7 ? 2.1 : (1 - u) * 7;
        const lit = Math.abs(i - glintPos) < 2.2;
        ell(bx, by, Math.max(0.8, w * 0.75), 1.3, (x, y, pxu) => {
          if (lit) return COL.mt3;
          return pxu < 0 ? COL.mt2 : COL.mt0;
        });
      }
      // Curved brass basket guard & hilt
      seg(hx - 2, hy + 3, hx + 2, hy - 3, COL.mtH, 1.1);
      seg(hx - 1, hy - 3, hx + 5, hy + 1, COL.gd2, 1.1);
      px(hx + 4, hy + 1, COL.gd3);
      seg(hx - 1, hy + 3, hx + 4, hy + 2, COL.gd1, 0.9);
      // Hand gripping saber
      ell(hx, hy, 2.5, 2.4, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Sparkling sea-sun glints near saber blade
    const s = (f + 10) % 48;
    if (s < 10) spark(57, 13 - raise, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s], COL.mt3, COL.gd2);
    const s2 = (f + 32) % 48;
    if (s2 < 8) spark(20, 31 + laugh, [0, 1, 2, 2, 1, 1, 0, 0][s2], COL.gd3, COL.gd1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_pirate_sailor_16bit;
},
function(){
const char_bakery_staff_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sk0: c32("#d89278"), sk1: c32("#f4bca0"), sk2: c32("#ffdec8"),
    chk: c32("#f48d94"),
    hr0: c32("#3d1f16"), hr1: c32("#6b3622"), hr2: c32("#9c5634"), hr3: c32("#cc8050"),
    bg0: c32("#9c8364"), bg1: c32("#c8ad88"), bg2: c32("#e6cfa8"), bg3: c32("#f8ebd0"),
    bl0: c32("#c8bfa8"), bl1: c32("#eae2d0"), bl2: c32("#fcf8ee"),
    ap0: c32("#3e1e12"), ap1: c32("#64341e"), ap2: c32("#8a4c2e"), ap3: c32("#b46e46"),
    bs0: c32("#542d14"), bs1: c32("#8c5024"), bs2: c32("#bc783a"), bs3: c32("#e0a45c"),
    br0: c32("#7c3b14"), br1: c32("#b8621c"), br2: c32("#e4902e"), br3: c32("#f8c25c"), br4: c32("#fff0b0"),
    sh0: c32("#341c14"), sh1: c32("#5c3424"),
    arm0: c32("#ffe8a0"), arm1: c32("#fff8dc"),
    ey0: c32("#2a1a24"), ey1: c32("#6c422c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function baguette(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let i = -9; i <= 9; i++) {
        const bx = cx + ca * i, by = cy + sa * i;
        const r = i < -6 || i > 6 ? 1.8 : 2.9;
        ell(bx, by, r, r * 0.9, (x, y, u, v) => {
          if (v > 0.45) return COL.br0;
          if (v > 0.1) return COL.br1;
          return v < -0.45 ? COL.br3 : COL.br2;
        });
      }
      // Classic diagonal bakery score slashes + flour dusting
      for (const s of [-5, -1, 3, 6]) {
        const sx = cx + ca * s, sy = cy + sa * s;
        seg(sx - sa * 1.5 - 1, sy + ca * 1.5 - 1, sx + sa * 1.5 + 1, sy - ca * 1.5 + 1, COL.br0);
        px(sx, sy - 1, COL.br4);
      }
    }, COL.br0);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.abs(Math.sin(ph)) * -2);
    const sway = Math.round(Math.sin(ph) * 0.8);
    const blink = (f >= 32 && f <= 34);

    // Shoes & legs
    part(() => {
      box(22, 52, 6, 6, COL.bg0);
      ell(24, 58, 4.4, 2.7, (x, y, u, v) => (v > 0.35 ? COL.sh0 : COL.sh1));
    });
    part(() => {
      box(34, 52, 6, 6, COL.bg1);
      ell(37, 58, 4.4, 2.7, (x, y, u, v) => (v > 0.35 ? COL.sh0 : COL.sh1));
    });

    // Cream blouse + brown apron body
    part(() => {
      poly([[19, 34 + bob], [42, 34 + bob], [45, 53 + bob], [16, 53 + bob]], (x, y) => {
        if (y > 49 + bob) return ((x + y) % 4 < 2) ? COL.bg2 : COL.bg0;
        return x < 26 ? COL.bl2 : (x > 37 ? COL.bl0 : COL.bl1);
      });
      // Puffy cream sleeves
      ell(18, 39 + bob, 4.4, 4.8, (x, y, u, v) => (u < -0.1 ? COL.bl2 : COL.bl1));
      ell(43, 39 + bob, 4.4, 4.8, (x, y, u, v) => (u > 0.2 ? COL.bl0 : COL.bl1));
      // Warm brown apron bib & straps
      poly([[22, 34 + bob], [26, 34 + bob], [27, 41 + bob], [23, 41 + bob]], COL.ap2);
      poly([[35, 34 + bob], [39, 34 + bob], [38, 41 + bob], [34, 41 + bob]], COL.ap1);
      poly([[21, 39 + bob], [40, 39 + bob], [43, 52 + bob], [18, 52 + bob]], (x, y) => {
        if (y > 49 + bob) return COL.ap0;
        if (x < 26) return COL.ap3;
        if (x > 36) return COL.ap0;
        return COL.ap2;
      });
      // Collar bow & apron seam
      box(29, 34 + bob, 3, 2, COL.bg2);
      px(30, 34 + bob, COL.br2);
    });

    // Kerchief tie tails behind head
    part(() => {
      poly([[18, 22 + bob], [12, 26 + bob + sway], [16, 28 + bob + sway], [20, 25 + bob]], COL.bg1);
      poly([[19, 23 + bob], [14, 30 + bob + sway], [19, 30 + bob + sway], [21, 26 + bob]], COL.bg0);
    });

    // Head with soft chestnut bob hair & beige triangular kerchief (三角巾)
    part(() => {
      // Bob hair back sides
      ell(30, 25 + bob, 11.4, 10.2, (x, y, u, v) => (v > 0.5 ? COL.hr0 : COL.hr1));
      // Face
      ell(30, 26 + bob, 9.2, 8.6, (x, y, u, v) => (v > 0.6 ? COL.sk0 : (u < -0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      // Rosy cheeks
      box(23, 28 + bob, 3, 2, COL.chk);
      box(35, 28 + bob, 3, 2, COL.chk);
      // Warm cheerful eyes
      if (blink) {
        box(25, 26 + bob, 3, 1, COL.ey0);
        box(33, 26 + bob, 3, 1, COL.ey0);
      } else {
        box(25, 24 + bob, 3, 4, COL.ey0);
        px(26, 26 + bob, COL.ey1); px(25, 24 + bob, COL.w);
        box(33, 24 + bob, 3, 4, COL.ey0);
        px(34, 26 + bob, COL.ey1); px(33, 24 + bob, COL.w);
      }
      // Big warm bakery smile
      seg(28, 30 + bob, 33, 30 + bob, COL.K);
      box(29, 31 + bob, 3, 1, COL.chk);
      // Layered bangs
      poly([
        [20, 24 + bob], [21, 18 + bob], [26, 15 + bob], [34, 15 + bob],
        [39, 19 + bob], [40, 25 + bob], [37, 21 + bob], [33, 23 + bob],
        [29, 20 + bob], [25, 22 + bob], [22, 20 + bob]
      ], (x, y) => (y < 18 + bob ? COL.hr3 : (x > 36 ? COL.hr0 : COL.hr2)));
      // Beige triangular kerchief (三角巾) wrapping crown!
      poly([
        [18, 22 + bob], [20, 14 + bob], [26, 10 + bob], [34, 10 + bob],
        [40, 14 + bob], [42, 22 + bob], [35, 19 + bob], [25, 19 + bob]
      ], (x, y) => {
        if (y > 19 + bob) return COL.bg0;
        if (y < 13 + bob) return COL.bg3;
        return x < 28 ? COL.bg2 : COL.bg1;
      });
      seg(20, 19 + bob, 40, 19 + bob, COL.bg0);
      seg(23, 12 + bob, 35, 12 + bob, COL.bg3);
    });

    // Fresh golden French baguettes poking out of woven basket!
    const bx = 43, by = 43 + bob;
    baguette(bx - 1, by - 8, -1.15);
    baguette(bx + 4, by - 9, -0.95);
    baguette(bx + 8, by - 6, -0.78);

    // Woven wicker basket held in front-right
    part(() => {
      poly([[bx - 12, by - 3], [bx + 13, by - 3], [bx + 10, by + 10], [bx - 9, by + 10]], (x, y) => {
        const wy = y - (by - 3);
        const wx = x - (bx - 12);
        const weave = (Math.floor(wy / 3) + Math.floor(wx / 4)) % 2;
        if (wy < 2) return COL.bs3;
        if (wy > 10 || wx > 20) return COL.bs0;
        return weave ? COL.bs2 : COL.bs1;
      });
      // Basket rim braid
      box(bx - 13, by - 4, 27, 3, COL.bs3);
      box(bx - 13, by - 2, 27, 1, COL.bs0);
      for (let i = -11; i < 13; i += 3) px(bx + i, by - 3, COL.bs1);
    });

    // Cute hands hugging basket sides
    part(() => {
      ell(bx - 11, by + 2, 2.8, 2.6, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });
    part(() => {
      ell(bx + 11, by + 1, 2.8, 2.6, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Warm rising aroma steam wisps & golden bread sparkles!
    for (let s = 0; s < 3; s++) {
      const t = (f + s * 16) % 48;
      const u = t / 48;
      const sx = bx - 2 + s * 6 + Math.sin(u * Math.PI * 3 + s) * 2.1;
      const sy = Math.round(by - 15 - u * 16);
      if (u < 0.85 && sy >= 5) {
        part(() => {
          px(sx, sy, COL.arm1);
          px(sx + 1, sy - 1, COL.arm0);
          if (u < 0.5) px(sx, sy + 1, COL.w);
        }, null);
      }
    }
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][sp];
      if (r > 0) part(() => {
        const cx = 56, cy = 22;
        px(cx, cy, COL.w);
        for (let k = 1; k <= r; k++) { px(cx - k, cy, COL.br4); px(cx + k, cy, COL.br4); px(cx, cy - k, COL.br4); px(cx, cy + k, COL.br4); }
      }, COL.br1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_bakery_staff_16bit;
},
function(){
const char_florist_staff_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sk0: c32("#d89078"), sk1: c32("#f4bca2"), sk2: c32("#ffdec8"),
    chk: c32("#f48fa0"),
    hr0: c32("#542d18"), hr1: c32("#8f5228"), hr2: c32("#c47c3e"), hr3: c32("#ebb26c"),
    sh0: c32("#d8d0bc"), sh1: c32("#f6f2e4"),
    ap0: c32("#184828"), ap1: c32("#2a763c"), ap2: c32("#44a450"), ap3: c32("#78ce6e"),
    lf0: c32("#195026"), lf1: c32("#2f883c"), lf2: c32("#64c052"),
    wr0: c32("#a88664"), wr1: c32("#d4b48e"), wr2: c32("#f2dfc0"),
    rb0: c32("#a82238"), rb1: c32("#ea485c"), rb2: c32("#ff94a2"),
    tp0: c32("#a41c3c"), tp1: c32("#ec4460"), tp2: c32("#ff8ca2"),
    pk0: c32("#b84878"), pk1: c32("#f478a8"), pk2: c32("#ffc0d8"),
    sf0: c32("#b86812"), sf1: c32("#f4a61e"), sf2: c32("#ffda46"), sf3: c32("#fff4a0"),
    sd0: c32("#3a1e10"), sd1: c32("#68381c"),
    bt0: c32("#382016"), bt1: c32("#643c26"), bt2: c32("#925c3c"),
    ey0: c32("#281a24"), ey1: c32("#4e7c38")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tulip(cx, cy, c0, c1, c2) {
    part(() => {
      poly([
        [cx - 4, cy - 2], [cx - 3, cy - 6], [cx - 1, cy - 3],
        [cx, cy - 7], [cx + 1, cy - 3], [cx + 3, cy - 6], [cx + 4, cy - 2],
        [cx + 3, cy + 2], [cx - 3, cy + 2]
      ], (x, y) => {
        if (y > cy) return c0;
        return x < cx ? c2 : c1;
      });
      px(cx - 2, cy - 3, COL.w);
    }, c0);
  }
  function sunflower(cx, cy) {
    part(() => {
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI * 2 / 10;
        const px0 = cx + Math.cos(a) * 5.2, py0 = cy + Math.sin(a) * 5.2;
        ell(px0, py0, 2.2, 2.2, k < 5 ? COL.sf2 : COL.sf1);
      }
      ell(cx, cy, 3.2, 3.2, (x, y, u, v) => ((x + y) % 2 ? COL.sd0 : COL.sd1));
      px(cx - 1, cy - 1, COL.sf3);
    }, COL.sf0);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1);
    const sway = Math.round(Math.sin(ph) * 1.4);
    const blink = (f >= 24 && f <= 26);

    // Boots & legs
    part(() => {
      box(20, 52, 6, 5, COL.wr0);
      ell(22, 58, 4.3, 2.6, (x, y, u, v) => (v > 0.3 ? COL.bt0 : COL.bt1));
    });
    part(() => {
      box(31, 52, 6, 5, COL.wr1);
      ell(34, 58, 4.3, 2.6, (x, y, u, v) => (v > 0.3 ? COL.bt0 : COL.bt1));
    });

    // Cream collared shirt + botanical green apron
    part(() => {
      poly([[17, 34 + bob], [39, 34 + bob], [42, 53 + bob], [14, 53 + bob]], (x, y) => (x < 24 ? COL.sh1 : COL.sh0));
      ell(16, 39 + bob, 4, 4.5, COL.sh1);
      // Green apron
      poly([[20, 34 + bob], [24, 34 + bob], [24, 41 + bob], [20, 41 + bob]], COL.ap2);
      poly([[32, 34 + bob], [36, 34 + bob], [36, 41 + bob], [32, 41 + bob]], COL.ap1);
      poly([[19, 38 + bob], [38, 38 + bob], [41, 52 + bob], [16, 52 + bob]], (x, y) => {
        if (y > 49 + bob) return COL.ap0;
        if (x < 24) return COL.ap3;
        if (x > 34) return COL.ap0;
        return COL.ap2;
      });
      // Apron front pocket
      box(22, 44 + bob, 11, 5, COL.ap1);
      seg(22, 44 + bob, 32, 44 + bob, COL.ap3);
      px(25, 43 + bob, COL.rb1); px(28, 43 + bob, COL.sf2);
      // Cute white collar
      poly([[23, 34 + bob], [33, 34 + bob], [28, 38 + bob]], COL.sh1);
    });

    // Head with sunny smile & leaf hairclip
    part(() => {
      // Hair back waves
      ell(28, 25 + bob, 11.4, 10.6, (x, y, u, v) => (v > 0.5 ? COL.hr0 : COL.hr1));
      poly([[18, 28 + bob], [16, 35 + bob], [22, 33 + bob]], COL.hr1);
      // Face
      ell(28, 25 + bob, 9.2, 8.6, (x, y, u, v) => (v > 0.6 ? COL.sk0 : (u < -0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      box(21, 27 + bob, 3, 2, COL.chk);
      box(33, 27 + bob, 3, 2, COL.chk);
      if (blink) {
        box(23, 25 + bob, 3, 1, COL.ey0);
        box(31, 25 + bob, 3, 1, COL.ey0);
      } else {
        box(23, 23 + bob, 3, 4, COL.ey0);
        px(24, 25 + bob, COL.ey1); px(23, 23 + bob, COL.w);
        box(31, 23 + bob, 3, 4, COL.ey0);
        px(32, 25 + bob, COL.ey1); px(31, 23 + bob, COL.w);
      }
      seg(26, 29 + bob, 31, 29 + bob, COL.K);
      box(27, 30 + bob, 3, 1, COL.rb1);
      // Honey-brown layered hair
      poly([
        [17, 25 + bob], [17, 17 + bob], [23, 11 + bob], [33, 11 + bob],
        [39, 17 + bob], [39, 25 + bob], [36, 20 + bob], [32, 22 + bob],
        [28, 18 + bob], [24, 22 + bob], [20, 19 + bob]
      ], (x, y) => (y < 15 + bob ? COL.hr3 : (x > 36 ? COL.hr0 : COL.hr2)));
      seg(22, 14 + bob, 31, 13 + bob, COL.hr3);
      // Tiny green leaf hairclip
      ell(21, 16 + bob, 2.5, 1.5, COL.lf2);
      px(20, 16 + bob, COL.lf1);
    });

    // Big cheerful wrapped bouquet (tulips + sunflower!)
    const fx = 47 + sway, fy = 33 + bob;
    // Wrapping paper cone
    part(() => {
      poly([[fx - 12, fy + 1], [fx + 12, fy + 1], [fx + 3, fy + 22], [fx - 3, fy + 22]], (x, y) => {
        if (y > fy + 14) return COL.wr0;
        return x < fx ? COL.wr2 : COL.wr1;
      });
      // Leafy greenery
      ell(fx - 7, fy - 1, 5.5, 4, COL.lf1);
      ell(fx + 7, fy - 1, 5.5, 4, COL.lf0);
      ell(fx, fy - 4, 6, 4.5, COL.lf2);
      // Coral bow ribbon around waist of bouquet
      box(fx - 6, fy + 11, 13, 3, COL.rb1);
      ell(fx - 4, fy + 12, 3, 2, COL.rb2);
      ell(fx + 4, fy + 12, 3, 2, COL.rb1);
      px(fx, fy + 12, COL.rb0);
    });

    // Flowers bursting out
    tulip(fx - 9, fy - 7, COL.tp0, COL.tp1, COL.tp2);
    tulip(fx + 9, fy - 6, COL.pk0, COL.pk1, COL.pk2);
    sunflower(fx, fy - 8);

    // Hands holding bouquet forward
    part(() => {
      ell(fx - 6, fy + 12, 2.6, 2.4, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });
    part(() => {
      ell(fx + 6, fy + 11, 2.5, 2.3, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Floating twinkling flower petals!
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const u = t / 48;
      const px0 = Math.round(fx - 10 + i * 10 + Math.sin(u * Math.PI * 2 + i) * 3.5);
      const py0 = Math.round(fy - 14 + u * 16);
      if (px0 >= 3 && px0 <= N - 4 && py0 >= 3 && py0 <= N - 4) {
        part(() => {
          px(px0, py0, i === 1 ? COL.sf2 : (i === 0 ? COL.pk2 : COL.tp2));
          px(px0 + 1, py0, i === 1 ? COL.sf3 : COL.w);
        }, null);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_florist_staff_16bit;
},
function(){
const char_train_driver_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    nv0: c32("#121a36"), nv1: c32("#1f2e5e"), nv2: c32("#304a8c"), nv3: c32("#4c70be"), nv4: c32("#78a2e8"),
    vs0: c32("#0c1020"), vs1: c32("#2a3250"), vs2: c32("#6a7aa0"),
    gd0: c32("#8f5d16"), gd1: c32("#d8a428"), gd2: c32("#ffe466"), gd3: c32("#fff8c0"),
    rd0: c32("#8a1828"), rd1: c32("#d4323c"),
    sk0: c32("#d89076"), sk1: c32("#f4baa0"), sk2: c32("#ffdec8"),
    hr0: c32("#201620"), hr1: c32("#3d2930"),
    gl0: c32("#c4c8d8"), gl1: c32("#e8ecf6"), gl2: c32("#ffffff"),
    sh0: c32("#14121c"), sh1: c32("#302c40"), sh2: c32("#54506c"),
    ey0: c32("#241824")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const nod = (f >= 6 && f <= 18) ? -1 : 0;
    const snap = Math.round(Math.sin(ph) > 0.35 ? -2 : 0);
    const sheen = ((f % 48) / 48) * 34 - 8;
    const blink = (f >= 34 && f <= 36);

    // Crisp trousers & shiny black shoes
    part(() => {
      poly([[21, 50], [28, 50], [27, 57], [20, 57]], (x, y) => (x < 24 ? COL.nv2 : COL.nv0));
      ell(23, 59, 4.8, 2.6, (x, y, u, v) => (v > 0.35 ? COL.sh0 : (u < -0.2 && v < -0.2 ? COL.sh2 : COL.sh1)));
    });
    part(() => {
      poly([[31, 50], [39, 50], [40, 57], [32, 57]], (x, y) => (x < 35 ? COL.nv2 : COL.nv0));
      ell(37, 59, 4.9, 2.6, (x, y, u, v) => (v > 0.35 ? COL.sh0 : (u < -0.2 && v < -0.2 ? COL.sh2 : COL.sh1)));
    });

    // Left arm crisply at side with white cotton glove
    part(() => {
      poly([[19, 36], [14, 43], [16, 49], [22, 46]], (x, y) => (x < 17 ? COL.nv3 : COL.nv1));
      ell(17, 49, 2.7, 2.6, (x, y, u, v) => (v < 0 ? COL.gl2 : COL.gl0));
    });

    // Crisp navy uniform jacket with gold buttons & red tie
    part(() => {
      poly([[19, 34], [39, 34], [41, 51], [18, 51]], (x, y) => {
        if (y > 47) return COL.nv0;
        if (x < 24) return COL.nv3;
        if (x > 35) return COL.nv0;
        return COL.nv2;
      });
      // White shirt V & red tie
      poly([[26, 34], [34, 34], [30, 40]], COL.w);
      seg(30, 35, 30, 42, COL.rd1, 1);
      px(30, 42, COL.rd0);
      // Shoulder epaulets with gold stripes
      box(19, 34, 6, 2, COL.gd2);
      box(34, 34, 6, 2, COL.gd1);
      // Double-breasted brass buttons
      px(26, 42, COL.gd2); px(33, 42, COL.gd2);
      px(26, 46, COL.gd2); px(33, 46, COL.gd2);
      // Belt
      box(19, 48, 21, 2, COL.sh0);
      box(28, 48, 4, 2, COL.gd2);
    });

    // Head with earnest expression
    part(() => {
      ell(30, 26 + nod, 9.1, 8.5, (x, y, u, v) => (v > 0.6 ? COL.sk0 : (u > 0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      // Neatly cropped dark hair at temples
      poly([[20, 23 + nod], [21, 28 + nod], [23, 25 + nod]], COL.hr1);
      poly([[38, 23 + nod], [39, 28 + nod], [36, 24 + nod]], COL.hr0);
      if (blink) {
        box(26, 26 + nod, 3, 1, COL.ey0);
        box(33, 26 + nod, 3, 1, COL.ey0);
      } else {
        box(26, 24 + nod, 3, 3, COL.ey0);
        px(26, 24 + nod, COL.w);
        box(33, 24 + nod, 3, 3, COL.ey0);
        px(33, 24 + nod, COL.w);
      }
      seg(25, 22 + nod, 29, 22 + nod, COL.hr0);
      seg(32, 22 + nod, 36, 22 + nod, COL.hr0);
      box(29, 30 + nod, 4, 1, COL.sk0);
      px(32, 29 + nod, COL.sk0);
    });

    // Iconic peaked navy train conductor cap with glossy visor & gold emblem
    part(() => {
      // High flared crown
      poly([
        [18, 21 + nod], [16, 13 + nod], [23, 9 + nod], [37, 9 + nod],
        [44, 13 + nod], [41, 21 + nod]
      ], (x, y) => {
        const d = (x - 18) + (y - 9) * 0.4 - sheen;
        if (Math.abs(d) < 2) return COL.nv4;
        if (y < 13 + nod) return COL.nv3;
        if (x > 37) return COL.nv0;
        return COL.nv2;
      });
      // Gold hat cord & emblem
      box(19, 17 + nod, 22, 2, COL.gd1);
      box(19, 17 + nod, 12, 1, COL.gd2);
      ell(30, 14 + nod, 2.8, 2.4, (x, y, u, v) => (v < 0 ? COL.gd3 : COL.gd1));
      px(30, 14 + nod, COL.gd0);
      // Glossy curved visor projecting forward
      poly([[20, 20 + nod], [42, 20 + nod], [44, 23 + nod], [22, 23 + nod]], (x, y) => {
        const d = (x - 20) - sheen;
        if (Math.abs(d) < 2.2) return COL.vs2;
        return y === 20 + nod ? COL.vs1 : COL.vs0;
      });
    });

    // Pointing right arm ("Shisa Kanko" index finger check!) in crisp white glove!
    const pxTip = 58, pyTip = 33 + snap;
    part(() => {
      seg(38, 37, 50, 36 + snap, COL.nv2, 2.8);
      seg(38, 35, 50, 34 + snap, COL.nv3, 1.2);
      // Gold cuff stripes
      seg(47, 33 + snap, 47, 39 + snap, COL.gd2);
      // Crisp white glove palm + extended index finger!
      ell(52, 35 + snap, 3.2, 3.0, (x, y, u, v) => (v > 0.35 ? COL.gl0 : COL.gl2));
      seg(53, 34 + snap, pxTip, pyTip, COL.gl2, 1.3);
      px(pxTip, pyTip, COL.w);
      px(54, 32 + snap, COL.gl1);
    });

    // Crisp sparkles on cap badge & pointing fingertip
    const s1 = (f + 4) % 48;
    if (s1 < 10) spark(pxTip + 2, pyTip - 5, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1], COL.gd3, COL.gd1);
    const s2 = (f + 28) % 48;
    if (s2 < 10) spark(35, 11 + nod, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][s2], COL.w, COL.nv4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_train_driver_16bit;
},
function(){
const char_lifeguard_beach_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sk0: c32("#be704c"), sk1: c32("#e0986c"), sk2: c32("#f7be94"),
    hr0: c32("#2c1812"), hr1: c32("#542d1a"), hr2: c32("#80492b"), hr3: c32("#ab6840"),
    rd0: c32("#781422"), rd1: c32("#be2230"), rd2: c32("#ea3c3e"), rd3: c32("#ff7466"),
    nv0: c32("#182448"), nv1: c32("#28407e"), nv2: c32("#4468b4"),
    or0: c32("#9c3410"), or1: c32("#df5a18"), or2: c32("#ff8828"), or3: c32("#ffc058"),
    sv0: c32("#6a7896"), sv1: c32("#aebed8"), sv2: c32("#f2f7ff"),
    gl0: c32("#161c2e"), gl1: c32("#384a70"),
    ey0: c32("#241620"),
    yl0: c32("#ffe45c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.K);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.round(Math.max(0, Math.sin(ph * 2)) * -3);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 2)) * -3);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -1.2);
    const blink = (f >= 28 && f <= 30);

    // Energetic stepping legs + sandals
    part(() => {
      poly([[22, 48 + bob], [29, 48 + bob], [28, 56 + stepL], [21, 56 + stepL]], (x, y) => (x < 25 ? COL.sk2 : COL.sk0));
      ell(24, 58 + stepL, 4.4, 2.3, COL.nv1);
      box(21, 57 + stepL, 6, 1, COL.rd2);
    });
    part(() => {
      poly([[32, 48 + bob], [39, 48 + bob], [40, 56 + stepR], [33, 56 + stepR]], (x, y) => (x < 36 ? COL.sk2 : COL.sk0));
      ell(37, 58 + stepR, 4.4, 2.3, COL.nv0);
      box(34, 57 + stepR, 6, 1, COL.rd2);
    });

    // Navy swim trunks
    part(() => {
      poly([[20, 45 + bob], [41, 45 + bob], [42, 52 + bob], [31, 51 + bob], [19, 52 + bob]], (x, y) => {
        if (x < 24) return COL.nv2;
        if (x > 37) return COL.nv0;
        return COL.nv1;
      });
      box(20, 45 + bob, 21, 2, COL.nv2);
      px(30, 46 + bob, COL.w); px(31, 47 + bob, COL.w);
    });

    // Left muscular arm raised slightly
    part(() => {
      poly([[21, 35 + bob], [14, 38 + bob], [15, 45 + bob], [22, 42 + bob]], (x, y) => (y < 39 + bob ? COL.sk2 : COL.sk1));
      box(17, 35 + bob, 5, 4, COL.rd2);
      ell(17, 45 + bob, 2.6, 2.4, COL.sk1);
    });

    // Red lifeguard T-shirt with white cross & hanging silver whistle!
    part(() => {
      poly([[20, 33 + bob], [41, 33 + bob], [41, 46 + bob], [20, 46 + bob]], (x, y) => {
        if (y > 43 + bob) return COL.rd0;
        if (x < 26) return COL.rd3;
        if (x > 35) return COL.rd0;
        return COL.rd2;
      });
      // White collar trim & chest emblem
      seg(26, 33 + bob, 35, 33 + bob, COL.w, 1);
      box(28, 38 + bob, 5, 2, COL.w);
      box(29, 36 + bob, 3, 6, COL.w);
      // Whistle lanyard cord
      seg(27, 34 + bob, 30, 41 + bob, COL.nv0);
      seg(34, 34 + bob, 30, 41 + bob, COL.nv0);
      // Silver whistle!
      ell(30, 42 + bob, 2.4, 2.1, (x, y, u, v) => (v < -0.2 ? COL.sv2 : COL.sv0));
      box(32, 41 + bob, 2, 2, COL.sv1);
    });

    // Head with sunny spiky hair & sporty sunglasses pushed up
    part(() => {
      ell(30, 24 + bob, 9.5, 8.8, (x, y, u, v) => (v > 0.55 || u < -0.5 ? COL.sk0 : (u > 0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      if (blink) {
        box(26, 24 + bob, 3, 1, COL.ey0);
        box(33, 24 + bob, 3, 1, COL.ey0);
      } else {
        box(26, 22 + bob, 3, 3, COL.ey0); px(26, 22 + bob, COL.w);
        box(33, 22 + bob, 3, 3, COL.ey0); px(33, 22 + bob, COL.w);
      }
      // Dependable bright grin
      poly([[27, 28 + bob], [35, 28 + bob], [33, 30 + bob], [29, 30 + bob]], COL.w);
      // Spiky sporty brown hair
      poly([
        [19, 23 + bob], [18, 17 + bob], [23, 11 + bob], [29, 8 + bob],
        [33, 11 + bob], [40, 12 + bob], [42, 18 + bob], [40, 24 + bob],
        [36, 19 + bob], [31, 20 + bob], [26, 19 + bob], [22, 22 + bob]
      ], (x, y) => (y < 14 + bob ? COL.hr3 : (x > 37 ? COL.hr0 : COL.hr2)));
      // Sunglasses resting on forehead
      box(22, 16 + bob, 7, 4, COL.gl0);
      box(32, 16 + bob, 7, 4, COL.gl0);
      box(29, 17 + bob, 3, 1, COL.gl0);
      seg(23, 17 + bob, 25, 19 + bob, COL.gl1);
      seg(33, 17 + bob, 35, 19 + bob, COL.gl1);
      px(23, 16 + bob, COL.sv2); px(33, 16 + bob, COL.sv2);
    });

    // Bright orange rescue tube (torpedo buoy) hugged cleanly on right side!
    const tb = Math.round(Math.sin(ph * 2 - 0.5) * 1.1);
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const tx = 48 + Math.sin(u * Math.PI) * 1.8;
        const ty = 22 + tb + u * 30;
        const rx = u < 0.14 || u > 0.86 ? 3.1 : 5.2;
        ell(tx, ty, rx, 2.0, (x, y, pxu) => {
          if (pxu < -0.35) return COL.or3;
          if (pxu > 0.45) return COL.or0;
          return pxu < 0.1 ? COL.or2 : COL.or1;
        });
      }
      // Strap band across tube
      seg(43, 35 + tb, 55, 36 + tb, COL.nv0, 1.3);
      seg(43, 45 + tb, 54, 46 + tb, COL.nv0, 1.0);
    });

    // Right arm hugging the rescue tube
    part(() => {
      seg(39, 36 + bob, 47, 41 + tb, COL.sk1, 2.6);
      seg(39, 35 + bob, 47, 40 + tb, COL.sk2, 1.0);
      box(37, 34 + bob, 5, 4, COL.rd2);
      ell(47, 41 + tb, 2.7, 2.5, COL.sk1);
    });

    // Whistle sparkle glint!
    const s = (f + 6) % 48;
    if (s < 10) spark(29, 43 + bob, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s], COL.sv2, COL.yl0);
    const s2 = (f + 26) % 48;
    if (s2 < 8) spark(46, 25 + tb, [0, 1, 2, 2, 1, 1, 0, 0][s2], COL.w, COL.or3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_lifeguard_beach_16bit;
},
function(){
const char_baseball_batter_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    bl0: c32("#14285c"), bl1: c32("#224494"), bl2: c32("#3b6fd0"), bl3: c32("#76a8f2"),
    un0: c32("#bfc8dc"), un1: c32("#e2e8f4"), un2: c32("#fcfdff"),
    sk0: c32("#d89076"), sk1: c32("#f4bca0"), sk2: c32("#ffdec8"),
    hr0: c32("#261a18"), hr1: c32("#4d3228"),
    bt0: c32("#6e441e"), bt1: c32("#a86e34"), bt2: c32("#dc9e58"), bt3: c32("#f8d294"),
    gr0: c32("#1e1a28"), gr1: c32("#403c52"),
    rd0: c32("#b02432"), rd1: c32("#ea4854"),
    sh0: c32("#181e30"), sh1: c32("#304068"),
    ey0: c32("#241620")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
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
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const flex = Math.round(Math.sin(ph) * 1.4);
    const wobble = Math.sin(ph * 2) * 0.24;
    const blink = (f >= 40 && f <= 42);

    // Legs in athletic batting crouch (striped socks + cleats!)
    part(() => {
      poly([[27, 48 + flex], [34, 48 + flex], [29, 57], [22, 57]], (x, y) => {
        if (y > 53) return (y % 2 === 0 ? COL.bl1 : COL.un2);
        return (x % 4 === 0 ? COL.bl2 : COL.un1);
      });
      ell(25, 59, 5.2, 2.7, (x, y, u, v) => (v > 0.3 ? COL.sh0 : COL.sh1));
      px(22, 61, COL.un2); px(26, 61, COL.un2);
    });
    part(() => {
      poly([[37, 48 + flex], [44, 48 + flex], [49, 57], [42, 57]], (x, y) => {
        if (y > 53) return (y % 2 === 0 ? COL.bl1 : COL.un2);
        return (x % 4 === 0 ? COL.bl2 : COL.un1);
      });
      ell(46, 59, 5.2, 2.7, (x, y, u, v) => (v > 0.3 ? COL.sh0 : COL.sh1));
      px(43, 61, COL.un2); px(47, 61, COL.un2);
    });

    // Blue-and-white pinstripe jersey torso
    part(() => {
      poly([[26, 33 + flex], [45, 33 + flex], [46, 49 + flex], [25, 49 + flex]], (x, y) => {
        if (y > 46 + flex) return COL.bl1;
        if (x % 4 === 0) return COL.bl2;
        if (x < 31) return COL.un2;
        if (x > 41) return COL.un0;
        return COL.un1;
      });
      // Blue raglan collar & waist belt
      seg(29, 33 + flex, 42, 33 + flex, COL.bl1, 1);
      box(25, 45 + flex, 21, 3, COL.bl0);
      box(33, 45 + flex, 5, 3, COL.un2);
      // Small red accent chest number/trim
      box(37, 38 + flex, 4, 5, COL.rd1);
    });

    // Focused batter head looking right toward pitch
    part(() => {
      ell(36, 25 + flex, 9.0, 8.6, (x, y, u, v) => (v > 0.55 ? COL.sk0 : (u > 0.25 && v < 0 ? COL.sk2 : COL.sk1)));
      // Hair peeking back
      box(27, 25 + flex, 4, 4, COL.hr1);
      // Sharp focused eyes looking right
      if (blink) {
        box(35, 25 + flex, 3, 1, COL.ey0);
        box(41, 25 + flex, 3, 1, COL.ey0);
      } else {
        box(35, 23 + flex, 3, 3, COL.ey0); px(36, 23 + flex, COL.w);
        box(41, 23 + flex, 3, 3, COL.ey0); px(42, 23 + flex, COL.w);
      }
      seg(34, 21 + flex, 38, 22 + flex, COL.hr0);
      seg(40, 22 + flex, 44, 21 + flex, COL.hr0);
      box(38, 29 + flex, 4, 1, COL.sk0);
    });

    // Royal blue batting helmet with ear flap & glossy shine!
    part(() => {
      poly([
        [25, 27 + flex], [25, 18 + flex], [30, 12 + flex], [39, 12 + flex],
        [45, 17 + flex], [46, 22 + flex], [34, 21 + flex], [32, 28 + flex]
      ], (x, y) => {
        if (y < 15 + flex) return COL.bl3;
        if (x > 42 || y > 24 + flex) return COL.bl0;
        return COL.bl1;
      });
      // Helmet brim projecting forward-right
      poly([[38, 19 + flex], [50, 20 + flex], [49, 23 + flex], [37, 22 + flex]], (x, y) => (y === 20 + flex ? COL.bl3 : COL.bl0));
      // Ear flap & white rim highlight
      ell(29, 25 + flex, 3.3, 3.5, (x, y, u, v) => (u < -0.2 ? COL.bl2 : COL.bl0));
      px(29, 25 + flex, COL.K);
      seg(29, 14 + flex, 37, 13 + flex, COL.w);
      // Team emblem on front crown
      px(41, 16 + flex, COL.w); px(42, 16 + flex, COL.w); px(41, 17 + flex, COL.rd1);
    });

    // Wooden maple bat cocked over back-left shoulder, swinging smoothly to time the pitch!
    const gx = 28, gy = 31 + flex;
    const ang = -2.28 + wobble;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let i = -3; i <= 25; i++) {
        const bx = gx + ca * i, by = gy + sa * i;
        if (i < 5) {
          ell(bx, by, 1.4, 1.4, (x, y) => (i % 2 === 0 ? COL.gr1 : COL.gr0));
        } else {
          const r = 1.4 + (i - 5) / 20 * 2.1;
          ell(bx, by, r, r * 0.9, (x, y, u, v) => {
            if (u < -0.25 && v < 0.1) return COL.bt3;
            if (v > 0.35) return COL.bt0;
            return u < 0.15 ? COL.bt2 : COL.bt1;
          });
        }
      }
      // Knob cap
      ell(gx - ca * 4, gy - sa * 4, 1.8, 1.8, COL.bt1);
    });

    // Arms & batting gloves gripping the bat handle
    part(() => {
      seg(27, 35 + flex, gx, gy + 1, COL.bl1, 2.3);
      seg(42, 35 + flex, gx + 4, gy + 3, COL.bl2, 2.3);
      ell(gx + 1, gy + 1, 2.7, 2.6, (x, y, u, v) => (v < 0 ? COL.un2 : COL.rd1));
      ell(gx + 4, gy + 3, 2.5, 2.4, (x, y, u, v) => (v < 0 ? COL.un2 : COL.rd1));
    });

    // Subtle timing motion arcs behind bat tip!
    const tipX = Math.round(gx + ca * 24), tipY = Math.round(gy + sa * 24);
    if (Math.abs(Math.cos(ph * 2)) > 0.45 && tipX > 6 && tipY > 6) {
      seg(tipX - 3, tipY - 1, tipX - 5, tipY + 3, COL.un2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_baseball_batter_16bit;
}
]);

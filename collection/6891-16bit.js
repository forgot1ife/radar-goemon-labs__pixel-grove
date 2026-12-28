window.pixelBatch("6891-16bit",[
function(){
const amethyst_spell_wand_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function poly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(b, i, j, typeof fn === "function" ? fn((px - minX) / w, (py - minY) / h) : fn, grp);
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pset(b, i, j, typeof fn === "function" ? fn(t, side, d / r) : fn, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#261829");
  const BARK = [hex("#786554"), hex("#a69380"), hex("#cfc0ad"), hex("#ede3d4"), hex("#fffaf2")];
  const GOLD = [hex("#5e3e14"), hex("#a67322"), hex("#e3b642"), hex("#fff0a6")];
  const AMET = [hex("#2e0d4d"), hex("#5c1d8f"), hex("#8e3bcc"), hex("#be6bf0"), hex("#e6b3ff"), hex("#ffffff")];
  const SPARK_OUT = hex("#45176e");

  function outCol(nc) {
    if (nc === AMET[4] || nc === AMET[5] || nc === AMET[3]) return SPARK_OUT;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const shinePos = ((t + 10) % 36) / 36;

    // Anchor coordinates: bottom-left pommel (13, 59) -> neck (41, 31) -> crystal apex (54, 18)
    const x0 = 14, y0 = 58 + bob;
    const x1 = 42, y1 = 30 + bob;

    // 1. Twisted pale birch/ash white-wood wand shaft
    const segs = 26;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const sx = x0 + (x1 - x0) * f + Math.sin(f * Math.PI * 2.5) * 1.0;
      const sy = y0 + (y1 - y0) * f - Math.sin(f * Math.PI * 2.5) * 1.0;
      const rad = 2.6 + (1 - f) * 0.4 + (f > 0.85 ? (f - 0.85) * 12 : 0) + (f < 0.08 ? 1.8 : 0);
      const nx = x0 + (x1 - x0) * (f + 0.04);
      const ny = y0 + (y1 - y0) * (f + 0.04);
      capsule(b, sx, sy, nx, ny, rad, (_u, side) => {
        // Spiraling twisted pale wood grooves!
        const twist = Math.sin(f * 26.0 + side * 2.4);
        const l = -side * 0.65 + twist * 0.34;
        if (twist < -0.78) return BARK[0];
        if (l > 0.56) return BARK[4];
        if (l > 0.22) return BARK[3];
        if (l > -0.14) return BARK[2];
        return BARK[1];
      }, 1);
    }

    // Small golden wire collar clasp wrapping neck below crystal cradle
    capsule(b, 39, 32 + bob, 42, 29 + bob, 3.8, (_u, side) => {
      if (side < -0.35) return GOLD[3];
      if (side < 0.15) return GOLD[2];
      if (side < 0.55) return GOLD[1];
      return GOLD[0];
    }, 2);
    capsule(b, 37, 34 + bob, 39.5, 31.5 + bob, 3.4, (_u, side) => (side < -0.2 ? GOLD[3] : GOLD[1]), 2);

    // 2. Back pale-wood cradle prong embracing left/top edge of crystal
    const cx = 48, cy = 23 + bob;
    poly(b, [
      [39, 28 + bob], [40, 21 + bob], [45, 16 + bob], [43, 21 + bob], [43, 28 + bob]
    ], (_u, v) => (v < 0.45 ? BARK[3] : BARK[1]), 2);

    // 3. Large faceted glowing amethyst crystal cluster!
    // Left smaller crystal shard
    poly(b, [[44, 24 + bob], [39, 17 + bob], [44, 15 + bob], [47, 21 + bob]], (u) => (u < 0.5 ? AMET[3] : AMET[1]), 3);
    // Right smaller crystal shard
    poly(b, [[49, 27 + bob], [57, 24 + bob], [55, 29 + bob], [48, 30 + bob]], (u) => (u < 0.5 ? AMET[2] : AMET[0]), 3);
    // Main hero hexagonal pointed amethyst facets
    const tip = [57, 13 + bob];
    const topL = [45, 15 + bob];
    const midL = [42, 23 + bob];
    const bot = [46, 30 + bob];
    const botR = [54, 28 + bob];
    const midR = [58, 19 + bob];
    const ridge1 = [49, 20 + bob];
    const ridge2 = [53, 24 + bob];

    poly(b, [tip, topL, ridge1], AMET[4], 4);
    poly(b, [topL, midL, bot, ridge1], AMET[3], 4);
    poly(b, [tip, ridge1, ridge2, midR], AMET[2], 4);
    poly(b, [ridge1, bot, botR, ridge2], AMET[1], 4);
    poly(b, [ridge2, botR, midR], AMET[0], 4);

    // Crisp bright facet edge ridges & traveling diagonal crystal glint!
    const drawEdge = (p0, p1, col) => {
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        pset(b, Math.round(p0[0] + (p1[0] - p0[0]) * f), Math.round(p0[1] + (p1[1] - p0[1]) * f), col, 4);
      }
    };
    drawEdge(tip, ridge1, AMET[5]);
    drawEdge(topL, ridge1, AMET[4]);
    drawEdge(ridge1, bot, AMET[2]);
    // Animated gleam sweeping across upper crystal facet
    const gl = shinePos;
    if (gl > 0.15 && gl < 0.72) {
      const gf = (gl - 0.15) / 0.57;
      const gx = Math.round(45 + gf * 10);
      const gy = Math.round(24 - gf * 8 + bob);
      pset(b, gx, gy, AMET[5], 4);
      pset(b, gx + 1, gy, AMET[5], 4);
      pset(b, gx, gy - 1, AMET[4], 4);
    }
    pset(b, Math.round(54), Math.round(17 + bob), AMET[5], 4);
    pset(b, Math.round(53), Math.round(18 + bob), AMET[5], 4);

    // 4. Front curved pale-wood claw prong cradling lower-right side of crystal
    poly(b, [
      [43, 32 + bob], [50, 32 + bob], [55, 28 + bob], [52, 26 + bob], [48, 29 + bob], [43, 28 + bob]
    ], (u, v) => (u > 0.65 || v < 0.35 ? BARK[4] : BARK[2]), 5);

    // Tiny pommel amethyst jewel dot embedded in bottom-left handle cap
    pset(b, 12, Math.round(60 + bob), AMET[4], 5);
    pset(b, 13, Math.round(60 + bob), AMET[2], 5);

    // 5. Floating purple & pure-white magic stars drifting upward from crystal tip!
    const stars = [
      { ox: 56, oy: 12, off: 0, dx: 4, dy: -6, col: AMET[5] },
      { ox: 44, oy: 13, off: 9, dx: -5, dy: -7, col: AMET[4] },
      { ox: 60, oy: 20, off: 18, dx: 3, dy: -8, col: AMET[4] },
      { ox: 50, oy: 11, off: 27, dx: -2, dy: -5, col: AMET[5] }
    ];
    for (const s of stars) {
      const a = (t + s.off) % 36;
      if (a < 24) {
        const p = a / 24;
        const sx = s.ox + s.dx * p;
        const sy = s.oy + s.dy * p + Math.sin(p * Math.PI * 2) * 1.2;
        if (sx >= 5 && sx <= 66 && sy >= 5 && sy <= 66) {
          if (a >= 5 && a <= 12) star(b, sx, sy, 2, AMET[3], s.col, 9);
          else if (a >= 2 && a <= 17) star(b, sx, sy, 1, s.col === AMET[5] ? AMET[4] : AMET[3], AMET[5], 9);
          else pset(b, Math.round(sx), Math.round(sy), s.col, 9);
        }
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amethyst_spell_wand_16bit;
},
function(){
const ripe_fig_cut_half_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col;
          b.g[i] = 255;
        }
      }
    }
  }

  // Smooth plump pear/teardrop signed distance approximation in local coords (y: -1 top stem to +1 base)
  function figShape(lx, ly, sx, sy) {
    const y = ly / sy;
    if (y < -1.0 || y > 1.0) return 2;
    const bulb = Math.sin(((y + 1.0) * 0.5) * Math.PI);
    const pear = 0.24 + 0.80 * Math.pow((y + 1.0) * 0.5, 0.72) * Math.pow(bulb, 0.45);
    const hw = Math.max(0.08, pear) * sx;
    return Math.abs(lx) / hw;
  }

  const b = mkBuf(sz);
  const K = hex("#261224");
  const SKIN = [hex("#240e29"), hex("#471c4f"), hex("#70306e"), hex("#9c528f"), hex("#c988b8"), hex("#f0cce6")];
  const PITH = [hex("#ba9d82"), hex("#e6d1ba"), hex("#fff6e8")];
  const RUBY = [hex("#4d0a22"), hex("#851536"), hex("#bf2648"), hex("#e64d5c"), hex("#ff887d"), hex("#ffd1c4")];
  const SEED = [hex("#d99e32"), hex("#ffdc75"), hex("#fff5c2")];
  const LEAF = [hex("#163820"), hex("#2b6330"), hex("#4f9946"), hex("#84c960"), hex("#c2ed98")];
  const STEM = [hex("#4a2d1b"), hex("#784e2e"), hex("#ad7a4d")];

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const leafSway = Math.sin(ph) * 0.14;
    const glint = (t + 6) % 36;

    // 1. Gently swaying green fig leaf behind upper fig
    const lpx = 31, lpy = 24;
    const ca = Math.cos(-0.65 + leafSway), sa = Math.sin(-0.65 + leafSway);
    for (let y = 5; y < 44; y++) {
      for (let x = 22; x < 68; x++) {
        const dx = x + 0.5 - lpx, dy = y + 0.5 - lpy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (lx < -2 || lx > 29) continue;
        const u = lx / 29;
        // Scalloped 3-lobed fig leaf silhouette
        const lobe = Math.sin(u * Math.PI) * 11.5 * (0.72 + 0.34 * Math.abs(Math.sin(u * Math.PI * 2.5)));
        if (Math.abs(ly) > lobe) continue;
        const vein = Math.abs(ly) < 0.7 || Math.abs(Math.abs(ly) - (lx - 4) * 0.52) < 0.65 && (lx > 5 && lx < 22);
        const shade = -ly * 0.055 + (1 - u) * 0.25;
        let lc;
        if (vein) lc = LEAF[4];
        else if (shade > 0.58) lc = LEAF[3];
        else if (shade > 0.15) lc = LEAF[2];
        else if (shade > -0.25) lc = LEAF[1];
        else lc = LEAF[0];
        pset(b, x, y, lc, 1);
      }
    }

    // 2. Whole ripe purple fig tilted softly behind left
    const wcx = 26, wcy = 38;
    const wca = Math.cos(0.32), wsa = Math.sin(0.32);
    for (let y = 14; y < 60; y++) {
      for (let x = 7; x < 44; x++) {
        const dx = x + 0.5 - wcx, dy = y + 0.5 - wcy;
        const lx = dx * wca + dy * wsa;
        const ly = -dx * wsa + dy * wca;
        const d = figShape(lx, ly, 15.2, 20.0);
        if (d > 1.0) continue;
        const v = (ly + 20) / 40;
        const rib = Math.sin((lx / Math.max(2, 14)) * 9.5) * 0.16;
        const l = - (lx / 15) * 0.55 - (v - 0.35) * 0.55 + (1 - d) * 0.45 + rib;
        let sc;
        if (l > 0.78) sc = SKIN[5];
        else if (l > 0.55) sc = SKIN[4];
        else if (l > 0.30) sc = SKIN[3];
        else if (l > 0.02) sc = SKIN[2];
        else if (l > -0.25) sc = SKIN[1];
        else sc = SKIN[0];
        // Subtle green-olive blush near top stem neck
        if (v < 0.18 && l > 0.05) sc = LEAF[2];
        pset(b, x, y, sc, 2);
      }
    }
    // Woody short stem anchored firmly atop whole fig neck
    for (let i = 0; i < 6; i++) {
      pset(b, 20 - (i >> 2), 23 - i, STEM[i < 2 ? 1 : 2], 2);
      pset(b, 21 - (i >> 2), 23 - i, STEM[0], 2);
    }

    // 3. Hero foreground cut-half ripe fig showing vivid deep ruby-crimson flesh!
    const fcx = 43, fcy = 41;
    const fca = Math.cos(-0.20), fsa = Math.sin(-0.20);
    for (let y = 16; y < 65; y++) {
      for (let x = 22; x < 64; x++) {
        const dx = x + 0.5 - fcx, dy = y + 0.5 - fcy;
        const lx = dx * fca + dy * fsa;
        const ly = -dx * fsa + dy * fca;
        const d = figShape(lx, ly, 17.5, 21.0);
        if (d > 1.0) continue;

        let col;
        if (d > 0.855) {
          // Deep velvety purple outer peel rim
          col = lx < 0 && ly < 4 ? SKIN[3] : (lx < 4 ? SKIN[2] : SKIN[0]);
          if (lx < -5 && ly < 0 && d > 0.9) col = SKIN[4];
        } else if (d > 0.72) {
          // Creamy-ivory tender inner pith ring!
          col = (lx < 0 && ly < 6) ? PITH[2] : (d < 0.8 ? PITH[1] : PITH[0]);
        } else {
          // Juicy deep crimson-ruby radiating fig flesh!
          const cdx = lx / 11.2;
          const cdy = (ly - 3.0) / 13.0;
          const cr = Math.hypot(cdx, cdy);
          const ang = Math.atan2(cdy, cdx);
          const strand = Math.sin(ang * 14.0) * 0.22;
          // Tiny tiny central hollow nectar pocket
          if (cr < 0.14) {
            col = RUBY[0];
          } else {
            const shade = (1 - cr) * 0.65 - cdy * 0.2 + strand * 0.4;
            if (shade > 0.72) col = RUBY[4];
            else if (shade > 0.40) col = RUBY[3];
            else if (shade > 0.12) col = RUBY[2];
            else if (shade > -0.15) col = RUBY[1];
            else col = RUBY[0];

            // Radiating golden-amber fig seeds nested throughout the ruby pulp!
            const seedGrid = (Math.abs(Math.sin(ang * 11.0)) > 0.91 && Math.abs(Math.sin(cr * 11.5 + ang * 2)) > 0.82 && cr > 0.24 && cr < 0.88);
            if (seedGrid) col = cr < 0.55 ? SEED[2] : SEED[1];
          }
          // Glossy wet sheen bands across upper ruby flesh
          const sweep = ((x + y) - (glint * 2.2 + 44));
          if (Math.abs(sweep) < 2.2 && d < 0.68 && cr > 0.2 && lx < 4) {
            col = RUBY[5];
          }
        }
        pset(b, x, y, col, 3);
      }
    }
    // Woody stem anchored firmly atop cut fig apex
    for (let i = 0; i < 6; i++) {
      pset(b, 39 + (i >> 2), 23 - i, STEM[2], 3);
      pset(b, 40 + (i >> 2), 23 - i, STEM[1], 3);
    }

    // Crisp juicy specular gleam dots on both figs
    pset(b, 17, 31, SKIN[5], 4);
    pset(b, 16, 32, SKIN[5], 4);
    pset(b, 16, 34, SKIN[4], 4);
    pset(b, 38, 41, RUBY[5], 4);
    pset(b, 39, 41, RUBY[5], 4);
    pset(b, 37, 43, RUBY[5], 4);

    // Subtle wet sparkle winking near cut ruby cheek!
    if (glint >= 4 && glint <= 12) {
      star(b, 36, 37, glint >= 6 && glint <= 9 ? 2 : 1, RUBY[5], hex("#ffffff"), 9);
    }
    if (t >= 20 && t <= 27) {
      star(b, 19, 28, 1, SKIN[5], hex("#ffffff"), 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ripe_fig_cut_half_16bit;
},
function(){
const forged_pruning_shears_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function disc(b, cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / r, v = (j + 0.5 - cy) / r;
        if (u * u + v * v <= 1) {
          pset(b, i, j, typeof fn === "function" ? fn(u, v) : fn, grp);
        }
      }
    }
  }
  function poly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(b, i, j, typeof fn === "function" ? fn((px - minX) / w, (py - minY) / h, px, py) : fn, grp);
      }
    }
  }
  function lineW(b, x0, y0, x1, y1, w, col, grp = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const hr = Math.ceil(w * 0.5);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      for (let oy = -hr; oy <= hr; oy++) {
        for (let ox = -hr; ox <= hr; ox++) {
          if (Math.hypot(ox, oy) <= w * 0.5 + 0.2) pset(b, px + ox, py + oy, col, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col;
          b.g[i] = 255;
        }
      }
    }
  }

  function rotPts(pts, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
  }
  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [cx + x * ca - y * sa, cy + x * sa + y * ca];
  }

  const b = mkBuf(sz);
  const K = hex("#26141a");
  const STEEL = [hex("#2d3645"), hex("#58677a"), hex("#8fa2b8"), hex("#c7d6e6"), hex("#f2f8ff"), hex("#ffffff")];
  const RED = [hex("#520e19"), hex("#911a26"), hex("#cf3338"), hex("#f26156"), hex("#ffa69b")];
  const BRASS = [hex("#5e3812"), hex("#a87020"), hex("#e6b342"), hex("#fff09e")];

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    // Crisp energetic double-snip "choki!" cycle (hero open-ready pose at f0!)
    let open = 0.28;
    let snipFlash = false;
    let glintSweep = -1;
    if (t <= 4) open = 0.28 - (t / 4) * 0.22;
    else if (t === 5) { open = 0.0; snipFlash = true; }
    else if (t <= 10) open = ((t - 5) / 5) * 0.30;
    else if (t <= 14) open = 0.30 - ((t - 10) / 4) * 0.30;
    else if (t === 15) { open = 0.0; snipFlash = true; }
    else if (t <= 22) { open = ((t - 15) / 7) * 0.28; glintSweep = (t - 15) / 7; }
    else if (t <= 30) open = 0.28;
    else open = 0.28 + Math.sin(((t - 30) / 6) * Math.PI) * 0.04;

    // Pivot sits comfortably near center so blades reach up-right, handles down-left!
    const px = 37, py = 35;
    const baseAng = -Math.PI * 0.26; // pointing upper-right
    const angA = baseAng - open * 0.85; // upper sharp cutting blade
    const angB = baseAng + open * 0.85; // lower curved hook counter-blade

    // 1. Coiled steel volute spring tucked between the two ergonomic handles!
    const sA = rotPt(-12, 3.5, px, py, angA);
    const sB = rotPt(-12, -3.5, px, py, angB);
    const coils = 5;
    for (let i = 0; i < coils; i++) {
      const f = i / (coils - 1);
      const sx = sA[0] + (sB[0] - sA[0]) * f;
      const sy = sA[1] + (sB[1] - sA[1]) * f;
      const off = (i % 2 === 0 ? 1.8 : -1.8);
      const nx = (sB[1] - sA[1]) / Math.max(1, Math.hypot(sB[0] - sA[0], sB[1] - sA[1]));
      const ny = -(sB[0] - sA[0]) / Math.max(1, Math.hypot(sB[0] - sA[0], sB[1] - sA[1]));
      lineW(b, sx - nx * off, sy - ny * off, sx + nx * off, sy + ny * off, 1.5, i % 2 ? STEEL[3] : STEEL[1], 1);
    }

    // 2. Lower curved parrot-beak anvil hook counter-blade + lower red handle
    const hookBlade = rotPts([
      [-4, 1.2], [7, 2.5], [16, 4.2], [22, 1.8], [20, -1.2], [14, -2.2], [5, -1.5], [-4, -1.5]
    ], px, py, angB);
    poly(b, hookBlade, (u, v) => (v > 0.65 ? STEEL[0] : (u > 0.6 ? STEEL[2] : STEEL[1])), 2);

    const handleB = rotPts([
      [-3, -2], [-14, -6], [-24, -10.5], [-28, -8.5], [-26, -3.5], [-15, 0], [-3, 2.5]
    ], px, py, angB);
    poly(b, handleB, (_u, v) => (v < 0.28 ? RED[4] : (v < 0.62 ? RED[2] : (v < 0.85 ? RED[1] : RED[0]))), 3);

    // 3. Upper wide sharp bypass slicing blade + upper red handle
    const sharpBlade = rotPts([
      [-4, -2.5], [5, -6], [15, -6.5], [25, -2.2], [20, 1.6], [10, 2.4], [0, 2.0], [-4, 1.2]
    ], px, py, angA);
    poly(b, sharpBlade, (u, v, x, y) => {
      if (glintSweep >= 0) {
        const gTarget = 34 + glintSweep * 28;
        if (Math.abs((x - y * 0.4) - (gTarget - 14)) < 2.1) return STEEL[5];
      }
      if (v > 0.68) return STEEL[5]; // razor bright beveled cutting edge
      if (v > 0.46) return STEEL[3];
      if (u < 0.35) return STEEL[2];
      return v < 0.22 ? STEEL[1] : STEEL[3];
    }, 4);

    // Upper forged tang neck & ergonomic red handle
    const handleA = rotPts([
      [-3, -2.5], [-14, 1.0], [-25, 5.8], [-28, 9.8], [-23, 11.5], [-12, 6.8], [-3, 3.0]
    ], px, py, angA);
    poly(b, handleA, (_u, v) => (v < 0.26 ? RED[4] : (v < 0.60 ? RED[2] : (v < 0.85 ? RED[1] : RED[0]))), 5);

    // Subtle brass safety locking latch nestled right behind pivot bolt
    const lPt = rotPt(-8, -0.5, px, py, baseAng);
    disc(b, lPt[0], lPt[1], 1.8, BRASS[2], 6);
    pset(b, Math.round(lPt[0]), Math.round(lPt[1]), BRASS[0], 6);

    // Subtle handle bolster collar guards
    const cA = rotPt(-6, 1.8, px, py, angA);
    const cB = rotPt(-6, -1.8, px, py, angB);
    disc(b, cA[0], cA[1], 2.5, STEEL[2], 5);
    disc(b, cB[0], cB[1], 2.5, STEEL[1], 3);

    // 4. Proud central forged brass pivot bolt & nut!
    disc(b, px, py, 4.3, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      if (u * u + v * v > 0.78) return BRASS[0];
      return l > 0.35 ? BRASS[3] : (l > -0.1 ? BRASS[2] : BRASS[1]);
    }, 6);
    disc(b, px, py, 1.7, BRASS[0], 6);
    pset(b, px - 1, py - 1, BRASS[3], 6);

    // 5. Sharp white cut-spark cross flash on snip closure!
    const tipPt = rotPt(24, -1.8, px, py, baseAng);
    if (snipFlash) {
      star(b, tipPt[0], tipPt[1], 4, STEEL[4], STEEL[5], 9);
    } else if (glintSweep > 0.65) {
      star(b, tipPt[0] - 1, tipPt[1] - 1, 2, STEEL[4], STEEL[5], 9);
    } else if (t === 0 || t === 1 || t === 25) {
      star(b, tipPt[0], tipPt[1], 1, STEEL[4], STEEL[5], 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return forged_pruning_shears_16bit;
},
function(){
const moss_stone_turtle_imp_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function ell(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function lineW(b, x0, y0, x1, y1, w, col, grp = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const hr = Math.ceil(w * 0.5);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      for (let oy = -hr; oy <= hr; oy++) {
        for (let ox = -hr; ox <= hr; ox++) {
          if (Math.hypot(ox, oy) <= w * 0.5 + 0.15) pset(b, px + ox, py + oy, col, grp);
        }
      }
    }
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col;
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#221b26");
  const STONE = [hex("#32303c"), hex("#595466"), hex("#847e91"), hex("#b0aab8"), hex("#d8d3de")];
  const SKIN = [hex("#2d3d35"), hex("#4c6655"), hex("#74947a"), hex("#a2bf9f")];
  const MOSS = [hex("#183d20"), hex("#2e6b2e"), hex("#549e3c"), hex("#88cc56"), hex("#c8f08c")];
  const PETAL = [hex("#bac9db"), hex("#ebf2fa"), hex("#ffffff")];
  const GOLD = [hex("#d9921c"), hex("#ffdc54")];
  const EYE = hex("#1a101c");

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const stepA = Math.sin(ph);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 1.4);
    const sway = Math.sin(ph - 0.8) * 3.0;
    const blink = (t === 24 || t === 25);

    const cx = 33, cy = 44 - bob;

    // 1. Back stubby feet tucked snugly beneath stone shell (yochi-yochi waddle!)
    const bf1 = Math.round(stepA * 2.5);
    const bf2 = Math.round(-stepA * 2.5);
    ell(b, cx - 12 - bf1, cy + 10.5 - Math.max(0, -stepA) * 1.2, 4.6, 4.2, SKIN[0], 1);
    ell(b, cx + 10 - bf2, cy + 10.5 - Math.max(0, stepA) * 1.2, 4.6, 4.2, SKIN[0], 1);

    // 2. Cute little pointed stone tail peeking left
    ell(b, cx - 21, cy + 7, 4.2, 2.4, (u, v) => (v < 0 ? SKIN[2] : SKIN[0]), 1);

    // 3. Cute turtle head facing RIGHT with blinking warm sprite eye!
    const hx = cx + 22, hy = cy + 3 + Math.round(Math.sin(ph * 2 + 0.5) * 0.7);
    ell(b, cx + 14, hy + 2, 5.5, 4.2, SKIN[1], 2); // neck
    ell(b, hx, hy, 8.2, 6.8, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      if (l > 0.35) return SKIN[3];
      if (l > 0.0) return SKIN[2];
      return l > -0.35 ? SKIN[1] : SKIN[0];
    }, 3);
    // Rosy moss cheek dot & gentle mouth smile
    pset(b, hx + 1, hy + 3, hex("#d98b82"), 3);
    pset(b, hx + 3, hy + 3, SKIN[0], 3);
    pset(b, hx + 4, hy + 3, SKIN[0], 3);
    pset(b, hx + 5, hy + 2, SKIN[0], 3);
    if (blink) {
      rect(b, hx + 1, hy - 1, 4, 1, EYE, 3);
    } else {
      ell(b, hx + 3, hy - 1.5, 2.2, 2.4, EYE, 3);
      pset(b, hx + 2, hy - 2.6, PETAL[2], 3);
      pset(b, hx + 3, hy - 0.2, GOLD[1], 3);
    }

    // 4. Rounded chubby carved stone carapace dome!
    for (let y = cy - 17; y <= cy + 9; y++) {
      for (let x = cx - 20; x <= cx + 19; x++) {
        const dx = (x - cx) / 19.5;
        const dy = (y - (cy + 2)) / 18.0;
        const r2 = dx * dx + dy * dy;
        if (dy > 0.42 || r2 > 1.0) continue;
        // Carved hexagonal-ish rock plate cracks across shell dome
        const cellA = Math.abs(Math.sin(dx * 5.2 + Math.floor((dy + 1) * 2.8) * 1.1));
        const cellB = Math.abs(Math.sin(dy * 5.4));
        const crack = (cellA < 0.08 || cellB < 0.09) && dy < 0.25 && dy > -0.7;
        const l = -0.45 * dx - 0.65 * dy + 0.35 * (1 - r2);
        let col;
        if (dy > 0.28) col = STONE[0];
        else if (crack) col = STONE[0];
        else if (l > 0.68) col = STONE[4];
        else if (l > 0.38) col = STONE[3];
        else if (l > 0.05) col = STONE[2];
        else col = STONE[1];
        // Tiny moss speckles clinging near upper stone seams
        if (dy < -0.35 && ((x * 5 + y * 3) % 7 === 0)) col = MOSS[2];
        pset(b, x, y, col, 4);
      }
    }
    // Thick chunky stone bottom rim lip!
    rect(b, cx - 20, cy + 7, 40, 3, STONE[1], 4);
    rect(b, cx - 18, cy + 6, 36, 1, STONE[3], 4);
    rect(b, cx - 19, cy + 9, 38, 1, STONE[0], 4);

    // 5. Lush bumpy green moss mound capping the stone shell!
    const mossBlobs = [
      { ox: -10, oy: -10, rx: 8.5, ry: 6.2 },
      { ox: 0, oy: -14, rx: 11.2, ry: 7.4 },
      { ox: 10, oy: -9, rx: 8.0, ry: 5.5 },
      { ox: -4, oy: -8, rx: 7.0, ry: 5.0 },
      { ox: 5, oy: -7, rx: 6.5, ry: 4.8 }
    ];
    for (const m of mossBlobs) {
      ell(b, cx + m.ox, cy + m.oy, m.rx, m.ry, (u, v) => {
        const l = -0.45 * u - 0.6 * v;
        if (l > 0.55) return MOSS[4];
        if (l > 0.22) return MOSS[3];
        if (l > -0.15) return MOSS[2];
        if (l > -0.48) return MOSS[1];
        return MOSS[0];
      }, 5);
    }
    // Tiny cute hanging moss drips along stone edge
    rect(b, cx - 13, cy - 5, 2, 4, MOSS[1], 5);
    pset(b, cx - 13, cy - 5, MOSS[3], 5);
    rect(b, cx + 11, cy - 4, 2, 3, MOSS[1], 5);

    // 6. Slender swaying stem & single delicate WHITE flower atop moss peak!
    const sx0 = cx, sy0 = cy - 19;
    const fx = cx + sway, fy = cy - 30;
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      const bx = sx0 + (fx - sx0) * f * f;
      const by = sy0 + (fy - sy0) * f;
      pset(b, Math.round(bx), Math.round(by), f > 0.5 ? MOSS[3] : MOSS[1], 6);
      pset(b, Math.round(bx + 1), Math.round(by), MOSS[2], 6);
    }
    // Tiny stem leaf sprouting halfway up
    ell(b, sx0 - 3 + sway * 0.3, sy0 - 5, 3.2, 1.6, MOSS[3], 6);
    // Crisp 5-petal single white flower!
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI * 0.5 + sway * 0.08;
      const px = fx + Math.cos(a) * 3.8;
      const py = fy + Math.sin(a) * 3.6;
      ell(b, px, py, 2.7, 2.7, (u, v) => (u + v > 0.6 ? PETAL[0] : (u + v < -0.4 ? PETAL[2] : PETAL[1])), 7);
    }
    // Warm golden stamen center
    ell(b, fx, fy, 1.9, 1.9, (u, v) => (u + v < 0 ? GOLD[1] : GOLD[0]), 7);

    // 7. Foreground stubby rocky-jade feet tucked seamlessly under stone skirt!
    ell(b, cx - 9 + bf1, cy + 11.2 - Math.max(0, stepA) * 1.4, 5.4, 4.5, (u, v) => (v < -0.2 ? SKIN[3] : (v < 0.35 ? SKIN[2] : SKIN[1])), 8);
    ell(b, cx + 9 + bf2, cy + 11.2 - Math.max(0, -stepA) * 1.4, 5.4, 4.5, (u, v) => (v < -0.2 ? SKIN[3] : (v < 0.35 ? SKIN[2] : SKIN[1])), 8);
    // Little pale stone toenails
    pset(b, cx - 6 + bf1, cy + 13.5, STONE[4], 8);
    pset(b, cx + 12 + bf2, cy + 13.5, STONE[4], 8);

    // Subtle single pollen sparkle drifting gently from the white blossom
    const pa = t % 18;
    if (pa < 12) {
      const py = fy - 4 - pa * 0.4;
      const px = fx + 6 + Math.sin(pa * 0.5) * 2;
      if (py >= 5 && px <= 66) pset(b, Math.round(px), Math.round(py), pa < 6 ? GOLD[1] : PETAL[2], 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_stone_turtle_imp_16bit;
},
function(){
const bookshop_owl_keeper_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function ell(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function poly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(b, i, j, typeof fn === "function" ? fn((px - minX) / w, (py - minY) / h) : fn, grp);
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#26181f");
  const SKIN = [hex("#9c634b"), hex("#cc8d6e"), hex("#ebb594"), hex("#ffd9bd")];
  const HAIR = [hex("#453a36"), hex("#6b5c55"), hex("#96887f"), hex("#c7bbb2")];
  const SHIRT = [hex("#b5a793"), hex("#dfd4c2"), hex("#faf3e6")];
  const TWEED = [hex("#3d291a"), hex("#5e4028"), hex("#805b3b"), hex("#a67c52")];
  const RED = [hex("#4a111c"), hex("#821f2b"), hex("#b83238"), hex("#de5850")];
  const PAGE = [hex("#bfa784"), hex("#e0cfb3"), hex("#f5ebd8")];
  const GOLD = [hex("#a6701b"), hex("#f0bf3e"), hex("#fff7b8"), hex("#ffffff")];
  const PANTS = [hex("#242029"), hex("#3c3745")];
  const SPARK_OUT = hex("#6b4112");

  function outCol(nc) {
    if (nc === GOLD[2] || nc === GOLD[3]) return SPARK_OUT;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 0.8);
    // Book smoothly opens wide around f0..f10 and f26..f35, gently closing partway around f18
    const openAmt = 0.62 + 0.38 * Math.cos(ph);
    const blink = (t === 18 || t === 19);

    const cx = 36;

    // 1. Dark trousers base silhouette at bottom
    rect(b, cx - 12, 54, 24, 9, PANTS[1], 1);
    rect(b, cx - 12, 54, 5, 9, PANTS[0], 1);
    rect(b, cx + 7, 54, 5, 9, PANTS[0], 1);
    rect(b, cx - 1, 56, 2, 7, PANTS[0], 1);

    // 2. Cream collared shirt sleeves flanking torso
    ell(b, cx - 15, 42 + breath, 5.5, 10.5, (u) => (u < -0.2 ? SHIRT[2] : (u < 0.4 ? SHIRT[1] : SHIRT[0])), 2);
    ell(b, cx + 15, 42 + breath, 5.5, 10.5, (u) => (u < -0.3 ? SHIRT[1] : SHIRT[0]), 2);

    // 3. Textured brown TWEED vest torso!
    const vTop = 32 + breath, vBot = 56;
    for (let y = vTop; y < vBot; y++) {
      const v = (y - vTop) / (vBot - vTop);
      const hw = 13 + (v < 0.3 ? v * 5 : 1.5);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        // Cream shirt V-neck collar opening at top center
        const distC = Math.abs(x - cx);
        if (y < vTop + 10 && distC < (vTop + 10 - y) * 0.62) {
          pset(b, x, y, y < vTop + 2 ? SHIRT[2] : (distC < 1 ? RED[2] : SHIRT[1]), 2);
          continue;
        }
        // Subtle herringbone tweed texture!
        const herr = ((x + y) % 4 === 0) || ((x - y) % 5 === 0 && (y % 2 === 0));
        let tc;
        if (x < cx - 6) tc = herr ? TWEED[3] : TWEED[2];
        else if (x > cx + 7) tc = herr ? TWEED[0] : TWEED[1];
        else tc = herr ? TWEED[2] : TWEED[1];
        if (y === vBot - 1) tc = TWEED[0];
        pset(b, x, y, tc, 2);
      }
    }
    // Crisp shirt collar points + warm burgundy bowtie!
    poly(b, [[cx - 7, vTop], [cx - 1, vTop + 3], [cx - 4, vTop + 5]], SHIRT[2], 3);
    poly(b, [[cx + 7, vTop], [cx + 1, vTop + 3], [cx + 4, vTop + 5]], SHIRT[1], 3);
    rect(b, cx - 3, vTop + 3, 2, 2, RED[2], 3);
    rect(b, cx + 1, vTop + 3, 2, 2, RED[1], 3);
    pset(b, cx, vTop + 3, RED[3], 3);
    // Vest brass buttons & tiny gold pocket-watch chain curve
    pset(b, cx, vTop + 9, GOLD[1], 3);
    pset(b, cx, vTop + 12, GOLD[1], 3);
    for (let i = 0; i <= 6; i++) {
      pset(b, cx + 2 + i, vTop + 15 + Math.round(Math.sin((i / 6) * Math.PI) * 2), GOLD[1], 3);
    }

    // 4. Kindly smiling head & soft silver-brown hair!
    const hy = 20 + breath;
    // Neck
    rect(b, cx - 3, hy + 8, 6, 5, SKIN[0], 3);
    // Hair back volume
    ell(b, cx, hy - 2, 11.4, 10.6, (u, v) => (v < -0.3 ? HAIR[2] : (u < 0 ? HAIR[1] : HAIR[0])), 3);
    // Ears
    ell(b, cx - 10.5, hy + 1, 2.3, 3.0, SKIN[1], 3);
    ell(b, cx + 10.5, hy + 1, 2.3, 3.0, SKIN[0], 3);
    // Warm kindly oval face
    ell(b, cx, hy + 1, 9.5, 9.6, (u, v) => {
      const l = -0.35 * u - 0.55 * v;
      if (l > 0.48) return SKIN[3];
      if (l > 0.1) return SKIN[2];
      return l > -0.3 ? SKIN[1] : SKIN[0];
    }, 4);
    // Soft side-swept silver-brown hair fringe & sideburns
    ell(b, cx - 4, hy - 7.5, 7.2, 3.5, (u, v) => (v < 0 ? HAIR[3] : HAIR[2]), 4);
    ell(b, cx + 5, hy - 6.8, 5.5, 3.0, HAIR[1], 4);
    rect(b, cx - 9, hy - 3, 2, 4, HAIR[2], 4);
    rect(b, cx + 8, hy - 3, 2, 4, HAIR[0], 4);

    // Gentle rosy cheeks, soft mustache/smile, kindly eyes behind ROUND glasses!
    ell(b, cx - 5.5, hy + 4, 2.0, 1.2, hex("#e89a8e"), 4);
    ell(b, cx + 5.5, hy + 4, 2.0, 1.2, hex("#db877e"), 4);
    // Warm silver-brown small eyebrows
    rect(b, cx - 6, hy - 3, 4, 1, HAIR[1], 4);
    rect(b, cx + 3, hy - 3, 4, 1, HAIR[1], 4);
    // Nose dot & serene gentle smile
    pset(b, cx, hy + 2.5, SKIN[0], 4);
    pset(b, cx - 2, hy + 5.5, SKIN[0], 4);
    pset(b, cx - 1, hy + 6.2, SKIN[0], 4);
    pset(b, cx, hy + 6.2, SKIN[0], 4);
    pset(b, cx + 1, hy + 6.2, SKIN[0], 4);
    pset(b, cx + 2, hy + 5.5, SKIN[0], 4);

    // Eyes (blinking gently once per loop)
    if (blink) {
      rect(b, cx - 5, hy + 0.5, 3, 1, K, 4);
      rect(b, cx + 3, hy + 0.5, 3, 1, K, 4);
    } else {
      rect(b, cx - 5, hy, 2, 2, K, 4);
      rect(b, cx + 3, hy, 2, 2, K, 4);
    }

    // Iconic round gold-rimmed spectacles with crisp white lens glint!
    const drawRing = (gx, gy, r) => {
      for (let a = 0; a < 24; a++) {
        const th = (a / 24) * Math.PI * 2;
        pset(b, Math.round(gx + Math.cos(th) * r), Math.round(gy + Math.sin(th) * r), th < -0.5 && th > -2.5 ? GOLD[2] : GOLD[0], 5);
      }
      // Diagonal tiny specular lens sheen
      if (t % 18 < 6) pset(b, gx - 2, gy - 1, GOLD[3], 5);
      pset(b, gx - 1, gy - 2, PAGE[2], 5);
    };
    drawRing(cx - 4.2, hy + 0.8, 3.6);
    drawRing(cx + 4.2, hy + 0.8, 3.6);
    pset(b, cx, hy + 0.8, GOLD[1], 5);

    // 5. Thick RED leather-bound hardcover book cradled in both hands, opening smoothly!
    const spread = 8 + Math.round(openAmt * 11);
    const bkY = 47 + breath;
    const tilt = Math.round(openAmt * 2.5);
    // Left red leather cover & stacked pages
    poly(b, [
      [cx - spread - 2, bkY - 3 - tilt], [cx, bkY + 1], [cx, bkY + 12], [cx - spread - 2, bkY + 8 - tilt]
    ], (u, v) => (v < 0.25 ? RED[3] : (v > 0.72 ? RED[0] : RED[2])), 6);
    poly(b, [
      [cx - spread, bkY - 5 - tilt], [cx, bkY - 1], [cx, bkY + 7], [cx - spread, bkY + 3 - tilt]
    ], (u, v) => (v > 0.72 ? PAGE[0] : (u > 0.75 ? PAGE[0] : (v < 0.35 ? PAGE[2] : PAGE[1]))), 6);
    // Right red leather cover & stacked pages
    poly(b, [
      [cx, bkY + 1], [cx + spread + 2, bkY - 3 - tilt], [cx + spread + 2, bkY + 8 - tilt], [cx, bkY + 12]
    ], (u, v) => (v < 0.25 ? RED[2] : (v > 0.72 ? RED[0] : RED[1])), 6);
    poly(b, [
      [cx, bkY - 1], [cx + spread, bkY - 5 - tilt], [cx + spread, bkY + 3 - tilt], [cx, bkY + 7]
    ], (u, v) => (v > 0.72 ? PAGE[0] : (u < 0.25 ? PAGE[0] : (v < 0.4 ? PAGE[2] : PAGE[1]))), 6);
    // Golden center spine band & subtle tiny text ink lines on pages
    rect(b, cx - 1, bkY + 7, 2, 4, GOLD[1], 6);
    for (let ln = 0; ln < 3; ln++) {
      const ly = bkY - 1 + ln * 2 - Math.round(tilt * 0.4);
      rect(b, cx - spread + 3, ly, Math.max(2, spread - 5), 1, PAGE[0], 6);
      rect(b, cx + 2, ly, Math.max(2, spread - 5), 1, PAGE[0], 6);
    }

    // Warm cradling hands gripping outer covers of the thick red book
    ell(b, cx - spread - 1, bkY + 2, 3.0, 3.2, SKIN[2], 7);
    ell(b, cx + spread + 1, bkY + 2, 3.0, 3.2, SKIN[1], 7);

    // 6. Magical tiny GOLDEN light motes rising softly from open red book!
    if (openAmt > 0.28) {
      const motes = [
        { ox: -10, off: 0 },
        { ox: -2, off: 9 },
        { ox: 7, off: 18 },
        { ox: 12, off: 27 },
        { ox: -14, off: 14 },
        { ox: 3, off: 5 }
      ];
      for (const m of motes) {
        const a = (t + m.off) % 36;
        if (a < 22) {
          const p = a / 22;
          const mx = cx + m.ox + Math.sin(p * Math.PI * 2 + m.off) * 2.5;
          const my = bkY - 4 - p * 24;
          if (my >= 6 && my <= 65) {
            if (a >= 4 && a <= 14) star(b, mx, my, a >= 7 && a <= 11 ? 2 : 1, GOLD[1], GOLD[3], 9);
            else pset(b, Math.round(mx), Math.round(my), a < 4 ? GOLD[2] : GOLD[1], 9);
          }
        }
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookshop_owl_keeper_16bit;
},
function(){
const check_circle_done_ui_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function capsule(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          pset(b, i, j, typeof fn === "function" ? fn(t, (py - qy) / Math.max(0.1, r)) : fn, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#133320");
  const GRN = [hex("#0e4024"), hex("#186e3b"), hex("#28a653"), hex("#4ed16d"), hex("#8df096"), hex("#d4ffd6")];
  const WHT = [hex("#b8ccd9"), hex("#e1ecf5"), hex("#ffffff")];
  const RAY = [hex("#e0a224"), hex("#ffcf4a"), hex("#fff08a"), hex("#ffffff")];
  const RAY_OUT = hex("#8f5a14");

  function outCol(nc) {
    if (nc === RAY[0] || nc === RAY[1] || nc === RAY[2] || nc === RAY[3]) return RAY_OUT;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const cx = 36, cy = 36;

    // Choreographed completion UI loop starting at iconic peak hero state (f0)!
    // f0..f6: burst rays expand out from full checkmark + subtle bounce settle
    // f7..f13: crisp completed badge hold
    // f14..f18: smooth fade-reset shrink of checkmark before re-drawing
    // f19..f30: smooth stroke-by-stroke checkmark draw-in!
    // f31..f35: triumphant scale pop + fresh burst rays leading into f0
    let R = 21.5;
    let checkProg = 1.0; // 0..1 stroke draw
    let rayT = -1; // 0..1 burst expansion
    let sweep = -1;

    if (t <= 7) {
      rayT = 0.25 + (t / 7) * 0.75;
      R = 22.0 + Math.sin((t / 7) * Math.PI) * 0.8;
    } else if (t <= 14) {
      R = 21.5;
      sweep = (t - 7) / 7;
    } else if (t <= 18) {
      R = 21.5 - Math.sin(((t - 14) / 4) * Math.PI) * 1.4;
      checkProg = Math.max(0, 1 - (t - 14) / 4);
    } else if (t <= 30) {
      R = 21.2 + ((t - 18) / 12) * 0.6;
      checkProg = (t - 18) / 12;
    } else {
      const p = (t - 30) / 5;
      R = 21.8 + Math.sin(p * Math.PI) * 1.6;
      rayT = p * 0.25;
    }

    // 1. Crisp glossy dimensional vivid green circular badge!
    for (let y = 10; y <= 62; y++) {
      for (let x = 10; x <= 62; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R + 0.4) continue;
        const nx = dx / R;
        const ny = dy / R;
        const nr = dist / R;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nr * nr)));
        const light = -0.45 * nx - 0.55 * ny + 0.62 * nz;

        let col;
        // Raised outer emerald bevel rim
        if (nr > 0.86) {
          col = light > 0.35 ? GRN[4] : (light > 0.05 ? GRN[2] : (light > -0.25 ? GRN[1] : GRN[0]));
        } else if (nr > 0.78) {
          col = ny < 0 ? GRN[1] : GRN[3];
        } else {
          // Glossy recessed inner green disc
          if (light > 0.76) col = GRN[4];
          else if (light > 0.42) col = GRN[3];
          else if (light > 0.05) col = GRN[2];
          else col = GRN[1];

          // Crisp upper-left curved jelly specular crescent highlight
          if (nx < -0.15 && ny < -0.18 && nr > 0.45 && nr < 0.69 && Math.abs(nx * 0.9 + ny + 0.78) < 0.14) {
            col = GRN[5];
          }
          // Subtle diagonal celebratory gloss sweep during hold frames
          if (sweep >= 0) {
            const band = (nx + ny) - (-1.4 + sweep * 2.8);
            if (Math.abs(band) < 0.15 && nr < 0.77) col = GRN[5];
          }
        }
        pset(b, x, y, col, 1);
      }
    }

    // 2. Bold crisp WHITE checkmark drawn smoothly stroke-by-stroke!
    const p0 = [25, 36];
    const p1 = [33, 45];
    const p2 = [48, 27];
    // Cast soft dark emerald shadow slightly below checkmark for extra punch
    const drawCheck = (prog, ox, oy, colFn, grp) => {
      if (prog <= 0.02) return;
      const seg1 = Math.min(1, prog / 0.38);
      if (seg1 > 0) {
        const ax = p0[0] + (p1[0] - p0[0]) * seg1 + ox;
        const ay = p0[1] + (p1[1] - p0[1]) * seg1 + oy;
        capsule(b, p0[0] + ox, p0[1] + oy, ax, ay, 3.6, colFn, grp);
      }
      if (prog > 0.38) {
        const seg2 = Math.min(1, (prog - 0.38) / 0.62);
        const bx = p1[0] + (p2[0] - p1[0]) * seg2 + ox;
        const by = p1[1] + (p2[1] - p1[1]) * seg2 + oy;
        capsule(b, p1[0] + ox, p1[1] + oy, bx, by, 3.6, colFn, grp);
      }
    };
    drawCheck(checkProg, 0, 2.0, GRN[0], 2);
    drawCheck(checkProg, 0, 0, (_t, side) => (side > 0.45 ? WHT[0] : (side > 0.1 ? WHT[1] : WHT[2])), 3);

    // 3. Cheerful radial golden completion light rays popping outward around the badge!
    if (rayT >= 0 && rayT < 0.96) {
      const rayCount = 8;
      for (let k = 0; k < rayCount; k++) {
        const a = (k / rayCount) * Math.PI * 2 + Math.PI * 0.125;
        const rStart = R + 2.2 + rayT * 3.5;
        const rLen = Math.max(1.2, (1 - rayT * 0.72) * (k % 2 === 0 ? 4.8 : 3.2));
        const rEnd = Math.min(29.0, rStart + rLen);
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const d = rStart + ((rEnd - rStart) * s) / steps;
          const rx = Math.round(cx + Math.cos(a) * d);
          const ry = Math.round(cy + Math.sin(a) * d);
          if (rx >= 5 && rx <= 66 && ry >= 5 && ry <= 66) {
            const rc = s < 2 ? RAY[3] : (k % 2 === 0 ? RAY[2] : RAY[1]);
            pset(b, rx, ry, rc, 9);
            if (s < 3 && k % 2 === 0) {
              pset(b, Math.round(rx - Math.sin(a) * 0.7), Math.round(ry + Math.cos(a) * 0.7), RAY[1], 9);
            }
          }
        }
      }
      // Subtle bright diamond glint accent beside tip of checkmark
      if (rayT < 0.65) {
        star(b, 51, 23, rayT < 0.3 ? 2 : 1, RAY[2], RAY[3], 9);
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return check_circle_done_ui_16bit;
},
function(){
const sugar_glider_glide_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function ell(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function poly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(b, i, j, typeof fn === "function" ? fn((px - minX) / w, (py - minY) / h) : fn, grp);
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pset(b, i, j, typeof fn === "function" ? fn(t, side) : fn, grp);
        }
      }
    }
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col(x, y);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#26222e");
  const FUR = [hex("#4d5163"), hex("#787f94"), hex("#adb3c4"), hex("#d8dce8"), hex("#f6f7fa")];
  const CREAM = [hex("#9e8f87"), hex("#cfc0b4"), hex("#ede2d6")];
  const STRIPE = [hex("#231e2b"), hex("#3a3345"), hex("#544c61")];
  const PINK = [hex("#bf6978"), hex("#ed9aa5"), hex("#ffc9cf")];
  const EYE = hex("#14101a");
  const WIND = hex("#d8eeff");
  const WIND_K = hex("#5886ad");

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.1;
    const flutter = Math.sin(ph * 2) * 1.4;
    const tailWave = Math.sin(ph) * 4.0;
    const blink = (t === 22 || t === 23);

    const cx = 39, cy = 32 + bob;

    // 1. Long fluffy waving sugar-glider bushy tail trailing to bottom-left!
    const segs = 18;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const tx = cx - 9 - f * 21;
      const ty = cy + 6 + f * 14 + Math.sin(f * Math.PI * 1.4 + ph) * 3.8 + tailWave * f * 0.25;
      const rad = 3.2 + Math.sin(f * Math.PI) * 2.4 + (f > 0.72 ? (1 - f) * 2.5 : 0);
      const nx = tx - 1.3;
      const ny = ty + 0.8;
      capsule(b, tx, ty, nx, ny, rad, (_u, side) => {
        if (f > 0.74) return STRIPE[0]; // signature dark-tipped tail
        if (side < -0.35) return FUR[3];
        if (side < 0.15) return f > 0.4 ? FUR[1] : FUR[2];
        return FUR[0];
      }, 1);
    }

    // 2. Stretched wide patagium gliding membranes fanning between fore & hind limbs!
    // Upper/back far membrane (sweeping behind back-left)
    poly(b, [
      [cx + 6, cy - 12], // right forepaw
      [cx - 8, cy - 16 - flutter * 0.5], // left forepaw
      [cx - 18, cy - 1 + flutter * 0.7], // outer curve catching wind
      [cx - 14, cy + 12 + flutter * 0.4], // left hindpaw
      [cx + 2, cy + 9]
    ], (u, v) => {
      if (u < 0.15 || v < 0.14) return STRIPE[1]; // dark membrane leading border
      if (v > 0.78) return CREAM[0];
      return u < 0.45 ? FUR[2] : FUR[1];
    }, 2);

    // Lower/near wide gliding membrane fanning forward-right under arm
    poly(b, [
      [cx + 18, cy - 5 + flutter * 0.5], // front-right stretched paw
      [cx + 5, cy - 4],
      [cx - 2, cy + 12],
      [cx + 12, cy + 16 - flutter * 0.5], // back-right stretched hindpaw
      [cx + 17, cy + 6 + flutter * 0.3]
    ], (u, v) => {
      if (v < 0.16 && u > 0.5) return FUR[1];
      if (u > 0.84) return FUR[0];
      if (v > 0.82) return CREAM[0];
      return u < 0.45 ? CREAM[2] : CREAM[1];
    }, 2);

    // Cute splayed tiny pink paws at the 4 kite corners!
    const drawPaw = (px, py) => {
      ell(b, px, py, 2.3, 1.8, PINK[1], 3);
      pset(b, px + 1, py - 1, PINK[2], 3);
      pset(b, px - 1, py + 1, PINK[0], 3);
    };
    drawPaw(cx - 9, cy - 16 - flutter * 0.4);
    drawPaw(cx + 19, cy - 5 + flutter * 0.4);
    drawPaw(cx - 15, cy + 12 + flutter * 0.4);
    drawPaw(cx + 13, cy + 16 - flutter * 0.4);

    // 3. Soft plump oval grey-white torso angled into gliding dive (upper-right!)
    capsule(b, cx - 8, cy + 5, cx + 6, cy - 5, 8.6, (u, side) => {
      // Signature dark charcoal dorsal stripe running down spine!
      if (Math.abs(side + 0.18) < 0.24) return STRIPE[0];
      if (side < -0.5) return FUR[3];
      if (side < 0.12) return FUR[2];
      if (side < 0.55) return CREAM[2];
      return CREAM[1];
    }, 4);

    // 4. Expressive adorable sugar glider head with rounded ears & HUGE black eyes!
    const hx = cx + 9, hy = cy - 9;
    // Large delicate rounded ears with pink interiors
    ell(b, hx - 7, hy - 8, 4.2, 5.2, (u, v) => (v < 0 ? FUR[2] : FUR[0]), 4);
    ell(b, hx - 7, hy - 7.5, 2.2, 3.0, PINK[1], 4);
    ell(b, hx + 4, hy - 9, 4.2, 5.2, (u, v) => (v < 0 ? FUR[3] : FUR[1]), 4);
    ell(b, hx + 4, hy - 8.5, 2.2, 3.0, PINK[1], 4);

    // Soft round furred face
    ell(b, hx, hy, 9.8, 8.4, (u, v) => {
      const l = -0.35 * u - 0.5 * v;
      if (Math.abs(u) < 0.16 && v < -0.05) return STRIPE[0]; // forehead stripe
      if (v > 0.22 && Math.abs(u) < 0.65) return CREAM[2]; // soft cream muzzle/cheeks
      if (l > 0.45) return FUR[4];
      if (l > 0.12) return FUR[3];
      return l > -0.25 ? FUR[2] : FUR[1];
    }, 5);

    // Signature dark charcoal eye-mask rings stretching toward ears
    ell(b, hx - 4.2, hy - 0.8, 3.2, 2.8, STRIPE[1], 5);
    ell(b, hx + 4.4, hy - 0.6, 3.2, 2.8, STRIPE[1], 5);

    // HUGE adorable glossy black eyes with twin white catchlights!
    if (blink) {
      capsule(b, hx - 6.5, hy + 0.8, hx - 2.5, hy + 0.8, 0.8, EYE, 6);
      capsule(b, hx + 2.5, hy + 0.8, hx + 6.5, hy + 0.8, 0.8, EYE, 6);
    } else {
      ell(b, hx - 3.6, hy + 0.4, 2.8, 3.1, EYE, 6);
      pset(b, hx - 4.6, hy - 1.2, FUR[4], 6);
      pset(b, hx - 2.5, hy + 1.6, FUR[3], 6);
      ell(b, hx + 4.2, hy + 0.5, 2.8, 3.1, EYE, 6);
      pset(b, hx + 3.2, hy - 1.1, FUR[4], 6);
      pset(b, hx + 5.2, hy + 1.7, FUR[3], 6);
    }

    // Tiny button pink nose & delicate happy smile
    ell(b, hx + 0.5, hy + 3.0, 1.5, 1.0, PINK[0], 6);
    pset(b, hx, hy + 2.5, PINK[2], 6);
    pset(b, hx - 1, hy + 4.4, STRIPE[1], 6);
    pset(b, hx + 2, hy + 4.4, STRIPE[1], 6);

    // Subtle crisp wind-speed streaks gliding past from upper-right to lower-left!
    const wA = (t % 18) / 18;
    const wB = ((t + 9) % 18) / 18;
    const drawWisp = (ox, oy, prog, len) => {
      const sx = Math.round(ox - prog * 18);
      const sy = Math.round(oy + prog * 12);
      for (let i = 0; i < len; i++) {
        const px = sx - i, py = sy + (i >> 1);
        if (px >= 5 && px <= 66 && py >= 5 && py <= 66) pset(b, px, py, WIND, 9);
      }
    };
    drawWisp(64, 15, wA, 5);
    drawWisp(55, 50, wB, 4);

    outline(b, (x, y) => {
      // Soft blue edge on wind streaks instead of heavy charcoal
      const i = y * sz + x;
      const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - sz] || b.sc[i + sz];
      return nc === WIND ? WIND_K : K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sugar_glider_glide_16bit;
},
function(){
const flaky_almond_croissant_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function ell(b, cx, cy, rx, ry, rot, fn, grp = 1) {
    const mr = Math.max(rx, ry) + 2;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let j = Math.floor(cy - mr); j <= Math.ceil(cy + mr); j++) {
      for (let i = Math.floor(cx - mr); i <= Math.ceil(cx + mr); i++) {
        const dx = i + 0.5 - cx, dy = j + 0.5 - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#361a0e");
  const CRUST = [hex("#54240d"), hex("#8c4215"), hex("#c26b23"), hex("#e69937"), hex("#f7c865"), hex("#ffeba8")];
  const ALM = [hex("#78451e"), hex("#ba854d"), hex("#e3bf8c"), hex("#fff2d4")];
  const SUGAR = [hex("#d9e3f0"), hex("#ffffff")];
  const SUGAR_OUT = hex("#91a6bd");
  const GOLD = hex("#ffea8f");

  function outCol(nc) {
    if (nc === SUGAR[1] || nc === SUGAR[0] || nc === GOLD) return SUGAR_OUT;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 1.6);
    const squash = Math.sin(ph) > 0.4 ? 1.03 : 0.99;

    const cx = 36, cy = 40 - bounce;

    // Build authentic crescent croissant from 7 overlapping flaky spiral puff segments!
    // Outer horns curve forward-down on left & right, fat golden hump arches upward center!
    const segs = [
      { x: cx - 22, y: cy + 8, rx: 6.2, ry: 4.5, rot: 0.72, grp: 1 },
      { x: cx + 22, y: cy + 8, rx: 6.2, ry: 4.5, rot: -0.72, grp: 1 },
      { x: cx - 15, y: cy + 3, rx: 8.6, ry: 7.2, rot: 0.50, grp: 2 },
      { x: cx + 15, y: cy + 3, rx: 8.6, ry: 7.2, rot: -0.50, grp: 2 },
      { x: cx - 7.5, y: cy - 2, rx: 10.2, ry: 9.8, rot: 0.24, grp: 3 },
      { x: cx + 7.5, y: cy - 2, rx: 10.2, ry: 9.8, rot: -0.24, grp: 3 },
      { x: cx, y: cy - 4, rx: 11.8 * squash, ry: 12.2, rot: 0.0, grp: 4 }
    ];

    for (let s = 0; s < segs.length; s++) {
      const g = segs[s];
      ell(b, g.x, g.y, g.rx, g.ry, g.rot, (u, v) => {
        const d = Math.hypot(u, v);
        // Caramelized crispy crease seam along overlap boundary!
        if (d > 0.87 && v > -0.15) return CRUST[0];
        if (d > 0.90) return CRUST[1];
        // Laminated flaky pastry parallel layer ridges!
        const flake = Math.sin(v * 9.5 + u * 2.0) * 0.16;
        const l = -0.35 * u - 0.65 * v + (1 - d) * 0.35 + flake;
        if (l > 0.72) return CRUST[5];
        if (l > 0.44) return CRUST[4];
        if (l > 0.16) return CRUST[3];
        if (l > -0.14) return CRUST[2];
        if (l > -0.45) return CRUST[1];
        return CRUST[0];
      }, g.grp);
    }

    // Crisp golden flaky seam highlights tucked between overlapping puff ridges
    const drawRidge = (rx, ry, h, flip) => {
      for (let i = 0; i < h; i++) {
        pset(b, rx + flip * (i >> 2), ry + i, i < 3 ? CRUST[5] : CRUST[4], 5);
        pset(b, rx - flip + flip * (i >> 2), ry + i, CRUST[0], 5);
      }
    };
    drawRidge(cx - 10, cy - 8, 10, 1);
    drawRidge(cx + 10, cy - 8, 10, -1);
    drawRidge(cx - 17, cy - 1, 7, 1);
    drawRidge(cx + 17, cy - 1, 7, -1);

    // Rich scattering of toasted SLICED ALMOND petals resting along the golden crown!
    const almonds = [
      { x: cx - 1, y: cy - 12, rx: 4.2, ry: 2.3, r: -0.3 },
      { x: cx - 9, y: cy - 8, rx: 3.6, ry: 2.0, r: 0.45 },
      { x: cx + 8, y: cy - 9, rx: 3.8, ry: 2.1, r: -0.5 },
      { x: cx + 1, y: cy - 5, rx: 4.0, ry: 2.2, r: 0.2 },
      { x: cx - 15, y: cy - 1, rx: 3.3, ry: 1.9, r: 0.6 },
      { x: cx + 14, y: cy - 2, rx: 3.3, ry: 1.9, r: -0.65 },
      { x: cx - 6, y: cy - 1, rx: 3.0, ry: 1.8, r: -0.25 },
      { x: cx + 6, y: cy + 1, rx: 3.0, ry: 1.7, r: 0.4 }
    ];
    for (const a of almonds) {
      ell(b, a.x, a.y, a.rx, a.ry, a.r, (u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.78) return ALM[0]; // toasted almond edge!
        if (v < -0.2) return ALM[3];
        if (v < 0.35) return ALM[2];
        return ALM[1];
      }, 6);
    }

    // Dusted pure-white POWDERED SUGAR snow patches clinging to crown & almond tops!
    const dustPts = [
      [-6, -13], [-3, -14], [0, -13], [3, -12], [5, -10], [-11, -9], [-8, -10],
      [-2, -8], [4, -7], [9, -7], [12, -5], [-16, -2], [-12, -3], [16, -2],
      [-5, -4], [0, -3], [7, -2], [-1, -15], [6, -12], [-9, -5], [2, -10], [-14, 1], [11, 2], [-3, 1],
      [-19, 3], [19, 3], [2, 3], [-10, -1], [14, -4], [8, -11]
    ];
    for (let i = 0; i < dustPts.length; i++) {
      const [dx, dy] = dustPts[i];
      pset(b, cx + dx, cy + dy, i % 3 === 0 ? SUGAR[0] : SUGAR[1], 7);
    }

    // Gently falling & twinkling powdered sugar specks floating warmly above the croissant!
    const flakes = [
      { ox: -16, off: 0 },
      { ox: -7, off: 7 },
      { ox: 3, off: 14 },
      { ox: 12, off: 21 },
      { ox: 19, off: 28 },
      { ox: -1, off: 32 }
    ];
    for (const fl of flakes) {
      const a = (t + fl.off) % 36;
      if (a < 22) {
        const p = a / 22;
        const fx = cx + fl.ox + Math.sin(p * Math.PI * 2 + fl.off) * 2.0;
        const fy = 15 + p * 15;
        if (a >= 6 && a <= 12 && (fl.off % 14 === 0)) {
          star(b, fx, fy, 1, GOLD, SUGAR[1], 9);
        } else {
          pset(b, Math.round(fx), Math.round(fy), a < 14 ? SUGAR[1] : SUGAR[0], 9);
        }
      }
    }

    // Subtle crisp golden warmth sparkle glinting right off the croissant crest
    if (t < 10 || (t >= 18 && t < 26)) {
      star(b, cx - 12, cy - 13, 1, GOLD, SUGAR[1], 9);
    }
    if (t >= 9 && t < 20) {
      star(b, cx + 14, cy - 11, 1, GOLD, SUGAR[1], 9);
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flaky_almond_croissant_16bit;
},
function(){
const crossed_fingers_luck_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function ell(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pset(b, i, j, typeof fn === "function" ? fn(t, side, d / r) : fn, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function crease(b, col, gA, gB) {
    const s = b.sz;
    b.sg.set(b.g);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sg[i] !== gA) continue;
        if (b.sg[i - 1] === gB || b.sg[i + 1] === gB || b.sg[i - s] === gB || b.sg[i + s] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  b.sg = new Uint8Array(sz * sz);
  const K = hex("#361a1d");
  const SKIN = [hex("#70362c"), hex("#a85942"), hex("#d98664"), hex("#f2b38c"), hex("#ffdab8"), hex("#fff0de")];
  const NAIL = [hex("#f0cbb6"), hex("#fff7ed")];
  const CUFF = [hex("#193852"), hex("#2c5e80"), hex("#4f8db5"), hex("#8ac4e6")];
  const GOLD = [hex("#cc8214"), hex("#f5c238"), hex("#ffed85"), hex("#ffffff")];
  const GOLD_K = hex("#6b400c");

  function outCol(nc) {
    if (nc === GOLD[1] || nc === GOLD[2] || nc === GOLD[3]) return GOLD_K;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    const squeeze = Math.sin(ph * 2) * 0.5;

    const cx = 36, by = bob;

    // 1. Wrist & neat compact teal-blue sleeve cuff grounding bottom of hand!
    capsule(b, cx - 2, 50 + by, cx - 2, 55 + by, 7.6, (_u, side) => {
      if (side < -0.35) return CUFF[3];
      if (side < 0.05) return CUFF[2];
      if (side < 0.55) return CUFF[1];
      return CUFF[0];
    }, 1);
    ell(b, cx - 2, 50 + by, 7.8, 2.2, CUFF[3], 1);

    // 2. Palm base mass (warm 3/4 view)
    ell(b, cx - 1, 41 + by, 12.0, 10.6, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      if (l > 0.52) return SKIN[4];
      if (l > 0.15) return SKIN[3];
      if (l > -0.22) return SKIN[2];
      return SKIN[1];
    }, 2);

    // 3. BACK finger: INDEX finger rising straight slightly right!
    capsule(b, cx + 1, 35 + by, cx + 4 - squeeze, 16 + by, 4.0, (u, side) => {
      if (u > 0.84 && side > -0.3 && side < 0.55) return NAIL[1];
      if (side < -0.38) return SKIN[4];
      if (side < 0.15) return SKIN[3];
      if (side < 0.6) return SKIN[2];
      return SKIN[1];
    }, 3);
    // Tiny knuckle crease lines on index
    pset(b, cx + 1, 26 + by, SKIN[1], 3);
    pset(b, cx + 2, 26 + by, SKIN[1], 3);

    // 4. FRONT finger: MIDDLE finger unmistakably crossing LEFT over index!
    capsule(b, cx + 5.5, 34 + by, cx + 1.5, 27 + by, 4.0, (_u, side) => {
      if (side < -0.35) return SKIN[4];
      if (side < 0.12) return SKIN[3];
      if (side < 0.55) return SKIN[2];
      return SKIN[1];
    }, 4);
    capsule(b, cx + 1.5, 27 + by, cx - 4.0 + squeeze, 18 + by, 3.8, (u, side) => {
      if (u > 0.82 && side > -0.3 && side < 0.55) return NAIL[1];
      if (side < -0.4) return SKIN[5];
      if (side < -0.05) return SKIN[4];
      if (side < 0.35) return SKIN[3];
      return SKIN[2];
    }, 4);
    // Tiny knuckle crease line on crossing middle finger
    pset(b, cx - 1, 23 + by, SKIN[1], 4);
    pset(b, cx, 24 + by, SKIN[1], 4);

    // Crisp separation shadow crease between overlapping middle finger and index finger!
    crease(b, SKIN[0], 3, 4);

    // 5. Curled RING & PINKY fingers tucked cleanly down against palm!
    ell(b, cx + 7.5, 38 + by, 4.0, 4.8, (u, v) => (v < -0.25 ? SKIN[3] : (u > 0.35 ? SKIN[0] : SKIN[2])), 5);
    ell(b, cx + 11.8, 41 + by, 3.1, 4.0, (u, v) => (v < -0.2 ? SKIN[2] : SKIN[0]), 6);
    crease(b, SKIN[0], 5, 6);
    crease(b, SKIN[0], 2, 5);

    // 6. THUMB tucked snugly forward across lower palm over curled fingers!
    capsule(b, cx - 9, 41 + by, cx + 2, 39 + by, 4.3, (u, side) => {
      if (u > 0.78 && side < 0.1) return NAIL[0];
      if (side < -0.42) return SKIN[5];
      if (side < 0.05) return SKIN[4];
      if (side < 0.48) return SKIN[3];
      return SKIN[1];
    }, 7);
    crease(b, SKIN[0], 2, 7);
    crease(b, SKIN[0], 5, 7);

    // Clean warm fingernail glint dots
    pset(b, Math.round(cx + 3.5 - squeeze), 15 + by, NAIL[1], 3);
    pset(b, Math.round(cx - 4.5 + squeeze), 17 + by, NAIL[1], 4);

    // 7. Twinkling golden LUCKY STARS orbiting closely around the crossed fingertips!
    const stars = [
      { x: 21, y: 17, off: 0, maxR: 3 },
      { x: 50, y: 15, off: 9, maxR: 2 },
      { x: 23, y: 28, off: 18, maxR: 2 },
      { x: 52, y: 26, off: 27, maxR: 3 },
      { x: 35, y: 11, off: 13, maxR: 2 }
    ];
    for (const s of stars) {
      const a = (t + s.off) % 36;
      if (a < 22) {
        let r = 0;
        if (a >= 5 && a <= 11) r = s.maxR;
        else if (a >= 2 && a <= 16) r = Math.min(2, s.maxR);
        else r = 1;
        star(b, s.x, s.y + Math.round(Math.sin(ph + s.off) * 1.0), r, r >= 2 ? GOLD[1] : GOLD[2], GOLD[3], 9);
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crossed_fingers_luck_16bit;
},
function(){
const wooden_pill_organizer_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function ell(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col;
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#30211c");
  const WOOD = [hex("#593f2a"), hex("#8c6846"), hex("#ba946b"), hex("#debe9c"), hex("#f5e2c6"), hex("#fff6e6")];
  const BRASS = [hex("#664416"), hex("#bd8a2d"), hex("#f5d064")];
  const SHINE = hex("#ffffff");
  const SHINE_SOFT = hex("#d8f0ff");

  // 7 vivid jewel-like weekday pill palettes (Sun..Sat!)
  const PILLS = [
    [hex("#8c1f2e"), hex("#e04a57"), hex("#ffa6aa")], // Sun coral-red
    [hex("#9e5214"), hex("#f09432"), hex("#ffd496")], // Mon peach-orange
    [hex("#9e7912"), hex("#f5cc38"), hex("#fff2a6")], // Tue sunny yellow
    [hex("#1c6e45"), hex("#44bf74"), hex("#a8f2be")], // Wed mint-green
    [hex("#1d5a94"), hex("#46a2eb"), hex("#b5e6ff")], // Thu sky-blue
    [hex("#542d8c"), hex("#9d65e3"), hex("#dec2ff")], // Fri lavender
    [hex("#98adc2"), hex("#dce8f2"), hex("#ffffff")]  // Sat clean white
  ];

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    // Lid smoothly opens slightly wider & breathes gently (hero slightly-open at f0!)
    const lidOpen = 11 + Math.round((0.5 + 0.5 * Math.cos(ph)) * 5.0);
    // Clean white diagonal shine sweeps smoothly across box & pills!
    const sweep = ((t + 4) % 36) / 36;

    const x0 = 9, x1 = 63;
    const trayTop = 34, trayBot = 46, frontBot = 57;

    // 1. Hinged rounded pale-wood LID angled gently OPEN along back hinge!
    const lidTopY = trayTop - lidOpen;
    for (let y = lidTopY; y <= trayTop; y++) {
      const v = (y - lidTopY) / Math.max(1, lidOpen);
      const inset = y === lidTopY ? 3 : (y === lidTopY + 1 ? 1 : 0);
      const slant = Math.round((1 - v) * 2.5);
      for (let x = x0 + inset + slant; x < x1 - inset - slant; x++) {
        // Subtle bevel lip & warmer recessed inner wood panel facing viewer
        const border = y < lidTopY + 2 || x < x0 + inset + slant + 2 || x >= x1 - inset - slant - 2;
        const grain = ((x * 3 + y * 9) % 13 === 0);
        let col;
        if (y === trayTop) col = WOOD[0];
        else if (border) col = y < lidTopY + 2 ? WOOD[4] : WOOD[2];
        else if (y > trayTop - 3) col = WOOD[0];
        else col = grain ? WOOD[1] : (v < 0.5 ? WOOD[3] : WOOD[2]);
        pset(b, x, y, col, 1);
      }
    }
    // Tiny brass hinges along back lip seam
    rect(b, x0 + 11, trayTop - 2, 4, 3, BRASS[1], 2);
    pset(b, x0 + 11, trayTop - 2, BRASS[2], 2);
    rect(b, x1 - 15, trayTop - 2, 4, 3, BRASS[1], 2);
    pset(b, x1 - 15, trayTop - 2, BRASS[2], 2);

    // 2. Smooth pale white-wood tray rim & 7 neat interior weekday compartments!
    for (let y = trayTop; y < trayBot; y++) {
      const v = (y - trayTop) / (trayBot - trayTop);
      const rx0 = x0 + (y === trayTop ? 1 : 0);
      const rx1 = x1 - (y === trayTop ? 1 : 0);
      for (let x = rx0; x < rx1; x++) {
        // Outer rounded pale-wood frame
        if (x < x0 + 3 || x >= x1 - 3 || y < trayTop + 2 || y >= trayBot - 2) {
          const grain = (x + y * 5) % 17 === 0;
          pset(b, x, y, y < trayTop + 2 ? WOOD[5] : (grain ? WOOD[2] : WOOD[3]), 3);
        } else {
          // 7 neat recessed weekday slots divided by slim birch wood slats!
          const innerX = x - (x0 + 3);
          const slotW = (x1 - x0 - 6) / 7;
          const local = innerX % slotW;
          if (local < 1.15 && innerX > 1) {
            pset(b, x, y, WOOD[3], 3);
          } else {
            // Cozy recessed shadow cavity inside each compartment
            pset(b, x, y, v < 0.35 ? WOOD[0] : WOOD[1], 2);
          }
        }
      }
    }

    // 3. Cute colorful glossy round pills & capsules resting neatly in all 7 weekday compartments!
    for (let d = 0; d < 7; d++) {
      const cxSlot = x0 + 3 + (d + 0.5) * ((x1 - x0 - 6) / 7) + 0.3;
      const pCol = PILLS[d];
      const py = trayTop + 6.4 + (d % 2 === 0 ? -0.3 : 0.4);
      if (d % 2 === 1) {
        // Oval capsule tablet alternating for rich visual charm!
        ell(b, cxSlot, py, 2.3, 3.0, (u, v) => {
          if (u * u + v * v > 0.72 && v > 0.1) return pCol[0];
          return v < -0.15 ? pCol[2] : pCol[1];
        }, 4);
      } else {
        // Classic plump round glossy tablet!
        ell(b, cxSlot, py, 2.5, 2.5, (u, v) => {
          const l = -0.45 * u - 0.55 * v;
          if (l > 0.45) return pCol[2];
          if (l > -0.15) return pCol[1];
          return pCol[0];
        }, 4);
      }
      pset(b, Math.round(cxSlot - 1), Math.round(py - 1), SHINE, 4);
    }

    // 4. Rounded warm pale-wood FRONT wall with subtle weekday dots & brass clasp!
    for (let y = trayBot; y < frontBot; y++) {
      const v = (y - trayBot) / (frontBot - trayBot);
      const inset = y >= frontBot - 2 ? (y === frontBot - 1 ? 3 : 1) : 0;
      for (let x = x0 + inset; x < x1 - inset; x++) {
        const grain = ((x + Math.floor(y * 1.4)) % 14 === 0);
        let col;
        if (y === trayBot) col = WOOD[5];
        else if (y === frontBot - 1) col = WOOD[0];
        else if (y >= frontBot - 3) col = WOOD[1];
        else if (x < x0 + 18) col = grain ? WOOD[3] : WOOD[4];
        else if (x > x1 - 15) col = grain ? WOOD[1] : WOOD[2];
        else col = grain ? WOOD[2] : WOOD[3];
        pset(b, x, y, col, 5);
      }
    }
    // 7 tiny matching color-coded weekday marker pips along front wooden lip!
    for (let d = 0; d < 7; d++) {
      const cxSlot = Math.round(x0 + 3 + (d + 0.5) * ((x1 - x0 - 6) / 7));
      pset(b, cxSlot, trayBot + 5, PILLS[d][0], 5);
      pset(b, cxSlot, trayBot + 4, PILLS[d][1], 5);
    }
    // Tiny cute front brass clasp tab right at top-center
    rect(b, 34, trayBot - 1, 4, 3, BRASS[1], 5);
    pset(b, 35, trayBot - 1, BRASS[2], 5);
    pset(b, 37, trayBot + 1, BRASS[0], 5);

    // 5. Clean crisp PURE-WHITE diagonal shine streak sweeping smoothly across open case & pills!
    if (sweep > 0.10 && sweep < 0.78) {
      const sxCenter = 6 + ((sweep - 0.10) / 0.68) * 60;
      for (let y = lidTopY + 1; y < frontBot - 1; y++) {
        for (let x = x0 + 2; x < x1 - 2; x++) {
          const i = y * sz + x;
          if (!b.c[i]) continue;
          const diag = (x + (y - 36) * 0.65) - sxCenter;
          if (Math.abs(diag) < 2.1) {
            pset(b, x, y, Math.abs(diag) < 1.0 ? SHINE : SHINE_SOFT, 6);
          }
        }
      }
    }

    // Crisp clean hygienic white cross sparkles winking near the open lid!
    if (t < 10 || (t >= 20 && t <= 28)) {
      star(b, 53, lidTopY + 1, t < 5 || (t >= 22 && t <= 26) ? 2 : 1, SHINE_SOFT, SHINE, 9);
    }
    if (t >= 6 && t <= 16) {
      star(b, 17, trayTop - 4, 1, SHINE_SOFT, SHINE, 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pill_organizer_16bit;
}
]);

window.pixelBatch("7401-16bit",[
function(){
const harbor_floating_crane_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function thickSeg(x0, y0, x1, y1, w, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const tx = x0 + (x1 - x0) * i / n;
      const ty = y0 + (y1 - y0) * i / n;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(tx + dx, ty + dy, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const HULL = ["#424c5c", "#5b677a", "#78869c", "#9daac0"];
  const RED = ["#781520", "#a6222c", "#d63838", "#f26352"];
  const CABIN = ["#b9c3d4", "#dde3ed", "#f5f8fc"];
  const STEEL = ["#2b3240", "#454f63", "#707d94"];
  const WATER = ["#174780", "#2268b0", "#3a94d9", "#7ed2f7", "#e8faff"];

  function scene(f) {
    const waveBob = Math.round(Math.sin(f * Math.PI / 24) * 1.15);
    const hookDrop = Math.round(Math.sin(f * Math.PI / 12) * 2.2);
    const hookSway = Math.round(Math.cos(f * Math.PI / 24) * 1.3);
    const waveShift = f * 0.52;

    // 1) Barge hull, deckhouse & red A-frame crane (riding gently on waves)
    off(0, waveBob, () => {
      // Backstay steel tension cables (left deck to crane top tip)
      part(() => {
        seg(15, 41, 47, 11, STEEL[0]);
        seg(20, 41, 48, 12, STEEL[1]);
        // Hoist guide cable along jib
        seg(32, 34, 49, 13, STEEL[2]);
      }, null);

      // Rear control cabin / deckhouse (white painted steel with blue bridge windows)
      part(() => {
        poly([[11, 35], [24, 35], [24, 44], [11, 44]], CABIN);
        rect(10, 34, 15, 2, "#8f9db3");
        // Windows
        rect(13, 37, 4, 3, "#2b6cb0");
        rect(19, 37, 4, 3, "#2b6cb0");
        px(13, 37, "#8ce0ff"); px(19, 37, "#8ce0ff");
        // Small radar mast & warm amber beacon
        seg(16, 34, 16, 29, STEEL[1]);
        seg(14, 31, 18, 31, STEEL[1]);
        px(16, 28, (f % 24 < 12) ? "#ffe066" : "#ff8c2e");
      }, "#253042");

      // Towering bold red A-frame crane gantry & diagonal lattice truss!
      part(() => {
        // Rear A-leg
        thickSeg(24, 43, 47, 11, 3, RED[1]);
        seg(24, 43, 47, 11, RED[3]);
        // Front A-leg
        thickSeg(34, 43, 49, 12, 3, RED[2]);
        seg(34, 43, 49, 12, RED[3]);
        // Lattice cross-braces between legs
        const steps = 5;
        for (let i = 0; i < steps; i++) {
          const t0 = i / steps, t1 = (i + 1) / steps;
          const ax0 = 25 + (48 - 25) * t0, ay0 = 42 + (12 - 42) * t0;
          const bx0 = 35 + (49 - 35) * t0, by0 = 42 + (13 - 42) * t0;
          const ax1 = 25 + (48 - 25) * t1, ay1 = 42 + (12 - 42) * t1;
          const bx1 = 35 + (49 - 35) * t1, by1 = 42 + (13 - 42) * t1;
          seg(ax0, ay0, bx1, by1, RED[0]);
          seg(bx0, by0, ax1, ay1, RED[3]);
        }
        // Heavy pulley sheave head at crane apex
        ell(49, 12, 3.2, 3.2, STEEL);
        px(48, 11, "#cfd9e8");
        // Orange-red hazard arm pivot base blocks on barge deck
        rect(22, 41, 6, 4, RED[0]);
        rect(32, 41, 6, 4, RED[1]);
      }, "#4a1019");

      // Vertical hoist cable from tip pulley down to suspended hook block
      const hx = 51 + hookSway;
      const hy = 31 + hookDrop;
      seg(51, 14, hx, hy - 3, STEEL[0]);
      seg(50, 14, hx - 1, hy - 3, STEEL[1]);

      // Heavy yellow-and-black striped pulley block & iron hanging hook
      part(() => {
        rect(hx - 3, hy - 3, 6, 5, "#f5be33");
        rect(hx - 3, hy - 2, 6, 1, "#2a2730");
        rect(hx - 3, hy, 6, 1, "#2a2730");
        px(hx - 2, hy - 3, "#fff0a0");
        // Curved steel crane hook
        seg(hx, hy + 2, hx, hy + 4, STEEL[2]);
        px(hx + 1, hy + 5, STEEL[1]);
        px(hx + 1, hy + 6, STEEL[1]);
        px(hx, hy + 7, STEEL[0]);
        px(hx - 1, hy + 7, STEEL[0]);
        px(hx - 2, hy + 6, STEEL[2]);
      }, "#1d222e");

      // Grey flat-bottom barge hull (平底台船)
      part(() => {
        poly([[7, 43], [52, 43], [50, 52], [9, 52]], HULL);
        // Deck edge trim highlight
        rect(7, 43, 45, 2, HULL[3]);
        // Reddish-rust anti-fouling lower waterline hull stripe
        rect(9, 49, 41, 3, "#a83436");
        rect(9, 51, 41, 1, "#701f24");
        // Steel plate seam lines & dark rubber tire fenders
        for (const fx of [14, 24, 34, 44]) {
          seg(fx, 45, fx, 49, HULL[0]);
          ell(fx - 2, 47, 1.5, 2.0, "#242733");
        }
        // Mooring bollards on bow/stern deck
        rect(9, 41, 2, 2, STEEL[1]);
        rect(47, 41, 2, 2, STEEL[1]);
      }, "#232a36");
    });

    // 2) Rolling blue harbor wave ribbon (strictly isolated emblem padding)
    part(() => {
      area(7, 50, 60, 59, (x, y) => {
        const edgeFade = Math.min((x - 7) / 6, (60 - x) / 6, 1);
        const top = 51.5 + Math.sin(x * 0.28 - waveShift) * 1.35;
        const bot = 57.5 + (edgeFade < 1 ? -(1 - edgeFade) * 3.0 : 0);
        if (y < top || y > bot) return null;
        if (y < top + 1.1) return (Math.sin(x * 0.45 - waveShift) > -0.15) ? WATER[4] : WATER[3];
        if (y < top + 2.5) return WATER[2];
        if (y < bot - 1.5) return WATER[1];
        return WATER[0];
      });
      // White sunlit surface wave crests
      for (let i = 0; i < 4; i++) {
        const wx = 12 + ((i * 12 + Math.floor(f * 0.45)) % 42);
        const wy = 53 + (i % 2);
        seg(wx, wy, wx + 3, wy, WATER[3]);
      }
    }, "#13325c");

    // Subtle sunlit metal glint on the crane pulley sheave
    if (f >= 12 && f <= 18) glint(48, 10 + waveBob, W);
    if (f >= 34 && f <= 40) glint(50, 29 + hookDrop, "#fff6c2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return harbor_floating_crane_16bit;
},
function(){
const cobalt_lightning_lance_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141838", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function thickLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 1.5;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n;
      const cy = y0 + (y1 - y0) * i / n;
      const R = Math.ceil(r);
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy <= r * r) px(cx + dx, cy + dy, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Distinct crackling zigzag spine patterns cycling dynamically
  const BOLTS = [
    [[9, 34], [16, 32], [22, 36], [28, 30], [35, 37], [42, 31], [48, 35], [54, 34]],
    [[9, 35], [15, 37], [22, 31], [29, 36], [36, 30], [43, 36], [49, 32], [54, 34]],
    [[9, 33], [17, 36], [23, 32], [30, 38], [36, 31], [42, 35], [48, 32], [54, 34]],
    [[9, 34], [16, 30], [23, 35], [30, 32], [37, 37], [44, 31], [49, 35], [54, 34]]
  ];

  // Draw back or front half of a tilted elliptical electric ring wrapping the lance
  function elecRing(cx, cy, rx, ry, tilt, front, colOuter, colInner, phase) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== front) continue;
      // Clean thin ring with subtle crackling shimmer
      const jit = Math.sin(a * 4 + phase * Math.PI / 6) * 0.4;
      const ux = Math.cos(a) * (rx + jit * 0.35);
      const uy = Math.sin(a) * (ry + jit * 0.4);
      const x = cx + ux * ca - uy * sa;
      const y = cy + ux * sa + uy * ca;
      // Push bright luminous ring arcs to post layer so they glow crisply without heavy black outlines!
      if (front) {
        glint(x, y, Math.cos(a - phase * 0.4) > 0.25 ? colInner : colOuter);
      } else {
        glint(x, y, "#3b78ff");
      }
    }
  }

  function scene(f) {
    const boltIdx = Math.floor(f / 3) % BOLTS.length;
    const pts = BOLTS[boltIdx];
    const surgeX = 12 + ((f % 16) / 16) * 42;
    const pulse = Math.sin(f * Math.PI / 6);
    const tipBurst = 1 + (Math.sin(f * Math.PI / 3) * 0.5 + 0.5) * 0.55;

    // Ring positions glide smoothly forward left -> right wrapping the lance
    const rings = [
      { cx: 19 + ((f * 0.45) % 8), ry: 8.8,  rx: 2.8, tilt: -0.22 },
      { cx: 31 + ((f * 0.45) % 8), ry: 11.2, rx: 3.4, tilt: -0.20 },
      { cx: 43 + ((f * 0.45) % 6), ry: 7.8,  rx: 2.5, tilt: -0.24 }
    ];

    // 1) Back halves of the thin luminous wrapping electric rings
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      elecRing(r.cx, 34, r.rx, r.ry, r.tilt, false, "#3b78ff", "#9ce8ff", f + i * 3);
    }

    // 2) Secondary thin cobalt crackling arc tendrils darting along the shaft
    for (let i = 1; i < pts.length - 2; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      if ((i + boltIdx) % 2 === 0) {
        const up = (i % 2 === 0) ? -1 : 1;
        seg(p0[0], p0[1], (p0[0] + p1[0]) * 0.5, p0[1] + up * (4.5 + (f % 2)), "#367dff");
        seg((p0[0] + p1[0]) * 0.5, p0[1] + up * (4.5 + (f % 2)), p1[0], p1[1], "#8be0ff");
      }
    }

    // 3) Main lightning lance layered core (cobalt outer -> electric cyan -> silver-white spine)
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const thick = 1.4 + (i / pts.length) * 1.2;
      thickLine(a[0], a[1], b[0], b[1], thick + 1.2, "#245ee0");
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const thick = 0.9 + (i / pts.length) * 0.9;
      thickLine(a[0], a[1], b[0], b[1], thick + 0.6, "#66ccff");
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const thick = 0.55 + (i / pts.length) * 0.45;
      thickLine(a[0], a[1], b[0], b[1], thick, "#e8faff");
      seg(a[0], a[1], b[0], b[1], W);
    }

    // Travelling bright surge bulge moving left-to-right along the bolt
    for (let i = 0; i < pts.length - 1; i++) {
      const midX = (pts[i][0] + pts[i + 1][0]) * 0.5;
      if (Math.abs(midX - surgeX) < 6) {
        const midY = (pts[i][1] + pts[i + 1][1]) * 0.5;
        thickLine(midX - 2, midY, midX + 2, midY, 2.0, "#b8f0ff");
        thickLine(midX - 1, midY, midX + 1, midY, 1.2, W);
      }
    }

    // 4) Piercing spearhead flare bursting at the right tip! (kept strictly <= 60)
    const tx = 51, ty = 34;
    thickLine(tx - 4, ty - 4.5, tx + 7, ty, 1.0, "#2f6eff");
    thickLine(tx - 4, ty + 4.5, tx + 7, ty, 1.0, "#2f6eff");
    thickLine(tx - 1, ty - 8 * tipBurst * 0.72, tx, ty + 8 * tipBurst * 0.72, 0.8, "#47a3ff");
    const rayLen = 6.0 + pulse * 1.2;
    for (const [dx, dy] of [[1, 0], [0.7, -0.7], [0.7, 0.7], [0, -1], [0, 1], [-0.5, -0.7], [-0.5, 0.7]]) {
      const len = dx > 0.8 ? 8.2 : rayLen;
      seg(tx, ty, tx + dx * len, ty + dy * len, "#6bd4ff");
      seg(tx, ty, tx + dx * (len * 0.62), ty + dy * (len * 0.62), W);
    }
    thickLine(tx - 2, ty, tx + 2, ty, 2.6, "#9cecff");
    thickLine(tx - 1, ty, tx + 1, ty, 1.7, W);

    // 5) Front halves of wrapping electric rings (crisp glowing luminous arcs!)
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      elecRing(r.cx, 34, r.rx, r.ry, r.tilt, true, "#6bd4ff", W, f + i * 3);
    }

    // 6) Flying electric tip spark particles bursting outward (within [7..60])
    for (let i = 0; i < 8; i++) {
      const age = (f + i * 5) % 16;
      const t = age / 16;
      const ang = -1.25 + (i % 7) * 0.42;
      const dist = 3.5 + t * 8.5;
      const sx = Math.round(tx + Math.cos(ang) * dist);
      const sy = Math.round(ty + Math.sin(ang) * dist * 1.1);
      if (sx >= 7 && sx <= 60 && sy >= 15 && sy <= 53) {
        glint(sx, sy, t < 0.45 ? W : (t < 0.75 ? "#94ebff" : "#4096ff"));
      }
    }
    // Small rear tail crackling sparks on the left
    const tTail = (f % 12);
    glint(8 + (tTail % 3), 31 + (tTail % 3), "#8ce2ff");
    glint(10 + (tTail % 3), 37 - (tTail % 2), W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return cobalt_lightning_lance_16bit;
},
function(){
const lantern_mountain_stairs_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f1526", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function inVignette(x, y) {
    // Rounded-square shrine diorama emblem strictly within [7..60] (54x54 -> ~82% w/ outline)
    const x0 = 7, y0 = 7, x1 = 60, y1 = 60, r = 11;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }
  function vpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inVignette(x, y)) px(x, y, c);
  }
  function vrect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) vpx(x + i, y + j, c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) {
      if (inVignette(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function stoneLantern(cx, baseY, sc, flamePhase) {
    const h = Math.round(13 * sc);
    const w = Math.max(2, Math.round(3.5 * sc));
    const flicker = Math.sin(flamePhase) > 0.2 ? 1 : 0;
    const warm = Math.sin(flamePhase * 1.7) > 0 ? "#ffea82" : "#ffba42";
    // Base pedestal & stone column
    const colTop = baseY - Math.round(6 * sc);
    vrect(cx - w, baseY - Math.round(2 * sc), w * 2 + 1, Math.round(2 * sc) + 1, "#4e5363");
    vrect(cx - Math.max(1, Math.round(w * 0.5)), colTop, Math.max(2, Math.round(w * 1.0)) + (w > 2 ? 0 : 1), Math.round(5 * sc), "#64697a");
    // Highlight left stone edge from lantern glow
    vpx(cx, colTop, "#a8836b");
    // Glowing firebox chamber (hibukuro)
    const fbY = colTop - Math.round(3 * sc) - 1;
    const fbH = Math.max(2, Math.round(3.2 * sc));
    const fbW = Math.max(2, Math.round(w * 0.9));
    vrect(cx - fbW, fbY, fbW * 2 + 1, fbH, "#3b3545");
    // Warm orange flame core inside firebox opening
    const fw = Math.max(1, fbW - 1);
    vrect(cx - fw, fbY + 1, fw * 2 + 1, Math.max(1, fbH - 1), flicker ? "#ff8828" : "#e36820");
    vpx(cx, fbY + Math.max(1, fbH - 1) - (flicker ? 1 : 0), warm);
    if (sc > 0.75) vpx(cx, fbY + fbH - 1, "#fff5c4");
    // Broad curved stone roof cap (kasa) & finial (hoju)
    const capY = fbY - 1;
    vrect(cx - w - 1, capY, w * 2 + 3, 2, "#3a4052");
    vrect(cx - w, capY - 1, w * 2 + 1, 1, "#596075");
    vpx(cx, capY - 2, "#757c91");
    // Warm underside bounce light on the roof eaves
    vrect(cx - fbW, capY + 1, fbW * 2 + 1, 1, "#9c6348");
    // Soft amber glow halo pixels over surrounding steps/trees (dithered, opaque!)
    const hr = Math.round(5.5 * sc) + flicker;
    for (let dy = -hr; dy <= hr; dy++) {
      for (let dx = -hr; dx <= hr; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 2 && d <= hr * hr && ((dx + dy) & 1) === 0) {
          const tx = cx + dx, ty = fbY + Math.floor(fbH / 2) + dy;
          if (inVignette(tx, ty)) {
            const cur = g[ty * S + tx];
            if (cur === "#1a2933" || cur === "#22363f" || cur === "#2f474d") {
              px(tx, ty, d < hr * hr * 0.45 ? "#7a4e36" : "#4a3e40");
            } else if (cur === "#3f4659" || cur === "#545b70" || cur === "#686e82") {
              px(tx, ty, d < hr * hr * 0.45 ? "#d99252" : "#9c7056");
            }
          }
        }
      }
    }
    return [cx, fbY];
  }

  function scene(f) {
    const t = f * Math.PI / 24;

    // 1) Twilight dusk sky gradient inside rounded vignette
    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inVignette(x, y)) continue;
        let c;
        if (y < 14) c = "#231e42";
        else if (y < 19) c = ((x + y) % 2 === 0) ? "#231e42" : "#422b59";
        else if (y < 24) c = "#422b59";
        else if (y < 28) c = ((x + y) % 2 === 0) ? "#6e3b63" : "#422b59";
        else if (y < 32) c = "#9c5161";
        else if (y < 36) c = "#d97a54";
        else c = "#f2aa63";
        px(x, y, c);
      }
    }
    // Tiny evening twilight stars high in the indigo sky
    vpx(27, 12, "#fff0bd");
    vpx(40, 14, (f % 24 < 12) ? "#ffe8a3" : "#a89dc9");
    vpx(34, 10, "#dcd6f5");

    // 2) Deep distant cedar mountain silhouette ridge behind top of stairs
    for (let x = 7; x <= 60; x++) {
      const ridge = 27 + Math.round(Math.sin(x * 0.22) * 2.5 - Math.abs(x - 34) * 0.25);
      for (let y = ridge; y <= 60; y++) vpx(x, y, "#1f2e3b");
    }

    // 3) Flanking dense cedar forest walls & tall vertical trunks (left & right!)
    for (let y = 7; y <= 60; y++) {
      const progress = Math.max(0, (y - 26) / 34);
      // Narrow gap at horizon widening nicely down to the foreground stairs
      const leftEdge = Math.round(29 - progress * 17);
      const rightEdge = Math.round(38 + progress * 17);
      for (let x = 7; x <= 60; x++) {
        if (!inVignette(x, y)) continue;
        // Conifer jagged foliage silhouettes framing sky gap
        const jagL = Math.round(Math.sin(y * 0.7) * 2 + Math.cos(y * 1.3) * 1.5);
        const jagR = Math.round(Math.cos(y * 0.65) * 2 + Math.sin(y * 1.2) * 1.5);
        const inLeft = (x <= (y < 28 ? 25 - (28 - y) * 0.15 + jagL : leftEdge));
        const inRight = (x >= (y < 28 ? 42 + (28 - y) * 0.15 + jagR : rightEdge));
        if (inLeft || inRight) {
          const isTrunk = (y > 22 && ((x % 7 === 1) || (x % 7 === 2)));
          let c = isTrunk ? "#21262e" : ((x + y) % 5 === 0 ? "#2f474d" : ((x * 3 + y) % 3 === 0 ? "#1a2933" : "#22363f"));
          px(x, y, c);
        }
      }
    }

    // 4) Central rising perspective stone staircase (石段)
    const steps = 11;
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const yTop = Math.round(29 + t0 * 31);
      const yBot = Math.round(29 + t1 * 31);
      const halfW0 = 3.8 + t0 * 14.5;
      const halfW1 = 3.8 + t1 * 14.5;
      for (let y = yTop; y <= yBot; y++) {
        const hw = Math.round(halfW0 + ((y - yTop) / Math.max(1, yBot - yTop)) * (halfW1 - halfW0));
        const isTread = y < yBot - (s > 5 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          let c = isTread ? (s % 2 === 0 ? "#686e82" : "#545b70") : "#3f4659";
          // Individual stone block seam gaps
          if (isTread && ((x - 34 + s * 3) % (6 + Math.floor(s / 3)) === 0)) c = "#353b4d";
          // Stone curb rail edging along both flanks of stairs
          if (Math.abs(x - 34) >= hw - 1) c = isTread ? "#7d8294" : "#2c3140";
          vpx(x, y, c);
        }
      }
    }

    // Small dark distant torii silhouette crowning the top of the stairs at dusk!
    vrect(29, 24, 10, 2, "#3b2130");
    vrect(30, 26, 8, 1, "#4f2b38");
    vrect(31, 25, 1, 5, "#2e1a26");
    vrect(36, 25, 1, 5, "#2e1a26");

    // 5) Three pairs of warm orange stone lanterns retreating up the stairs!
    // Distant pair
    stoneLantern(29, 34, 0.48, t * 2 + 0.5);
    stoneLantern(39, 34, 0.48, t * 2 + 2.4);
    // Midground pair
    stoneLantern(24, 44, 0.72, t * 2 + 1.4);
    stoneLantern(44, 44, 0.72, t * 2 + 3.6);
    // Foreground hero pair
    stoneLantern(17, 57, 1.0, t * 2 + 0.0);
    stoneLantern(51, 57, 1.0, t * 2 + 2.9);

    // 6) Tiny drifting dusk firefly / golden ember motes rising through cedar gloom
    for (let i = 0; i < 4; i++) {
      const fx = Math.round(23 + i * 8 + Math.sin(t + i * 1.9) * 3.5);
      const fy = Math.round(52 - ((f * 0.4 + i * 9) % 30));
      post.push([fx, fy, (f + i * 5) % 12 < 6 ? "#fff0a6" : "#ffba52"]);
    }

    // Crisp subtle warm dusk inner rim corner highlights inside the dark vignette border
    for (let x = 18; x <= 50; x += 2) {
      if (inVignette(x, 7)) px(x, 7, "#3a2d5c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return lantern_mountain_stairs_16bit;
},
function(){
const tatami_low_storage_box_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD_F = ["#8c5b32", "#b37b47", "#d49c62", "#e8be84"];
  const WOOD_S = ["#5e3b20", "#7d512e", "#9e6b3f"];
  const TATAMI = ["#4e7d36", "#6ea345", "#94c45c", "#bae07b"];
  const HERI = ["#182e2a", "#26473e", "#3b6659"];

  function scene(f) {
    // Smooth open-and-close lid animation (closed at f=0..7, lifts smoothly, pauses open, glides shut)
    let open = 0;
    if (f >= 8 && f <= 20) {
      const t = (f - 8) / 12;
      open = t * t * (3 - 2 * t);
    } else if (f > 20 && f <= 30) {
      open = 1;
    } else if (f > 30 && f <= 42) {
      const t = 1 - (f - 30) / 12;
      open = t * t * (3 - 2 * t);
    }

    // Isometric wooden storage box anchor vertices
    // Top rim quad: back-left BL, back-right BR, front-right FR, front-left FL
    const BL = [20, 26], BR = [58, 32], FR = [46, 42], FL = [8, 36];
    const dH = 16;

    // 1) Inside hollow wooden storage cavity + neatly folded indigo/cream bedding visible when lifted!
    part(() => {
      poly([BL, BR, FR, FL], "#3d2616");
      // Interior back walls shaded
      poly([BL, BR, [BR[0], BR[1] + 9], [BL[0], BL[1] + 9]], "#4a2e1a");
      poly([BL, FL, [FL[0], FL[1] + 9], [BL[0], BL[1] + 9]], "#331e10");
      // Neatly folded cream futon & indigo zabuton cloth tucked inside
      poly([[19, 32], [35, 34], [32, 39], [16, 37]], ["#c7d4e6", "#e4edf7", "#f7f9fc"]);
      poly([[35, 34], [49, 36], [46, 41], [32, 39]], ["#263c5e", "#385882", "#5178a8"]);
      seg(18, 34, 33, 36, "#9aaec7");
      seg(34, 37, 46, 39, "#1c2d47");
    }, "#2b1a0e");

    // 2) Exterior wooden chest front & right-side faces (warm hinoki planks!)
    part(() => {
      // Front long face (left-bottom)
      poly([FL, FR, [FR[0], FR[1] + dH], [FL[0], FL[1] + dH]], WOOD_F);
      // Horizontal plank seams & subtle wood grain lines
      for (const frac of [0.34, 0.68]) {
        const ly = FL[1] + dH * frac, ry = FR[1] + dH * frac;
        seg(FL[0] + 1, ly, FR[0] - 1, ry, "#784c27");
        seg(FL[0] + 1, ly + 1, FR[0] - 1, ry + 1, "#e3b476");
      }
      // Subtle recessed finger-pull slot near top center of front face
      seg(24, 41, 31, 42, "#3b2313");
      seg(24, 42, 31, 43, "#5e381e");
      // Right short face (darker side shading)
      poly([FR, BR, [BR[0], BR[1] + dH], [FR[0], FR[1] + dH]], WOOD_S);
      for (const frac of [0.34, 0.68]) {
        seg(FR[0] + 1, FR[1] + dH * frac, BR[0] - 1, BR[1] + dH * frac, "#4a2c16");
      }
      // Crisp corner highlight bevels
      seg(FL[0], FL[1], FL[0], FL[1] + dH, "#f0cc97");
      seg(FR[0], FR[1], FR[0], FR[1] + dH, "#b8824c");
      // Grounding recessed base plinth shadow lip
      seg(FL[0] + 1, FL[1] + dH - 1, FR[0] - 1, FR[1] + dH - 1, "#663f1e");
      seg(FR[0] + 1, FR[1] + dH - 1, BR[0] - 1, BR[1] + dH - 1, "#452914");
    }, "#3b2312");

    // 3) Hinged green bordered Tatami Lid (pivoting smoothly upward from back long edge!)
    // Rear hinge edge stays along BL->BR while front edge FL->FR swings up!
    const liftY = open * 15;
    const liftX = open * 4;
    const lBL = [BL[0], BL[1] - open * 1];
    const lBR = [BR[0], BR[1] - open * 1];
    const lFL = [FL[0] + liftX, FL[1] - liftY];
    const lFR = [FR[0] + liftX, FR[1] - liftY];
    const lidT = 4;

    part(() => {
      // Wooden thickness rim underside visible underneath front edge when lifting
      poly([lFL, lFR, [lFR[0], lFR[1] + lidT], [lFL[0], lFL[1] + lidT]], "#8f5e33");
      poly([lFR, lBR, [lBR[0], lBR[1] + lidT], [lFR[0], lFR[1] + lidT]], "#5e3b1f");

      // Dark forest-indigo fabric border (heri 縁) along the full tatami slab
      poly([lBL, lBR, lFR, lFL], HERI);

      // Helper to lerp inside the quad (u along BL->BR, v along BL->FL)
      function qpt(u, v) {
        const ax = lBL[0] + (lBR[0] - lBL[0]) * u;
        const ay = lBL[1] + (lBR[1] - lBL[1]) * u;
        const bx = lFL[0] + (lFR[0] - lFL[0]) * u;
        const by = lFL[1] + (lFR[1] - lFL[1]) * u;
        return [ax + (bx - ax) * v, ay + (by - ay) * v];
      }

      // Fresh woven igusa rush green mat inner area (with clean dark-green heri borders left/right!)
      const m0 = qpt(0.08, 0.08), m1 = qpt(0.92, 0.08), m2 = qpt(0.92, 0.92), m3 = qpt(0.08, 0.92);
      poly([m0, m1, m2, m3], TATAMI);

      // Crisp fine woven rush stripes running parallel across the tatami face
      for (let i = 1; i < 12; i++) {
        const v = 0.08 + (i / 12) * 0.84;
        const pA = qpt(0.09, v);
        const pB = qpt(0.91, v);
        const c = (i % 2 === 0) ? (i < 5 ? TATAMI[3] : TATAMI[2]) : TATAMI[1];
        seg(pA[0], pA[1], pB[0], pB[1], c);
      }
      // Subtle geometric woven diamond glint along heri edge trim
      for (let i = 1; i < 7; i++) {
        const v = i / 7;
        const hL = qpt(0.04, v), hR = qpt(0.96, v);
        px(hL[0], hL[1], "#4e806f");
        px(hR[0], hR[1], "#355c4e");
      }
      // Sunlit front-top crisp bevel edge
      seg(lFL[0] + 2, lFL[1], lFR[0] - 2, lFR[1], "#59917e");
      // Tiny silver brass hinge pins peeking along back edge when opening
      if (open > 0.15) {
        px(28, 27, "#cfd8e8");
        px(48, 30, "#cfd8e8");
      }
    }, "#1f3328");

    // Soft bright breeze glint when lid finishes lifting smoothly
    if (f >= 18 && f <= 24) {
      glint(16 + Math.round(open * 4), 20, W);
      glint(22 + Math.round(open * 4), 19, "#d8f5a6");
    }
    if (f >= 41 && f <= 45) {
      // Gentle settle puff pixel at bottom lip
      glint(12, 37, "#fff2c4");
      glint(44, 43, "#fff2c4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return tatami_low_storage_box_16bit;
},
function(){
const floating_glass_buoy_net_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241926", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#c4fbff" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const ROPE = ["#593e28", "#855e3a", "#b08454", "#d6ad78"];

  // Map spherical UV point onto front hemisphere of buoy
  function sphPt(cx, cy, R, lat, lon) {
    const y = Math.sin(lat) * R;
    const rc = Math.cos(lat) * R;
    const x = Math.sin(lon) * rc;
    const z = Math.cos(lon) * rc;
    return [cx + x, cy + y, z];
  }

  function ropeCurve(cx, cy, R, points, f) {
    for (let i = 1; i < points.length; i++) {
      const p0 = sphPt(cx, cy, R + 0.5, points[i - 1][0], points[i - 1][1]);
      const p1 = sphPt(cx, cy, R + 0.5, points[i][0], points[i][1]);
      if (p0[2] < -1 && p1[2] < -1) continue;
      const n = Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1]), 1) * 1.4;
      for (let k = 0; k <= n; k++) {
        const tx = p0[0] + (p1[0] - p0[0]) * k / n;
        const ty = p0[1] + (p1[1] - p0[1]) * k / n;
        const twist = ((Math.floor(i * 2 + k) % 3) === 0);
        // Subtle shadow pixel directly beneath rope on the glass
        px(tx, ty + 1, "#185478");
        // Sleek braided hemp rope strand letting sea-aqua glass shine through!
        px(tx, ty, twist ? ROPE[3] : ROPE[2]);
        if (twist) px(tx + 0.6, ty + 0.4, ROPE[1]);
      }
    }
  }

  function scene(f) {
    const cx = 34, cy = 38, R = 20.5;
    const sway = Math.sin(f * Math.PI / 24);
    const swayY = Math.cos(f * Math.PI / 24);

    // 1) Top braided hemp hanging loop & gathered neck collar
    part(() => {
      area(28, 7, 40, 20, (x, y) => {
        const dx = x - 34, dy = y - 13.5;
        const d = (dx * dx) / 26 + (dy * dy) / 36;
        if (d > 1.05 || d < 0.42) return null;
        return ((x + y) % 3 === 0) ? ROPE[3] : ((x - y) % 3 === 0 ? ROPE[1] : ROPE[2]);
      });
    }, "#3b2617");

    // 2) Luminous sea-aqua blown glass sphere (strictly opaque translucent shading!)
    part(() => {
      area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > R) return null;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let c;
        // Thick dark ocean-teal glass rim on perimeter
        if (dist > R - 2.3) c = ny < -0.2 ? "#46a9c9" : "#154666";
        else if (ny > 0.32 && dist < R - 2.5) {
          // Bright lower inner caustic refraction crescent (shifts gently with sway!)
          const cxShift = nx - sway * 0.14;
          const caus = Math.sqrt(cxShift * cxShift + (ny - 0.54) * (ny - 0.54));
          if (caus < 0.28) c = "#c7fcff";
          else if (caus < 0.46) c = "#70e6f5";
          else c = "#2380ad";
        } else {
          // Rich clear sea-blue interior gradient
          const grad = -0.35 * nx - 0.45 * ny + 0.5 * nz;
          c = grad > 0.58 ? "#6fdff2" : grad > 0.34 ? "#36b5db" : grad > 0.1 ? "#1e82b5" : "#175d8c";
        }
        // Subtle inner curved glass sheen band on right-edge back wall
        if (nx > 0.52 && nx < 0.72 && ny > -0.4 && ny < 0.35 && dist < R - 2) {
          c = "#62d4eb";
        }
        return c;
      });

      // Gently swaying internal bright curved white specular glint!
      const hx = sway * 1.4, hy = swayY * 0.9;
      area(cx - 14 + hx, cy - 15 + hy, cx + 2 + hx, cy - 1 + hy, (x, y) => {
        const u = (x - (cx - 7 + hx)) / 7.2, v = (y - (cy - 8 + hy)) / 5.2;
        const ang = u * 0.8 + v * 0.6;
        const d = u * u + v * v;
        if (d < 0.72 && d > 0.12 && x < cx + hx - 1 && y < cy + hy - 2) {
          return (Math.abs(u + 0.25) < 0.35 && v < 0.1) ? W : "#d9fbff";
        }
        return null;
      });
      // Crisp secondary curved highlight dot lower-left of the glint
      px(cx - 12 + hx, cy - 3 + hy, W);
      px(cx - 11 + hx, cy - 2 + hy, "#c2f9ff");

      // Tiny trapped glass air bubbles drifting gently inside the sea-glass globe
      px(cx + 6 + Math.round(sway), cy - 6 + Math.round(swayY * 0.6), "#ccfaff");
      px(cx + 9 - Math.round(sway * 0.6), cy + 2, "#8cecf7");
      px(cx - 6 - Math.round(sway * 0.5), cy + 8 - Math.round(swayY * 0.5), "#ccfaff");
      px(cx + 2, cy - 10 + Math.round(swayY), "#e6fdff");
    }, "#123a54");

    // 3) Wide-spaced woven brown hemp rope diamond net letting the clear blue glass glow!
    part(() => {
      const nStrands = 4;
      for (let s = 0; s < nStrands; s++) {
        const lon0 = -1.65 + (s / (nStrands - 1)) * 3.3;
        const ptsA = [], ptsB = [];
        for (let k = 0; k <= 16; k++) {
          const lat = -1.18 + (k / 16) * 2.36;
          ptsA.push([lat, lon0 + (lat + 1.18) * 0.52]);
          ptsB.push([lat, lon0 - (lat + 1.18) * 0.52]);
        }
        ropeCurve(cx, cy, R, ptsA, f);
        ropeCurve(cx, cy, R, ptsB, f);
      }
      // Top & bottom securing hemp collar rings hugging the sphere
      const topRing = [], botRing = [];
      for (let k = 0; k <= 20; k++) {
        const lon = -1.55 + (k / 20) * 3.1;
        topRing.push([-1.06, lon]);
        botRing.push([1.06, lon]);
      }
      ropeCurve(cx, cy, R, topRing, f);
      ropeCurve(cx, cy, R, botRing, f);

      // Cute small hemp knots at visible wide diamond crossings
      const knots = [
        [0, -0.56], [0, 0.56],
        [-0.58, 0], [0.58, 0],
        [-0.58, -1.0], [-0.58, 1.0],
        [0.58, -1.0], [0.58, 1.0]
      ];
      for (const [lat, lon] of knots) {
        const p = sphPt(cx, cy, R + 0.6, lat, lon);
        if (p[2] > 2) {
          px(p[0], p[1], ROPE[3]);
          px(p[0] + 1, p[1], ROPE[2]);
          px(p[0], p[1] + 1, ROPE[1]);
          px(p[0] + 1, p[1] + 1, ROPE[0]);
        }
      }
    }, null);

    // 4) Sparkles flickering across the ocean glass reflections
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 8) star(27 + Math.round(sway), 29 + Math.round(swayY * 0.5), [0, 1, 2, 2, 1, 1, 0, 0][t1], "#b8f7ff");
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 8) star(36 - Math.round(sway * 0.8), 49, [0, 1, 2, 2, 1, 0, 0, 0][t2], "#d9fcff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return floating_glass_buoy_net_16bit;
},
function(){
const paisley_silk_neckerchief_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b1320", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SILK = ["#540e1f", "#7d142a", "#ab1f38", "#d4334b", "#f06073"];
  const CREAM = "#fff2e0";
  const CREAM_SH = "#e6cbb3";

  // Tiny charming white paisley/magatama teardrop stamp
  function paisley(cx, cy, flip, col) {
    const s = flip ? -1 : 1;
    // Plump teardrop bulb + curling tail
    px(cx, cy, col); px(cx + s, cy, col);
    px(cx, cy + 1, col); px(cx + s, cy + 1, col);
    px(cx - s, cy + 1, col);
    px(cx, cy + 2, col);
    // Curved magatama hook tail pointing up-outward
    px(cx + s * 2, cy - 1, col);
    px(cx + s, cy - 2, col);
    px(cx, cy - 2, col);
    // Inner dark red silk eye dot
    px(cx, cy + 1, "#8c172f");
  }

  function scene(f) {
    const t = f * Math.PI / 24;

    // 1) Hollow back collar band forming the neck opening loop
    part(() => {
      area(14, 10, 54, 28, (x, y) => {
        const u = (x - 34) / 19.5, v = (y - 19) / 8.5;
        const d = u * u + v * v;
        if (d > 1.0) return null;
        if (d < 0.48 && y < 22) return null; // Hollow neck opening!
        if (y < 18) return (u < 0 ? "#661224" : "#4a0b19"); // Inner shadowed back lining
        return SILK[Math.min(4, Math.max(0, Math.floor((1 - (y - 16) / 14) * 3) + (u < 0 ? 1 : 0)))];
      });
      // Delicate white dashed trim along collar upper edge
      for (let x = 18; x <= 50; x += 4) {
        const v = Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 19, 2))) * 7.8;
        px(x, 19 - v, "#e6cbb3");
      }
    }, "#3b0a17");

    // 2) Short fluttering side tie tails peeking behind the front knot
    const flutterL = Math.round(Math.sin(t + 0.8) * 1.4);
    const flutterR = Math.round(Math.sin(t - 0.6) * 1.7);
    part(() => {
      poly([[29, 23], [14, 27 + flutterL], [11, 33 + flutterL], [22, 31], [30, 26]], SILK);
      seg(15, 29 + flutterL, 26, 26, CREAM_SH);
      px(17, 29 + flutterL, CREAM); px(20, 28 + flutterL, CREAM);
    }, "#3b0a17");
    part(() => {
      poly([[39, 23], [54, 27 + flutterR], [57, 34 + flutterR], [45, 31], [38, 26]], SILK);
      seg(42, 26, 53, 29 + flutterR, CREAM_SH);
      px(50, 29 + flutterR, CREAM); px(47, 28 + flutterR, CREAM);
    }, "#3b0a17");

    // 3) Broad flowing triangular paisley front silk drape (ripples gently in the wind!)
    part(() => {
      const yTop = 24, yBot = 58;
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop); // 0 at knot, 1 at pointed tip
        // Traveling wind ripple strongest toward the bottom tip
        const wave = Math.sin(t * 2 - v * 3.1) * v * 3.6;
        const centerX = 34 + wave;
        // Graceful soft triangle widening briefly below collar then tapering to sharp point
        const halfW = v < 0.14 ? 8 + v * 90 : (1 - (v - 0.14) / 0.86) * 20.5;
        const xL = Math.round(centerX - halfW);
        const xR = Math.round(centerX + halfW);
        for (let x = xL; x <= xR; x++) {
          const u = (x - centerX) / Math.max(1, halfW); // -1..1
          // Dynamic silk fold shading waves moving across the cloth
          const fold = Math.sin(u * 4.8 + v * 2.2 - t * 2);
          let shade = 2;
          if (fold > 0.45) shade = u < 0.1 ? 4 : 3;
          else if (fold > 0.05) shade = 3;
          else if (fold < -0.5) shade = 0;
          else if (fold < -0.1) shade = 1;
          // Darker tucked fold shadow right below the knot
          if (v < 0.12 && Math.abs(u) < 0.65) shade = Math.max(0, shade - 1);
          let col = SILK[shade];
          // Crisp delicate cream inner border trim running parallel to both triangle edges
          const distEdge = Math.min(x - xL, xR - x);
          if (distEdge === 2 && v > 0.1 && v < 0.94) col = (fold > -0.2 ? CREAM : CREAM_SH);
          // Second tiny dotted pin-stripe right next to trim
          if (distEdge === 4 && (y % 2 === 0) && v > 0.16 && v < 0.86) col = "#f2c4b8";
          px(x, y, col);
        }
      }

      // Delicate white paisley (magatama) motifs riding smoothly on the rippling fabric!
      const motifs = [
        [0.0, 0.30, false],
        [-0.45, 0.44, true],
        [0.44, 0.46, false],
        [0.0, 0.56, true],
        [-0.32, 0.68, false],
        [0.32, 0.72, true],
        [0.0, 0.80, false]
      ];
      for (const [u, v, flip] of motifs) {
        const y = Math.round(yTop + v * (yBot - yTop));
        const wave = Math.sin(t * 2 - v * 3.1) * v * 3.6;
        const halfW = v < 0.14 ? 8 + v * 90 : (1 - (v - 0.14) / 0.86) * 20.5;
        const mx = Math.round(34 + wave + u * halfW);
        paisley(mx, y, flip, Math.abs(u) > 0.35 ? CREAM_SH : CREAM);
      }
      // Subtle tiny decorative floral dot accents between paisleys
      for (const [u, v] of [[-0.22, 0.35], [0.22, 0.36], [-0.52, 0.58], [0.5, 0.60], [0.02, 0.42]]) {
        const y = Math.round(yTop + v * (yBot - yTop));
        const wave = Math.sin(t * 2 - v * 3.1) * v * 3.6;
        const halfW = (1 - (v - 0.14) / 0.86) * 20.5;
        px(34 + wave + u * halfW, y, "#ffe3d1");
      }
    }, "#3b0a17");

    // 4) Plump front silk gathered knot & crease highlights
    part(() => {
      ell(34, 24.2, 6.2, 4.6, SILK);
      seg(30, 22, 37, 26, SILK[0]);
      seg(31, 21, 38, 25, SILK[4]);
      px(31, 22, CREAM); px(36, 25, CREAM_SH);
      px(33, 21, "#ff99a8");
    }, "#3b0a17");

    // Glossy moving silk highlight glint sliding along the rippling drape
    const gx = 26 + Math.round(Math.sin(t * 2) * 3);
    if (f % 24 < 10) {
      glint(gx, 34, W);
      glint(gx + 1, 35, "#ffd6dd");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return paisley_silk_neckerchief_16bit;
},
function(){
const geological_fault_block_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251722", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Distinct crisp geological strata bands (front bright, side darker!)
  const BANDS_F = [
    { h: 5, c: "#6b3e26", hi: "#8a5334" }, // topsoil dark brown
    { h: 5, c: "#e6b850", hi: "#f7d47c" }, // golden ochre yellow-earth
    { h: 5, c: "#d96c34", hi: "#f08c50" }, // vivid terracotta orange
    { h: 4, c: "#ebd5b3", hi: "#fff0d6" }, // cream-tan pale band
    { h: 5, c: "#543228", hi: "#734638" }  // deep bedrock umber
  ];
  const BANDS_S = [
    "#472818", "#b38b36", "#a64c21", "#bda786", "#38201a"
  ];
  const GRASS_TOP = ["#3d6e35", "#5c9444", "#82bd5a"];

  // Isometric half-block renderer clipped cleanly by an inclined fault plane!
  function drawStrataBlock(isRightHalf, shiftX, shiftY) {
    off(shiftX, shiftY, () => {
      part(() => {
        // Front face vertices of whole uncut cutaway block (anchored nicely centered)
        // Left x=10, Right x=50, Side depth goes +9x, -8y
        // Fault crack slices diagonally: top x=31,y=24 down to bottom x=25,y=48
        const topY = 25, botY = 49;
        const fTop = 32, fBot = 25;
        const faultX = (y) => fTop + ((y - topY) / (botY - topY)) * (fBot - fTop);

        // Front strata face
        let curY = topY;
        for (let i = 0; i < BANDS_F.length; i++) {
          const b = BANDS_F[i];
          const y0 = curY, y1 = curY + b.h;
          for (let y = y0; y < y1; y++) {
            const fx = Math.round(faultX(y));
            const xStart = isRightHalf ? fx + 1 : 10;
            const xEnd = isRightHalf ? 49 : fx - 1;
            for (let x = xStart; x <= xEnd; x++) {
              let col = (y === y0) ? b.hi : b.c;
              // Tiny fossil / pebble grain texture specks inside rock bands
              if (((x * 13 + y * 7) % 19 === 0) && y > y0) col = b.hi;
              if (((x * 11 + y * 5) % 23 === 0) && y > y0) col = BANDS_S[i];
              px(x, y, col);
            }
          }
          curY = y1;
        }

        // Right-side oblique cutaway face (only on right half!)
        if (isRightHalf) {
          let sy = topY;
          for (let i = 0; i < BANDS_F.length; i++) {
            const b = BANDS_F[i];
            for (let k = 0; k < b.h; k++) {
              const yFront = sy + k;
              for (let d = 1; d <= 9; d++) {
                px(49 + d, yFront - d * 0.78, BANDS_S[i]);
              }
            }
            sy += b.h;
          }
        }

        // Grassy olive-green terrain top surface matching the isometric plane!
        const xL = isRightHalf ? fTop + 1 : 10;
        const xR = isRightHalf ? 49 : fTop - 1;
        for (let d = 0; d <= 9; d++) {
          for (let x = xL; x <= xR; x++) {
            const gx = x + d;
            const gy = Math.round(topY - 1 - d * 0.78);
            const c = ((gx * 7 + gy * 11) % 9 === 0) ? GRASS_TOP[2] : ((gx + gy) % 5 === 0 ? GRASS_TOP[0] : GRASS_TOP[1]);
            px(gx, gy, c);
          }
        }
        // Bright sunlit grassy overhang lip along front top edge
        seg(xL, topY - 1, xR, topY - 1, "#9ed46e");
        // Small exposed inner fault face edge visible when block shifts UP!
        if (isRightHalf && shiftY < -1) {
          for (let y = topY; y < botY; y++) {
            const fx = Math.round(faultX(y));
            px(fx, y, "#3b2321");
          }
        }
      }, "#2b161d");
    });
  }

  function scene(f) {
    // Slip cycle: aligned (f0..6) -> slides UP along fault diagonal (f7..19) -> peak hold w/ tiny tremor (f20..29) -> slides smoothly back (f30..41) -> settled (f42..47)
    let slip = 0;
    if (f >= 7 && f <= 19) {
      const t = (f - 7) / 12;
      slip = t * t * (3 - 2 * t);
    } else if (f > 19 && f <= 29) {
      slip = 1;
    } else if (f > 29 && f <= 41) {
      const t = 1 - (f - 29) / 12;
      slip = t * t * (3 - 2 * t);
    }
    const tremor = (f >= 19 && f <= 23) ? (f % 2 === 0 ? 1 : 0) : 0;
    // Exact slip vector follows the inclined fault slope (dx=+2, dy=-7 per unit slip!)
    const sxR = Math.round(slip * 2.5);
    const syR = Math.round(-slip * 8.0) - tremor;
    const sxL = Math.round(-slip * 1.2);
    const syL = Math.round(slip * 3.5);

    // Subtle crisp fault-direction slip arrows when displaced!
    if (slip > 0.25) {
      // Exposed dark fracture crevice seam between both halves
      seg(32 + sxL, 25 + syL, 25 + sxL, 49 + syL, "#3d2224");
    }

    // Left / footwall half (slightly pushed down-left)
    drawStrataBlock(false, sxL, syL);

    // Right / hanging-wall half (dramatically slips UP-right along the diagonal crack!)
    drawStrataBlock(true, sxR, syR);

    // Crisp geological slip emphasis dust puffs & tiny directional sparks along the fault!
    if (f >= 14 && f <= 27) {
      const p = Math.min(1, (f - 14) / 6);
      // Small pale dust puff at bottom fault fracture
      if (f < 25) {
        glint(24, 50 - Math.round(p * 2), "#f5e3c6");
        glint(27, 49 - Math.round(p * 3), "#d9b991");
      }
      // Subtle crisp bright upward fault motion tick marks at right upper corner
      glint(54 + sxR, 12 + syR, "#fff0a8");
      glint(56 + sxR, 14 + syR, W);
    }
    // Tiny subtle white arrow ticks alongside the crack showing the slip motion
    if (slip > 0.5) {
      glint(30 + sxR, 15 + syR, "#fff0a8");
      glint(29 + sxR, 16 + syR, "#ffd875");
      glint(31 + sxR, 16 + syR, "#ffd875");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return geological_fault_block_16bit;
},
function(){
const festival_yo_yo_hook_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff0a8" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WATER = ["#1b569e", "#2b7fd1", "#54b2f0", "#a6e6ff"];
  const BALLOON = ["#b86c0b", "#e39b14", "#ffd12e", "#ffeb6e", "#fff7b8"];
  const PAPER = ["#b8a28c", "#ded0bd", "#faf3e8"];

  function scene(f) {
    // 48-frame festival yo-yo catching story:
    // f0..9: hook lowers to elastic loop
    // f10..15: hook catches loop (tiny sparkle!)
    // f16..28: lifts yellow striped water balloon smoothly off the water!
    // f29..36: balloon hovers & bobs delicately above ripples
    // f37..47: settles gently back down into the rippling pool
    let lift = 0;
    let hookOff = 0;
    if (f < 10) {
      hookOff = -6 + (f / 10) * 6;
    } else if (f < 16) {
      hookOff = 0;
    } else if (f <= 28) {
      const t = (f - 16) / 12;
      lift = (t * t * (3 - 2 * t)) * 8;
    } else if (f <= 36) {
      lift = 8 + Math.sin((f - 28) * Math.PI / 4) * 1.1;
    } else {
      const t = (f - 36) / 11;
      lift = (1 - t * t * (3 - 2 * t)) * 8;
    }

    const bx = 34 + Math.round(Math.sin(f * Math.PI / 24) * 1.1);
    const by = 41 - Math.round(lift);
    const rippleExpand = f >= 16 && f <= 30 ? (f - 16) * 0.45 : (f % 16) * 0.25;

    // 1) Blue festival pool water oval & concentric white ripple rings at bottom
    part(() => {
      area(10, 46, 58, 60, (x, y) => {
        const u = (x - 34) / 23.0, v = (y - 53) / 6.5;
        const d = u * u + v * v;
        if (d > 1.0) return null;
        const rd = Math.sqrt(d);
        // Expanding white surface ripples reacting to balloon lifting!
        const ring1 = Math.abs(rd - (0.35 + (rippleExpand % 0.6)));
        const ring2 = Math.abs(rd - (0.72 + ((rippleExpand + 0.3) % 0.35)));
        if (ring1 < 0.08 || ring2 < 0.06) return WATER[3];
        if (rd > 0.85) return WATER[0];
        return (y < 51 && x < 42) ? WATER[2] : WATER[1];
      });
    }, "#143866");

    // Small water splash droplets falling back down when balloon lifts clear of surface
    if (f >= 18 && f <= 32) {
      const dy = ((f - 18) % 8);
      if (by + 11 + dy < 53) {
        px(bx - 5, by + 11 + dy, "#b8f2ff");
        px(bx + 6, by + 10 + Math.floor(dy * 0.8), "#d9f8ff");
      }
    }

    // 2) Plump striped yellow water balloon (水風船)
    const rx = 11.2 - (lift > 2 ? 0.5 : 0);
    const ry = 10.6 + (lift > 2 ? 0.6 : 0);
    part(() => {
      area(bx - 13, by - 12, bx + 13, by + 12, (x, y) => {
        const u = (x - bx) / rx, v = (y - by) / ry;
        const d = u * u + v * v;
        if (d > 1.0) return null;
        const nz = Math.sqrt(1 - d);
        const l = -0.45 * u - 0.55 * v + 0.7 * nz;
        const k = Math.max(0, Math.min(4, Math.floor((l + 0.45) / 1.45 * 5)));
        let col = BALLOON[k];
        // Iconic festival diagonal wavy red-orange & white painted stripes!
        const wave = Math.sin(u * 4.5) * 0.22;
        const sVal = v + u * 0.28 + wave;
        if (Math.abs(sVal) < 0.16) col = l > 0.35 ? "#ff6859" : (l > 0.05 ? "#e63935" : "#9c1b22");
        else if (Math.abs(sVal - 0.42) < 0.11 || Math.abs(sVal + 0.42) < 0.11) col = l > 0.15 ? W : "#dce7f2";
        return col;
      });
      // Glossy upper-left wet sheen highlight
      px(bx - 5, by - 5, W); px(bx - 4, by - 5, W);
      px(bx - 6, by - 4, W); px(bx - 5, by - 4, "#fffbe0");
      px(bx - 7, by - 2, "#fff7b8");
      // Tied pink-rubber balloon knot neck on top
      ell(bx, by - 10.5, 2.4, 1.5, "#e6637e");
      px(bx - 1, by - 11, "#ffa8ba");
    }, "#59280e");

    // 3) Small pink-white elastic rubber ring loop tied on top of balloon!
    const loopCX = bx, loopCY = by - 15;
    part(() => {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const lx = loopCX + Math.cos(a) * 3.8;
        const ly = loopCY + Math.sin(a) * 3.8;
        px(lx, ly, Math.sin(a) < 0 ? "#ffd4de" : "#e37b96");
      }
    }, "#66283b");

    // 4) Twisted cream paper string (koyori こより) & tiny silver wire J-hook!
    const hy = Math.round(loopCY - 1 + hookOff);
    const hx = bx;
    part(() => {
      // Slender graceful twisted cream paper koyori descending from upper-right
      for (let y = 7; y <= hy - 2; y++) {
        const t = (y - 7) / Math.max(1, hy - 9);
        const kx = Math.round(bx + Math.sin(t * Math.PI * 1.15) * 3.8 + (1 - t) * 4.5);
        px(kx, y, (y % 3 === 0) ? W : (y % 3 === 1 ? PAPER[2] : PAPER[1]));
      }
      // Crisp silver wire J-hook slipping straight through the pink elastic loop!
      seg(hx, hy - 3, hx, hy + 2, "#d8e6f5");
      px(hx + 1, hy + 3, W);
      px(hx + 2, hy + 3, "#adc0d6");
      px(hx + 3, hy + 2, "#dce8f5");
      px(hx + 3, hy + 1, W);
    }, "#73697a");

    // Crisp catch glint sparkle right when hook connects with the elastic loop!
    if (f >= 10 && f <= 16) {
      star(hx + 1, hy + 2, f === 13 ? 2 : 1, "#fff4ad");
    }
    // Fresh summer sunlight sparkle on the glossy water balloon!
    const ts = (f - 24 + 48) % 48;
    if (ts < 8) star(bx - 5, by - 5, [0, 1, 2, 2, 1, 0, 0, 0][ts], "#fff6c4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return festival_yo_yo_hook_16bit;
},
function(){
const hand_stop_palm_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b1620", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.45 * ex - 0.65 * ey) / (w || 1) + 0.25;
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#b36850", "#d48a6c", "#edb08e", "#ffd4b5", "#ffebd6"];
  const CREASE = "#9e5945";

  function emphasisDash(x0, y0, x1, y1, col) {
    seg(x0, y0, x1, y1, col);
    // Thin crisp colored edge around emphasis lines makes them pop vividly
    px(Math.round(x0), Math.round(y0), W);
  }

  function scene(f) {
    // Smooth energetic forward stop-push bounce across 48-frame loop (many distinct frames!)
    const wave = (f % 24) / 24;
    const push = Math.sin(wave * Math.PI);
    const lift = Math.round(push * 2.4);
    const s = push > 0.45 ? 0.55 : (push > 0.2 ? 0.25 : 0);

    off(0, 2 - lift, () => {
      // Short bare wrist base with clean rounded cutoff strictly inside y <= 58!
      part(() => {
        area(26, 46, 44, 57, (x, y) => {
          const halfW = 8.4 - (y - 46) * 0.1;
          const dx = x - 35;
          if (Math.abs(dx) > halfW) return null;
          if (y === 57 && Math.abs(dx) > halfW - 1.5) return null;
          const l = -0.45 * (dx / halfW) - 0.15 * ((y - 46) / 11) + 0.25;
          return tone(SKIN, Math.floor((l + 1) / 2 * SKIN.length));
        });
        // Subtle wrist crease tick marks
        seg(29, 50, 41, 50, CREASE);
        seg(31, 52, 39, 52, SKIN[1]);
      }, "#4a221c");

      // Anatomical front-facing open palm!
      part(() => {
        ell(35.5, 40.5, 11.4 + s, 10.2 + s * 0.4, SKIN);
        ell(28.5, 43.2, 5.9 + s * 0.35, 6.4, SKIN);
        ell(42.8, 42.2, 4.5 + s * 0.35, 7.2, SKIN);
        ell(36.0, 39.5, 4.3, 4.0, SKIN[1]);
        ell(35.5, 39.0, 2.6, 2.4, SKIN[2]);

        seg(29, 36, 33, 40, CREASE);
        seg(33, 40, 34, 45.5, CREASE);
        seg(29, 36, 39, 38, CREASE);
        seg(35, 34, 44.5, 35, CREASE);
        ell(28, 32, 2.5, 1.7, SKIN[3]);
        ell(34, 31, 2.4, 1.6, SKIN[3]);
        ell(40, 32, 2.3, 1.6, SKIN[3]);
        ell(45, 34, 2.0, 1.4, SKIN[3]);
      }, "#4a221c");

      // FIVE crystal-clear separated fingers with crisp colored inner parting lines!
      part(() => {
        cap(25.5, 42.5, 17.2 - s * 0.7, 33.2 - s * 0.5, 4.2, 3.0, SKIN);
        seg(20, 37.5, 23, 39.2, CREASE);
        px(16.5, 31.8, SKIN[4]); px(17.5, 31.8, SKIN[4]);
      }, "#4a221c");

      part(() => {
        cap(27.5, 31, 26.2, 16.5 - s, 3.1, 2.6, SKIN);
        seg(25.2, 22.5, 28.2, 22.5, CREASE);
        seg(25.5, 27, 28.8, 27, CREASE);
        px(25.5, 15.2, SKIN[4]); px(26.5, 15.2, SKIN[4]);
      }, "#4a221c");

      part(() => {
        cap(34.2, 30, 34.2, 13.5 - s, 3.2, 2.7, SKIN);
        seg(32.5, 20, 35.8, 20, CREASE);
        seg(32.5, 25, 36, 25, CREASE);
        px(33.5, 12.2, SKIN[4]); px(34.5, 12.2, SKIN[4]);
      }, "#4a221c");

      part(() => {
        cap(40.8, 31, 41.8, 16.2 - s, 3.0, 2.5, SKIN);
        seg(39.8, 22, 42.8, 22, CREASE);
        seg(39.5, 26.5, 42.8, 26.5, CREASE);
        px(41, 14.8, SKIN[4]);
      }, "#4a221c");

      part(() => {
        cap(46.2, 34.5, 48.0, 22.8 - s, 2.6, 2.2, SKIN);
        seg(46.0, 27.5, 48.6, 27.5, CREASE);
        px(47.4, 21.5, SKIN[4]);
      }, "#4a221c");
    });

    // Crisp punchy emphasis rays radiating dynamically around upper perimeter!
    const d = Math.round(push * 3.2);
    const eCol = push > 0.45 ? "#ffd447" : "#ffe680";
    // Upper-left flare dashes
    emphasisDash(15 - d, 22 - Math.round(d * 0.7), 12 - d, 19 - Math.round(d * 0.7), push > 0.4 ? W : eCol);
    emphasisDash(19 - Math.round(d * 0.5), 16 - d, 17 - Math.round(d * 0.5), 13 - d, eCol);
    // Upper-right flare dashes
    emphasisDash(51 + d, 21 - Math.round(d * 0.7), 54 + d, 18 - Math.round(d * 0.7), push > 0.4 ? W : eCol);
    emphasisDash(53 + d, 28 - Math.round(d * 0.4), 56 + d, 26 - Math.round(d * 0.4), eCol);
    // Center peak stop glint
    if (push > 0.35) {
      glint(34, 9 - Math.round(push * 1.2), W);
      glint(34, 10 - Math.round(push * 1.2), "#ffe675");
    }
    // Slight warm stop halo dot drifting outward along ray tips
    const pTick = (f % 12);
    if (pTick < 6) {
      glint(10 + (pTick < 3 ? 1 : 0), 17, "#fff3b8");
      glint(57 - (pTick < 3 ? 1 : 0), 16, "#fff3b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return hand_stop_palm_16bit;
},
function(){
const wooden_temple_blocks_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function noteDot(x, y, col) {
    // Tiny charming musical pop spark / eighth-note shimmer
    glint(x, y, col);
    glint(x + 1, y, col);
    glint(x + 1, y - 1, col);
    glint(x + 1, y - 2, W);
    glint(x + 2, y - 2, col);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const LACQUER = ["#5e1118", "#911e24", "#c7342e", "#e85c43", "#ffa070"];
  const STAND = ["#2b3240", "#454f63", "#707e96", "#a8b6cc"];
  const BRASS = ["#946b22", "#c99a36", "#f2cb5e"];
  const NOTE_COLS = ["#ff925c", "#ffd452", "#8ce880", "#73d6ff", "#f294d9"];

  // Five graduated lacquered-red temple blocks from largest (left) to smallest (right)
  const BLOCKS = [
    { cx: 13.5, rx: 5.8, ry: 5.4, beat: 3  },
    { cx: 25.0, rx: 5.1, ry: 4.8, beat: 12 },
    { cx: 35.3, rx: 4.5, ry: 4.3, beat: 21 },
    { cx: 44.5, rx: 4.0, ry: 3.8, beat: 30 },
    { cx: 52.8, rx: 3.5, ry: 3.3, beat: 39 }
  ];

  function scene(f) {
    const barY = 42;

    // 1) Sturdy dark-metal horizontal mounting crossbar & tripod/T-base stand legs
    part(() => {
      // Wide stable bottom feet
      rect(10, 54, 15, 3, STAND[1]);
      rect(10, 54, 15, 1, STAND[3]);
      rect(42, 54, 15, 3, STAND[1]);
      rect(42, 54, 15, 1, STAND[3]);
      // Left & right vertical steel upright posts
      rect(16, 41, 3, 14, STAND[1]);
      rect(16, 41, 1, 14, STAND[3]);
      rect(48, 41, 3, 14, STAND[1]);
      rect(48, 41, 1, 14, STAND[3]);
      // Connecting lower horizontal stabilizer brace
      rect(18, 49, 31, 2, STAND[0]);
      // Main upper mounting crossbar holding the 5 blocks
      rect(8, barY, 52, 3, STAND[1]);
      rect(8, barY, 52, 1, STAND[3]);
      rect(8, barY + 2, 52, 1, STAND[0]);
      // Brass end-caps & clamp wingnut collars
      rect(7, barY - 1, 2, 5, BRASS[1]);
      rect(59, barY - 1, 2, 5, BRASS[1]);
      rect(15, barY - 1, 5, 5, BRASS[1]);
      rect(47, barY - 1, 5, 5, BRASS[1]);
      px(16, barY, BRASS[2]); px(48, barY, BRASS[2]);
    }, "#1c202b");

    // 2) Five plump rounded lacquered-red temple blocks (木魚型) bouncing sequentially left->right!
    for (let i = 0; i < BLOCKS.length; i++) {
      const b = BLOCKS[i];
      const dt = (f - b.beat + 48) % 48;
      let bounce = 0;
      let hit = 0;
      if (dt < 10) {
        if (dt === 0) bounce = 1; // crisp impact dip
        else if (dt < 4) bounce = -Math.sin((dt / 4) * Math.PI * 0.5) * 3.8; // pop up!
        else bounce = -Math.cos(((dt - 4) / 6) * Math.PI * 0.5) * 3.8;
        if (dt < 3) hit = 1;
      }
      const cy = Math.round(barY - 5.5 - b.ry * 0.35 + bounce);

      // Vertical brass mounting stem clamping block down to crossbar
      rect(Math.round(b.cx - 1), cy + Math.floor(b.ry * 0.7), 2, Math.max(2, barY - (cy + Math.floor(b.ry * 0.7)) + 1), BRASS[1]);

      part(() => {
        // Plump lacquered wood fish-mouth shell
        ell(b.cx, cy, b.rx, b.ry, LACQUER);
        // Subtle darker lower belly rim shadow
        seg(b.cx - b.rx + 2, cy + b.ry - 1, b.cx + b.rx - 2, cy + b.ry - 1, LACQUER[0]);
        // Classic horizontal acoustic slit mouth carved into the front face!
        const sw = Math.max(2, Math.round(b.rx * 0.72));
        const sy = Math.round(cy + b.ry * 0.12);
        rect(Math.round(b.cx - sw), sy, sw * 2 + 1, 2, "#30070b");
        // Rounded dark circular hollow end holes on each side of the mouth slit
        px(Math.round(b.cx - sw), sy - 1, "#30070b");
        px(Math.round(b.cx + sw), sy - 1, "#30070b");
        // Warm golden-orange rim lip catching top light right above slit
        seg(b.cx - sw + 1, sy - 1, b.cx + sw - 1, sy - 1, "#f27c54");
        // Crisp glossy upper-left lacquer specular highlight dot
        px(Math.round(b.cx - b.rx * 0.4), Math.round(cy - b.ry * 0.48), W);
        px(Math.round(b.cx - b.rx * 0.2), Math.round(cy - b.ry * 0.56), hit ? W : "#ffd4b8");
        // Top impact strike flash ring when struck!
        if (hit) {
          seg(b.cx - 2, cy - b.ry - 1, b.cx + 2, cy - b.ry - 1, "#fff6bd");
          glint(b.cx, cy - b.ry - 3, W);
        }
      }, "#3d0a10");

      // Bright musical note sparks arcing merrily upward after each block plays!
      if (dt >= 1 && dt <= 14) {
        const rise = dt * 1.15;
        const drift = Math.sin(dt * 0.6 + i) * 2.2;
        const ny = Math.round(cy - b.ry - 3 - rise);
        const nx = Math.round(b.cx + drift);
        if (ny >= 9 && nx >= 6 && nx <= 61) {
          if (dt < 10) noteDot(nx, ny, NOTE_COLS[i]);
          else glint(nx, ny, NOTE_COLS[i]);
        }
      }
    }

    // Small decorative wooden playing mallet resting gently beside the right stand base (optional accent at y=55)
    part(() => {
      seg(23, 56, 44, 53, "#b88248");
      ell(45, 53, 2.3, 2.1, ["#5e3b1f", "#a36e3b", "#d99f5b"]);
    }, "#2b1c12");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_temple_blocks_16bit;
}
]);

window.pixelBatch("7091-16bit",[
function(){
const pottery_wire_clay_cutter_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#261218", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#d4eeff" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const RED_WOOD = ["#4a0e16", "#7d1924", "#b52a33", "#de4c49", "#f78172"];
  const BRASS = ["#6b4512", "#a87424", "#deb042", "#fff09c"];
  const WIRE = ["#556478", "#8da0b8", "#c8d7e8", "#f0f7ff"];

  function drawHandle(cx, cy, ang, dir) {
    // Turned wooden toggle cylinder perpendicular to the wire pull axis
    const tx = Math.cos(ang), ty = Math.sin(ang);
    const nx = -ty * dir, ny = tx * dir;
    const x0 = cx - tx * 7.8, y0 = cy - ty * 7.8;
    const x1 = cx + tx * 7.8, y1 = cy + ty * 7.8;

    part(() => {
      // Main rounded lacquer handle body
      cap(x0, y0, x1, y1, 4.9, 4.9, RED_WOOD);
      // Center waist turned groove band (slightly darker)
      cap(cx - tx * 1.4, cy - ty * 1.4, cx + tx * 1.4, cy + ty * 1.4, 4.1, 4.1, "#7d1924");
      // Glossy end knobs
      ell(x0, y0, 4.8, 4.8, RED_WOOD);
      ell(x1, y1, 4.8, 4.8, RED_WOOD);
      // Turned dark ring accents near ends
      for (const s of [-4.2, 4.2]) {
        const px0 = cx + tx * s, py0 = cy + ty * s;
        cap(px0 - nx * 2.5, py0 - ny * 2.5, px0 + nx * 2.5, py0 + ny * 2.5, 0.9, 0.9, "#5e111a");
      }
      // Lacquer wood highlight strip along top-left face
      cap(x0 - nx * 1.5 - 1, y0 - ny * 1.5 - 1, x1 - nx * 1.5 - 1, y1 - ny * 1.5 - 1, 1.0, 1.0, "#ffaba0");
      px(x0 - 1.5, y0 - 1.8, "#ffdad4");
      px(x1 - 1.5, y1 - 1.8, "#ffdad4");
    }, K);

    // Small brass ferrule eyelet wrapped around center where wire attaches
    const fx = cx + nx * 5.2, fy = cy + ny * 5.2;
    part(() => {
      cap(cx + nx * 3.4, cy + ny * 3.4, fx, fy, 2.0, 1.6, BRASS);
      ell(fx + nx * 0.8, fy + ny * 0.8, 2.2, 2.2, BRASS);
      px(fx + nx * 0.8, fy + ny * 0.8, "#261218");
      px(fx + nx * 0.3 - 1, fy + ny * 0.3 - 1, W);
    }, "#3b230c");

    return [fx + nx * 2.0, fy + ny * 2.0];
  }

  function scene(f, ph) {
    // Tension pull cycle: relaxes slightly in a soft curve, pulls taut, sparkles sweep along wire
    const pullWave = Math.sin(ph);
    const pull = 0.5 + 0.5 * Math.max(-1, Math.min(1, pullWave * 1.4));
    const stretch = (pull - 0.5) * 3.4;

    // Two diagonal red turned handles
    const lcx = 16 - stretch * 0.65, lcy = 18 - stretch * 0.65;
    const rcx = 52 + stretch * 0.65, rcy = 50 + stretch * 0.65;
    // Handle axis perpendicular to diagonal (-0.75, 0.66)
    const ang = -0.74;

    const a0 = drawHandle(lcx, lcy, ang, 1);
    const a1 = drawHandle(rcx, rcy, ang, -1);

    // Wire sag decreases sharply when pulled taut
    const sag = (1 - pull) * 8.5 + Math.sin(f * 1.9) * (pull > 0.85 ? 0.55 : 0.0);
    const mx = (a0[0] + a1[0]) * 0.5 - sag * 0.68;
    const my = (a0[1] + a1[1]) * 0.5 + sag * 0.73;

    // Shimmer position sweeping along the silver piano wire during tension
    const sweepT = ((f - 10 + 48) % 48) / 26;
    const showSweep = sweepT >= 0 && sweepT <= 1;

    part(() => {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        const wx = u * u * a0[0] + 2 * u * t * mx + t * t * a1[0];
        const wy = u * u * a0[1] + 2 * u * t * my + t * t * a1[1];
        const dist = Math.abs(t - sweepT);
        const bright = showSweep && dist < 0.16;
        cap(wx, wy, wx, wy, 0.95, 0.95, bright ? W : WIRE[2]);
        px(wx + 0.6, wy + 0.6, WIRE[1]);
        if (bright) {
          glint(wx, wy, W);
          if (dist < 0.05) {
            glint(wx - 1, wy - 1, "#d8f0ff");
            glint(wx + 1, wy + 1, "#d8f0ff");
          }
        }
      }
      // Small coiled silver crimp loops at both ferrules
      ell(a0[0] + 1, a0[1] + 1, 2.0, 2.0, WIRE);
      ell(a1[0] - 1, a1[1] - 1, 2.0, 2.0, WIRE);
    }, "#263242");

    // Tension sparkle bursts right near the wire peak
    if (pull > 0.85) {
      const b = f % 24;
      if (b < 8) {
        star(mx + 2, my - 2, [0, 1, 2, 3, 2, 1, 0, 0][b], "#c8f0ff");
      }
    }
    const g2 = (f - 28 + 48) % 48;
    if (g2 < 7) {
      star(a0[0] + (a1[0] - a0[0]) * 0.72, a0[1] + (a1[1] - a0[1]) * 0.72 - 2, [0, 1, 2, 1, 1, 0, 0][g2], "#fff4a8");
    }
    const g3 = (f - 14 + 48) % 48;
    if (g3 < 6) {
      star(lcx - 3, lcy - 4, [0, 1, 1, 2, 1, 0][g3], "#ffe6c4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pottery_wire_clay_cutter_16bit;
},
function(){
const velvet_tufted_bench_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#131c1a", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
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
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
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
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff09c" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const VELVET = ["#0c261f", "#143e31", "#1d5b44", "#2d7e5e", "#4ea87e"];
  const WOOD = ["#24130d", "#3d2217", "#5c3523", "#855238", "#b07452"];
  const BRASS = ["#6b4714", "#ab7a26", "#e0b346", "#fff09e"];

  function drawLeg(x, topY, botY, dark) {
    const pal = dark ? WOOD.slice(0, 3) : WOOD;
    part(() => {
      // Square carved top block
      poly([[x - 2.6, topY], [x + 2.6, topY], [x + 2.4, topY + 4], [x - 2.4, topY + 4]], pal);
      // Graceful bulbous turned vase segment
      ell(x, topY + 8, 2.8, 3.6, pal);
      // Narrow turned waist ring
      ell(x, topY + 12, 2.1, 1.3, pal);
      // Tapered lower leg
      cap(x, topY + 12, x, botY - 2, 1.9, 1.1, pal);
      // Brass ferrule cup foot
      cap(x, botY - 2, x, botY, 1.3, 1.1, dark ? BRASS.slice(0, 2) : BRASS);
      if (!dark) {
        seg(x - 1.1, topY + 5, x - 1.1, topY + 10, "#c88e66");
        px(x - 0.5, botY - 1.5, "#fff4b8");
      }
    }, dark ? "#140b08" : "#22120b");
  }

  function scene(f, ph) {
    // Back carved legs (darker for depth)
    drawLeg(18, 38, 53, true);
    drawLeg(50, 38, 53, true);

    // Front carved walnut legs
    drawLeg(12, 41, 58, false);
    drawLeg(56, 41, 58, false);

    // Carved dark walnut wood apron rail frame
    part(() => {
      poly([[9, 36], [59, 36], [59, 43], [9, 43]], WOOD);
      seg(10, 37, 58, 37, "#9c6646");
      seg(10, 42, 58, 42, "#24130d");
      // Subtle carved center rosette crest
      ell(34, 40, 3.6, 2.4, "#75462e");
      ell(34, 40, 1.6, 1.3, BRASS);
      px(33, 39, "#fff0a0");
    }, "#1f100a");

    // Soft velvet side bolster skirt below top cushion
    part(() => {
      poly([[8, 28], [60, 28], [60, 36], [8, 36]], VELVET);
      // Subtle vertical plush gathers
      for (const sx of [16, 25, 34, 43, 52]) {
        seg(sx, 29, sx, 35, "#113328");
        seg(sx + 1, 29, sx + 1, 35, "#287054");
      }
      // Antique brass nailhead trim along bottom of velvet skirt
      for (let x = 11; x <= 57; x += 4) {
        px(x, 35, BRASS[2]);
        px(x, 34, BRASS[1]);
      }
    }, K);

    // Plump diamond-tufted emerald velvet cushion top (3/4 perspective!)
    part(() => {
      // Main rounded rectangular bolster body
      poly([[12, 18], [56, 18], [61, 28], [59, 31], [9, 31], [7, 28]], VELVET);
      ell(11, 25, 4.5, 6.2, VELVET);
      ell(57, 25, 4.5, 6.2, VELVET);
      ell(34, 21, 24, 5.2, VELVET);

      // Soft rolling velvet sheen wave gliding diagonally across the cushion!
      const wavePos = ((f / 48) * 68) - 10;
      area(8, 17, 60, 31, (x, y) => {
        // Keep strictly inside rounded top cushion silhouette
        if (y < 18 && (x < 14 || x > 54)) return null;
        const dWave = Math.abs((x - wavePos) + (y - 22) * 1.4);
        if (dWave < 7.5 && y >= 17 && y <= 29 && x >= 9 && x <= 59) {
          // Diamond pillow puff bump shading
          const puff = Math.sin((x - 10) * 0.36) * Math.cos((y - 22) * 0.55);
          if (dWave < 3.0 && puff > -0.1) return "#8be0b2";
          if (dWave < 5.5) return "#53b386";
          return "#368e68";
        }
        return null;
      });

      // Diamond tufting crease lines forming luxurious pillowy lozenges
      const cols = [15, 24.5, 34, 43.5, 53];
      for (const bx of cols) {
        seg(bx, 22, bx - 4.5, 18, "#0f2e24");
        seg(bx, 22, bx + 4.5, 18, "#0f2e24");
        seg(bx, 22, bx - 4.8, 28, "#0f2e24");
        seg(bx, 22, bx + 4.8, 28, "#0f2e24");
        // Gentle bright highlight ridge beside crease
        seg(bx + 1, 21, bx + 4.5, 18.5, "#3a946d");
      }

      // Sunken tufted button wells + antique brass buttons
      const row1 = [19, 29, 39, 49];
      const row2 = [15, 24, 34, 44, 53];
      for (const bx of row1) {
        ell(bx, 20.5, 1.8, 1.2, "#0a1f19");
        px(bx, 20.5, BRASS[2]);
      }
      for (const bx of row2) {
        ell(bx, 25.5, 1.9, 1.3, "#0a1f19");
        px(bx, 25.5, BRASS[2]);
        px(bx - 1, 24.5, "#59bd8f");
      }

      // Front rolled piping edge highlight
      seg(10, 29, 58, 29, "#2d7e5e");
      seg(10, 30, 58, 30, "#0e2921");
    }, K);

    // Subtle glints on velvet sheen & brass nailheads
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 8) star(22, 20, [0, 1, 2, 1, 1, 0, 0, 0][t1], "#b8ffda");
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 8) star(47, 21, [0, 1, 2, 1, 1, 0, 0, 0][t2], "#fff2a8");
    const bn = 11 + ((Math.floor(f / 4) * 4) % 48);
    if (bn <= 57) glint(bn, 35, "#fff8c4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return velvet_tufted_bench_16bit;
},
function(){
const electric_citrus_juicer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b1c18", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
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
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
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
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const WHITE = ["#8a98ab", "#bcc7d6", "#e1e8f2", "#ffffff"];
  const SILVER = ["#4f5c6e", "#8797ab", "#c6d2e0", "#f4f9ff"];
  const CONE = ["#a36200", "#d98f0a", "#f5bf20", "#ffe359", "#fff7b0"];
  const PEEL = ["#8f3308", "#cc5210", "#f27e1d", "#ffa840"];
  const JUICE = ["#c44808", "#eb710e", "#ff9e24", "#ffd559"];
  const PITH = ["#d9c5ab", "#fff3dc"];

  function scene(f, ph) {
    const press = Math.sin(ph) * 1.4;
    const rot = (f / 12) * Math.PI * 2;

    // Dark rubber non-slip feet
    part(() => {
      ell(20, 58, 3.6, 2.0, "#3b3a4a");
      ell(42, 58, 3.6, 2.0, "#3b3a4a");
    }, K);

    // Sleek white cylindrical domed base body
    part(() => {
      poly([[15, 38], [47, 38], [50, 56], [12, 56]], WHITE);
      ell(31, 55.5, 19, 4.0, WHITE);
      // Curved left highlight & right cool shade
      seg(17, 40, 14, 54, W);
      seg(18, 40, 15, 54, "#f5f9ff");
      seg(45, 40, 48, 54, "#9aa9bd");
      // Power indicator button & green ready LED
      ell(29, 48, 3.0, 2.5, SILVER);
      ell(29, 48, 1.5, 1.2, f % 24 < 18 ? "#3ee382" : "#228c4e");
    }, K);

    // Subtle stainless spout projecting to the right side
    part(() => {
      poly([[46, 37], [56, 40], [56, 43], [45, 42]], SILVER);
      seg(46, 39, 55, 41, "#ff9e24");
      px(55, 41, "#ffd559");
    }, "#2b3040");

    // Shallow juice catch collar rim & bright orange juice pool
    part(() => {
      ell(31, 36, 17.5, 6.2, WHITE);
      ell(31, 35.5, 15.2, 4.8, JUICE);
      // Subtle swirling ripple highlights in juice
      const jx = Math.cos(rot * 0.5) * 6;
      seg(24, 36, 30 + jx * 0.3, 36, "#ffd86e");
      px(36 - jx * 0.3, 35, "#fff2a8");
      // Front transparent-feeling rim gleam
      seg(15, 37, 47, 37, "#dfe8f5");
    }, K);

    // Ribbed yellow spinning reamer cone!
    part(() => {
      const topY = 21;
      const botY = 35;
      // Cone body silhouette
      poly([[22, 35], [27, 24], [31, 20], [35, 24], [40, 35]], CONE);
      ell(31, 34.5, 9.5, 2.8, CONE);
      ell(31, 21.5, 3.2, 2.1, CONE);
      // Rotating spiral ribs sweeping visibly around the cone
      for (let i = 0; i < 6; i++) {
        const a = rot + i * (Math.PI * 2 / 6);
        const ca = Math.cos(a);
        if (Math.sin(a) < -0.15) continue;
        const bx = 31 + ca * 8.2;
        const tx = 31 + ca * 2.1;
        seg(tx, topY + 1, bx, botY - 1, ca < 0.2 ? "#fff4a3" : "#a36200");
        seg(tx + 0.8, topY + 1, bx + 0.8, botY - 1, ca < 0 ? "#ffe054" : "#c77d00");
      }
      // Juice glaze dripping down the spinning cone sides
      const drip = (f % 16) / 16;
      px(25, 27 + drip * 7, "#ff9e24");
      px(37, 29 + ((drip + 0.5) % 1) * 5, "#eb710e");
    }, "#5e3604");

    // Plump halved orange perched & gently pressing down onto the spinning cone
    const oyOff = Math.round(press);
    part(() => {
      const cx = 31, cy = 17 + oyOff;
      // Rounded orange dome peel on top
      ell(cx, cy - 3.5, 13.5, 9.0, PEEL);
      // Subtle pebbled citrus peel dots
      for (const [dx, dy] of [[-7, -6], [-3, -8], [4, -7], [8, -4], [-9, -3], [1, -9]]) {
        px(cx + dx, cy + dy, dy < -6 ? "#ffb859" : "#b8450c");
      }
      // Cut cross-section visible underneath facing slightly forward
      ell(cx, cy + 1.5, 13.0, 4.2, PITH[1]);
      ell(cx, cy + 1.5, 10.8, 3.0, JUICE);
      // Segment spokes
      for (let k = -3; k <= 3; k++) {
        seg(cx, cy + 1.5, cx + k * 3.1, cy + 1.5 + (k % 2 ? 1.8 : -1.5), PITH[1]);
      }
      // Glossy highlight arc across peel
      seg(cx - 8, cy - 7, cx - 2, cy - 10, "#ffc970");
      px(cx - 6, cy - 8, W);
    }, "#5c1f06");

    // Animated juice droplets dripping cleanly from the stainless spout!
    for (let k = 0; k < 2; k++) {
      const dt = ((f + k * 24) % 48) / 48;
      if (dt < 0.78) {
        const dy = 42 + dt * 19;
        const r = dt < 0.15 ? 1.8 : 2.1;
        part(() => {
          ell(55, dy, r * 0.85, r * 1.15, JUICE);
          px(55, dy - 1, "#fff29e");
        }, "#6e2904");
      } else {
        // Tiny juicy splash ring at the bottom!
        const st = (dt - 0.78) / 0.22;
        const spread = 2 + st * 3.5;
        px(55 - spread, 58 - Math.sin(st * Math.PI) * 2, "#ffa92e");
        px(55 + spread, 58 - Math.sin(st * Math.PI) * 2, "#ffa92e");
        ell(55, 58.5, 2.5 + st * 2, 1.0, "#ff9e24");
      }
    }

    // Extra clinging drop tip right at the spout lip
    part(() => {
      ell(55, 42, 1.8, 1.8, "#ff9e24");
      glint(54.5, 41.5, "#fff7b0");
    }, "#6e2904");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_citrus_juicer_16bit;
},
function(){
const dna_ribosome_ribbon_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#161b33", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff09c" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const CAPS_BIG = ["#13306b", "#1e52ab", "#3380db", "#62b1f7", "#a8dcff"];
  const CAPS_SM  = ["#142c5c", "#204c96", "#3777c9", "#69a8ed", "#a8d8ff"];
  const CORD = ["#526178", "#8da0ba", "#d0dff0"];
  const BEADS = [
    ["#8c1d30", "#d93b52", "#ff7a8a", "#ffd1d6"],
    ["#996200", "#e69f17", "#ffd24d", "#fff2a8"],
    ["#12694b", "#20a875", "#56e0a5", "#c2ffe0"],
    ["#57298c", "#8f4cd4", "#c58cf5", "#efd9ff"],
    ["#146685", "#249ec4", "#66d8f2", "#ccf7ff"],
    ["#a33b14", "#eb6b26", "#ffa65c", "#ffe0b8"]
  ];

  function strandY(x) {
    return 41 + Math.sin((x - 8) * 0.11) * 5.2;
  }

  function drawBead(x, y, pal, r) {
    part(() => {
      ell(x, y, r, r, pal);
      px(x - 1, y - 1, W);
    }, K);
  }

  function scene(f, ph) {
    // Seamless scrolling bead flow along the mRNA strand + smooth ribosome bob
    const flow = (f / 48) * 6;
    const rx = 33 + Math.sin(ph) * 3.8;
    const ry = strandY(rx);
    const pulse = Math.sin(ph * 4) * 0.6;

    // Ribbon cord connecting the mRNA strand from x=8 to x=60
    part(() => {
      for (let x = 8; x < 60; x += 2) {
        cap(x, strandY(x), x + 2, strandY(x + 2), 1.35, 1.35, CORD);
      }
    }, "#212942");

    // Colorful round mRNA beads sliding smoothly through the ribosome tunnel
    const count = 9;
    for (let i = 0; i < count; i++) {
      const pos = ((i + flow) % count) / count;
      const bx = 9 + pos * 50;
      const by = strandY(bx);
      // Skip hidden middle bead right inside capsule clamping zone
      if (Math.abs(bx - rx) < 5.5) continue;
      const colorIdx = (i + 6) % BEADS.length;
      drawBead(bx, by, BEADS[colorIdx], 3.3);
    }

    // Nascent polypeptide chain emerging smoothly upward out of top lobe!
    const grow = (f / 48) * 6;
    for (let k = 0; k < 6; k++) {
      const u = (k + grow % 1) / 5.8;
      const bx = rx - 1 + Math.sin(u * Math.PI * 1.45 + ph * 0.5) * (9.5 * u);
      const by = ry - 11 - u * 21.5;
      const r = u > 0.85 ? 2.6 + (1 - u) * 5 : 3.2;
      if (by > 8 && bx > 8 && bx < 60) {
        const palIdx = ((5 - k + Math.floor(grow)) % BEADS.length + BEADS.length) % BEADS.length;
        // Connect tiny pearl bridge
        if (k > 0) {
          const pu = (k - 1 + grow % 1) / 5.8;
          const px0 = rx - 1 + Math.sin(pu * Math.PI * 1.45 + ph * 0.5) * (9.5 * pu);
          const py0 = ry - 11 - pu * 21.5;
          cap(px0, py0, bx, by, 1.0, 1.0, CORD);
        }
        drawBead(bx, by, BEADS[palIdx], r);
      }
    }

    // Ribosome bottom (small) blue capsule lobe clamping beneath strand
    part(() => {
      ell(rx, ry + 7.2 + pulse * 0.5, 11.2, 5.8 - pulse * 0.3, CAPS_SM);
      // Groove shading & glossy top rim
      cap(rx - 6, ry + 6, rx + 5, ry + 6, 1.4, 1.4, "#24549c");
      ell(rx - 4, ry + 4.8, 3.2, 1.3, "#9ed8ff");
    }, K);

    // Ribosome top (large) blue capsule dome clamping over strand
    part(() => {
      ell(rx, ry - 6.8 - pulse * 0.5, 12.6, 8.6 + pulse * 0.3, CAPS_BIG);
      // Tunnel opening notch at top where new colored beads emerge
      ell(rx - 1, ry - 13.5, 3.8, 2.0, "#102247");
      // Glossy specular highlights on dome curve
      ell(rx - 5.5, ry - 9.5, 3.6, 2.2, "#9ed8ff", -0.5);
      px(rx - 7, ry - 10.5, W);
      // Subtle lower lip rim reflection
      cap(rx - 8, ry - 2.0, rx + 8, ry - 2.0, 1.2, 1.2, "#193e7a");
      // Tiny glowing reading-slot LED dot inside clamping channel
      const activeCol = BEADS[Math.floor(flow) % BEADS.length][2];
      ell(rx, ry, 2.3, 1.9, activeCol);
      px(rx - 0.5, ry - 0.5, W);
    }, K);

    // Fresh bead synthesis twinkle near the emerging tip
    const t = f % 16;
    if (t < 6) {
      star(rx + 6, ry - 27, [0, 1, 2, 1, 0, 0][t], "#fff4a8");
    }
    const t2 = (f + 24) % 48;
    if (t2 < 6) {
      star(rx - 10, ry - 11, [0, 1, 2, 1, 0, 0][t2], "#b8f4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dna_ribosome_ribbon_16bit;
},
function(){
const hongkong_egg_waffle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#36180a", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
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
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff2a8" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.6) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#9e94b8";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f5f7ff";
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

  const WEB = ["#59260a", "#854012", "#b35f1a"];
  const PUFF = ["#994c10", "#c9721b", "#e89e2e", "#f7c752", "#ffe68c", "#fff7cc"];
  const PUFF_TOAST = ["#7a350b", "#b05614", "#d98222", "#f0b03c", "#ffd670"];

  // Classic 3-4-5-4-3 hexagonal honeycomb bubble arrangement
  const ROWS = [
    { y: 21, count: 3, sp: 10.6 },
    { y: 29.5, count: 4, sp: 10.6 },
    { y: 38, count: 5, sp: 10.6 },
    { y: 46.5, count: 4, sp: 10.6 },
    { y: 55, count: 3, sp: 10.6 }
  ];

  function scene(f, ph) {
    // Gentle springy bounce like a freshly baked soft eggette!
    const bounce = Math.sin(ph * 2) * 1.3;

    off(0, bounce, () => {
      // Crisp toasted outer honeycomb webbing sheet backing all bubbles
      part(() => {
        poly([
          [20, 17], [48, 17], [60, 38], [48, 59], [20, 59], [8, 38]
        ], WEB);
        // Crispy slight scalloped bumps along edges
        for (const row of ROWS) {
          const sx = 34 - ((row.count - 1) * row.sp) * 0.5;
          for (let i = 0; i < row.count; i++) {
            ell(sx + i * row.sp, row.y, 6.2, 5.8, WEB);
          }
        }
      }, K);

      // Plump golden honeycomb egg bubbles (top-to-bottom for overlap depth)
      for (let r = 0; r < ROWS.length; r++) {
        const row = ROWS[r];
        const sx = 34 - ((row.count - 1) * row.sp) * 0.5;
        for (let i = 0; i < row.count; i++) {
          const bx = sx + i * row.sp;
          const by = row.y;
          const toasted = (r * 3 + i * 5) % 4 === 0;
          part(() => {
            // Subtle darker bottom cup side for spherical thickness
            ell(bx, by + 1.0, 5.1, 4.7, "#8a420f");
            ell(bx, by, 5.0, 4.5, toasted ? PUFF_TOAST : PUFF);
            // Warm sunlit egg-puff crest highlight
            px(bx - 1.6, by - 2.0, W);
            px(bx - 0.6, by - 2.0, "#fff5bd");
            px(bx - 1.6, by - 1.0, "#ffeca0");
          }, "#5c270a");
        }
      }

      // Crispy golden sparkle dots across toasted crowns
      const g1 = (f - 6 + 48) % 48;
      if (g1 < 8) star(22, 27, [0, 1, 2, 1, 1, 0, 0, 0][g1], "#fff6b0");
      const g2 = (f - 28 + 48) % 48;
      if (g2 < 8) star(47, 42, [0, 1, 2, 1, 1, 0, 0, 0][g2], "#fff6b0");
    });

    // Fragrant rising white steam ribbons from freshly baked waffle
    steam(22, 16, 10, f, 0);
    steam(34, 15, 11, f, 1);
    steam(46, 16, 10, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hongkong_egg_waffle_16bit;
},
function(){
const golden_bell_ripple_fx_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#3b220a", W = "#ffffff";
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.35 * u - 0.35 * v + 0.8 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.3) / 1.3 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      return tone(r, Math.floor((1 - Math.sqrt(ex * ex + ey * ey) / (w || 1)) * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff2a8" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const RING_WARM = ["#a65e10", "#d98f1e", "#f7c948", "#fff3ad"];
  const RING_CREAM = ["#b87718", "#e8b434", "#ffe478", "#fffbe0"];
  const CORE = ["#b86b10", "#e69f22", "#ffd654", "#fff5b8", "#ffffff"];

  function drawOctRing(cx, cy, rad, thick, pal, dashed) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + Math.PI / 8;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    part(() => {
      for (let i = 0; i < 8; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % 8];
        if (dashed) {
          // Break outer fading resonance ring cleanly into shimmering harmonic arcs
          const mx1 = p0[0] + (p1[0] - p0[0]) * 0.25;
          const my1 = p0[1] + (p1[1] - p0[1]) * 0.25;
          const mx2 = p0[0] + (p1[0] - p0[0]) * 0.75;
          const my2 = p0[1] + (p1[1] - p0[1]) * 0.75;
          cap(mx1, my1, mx2, my2, thick, thick, pal);
          ell(p0[0], p0[1], thick + 0.5, thick + 0.5, "#fff8d6");
        } else {
          cap(p0[0], p0[1], p1[0], p1[1], thick, thick, pal);
          ell(p0[0], p0[1], thick + 0.35, thick + 0.35, "#fff6c2");
        }
      }
    }, dashed ? "#6b3e0d" : "#4d2b09");
  }

  function scene(f, ph) {
    const cx = 34, cy = 34;

    // 3 evenly phased concentric octagonal ripples radiating smoothly outward
    for (let k = 2; k >= 0; k--) {
      const u = ((f + k * 16) % 48) / 48;
      const rad = 7 + u * 19.5;
      const thick = u < 0.3 ? 1.8 : u < 0.7 ? 1.5 : 1.0;
      const pal = k % 2 === 0 ? RING_CREAM : RING_WARM;
      drawOctRing(cx, cy, rad, thick, pal, u > 0.78);
    }

    // Subtle steady outer resonance chime markers at compass points (keeps silhouette balanced)
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4);
      const waveU = ((f + (i % 2) * 12) % 48) / 48;
      const dist = 24.5 + Math.sin(ph * 2 + i) * 1.1;
      const mx = cx + Math.cos(a) * dist;
      const my = cy + Math.sin(a) * dist;
      part(() => {
        const r = (i % 2 === 0) ? 2.2 : 1.7;
        ell(mx, my, r, r, waveU < 0.4 ? "#fffbe0" : "#ffd24d");
      }, "#59310b");
      if ((i + Math.floor(f / 6)) % 4 === 0) {
        glint(mx, my, W);
      }
    }

    // Central pulsing golden starlight chime core
    const pulse = 1 + Math.sin(ph * 4) * 0.16;
    part(() => {
      ell(cx, cy, 4.6 * pulse, 4.6 * pulse, CORE);
      // 4 crisp long cardinal star rays
      const rayL = 9.0 * pulse;
      cap(cx - rayL, cy, cx + rayL, cy, 0.7, 0.7, "#fff4b0");
      cap(cx, cy - rayL, cx, cy + rayL, 0.7, 0.7, "#fff4b0");
      // 4 shorter diagonal rays
      const dL = 5.6 * pulse;
      cap(cx - dL, cy - dL, cx + dL, cy + dL, 0.6, 0.6, "#ffd654");
      cap(cx - dL, cy + dL, cx + dL, cy - dL, 0.6, 0.6, "#ffd654");
      ell(cx, cy, 2.7, 2.7, W);
    }, "#5e360a");

    // Drifting sparkling sound motes spiraling subtly outward
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const a = i * 1.05 + ph * 0.5;
      const r = 10 + u * 16;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      if (u < 0.85) {
        star(sx, sy, u < 0.25 || u > 0.65 ? 0 : 1, i % 2 ? "#ffe88a" : "#fffbe0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return golden_bell_ripple_fx_16bit;
},
function(){
const cotton_ball_jar_med_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1e2a3d", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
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
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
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
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#c8f2ff" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const GLASS_BACK = ["#5c8eb5", "#8cc0de", "#b9e0f5", "#e2f5ff"];
  const SILVER = ["#425166", "#6f8299", "#a9bacf", "#dce7f2", "#ffffff"];
  const COTTON = ["#b0bfd4", "#d1dceb", "#edf3fc", "#ffffff"];
  const LABEL = ["#a8bac9", "#d6e2eb", "#f7fbff"];

  function drawCottonBall(x, y, rx, ry) {
    part(() => {
      ell(x, y, rx, ry, COTTON);
      // Soft fuzzy scalloped tufts
      ell(x - rx * 0.45, y - ry * 0.2, rx * 0.5, ry * 0.5, "#f2f6fc");
      ell(x + rx * 0.45, y - ry * 0.2, rx * 0.45, ry * 0.45, "#e6eef8");
      px(x - rx * 0.35, y - ry * 0.45, W);
    }, "#8197b5");
  }

  function scene(f, ph) {
    // Gentle lid lift wave (0 closed -> 1 lifted ~5px)
    const rawLift = Math.max(0, Math.sin(ph - 0.3));
    const liftY = -Math.round(rawLift * 5.0);

    // Clear cylindrical glass canister back wall
    part(() => {
      poly([[16, 25], [52, 25], [52, 57], [16, 57]], GLASS_BACK);
      ell(34, 57, 18, 4.5, "#78adc9");
      ell(34, 25, 18, 4.2, "#4c789c");
    }, K);

    // Cozy stacked mountain of plump white cotton balls inside the jar!
    const balls = [
      [23, 52, 6.2, 4.8], [34, 53, 6.8, 4.8], [45, 52, 6.0, 4.8],
      [27, 46, 6.5, 5.2], [41, 46, 6.5, 5.2], [34, 45, 6.2, 5.0],
      [22, 40, 5.8, 4.8], [33, 38, 6.6, 5.2], [45, 40, 5.8, 4.8],
      [28, 32, 6.0, 5.0], [40, 32, 6.0, 5.0], [34, 28, 6.4, 5.0]
    ];
    for (const [x, y, rx, ry] of balls) {
      drawCottonBall(x, y, rx, ry);
    }

    // Thick clear cylindrical glass lip & bottom rim highlights overlaid
    part(() => {
      ell(34, 25, 18.2, 4.0, "#75aad1");
      ell(34, 24.5, 16.0, 2.8, "#d4f0ff");
    }, K);
    // Re-draw top cotton mound puff gently peeking slightly above mouth when lid lifts
    if (liftY <= -2) {
      drawCottonBall(34, 25, 6.0, 4.2);
      drawCottonBall(27, 26, 4.8, 3.6);
      drawCottonBall(41, 26, 4.8, 3.6);
    }

    // Front glass side reflection streaks & thick base curve
    seg(18, 28, 18, 56, "#daf2ff");
    seg(19, 28, 19, 55, W);
    seg(50, 28, 50, 55, "#b3dcf5");
    seg(20, 59, 48, 59, "#9fd1ed");
    seg(24, 60, 44, 60, W);

    // Sweeping clean glossy diagonal reflection streak across jar front!
    const shPos = (f / 48) * 62 + 8;
    for (let y = 29; y <= 55; y++) {
      const sx = Math.round(shPos - (y - 29) * 0.55);
      if (sx >= 20 && sx <= 48) {
        px(sx, y, "#e8f8ff");
        if (sx + 1 <= 48 && y % 2 === 0) px(sx + 1, y, W);
      }
    }

    // Cute clean medical label sticker across the lower front
    part(() => {
      poly([[22, 42], [46, 42], [46, 53], [22, 53]], LABEL);
      // Crisp tiny red/coral clinic cross icon on left of label
      cap(27.5, 45.2, 27.5, 49.8, 1.0, 1.0, "#de4350");
      cap(25.2, 47.5, 29.8, 47.5, 1.0, 1.0, "#de4350");
      // Tiny horizontal printed label bars
      seg(32, 45, 43, 45, "#5a7c99");
      seg(32, 48, 41, 48, "#88a4bd");
      seg(32, 50, 38, 50, "#b0c4d6");
    }, "#4e6a87");

    // Polished brushed-silver cylindrical lid + spherical finial knob (lifts gently!)
    off(0, liftY, () => {
      part(() => {
        // Lid skirt rim
        poly([[15, 20], [53, 20], [53, 25], [15, 25]], SILVER);
        ell(34, 20, 19.0, 4.0, SILVER);
        // Specular vertical chrome sheen bars
        seg(20, 21, 20, 25, W);
        seg(21, 21, 21, 25, "#e6f0fa");
        seg(46, 21, 46, 25, "#788ba3");
        // Neck collar for knob
        cap(34, 18, 34, 15, 3.0, 2.2, SILVER);
        // Round shiny lid handle finial knob
        ell(34, 14, 4.4, 3.8, SILVER);
        px(32.5, 12.5, W);
      }, K);
    });

    // Clean sterilization sparkle stars near lid & glass side
    const t1 = (f - 10 + 48) % 48;
    if (t1 < 8) star(48, 17 + liftY * 0.5, [0, 1, 2, 2, 1, 0, 0, 0][t1], "#b8f2ff");
    const t2 = (f - 32 + 48) % 48;
    if (t2 < 8) star(19, 34, [0, 1, 2, 1, 1, 0, 0, 0][t2], "#fff8c4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cotton_ball_jar_med_16bit;
},
function(){
const sparkling_blood_orange_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#291124", W = "#ffffff";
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
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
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
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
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
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#fff2a8" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const GLASS = ["#5e86a8", "#8eb8d6", "#c4e2f5", "#ffffff"];
  const MINT = ["#145435", "#248f56", "#4bc47a", "#9ff0b8"];
  const PEEL = ["#8c240c", "#cf4416", "#f57627"];
  const FLESH = ["#5c091c", "#9c1429", "#d42b2e", "#f55a36"];
  const ICE = ["#98c4e0", "#c9ebff", "#f2fbff", "#ffffff"];

  const BUBBLES = [
    [23, 0, 1.3], [27, 16, 1.7], [32, 8, 1.2], [36, 26, 1.6],
    [40, 12, 1.4], [25, 34, 1.5], [34, 40, 1.8], [38, 32, 1.2],
    [29, 24, 1.1], [41, 4, 1.3]
  ];

  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 0.9;

    // Back half of the juicy blood-orange wheel perched on the right rim!
    part(() => {
      const cx = 44, cy = 20 + bob * 0.7;
      ell(cx, cy, 10.2, 9.8, PEEL);
      ell(cx, cy, 8.6, 8.2, "#fff2e0");
      ell(cx, cy, 7.2, 6.8, FLESH);
      // Radial ruby citrus segments
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4) + Math.sin(ph) * 0.08;
        seg(cx, cy, cx + Math.cos(a) * 7.2, cy + Math.sin(a) * 6.8, "#ffe8d6");
      }
      px(cx, cy, "#fff5eb");
      px(cx - 2, cy - 2, "#ffa882");
    }, "#4a0f12");

    // Tiny emerald mint sprig leaf peeking beside the citrus slice
    part(() => {
      ell(25, 16 - bob * 0.5, 5.2, 2.7, MINT, -0.5);
      ell(21, 19 - bob * 0.5, 3.8, 2.2, MINT, -1.0);
      seg(22, 17, 28, 15, "#8ef0ae");
    }, "#0d3320");

    // Tall crystal tumbler back wall
    part(() => {
      poly([[16, 19], [48, 19], [44, 58], [20, 58]], GLASS);
      ell(32, 58, 12.2, 2.8, "#6a95b8");
    }, K);

    // Rich passionate crimson-to-tangerine blood orange soda liquid!
    part(() => {
      poly([[18, 24], [46, 24], [42.5, 53.5], [21.5, 53.5]], (x, y) => null);
      area(18, 24, 46, 54, (x, y) => {
        const t = (y - 24) / 30;
        const hw = 14 - t * 3.5;
        if (Math.abs(x - 32) > hw) return null;
        // Deep ruby at bottom -> fiery scarlet -> bright citrus orange-gold near surface
        const sideShade = Math.abs(x - 32) / (hw || 1);
        if (y < 26) return sideShade > 0.7 ? "#ff9842" : "#ffcb6b";
        if (t < 0.22) return sideShade > 0.75 ? "#d9431e" : "#ff812e";
        if (t < 0.48) return sideShade > 0.75 ? "#ad1a22" : "#eb4326";
        if (t < 0.74) return sideShade > 0.75 ? "#7a0c1e" : "#cc2026";
        return sideShade > 0.7 ? "#4d0718" : "#961224";
      });
    }, "#3b0816");

    // Floating frosty translucent ice cubes bobbing softly inside the upper glass
    for (const [ix, iy, ang] of [[25, 29, -0.25], [35, 31, 0.3], [30, 39, -0.1]]) {
      part(() => {
        ell(ix, iy + bob * 0.5, 4.4, 3.8, ICE, ang);
        px(ix - 1.5, iy - 1.5 + bob * 0.5, W);
        seg(ix - 2, iy + 1.5 + bob * 0.5, ix + 1, iy + 2 + bob * 0.5, "#ff7859");
      }, "#66282a");
    }

    // Creamy citrus fizz foam surface meniscus
    part(() => {
      ell(32, 23.5, 13.6, 3.1, "#ffead4");
      ell(30, 23.0, 9.0, 1.8, W);
      for (const fx of [22, 27, 34, 41]) {
        ell(fx, 22.8, 1.8, 1.3, W);
      }
    }, "#8f3224");

    // Energetic fizzy soda bubbles zipping upward continuously!
    for (let i = 0; i < BUBBLES.length; i++) {
      const [bx0, offset, r] = BUBBLES[i];
      const u = ((f + offset) % 48) / 48;
      const by = 52 - u * 29;
      const bx = bx0 + Math.sin(u * Math.PI * 3 + i) * 1.3;
      if (by > 23 && by < 53) {
        part(() => {
          ell(bx, by, r, r, "#ffe8cc");
          px(bx - 0.5, by - 0.5, W);
        }, "#a62b26");
      }
    }
    // Popping fizzy spray droplets sparkling just above the rim!
    for (let k = 0; k < 4; k++) {
      const dt = ((f + k * 12) % 48) / 48;
      if (dt < 0.35) {
        const py = 21 - dt * 26;
        const px0 = 23 + k * 5.2 + Math.sin(dt * 8 + k) * 1.2;
        glint(px0, py, dt < 0.16 ? W : "#ffd8b8");
        if (k % 2 === 0 && dt < 0.2) glint(px0 + 1, py, "#ff8f6b");
      }
    }

    // Thick clear refractive crystal base & front vertical glass specular reflections
    part(() => {
      poly([[20, 54], [44, 54], [43, 58], [21, 58]], GLASS);
      seg(22, 55, 42, 55, "#ff7852");
      seg(22, 57, 41, 57, W);
    }, K);
    seg(19, 21, 22, 53, "#e6f5ff");
    seg(20, 21, 23, 53, W);
    seg(45, 22, 42, 52, "#ffccb8");
    // Crisp clear oval mouth rim
    seg(17, 19, 47, 19, "#dceffa");

    // Twinkling ruby-citrus glints
    const t1 = (f - 8 + 48) % 48;
    if (t1 < 8) star(27, 42, [0, 1, 2, 1, 1, 0, 0, 0][t1], "#fff0b0");
    const t2 = (f - 30 + 48) % 48;
    if (t2 < 8) star(47, 15, [0, 1, 2, 1, 0, 0, 0, 0][t2], "#ffd6c2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sparkling_blood_orange_16bit;
},
function(){
const solar_weather_station_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#192233", W = "#ffffff";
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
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
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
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
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const POLE = ["#4a586e", "#7e91ab", "#bdcde0", "#eef5fc"];
  const WHITE = ["#8a9bb0", "#bdccd9", "#e3ecf5", "#ffffff"];
  const SOLAR = ["#0f2554", "#1b448f", "#2d6ec7", "#5aa1f0"];
  const RED = ["#8a1f28", "#c9353c", "#f25f57"];
  const LED_ON = "#39f085";

  function drawVane(cx, cy, ph) {
    // Rotating 3D-foreshortened weather vane arrow!
    const a = ph;
    const dx = Math.cos(a) * 11.5;
    const dz = Math.sin(a);
    const tipX = cx + dx, tailX = cx - dx;
    const tipY = cy + dz * 1.4, tailY = cy - dz * 1.4;

    part(() => {
      // Crossbar arrow shaft
      cap(tailX, tailY, tipX, tipY, 1.1, 1.1, POLE);
      // Crimson arrowhead triangle
      const dir = dx >= 0 ? 1 : -1;
      const aw = Math.max(1.8, Math.abs(Math.cos(a)) * 4.2);
      poly([
        [tipX + dir * 2.5, tipY],
        [tipX - dir * aw * 0.6, tipY - 3.6],
        [tipX - dir * aw * 0.6, tipY + 3.6]
      ], RED);
      // Rear tail stabilizer fin
      const tw = Math.max(2.0, Math.abs(Math.cos(a)) * 5.2);
      poly([
        [tailX - dir * 1.8, tailY - 4.0],
        [tailX + dir * tw, tailY - 2.6],
        [tailX + dir * tw, tailY + 2.6],
        [tailX - dir * 1.8, tailY + 4.0]
      ], "#2d6ec7");
      px(tailX, tailY - 2, "#8cd0ff");
      // Center pivot cap
      ell(cx, cy, 2.3, 2.3, POLE);
      px(cx - 0.5, cy - 0.5, W);
    }, K);
  }

  function scene(f, ph) {
    const blink = (f % 16) < 6;

    // Ground tripod mount legs
    part(() => {
      cap(34, 51, 21, 59, 1.6, 1.5, POLE);
      cap(34, 51, 47, 59, 1.6, 1.5, POLE);
      ell(21, 59, 2.4, 1.4, "#596a82");
      ell(47, 59, 2.4, 1.4, "#596a82");
      ell(34, 59, 3.0, 1.5, "#687a94");
    }, K);

    // Central brushed-steel vertical weather mast pole
    part(() => {
      cap(34, 14, 34, 58, 2.1, 2.1, POLE);
      seg(33, 15, 33, 57, W);
      // Upper horizontal sensor cross-arm
      cap(18, 25, 51, 25, 1.4, 1.4, POLE);
      // Small vertical telemetry antenna whip on right end
      cap(50, 25, 50, 14, 0.9, 0.7, POLE);
      ell(50, 13, 1.5, 1.5, blink ? LED_ON : "#20693e");
    }, K);

    // Radio transmit wave pulse arcs when green LED blinks!
    if (blink) {
      glint(50, 13, "#d4ffe3");
      const wavePhase = (f % 16);
      if (wavePhase >= 1) {
        glint(54, 11, LED_ON); glint(55, 13, LED_ON); glint(54, 15, LED_ON);
      }
      if (wavePhase >= 3) {
        glint(57, 9, "#a3ffc4"); glint(58, 13, "#a3ffc4"); glint(57, 17, "#a3ffc4");
      }
    }

    // White multi-plate radiation shield / Stevenson screen sensor on left cross-arm
    part(() => {
      for (let i = 0; i < 4; i++) {
        const sy = 20 + i * 3.1;
        ell(18, sy, 5.8 - (i === 0 ? 0.6 : 0), 2.1, WHITE);
        seg(13, sy + 1, 23, sy + 1, "#9aaec2");
      }
      ell(18, 19.2, 4.6, 1.8, W);
    }, K);

    // Rotating wind vane mounted cleanly on top of the mast!
    drawVane(34, 13, ph);

    // Angled blue solar photovoltaic panel mounted on mid-left bracket
    part(() => {
      cap(34, 41, 24, 41, 1.4, 1.4, POLE);
      // Outer silver aluminum bezel frame
      poly([[11, 35], [30, 32], [32, 45], [13, 48]], POLE);
      // Deep sapphire solar cell glass surface
      poly([[13, 36.5], [28.5, 34], [30, 43.5], [14.5, 46]], SOLAR);
      // Photovoltaic silver cell grid lines
      seg(18, 35.8, 19.5, 45.2, "#7ab4ed");
      seg(23.5, 34.9, 25, 44.3, "#7ab4ed");
      seg(13.8, 41, 29.2, 38.6, "#7ab4ed");
      // Diagonal sunlit sheen sweeping across panel
      const sh = ((f % 48) / 48) * 26 - 4;
      for (let y = 35; y <= 45; y++) {
        const sx = Math.round(13 + sh - (y - 35) * 0.4);
        if (sx >= 14 && sx <= 29) px(sx, y, "#c2e8ff");
      }
    }, K);

    // White data-logger transmitter box on lower-right of pole
    part(() => {
      poly([[37, 36], [51, 36], [51, 49], [37, 49]], WHITE);
      seg(38, 37, 50, 37, W);
      seg(38, 48, 50, 48, "#8c9fb5");
      // Tiny dark status screen
      poly([[39, 39], [46, 39], [46, 43], [39, 43]], "#162d3d");
      seg(40, 41, 44, 41, "#55d4e8");
      // Blinking green status LED!
      ell(48, 41, 1.5, 1.5, blink ? LED_ON : "#1f5936");
      if (blink) glint(48, 41, "#d9ffe6");
      // Tiny vent louvers
      seg(40, 45, 48, 45, "#94a6ba");
      seg(40, 47, 48, 47, "#94a6ba");
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return solar_weather_station_16bit;
},
function(){
const desert_canyon_star_arch_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#120c21", W = "#ffffff";
  const base = new Array(S * S);
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) base[y * S + x] = c;
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function inRoundedTile(x, y) {
    const x0 = 6, y0 = 6, x1 = 61, y1 = 61, r = 9;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
    const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  const STARS = [
    [18, 18, 0, "#fff8d6"], [24, 14, 6, "#d9ecff"], [31, 17, 12, W],
    [38, 13, 18, "#ffe6c4"], [45, 16, 24, "#b8e6ff"], [51, 22, 30, W],
    [22, 26, 36, "#f2d6ff"], [29, 25, 8, W], [36, 22, 16, "#ffe6b8"],
    [43, 25, 22, "#c8f0ff"], [26, 32, 28, W], [33, 30, 4, "#fff2c2"],
    [40, 31, 14, "#d4e8ff"], [47, 30, 40, "#ffd4f0"], [30, 37, 20, W],
    [37, 36, 32, "#c4f2ff"], [44, 38, 10, "#fff0bd"], [14, 14, 44, "#d4e8ff"],
    [52, 12, 2, "#ffe0f5"], [20, 40, 26, "#d8f0ff"], [49, 41, 38, "#ffebd1"]
  ];

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
    }
    for (const q of post) {
      if (inRoundedTile(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  function scene(f) {
    const shimmer = Math.sin(f * Math.PI / 24);

    // 1. Night sky + diagonal sweeping Milky Way nebula band inside rounded vignette tile
    for (let y = 6; y <= 61; y++) {
      for (let x = 6; x <= 61; x++) {
        if (!inRoundedTile(x, y)) continue;
        const gy = (y - 6) / 55;
        let col = "#0d0f29";
        if (gy > 0.25) col = "#161438";
        if (gy > 0.48) col = "#24194a";
        if (gy > 0.68) col = "#3b2152";
        if (gy > 0.80) col = "#5c2e54";

        // Diagonal Milky Way dust river from (14, 48) -> (54, 12)
        const distMW = Math.abs((x - 14) * 0.72 + (y - 46) * 0.69 - 2);
        const coreD = ((x - 34) * 0.68 + (y - 29) * 0.73);
        const band = Math.abs((x - 34) * 0.65 - (y - 29) * 0.76);
        const n = hash(x, y);
        const wave = Math.sin(coreD * 0.2) * 2.5 + shimmer * 0.6;
        const b = Math.abs(band + wave);

        if (b < 11.5 && y < 48) {
          if (b < 3.0 && n > 0.25) col = n > 0.72 ? "#a695f2" : "#6b54ba";
          else if (b < 6.0 && n > 0.2) col = n > 0.65 ? "#6e53ab" : "#442f78";
          else if (n > 0.35) col = "#2d1e59";
          // Subtle warm rose-magenta nebula pocket
          if (b < 4.5 && x > 28 && x < 44 && y > 18 && y < 34 && n > 0.78) {
            col = "#c785c9";
          }
          // Sparkling micro stardust
          if (b < 5.0 && n > 0.94) col = "#e6ecff";
        }
        // Extra crisp background dust stars
        if (distMW > 0 && n > 0.975 && y < 46) col = "#a9b8e6";

        // Distant desert mesa horizon ridge silhouetted softly
        const mesaH = 44 + Math.sin(x * 0.16) * 2.2 + (x > 26 && x < 39 ? -3.0 : 0);
        if (y >= mesaH && y < 50) col = y === Math.floor(mesaH) ? "#592b4a" : "#361830";

        px(x, y, col);
      }
    }

    // 2. Twinkling stars inside the sky opening
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, off, sc] = STARS[i];
      const t = (f + off) % 48;
      if (t < 10) {
        glint(sx, sy, W);
        if (t >= 2 && t <= 7 && i % 3 === 0) {
          glint(sx - 1, sy, sc); glint(sx + 1, sy, sc);
          glint(sx, sy - 1, sc); glint(sx, sy + 1, sc);
        }
      } else {
        glint(sx, sy, sc);
      }
    }

    // 3. One delicate shooting star streaking gracefully across the arch opening!
    if (f >= 12 && f <= 30) {
      const u = (f - 12) / 18;
      const hx = 19 + u * 27;
      const hy = 15 + u * 16;
      for (let k = 0; k < 10; k++) {
        const tx = hx - k * 1.15;
        const ty = hy - k * 0.68;
        if (tx > 15 && ty > 12 && tx < 50 && ty < 42) {
          glint(tx, ty, k === 0 ? W : k < 3 ? "#fff3b8" : k < 6 ? "#9be6ff" : "#5e7bc9");
        }
      }
    }

    // 4. Monumental natural sandstone canyon arch framing the Milky Way!
    for (let y = 6; y <= 61; y++) {
      for (let x = 6; x <= 61; x++) {
        if (!inRoundedTile(x, y)) continue;
        // Elliptical open arch cutout carved through the massive sandstone bridge
        const ax = (x - 34) / 17.5;
        const ay = (y - 36) / 21.5;
        const rocky = Math.sin(x * 0.45) * 0.08 + Math.cos(y * 0.35) * 0.07;
        const insideHole = (ax * ax + ay * ay + rocky) < 1.0 && y < 48;

        // Ground canyon floor line
        const floorY = 48.5 + Math.sin(x * 0.25) * 1.4;
        const isGround = y >= floorY;

        // Thick outer top arch ridge so the night sky peeks slightly ABOVE the arch too!
        const archOuterY = 10.5 + ((x - 34) * (x - 34)) * 0.028 + Math.sin(x * 0.5) * 0.8;
        const isArchWall = y >= archOuterY && !insideHole;

        if (isGround || (isArchWall && (y > archOuterY))) {
          // Layered sandstone strata shading (dark warm silhouette + subtle violet-indigo rim)
          const strata = Math.floor((y + Math.sin(x * 0.18) * 1.6) / 3) % 3;
          let rc = strata === 0 ? "#1a0e19" : strata === 1 ? "#261420" : "#331a24";
          if (isGround && y < floorY + 2) rc = "#5c2c30";
          else if (isGround && y > 56) rc = "#140a14";

          // Cool starlight rim-light hugging the top curved crest of the arch
          if (!isGround && Math.abs(y - archOuterY) < 1.8) rc = "#7b629c";
          // Warm twilight canyon bounce inside lower inner lip
          else if (!isGround && insideHole === false && y < 48) {
            const dEdge = Math.sqrt(ax * ax + ay * ay + rocky);
            if (dEdge < 1.12 && y < 32) rc = "#5b487d";
            else if (dEdge < 1.10 && y >= 32) rc = "#693136";
          }
          px(x, y, rc);
        }
      }
    }

    // 5. Crisp rounded tile bevel inner rim highlight (gives a polished museum-tile frame!)
    for (let y = 6; y <= 61; y++) {
      for (let x = 6; x <= 61; x++) {
        if (!inRoundedTile(x, y)) continue;
        const edge = !inRoundedTile(x - 1, y) || !inRoundedTile(x + 1, y) || !inRoundedTile(x, y - 1) || !inRoundedTile(x, y + 1);
        if (edge) px(x, y, y < 32 ? "#473b73" : "#3a1e38");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return desert_canyon_star_arch_16bit;
}
]);

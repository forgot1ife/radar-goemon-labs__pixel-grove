window.pixelBatch("7101-16bit",[
function(){
const velvet_tassel_key_charm_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#0f142e", W = "#ffffff";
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

  const SILK = ["#0f1b42", "#1a306b", "#2a4c9e", "#4473d1", "#79a8f5"];
  const GOLD = ["#6b4512", "#a87422", "#e0b342", "#fff09c"];

  function scene(f, ph) {
    const swayTop = Math.sin(ph) * 1.4;
    const swayMid = Math.sin(ph - 0.55) * 3.0;
    const swayBot = Math.sin(ph - 1.15) * 5.6;

    // 1. Braided golden top hanging cord loop
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const a = i * (Math.PI * 2 / 20);
        const lx = 34 + swayTop * 0.25 + Math.sin(a) * 4.2;
        const ly = 13.5 - Math.cos(a) * 4.5;
        cap(lx, ly, lx, ly, 1.35, 1.35, i % 2 === 0 ? GOLD : "#fff09c");
      }
    }, "#3b240a");

    // 2. Decorative braided indigo-and-gold spherical knot bead
    const kx = 34 + swayTop * 0.7, ky = 22.5;
    part(() => {
      ell(kx, ky, 6.2, 5.6, SILK);
      // Criss-crossing woven gold cord loops wrapping knot
      cap(kx - 4.5, ky - 2.5, kx + 4.5, ky + 2.5, 1.1, 1.1, GOLD);
      cap(kx - 4.5, ky + 2.5, kx + 4.5, ky - 2.5, 1.1, 1.1, GOLD);
      ell(kx, ky, 1.6, 1.6, "#fff5b8");
      // Tiny gold side ear loops
      ell(kx - 6.6, ky, 1.8, 2.5, GOLD);
      ell(kx + 6.6, ky, 1.8, 2.5, GOLD);
    }, K);

    // 3. Flowing deep-indigo silk tassel skirt (multiple gracefully swaying strands!)
    const collarX = 34 + swayMid * 0.55, collarY = 31;
    const strandCount = 11;
    part(() => {
      for (let i = 0; i < strandCount; i++) {
        const u = (i / (strandCount - 1)) * 2 - 1; // -1 .. 1
        const topX = collarX + u * 5.2;
        const midX = collarX + u * 8.2 + swayMid * 0.65 + Math.sin(ph + i * 0.4) * 0.5;
        const botX = collarX + u * 11.2 + swayBot + Math.sin(ph - 0.8 + i * 0.55) * 1.1;
        const botY = 58.2 - Math.abs(u) * 1.8;

        // Satin indigo shine wave moving gently across strands
        const shineDist = Math.abs(u - Math.sin(ph) * 0.65);
        const pal = (i === 0 || i === strandCount - 1)
          ? ["#1a306b", "#2a4c9e", "#e0b342"]
          : shineDist < 0.35 ? ["#2a4c9e", "#4473d1", "#8cc0ff"]
          : SILK;

        cap(topX, collarY + 2, midX, 45, 1.65, 1.75, pal);
        cap(midX, 45, botX, botY, 1.75, 1.25, pal);
        // Subtle antique gold thread tips at very ends of alternate strands
        if (i % 2 === 0) {
          ell(botX, botY, 1.3, 1.5, GOLD);
        }
      }
    }, K);

    // 4. Ornate gold-braided flared collar cinch cap wrapping top of tassel
    part(() => {
      cap(collarX - 4.2, collarY - 3, collarX + 4.2, collarY - 3, 2.0, 2.0, GOLD);
      cap(collarX - 6.0, collarY + 0.5, collarX + 6.0, collarY + 0.5, 2.4, 2.4, GOLD);
      cap(collarX - 6.8, collarY + 3.2, collarX + 6.8, collarY + 3.2, 1.6, 1.6, "#8a5a14");
      // Vertical embossed bullion ribs
      for (const rx of [-4, -1.5, 1.5, 4]) {
        px(collarX + rx, collarY - 1, "#fff2a8");
        px(collarX + rx, collarY + 1, "#a87422");
      }
      // Small crimson-sapphire jewel bead highlight in center
      ell(collarX, collarY - 0.5, 1.6, 1.4, "#fff6c2");
    }, "#3b240a");

    // 5. Shimmering gold sparkle glints dancing along knot & flowing tips
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 8) star(collarX + 6, collarY - 1, [0, 1, 2, 1, 1, 0, 0, 0][t1], "#fff09c");
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 8) star(collarX + swayBot - 4, 52, [0, 1, 2, 1, 0, 0, 0, 0][t2], "#a8d2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return velvet_tassel_key_charm_16bit;
},
function(){
const railroad_warning_cross_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#171421", W = "#ffffff";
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

  const CONCRETE = ["#4f5666", "#788196", "#a8b2c7", "#d3dbeb"];
  const IRON = ["#21232e", "#383c4d", "#565d75", "#868fa8"];
  const YELLOW = ["#b0700a", "#e3a112", "#ffd53d", "#fff09c"];
  const BOARD = ["#8f99ad", "#c4cde0", "#eaf0fa", "#ffffff"];
  const RED_ON = ["#b8162c", "#eb2c3c", "#ff665e", "#ffb8ad", "#ffffff"];
  const RED_OFF = ["#360c16", "#591321", "#821f2e", "#b03e49"];

  function drawLamp(cx, cy, lit, pulse) {
    // Dark metal housing bezel + visor rim
    part(() => {
      ell(cx, cy, 6.8, 6.8, IRON);
      ell(cx, cy - 1.5, 6.5, 5.2, "#1c1c29");
      // Glossy red glass lens
      ell(cx, cy + 0.3, 5.0, 4.9, lit ? RED_ON : RED_OFF);
      if (lit) {
        ell(cx, cy, 2.8, 2.8, "#ff9f8f");
        ell(cx - 0.8, cy - 0.8, 1.5, 1.5, W);
      } else {
        px(cx - 2, cy - 1.5, "#cc6670");
        px(cx - 1, cy - 2, "#8c2c38");
      }
      // Curved rain hood overhang across top edge
      cap(cx - 5.2, cy - 4.2, cx + 5.2, cy - 4.2, 1.3, 1.3, "#383c4d");
    }, K);

    // Crisp opaque radiating light-burst sparks around lit warning lamp!
    if (lit) {
      const r = pulse ? 9.5 : 8.0;
      const dirs = [[-1, 0], [1, 0], [0, 1], [-0.75, 0.7], [0.75, 0.7], [-0.75, -0.7], [0.75, -0.7]];
      for (const [dx, dy] of dirs) {
        glint(cx + dx * r, cy + dy * r, "#ff5757");
        glint(cx + dx * (r - 1.5), cy + dy * (r - 1.5), "#ffe3d6");
      }
      glint(cx, cy, W);
    }
  }

  function scene(f) {
    // Alternating classic crossing rhythm: 12 frames left, 12 frames right (2 cycles/48f)
    const leftOn = (f % 24) < 12;
    const pulse = (f % 12) < 5;
    const bellShake = (f % 6 < 3) ? -0.6 : 0.6;

    // Concrete foundation pedestal block
    part(() => {
      poly([[23, 54], [45, 54], [47, 59], [21, 59]], CONCRETE);
      seg(24, 55, 44, 55, "#e0e7f5");
      seg(22, 58, 46, 58, "#3e4554");
    }, K);

    // Main black-and-yellow diagonal hazard-striped pole!
    part(() => {
      area(31, 13, 37, 54, (x, y) => {
        const stripe = Math.floor((x + y) / 6) % 2;
        if (stripe === 0) {
          return x < 33 ? "#3f4252" : x > 35 ? "#161621" : "#262836";
        }
        return x < 33 ? YELLOW[3] : x > 35 ? YELLOW[0] : YELLOW[2];
      });
    }, K);

    // Classic cylindrical warning bell dome perched on top of the mast
    part(() => {
      ell(34 + bellShake * 0.5, 11.5, 4.6, 3.8, IRON);
      seg(31, 10.5, 36, 10.5, "#aab5cc");
      // Tiny striker knob
      px(34 + bellShake, 15, "#ffd53d");
    }, K);

    // Iconic horizontal X-crossbuck warning sign (踏切警標バッテン板)
    part(() => {
      cap(21, 14, 47, 29, 2.7, 2.7, BOARD);
      cap(21, 29, 47, 14, 2.7, 2.7, BOARD);
      // Black center shadow rivets & crisp edge framing
      seg(22, 13, 46, 28, "#f7faff");
      seg(22, 30, 46, 15, "#a8b3c7");
      px(34, 21.5, "#42495e");
    }, K);

    // Horizontal iron crossbar mounting the twin red warning lamps
    part(() => {
      cap(19, 34, 49, 34, 2.2, 2.2, IRON);
      // Diagonal brace brackets
      seg(26, 34, 34, 41, "#383c4d");
      seg(42, 34, 34, 41, "#383c4d");
    }, K);

    // Twin round flashing red warning lamps!
    drawLamp(20, 34, leftOn, pulse);
    drawLamp(48, 34, !leftOn, pulse);

    // Tiny control relay box on lower pole side
    part(() => {
      poly([[37, 44], [43, 44], [43, 50], [37, 50]], CONCRETE);
      px(40, 47, "#383c4d");
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return railroad_warning_cross_16bit;
},
function(){
const newsboy_tweed_vest_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241b1a", W = "#ffffff";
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
      return typeof r === "function" ? r(x, y) : tone(r, Math.floor((1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) * r.length));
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

  const GOLD = ["#7a4f12", "#bd8726", "#f0c84b", "#fff5b0"];
  const HORN = ["#1c1412", "#3b2c26", "#664f42", "#9e816f"];
  const BACK = ["#261d1c", "#3a2f2e", "#524341"];
  const LINING = ["#c2b8aa", "#e0d8cc", "#f5f0e8"];

  function tweed(x, y) {
    // Classic warm grey-brown herringbone chevron tweed pattern!
    const colBand = Math.floor(x / 4) % 2;
    const chev = (colBand === 0 ? (x + y) : (x - y + 64)) % 4;
    const chestLight = (34 - Math.abs(x - 30)) * 0.012 + (46 - y) * 0.01;
    let idx = (chev === 0 || chev === 1 ? 1 : 0) + (chestLight > 0.35 ? 2 : chestLight > 0.15 ? 1 : 0);
    if (x > 46 || y > 51) idx = Math.max(0, idx - 1);
    const pal = ["#3d302a", "#5c4b41", "#7a6457", "#998170", "#ba9f8c"];
    return pal[Math.min(pal.length - 1, idx)];
  }

  function scene(f, ph) {
    const bob = Math.sin(ph) * 0.5;

    off(0, bob, () => {
      // Back inner satin lining visible through V-neck collar opening!
      part(() => {
        poly([[23, 10], [45, 10], [42, 29], [34, 34], [26, 29]], BACK);
        // Subtle cream neck-tag lining band peeking at the top collar
        poly([[26, 12], [42, 12], [40, 17], [28, 17]], LINING);
        seg(31, 14, 37, 14, "#8c7a6b");
      }, K);

      // Tailored taupe-brown herringbone tweed front vest body!
      part(() => {
        poly([
          [24, 10], [16, 13], [14, 24], [12, 34], [13, 52],
          [28, 59], [34, 53], [40, 59], [55, 52],
          [56, 34], [54, 24], [52, 13], [44, 10],
          [40, 22], [34, 33], [28, 22]
        ], tweed);

        // Deep rounded armholes shading along both sides
        seg(15, 15, 13, 28, "#2e241f");
        seg(53, 15, 55, 28, "#2e241f");

        // Crisp V-neck lapels bevel highlight
        seg(25, 11, 34, 32, "#c2a896");
        seg(43, 11, 34, 32, "#4a3b33");
        // Front center placket seam line
        seg(34, 32, 34, 53, "#362a24");
        seg(35, 32, 35, 53, "#a88f7d");

        // Lower tailored welt hip pockets (both sides)
        seg(16, 46, 28, 48, "#332722");
        seg(16, 47, 28, 49, "#ad9482");
        seg(40, 48, 52, 46, "#332722");
        seg(40, 49, 52, 47, "#ad9482");

        // Left chest pocket welt (where the gold watch chain attaches!)
        seg(39, 30, 50, 29, "#2e221e");
        seg(39, 31, 50, 30, "#c2a896");
        // Subtle tiny cream silk pocket-square sliver peeking slightly out
        poly([[42, 29], [45, 26], [48, 28]], "#ebe3d5");
      }, K);

      // 5 glossy dark-horn waistcoat buttons down center placket
      for (const by of [34, 38.5, 43, 47.5, 51.5]) {
        part(() => {
          ell(34, by, 1.5, 1.5, HORN);
          px(33.5, by - 0.5, "#d6c0b0");
        }, "#1c1311");
      }

      // Iconic slender golden pocket-watch Albert chain draping from center button across chest pocket!
      const sweep = ((f - 6 + 48) % 48) / 28;
      part(() => {
        const steps = 20;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          // Graceful sagging catenary curve from (34, 34) -> (48, 30)
          const cx = u * u * 34 + 2 * u * t * 42 + t * t * 48.5;
          const cy = u * u * 34 + 2 * u * t * 40 + t * t * 30.5;
          const bright = sweep >= 0 && sweep <= 1 && Math.abs(t - sweep) < 0.14;
          ell(cx, cy, bright ? 1.25 : 0.95, bright ? 1.25 : 0.95, bright ? W : (i % 2 ? GOLD[2] : GOLD[3]));
          if (bright) glint(cx, cy, W);
        }
        // Small swinging gold drop fob hanging from center button!
        const fobSway = Math.sin(ph) * 0.8;
        cap(34, 34.5, 34 + fobSway, 38.5, 0.7, 0.7, GOLD);
        ell(34 + fobSway, 39.5, 1.6, 1.6, GOLD);
      }, "#4f320a");

      // Gentleman golden glints on chain & button
      const t1 = (f - 10 + 48) % 48;
      if (t1 < 8) star(48, 30, [0, 1, 2, 1, 1, 0, 0, 0][t1], "#fff09c");
      const t2 = (f - 32 + 48) % 48;
      if (t2 < 8) star(40, 36, [0, 1, 2, 1, 0, 0, 0, 0][t2], "#fff5b8");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return newsboy_tweed_vest_16bit;
},
function(){
const origami_fox_familiar_16bit = (() => {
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
      const col = k === r ? c || "#ff9e8f" : W;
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

  const PAPER_L = "#ffffff";
  const PAPER_M = "#e4ebf5";
  const PAPER_S = "#b8c4d9";
  const PAPER_D = "#8c9cb8";
  const RED = ["#8a1523", "#c42930", "#eb4c42", "#ff7a6b"];
  const GOLD = "#ffd65c";

  function scene(f, ph) {
    // Graceful midair hover + playful ear twitch + swinging origami tail!
    const floatY = Math.sin(ph) * 2.2;
    const earTwitchL = (f >= 8 && f <= 13) ? ((f % 2 === 0) ? -2.2 : 1.0) : 0;
    const earTwitchR = (f >= 30 && f <= 35) ? ((f % 2 === 0) ? 2.2 : -1.0) : 0;
    const tailWag = Math.sin(ph * 2) * 3.8;

    off(0, floatY, () => {
      // 1. Sharp angular folded origami kitsune tail swinging behind body
      part(() => {
        const tx = 54 + tailWag;
        const ty = 28 - Math.abs(tailWag) * 0.4;
        // Main tail diamond planes
        poly([[34, 48], [46, 36], [tx, ty], [45, 49]], PAPER_M);
        poly([[34, 48], [46, 36], [tx - 3, ty + 4]], PAPER_L);
        poly([[34, 48], [45, 49], [tx, ty]], PAPER_S);
        // Vermilion shrine-red tail tip fold!
        poly([[47, 36], [tx, ty], [50, 40]], RED[2]);
        poly([[50, 40], [tx, ty], [48, 34]], RED[1]);
        // Thin crease line + gold edge tick
        seg(34, 48, tx, ty, "#7d8eab");
        px(tx - 1, ty + 1, GOLD);
      }, K);

      // 2. Faceted geometric origami torso & tucked triangular front paws
      part(() => {
        // Left sunlit triangular flank
        poly([[27, 31], [17, 46], [28, 55], [31, 41]], PAPER_L);
        // Central chest diamond facet
        poly([[27, 31], [31, 41], [28, 55], [36, 48]], PAPER_M);
        // Right shaded side fold
        poly([[27, 31], [36, 48], [42, 46], [35, 33]], PAPER_S);
        // Crisp underside tuck
        poly([[17, 46], [28, 55], [22, 53]], PAPER_D);
        // Vermilion shrine ribbon scarf fold across neck!
        poly([[21, 32], [35, 32], [33, 37], [22, 36]], RED[2]);
        poly([[28, 34], [35, 32], [33, 37]], RED[1]);
        // Tiny golden bell diamond at center collar
        poly([[26, 35], [28, 33], [30, 35], [28, 38]], GOLD);
        // Subtle crisp paper crease lines
        seg(27, 31, 28, 55, "#8797b3");
        seg(17, 46, 31, 41, "#a2b0c7");
      }, K);

      // 3. Sharp pointed tall origami fox ears (with lively independent twitch!)
      part(() => {
        // Left ear
        const lx = 17 + earTwitchL * 0.8, ly = 11 + Math.abs(earTwitchL) * 0.4;
        poly([[17, 24], [lx, ly], [25, 20]], PAPER_L);
        poly([[lx, ly], [25, 20], [21, 23]], RED[2]);
        seg(19, 22, lx, ly + 2, RED[1]);
        // Right ear
        const rx = 38 + earTwitchR * 0.8, ry = 11 + Math.abs(earTwitchR) * 0.4;
        poly([[30, 20], [rx, ry], [39, 25]], PAPER_M);
        poly([[rx, ry], [30, 20], [34, 23]], RED[1]);
        seg(33, 21, rx, ry + 2, RED[2]);
      }, K);

      // 4. Diamond-folded kitsune head with bold crimson kumadori markings!
      part(() => {
        // Upper sunlit brow triangle
        poly([[13, 26], [28, 17], [42, 26], [28, 29]], PAPER_L);
        // Left crisp cheek plane
        poly([[13, 26], [28, 29], [28, 36], [19, 32]], PAPER_M);
        // Right shaded cheek plane
        poly([[42, 26], [28, 29], [28, 36], [37, 32]], PAPER_S);
        // Sharp paper fold ridge lines
        seg(28, 17, 28, 36, "#9aa8bf");
        seg(13, 26, 42, 26, "#bac6da");

        // Bold vermilion kumadori eye-markings framing both slanted eyes!
        seg(16, 25, 23, 27, RED[2]);
        seg(18, 27, 22, 28, RED[1]);
        seg(39, 25, 32, 27, RED[2]);
        seg(37, 27, 33, 28, RED[1]);
        // Tiny crimson diamond forehead mark (神紋)
        px(28, 21, RED[2]); px(27, 22, RED[1]); px(29, 22, RED[1]); px(28, 23, RED[2]);

        // Expressive sharp slanted fox eyes + crisp tiny black snout nose!
        seg(20, 26, 23, 27, "#1e121a"); px(21, 26, W);
        seg(35, 26, 32, 27, "#1e121a"); px(34, 26, W);
        // Little pointed origami nose
        px(27, 33, "#2b1620"); px(28, 33, "#2b1620"); px(28, 34, "#2b1620");
      }, K);
    });

    // Subtle floating mystical paper/spirit motes beside the hovering shikigami
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(14, 38 - floatY * 0.4, [0, 1, 2, 1, 1, 0, 0, 0, 0, 0][t1], "#ff8f7d");
    const t2 = (f - 26 + 48) % 48;
    if (t2 < 10) star(51, 20 + floatY * 0.3, [0, 1, 2, 1, 1, 0, 0, 0, 0, 0][t2], GOLD);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return origami_fox_familiar_16bit;
},
function(){
const wooden_ratchet_noisemaker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#29160d", W = "#ffffff";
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

  const HANDLE = ["#4a220e", "#783c1a", "#ad602a", "#db8f48", "#f7c47a"];
  const FRAME_WOOD = ["#5c2c12", "#8f4a20", "#c47438", "#e8a45c", "#ffd694"];
  const COG = ["#3f1e0e", "#6e3819", "#9c572a", "#c98142"];
  const REED = ["#8c4b1a", "#cc823d", "#f5be6c", "#fff0ad"];
  const BRASS = ["#8c5b14", "#d99d2b", "#ffe366"];

  function scene(f) {
    const cx = 34, cy = 28;
    // Two brisk full revolutions per 48 frames (24f/rev)
    const ang = (f / 24) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    const rotPt = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // 1. Turned wooden grip handle extending down cleanly from central axle
    part(() => {
      cap(cx, cy, cx, 57, 2.8, 3.8, HANDLE);
      // Grip collar grooves & rounded pommel knob
      ell(cx, 44, 4.2, 1.9, HANDLE);
      ell(cx, 57, 4.6, 3.4, HANDLE);
      seg(cx - 1.5, 45, cx - 1.5, 56, "#f7c986");
      px(cx - 1.8, 56, "#ffe8b8");
    }, K);

    // 2. Stationary toothed wooden ratchet cogwheel at axle center (cx, cy)
    part(() => {
      const teeth = 10;
      const pts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const a = i * Math.PI / teeth;
        const r = i % 2 === 0 ? 8.2 : 5.4;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(pts, COG);
      ell(cx, cy, 4.6, 4.6, HANDLE);
    }, K);

    // 3. Revolving bent-wood clapper frame box orbiting around the cogwheel!
    const f0 = rotPt(-12, -16);
    const f1 = rotPt(12, -16);
    const f2 = rotPt(12, 12);
    const f3 = rotPt(-12, 12);

    // Subtle motion smear arc behind spinning end bar
    part(() => {
      const prevA = ang - 0.35;
      const p0 = [cx - 12 * Math.cos(prevA) + 16 * Math.sin(prevA), cy - 12 * Math.sin(prevA) - 16 * Math.cos(prevA)];
      const p1 = [cx + 12 * Math.cos(prevA) + 16 * Math.sin(prevA), cy + 12 * Math.sin(prevA) - 16 * Math.cos(prevA)];
      cap(p0[0], p0[1], p1[0], p1[1], 1.2, 1.2, "#ffd98c");
    }, "#8c531b");

    // Wooden clapper frame plates
    part(() => {
      // Back crossbar holding the elastic wooden reed tongue
      cap(f0[0], f0[1], f1[0], f1[1], 3.2, 3.2, FRAME_WOOD);
      // Left & right thin side paddles spinning out in an open box frame
      cap(f0[0], f0[1], f3[0], f3[1], 2.2, 2.2, FRAME_WOOD);
      cap(f1[0], f1[1], f2[0], f2[1], 2.2, 2.2, FRAME_WOOD);
      // Lower wooden collar cap hugging axle
      cap(f3[0], f3[1], f2[0], f2[1], 2.2, 2.2, FRAME_WOOD);
      // Wood grain highlight ticks
      seg(f0[0] + (f1[0] - f0[0]) * 0.2, f0[1] + (f1[1] - f0[1]) * 0.2, f0[0] + (f1[0] - f0[0]) * 0.8, f0[1] + (f1[1] - f0[1]) * 0.8, "#ffe3a8");
      // Brass corner pins fastening the wooden frame
      for (const p of [f0, f1, f2, f3]) {
        ell(p[0], p[1], 1.4, 1.4, BRASS);
      }
    }, K);

    // 4. Flexible elastic wooden tongue blade snapping rapidly across cog teeth!
    const snap = (f % 4 < 2) ? 0.8 : -1.0;
    const tBase = rotPt(0, -14.5);
    const tTip = rotPt(snap * 2.2, -6.2);
    part(() => {
      cap(tBase[0], tBase[1], tTip[0], tTip[1], 2.0, 1.2, REED);
      px(tTip[0], tTip[1], W);
    }, K);

    // Center brass spindle pin capping axle
    part(() => {
      ell(cx, cy, 2.6, 2.6, BRASS);
      px(cx - 0.8, cy - 0.8, W);
    }, "#42270a");

    // 5. Crisp snappy "clack-clack" acoustic spark rays popping every tooth strike!
    const click = f % 6;
    if (click < 3) {
      const rayL = 4 + click * 2.2;
      const sx = tTip[0], sy = tTip[1];
      const d1 = ang - Math.PI * 0.5;
      for (const offA of [-0.55, 0, 0.55]) {
        const ra = d1 + offA;
        const rx = sx + Math.cos(ra) * (9 + rayL);
        const ry = sy + Math.sin(ra) * (9 + rayL);
        const ix = sx + Math.cos(ra) * 9;
        const iy = sy + Math.sin(ra) * 9;
        if (rx > 4 && rx < S - 4 && ry > 4 && ry < S - 4) {
          glint(ix, iy, "#fff4b8");
          glint((ix + rx) * 0.5, (iy + ry) * 0.5, click === 0 ? W : "#ffd24d");
          glint(rx, ry, "#ffae36");
        }
      }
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
return wooden_ratchet_noisemaker_16bit;
},
function(){
const japanese_serow_fluff_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#201e2b", W = "#ffffff";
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
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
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

  const FUR_DARK = ["#363a47", "#535869", "#747a8c", "#979eb0"];
  const FUR = ["#5c6273", "#838a9c", "#adb3c2", "#d4d9e3", "#eff2f7"];
  const FLUFF = ["#a3a8b5", "#c8cdd9", "#e6e9f0", "#fafbfd"];
  const HORN = ["#13141f", "#272a3d", "#484e69", "#77809e"];
  const SNOUT = ["#262433", "#403c4d", "#635e70"];

  function scene(f, ph) {
    const breath = Math.sin(ph) * 0.9;
    const earTwitchL = (f >= 7 && f <= 13) ? -0.25 : 0;
    const earTwitchR = (f >= 27 && f <= 33) ? 0.25 : 0;
    const blink = (f >= 38 && f <= 41);
    const wind1 = Math.sin(ph * 2) * 1.6;
    const wind2 = Math.sin(ph * 2 - 0.8) * 2.1;

    // 1. Sturdy dark mountain lower body & thick shaggy grey-white mantle!
    off(0, breath * 0.4, () => {
      part(() => {
        // Thick compact broad shoulder coat
        ell(35, 45, 16.5, 13.0, FUR);
        ell(42, 47, 10.5, 10.0, FUR_DARK);
        // Fluffy chest tufts swaying gently
        for (const [tx, ty, w] of [[24, 52, wind1], [31, 55, wind2], [39, 55, wind1 * 0.8], [46, 53, wind2 * 0.6]]) {
          ell(tx + w * 0.5, ty, 5.2, 4.2, FLUFF);
        }
        // Subtle darker wool leg shadow stumps at base
        ell(24, 58, 4.0, 2.5, "#363a47");
        ell(45, 58, 4.0, 2.5, "#363a47");
        // Layered shaggy shoulder fur ridges
        seg(26, 40, 32, 46, "#7b8191");
        seg(38, 39, 44, 46, "#676d7d");
        seg(44, 43, 49, 49, "#4f5463");
      }, K);
    });

    // 2. Small sleek obsidian-black slightly curved twin horns!
    off(0, breath * 0.7, () => {
      part(() => {
        // Far horn (left)
        cap(25, 22, 23, 12, 2.4, 1.0, HORN);
        cap(23, 12, 26, 9, 1.0, 0.7, HORN);
        // Near horn (right)
        cap(35, 21, 38, 11, 2.6, 1.1, HORN);
        cap(38, 11, 42, 9, 1.1, 0.7, HORN);
        // Subtle growth rings & specular highlight on horns
        px(36, 16, "#8d96b3"); px(38, 13, "#a8b1cc");
        px(24, 17, "#6c7591");
      }, K);

      // 3. Long expressive fluffy ears (independent twitch animation!)
      part(() => {
        // Left ear extending left-upward
        const la = -0.58 + earTwitchL;
        ell(18, 22, 8.2, 3.8, FUR, la);
        ell(18.5, 22.5, 5.2, 1.9, "#c9a5ad", la);
        // Right ear extending right-upward
        const ra = 0.55 + earTwitchR;
        ell(44, 22, 8.4, 3.9, FUR, ra);
        ell(43.5, 22.5, 5.3, 1.9, "#c9a5ad", ra);
      }, K);

      // 4. Serene fluffy Japanese Serow head, thick woolly cheeks & crown tuft!
      part(() => {
        // Rounded fluffy forehead wool tuft
        ell(30, 21, 8.2, 5.6, FLUFF);
        // Main head silhouette
        ell(31, 30, 12.2, 10.6, FUR);
        // Fluffy wide side-cheek whiskers!
        ell(19.5, 34 + wind1 * 0.1, 5.8, 4.6, FLUFF, -0.35);
        ell(42.5, 34 + wind1 * 0.1, 5.8, 4.6, FLUFF, 0.35);
        // Forehead dark-slate stripe badge typical of Japanese serow
        ell(30.5, 24.5, 5.2, 3.5, "#6b7082");
        ell(30.5, 24.5, 3.0, 2.2, "#4f5463");
        // Crown white puff
        px(28, 17, W); px(30, 16, W); px(32, 17, W);
      }, K);

      // 5. Lush cascading long chin beard / jaw fluff swaying in the breeze!
      part(() => {
        const b1x = 23 + wind1 * 0.9, b2x = 30 + wind2 * 1.1, b3x = 37 + wind1 * 0.8;
        ell(b1x, 42, 4.6, 5.5, FLUFF, -0.15 + wind1 * 0.04);
        ell(b2x, 45, 5.6, 6.8, FLUFF, wind2 * 0.05);
        ell(b3x, 42, 4.6, 5.5, FLUFF, 0.15 + wind1 * 0.04);
        // Soft sunlit beard tips
        seg(b2x - 1, 41, b2x - 1, 48, W);
        seg(b1x - 1, 39, b1x - 1, 44, W);
        seg(b3x + 1, 39, b3x + 1, 44, "#e6e9f0");
      }, K);

      // 6. Cute dark slate-brown muzzle nose & gentle sweet round dark eyes!
      part(() => {
        ell(29, 36.5, 5.6, 4.0, SNOUT);
        // Soft little nostrils & serene gentle smile line
        px(26.5, 36, "#161421"); px(31.5, 36, "#161421");
        seg(27.5, 38.5, 30.5, 38.5, "#1a1726");
        px(28, 35, "#878196");
      }, K);

      // Gentle soulful dark eyes (blinking peacefully around f=38..41)
      if (blink) {
        seg(21, 30, 25, 30, K);
        seg(34, 30, 38, 30, K);
      } else {
        ell(23, 29.5, 2.5, 2.8, "#161521");
        px(22, 28.5, W); px(23.8, 30.8, "#a8b4cc");
        ell(36, 29.5, 2.5, 2.8, "#161521");
        px(35, 28.5, W); px(36.8, 30.8, "#a8b4cc");
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return japanese_serow_fluff_16bit;
},
function(){
const bookmark_folder_tree_ui_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141e38", W = "#ffffff";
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
      const l = -0.4 * u - 0.5 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.4) / 1.4 * r.length));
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
  function starSpark(x, y, r, c) {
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

  const FOLDER_BACK = ["#143a75", "#205ca8", "#3b87e0"];
  const FOLDER = ["#18468c", "#246bc2", "#3e96f0", "#7ac6ff"];
  const BRANCH = ["#2d4e7d", "#4f7ab5", "#86b4ed", "#cce4ff"];
  const CARD = ["#9cb4d1", "#d4e3f5", "#f2f7ff"];
  const STAR_DIM = ["#99620d", "#cf8e1b", "#f0b835", "#ffd966"];
  const STAR_LIT = ["#c7800c", "#f5b822", "#ffe352", "#fff8b8", "#ffffff"];

  function drawStarShape(cx, cy, outerR, lit, bounce) {
    const rOut = outerR + (lit ? bounce : 0);
    const rIn = rOut * 0.46;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    part(() => {
      poly(pts, lit ? STAR_LIT : STAR_DIM);
      if (lit) ell(cx, cy, 2.2, 2.2, "#fffce0");
      px(cx - 1, cy - 1.5, W);
    }, lit ? "#7a4906" : "#4f320a");
  }

  function scene(f) {
    // Sequential pop-up illumination timing:
    // 0..10: pulse travels to top star -> 10..20: top star bright!
    // 16..26: pulse travels to bottom star -> 26..36: bottom star bright!
    // 36..44: both glow harmoniously!
    const topLit = (f >= 10 && f <= 24) || (f >= 34 && f <= 44);
    const botLit = (f >= 24 && f <= 44);
    const topPop = (f >= 10 && f <= 14) ? [0.8, 1.4, 1.2, 0.7, 0.2][f - 10] : (f >= 34 && f <= 38 ? 0.6 : 0);
    const botPop = (f >= 24 && f <= 28) ? [0.8, 1.4, 1.2, 0.7, 0.2][f - 24] : (f >= 34 && f <= 38 ? 0.6 : 0);

    // 1. Clean rounded branching tree connector lines (blue folder -> two star bookmarks)
    part(() => {
      // Main vertical trunk dropping from folder bottom-left
      cap(19, 29, 19, 51, 2.2, 2.2, BRANCH);
      // Upper branch arm extending right
      cap(19, 34, 38, 34, 2.1, 2.1, BRANCH);
      // Lower branch arm extending right
      cap(19, 51, 38, 51, 2.1, 2.1, BRANCH);
      // Crisp bevel center joints
      ell(19, 34, 2.2, 2.2, "#a3ccfa");
      ell(19, 51, 2.2, 2.2, "#a3ccfa");
    }, K);

    // Animated bright energy signal dot zipping along each branch before lighting!
    if (f >= 2 && f <= 10) {
      const u = (f - 2) / 8;
      const sx = u < 0.35 ? 19 : 19 + ((u - 0.35) / 0.65) * 19;
      const sy = u < 0.35 ? 29 + (u / 0.35) * 5 : 34;
      glint(sx, sy, W); glint(sx - 1, sy, "#78f0ff");
    }
    if (f >= 16 && f <= 24) {
      const u = (f - 16) / 8;
      const sx = u < 0.5 ? 19 : 19 + ((u - 0.5) / 0.5) * 19;
      const sy = u < 0.5 ? 29 + (u / 0.5) * 22 : 51;
      glint(sx, sy, W); glint(sx, sy - 1, "#78f0ff");
    }

    // 2. Crisp little rounded UI bookmark-pill slots at both branch ends!
    for (const [ry, lit] of [[34, topLit], [51, botLit]]) {
      part(() => {
        cap(35, ry, 51, ry, 6.2, 6.2, lit ? "#ebf4ff" : CARD);
        // Subtle tiny horizontal bookmark label lines on left of pill? Keep clean & spacious around star!
        seg(33, ry - 4.5, 52, ry - 4.5, W);
        if (lit) seg(33, ry + 4.5, 52, ry + 4.5, "#ffe485");
      }, lit ? "#2b62a8" : "#40618c");
      // Tiny checkmark / dot on left side of card pill
      ell(35.5, ry, 1.8, 1.8, lit ? "#37d982" : "#7fa0c7");
    }

    // 3. Bright golden-yellow star bookmarks at both branch tips!
    drawStarShape(47.5, 34, 6.8, topLit, topPop);
    drawStarShape(47.5, 51, 6.8, botLit, botPop);

    // Popping completion sparkles orbiting newly illuminated stars!
    if (f >= 10 && f <= 16) {
      starSpark(56, 28, [0, 1, 2, 1, 1, 0, 0][f - 10], "#fff09c");
    }
    if (f >= 24 && f <= 30) {
      starSpark(56, 45, [0, 1, 2, 1, 1, 0, 0][f - 24], "#fff09c");
    }
    if (f >= 36 && f <= 42) {
      starSpark(35, 13, [0, 1, 2, 1, 1, 0, 0][f - 36], "#8cf5c0");
    }

    // 4. Tactile sapphire-blue parent folder icon at top-left!
    part(() => {
      // Folder back panel with rounded tab
      poly([[11, 11], [21, 11], [24, 15], [35, 15], [35, 29], [11, 29]], FOLDER_BACK);
      // Tiny peeking cream bookmark slip inside folder
      poly([[15, 14], [32, 14], [32, 19], [15, 19]], W);
      seg(17, 16, 29, 16, "#9cc2eb");
      // Glossy bright blue front folder flap
      poly([[10, 17], [36, 17], [35, 30], [11, 30]], FOLDER);
      // Top bevel highlight & bottom shadow edge
      seg(12, 18, 34, 18, "#9cd4ff");
      seg(12, 29, 34, 29, "#143a75");
      // Cute subtle folder-index dot
      px(14, 21, "#d9eeff"); px(15, 21, "#d9eeff");
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bookmark_folder_tree_ui_16bit;
},
function(){
const bamboo_root_bank_step_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#201518", W = "#ffffff";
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
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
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
      const l = (-0.5 * ex - 0.85 * ey) / (w || 1);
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  const DIRT = ["#4d2318", "#6f3520", "#994c2e", "#bc683e", "#d68556"];
  const TOP = ["#3a5a26", "#508030", "#76aa3e", "#9fcf5a"];
  const ROOT = ["#1e4541", "#2e6d64", "#499684", "#72bfa4", "#a8e0c4"];
  const SASA = ["#244c26", "#397a36", "#5ea844", "#8fd05e"];
  const LEAF = ["#8c2e16", "#c44e20", "#e87e30", "#f8b454"];
  const STONE = ["#4d464a", "#71676d", "#9a8f94"];

  function drawRoot(pts, r0, r1) {
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, ROOT);
      }
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i], prev = pts[i - 1], next = pts[i + 1];
        const dx = next[0] - prev[0], dy = next[1] - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const w = r0 + (r1 - r0) * (i / (pts.length - 1)) + 0.4;
        seg(p[0] - nx * w, p[1] - ny * w, p[0] + nx * w, p[1] + ny * w, "#1b3a36");
        seg(p[0] - nx * (w - 0.5) - dx / len, p[1] - ny * (w - 0.5) - dy / len, p[0] + nx * (w - 0.5) - dx / len, p[1] + ny * (w - 0.5) - dy / len, "#b8e8cf");
      }
    }, "#162926");
  }

  function fallenLeaf(x, y, ang, flip) {
    part(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pts = [
        [x - 4 * ca, y - 4 * sa],
        [x - ca - 2 * sa * flip, y - sa + 2 * ca * flip],
        [x + 4 * ca, y + 4 * sa],
        [x + ca + 2 * sa * flip, y + sa - 2 * ca * flip]
      ];
      poly(pts, LEAF);
      seg(x - 3 * ca, y - 3 * sa, x + 3 * ca, y + 3 * sa, "#752212");
      px(x - ca, y - sa - 0.5, "#ffd278");
    }, "#421810");
  }

  function sasaBlade(bx, by, tx, ty, w, flip) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * flip, ny = dx / len * flip;
    const m1x = bx + dx * 0.35 + nx * w, m1y = by + dy * 0.35 + ny * w;
    const m2x = bx + dx * 0.65 - nx * (w * 0.65), m2y = by + dy * 0.65 - ny * (w * 0.65);
    const m3x = bx + dx * 0.35 - nx * (w * 0.45), m3y = by + dy * 0.35 - ny * (w * 0.45);
    part(() => {
      poly([[bx, by], [m1x, m1y], [tx, ty], [m2x, m2y], [m3x, m3y]], SASA);
      seg(bx + dx * 0.1, by + dy * 0.1, tx - dx * 0.12, ty - dy * 0.12, "#a8e674");
      seg(bx, by, bx + dx * 0.7, by + dy * 0.7, "#1e4220");
    }, "#172d18");
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const sway1 = Math.sin(a) * 2.2 + Math.sin(a * 2 + 0.5) * 0.6;
    const sway2 = Math.sin(a - 0.7) * 2.8;
    const sway3 = Math.sin(a + 0.9) * 1.8;

    part(() => {
      poly([[29, 24], [58, 22], [60, 52], [30, 55], [27, 39]], DIRT);
      poly([[9, 41], [35, 39], [36, 56], [10, 58], [7, 50]], DIRT);
      for (let i = 0; i < 42; i++) {
        const sx = 12 + (i * 13) % 45;
        const sy = sx > 31 ? 28 + (i * 7) % 24 : 44 + (i * 5) % 11;
        if (sy < 55) px(sx, sy, i % 3 === 0 ? "#4d2318" : i % 3 === 1 ? "#be6c40" : "#803e24");
      }
      seg(32, 36, 56, 34, "#5c291b");
      seg(34, 44, 57, 42, "#522418");
      seg(12, 49, 31, 48, "#582719");
      seg(14, 54, 34, 53, "#492014");
    });

    part(() => {
      poly([[28, 22], [58, 20], [59, 26], [49, 28], [39, 27], [29, 28]], TOP);
      poly([[7, 39], [34, 37], [36, 43], [24, 44], [14, 45], [8, 43]], TOP);
      for (let x = 30; x <= 57; x += 4) px(x, 22 + (x % 3), "#b9e872");
      for (let x = 10; x <= 33; x += 4) px(x, 39 + (x % 2), "#b9e872");
    }, "#1f3318");

    part(() => ell(48, 47, 3.2, 2.2, STONE), "#2d252b");
    part(() => ell(20, 52, 2.6, 1.8, STONE), "#2d252b");
    part(() => ell(38, 49, 2.1, 1.4, STONE), "#2d252b");

    drawRoot([[56, 26], [48, 27], [40, 29], [34, 36], [28, 44], [24, 53]], 2.6, 1.3);
    drawRoot([[57, 35], [50, 36], [42, 40], [36, 48], [33, 55]], 2.2, 1.1);
    drawRoot([[30, 30], [22, 39], [16, 45], [13, 54]], 2.4, 1.2);
    drawRoot([[45, 29], [46, 37], [43, 44]], 1.7, 0.9);
    drawRoot([[25, 41], [19, 43], [11, 47]], 1.8, 1.0);

    fallenLeaf(45, 24, -0.35, 1);
    fallenLeaf(52, 26, 0.55, -1);
    fallenLeaf(15, 41, 0.25, 1);
    fallenLeaf(26, 42, -0.5, -1);
    fallenLeaf(41, 51, 0.4, 1);

    const driftT = f / 48;
    const lx = 48 - Math.sin(driftT * Math.PI * 2) * 14 + (driftT < 0.5 ? -driftT * 10 : -(1 - driftT) * 10);
    const ly = 33 + Math.sin(driftT * Math.PI * 4) * 3.5;
    if (f >= 6 && f <= 34) {
      const k = (f - 6) / 28;
      const fx = 50 - k * 24 + Math.sin(k * Math.PI * 3) * 3;
      const fy = 20 + k * 26 + Math.sin(k * Math.PI * 4) * 2;
      fallenLeaf(fx, fy, k * 3.8, Math.cos(k * Math.PI * 2) > 0 ? 1 : -1);
    }

    part(() => {
      seg(34, 24, 34 + sway1 * 0.4, 14, "#1e4220");
      seg(35, 24, 35 + sway1 * 0.4, 15, "#397a36");
      seg(15, 40, 14 + sway3 * 0.4, 30, "#1e4220");
    }, "#172d18");

    sasaBlade(34, 18, 22 + sway1, 12 + sway1 * 0.25, 3.3, 1);
    sasaBlade(35, 16, 48 + sway2, 11 - sway2 * 0.2, 3.2, -1);
    sasaBlade(34, 15, 36 + sway1 * 0.8, 7 + Math.abs(sway1) * 0.2, 2.8, 1);

    sasaBlade(14, 34, 5 + sway3 * 0.7, 29 + sway3 * 0.2, 2.8, 1);
    sasaBlade(15, 32, 23 + sway3, 27 - sway3 * 0.15, 2.7, -1);

    if (f % 24 < 6) {
      const t = f % 24;
      if (t === 2 || t === 3) {
        glint(37, 13, W);
        glint(36, 13, "#d8f8a8");
        glint(38, 13, "#d8f8a8");
        glint(37, 12, "#d8f8a8");
        glint(37, 14, "#d8f8a8");
      }
    }
    void lx; void ly;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_root_bank_step_16bit;
},
function(){
const shell_game_three_cups_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241422", W = "#ffffff";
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
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.48 * u - 0.52 * v + 0.72 * Math.sqrt(1 - d);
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
      const t = (x - a) / (c - a || 1);
      return tone(r, Math.floor(Math.sin(Math.min(1, Math.max(0, 1 - t * 0.85)) * Math.PI * 0.55) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  const CUP = ["#6e0e1e", "#9e1828", "#cf2a34", "#f05046", "#ff8e72"];
  const GOLD = ["#7a4808", "#b87410", "#e6a822", "#ffd850", "#fff4a8"];
  const BALL = ["#8c4e08", "#cc8210", "#f4bc28", "#ffe668", "#fffac0"];
  const SHD = "#3c233a";

  function drawCup(cx, cy, lift, showRimInside) {
    const bx = Math.round(cx), by = Math.round(cy - lift);
    part(() => {
      if (showRimInside) {
        ell(bx, by, 7.6, 2.3, "#3b0a14");
      }
      poly([[bx - 5.2, by - 19], [bx + 5.2, by - 19], [bx + 7.6, by], [bx - 7.6, by]], CUP);
      ell(bx, by - 19, 5.2, 1.9, ["#9e1828", "#cf2a34", "#f05046"]);
      ell(bx, by, 7.6, 2.2, ["#6e0e1e", "#9e1828", "#cf2a34", "#f05046"]);
      for (let i = -5; i <= 5; i++) {
        const y0 = by - 5;
        px(bx + i, y0, i < -1 ? "#fff0a0" : i < 2 ? "#f8c83c" : "#b87410");
        px(bx + i, y0 + 1, i < 1 ? "#d6941c" : "#7a4808");
      }
      for (let i = -4; i <= 4; i++) {
        px(bx + i, by - 16, i < -1 ? "#ffea90" : i < 2 ? "#e6a822" : "#965a0c");
      }
      seg(bx - 3.6, by - 16, bx - 5.1, by - 3, "#ff9e82");
      seg(bx - 2.6, by - 16, bx - 4.0, by - 6, "#ffe4cc");
      ell(bx, by - 19.5, 4.2, 1.2, GOLD);
      px(bx - 2, by - 20, "#fff8c8");
    }, K);
  }

  function drawBall(bx, by) {
    part(() => {
      ell(bx, by, 4.2, 4.0, BALL);
      px(bx - 1.5, by - 1.5, W);
      px(bx - 0.5, by - 1.5, "#fff8c0");
      px(bx + 2, by + 1.5, "#c47c10");
    }, "#4e2806");
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function scene(f) {
    const slotX = [16, 34, 52];
    const baseY = 47;
    const cups = [
      { id: 0, x: slotX[0], y: baseY, z: 0, lift: 0 },
      { id: 1, x: slotX[1], y: baseY, z: 1, lift: 0 },
      { id: 2, x: slotX[2], y: baseY, z: 2, lift: 0 }
    ];
    let ballX = slotX[1], ballY = baseY - 3, ballVisible = false;

    function swap(i, j, t, arch) {
      const e = ease(t);
      const ax = cups[i].x, bx = cups[j].x;
      cups[i].x = ax + (bx - ax) * e;
      cups[j].x = bx + (ax - bx) * e;
      cups[i].y = baseY + Math.sin(t * Math.PI) * arch;
      cups[j].y = baseY - Math.sin(t * Math.PI) * (arch * 0.65);
      cups[i].z = 10;
      cups[j].z = 2;
    }

    if (f < 8) {
      const lift = f < 5 ? 9.5 : 9.5 * (1 - ease((f - 5) / 3));
      cups[1].lift = lift;
      ballVisible = lift > 2;
    } else if (f < 16) {
      const t = (f - 8) / 8;
      cups[0].x = slotX[0]; cups[1].x = slotX[1]; cups[2].x = slotX[2];
      swap(1, 0, t, 6);
      ballX = cups[1].x;
    } else if (f < 24) {
      const t = (f - 16) / 8;
      cups[1].x = slotX[0]; cups[0].x = slotX[1]; cups[2].x = slotX[2];
      swap(1, 2, t, -6);
      ballX = cups[1].x;
    } else if (f < 32) {
      const t = (f - 24) / 8;
      cups[2].x = slotX[0]; cups[0].x = slotX[1]; cups[1].x = slotX[2];
      swap(1, 0, t, 6);
      ballX = cups[1].x;
    } else if (f < 40) {
      const t = (f - 32) / 8;
      cups[2].x = slotX[0]; cups[1].x = slotX[1]; cups[0].x = slotX[2];
      swap(2, 0, t, 7);
      cups[1].z = 5;
      ballX = slotX[1];
    } else {
      const t = (f - 40) / 8;
      cups[1].lift = ease(t) * 9.5;
      ballVisible = cups[1].lift > 2;
      ballX = slotX[1];
    }

    for (const c of cups) {
      const sh = Math.max(4, 8 - c.lift * 0.2);
      ell(c.x, c.y + 1.5, sh, 2.5, SHD);
    }

    const drawOrder = cups.slice().sort((a, b) => a.y - b.y || a.z - b.z);
    let ballDrawn = false;
    for (const c of drawOrder) {
      if (ballVisible && !ballDrawn && c.id === 1) {
        drawBall(ballX, ballY);
        ballDrawn = true;
      }
      drawCup(c.x, c.y, c.lift, c.lift > 2);
    }
    if (ballVisible && !ballDrawn) drawBall(ballX, ballY);

    if (ballVisible && (f < 5 || f >= 44)) {
      const st = f < 5 ? f % 5 : (f - 44);
      star(39, baseY - 6, [0, 1, 2, 1, 0][st % 5], "#ffe66d");
    }
    if (f >= 10 && f <= 13) star(25, 22, f === 11 ? 2 : 1, "#ffd0d8");
    if (f >= 20 && f <= 23) star(42, 20, f === 21 ? 2 : 1, "#ffd0d8");
    if (f >= 34 && f <= 37) star(34, 21, f === 35 ? 2 : 1, "#ffe66d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return shell_game_three_cups_16bit;
},
function(){
const wooden_beak_clacker_toy_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#24161a", W = "#ffffff";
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
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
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
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.6 * ex - 0.8 * ey) / (w || 1);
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function rot(px0, py0, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = px0 - cx, dy = py0 - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function drawNote(nx, ny, col, hi) {
    const x = Math.round(nx), y = Math.round(ny);
    const pts = [[0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [3, -5], [4, -4], [4, -3], [5, -3]];
    for (const [dx, dy] of pts) {
      for (const [ox1, oy1] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        glint(x + dx + ox1, y + dy + oy1, K);
      }
    }
    for (const [dx, dy] of pts) glint(x + dx, y + dy, dy < -3 || (dx === 0 && dy === 0) ? hi : col);
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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

  const GRN = ["#1c5a2c", "#2d8a3f", "#4ec056", "#88e674", "#c8f8a8"];
  const WOOD = ["#6e3c1a", "#9c5c2e", "#ca8446", "#eab06e"];
  const BEAK = ["#8a3a0c", "#c66214", "#f09822", "#ffc846", "#fff098"];
  const RED = ["#7a1220", "#b8242e", "#e84844", "#ff846e"];
  const BRASS = ["#6e4810", "#b07c20", "#e8bc48", "#fff0a0"];

  function scene(f) {
    let open = 0.22;
    let tilt = 0;
    let snap = false;
    if (f < 8) {
      open = 0.25 + (f / 8) * 0.42;
      tilt = -0.05 * (f / 8);
    } else if (f < 11) {
      const t = (f - 8) / 3;
      open = 0.67 * (1 - t);
      tilt = 0.08 * t;
      snap = f === 10;
    } else if (f < 16) {
      open = Math.sin((f - 11) / 5 * Math.PI) * 0.14;
      tilt = 0.08 * (1 - (f - 11) / 5);
    } else if (f < 25) {
      const t = (f - 16) / 9;
      open = Math.sin(t * Math.PI) * 0.62;
      tilt = -0.04 * Math.sin(t * Math.PI);
    } else if (f < 30) {
      open = 0;
      snap = f === 25;
      tilt = f === 25 ? 0.09 : 0.03 * (1 - (f - 25) / 5);
    } else if (f < 38) {
      const t = (f - 30) / 8;
      open = Math.sin(t * Math.PI * 0.5) * 0.58;
      tilt = -0.04 * t;
    } else if (f < 41) {
      const t = (f - 38) / 3;
      open = 0.58 * (1 - t);
      snap = f === 40;
      tilt = 0.07 * t;
    } else {
      const t = (f - 41) / 7;
      open = 0.25 * t;
      tilt = 0.05 * (1 - t);
    }

    const hx = 14, hy = 54;
    const pivot = rot(34, 34, hx, hy, tilt);
    const px0 = pivot[0], py0 = pivot[1];

    part(() => {
      const cordBase = rot(12, 56, hx, hy, tilt);
      seg(cordBase[0], cordBase[1], cordBase[0] - 3, cordBase[1] + 2, "#8f1826");
      ell(cordBase[0] - 3, cordBase[1] + 3, 2.3, 2.3, RED);
    }, K);

    part(() => {
      const p1 = rot(13, 55, hx, hy, tilt);
      const p2 = rot(33, 35, hx, hy, tilt);
      cap(p1[0], p1[1], p2[0], p2[1], 3.4, 3.0, GRN);
      ell(p1[0], p1[1], 4.2, 4.2, GRN);
      px(p1[0] - 1, p1[1] - 1, "#d8f8b8");
      const m1 = rot(20, 48, hx, hy, tilt);
      const m2 = rot(25, 43, hx, hy, tilt);
      seg(m1[0], m1[1], m2[0], m2[1], "#c8f8a8");
      const r1 = rot(17, 51, hx, hy, tilt);
      ell(r1[0], r1[1], 3.1, 3.1, WOOD);
    }, K);

    const upperAng = tilt - open * 0.72;
    const lowerAng = tilt + open * 0.68;

    part(() => {
      const b1 = rot(px0 - 1, py0 - 4, px0, py0, upperAng);
      const b2 = rot(px0 + 18, py0 - 5, px0, py0, upperAng);
      const b3 = rot(px0 + 21, py0 - 1, px0, py0, upperAng);
      const b4 = rot(px0 + 2, py0 + 1, px0, py0, upperAng);
      poly([b1, b2, b3, b4], BEAK);
      const g1 = rot(px0 + 3, py0 - 3, px0, py0, upperAng);
      const g2 = rot(px0 + 16, py0 - 3.5, px0, py0, upperAng);
      seg(g1[0], g1[1], g2[0], g2[1], "#fff098");
    }, "#421e08");

    part(() => {
      const b1 = rot(px0 - 1, py0 - 1, px0, py0, lowerAng);
      const b2 = rot(px0 + 20, py0 + 1, px0, py0, lowerAng);
      const b3 = rot(px0 + 16, py0 + 6, px0, py0, lowerAng);
      const b4 = rot(px0 - 1, py0 + 5, px0, py0, lowerAng);
      poly([b1, b2, b3, b4], BEAK);
      const g1 = rot(px0 + 2, py0 + 3.5, px0, py0, lowerAng);
      const g2 = rot(px0 + 14, py0 + 4.5, px0, py0, lowerAng);
      seg(g1[0], g1[1], g2[0], g2[1], "#a0480e");
    }, "#421e08");

    part(() => {
      const c1 = rot(px0 - 8, py0 - 12, hx, hy, tilt);
      const c2 = rot(px0 - 3, py0 - 14, hx, hy, tilt);
      const c3 = rot(px0 + 2, py0 - 11, hx, hy, tilt);
      ell(c1[0], c1[1], 3.1, 3.6, RED);
      ell(c2[0], c2[1], 3.2, 4.2, RED);
      ell(c3[0], c3[1], 2.7, 3.0, RED);
    }, K);

    part(() => {
      ell(px0 - 2, py0 - 3, 9.5, 9.2, GRN);
      ell(px0 - 4, py0 - 1, 3.6, 2.3, "#ff9aa2");
      ell(px0 - 1, py0 - 5, 3.0, 3.2, "#fff8e8");
      ell(px0, py0 - 5, 1.8, 2.0, K);
      px(px0 - 0.5, py0 - 6, W);
      ell(px0 + 1, py0 + 1, 2.8, 2.8, BRASS);
      px(px0, py0, "#fff4b8");
    }, K);

    if (snap) {
      const sx = px0 + 20, sy = py0;
      for (const [dx, dy] of [[4, -3], [6, 0], [4, 4]]) {
        glint(sx + dx, sy + dy, W);
        glint(sx + dx + 1, sy + dy, "#ffe66d");
      }
    }

    const n1 = (f - 10 + 48) % 48;
    if (n1 < 18) {
      const t = n1 / 18;
      drawNote(46 + t * 8, 27 - t * 14, "#5ad8ff", "#d4f8ff");
    }
    const n2 = (f - 25 + 48) % 48;
    if (n2 < 18) {
      const t = n2 / 18;
      drawNote(52 + t * 6, 24 - t * 12, "#ffd24a", "#fff8b8");
    }
    const n3 = (f - 40 + 48) % 48;
    if (n3 < 16) {
      const t = n3 / 16;
      drawNote(48 + t * 7, 29 - t * 15, "#ff7aa8", "#ffd4e4");
    }
    if (f < 8) {
      drawNote(52, 16 - Math.sin(f * 0.4) * 1.5, "#ffd24a", "#fff8b8");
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
return wooden_beak_clacker_toy_16bit;
}
]);

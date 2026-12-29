window.pixelBatch("7421-16bit",[
function(){
const thread_spool_spider_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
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
      const l = (-0.55 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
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

  const WOOD = ["#734222", "#a36132", "#cf884d", "#ebb578", "#fae0b0"];
  const THREAD = ["#7d1420", "#b51f2b", "#e0353b", "#f76359", "#ff9e8a"];
  const LEG = ["#3d2318", "#5e3622", "#875234"];
  const RAINBOW = ["#ff80b5", "#ffe066", "#7ef2c5", "#80cfff", "#d1a3ff"];

  function drawLeg(side, idx, a) {
    const phase = a * 2 + idx * 1.45 + (side > 0 ? Math.PI : 0);
    const lift = Math.sin(phase) * 2.2;
    const spread = Math.cos(phase) * 1.2;
    const by = 21 + idx * 3.8;
    const bx = 34 + side * 11;
    const kx = 34 + side * (18 + (idx === 1 || idx === 2 ? 2.5 : 0.5) + spread * 0.4);
    const ky = by - 5.5 + idx * 1.0 - Math.max(0, lift) * 0.9;
    const fx = 34 + side * (22 + (idx === 1 || idx === 2 ? 3 : 0.5) + spread * 0.8);
    const fy = by + 4.5 + idx * 1.8 - lift;
    part(() => {
      cap(bx, by, kx, ky, 1.5, 1.2, LEG);
      cap(kx, ky, fx, fy, 1.2, 1.0, LEG);
      // Cute rounded light-cream tip toe
      ell(fx, fy, 1.3, 1.2, "#f0d4b0");
    }, "#26140c");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const bob = Math.round(Math.sin(a * 2) * 1.2);
    const silkSway = Math.sin(a) * 2.4;
    const starCol = RAINBOW[Math.floor(f / 9.6) % RAINBOW.length];

    // Dangling silk thread & glowing rainbow star charm below bobbin
    ox = 0; oy = 0;
    const sTopY = 39 + bob;
    const sBotX = 34 + silkSway;
    const sBotY = 55;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const sx = 34 + silkSway * t * t;
      const sy = sTopY + (sBotY - sTopY) * t;
      px(sx, sy, i % 3 === 0 ? "#e8f8ff" : "#b8e0ff");
    }
    // Glowing star charm dangling at thread tip
    part(() => {
      ell(sBotX, sBotY, 3.0, 3.0, ["#e6a800", "#ffd94a", "#fff6b0"]);
      px(sBotX, sBotY - 3, "#fff6b0"); px(sBotX, sBotY + 3, "#ffd94a");
      px(sBotX - 3, sBotY, "#fff6b0"); px(sBotX + 3, sBotY, "#ffd94a");
      px(sBotX, sBotY, W);
    }, "#734600");
    star(sBotX, sBotY, (f % 12) < 6 ? 2 : 1, starCol);

    ox = 0; oy = bob;

    // 8 bouncy jointed legs (4 left, 4 right)
    for (let i = 0; i < 4; i++) {
      drawLeg(-1, i, a);
      drawLeg(1, i, a);
    }

    // Bottom wooden bobbin flange
    part(() => {
      ell(34, 36, 13.5, 4.8, WOOD);
      ell(34, 34, 13.5, 4.4, ["#a36132", "#cf884d", "#ebb578"]);
      seg(24, 38, 44, 38, "#734222");
    }, "#3b2010");

    // Plump bright red thread-wrapped spool torso
    part(() => {
      ell(34, 25, 11.8, 9.8, THREAD);
      rect(23, 17, 22, 16, THREAD[2]);
      // Individual stacked red thread winding ribs with curved shading
      for (let y = 17; y <= 33; y += 3) {
        seg(24, y, 44, y, y % 2 ? "#7d1420" : "#b51f2b");
        seg(25, y + 1, 35, y + 1, "#f76359");
        seg(27, y + 1, 32, y + 1, "#ff9e8a");
        // Right shaded side
        seg(41, y + 1, 44, y + 1, "#7d1420");
      }
      // Subtle iridescent rainbow thread sheen flecks along lower rim
      const rOff = (f % 24);
      const rx = 25 + (rOff % 18);
      px(rx, 31, RAINBOW[Math.floor(f / 6) % RAINBOW.length]);
      px(rx + 1, 32, W);
    }, "#4a0c14");

    // Cute glossy eyes & rosy cheeks right on front thread face
    const blink = f >= 42 && f <= 45;
    if (blink) {
      seg(28, 25, 31, 25, K);
      seg(37, 25, 40, 25, K);
    } else {
      rect(29, 23, 2, 4, K); rect(28, 24, 4, 2, K); px(29, 24, W);
      rect(37, 23, 2, 4, K); rect(36, 24, 4, 2, K); px(37, 24, W);
    }
    // Rosy peach blush dots & cute tiny smile
    px(26, 27, "#ffb3b3"); px(27, 27, "#ff8c94");
    px(41, 27, "#ff8c94"); px(42, 27, "#ffb3b3");
    px(33, 27, "#4a0c14"); px(34, 28, "#4a0c14"); px(35, 27, "#4a0c14");

    // Top wooden bobbin flange with pinhole center
    part(() => {
      ell(34, 17, 13.5, 4.7, ["#734222", "#a36132", "#cf884d"]);
      ell(34, 15, 13.5, 4.6, WOOD);
      // Center bobbin axle hole
      ell(34, 15, 3.8, 1.8, "#3b2010");
      px(34, 15, "#1f1008");
      // Wood grain highlight arc
      seg(23, 13, 31, 12, "#fae0b0");
      seg(38, 17, 45, 16, "#8c5228");
    }, "#3b2010");

    // Small cute sparkle near bobbin top flange
    const tw = (f + 8) % 24;
    if (tw < 6) star(22, 13, [0, 1, 2, 1, 0, 0][tw], "#ffe8a3");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return thread_spool_spider_16bit;
},
function(){
const leather_falconer_glove_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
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
      const l = (-0.55 * ex - 0.75 * ey) / (w || 1);
      return tone(r, Math.floor((l + 0.95) / 1.9 * r.length));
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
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

  const LEATHER = ["#361c10", "#592f1a", "#7f4627", "#a8643a", "#cf8c5b"];
  const PAD = ["#472515", "#6e3b21", "#965632", "#bd7849"];
  const BRASS = ["#785513", "#b88724", "#e8be4a", "#fff2a8"];
  const TASSEL = ["#78111b", "#ad1d28", "#e0383b", "#ff7a6b"];

  function scene(f) {
    const a = f * Math.PI / 24;
    const swing = Math.sin(a) * 3.0;
    const trail = Math.sin(a - 0.6) * 1.6;
    const sheenT = (f % 36) / 36;

    // Dark flared elbow cuff interior shadow
    part(() => {
      poly([[10, 42], [22, 34], [30, 50], [18, 57]], "#24110b");
    }, "#1a0c08");

    // Heavy tanned leather forearm sleeve rising diagonally to wrist & hand
    part(() => {
      cap(18, 46, 39, 28, 10.5, 7.6, LEATHER);
      // Flared angled cuff rim lip at bottom-left
      poly([[11, 41], [19, 34], [31, 49], [21, 57]], LEATHER);
      seg(12, 41, 21, 56, "#cf8c5b");
      seg(18, 36, 29, 49, "#361c10");
      // Curved reinforced falcon-perch forearm guard pad
      poly([[22, 35], [35, 25], [40, 31], [27, 42]], PAD);
      // Light buff hand-stitching along perch pad perimeter
      for (let i = 0; i < 6; i++) {
        px(24 + i * 2.1, 35 - i * 1.7, "#e0b382");
        px(28 + i * 2.1, 40 - i * 1.7, "#b58052");
      }
      // Travelling soft warm leather polish highlight along forearm ridge
      const sx = 20 + sheenT * 18;
      const sy = 42 - sheenT * 15;
      seg(sx - 2, sy + 1, sx + 2, sy - 1, "#eab07c");
      px(sx, sy, "#ffe2bd");
    }, "#26120a");

    // Thick articulated hand, curled armored fingers & opposable thumb
    part(() => {
      ell(42, 23, 8.2, 6.8, LEATHER);
      // Four sturdy slightly curled fingers extending upper-right
      cap(43, 18, 50, 12, 3.0, 2.3, LEATHER);
      cap(46, 21, 54, 15, 2.9, 2.2, LEATHER);
      cap(47, 25, 55, 20, 2.7, 2.1, LEATHER);
      cap(46, 28, 52, 25, 2.3, 1.8, LEATHER);
      // Opposable thick thumb curving left-up
      cap(37, 21, 34, 13, 3.0, 2.4, LEATHER);
      // Stitched knuckle seam ridge across back of glove
      seg(41, 20, 46, 27, "#452312");
      px(42, 21, "#e0b382"); px(44, 24, "#e0b382");
      // Glossy highlight ridges on fingers
      px(47, 14, "#cf8c5b"); px(51, 17, "#cf8c5b"); px(35, 15, "#e0a573");
    }, "#26120a");

    // Antique brass eyelet grommets & laced cord along cuff side
    const eyelets = [[22, 48], [26, 44], [30, 40], [34, 36]];
    for (let i = 0; i < eyelets.length; i++) {
      const [ex, ey] = eyelets[i];
      part(() => {
        ell(ex, ey, 2.0, 2.0, BRASS);
        px(ex, ey, "#24110b");
        px(ex - 1, ey - 1, "#fff2a8");
      }, "#4f3409");
      if (i < eyelets.length - 1) {
        const [nx, ny] = eyelets[i + 1];
        seg(ex + 1, ey - 1, nx - 1, ny + 1, "#a83328");
      }
    }

    // Wrist brass D-ring holding the swinging red silk falconer tassel
    const rx = 38, ry = 36;
    part(() => {
      ell(rx, ry, 2.6, 2.2, BRASS);
      px(rx, ry, "#361c10");
      px(rx - 1, ry - 1, W);
    }, "#4f3409");

    // Swinging crimson silk tassel & loose trailing cords
    const tx = rx + swing;
    const ty = ry + 11;
    part(() => {
      // Top cord neck
      seg(rx, ry + 2, rx + swing * 0.3, ry + 6, TASSEL[2]);
      // Round gold tassel collar bead
      ell(rx + swing * 0.35, ry + 6, 2.1, 1.8, BRASS);
      // Plump crimson bell skirt
      poly([
        [rx + swing * 0.35 - 1.5, ry + 7],
        [rx + swing * 0.35 + 1.5, ry + 7],
        [tx + 4.0 + trail * 0.3, ty + 6],
        [tx - 4.0 + trail * 0.3, ty + 6]
      ], TASSEL);
      // Individual swinging silk cord grooves
      for (let k = -2; k <= 2; k++) {
        seg(
          rx + swing * 0.35 + k * 0.6, ry + 8,
          tx + k * 1.6 + trail * 0.5, ty + 7 + (k === 0 ? 1 : 0),
          k < 0 ? "#ff7a6b" : k === 0 ? "#e0383b" : "#78111b"
        );
      }
    }, "#450a10");

    // Sparkle glints on antique brass eyelet and D-ring
    const t1 = f % 24;
    if (t1 < 6) star(rx + 1, ry - 1, [0, 1, 2, 1, 0, 0][t1], "#fff2a8");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(26, 44, [0, 1, 2, 1, 0, 0][t2], "#ffe48f");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return leather_falconer_glove_16bit;
},
function(){
const cocoa_nama_chocolate_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      if (typeof r === "function") return r(x, y);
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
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

  const SILVER = ["#5e6e85", "#8c9fb8", "#c2d2e6", "#ebf3fc", "#ffffff"];

  function drawCube(cx, cy, seed, sheenPhase) {
    const hw = 5.6, hh = 3.0, sideH = 6.2;
    part(() => {
      // Right darker velvety ganache side face
      poly([
        [cx, cy + hh], [cx + hw, cy],
        [cx + hw, cy + sideH], [cx, cy + hh + sideH]
      ], ["#24110b", "#33180f", "#452116"]);
      // Left mid-tone ganache side face
      poly([
        [cx - hw, cy], [cx, cy + hh],
        [cx, cy + hh + sideH], [cx - hw, cy + sideH]
      ], ["#381b12", "#4d2719", "#633421"]);
      // Plump cocoa-dusted square top diamond
      poly([
        [cx, cy - hh], [cx + hw, cy],
        [cx, cy + hh], [cx - hw, cy]
      ], (x, y) => {
        const wave = Math.abs((x - cx) * 0.7 + (y - cy) + Math.sin(sheenPhase) * 2.5);
        const grain = ((x * 13 + y * 29 + seed * 7) % 11);
        if (grain === 0) return "#995c3c";
        if (grain === 1) return "#4a2417";
        if (wave < 1.2 && sheenPhase > 0) return "#ad6d48";
        return y < cy ? "#7d452c" : "#663621";
      });
      // Soft pillow-bevel top highlight edge
      seg(cx - hw + 1, cy, cx, cy - hh + 1, "#9c5e3c");
      px(cx, cy - hh + 1, "#b87650");
    }, "#210e09");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const pickSway = Math.sin(a) * 1.8;

    // Minimal luxury dark-chocolate tray rim with crisp gold trim underneath 3x3 cubes
    part(() => {
      poly([[33, 24], [59, 39], [33, 55], [7, 39]], ["#1c1519", "#2e2429"]);
      poly([[7, 39], [33, 55], [33, 58], [7, 42]], "#1a1317");
      poly([[59, 39], [33, 55], [33, 58], [59, 42]], "#120d10");
      // Subtle metallic gold inner liner border
      seg(9, 39, 33, 53, "#d4a644");
      seg(57, 39, 33, 53, "#b8872a");
      seg(10, 38, 33, 25, "#9c7221");
      seg(56, 38, 33, 25, "#9c7221");
    }, "#140e12");

    // 3x3 isometric grid of NINE velvety cocoa-dusted nama chocolate cubes
    // Drawn back-to-front by (r + c)
    const cx0 = 33, cy0 = 35;
    const ux = 8.4, uy = 4.6;
    const vx = -8.4, vy = 4.6;
    const sheenWave = (f % 36) / 36;
    for (let s = 0; s <= 4; s++) {
      for (let r = 0; r < 3; r++) {
        const c = s - r;
        if (c < 0 || c >= 3) continue;
        const dx = r - 1, dy = c - 1;
        const cx = cx0 + dx * ux + dy * vx;
        const cy = cy0 + dx * uy + dy * vy;
        const lit = Math.abs((r + c) * 0.25 - sheenWave) < 0.28 ? a : -1;
        drawCube(cx, cy, r * 3 + c, lit);
      }
    }

    // Sleek shiny silver mini two-prong dessert pick sticking out of top-center cube
    const baseX = cx0 + 1, baseY = cy0 - 10;
    const tipX = baseX + 10 + pickSway;
    const tipY = 10 + Math.abs(pickSway) * 0.3;
    part(() => {
      // Twin short fork tines tucked into chocolate surface
      seg(baseX - 2, baseY + 2, baseX + 1, baseY - 4, SILVER[3]);
      seg(baseX + 2, baseY + 3, baseX + 5, baseY - 3, SILVER[2]);
      // Cross neck shoulder
      seg(baseX + 1, baseY - 4, baseX + 5, baseY - 3, SILVER[4]);
      // Slender metallic pick stem + crisp minimalist flat tail
      seg(baseX + 3, baseY - 3, tipX, tipY, SILVER[1]);
      seg(baseX + 2, baseY - 3, tipX - 1, tipY, SILVER[3]);
      seg(tipX - 1, tipY - 1, tipX + 1, tipY + 1, SILVER[2]);
      px(tipX, tipY, W);
    }, "#2b3647");

    // Soft velvety cocoa shimmer & pick sparkle
    const t1 = f % 24;
    if (t1 < 6) star(Math.round(tipX + 1), Math.round(tipY), [0, 1, 2, 1, 0, 0][t1], "#e0f2ff");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(24, 38, [0, 1, 2, 1, 0, 0][t2], "#ffdbad");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return cocoa_nama_chocolate_16bit;
},
function(){
const wooden_clothes_pegs_bag_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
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
      const l = (-0.55 * ex - 0.75 * ey) / (w || 1);
      return tone(r, Math.floor((l + 0.95) / 1.9 * r.length));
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
      if (typeof r === "function") return r(x, y);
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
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

  const NAVY = ["#1b2a47", "#293f66", "#3d5a8c", "#5878ad"];
  const STRIPE = ["#d9d4c7", "#f0ece1", "#fffdf7"];
  const WOOD = ["#8a5d36", "#b88451", "#dbb07c", "#f5d7a6"];
  const WIRE = ["#6e7b8f", "#9eadc2", "#dbe4f0", "#ffffff"];

  function swayAt(y, sway) {
    return sway * Math.max(0, (y - 8) / 48);
  }

  function drawPeg(bx, by, tx, ty, sway) {
    const x0 = bx + swayAt(by, sway);
    const x1 = tx + swayAt(ty, sway);
    part(() => {
      cap(x0, by, x1, ty, 2.2, 2.0, WOOD);
      // Slotted clothespin gap down center
      seg(x0, by, x1, ty, "#6e4624");
      // Silver wire coil spring around waist
      const mx = (x0 + x1) * 0.5, my = (by + ty) * 0.5;
      px(mx - 1, my, "#dbe4f0"); px(mx, my, "#6e7b8f"); px(mx + 1, my, "#dbe4f0");
      px(x1 - 1, ty, "#f5d7a6");
    }, "#422b18");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const sway = Math.sin(a) * 3.8;
    const billow = Math.sin(a * 2) * 1.1;

    // Curved silver wire hanger hook anchored at (34, 8)
    part(() => {
      const pts = [
        [30, 12], [31, 9], [34, 8], [37, 9], [38, 12], [36, 15], [34, 17], [34, 21]
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i < 3 ? WIRE[3] : WIRE[2]);
        px(pts[i][0] + 1, pts[i][1], WIRE[1]);
      }
      px(33, 9, W); px(34, 8, W);
    }, "#3b475c");

    // Back cloth wall visible inside the wide U-shaped pouch opening
    part(() => {
      const sTop = swayAt(22, sway), sMid = swayAt(38, sway);
      poly([
        [20 + sTop, 22], [48 + sTop, 22],
        [50 + sMid, 38], [18 + sMid, 38]
      ], "#141f36");
      // Top inner stitched collar band
      poly([
        [26 + swayAt(19, sway), 19], [42 + swayAt(19, sway), 19],
        [49 + swayAt(26, sway), 26], [19 + swayAt(26, sway), 26]
      ], NAVY);
    }, "#141b29");

    // 5 cute natural beechwood clothes pegs peeking out of the pouch mouth
    drawPeg(25, 36, 21, 24, sway);
    drawPeg(31, 35, 29, 22, sway);
    drawPeg(37, 35, 38, 21, sway);
    drawPeg(43, 36, 46, 25, sway);
    drawPeg(28, 37, 34, 27, sway);

    // Front plump navy-blue & crisp cream vertical-striped cotton clothespin bag
    part(() => {
      const t = 25, b = 55;
      const sL = swayAt(t, sway), sB = swayAt(b, sway);
      poly([
        [18 + sL, t],
        [20 + sL, t + 8], [26 + swayAt(35, sway), 35],
        [34 + swayAt(37, sway), 37], [42 + swayAt(35, sway), 35],
        [48 + sL, t + 8], [50 + sL, t],
        [53 + sB + billow, 44], [50 + sB, b], [42 + sB, b + 2],
        [26 + sB, b + 2], [18 + sB, b], [15 + sB - billow, 44]
      ], (x, y) => {
        const localX = x - swayAt(y, sway);
        const stripeIdx = Math.floor((localX - 1) / 5);
        const isWhite = stripeIdx % 2 === 0;
        const shade = localX < 26 ? 2 : localX < 41 ? 1 : 0;
        if (isWhite) return STRIPE[shade];
        return NAVY[shade + (y < 43 ? 1 : 0)];
      });
      // Soft cloth bottom pleat shadows
      seg(22 + sB, 52, 24 + sB, 55, "#1b2a47");
      seg(34 + sB, 53, 34 + sB, 56, "#1b2a47");
      seg(46 + sB, 52, 44 + sB, 55, "#1b2a47");
      // Crisp cream bias piping tape framing the wide curved mouth opening
      const rim = [
        [19 + sL, t + 1], [20 + sL, t + 8], [26 + swayAt(35, sway), 35],
        [34 + swayAt(37, sway), 37], [42 + swayAt(35, sway), 35],
        [48 + sL, t + 8], [49 + sL, t + 1]
      ];
      for (let i = 0; i < rim.length - 1; i++) {
        seg(rim[i][0], rim[i][1], rim[i + 1][0], rim[i + 1][1], "#fffdf7");
        seg(rim[i][0], rim[i][1] + 1, rim[i + 1][0], rim[i + 1][1] + 1, "#d9d4c7");
      }
      // Cute cloth hanger flap triangle & wooden button at neck
      const sf = swayAt(19, sway);
      poly([
        [31 + sf, 18], [37 + sf, 18],
        [42 + swayAt(26, sway), 26], [26 + swayAt(26, sway), 26]
      ], NAVY);
      ell(34 + swayAt(23, sway), 23, 2.2, 2.2, WOOD);
      px(34 + swayAt(23, sway), 23, "#6e4624");
    }, "#182338");

    // Subtle crisp sparkle on the metal hanger hook
    const tw = f % 24;
    if (tw < 6) star(32, 9, [0, 1, 2, 1, 0, 0][tw], "#e0f2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_clothes_pegs_bag_16bit;
},
function(){
const guild_bounty_pin_board_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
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
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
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
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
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
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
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

  const PAPER = ["#ba976a", "#d6b789", "#ebd2a8", "#f7e5c3", "#fff5de"];
  const CURL = ["#99744a", "#ba976a", "#d6b789"];
  const PIN = ["#8a111d", "#c7222b", "#f04242", "#ff8778"];
  const WAX = ["#750e1c", "#a81928", "#d93038", "#f5675d"];
  const INK = "#4a2e1d";

  function scene(f) {
    const a = f * Math.PI / 24;
    // Bottom-right corner flutters gently in the breeze
    const flutter = Math.sin(a) * 2.2 + 2.6;
    const sheetSway = Math.sin(a - 0.5) * 0.9;

    // Red thumbtack pop bounce cycle
    const cyc = f % 24;
    let pinLift = 0;
    if (cyc === 4 || cyc === 5) pinLift = -2;
    else if (cyc === 6 || cyc === 7) pinLift = -1;
    else if (cyc === 8) pinLift = 1;

    // Soft cast shadow behind slightly lifting parchment
    part(() => {
      poly([
        [15, 16], [53, 16],
        [54 + sheetSway, 56], [14, 58]
      ], "#59412b");
    }, "#3b2819");

    // Main aged warm parchment wanted poster (NO text, strictly visual silhouette + ruled bars + wax seal)
    const cx = 53 - flutter * 0.6 + sheetSway;
    const cy = 57 - flutter * 1.1;
    part(() => {
      poly([
        [14, 15], [52, 15],
        [53 + sheetSway, 47],
        [cx, cy],
        [43 + sheetSway, 57],
        [14, 57]
      ], (x, y) => {
        // Subtle aged edge darkening & deckled warm gradient
        const edge = x < 17 || x > 49 || y < 18 || y > 53;
        const spot = ((x * 19 + y * 13) % 23) === 0;
        if (edge && y > 49) return PAPER[0];
        if (edge) return PAPER[1];
        if (spot) return PAPER[2];
        return y < 29 ? PAPER[4] : PAPER[3];
      });
      // Slight worn notch on left border
      px(14, 31, null);
      // Clean thin sepia inner frame line
      seg(18, 19, 48, 19, "#9e794f");
      seg(18, 19, 18, 53, "#9e794f");
      seg(48, 19, 48, 46, "#9e794f");
      seg(18, 53, 41, 53, "#9e794f");

      // Framed abstract monster/outlaw silhouette sketch portrait (ZERO text)
      rect(22, 22, 23, 18, "#f0dfc0");
      seg(22, 22, 44, 22, INK); seg(22, 39, 44, 39, INK);
      seg(22, 22, 22, 39, INK); seg(44, 22, 44, 39, INK);
      // Stylized horned cloaked bust silhouette inside portrait frame
      ell(33, 30, 5.2, 5.6, INK);
      poly([[25, 39], [28, 33], [38, 33], [41, 39]], INK);
      // Pair of stylized curved silhouette horns
      seg(29, 26, 26, 23, INK); seg(28, 27, 26, 24, INK);
      seg(37, 26, 40, 23, INK); seg(38, 27, 40, 24, INK);
      // Subtle amber-tinted blank eyes inside dark silhouette
      px(31, 30, "#f5d7a6"); px(35, 30, "#f5d7a6");

      // Three clean horizontal ruled ink bars below portrait (no letters/glyphs)
      rect(22, 43, 22, 2, "#6e4b30");
      rect(27, 47, 17, 2, "#8c6443");
      rect(29, 51, 13, 2, "#8c6443");
    }, "#422c1b");

    // Curled underside shadow flap of the fluttering bottom-right corner
    part(() => {
      poly([
        [43 + sheetSway, 57],
        [53 + sheetSway, 47],
        [cx - 1, cy - 2]
      ], CURL);
      seg(44 + sheetSway, 56, 52 + sheetSway, 48, "#fff5de");
    }, "#4a311c");

    // Glossy crimson-red round wax seal stamped on bottom-left corner
    part(() => {
      ell(21, 51, 4.4, 4.2, WAX);
      ell(21, 51, 2.7, 2.6, "#8c1422");
      // Embossed abstract diamond emblem (zero text)
      px(21, 49, "#f5675d"); px(20, 51, "#f5675d"); px(22, 51, "#f5675d"); px(21, 53, "#d93038");
      px(21, 51, "#ffaba0");
    }, "#450a12");

    // Pin cast shadow on parchment
    seg(34, 15, 36, 19, "#8c6842");

    // Bright glossy red domed thumbtack pushpin pinned at top-center
    const py = 12 + pinLift;
    part(() => {
      // Metallic silver pin needle showing briefly during pop lift
      if (pinLift < 0) {
        seg(34, py + 4, 34, 16, "#b8c7db");
      }
      // Round bottom rim flange
      ell(34, py + 2, 5.2, 3.0, ["#750e1a", "#a81926", "#d93038"]);
      // Pin waist collar
      rect(31, py - 1, 6, 3, PIN[1]);
      // Plump glossy top domed head
      ell(34, py - 2, 4.6, 3.4, PIN);
      // Crisp bright specular highlight arc
      px(32, py - 3, W); px(33, py - 4, W); px(34, py - 4, "#ffd1cc");
    }, "#470b12");

    // Crisp twinkle star glint popping on the red pushpin head
    const t1 = cyc;
    if (t1 >= 3 && t1 < 9) star(32, py - 3, [0, 1, 2, 2, 1, 0][t1 - 3], "#ffd4cc");
    // Tiny breeze shimmer glint near curling paper edge
    const t2 = (f + 16) % 48;
    if (t2 < 6) star(Math.round(cx), Math.round(cy - 1), [0, 1, 2, 1, 0, 0][t2], "#fff5de");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return guild_bounty_pin_board_16bit;
},
function(){
const wooden_rope_fid_spike_16bit = (() => {
  // 木製フィド（滑らかな先細り硬木スパイクと太い麻縄） 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#23151e"),
    W: rgb("#fffdf2"),
    // 硬木（チーク〜明るい蜂蜜茶の木目）
    w0: rgb("#421f12"), w1: rgb("#693218"), w2: rgb("#944b22"),
    w3: rgb("#bf6a30"), w4: rgb("#e39146"), w5: rgb("#f7c16c"),
    w6: rgb("#ffe6a8"),
    // 真鍮の口金（フェルール）
    b0: rgb("#5c3a12"), b1: rgb("#9c6b1c"), b2: rgb("#d9a436"),
    b3: rgb("#f7d66a"), b4: rgb("#fff6be"),
    // 太い麻縄（落ち着いた生成り亜麻色）
    r0: rgb("#473422"), r1: rgb("#695036"), r2: rgb("#8f704c"),
    r3: rgb("#b59469"), r4: rgb("#d6b98b"), r5: rgb("#edd8b0"),
    G: rgb("#fff1a8")
  };
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4, C.w5, C.w6];
  const BRASS = [C.b0, C.b1, C.b2, C.b3, C.b4];
  const ROPE = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }
  function ropeTube(pts, rad, twistPhase, dim) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const arcPos = s + t;
        for (let k = -rad; k <= rad; k += 0.5) {
          const u = k / rad;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const strand = Math.sin(arcPos * 5.0 + u * 2.4 + twistPhase);
          const ridge = 0.5 + 0.5 * strand;
          const groove = strand < -0.58 ? -0.25 : 0;
          const light = (-0.36 * nx * u - 0.5 * ny * u + 0.52 * z) * (dim ? 0.65 : 1) + ridge * 0.25 + groove + (dim ? 0 : 0.06);
          px(cx + nx * k, cy + ny * k, tone(ROPE, light));
        }
      }
    }
  }
  function drawFid(shift, phase) {
    // 堂々と斜めに貫く滑らかな先細り木製フィド（左下ハンドル → 右上尖端）
    const sx = 10 + shift * 0.72, sy = 56 - shift * 0.68;
    const ex = 58 + shift * 0.72, ey = 9 - shift * 0.68;
    const dx = ex - sx, dy = ey - sy;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;

    part(() => {
      const steps = 128;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        let r;
        if (t < 0.09) {
          const p = t / 0.09;
          r = 6.2 * Math.sqrt(Math.max(0.12, p * (2 - p)));
        } else if (t < 0.14) {
          r = 6.2 - 1.5 * Math.sin(((t - 0.09) / 0.05) * Math.PI);
        } else if (t < 0.27) {
          r = 6.4 + 0.8 * Math.sin(((t - 0.14) / 0.13) * Math.PI);
        } else if (t < 0.34) {
          // 輝く真鍮の口金
          r = 7.3;
        } else {
          // 滑らかな円錐テーパー
          const u = (t - 0.34) / 0.66;
          r = 7.0 * Math.pow(1 - u, 0.88) + 0.45 * (1 - u);
          if (u > 0.94) r = Math.max(0.75, r);
        }
        const cx = sx + dx * t, cy = sy + dy * t;
        for (let k = -r; k <= r; k += 0.45) {
          const u = k / Math.max(0.8, r);
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const lumBase = 0.22 + 0.56 * z - 0.34 * u;
          if (t >= 0.27 && t < 0.34) {
            const band = Math.sin(((t - 0.27) / 0.07) * Math.PI);
            const shine = Math.exp(-Math.pow((u + 0.35 - 0.2 * Math.sin(phase)) * 2.5, 2)) * 0.45;
            px(cx + nx * k, cy + ny * k, tone(BRASS, lumBase * 0.85 + band * 0.1 + shine));
          } else {
            // くるりと回転して光る美しい硬木の木目
            const angle = Math.asin(Math.max(-1, Math.min(1, u))) + phase;
            const ring1 = Math.sin(t * 26 + Math.sin(angle * 2) * 1.8 + angle * 1.4);
            const ring2 = Math.cos(t * 40 - angle * 2.0);
            const grain = (ring1 > 0.58 ? -0.15 : ring1 < -0.62 ? 0.09 : 0) + (ring2 > 0.72 ? -0.09 : 0);
            let groove = 0;
            if (t > 0.46 && t < 0.86 && Math.abs(u - 0.12 - Math.sin(phase) * 0.15) < 0.28) {
              const gdist = 1 - Math.abs(u - 0.12 - Math.sin(phase) * 0.15) / 0.28;
              groove = -0.16 * gdist * Math.sin(((t - 0.46) / 0.4) * Math.PI);
            }
            const specBand = Math.exp(-Math.pow((u + 0.36 + 0.2 * Math.sin(phase)) * 2.8, 2)) * 0.36;
            let lum = lumBase + grain + groove + specBand;
            if (t > 0.12 && t < 0.14) lum -= 0.2;
            if (t > 0.25 && t < 0.27) lum -= 0.2;
            px(cx + nx * k, cy + ny * k, tone(WOOD, lum));
          }
        }
      }
      px(ex, ey, C.w6);
      px(ex - ux, ey - uy, C.w5);
    });
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, i === 0 ? C.W : col);
        px(x, y + i, i === 0 ? C.W : col);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const shift = Math.sin(ph) * 1.8;
    const open = 0.9 * Math.sin(ph);
    main.fill(0);

    // 背面側の太い麻縄（左上→中央奥→右下へと大きく湾曲）
    part(() => {
      ropeTube([
        [11, 20], [18, 17], [28, 18 - open * 0.5], [38, 24],
        [46, 33], [52, 43], [54, 52]
      ], 3.7, 0.4, true);
      // ほぐれかけた下の別ストランド
      ropeTube([
        [20, 44], [28, 51 + open * 0.4], [39, 54], [49, 51]
      ], 3.4, 1.5, true);
    });

    // 主役：堂々とした先細りの木製フィド本体（ハンドル・真鍮・長い円錐尖端がくっきり！）
    drawFid(shift, ph);

    // 手前側でフィドの胴体を斜めに1本だけ跨ぐ太い麻縄（くぐっている立体表現がひと目でわかる）
    part(() => {
      ropeTube([
        [18, 22], [25, 29 + open * 0.4], [33, 36 + open * 0.4],
        [41, 43], [48, 50]
      ], 3.8, 2.2, false);
    });

    // 尖端と真鍮口金のきらめき
    const t1 = (f + 4) % 48;
    if (t1 < 10) {
      const rr = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t1];
      if (rr > 0) star(54 + Math.round(shift * 0.6), 14 - Math.round(shift * 0.6), rr, C.G);
    }
    const t2 = (f + 28) % 48;
    if (t2 < 9) {
      const rr = [0, 1, 2, 2, 1, 1, 0, 0, 0][t2];
      if (rr > 0) star(24 + Math.round(shift * 0.6), 43 - Math.round(shift * 0.6), rr, C.b4);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rope_fid_spike_16bit;
},
function(){
const iced_osmanthus_oolong_16bit = (() => {
  // 金木犀が浮かぶ黄金の烏龍茶 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#231824"),
    W: rgb("#ffffff"),
    // ガラス縁・ハイライト
    g0: rgb("#6a8ca8"), g1: rgb("#9abdd6"), g2: rgb("#cce7f5"), g3: rgb("#eaf7ff"),
    // 黄金色の烏龍茶グラデーション
    t0: rgb("#7d3808"), t1: rgb("#a8540b"), t2: rgb("#cf7612"),
    t3: rgb("#ea9d1e"), t4: rgb("#f8c13b"), t5: rgb("#ffe16f"), t6: rgb("#fff2b0"),
    // 氷キューブ
    i0: rgb("#c48f2e"), i1: rgb("#f0cf70"), i2: rgb("#fff0b5"), i3: rgb("#fffbe6"),
    // 金木犀（鮮やかな朱橙〜山吹で黄金色の茶にくっきり浮かぶ）
    o0: rgb("#8f2405"), o1: rgb("#cc4308"), o2: rgb("#f56e12"), o3: rgb("#ffb538"),
    // 葉・茎アクセント
    l0: rgb("#294d26"), l1: rgb("#427535"), l2: rgb("#6ea34e"),
    // コースター / 木台影
    c0: rgb("#5c3a28"), c1: rgb("#8a5838"), c2: rgb("#b3784d")
  };
  const TEA = [C.t0, C.t1, C.t2, C.t3, C.t4, C.t5, C.t6];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function glassHalfW(y) {
    // 上が少し広く、下に向けてわずかにすぼまるタンブラー
    const t = Math.max(0, Math.min(1, (y - 12) / 46));
    return 18.5 - t * 4.2;
  }
  function flower(x, y, small) {
    const cx = Math.round(x), cy = Math.round(y);
    if (small) {
      px(cx, cy - 1, C.o2);
      px(cx - 1, cy, C.o1);
      px(cx + 1, cy, C.o3);
      px(cx, cy + 1, C.o1);
      px(cx, cy, C.o3);
    } else {
      px(cx, cy - 2, C.o2); px(cx, cy - 1, C.o3);
      px(cx - 2, cy, C.o1); px(cx - 1, cy, C.o2);
      px(cx + 2, cy, C.o2); px(cx + 1, cy, C.o3);
      px(cx, cy + 2, C.o0); px(cx, cy + 1, C.o1);
      px(cx - 1, cy - 1, C.o2); px(cx + 1, cy - 1, C.o3);
      px(cx, cy, C.W);
    }
  }
  function iceCube(cx, cy, r, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const pts = [rot(-r, -r), rot(r, -r), rot(r, r), rot(-r, r)];
    poly(pts, (x, y) => {
      const dx = (x - cx) * ca + (y - cy) * sa;
      const dy = -(x - cx) * sa + (y - cy) * ca;
      if (dy < -r * 0.52 || dx < -r * 0.52) return C.i3;
      if (dy > r * 0.48 || dx > r * 0.48) return C.i0;
      if (dx + dy < -r * 0.15) return C.i2;
      return C.i1;
    });
    // 氷の角エッジ
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 4];
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= steps; s++) {
        const px0 = x0 + (x1 - x0) * s / steps;
        const py0 = y0 + (y1 - y0) * s / steps;
        px(px0, py0, i < 2 ? C.i3 : C.i0);
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.fill(0);

    // 添えた小さな金木犀の小枝（グラス下右のアクセント）
    part(() => {
      px(50, 56, C.l0); px(51, 55, C.l0); px(52, 54, C.l1); px(53, 53, C.l0);
      oval(52, 57, 4.2, 2.1, (x, y, u, v) => v < -0.2 ? C.l2 : u > 0.3 ? C.l0 : C.l1);
      oval(55, 53, 2.8, 1.8, (x, y, u, v) => v < -0.2 ? C.l2 : C.l1);
    });

    // グラス本体
    part(() => {
      // 上の口（背面弧）
      oval(34, 12, 18.5, 4.8, (x, y, u, v) => v < 0 ? C.g1 : C.g2);
      // ガラス内部の上空スペース（y: 12..19）
      for (let y = 12; y <= 20; y++) {
        const hw = glassHalfW(y);
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const col = Math.abs(u) > 0.85 ? C.g2 : Math.abs(u) > 0.7 ? C.g1 : C.g3;
          px(x, y, col);
        }
      }
      // 黄金の冷たい烏龍茶（y: 20..52）
      const surfY = 21 + Math.sin(ph) * 0.6;
      for (let y = Math.floor(surfY); y <= 52; y++) {
        const hw = glassHalfW(y) - 1.0;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const depth = (y - surfY) / (52 - surfY);
          // 下は深い琥珀、中央〜上は透き通った黄金
          let lum = 0.82 - depth * 0.45 - Math.abs(u) * 0.25 + (u < -0.25 && u > -0.65 ? 0.14 : 0);
          lum += (bayer(x, y) - 0.5) * 0.12;
          const idx = Math.max(0, Math.min(TEA.length - 1, Math.floor(lum * TEA.length)));
          px(x, y, TEA[idx]);
        }
      }
      // 底の厚いクリアガラス台座
      for (let y = 52; y <= 58; y++) {
        const hw = glassHalfW(y);
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const k = (y - 52) / 6;
          if (k < 0.35) px(x, y, Math.abs(u) < 0.6 ? C.t2 : C.t0);
          else if (k < 0.72) px(x, y, Math.abs(u) < 0.65 ? C.g2 : C.g1);
          else px(x, y, Math.abs(u) < 0.55 ? C.g3 : C.g0);
        }
      }
      // 底面の楕円反射
      oval(34, 58, 13.5, 2.5, (x, y, u, v) => v < -0.1 ? C.g2 : Math.abs(u) < 0.45 ? C.g3 : C.g0);

      // 浮かび揺れる氷キューブ3個
      const b1 = Math.sin(ph) * 1.3;
      const b2 = Math.sin(ph + 2.1) * 1.1;
      const b3 = Math.sin(ph + 4.2) * 1.0;
      iceCube(27, 29 + b1, 5.2, 0.22 + Math.sin(ph) * 0.12);
      iceCube(41, 31 + b2, 5.0, -0.35 + Math.cos(ph) * 0.11);
      iceCube(34, 41 + b3, 4.6, 0.52 + Math.sin(ph + 1.0) * 0.08);

      // 茶葉の浮かぶ液面楕円
      oval(34, surfY, 16.5, 4.0, (x, y, u, v) => {
        if (v < -0.45) return C.t6;
        if (v > 0.5) return C.t3;
        return Math.abs(u) > 0.75 ? C.t4 : C.t5;
      });
      // 氷の上面が液面から少し覗く
      iceCube(28, 22 + b1 * 0.6, 4.2, 0.24 + Math.sin(ph) * 0.1);
      iceCube(40, 23 + b2 * 0.5, 3.8, -0.3 + Math.cos(ph) * 0.09);

      // 液面に浮かんでくるりと揺れる金木犀の花粒
      const fPts = [
        [24 + Math.cos(ph) * 2.2, 20.5 + Math.sin(ph) * 0.9, false],
        [33 + Math.cos(ph + 1.7) * 3.0, 22.8 + Math.sin(ph + 1.7) * 1.0, false],
        [43 + Math.cos(ph + 3.4) * 2.0, 21.0 + Math.sin(ph + 3.4) * 0.8, true],
        [30 + Math.cos(ph + 4.8) * 2.5, 19.8 + Math.sin(ph + 4.8) * 0.7, true],
        [38 + Math.cos(ph + 0.8) * 1.8, 23.6 + Math.sin(ph + 0.8) * 0.6, true]
      ];
      for (const [fx, fy, sm] of fPts) flower(fx, fy, sm);

      // 茶の中をゆっくり漂う花びら
      flower(23 + Math.sin(ph + 0.7) * 1.6, 46 + Math.cos(ph) * 1.2, true);
      flower(42 + Math.sin(ph + 2.6) * 1.5, 44 + Math.cos(ph + 2.0) * 1.1, true);
      flower(33 + Math.sin(ph + 4.1) * 1.8, 35 + Math.cos(ph + 3.5) * 1.2, true);

      // グラス側面の透明縁ハイライト＆縦の映り込み光沢
      const sheenShift = Math.sin(ph) * 1.1;
      for (let y = 13; y <= 57; y++) {
        const hw = glassHalfW(y);
        px(34 - hw, y, C.g1);
        px(34 + hw, y, C.g0);
        // 左側の強い白ハイライト筋
        const hx = 34 - hw + 3.1 + sheenShift * 0.25;
        if (y >= 15 && y <= 53) {
          px(hx, y, y % 9 === 0 ? C.g3 : C.W);
          px(hx + 1, y, y < 38 ? C.g3 : C.g2);
        }
        // 右側の控えめな反射筋
        const rx = 34 + hw - 2.6;
        if (y >= 16 && y <= 50 && y % 2 === 0) px(rx, y, C.g2);
      }

      // 結露の水滴（ひとしずくが滑る）
      const dropY = 26 + ((f * 0.45) % 24);
      px(45, Math.round(dropY), C.g3);
      px(45, Math.round(dropY) + 1, C.g0);
      px(22, 37, C.g3); px(22, 38, C.g1);
      px(46, 25, C.g3); px(46, 26, C.g1);

      // グラス口リムの白い艶
      for (let x = 18; x <= 50; x++) {
        const u = (x - 34) / 18.5;
        const rimY = 12 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.6;
        px(x, rimY, Math.abs(u) < 0.72 ? C.W : C.g2);
        const rimBack = 12 - Math.sqrt(Math.max(0, 1 - u * u)) * 4.6;
        px(x, rimBack, Math.abs(u) < 0.6 ? C.g3 : C.g1);
      }
    });

    // 右下にそっと落ちた金木犀一輪
    part(() => flower(52, 50, false), C.K);

    // 氷と縁のきらめき
    const g1 = (f + 10) % 48;
    if (g1 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0][g1];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(23 + k, 18, k === 0 ? C.W : C.t6);
          px(23, 18 + k, k === 0 ? C.W : C.t6);
        }
      }, C.K);
    }
    const g2 = (f + 32) % 48;
    if (g2 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][g2];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(44 + k, 28, k === 0 ? C.W : C.i3);
          px(44, 28 + k, k === 0 ? C.W : C.i3);
        }
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_osmanthus_oolong_16bit;
},
function(){
const vintage_hall_cane_stand_16bit = (() => {
  // 銅板飾りの木製ステッキ立て 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1f131a"),
    W: rgb("#fffdf2"),
    // 濃い茶色のアンティーク木枠
    m0: rgb("#2a1612"), m1: rgb("#3e2119"), m2: rgb("#572f22"),
    m3: rgb("#73412e"), m4: rgb("#91573c"), m5: rgb("#b0714f"),
    // 打ち出し銅板（レリーフ）
    c0: rgb("#4f1f14"), c1: rgb("#78321b"), c2: rgb("#a64a26"),
    c3: rgb("#cf6b38"), c4: rgb("#ea9452"), c5: rgb("#f9c07c"),
    c6: rgb("#ffebc2"),
    // 真鍮の擬宝珠 / 鋲
    b0: rgb("#634014"), b1: rgb("#a67122"), b2: rgb("#e0ac3c"), b3: rgb("#ffea8a"),
    // 内部の暗がり＆受け皿
    d0: rgb("#160d10"), d1: rgb("#291819"), d2: rgb("#402520"),
    t0: rgb("#3a241b"), t1: rgb("#633726")
  };
  const COP = [C.c0, C.c1, C.c2, C.c3, C.c4, C.c5, C.c6];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function finial(cx, cy, glow) {
    px(cx, cy - 2, glow ? C.W : C.b3);
    rect(cx - 1, cy - 1, 3, 2, C.b2);
    px(cx - 1, cy - 1, C.b3);
    px(cx + 1, cy, C.b0);
    rect(cx - 1, cy + 1, 3, 1, C.b1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // 銅板をゆっくり流れる金属光沢の帯
    const sweepPos = -14 + ((f / 48) * 62);
    main.fill(0);

    part(() => {
      // 上面の四角い口（奥行きを感じる台形パース）
      poly([[19, 10], [49, 10], [54, 18], [14, 18]], C.m3);
      // 暗い内部の四分割空間
      poly([[21, 11], [47, 11], [50, 17], [18, 17]], (x, y) => {
        if (y < 13) return C.d0;
        return C.d1;
      });
      // 奥側の木縁ハイライト
      for (let x = 20; x <= 48; x++) px(x, 10, C.m5);
      // 左右の上端木枠
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        px(19 - t * 5, 10 + i, C.m4);
        px(20 - t * 5, 10 + i, C.m2);
        px(49 + t * 5, 10 + i, C.m1);
        px(48 + t * 5, 10 + i, C.m2);
      }
      // 四分割の木製十字仕切り（立体表現）
      // 縦仕切り
      poly([[33, 11], [35, 11], [35, 18], [33, 18]], (x, y) => x === 33 ? C.m4 : C.m2);
      // 横仕切り
      rect(18, 14, 32, 2, C.m3);
      rect(18, 14, 32, 1, C.m5);
      // 仕切り交差の影
      px(33, 14, C.m5); px(34, 14, C.m4); px(35, 15, C.m1);

      // 正面の枠本体（y: 18..57）
      rect(14, 18, 40, 39, C.m2);
      // 側面のさりげない厚み影（左は明るく右は暗く）
      rect(13, 19, 2, 36, C.m3);
      rect(53, 19, 2, 36, C.m0);
      // 四隅の太い木柱
      rect(14, 18, 4, 39, C.m2);
      rect(14, 18, 1, 39, C.m4);
      rect(17, 18, 1, 39, C.m0);
      rect(50, 18, 4, 39, C.m1);
      rect(50, 18, 1, 39, C.m3);
      rect(53, 18, 1, 39, C.m0);

      // 木目ディテール
      for (let y = 20; y <= 55; y += 4) {
        px(15, y, C.m1); px(16, y + 2, C.m3);
        px(51, y + 1, C.m2); px(52, y + 3, C.m0);
      }

      // 上・下の横モールディング桟
      rect(13, 18, 42, 4, C.m3);
      rect(13, 18, 42, 1, C.m5);
      rect(13, 21, 42, 1, C.m0);
      rect(14, 22, 40, 2, C.m1);

      rect(14, 51, 40, 2, C.m1);
      rect(13, 53, 42, 4, C.m2);
      rect(13, 53, 42, 1, C.m4);
      rect(13, 56, 42, 1, C.m0);

      // 銅板受け皿の縁がわずかに見える下隙間＋脚
      rect(15, 57, 38, 2, C.t1);
      rect(16, 57, 36, 1, C.t0);
      // 4つの角の小さな木脚
      rect(14, 57, 5, 4, C.m1); rect(14, 57, 2, 4, C.m3);
      rect(49, 57, 5, 4, C.m0); rect(49, 57, 2, 3, C.m2);
      // 中央のアーチくり抜き影
      rect(19, 59, 30, 1, C.K);
      px(20, 58, C.c2); px(28, 58, C.c3); px(39, 58, C.c2);

      // 打ち出し銅板レリーフパネル（x: 19..48, y: 24..50）
      rect(19, 24, 30, 27, C.c0);
      for (let y = 25; y <= 49; y++) {
        for (let x = 20; x <= 47; x++) {
          const dx = x - 33.5, dy = y - 37;
          const adx = Math.abs(dx), ady = Math.abs(dy);
          const dist = Math.hypot(dx, dy);
          // 打ち出しのベース起伏
          let h = 0.25;
          // 外枠の二重ビーディング線
          if (x === 21 || x === 46 || y === 26 || y === 48) h = 0.72;
          else if (x === 22 || x === 45 || y === 27 || y === 47) h = 0.14;
          // 中央の菱形＆花型メダリオン
          const diamond = adx * 0.92 + ady * 1.08;
          if (Math.abs(diamond - 10.5) < 1.3) h = 0.78;
          else if (Math.abs(diamond - 10.5) < 2.2) h = 0.15;
          // 8弁のロゼット浮き彫り
          const ang = Math.atan2(dy, dx);
          const petal = Math.cos(ang * 4) * 2.2 + 5.6;
          if (dist < petal && dist > 2.2) {
            h = 0.56 + 0.34 * Math.sin((dist - 2.2) / (petal - 2.2) * Math.PI);
          } else if (dist <= 2.2) {
            h = 0.92;
          }
          // 四隅の唐草スクロール飾り
          const cx0 = 11 - adx, cy0 = 9 - ady;
          const cd = Math.hypot(cx0 - 1.5, cy0 - 1.5);
          if (cd < 2.3 && cd > 0.7 && adx > 7 && ady > 5) h = 0.74;
          // ハンマー打ちの微細な凹凸
          const dimple = ((x * 5 + y * 3) % 7 === 0) ? -0.09 : ((x * 3 + y * 7) % 11 === 0 ? 0.08 : 0);
          // 左上からの光＋流れる金属光沢の帯
          const dir = (-dx * 0.014 - dy * 0.02);
          const diag = (x - 20) * 0.9 + (y - 25) * 0.65;
          const sheen = Math.exp(-Math.pow((diag - sweepPos) / 5.2, 2)) * 0.62;
          const sheen2 = Math.exp(-Math.pow((diag - sweepPos + 24) / 3.8, 2)) * 0.25;
          let lum = h + dir + dimple + (sheen + sheen2) * (0.45 + h * 0.75);
          const idx = Math.max(0, Math.min(COP.length - 1, Math.floor(lum * COP.length)));
          px(x, y, COP[idx]);
        }
      }
      // 四隅の銅リベット鋲
      for (const [rx, ry] of [[20, 25], [47, 25], [20, 49], [47, 49]]) {
        px(rx, ry, C.c6);
      }

      // 木枠上・下柱の真鍮擬宝珠（四隅）
      finial(15, 16, f >= 10 && f < 16);
      finial(52, 16, f >= 28 && f < 34);
      finial(20, 8, false);
      finial(48, 8, false);
    });

    // 銅板上のきらめき（光沢の帯が中央を通る瞬間に輝く）
    const g1 = (f - 18 + 48) % 48;
    if (g1 < 10) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][g1];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(33 + k, 37, k === 0 ? C.W : C.c6);
          px(33, 37 + k, k === 0 ? C.W : C.c6);
        }
      }, C.K);
    }
    const g2 = (f - 34 + 48) % 48;
    if (g2 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][g2];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(42 + k, 43, k === 0 ? C.W : C.c5);
          px(42, 43 + k, k === 0 ? C.W : C.c5);
        }
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_hall_cane_stand_16bit;
},
function(){
const bioluminescent_tide_bay_16bit = (() => {
  // 青白い波が打ち寄せる夜の砂浜 12fps・48コマ（背景・枠付き情景）
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#0a0e1d"),
    frameHi: rgb("#2b3e66"),
    frameLo: rgb("#10172b"),
    // 夜空
    s0: rgb("#050814"), s1: rgb("#091026"), s2: rgb("#0f1c3d"), s3: rgb("#162954"),
    // 星と月
    st1: rgb("#a8c8ff"), st2: rgb("#f2f8ff"),
    mn0: rgb("#a8d0f8"), mn1: rgb("#dff0ff"), mn2: rgb("#ffffff"),
    // 岬の岩シルエット
    r0: rgb("#070b18"), r1: rgb("#121a30"),
    // 沖の夜海
    o0: rgb("#071329"), o1: rgb("#0c2142"), o2: rgb("#12335e"),
    // 濡れた砂浜
    d0: rgb("#0d1324"), d1: rgb("#162038"), d2: rgb("#1e2b45"),
    d3: rgb("#1a3c59"), // 青く照らされた濡れ砂
    // 発光する青い波（バイオルミネセンス）
    b0: rgb("#0d4f8a"), b1: rgb("#1687c9"), b2: rgb("#38c4f5"),
    b3: rgb("#8aefff"), b4: rgb("#e3ffff")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // 情景フレーム 58x54（端から5px以上の余白、占有率 85.3%）
  const X0 = 5, X1 = 62, Y0 = 7, Y1 = 60;
  function inCard(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    // 角丸 4px
    const dx = Math.max(X0 + 3 - x, 0, x - (X1 - 3));
    const dy = Math.max(Y0 + 3 - y, 0, y - (Y1 - 3));
    return dx * dx + dy * dy <= 10.5;
  }
  const STARS = [
    [11, 12, 0], [18, 16, 12], [25, 11, 24], [32, 18, 36], [40, 13, 6],
    [54, 15, 18], [58, 21, 30], [14, 22, 42], [28, 21, 15], [38, 22, 27],
    [52, 24, 9], [22, 14, 33]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.fill(0);

    // 1px の濃紺外枠＋立体縁取り
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (inCard(x, y)) continue;
        if (inCard(x - 1, y) || inCard(x + 1, y) || inCard(x, y - 1) || inCard(x, y + 1)) {
          main[y * N + x] = C.K;
        }
      }
    }

    // 波の寄せ引き位相
    const w1 = Math.sin(ph);           // 手前の主波
    const w2 = Math.sin(ph - 1.9);     // 少し遅れて来る二番目の光波
    const glow1 = 0.55 + 0.45 * Math.cos(ph - 0.5);
    const glow2 = 0.45 + 0.45 * Math.cos(ph - 2.4);

    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inCard(x, y)) continue;
        const nx = (x - X0) / (X1 - X0); // 0..1
        let col = C.s0;

        // 水平線 y = 28
        if (y < 29) {
          // 漆黒の夜空グラデーション
          const t = (y - Y0) / 22;
          const d = t * 3 + (bayer(x, y) - 0.5) * 0.65;
          col = d < 0.7 ? C.s0 : d < 1.6 ? C.s1 : d < 2.4 ? C.s2 : C.s3;
          // 遠くの左右の岬
          const leftRidge = 29 - Math.max(0, 7 - (x - X0) * 0.45 - Math.sin(x * 0.35) * 0.9);
          const rightRidge = 29 - Math.max(0, 5.5 - (X1 - x) * 0.4 - Math.cos(x * 0.4) * 0.7);
          if (y >= leftRidge || y >= rightRidge) {
            col = (y - Math.min(leftRidge, rightRidge) < 1.4) ? C.r1 : C.r0;
          }
        } else {
          // 浜辺の弧（左下が砂浜広く、右奥へカーブ）
          const baseShore = 44 + (1 - nx) * 8 - Math.sin(nx * Math.PI) * 5.5;
          const crest1 = baseShore - 2.8 + w1 * 3.8 + Math.sin(x * 0.25 + ph) * 1.1;
          const crest2 = baseShore - 9.8 + w2 * 3.0 + Math.sin(x * 0.3 - ph + 1.2) * 1.0;

          if (y > crest1 + 1.2) {
            // 濡れた夜の砂浜
            const sDist = y - crest1;
            if (sDist < 4.5 && glow1 > 0.4) {
              // 打ち寄せた青い波の反射光
              col = (bayer(x, y) < glow1 * (1 - sDist / 5.2)) ? C.d3 : C.d2;
            } else {
              const dt = (y - 44) / 16 + (bayer(x, y) - 0.5) * 0.4;
              col = dt > 0.7 ? C.d0 : dt > 0.35 ? C.d1 : C.d2;
            }
            // 引き波に残る発光プランクトンの粒
            if (sDist > 1.5 && sDist < 8.5) {
              const hsh = (x * 37 + y * 17) % 29;
              if (hsh === 0 || (hsh === 7 && glow1 < 0.75)) {
                col = ((x + y + Math.floor(f / 4)) % 3 === 0) ? C.b3 : C.b1;
              }
            }
          } else if (Math.abs(y - crest1) <= 1.25) {
            // 一番手前の鮮やかに光る青い波縁
            const dist = Math.abs(y - crest1);
            if (dist < 0.55) col = glow1 > 0.65 ? C.b4 : C.b3;
            else col = glow1 > 0.5 ? C.b2 : C.b1;
          } else if (y > crest2 + 1.2) {
            // 手前波と二番波の間の浅い発光水域
            const d1 = crest1 - y;
            if (d1 < 2.2) col = C.b1;
            else if (d1 < 4.4 && bayer(x, y) < 0.6) col = C.b0;
            else col = C.o2;
          } else if (Math.abs(y - crest2) <= 1.15) {
            // 二番目の幻想的な青い光波
            const dist = Math.abs(y - crest2);
            if (dist < 0.5) col = glow2 > 0.6 ? C.b3 : C.b2;
            else col = C.b1;
          } else {
            // 沖合の深い夜の海
            const ot = (y - 29) / 14;
            const rip = Math.sin(y * 0.9 - ph * 2 + x * 0.15);
            if (ot < 0.45) col = rip > 0.72 ? C.o2 : C.o0;
            else col = rip > 0.65 ? C.b0 : (bayer(x, y) < ot - 0.25 ? C.o2 : C.o1);

            // 月明かりの水面の道
            const mx = 46;
            const mw = 2 + (y - 29) * 0.28;
            if (Math.abs(x - mx + Math.sin(y * 0.7 + ph) * 1.4) < mw) {
              if ((x * 3 + y * 5 + Math.floor(f / 3)) % 4 === 0) col = C.mn0;
              else if ((x + y) % 5 === 0) col = C.b2;
            }
          }
        }

        // フレーム内縁のほのかなベベル
        const isTop = !inCard(x, y - 1);
        const isLeft = !inCard(x - 1, y);
        const isBot = !inCard(x, y + 1);
        const isRight = !inCard(x + 1, y);
        if (isTop || isLeft) col = C.frameHi;
        else if (isBot || isRight) col = C.frameLo;

        main[y * N + x] = col;
      }
    }

    // 夜空の三日月
    const mcx = 46, mcy = 15;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d1 = dx * dx + dy * dy;
        const d2 = (dx - 2.3) * (dx - 2.3) + (dy + 1.0) * (dy + 1.0);
        if (d1 <= 20 && d2 > 14) {
          main[(mcy + dy) * N + (mcx + dx)] = d1 < 12 ? C.mn2 : dx < -1 ? C.mn1 : C.mn0;
        }
      }
    }

    // 瞬く星空
    for (const [sx, sy, off] of STARS) {
      const t = (f + off) % 48;
      if (t < 6) {
        main[sy * N + sx] = C.st2;
        if (t === 2 || t === 3) {
          main[sy * N + sx - 1] = C.st1;
          main[sy * N + sx + 1] = C.st1;
          main[(sy - 1) * N + sx] = C.st1;
          main[(sy + 1) * N + sx] = C.st1;
        }
      } else {
        main[sy * N + sx] = t % 2 === 0 && t < 20 ? C.st1 : C.st2;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bioluminescent_tide_bay_16bit;
},
function(){
const spine_sacrum_tailbone_16bit = (() => {
  // 美しい曲線の尾てい骨（仙骨と連なる尾骨） 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#231c2e"),
    W: rgb("#ffffff"),
    // 滑らかな白〜アイボリー〜淡い青紫の陰影
    b0: rgb("#5f5d7a"), b1: rgb("#82809e"), b2: rgb("#a8a6c0"),
    b3: rgb("#cccae0"), b4: rgb("#e6e4f0"), b5: rgb("#f7f4f8"),
    b6: rgb("#fffdf9"),
    // 孔（くぼみ）の深い影色
    h0: rgb("#2d2740"), h1: rgb("#494261"),
    // 淡いパール光沢
    P: rgb("#fff2d6")
  };
  const BONE = [C.b0, C.b1, C.b2, C.b3, C.b4, C.b5, C.b6];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function tone(v) {
    return BONE[Math.max(0, Math.min(BONE.length - 1, Math.floor(v * BONE.length)))];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 0.9;
    const sheenY = 10 + ((f / 48) * 52);
    main.fill(0);

    // 下に連なる小さな尾骨パーツ（4節が滑らかに曲線で揺れる）
    const coccyx = [
      { y: 45, rx: 6.2, ry: 2.5, k: 0.7 },
      { y: 50, rx: 4.5, ry: 2.2, k: 1.0 },
      { y: 54.5, rx: 3.1, ry: 2.0, k: 1.35 },
      { y: 58.2, rx: 1.9, ry: 1.8, k: 1.7 }
    ];
    for (let i = coccyx.length - 1; i >= 0; i--) {
      const seg = coccyx[i];
      const dx = Math.sin(ph - i * 0.45) * (0.9 + i * 0.55);
      const dy = Math.cos(ph - i * 0.35) * 0.35;
      part(() => {
        oval(34 + dx, seg.y + dy, seg.rx, seg.ry, (u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const groove = Math.exp(-Math.pow(u * 3.0, 2)) * 0.14;
          const sheen = Math.exp(-Math.pow((seg.y - sheenY) / 4.2, 2)) * 0.22;
          return tone(0.18 + 0.62 * z - 0.22 * u - 0.25 * v - groove + sheen);
        });
        // 関節の上縁ハイライト
        px(33 + dx, seg.y + dy - seg.ry + 1, C.b6);
      });
    }

    // 仙骨本体（美しい逆三角形の翼と中央の溝）
    part(() => {
      // 上の関節突起（小さな二つの角）
      for (const side of [-1, 1]) {
        oval(34 + swayTop + side * 7.8, 10.2, 3.3, 3.6, (u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return tone(0.22 + 0.6 * z - 0.25 * u - 0.25 * v);
        });
      }
      // 中央の上面楕円（S1椎体）
      oval(34 + swayTop, 11.2, 6.2, 3.2, (u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return tone(0.32 + 0.56 * z - 0.28 * v - 0.18 * u);
      });

      // 翼〜逆三角形の仙骨シルエット（y: 12..44）
      for (let y = 12; y <= 44; y++) {
        const t = (y - 12) / 32; // 0 = top, 1 = apex
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 0.65;
        // 滑らかな逆三角形＋上端の優雅な張り出し＋わずかな段くびれ
        let hw = 20.6 * Math.pow(1 - t, 0.72) + 2.2 * (1 - t);
        if (t < 0.24) hw = 15.8 + 5.8 * Math.sin((t / 0.24) * Math.PI * 0.78);
        else {
          // 椎節ごとの優美なくびれ
          hw -= Math.abs(Math.sin(t * Math.PI * 4.0)) * 0.85;
        }
        const cx = 34 + shift;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw; // -1..1
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
          // 中央の美しい立体溝（中央隆線と両脇の凹み）
          const centerRidge = Math.exp(-Math.pow(u * 4.5, 2)) * 0.2;
          const sideGroove = (Math.exp(-Math.pow((Math.abs(u) - 0.42) * 5.0, 2))) * -0.22;
          // 水平の融合線（4本の横稜線）
          let seam = 0;
          for (const st of [0.23, 0.46, 0.68, 0.86]) {
            if (Math.abs(t - st) < 0.032) {
              seam = (t < st ? -0.14 : 0.1) * (1 - Math.abs(u) * 0.6);
            }
          }
          // ゆっくり流れるパール状の光帯
          const sheen = Math.exp(-Math.pow((y - sheenY) / 4.8, 2)) * 0.22;
          let lum = 0.24 + 0.56 * z - 0.24 * u - 0.12 * t + centerRidge + sideGroove + seam + sheen;
          px(x, y, tone(lum));
        }
      }

      // 4対の仙骨孔（立体的な陰影のくぼみ）
      const holes = [
        [20, 8.2, 2.3, 2.0],
        [27, 6.7, 2.1, 1.8],
        [33.5, 5.2, 1.8, 1.5],
        [39, 3.8, 1.4, 1.2]
      ];
      for (let i = 0; i < holes.length; i++) {
        const [hy, dx, rx, ry] = holes[i];
        const t = (hy - 12) / 32;
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 0.65;
        for (const side of [-1, 1]) {
          const hx = 34 + shift + side * dx;
          oval(hx, hy, rx, ry, (u, v) => (v < 0.15 ? C.h0 : C.h1));
          // 孔の下縁に当たる淡い光
          px(hx, hy + ry + 0.5, C.b5);
        }
      }

      // 上面のくぼみ縁と中央の白いハイライト筋
      for (let y = 14; y <= 41; y += 2) {
        const t = (y - 12) / 32;
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 0.65;
        px(34 + shift - 0.5, y, C.b6);
      }
      // 翼の外肩ハイライト
      px(20 + swayTop, 16, C.b6);
      px(21 + swayTop, 15, C.b6);
      px(22 + swayTop, 15, C.b5);
    });

    // 上縁・側面のさりげない光のきらめき
    const t1 = (f + 6) % 48;
    if (t1 < 10) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t1];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(13 + k, 12, k === 0 ? C.W : C.P);
          px(13, 12 + k, k === 0 ? C.W : C.P);
        }
      }, C.K);
    }
    const t2 = (f + 30) % 48;
    if (t2 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t2];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(41 + k, 32, k === 0 ? C.W : C.b6);
          px(41, 32 + k, k === 0 ? C.W : C.b6);
        }
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spine_sacrum_tailbone_16bit;
}
]);

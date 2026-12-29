window.pixelBatch("7071-16bit",[
function(){
const arctic_fishing_cabins_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141c2c", W = "#f5fbff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function inTile(x, y) {
    const x0 = 7, y0 = 7, x1 = 60, y1 = 60, r = 8;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
    const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r + 0.5;
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  function ridgeHeight(x) {
    // Twin jagged arctic snow peaks
    const p1 = Math.max(0, 29 - Math.abs(x - 21) * 1.15);
    const p2 = Math.max(0, 26 - Math.abs(x - 45) * 1.05);
    const p3 = Math.max(0, 17 - Math.abs(x - 33) * 1.2);
    const n = Math.sin(x * 0.7) * 0.8;
    return 39 - Math.max(p1, p2, p3) + n;
  }

  function drawCabin(x0, yBase, w, h, roofH, winRows, f, seed) {
    // Wooden stilts into dark arctic sea
    const stiltCols = [x0 + 1, x0 + Math.floor(w / 2), x0 + w - 2];
    for (const sx of stiltCols) {
      for (let y = yBase; y <= yBase + 4; y++) px(sx, y, y === yBase ? "#3d281f" : "#614232");
      px(sx + 1, yBase + 1, "#2a1a16");
    }
    // Red vertical clapboard wall
    for (let y = yBase - h; y < yBase; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || x === x0 + w - 1;
        let col = (x % 2 === 0) ? "#b8242e" : "#d4333b";
        if (edge) col = "#f2eee8";
        else if (x < x0 + 3) col = (x % 2 === 0) ? "#e24748" : "#c82d35";
        else if (x > x0 + w - 4) col = "#8e1925";
        px(x, y, col);
      }
    }
    // Horizontal bottom deck beam
    rect(x0 - 1, yBase - 1, w + 2, 2, "#6a4836");
    rect(x0 - 1, yBase - 1, w + 2, 1, "#9c745a");

    // Triangular gable wall
    const cx = x0 + (w - 1) / 2;
    for (let dy = 0; dy < roofH; dy++) {
      const y = yBase - h - dy - 1;
      const hw = Math.floor((1 - dy / roofH) * (w / 2));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let col = (x % 2 === 0) ? "#b8242e" : "#cf323a";
        if (x > cx + 1) col = "#8e1925";
        px(x, y, col);
      }
    }
    // Dark slate roof + crisp snow blanket
    for (let dy = 0; dy <= roofH + 1; dy++) {
      const y = yBase - h - dy - 1;
      const hw = (1 - dy / (roofH + 1)) * (w / 2 + 1.5);
      const lx = Math.round(cx - hw), rx = Math.round(cx + hw);
      px(lx, y, "#344157"); px(lx + 1, y, "#4a5a75");
      px(rx, y, "#232d3f"); px(rx - 1, y, "#36445c");
      // Snow cap perched on roof slopes
      px(lx, y - 1, W); px(lx + 1, y - 1, "#dcebf7");
      px(rx, y - 1, "#b4cbe0"); px(rx - 1, y - 1, "#d6e6f5");
    }
    px(Math.round(cx), yBase - h - roofH - 2, W);

    // Warm glowing cabin panes
    const glowPhase = Math.sin(f * Math.PI / 24 + seed) * 0.5 + 0.5;
    const wCore = glowPhase > 0.45 ? "#ffef9c" : "#ffd36a";
    const wEdge = glowPhase > 0.45 ? "#f59d31" : "#d97a26";
    for (const [wx, wy, ww, wh] of winRows) {
      rect(wx - 1, wy - 1, ww + 2, wh + 2, "#f0ece6");
      for (let j = 0; j < wh; j++) {
        for (let i = 0; i < ww; i++) {
          px(wx + i, wy + j, (i === 0 || j === 0) ? wCore : wEdge);
        }
      }
      if (ww >= 4 && wh >= 4) {
        seg(wx + Math.floor(ww / 2), wy, wx + Math.floor(ww / 2), wy + wh - 1, "#5c2b1a");
        seg(wx, wy + Math.floor(wh / 2), wx + ww - 1, wy + Math.floor(wh / 2), "#5c2b1a");
      }
    }
  }

  function scene(f) {
    const ph = f * Math.PI / 24;

    // Fill rounded miniature tile sky
    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inTile(x, y)) continue;
        if (y < 42) {
          // Arctic twilight gradient sky
          let col;
          if (y < 14) col = "#1f3354";
          else if (y < 21) col = "#2e4b73";
          else if (y < 28) col = "#4b7196";
          else if (y < 34) col = "#7ea0b8";
          else col = "#c9b5b0";
          // Dither sky bands
          if ((y === 14 || y === 21 || y === 28 || y === 34) && (x + y) % 2 === 0) {
            col = y === 14 ? "#2e4b73" : y === 21 ? "#4b7196" : y === 28 ? "#7ea0b8" : "#a8aec0";
          }
          px(x, y, col);
        } else {
          // Deep cold arctic sea
          const dt = (y - 42) / 18;
          let col = dt < 0.25 ? "#1b3a59" : dt < 0.58 ? "#142c47" : "#0e1f36";
          if ((y === 46 || y === 52) && (x + y) % 2 === 0) col = y === 46 ? "#183350" : "#11263d";
          px(x, y, col);
        }
      }
    }

    // Soft aurora / high cloud wisp
    for (let x = 12; x <= 54; x++) {
      const cy = Math.round(14 + Math.sin(x * 0.16 + ph * 0.5) * 1.5);
      if (inTile(x, cy) && (x + f) % 3 !== 0) px(x, cy, "#5b89a8");
      if (inTile(x, cy + 1) && (x + 1) % 4 === 0) px(x, cy + 1, "#6ea3bf");
    }

    // Twinkling arctic stars
    const stars = [[14, 11, 2], [29, 10, 14], [49, 12, 26], [39, 15, 36]];
    for (const [sx, sy, at] of stars) {
      const tw = (f - at + 48) % 48;
      if (inTile(sx, sy)) px(sx, sy, tw < 10 ? W : "#9cc0db");
    }

    // Majestic snowy mountain peaks
    for (let x = 7; x <= 60; x++) {
      const top = Math.floor(ridgeHeight(x));
      const isLeftPeak = x <= 32;
      const peakX = isLeftPeak ? 21 : 45;
      for (let y = top; y <= 41; y++) {
        if (!inTile(x, y)) continue;
        const dy = y - top;
        const sunlit = x < peakX + Math.sin(y * 0.55) * 1.5;
        let col;
        if (dy < 3) col = sunlit ? W : "#c3d8ec";
        else if (sunlit) col = (dy < 9 || (x + y) % 3 === 0) ? "#e8f3fc" : "#b8cee3";
        else col = (dy < 8) ? "#8ca8c7" : (dy < 16) ? "#5a7699" : "#3f5878";
        // Dark rocky cliff streaks lower on slopes
        if (dy > 11 && ((x * 3 + y) % 7 === 0)) col = sunlit ? "#6b85a3" : "#324764";
        px(x, y, col);
      }
    }

    // Rocky snowy shoreline shelf
    for (let x = 7; x <= 60; x++) {
      if (!inTile(x, 40)) continue;
      px(x, 40, x % 3 === 0 ? "#e3effa" : "#b7cde0");
      px(x, 41, x % 2 === 0 ? "#5a6b80" : "#404e61");
      if (x < 18 || x > 50) px(x, 42, "#323f52");
    }

    // Wooden pier connecting the two cabins
    rect(24, 42, 18, 2, "#734e3a");
    rect(24, 42, 18, 1, "#a67b5e");
    for (const bx of [26, 33, 40]) {
      for (let y = 44; y <= 46; y++) px(bx, y, "#4f3428");
    }
    // Snow tuft on pier post
    px(26, 41, W); px(40, 41, W);

    // Two vibrant red rorbu fishing cabins
    drawCabin(12, 42, 14, 10, 6, [[15, 35, 3, 4], [20, 35, 3, 4]], f, 0.2);
    drawCabin(38, 42, 16, 11, 7, [[41, 34, 4, 4], [48, 34, 4, 4], [44, 27, 3, 3]], f, 2.4);

    // Tiny wooden rowboat bobbing softly beside pier
    const by = Math.round(Math.sin(ph * 2) * 0.6);
    rect(27, 45 + by, 8, 2, "#7d5336");
    rect(28, 44 + by, 6, 1, "#a87952");
    px(26, 44 + by, "#5c3926"); px(35, 44 + by, "#5c3926");
    px(30, 44 + by, "#d4cfc7"); // tiny snow spot

    // Shimmering water reflections of red cabins, snow & amber lights
    for (let y = 43; y <= 59; y++) {
      const wave = Math.sin(ph * 2 + y * 0.95) * 1.6;
      const dist = (y - 43) / 16;
      for (let x = 7; x <= 60; x++) {
        if (!inTile(x, y)) continue;
        // Cabin red reflections
        const rx = x + wave;
        if (y < 55 && ((rx >= 13 && rx <= 25) || (rx >= 39 && rx <= 53))) {
          if ((y + Math.floor(f / 3)) % 2 === 0 && dist < 0.72) {
            px(x, y, dist < 0.3 ? "#7a2634" : "#4f2035");
          }
        }
        // Golden lantern / glass reflection ribbons swaying in dark sea
        const inL1 = Math.abs(rx - 17.5) < (2.4 - dist * 1.2);
        const inL2 = Math.abs(rx - 44.5) < (3.4 - dist * 1.5);
        const inL3 = Math.abs(rx - 50) < (2.1 - dist * 1.0);
        if ((inL1 || inL2 || inL3) && ((y + Math.floor(f / 2)) % 3 !== 0)) {
          px(x, y, dist < 0.25 ? "#ffdf7e" : dist < 0.55 ? "#e09236" : "#9c5628");
        }
        // Horizontal pale sea shimmer lines
        if (y > 47 && ((x * 5 + y * 13 + Math.floor(f / 2)) % 29 === 0) && inTile(x + 1, y)) {
          px(x, y, "#3a6285"); px(x + 1, y, "#4f7fa3");
        }
      }
    }

    // Drifting snow specks inside the tile
    for (let i = 0; i < 12; i++) {
      const sx = 9 + Math.floor((i * 19 + f * 0.4 + Math.sin(ph + i) * 2 + 52) % 50);
      const sy = 9 + Math.floor((i * 13 + f * 0.85) % 44);
      if (inTile(sx, sy)) px(sx, sy, i % 3 === 0 ? W : "#cfe4f5");
    }

    // Crisp inner frost-navy border trim for miniature tile polish
    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inTile(x, y)) continue;
        if (!inTile(x - 1, y) || !inTile(x + 1, y) || !inTile(x, y - 1) || !inTile(x, y + 1)) {
          px(x, y, y < 34 ? "#8db0cc" : "#3a5778");
        }
      }
    }
    glint(16, 35, "#fff8d4");
    glint(42, 34, "#fff8d4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return arctic_fishing_cabins_16bit;
},
function(){
const surgical_scrub_brush_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1b283d", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const SPONGE_TOP = ["#3a8cd6", "#58aee8", "#83ccf5", "#aee2fc"];
  const SPONGE_SIDE = ["#1f5c9e", "#2d77bf", "#4595d6"];
  const SHELL = ["#a5bacf", "#c9daea", "#e6f0f8", "#ffffff"];
  const BRISTLE = ["#a4bfd6", "#c6daea", "#e6f2fa", "#ffffff"];
  const BUB = ["#9fd8f7", "#cdecfb", "#eaf8ff", "#ffffff"];

  function drawBubble(cx, cy, r, phase) {
    if (phase > 0.88) {
      // Popping burst ring of crisp droplets
      const d = r + 1.5;
      glint(cx - d, cy, "#d6f2ff"); glint(cx + d, cy, "#d6f2ff");
      glint(cx, cy - d, W); glint(cx, cy + d, "#9fd8f7");
      glint(cx - d * 0.7, cy - d * 0.7, W); glint(cx + d * 0.7, cy + d * 0.7, "#b8e6fc");
      return;
    }
    const sc = phase < 0.2 ? 0.55 + phase * 2.25 : 1 + Math.sin(phase * Math.PI * 2) * 0.08;
    const rad = r * sc;
    part(() => {
      ell(cx, cy, rad, rad, BUB);
      if (rad >= 2.3) {
        // Subtle translucent soap-film rim tint
        px(cx + rad * 0.45, cy + rad * 0.45, "#f5d4e8");
        px(cx - rad * 0.38, cy - rad * 0.38, W);
        if (rad >= 3.2) px(cx - rad * 0.35 + 1, cy - rad * 0.38, W);
      } else {
        px(cx - 0.5, cy - 0.5, W);
      }
    }, "#3b76a8");
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const tilt = Math.round(Math.sin(ph) * 0.7);
    ox = 0; oy = tilt;

    // 3D isometric-angled surgical scrub brush
    // Bottom white fine bristle block
    part(() => {
      poly([[11, 41], [37, 56], [58, 43], [58, 34], [37, 46], [11, 32]], BRISTLE);
      // Right-side shadow face
      poly([[37, 46], [58, 34], [58, 43], [37, 56]], ["#8da8c2", "#abc4db", "#c8dbed"]);
      // Crisp individual bristle rows
      for (let i = 0; i <= 12; i++) {
        const bx = 13 + i * 2;
        const by = 33 + Math.round(i * 1.1);
        seg(bx, by, bx, by + 9, i % 2 === 0 ? "#8da8c2" : W);
      }
      for (let i = 1; i <= 9; i++) {
        const bx = 38 + i * 2;
        const by = 45 - Math.round(i * 1.15);
        seg(bx, by, bx, by + 9, i % 2 === 0 ? "#7a95b0" : "#dbeaf7");
      }
      // Subtle horizontal tips cut line
      seg(12, 41, 37, 55, "#6b84a1");
      seg(37, 55, 57, 43, "#546b87");
    }, K);

    // Molded white plastic grip core plate between sponge & bristles
    part(() => {
      poly([[9, 28], [37, 43], [60, 29], [60, 34], [37, 48], [9, 33]], SHELL);
      poly([[37, 43], [60, 29], [60, 34], [37, 48]], ["#8ca4bd", "#abc0d6"]);
      // Molded finger ridges on left bevel
      for (let i = 0; i < 4; i++) {
        const rx = 15 + i * 5, ry = 32 + i * 2.7;
        seg(rx, ry, rx, ry + 3, "#7a93ad");
      }
      seg(10, 29, 37, 44, W);
    }, K);

    // Thick blue medical sponge top layer
    part(() => {
      // Side walls
      poly([[11, 21], [37, 35], [58, 22], [58, 30], [37, 43], [11, 29]], SPONGE_SIDE);
      poly([[37, 35], [58, 22], [58, 30], [37, 43]], ["#194b82", "#2463a3"]);
      // Top rounded sponge surface
      poly([[11, 21], [32, 9], [58, 22], [37, 35]], SPONGE_TOP);
      // Sponge top bevel gleam
      seg(13, 21, 32, 10, "#cbeeff");
      seg(32, 10, 56, 22, "#a8e0fc");
      // Porous sponge stipple texture
      for (let i = 0; i < 36; i++) {
        const sx = 15 + (i * 11) % 38;
        const sy = 12 + (i * 7) % 21;
        // Rough interior check inside diamond
        if (sy > 21 - Math.abs(sx - 32) * 0.56 && sy < 34 - Math.abs(sx - 36) * 0.52) {
          px(sx, sy, i % 3 === 0 ? "#286fb5" : i % 2 === 0 ? "#1f5a96" : "#9bd9f7");
        }
      }
      for (let i = 0; i < 16; i++) {
        const sx = 13 + (i * 13) % 42;
        const sy = sx < 37 ? 24 + (sx - 13) * 0.52 + (i % 4) : 37 - (sx - 37) * 0.54 + (i % 4);
        px(sx, sy, "#153d6b");
      }
      // Medical subtle white cross stamped in center of sponge
      seg(31, 19, 37, 23, "#e0f4ff");
      seg(31, 23, 37, 19, "#e0f4ff");
    }, K);

    // Sudsy foam clusters resting on sponge and sides
    const resting = [
      [18, 22, 3.2], [23, 19, 2.8], [26, 23, 3.6], [30, 26, 2.5],
      [44, 19, 2.9], [49, 23, 3.0], [16, 40, 2.6], [24, 47, 2.8],
      [46, 47, 2.4], [52, 41, 2.5]
    ];
    part(() => {
      for (const [bx, by, br] of resting) {
        ell(bx, by + Math.sin(ph * 2 + bx) * 0.4, br, br * 0.78, BUB);
      }
    }, "#427db0");

    // Rising popping soap bubbles (loop cleanly over 48 frames)
    ox = 0; oy = 0;
    const floaters = [
      [16, 15, 3.4, 0, 12],
      [29, 12, 4.1, 16, 15],
      [45, 13, 3.6, 30, 14],
      [54, 24, 2.9, 8, 10],
      [12, 32, 2.7, 24, 11],
      [35, 16, 2.5, 40, 12],
      [22, 13, 2.4, 20, 9]
    ];
    for (const [sx, sy, r, offF, travel] of floaters) {
      const p = ((f + offF) % 48) / 48;
      const by = sy - p * travel * 0.65;
      const bx = sx + Math.sin(p * Math.PI * 2 + offF) * 1.4;
      if (by >= 6 && by <= 58) drawBubble(bx, by, r, p);
    }

    // Crisp clean sparkles
    const tw = (f % 24);
    if (tw >= 4 && tw < 10) {
      const r = [0, 1, 2, 2, 1, 0][tw - 4];
      glint(40, 14, W);
      for (let k = 1; k <= r; k++) {
        glint(40 - k, 14, k === r ? "#9be1ff" : W);
        glint(40 + k, 14, k === r ? "#9be1ff" : W);
        glint(40, 14 - k, k === r ? "#9be1ff" : W);
        glint(40, 14 + k, k === r ? "#9be1ff" : W);
      }
    }
    const tw2 = ((f + 12) % 24);
    if (tw2 >= 4 && tw2 < 9) {
      glint(22, 45, W);
      if (tw2 >= 5 && tw2 < 8) {
        glint(21, 45, "#b3e8ff"); glint(23, 45, "#b3e8ff");
        glint(22, 44, "#b3e8ff"); glint(22, 46, "#b3e8ff");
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
return surgical_scrub_brush_16bit;
},
function(){
const crafting_anvil_blueprint_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141f38", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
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
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function bigStar(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k >= r - 1 ? c : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r >= 3) {
      glint(x - 1, y - 1, W); glint(x + 1, y - 1, W);
      glint(x - 1, y + 1, W); glint(x + 1, y + 1, W);
    }
    if (r >= 5) {
      glint(x - 2, y - 2, c); glint(x + 2, y - 2, c);
      glint(x - 2, y + 2, c); glint(x + 2, y + 2, c);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const BLUE = ["#164596", "#1e5ec2", "#2e7ee0", "#5aa4f5"];
  const GOLD = ["#8a5410", "#c2801a", "#edb032", "#ffda6b", "#fff3bd"];
  const WOOD = ["#4f2a15", "#7a4422", "#a86432"];

  function rollCylinder(cx, y0, y1) {
    part(() => {
      area(cx - 4, y0, cx + 4, y1, (x, y) => {
        const dx = (x - cx) / 4;
        if (Math.abs(dx) > 1) return null;
        if (y === y0 || y === y1) return "#b8d6fa";
        const idx = dx < -0.3 ? 3 : dx < 0.25 ? 2 : 0;
        return BLUE[idx];
      });
      // Rolled paper spiral caps
      ell(cx, y0, 4.1, 2.2, ["#1c4ea6", "#5aa4f5", "#cce4ff"]);
      px(cx, y0, "#143470");
      ell(cx, y1, 4.1, 2.2, ["#103370", "#1e5ec2", "#4793e8"]);
      // Brass decorative scroll knobs
      ell(cx, y0 - 3, 2.6, 2.1, GOLD);
      ell(cx, y1 + 3, 2.6, 2.1, GOLD);
    }, K);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const expand = Math.round((Math.sin(ph) * 0.5 + 0.5) * 3);
    const lx = 13 - expand, rx = 54 + expand;

    // Main blueprint sheet slightly expanding horizontally
    part(() => {
      rect(lx, 20, rx - lx + 1, 35, "#1e5ec2");
      area(lx, 20, rx, 54, (x, y) => {
        const t = (x - lx) / (rx - lx) * 0.35 + (y - 20) / 34 * 0.65;
        let col = tone(BLUE, Math.floor((1 - t) * BLUE.length));
        // Crisp blueprint white/cyan coordinate grid
        if ((x - 34) % 6 === 0 || (y - 37) % 6 === 0) col = "#63aef7";
        // Outer white technical margin frame
        if (x === lx + 3 || x === rx - 3 || y === 23 || y === 51) col = "#cfe7ff";
        return col;
      });
      // Small technical corner marks & dimension lines
      seg(lx + 5, 48, rx - 5, 48, "#b0d9ff");
      px(lx + 5, 47, W); px(rx - 5, 47, W);
      // White chalk schematic of an anvil drawn right on the blueprint
      seg(24, 34, 43, 34, "#e8f6ff");
      seg(43, 34, 47, 36, "#e8f6ff");
      seg(47, 36, 41, 38, "#e8f6ff");
      seg(24, 34, 21, 36, "#e8f6ff");
      seg(21, 36, 27, 38, "#e8f6ff");
      seg(27, 38, 41, 38, "#e8f6ff");
      seg(29, 38, 28, 43, "#e8f6ff");
      seg(39, 38, 40, 43, "#e8f6ff");
      seg(25, 45, 43, 45, "#e8f6ff");
      seg(25, 45, 28, 43, "#e8f6ff");
      seg(43, 45, 40, 43, "#e8f6ff");
    }, K);

    // Rolled scroll cylinders flanking blueprint
    rollCylinder(lx, 18, 56);
    rollCylinder(rx, 18, 56);

    // Golden crafting hammer resting diagonally on top and gently bobbing
    const hy = Math.round(Math.sin(ph * 2) * 1.1);
    ox = 0; oy = hy;
    part(() => {
      // Wooden handle shaft
      cap(22, 26, 42, 13, 2.2, 2.0, WOOD);
      // Bottom pommel ring
      ell(21, 27, 2.8, 2.4, GOLD);
      // Gleaming gold anvil-smith hammer head
      poly([[31, 9], [38, 6], [49, 17], [42, 21]], GOLD);
      // Chamfered bright gold striking faces
      poly([[30, 10], [37, 6], [35, 11], [29, 13]], "#fff0aa");
      poly([[42, 21], [49, 17], [51, 20], [45, 24]], "#c7851c");
      // Gloss stripe across gold head
      seg(35, 9, 44, 18, "#fff7cf");
      // Gold band collar around handle pass-through
      cap(37, 15, 41, 12, 2.8, 2.8, GOLD);
    }, "#3b2108");
    ox = 0; oy = 0;

    // Radiant white unlock flash star popping in center of blueprint
    const tp = f % 48;
    const starR = tp < 8 ? [0, 2, 4, 6, 6, 5, 3, 2][tp] :
                  tp < 24 ? 1 + Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 1.5) :
                  tp < 32 ? [1, 3, 5, 6, 5, 3, 2, 1][tp - 24] : 2;
    bigStar(34, 37, starR, "#ffe575");

    // Orbiting tiny golden unlock sparks
    const s1 = (f % 24) / 24;
    if (s1 < 0.7) {
      glint(22 + s1 * 4, 30 - s1 * 5, "#ffea85");
      glint(46 - s1 * 3, 44 - s1 * 6, "#ffffff");
    }
    const s2 = ((f + 12) % 24) / 24;
    if (s2 < 0.7) {
      glint(45 + s2 * 3, 28 - s2 * 4, "#ffffff");
      glint(20 - s2 * 2, 45 - s2 * 5, "#ffea85");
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
return crafting_anvil_blueprint_16bit;
},
function(){
const mini_thermal_receipt_cam_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1c2838", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function rrect(x0, y0, x1, y1, rad, pal) {
    area(x0, y0, x1, y1, (x, y) => {
      const cx = x < x0 + rad ? x0 + rad : x > x1 - rad ? x1 - rad : x;
      const cy = y < y0 + rad ? y0 + rad : y > y1 - rad ? y1 - rad : y;
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > rad * rad + 0.3) return null;
      if (typeof pal === "string") return pal;
      const t = (x - x0) / (x1 - x0) * 0.35 + (y - y0) / (y1 - y0) * 0.65;
      return tone(pal, Math.floor((1 - t) * pal.length));
    });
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
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const BODY = ["#3b89b8", "#5eb2de", "#8fd2f2", "#c4ecfc"];
  const STRIPE = ["#2f6c96", "#4693bd"];
  const METAL = ["#6d7d91", "#a3b5c9", "#dbe7f2", "#ffffff"];
  const GLASS = ["#111a2e", "#1d3154", "#32588c", "#6eaee6"];
  const RED = ["#9c2231", "#db3f4f", "#ff7582"];

  function scene(f) {
    // 48-frame cycle:
    // 0-6: camera shutters/lens flashes
    // 6-26: thermal receipt paper feeds out smoothly (+9px taller!)
    // 26-38: paper pauses showing cute printed photo
    // 38-48: paper tucks neatly back to rest height
    let feed = 0;
    if (f >= 6 && f < 26) feed = Math.round(((f - 6) / 20) * 9);
    else if (f >= 26 && f < 38) feed = 9;
    else if (f >= 38) feed = Math.round((1 - (f - 38) / 10) * 9);
    const flash = f >= 2 && f <= 8;
    const shutterDown = f >= 1 && f <= 4 ? 1 : 0;

    // White thermal receipt paper emerging from top slot
    const topY = 17 - feed;
    part(() => {
      for (let y = topY; y <= 31; y++) {
        const edgeSway = y < 14 ? Math.sin((14 - y) * 0.45) * 0.8 : 0;
        const x0 = Math.round(21 + edgeSway);
        const x1 = Math.round(45 + edgeSway);
        for (let x = x0; x <= x1; x++) {
          // Serrated zigzag tear edge at top
          if (y === topY && (x - x0) % 4 === 2) continue;
          if (y === topY && (x - x0) % 4 === 0) continue;
          let col = x === x1 ? "#d4d9e3" : x < x0 + 3 ? W : "#f2f4f8";
          if (y > 26) col = "#dce2eb"; // shadow cast by slot
          px(x, y, col);
        }
      }
      // Thermal dotted monochrome mini picture printed on receipt
      const py = topY + 4;
      if (py < 26) {
        for (let x = 25; x <= 41; x += 2) px(x, py, "#525e70");
        // Tiny monochrome mountains & sun
        if (py + 5 < 27) {
          seg(25, py + 6, 30, py + 2, "#465161");
          seg(30, py + 2, 34, py + 6, "#465161");
          seg(32, py + 6, 36, py + 3, "#687487");
          seg(36, py + 3, 41, py + 6, "#687487");
          px(38, py + 1, "#525e70");
        }
        // Cute receipt text barcode dashes
        if (py + 9 < 27) {
          for (let x = 25; x <= 40; x++) {
            if ((x % 3 !== 0) && (x !== 32)) px(x, py + 9, "#3d4654");
          }
        }
        if (py + 12 < 27) {
          for (let x = 25; x <= 38; x += 2) px(x, py + 12, "#626e80");
        }
      }
    }, "#424e61");

    // Dark recessed print slot on camera top
    rect(19, 28, 29, 3, "#142030");

    // Cute rounded shutter button on top right
    part(() => {
      rrect(44, 24 + shutterDown, 53, 29, 2, RED);
      px(46, 25 + shutterDown, "#ffc4ca");
    }, K);

    // Side wrist strap eyelet on left
    part(() => {
      ell(10, 41, 2.5, 4.2, METAL);
      px(10, 41, K);
    }, K);

    // Rounded sky-blue plastic camera body
    part(() => {
      rrect(11, 29, 57, 60, 8, BODY);
      // Lower grip band & delicate vertical ribbing
      area(11, 47, 57, 60, (x, y) => {
        if (y === 47 && x >= 12 && x <= 56) return "#a8dcf5";
        if (y >= 48 && y <= 59 && x >= 12 && x <= 56) {
          const d = Math.min(Math.abs(x - 11), Math.abs(x - 57));
          if (y === 59 && d < 5) return null;
          if (y === 58 && d < 3) return null;
          if (y === 57 && d < 2) return null;
          return (x % 3 === 0 && x < 24) ? "#2d6f96" : STRIPE[x < 35 ? 1 : 0];
        }
        return null;
      });
      // Glossy top-left shoulder highlight
      seg(15, 31, 30, 31, "#e6f7ff");
      px(14, 32, "#e6f7ff"); px(13, 33, "#c4ecfc");
      // Tiny status LED
      px(16, 36, flash ? "#ffec7d" : "#55e0a3");
      px(17, 36, flash ? W : "#9effd2");
    }, K);

    // Flash diffuser pane (top left of face)
    part(() => {
      rrect(15, 38, 22, 43, 1.5, flash ? ["#fff7c2", W] : ["#b8c7d9", "#e6eef5", W]);
      if (!flash) seg(17, 39, 17, 42, "#d0dce8");
    }, K);

    // Big prominent camera lens
    part(() => {
      ell(37, 44, 12.2, 12.2, METAL);
      ell(37, 44, 9.6, 9.6, ["#1a2333", "#2b384f", "#455978"]);
      ell(37, 44, 7.2, 7.2, GLASS);
      // Center pupil aperture
      ell(37, 44, 3.2, 3.2, "#0b111f");
      // Subtle cyan/lavender coating reflection
      px(33, 40, W); px(34, 40, W); px(33, 41, "#d9f4ff");
      px(41, 47, "#9d7ed6"); px(40, 48, "#6eaee6");
      // Lens shimmer glint
      if (f >= 4 && f <= 12) {
        const s = [0, 1, 2, 3, 3, 2, 1, 1, 0][f - 4];
        glint(33, 40, W);
        for (let k = 1; k <= s; k++) {
          glint(33 - k, 40, k === s ? "#b3ecff" : W);
          glint(33 + k, 40, k === s ? "#b3ecff" : W);
          glint(33, 40 - k, k === s ? "#b3ecff" : W);
          glint(33, 40 + k, k === s ? "#b3ecff" : W);
        }
      }
    }, K);

    // Crisp flash star rays when snapping photo
    if (flash) {
      const r = f === 5 ? 4 : 3;
      glint(18, 40, W);
      for (let k = 1; k <= r; k++) {
        glint(18 - k, 40, k === r ? "#ffe87a" : W);
        glint(18 + k, 40, k === r ? "#ffe87a" : W);
        glint(18, 40 - k, k === r ? "#ffe87a" : W);
        glint(18, 40 + k, k === r ? "#ffe87a" : W);
      }
    }

    // Small decorative heart stamp on bottom right corner of blue camera
    px(51, 51, "#ffd9e3"); px(53, 51, "#ffd9e3");
    px(51, 52, "#ff99b8"); px(52, 52, "#ff99b8"); px(53, 52, "#ff99b8");
    px(52, 53, "#e6678f");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return mini_thermal_receipt_cam_16bit;
},
function(){
const copper_rain_chain_cups_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#291410", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const COPPER = ["#5e2214", "#8a3820", "#bd5936", "#de8152", "#f5b887"];
  const INSIDE = ["#38140d", "#542016", "#733022"];
  const WATER = ["#2373b8", "#47a6e6", "#8fd7fc", "#e6f8ff"];

  function drawCup(cx, yTop, wTop, h, f, seed) {
    part(() => {
      // Petal-flared copper cup outer body
      area(cx - wTop, yTop - 3, cx + wTop, yTop + h, (x, y) => {
        const t = (y - yTop) / h;
        if (t < 0 || t > 1) return null;
        // Scalloped lotus flower rim silhouette
        const hw = wTop * (1 - Math.pow(t, 1.35) * 0.68);
        const dx = (x - cx) / (hw || 1);
        if (Math.abs(dx) > 1) return null;
        // Ribbed metallic vertical flutes
        const rib = Math.sin(dx * Math.PI * 2.5);
        const light = -0.5 * dx + 0.35 * rib + 0.25 * (1 - t);
        let idx = Math.floor((light + 0.65) / 1.45 * COPPER.length);
        if (t > 0.78) idx -= 1;
        return tone(COPPER, idx);
      });
      // Scalloped lotus flower petal lip curving slightly upward
      for (let i = -3; i <= 3; i++) {
        const px0 = cx + i * (wTop * 0.26);
        const py0 = yTop - 1.2 + Math.abs(i) * 0.25;
        ell(px0, py0, 3.3, 2.2, i < -1 ? "#f7c79b" : i < 2 ? "#d67749" : "#963f24");
      }
      // Dark concave inside mouth with gleaming copper inner rim
      ell(cx, yTop - 0.5, wTop * 0.86, 3.3, INSIDE);
      // Shimmering rainwater pool sitting inside the cup
      const rip = Math.sin(f * Math.PI / 6 + seed) > 0.3 ? 1 : 0;
      ell(cx, yTop + 0.2, wTop * 0.58, 1.8, ["#287dc2", "#5eb8f2", "#b3e8ff"]);
      if (rip) { px(cx - 2, yTop, W); px(cx + 2, yTop, "#a8e6ff"); }
      // Specular metallic highlight streak along left rib
      px(cx - Math.round(wTop * 0.45), yTop + 3, "#ffdcb8");
      px(cx - Math.round(wTop * 0.4), yTop + 5, "#ffe6cc");
      px(cx - Math.round(wTop * 0.34), yTop + 7, "#f5b887");
      // Tiny dark drainage spout collar at bottom
      ell(cx, yTop + h, 3.4, 1.5, "#6b2917");
    }, K);
  }

  function drawChainLink(cx, y0, y1) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        if ((y - y0) % 4 < 3) {
          px(cx - 1, y, "#8a3820");
          px(cx + 1, y, "#de8152");
          if ((y - y0) % 4 === 0) px(cx, y, "#f5b887");
        } else {
          px(cx, y, "#bd5936");
        }
      }
    }, K);
  }

  function drawDrop(x, y, stretched) {
    part(() => {
      const rx = stretched ? 2.0 : 2.5;
      const ry = stretched ? 3.5 : 3.0;
      ell(x, y, rx, ry, WATER);
      px(x, y - ry - 1, "#47a6e6");
      px(x - 0.7, y - 0.8, W);
    }, "#143e66");
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 1.1;

    // Hanging mount ring at top
    part(() => {
      area(29, 8, 39, 16, (x, y) => {
        const dx = (x - 34) / 4.0, dy = (y - 12) / 3.4;
        const d = dx * dx + dy * dy;
        if (d > 1 || d < 0.32) return null;
        return dx < 0 ? "#f5b887" : "#a6482a";
      });
    }, K);

    // Three cascading flower-shaped copper cups linked by fine chains
    const x1 = 34 + Math.round(sway * 0.4);
    const x2 = 34 + Math.round(sway * 0.8);
    const x3 = 34 + Math.round(sway * 1.2);

    drawChainLink(34, 15, 19);
    drawCup(x1, 19, 10.6, 9, f, 0);
    drawChainLink(x1, 28, 32);
    drawCup(x2, 32, 11.4, 9, f, 2.1);
    drawChainLink(x2, 41, 45);
    drawCup(x3, 45, 12.2, 9, f, 4.2);

    // Continuous crystal-blue rainwater droplets cascading down
    const stages = [
      { y0: 12, y1: 19, x: 34, off: 0 },
      { y0: 28, y1: 32, x: x1, off: 12 },
      { y0: 41, y1: 45, x: x2, off: 24 },
      { y0: 54, y1: 58, x: x3, off: 36 }
    ];
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 24) / 24;
      const st = stages[i];
      if (p < 0.72) {
        const t = p / 0.72;
        const dy = st.y0 + (st.y1 - st.y0) * (t * t);
        drawDrop(st.x, dy, t > 0.4);
      } else {
        // Tiny sparkling splash crown as drop hits cup surface
        const sp = Math.round(st.y1 - 1);
        glint(st.x - 3, sp - 1, "#a6e6ff");
        glint(st.x + 3, sp - 1, "#a6e6ff");
        glint(st.x, sp - 2, W);
      }
    }
    // Secondary trailing bead drop falling beside middle chain
    const p2 = ((f + 6) % 24) / 24;
    if (p2 < 0.65) {
      px(x2 + 12, 35 + p2 * 9, "#47a6e6");
      px(x2 + 12, 34 + p2 * 9, "#e6f8ff");
    }

    // Subtle warm copper sheen sparkles
    const tw = f % 48;
    if (tw >= 10 && tw < 16) {
      glint(x1 - 5, 22, "#fff6df");
      if (tw >= 12 && tw < 14) {
        glint(x1 - 6, 22, "#ffd79c"); glint(x1 - 4, 22, "#ffd79c");
        glint(x1 - 5, 21, "#ffd79c"); glint(x1 - 5, 23, "#ffd79c");
      }
    }
    if (tw >= 32 && tw < 38) {
      glint(x3 - 6, 48, "#fff6df");
      if (tw >= 34 && tw < 36) {
        glint(x3 - 7, 48, "#ffd79c"); glint(x3 - 5, 48, "#ffd79c");
        glint(x3 - 6, 47, "#ffd79c"); glint(x3 - 6, 49, "#ffd79c");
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
return copper_rain_chain_cups_16bit;
},
function(){
const harbor_life_ring_cabinet_16bit = (() => {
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
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function rrect(x0, y0, x1, y1, rad, pal) {
    area(x0, y0, x1, y1, (x, y) => {
      const cx = x < x0 + rad ? x0 + rad : x > x1 - rad ? x1 - rad : x;
      const cy = y < y0 + rad ? y0 + rad : y > y1 - rad ? y1 - rad : y;
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > rad * rad + 0.3) return null;
      if (typeof pal === "string") return pal;
      const t = (x - x0) / (x1 - x0) * 0.4 + (y - y0) / (y1 - y0) * 0.6;
      return tone(pal, Math.floor((1 - t) * pal.length));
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
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const CAB = ["#b2c4d6", "#d4e0ed", "#ebf2f8", "#ffffff"];
  const SIDE = ["#6f86a1", "#8ba2bd", "#a9bdd4"];
  const RED_STAGES = [
    ["#57151f", "#7d1f2b", "#a32d3b"],
    ["#7a1c28", "#ab2836", "#d63b45"],
    ["#a82430", "#dc3c42", "#ff6859"],
    ["#cf2c36", "#ff5247", "#ff9e78", "#fff3bd"],
    ["#eb383b", "#ff7252", "#ffd28a", "#ffffff"]
  ];
  const BUOY_RED = ["#9e1c2b", "#d62d3b", "#f0565b"];
  const BUOY_W = ["#b8c7d6", "#e0ebf5", "#ffffff"];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    const stage = Math.min(4, Math.floor(pulse * 5));
    const bright = stage >= 2;
    const peak = stage >= 4;
    const palLamp = RED_STAGES[stage];
    const sweep = (f % 48) - 10;

    // Small beacon base mount & smooth pulsing red emergency dome light
    part(() => {
      rect(27, 13, 12, 3, "#4d5d73");
      rect(28, 13, 10, 1, "#798ea8");
      area(28, 7, 38, 13, (x, y) => {
        const dx = (x - 33) / 4.6, dy = (y - 13) / 5.5;
        const d = dx * dx + dy * dy;
        if (d > 1) return null;
        const l = -0.35 * dx - 0.5 * dy + 0.6 * Math.sqrt(1 - d);
        return tone(palLamp, Math.floor((l + 0.3) / 1.3 * palLamp.length));
      });
      px(31, 9, stage >= 3 ? W : stage >= 2 ? "#ffd6c2" : "#ff9ea3");
    }, K);

    // Smooth pulsing beacon rays radiating off top lamp
    if (stage >= 2) {
      const rLen = stage === 4 ? 5 : stage === 3 ? 3 : 2;
      const rc = stage === 4 ? "#ffea8a" : stage === 3 ? "#ff9f73" : "#ff6b6b";
      for (let k = 1; k <= rLen; k++) {
        glint(33, 6 - k, k === 1 && stage >= 3 ? W : rc);
        glint(26 - k, 10, k === 1 && stage >= 3 ? "#ffd0b0" : rc);
        glint(40 + k, 10, k === 1 && stage >= 3 ? "#ffd0b0" : rc);
      }
      if (stage >= 3) {
        glint(25, 5, "#ff9173");
        glint(41, 5, "#ff9173");
      }
      if (peak) {
        glint(24, 4, "#ffea8a");
        glint(42, 4, "#ffea8a");
      }
    }

    // Main tall white harbor rescue cabinet (with slight 3D right depth wall)
    part(() => {
      // Right-hand side depth face
      rect(46, 17, 6, 44, SIDE[1]);
      for (let y = 17; y <= 60; y++) {
        px(51, y, SIDE[0]);
        px(46, y, SIDE[2]);
      }
      px(46, 16, "#b8cbe0"); px(47, 16, "#9fb4cc"); px(48, 16, "#869db8");
      // Sloped rain-shedding roof cap
      rrect(15, 15, 52, 18, 1.5, ["#a5b9cf", "#dce7f2", W]);
      // Front cabinet body
      rrect(16, 18, 46, 61, 2, CAB);
      // Slight red warning top glow reflected onto top edge of cabinet
      if (bright) seg(24, 18, 41, 18, "#ffd0cf");
      // Hinged door inset seam
      rect(18, 20, 26, 39, "#b8cadc");
      rect(19, 21, 24, 37, "#edf3f8");
      // Metal hinges on left edge
      rect(17, 25, 3, 5, "#526378");
      rect(18, 25, 1, 5, "#98aec7");
      rect(17, 47, 3, 5, "#526378");
      rect(18, 47, 1, 5, "#98aec7");
      // Bottom emergency stripe & small red cross mark
      rect(19, 52, 24, 6, "#d62d3b");
      rect(29, 53, 4, 4, W);
      rect(28, 54, 6, 2, W);
      // Small steel latch handle on right side of door
      rect(42, 34, 2, 7, "#3a495e");
      px(42, 35, "#d8e4f0"); px(42, 39, "#7d93ad");
      // Base plinth bracket
      rect(15, 60, 38, 2, "#6a7f99");
      rect(15, 60, 31, 1, "#9cb2c9");
    }, K);

    // Viewing glass with recessed interior shadow & red-white life ring inside
    part(() => {
      // Dark blue interior chamber inside the cabinet
      rrect(21, 23, 40, 49, 3, "#1f324a");
      area(21, 23, 40, 49, (x, y) => {
        if (x > 21 && y > 23 && x < 40 && y < 49) {
          return y < 27 ? "#152336" : "#263c59";
        }
        return null;
      });
      // Classic red & white life ring buoy centered behind glass
      const cx = 31, cy = 36;
      area(22, 26, 40, 46, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 9.4 || d < 4.4) return null;
        // Divide ring into 4 bright red and 4 crisp white curved bands
        const ang = Math.atan2(dy, dx);
        const norm = (ang + Math.PI) / (Math.PI * 2);
        const sec = Math.floor((norm + 0.06) * 8) % 2;
        const sh = (d < 5.7 || dy > 5.5) ? 0 : (-dx - dy > 2) ? 2 : 1;
        return sec === 0 ? BUOY_RED[sh] : BUOY_W[sh];
      });
      // Thin white grab rope knotted around outer rim of buoy
      for (const [rx, ry] of [[31, 27], [39, 36], [31, 45], [22, 36]]) {
        px(rx, ry, "#dce8f5");
      }
      // Diagonal pale glass reflection streaks + smooth travelling shine across pane
      seg(23, 29, 28, 24, "#9cd0f2");
      seg(24, 32, 31, 25, "#6aa8d6");
      px(37, 45, "#6aa8d6");
      for (let y = 24; y <= 48; y++) {
        const sx = Math.round(sweep + (48 - y) * 0.55);
        if (sx >= 22 && sx <= 39) px(sx, y, "#d8f2ff");
        if (sx + 1 >= 22 && sx + 1 <= 39 && (y & 1) === 0) px(sx + 1, y, W);
      }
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
return harbor_life_ring_cabinet_16bit;
},
function(){
const cloche_felt_hat_ribbon_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#24101a", W = "#fff2f4";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const FELT = ["#521121", "#78192e", "#9e243c", "#c23b52", "#e06073"];
  const UNDER = ["#2e0914", "#450e1c", "#5e1526"];
  const RIB = ["#17131d", "#292233", "#40374f", "#605373"];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 1.1;
    const bob = Math.round(Math.sin(ph) * 0.7);
    const wave = Math.sin(ph * 2) * 0.8;
    ox = 0; oy = bob;

    // Dark velvet underside of the bell-shaped brim
    part(() => {
      ell(34, 46, 25.5, 9.2 + wave * 0.3, UNDER);
      // Slight inner head cavity shadow
      ell(34, 47.5, 16.5, 5.2, "#1c060c");
    }, K);

    // Gracefully sloping bell dome crown (felt wool texture)
    part(() => {
      area(10, 12, 58, 52, (x, y) => {
        const t = (y - 13) / 36;
        if (t < 0 || t > 1.05) return null;
        // Classic 1920s cloche silhouette: snug rounded dome flaring softly into curved brim
        let hw;
        if (t < 0.66) {
          const u = t / 0.66;
          hw = 20.5 * Math.sin(Math.pow(u, 0.56) * Math.PI * 0.5);
        } else {
          const u = (t - 0.66) / 0.39;
          hw = 20.5 + u * u * 7.8;
        }
        const cxShift = 34 + (t - 0.3) * 0.8 + (t > 0.65 ? sway * 0.45 : 0);
        const dx = x - cxShift;
        if (Math.abs(dx) > hw) return null;
        const nx = dx / (hw || 1);
        // Gently dipping scalloped front brim curve
        const brimWave = Math.cos(nx * Math.PI * 1.15) * 3.8 + Math.sin(nx * 2.5 + ph) * 0.8;
        const bottomEdge = 46.5 + brimWave;
        if (y > bottomEdge) return null;
        // Slight asymmetric dip on left cheek for vintage elegance
        const ny = (y - 26) / 20;
        const l = -0.52 * nx - 0.48 * ny + 0.45 * Math.sqrt(Math.max(0, 1 - nx * nx));
        let idx = Math.floor((l + 0.42) / 1.32 * FELT.length);
        // Soft drape crease above brim on left side
        if (t > 0.68 && t < 0.74 && Math.abs(nx) < 0.94) idx -= 1;
        // Fine brushed wool felt micro-texture
        if ((x * 17 + y * 31) % 29 === 0 && idx > 0) idx -= 1;
        if ((x * 11 + y * 23) % 37 === 0 && idx < FELT.length - 1) idx += 1;
        // Subtle stitched rim edge
        if (y > bottomEdge - 1.3) return nx < -0.15 ? "#b03048" : "#611324";
        return tone(FELT, idx);
      });
      // Soft rose-pink wool highlight sheen across upper left crown
      area(18, 17, 34, 28, (x, y) => {
        const d = ((x - 25) / 6.5) ** 2 + ((y - 22) / 4.2) ** 2;
        if (d < 0.65 && (x + y) % 2 === 0) return "#f08596";
        if (d < 0.95 && (x * 3 + y) % 5 === 0) return "#e06073";
        return null;
      });
    }, K);

    // Black grosgrain hatband hugging the cloche waist
    part(() => {
      area(13, 33, 55, 43, (x, y) => {
        const nx = (x - 34) / 20.8;
        if (Math.abs(nx) > 1) return null;
        const bandY = 36.2 + Math.cos(nx * Math.PI * 0.5) * 2.8 + sway * 0.15;
        if (Math.abs(y - bandY) > 2.2) return null;
        const ribTex = Math.round(x) % 2 === 0 ? 1 : 0;
        const lit = nx < -0.25 ? 2 : nx < 0.35 ? 1 : 0;
        return tone(RIB, lit + (y < bandY ? ribTex : 0));
      });
    }, K);

    // Side retro black bow knot with softly fluttering tails
    const bx = 46, by = 37.5;
    const flutter = Math.sin(ph * 2 - 0.5) * 1.4;
    part(() => {
      // Lower ribbon tail curving gently outward in the breeze
      poly([
        [bx, by + 1],
        [bx + 4, by + 1],
        [bx + 9 + flutter * 0.7, by + 10],
        [bx + 6 + flutter * 0.7, by + 11],
        [bx + 5 + flutter * 0.4, by + 9]
      ], RIB);
      // Secondary shorter fluttering tail
      poly([
        [bx - 2, by + 1],
        [bx + 2, by + 2],
        [bx + 1 + flutter * 0.4, by + 12],
        [bx - 3 + flutter * 0.4, by + 10]
      ], RIB);
      // Left & right folded silk bow loops
      ell(bx - 5, by - 0.5, 4.6, 3.0, RIB, -0.35);
      ell(bx + 5, by - 1.2 + flutter * 0.25, 4.8, 3.1, RIB, 0.3);
      // Center folded knot & tiny pearl hatpin accent
      ell(bx, by, 2.4, 2.5, ["#292233", "#4c415e", "#706285"]);
      px(bx - 0.6, by - 0.6, W);
    }, K);

    // Subtle vintage felt sparkle
    const tw = f % 48;
    if (tw >= 14 && tw < 20) {
      glint(24, 20, W);
      if (tw >= 16 && tw < 18) {
        glint(23, 20, "#ffd4dc"); glint(25, 20, "#ffd4dc");
        glint(24, 19, "#ffd4dc"); glint(24, 21, "#ffd4dc");
      }
    }
    if (tw >= 34 && tw < 39) {
      glint(bx + 4, by - 2, "#f0ecfa");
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
return cloche_felt_hat_ribbon_16bit;
},
function(){
const finger_cymbals_zills_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#291808", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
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
      const col = k >= r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r >= 4) {
      glint(x - 1, y - 1, W); glint(x + 1, y - 1, W);
      glint(x - 1, y + 1, W); glint(x + 1, y + 1, W);
      glint(x - 2, y - 2, c); glint(x + 2, y - 2, c);
      glint(x - 2, y + 2, c); glint(x + 2, y + 2, c);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const BRASS = ["#6b3e0a", "#a36514", "#d69422", "#f5c445", "#ffea8f"];
  const RIM = ["#4f2b06", "#875010", "#c28019", "#e8b335"];
  const STRAP = ["#751424", "#ad1f35", "#dc384a", "#f56b73"];

  function drawZill(cx, cy, ang, flip) {
    // Red elastic finger strap loop arched neatly behind the disc
    part(() => {
      const sx = cx + (flip ? 6 : -6);
      const sy = cy - 9;
      area(sx - 10, sy - 11, sx + 10, sy + 11, (x, y) => {
        const dx = (x - sx) / 8.5, dy = (y - sy) / 7.5;
        const d = dx * dx + dy * dy;
        if (d > 1 || d < 0.44) return null;
        if (flip && x < sx - 2 && y > sy + 1) return null;
        if (!flip && x > sx + 2 && y > sy + 1) return null;
        const l = -0.3 * dx - 0.65 * dy;
        return tone(STRAP, Math.floor((l + 0.7) / 1.45 * STRAP.length));
      });
    }, K);

    // Golden concave brass finger cymbal disc
    part(() => {
      // Back edge thickness rim
      ell(cx + (flip ? 2 : -2), cy + 1.5, 10.5, 15.8, RIM, ang);
      // Outer shiny brass flange
      ell(cx, cy, 10.2, 15.5, BRASS, ang);
      // Decorative concentric engraved groove ring
      const ca = Math.cos(ang), sa = Math.sin(ang);
      area(cx - 12, cy - 17, cx + 12, cy + 17, (x, y) => {
        const u = ((x - cx) * ca + (y - cy) * sa) / 7.4;
        const v = ((y - cy) * ca - (x - cx) * sa) / 11.4;
        const d = Math.sqrt(u * u + v * v);
        if (Math.abs(d - 1) < 0.08) return "#7a470c";
        if (Math.abs(d - 1.18) < 0.06 && ((Math.round(x + y)) % 2 === 0)) return "#a36514";
        return null;
      });
      // Raised central bell dome catching bright light
      ell(cx + (flip ? -1.4 : 1.4), cy - 0.5, 5.2, 7.6, ["#945810", "#cf8c1d", "#f5c445", "#fff4bd"], ang);
      // Small slot perforations where the red strap threads through
      const hx = cx + (flip ? -1.5 : 1.5);
      px(hx, cy - 3, "#54131c"); px(hx, cy + 2, "#54131c");
      // Red ribbon stitch peeking through the center slots
      px(hx, cy - 2, "#dc384a"); px(hx, cy - 1, "#ad1f35"); px(hx, cy, "#dc384a"); px(hx, cy + 1, "#ad1f35");
      // Specular metallic highlight streak
      px(cx - 3, cy - 8, W); px(cx - 2, cy - 9, "#fff7cf"); px(cx - 4, cy - 6, "#fff7cf");
    }, K);
  }

  function scene(f) {
    // 24-frame snappy rhythmic chime cycle (twice in 48 frames)
    const c = f % 24;
    let gap, angOff, flash;
    if (c < 4) { gap = 11 - c * 2; angOff = 0.06 * (4 - c); flash = -1; }
    else if (c < 6) { gap = 3; angOff = 0; flash = c === 4 ? 5 : 4; }
    else if (c < 11) { gap = 3 + (c - 5) * 1.8; angOff = (c - 5) * 0.035; flash = c < 9 ? 3 - (c - 6) : -1; }
    else { gap = 12 + Math.sin((c - 11) / 13 * Math.PI) * 1.2; angOff = 0.18; flash = -1; }

    drawZill(34 - gap, 37, -0.22 - angOff, false);
    drawZill(34 + gap, 37, 0.22 + angOff, true);

    // Crisp metallic chime star bursting cleanly where rims kiss
    if (flash >= 0) {
      star(34, 34, flash, "#ffe87a");
      if (c >= 4 && c <= 9) {
        const d = (c - 3) * 2.1;
        glint(34 - d, 24 - d * 0.6, "#fff4bd");
        glint(34 + d, 25 - d * 0.5, W);
        glint(34 - d * 0.8, 49 + d * 0.3, "#ffdb63");
        glint(34 + d * 0.8, 49 + d * 0.3, "#ffdb63");
      }
    } else {
      // Gentle sound-wave arcs while ringing out
      if (c >= 11 && c <= 16) {
        const r = c - 10;
        glint(34 - r * 1.6, 21 - r * 0.3, "#fff0a6");
        glint(34 + r * 1.6, 21 - r * 0.3, "#fff0a6");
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
return finger_cymbals_zills_16bit;
},
function(){
const stone_olive_press_house_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#291e1a", W = "#fffaf0";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const STONE = ["#9c8369", "#bda282", "#d8bf9c", "#ebd6b7"];
  const TILE = ["#7d2d21", "#a83d28", "#cc5533", "#e67c4c"];
  const MILL = ["#5c5b63", "#7d7b85", "#a3a1ad", "#c7c5cf"];
  const LEAF = ["#4f6b3e", "#6d8f52", "#93b370"];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const lanternBright = Math.sin(ph * 2) > -0.15;

    // Warm cobblestone courtyard ground pad
    part(() => {
      ell(34, 54, 25.5, 6.2, ["#6e5c4d", "#8c7763", "#ab967f"]);
      for (let i = 0; i < 18; i++) {
        const cx = 14 + (i * 9) % 40, cy = 51 + (i * 3) % 7;
        px(cx, cy, i % 2 ? "#c2ae97" : "#5c4d40");
      }
    }, K);

    // Warm sand-stone cottage walls
    part(() => {
      // Main front stone facade
      rect(13, 30, 35, 22, STONE[2]);
      // Side shadowed wall for 3D depth
      rect(48, 32, 9, 20, STONE[0]);
      // Individual ashlar sandstone masonry courses & mortar lines
      for (let y = 30; y < 52; y++) {
        const row = Math.floor((y - 30) / 4);
        const mortarY = (y - 30) % 4 === 0;
        for (let x = 13; x < 48; x++) {
          const offset = (row % 2) * 3;
          const mortarX = (x + offset) % 7 === 0;
          if (mortarY || mortarX) { px(x, y, "#8a7056"); continue; }
          const blockId = Math.floor((x + offset) / 7) + row * 5;
          let idx = (blockId % 3 === 0) ? 1 : (blockId % 4 === 0) ? 3 : 2;
          if (y < 34) idx = Math.max(0, idx - 1); // Eave overhang shadow
          if (x > 42) idx = Math.max(0, idx - 1);
          px(x, y, STONE[idx]);
        }
        for (let x = 48; x < 57; x++) {
          const mortarX = (x + (row % 2) * 2) % 5 === 0;
          px(x, y, (mortarY || mortarX) ? "#6b5542" : STONE[y < 35 ? 0 : 1]);
        }
      }
      // Corner quoins for rustic charm
      for (let y = 31; y < 51; y += 4) {
        rect(13, y, 3, 3, STONE[3]);
        rect(46, y, 2, 3, STONE[1]);
      }
      // Arched wooden press house entrance door
      area(21, 37, 31, 52, (x, y) => {
        const dx = (x - 26) / 5.1;
        if (y < 42 && dx * dx + ((y - 42) / 5) ** 2 > 1) return null;
        if (x === 21 || x === 31 || (y < 42 && dx * dx + ((y - 42) / 5) ** 2 > 0.72)) return "#6b533e";
        return (x % 2 === 0) ? "#593822" : "#784c2c";
      });
      px(29, 46, "#d9b45a"); // brass door ring
      // Small arched olive storage opening on side wall
      rect(50, 38, 4, 6, "#3b2c26");
      px(51, 39, "#5c4a40"); px(52, 39, "#786254");
      rect(49, 44, 6, 1, "#bfa588");
      // Small iron chimney peeking above terracotta roof
      rect(40, 14, 5, 8, STONE[2]);
      rect(39, 13, 7, 2, STONE[0]);
    }, K);

    // Warm terracotta barrel-tile roof
    part(() => {
      poly([[9, 32], [29, 16], [59, 21], [59, 34], [48, 34], [48, 31]], TILE);
      // Distinct scalloped barrel roof tile ridges sloping down
      for (let col = 0; col < 15; col++) {
        const rx = 11 + col * 3;
        const ryTop = col < 6 ? 30 - col * 2.2 : 17 + (col - 6) * 0.45;
        const ryBot = col < 13 ? 31 : 33;
        seg(rx, ryTop, rx - 1, ryBot, col % 2 === 0 ? "#e67c4c" : "#a83d28");
        px(rx - 1, ryBot, "#6e2519");
        if (col < 13) px(rx, ryBot - 1, "#f29f72");
      }
      // Roof ridge crest
      seg(29, 16, 58, 21, "#f2a479");
    }, K);

    // Small warm glowing wall lantern beside entrance door
    part(() => {
      rect(16, 38, 3, 2, "#362b2b");
      rect(16, 40, 3, 4, lanternBright ? "#ffef9c" : "#f0a943");
      px(17, 41, W);
      rect(15, 44, 5, 1, "#362b2b");
    }, K);
    if (lanternBright) {
      glint(17, 41, W);
      glint(15, 41, "#ffcf70"); glint(19, 41, "#ffcf70");
      glint(17, 39, "#ffda82"); glint(17, 45, "#f5a542");
    }

    // Round gray olive press millstone resting outside the cottage
    part(() => {
      // Base stone catch trough with dark olive oil sheen
      ell(41, 51, 9.2, 4.2, ["#4a4952", "#6e6c78", "#918f9c"]);
      ell(41, 50, 7.6, 2.8, ["#4d5e24", "#708531", "#98ad45"]);
      // Heavy vertical circular crushing millstone
      ell(41, 44, 6.2, 6.8, MILL);
      ell(41, 44, 5.4, 5.9, ["#75747d", "#9c9aa6", "#c4c2cc"]);
      // Central timber axle hole & horizontal grinding handle bar
      ell(41, 44, 1.8, 2.0, "#3d3330");
      seg(35, 44, 47, 44, "#6b4326");
      px(36, 43, "#9c673b"); px(46, 43, "#9c673b");
      // Glossy golden-green drop of fresh olive oil trickling down edge
      px(45, 48, "#c9db5c");
      const drip = (f % 24) / 24;
      if (drip < 0.7) px(45, 48 + Math.round(drip * 3), "#e8f285");
    }, K);

    // Gentle swaying silver-green olive branch overhanging right eave & stone corner
    const sway = Math.sin(ph) * 1.1;
    part(() => {
      seg(55, 29, 58 + sway, 37, "#594836");
      seg(58 + sway, 37, 54 + sway * 1.4, 43, "#594836");
      const leaves = [
        [54, 31], [59 + sway * 0.5, 32], [55 + sway * 0.6, 35],
        [59 + sway * 0.9, 36], [56 + sway * 1.2, 40], [53 + sway * 1.4, 43]
      ];
      for (let i = 0; i < leaves.length; i++) {
        ell(leaves[i][0], leaves[i][1], 2.2, 1.1, LEAF[i % 3]);
      }
      // Small ripe purple-black & green olives hanging from twig
      px(57 + sway, 38, "#3e2747"); px(56 + sway, 38, "#724c80");
      px(54 + sway, 34, "#7f9c46"); px(54 + sway, 33, "#b4cf72");
    }, "#2e3d24");

    // Soft small smoke puff curling gently from chimney
    const sy = Math.floor((f % 24) / 6);
    for (let k = 0; k < 2; k++) {
      const py = 11 - k * 3 - (sy % 2);
      const px0 = 42 + Math.round(Math.sin(ph + k * 1.5) * 1.5) + k;
      if (py >= 5) {
        px(px0, py, "#ede8e1");
        px(px0 + 1, py, "#d9d1c7");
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
return stone_olive_press_house_16bit;
},
function(){
const quartz_vein_cliff_wall_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141821", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, r);
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t];
      glint(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? "#b8ecff" : W;
        glint(x - k, y, col); glint(x + k, y, col);
        glint(x, y - k, col); glint(x, y + k, col);
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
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

  const ROCK = ["#232730", "#323845", "#434b5c", "#586275", "#707b91"];
  const QUARTZ = ["#8cb8db", "#bddff5", "#e3f4ff", "#ffffff"];

  // Rugged organic cliff rock silhouette with margin inside 68x68 canvas
  function inRock(x, y) {
    const x0 = 8 + Math.round(Math.sin(y * 0.25) * 1.4);
    const x1 = 59 + Math.round(Math.cos(y * 0.22) * 1.3);
    const y0 = 9 + Math.round(Math.sin(x * 0.24) * 1.4);
    const y1 = 59 + Math.round(Math.cos(x * 0.28) * 1.2);
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    // Slightly chamfer corners for craggy cliff tile silhouette
    const dx = Math.max(0, 14 - x, x - 53);
    const dy = Math.max(0, 15 - y, y - 53);
    return dx + dy <= 8;
  }

  function veinDist(x, y) {
    // Primary diagonal quartz seam running bottom-left to top-right
    const curve1 = Math.sin(x * 0.16) * 2.5 + Math.cos(x * 0.35) * 1.1;
    const d1 = Math.abs((y - (61 - x * 0.85 + curve1)));
    // Forking crystalline secondary branch near center
    const d2 = x > 22 && x < 49 ? Math.abs(y - (44 - (x - 22) * 0.28 + Math.sin(x * 0.4) * 1.2)) : 99;
    // Fine hairline upper spur
    const d3 = x > 14 && x < 34 ? Math.abs(y - (32 - (x - 14) * 0.55)) : 99;
    return { d1, d2, d3 };
  }

  function scene(f) {
    // Hard dark granite cliff body with striated rock facets
    for (let y = 7; y <= 61; y++) {
      for (let x = 7; x <= 61; x++) {
        if (!inRock(x, y)) continue;
        // Layered cliff strata + fracture planes
        const strata = Math.sin(x * 0.12 + y * 0.28) * 1.4 + Math.cos(x * 0.25 - y * 0.15) * 0.9;
        const facet = ((Math.floor(x / 7) + Math.floor(y / 6) * 3) % 4);
        let idx = facet === 0 ? 1 : facet === 1 ? 2 : facet === 2 ? 3 : 2;
        if (strata > 1.2) idx += 1;
        if (strata < -1.1) idx -= 1;
        if (y < 14) idx += 1; // Top sunlit cliff ledge
        if (y > 52) idx -= 1; // Heavy base shadow
        if (x > 52) idx -= 1;
        // Fine dark fracture lines across stone
        if (Math.abs(Math.sin(x * 0.31 + y * 0.17) + 0.1) < 0.045) idx = 0;
        // Subtle speckled mineral grain
        if ((x * 17 + y * 29) % 43 === 0) idx = Math.max(0, idx - 1);
        if ((x * 13 + y * 37) % 47 === 0) idx = Math.min(4, idx + 1);
        px(x, y, ROCK[Math.max(0, Math.min(4, idx))]);

        // Diagonal crisp quartz crystal vein cutting cleanly through cliff
        const { d1, d2, d3 } = veinDist(x, y);
        const w1 = 2.6 + Math.sin(x * 0.42) * 0.9;
        if (d1 <= w1) {
          const t = d1 / w1;
          const qIdx = t < 0.32 ? 3 : t < 0.65 ? 2 : t < 0.88 ? 1 : 0;
          px(x, y, QUARTZ[qIdx]);
        } else if (d1 <= w1 + 1.1) {
          // Dark matrix contact edge making the white vein pop crisply
          px(x, y, "#1b2029");
        }
        if (d2 <= 1.25 && d1 > w1) {
          px(x, y, d2 < 0.6 ? W : "#c9e8fa");
        }
        if (d3 <= 0.9 && d1 > w1) {
          px(x, y, d3 < 0.45 ? "#eef8ff" : "#9dc7e8");
        }
      }
    }

    // Faceted protruding hexagonal white quartz points along the diagonal seam
    const points = [
      [[17, 46], [21, 41], [23, 44], [19, 49]],
      [[29, 36], [33, 30], [36, 33], [32, 39]],
      [[42, 25], [47, 19], [50, 22], [45, 28]],
      [[38, 41], [42, 38], [44, 41], [40, 44]]
    ];
    for (const p of points) {
      poly(p, "#cce9fc");
      px(p[1][0], p[1][1], W);
      px(p[1][0] - 1, p[1][1] + 1, W);
      px(p[2][0], p[2][1], "#8cb8db");
    }

    // Crisp dark rim highlight on upper cliff lip for 3D block bevel
    for (let x = 10; x <= 57; x++) {
      for (let y = 7; y <= 14; y++) {
        if (inRock(x, y) && !inRock(x, y - 1)) {
          px(x, y, x < 35 ? "#8b98b0" : "#67738a");
          break;
        }
      }
    }

    // Sequential cascading sparkles traveling along the quartz vein line
    twinkle(f, 0, 16, 47);
    twinkle(f, 8, 25, 40);
    twinkle(f, 16, 33, 32);
    twinkle(f, 24, 43, 24);
    twinkle(f, 32, 51, 17);
    twinkle(f, 40, 40, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return quartz_vein_cliff_wall_16bit;
}
]);

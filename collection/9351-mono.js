window.pixelBatch("9351-mono",[
function(){
const mat_coal_chunks_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawCoalLump(outer, facets, ridges) {
    drawPoly(outer, () => 1, 3.0);
    for (const f of facets) {
      drawPoly(f.pts, (x, y) => {
        // Glossy obsidian coal shading: deep black ink with razor-clean woodcut specular hatching!
        if (f.mode === "top") {
          return tone(x, y, f.l + ((x - y) % 5 === 0 ? 0.18 : 0));
        }
        if (f.mode === "mid") {
          if ((x - y) % 4 === 0) return tone(x, y, f.l + 0.14);
          return tone(x, y, f.l * 0.55);
        }
        // deep shadow facet: mostly crisp black with sparse angled white shine ticks
        if ((x + y * 2) % 7 === 0 && (x & 3) === 0) return 2;
        return 1;
      }, 0);
    }
    for (const [a, b, col, w] of ridges) {
      drawLine(a[0], a[1], b[0], b[1], col, w);
    }
  }

  const base = new Uint8Array(N);

  // Subtle floor ground shadow beneath clustered coal chunks
  drawPoly([[16, 118], [76, 136], [139, 114], [90, 96]], (x, y) => tone(x, y, 0.24 + ((x + y) & 1) * 0.12), 0);

  // Back tall centerpiece coal lump
  drawCoalLump(
    [[54, 24], [92, 20], [116, 40], [114, 78], [74, 94], [42, 76], [42, 42]],
    [
      { pts: [[54, 24], [92, 20], [96, 48], [62, 54], [42, 42]], mode: "top", l: 0.42 },
      { pts: [[42, 42], [62, 54], [58, 80], [42, 76]], mode: "mid", l: 0.24 },
      { pts: [[62, 54], [96, 48], [114, 78], [74, 94], [58, 80]], mode: "dark", l: 0.08 },
      { pts: [[92, 20], [116, 40], [114, 78], [96, 48]], mode: "mid", l: 0.16 }
    ],
    [
      [[54, 24], [92, 20], 2, 2],
      [[42, 42], [54, 24], 2, 1.5],
      [[44, 44], [62, 54], 2, 2],
      [[62, 54], [95, 48], 2, 1.5],
      [[62, 54], [58, 78], 2, 1]
    ]
  );

  // Front-left chunky angled coal lump
  drawCoalLump(
    [[26, 70], [64, 62], [86, 86], [82, 118], [46, 128], [20, 108]],
    [
      { pts: [[26, 70], [64, 62], [60, 88], [28, 94]], mode: "top", l: 0.48 },
      { pts: [[28, 94], [60, 88], [46, 128], [20, 108]], mode: "mid", l: 0.20 },
      { pts: [[60, 88], [64, 62], [86, 86], [82, 118], [46, 128]], mode: "dark", l: 0.06 }
    ],
    [
      [[26, 70], [64, 62], 2, 2],
      [[28, 94], [60, 88], 2, 2],
      [[60, 88], [46, 125], 2, 1],
      [[21, 104], [28, 94], 2, 1]
    ]
  );

  // Front-right chunky glossy coal lump
  drawCoalLump(
    [[78, 74], [116, 66], [136, 88], [130, 120], [92, 130], [72, 106]],
    [
      { pts: [[78, 74], [116, 66], [118, 94], [84, 98]], mode: "top", l: 0.46 },
      { pts: [[72, 106], [78, 74], [84, 98], [92, 130]], mode: "mid", l: 0.22 },
      { pts: [[84, 98], [118, 94], [136, 88], [130, 120], [92, 130]], mode: "dark", l: 0.06 }
    ],
    [
      [[78, 74], [116, 66], 2, 2],
      [[84, 98], [118, 94], 2, 2],
      [[84, 98], [92, 126], 2, 1],
      [[118, 94], [135, 88], 2, 1]
    ]
  );

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawStreak(cx, cy, len, p) {
    if (p <= 0.1) return;
    const h = Math.round(len * p);
    drawLine(cx - h, cy + Math.round(h * 0.65), cx + h, cy - Math.round(h * 0.65), 2, 2.8);
    drawLine(cx - h + 2, cy + Math.round(h * 0.65) + 4, cx + h - 4, cy - Math.round(h * 0.65) + 4, 2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Sharp white diagonal glossy streaks flashing dramatically across coal faces!
    const p1 = pulse(f, 2, 6, 9, 15);
    if (p1 > 0.1) drawStreak(72, 36, 12, p1);
    const p2 = pulse(f, 16, 20, 23, 29);
    if (p2 > 0.1) drawStreak(46, 78, 10, p2);
    const p3 = pulse(f, 30, 34, 37, 43);
    if (p3 > 0.1) drawStreak(102, 82, 11, p3);

    // Tiny gleaming razor edge sparkle dots
    if (f % 16 < 6) {
      plot(60, 24, 2); plot(61, 24, 2); plot(60, 23, 2); plot(60, 25, 2);
      plot(59, 24, 2); plot(62, 24, 2);
    }
    if ((f + 8) % 16 < 6) {
      plot(102, 69, 2); plot(103, 69, 2); plot(102, 68, 2); plot(102, 70, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_coal_chunks_mono;
},
function(){
const mat_honeycomb_piece_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawOval(cx, cy, rx, ry, shadeFn, lw = 2.0) {
    const R = Math.max(rx, ry) + 2;
    const xa = Math.max(4, Math.floor(cx - R)), xb = Math.min(S - 5, Math.ceil(cx + R));
    const ya = Math.max(4, Math.floor(cy - R)), yb = Math.min(S - 5, Math.ceil(cy + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = shadeFn(u, v, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function hexPts(cx, cy, r) {
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.88]);
    }
    return pts;
  }

  const base = new Uint8Array(N);

  // Staggered organic honeycomb cluster positions [cx, cy, filledLevel]
  // filledLevel: 2=brimming glossy honey, 1=half-filled golden, 0=hollow dark comb
  const cells = [
    // Row 0 (top)
    [47, 36, 2], [75, 36, 1], [103, 36, 2],
    // Row 1
    [33, 57, 1], [61, 57, 2], [89, 57, 2], [117, 57, 0],
    // Row 2
    [47, 78, 2], [75, 78, 2], [103, 78, 1],
    // Row 3 (bottom front)
    [33, 99, 2], [61, 99, 2], [89, 99, 2], [117, 99, 2]
  ];

  // Thick extruded waxy honeycomb base slab beneath cells (3D depth!)
  for (const [cx, cy] of cells) {
    const p = hexPts(cx, cy + 16, 17);
    drawPoly(p, (x, y) => {
      const u = (x - cx) / 17;
      let l = 0.24 - (u > 0.1 ? 0.10 : 0);
      if ((x % 4 === 0) && l < 0.25) return 1;
      return tone(x, y, l);
    }, 2.6);
  }

  // Front crisp vertical ribbed wax walls
  for (const [cx, cy, fill] of cells) {
    const outer = hexPts(cx, cy, 17.5);
    // Sunlit golden wax outer hexagon rim
    drawPoly(outer, (x, y) => {
      const u = (x - cx) / 17, v = (y - cy) / 15;
      return tone(x, y, 0.90 - Math.max(0, v) * 0.18 - Math.max(0, u) * 0.14);
    }, 2.6);

    // Recessed inner hexagonal cell cavity
    const inner = hexPts(cx, cy, 12.2);
    drawPoly(inner, (x, y) => {
      const u = (x - cx) / 12.2, v = (y - cy) / 11;
      if (fill === 0) {
        // Empty hollowed comb cell: deep engraved recess shadow
        return tone(x, y, 0.06 + Math.max(0, v - 0.1) * 0.26);
      }
      if (fill === 1) {
        // Half-filled cell: dark top inner wall + golden pool below
        if (v < -0.15) return tone(x, y, 0.12);
        return tone(x, y, 0.56 - u * 0.18 - v * 0.12);
      }
      // Brimming glossy honey cell! Dark recessed upper-left wall rim + gleaming bright specular arc
      if (v < -0.58 || u < -0.68) return 1;
      const glint = Math.hypot(u + 0.15, v + 0.10);
      if (glint < 0.42 && v < 0.18) return 2;
      return tone(x, y, 0.62 - u * 0.22 - v * 0.18);
    }, 1.4);

    // Tiny glossy white honey meniscus dot inside brimming cells
    if (fill === 2) {
      plot(cx - 3, cy - 2, 2); plot(cx - 2, cy - 2, 2); plot(cx - 3, cy - 1, 2);
    }
  }

  // Organic honey glistening lip beads hugging lower hex bottoms smoothly
  drawOval(42, 117, 10, 4.2, (u, v) => Math.hypot(u + 0.3, v + 0.3) < 0.35 ? 2 : tone(42, 117, 0.72 - Math.max(0, v) * 0.25), 2.0);
  drawOval(98, 117, 12, 4.8, (u, v) => Math.hypot(u + 0.3, v + 0.3) < 0.35 ? 2 : tone(98, 117, 0.76 - Math.max(0, v) * 0.25), 2.0);

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    buf.set(base);

    // Left tiny honey bead pulsing gently
    const b1 = 3.6 + Math.sin(t * Math.PI * 2) * 0.8;
    drawOval(42, 123, b1 * 0.9, b1 * 1.15, (u, v) => {
      if (Math.hypot(u + 0.3, v + 0.3) < 0.38) return 2;
      return tone(42, 123, 0.68 - v * 0.25);
    }, 2.0);

    // Signature right-bottom hanging honey droplet stretching, glistening & dripping smoothly!
    const stretch = t < 0.62 ? (t / 0.62) : (1 - (t - 0.62) / 0.38);
    const dyDrop = t < 0.72 ? (t / 0.72) * 14 : 14;
    const dropR = 4.6 + Math.sin(Math.min(1, t * 1.4) * Math.PI) * 1.4;
    // Neck of honey clinging to comb rim
    drawOval(98, 119 + dyDrop * 0.28, 3.8 - stretch * 1.2, 4.5 + dyDrop * 0.35, (u, v) => {
      return tone(98, 120, 0.85 - Math.abs(u) * 0.35);
    }, 2.0);
    // Main round hanging golden teardrop
    if (t < 0.86) {
      drawOval(98, 122 + dyDrop * 0.75, dropR * 0.85, dropR * 1.12, (u, v) => {
        if (Math.hypot(u + 0.32, v + 0.32) < 0.36) return 2;
        return tone(98, 125, 0.76 - u * 0.24 - v * 0.28);
      }, 2.2);
    } else {
      // Fresh bead regrowing seamlessly
      const grow = (t - 0.86) / 0.14;
      drawOval(98, 121, 2.5 + grow * 2.1, 2.5 + grow * 2.2, (u, v) => tone(98, 121, 0.90 - v * 0.2), 2.0);
    }

    // Sequential wax & honey sparkle glints across hexagonal cells
    const s1 = pulse(f, 3, 7, 10, 16);
    if (s1 > 0.15) drawSparkle(61, 55, Math.round(7 * s1));
    const s2 = pulse(f, 19, 23, 26, 32);
    if (s2 > 0.15) drawSparkle(103, 35, Math.round(6 * s2));
    const s3 = pulse(f, 32, 36, 39, 45);
    if (s3 > 0.15) drawSparkle(96, 127, Math.round(6 * s3));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_honeycomb_piece_mono;
},
function(){
const inst_acoustic_violin_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else fillDisc(cx, cy, hr, v);
    }
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r - 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Diagonal violin axis: center (68, 86), tilted toward upper-right (-45 deg)
  const cx = 66, cy = 88;
  const ang = -0.785; // -45 deg
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const toWorld = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

  // Signed distance style classic figure-8 violin body shape in local (u=along neck, v=across)
  function inBody(u, v) {
    // Lower bout around u=-19, radius ~28; upper bout around u=+20, radius ~22; cinched waist at u=+2
    const dLow = Math.hypot((u + 20) / 28, v / 32);
    const dUp = Math.hypot((u - 19) / 22, v / 25);
    const inWaist = Math.abs(u - 1) < 16 && Math.abs(v) < 19.5;
    if (dLow > 1.0 && dUp > 1.0 && !inWaist) return false;
    // Carve smooth C-bout waist curves on left & right sides
    const cCutL = Math.hypot((u - 2) / 11, (v + 27) / 13.5);
    const cCutR = Math.hypot((u - 2) / 11, (v - 27) / 13.5);
    if (cCutL < 1.0 || cCutR < 1.0) return false;
    return true;
  }

  const base = new Uint8Array(N);

  // Back side rib thickness offset down-right (+5,+6) for lush 3D violin depth!
  {
    const idx = [], val = [];
    for (let y = 16; y <= 142; y++) {
      for (let x = 14; x <= 140; x++) {
        const dx = x - (cx + 6), dy = y - (cy + 7);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (!inBody(u, v)) continue;
        const i = y * S + x;
        idx.push(i); val.push(1); msk[i] = 1;
      }
    }
    commit(idx, val, 2.2);
  }

  // Main varnished wooden violin soundboard (upper-left highlight + deep rich engraved grain!)
  {
    const idx = [], val = [];
    for (let y = 14; y <= 140; y++) {
      for (let x = 12; x <= 138; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (!inBody(u, v)) continue;
        // Varnished domed curvature lighting (lifted mid-tone so F-holes & C-bouts pop cleanly!)
        let l = 0.72 - (v / 32) * 0.24 + (u / 42) * 0.14 - Math.abs(v / 34) * 0.12;
        // Subtle fine lengthwise spruce wood grain lines
        const grain = Math.sin(v * 0.95 + Math.sin(u * 0.08) * 0.8);
        if (grain > 0.82) l -= 0.16;
        // Glossy curved lacquer specular arcs on upper & lower bouts!
        const gLow = Math.hypot((u + 20) / 17, (v + 12) / 10);
        const gUp = Math.hypot((u - 19) / 13, (v + 10) / 8);
        if (gLow < 0.72 || gUp < 0.70) l = 0.96;
        // Softened soundboard lower-right curve
        if (v > 16) l -= (v - 16) * 0.022;
        // Crisp dark purfling inner rim edge line
        const isBorder = !inBody(u + 3, v) || !inBody(u - 3, v) || !inBody(u, v + 3) || !inBody(u, v - 3);
        const c = isBorder ? 1 : tone(x, y, l);
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, 2.8);
  }

  // Carved black F-holes flanking the bridge
  for (const side of [-1, 1]) {
    const p0 = toWorld(-11, side * 14.5), p1 = toWorld(6, side * 12.0);
    drawLine(p0[0], p0[1], p1[0], p1[1], 1, 2.6);
    const e0 = toWorld(-11, side * 12.5), e1 = toWorld(6, side * 14.0);
    fillDisc(e0[0], e0[1], 2.2, 1);
    fillDisc(e1[0], e1[1], 2.0, 1);
  }

  // Neck, ebony fingerboard, pegbox & curled scroll
  {
    const idx = [], val = [];
    for (let u = 28; u <= 86; u += 0.5) {
      const hw = u < 64 ? 4.8 : u < 78 ? 5.2 : 6.0;
      for (let v = -hw; v <= hw; v += 0.5) {
        const [wx, wy] = toWorld(u, v);
        const xi = Math.round(wx), yi = Math.round(wy);
        if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) continue;
        const i = yi * S + xi;
        if (!msk[i]) {
          idx.push(i);
          val.push(u < 64 && v < -1.5 ? 2 : 1);
          msk[i] = 1;
        }
      }
    }
    commit(idx, val, 2.2);
  }
  // Curled scroll tip circle
  const sc = toWorld(86, 0);
  fillDisc(sc[0], sc[1], 7.0, 1);
  fillDisc(sc[0] - 1, sc[1] - 1, 4.0, 2);
  fillDisc(sc[0], sc[1], 2.0, 1);

  // 4 Tuning pegs jutting cleanly from pegbox
  for (const [u, side] of [[68, -1], [74, -1], [70, 1], [76, 1]]) {
    const a = toWorld(u, side * 4), b = toWorld(u, side * 11.5);
    drawLine(a[0], a[1], b[0], b[1], 1, 2.8);
    fillDisc(b[0], b[1], 2.6, 1);
    plot(Math.round(b[0]) - 1, Math.round(b[1]) - 1, 2);
  }

  // Dark tailpiece triangle & curved chinrest at bottom bout
  const cr = toWorld(-34, -13);
  fillDisc(cr[0], cr[1], 9.0, 1);
  fillDisc(cr[0] - 1, cr[1] - 1, 6.2, tone(cr[0], cr[1], 0.25));
  const tpA = toWorld(-43, 0), tpB = toWorld(-20, -4.5), tpC = toWorld(-20, 4.5);
  drawLine(tpA[0], tpA[1], tpB[0], tpB[1], 1, 4.5);
  drawLine(tpA[0], tpA[1], tpC[0], tpC[1], 1, 4.5);
  drawLine(tpB[0], tpB[1], tpC[0], tpC[1], 1, 4.5);

  // Crisp raised paper-white bridge bar!
  const br0 = toWorld(-6, -8.5), br1 = toWorld(-6, 8.5);
  drawLine(br0[0], br0[1], br1[0], br1[1], 1, 5.2);
  drawLine(br0[0], br0[1], br1[0], br1[1], 2, 2.8);

  // 4 taut shimmering white strings stretching from tailpiece to pegbox
  for (const v of [-3.2, -1.1, 1.1, 3.2]) {
    const s0 = toWorld(-20, v), s1 = toWorld(64, v * 0.72);
    drawLine(s0[0], s0[1], s1[0], s1[1], 2, 1);
  }

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const slide = Math.sin(ph) * 19; // graceful sawing bow motion across strings!
    buf.set(base);

    // Animated violin bow angled cleanly across the strings near u=+4
    const bowU = 3 + Math.sin(ph) * 2.5;
    const bStart = toWorld(bowU - 8, -46 + slide);
    const bEnd = toWorld(bowU + 12, 46 + slide);

    // Crisp taut white bow hair ribbon (with ink outline)
    const hStart = toWorld(bowU - 5, -43 + slide);
    const hEnd = toWorld(bowU + 14.5, 42 + slide);
    drawLine(hStart[0], hStart[1], hEnd[0], hEnd[1], 1, 4.4);
    drawLine(hStart[0], hStart[1], hEnd[0], hEnd[1], 2, 1.6);

    // Ornate wooden bow stick + tip & frog end
    drawLine(bStart[0], bStart[1], bEnd[0], bEnd[1], 1, 5.4);
    drawLine(bStart[0], bStart[1], bEnd[0], bEnd[1], 2, 2.0);
    // Frog grip block near lower-left/left side of bow
    const frogA = toWorld(bowU - 8, -47 + slide), frogB = toWorld(bowU - 5, -36 + slide);
    drawLine(frogA[0], frogA[1], frogB[0], frogB[1], 1, 6.2);
    plot(Math.round(frogA[0]), Math.round(frogA[1]), 2);

    // Musical sparkles gleaming above bridge contact point & scroll
    const s1 = pulse(f, 4, 10, 14, 22);
    if (s1 > 0.15) drawSparkle(74, 70, Math.round(8 * s1));
    const s2 = pulse(f, 26, 32, 36, 44);
    if (s2 > 0.15) drawSparkle(108, 34, Math.round(7 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_violin_mono;
},
function(){
const inst_silver_trumpet_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function chromeTube(x0, y0, x1, y1, r0, r1, lw = 2.6) {
    const ax = x1 - x0, ay = y1 - y0;
    const len = Math.hypot(ax, ay) || 1;
    const nx = -ay / len, ny = ax / len;
    const R = Math.max(r0, r1) + 2;
    const xa = Math.max(4, Math.floor(Math.min(x0, x1) - R));
    const xb = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(4, Math.floor(Math.min(y0, y1) - R));
    const yb = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x - x0, py = y - y0;
        const t = clamp((px * ax + py * ay) / (len * len), 0, 1);
        const ex = x - (x0 + t * ax), ey = y - (y0 + t * ay);
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(ex, ey);
        if (d > r) continue;
        // Signed across-tube coordinate: -1 upper-left, +1 lower-right
        const s = (ex * nx + ey * ny) / (r || 1);
        // Classic chrome metallic reflection banding!
        let l = 0.56;
        if (s < -0.15 && s > -0.68) l = 0.99; // blinding white chrome crest
        else if (s >= -0.15 && s < 0.25) l = 0.22; // crisp dark reflection horizon band
        else if (s >= 0.25 && s < 0.62) l = 0.72; // bright underside bounce light
        else l = 0.16;
        const i = y * S + x;
        idx.push(i); val.push(tone(x, y, l)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawOval(cx, cy, rx, ry, shadeFn, lw = 2.6, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 2;
    const xa = Math.max(4, Math.floor(cx - R)), xb = Math.min(S - 5, Math.ceil(cx + R));
    const ya = Math.max(4, Math.floor(cy - R)), yb = Math.min(S - 5, Math.ceil(cy + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = shadeFn(u, v, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  // Build static silver trumpet body pointing boldly up-right (comfortable 83-85% occupancy!)
  const base = new Uint8Array(N);

  // Lower curved tuning slide loop
  chromeTube(43, 117, 89, 88, 5.0, 5.0, 2.5);
  chromeTube(33, 105, 43, 117, 4.8, 4.8, 2.4);
  chromeTube(78, 76, 89, 88, 4.8, 4.8, 2.4);

  // Main upper leadpipe from mouthpiece toward wide flared bell
  chromeTube(29, 106, 87, 68, 5.2, 6.8, 2.6);

  // Mouthpiece cup on lower-left tip
  chromeTube(23, 111, 33, 104, 5.8, 3.8, 2.4);
  drawOval(22, 112, 4.2, 7.6, (u, v, x, y) => {
    if (Math.hypot(u, v) < 0.42) return 1;
    return tone(x, y, v < 0 ? 0.96 : 0.40);
  }, 2.4, -0.58);

  // Wide flared silver trumpet bell cone sweeping up-right!
  chromeTube(74, 75, 105, 55, 8.2, 20.0, 2.6);

  // Bell flared rim oval mouth (dark concentric cavity contrasting gleaming bright outer lip!)
  drawOval(106, 54, 15.5, 26.8, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    if (r > 0.78) return tone(x, y, v < 0.1 ? 0.99 : 0.56);
    if (r > 0.55) return tone(x, y, 0.34 - v * 0.18 + (u < -0.2 ? 0.25 : 0));
    if (r > 0.30) return tone(x, y, 0.10 + (u < -0.1 ? 0.18 : 0));
    return 1; // dark acoustic throat inside bell
  }, 2.6, -0.56);

  // Small top pinky hook ring & valve braces
  chromeTube(48, 84, 54, 73, 2.1, 2.1, 1.8);

  base.set(buf);

  const valves = [
    [49, 80, 62, 100, 0],
    [60, 72, 73, 92, 16],
    [71, 64, 84, 84, 32]
  ];

  // Musical sparkling star notes bursting neatly from the flared bell!
  const notes = [
    [114, 46, 0, 0.85],
    [119, 60, 12, 0.75],
    [112, 34, 24, 0.80],
    [122, 43, 36, 0.75]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(base);

    // 3 piston valve casings with animated pearl finger-button presses!
    for (let k = 0; k < valves.length; k++) {
      const [vx0, vy0, vx1, vy1, lag] = valves[k];
      chromeTube(vx0, vy0, vx1, vy1, 5.0, 5.0, 2.5);
      const press = Math.sin(ph - k * 1.4) > 0.65 ? 3.2 : 0;
      const bx = vx0 - 4 + press * 0.55;
      const by = vy0 - 6.0 + press * 0.83;
      chromeTube(vx0, vy0, bx, by, 2.5, 2.5, 1.8);
      fillDisc(bx - 1, by - 1.5, 4.2, 1);
      fillDisc(bx - 1, by - 1.5, 2.2, 2);
    }

    // Gleaming fanfare star bursts launching outward inside safe frame bounds!
    for (const [ox, oy, lag, sc] of notes) {
      const t = ((f - lag + 48) % 48) / 48;
      if (t < 0.72) {
        const u = t / 0.72;
        const sx = Math.round(ox + u * 16);
        const sy = Math.round(oy - u * 13 + Math.sin(u * Math.PI * 2) * 2.5);
        const r = Math.round(6.5 * sc * Math.sin(u * Math.PI));
        if (r >= 2) drawSparkle(sx, sy, r);
      }
    }

    // Crisp rim glint twinkling across bell lip
    if (f % 24 < 10) {
      const r = Math.round(6 * Math.sin((f % 24) / 10 * Math.PI));
      if (r >= 2) drawSparkle(102, 28, r);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_trumpet_mono;
},
function(){
const inst_blue_harmonica_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Tilted local harmonica coordinate frame centered at (78, 78)
  const cx = 78, cy = 78;
  const ang = -0.45; // lively angled blues harmonica silhouette
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const toWorld = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

  function drawRectLocal(u0, v0, u1, v1, shadeFn, lw = 2.4) {
    const pts = [toWorld(u0, v0), toWorld(u1, v0), toWorld(u1, v1), toWorld(u0, v1)];
    drawPoly(pts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      return shadeFn(u, v, x, y);
    }, lw);
  }

  const base = new Uint8Array(N);

  // Subtle floor shadow under tilted harmonica
  drawPoly([toWorld(-56, 26), toWorld(56, 26), toWorld(62, 34), toWorld(-48, 34)],
    (x, y) => tone(x, y, 0.25 + ((x + y) & 1) * 0.12), 0);

  // Lower dark metallic cover plate edge peeking beneath mouthpiece comb
  drawRectLocal(-60, 12, 60, 26, (u, v, x, y) => {
    const t = (v - 12) / 14;
    let l = 0.24 - t * 0.14;
    if (Math.abs(u) > 49) l -= 0.08;
    if (t > 0.72) l = 0.12;
    return tone(x, y, l);
  }, 2.8);

  // Central silver/chrome mouthpiece comb housing with 10 crisp dark square holes!
  drawRectLocal(-61, -2, 61, 13, (u, v, x, y) => {
    // Gleaming chrome horizontal frame lip
    let l = v < 1 || v > 10 ? 0.96 : 0.74;
    // 10 recessed mouthpiece holes cleanly spaced across u=-48..+48
    if (v > 0.5 && v < 10.5 && Math.abs(u) < 50) {
      const cell = ((u + 50) / 100) * 10;
      const frac = cell - Math.floor(cell);
      if (frac > 0.18 && frac < 0.82) return 1; // crisp dark air chamber hole!
      return 2; // razor-clean chrome divider tooth!
    }
    if (Math.abs(u) >= 50) {
      // End plate brass/silver screw rivet caps
      const r = Math.hypot(Math.abs(u) - 55.5, v - 5.5);
      if (r < 3.0) return r < 1.2 ? 1 : 2;
      l = 0.38;
    }
    return tone(x, y, l);
  }, 2.6);

  // Upper domed blue enameled cover plate (smooth airy Bayer blue-tone metallic gradient!)
  drawRectLocal(-61, -27, 61, -1, (u, v, x, y) => {
    const vn = clamp((v + 27) / 26, 0, 1);
    const un = clamp((u + 61) / 122, 0, 1);
    let l = 0.56 - vn * 0.24 - Math.abs(un - 0.38) * 0.16;
    // Sleek lengthwise brushed metallic reflection band across curved top crown
    if (vn > 0.10 && vn < 0.34) l = 0.94;
    else if (vn >= 0.34 && vn < 0.44) l = 0.72;
    // Engraved decorative border frame lines & vintage filigree ticks!
    if (vn > 0.48 && vn < 0.86 && Math.abs(u) < 42) {
      if (Math.abs(v + 12) < 1.1 || Math.abs(v + 17) < 1.1) return 2;
      if (Math.abs(u) < 34 && Math.abs(v + 14.5) < 2.0 && ((Math.round(u) % 6) === 0)) return 1;
    }
    // End embossed cover plate rivet screws
    const sr = Math.hypot(Math.abs(u) - 53, v + 13);
    if (sr < 3.4) return sr < 1.5 ? 1 : 2;
    // Crisp dark stamped rim crease along lower lip of top cover
    if (vn > 0.90) l = 0.12;
    if (Math.abs(u) > 56) l -= 0.22;
    return tone(x, y, l);
  }, 2.8);

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweepU = -66 + (f / 48) * 136; // gliding highlight moving smoothly left->right across all 10 holes!
    buf.set(base);

    // Animated sleek metallic sheen racing across mouthpiece & enameled cover plate
    for (let v = -25; v <= 12; v++) {
      for (let uOff = -6; uOff <= 6; uOff++) {
        const u = sweepU + uOff - v * 0.28;
        if (Math.abs(u) > 56) continue;
        const [wx, wy] = toWorld(u, v);
        const xi = Math.round(wx), yi = Math.round(wy);
        if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) continue;
        const i = yi * S + xi;
        if (base[i] === 0) continue;
        if (Math.abs(uOff) < 3.2) buf[i] = 2;
        else if (bayer(xi, yi) > 0.55) buf[i] = 2;
      }
    }

    // Sparkle star popping cleanly as sheen hits mouthpiece holes
    const sp1 = pulse(f, 8, 12, 16, 22);
    if (sp1 > 0.15) {
      const p = toWorld(-26, 2);
      drawSparkle(Math.round(p[0]), Math.round(p[1]), Math.round(7 * sp1));
    }
    const sp2 = pulse(f, 26, 30, 34, 40);
    if (sp2 > 0.15) {
      const p = toWorld(34, -14);
      drawSparkle(Math.round(p[0]), Math.round(p[1]), Math.round(8 * sp2));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_blue_harmonica_mono;
},
function(){
const inst_red_maracas_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Draw one festive wooden maraca pivoting around handle grip (px, py) at angle ang
  function drawMaraca(px, py, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const toWorld = (u, v) => [px + u * ca - v * sa, py + u * sa + v * ca];

    // 1. Tapered wooden handle (comfortable 82% occupancy across all shake frames!)
    const hIdx = [], hVal = [];
    for (let v = 10; v >= -40; v -= 0.5) {
      const t = (10 - v) / 50;
      const knob = v > 3 ? 2.0 * Math.sin(((v - 3) / 7) * Math.PI * 0.7) : 0;
      const hw = 5.6 - t * 1.0 + knob;
      for (let u = -hw; u <= hw; u += 0.5) {
        const [wx, wy] = toWorld(u, v);
        const xi = Math.round(wx), yi = Math.round(wy);
        if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) continue;
        const i = yi * S + xi;
        if (msk[i]) continue;
        const nx = u / hw;
        let l = 0.78 - nx * 0.36 - (nx > 0.35 ? 0.22 : 0);
        if (nx < -0.25 && nx > -0.68) l = 0.96;
        if (Math.abs(v + 33) < 2.2) l = 0.24;
        hIdx.push(i); hVal.push(tone(xi, yi, l)); msk[i] = 1;
      }
    }
    commit(hIdx, hVal, 2.6);

    // 2. Plump ovoid maraca head with signature festive zigzag & triple stripe bands!
    const headCy = -60;
    const rx = 22.5, ry = 27.5;
    const bIdx = [], bVal = [];
    for (let v = headCy - ry - 1; v <= headCy + ry + 1; v += 0.5) {
      for (let u = -rx - 1; u <= rx + 1; u += 0.5) {
        // Slightly pear-shaped maraca taper toward the handle base
        const vn = (v - headCy) / ry;
        const taper = vn > 0 ? (1 - vn * 0.22) : (1 + Math.abs(vn) * 0.04);
        const un = u / (rx * taper);
        const r2 = un * un + vn * vn;
        if (r2 > 1.0) continue;
        const [wx, wy] = toWorld(u, v);
        const xi = Math.round(wx), yi = Math.round(wy);
        if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) continue;
        const i = yi * S + xi;
        if (msk[i]) continue;

        const nz = Math.sqrt(Math.max(0, 1 - r2));
        const ndl = clamp(-0.42 * un - 0.52 * vn + 0.74 * nz, 0, 1);

        let c;
        // Equatorial festive stripe decoration!
        const zz = Math.abs((((un + 2) * 3.8) % 1) - 0.5) * 2;
        if (Math.abs(vn + 0.05) < 0.08) {
          c = 1;
        } else if (vn >= -0.05 && vn < 0.16) {
          if (Math.abs(vn - (0.01 + zz * 0.12)) < 0.045) c = 1;
          else c = tone(xi, yi, 0.90 - Math.max(0, un) * 0.22);
        } else if (vn >= 0.16 && vn < 0.34) {
          const hatch = ((Math.round(u + v) % 4) === 0) ? 1 : 0;
          c = hatch ? 1 : tone(xi, yi, 0.44 + ndl * 0.28);
        } else if (Math.abs(vn - 0.34) < 0.06) {
          c = 1;
        } else {
          // Cheerful lacquered "red" painted wood upper/lower dome (lifted mid-tone!)
          let l = 0.28 + ndl * 0.44;
          if (Math.hypot(un + 0.34, vn + 0.34) < 0.30 && vn < 0) l = 0.98;
          else if (Math.hypot(un + 0.26, vn + 0.52) < 0.14) l = 0.98;
          if (ndl < 0.22 && ((xi + yi) % 3 === 0)) c = 1;
          else c = tone(xi, yi, l);
        }
        bIdx.push(i); bVal.push(c); msk[i] = 1;
      }
    }
    commit(bIdx, bVal, 2.8);
  }

  function drawShakeTicks(cx, cy, side, show) {
    if (!show) return;
    for (let k = -1; k <= 1; k++) {
      const a = (side < 0 ? Math.PI : 0) + k * 0.36 - side * 0.30;
      const x0 = cx + Math.cos(a) * 28;
      const y0 = cy + Math.sin(a) * 28;
      const x1 = cx + Math.cos(a) * 35;
      const y1 = cy + Math.sin(a) * 35;
      drawLine(x0, y0, x1, y1, 1, 2.4);
      drawLine(x0, y0, x1, y1, 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0); msk.fill(0);

    // Alternating brisk shake: left shakes on beat 1, right shakes on beat 2!
    const rockL = Math.sin(ph * 2) * (Math.sin(ph) > 0 ? 0.14 : 0.04);
    const rockR = Math.sin(ph * 2 + Math.PI) * (Math.sin(ph) < 0 ? 0.14 : 0.04);
    const bounceL = Math.max(0, Math.sin(ph)) * -3.5;
    const bounceR = Math.max(0, -Math.sin(ph)) * -3.5;

    // Crossed handles pivoted near bottom center
    drawMaraca(71, 114 + bounceR, 0.40 + rockR);
    drawMaraca(85, 114 + bounceL, -0.40 + rockL);

    // Crisp shake lines & sparkles kept safely inside 84% box!
    drawShakeTicks(51, 58 + bounceL, -1, Math.sin(ph) > 0.35);
    drawShakeTicks(105, 58 + bounceR, 1, Math.sin(ph) < -0.35);

    if (f >= 3 && f <= 9) {
      drawSparkle(36, 36, Math.round(6 * Math.sin(((f - 3) / 6) * Math.PI)));
    }
    if (f >= 15 && f <= 21) {
      drawSparkle(120, 34, Math.round(6 * Math.sin(((f - 15) / 6) * Math.PI)));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_red_maracas_mono;
},
function(){
const inst_silver_triangle_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function chromeBar(x0, y0, x1, y1, r, lw = 2.6) {
    const ax = x1 - x0, ay = y1 - y0;
    const len = Math.hypot(ax, ay) || 1;
    const nx = -ay / len, ny = ax / len;
    const xa = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const xb = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const ya = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const yb = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x - x0, py = y - y0;
        const t = clamp((px * ax + py * ay) / (len * len), 0, 1);
        const ex = x - (x0 + t * ax), ey = y - (y0 + t * ay);
        if (Math.hypot(ex, ey) > r) continue;
        const s = (ex * nx + ey * ny) / r;
        let l = s < -0.15 ? 0.98 : s < 0.28 ? 0.28 : 0.72;
        if (s > 0.72) l = 0.14;
        const i = y * S + x;
        idx.push(i); val.push(tone(x, y, l)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawRippleArc(cx, cy, r, a0, a1) {
    const steps = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r));
    // Ink halo pass then crisp white chime ripple pass
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= steps; i++) {
        if (i % 5 === 4) continue; // delicate shimmering dashed wave
        const a = a0 + (a1 - a0) * (i / steps);
        const x = Math.round(cx + Math.cos(a) * r);
        const y = Math.round(cy + Math.sin(a) * r);
        if (pass === 0) {
          plot(x - 1, y, 1); plot(x + 1, y, 1);
          plot(x, y - 1, 1); plot(x, y + 1, 1);
        } else {
          plot(x, y, 2);
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r - 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0); msk.fill(0);

    // Impact occurs cleanly at f = 6, followed by acoustic tremor + expanding silver ripples!
    const struck = f >= 6 && f <= 26;
    const damp = struck ? Math.exp(-(f - 6) * 0.16) : 0;
    const tremor = struck ? Math.sin((f - 6) * 2.5) * damp * 1.8 : 0;

    // 1. Braided blue-tone hanging cord loop at the apex!
    const topX = 68 + tremor * 0.3, topY = 44;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const cx = topX + Math.cos(a) * 8.5;
        const cy = 28 + Math.sin(a) * 14.5;
        const twist = (i % 4 < 2) ? 2 : 1;
        const r = pass === 0 ? 4.4 : 2.1;
        const rn = Math.ceil(r);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.3) {
              plot(Math.round(cx + dx), Math.round(cy + dy), pass === 0 ? 1 : twist);
            }
          }
        }
      }
    }

    // 2. Gleaming equilateral silver triangle rods (with iconic acoustic gap at bottom-right!)
    const A = [topX, topY];
    const B = [23 + tremor, 128];
    const C = [114 + tremor, 128];
    const Cgap = [104 + tremor, 111]; // signature open acoustic corner!

    // Bottom horizontal bar
    chromeBar(B[0], B[1], C[0], C[1], 5.6, 2.8);
    // Left angled bar
    chromeBar(B[0], B[1], A[0], A[1], 5.6, 2.8);
    // Right angled bar stopping cleanly before bottom corner to leave crisp open gap!
    chromeBar(A[0], A[1], Cgap[0], Cgap[1], 5.6, 2.8);

    // Subtle crisp cord knot binding the apex joint
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6, dy / 5);
        if (d < 1.0) plot(Math.round(topX + dx), Math.round(topY - 2 + dy), d > 0.65 ? 1 : tone(topX + dx, topY + dy, 0.42));
      }
    }

    // 3. Expanding concentric silver chime ripple waves radiating outward after strike!
    if (f >= 6 && f <= 30) {
      const u1 = (f - 6) / 24;
      drawRippleArc(96, 94, 14 + u1 * 34, -1.0, 0.9);
      if (f >= 11 && f <= 32) {
        const u2 = (f - 11) / 21;
        drawRippleArc(96, 94, 10 + u2 * 30, 2.1, 3.8);
        drawRippleArc(96, 94, 12 + u2 * 26, -1.2, 0.7);
      }
    }

    // 4. Tapered metal beater rod swinging in to tap the right bar ("Tiiiing!")
    let swing;
    if (f < 6) {
      swing = 1 - Math.pow(f / 6, 1.5); // winds up & strikes sharply at f=6
    } else if (f < 18) {
      swing = Math.sin(((f - 6) / 12) * Math.PI * 0.5) * 1.15; // crisp rebound away
    } else {
      swing = 1.15 - ((f - 18) / 18) * 0.15; // poised to loop back cleanly
    }
    const bx0 = 96 + swing * 12;
    const by0 = 94 - swing * 10;
    const bx1 = bx0 + 34;
    const by1 = by0 - 30;
    chromeBar(bx0, by0, bx1, by1, 3.8, 2.6);
    // Dark knurled rubber handle tip on upper-right end of beater
    chromeBar(bx1 - 9, by1 + 8, bx1 + 2, by1 - 2, 4.4, 2.6);

    // Chime flash star bursting at impact point!
    if (f >= 6 && f <= 16) {
      const p = Math.sin(((f - 6) / 10) * Math.PI);
      drawSparkle(96, 94, Math.round(11 * p));
    }
    if (f >= 18 && f <= 28) {
      const p = Math.sin(((f - 18) / 10) * Math.PI);
      drawSparkle(26, 126, Math.round(6 * p));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_triangle_mono;
},
function(){
const inst_wooden_recorder_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r - 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function drawNoteMote(cx, cy, r) {
    fillDisc(cx, cy, r + 1.4, 1);
    fillDisc(cx, cy, r, 2);
  }

  // Diagonal soprano recorder: foot at lower-left, beak mouthpiece at upper-right!
  const cx = 74, cy = 80;
  const ang = -0.785; // -45 deg
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const toWorld = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

  const base = new Uint8Array(N);

  // Subtle tapered wood + ivory/cream two-tone recorder tube
  {
    const idx = [], val = [];
    for (let u = -66; u <= 66; u += 0.4) {
      // Tube radius widens slightly toward foot, flares nicely at decorative rings, tapers sharply at beak
      let hw = 8.4 + ((-u + 66) / 132) * 3.8;
      if (u > 48) hw = Math.max(4.6, 8.6 - (u - 48) * 0.22); // sloped mouthpiece beak
      if (Math.abs(u + 44) < 5.5) hw += 3.2; // cream foot joint collar ring
      if (Math.abs(u - 25) < 5.0) hw += 2.8; // cream middle joint collar ring
      if (Math.abs(u + 61) < 5.0) hw += 1.6; // flared foot bell rim

      const isCream = (u > 20 && u < 66) || (u < -48);
      for (let v = -hw; v <= hw; v += 0.4) {
        const [wx, wy] = toWorld(u, v);
        const xi = Math.round(wx), yi = Math.round(wy);
        if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) continue;
        const i = yi * S + xi;
        if (msk[i]) continue;

        const vn = v / hw;
        const z = Math.sqrt(Math.max(0, 1 - vn * vn));
        let c;
        if (isCream) {
          // Luminous warm ivory/cream bands!
          let l = 0.68 + clamp(-0.55 * vn + 0.72 * z, 0, 1) * 0.38;
          if (vn < 0.05 && vn > -0.78) l = 0.99;
          if (vn > 0.52) l -= (vn - 0.52) * 0.90;
          // Crisp ring divider grooves
          if (Math.abs(u - 20.5) < 1.2 || Math.abs(u - 29.5) < 1.2 || Math.abs(u + 48.5) < 1.2 || Math.abs(u + 39.5) < 1.2) {
            c = 1;
          } else {
            c = tone(xi, yi, l);
          }
        } else {
          // Rich engraved brown-wood middle barrel with subtle lengthwise wood grain!
          let l = 0.24 + clamp(-0.52 * vn + 0.72 * z, 0, 1) * 0.54;
          if (vn < -0.25 && vn > -0.62) l = 0.92; // glossy wood highlight streak
          if (Math.sin(v * 1.45 + Math.sin(u * 0.14)) > 0.72) l -= 0.20;
          if (vn > 0.55) l -= (vn - 0.55) * 0.65;
          c = tone(xi, yi, l);
        }
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, 2.8);
  }

  // Iconic dark rectangular windway labium opening on upper cream head joint!
  for (let u = 33; u <= 45; u += 0.5) {
    for (let v = -4.2; v <= 3.6; v += 0.5) {
      const [wx, wy] = toWorld(u, v);
      plot(Math.round(wx), Math.round(wy), 1);
    }
  }
  const wp = toWorld(39, -3.5);
  plot(Math.round(wp[0]), Math.round(wp[1]), 2);

  // Dark oval bore opening visible at flared lower-left foot joint
  for (let dv = -6.5; dv <= 6.5; dv += 0.4) {
    for (let du = -3.0; du <= 3.0; du += 0.4) {
      if ((du * du) / 9 + (dv * dv) / 42 <= 1) {
        const [wx, wy] = toWorld(-65 + du, dv);
        plot(Math.round(wx), Math.round(wy), 1);
      }
    }
  }

  // Neat line of 7 circular dark finger holes (with tiny crisp bottom white bevel rim!)
  const holes = [-30, -21, -12, -3, 6, 14];
  for (const hu of holes) {
    const [hx, hy] = toWorld(hu, -0.5);
    fillDisc(hx, hy, 3.0, 2);
    fillDisc(hx, hy, 2.5, 1);
  }
  // Tiny double bottom hole on foot joint
  const [fx, fy] = toWorld(-40, 2.0);
  fillDisc(fx, fy, 2.2, 1);

  base.set(buf);

  const motes = [
    [98, 48, 0, 2.2],
    [108, 38, 12, 2.8],
    [90, 34, 24, 2.0],
    [118, 28, 34, 2.4]
  ];

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Gentle floating musical white light motes drifting upward from windway & mouthpiece!
    for (const [ox, oy, lag, rad] of motes) {
      const t = ((f - lag + 48) % 48) / 48;
      if (t < 0.78) {
        const u = t / 0.78;
        const x = ox + Math.sin(u * Math.PI * 2 + lag) * 5;
        const y = oy - u * 26;
        const r = rad * Math.sin(u * Math.PI);
        if (r > 0.7) drawNoteMote(x, y, r);
      }
    }

    // Crisp musical twinkle sparkles above labium & foot joint
    const s1 = pulse(f, 4, 9, 13, 20);
    if (s1 > 0.15) drawSparkle(102, 42, Math.round(7 * s1));
    const s2 = pulse(f, 22, 27, 31, 38);
    if (s2 > 0.15) drawSparkle(80, 24, Math.round(6 * s2));
    const s3 = pulse(f, 34, 39, 42, 47);
    if (s3 > 0.15) drawSparkle(38, 122, Math.round(6 * s3));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wooden_recorder_mono;
},
function(){
const inst_red_accordion_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawRect(x0, y0, x1, y1, shadeFn, lw = 2.6, rad = 4) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        // Soft rounded corner mask
        const dx = Math.max(0, (xa + rad) - x, x - (xb - rad));
        const dy = Math.max(0, (ya + rad) - y, y - (yb - rad));
        if (dx * dx + dy * dy > rad * rad + 0.3) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r - 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Breathing squeeze: central bellows expand & compress cleanly!
    const stretch = Math.sin(ph) * 11; // -11..+11 px each side? Let's keep total width 114..136px!
    const bHalf = Math.round(21 + stretch * 0.50); // 15..27 -> bellows width 30..54
    const fan = stretch * 0.22;

    const yTop = 32;
    const yBot = 124;
    const bx0 = 78 - bHalf;
    const bx1 = 78 + bHalf;

    buf.fill(0); msk.fill(0);

    // Subtle ground shadow beneath accordion
    drawRect(bx0 - 35, yBot - 2, bx1 + 35, yBot + 7, (x, y) => tone(x, y, 0.26), 0, 4);

    // 1. Central pleated white accordion bellows! (razor-sharp alternating ridges & valleys!)
    const pleats = 8;
    {
      const idx = [], val = [];
      for (let y = yTop + 4; y <= yBot - 4; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const curHalf = bHalf + (1 - v) * fan * 0.8;
        const left = Math.round(78 - curHalf), right = Math.round(78 + curHalf);
        for (let x = left; x <= right; x++) {
          const u = (x - left) / Math.max(1, right - left);
          const p = u * pleats;
          const frac = p - Math.floor(p);
          let c;
          if (frac < 0.16 || frac > 0.88) c = 1; // crisp deep dark valley fold crease
          else if (frac < 0.45) c = 2; // blazing paper-white sunlit ridge side
          else c = tone(x, y, 0.56 - (v > 0.72 ? 0.22 : 0)); // shaded back slope of pleat
          // Subtle top/bottom bellows cloth binding edge
          if (y < yTop + 8 || y > yBot - 8) c = 1;
          const i = y * S + x;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
      commit(idx, val, 2.8);
    }

    // 2. Left bass casing (deep lacquered red woodcut finish + bright silver trim + round bass buttons!)
    const lx0 = bx0 - 36, lx1 = bx0 + 2;
    drawRect(lx0, yTop, lx1, yBot, (x, y) => {
      const u = (x - lx0) / (lx1 - lx0);
      const v = (y - yTop) / (yBot - yTop);
      let l = 0.24 + (1 - u) * 0.18 + (v < 0.25 ? 0.18 : 0);
      if (v < 0.12 && u > 0.1 && u < 0.9) l = 0.90; // glossy top bevel!
      if (u > 0.80) l = 0.82; // bright silver trim lip flanking bellows
      if (u > 0.90) l = 0.14;
      if (v > 0.88) l = 0.10;
      if (((x + y) % 3 === 0) && l < 0.34) return 1;
      return tone(x, y, l);
    }, 3.0, 6);

    // 2 neat columns of crisp white round bass buttons on left cabinet!
    for (let row = 0; row < 6; row++) {
      const by = yTop + 18 + row * 12;
      fillDisc(lx0 + 12, by, 3.6, 1);
      fillDisc(lx0 + 12, by, 2.1, 2);
      fillDisc(lx0 + 22, by + 3, 3.6, 1);
      fillDisc(lx0 + 22, by + 3, 2.1, 2);
    }

    // 3. Right treble casing (iconic red body + crisp piano keyboard column!)
    const rx0 = bx1 - 2, rx1 = bx1 + 38;
    drawRect(rx0, yTop, rx1, yBot, (x, y) => {
      const u = (x - rx0) / (rx1 - rx0);
      const v = (y - yTop) / (yBot - yTop);
      let l = 0.22 + (u < 0.5 ? 0.14 : -0.06) + (v < 0.20 ? 0.20 : 0);
      if (v < 0.12 && u > 0.1 && u < 0.9) l = 0.90;
      if (u < 0.16) l = 0.82; // silver trim flanking bellows
      if (u > 0.86) l -= 0.12;
      // Decorative perforated silver speaker grille slots along far-right edge
      if (u > 0.62 && u < 0.84 && v > 0.16 && v < 0.84) {
        if ((y % 7) < 3) return 1;
        l = 0.72;
      }
      if (((x - y) % 3 === 0) && l < 0.34) return 1;
      return tone(x, y, l);
    }, 3.0, 6);

    // Iconic vertical piano keyboard strip right on the treble cabinet!
    const kx0 = rx0 + 6, kx1 = rx0 + 21;
    const keys = 8;
    const kh = (yBot - 16 - (yTop + 16)) / keys;
    const activeKey = Math.floor((f / 48) * keys) % keys;
    for (let k = 0; k < keys; k++) {
      const ky0 = Math.round(yTop + 16 + k * kh);
      const ky1 = Math.round(ky0 + kh - 1);
      const pressed = k === activeKey;
      for (let y = ky0; y <= ky1; y++) {
        for (let x = kx0; x <= kx1; x++) {
          if (y === ky0 || y === ky1 || x === kx0 || x === kx1) plot(x, y, 1);
          else plot(x, y, pressed ? tone(x, y, 0.58) : 2);
        }
      }
      // Sharp black accidental keys nestled between white keys
      if (k !== 2 && k !== 6 && k < keys - 1) {
        for (let y = ky1 - 2; y <= ky1 + 2; y++) {
          for (let x = kx0 + 7; x <= kx1; x++) plot(x, y, 1);
        }
      }
    }

    // Crisp musical sparkle notes popping joyfully as bellows expand!
    if (stretch > 2) {
      drawSparkle(78, 18, Math.round(6 * (stretch / 11)));
    }
    if (stretch < -2) {
      drawSparkle(rx1 - 8, 22, Math.round(6 * (-stretch / 11)));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_red_accordion_mono;
},
function(){
const inst_brass_cymbals_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER_FLAT = new Float32Array([
    0.5 / 16, 8.5 / 16, 2.5 / 16, 10.5 / 16,
    12.5 / 16, 4.5 / 16, 14.5 / 16, 6.5 / 16,
    3.5 / 16, 11.5 / 16, 1.5 / 16, 9.5 / 16,
    15.5 / 16, 7.5 / 16, 13.5 / 16, 5.5 / 16
  ]);
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const idxBuf = new Int32Array(N);
  const valBuf = new Uint8Array(N);
  const grooveLUT = new Uint8Array(257);
  for (let i = 0; i <= 256; i++) {
    grooveLUT[i] = Math.sin((i / 256) * 46) > 0.72 ? 1 : 0;
  }

  function makeDisc(lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    const dx = [];
    const dy = [];
    for (let y = -rn; y <= rn; y++) {
      for (let x = -rn; x <= rn; x++) {
        if (x * x + y * y <= r2) {
          dx.push(x);
          dy.push(y);
        }
      }
    }
    return {
      dx: Int8Array.from(dx),
      dy: Int8Array.from(dy),
      len: dx.length
    };
  }
  const discEdge = makeDisc(2.2);
  const discMain = makeDisc(3.0);

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function tone(x, y, light) {
    if (light >= 0.97) return 2;
    if (light <= 0.03) return 1;
    return light > BAYER_FLAT[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function commit(count, disc) {
    const ddx = disc.dx;
    const ddy = disc.dy;
    const dlen = disc.len;
    for (let k = 0; k < count; k++) {
      const i = idxBuf[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const cx = i % S;
      const cy = (i / S) | 0;
      for (let d = 0; d < dlen; d++) {
        const nx = cx + ddx[d];
        const ny = cy + ddy[d];
        if (nx < 3 || ny < 3 || nx > S - 4 || ny > S - 4) continue;
        const ni = ny * S + nx;
        if (!msk[ni]) buf[ni] = 1;
      }
    }
    for (let k = 0; k < count; k++) {
      const i = idxBuf[k];
      buf[i] = valBuf[k];
      msk[i] = 0;
    }
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    const rn = w <= 1 ? 0 : Math.ceil(hr);
    const hr2 = hr * hr + 0.35;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        for (let dy = -rn; dy <= rn; dy++) {
          const dy2 = dy * dy;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy2 <= hr2) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawCymbal(cx, cy, side, rot, gleamPhase) {
    const rx = 29, ry = 53;
    const invRx = 1 / rx, invRy = 1 / ry;
    const icx = Math.round(cx), icy = Math.round(cy);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const dux = ca * invRx, duy = sa * invRx;
    const dvx = -sa * invRy, dvy = ca * invRy;
    const gx = Math.cos(gleamPhase * 2 + 0.5);
    const gy = Math.sin(gleamPhase * 2 + 0.5);
    const bx = icx - side * 5;
    const by = icy + 2;

    // Back rim edge thickness peeking behind facing side
    let count = 0;
    const yStart = -ry - 2, yEnd = ry + 2;
    const xStart = -rx - 2, xEnd = rx + 2;
    for (let dy = yStart; dy <= yEnd; dy++) {
      const wy = by + dy;
      if (wy < 4 || wy > S - 5) continue;
      const row = wy * S;
      let u = xStart * dux + dy * duy;
      let v = xStart * dvx + dy * dvy;
      for (let dx = xStart; dx <= xEnd; dx++, u += dux, v += dvx) {
        if (u * u + v * v > 1) continue;
        const wx = bx + dx;
        if (wx < 4 || wx > S - 5) continue;
        const i = row + wx;
        idxBuf[count] = i;
        valBuf[count] = 1;
        msk[i] = 1;
        count++;
      }
    }
    commit(count, discEdge);

    // Main gleaming lathe-turned brass disc with anisotropic radial sheen
    count = 0;
    for (let dy = yStart; dy <= yEnd; dy++) {
      const wy = icy + dy;
      if (wy < 4 || wy > S - 5) continue;
      const row = wy * S;
      let u = xStart * dux + dy * duy;
      let v = xStart * dvx + dy * dvy;
      for (let dx = xStart; dx <= xEnd; dx++, u += dux, v += dvx) {
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const wx = icx + dx;
        if (wx < 4 || wx > S - 5) continue;
        const i = row + wx;
        if (r2 < 0.01) {
          idxBuf[count] = i;
          valBuf[count] = 1;
          msk[i] = 1;
          count++;
          continue;
        }
        const r = Math.sqrt(r2);
        let l;
        if (r < 0.34) {
          if (r > 0.29) {
            l = 0.05;
          } else {
            const bu = u / 0.34;
            const bv = v / 0.34;
            const bz = Math.sqrt(Math.max(0, 1 - bu * bu - bv * bv));
            const bl = clamp(-0.42 * bu - 0.52 * bv + 0.74 * bz, 0, 1);
            l = bl > 0.65 ? 0.99 : bl > 0.30 ? 0.54 : 0.12;
          }
        } else if (r > 0.90) {
          l = v < 0.15 ? 0.98 : 0.35;
        } else {
          // Exact trig expansion for cos(2 * atan2(v, u) + 2 * gleamPhase + 0.5)
          const c2 = ((u * u - v * v) * gx - 2 * u * v * gy) / r2;
          const sheen = c2 * c2 * Math.sqrt(Math.sqrt(Math.abs(c2) + 1e-6));
          l = 0.24 + sheen * 0.74 - (v > 0 ? v * 0.14 : 0);
          if (l < 0.85 && grooveLUT[(r * 256) | 0]) l -= 0.16;
        }
        idxBuf[count] = i;
        valBuf[count] = tone(wx, wy, l);
        msk[i] = 1;
        count++;
      }
    }
    commit(count, discMain);

    // Cross-hatched leather strap handle hanging off outer bell
    const sx = icx + side * 6;
    const sy = icy;
    drawLine(sx, sy - 6, sx + side * 14, sy - 11, 1, 6.2);
    drawLine(sx + side * 14, sy - 11, sx + side * 15, sy + 11, 1, 6.2);
    drawLine(sx + side * 15, sy + 11, sx, sy + 6, 1, 6.2);
    drawLine(sx + side * 2, sy - 5, sx + side * 12, sy - 9, 2, 1.5);
    drawLine(sx + side * 13, sy - 8, sx + side * 13, sy + 8, 2, 1.2);
  }

  function drawClashFlash(cx, cy, p) {
    if (p <= 0.08) return;
    const rays = 8;
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * Math.PI * 2 + Math.PI / 8;
      const len = (k % 2 === 0 ? 40 : 25) * p;
      drawLine(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, 1, 6.0);
    }
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * Math.PI * 2 + Math.PI / 8;
      const len = (k % 2 === 0 ? 37 : 22) * p;
      drawLine(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, 2, 2.8);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);

    let gap, tilt, vib = 0;
    if (f < 7) {
      const t = f / 7;
      gap = 27 + Math.sin(t * Math.PI * 0.5) * 6;
      tilt = 0.06 + t * 0.08;
    } else if (f < 10) {
      const t = (f - 7) / 3;
      gap = 33 - t * 16;
      tilt = 0.14 - t * 0.14;
    } else if (f < 16) {
      const t = (f - 10) / 6;
      gap = 17 + Math.sin(t * Math.PI * 0.5) * 12;
      tilt = -0.02 + t * 0.08;
      vib = Math.sin((f - 10) * 3.0) * (1 - t) * 2.2;
    } else {
      const t = (f - 16) / 8;
      gap = 29 - Math.sin(t * Math.PI * 0.5) * 2;
      tilt = 0.06;
    }

    const gleam = (f / 24) * Math.PI * 0.5;
    drawCymbal(78 - gap + vib, 78, -1, -tilt, gleam);
    drawCymbal(78 + gap - vib, 78, 1, tilt, -gleam);

    if (f >= 9 && f <= 15) {
      const p = Math.sin(((f - 9) / 6) * Math.PI);
      drawClashFlash(78, 76, p);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_brass_cymbals_mono;
}
]);

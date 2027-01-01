window.pixelBatch("9251-mono",[
function(){
const nat_blue_hydrangea_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 1.9, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }

  function drawFloret(target, cx, cy, r, tone, rot) {
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI / 2;
      const px = cx + Math.cos(a) * r * 0.72;
      const py = cy + Math.sin(a) * r * 0.72;
      fillEllipse(target, px, py, r * 0.78, r * 0.62, (x, y, u, v) => {
        if (v < -0.3 && tone > 0.5) return 2;
        return shade(tone - v * 0.14, x, y);
      }, 1.5, a);
    }
    // Crisp tiny stamen dot at floret center
    fillEllipse(target, cx, cy, 2.0, 2.0, (tone < 0.45) ? 2 : 1, 0.8);
  }

  function bakeHydrangea() {
    saved.fill(0);

    // Broad dark veined hydrangea leaves cradling bottom of bouquet
    const leaves = [
      [48, 106, 28, 17, 0.45],
      [108, 106, 28, 17, -0.45],
      [78, 118, 22, 16, 0.0]
    ];
    for (const [cx, cy, rx, ry, ang] of leaves) {
      fillEllipse(saved, cx, cy, rx, ry, (x, y, u, v) => {
        if (Math.abs(v) < 0.08) return 1;
        if (Math.abs((u * 3.5 + Math.abs(v) * 2) % 1) < 0.14) return 1;
        return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.45 - v * 0.25, x, y);
      }, 2.4, ang);
    }

    // Spherical dark shadow base beneath floret dome
    fillEllipse(saved, 78, 66, 46, 42, (x, y, u, v) => {
      return shade(0.18, x, y);
    }, 2.6);

    // 23 individual 4-petal florets arranged across a shaded sphere
    const florets = [
      // bottom-right deeply shaded ring
      [54, 93, 9.6, 0.32, 0.3], [78, 97, 9.8, 0.36, 0.7], [102, 92, 9.5, 0.28, 0.1],
      [39, 77, 9.2, 0.45, 0.5], [117, 76, 9.4, 0.30, 0.8],
      // mid hemisphere
      [52, 74, 10.2, 0.58, 0.2], [72, 79, 10.5, 0.55, 0.9], [95, 76, 10.2, 0.44, 0.4],
      [112, 57, 9.6, 0.46, 0.6], [42, 56, 9.8, 0.72, 0.1],
      // upper-left sunlit crown
      [58, 56, 10.6, 0.85, 0.5], [78, 60, 11.0, 0.78, 0.2], [98, 56, 10.4, 0.65, 0.8],
      [50, 39, 9.8, 0.92, 0.3], [70, 38, 10.5, 0.96, 0.7], [91, 38, 10.2, 0.88, 0.4],
      [105, 43, 9.2, 0.74, 0.1], [78, 29, 9.4, 0.96, 0.6]
    ];
    for (const [fx, fy, fr, ft, fa] of florets) {
      drawFloret(saved, fx, fy, fr, ft, fa);
    }
  }

  bakeHydrangea();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dx = Math.round(Math.sin(ph) * 2.0);
    const dy = Math.round(Math.cos(ph * 2) * 1.0);

    buf.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const v = saved[y * N + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 4 && tx < N - 4) buf[ty * N + tx] = v;
      }
    }

    // Animated glistening falling raindrops off hydrangea leaf & drifting drizzle
    const drops = [
      [112, 114, 0],
      [44, 116, 18],
      [128, 42, 9]
    ];
    for (const [ox, oy, lag] of drops) {
      const t = ((f + lag) % 24) / 24;
      const rx = ox + dx * 0.4;
      const ry = oy + t * 20;
      if (ry > 140) continue;
      fillEllipse(buf, rx, ry, 2.4, 3.4, (x, y, u, v) => (u < 0.1 && v < 0.1) ? 2 : 1, 1.3);
    }

    // Twinkling dewdrop star on upper-left sunlit florets
    const sk = f % 20;
    if (sk < 6) {
      const r = [2, 4, 6, 5, 3, 2][sk];
      const sx = 63 + dx, sy = 44 + dy;
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy - 1, 1); setPx(sx + i, sy + 1, 1);
        setPx(sx - 1, sy + i, 1); setPx(sx + 1, sy + i, 1);
      }
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy, 2); setPx(sx, sy + i, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_blue_hydrangea_mono;
},
function(){
const nat_lavender_sprig_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(thick, bx0 = 4, by0 = 4, bx1 = N - 5, by1 = N - 5) {
    const x0 = Math.max(4, Math.floor(bx0));
    const y0 = Math.max(4, Math.floor(by0));
    const x1 = Math.min(N - 5, Math.ceil(bx1));
    const y1 = Math.min(N - 5, Math.ceil(by1));
    const ri = Math.ceil(thick);
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      const ox0 = Math.max(4, x0 - ri);
      const oy0 = Math.max(4, y0 - ri);
      const ox1 = Math.min(N - 5, x1 + ri);
      const oy1 = Math.min(N - 5, y1 + ri);
      for (let y = oy0; y <= oy1; y++) {
        const row = y * N;
        for (let x = ox0; x <= ox1; x++) {
          const j = row + x;
          if (mark[j]) {
            buf[j] = 1;
            mark[j] = 0;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const j = row + x;
        if (layer[j]) {
          buf[j] = layer[j];
          layer[j] = 0;
        }
      }
    }
  }
  function fillEllipse(cx, cy, rx, ry, fn, thick = 1.9, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(thick, x0, y0, x1, y1);
  }
  function drawSeg(x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else buf[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) {
      commitLayer(outline, Math.min(x0, x1) - ri - 1, Math.min(y0, y1) - ri - 1, Math.max(x0, x1) + ri + 1, Math.max(y0, y1) + ri + 1);
    }
  }

  function drawSpike(baseX, baseY, topX, topY, sway, tilt) {
    // Stem from ribbon tie knot upward to tip
    drawSeg(baseX, baseY, topX + sway, topY, 2.0, 2, 1.3);
    // Stacked whorls of rounded botanical lavender buds
    for (let i = 0; i < 6; i++) {
      const t = i / 5.5;
      const wy = baseY - 26 - t * (baseY - topY - 28);
      const wx = baseX + (topX - baseX + sway) * ((baseY - wy) / (baseY - topY));
      const spread = (1 - t * 0.55) * 6.8;
      // Left bud (brighter sunlit side)
      fillEllipse(wx - spread, wy + 1, 5.2 - t * 1.4, 5.8 - t * 1.2, (x, y, u, v) => {
        if (u < 0 && v < 0) return 2;
        return shade(0.76 - v * 0.25, x, y);
      }, 1.7, tilt - 0.3);
      // Right bud (rich stippled halftone)
      fillEllipse(wx + spread, wy + 2, 5.2 - t * 1.4, 5.8 - t * 1.2, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return 2;
        return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.45 - v * 0.2, x, y);
      }, 1.7, tilt + 0.3);
      // Central front bud
      fillEllipse(wx, wy, 5.6 - t * 1.2, 6.2 - t * 1.2, (x, y, u, v) => {
        if (v < -0.25 && u < 0.25) return 2;
        return shade(0.58 - v * 0.3, x, y);
      }, 1.7, tilt);
    }
    // Crown tip bud
    fillEllipse(topX + sway, topY, 4.6, 6.2, (x, y, u, v) => (v < 0 ? 2 : shade(0.55, x, y)), 1.7, tilt);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sw = Math.sin(ph);

    buf.fill(0);

    // Lower cut herb stems splayed below ribbon knot
    drawSeg(78, 108, 63, 134, 2.0, 2, 1.3);
    drawSeg(78, 108, 78, 137, 2.0, 1, 0.9);
    drawSeg(78, 108, 93, 134, 2.0, 2, 1.3);

    // Slender curved basal herb leaves rising beside stems
    drawSeg(73, 108, 43, 86, 2.5, (x, y) => y < 96 ? 2 : 1, 1.5);
    drawSeg(83, 108, 113, 86, 2.5, (x, y) => y < 96 ? 2 : 1, 1.5);

    // Three fanning lavender spikes gently swaying out of phase
    drawSpike(76, 106, 48, 32, sw * 4.2, -0.32);
    drawSpike(80, 106, 108, 32, Math.sin(ph + 0.9) * 4.2, 0.32);
    drawSpike(78, 106, 78, 22, Math.sin(ph + 0.4) * 3.2, 0.0);

    // Tied ribbon bow binding the bouquet cleanly
    fillEllipse(65, 107, 11, 6.2, (x, y, u, v) => (v < 0 ? 2 : shade(0.42, x, y)), 2.0, -0.35);
    fillEllipse(91, 107, 11, 6.2, (x, y, u, v) => (v < 0 ? 2 : shade(0.42, x, y)), 2.0, 0.35);
    drawSeg(75, 110, 62, 126, 2.8, (x) => x < 69 ? 2 : 1, 1.6);
    drawSeg(81, 110, 94, 126, 2.8, (x) => x < 88 ? 2 : 1, 1.6);
    fillEllipse(78, 107, 5.2, 4.8, (x, y, u, v) => (u < 0.1 && v < 0.1) ? 2 : 1, 1.8);

    // Drifting tiny ink-haloed aroma/pollen sparkles
    const motes = [[32, 58, 0], [122, 52, 16], [68, 18, 32]];
    for (const [mx, my, lag] of motes) {
      const t = ((f + lag) % 48) / 48;
      const px = mx + Math.sin(t * Math.PI * 2) * 5;
      const py = my - t * 14;
      if (py < 8) continue;
      setPx(px - 1, py, 1); setPx(px + 1, py, 1); setPx(px, py - 1, 1); setPx(px, py + 1, 1);
      setPx(px, py, 2);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_lavender_sprig_mono;
},
function(){
const nat_lotus_flower_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.0) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }

  function bakePad() {
    saved.fill(0);
    // Broad round lily pad resting flat on water with crisp V notch in front-right
    fillEllipse(saved, 78, 102, 51, 20, (x, y, u, v) => {
      const ang = Math.atan2(v, u);
      if (ang > 0.35 && ang < 0.72) return 0; // characteristic lily pad notch
      // Radial leaf veins emanating outward
      const vein = Math.abs(Math.sin(ang * 7));
      if (vein < 0.085 && Math.hypot(u, v) > 0.16) return 1;
      if (v > 0.55) return shade(0.20, x, y);
      if (u < -0.3 && v < -0.15) return shade(0.76, x, y);
      return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.46, x, y);
    }, 2.6);
  }

  bakePad();

  function drawPetal(bx, by, tx, ty, w, darkBase) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const p1 = [bx + dx * 0.35 + nx * w, by + dy * 0.35 + ny * w];
    const p2 = [bx + dx * 0.72 + nx * w * 0.72, by + dy * 0.72 + ny * w * 0.72];
    const p3 = [bx + dx * 0.72 - nx * w * 0.72, by + dy * 0.72 - ny * w * 0.72];
    const p4 = [bx + dx * 0.35 - nx * w, by + dy * 0.35 - ny * w];
    fillPoly(buf, [[bx, by], p1, p2, [tx, ty], p3, p4], (x, y) => {
      const t = ((x - bx) * dx + (y - by) * dy) / (len * len);
      const side = Math.abs((x - bx) * nx + (y - by) * ny) / w;
      if (t > 0.62) return 2; // backlit white tip
      if (side < 0.08 && t > 0.18 && t < 0.78) return 1; // delicate center crease
      if (t < 0.25 && darkBase) return shade(0.28, x, y);
      if (t < 0.45 && hatch(x, y, 4, 1, 0, 1)) return 1;
      return shade(0.65 + t * 0.35, x, y);
    }, 2.0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const br = Math.sin(ph) * 2.2;

    buf.fill(0);

    // Expanding concentric elliptical water ripples around lily pad
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 48 + t * 20;
      const ry = 20 + t * 8;
      if (78 - rx < 5 || 78 + rx > N - 6) continue;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        if (Math.sin(a) < -0.25 && t > 0.3) continue; // front/sides show best
        if ((i + f) % 4 === 0) continue;
        setPx(78 + Math.cos(a) * rx, 106 + Math.sin(a) * ry, t < 0.55 ? 1 : 2);
      }
    }

    // Blit lily pad
    for (let i = 0; i < TOTAL; i++) {
      if (saved[i]) buf[i] = saved[i];
    }

    const bx = 78;
    const by = 92;

    // Tier 1: back petals
    drawPetal(bx - 12, by - 2, bx - 30 - br, by - 46, 13, true);
    drawPetal(bx + 12, by - 2, bx + 30 + br, by - 46, 13, true);
    drawPetal(bx, by - 4, bx, by - 58 - br * 0.4, 15, true);

    // Tier 2: splayed wide outer petals
    drawPetal(bx - 14, by + 2, bx - 48 - br, by - 24, 14, false);
    drawPetal(bx + 14, by + 2, bx + 48 + br, by - 24, 14, false);

    // Tier 3: upright front petals cradling blossom heart
    drawPetal(bx - 10, by + 5, bx - 22 - br * 0.5, by - 36, 13, false);
    drawPetal(bx + 10, by + 5, bx + 22 + br * 0.5, by - 36, 13, false);
    drawPetal(bx, by + 7, bx, by - 44 + br * 0.3, 14, false);

    // Small crisp lotus sparkle floating over water ripple
    const sk = f % 20;
    if (sk < 6) {
      const r = [1, 3, 5, 6, 4, 2][sk];
      const sx = 34, sy = 114;
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy - 1, 1); setPx(sx + i, sy + 1, 1);
        setPx(sx - 1, sy + i, 1); setPx(sx + 1, sy + i, 1);
      }
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy, 2); setPx(sx, sy + i, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_lotus_flower_mono;
},
function(){
const nat_potted_cactus_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            const xx = cx + dx, yy = cy + dy;
            if (xx >= 4 && yy >= 4 && xx < N - 4 && yy < N - 4) target[yy * N + xx] = val;
          }
        }
      }
    }
  }

  function bakePotAndCactus() {
    saved.fill(0);

    // Tapered terracotta clay pot body
    fillPoly(saved, [[52, 102], [104, 102], [95, 134], [61, 134]], (x, y) => {
      const u = (x - 78) / 24;
      if (y < 107) return 1; // rim shadow cast underneath collar
      if (u < -0.35) return 2;
      if (u > 0.42) return shade(0.18, x, y);
      return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.66 - u * 0.42, x, y);
    }, 2.7);

    // Thick overhanging pot rim collar
    fillPoly(saved, [[45, 88], [111, 88], [109, 102], [47, 102]], (x, y) => {
      const u = (x - 78) / 31;
      if (y < 92 && u < 0.35) return 2;
      if (u > 0.48) return shade(0.20, x, y);
      return hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.75 - u * 0.38, x, y);
    }, 2.6);

    // Dark soil mound inside pot lip
    fillEllipse(saved, 78, 88, 28, 6.2, (x, y) => shade(0.22, x, y), 1.8);

    // Plump globular ribbed cactus body
    fillEllipse(saved, 78, 67, 29, 25, (x, y, u, v) => {
      // Curved vertical melon ribs wrapping the sphere
      const ribCoord = u / Math.max(0.32, Math.sqrt(Math.max(0.05, 1 - v * v * 0.72)));
      const ribWave = Math.cos(ribCoord * Math.PI * 3.1);
      // Deep inked rib groove creases
      if (ribWave < -0.78) return 1;
      if (v > 0.58) return shade(0.24, x, y);
      // Sunlit left rib crests shine white
      const light = 0.55 - u * 0.28 - v * 0.24 + ribWave * 0.22;
      if (light > 0.76) return 2;
      if (ribWave < -0.25 && hatch(x, y, 4, 1, 1, 1)) return 1;
      return shade(Math.max(0.18, light), x, y);
    }, 2.7);

    // Crisp symmetric tiny white cross/V spines along cactus ribs
    const ribs = [-22, -13, -4, 4, 13, 22];
    for (let r = 0; r < ribs.length; r++) {
      for (let row = 0; row < 4; row++) {
        const y = 51 + row * 10;
        const spread = Math.sqrt(Math.max(0.2, 1 - Math.pow((y - 67) / 25, 2)));
        const x = 78 + ribs[r] * spread;
        if (Math.abs(x - 78) > 27) continue;
        // White V-needle tuft with tiny black core dot
        drawSeg(saved, x, y, x - 3.2, y - 2.6, 0.7, 2);
        drawSeg(saved, x, y, x + 3.2, y - 2.6, 0.7, 2);
        saved[Math.round(y) * N + Math.round(x)] = 1;
      }
    }
    // Outer silhouette needle ticks sticking out around cactus edges
    const edgeSpines = [
      [50, 62, 43, 59], [49, 71, 42, 71], [54, 53, 48, 48],
      [106, 62, 113, 59], [107, 71, 114, 71], [102, 53, 108, 48]
    ];
    for (const [x0, y0, x1, y1] of edgeSpines) {
      drawSeg(saved, x0, y0, x1, y1, 0.9, 1);
    }
  }

  bakePotAndCactus();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 2.4;
    const tilt = Math.sin(ph) * 1.8;

    buf.set(saved);

    // Cheerful 5-petal blossom perched on crown (wobbles playfully!)
    const fx = 78 + tilt;
    const fy = 36 - bounce;
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      const px = fx + Math.cos(ang) * 10.5;
      const py = fy + Math.sin(ang) * 7.8;
      const rx = 8.4, ry = 5.4;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rr = 11;
      for (let y = Math.floor(py - rr); y <= Math.ceil(py + rr); y++) {
        for (let x = Math.floor(px - rr); x <= Math.ceil(px + rr); x++) {
          const dx = x - px, dy = y - py;
          const u = (dx * ca + dy * sa) / rx;
          const v = (dy * ca - dx * sa) / ry;
          if (u * u + v * v > 1) continue;
          layer[y * N + x] = (u > -0.1) ? 2 : shade(0.55 - Math.abs(v) * 0.2, x, y);
        }
      }
      commitLayer(buf, 1.8);
    }
    // Crisp dark blossom center button with pale dot
    fillEllipse(buf, fx, fy, 4.6, 3.8, (x, y, u, v) => (Math.hypot(u, v) < 0.42 ? 2 : 1), 1.4);

    // Periodic sparkle star near cactus bloom
    const sp = f % 16;
    if (sp < 6) {
      const r = [2, 4, 6, 5, 3, 1][sp];
      const sx = 104, sy = 30;
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy - 1, 1); setPx(sx + i, sy + 1, 1);
        setPx(sx - 1, sy + i, 1); setPx(sx + 1, sy + i, 1);
      }
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy, 2); setPx(sx, sy + i, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_potted_cactus_mono;
},
function(){
const nat_mossy_rock_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function hashPt(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }

  function drawMushroom(target, cx, cy, s) {
    // Chunky pale mushroom stalk
    fillPoly(target, [
      [cx - 3.5 * s, cy], [cx + 3.5 * s, cy],
      [cx + 4.5 * s, cy + 12 * s], [cx - 4.5 * s, cy + 12 * s]
    ], (x, y) => x < cx + 1 ? 2 : shade(0.55, x, y), 1.9);
    // Domed spotted cap (rich dark woodcut tone with crisp white polka dots)
    fillEllipse(target, cx, cy, 10.5 * s, 7.8 * s, (x, y, u, v) => {
      if (v > 0.45) return 1;
      const d1 = Math.hypot(u + 0.42, v + 0.12);
      const d2 = Math.hypot(u - 0.12, v + 0.42);
      const d3 = Math.hypot(u - 0.52, v + 0.05);
      if (d1 < 0.24 || d2 < 0.22 || d3 < 0.20) return 2;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.32, x, y);
    }, 2.1);
  }

  function bakeRock() {
    saved.fill(0);

    // Subtle forest grass base cushion
    fillEllipse(saved, 78, 122, 52, 13, (x, y, u, v) => {
      if (v > 0.42) return 1;
      return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.58 - v * 0.2, x, y);
    }, 2.5);

    // Solid granite boulder with flat chiseled facets & cracks
    fillPoly(saved, [
      [28, 114], [25, 86], [38, 52], [68, 34], [100, 38],
      [123, 60], [130, 92], [122, 118], [94, 127], [52, 126]
    ], (x, y) => {
      const u = (x - 78) / 52;
      const v = (y - 82) / 48;
      // Chiseled crack line across stone face
      if (Math.abs((y - 96) + (x - 78) * 0.28) < 1.2 && x > 48 && x < 104) return 1;
      // Crisp drop shadow beneath overhanging moss cap
      const mossBottom = 74 + Math.sin(x * 0.15) * 7.5 + (x - 78) * 0.06;
      if (y > mossBottom && y < mossBottom + 6.5) return 1;
      // Deep shaded lower-right boulder face
      if (u > 0.38 || v > 0.58) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.32, x, y);
      // Clean chiseled granite midtone with minimal subtle flecks
      const n = hashPt(x, y);
      if (n > 0.96) return 1;
      return shade(0.66 - u * 0.24 - v * 0.16, x, y);
    }, 2.9);

    // Thick plush wavy moss cap draped over upper boulder dome
    fillPoly(saved, [
      [30, 74], [34, 52], [54, 34], [80, 29], [107, 36],
      [122, 54], [124, 72], [112, 81], [100, 73], [88, 82],
      [74, 76], [62, 84], [48, 76], [36, 82]
    ], (x, y) => {
      const u = (x - 78) / 48;
      const v = (y - 54) / 28;
      if (v < -0.32 && u < 0.38) return 2; // soft bright sunlit crown
      if (v > 0.42) return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.45, x, y);
      // Smooth clean Bayer cushion shading (no harsh speckled blotches!)
      return shade(0.88 - Math.max(0, v) * 0.46 - Math.max(0, u) * 0.18, x, y);
    }, 2.6);

    // Two adorable spotted mushrooms resting clearly on moss & base grass
    drawMushroom(saved, 102, 50, 1.0);
    drawMushroom(saved, 42, 114, 0.92);
  }

  bakeRock();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    buf.set(saved);

    // Soft drifting canopy sunbeam dappled spots gliding across moss cap
    const spots = [
      [64 + Math.sin(ph) * 14, 48 + Math.cos(ph) * 4, 7],
      [82 + Math.cos(ph) * 12, 62 + Math.sin(ph) * 3, 5]
    ];
    for (const [sx, sy, sr] of spots) {
      for (let dy = -sr; dy <= sr; dy++) {
        for (let dx = -sr; dx <= sr; dx++) {
          if (dx * dx + dy * dy > sr * sr) continue;
          const x = Math.round(sx + dx), y = Math.round(sy + dy);
          if (buf[y * N + x] === 1 && ((x + y) & 1) === 0) {
            setPx(x, y, 2);
          }
        }
      }
    }

    // Crisp forest firefly/pollen twinkle sparkles
    const tw = [
      [68, 42, 0], [116, 42, 16], [42, 92, 30]
    ];
    for (const [tx, ty, lag] of tw) {
      const p = (f + lag) % 24;
      if (p < 6) {
        const r = [1, 3, 5, 6, 4, 2][p];
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty - 1, 1); setPx(tx + i, ty + 1, 1);
          setPx(tx - 1, ty + i, 1); setPx(tx + 1, ty + i, 1);
        }
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty, 2); setPx(tx, ty + i, 2);
        }
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_mossy_rock_mono;
},
function(){
const nat_starfish_coral_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }

  function bakeBeach() {
    saved.fill(0);

    // Oval sandy beach patch with delicate wave-rippled sand contour lines
    fillEllipse(saved, 78, 96, 56, 30, (x, y, u, v) => {
      if (v > 0.62) return shade(0.28, x, y);
      if (Math.sin(y * 0.42 + Math.cos(x * 0.08) * 1.4) > 0.86 && v > -0.2) return 1;
      return shade(0.86 - Math.max(0, v) * 0.35, x, y);
    }, 2.7);

    // Plump 5-armed sea star angled harmoniously on left half
    const sx = 58, sy = 76;
    const starPts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 - 0.14 + (i / 10) * Math.PI * 2;
      const r = (i % 2 === 0) ? 35 : 15;
      starPts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.96]);
    }
    fillPoly(saved, starPts, (x, y) => {
      const dx = x - sx, dy = y - sy;
      const ang = Math.atan2(dy, dx) + Math.PI / 2 + 0.14;
      const dist = Math.hypot(dx, dy);
      const armRidge = Math.cos(ang * 5);
      // Raised crisp bright arm center ridges with dark valleys between arms
      if (armRidge > 0.72) {
        if (Math.floor(dist) % 7 === 0) return 2;
        if (Math.floor(dist) % 7 === 3) return 1;
        return shade(0.84, x, y);
      }
      if (dy > 8 || dx > 12) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.38, x, y);
      return shade(0.62 - dy * 0.01, x, y);
    }, 2.7);
    // Cute tiny ring of tubercle studs at center of sea star
    fillEllipse(saved, sx, sy, 6.2, 6.2, (x, y, u, v) => (Math.hypot(u, v) < 0.45 ? 2 : 1), 1.0);

    // Spiraling ribbed conch / turban shell nestled on right half
    const whorls = [
      [113, 56, 8.5, 6.5, 0.55],
      [108, 66, 13.5, 9.8, 0.48],
      [102, 78, 18.5, 13.5, 0.42],
      [96, 93, 21.5, 16.5, 0.35]
    ];
    for (const [wx, wy, rx, ry, ang] of whorls) {
      fillEllipse(saved, wx, wy, rx, ry, (x, y, u, v) => {
        if (v < -0.35 && u < 0.3) return 2;
        if (Math.abs((u * 3.8 + v) % 1) < 0.16) return 1; // shell ribbing
        return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.75 - v * 0.35, x, y);
      }, 2.3, ang);
    }
    // Deep shadowed oval shell aperture opening at lower front
    fillEllipse(saved, 93, 102, 11.5, 8.5, (x, y, u, v) => {
      if (u * u + v * v < 0.58) return 1;
      return v > 0.2 ? 2 : shade(0.45, x, y);
    }, 2.2, 0.45);
  }

  bakeBeach();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    buf.set(saved);

    // Shimmering tide caustic highlight sweep gliding subtly left to right
    const sweepX = 24 + (f / 48) * 108;
    for (let y = 52; y < 120; y++) {
      for (let x = Math.round(sweepX - 4); x <= Math.round(sweepX + 4); x++) {
        if (x < 4 || x >= N - 4) continue;
        const dx = x - sweepX;
        if (Math.abs(dx) < 2.2 && ((x + y) & 1) === 0 && buf[y * N + x] === 1) {
          // Light shimmer only across solid interior dark hatch
          const nCount =
            (buf[y * N + x - 1] ? 1 : 0) +
            (buf[y * N + x + 1] ? 1 : 0) +
            (buf[(y - 1) * N + x] ? 1 : 0) +
            (buf[(y + 1) * N + x] ? 1 : 0);
          if (nCount === 4) setPx(x, y, 2);
        }
      }
    }

    // Coastal sunlight diamond sparkles on shell & starfish tips
    const tw = [
      [56, 44, 0], [108, 60, 16], [30, 82, 32]
    ];
    for (const [tx, ty, lag] of tw) {
      const p = (f + lag) % 24;
      if (p < 7) {
        const r = [1, 3, 5, 6, 5, 3, 1][p];
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty - 1, 1); setPx(tx + i, ty + 1, 1);
          setPx(tx - 1, ty + i, 1); setPx(tx + 1, ty + i, 1);
        }
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty, 2); setPx(tx, ty + i, 2);
        }
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_starfish_coral_mono;
},
function(){
const terr_forest_glade_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.3) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }

  function drawMushroom(target, cx, cy, s) {
    fillPoly(target, [
      [cx - 3 * s, cy], [cx + 3 * s, cy],
      [cx + 3.8 * s, cy + 10 * s], [cx - 3.8 * s, cy + 10 * s]
    ], 2, 1.6);
    fillEllipse(target, cx, cy, 8.8 * s, 6.2 * s, (x, y, u, v) => {
      if (v > 0.48) return 1;
      if (Math.hypot(u + 0.35, v + 0.15) < 0.28 || Math.hypot(u - 0.32, v + 0.25) < 0.24) return 2;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.32, x, y);
    }, 1.8);
  }

  function drawFlower(cx, cy, s) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      fillEllipse(buf, cx + Math.cos(a) * 3.8 * s, cy + Math.sin(a) * 3.0 * s, 2.5 * s, 2.2 * s, 2, 1.1);
    }
    fillEllipse(buf, cx, cy, 2.0 * s, 1.8 * s, 1, 0.7);
  }

  function bakeGlade() {
    saved.fill(0);

    // Diorama earth cutaway base rim
    fillEllipse(saved, 78, 102, 56, 30, (x, y, u, v) => {
      if (v > 0.28) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.26, x, y);
      return shade(0.45, x, y);
    }, 2.8);

    // Lush grassy turf top surface
    fillEllipse(saved, 78, 86, 56, 30, (x, y, u, v) => {
      if (v > 0.65) return 1;
      // Soft cast shadow beside tree stump
      if (Math.hypot((x - 84) / 28, (y - 90) / 14) < 1.0) return shade(0.35, x, y);
      if (v < -0.3) return shade(0.86, x, y);
      return hatch(x, y, 6, 1, -1, 1) ? 1 : shade(0.72 - v * 0.2, x, y);
    }, 2.6);

    // Small fluffy bush tucked behind left edge
    fillEllipse(saved, 36, 62, 12.5, 11.5, (x, y, u, v) => {
      if (v > 0.35) return shade(0.25, x, y);
      return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.75 - v * 0.35, x, y);
    }, 2.3);

    // Big iconic centered tree stump with flared roots
    fillPoly(saved, [
      [54, 52], [100, 52], [103, 79], [112, 91], [94, 94],
      [81, 88], [67, 96], [47, 91], [53, 76]
    ], (x, y) => {
      const u = (x - 77) / 26;
      if (u > 0.4) return shade(0.20, x, y);
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.55 - Math.abs(u) * 0.25, x, y);
    }, 2.6);

    // Cut flat wood top with crisp concentric annual growth rings!
    fillEllipse(saved, 77, 52, 23.5, 11.5, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      // Small radial drying crack
      if (u > 0.15 && Math.abs(v - u * 0.32) < 0.08) return 1;
      // Crisp engraved annual tree rings
      const ring = Math.sin(r * 22);
      if (ring < -0.58 && r > 0.14) return 1;
      return shade(0.92 - r * 0.14, x, y);
    }, 2.5);

    // Pair of cute spotted mushrooms right of stump
    drawMushroom(saved, 108, 76, 1.0);
    drawMushroom(saved, 118, 90, 0.85);
  }

  bakeGlade();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.4;

    buf.set(saved);

    // Swaying little wildflowers dotting the glade
    drawFlower(44 + sw, 89, 1.0);
    drawFlower(55 - sw * 0.8, 104, 0.9);
    drawFlower(86 + sw * 0.7, 108, 1.0);
    drawFlower(100 - sw, 101, 0.85);

    // Drifting sunlit canopy sparkles
    const tw = [[72, 46, 0], [50, 74, 16], [108, 60, 32]];
    for (const [tx, ty, lag] of tw) {
      const p = (f + lag) % 24;
      if (p < 6) {
        const r = [1, 3, 5, 5, 3, 1][p];
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty - 1, 1); setPx(tx + i, ty + 1, 1);
          setPx(tx - 1, ty + i, 1); setPx(tx + 1, ty + i, 1);
        }
        for (let i = -r; i <= r; i++) {
          setPx(tx + i, ty, 2); setPx(tx, ty + i, 2);
        }
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_forest_glade_mono;
},
function(){
const terr_stone_path_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }

  // Individual cobblestone layout winding from bottom-left to top-right
  const stones = [
    [98, 38, 9.5, 5.2, -0.3], [112, 43, 8.2, 4.8, 0.2],
    [87, 46, 10.5, 5.6, 0.1], [103, 52, 9.2, 5.0, -0.25],
    [76, 56, 11.2, 6.2, -0.15], [94, 62, 10.0, 5.8, 0.25],
    [66, 68, 11.5, 6.4, 0.12], [85, 73, 10.4, 6.0, -0.22],
    [60, 81, 12.0, 6.8, -0.1], [80, 87, 11.2, 6.4, 0.18],
    [55, 95, 12.2, 7.0, 0.2], [75, 101, 11.8, 6.8, -0.16],
    [58, 111, 11.6, 6.8, -0.2], [44, 107, 9.4, 5.5, 0.3]
  ];

  function bakePath() {
    saved.fill(0);

    // Diorama earth base thickness rim
    fillEllipse(saved, 78, 92, 55, 42, (x, y, u, v) => {
      if (v > 0.35) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.24, x, y);
      return shade(0.4, x, y);
    }, 2.8);

    // Lush grassy island plateau
    fillEllipse(saved, 78, 76, 55, 42, (x, y, u, v) => {
      // Winding dark dirt mortar bed beneath cobblestones
      const pathCenter = 78 + (y - 76) * -0.45 + Math.sin(y * 0.08) * 9;
      if (Math.abs(x - pathCenter) < 23 && Math.hypot(u, v) < 0.94) {
        return shade(0.28, x, y);
      }
      if (v > 0.65) return 1;
      return hatch(x, y, 6, 1, -1, 1) ? 1 : shade(0.68 - v * 0.25, x, y);
    }, 2.6);

    // Individually inked rounded cobblestones climbing the S-curve
    for (const [cx, cy, rx, ry, ang] of stones) {
      fillEllipse(saved, cx, cy, rx, ry, (x, y, u, v) => {
        if (v < -0.35) return 2;
        if (v > 0.55) return shade(0.26, x, y);
        return shade(0.84 - v * 0.38 - Math.abs(u) * 0.14, x, y);
      }, 2.0, ang);
    }
  }

  bakePath();

  function drawFlower(cx, cy) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      fillEllipse(buf, cx + Math.cos(a) * 3.4, cy + Math.sin(a) * 2.8, 2.2, 1.9, 2, 1.0);
    }
    fillEllipse(buf, cx, cy, 1.6, 1.5, 1, 0.7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.4;

    buf.set(saved);

    // Gently swaying village wildflowers along both grassy banks
    drawFlower(39 + sw, 78);
    drawFlower(46 - sw, 60);
    drawFlower(108 + sw, 82);
    drawFlower(114 - sw, 98);

    // Traveling sunlit stone gleam along path
    const stoneIdx = Math.floor((f / 48) * stones.length) % stones.length;
    const [gx, gy] = stones[stoneIdx];
    const r = 5;
    for (let i = -r; i <= r; i++) {
      setPx(gx + i, gy - 1, 1); setPx(gx + i, gy + 1, 1);
      setPx(gx - 1, gy + i, 1); setPx(gx + 1, gy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      setPx(gx + i, gy, 2); setPx(gx, gy + i, 2);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stone_path_mono;
},
function(){
const terr_desert_dune_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.6) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }

  function bakeDune() {
    saved.fill(0);

    // Classic proud saguaro cactus with distinct separated ribbed arms
    const cactusShade = (cx) => (x, y) => {
      const u = x - cx;
      if (u < -1.5) return 2;
      if (u > 2.0) return 1;
      return hatch(x, y, 3, 1, 0, 1) ? 1 : shade(0.55, x, y);
    };
    drawSeg(saved, 84, 30, 84, 74, 5.8, cactusShade(84), 2.3);
    // Left arm rising distinctly away from trunk
    drawSeg(saved, 69, 55, 79, 58, 3.6, cactusShade(73), 2.0);
    drawSeg(saved, 67, 42, 67, 55, 3.8, cactusShade(67), 2.0);
    // Right arm rising higher away from trunk
    drawSeg(saved, 89, 52, 99, 49, 3.6, cactusShade(94), 2.0);
    drawSeg(saved, 101, 36, 101, 49, 3.8, cactusShade(101), 2.0);

    // Sweeping desert sand dune with graceful sunlit/shadow ridge crest
    const dunePts = [
      [14, 114], [28, 94], [48, 76], [70, 64], [91, 61],
      [108, 68], [123, 83], [136, 101], [142, 114],
      [115, 127], [78, 132], [41, 127]
    ];
    fillPoly(saved, dunePts, (x, y) => {
      // Sharp S-curved ridge dividing bright sunlit face from shadowed leeward slope
      const ridgeX = 83 + (y - 61) * 0.44 + Math.sin((y - 61) * 0.085) * 6;
      const dist = x - ridgeX;
      if (Math.abs(dist) < 1.3) return 1;
      if (dist > 0) {
        // Dramatic leeward slope with crisp diagonal woodcut hatching
        if (hatch(x, y, 4, 1, -1, 1)) return 1;
        return shade(0.28 + Math.max(0, 0.28 - dist * 0.008), x, y);
      }
      // Bright airy windward slope with delicate dashed wind-ripple contours
      const ripple = Math.sin(y * 0.36 - x * 0.09 + Math.sin(x * 0.06) * 1.4);
      if (ripple > 0.93 && y > 74 && y < 123 && ((x + y) % 14 < 10)) return 1;
      return shade(0.95 - Math.max(0, (y - 102) * 0.015), x, y);
    }, 2.8);
  }

  bakeDune();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;

    buf.set(saved);

    // Drifting delicate sand plumes blowing smoothly off the sharp dune crest
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const baseY = 62 + k * 6;
      const px = 86 + t * 44;
      const py = baseY - Math.sin(t * Math.PI) * 5 + t * 9;
      if (px > 142) continue;
      for (let i = 0; i < 12; i++) {
        if ((i + f) % 3 === 0) continue;
        const sx = px + i * 1.1;
        const sy = py + Math.sin(i * 0.6 + t * 6) * 1.5;
        if (sx < 145) {
          setPx(sx, sy, 1);
          setPx(sx, sy - 1, 2);
        }
      }
    }

    // Crisp sun-glint grain twinkles along bright sand slope
    const glints = [[46, 94, 0], [64, 110, 18], [58, 82, 34]];
    for (const [gx, gy, lag] of glints) {
      const p = (f + lag) % 24;
      if (p < 5) {
        const r = [1, 3, 4, 3, 1][p];
        for (let i = -r; i <= r; i++) {
          setPx(gx + i, gy, 1);
          setPx(gx, gy + i, 1);
        }
        setPx(gx, gy, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_desert_dune_mono;
},
function(){
const terr_magma_spring_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function drawBasaltStone(cx, cy, rx, ry, seed, litInner) {
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + seed;
      const wobble = 0.82 + ((i * 37 + Math.round(seed * 19)) % 5) * 0.08;
      pts.push([cx + Math.cos(a) * rx * wobble, cy + Math.sin(a) * ry * wobble]);
    }
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (litInner && v < -0.45 && Math.abs(u) < 0.72) layer[y * N + x] = 2;
        else if (!litInner && v < -0.48 && u < 0.42) layer[y * N + x] = 2;
        else if (v > 0.25) layer[y * N + x] = 1;
        else layer[y * N + x] = hatch(x, y, 3, 1, 1, 1) ? 1 : shade(0.24, x, y);
      }
    }
    commitLayer(saved, 2.5);
  }

  function bakeCrater() {
    saved.fill(0);

    // Back ring of craggy angular volcanic basalt boulders
    drawBasaltStone(52, 54, 19, 14, 0.2, false);
    drawBasaltStone(78, 46, 23, 15, 0.7, false);
    drawBasaltStone(105, 54, 19, 14, 1.3, false);
    drawBasaltStone(34, 68, 17, 15, 0.5, false);
    drawBasaltStone(122, 68, 17, 15, 1.1, false);

    // Sunken glowing molten lava pool interior (blazing white-hot center -> Bayer bands -> ink crust)
    fillEllipse(saved, 78, 86, 44, 29, (x, y, u, v) => {
      const r = Math.hypot(u * 0.92, v * 1.15);
      if (r < 0.40) return 2;
      if (r < 0.68) return shade(0.92 - (r - 0.40) * 1.6, x, y);
      if (r < 0.88) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.42, x, y);
      return 1;
    }, 2.6);

    // Front ring of heavy angular basalt boulders enclosing magma spring
    drawBasaltStone(34, 92, 19, 15, 0.9, true);
    drawBasaltStone(52, 110, 21, 15, 1.5, true);
    drawBasaltStone(78, 118, 23, 14, 0.4, true);
    drawBasaltStone(106, 108, 21, 15, 1.8, true);
    drawBasaltStone(123, 91, 19, 15, 0.6, true);
  }

  bakeCrater();

  const bubbles = [
    [66, 80, 0, 9.5],
    [94, 89, 16, 10.5],
    [77, 73, 31, 7.8]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    buf.set(saved);

    // Subtle pulsing white-hot swirl ribbon around lava core
    for (let i = 0; i < 20; i++) {
      const a = ph + (i / 20) * Math.PI * 2;
      const rx = 20 + Math.sin(a * 3 + ph) * 3;
      const ry = 11 + Math.cos(a * 2) * 2;
      const px = 78 + Math.cos(a) * rx;
      const py = 86 + Math.sin(a) * ry;
      if (i % 3 !== 0) setPx(px, py, 2);
    }

    // Rising, inflating, and popping molten lava bubbles
    for (const [bx, by, lag, maxR] of bubbles) {
      const p = (f + lag) % 48;
      if (p < 22) {
        const t = p / 22;
        const r = Math.max(2.0, t * maxR);
        fillEllipse(buf, bx, by - t * 3.5, r, r * 0.78, (x, y, u, v) => {
          if (v < -0.15 && u < 0.35) return 2;
          return shade(0.75 - Math.hypot(u, v) * 0.35, x, y);
        }, 1.9);
      } else if (p < 30) {
        // Crisp bursting splash ring & flying molten droplets
        const t = (p - 22) / 8;
        const spread = maxR * (0.9 + t * 0.9);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.3;
          const dx = bx + Math.cos(a) * spread;
          const dy = by - 5 + Math.sin(a) * spread * 0.5 - Math.sin(t * Math.PI) * 5;
          if (dy > 14 && dy < 138) {
            fillEllipse(buf, dx, dy, 2.1, 2.1, 2, 1.1);
          }
        }
      }
    }

    // Heat sparks popping above the fiery spring
    const sparks = [[58, 52, 0], [92, 42, 18], [74, 34, 34]];
    for (const [sx, sy, lag] of sparks) {
      const t = ((f + lag) % 24) / 24;
      const py = sy - t * 18;
      const px = sx + Math.sin(t * Math.PI * 2) * 3;
      if (py > 10) {
        setPx(px - 1, py, 1); setPx(px + 1, py, 1);
        setPx(px, py - 1, 1); setPx(px, py + 1, 1);
        setPx(px, py, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_magma_spring_mono;
}
]);

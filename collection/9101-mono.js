window.pixelBatch("9101-mono",[
function(){
const food_tarako_pasta_mono = (() => {
  // 明太クリームパスタ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N); // 0=透明 1=黒 2=白
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  function makeDisc(r) {
    const pts = [], ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) pts.push([dx, dy]);
      }
    }
    return pts;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) discs.set(k, makeDisc(k / 4));
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1, haloR = 0) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (haloR > 0) {
      const hd = disc(haloR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
          for (let k = 0; k < hd.length; k++) {
            const nx = x + hd[k][0], ny = y + hd[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function fillEllipse(buf, cx, cy, rx, ry, fn) {
    const xa = Math.max(3, Math.floor(cx - rx)), xb = Math.min(S - 4, Math.ceil(cx + rx));
    const ya = Math.max(3, Math.floor(cy - ry)), yb = Math.min(S - 4, Math.ceil(cy + ry));
    for (let y = ya; y <= yb; y++) {
      const v = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = fn(x, y, u, v, d);
          if (c) buf[y * S + x] = c;
        }
      }
    }
  }

  // Smooth cubic bezier ribbon for creamy pasta strands
  function drawStrand(dst, p0, p1, p2, p3, halfW, darkBias, roeSeed) {
    const steps = 42;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      const x = m*m*m*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t*t*t*p3[0];
      const y = m*m*m*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t*t*t*p3[1];
      pts.push([x, y]);
    }
    const rOuter = halfW + 1.5;
    for (let i = 0; i < steps; i++) {
      const a = pts[i], b = pts[i + 1];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const vl = Math.hypot(vx, vy) || 1;
      const xa = Math.max(4, Math.floor(Math.min(a[0], b[0]) - rOuter));
      const xb = Math.min(S - 5, Math.ceil(Math.max(a[0], b[0]) + rOuter));
      const ya = Math.max(4, Math.floor(Math.min(a[1], b[1]) - rOuter));
      const yb = Math.min(S - 5, Math.ceil(Math.max(a[1], b[1]) + rOuter));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vl * vl));
          const px = a[0] + vx * t, py = a[1] + vy * t;
          const dist = Math.hypot(x - px, y - py);
          if (dist > halfW + 1.05) continue;
          const idx = y * S + x;
          if (dist > halfW - 0.1) {
            if (layer[idx] !== 2 && layer[idx] !== 3) layer[idx] = 1;
          } else {
            const topLight = (y - py) / halfW;
            // Airy bright creamy tarako sauce: crisp snowy crest, soft pale Bayer underside
            let tone = 0.02 + darkBias * 0.65 + Math.max(0, topLight * 0.34);
            if (topLight < -0.1) tone = 0.0;
            let ink = bayer(x, y) < clamp(tone, 0, 0.56);
            // Tiny cod roe flecks scattered lightly across cream
            const h = hash(x * 3 + roeSeed, y * 5 + roeSeed * 7);
            if (!ink && h > 0.962 && topLight > -0.55) ink = true;
            layer[idx] = ink ? 3 : 2;
          }
        }
      }
    }
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v === 3 ? 1 : v; layer[row + x] = 0; }
      }
    }
  }

  function buildBase() {
    // Ground underside plate foot
    fillEllipse(layer, 78, 114, 48, 22, (x, y, u, v) => {
      const d = 0.45 + v * 0.35 + u * 0.18;
      return bayer(x, y) < d ? 1 : 2;
    });
    flushLayer(base, 2.4);

    // Wide white ceramic pasta plate exterior bowl
    fillEllipse(layer, 78, 108, 63, 28, (x, y, u, v) => {
      const sh = clamp(0.18 + Math.max(0, v) * 0.58 + u * 0.15, 0, 0.82);
      const stripe = Math.abs(Math.hypot(u, v) - 0.88) < 0.045;
      if (stripe && v > -0.05) return 1;
      if (v > 0.62) return (((x + y) & 3) === 0 || bayer(x, y) < sh) ? 1 : 2;
      return bayer(x, y) < sh * 0.55 ? 1 : 2;
    });
    flushLayer(base, 2.6);

    // Plate upper white rim face
    fillEllipse(layer, 78, 101, 63, 26, (x, y, u, v, d) => {
      const r = Math.sqrt(d);
      // Outer crisp rim highlight band
      if (r > 0.87) {
        if (v > 0.35 && bayer(x, y) < 0.18) return 1;
        return 2;
      }
      // Subtle engraved decorative rim line (typical pasta plate)
      if (r > 0.82 && r < 0.855) return 1;
      if (r > 0.77 && r < 0.805) return bayer(x, y) < 0.25 + Math.max(0, v) * 0.25 ? 1 : 2;
      // Inner well shaded rim
      const well = clamp(0.16 + u * 0.12 - v * 0.18 + (r > 0.68 ? 0.22 : 0), 0.05, 0.55);
      return bayer(x, y) < well ? 1 : 2;
    });
    flushLayer(base, 2.2);

    // Soft cast shadow of pasta mound inside well
    fillEllipse(layer, 79, 106, 46, 17, (x, y, u, v, d) => {
      const edge = (1 - d) * 0.9;
      return bayer(x, y) < Math.min(0.82, edge + 0.15) ? 1 : 2;
    });
    flushLayer(base, 0);

    // Base creamy sauce pool beneath strands
    fillEllipse(layer, 78, 103, 44, 17, (x, y, u, v) => {
      const h = hash(x, y);
      let d = 0.08 + Math.max(0, v) * 0.26 + Math.max(0, u) * 0.12;
      if (h > 0.94) d += 0.5;
      return bayer(x, y) < d ? 1 : 2;
    });
    flushLayer(base, 1.8);

    // Wide creamy tarako pasta mound (soft rounded dome, bright strands)
    const strands = [
      [[38, 102], [56, 80], [98, 78], [118, 100], 4.6, 0.16, 1],
      [[42, 95], [60, 72], [96, 70], [114, 94], 4.7, 0.14, 2],
      [[50, 88], [64, 67], [92, 66], [106, 88], 4.6, 0.10, 3],
      [[36, 106], [56, 88], [94, 83], [120, 104], 4.8, 0.16, 4],
      [[42, 110], [68, 92], [98, 94], [118, 108], 4.9, 0.14, 5],
      [[48, 99], [66, 79], [94, 76], [110, 96], 4.6, 0.08, 6],
      [[44, 101], [72, 86], [96, 90], [114, 109], 4.7, 0.12, 7],
      [[39, 107], [52, 97], [78, 96], [98, 112], 4.8, 0.14, 8],
      [[54, 89], [70, 75], [90, 75], [102, 91], 4.5, 0.06, 9],
      [[58, 112], [76, 97], [102, 98], [116, 109], 4.7, 0.14, 10],
      [[45, 112], [64, 102], [86, 104], [102, 114], 4.7, 0.14, 11],
      [[56, 92], [70, 83], [88, 84], [100, 97], 4.4, 0.06, 12]
    ];
    for (const s of strands) drawStrand(base, s[0], s[1], s[2], s[3], s[4], s[5], s[6]);

    // Plump cod-roe tarako cream dollop near front-center
    fillEllipse(layer, 76, 86, 12, 6, (x, y, u, v, d) => {
      const h = hash(x * 7, y * 11);
      if (d < 0.85 && h > 0.78) return 1;
      return bayer(x, y) < 0.18 + Math.max(0, v) * 0.25 ? 1 : 2;
    });
    flushLayer(base, 1.5);

    // Crisp dark shredded nori seaweed strips with white micro-sheen
    const nori = [
      [[52, 82], [61, 86], [66, 90], 2.0],
      [[84, 82], [93, 86], [100, 93], 2.1],
      [[58, 96], [69, 94], [78, 99], 2.0],
      [[88, 96], [97, 94], [105, 101], 1.9],
      [[65, 106], [76, 104], [84, 108], 2.0],
      [[50, 91], [54, 101], [58, 105], 1.8],
      [[94, 75], [101, 81], [106, 86], 1.8],
      [[75, 92], [82, 88], [89, 92], 1.7]
    ];
    for (const [p0, p1, p2, w] of nori) {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, m = 1 - t;
        const x = m*m*p0[0] + 2*m*t*p1[0] + t*t*p2[0];
        const y = m*m*p0[1] + 2*m*t*p1[1] + t*t*p2[1];
        const d = disc(w);
        for (let k = 0; k < d.length; k++) put(layer, x + d[k][0], y + d[k][1], 1);
        if (i === 9 || i === 10) put(layer, x, y - 0.5, 2);
      }
      flushLayer(base, 0.8, 2);
    }

    // Extra front rim gloss highlight for plate elegance
    for (let a = 0.25; a <= 0.88; a += 0.015) {
      const x = 78 + Math.cos(Math.PI * a) * 58;
      const y = 101 + Math.sin(Math.PI * a) * 23;
      if (a > 0.3 && a < 0.72) put(base, x, y, 2);
    }
  }

  function drawShisoLeaf(sway) {
    // Organic tilted serrated shiso leaf (soft heart curve + bold white midrib/veins)
    const ox = 77, oy = 82;
    const ang = -1.42 + sway * 0.08;
    const len = 46;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.5) {
      const t = u / len;
      const curve = Math.sin(t * Math.PI) * 3.5;
      // Broad rounded base near stem tapering to crisp tip
      const baseW = Math.pow(Math.sin(Math.pow(t, 0.45) * Math.PI), 0.75) * 19.0;
      const tooth = t > 0.12 && t < 0.94 ? Math.sin(t * 32) * 1.8 : 0;
      const hw = Math.max(0.8, baseW + tooth);
      for (let v = -hw; v <= hw; v += 0.5) {
        const x = Math.round(ox + u * ca - (v + curve) * sa);
        const y = Math.round(oy + u * sa + (v + curve) * ca);
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const absV = Math.abs(v) / (hw || 1);
        const midRib = Math.abs(v) < 1.1 && t < 0.88;
        const vp = ((t * 8.5 - absV * 1.7) % 1 + 1) % 1;
        const sideVein = absV > 0.15 && absV < 0.86 && vp < 0.14;
        if (midRib || sideVein) { layer[y * S + x] = 2; continue; }
        // Fresh bright-mid woodcut leaf shading so veins read clearly
        let dens = v < 0 ? 0.38 : 0.58;
        if (absV > 0.78) dens += 0.16;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 2.0, 1, 1.3);
  }

  function drawSteam(f) {
    const plumes = [
      [54, 62, 34, 0, 1.0],
      [98, 60, 38, 16, 1.15],
      [68, 49, 28, 30, 0.85]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.2 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.5 - f * Math.PI / 12 + phase) * (4.2 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.4 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) put(grid, cx + dx, cy + dy, 1);
      }
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
    put(grid, cx - 1, cy, 2); put(grid, cx + 1, cy, 2);
    put(grid, cx, cy - 1, 2); put(grid, cx, cy + 1, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    const sway = Math.sin(f * Math.PI / 24);
    drawShisoLeaf(sway);
    drawSteam(f);
    const stars = [
      [58, 86, 4, 5],
      [96, 89, 20, 4],
      [78, 102, 34, 4]
    ];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tarako_pasta_mono;
},
function(){
const food_genovese_pasta_mono = (() => {
  // ジェノベーゼパスタ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1, haloR = 0) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (haloR > 0) {
      const hd = disc(haloR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < hd.length; k++) {
            const nx = x + hd[k][0], ny = y + hd[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function scallopedPlate(cx, cy, rx, ry, lobes, amp, fn) {
    const xa = Math.max(3, Math.floor(cx - rx - amp - 1)), xb = Math.min(S - 4, Math.ceil(cx + rx + amp + 1));
    const ya = Math.max(3, Math.floor(cy - ry - amp - 1)), yb = Math.min(S - 4, Math.ceil(cy + ry + amp + 1));
    for (let y = ya; y <= yb; y++) {
      const v = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx;
        const ang = Math.atan2(v, u);
        const rimScale = 1 + Math.abs(Math.cos(ang * lobes * 0.5)) * (amp / rx);
        const r = Math.hypot(u, v) / rimScale;
        if (r <= 1) {
          const c = fn(x, y, u, v, r, ang);
          if (c) layer[y * S + x] = c;
        }
      }
    }
  }

  function drawPestoStrand(dst, p0, p1, p2, p3, halfW) {
    const steps = 38;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      pts.push([
        m*m*m*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t*t*t*p3[0],
        m*m*m*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t*t*t*p3[1]
      ]);
    }
    const rOut = halfW + 1.5;
    for (let i = 0; i < steps; i++) {
      const a = pts[i], b = pts[i + 1];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const vl = Math.hypot(vx, vy) || 1;
      const xa = Math.max(4, Math.floor(Math.min(a[0], b[0]) - rOut));
      const xb = Math.min(S - 5, Math.ceil(Math.max(a[0], b[0]) + rOut));
      const ya = Math.max(4, Math.floor(Math.min(a[1], b[1]) - rOut));
      const yb = Math.min(S - 5, Math.ceil(Math.max(a[1], b[1]) + rOut));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vl * vl));
          const px = a[0] + vx * t, py = a[1] + vy * t;
          const dist = Math.hypot(x - px, y - py);
          if (dist > rOut) continue;
          const idx = y * S + x;
          if (dist > halfW - 0.1) {
            if (layer[idx] !== 2 && layer[idx] !== 3) layer[idx] = 1;
          } else {
            // Rich basil-coated pasta: deep woodcut mid-dark with bright sunlit ridge
            const up = (y - py) / halfW;
            let dens = 0.56 + up * 0.34;
            if (up < -0.35 && ((x + y) % 3 !== 0)) dens = 0.14;
            layer[idx] = bayer(x, y) < clamp(dens, 0.08, 0.92) ? 3 : 2;
          }
        }
      }
    }
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v === 3 ? 1 : v; layer[row + x] = 0; }
      }
    }
  }

  function drawTomato(dst, cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r, d = u * u + v * v;
        if (d > 1) continue;
        // Bold curved glossy specular dot on rich dark tomato skin
        const spec = Math.hypot(u + 0.38, v + 0.38);
        if (spec < 0.32) { layer[y * S + x] = 2; continue; }
        const shade = clamp(0.68 + u * 0.25 + v * 0.30, 0.48, 0.94);
        const hLine = (x - y) % 3 === 0 && v > -0.1;
        layer[y * S + x] = (bayer(x, y) < shade || hLine) ? 1 : 2;
      }
    }
    flushLayer(dst, 1.9, 1, 0.8);
  }

  function drawMozzarella(dst, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const sh = v > 0.22 ? (v - 0.22) * 0.52 + Math.max(0, u) * 0.14 : 0;
        layer[y * S + x] = bayer(x, y) < sh ? 1 : 2;
      }
    }
    flushLayer(dst, 2.0, 1, 0.6);
  }

  function buildBase() {
    // Scalloped cream ceramic plate underside
    scallopedPlate(78, 109, 59, 25, 10, 4.2, (x, y, u, v) => {
      const sh = clamp(0.32 + Math.max(0, v) * 0.52 + u * 0.18, 0.18, 0.86);
      return (((x + y) % 3 === 0 && v > 0.25) || bayer(x, y) < sh) ? 1 : 2;
    });
    flushLayer(base, 2.5);

    // Scalloped plate upper face
    scallopedPlate(78, 102, 59, 24, 10, 4.2, (x, y, u, v, r) => {
      if (r > 0.86) return v > 0.4 && bayer(x, y) < 0.2 ? 1 : 2;
      if (r > 0.81 && r < 0.85) return 1;
      if (r > 0.72) return bayer(x, y) < 0.14 + Math.max(0, u * 0.14) ? 1 : 2;
      return bayer(x, y) < 0.42 + u * 0.15 ? 1 : 2;
    });
    flushLayer(base, 2.1);

    // Base mound of dark basil pesto pasta
    for (let y = 73; y <= 116; y++) {
      for (let x = 32; x <= 124; x++) {
        const u = (x - 78) / 45, v = (y - 98) / 20;
        if (u * u + v * v <= 1) {
          layer[y * S + x] = bayer(x, y) < 0.72 + v * 0.18 ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.0);

    // Intertwined basil-coated spaghetti coils
    const coils = [
      [[42, 95], [56, 76], [96, 74], [114, 96], 4.2],
      [[46, 89], [64, 70], [92, 68], [108, 90], 4.0],
      [[38, 104], [54, 86], [84, 80], [118, 102], 4.3],
      [[44, 108], [70, 88], [98, 90], [116, 106], 4.4],
      [[52, 98], [62, 78], [92, 74], [104, 94], 4.1],
      [[40, 101], [56, 94], [80, 96], [98, 111], 4.2],
      [[58, 110], [74, 93], [98, 97], [111, 109], 4.2],
      [[54, 85], [68, 74], [88, 74], [100, 86], 4.0],
      [[49, 104], [66, 88], [88, 86], [104, 106], 4.1]
    ];
    for (const c of coils) drawPestoStrand(base, c[0], c[1], c[2], c[3], c[4]);

    // Snowy fresh mozzarella balls popping sharply against dark pesto
    drawMozzarella(base, 58, 88, 7.6, 6.8);
    drawMozzarella(base, 94, 82, 7.2, 6.4);
    drawMozzarella(base, 78, 104, 7.8, 6.6);
    drawMozzarella(base, 64, 100, 5.8, 5.2);

    // Glossy halved/round cherry tomatoes
    drawTomato(base, 70, 94, 7.4);
    drawTomato(base, 102, 94, 7.2);
    drawTomato(base, 52, 99, 6.8);

    // Pine nuts (small pale teardrop accents)
    const nuts = [[84, 89], [66, 80], [92, 103], [46, 95]];
    for (const [nx, ny] of nuts) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 7 + dy * dy / 4 <= 1) put(layer, nx + dx, ny + dy, 2);
        }
      }
      flushLayer(base, 1.3);
    }
  }

  function drawBasilLeaf(ox, oy, ang, len, wid, sway) {
    const ca = Math.cos(ang + sway), sa = Math.sin(ang + sway);
    for (let u = 0; u <= len; u += 0.5) {
      const t = u / len;
      const hw = Math.sin(Math.pow(t, 0.7) * Math.PI) * wid;
      for (let v = -hw; v <= hw; v += 0.5) {
        const x = Math.round(ox + u * ca - v * sa);
        const y = Math.round(oy + u * sa + v * ca);
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const absV = Math.abs(v) / (hw || 1);
        const mid = Math.abs(v) < 1.15 && t < 0.88;
        const cupHighlight = v < -0.5 && absV < 0.65 && absV > 0.2 && t > 0.2 && t < 0.78;
        if (mid) layer[y * S + x] = 2;
        else if (cupHighlight && bayer(x, y) < 0.5) layer[y * S + x] = 2;
        else {
          const dens = v > 0 ? 0.66 : 0.42;
          layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 2.0, 1, 1.2);
  }

  function drawSteam(f) {
    const plumes = [
      [56, 62, 34, 6, 0.95],
      [100, 62, 36, 24, 1.05],
      [78, 46, 26, 38, 0.85]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.2 - f * Math.PI / 12 + phase) * (4.0 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
    put(grid, cx - 1, cy - 1, 2); put(grid, cx + 1, cy + 1, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    const sway = Math.sin(f * Math.PI / 24) * 0.14;
    // Crown of three wide spread glossy basil leaves
    drawBasilLeaf(78, 77, -2.52, 34, 11.0, sway * 0.8);
    drawBasilLeaf(79, 77, -0.58, 32, 10.5, -sway * 0.7);
    drawBasilLeaf(78, 75, -1.56, 33, 11.0, sway);
    drawSteam(f);
    const stars = [[69, 91, 8, 4], [100, 91, 26, 4], [92, 79, 38, 3]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_genovese_pasta_mono;
},
function(){
const food_cream_stew_mono = (() => {
  // クリームシチュー 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildBase() {
    // Foot ring under white porcelain stew bowl
    for (let y = 123; y <= 135; y++) {
      const t = (y - 123) / 12;
      const hw = 30 - t * 4;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        layer[y * S + x] = bayer(x, y) < 0.45 + u * 0.25 + t * 0.22 ? 1 : 2;
      }
    }
    flushLayer(base, 2.3);

    // Outer curving porcelain bowl belly
    for (let y = 84; y <= 128; y++) {
      const t = (y - 84) / 44;
      const hw = 58 * Math.pow(1 - t * 0.72, 0.48);
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        // Clean ceramic shading: crisp sunlit left side, delicate right hatch shadow
        let dens = 0.08 + Math.max(0, u + 0.1) * 0.36 + t * 0.24;
        if (u > 0.48) dens += 0.14;
        if (u < -0.62 && u > -0.84) dens = 0.0;
        // Classic porcelain geometric band across lower belly
        const band = t > 0.56 && t < 0.74;
        let c = bayer(x, y) < clamp(dens, 0, 0.85) ? 1 : 2;
        if (band) {
          const bx = ((x + 12) % 10);
          if (t < 0.60 || t > 0.70) c = 1;
          else if (bx >= 3 && bx <= 6) c = 1;
        }
        layer[y * S + x] = c;
      }
    }
    flushLayer(base, 2.6);

    // Wide rounded bowl rim flange with classic blue-dot ink pattern
    for (let y = 55; y <= 113; y++) {
      const v = (y - 84) / 29;
      for (let x = 20; x <= 136; x++) {
        const u = (x - 78) / 58;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.83) {
          // Rim pattern: crisp white porcelain with delicate spaced dashes around lip
          const ang = (Math.atan2(v, u) + Math.PI) / (Math.PI * 2);
          const tick = ((ang * 28) % 1) < 0.38;
          if (r > 0.90 && r < 0.95 && tick) layer[y * S + x] = 1;
          else if (r > 0.84 && r < 0.87) layer[y * S + x] = 1;
          else layer[y * S + x] = (v > 0.4 && bayer(x, y) < 0.14) ? 1 : 2;
        } else {
          // Creamy inner rim wall receding down to stew
          const rimSh = clamp(0.20 + u * 0.16 - v * 0.22, 0.04, 0.52);
          layer[y * S + x] = bayer(x, y) < rimSh ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.3);
  }

  function drawStewAndToppings(bob) {
    // Rich creamy white stew surface
    for (let y = 62; y <= 106; y++) {
      const v = (y - 84) / 22;
      for (let x = 31; x <= 125; x++) {
        const u = (x - 78) / 47;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        let dens = 0.04 + Math.max(0, r - 0.65) * 0.42;
        // Soft simmering concentric ripples
        const rip = Math.sin(r * 16 - bob * Math.PI * 2);
        if (r > 0.55 && r < 0.88 && rip > 0.78) dens = 0.32;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);

    const b1 = Math.round(Math.sin(bob * Math.PI * 2) * 1.1);
    const b2 = Math.round(Math.cos(bob * Math.PI * 2) * 1.1);

    // Chunks back-to-front: chicken, potato, carrot, broccoli
    // Soft potato chunk (left-back)
    drawChunk(59, 77 + b1, 11, 8, (x, y, u, v) => bayer(x, y) < (v > 0.2 ? 0.24 : 0.05) + Math.max(0, u) * 0.12 ? 1 : 2);
    // Tender chicken piece (center-back)
    drawChunk(78, 74 + b2, 12, 8.5, (x, y, u, v) => {
      const grain = ((x + y) % 5 === 0) && v > -0.2;
      return (grain || bayer(x, y) < 0.16 + Math.max(0, v) * 0.28) ? 1 : 2;
    });
    // Round carrot slices (right & left-front)
    drawChunk(98, 79 + b1, 9.5, 7.2, (x, y, u, v) => {
      const ring = Math.abs(Math.hypot(u, v) - 0.58) < 0.12;
      if (ring && bayer(x, y) < 0.7) return 1;
      return bayer(x, y) < 0.36 + v * 0.22 + u * 0.15 ? 1 : 2;
    });
    drawChunk(55, 88 + b2, 8.2, 6.2, (x, y, u, v) => bayer(x, y) < 0.42 + v * 0.24 ? 1 : 2);
    drawChunk(95, 92 + b1, 9.5, 7.0, (x, y, u, v) => bayer(x, y) < 0.18 + Math.max(0, v) * 0.3 ? 1 : 2);

    // Vibrant dark textured broccoli florets (center-front hero!)
    const florets = [
      [71, 87 + b1, 7.4, 6.4],
      [81, 84 + b1, 8.0, 6.8],
      [86, 91 + b1, 7.0, 6.0],
      [74, 93 + b1, 7.2, 6.2]
    ];
    for (const [cx, cy, rx, ry] of florets) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const bump = Math.sin(Math.atan2(v, u) * 7) * 0.12;
          if (Math.hypot(u, v) <= 1 + bump) {
            const hi = u < -0.15 && v < -0.15 && ((x + y) % 2 === 0);
            const dens = 0.62 + v * 0.25 + u * 0.16;
            layer[y * S + x] = (!hi && bayer(x, y) < dens) ? 1 : 2;
          }
        }
      }
    }
    flushLayer(grid, 1.9);
    // Tiny black pepper specks
    const peppers = [[48, 82], [65, 94], [108, 86], [85, 70], [45, 92], [104, 96]];
    for (const [px, py] of peppers) {
      put(grid, px, py + (px % 2 ? b1 : b2), 1);
      put(grid, px + 1, py + (px % 2 ? b1 : b2), 1);
    }
  }

  function drawChunk(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) layer[y * S + x] = fn(x, y, u, v);
      }
    }
    flushLayer(grid, 1.8);
  }

  function drawSteam(f) {
    const plumes = [
      [56, 54, 34, 0, 1.0],
      [80, 50, 36, 16, 1.1],
      [102, 54, 32, 32, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.2 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (4.1 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.4 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawStewAndToppings(f / 48);
    drawSteam(f);
    const stars = [[62, 74, 6, 4], [104, 83, 28, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cream_stew_mono;
},
function(){
const food_pot_au_feu_mono = (() => {
  // ポトフ鍋 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function drawHandle(cx, cy, side) {
    // Sturdy cast-iron loop handle on left (-1) or right (+1)
    for (let y = cy - 11; y <= cy + 12; y++) {
      const v = (y - cy) / 11;
      for (let dx = 0; dx <= 16; dx++) {
        const u = dx / 14;
        const r = Math.hypot(u, v);
        if (r > 1.05 || (r < 0.42 && dx < 10)) continue;
        const x = cx + side * dx;
        const rimHi = v < -0.58 && u > 0.15 && u < 0.88;
        layer[y * S + x] = (rimHi || (side < 0 && v < -0.25 && dx > 4 && dx < 11 && bayer(x, y) < 0.3)) ? 2 : 1;
      }
    }
    flushLayer(base, 2.2);
  }

  function buildBase() {
    drawHandle(26, 94, -1);
    drawHandle(130, 94, 1);

    // Heavy matte-black cast-iron cocotte body
    for (let y = 78; y <= 133; y++) {
      const t = (y - 78) / 55;
      const hw = t > 0.78 ? 55 - Math.pow((t - 0.78) / 0.22, 1.8) * 14 : 55 + Math.sin(t * 2.2) * 1.5;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        // Bold woodcut black iron with dramatic white vertical specular rib & crosshatched reflection
        let val = 1;
        if (u > -0.78 && u < -0.60 && t > 0.12 && t < 0.78) val = bayer(x, y) < 0.18 ? 1 : 2;
        else if (u > -0.56 && u < -0.36 && t > 0.15 && t < 0.76) val = bayer(x, y) < 0.56 + t * 0.2 ? 1 : 2;
        else if (u > 0.52 && u < 0.76 && t > 0.14 && t < 0.72) val = bayer(x, y) < 0.76 ? 1 : 2;
        else if (t > 0.08 && t < 0.14 && u > -0.82 && u < 0.82 && (x % 3 !== 0)) val = 2; // rim reflection lip
        else if (t > 0.78 && t < 0.83 && u > -0.78 && u < 0.70 && (x % 2 === 0)) val = 2; // curved lower iron bevel
        else if (t > 0.86 && t < 0.90 && u > -0.55 && u < 0.35 && (x % 3 === 0)) val = 2;
        else if (bayer(x, y) > 0.88 && t < 0.75) val = 2;
        layer[y * S + x] = val;
      }
    }
    flushLayer(base, 2.5);

    // Wide black iron rim ring with bright crisp top edge
    for (let y = 55; y <= 105; y++) {
      const v = (y - 80) / 25;
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 56;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.86) {
          // Crisp shiny white rim highlight separating pot interior from dark rim
          layer[y * S + x] = (r > 0.90 && r < 0.95 && v < 0.55) ? 2 : 1;
        } else {
          layer[y * S + x] = 2;
        }
      }
    }
    flushLayer(base, 2.1);
  }

  function drawSausage(cx, cy, ang, len, rad) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - len); y <= Math.ceil(cy + len); y++) {
      for (let x = Math.floor(cx - len); x <= Math.ceil(cx + len); x++) {
        const dx = x - cx, dy = y - cy;
        const along = dx * ca + dy * sa;
        const perp = -dx * sa + dy * ca;
        const clamped = clamp(along, -len * 0.5, len * 0.5);
        const curveY = perp - (clamped * clamped) / 140;
        const ex = along - clamped;
        const d = Math.hypot(ex, curveY) / rad;
        if (d > 1) continue;
        // Shiny casing highlight ribbon + diagonal crosshatch belly
        const hi = curveY < -rad * 0.25 && curveY > -rad * 0.68 && Math.abs(along) < len * 0.42;
        if (hi) layer[y * S + x] = 2;
        else {
          const dens = 0.50 + (curveY / rad) * 0.36;
          layer[y * S + x] = (bayer(x, y) < dens || ((x + y) % 3 === 0 && curveY > 1)) ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 2.0);
  }

  function drawBrothAndVeggies(bob) {
    const b1 = Math.round(Math.sin(bob * Math.PI * 2) * 1.0);
    const b2 = Math.round(Math.cos(bob * Math.PI * 2) * 1.0);

    // Golden clear pot-au-feu broth
    for (let y = 59; y <= 101; y++) {
      const v = (y - 80) / 21;
      for (let x = 30; x <= 126; x++) {
        const u = (x - 78) / 48;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        let dens = 0.14 + Math.max(0, r - 0.62) * 0.36;
        const rip = Math.sin(r * 14 - bob * Math.PI * 2);
        if (r > 0.35 && rip > 0.8) dens = 0.38;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);

    // Layered leafy boiled cabbage wedge (left)
    for (let y = 62 + b1; y <= 89 + b1; y++) {
      for (let x = 39; x <= 68; x++) {
        const u = (x - 54) / 14, v = (y - (76 + b1)) / 12;
        const wave = Math.sin(u * 4 + v * 3) * 0.14;
        if (Math.hypot(u, v) <= 1 + wave) {
          const fold = Math.abs(Math.sin(u * 5.2 - v * 2.6)) < 0.16;
          layer[y * S + x] = (fold || bayer(x, y) < 0.22 + v * 0.22) ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 1.9);

    // Round carrot chunks (right & bottom)
    const carrots = [[99, 77 + b2, 9.5, 7.2], [93, 91 + b1, 8.8, 6.8]];
    for (const [cx, cy, rx, ry] of carrots) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v <= 1) {
            const spec = u < -0.2 && v < -0.2 && Math.hypot(u + 0.35, v + 0.35) < 0.25;
            layer[y * S + x] = (!spec && bayer(x, y) < 0.44 + v * 0.28 + u * 0.14) ? 1 : 2;
          }
        }
      }
      flushLayer(grid, 1.8);
    }

    // Creamy whole potato chunk (left front)
    for (let y = 82 + b2; y <= 97 + b2; y++) {
      for (let x = 49; x <= 68; x++) {
        const u = (x - 58) / 9.5, v = (y - (90 + b2)) / 7.5;
        if (u * u + v * v <= 1) {
          layer[y * S + x] = bayer(x, y) < 0.08 + Math.max(0, v) * 0.24 ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 1.8);

    // Pair of plump crossed sausages (front hero!)
    drawSausage(79, 77 + b2, 0.24, 30, 6.8);
    drawSausage(74, 83 + b1, -0.32, 29, 7.0);
  }

  function drawSteam(f) {
    const plumes = [
      [54, 52, 34, 4, 1.0],
      [78, 49, 36, 18, 1.1],
      [104, 52, 32, 34, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.2 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.4 - f * Math.PI / 12 + phase) * (4.1 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.4 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawBrothAndVeggies(f / 48);
    drawSteam(f);
    const stars = [[42, 98, 4, 4], [82, 74, 26, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pot_au_feu_mono;
},
function(){
const food_menchi_katsu_mono = (() => {
  // メンチカツ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function fillPanko(cx, cy, rx, ry, seed) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const ang = Math.atan2(v, u);
        const bump = (hash(Math.floor(ang * 14) + seed, seed) - 0.5) * 0.14;
        if (Math.hypot(u, v) > 1 + bump) continue;
        // Crunchy panko breadcrumb stipple clusters
        const bx = Math.floor(x / 3), by = Math.floor(y / 3);
        const bh = hash(bx + seed * 3, by + seed * 5);
        let dens = 0.30 + u * 0.16 + v * 0.34;
        if (bh > 0.78) dens += 0.34;
        else if (bh < 0.22 && v < 0.35) dens -= 0.28;
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0.04, 0.94) ? 1 : 2;
      }
    }
  }

  function buildBase() {
    // Oval ceramic plate base shadow
    for (let y = 84; y <= 136; y++) {
      const v = (y - 110) / 26;
      for (let x = 16; x <= 140; x++) {
        const u = (x - 78) / 62;
        if (u * u + v * v <= 1) {
          layer[y * S + x] = bayer(x, y) < 0.28 + Math.max(0, v) * 0.52 + u * 0.14 ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.5);

    // Plate upper white face with subtle engraved rim ring
    for (let y = 78; y <= 129; y++) {
      const v = (y - 103.5) / 25.5;
      for (let x = 16; x <= 140; x++) {
        const u = (x - 78) / 62;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.88) layer[y * S + x] = (v > 0.35 && bayer(x, y) < 0.2) ? 1 : 2;
        else if (r > 0.83 && r < 0.86) layer[y * S + x] = 1;
        else {
          const cast = Math.hypot((x - 79) / 48, (y - 107) / 18) < 1 ? 0.34 : 0;
          layer[y * S + x] = bayer(x, y) < clamp(0.08 + cast + u * 0.08, 0, 0.65) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.2);

    // Fluffy pile of shredded cabbage leaves on left
    const fronds = [
      [34, 86, 17, 13, -0.5],
      [42, 74, 15, 13, -0.25],
      [51, 88, 17, 12, 0.2],
      [39, 98, 16, 11, -0.15]
    ];
    for (const [cx, cy, rx, ry, twist] of fronds) {
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const ruffle = Math.sin(Math.atan2(v, u) * 7 + twist * 4) * 0.16;
          if (Math.hypot(u, v) > 1 + ruffle) continue;
          const vein = Math.abs(Math.sin(u * 4.5 + v * 3.5)) < 0.18;
          layer[y * S + x] = (vein || bayer(x, y) < 0.28 + v * 0.25 + u * 0.1) ? 1 : 2;
        }
      }
      flushLayer(base, 1.8);
    }

    // Rear whole golden menchi-katsu peeking right
    fillPanko(99, 86, 25, 22, 11);
    flushLayer(base, 2.3);

    // Front halved round menchi-katsu outer crunchy panko shell
    fillPanko(74, 96, 26, 24, 29);
    flushLayer(base, 2.5);

    // Cut cross-section thick outer breading rim
    for (let y = 76; y <= 116; y++) {
      for (let x = 51; x <= 97; x++) {
        const u = (x - 74) / 22.5, v = (y - 96) / 19.5;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.80) {
          // Light crispy golden rim crust contrasting with dark juicy meat
          const h = hash(Math.floor(x / 2), Math.floor(y / 2));
          layer[y * S + x] = (h > 0.72 || bayer(x, y) < 0.18) ? 1 : 2;
        } else {
          // Rich dense minced meat interior with diced onion specks & juicy glistening whites
          const mx = Math.floor(x / 2), my = Math.floor(y / 2);
          const mh = hash(mx * 5, my * 7);
          let val = 1;
          if (mh > 0.80) val = 2; // tender fat/onion flecks
          else if (bayer(x, y) > 0.74 - v * 0.14) val = 2;
          layer[y * S + x] = val;
        }
      }
    }
    flushLayer(base, 2.0);
  }

  function drawSteam(f) {
    const plumes = [
      [62, 62, 34, 2, 1.0],
      [96, 56, 36, 20, 1.05],
      [78, 52, 28, 36, 0.85]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.2 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  function drawJuiceDrip(f) {
    const t = f % 24;
    if (t < 14) {
      const y = 104 + Math.round(t * t * 0.08);
      if (y <= 122) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4) put(grid, 73 + dx, y + dy, Math.abs(dx) + Math.abs(dy) >= 3 ? 1 : 2);
          }
        }
        put(grid, 73, y, 2);
      }
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawJuiceDrip(f);
    drawSteam(f);
    const stars = [[69, 92, 4, 5], [82, 102, 22, 4], [106, 79, 36, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_menchi_katsu_mono;
},
function(){
const food_ham_katsu_mono = (() => {
  // 厚切りハムカツ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function drawBatteredRect(cx, cy, hw, hh, ang, seed, withHam) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.hypot(hw, hh) + 6);
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const edgeJitter = (hash(Math.floor(u / 3) + seed, Math.floor(v / 3) + seed * 3) - 0.5) * 3.4;
        const ax = Math.abs(u) - (hw - 4 + edgeJitter);
        const ay = Math.abs(v) - (hh - 4 + edgeJitter);
        const r = Math.hypot(Math.max(0, ax), Math.max(0, ay));
        if (r > 4.2) continue;

        if (withHam && Math.abs(u) < hw - 7.5 && Math.abs(v) < hh - 7.5) {
          // Thick pale juicy ham cut face inside crunchy breading frame
          const rim = Math.abs(u) > hw - 10 || Math.abs(v) > hh - 10;
          if (rim && (u < 0 || v < 0)) {
            layer[y * S + x] = 2;
          } else {
            // Smooth pale juicy ham with gentle gradient & subtle meat fibers
            const g = hash(Math.floor(u / 2), Math.floor(v / 2));
            let d = 0.22 + (v / hh) * 0.22 + (u / hw) * 0.14;
            if (v > -2 && v < 4 && (Math.round(u + v * 0.4) % 7 === 0)) d += 0.22;
            if (g > 0.84) d += 0.28;
            if (Math.abs(u) > hw - 9.5 && u > 0) d = 0.74;
            layer[y * S + x] = bayer(x, y) < clamp(d, 0.08, 0.88) ? 1 : 2;
          }
        } else {
          // Crunchy golden panko crumb coating
          const bx = Math.floor(x / 3), by = Math.floor(y / 3);
          const bh = hash(bx + seed * 7, by + seed * 11);
          let dens = 0.36 + (v / hh) * 0.28 + (u / hw) * 0.18;
          if (bh > 0.74) dens += 0.34;
          else if (bh < 0.24) dens -= 0.28;
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0.05, 0.94) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.4);

    if (withHam) {
      // Crisp thin ink line separating ham face from crunchy panko frame
      for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
        for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          const onX = Math.abs(Math.abs(u) - (hw - 7.5)) < 0.8 && Math.abs(v) <= hh - 7.2;
          const onY = Math.abs(Math.abs(v) - (hh - 7.5)) < 0.8 && Math.abs(u) <= hw - 7.2;
          if (onX || onY) put(base, x, y, 1);
        }
      }
    }
  }

  function buildBase() {
    // Oval ceramic plate base shadow
    for (let y = 84; y <= 136; y++) {
      const v = (y - 110) / 26;
      for (let x = 16; x <= 140; x++) {
        const u = (x - 78) / 62;
        if (u * u + v * v <= 1) {
          layer[y * S + x] = bayer(x, y) < 0.28 + Math.max(0, v) * 0.52 + u * 0.14 ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.5);

    // Plate upper white face
    for (let y = 78; y <= 129; y++) {
      const v = (y - 103.5) / 25.5;
      for (let x = 16; x <= 140; x++) {
        const u = (x - 78) / 62;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.88) layer[y * S + x] = (v > 0.35 && bayer(x, y) < 0.2) ? 1 : 2;
        else if (r > 0.83 && r < 0.86) layer[y * S + x] = 1;
        else {
          const cast = Math.hypot((x - 79) / 48, (y - 107) / 18) < 1 ? 0.32 : 0;
          layer[y * S + x] = bayer(x, y) < clamp(0.08 + cast + u * 0.08, 0, 0.65) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.2);

    // Fluffy cabbage shreds on left side
    const fronds = [
      [35, 86, 16, 13, -0.45],
      [44, 72, 15, 13, -0.2],
      [40, 99, 15, 11, 0.2]
    ];
    for (const [cx, cy, rx, ry, twist] of fronds) {
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const ruffle = Math.sin(Math.atan2(v, u) * 7 + twist * 4) * 0.16;
          if (Math.hypot(u, v) > 1 + ruffle) continue;
          const vein = Math.abs(Math.sin(u * 4.5 + v * 3.5)) < 0.18;
          layer[y * S + x] = (vein || bayer(x, y) < 0.28 + v * 0.25) ? 1 : 2;
        }
      }
      flushLayer(base, 1.8);
    }

    // Rear slab of golden breaded ham-katsu tilted back-right
    drawBatteredRect(96, 80, 25, 22, 0.22, 17, false);

    // Front thick-cut halved ham-katsu hero!
    drawBatteredRect(76, 97, 30, 23, -0.10, 41, true);
  }

  function drawSheen(f) {
    // Diagonal white gloss passing cleanly over thick pink ham slice
    const t = f % 36;
    if (t >= 18) return;
    const sweep = (t - 4) * 4.2;
    for (let y = 80; y <= 113; y++) {
      for (let x = 52; x <= 99; x++) {
        const dx = x - 76, dy = y - 97;
        const u = dx * Math.cos(-0.10) + dy * Math.sin(-0.10);
        const v = -dx * Math.sin(-0.10) + dy * Math.cos(-0.10);
        if (Math.abs(u) < 20 && Math.abs(v) < 13) {
          const band = u + v * 0.7 - sweep;
          if (band > -2.5 && band < 2.5) put(grid, x, y, 2);
        }
      }
    }
  }

  function drawSteam(f) {
    const plumes = [
      [58, 56, 32, 0, 1.0],
      [96, 52, 34, 18, 1.05],
      [78, 50, 28, 34, 0.85]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawSheen(f);
    drawSteam(f);
    const stars = [[107, 69, 6, 4], [62, 87, 26, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ham_katsu_mono;
},
function(){
const food_jam_bread_mono = (() => {
  // いちごジャムパン 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function drawBunHalf(cx, cy, side, tilt) {
    const ca = Math.cos(tilt * side), sa = Math.sin(tilt * side);
    for (let y = Math.floor(cy - 40); y <= Math.ceil(cy + 40); y++) {
      for (let x = Math.floor(cx - 46); x <= Math.ceil(cx + 46); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / 38;
        const v = (-dx * sa + dy * ca) / 34;
        // Flat-ish torn inner edge facing center, soft wide rounded bread cheek outside
        const innerCut = u * side < -0.44 + Math.sin(v * 6) * 0.08;
        if (innerCut) continue;
        // Slightly flatter bottom cushion like a fresh soft bun resting on a table
        const shape = Math.pow(Math.abs(u), 2.15) + Math.pow(Math.abs(v), v > 0 ? 2.6 : 1.9);
        if (shape > 1) continue;
        // Fluffy white torn bread interior near center cut
        if (u * side < -0.05) {
          const hole = hash(Math.floor(x / 3), Math.floor(y / 3)) > 0.87;
          layer[y * S + x] = (hole || bayer(x, y) < 0.06 + Math.max(0, v) * 0.12) ? 1 : 2;
        } else {
          // Soft airy golden bakery crust (never overly heavy/dark)
          const gloss = Math.hypot(u - side * 0.25, v + 0.38) < 0.32;
          if (gloss) { layer[y * S + x] = 2; continue; }
          let dens = 0.10 + Math.max(0, v + 0.08) * 0.44 + Math.max(0, u * side) * 0.14;
          if (side > 0) dens += 0.08;
          if (v > 0.60) dens += 0.18;
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0.02, 0.82) ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 2.7);
  }

  function drawJamPool(f, puff) {
    // Rich dark glossy strawberry jam welling between torn bread halves + plump front drip
    const dripStretch = Math.sin(f * Math.PI / 24) * 2.5;
    for (let y = 68; y <= 134; y++) {
      for (let x = 54; x <= 102; x++) {
        const u = (x - 78) / 20;
        const v = (y - 94) / 22;
        const mainBlob = Math.hypot(u * (1 - puff * 0.04), v) <= 1 + Math.sin(v * 3.5) * 0.08;
        // Center oozing drip droplet tongue
        const dripU = (x - 78) / (9.5 - (y - 103) * 0.08);
        const dripLen = 125 + dripStretch;
        const dripBlob = y >= 100 && y <= dripLen && Math.abs(dripU) <= (y > dripLen - 9 ? Math.sqrt(Math.max(0, 1 - Math.pow((y - (dripLen - 9)) / 9, 2))) : 1);
        if (!mainBlob && !dripBlob) continue;

        // Bold glossy white reflection arcs on rich dark jam
        const spec1 = Math.hypot((x - 70) / 4.8, (y - 86) / 6.8) < 1;
        const spec2 = Math.hypot((x - 87) / 2.4, (y - 93) / 4.6) < 1;
        const specDrip = Math.hypot((x - 75.5) / 2.2, (y - (118 + dripStretch * 0.7)) / 3.4) < 1;
        if (spec1 || spec2 || specDrip) { layer[y * S + x] = 2; continue; }

        // Tiny bright strawberry seeds embedded in dark crosshatched jam
        const sh = hash(Math.floor(x / 2), Math.floor(y / 2));
        if (sh > 0.942 && y > 76 && y < 120) { layer[y * S + x] = 2; continue; }

        const shade = clamp(0.68 + Math.max(0, u * 0.2) + Math.max(0, v * 0.16), 0.56, 0.96);
        const h = (x + y) % 3 === 0;
        layer[y * S + x] = (h || bayer(x, y) < shade) ? 1 : 2;
      }
    }
    flushLayer(grid, 2.3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.fill(0);
    const puff = Math.sin(f * Math.PI / 24);
    const tilt = 0.06 + puff * 0.04;
    const spread = Math.round(puff * 1.5);

    // Soft bread bridge connecting both bun halves cleanly behind and under jam
    for (let y = 62; y <= 122; y++) {
      for (let x = 52; x <= 104; x++) {
        const u = (x - 78) / 26, v = (y - 92) / 30;
        if (u * u + v * v <= 1) layer[y * S + x] = bayer(x, y) < 0.14 + Math.max(0, v) * 0.18 ? 1 : 2;
      }
    }
    flushLayer(grid, 2.3);

    // Left and right plump torn bun halves
    drawBunHalf(52 - spread, 92, -1, tilt);
    drawBunHalf(104 + spread, 92, 1, tilt);

    // Generous glistening strawberry jam filling & drip
    drawJamPool(f, puff);

    // Tiny falling jam crumb / sparkle accents
    const stars = [[70, 81, 4, 5], [89, 102, 22, 4], [43, 62, 34, 4], [116, 60, 14, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }

    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_jam_bread_mono;
},
function(){
const food_raisin_bread_mono = (() => {
  // レーズンロール 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildRoll() {
    // Cohesive soft golden lower bread skirt
    for (let y = 109; y <= 133; y++) {
      const t = (y - 109) / 24;
      const hw = 55 - Math.pow(t, 2.4) * 16;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        const dens = clamp(0.14 + t * 0.34 + Math.max(0, u) * 0.18, 0.04, 0.72);
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(base, 2.6);

    // Plump golden-brown domed roll top
    for (let y = 55; y <= 122; y++) {
      const v = (y - 90) / 35;
      for (let x = 20; x <= 136; x++) {
        const u = (x - 78) / 57;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        // Soft sunlit dome crown, warm toasted woodcut rim
        let dens = 0.06 + Math.pow(r, 1.7) * 0.40 + Math.max(0, v) * 0.26 + Math.max(0, u) * 0.14;
        if (u < -0.15 && v < -0.25 && r < 0.65) dens = 0.0;
        if (v > 0.66) dens += 0.14;
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0, 0.80) ? 1 : 2;
      }
    }
    flushLayer(base, 2.7);

    // Crisp plump dark glossy raisins scattered organically across the dome
    const raisins = [
      [53, 76, 7.6, 6.2],
      [81, 69, 8.2, 6.8],
      [104, 78, 6.6, 5.8],
      [41, 95, 6.8, 5.6],
      [64, 94, 8.4, 7.0],
      [92, 88, 7.4, 6.2],
      [115, 96, 6.6, 5.8],
      [57, 111, 6.4, 5.4],
      [87, 108, 7.8, 6.4]
    ];
    for (const [cx, cy, rx, ry] of raisins) {
      // Tiny bright dough dimple halo around each tucked raisin
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / (rx + 2), v = (y - cy) / (ry + 2);
          if (u * u + v * v <= 1 && v < 0.35) put(base, x, y, 2);
        }
      }
      // Wrinkled dark glossy raisin body
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const bump = Math.sin(u * 4 + v * 3) * 0.08;
          if (Math.hypot(u, v) > 1 + bump) continue;
          const spec = Math.hypot(u + 0.35, v + 0.35) < 0.33;
          const wrinkle = Math.abs(u - 0.15 + v * 0.25) < 0.12 && v > -0.1 && v < 0.6;
          if (spec) layer[y * S + x] = 2;
          else if (wrinkle) layer[y * S + x] = 1;
          else layer[y * S + x] = bayer(x, y) < 0.78 + v * 0.18 ? 1 : 2;
        }
      }
      flushLayer(base, 1.9);
    }
  }

  function drawSteam(f) {
    const plumes = [
      [54, 49, 32, 0, 1.0],
      [82, 46, 30, 18, 1.05],
      [106, 51, 30, 34, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.8 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.2 * sc + 0.85;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildRoll();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.fill(0);
    const bob = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    for (let y = 52; y < 138; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= S - 4) continue;
      for (let x = 16; x < 140; x++) {
        const v = base[y * S + x];
        if (v) grid[ty * S + x] = v;
      }
    }
    drawSteam(f);
    const stars = [[64, 90 + bob, 6, 4], [88, 86 + bob, 26, 4], [76, 69 + bob, 38, 3]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_raisin_bread_mono;
},
function(){
const food_cheese_bread_mono = (() => {
  // こんがりチーズパン 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildBase() {
    // Soft puffy white bakery loaf base
    for (let y = 66; y <= 132; y++) {
      const v = (y - 99) / 33;
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 56;
        // Rounded pillowy loaf profile
        const shape = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.4);
        if (shape > 1) continue;
        // Pale fluffy bread crumb side with subtle bottom toasted band
        let dens = 0.05 + Math.max(0, u - 0.1) * 0.22;
        if (y > 117) dens = 0.34 + (y - 117) * 0.032;
        const crumbHole = hash(Math.floor(x / 3), Math.floor(y / 3)) > 0.88 && y > 96;
        layer[y * S + x] = (crumbHole || bayer(x, y) < clamp(dens, 0, 0.88)) ? 1 : 2;
      }
    }
    flushLayer(base, 2.7);

    // Melted golden toasted cheese blanket draped with rounded front drips!
    const drips = [
      [34, 102, 7.5],
      [51, 109, 7.8],
      [69, 104, 8.2],
      [88, 113, 8.5],
      [108, 106, 7.6],
      [123, 98, 6.8]
    ];
    for (let y = 58; y <= 116; y++) {
      for (let x = 23; x <= 133; x++) {
        const u = (x - 78) / 55;
        const topEdge = 60 + Math.pow(Math.abs(u), 2.6) * 20;
        if (y < topEdge) continue;
        let inside = y <= 92 + Math.sin(u * 3.5) * 4;
        for (const [dx, dy, w] of drips) {
          const du = (x - dx) / w;
          if (Math.abs(du) <= 1 && y >= 82) {
            const bot = dy - (1 - Math.sqrt(Math.max(0, 1 - du * du))) * w * 0.85;
            if (y <= bot) inside = true;
          }
        }
        if (!inside) continue;

        // Toasted golden cheese shading with richer contrast against snowy white loaf below
        const topLight = (y - topEdge) / 36;
        let dens = 0.24 + topLight * 0.36 + Math.max(0, u) * 0.16;
        // Highlight ribbon across curved top crown
        if (y > topEdge + 3 && y < topEdge + 10 && u > -0.7 && u < 0.35) dens = 0.0;
        // Bright lip on bottom of each rounded cheese drip
        for (const [dx, dy, w] of drips) {
          if (Math.hypot((x - dx + 1.5) / (w * 0.38), (y - (dy - 4.5)) / 3.0) < 1) dens = 0.0;
        }
        // Rich toasted oven blisters
        const blisters = [[54, 73, 7.2, 4.6], [86, 70, 8.2, 5.0], [107, 81, 6.5, 4.2], [72, 86, 5.8, 3.8], [39, 83, 5.4, 3.6]];
        for (const [bx, by, rx, ry] of blisters) {
          const bd = Math.hypot((x - bx) / rx, (y - by) / ry);
          if (bd < 1) dens = 0.92 - bd * 0.22;
        }
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0, 0.95) ? 1 : 2;
      }
    }
    flushLayer(base, 2.3);
  }

  function drawSheen(f) {
    const t = f % 36;
    if (t >= 18) return;
    const sweep = (t - 4) * 7.2;
    for (let y = 63; y <= 98; y++) {
      for (let x = 28; x <= 128; x++) {
        const band = (x - 32) * 0.7 + (y - 62) - sweep;
        if (band > -3.5 && band < 3.5 && base[y * S + x] === 1 && ((x + y) % 2 === 0)) {
          // Only brighten interior cheese surface, keep outer border solid
          if (base[y * S + x - 3] && base[y * S + x + 3] && base[(y - 3) * S + x] && base[(y + 3) * S + x]) {
            put(grid, x, y, 2);
          }
        }
      }
    }
  }

  function drawSteam(f) {
    const plumes = [
      [52, 52, 32, 0, 1.0],
      [79, 49, 34, 16, 1.05],
      [106, 53, 30, 32, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawSheen(f);
    drawSteam(f);
    const stars = [[64, 71, 6, 4], [88, 102, 24, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cheese_bread_mono;
},
function(){
const food_choco_chip_cookie_mono = (() => {
  // チョコチップクッキー 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildCookie() {
    const cx = 78, cy = 79, rad = 52;
    // Lower baked cookie rim thickness (slightly darker underside bevel)
    for (let y = 30; y <= 136; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - cx) / rad, v = (y - (cy + 6)) / rad;
        const ang = Math.atan2(v, u);
        const knob = Math.sin(ang * 9) * 0.035 + Math.cos(ang * 13) * 0.025;
        if (Math.hypot(u, v) > 1 + knob) continue;
        layer[y * S + x] = bayer(x, y) < 0.72 + Math.max(0, v) * 0.22 ? 1 : 2;
      }
    }
    flushLayer(base, 2.7);

    // Golden-baked knobby cookie face
    for (let y = 24; y <= 132; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - cx) / rad, v = (y - cy) / rad;
        const ang = Math.atan2(v, u);
        const knob = Math.sin(ang * 9) * 0.035 + Math.cos(ang * 13) * 0.025;
        const r = Math.hypot(u, v);
        if (r > 1 + knob) continue;

        // Crisp golden biscuit shading: bright sunlit center-left, toasted brown edge rim
        let dens = 0.06 + Math.pow(r, 2.2) * 0.34 + Math.max(0, u) * 0.12 + Math.max(0, v) * 0.14;
        // Organic cookie crag dimples
        const h = hash(Math.floor(x / 4), Math.floor(y / 4));
        if (h > 0.86 && r > 0.35) dens += 0.20;
        else if (h < 0.14 && r < 0.78) dens -= 0.16;
        // Subtle radial bake crack near edge
        const crack = r > 0.56 && r < 0.90 && Math.abs(Math.sin(ang * 7 + r * 3.5)) < 0.045;
        layer[y * S + x] = (crack || bayer(x, y) < clamp(dens, 0.02, 0.78)) ? 1 : 2;
      }
    }
    flushLayer(base, 2.5);

    // Chunky glossy dark chocolate chips with sharp crisp highlight facets
    const chips = [
      [56, 54, 9.2, 7.6, -0.35],
      [88, 50, 8.6, 7.2, 0.42],
      [44, 78, 8.4, 6.8, 0.2],
      [74, 76, 10.6, 9.0, -0.15],
      [104, 74, 9.4, 7.8, 0.3],
      [62, 104, 9.2, 7.8, -0.25],
      [94, 102, 8.8, 7.4, 0.5],
      [113, 92, 6.2, 5.4, -0.4],
      [48, 96, 5.8, 5.2, 0.15]
    ];
    for (const [hx, hy, rx, ry, ang] of chips) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Slight light baked halo around chunk
      for (let y = Math.floor(hy - ry - 2); y <= Math.ceil(hy + ry + 2); y++) {
        for (let x = Math.floor(hx - rx - 2); x <= Math.ceil(hx + rx + 2); x++) {
          const dx = x - hx, dy = y - hy;
          const u = (dx * ca + dy * sa) / (rx + 2), v = (-dx * sa + dy * ca) / (ry + 2);
          if (Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4) <= 1 && v < 0.25) put(base, x, y, 2);
        }
      }
      // Glossy dark faceted chocolate chunk
      for (let y = Math.floor(hy - ry - 1); y <= Math.ceil(hy + ry + 1); y++) {
        for (let x = Math.floor(hx - rx - 1); x <= Math.ceil(hx + rx + 1); x++) {
          const dx = x - hx, dy = y - hy;
          const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
          if (Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.5) > 1) continue;
          // Crisp shiny white bevel slash across upper-left facet
          const slash = u > -0.7 && u < 0.18 && v > -0.68 && v < -0.18;
          const dotSpec = u > 0.25 && u < 0.5 && v > -0.55 && v < -0.35;
          if (slash || dotSpec) layer[y * S + x] = 2;
          else layer[y * S + x] = (bayer(x, y) < 0.84 + v * 0.16) ? 1 : 2;
        }
      }
      flushLayer(base, 1.9);
    }
  }

  function drawCrumb(cx, cy, big) {
    const r = big ? 2.5 : 1.6;
    const ed = disc(r + 1.2);
    for (let k = 0; k < ed.length; k++) put(grid, cx + ed[k][0], cy + ed[k][1], 1);
    const wd = disc(r - 0.3);
    for (let k = 0; k < wd.length; k++) put(grid, cx + wd[k][0], cy + wd[k][1], 2);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildCookie();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.fill(0);
    const ox = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
    const oy = Math.round(Math.cos(f * Math.PI / 12) * 0.9);
    for (let y = 20; y < 140; y++) {
      const ty = y + oy;
      if (ty < 4 || ty >= S - 4) continue;
      for (let x = 18; x < 138; x++) {
        const tx = x + ox;
        if (tx < 4 || tx >= S - 4) continue;
        const v = base[y * S + x];
        if (v) grid[ty * S + tx] = v;
      }
    }
    // Cute animated tumbling crumbs off bottom rim
    for (let j = 0; j < 2; j++) {
      const h = (f - 10 - j * 22 + 48) % 48;
      if (h < 12) {
        const cx = (j === 0 ? 48 : 112) + (j === 0 ? -h * 0.6 : h * 0.5);
        const cy = 128 + h * h * 0.1;
        if (cy < 142) drawCrumb(cx, cy, h < 7);
      }
    }
    // Crisp stationary grounded crumbs near edge
    drawCrumb(41, 134, true);
    drawCrumb(118, 132, false);
    drawCrumb(126, 136, false);

    const stars = [[72 + ox, 72 + oy, 4, 5], [102 + ox, 70 + oy, 22, 4], [55 + ox, 50 + oy, 36, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_choco_chip_cookie_mono;
}
]);

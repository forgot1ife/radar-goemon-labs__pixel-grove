window.pixelBatch("6441-hi",[
function(){
const clay_water_whistle_hi = (() => {
  // 水を入れて鳴らす陶器鳥笛  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const G = mkRamp(["#0f3324","#268757","#62cc7e","#ccffd1"], 11);
  const T = mkRamp(["#4f240e","#bd6832","#f2aa6b"], 11);
  const B = mkRamp(["#1e82cc","#7ce2ff","#ffffff"], 11);
  const K = hex("#1a201c");
  const oL = hex("#4c7a5c");
  const oM = hex("#264734");
  const oD = hex("#14201a");
  return function(frame = 0) {
    clear();

    const t = frame % 36, bob = Math.round(Math.sin(t * Math.PI / 18) * 3.5);
    ellipse(78, 96 + bob, 35.5, 26, (x, y, u, v) => v > 0.35 ? shade(T, 0.72 - u * 0.3, x, y, "gloss") : shade(G, 0.76 - u * 0.25 - v * 0.3, x, y, "gloss"));
    poly([[32, 94 + bob], [50, 82 + bob], [55, 102 + bob], [36, 109 + bob]], T[5]);
    ellipse(98, 68 + bob, 17.5, 16, (x, y, u, v) => shade(G, 0.8 - (u + v) * 0.28, x, y, "gloss"));
    poly([[112, 62 + bob], [128, 59 + bob], [112, 73 + bob]], T[7]);
    ellipse(102, 66 + bob, 2.6, 2.6, K);
    outlineSel(oL, oM, oD);
    const p = (t % 24) / 24, nx = 128 + Math.sin(p * 6) * 5, ny = 55 - p * 27;
    if (ny > 14 && p < 0.9) { ellipse(nx, ny, 5.0, 4.0, B[6]); line(nx + 4, ny, nx + 4, ny - 14, B[6], 1.6); line(nx + 4, ny - 14, nx + 11, ny - 10, B[10], 1.6); }

    return flush();
  };
})();
return clay_water_whistle_hi;
},
function(){
const folded_gold_leaf_pack_hi = (() => {
  // 和紙に挟む金箔の小束  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = mkRamp(["#24120e","#593424","#8f593f"], 11);
  const G = mkRamp(["#6e4108","#d99814","#ffe04d","#ffffff"], 11);
  const oL = hex("#99702c");
  const oM = hex("#4f321e");
  const oD = hex("#241410");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sway = Math.sin(t * Math.PI / 24) * 4.5, flash = (t / 48) * 136 + 14;
    poly([[23, 100], [82, 59], [141, 100], [82, 139]], P[0]);
    poly([[34, 86 - sway * 0.5], [86, 27], [137, 73 + sway * 0.4], [82, 123]], (x, y) => Math.abs(x + y - flash) < 6 ? G[10] : shade(G, 0.72 - (y - 27) * 0.004 + (x - 82) * 0.004, x, y, "metal"));
    poly([[30, 94], [84, 41], [130, 86], [78, 128]], (x, y) => Math.abs(x - y - (flash - 82)) < 5 ? G[10] : shade(G, 0.80 - (y - 41) * 0.004, x, y, "metal"));
    poly([[20, 102], [82, 139], [100, 114], [45, 80]], (x, y) => shade(P, x < 55 ? 0.78 : 0.35, x, y, "stone"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(86, 32, 7, G[10], G[8]);

    return flush();
  };
})();
return folded_gold_leaf_pack_hi;
},
function(){
const ceramic_garlic_grater_hi = (() => {
  // 突起付きの陶器おろし小皿  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#8799b5","#d0dced","#ffffff"], 11);
  const B = mkRamp(["#12295c","#2b68bd","#7dbcf2"], 11);
  const Y = mkRamp(["#b89b44","#fff2ab"], 11);
  const oL = hex("#5678a8");
  const oM = hex("#263d69");
  const oD = hex("#161c2e");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sheen = (t / 48) * 136 + 14;
    ellipse(82, 86, 61, 41, (x, y, u, v, d) => {
      if (d > 0.85) return shade(B, 0.45 - v * 0.25, x, y, "gloss");
      if (d > 0.72) return Math.sin(Math.atan2(v, u) * 14) > 0 ? B[9] : B[2];
      if (Math.abs(x - sheen) < 5) return W[10];
      return shade(W, 0.90 - v * 0.16, x, y, "gloss");
    });
    for (let y = 70; y <= 112; y += 6) for (let x = 52; x <= 112; x += 6) {
      if (Math.hypot((x - 82) / 32, (y - 91) / 19) < 0.92) { px(x, y, W[1]); px(x, y - 1, W[10]); }
    }
    ellipse(84, 89, 14, 9.5, (x, y, u, v) => shade(Y, 0.78 - v * 0.35, x, y, "moss"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.45) sparkle(68, 78, 5, W[10], B[8]);

    return flush();
  };
})();
return ceramic_garlic_grater_hi;
},
function(){
const petal_wind_ribbon_hi = (() => {
  // 花びらを纏う風の帯  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const E = mkRamp(["#125442","#3abf93","#a6ffdb","#ffffff"], 11);
  const P = mkRamp(["#bd4c6f","#ffa3be","#ffedf2"], 11);
  const oL = hex("#4a9e82");
  const oM = hex("#226652");
  const oD = hex("#102420");
  return function(frame = 0) {
    clear();

    const t = frame % 36, wave = Math.sin(t * Math.PI / 18) * 8;
    bez([30, 107 + wave], [64, 50 - wave], [134, 57 + wave * 0.5], (u) => 5.2 + Math.sin(u * Math.PI) * 7.4,
      (x, y, u, nd, dx, dy) => shade(E, 0.78 - dy * 0.36 - u * 0.18, x, y, "gloss"), 30
    );
    bez([48, 121 - wave * 0.5], [86, 98 + wave], [128, 84], 2.5, E[7], 22);
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 6) % 36) / 36, px0 = 34 + ph * 96, py0 = 100 - Math.sin(ph * Math.PI * 1.6 + i) * 32 + ((i % 3) - 1) * 11;
      if (px0 > 22 && px0 < 142 && py0 > 22 && py0 < 138) ellipse(px0, py0, 6.8, 4.5, (x, y, u, v) => shade(P, 0.78 - v * 0.3, x, y, "gloss"));
    }
    outlineSel(oL, oM, oD);
    if (t % 12 < 6) sparkle(100, 50, 5, E[10], E[8]);

    return flush();
  };
})();
return petal_wind_ribbon_hi;
},
function(){
const harbor_pilot_launch_hi = (() => {
  // 港の水先案内ボート  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const O = mkRamp(["#591a0a","#cc4918","#ff8c38","#ffd28c"], 11);
  const W = mkRamp(["#9cb0c9","#edf4fc","#ffffff"], 11);
  const B = mkRamp(["#0c2f69","#2b82d9","#a6e4ff"], 11);
  const D = hex("#212636");
  const oL = hex("#995434");
  const oM = hex("#4f2820");
  const oD = hex("#1a1c2b");
  return function(frame = 0) {
    clear();

    const t = frame % 24, bob = Math.round(Math.sin(t * Math.PI / 6) * 4);
    poly([[45, 82 + bob], [55, 55 + bob], [96, 55 + bob], [102, 82 + bob]], (x, y) => shade(W, x < 78 ? 0.92 : 0.45, x, y, "metal"));
    poly([[75, 61 + bob], [94, 61 + bob], [98, 75 + bob], [75, 75 + bob]], B[5]);
    line(68, 55 + bob, 68, 36 + bob, D, 2.0); rrect(61, 34 + bob, 14, 5.8, 1.5, O[7]);
    poly([[27, 82 + bob], [137, 78 + bob], [118, 109 + bob], [32, 109 + bob]], (x, y) => shade(O, 0.78 - (y - 78 - bob) * 0.018, x, y, "metal"));
    line(30, 91 + bob, 132, 86 + bob, D, 2.5);
    for (let x = 23; x <= 141; x++) {
      const wy = 109 + Math.sin(x * 0.16 - t * 0.9) * 4;
      ellipse(x, wy, 1.8, 1.8, (x + t) % 12 < 4 ? W[10] : B[5]); rpx(x, wy + 3, B[1]);
    }
    ellipse(128, 100 - (t % 8) * 1.4, 6.8, 5.0, W[10]);
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return harbor_pilot_launch_hi;
},
function(){
const critical_hit_star_badge_hi = (() => {
  // 会心の一撃の星バッジ  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const R = mkRamp(["#4f0a14","#c4222c","#ff5447","#ffa89e"], 11);
  const G = mkRamp(["#ffa214","#ffe047","#ffffff"], 11);
  const oL = hex("#cc4438");
  const oM = hex("#751822");
  const oD = hex("#241016");
  return function(frame = 0) {
    clear();

    const t = frame % 24, pulse = 1 + Math.sin(t * Math.PI / 6) * 0.08, pts = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = (i % 2 === 0 ? 57 : 28.5) * pulse; pts.push([82 + Math.cos(a) * rr, 82 + Math.sin(a) * rr]); }
    poly(pts, (x, y) => { const d = Math.hypot(x - 82, y - 82) / (57 * pulse); return d < 0.36 ? G[10] : d < 0.56 ? G[5] : shade(R, 0.72 - d * 0.35, x, y, "gloss"); });
    sparkle(82, 82, Math.round(20 * pulse), G[10], G[5]);
    outlineSel(oL, oM, oD);
    for (let i = 0; i < 4; i++) {
      const ph = ((t + i * 6) % 24) / 24, a = i * Math.PI / 2 + Math.PI / 4;
      sparkle(82 + Math.cos(a) * (43 + ph * 14), 82 + Math.sin(a) * (43 + ph * 14), 4, G[10], G[2]);
    }

    return flush();
  };
})();
return critical_hit_star_badge_hi;
},
function(){
const brick_kiln_pottery_hi = (() => {
  // 煙突のあるレンガ陶芸窯  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const B = mkRamp(["#38120c","#8f3920","#d46e46","#f2aa82"], 11);
  const D = mkRamp(["#161824","#3d4259"], 11);
  const F = mkRamp(["#ff6814","#ffd042","#ffffff"], 11);
  const S = mkRamp(["#b8c4d9","#f5f8fc"], 11);
  const oL = hex("#994f38");
  const oM = hex("#54261c");
  const oD = hex("#241414");
  return function(frame = 0) {
    clear();

    const t = frame % 36, flick = Math.sin(t * Math.PI / 4) * 0.5 + 0.5;
    rrect(98, 39, 25, 64, 2, (x, y) => (y % 9 === 0 || (x + Math.floor(y / 9) * 6) % 14 === 0) ? B[1] : shade(B, 0.65 - (x - 98) * 0.01, x, y, "stone"));
    rrect(93, 36, 34, 7, 2, B[1]);
    ellipse(70, 100, 46, 39, (x, y, u, v) => {
      if (y > 130) return 0;
      if (y % 11 === 0 || (x + Math.floor(y / 11) * 11) % 20 === 0) return B[1];
      return shade(B, 0.70 - u * 0.28 - v * 0.16, x, y, "stone");
    });
    rrect(25, 121, 109, 11.5, 2, D[5]);
    rrect(50, 86, 36, 36, 14, D[0]);
    rrect(57, 96, 23, 25, 6.5, (x, y, u, v) => shade(F, (v > 0.4 && u > 0.2 && u < 0.8) ? 0.6 + flick * 0.4 : 0.25, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 18) % 36) / 36;
      if (p < 0.88) ellipse(109 + p * 14, 34 - p * 23, 7.2 - p * 1.5, 5.8, (x, y, u, v) => shade(S, 0.9 - v * 0.35, x, y, "gloss"));
    }

    return flush();
  };
})();
return brick_kiln_pottery_hi;
},
function(){
const jade_talisman_bell_hi = (() => {
  // 翡翠と鈴の護身チャーム  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const R = mkRamp(["#4f0e16","#b82530","#f55250"], 11);
  const J = mkRamp(["#0a2e24","#1a8563","#52e0a5","#d9ffed"], 11);
  const G = mkRamp(["#6e450a","#e6ae2c","#fff7ba"], 11);
  const W = hex("#ffffff");
  const oL = hex("#4c8f78");
  const oM = hex("#264d42");
  const oD = hex("#142120");
  return function(frame = 0) {
    clear();

    const t = frame % 36, sw = Math.sin(t * Math.PI / 18) * 0.12, K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 27, sw);
    ring(82, 27, 7.4, 7.4, 1.8, R[5]); line(...P(36, 15), ...P(36, 26), R[5], 2.4);
    ellipse(...P(30, 21), 11.4, 6.0, R[8]); ellipse(...P(42, 21), 11.4, 6.0, R[5]);
    const jb = P(36, 36);
    ellipse(jb[0], jb[1], 24, 24, (x, y, u, v) => Math.hypot(u + 0.34, v + 0.34) < 0.24 ? W : shade(J, 0.72 - u * 0.28 - v * 0.34, x, y, "gloss"));
    ellipse(...P(46, 42), 11, 11, (x, y, u, v) => shade(G, 0.78 - (u + v) * 0.3, x, y, "metal"));
    poly([P(33, 51), P(39, 51), P(41, 61), P(31, 61)], (x, y) => x % 4 < 2 ? R[8] : R[1]);
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 9) > 0.4) sparkle(...P(22, 34), 6, W, J[9]);

    return flush();
  };
})();
return jade_talisman_bell_hi;
},
function(){
const blue_morpho_chrysalis_hi = (() => {
  // 宝石色の蝶のさなぎ  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#2e1910","#6e4228","#a8704a"], 11);
  const J = mkRamp(["#0a2e30","#1a857a","#52e0c4","#dbfff7"], 11);
  const G = mkRamp(["#6e450a","#f0c43e","#fff7ba"], 11);
  const E = hex("#ffffff");
  const oL = hex("#4c998f");
  const oM = hex("#224f4c");
  const oD = hex("#102124");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 0.12, glow = Math.sin(t * Math.PI / 12) * 0.5 + 0.5;
    const K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 41, sw);
    bez([27, 36], [82, 45], [137, 34], 5.0, (x, y, u, nd, dx, dy) => shade(W, 0.65 - dy * 0.38, x, y, "woody"), 24);
    line(82, 41, ...P(36, 24), G[6], 1.2);
    poly([P(36, 22), P(44, 31), P(46, 44), P(38, 56), P(34, 56), P(26, 44), P(28, 31)], (x, y) => {
      const lp = rot(x, y, 82, 41, -sw);
      if (Math.abs(lp[1] - 73) < 4) return G[6];
      return shade(J, 0.72 - (lp[0] - 82) * 0.015 + glow * 0.14, x, y, "gloss");
    });
    px(...P(31, 43), G[9]); px(...P(41, 43), G[9]);
    line(...P(31, 35), ...P(30, 40), E, 2.0);
    outlineSel(oL, oM, oD);
    if (glow > 0.65) sparkle(...P(48, 36), 5, E, J[9]);

    return flush();
  };
})();
return blue_morpho_chrysalis_hi;
},
function(){
const brass_plumb_bob_reel_hi = (() => {
  // 真鍮の下げ振り糸巻き  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const R = mkRamp(["#4f0e16","#b82530","#f55250","#ffb0ab"], 11);
  const B = mkRamp(["#4a2d0b","#b88226","#f2c44e","#fff7ba"], 11);
  const S = hex("#f5f7fa");
  const W = hex("#ffffff");
  const oL = hex("#996c2c");
  const oM = hex("#5c3c1c");
  const oD = hex("#211618");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 0.18, pivX = 82, pivY = 54;
    const tip = rot(82, 140, pivX, pivY, sw), top = rot(82, 91, pivX, pivY, sw);
    line(pivX, pivY, ...top, S, 1.5);
    poly([rot(59, 98, pivX, pivY, sw), top, rot(105, 98, pivX, pivY, sw), tip], (x, y) => {
      const lp = rot(x, y, pivX, pivY, -sw);
      return shade(B, 0.72 - (lp[0] - 82) * 0.028, x, y, "metal");
    });
    ellipse(...top, 8.6, 5.2, B[6]);
    ellipse(82, 41, 25.5, 25.5, (x, y, u, v, d) => d < 0.35 ? B[6] : shade(R, 0.72 - u * 0.25 - v * 0.32, x, y, "gloss"));
    ellipse(106, 34, 6.5, 6.5, B[7]);
    outlineSel(oL, oM, oD);
    if (Math.abs(sw) < 0.08) sparkle(tip[0] + 11, tip[1] - 9, 5, W, B[9]);

    return flush();
  };
})();
return brass_plumb_bob_reel_hi;
}
]);

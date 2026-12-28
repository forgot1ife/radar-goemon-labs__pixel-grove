window.pixelBatch("6381-hi",[
function(){
const enamel_coffee_pot_hi = (() => {
  // 青いホーローの細口ポット  12fps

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

  const N = mkRamp(["#091229","#16316e","#2d68bd","#a6d9ff"], 11);
  const M = mkRamp(["#3b4359","#7d8fa8","#cad8ed","#ffffff"], 11);
  const S = mkRamp(["#a6c4d9","#e3f4ff","#ffffff"], 11);
  const oL = hex("#3d6399");
  const oM = hex("#1c2b4f");
  const oD = hex("#0b1024");
  return function(frame = 0) {
    clear();

    const t = frame % 48;
    bez([57, 68], [16, 66], [37, 111], 6.8, (x, y, u, nd, dx, dy) => shade(N, 0.52 - (dx + dy) * 0.32 - nd * 0.2, x, y, "gloss"), 22);
    bez([100, 109], [125, 100], [132, 64], (u) => 8.0 - u * 3.2, (x, y, u, nd, dx, dy) => shade(N, 0.58 - (dx + dy) * 0.38 - nd * 0.16, x, y, "gloss"), 26);
    ellipse(135, 62, 6.4, 4.0, (x, y, u, v) => shade(N, 0.65 - v * 0.45, x, y, "gloss"));
    for (let y = 59; y <= 132; y++) {
      const v = (y - 59) / 73, rx = 26 + v * 14.8 + Math.sin(v * Math.PI) * 4.2;
      for (let x = Math.floor(75 - rx); x <= Math.ceil(75 + rx); x++) {
        const u = (x - 75) / rx; if (Math.abs(u) > 1) continue;
        if (u < -0.44 && u > -0.66 && v > 0.08 && v < 0.88) px(x, y, v < 0.35 ? M[10] : N[10]);
        else px(x, y, shade(N, 0.58 - u * 0.46 - v * 0.16, x, y, "gloss"));
      }
    }
    ellipse(75, 132, 41, 5.8, N[1]);
    ellipse(75, 61, 30.5, 7.2, (x, y, u, v) => shade(M, v < -0.2 ? 0.72 : 0.15, x, y, "metal"));
    ellipse(75, 57, 26.8, 11.8, (x, y, u, v) => v > 0.35 ? 0 : shade(N, 0.68 - u * 0.38, x, y, "gloss"));
    ellipse(75, 42, 7.6, 6.8, (x, y, u, v) => shade(M, 0.75 - (u + v) * 0.42, x, y, "metal"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.4) sparkle(70, 38, 8, M[10], N[9]);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      if (p < 0.88) {
        const sx = 135 + Math.sin(p * Math.PI * 2 + k) * 5.5 - p * 4, sy = 53 - p * 31;
        ellipse(sx, sy, 5.5 - p * 1.5, 5.0 - p * 1.5, (x, y, u, v) => shade(S, 0.85 - (u + v) * 0.25, x, y, "gloss"));
      }
    }

    return flush();
  };
})();
return enamel_coffee_pot_hi;
},
function(){
const electric_spark_chain_hi = (() => {
  // 連なる蒼い電撃の弧  12fps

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

  const E = mkRamp(["#0d205e","#1c63e0","#4cd6ff","#ffffff"], 11);
  const oL = hex("#4794ff");
  const oM = hex("#1c3d99");
  const oD = hex("#0b1433");
  return function(frame = 0) {
    clear();

    const t = frame % 24, p1 = [47, 103], p2 = [117, 61];
    const g1 = 1 + Math.sin(t * Math.PI / 6) * 0.14;
    ellipse(p1[0], p1[1], 18 * g1, 18 * g1, (x, y, u, v, d) => shade(E, 1.0 - d * 0.78, x, y, "gloss"));
    ellipse(p2[0], p2[1], 18 * (2 - g1), 18 * (2 - g1), (x, y, u, v, d) => shade(E, 1.0 - d * 0.78, x, y, "gloss"));
    function bolt(a, b, seed, w, outer, inner) {
      let lx = a[0], ly = a[1];
      for (let i = 1; i <= 6; i++) {
        const u = i / 6; let nx = a[0] + (b[0] - a[0]) * u, ny = a[1] + (b[1] - a[1]) * u;
        if (i < 6) { nx += Math.sin(i * 3.7 + seed * 1.9 + t * 1.35) * 6.8; ny += Math.cos(i * 2.9 + seed * 2.3 + t * 1.65) * 13.5; }
        line(lx, ly, nx, ny, outer, w); if (inner) line(lx, ly, nx, ny, inner, Math.max(0.8, w * 0.45));
        lx = nx; ly = ny;
      }
    }
    bolt(p1, p2, 1, 4.8, E[3], E[6]); bolt(p1, p2, 4, 2.2, E[6], E[10]); bolt(p1, p2, 1, 2.0, E[8], E[10]);
    const mid = [82 + Math.sin(t * 1.1) * 6, 82 + Math.cos(t * 1.5) * 6];
    bolt(mid, [96 + Math.sin(t) * 8, 114], 7, 1.5, E[7], E[10]);
    bolt(mid, [66 + Math.cos(t) * 8, 48], 11, 1.3, E[8], 0);
    sparkle(p1[0], p1[1], 10, E[10], E[7]); sparkle(p2[0], p2[1], 10, E[10], E[7]);
    outlineSel(oL, oM, oD);
    for (let i = 0; i < 6; i++) {
      const ph = ((t * 2 + i * 5) % 16) / 16, base = i % 2 === 0 ? p1 : p2;
      const a = i * 1.15 + Math.floor(t / 3) * 0.6;
      const sx = base[0] + Math.cos(a) * (14 + ph * 14), sy = base[1] + Math.sin(a) * (14 + ph * 14);
      if (sx > 18 && sx < 146 && sy > 18 && sy < 146 && ph < 0.85) sparkle(sx, sy, 4, E[10], E[7]);
    }

    return flush();
  };
})();
return electric_spark_chain_hi;
},
function(){
const wooden_ore_cart_lamp_hi = (() => {
  // ランタン付き鉱山トロッコ  12fps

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

  const W = mkRamp(["#2e170e","#693921","#ad6739","#e6a56a"], 11);
  const I = mkRamp(["#1c202e","#3c455e","#7483a3","#d9e5f7"], 11);
  const G = mkRamp(["#633a0b","#c78818","#ffd442","#fffcd4"], 11);
  const oL = hex("#8a593b");
  const oM = hex("#4f2f21");
  const oD = hex("#241414");
  return function(frame = 0) {
    clear();

    const t = frame % 24, cy = [0, 0, 2, 0, -2, 0, 0, 2, 0, -2, 0, 0][t % 12];
    [[57, 65 + cy, 14, 12], [80, 54 + cy, 16, 14], [100, 65 + cy, 13, 11], [44, 72 + cy, 11, 9], [70, 72 + cy, 15, 11]].forEach(([ox, oy, rx, ry], idx) => {
      const pts = [[ox - rx, oy + 5], [ox - rx * 0.4, oy - ry], [ox + rx * 0.5, oy - ry * 0.7], [ox + rx, oy + 5]];
      poly(pts, (x, y) => shade(G, 0.72 - (x - ox) * 0.02 - (y - oy) * 0.025 + (idx & 1) * 0.08, x, y, "stone"));
      edgeLine(pts, G[1], 0.8);
    });
    poly([[25, 73 + cy], [118, 73 + cy], [109, 118 + cy], [34, 118 + cy]], (x, y) =>
      ((y - cy) % 12 === 0) ? W[1] : shade(W, 0.68 - (x - 25) * 0.004 - (y - 73 - cy) * 0.004, x, y, "woody")
    );
    rrect(23, 70 + cy, 100, 8, 2, (x, y, u) => shade(I, 0.72 - u * 0.32, x, y, "metal"));
    [34, 66, 100].forEach(sx => rrect(sx, 78 + cy, 7, 40, 1, (x, y) => shade(I, 0.45 - (x - sx) * 0.04, x, y, "metal")));
    rrect(32, 116 + cy, 82, 9, 2, (x, y) => shade(I, 0.38 - (y - 116 - cy) * 0.04, x, y, "metal"));
    line(114, 80 + cy, 132, 80 + cy, I[4], 1.8); line(132, 80 + cy, 132, 91 + cy, I[5], 1.5);
    const ly = 102 + cy;
    poly([[123, ly - 11], [132, ly - 18], [141, ly - 11]], G[2]);
    rrect(125, ly - 9, 14, 18, 2.5, (x, y, u, v) => shade(G, 1.0 - Math.hypot(u - 0.5, v - 0.5) * 0.9, x, y, "gloss"));
    const ang = (t / 24) * Math.PI * 2;
    [50, 93].forEach(wx => {
      ellipse(wx, 125, 16.5, 16.5, (x, y, u, v, d) => shade(I, d > 0.7 ? 0.52 - (u + v) * 0.25 : 0.16, x, y, "metal"));
      for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; line(wx, 125, wx + Math.cos(a) * 12, 125 + Math.sin(a) * 12, I[8], 1.5); }
      ellipse(wx, 125, 4.4, 4.4, I[9]);
    });
    outlineSel(oL, oM, oD);
    if (t % 16 < 8) sparkle(80, 48 + cy, 7, G[10], G[8]);

    return flush();
  };
})();
return wooden_ore_cart_lamp_hi;
},
function(){
const shield_charge_orb_hi = (() => {
  // 青い盾エネルギー玉  12fps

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

  const M = mkRamp(["#333b52","#70809e","#becce3","#ffffff"], 11);
  const G = mkRamp(["#070f24","#0f254f","#1c4480"], 11);
  const B = mkRamp(["#0c2e82","#176de0","#4fc8ff","#e8faff"], 11);
  const oL = hex("#7889ab");
  const oM = hex("#3b455e");
  const oD = hex("#181c2b");
  return function(frame = 0) {
    clear();

    const t = frame % 48, fill = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin((t / 48) * Math.PI * 2 + 0.6));
    const cx = 82, cy = 82;
    ellipse(cx, cy, 55.5, 55.5, (x, y, u, v, d) => d < 0.79 ? G[0] : shade(M, 0.68 - u * 0.34 - v * 0.34, x, y, "metal"));
    [[82, 30], [82, 134], [30, 82], [134, 82]].forEach(([rx, ry]) => ellipse(rx, ry, 8, 8, (x, y, u, v) => shade(M, 0.78 - (u + v) * 0.36, x, y, "metal")));
    const orbR = 42.5, waterY = cy + orbR - fill * orbR * 2;
    ellipse(cx, cy, orbR, orbR, (x, y, u, v, d) => {
      const surf = waterY + Math.sin((x - cx) * 0.12 + t * 0.38) * 5;
      if (y < surf) return shade(G, 0.42 - d * 0.38, x, y, "gloss");
      if (y - surf < 4.5) return B[10];
      return shade(B, 0.85 - (y - surf) / (orbR * 2) * 0.6 + Math.sin((x + y * 0.5) * 0.15 - t * 0.25) * 0.1, x, y, "gloss");
    });
    if (fill > 0.55) {
      const sh = [[82, 57], [104, 64], [102, 89], [82, 109], [62, 89], [60, 64]];
      poly(sh, (x, y) => x < 82 ? M[10] : B[9]);
      poly([[82, 65], [96, 70], [94, 86], [82, 101], [70, 86], [68, 70]], (x, y) => x < 82 ? B[7] : B[4]);
      line(82, 61, 82, 105, M[10], 1.4); line(64, 80, 100, 80, M[10], 1.4);
    }
    ring(cx, cy, 34, 34, 1.8, M[10], Math.PI * 1.12, Math.PI * 1.42);
    outlineSel(oL, oM, oD);
    if (fill > 0.80) { sparkle(50, 41, 8, M[10], B[8]); sparkle(115, 45, 6, M[10], B[7]); }

    return flush();
  };
})();
return shield_charge_orb_hi;
},
function(){
const brass_dome_observatory_hi = (() => {
  // 真鍮ドームの小さな天文小屋  12fps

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

  const S = mkRamp(["#3d3a45","#787480","#b5b0bd","#f0ecf5"], 11);
  const B = mkRamp(["#382814","#7d5f2e","#cc9f49","#fff2ad"], 11);
  const V = mkRamp(["#1c3d34","#3f7868","#78bdab"], 11);
  const D = mkRamp(["#2e170e","#693c24","#9e5e3b"], 11);
  const Y = hex("#ffe87a");
  const W = hex("#ffffff");
  const oL = hex("#99824f");
  const oM = hex("#544634");
  const oD = hex("#241c24");
  return function(frame = 0) {
    clear();

    const t = frame % 48, pan = Math.round(Math.sin(t * Math.PI / 24) * 5.8);
    rrect(34, 121, 96, 16, 4.5, (x, y, u, v) => shade(S, 0.72 - u * 0.28 - v * 0.22, x, y, "stone"));
    rrect(41, 73, 82, 52, 3, (x, y, u) => {
      const row = Math.floor((y - 73) / 11);
      if ((y - 73) % 11 === 0 || (x + row * 9) % 20 === 0) return S[1];
      return shade(S, 0.74 - u * 0.34 + ((row + Math.floor(x / 20)) & 1 ? 0.06 : -0.04), x, y, "stone");
    });
    rrect(70, 93, 23, 32, 10, (x, y, u) => shade(D, 0.65 - Math.abs(u - 0.35) * 0.35, x, y, "woody"));
    rrect(50, 89, 9, 14, 3, Y); rrect(105, 89, 9, 14, 3, Y);
    rrect(34, 66, 96, 11, 3, (x, y, u, v) => shade(B, 0.76 - u * 0.32 - v * 0.22, x, y, "metal"));
    for (let y = 25; y <= 66; y++) {
      const v = (66 - y) / 41, rx = 45.5 * Math.sqrt(Math.max(0, 1 - v * v * 0.96));
      for (let x = Math.floor(82 - rx); x <= Math.ceil(82 + rx); x++) {
        const u = (x - 82) / Math.max(1, rx);
        if (Math.abs(Math.sin((u + pan * 0.025) * Math.PI * 2.2)) < 0.09) px(x, y, B[1]);
        else if (v > 0.5 && noise(x * 0.14, y * 0.14) > 0.68) px(x, y, shade(V, 0.65, x, y, "stone"));
        else px(x, y, shade(B, 0.70 - u * 0.36 + v * 0.24, x, y, "metal"));
      }
    }
    const slX = 89 + pan; rrect(slX - 7, 27, 16, 39, 5.5, oD);
    capsule(slX, 46, slX + 14 + Math.sign(pan) * 2, 30, 5.0, (x, y, u, nd, dx, dy) => shade(B, 0.76 - (dx + dy) * 0.35, x, y, "metal"));
    ellipse(slX + 14 + Math.sign(pan) * 2, 30, 5.0, 4.0, V[2]);
    line(82, 25, 82, 16, B[8], 1.4);
    outlineSel(oL, oM, oD);
    sparkle(46, 32, Math.sin(t * Math.PI / 12) > 0.3 ? 7 : 3, W, B[9]);
    sparkle(128, 39, Math.sin(t * Math.PI / 12) < -0.2 ? 7 : 3, W, Y);

    return flush();
  };
})();
return brass_dome_observatory_hi;
},
function(){
const feather_throwing_dart_hi = (() => {
  // 羽根飾りの軽量投げ矢  12fps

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

  const S = mkRamp(["#36425c","#7c8fae","#cad8f0","#ffffff"], 11);
  const B = mkRamp(["#4a2e0e","#ad7b24","#f0ca59","#fff7bd"], 11);
  const R = mkRamp(["#4a0e18","#a81c2b","#eb494f","#ffaba3"], 11);
  const C = hex("#ccefff");
  const oL = hex("#943c44");
  const oM = hex("#4f242c");
  const oD = hex("#21131e");
  return function(frame = 0) {
    clear();

    const t = frame % 24, wob = Math.sin(t * Math.PI / 6) * 0.03, spin = (t / 24) * Math.PI * 2;
    const K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 82, wob);
    const f1 = 14 * Math.abs(Math.cos(spin)) + 4.8, f3 = 14 * Math.abs(Math.cos(spin + 4.19)) + 4.8;
    poly([P(39, 27), [P(46, 17)[0] - f1, P(46, 17)[1] - f1 * 0.6], [P(54, 11)[0] - f1 * 0.5, P(54, 11)[1]], P(47, 22)], (x, y) => shade(R, 0.78 - (x + y) * 0.002, x, y, "fur"));
    poly([P(43, 33), [P(54, 29)[0] + f3 * 0.4, P(54, 29)[1] + f3 * 0.5], [P(62, 20)[0] + f3 * 0.2, P(62, 20)[1]], P(50, 26)], (x, y) => shade(R, 0.44, x, y, "fur"));
    capsule(...P(24, 48), ...P(56, 16), 4.6, (x, y, u, nd, dx, dy) => shade(B, 0.68 - (dx + dy) * 0.42, x, y, "metal"));
    const tip = P(12, 60), sL = P(19, 46), sR = P(26, 53);
    poly([tip, sL, P(24, 48)], (x, y) => shade(S, 0.88 - (y - 104) * 0.008, x, y, "metal"));
    poly([tip, P(24, 48), sR], (x, y) => shade(S, 0.44 - (x - 45) * 0.008, x, y, "metal"));
    line(...tip, ...P(24, 48), S[10], 1.2);
    outlineSel(oL, oM, oD);
    const sh = (t * 4) % 24;
    line(50 + sh, 43 - sh * 0.5, 70 + sh, 23 - sh * 0.5, S[10], 1.0);
    if (t % 8 < 4) sparkle(34, 130, 6, S[10], C);

    return flush();
  };
})();
return feather_throwing_dart_hi;
},
function(){
const glowing_firefly_moss_hi = (() => {
  // 夜に光る苔の丸い石  12fps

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

  const R = mkRamp(["#141826","#282e45","#4c5678","#8390b8"], 11);
  const M = mkRamp(["#0f331f","#246e36","#68cc47","#ecff99"], 11);
  const G = mkRamp(["#ffa91c","#ffe866","#fffee0"], 11);
  const oL = hex("#4f7a42");
  const oM = hex("#243d29");
  const oD = hex("#121724");
  return function(frame = 0) {
    clear();

    const t = frame % 48;
    ellipse(82, 100, 50, 36, (x, y, u, v) => shade(R, 0.56 - u * 0.25 - v * 0.42, x, y, "stone"));
    [[82, 70, 32, 17], [55, 77, 21, 15], [107, 77, 21, 14], [43, 89, 13, 12], [121, 89, 12, 11]].forEach(([tx, ty, rx, ry], idx) => {
      ellipse(tx, ty, rx, ry, (x, y, u, v, d) => shade(M, 0.72 - v * 0.38 - d * 0.14 + Math.sin(t * Math.PI / 24 + idx) * 0.08, x, y, "moss"));
    });
    outlineSel(oL, oM, oD);
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 8) % 48) / 48, fx = 41 + ((i * 25) % 84) + Math.sin(ph * Math.PI * 2 + i) * 8, fy = 68 - ph * 43;
      if (fy > 16) sparkle(fx, fy, 4, G[2], G[1]);
    }

    return flush();
  };
})();
return glowing_firefly_moss_hi;
},
function(){
const brass_pipe_cutter_hi = (() => {
  // 金属管を切る真鍮カッター  12fps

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

  const B = mkRamp(["#3b250e","#8f621f","#dbb042","#fff0a3"], 11);
  const R = mkRamp(["#4a0e16","#ad1f2c","#f05050","#ffa8a3"], 11);
  const S = mkRamp(["#333d52","#7585a3","#cad8ed","#ffffff"], 11);
  const C = mkRamp(["#4f1e12","#a84c28","#ed8e5a","#ffd2ad"], 11);
  const oL = hex("#9e752c");
  const oM = hex("#5e3c1a");
  const oD = hex("#24161a");
  return function(frame = 0) {
    clear();

    const t = frame % 36, rock = Math.sin(t * Math.PI / 18) * 0.16, K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 82, rock);
    capsule(...P(31, 10), ...P(31, 31), 10, (x, y, u, nd, dx) => shade(C, 0.65 - dx * 0.42, x, y, "metal"));
    const cPts = [P(15, 16), P(48, 16), P(50, 25), P(40, 25), P(40, 22), P(25, 22), P(25, 36), P(48, 36), P(50, 44), P(15, 44)];
    poly(cPts, (x, y) => shade(B, 0.72 - (y - 36) * 0.005, x, y, "metal"));
    const wh = P(39, 29);
    ellipse(wh[0], wh[1], 13.2, 13.2, (x, y, u, v, d) => shade(S, d > 0.7 ? 0.78 - (u + v) * 0.3 : 0.42 - (u + v) * 0.2, x, y, "metal"));
    ellipse(wh[0], wh[1], 4.2, 4.2, B[3]);
    capsule(...P(39, 41), ...P(39, 55), 6.6, (x, y, u) => shade(S, (Math.round(u * 10) % 2 === 0) ? 0.24 : 0.82, x, y, "metal"));
    capsule(...P(24, 57), ...P(54, 57), 11.2, (x, y, u, nd, dx, dy) => shade(R, 0.68 - dy * 0.44 - nd * 0.14, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    if (t % 12 < 7) sparkle(wh[0] + Math.cos(t / 36 * Math.PI * 2) * 12, wh[1] + Math.sin(t / 36 * Math.PI * 2) * 12, 7, S[10], B[9]);

    return flush();
  };
})();
return brass_pipe_cutter_hi;
},
function(){
const paper_lantern_fox_hi = (() => {
  // 提灯をかぶる子狐妖怪  12fps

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

  const W = mkRamp(["#7f7887","#b8b0bd","#eae4e8","#ffffff"], 11);
  const R = mkRamp(["#591216","#b82c28","#ff735c"], 11);
  const L = mkRamp(["#8c4814","#e6982e","#ffd966","#fff9d1"], 11);
  const P = hex("#f7a6ad");
  const C = hex("#78dbff");
  const K = hex("#261829");
  const oL = hex("#9992a3");
  const oM = hex("#595066");
  const oD = hex("#261c2e");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sway = Math.sin(t * Math.PI / 24) * 5.8, blink = t === 22 || t === 23;
    bez([65, 116], [25 + sway, 105], [36 + sway * 1.4, 65], (u) => 12.6 + Math.sin(u * Math.PI) * 7.2,
      (x, y, u, nd) => u > 0.72 && nd < 0.55 ? C : shade(W, 0.88 - nd * 0.34, x, y, "fur"), 14
    );
    ellipse(86, 112, 31, 26, (x, y, u, v) => shade(W, 0.86 - u * 0.25 - v * 0.30, x, y, "fur"));
    capsule(68, 100, 104, 100, 4.0, (x, y, u, nd, dx, dy) => shade(R, 0.65 - dy * 0.4, x, y, "gloss"));
    ellipse(86, 84, 26, 21.5, (x, y, u, v) => shade(W, 0.90 - u * 0.2 - v * 0.24, x, y, "fur"));
    poly([[59, 75], [50, 50], [73, 66]], (x, y) => x < 59 ? W[9] : P);
    poly([[112, 75], [122, 50], [100, 66]], (x, y) => x > 114 ? W[7] : P);
    if (blink) { line(73, 84, 80, 84, K, 1.5); line(92, 84, 99, 84, K, 1.5); }
    else { ellipse(77, 83, 3.8, 4.5, K); px(76, 81, W[10]); ellipse(95, 83, 3.8, 4.5, K); px(94, 81, W[10]); }
    ellipse(86, 89, 2.2, 1.5, K);
    const lx = 86 + Math.round(sway * 0.3), ly = 45;
    ellipse(lx, ly, 27.5, 21.5, (x, y, u, v, d) => {
      if (Math.abs(Math.sin(v * Math.PI * 3)) > 0.90) return W[3];
      return shade(L, 1.0 - d * 0.56, x, y, "gloss");
    });
    rrect(lx - 14, ly - 22, 28, 6.5, 2, K); rrect(lx - 14, ly + 18, 28, 6.5, 2, K);
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.45) sparkle(lx - 34, ly - 7, 5, L[10], L[5]);

    return flush();
  };
})();
return paper_lantern_fox_hi;
},
function(){
const street_origami_artist_hi = (() => {
  // 折り紙を折る街角の職人  12fps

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

  const S = mkRamp(["#8c5034","#c9855e","#f2bd99","#ffdfc7"], 11);
  const H = hex("#241c30");
  const I = mkRamp(["#0e1a3b","#1c3b7a","#3b6fc7","#8ab8ff"], 11);
  const R = mkRamp(["#541016","#bd2830","#ff695c","#ffbfb5"], 11);
  const W = mkRamp(["#c2bdb6","#ffffff"], 11);
  const oL = hex("#6e4e44");
  const oM = hex("#3b2b30");
  const oD = hex("#1a1420");
  return function(frame = 0) {
    clear();

    const t = frame % 48, hover = Math.sin(t * Math.PI / 12) * 5.8, flap = Math.sin(t * Math.PI / 6) * 12;
    poly([[38, 144], [48, 82], [96, 82], [104, 144]], (x, y) => shade(I, 0.58 - (x - 48) * 0.008, x, y, "knit"));
    line(58, 82, 72, 122, W[1], 2.8); line(86, 82, 72, 122, W[1], 2.8);
    rrect(42, 120, 58, 8, 1.5, R[4]);
    ellipse(72, 52, 26, 24, (x, y, u, v) => shade(S, 0.72 - u * 0.25 - v * 0.25, x, y, "gloss"));
    ellipse(72, 38, 28, 15, (x, y, u, v) => v < 0.25 ? H : 0);
    rrect(44, 42, 56, 7.5, 1.8, W[1]);
    ellipse(64, 56, 3.2, 3.8, H); ellipse(81, 56, 3.2, 3.8, H);
    capsule(52, 97, 98, 106, 9.0, (x, y, u) => u > 0.76 ? S[8] : shade(I, 0.62, x, y, "knit"));
    ellipse(109, 106, 12, 7.5, (x, y, u, v) => shade(S, 0.75 - v * 0.3, x, y, "gloss"));
    const crX = 119, crY = 74 + hover;
    poly([[crX - 4, crY], [crX - 19, crY - 15 - flap * 0.5], [crX + 2, crY - 6]], R[2]);
    poly([[crX - 15, crY + 4], [crX, crY - 4], [crX + 15, crY + 4], [crX, crY + 14]], (x, y) => shade(R, x < crX ? 0.76 : 0.45, x, y, "gloss"));
    line(crX + 9, crY + 2, crX + 22, crY - 18, R[7], 2.2);
    line(crX - 11, crY + 4, crX - 24, crY - 9, R[5], 2.0);
    poly([[crX - 6, crY + 2], [crX - 13, crY - 21 + flap], [crX + 6, crY - 2]], (x, y) => shade(R, 0.85 - (y - crY) * 0.01, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.3) sparkle(138, 48, 7, W[1], R[9]);

    return flush();
  };
})();
return street_origami_artist_hi;
}
]);

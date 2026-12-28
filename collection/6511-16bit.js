window.pixelBatch("6511-16bit",[
function(){
const wild_strawberry_runner_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const LEAF = [hex("#1a5228"), hex("#2e853c"), hex("#5ec458"), hex("#a8eb7f")];
  const RED = [hex("#7a1520"), hex("#cc242c"), hex("#f5544e"), hex("#ff9e8e")];
  const WHITE = [hex("#d2dae8"), hex("#ffffff")];
  const GOLD = hex("#ffd449");
  const DEW = [hex("#a6e8ff"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.0;

    // Graceful arching green runner stems
    qcurve(b, 10, 36, 36, 13, 60, 38, 2.8, LEAF[0], 1, 24);
    qcurve(b, 29, 25, 27, 36, 23 + sway, 46, 2.2, LEAF[1], 1, 16);
    qcurve(b, 43, 24, 50, 36, 52 + sway * 0.7, 43, 2.2, LEAF[1], 1, 16);

    // Classic clustered toothed strawberry trifoliate leaves!
    function leaf(cx, cy, rx, ry) {
      ellipse(b, cx, cy, rx, ry, (u, v) => cel(u, v, LEAF), 2);
      line(b, cx - rx * 0.6, cy, cx + rx * 0.6, cy, LEAF[3], 1, 2);
    }
    leaf(18, 26, 10.5, 6.5);
    leaf(35, 16, 10.0, 6.8);
    leaf(52, 26, 10.0, 6.2);

    // Cute dangling plump red wild strawberries!
    function berry(bx, by, r) {
      poly(b, [[bx - r, by - 2],[bx + r, by - 2],[bx + r * 0.6, by + r * 0.8],[bx, by + r * 1.25],[bx - r * 0.6, by + r * 0.8]], (u, v) => cel(u * 0.8, v * 0.8, RED), 3);
      ellipse(b, bx, by - 1, r * 0.95, r * 0.65, (u, v) => cel(u, v, RED), 3);
      // Tiny golden seeds
      pset(b, bx - 3, by + 1, GOLD, 3); pset(b, bx + 2, by + 2, GOLD, 3); pset(b, bx, by + 5, GOLD, 3); pset(b, bx - 2, by + 6, GOLD, 3);
      // Little green calyx leaf crown
      poly(b, [[bx - 5, by - 4],[bx, by - 1],[bx + 5, by - 4],[bx, by - 6]], LEAF[2], 3);
    }
    berry(23 + sway, 49, 9.2);
    berry(52 + sway * 0.7, 46, 7.8);

    // Delicate white 5-petal wild strawberry flower!
    const fx = 39, fy = 33;
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2 - Math.PI / 2;
      disc(b, fx + Math.cos(a) * 4.5, fy + Math.sin(a) * 4.5, 2.7, WHITE[1], 4);
    }
    disc(b, fx, fy, 2.4, GOLD, 4);

    // Shimmering morning dew drop clinging to leaf tip!
    const dy = 33 + Math.round((t % 18 > 14 ? 3 : 0));
    disc(b, 14, dy, 2.1, DEW[0], 9);
    pset(b, 13, dy - 1, DEW[1], 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wild_strawberry_runner_16bit;
},
function(){
const wooden_loom_comb_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const WOOD = [hex("#522a16"), hex("#8c522c"), hex("#c78246"), hex("#f0be7a")];
  const THREAD = [hex("#d43c3c"), hex("#e8d8b0"), hex("#477ec4")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const ph = t / 24 * Math.PI * 2;
    const tap = Math.round(Math.abs(Math.sin(ph)) * 9);

    // Parallel woven warp threads spanning background!
    for (let i = 0; i < 8; i++) {
      const tx = 18 + i * 5;
      line(b, tx, 14, tx, 59, i % 3 === 0 ? THREAD[0] : i % 3 === 1 ? THREAD[1] : THREAD[2], 2.0, 1);
    }
    // Packed horizontal weft cloth strip at bottom!
    rrect(b, 16, 48, 40, 11, 1, (u, v, px) => ((Math.floor(v * 6) + Math.floor(u * 8)) % 2 ? THREAD[0] : THREAD[1]), 1);

    // Wooden beater loom comb sliding rhythmically up & down!
    const cy = 22 + tap;
    // Graceful arched top handle grip
    ellipse(b, 36, cy, 20, 9.2, (u, v) => v < -0.2 ? WOOD[3] : WOOD[2], 2);
    ellipse(b, 36, cy + 3, 12, 4.5, 0, 2);
    // Solid wooden horizontal spine
    rrect(b, 13, cy + 3, 46, 8, 2, (u, v) => v < 0.35 ? WOOD[3] : WOOD[1], 2);
    // Fine carved wooden comb teeth!
    for (let i = 0; i < 11; i++) {
      const tx = 15 + i * 4.0;
      rrect(b, tx, cy + 10, 2.2, 13, 0.8, i % 2 ? WOOD[2] : WOOD[3], 2);
    }

    if (tap >= 8) {
      star(b, 12, 48, 2, hex("#ffe67d"), hex("#ffffff"), 9);
      star(b, 60, 48, 2, hex("#ffe67d"), hex("#ffffff"), 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_loom_comb_16bit;
},
function(){
const snow_bunny_lantern_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const SNOW = [hex("#9eb6d4"), hex("#d4e4f5"), hex("#f0f7ff"), hex("#ffffff")];
  const GLOW = [hex("#f07824"), hex("#ffb83b"), hex("#fff2a3")];
  const LEAF = [hex("#1f6934"), hex("#47a84e"), hex("#8be37d")];
  const RED = [hex("#a61e26"), hex("#f04642")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const ph = t / 24 * Math.PI * 2;
    const hop = Math.round(Math.abs(Math.sin(ph)) * 5.0);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Pair of bright green bamboo-leaf bunny ears perched upright!
    ellipse(b, 26, 20 - hop, 5.5, 11.5, (u, v) => cel(u, v, LEAF.concat(hex("#d8ffaa"))), 1);
    line(b, 26, 11 - hop, 26, 29 - hop, LEAF[0], 1, 1);
    ellipse(b, 46, 20 - hop, 5.5, 11.5, (u, v) => cel(u, v, LEAF.concat(hex("#d8ffaa"))), 1);
    line(b, 46, 11 - hop, 46, 29 - hop, LEAF[0], 1, 1);

    // Plump round glowing snow-bunny spirit body!
    ellipse(b, 36, 42 - hop, 20, 17, (u, v) => {
      const r = Math.hypot(u, v - 0.1);
      if (r < 0.35 + pulse * 0.15) return GLOW[2];
      if (r < 0.62 + pulse * 0.12) return GLOW[1];
      return cel(u, v, SNOW);
    }, 2);
    // Cute round red nandina berry eyes!
    disc(b, 29, 37 - hop, 2.8, RED[1], 2); pset(b, 28, 36 - hop, hex("#ffffff"), 2);
    disc(b, 43, 37 - hop, 2.8, RED[1], 2); pset(b, 42, 36 - hop, hex("#ffffff"), 2);
    // Cute tiny rosy cheek blushes
    ellipse(b, 24, 41 - hop, 2.5, 1.3, hex("#ffadaa"), 2);
    ellipse(b, 48, 41 - hop, 2.5, 1.3, hex("#ffadaa"), 2);

    // Warm floating lantern ember sparkles hugging snow spirit
    star(b, 14, 34 - hop, pulse > 0.5 ? 2.5 : 1.5, GLOW[1], GLOW[2], 9);
    star(b, 58, 30 - hop, pulse > 0.5 ? 1.5 : 2.5, GLOW[1], GLOW[2], 9);

    outline(b, (x, y, nc) => {
      if (nc === GLOW[1] || nc === GLOW[2]) return hex("#c2701c");
      return hex("#2e3c54");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return snow_bunny_lantern_16bit;
},
function(){
const lantern_festival_drummer_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const SKIN = [hex("#c9866d"), hex("#e9a98e"), hex("#fbd0b5"), hex("#ffecdc")];
  const HAPPI = [hex("#193a75"), hex("#2e66b8"), hex("#5c98e6")];
  const RED = [hex("#8f1c24"), hex("#e33834"), hex("#ff7f70")];
  const DRUM = [hex("#59321b"), hex("#b5733e"), hex("#f5ebd4"), hex("#ffffff")];
  const HAIR = hex("#261c24");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const hitL = (t < 6) ? Math.sin(t / 6 * Math.PI) : 0;
    const hitR = (t >= 12 && t < 18) ? Math.sin((t - 12) / 6 * Math.PI) : 0;
    const bounce = Math.round(Math.abs(Math.sin(t / 12 * Math.PI)) * 1.5);

    // Legs in festive shorts & sandals
    rrect(b, 26, 51, 8, 10, 2, hex("#1d2940"), 1);
    rrect(b, 38, 51, 8, 10, 2, hex("#1d2940"), 1);
    rrect(b, 25, 59, 9, 3, 1, SKIN[1], 1);
    rrect(b, 38, 59, 9, 3, 1, SKIN[1], 1);

    // Cheerful blue happi festival coat with bright red sash trim!
    rrect(b, 22, 31 - bounce, 28, 22, 5, (u, v) => cel(u - 0.5, v - 0.5, HAPPI), 2);
    rect(b, 33, 31 - bounce, 6, 22, RED[1], 2);
    rect(b, 22, 43 - bounce, 28, 4, RED[1], 2);

    // Round smiling festival kid head + iconic red hachimaki headband!
    disc(b, 36, 21 - bounce, 10.5, (u, v) => cel(u, v, SKIN), 3);
    ellipse(b, 36, 15 - bounce, 11, 5.2, HAIR, 3);
    rect(b, 25, 16 - bounce, 22, 3.2, RED[1], 3);
    disc(b, 36, 17 - bounce, 2.0, DRUM[3], 3);
    // Energetic knot tails flying right
    line(b, 47, 17 - bounce, 53, 13 - bounce, RED[2], 2.2, 3);
    line(b, 47, 18 - bounce, 52, 22 - bounce, RED[1], 2.2, 3);
    // Happy laughing eyes & big grin!
    disc(b, 32, 22 - bounce, 1.5, K, 3);
    disc(b, 40, 22 - bounce, 1.5, K, 3);
    ellipse(b, 28, 24 - bounce, 2, 1.1, hex("#f5949c"), 3);
    ellipse(b, 44, 24 - bounce, 2, 1.1, hex("#f5949c"), 3);
    ellipse(b, 36, 26 - bounce, 3.0, 2.0, RED[0], 3);

    // Waist-mounted round festival taiko drum!
    rrect(b, 24, 41, 24, 11, 3, DRUM[1], 4);
    ellipse(b, 36, 42, 12.2, 4.5, DRUM[3], 4);
    ellipse(b, 36, 42, 9.2, 2.8, DRUM[2], 4);
    // Classic red tomoe dots hint on drum head
    disc(b, 33, 42, 1.3, RED[1], 4);
    disc(b, 39, 42, 1.3, RED[1], 4);

    // Swinging drumsticks (bachi) beating taiko!
    const ly = 36 - Math.round(hitL * 10);
    const ry = 36 - Math.round(hitR * 10);
    capsule(b, 22, 36 - bounce, 20, ly, 2.5, HAPPI[2], 5);
    line(b, 19, ly, 31, 41 - Math.round(hitL * 7), DRUM[2], 2.5, 6);
    disc(b, 19, ly, 2.6, SKIN[2], 5);

    capsule(b, 50, 36 - bounce, 52, ry, 2.5, HAPPI[2], 5);
    line(b, 53, ry, 41, 41 - Math.round(hitR * 7), DRUM[2], 2.5, 6);
    disc(b, 53, ry, 2.6, SKIN[2], 5);

    if (hitL > 0.7 || hitR > 0.7) {
      star(b, 15, 29, 2.5, hex("#ffcf4a"), DRUM[3], 9);
      star(b, 57, 29, 2.5, hex("#ffcf4a"), DRUM[3], 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return lantern_festival_drummer_16bit;
},
function(){
const bookmark_ribbon_save_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const CARD = [hex("#9eb0c9"), hex("#dce5f2"), hex("#f5f8fc"), hex("#ffffff")];
  const RED = [hex("#821a22"), hex("#d63238"), hex("#f76c63"), hex("#ffb8b0")];
  const GOLD = [hex("#e3a324"), hex("#ffdc59"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const p = t < 16 ? t / 16 : 1;
    const ease = 1 - (1 - p) * (1 - p);
    const ribLen = Math.round(14 + ease * 26);
    const sway = t >= 16 ? Math.round(Math.sin((t - 16) / 20 * Math.PI * 2) * 1.5) : 0;

    // Crisp white UI note card base with subtle text lines
    rrect(b, 13, 12, 46, 49, 6, (u, v) => v < 0.2 ? CARD[3] : v < 0.85 ? CARD[2] : CARD[0], 1);
    rect(b, 19, 24, 18, 3, CARD[0], 1);
    rect(b, 19, 32, 22, 2.5, hex("#c2cede"), 1);
    rect(b, 19, 39, 18, 2.5, hex("#c2cede"), 1);
    rect(b, 19, 46, 26, 2.5, hex("#c2cede"), 1);

    // Vivid crimson bookmark ribbon unfurling smoothly downward from upper-right!
    const rx = 43, ry = 10;
    poly(b, [[rx, ry],[rx + 12, ry],[rx + 12 + sway, ry + ribLen],[rx + 6 + sway, ry + ribLen - 6],[rx + sway, ry + ribLen]], (u, v) => u < 0.28 ? RED[3] : u < 0.72 ? RED[2] : RED[1], 2);
    line(b, rx + 2, ry + 2, rx + 2 + sway, ry + ribLen - 3, RED[3], 1.2, 2);

    // Twinkling saved-state gold star flashing when ribbon finishes dropping!
    if (t >= 14 && t < 30) {
      star(b, rx + 6, ry + ribLen - 1, (t >= 18 && t < 24) ? 4 : 3, GOLD[1], GOLD[2], 9);
      star(b, 25, 19, 2, GOLD[0], GOLD[2], 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bookmark_ribbon_save_16bit;
},
function(){
const basking_marine_iguana_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const ROCK = [hex("#38343d"), hex("#635b66"), hex("#8c838b")];
  const IGU = [hex("#192624"), hex("#2d4740"), hex("#4f7565"), hex("#84ab94")];
  const SUN = hex("#ffcf4a");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const lift = Math.round((0.5 + 0.5 * Math.sin(ph)) * 3.5);
    const blink = (t === 24 || t === 25);

    // Warm dark volcanic coastal rock ledge
    ellipse(b, 36, 54, 26, 9.2, (u, v) => cel(u, v * 0.85, ROCK), 1);

    // Long tapered tail draping left along rock
    qcurve(b, 27, 45, 14, 49, 10, 44, 5.2, IGU[1], 2, 18);
    qcurve(b, 27, 44, 15, 48, 10, 43, 2.0, IGU[2], 2, 16);

    // Plump scaly marine iguana torso basking in sun
    ellipse(b, 34, 43, 14, 8.2, (u, v) => cel(u, v, IGU), 2);
    // Claws planted firmly on rock
    ellipse(b, 27, 50, 4.5, 2.6, IGU[0], 3);
    ellipse(b, 43, 50, 4.5, 2.6, IGU[0], 3);

    // Dorsal spiky ridge crests along back and neck!
    for (let k = 0; k < 6; k++) {
      const sx = 24 + k * 4.2;
      const sy = 36 - (k > 3 ? lift * 0.7 : 0);
      poly(b, [[sx - 1.5, sy + 2],[sx, sy - 3],[sx + 1.5, sy + 2]], IGU[3], 2);
    }

    // Neck & head lifting proudly toward warm sun rays!
    const hx = 49, hy = 34 - lift;
    capsule(b, 42, 40, hx - 2, hy + 2, 5.5, IGU[2], 3);
    ellipse(b, hx, hy, 9.2, 6.2, (u, v) => cel(u, v, IGU), 4);
    // Characteristic salty pale snout crown
    ellipse(b, hx + 4, hy - 2.5, 4.5, 2.8, IGU[3], 4);
    if (blink) {
      rect(b, hx + 1, hy - 1, 3, 1, K, 4);
    } else {
      disc(b, hx + 2, hy - 1, 1.8, SUN, 4);
      pset(b, hx + 2, hy - 1, K, 4);
    }
    line(b, hx + 3, hy + 3, hx + 8, hy + 2, IGU[0], 1, 4);

    // Subtle warm sunbeams radiating down from upper-right!
    if (lift >= 2) {
      line(b, 58, 13, 50, 22, hex("#ffe99e"), 1.5, 9);
      line(b, 62, 19, 55, 25, hex("#ffe99e"), 1.2, 9);
    }

    outline(b, (x, y, nc) => {
      if (nc === hex("#ffe99e")) return hex("#c79338");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return basking_marine_iguana_16bit;
},
function(){
const steamed_custard_bun_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const BUN = [hex("#bcc7d6"), hex("#e1e8f2"), hex("#f5f8fc"), hex("#ffffff")];
  const CUST = [hex("#c98816"), hex("#f5be2c"), hex("#ffe66b"), hex("#fff8c2")];
  const STEAM = [hex("#dce8f5"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const puff = Math.round(Math.sin(ph) * 1.4);

    // Rising soft fluffy steam curls
    for (let i = 0; i < 3; i++) {
      const sp = (t / 48 + i * 0.33) % 1;
      const sx = 24 + i * 12 + Math.sin(sp * Math.PI * 2 + i) * 3;
      const sy = 24 - sp * 13;
      disc(b, sx, sy, sp < 0.65 ? 2.4 : 1.4, sp < 0.5 ? STEAM[1] : STEAM[0], 9);
    }

    // Little pleated paper wrapper bottom liner
    rrect(b, 18, 53, 36, 7, 2, hex("#d2dce8"), 1);

    // Plump pillowy snowy-white steamed bun!
    ellipse(b, 36, 42 - puff * 0.5, 23, 17 + puff * 0.5, (u, v) => cel(u * 0.85, v * 0.85, BUN), 2);
    // Warm golden custard cream oozing proudly out of cracked smile slit!
    poly(b, [[24,33],[48,33],[44,47],[28,47]], (u, v) => v < 0.35 ? CUST[3] : v < 0.72 ? CUST[2] : CUST[1], 3);
    ellipse(b, 36, 45, 7.2, 5.2, CUST[2], 3);
    ellipse(b, 34, 43, 3.2, 2.0, CUST[3], 3);
    // Soft curled white bun flaps framing the cracked golden center
    qcurve(b, 17, 36, 26, 28, 34, 34, 5.2, BUN[3], 4, 18);
    qcurve(b, 55, 36, 46, 28, 38, 34, 5.2, BUN[2], 4, 18);

    outline(b, (x, y, nc) => {
      if (nc === STEAM[0] || nc === STEAM[1]) return hex("#9cb4cf");
      return hex("#4c566e");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return steamed_custard_bun_16bit;
},
function(){
const clapping_two_hands_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const SKIN = [hex("#c9866d"), hex("#e9a98e"), hex("#fbd0b5"), hex("#ffecdc")];
  const GOLD = [hex("#f59e24"), hex("#ffdc4a"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const clap = (t % 12 < 4) ? 0 : Math.sin(((t % 12) - 4) / 8 * Math.PI);
    const gap = Math.round(clap * 8);

    // Cute warm left clapping hand!
    const lx = 31 - gap;
    ellipse(b, lx - 5, 45, 9.5, 11.5, (u, v) => cel(u, v, SKIN), 1);
    capsule(b, lx - 6, 36, lx - 1, 21, 3.8, SKIN[2], 1);
    capsule(b, lx - 1, 38, lx + 3, 24, 3.5, SKIN[1], 1);
    capsule(b, lx - 11, 41, lx - 13, 31, 3.2, SKIN[3], 1); // thumb

    // Cute warm right clapping hand mirrored!
    const rx = 41 + gap;
    ellipse(b, rx + 5, 45, 9.5, 11.5, (u, v) => cel(u, v, SKIN), 2);
    capsule(b, rx + 6, 36, rx + 1, 21, 3.8, SKIN[2], 2);
    capsule(b, rx + 1, 38, rx - 3, 24, 3.5, SKIN[1], 2);
    capsule(b, rx + 11, 41, rx + 13, 31, 3.2, SKIN[3], 2); // thumb

    // Crisp radial yellow joy rays popping above hands on each clap!
    if (gap <= 2) {
      line(b, 36, 17, 36, 10, GOLD[1], 2.5, 9);
      line(b, 27, 20, 21, 14, GOLD[0], 2.2, 9);
      line(b, 45, 20, 51, 14, GOLD[0], 2.2, 9);
      star(b, 36, 20, 3, GOLD[1], GOLD[2], 9);
    }

    crease(b, SKIN[0], 1, 2);
    outline(b, (x, y, nc) => {
      if (GOLD.includes(nc)) return hex("#bd781a");
      return hex("#613330");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return clapping_two_hands_16bit;
},
function(){
const mercury_free_barometer_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const METAL = [hex("#454f63"), hex("#7c8ba6"), hex("#c2cfe0"), hex("#f0f5fc")];
  const FACE = [hex("#dce5f2"), hex("#ffffff")];
  const RED = hex("#db3232");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const needleAng = -2.3 + (0.5 + 0.5 * Math.sin(ph)) * 3.1;

    // Top brass hanging ring mount
    disc(b, 36, 11, 3.5, METAL[1], 1);
    disc(b, 36, 11, 1.5, 0, 1);

    // Classic thick brushed-silver circular aneroid gauge housing!
    disc(b, 36, 39, 23.5, (u, v) => cel(u, v, METAL), 2);
    disc(b, 36, 39, 19.2, FACE[0], 2);
    disc(b, 36, 39, 18.0, FACE[1], 2);

    // Crisp dial tick marks radiating around circumference
    for (let k = 0; k < 12; k++) {
      const a = -2.4 + (k / 11) * 4.8;
      const x0 = 36 + Math.cos(a) * 14, y0 = 39 + Math.sin(a) * 14;
      const x1 = 36 + Math.cos(a) * 17, y1 = 39 + Math.sin(a) * 17;
      line(b, x0, y0, x1, y1, k > 8 ? RED : METAL[0], k % 3 === 0 ? 2 : 1, 2);
    }

    // Sweeping precise red pressure indicator needle!
    line(b, 36, 39, 36 + Math.cos(needleAng) * 14.5, 39 + Math.sin(needleAng) * 14.5, RED, 2.2, 3);
    disc(b, 36, 39, 3.0, METAL[0], 3);
    pset(b, 35, 38, METAL[3], 3);

    // Curved glass glare highlight across upper-left dial face
    qcurve(b, 23, 29, 28, 22, 38, 22, 2.0, hex("#d6efff"), 9, 14);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return mercury_free_barometer_16bit;
},
function(){
const mini_ultrasonic_humidifier_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const AQUA = [hex("#3885a8"), hex("#78c8e6"), hex("#bceeff"), hex("#effbff")];
  const WHITE = [hex("#b5c7d9"), hex("#e6eef7"), hex("#ffffff")];
  const MIST = [hex("#cde8f5"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;

    // Fine vertical mist column billowing softly upward from nozzle!
    for (let k = 0; k < 5; k++) {
      const mp = (t / 36 + k * 0.2) % 1;
      const mx = 36 + Math.sin(mp * Math.PI * 2 + k) * (2.5 + mp * 5);
      const my = 31 - mp * 20;
      const mr = 2.6 + mp * 4.2;
      disc(b, mx, my, mr, mp < 0.45 ? MIST[1] : MIST[0], 9);
    }

    // Chubby rounded bottle-shaped pale-aqua humidifier body!
    rrect(b, 19, 39, 34, 22, 10, (u, v) => cel(u - 0.5, v - 0.5, AQUA), 1);
    // White glossy collar ring & tapered fine mist nozzle neck!
    rrect(b, 23, 35, 26, 7, 3, (u, v) => v < 0.4 ? WHITE[2] : WHITE[1], 2);
    rrect(b, 30, 29, 12, 8, 2, (u, v) => u < 0.35 ? AQUA[3] : AQUA[1], 2);
    ellipse(b, 36, 29, 5.5, 2.0, AQUA[0], 2);
    // Subtle power LED dot & vertical water-level slot
    disc(b, 36, 51, 2.2, (t % 12 < 6) ? MIST[1] : AQUA[3], 1);
    line(b, 25, 44, 25, 55, AQUA[3], 1.5, 1);

    outline(b, (x, y, nc) => {
      if (nc === MIST[1] || nc === MIST[0]) return hex("#8bb8d4");
      return hex("#23445e");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return mini_ultrasonic_humidifier_16bit;
}
]);

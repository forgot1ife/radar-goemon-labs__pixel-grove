window.pixelBatch("6461-16bit",[
function(){
const wooden_spice_cabinet_16bit = (() => {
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

  const WOOD = [hex("#59321b"), hex("#8c542e"), hex("#be7c45"), hex("#e6af70")];
  const GLASS = [hex("#88aec7"), hex("#cce6f5"), hex("#f5fbff")];
  const RED = [hex("#9e2220"), hex("#df4234"), hex("#ff7f68")];
  const YEL = [hex("#b57913"), hex("#f0b526"), hex("#ffe666")];
  const GRN = [hex("#1f6934"), hex("#3fa64c"), hex("#84e07c")];
  const CORK = [hex("#8c5c32"), hex("#ca945b")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const hop = (t < 10) ? Math.round(Math.sin(t / 10 * Math.PI) * 4) : 0;
    const tilt = (t < 10) ? Math.round(Math.sin(t / 10 * Math.PI * 2)) : 0;

    // Back wooden wall panel & arched crown lip
    rrect(b, 11, 13, 50, 49, 3, (u, v) => v < 0.2 ? WOOD[2] : v < 0.85 ? WOOD[1] : WOOD[0], 1);
    rrect(b, 15, 17, 42, 41, 1, WOOD[0], 1);
    // Warm vertical wood planks inside
    for (let x = 23; x < 55; x += 9) line(b, x, 17, x, 57, hex("#452414"), 1, 1);

    // Top shelf plank & middle shelf plank & bottom lip
    rrect(b, 9, 12, 54, 4, 1, (u, v) => v < 0.5 ? WOOD[3] : WOOD[2], 2);
    rrect(b, 11, 35, 50, 4, 1, (u, v) => v < 0.5 ? WOOD[3] : WOOD[1], 2);
    rrect(b, 9, 58, 54, 5, 1, (u, v) => v < 0.45 ? WOOD[3] : WOOD[2], 2);

    function jar(x, y, ramp, lidSpark) {
      // Bottle glass body
      rrect(b, x, y, 10, 14, 2, GLASS[1], 3);
      // Spice fill inside lower 70%
      rrect(b, x + 1, y + 4, 8, 9, 1, (u, v) => u < 0.3 ? ramp[2] : u < 0.72 ? ramp[1] : ramp[0], 3);
      // Tiny label paper strip
      rect(b, x + 1, y + 7, 8, 4, hex("#f8f0dc"), 3);
      rect(b, x + 3, y + 8, 4, 2, ramp[1], 3);
      // Glass shine
      line(b, x + 2, y + 2, x + 2, y + 11, GLASS[2], 1, 3);
      // Cork neck & stopper
      rect(b, x + 2, y - 3, 6, 3, CORK[1], 3);
      rect(b, x + 2, y - 1, 6, 1, CORK[0], 3);
      if (lidSpark) star(b, x + 5, y - 6, 2.5, hex("#d9f4ff"), hex("#ffffff"), 9);
    }

    // Top row: Red, Yellow, Green jars
    jar(17, 21, RED, false);
    jar(31 + tilt, 21 - hop, YEL, hop > 1 || (t >= 18 && t < 24));
    jar(45, 21, GRN, false);

    // Bottom row: Green, Red, Yellow jars
    jar(17, 44, GRN, false);
    jar(31, 44, RED, false);
    jar(45, 44, YEL, false);

    // Side rails & decorative pegs
    rrect(b, 11, 14, 4, 46, 1, WOOD[2], 2);
    rrect(b, 57, 14, 4, 46, 1, WOOD[1], 2);
    disc(b, 14, 15, 1.3, WOOD[3], 2);
    disc(b, 58, 15, 1.3, WOOD[3], 2);

    outline(b, (x, y, nc) => {
      if (nc === hex("#d9f4ff") || nc === hex("#ffffff")) return hex("#79a9c9");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_spice_cabinet_16bit;
},
function(){
const prismatic_light_box_16bit = (() => {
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

  const BOX = [hex("#1f2030"), hex("#343950"), hex("#525c78"), hex("#7c89a6")];
  const PRISM = [hex("#39739c"), hex("#80c4e3"), hex("#c7eeff"), hex("#ffffff")];
  const RAINBOW = [
    hex("#ff4545"), hex("#ff9632"), hex("#ffe63b"), hex("#47d466"), hex("#3896ff")
  ];
  const WHITE = hex("#ffffff");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;

    // 5-color rainbow beams fanning outward from right prism face!
    for (let k = 0; k < 5; k++) {
      const y0 = 33 + (k - 2) * 1.4;
      const y1 = 22 + k * 7.8 + sway * (k * 0.25 + 0.5);
      line(b, 39, y0, 65, y1, RAINBOW[k], 3.2, 9);
    }

    // Bright white beam exiting black slit box into prism
    line(b, 20, 35, 34, 34, WHITE, 3.0, 9);
    line(b, 20, 36, 34, 35, hex("#d9f4ff"), 1.0, 9);

    // Black optical slit experimental box (left side)
    rrect(b, 7, 25, 16, 22, 2, (u, v) => v < 0.2 ? BOX[3] : v < 0.72 ? BOX[2] : BOX[1], 1);
    rect(b, 8, 44, 14, 3, BOX[0], 1);
    // Glowing slit aperture on right face
    rect(b, 21, 33, 3, 5, WHITE, 1);
    // Top power switch dot
    disc(b, 13, 27, 1.5, hex("#ff6b52"), 1);

    // Clear triangular optical glass prism
    const tri = [[37,19],[25,49],[50,49]];
    poly(b, tri, (u, v) => {
      if (v > 0.86) return PRISM[0];
      if (u < 0.26) return PRISM[3];
      if (Math.abs(u - v * 0.65) < 0.14) return PRISM[2];
      return PRISM[1];
    }, 2);
    // Inner refracted white core line
    line(b, 32, 34, 41, 33, WHITE, 2.2, 2);
    // Crisp prism facet edge highlights
    line(b, 37, 20, 26, 48, WHITE, 1.2, 2);
    line(b, 37, 20, 49, 48, PRISM[2], 1, 2);

    // Subtle twinkle sparkles along rainbow tips
    if (t % 18 < 9) star(b, 59, 25 + Math.round(sway), 2, RAINBOW[1], WHITE, 9);
    if ((t + 9) % 18 < 9) star(b, 61, 46 + Math.round(sway), 2, RAINBOW[4], WHITE, 9);

    outline(b, (x, y, nc) => {
      if (nc === WHITE || RAINBOW.includes(nc)) return 0; // beams glow clean without heavy black box
      return K;
    });
    // Crisp subtle dark edge only around solid parts (box & prism)
    const boxEdge = hex("#181526");
    outline(b, boxEdge, 9);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return prismatic_light_box_16bit;
},
function(){
const retro_step_pedometer_16bit = (() => {
  const sz = 68;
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

  const YEL = [hex("#9e6214"), hex("#e3a324"), hex("#ffd449"), hex("#fff09c")];
  const DARK = [hex("#242936"), hex("#3f495e"), hex("#63708a")];
  const LCD = [hex("#97aa88"), hex("#b9caa6"), hex("#dce8cc")];
  const RED = hex("#e6443d");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 4.5);
    const tilt = Math.round(Math.sin(ph * 2) * 1.4);
    const tick = (t % 18 < 9) ? -1 : 1;

    // Top belt clip ridge peeking behind
    rrect(b, 22 + tilt, 11 - hop, 24, 9, 3, (u, v) => v < 0.4 ? DARK[2] : DARK[1], 1);

    // Rounded-square sunny yellow pedometer case
    rrect(b, 14 + tilt, 16 - hop, 40, 42, 9, (u, v) => cel(u * 1.4 - 0.7, v * 1.4 - 0.7, YEL), 2);
    // Crisp recessed dark front bezel
    rrect(b, 19 + tilt, 22 - hop, 30, 17, 3, DARK[0], 2);
    // Pale green-grey LCD display showing scrolling step strip!
    rrect(b, 21 + tilt, 24 - hop, 26, 13, 2, (u, v) => v < 0.25 ? LCD[0] : LCD[1], 2);
    const scroll = Math.floor(t / 9) % 4;
    // Pixel digit blocks ("0 4 2" stepping up)
    const digs = [
      [[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[2,2],[0,3],[2,3],[0,4],[1,4],[2,4]], // 0
      [[0,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2],[2,3],[2,4]], // 4
      [[0,0],[1,0],[2,0],[2,1],[0,2],[1,2],[2,2],[0,3],[0,4],[1,4],[2,4]], // 2
      [[0,0],[1,0],[2,0],[2,1],[1,2],[2,2],[2,3],[0,4],[1,4],[2,4]]  // 3
    ];
    for (let d = 0; d < 3; d++) {
      const shape = digs[(d + (d === 2 ? scroll : 0)) % 4];
      const ox = 25 + tilt + d * 7;
      const oy = 28 - hop;
      for (const [px, py] of shape) pset(b, ox + px, oy + py, DARK[0], 2);
    }

    // Side reset button (bright red!)
    rrect(b, 53 + tilt, 27 - hop, 4, 8, 1.5, RED, 3);

    // Lower pendulum swing gauge panel & clicking needle!
    rrect(b, 22 + tilt, 43 - hop, 24, 9, 3, DARK[1], 2);
    rrect(b, 24 + tilt, 45 - hop, 20, 5, 1, LCD[2], 2);
    // Tiny swinging red pendulum needle inside lower slot
    const nx = 34 + tilt + tick * 5;
    line(b, 34 + tilt, 49 - hop, nx, 45 - hop, RED, 2, 2);
    disc(b, nx, 46 - hop, 1.5, RED, 2);

    // Cute shoe step sparkle when hop peaks
    if (hop >= 3) {
      star(b, 12, 55, 2, hex("#ffcf4a"), hex("#fff8d6"), 9);
      star(b, 56, 54, 2, hex("#ffcf4a"), hex("#fff8d6"), 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return retro_step_pedometer_16bit;
},
function(){
const park_bicycle_pump_16bit = (() => {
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

  const RED = [hex("#7a1520"), hex("#c2272c"), hex("#ef4d46"), hex("#ff9685")];
  const METAL = [hex("#3f495e"), hex("#6f7f99"), hex("#aab9cf"), hex("#e4eef7")];
  const HOSE = [hex("#24242f"), hex("#3c3e4f"), hex("#5b6078")];
  const AIR = [hex("#b8ecff"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const pump = 0.5 + 0.5 * Math.sin(ph);
    const down = Math.round(pump * 12);

    // Sturdy circular gray metal base flange bolted to ground
    rrect(b, 14, 57, 30, 6, 2, (u, v) => v < 0.35 ? METAL[2] : METAL[0], 1);
    disc(b, 18, 59, 1.4, METAL[3], 1);
    disc(b, 40, 59, 1.4, METAL[3], 1);

    // Red vertical park pump cylinder pillar
    rrect(b, 21, 27, 16, 32, 3, (u, v) => u < 0.25 ? RED[3] : u < 0.65 ? RED[2] : u < 0.88 ? RED[1] : RED[0], 2);
    // Built-in round pressure gauge dial on front
    disc(b, 29, 36, 5.2, (u, v) => cel(u, v, METAL), 2);
    disc(b, 29, 36, 3.6, hex("#f7fbff"), 2);
    const ga = -2.2 + pump * 2.8;
    line(b, 29, 36, 29 + Math.cos(ga) * 2.8, 36 + Math.sin(ga) * 2.8, RED[1], 1, 2);
    // Top metallic gland cap
    rrect(b, 20, 24, 18, 4, 1.5, (u, v) => v < 0.5 ? METAL[3] : METAL[1], 2);

    // Sliding piston rod & T-handle plunging up and down (シュコシュコ)
    const hy = 11 + down;
    rect(b, 27, hy + 2, 4, Math.max(2, 24 - hy), METAL[2], 3);
    rect(b, 29, hy + 2, 2, Math.max(2, 24 - hy), METAL[1], 3);
    rrect(b, 16, hy, 26, 5.5, 2.5, (u, v) => v < 0.4 ? HOSE[2] : HOSE[0], 4);
    rrect(b, 25, hy - 0.5, 8, 6.5, 2, METAL[2], 4);

    // Curved black rubber hose looping right to brass chuck nozzle
    qcurve(b, 37, 47, 50, 62, 54, 41, 3.2, HOSE[0], 5, 26);
    qcurve(b, 37, 46, 50, 60, 54, 40, 1.4, HOSE[2], 5, 24);
    // Brass chuck nozzle tip
    rrect(b, 51, 35, 6, 7, 1.5, (u, v) => v < 0.5 ? hex("#ffd25e") : hex("#b57a21"), 5);
    rect(b, 53, 33, 2.5, 3, hex("#ffe99e"), 5);

    // Crisp white air puffs shooting up from nozzle!
    for (let k = 0; k < 3; k++) {
      const p = ((t / 36) + k * 0.33) % 1;
      if (pump > 0.25 || p < 0.65) {
        const ax = 54 + Math.sin(p * Math.PI * 2 + k) * 3;
        const ay = 30 - p * 18;
        const ar = p < 0.5 ? 2.8 - p * 1.4 : 2.0 * (1 - p);
        if (ar > 0.8) disc(b, ax, ay, ar, p < 0.45 ? AIR[1] : AIR[0], 9);
      }
    }

    outline(b, (x, y, nc) => {
      if (nc === AIR[0] || nc === AIR[1]) return hex("#79b4d4");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return park_bicycle_pump_16bit;
},
function(){
const snowy_village_bridge_16bit = (() => {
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

  const SKY = [hex("#161e38"), hex("#243159"), hex("#3a4c7d")];
  const SNOW = [hex("#9fb6d4"), hex("#d2e2f5"), hex("#eef5ff"), hex("#ffffff")];
  const STONE = [hex("#495066"), hex("#747d96"), hex("#a2abc2")];
  const WATER = [hex("#1c3357"), hex("#2b5080"), hex("#5e95c7")];
  const HOUSE = [hex("#5e483c"), hex("#8c6b53"), hex("#b58f70")];
  const GLOW = [hex("#d96f1e"), hex("#ffad32"), hex("#ffe57d")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const flicker = (t % 12 < 6) ? 2 : 1;

    // Circular snow-globe vignette backdrop (compact organic diorama silhouette!)
    disc(b, 36, 36, 28, (u, v) => v < -0.2 ? SKY[0] : v < 0.3 ? SKY[1] : SKY[2], 1);

    // Twinkling moon & star dots in upper night sky
    disc(b, 48, 20, 4.5, hex("#fff5c9"), 1);
    disc(b, 50, 18, 4.0, SKY[0], 1);
    pset(b, 24, 18, (t % 16 < 8) ? SNOW[3] : SNOW[1], 1);
    pset(b, 35, 14, (t % 20 < 10) ? SNOW[3] : SNOW[1], 1);

    // Cozy village cottages perched behind bridge with snowy roofs & warm glowing windows
    function cottage(x, y, w, h) {
      rect(b, x, y, w, h, HOUSE[1], 1);
      rect(b, x + w - 3, y, 3, h, HOUSE[0], 1);
      poly(b, [[x - 2, y + 1], [x + w / 2, y - 8], [x + w + 2, y + 1]], SNOW[2], 1);
      line(b, x - 2, y + 1, x + w / 2, y - 8, SNOW[3], 1, 1);
      // Warm orange lit glass panes!
      rect(b, x + 3, y + 4, 4, 4, GLOW[flicker], 1);
      pset(b, x + 4, y + 5, GLOW[2], 1);
    }
    cottage(16, 32, 13, 12);
    cottage(31, 29, 14, 14);
    cottage(46, 34, 11, 10);

    // Icy dark river strip beneath arched bridge
    for (let y = 46; y <= 62; y++) {
      for (let x = 10; x <= 62; x++) {
        if (Math.hypot((x - 36) / 28, (y - 36) / 28) > 1.0) continue;
        const ripple = ((x + y * 3 + Math.round(t * 0.4)) % 14 === 0);
        pset(b, x, y, ripple ? WATER[2] : (y > 54 ? WATER[0] : WATER[1]), 1);
      }
    }
    // Warm lantern glow reflection shimmering on river water
    for (let y = 50; y <= 59; y += 2) {
      const rx = Math.round(Math.sin(ph + y) * 1.5);
      line(b, 33 + rx, y, 38 + rx, y, GLOW[0], 1, 1);
    }

    // Snowy riverbanks left & right
    ellipse(b, 16, 48, 12, 6, SNOW[1], 1);
    ellipse(b, 56, 48, 12, 6, SNOW[1], 1);

    // Curved arched stone bridge spanning center!
    for (let x = 11; x <= 61; x++) {
      const u = (x - 36) / 25;
      const archTop = 41 + u * u * 7;
      const archBot = 52 + (Math.abs(u) < 0.62 ? -Math.sqrt(Math.max(0, 1 - (u / 0.62) ** 2)) * 9 : 4);
      for (let y = Math.round(archTop); y <= Math.round(archBot); y++) {
        const isStone = (x + (y % 4 > 1 ? 2 : 0)) % 5 === 0 || y % 3 === 0;
        pset(b, x, y, isStone ? STONE[0] : y < archTop + 2 ? SNOW[3] : STONE[1], 1);
      }
      // Snow cap railing along top of bridge
      pset(b, x, Math.round(archTop) - 1, SNOW[3], 1);
    }

    // Falling snow flakes drifting gently downward inside circular frame
    for (let k = 0; k < 14; k++) {
      const fx = 14 + ((k * 17 + Math.round(Math.sin(ph + k) * 3)) % 44);
      const fy = 12 + ((k * 11 + t) % 48);
      if (Math.hypot((fx - 36) / 26, (fy - 36) / 26) < 0.96) {
        pset(b, fx, fy, k % 3 === 0 ? SNOW[3] : SNOW[2], 1);
      }
    }

    // Re-clip strictly circular vignette rim so silhouette stays super clean
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        if (Math.hypot(x + 0.5 - 36, y + 0.5 - 36) > 28) {
          b.c[y * sz + x] = 0; b.g[y * sz + x] = 0;
        }
      }
    }
    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return snowy_village_bridge_16bit;
},
function(){
const wind_geyser_vent_16bit = (() => {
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

  const ROCK = [hex("#3e3a42"), hex("#635d66"), hex("#8c838b"), hex("#b5abb0")];
  const MOSS = [hex("#2f6331"), hex("#549940"), hex("#91d15e")];
  const WIND = [hex("#a9d6ed"), hex("#d8f1ff"), hex("#ffffff")];
  const LEAF = [hex("#4aa641"), hex("#87dc56")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;

    // Swirling white updraft vortex shooting upward out of the rocky vent!
    for (let s = 0; s < 3; s++) {
      const sp = (t / 36 + s * 0.33) % 1;
      for (let y = 44; y >= 10; y -= 1) {
        const h = (44 - y) / 34; // 0 at vent, 1 at top
        const w = 7 + h * 14;
        const ang = h * 10 - sp * Math.PI * 4 + s * 2.1;
        const px = 36 + Math.sin(ang) * w;
        if (Math.cos(ang) > -0.3) {
          const col = h < 0.25 ? WIND[2] : h < 0.65 ? WIND[1] : WIND[0];
          disc(b, px, y, h > 0.7 ? 1.2 : 1.7, col, 9);
        }
      }
    }

    // Small spinning green leaves tumbling up in the wind spiral
    for (let l = 0; l < 3; l++) {
      const lp = (t / 36 + l * 0.33) % 1;
      const ly = 42 - lp * 31;
      const lx = 36 + Math.sin(lp * Math.PI * 4 + l * 2) * (6 + lp * 11);
      ellipse(b, lx, ly, 2.8, 1.6, l % 2 ? LEAF[1] : LEAF[0], 9);
      pset(b, lx - 1, ly, hex("#d6ff9e"), 9);
    }

    // Rocky crater mound & thick mossy rim (front foreground)
    ellipse(b, 36, 51, 25, 11.5, (u, v) => cel(u, v * 0.9, ROCK), 1);
    // Dark vertical pit shaft
    ellipse(b, 36, 48, 14, 5.8, hex("#191b24"), 1);
    ellipse(b, 36, 49, 10, 3.6, hex("#0f121a"), 1);
    // White updraft base burst emerging directly from dark pit
    ellipse(b, 36, 48, 7 + Math.round(Math.sin(ph * 2) * 1.5), 2.8, WIND[2], 9);

    // Chunky mossy boulders ringing the vent opening
    const rocks = [[18,46,6],[24,54,5.5],[48,54,6],[54,46,5.5],[36,56,6]];
    for (const [rx, ry, rr] of rocks) {
      ellipse(b, rx, ry, rr, rr * 0.65, (u, v) => cel(u, v, ROCK), 2);
      ellipse(b, rx - 1, ry - rr * 0.3, rr * 0.75, rr * 0.35, MOSS[1], 2);
      pset(b, rx - 2, ry - rr * 0.4, MOSS[2], 2);
    }

    outline(b, (x, y, nc) => {
      if (nc === WIND[0] || nc === WIND[1] || nc === WIND[2]) return hex("#76aacc");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wind_geyser_vent_16bit;
},
function(){
const embroidered_folk_apron_16bit = (() => {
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

  const CLOTH = [hex("#9eb0c9"), hex("#d4dfed"), hex("#eef4fc"), hex("#ffffff")];
  const RED = [hex("#961c26"), hex("#d6323a"), hex("#f56e65")];
  const BLUE = [hex("#193e7a"), hex("#2e66b8"), hex("#6ca3eb")];
  const GOLD = hex("#f0ba3c");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;

    // Waist tie ribbon ends fluttering softly on sides
    qcurve(b, 19, 17, 11, 24 + sway * 0.6, 8 + sway, 38, 4.0, RED[1], 2, 20);
    qcurve(b, 19, 17, 11, 24 + sway * 0.6, 8 + sway, 38, 1.5, RED[2], 2, 18);
    qcurve(b, 53, 17, 61, 24 - sway * 0.4, 62 + sway, 39, 4.0, RED[1], 2, 20);
    qcurve(b, 53, 17, 61, 24 - sway * 0.4, 62 + sway, 39, 1.5, RED[2], 2, 18);

    // Flared crisp white waist apron skirt gently billowing in breeze
    for (let y = 16; y <= 60; y++) {
      const v = (y - 16) / 44; // 0 waist, 1 bottom hem
      const hw = 16 + v * 12;
      const sx = Math.sin(v * Math.PI * 0.9) * sway * 0.9;
      const waveY = v > 0.85 ? Math.sin((y + sx) * 0.5) * 1 : 0;
      const x0 = Math.round(36 + sx - hw);
      const x1 = Math.round(36 + sx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - (36 + sx)) / hw;
        // Soft vertical fabric pleats
        const pleat = Math.sin(u * Math.PI * 3.5);
        let col = pleat > 0.35 ? CLOTH[3] : pleat > -0.35 ? CLOTH[2] : CLOTH[1];
        if (y > 57) col = CLOTH[0];
        if (y === 60 + Math.round(waveY)) col = RED[1];
        pset(b, x, y, col, 1);
      }
    }

    // Crisp waistband with geometric stitch pattern
    rrect(b, 18, 12, 36, 7, 2, (u, v) => v < 0.4 ? CLOTH[3] : CLOTH[1], 3);
    for (let x = 20; x <= 51; x += 4) {
      pset(b, x, 14, RED[1], 3); pset(b, x + 2, 16, BLUE[1], 3);
    }

    // Front rounded folk pocket with tiny red flower
    const px = 36 + Math.round(sway * 0.35);
    rrect(b, px - 8, 25, 16, 13, 3, (u, v) => v < 0.25 ? CLOTH[3] : CLOTH[2], 4);
    line(b, px - 8, 25, px + 8, 25, BLUE[1], 1.5, 4);
    disc(b, px, 32, 2.2, RED[1], 4);
    pset(b, px, 32, GOLD, 4);
    pset(b, px - 3, 31, BLUE[1], 4);
    pset(b, px + 3, 31, BLUE[1], 4);

    // Rich red & cobalt geometric folk flower embroidery band along lower hem!
    const bx = 36 + Math.round(sway * 0.72);
    line(b, bx - 22, 43, bx + 22, 43, BLUE[1], 1.5, 1);
    line(b, bx - 24, 54, bx + 24, 54, BLUE[1], 1.5, 1);
    for (let i = -2; i <= 2; i++) {
      const fx = bx + i * 9;
      const fy = 48.5;
      if (Math.abs(i) % 2 === 0) {
        // Bold red folk rosette
        disc(b, fx, fy - 2.2, 1.4, RED[1], 1);
        disc(b, fx, fy + 2.2, 1.4, RED[1], 1);
        disc(b, fx - 2.2, fy, 1.4, RED[1], 1);
        disc(b, fx + 2.2, fy, 1.4, RED[1], 1);
        pset(b, fx, fy, GOLD, 1);
      } else {
        // Cobalt diamond star motif
        poly(b, [[fx, fy - 3], [fx + 3, fy], [fx, fy + 3], [fx - 3, fy]], BLUE[1], 1);
        pset(b, fx, fy, CLOTH[3], 1);
      }
    }

    // Little breeze glint beside bottom corner
    if (Math.abs(sway) > 1.8) star(b, 14, 48, 2, BLUE[2], CLOTH[3], 9);

    crease(b, CLOTH[0], 3, 1);
    crease(b, CLOTH[0], 4, 1);
    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return embroidered_folk_apron_16bit;
},
function(){
const sparkling_elderflower_16bit = (() => {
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

  const GLASS = [hex("#587e9e"), hex("#9ec6e0"), hex("#d8f0fc"), hex("#ffffff")];
  const SODA = [hex("#b88d2c"), hex("#ebd062"), hex("#fff09c"), hex("#fffbe0")];
  const WHITE = hex("#ffffff");
  const YEL = hex("#ffd438");
  const STEM = hex("#4ca64a");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;

    // Footed glass pedestal base
    ellipse(b, 36, 61, 13, 3.2, (u, v) => v < 0 ? GLASS[2] : GLASS[0], 1);
    rect(b, 33, 47, 6, 14, GLASS[1], 1);
    line(b, 34, 48, 34, 59, GLASS[3], 1, 1);

    // Tall curved clear glass goblet bowl
    const bowl = [[18,17],[54,17],[50,47],[22,47]];
    poly(b, bowl, (u, v) => u < 0.16 ? GLASS[2] : u > 0.84 ? GLASS[0] : GLASS[1], 2);

    // Pale golden sparkling elderflower soda liquid inside
    const topY = 25;
    for (let y = topY; y <= 46; y++) {
      const v = (y - 17) / 30;
      const hw = 16 - v * 3.5;
      for (let x = Math.round(36 - hw); x <= Math.round(36 + hw); x++) {
        const u = (x - (36 - hw)) / (hw * 2);
        const wave = Math.sin(u * Math.PI * 2 + ph) * 1.1;
        if (y >= topY + wave) {
          let col = v > 0.8 ? SODA[0] : u < 0.25 ? SODA[2] : u < 0.72 ? SODA[1] : SODA[0];
          if (y < topY + wave + 2) col = SODA[3];
          pset(b, x, y, col, 2);
        }
      }
    }

    // Crisp tiny silvery bubbles rising continuously!
    for (let k = 0; k < 10; k++) {
      const bp = ((t / 36) + k * 0.11) % 1;
      const bx = 26 + ((k * 7) % 20) + Math.sin(bp * Math.PI * 2 + k) * 1.6;
      const by = 45 - bp * 20;
      if (by > topY + 1) {
        pset(b, bx, by, WHITE, 2);
        if (k % 3 === 0) { pset(b, bx + 1, by, GLASS[2], 2); pset(b, bx, by + 1, GLASS[2], 2); }
      }
    }

    // Tiny delicate white 5-petal elderflower blossoms floating near rim!
    function flower(fx, fy) {
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2 - Math.PI / 2;
        disc(b, fx + Math.cos(a) * 2.4, fy + Math.sin(a) * 2.4, 1.5, WHITE, 3);
      }
      disc(b, fx, fy, 1.2, YEL, 3);
    }
    flower(29, 25 + Math.round(Math.sin(ph) * 0.8));
    flower(42, 23 + Math.round(Math.cos(ph) * 0.8));
    // Tiny green herb sprig peeking on rim
    ellipse(b, 47, 17, 4, 2, STEM, 3);

    // Glossy glass curved rim & vertical specular shine
    ellipse(b, 36, 17, 18.2, 3.6, (u, v) => v < 0 ? GLASS[3] : GLASS[1], 2);
    ellipse(b, 36, 17, 15.6, 2.2, SODA[3], 2);
    line(b, 22, 22, 24, 43, WHITE, 1.4, 2);
    line(b, 49, 22, 47, 42, GLASS[2], 1, 2);

    // Crisp sparkle fizz popping above glass
    if (t % 12 < 6) star(b, 35, 11, 2, SODA[3], WHITE, 9);
    if ((t + 6) % 12 < 6) star(b, 25, 13, 1.5, GLASS[3], WHITE, 9);

    outline(b, (x, y, nc) => {
      if (nc === WHITE && y < 15) return GLASS[1];
      return hex("#2d3e52");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sparkling_elderflower_16bit;
},
function(){
const wooden_rolling_duck_16bit = (() => {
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

  const YEL = [hex("#a66814"), hex("#e3a622"), hex("#ffd449"), hex("#fff2a3")];
  const RED = [hex("#821a20"), hex("#cf302f"), hex("#f55d4c")];
  const WOOD = [hex("#5c351c"), hex("#965b31"), hex("#cb874e")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const ph = t / 24 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const flap = Math.round(Math.sin(ph * 2) * 2);

    // Diagonal wooden push-stick handle extending upper-left
    line(b, 10, 12, 31, 41 + bob, WOOD[2], 4.2, 1);
    line(b, 10, 13, 31, 42 + bob, WOOD[1], 1.5, 1);
    disc(b, 10, 12, 4.0, (u, v) => cel(u, v, RED.concat(hex("#ff9b8c"))), 2);

    // Back spinning red rubber paddle foot
    const a1 = ph;
    const fx1 = 36 + Math.cos(a1) * 11, fy1 = 56 + Math.sin(a1) * 5;
    ellipse(b, fx1, fy1, 5.5, 2.8, RED[0], 3);

    // Plump painted yellow wooden duck body facing right
    ellipse(b, 35, 42 + bob, 16, 11.5, (u, v) => cel(u * 0.9, v * 0.9, YEL), 4);
    // Cute upturned tail
    poly(b, [[19,38+bob],[14,31+bob],[26,35+bob]], YEL[2], 4);
    // Flapping wing oval
    ellipse(b, 34, 41 + bob - flap * 0.5, 8.5, 5.2, (u, v) => v < -0.2 ? YEL[3] : YEL[1], 5);

    // Round duck head & bright orange-red bill
    disc(b, 47, 29 + bob, 9.2, (u, v) => cel(u, v, YEL), 6);
    ellipse(b, 57, 30 + bob, 5.8, 3.3, (u, v) => v < 0 ? RED[2] : RED[1], 6);
    line(b, 53, 31 + bob, 61, 31 + bob, RED[0], 1, 6);
    // Happy big eye
    disc(b, 49, 27 + bob, 2.0, K, 6);
    pset(b, 48, 26 + bob, hex("#ffffff"), 6);
    ellipse(b, 45, 31 + bob, 2, 1.1, hex("#ff9e78"), 6);

    // Round wooden wheel hub below duck body
    disc(b, 36, 53, 7.6, (u, v) => cel(u, v, WOOD.concat(hex("#f0be82"))), 7);
    disc(b, 36, 53, 2.5, hex("#3c2214"), 7);
    // Spinning wooden wheel spoke dot
    disc(b, 36 + Math.cos(ph) * 4.5, 53 + Math.sin(ph) * 4.5, 1.2, WOOD[0], 7);

    // Front spinning red rubber paddle foot (opposite phase!)
    const a2 = ph + Math.PI;
    const fx2 = 36 + Math.cos(a2) * 11, fy2 = 56 + Math.sin(a2) * 5;
    ellipse(b, fx2, fy2, 6.2, 3.1, (u, v) => v < 0 ? RED[2] : RED[1], 8);

    crease(b, YEL[0], 5, 4);
    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_rolling_duck_16bit;
},
function(){
const curling_house_target_16bit = (() => {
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

  const ICE = [hex("#9ec1db"), hex("#d1e7f7"), hex("#eef8ff"), hex("#ffffff")];
  const BLUE = [hex("#164a8a"), hex("#2675cc"), hex("#5ca6f2")];
  const RED = [hex("#8c1b23"), hex("#d43235"), hex("#f76a5e")];
  const STONE = [hex("#3d424f"), hex("#6c7382"), hex("#a2aab8"), hex("#d8e0eb")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const cx = 40, cy = 43;
    let slide = 1;
    if (t < 20) {
      const p = t / 20;
      slide = 1 - (1 - p) * (1 - p) * (1 - p);
    }
    const sx = 17 + slide * 23;
    const sy = 27 + slide * 13;

    ellipse(b, cx, cy + 3, 25, 15.5, BLUE[0], 1);
    ellipse(b, cx, cy, 25, 15, (u, v) => cel(u * 0.4, v * 0.4, BLUE), 1);
    ellipse(b, cx, cy, 18.5, 11.2, ICE[2], 1);
    ellipse(b, cx, cy, 12.5, 7.6, RED[1], 1);
    ellipse(b, cx, cy, 6.2, 3.8, ICE[3], 1);
    line(b, cx - 24, cy, cx + 24, cy, hex("#7d9cb8"), 1, 1);
    line(b, cx, cy - 15, cx, cy + 15, hex("#7d9cb8"), 1, 1);

    if (t < 19) {
      line(b, sx - 10, sy - 5, sx - 3, sy - 1, ICE[3], 2, 9);
      line(b, sx - 8, sy, sx - 3, sy + 2, ICE[2], 1, 9);
    }

    ellipse(b, sx, sy + 5, 10.6, 4.9, STONE[0], 2);
    ellipse(b, sx, sy + 2, 10.6, 5.4, (u, v) => v < -0.1 ? STONE[2] : STONE[1], 2);
    ellipse(b, sx, sy - 1, 10.0, 4.9, (u, v) => cel(u * 0.9, v * 0.9, STONE), 2);
    for (let a = 0; a <= Math.PI; a += 0.08) {
      pset(b, sx + Math.cos(a) * 10.4, sy + 2 + Math.sin(a) * 4.9, STONE[0], 2);
    }
    ellipse(b, sx, sy - 2, 4.8, 2.3, RED[1], 3);
    qcurve(b, sx - 3, sy - 2, sx - 2, sy - 9, sx + 5, sy - 7, 3.0, RED[1], 3, 18);
    qcurve(b, sx - 2, sy - 3, sx - 1, sy - 9, sx + 4, sy - 8, 1.2, RED[2], 3, 16);

    // Target bullseye sparkle flash when stone clicks into button!
    if (t >= 20 && t < 32) {
      star(b, sx + 9, sy - 7, 2.5, ICE[3], hex("#ffffff"), 9);
      star(b, 48, 39, 2, hex("#ffd659"), hex("#ffffff"), 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return curling_house_target_16bit;
}
]);

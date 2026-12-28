window.pixelBatch("6521-16bit",[
function(){
const wooden_marble_solitaire_16bit = (() => {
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

  const WOOD = [hex("#59321b"), hex("#965b31"), hex("#cf8f52"), hex("#f5c782")];
  const BLUE = [hex("#164a8a"), hex("#2e7ee0"), hex("#80d0ff"), hex("#ffffff")];
  const RED = [hex("#821a20"), hex("#e03838"), hex("#ff9685")];
  const GRN = [hex("#1f6934"), hex("#47b554"), hex("#a2f29b")];
  const YEL = [hex("#b57913"), hex("#f0b526"), hex("#ffe666")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const p = t < 20 ? t / 20 : 1;
    const hopX = 24 + p * 24;
    const hopY = 39 - Math.sin(p * Math.PI) * 18;

    // Thick circular wooden solitaire board!
    ellipse(b, 36, 46, 26, 15, WOOD[0], 1);
    ellipse(b, 36, 42, 26, 14.5, (u, v) => cel(u * 0.6, v * 0.6, WOOD), 1);

    // Recessed dimple holes across wooden board
    const holes = [[24,39],[36,39],[48,39],[36,32],[36,46],[27,46],[45,46],[27,32],[45,32]];
    for (const [hx, hy] of holes) {
      ellipse(b, hx, hy, 4.0, 2.4, WOOD[0], 1);
    }

    // Colorful resting glass marbles seated in holes!
    const marbles = [
      [36,39,RED],[36,32,GRN],[36,46,YEL],[27,46,GRN],[45,46,RED],[27,32,YEL],[45,32,RED]
    ];
    for (const [mx, my, ramp] of marbles) {
      disc(b, mx, my - 2, 4.4, (u, v) => cel(u, v, ramp.concat(hex("#ffffff"))), 2);
      pset(b, mx - 1.5, my - 3.5, hex("#ffffff"), 2);
    }

    // Jumping blue hero marble arcing smoothly over center red marble!
    disc(b, hopX, hopY - 2, 4.9, (u, v) => cel(u, v, BLUE), 3);
    pset(b, hopX - 1.5, hopY - 3.5, BLUE[3], 3);
    if (t >= 19 && t < 28) star(b, 48, 30, 2.5, BLUE[2], BLUE[3], 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_marble_solitaire_16bit;
},
function(){
const vintage_ink_blotter_16bit = (() => {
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

  const WOOD = [hex("#4d2a16"), hex("#824c28"), hex("#b5733e"), hex("#e3a668")];
  const PAPER = [hex("#c9bfa8"), hex("#f0ead8"), hex("#ffffff")];
  const INK = hex("#26386e");
  const BRASS = [hex("#b07824"), hex("#f0be46")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.24;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (lx, ly) => [36 + lx * ca - ly * sa, 48 + lx * sa + ly * ca];

    // Curved rocking cradle blotter paper underside!
    for (let lx = -22; lx <= 22; lx++) {
      const yBot = -Math.pow(lx / 22, 2) * 10 + 1;
      for (let ly = Math.round(yBot - 5); ly <= Math.round(yBot); ly++) {
        const p = rot(lx, ly);
        // Subtle blue ink smudges absorbed onto blotter pad!
        const smudged = Math.hypot(lx + 4, ly + 1) < 5.5 || Math.hypot(lx - 9, ly + 2) < 3.5;
        pset(b, p[0], p[1], smudged ? INK : ly > yBot - 2 ? PAPER[2] : PAPER[1], 1);
      }
    }

    // Thick arched wooden rocking body!
    for (let lx = -23; lx <= 23; lx++) {
      const arch = -10 - (1 - Math.pow(lx / 23, 2)) * 9;
      const base = -Math.pow(lx / 23, 2) * 10 - 3;
      for (let ly = Math.round(arch); ly <= Math.round(base); ly++) {
        const p = rot(lx, ly);
        pset(b, p[0], p[1], ly < arch + 3 ? WOOD[3] : lx < 0 ? WOOD[2] : WOOD[1], 2);
      }
    }
    // Turned brass & wooden handle knob perched on top of arch!
    const h0 = rot(0, -18), h1 = rot(0, -29);
    line(b, h0[0], h0[1], h1[0], h1[1], BRASS[0], 4.5, 3);
    disc(b, h1[0], h1[1], 6.5, (u, v) => cel(u, v, WOOD), 3);
    disc(b, h0[0], h0[1] - 1, 4.2, BRASS[1], 3);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return vintage_ink_blotter_16bit;
},
function(){
const sliding_wood_tea_tray_16bit = (() => {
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

  const WOOD = [hex("#2e160d"), hex("#542b18"), hex("#874a28"), hex("#bd7341")];
  const GOLD = hex("#f0be59");
  const WHITE = hex("#ffffff");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const tilt = Math.round(Math.sin(ph) * 1.4);
    const sheenX = 14 + (t / 48) * 44;

    // Angled 3/4 lacquer dark-wood Japanese serving tray with raised handles!
    const outer = [[10,36+tilt],[24,22+tilt],[62,22+tilt],[48,36+tilt]];
    // Side rim walls
    poly(b, [[10,36+tilt],[48,36+tilt],[48,49+tilt],[10,49+tilt]], (u, v) => v > 0.7 ? WOOD[0] : WOOD[1], 1);
    poly(b, [[48,36+tilt],[62,22+tilt],[62,35+tilt],[48,49+tilt]], WOOD[0], 1);
    // Flat lacquered top tray deck with decorative lattice kumiko pattern!
    poly(b, outer, (u, v, px, py) => {
      const sheen = Math.abs(px - sheenX + (py - 30) * 0.4) < 3.0;
      if (sheen) return WOOD[3];
      const gx = (Math.round(px) % 7 === 0);
      const gy = (Math.round(py) % 5 === 0);
      return (gx || gy) ? WOOD[2] : WOOD[1];
    }, 2);
    // Raised front/side curved lacquer rims with slot handles
    line(b, 12, 36 + tilt, 48, 36 + tilt, WOOD[3], 2.0, 2);
    rect(b, 20, 41 + tilt, 18, 3, hex("#1a0c08"), 1); // grip cutout slot!
    // Subtle gold lacquer corner pins
    pset(b, 14, 34 + tilt, GOLD, 2);
    pset(b, 46, 34 + tilt, GOLD, 2);
    pset(b, 57, 24 + tilt, GOLD, 2);

    if (t % 24 < 6) star(b, 35, 29 + tilt, 2, hex("#ffdc8a"), WHITE, 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sliding_wood_tea_tray_16bit;
},
function(){
const bimetallic_strip_coil_16bit = (() => {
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

  const SILVER = [hex("#4d5973"), hex("#8c9bb3"), hex("#d8e4f5"), hex("#ffffff")];
  const COPPER = [hex("#7a3216"), hex("#bd5d28"), hex("#f0944d"), hex("#ffcf9e")];
  const RED = hex("#db3232");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph);

    // Clear circular thermometer back rim plate
    disc(b, 36, 36, 24.5, SILVER[1], 1);
    disc(b, 36, 36, 21.5, hex("#eef5fc"), 1);

    // Twin-bonded silver & copper spiral coil tightening and expanding with heat!
    const turns = 2.6 + heat * 0.45;
    for (let k = 0; k <= 220; k++) {
      const v = k / 220;
      const a = v * Math.PI * 2 * turns;
      const r = 3 + v * (15.5 - heat * 2.2);
      const xO = 36 + Math.cos(a) * (r + 1.3);
      const yO = 36 + Math.sin(a) * (r + 1.3);
      const xI = 36 + Math.cos(a) * (r - 1.3);
      const yI = 36 + Math.sin(a) * (r - 1.3);
      disc(b, xO, yO, 1.8, COPPER[2], 2);
      disc(b, xI, yI, 1.8, SILVER[2], 2);
    }
    // Center pivot post & attached red indicator needle swinging with coil!
    const tipAng = turns * Math.PI * 2;
    const tx = 36 + Math.cos(tipAng) * 19;
    const ty = 36 + Math.sin(tipAng) * 19;
    line(b, 36, 36, tx, ty, RED, 2.0, 3);
    disc(b, 36, 36, 3.4, (u, v) => cel(u, v, COPPER), 3);

    // Subtle heat/cool indicator sparkles
    star(b, 55, 19, heat > 0.5 ? 2.5 : 1.5, heat > 0.5 ? COPPER[3] : SILVER[3], hex("#ffffff"), 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bimetallic_strip_coil_16bit;
},
function(){
const pocket_metronome_clip_16bit = (() => {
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

  const CASE = [hex("#1f202c"), hex("#383c52"), hex("#5e6582"), hex("#8e98b5")];
  const SCREEN = [hex("#122436"), hex("#224869")];
  const BLUE = [hex("#2da8eb"), hex("#7ee0ff")];
  const RED = [hex("#eb3838"), hex("#ff9e9e")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    // Pendulum sweep from left to right and back (beat flashes RED dot at both ends!)
    const pos = t < 12 ? (t / 12) : (1 - (t - 12) / 12);
    const atEnd = (t <= 2 || t >= 22 || (t >= 11 && t <= 13));

    // Sturdy rear spring clip jaw behind case!
    rrect(b, 26, 11, 20, 12, 3, CASE[1], 1);
    rect(b, 29, 14, 14, 3, CASE[3], 1);

    // Sleek compact matte-black pocket digital metronome body
    rrect(b, 16, 19, 40, 40, 7, (u, v) => cel(u - 0.5, v - 0.5, CASE), 2);
    // Crisp dark-navy digital LCD readout bar
    rrect(b, 21, 24, 30, 16, 3, SCREEN[0], 2);
    rect(b, 22, 38, 28, 1, SCREEN[1], 2);
    // Sliding glowing blue digital tempo beat bar!
    const bx = 24 + Math.round(pos * 22);
    rect(b, bx, 26, 3, 12, BLUE[1], 2);
    rect(b, bx + 1, 26, 1, 12, hex("#ffffff"), 2);

    // Small tactile round control buttons below screen
    disc(b, 26, 48, 3.2, CASE[3], 2);
    disc(b, 36, 48, 3.8, CASE[0], 2);
    disc(b, 46, 48, 3.2, CASE[3], 2);

    // Red LED beat indicator blinking crisply on exact downbeat ends!
    disc(b, 36, 55, 2.2, atEnd ? RED[1] : hex("#591c1c"), 2);
    if (atEnd) star(b, 36, 14, 2.5, RED[0], RED[1], 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return pocket_metronome_clip_16bit;
},
function(){
const harbor_tide_gauge_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1f1c2e",W:"#f8f6ee",L:"#d5d8d0",S:"#9da6ad",D:"#586375",N:"#28344c",R:"#e64539",r:"#ff7b6b",d:"#a1262c",M:"#9b673c",m:"#c48a54",h:"#613d22",B:"#236aa8",b:"#3f9ee0",c:"#7fd4ff",C:"#d9f5ff",G:"#4d8a4b",g:"#72b562"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const wave = Math.sin(t * Math.PI / 12);
      const wl = Math.round(48 + wave * 3);
      // Wooden post shadow & back base
      rect("h", 26, 56, 16, 4);
      // Main striped tide pillar (x: 27..41, y: 12..56)
      for (let y = 14; y <= 55; y++) {
        const band = Math.floor((y - 14) / 6) % 2;
        for (let x = 27; x <= 40; x++) {
          const u = x - 27;
          let col;
          if (band === 0) col = u < 3 ? "W" : u < 10 ? "L" : "S";
          else col = u < 3 ? "D" : u < 11 ? "N" : "K";
          // Side black tick marks
          if (u >= 1 && u <= 4 && (y - 14) % 3 === 0) col = band === 0 ? "N" : "L";
          if (u === 0 && band === 0) col = "W";
          dot(col, x, y);
        }
      }
      // Subtle moss near lower post
      for (let x = 27; x <= 39; x++) {
        if (h2(x, 7) > 0.52) dot(x < 33 ? "g" : "G", x, wl - 1);
      }
      // Wooden cap and mounting iron bands
      poly("m", [[24,14],[34,8],[43,14]]);
      poly("M", [[34,8],[43,14],[34,14]]);
      rect("m", 24, 13, 19, 3);
      rect("M", 34, 13, 9, 3);
      rect("h", 25, 16, 17, 1);
      dot("W", 29, 12); dot("W", 30, 11); dot("W", 31, 10);
      // Rope collar
      rect("M", 26, 19, 16, 2);
      rect("m", 26, 19, 8, 1);
      rect("h", 37, 20, 4, 1);
      // Brass rail bar for float indicator
      rect("D", 41, 18, 2, 34);
      rect("S", 41, 18, 1, 34);
      // Red float marker tracking water smoothly
      const fy = wl - 4;
      oval("d", 44, fy + 1, 6, 4);
      oval("R", 43, fy, 6, 4);
      oval("r", 41, fy - 1, 3, 2);
      dot("W", 40, fy - 2);
      // Pointer arrow toward scale ticks
      poly("R", [[34, fy], [39, fy - 3], [39, fy + 3]]);
      line("W", 35, fy, 38, fy - 2);
      // Iron bottom anchor ring
      rect("D", 25, 51, 17, 2);
      // Harbor water waves lapping around pillar
      for (let x = 10; x <= 57; x++) {
        const w1 = Math.sin((x - 10) * 0.28 + t * Math.PI / 12) * 2.2;
        const w2 = Math.cos((x - 10) * 0.42 - t * Math.PI / 6) * 1.1;
        const sy = Math.round(wl + w1 + w2);
        const edge = Math.abs(x - 33.5) / 24;
        const bot = Math.round(57 - edge * edge * 5);
        for (let y = sy; y <= bot; y++) {
          let c = y === sy ? "C" : y === sy + 1 ? "c" : y < sy + 4 ? "b" : "B";
          if (y === bot) c = "N";
          else if (y > bot - 2) c = "B";
          if (x > 26 && x < 41 && y < sy + 3 && Math.abs(w1) > 1.2) c = y === sy ? "W" : "C";
          dot(c, x, y);
        }
      }
      // Small splashing water droplets on wave crests
      const sp = (t % 12);
      if (sp < 6) {
        dot("C", 23 - sp, wl - 4 - (sp < 3 ? sp : 6 - sp));
        dot("W", 48 + sp, wl - 5 - (sp < 3 ? sp : 6 - sp));
      }
      if (t >= 8 && t < 15) {
        dot("C", 18, wl - 6 - ((t - 8) % 3));
        dot("W", 25, wl - 5 - (t % 2));
      }
    
    flush("K");
    return canvas;
  };
})();
return harbor_tide_gauge_16bit;
},
function(){
const moonlit_windy_meadow_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#14172b",S0:"#1b2242",S1:"#24315c",S2:"#314578",S3:"#486194",M0:"#b7c4d9",M1:"#dce5f2",M2:"#f6f9ff",MC:"#92a1bd",H0:"#1d3336",H1:"#2b4c4a",H2:"#426e64",H3:"#6ca088",H4:"#a3ccb0",G:"#dff5d5",W:"#ffffff",B:"#f6f2c2",F:"#2a233d"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
      function inCard(x, y) {
        const dx = Math.max(0, Math.abs(x - 35.5) - 21);
        const dy = Math.max(0, Math.abs(y - 35.5) - 21);
        return dx * dx + dy * dy <= 49;
      }
    
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 36;
      const ph = t * Math.PI / 18;
      // Night sky rounded scenic vignette
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 7) / 57;
          let c = v < 0.28 ? "S0" : v < 0.52 ? "S1" : v < 0.72 ? "S2" : "S3";
          if (bayer[y & 3][x & 3] < 4 && v > 0.22 && v < 0.34) c = "S1";
          if (bayer[y & 3][x & 3] < 4 && v > 0.46 && v < 0.58) c = "S2";
          dot(c, x, y);
        }
      }
      // Subtle stars twinkling
      const stars = [[14,15],[22,12],[54,14],[58,24],[12,26],[28,22],[52,29]];
      stars.forEach(([sx, sy], i) => {
        const tw = ((t + i * 5) % 18) < 9;
        dot(tw ? "W" : "M0", sx, sy);
        if (tw && i % 2 === 0) { dot("M1", sx - 1, sy); dot("M1", sx + 1, sy); }
      });
      // Large silver full moon halo & craters
      for (let y = 10; y <= 38; y++) {
        for (let x = 28; x <= 56; x++) {
          const d = Math.hypot(x - 42, y - 24);
          if (d < 13 && d >= 10 && bayer[y & 3][x & 3] < 6) dot("S3", x, y);
          else if (d < 10) {
            let c = d < 6.5 ? "M2" : "M1";
            if (x - 42 > 4 || y - 24 > 5) c = "M0";
            if (Math.hypot(x - 39, y - 21) < 2.2 || Math.hypot(x - 45, y - 26) < 2.0) c = "MC";
            if (Math.hypot(x - 44, y - 19) < 1.2) c = "M0";
            dot(c, x, y);
          }
        }
      }
      // Distant rolling hill silhouette
      for (let x = 7; x <= 64; x++) {
        const hy = Math.round(41 - Math.sin((x - 8) * 0.1) * 4 - Math.cos(x * 0.06) * 2);
        for (let y = hy; y <= 64; y++) {
          if (!inCard(x, y)) continue;
          dot(y < hy + 2 ? "H2" : y < hy + 6 ? "H1" : "H0", x, y);
        }
      }
      // Mid grass ridge swaying gently
      for (let x = 7; x <= 64; x++) {
        const ry = Math.round(49 - Math.cos((x - 16) * 0.11) * 3);
        for (let y = ry; y <= 64; y++) {
          if (!inCard(x, y)) continue;
          dot(y < ry + 2 ? "H3" : y < ry + 6 ? "H2" : "H1", x, y);
        }
      }
      // Tall waving silver-green grass blades
      for (let i = 0; i < 24; i++) {
        const bx = 9 + i * 2.3;
        const base = 60 - (i % 3) * 3;
        const h = 11 + (i % 4) * 3;
        const gust = Math.sin(ph - bx * 0.13) * 4.5 + 1.5;
        for (let s = 0; s <= h; s++) {
          const p = s / h;
          const gx = bx + gust * p * p;
          const gy = base - s;
          if (!inCard(gx, gy)) continue;
          const c = p > 0.78 ? "H4" : p > 0.45 ? "H3" : p > 0.2 ? "H2" : "H1";
          dot(c, gx, gy);
        }
      }
      // Foreground silver grass sheen tips
      for (let i = 0; i < 12; i++) {
        const bx = 11 + i * 4.5;
        const gust = Math.sin(ph - bx * 0.15) * 5;
        const tx = Math.round(bx + gust), ty = Math.round(47 + (i % 2) * 3);
        if (inCard(tx, ty)) dot("G", tx, ty);
      }
      // Floating white fireflies dancing across meadow
      for (let i = 0; i < 5; i++) {
        const ang = ph + i * 1.3;
        const fx = 16 + i * 10 + Math.sin(ang * 2) * 4;
        const fy = 33 + (i % 2) * 6 + Math.cos(ang) * 5;
        if (!inCard(fx, fy)) continue;
        const bright = Math.sin(ph * 2 + i * 1.7) > 0;
        if (bright) {
          dot("M1", fx - 1, fy); dot("M1", fx + 1, fy);
          dot("M1", fx, fy - 1); dot("M1", fx, fy + 1);
          dot("W", fx, fy);
        } else dot("B", fx, fy);
      }
      // Crisp frame inner highlight on rounded vignette
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
            dot(y < 30 ? "M0" : "F", x, y);
          }
        }
      }
    
    flush("K");
    return canvas;
  };
})();
return moonlit_windy_meadow_16bit;
},
function(){
const amber_resin_platform_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#241822",R0:"#3e343d",R1:"#594a4f",R2:"#7b6968",R3:"#a28d81",A0:"#7a3014",A1:"#b84c14",A2:"#e67e19",A3:"#ffae2b",A4:"#ffd966",A5:"#fff5bd",W:"#ffffff",M:"#4f7a3e",m:"#76a853"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
      // Craggy dark rock underside platform
      poly("R0", [[12,35],[18,52],[29,57],[44,55],[54,48],[57,34],[48,29],[20,29]]);
      poly("R1", [[13,34],[22,49],[35,51],[50,44],[55,34],[45,29],[19,29]]);
      poly("R2", [[15,34],[23,41],[37,43],[52,37],[54,32],[19,30]]);
      // Rock facet lines & bevel cracks
      line("R0", 23, 41, 20, 52);
      line("R0", 38, 42, 42, 54);
      line("R3", 17, 33, 28, 33);
      line("R3", 46, 33, 53, 33);
      // Tiny moss tufts clinging to rock sides
      oval("M", 15, 34, 4, 2); dot("m", 14, 33); dot("m", 16, 33);
      oval("M", 53, 35, 3, 2); dot("m", 52, 34);
      // Golden translucent amber resin dome & dripping lobes
      poly("A1", [[12,27],[19,17],[35,13],[50,18],[56,28],[53,36],[44,39],[32,41],[20,38],[12,33]]);
      // Main rounded amber plateau top
      oval("A2", 34, 26, 22, 11);
      oval("A3", 33, 23, 19, 8);
      oval("A4", 29, 20, 12, 4);
      // Thick golden dripping amber lobes hanging over front rock face
      oval("A1", 21, 37, 4, 6); oval("A2", 20, 36, 3, 4); dot("A4", 19, 34);
      oval("A1", 33, 40, 5, 7); oval("A2", 32, 39, 4, 5); dot("A4", 31, 36);
      oval("A1", 46, 36, 4, 5); oval("A2", 45, 35, 3, 4); dot("A3", 44, 33);
      // Subtle translucent internal shading
      for (let y = 16; y <= 39; y++) {
        for (let x = 14; x <= 53; x++) {
          if (y > 32 && Math.hypot(x - 33, y - 30) < 16 && bayer[y & 3][x & 3] < 5) {
            if (grid[y * S + x] === "A2") dot("A1", x, y);
          }
        }
      }
      // Upper glossy specular streak
      line("A5", 20, 19, 34, 16, 2);
      line("W", 22, 18, 29, 17);
      dot("W", 41, 18); dot("A5", 42, 18);
      // Trapped warm glowing light specks pulsing inside amber
      const specks = [[24,25,0],[35,28,0.4],[44,24,0.8],[29,31,0.2],[40,32,0.6]];
      specks.forEach(([sx, sy, off], idx) => {
        const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 12 + off * Math.PI * 2);
        const by = sy + Math.round(Math.sin(t * Math.PI / 12 + idx) * 1);
        if (g > 0.65) {
          dot("A4", sx - 1, by); dot("A4", sx + 1, by);
          dot("A4", sx, by - 1); dot("A4", sx, by + 1);
          dot("W", sx, by);
        } else if (g > 0.3) {
          dot("A5", sx, by);
        } else dot("A3", sx, by);
      });
      // Outer gleam twinkle on top surface
      if (pulse > 0.72) {
        dot("A5", 48, 21); dot("W", 49, 21); dot("A5", 50, 21);
        dot("A5", 49, 20); dot("A5", 49, 22);
      }
    
    flush("K");
    return canvas;
  };
})();
return amber_resin_platform_16bit;
},
function(){
const pleated_sailor_beret_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d2033",W:"#ffffff",C:"#e9eff7",S:"#b7c6db",D:"#7c8fad",N0:"#1a2a54",N1:"#28417c",N2:"#4163ab",N3:"#6a8fd6",G:"#ffd15c",g:"#c48a28",R:"#d94b4b"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      // Back fluttering navy ribbons swaying in sea breeze
      for (let r = 0; r < 2; r++) {
        const baseX = r === 0 ? 45 : 49;
        const baseY = r === 0 ? 34 : 33;
        const len = r === 0 ? 22 : 19;
        for (let s = 0; s < len; s++) {
          const p = s / len;
          const rx = baseX + p * (r === 0 ? 7 : 10) + Math.sin(ph - p * 3.8 + r * 0.9) * (2.6 * p);
          const ry = baseY + s * 0.92;
          const w = p > 0.85 ? 2 : 3;
          for (let dx = -1; dx <= w - 2; dx++) {
            const c = dx === -1 ? "N2" : dx === 1 ? "N0" : "N1";
            dot(c, rx + dx, ry);
          }
          // Gold stripe near ribbon swallow-tail end
          if (s === len - 4) { dot("G", rx - 1, ry); dot("G", rx, ry); }
        }
      }
      // White puffy sailor beret dome tilted slightly left
      const tilt = Math.round(Math.sin(ph) * 0.6);
      oval("S", 30, 29 + tilt, 21, 14);
      oval("C", 29, 27 + tilt, 21, 13);
      oval("W", 27, 24 + tilt, 17, 10);
      // Soft radial pleats across beret top
      const pleats = [
        [27, 15, 13, 27], [27, 15, 21, 33], [27, 15, 31, 35],
        [27, 15, 41, 31], [27, 15, 47, 23]
      ];
      for (const [x0, y0, x1, y1] of pleats) {
        line("S", x0, y0 + tilt, x1, y1 + tilt);
        line("W", x0 - 1, y0 + tilt, x1 - 1, y1 - 1 + tilt);
      }
      // Top white pom-button on crown
      oval("S", 27, 15 + tilt, 3, 2);
      oval("W", 27, 14 + tilt, 2, 1.5);
      // Navy headband brim curving below dome
      for (let x = 14; x <= 48; x++) {
        const u = (x - 31) / 17;
        if (Math.abs(u) > 1) continue;
        const top = Math.round(35 + tilt + u * u * 3);
        const bot = top + 7;
        for (let y = top; y <= bot; y++) {
          let c = y === top ? "N3" : y === top + 1 ? "N2" : y < bot - 1 ? "N1" : "N0";
          if (y === top + 3 && x % 2 === 0) c = u < 0 ? "W" : "C";
          dot(c, x, y);
        }
      }
      // Side knot bow where ribbons attach
      oval("N0", 46, 35, 5, 4);
      oval("N2", 45, 34, 4, 3);
      dot("N3", 44, 33);
      // Small gold anchor emblem on front band
      rect("G", 23, 37 + tilt, 2, 4);
      dot("G", 22, 39 + tilt); dot("G", 25, 39 + tilt);
      dot("g", 23, 41 + tilt); dot("W", 23, 37 + tilt);
      // Soft breeze streak lines
      const wx = 53 + (t % 6);
      if (t % 12 < 6) { line("C", wx, 42, wx + 4, 42); line("C", wx + 1, 47, wx + 5, 47); }
    
    flush("K");
    return canvas;
  };
})();
return pleated_sailor_beret_16bit;
},
function(){
const spiced_chai_glass_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#241824",G0:"#6d8199",G1:"#a9c0d6",G2:"#d9ebfa",W:"#ffffff",T0:"#7a472a",T1:"#a6673d",T2:"#cf8d56",T3:"#e8b57d",F:"#f7e0be",C0:"#5e2d18",C1:"#914925",C2:"#bd6838",S0:"#4a1f16",S1:"#7a3320",S2:"#ad5231",U:"#f5f2eb",u:"#d6dde8"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 36;
      const ph = t * Math.PI / 18;
      // Rising soft white aromatic steam curls above glass
      for (let i = 0; i < 3; i++) {
        const bx = 25 + i * 8;
        const drift = (t + i * 12) % 36;
        const p = drift / 36;
        const y0 = 26 - p * 17;
        for (let s = 0; s < 8; s++) {
          const sx = bx + Math.sin(ph + i * 2.1 + s * 0.6) * 2.6;
          const sy = y0 + s;
          if (sy < 7 || sy > 26) continue;
          dot(s < 4 ? "W" : "U", sx, sy);
          if (s >= 2 && s <= 5 && p < 0.7) dot("u", sx + 1, sy);
        }
      }
      // Glass handle loop on right side
      for (let a = -1.3; a <= 1.3; a += 0.12) {
        const hx = 47 + Math.cos(a) * 8;
        const hy = 41 + Math.sin(a) * 9;
        oval("G1", hx, hy, 2.2, 2.2);
        dot("G2", hx - 1, hy - 1);
      }
      oval("G0", 47, 41, 4, 5);
      // Clear inner cutout inside handle loop
      for (let y = 35; y <= 47; y++) {
        for (let x = 46; x <= 53; x++) {
          if (Math.hypot((x - 47.5) / 5, (y - 41) / 5.5) < 0.9) grid[y * S + x] = "";
        }
      }
      // Slim tall glass foot & pedestal base
      oval("G0", 34, 60, 12, 3);
      oval("G2", 34, 59, 11, 2.5);
      rect("G1", 31, 53, 6, 6);
      rect("W", 31, 54, 2, 4);
      // Glass silhouette body (tapered slim chai glass)
      for (let y = 26; y <= 55; y++) {
        const q = (y - 26) / 29;
        const half = Math.round(14 - q * 3);
        for (let x = 34 - half; x <= 34 + half; x++) {
          const u = (x - 34) / half;
          if (y >= 31) {
            // Warm milky spiced chai liquid
            const d = (y - 31) / 24;
            let c = u < -0.45 ? "T3" : u < 0.25 ? "T2" : u < 0.68 ? "T1" : "T0";
            if (d > 0.78) c = "T0";
            else if (d < 0.16 && u < 0.4) c = "F";
            else if (Math.abs(u) > 0.85) c = u < 0 ? "G2" : "G0";
            dot(c, x, y);
          } else {
            dot(Math.abs(u) > 0.8 ? "G1" : u < -0.2 ? "G2" : "G0", x, y);
          }
        }
      }
      // Cinnamon stick angled out right rim
      for (let s = 0; s <= 14; s++) {
        const cx = 40 + s * 0.55;
        const cy = 32 - s * 0.82;
        oval("C0", cx, cy, 2, 2);
        dot("C2", cx - 1, cy - 1);
        dot("C1", cx, cy);
      }
      dot("C0", 48, 21); dot("C2", 47, 20);
      // Surface foam ellipse with gently bobbing star anise
      const bob = Math.sin(ph) * 0.9;
      oval("F", 34, 31 + bob * 0.4, 12, 3.5);
      oval("T3", 34, 31.5 + bob * 0.4, 10, 2.2);
      // Star anise floating left-center
      const ax = 30, ay = Math.round(31 + bob * 0.5);
      for (let k = 0; k < 6; k++) {
        const ang = k * Math.PI / 3 + Math.sin(ph) * 0.15;
        line("S0", ax, ay, ax + Math.cos(ang) * 4, ay + Math.sin(ang) * 2);
        dot("S2", ax + Math.cos(ang) * 2.5, ay + Math.sin(ang) * 1.2);
      }
      dot("S1", ax, ay);
      // Curved rim lip & specular vertical shine on glass
      for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        const rx = 34 + Math.cos(a) * 14.5;
        const ry = 26 + Math.sin(a) * 3.5;
        dot(Math.sin(a) >= 0 ? "W" : "G1", rx, ry);
      }
      line("W", 23, 33, 25, 50);
      line("G2", 24, 34, 26, 49);
      line("G2", 43, 35, 42, 48);
    
    flush("K");
    return canvas;
  };
})();
return spiced_chai_glass_16bit;
}
]);

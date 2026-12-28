window.pixelBatch("6471-16bit",[
function(){
const wooden_tone_slit_box_16bit = (() => {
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

  const WOOD = [hex("#522a16"), hex("#874a26"), hex("#c27740"), hex("#ebb06e")];
  const RED = [hex("#821a20"), hex("#d63232"), hex("#ff7b6b")];
  const WAVE = [hex("#ffd86b"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const hitL = (t < 6) ? Math.sin(t / 6 * Math.PI) : 0;
    const hitR = (t >= 12 && t < 18) ? Math.sin((t - 12) / 6 * Math.PI) : 0;

    // 3D beveled wooden slit-drum box (isometric-leaning 3/4 view)
    const front = [[12,35],[58,35],[58,58],[12,58]];
    poly(b, front, (u, v) => v > 0.8 ? WOOD[0] : u < 0.25 ? WOOD[2] : WOOD[1], 1);
    // Horizontal wood grain lines on front
    line(b, 14, 42, 56, 42, WOOD[0], 1, 1);
    line(b, 14, 51, 56, 51, WOOD[0], 1, 1);
    // Top sounding board face
    const top = [[16,25],[54,25],[58,35],[12,35]];
    poly(b, top, (u, v) => v < 0.3 ? WOOD[3] : WOOD[2], 1);

    // Wavy carved acoustic tongue slits on top board!
    const dark = hex("#26120b");
    qcurve(b, 20, 30, 28, 27, 35, 30, 2.0, dark, 1, 16);
    qcurve(b, 35, 30, 42, 33, 50, 30, 2.0, dark, 1, 16);
    line(b, 28, 27, 28, 33, dark, 1.5, 1);
    line(b, 42, 27, 42, 33, dark, 1.5, 1);

    // Left drum mallet tapping wooden tongues
    const lx = 26, ly = 28 - Math.round(hitL * 10);
    line(b, 10, 14 - Math.round(hitL * 4), lx, ly, WOOD[3], 2.5, 2);
    disc(b, lx, ly, 4.2, (u, v) => cel(u, v, RED.concat(hex("#ffbeb5"))), 2);

    // Right drum mallet tapping alternately
    const rx = 44, ry = 28 - Math.round(hitR * 10);
    line(b, 60, 14 - Math.round(hitR * 4), rx, ry, WOOD[3], 2.5, 2);
    disc(b, rx, ry, 4.2, (u, v) => cel(u, v, RED.concat(hex("#ffbeb5"))), 2);

    // Soft concentric sound wave arcs popping upward on impact!
    if (t >= 4 && t < 11) {
      const r = 4 + (t - 4) * 1.6;
      qcurve(b, 26 - r, 24 - r * 0.4, 26, 20 - r * 0.8, 26 + r, 24 - r * 0.4, 1.5, WAVE[0], 9, 14);
    }
    if (t >= 16 && t < 23) {
      const r = 4 + (t - 16) * 1.6;
      qcurve(b, 44 - r, 24 - r * 0.4, 44, 20 - r * 0.8, 44 + r, 24 - r * 0.4, 1.5, WAVE[0], 9, 14);
    }

    crease(b, WOOD[0], 1, 2);
    outline(b, (x, y, nc) => {
      if (nc === WAVE[0] || nc === WAVE[1]) return hex("#c2851e");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_tone_slit_box_16bit;
},
function(){
const carved_wooden_frog_16bit = (() => {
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

  const WOOD = [hex("#4d2916"), hex("#824926"), hex("#b8723e"), hex("#e3a668")];
  const NOTE = [hex("#248540"), hex("#5cd46a"), hex("#c7ffd0")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36;
    const scrape = Math.min(1, ph < 0.55 ? ph / 0.55 : 1 - (ph - 0.55) / 0.45);

    // Chunky round carved wooden frog body (guiro)
    // Back feet tucked low
    ellipse(b, 23, 56, 7.5, 4.2, WOOD[1], 1);
    ellipse(b, 45, 57, 7.0, 3.8, WOOD[0], 1);
    // Main hollow frog torso
    ellipse(b, 35, 42, 20, 15.5, (u, v) => cel(u * 0.9, v * 0.9, WOOD), 1);
    // Open sound-chamber mouth slit on right side!
    ellipse(b, 49, 43, 7.5, 4.2, hex("#2b140a"), 1);
    // Cute bulging carved wooden eyes on upper-right brow
    disc(b, 45, 29, 5.2, (u, v) => cel(u, v, WOOD), 2);
    disc(b, 46, 29, 2.4, hex("#2b140a"), 2);
    pset(b, 45, 28, WOOD[3], 2);

    // Signature serrated wooden guiro ridge notches across the spine!
    for (let k = 0; k < 5; k++) {
      const rx = 20 + k * 4.5;
      const ry = 31 - Math.sin(k / 4 * Math.PI) * 5.2;
      poly(b, [[rx - 2, ry + 3], [rx + 0.5, ry - 3], [rx + 3, ry + 3]], k % 2 ? WOOD[3] : WOOD[2], 3);
    }

    // Wooden scraper stick sliding smoothly across the back ridges!
    const sx = 17 + scrape * 21;
    const sy = 25 - Math.sin(scrape * Math.PI) * 3.5;
    line(b, sx - 10, sy - 11, sx + 4, sy + 2, WOOD[3], 3.5, 4);
    line(b, sx - 10, sy - 10, sx + 4, sy + 3, WOOD[1], 1.2, 4);

    // Cheerful green musical notes popping out of frog's mouth!
    const np = (t / 36 + 0.15) % 1;
    const nx = 54 + np * 8;
    const ny = 40 - np * 24;
    if (np < 0.9) {
      disc(b, nx, ny, 2.5, NOTE[1], 9);
      rect(b, nx + 1.5, ny - 8, 1.8, 8, NOTE[1], 9);
      line(b, nx + 2, ny - 8, nx + 6, ny - 6, NOTE[2], 2, 9);
    }
    const np2 = (t / 36 + 0.65) % 1;
    const nx2 = 52 + np2 * 9;
    const ny2 = 42 - np2 * 18;
    if (np2 < 0.85) {
      disc(b, nx2, ny2, 2.0, NOTE[2], 9);
      rect(b, nx2 + 1, ny2 - 6, 1.5, 6, NOTE[0], 9);
    }

    crease(b, WOOD[0], 2, 1);
    outline(b, (x, y, nc) => {
      if (NOTE.includes(nc)) return NOTE[0];
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return carved_wooden_frog_16bit;
},
function(){
const raw_cobalt_ore_16bit = (() => {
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

  const ROCK = [hex("#232433"), hex("#3a3d52"), hex("#575c78"), hex("#7880a0")];
  const COB = [hex("#0f2c75"), hex("#1c57cc"), hex("#3d8eff"), hex("#8ce0ff")];
  const WHITE = hex("#f0fcff");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;

    // Jagged dark charcoal host rock base cluster
    const basePts = [[12,48],[18,32],[32,26],[49,28],[60,44],[55,58],[34,62],[16,58]];
    poly(b, basePts, (u, v) => {
      const f = Math.sin(u * 9 + v * 5);
      return v > 0.72 ? ROCK[0] : f > 0.35 ? ROCK[2] : f > -0.25 ? ROCK[1] : ROCK[0];
    }, 1);
    // Subtle dark facet creases
    line(b, 22, 42, 34, 58, ROCK[0], 1.5, 1);
    line(b, 48, 36, 40, 56, ROCK[0], 1.5, 1);

    // Vivid faceted cobalt-blue hexagonal crystal spires jutting dynamically outward!
    function spire(pts, lightPhase) {
      const glow = ((t + lightPhase) % 48) < 10;
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
      const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      poly(b, pts, (u, v, px, py) => {
        if (px < cx && py < cy + 6) return glow ? WHITE : COB[3];
        if (px < cx + 2) return glow ? COB[3] : COB[2];
        if (py > cy + 4) return COB[0];
        return COB[1];
      }, 2);
      // Sharp bright ridge highlight
      line(b, pts[0][0], pts[0][1], (pts[1][0] + pts[2][0]) * 0.5, (pts[1][1] + pts[2][1]) * 0.5, glow ? WHITE : COB[3], 1.1, 2);
    }
    // Tall main spire
    spire([[34,10],[43,23],[41,42],[29,42],[27,23]], 0);
    // Left angled crystal
    spire([[15,23],[27,29],[30,44],[20,46],[13,34]], 14);
    // Right bold crystal
    spire([[56,19],[58,34],[48,47],[41,42],[44,26]], 26);
    // Lower front gem clusters
    spire([[25,41],[35,44],[36,56],[26,55]], 36);
    spire([[46,43],[53,48],[49,56],[41,53]], 8);

    // Twinkling sharp icy sparks flashing on rotating crystal peaks!
    const sparks = [[34,12,0],[55,21,26],[17,25,14],[31,42,36]];
    for (const [sx, sy, ph] of sparks) {
      const d = (t - ph + 48) % 48;
      if (d < 8) star(b, sx, sy, d < 4 ? 3 : 2, COB[3], WHITE, 9);
    }

    outline(b, (x, y, nc) => {
      if (nc === WHITE) return COB[2];
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return raw_cobalt_ore_16bit;
},
function(){
const woven_bread_basket_16bit = (() => {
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

  const RATTAN = [hex("#6b3f1e"), hex("#9e6432"), hex("#cf9251"), hex("#f0be7a")];
  const RED = [hex("#9e2228"), hex("#d93c3e"), hex("#f57a74")];
  const WHITE = [hex("#d2dae8"), hex("#f0f4fa"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const wave = Math.sin(ph) * 2.2;

    // Back dark wicker inside cavity
    ellipse(b, 36, 30, 23, 8.5, RATTAN[0], 1);

    // Woven rattan basket body (trapezoid bowl with crisp criss-cross wicker texture!)
    for (let y = 30; y <= 58; y++) {
      const v = (y - 30) / 28;
      const hw = 24 - v * 6.5;
      for (let x = Math.round(36 - hw); x <= Math.round(36 + hw); x++) {
        const u = (x - 36) / hw;
        const rowB = Math.floor((y - 30) / 4);
        const colB = Math.floor((x - 10) / 5);
        const over = (rowB + colB) % 2 === 0;
        const seam = ((y - 30) % 4 === 0) || ((x - 10) % 5 === 0);
        let col = seam ? RATTAN[0] : over ? (u < -0.25 ? RATTAN[3] : RATTAN[2]) : (u > 0.3 ? RATTAN[0] : RATTAN[1]);
        if (v > 0.85) col = RATTAN[0];
        pset(b, x, y, col, 1);
      }
    }
    // Thick braided rattan rim lip
    for (let x = 11; x <= 61; x++) {
      const u = (x - 36) / 25;
      if (Math.abs(u) > 1) continue;
      const ry = 30 + Math.sqrt(Math.max(0, 1 - u * u)) * 7;
      ellipse(b, x, ry, 2.2, 2.5, (x % 6 < 3) ? RATTAN[3] : RATTAN[2], 2);
    }

    // Crisp red-and-white gingham checkered napkin tucked inside and fluttering over front rim!
    function gingham(px, py) {
      const gx = ((px + 40) % 8) < 4;
      const gy = ((py + 40) % 8) < 4;
      if (gx && gy) return RED[0];
      if (gx || gy) return RED[1];
      return WHITE[2];
    }
    // Upper liner mound inside basket
    ellipse(b, 36, 29, 20, 7.2, (_u, _v) => WHITE[1], 3);
    for (let y = 21; y <= 34; y++) {
      for (let x = 16; x <= 56; x++) {
        if (Math.hypot((x - 36) / 20, (y - 29) / 7.5) <= 1.0) pset(b, x, y, gingham(x, y), 3);
      }
    }
    // Fluttering napkin overhang triangle draping smoothly down front
    const tipY = 47 + Math.round(wave * 0.9);
    const tipX = 36 + Math.round(wave * 1.4);
    poly(b, [[20,33],[52,33],[tipX + 6, tipY - 2],[tipX, tipY + 4],[tipX - 8, tipY - 3]], (_u, _v, px, py) => gingham(Math.round(px - wave * 0.4), Math.round(py)), 4);
    // Crisp fold shade right along basket rim edge
    line(b, 20, 34, 52, 34, WHITE[0], 1, 4);

    // Subtle warm breeze sparkles near floating cloth tip
    if (Math.abs(wave) > 1.5) star(b, 53, 43, 2, hex("#ffd699"), WHITE[2], 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return woven_bread_basket_16bit;
},
function(){
const starlight_heal_drop_16bit = (() => {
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

  const GOLD = [hex("#cc881c"), hex("#ffcf4a"), hex("#fff5b8")];
  const AQUA = [hex("#2494ba"), hex("#5ee0ff"), hex("#c9fbff")];
  const WHITE = hex("#ffffff");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const fallEnd = 16;

    const basePulse = 0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2);
    ellipse(b, 36, 53, 17 + basePulse * 3, 6.2 + basePulse * 1.1, (u, v) => {
      const r = Math.hypot(u, v);
      return r < 0.45 ? WHITE : r < 0.72 ? AQUA[2] : AQUA[1];
    }, 1);

    const shaftW = 3 + Math.round(basePulse * 2);
    for (let y = 16; y <= 50; y++) {
      const f = Math.sin((y - 16) / 34 * Math.PI);
      const hw = Math.round(shaftW * (0.45 + 0.55 * f));
      for (let x = 36 - hw; x <= 36 + hw; x++) {
        if (Math.abs(x - 36) === hw && y % 2 === 0) continue;
        pset(b, x, y, Math.abs(x - 36) <= 1 ? AQUA[2] : AQUA[1], 9);
      }
    }

    if (t >= fallEnd) {
      const p = (t - fallEnd) / (36 - fallEnd);
      const rx = 6 + p * 20;
      const ry = 2.4 + p * 7.8;
      const col = p < 0.35 ? WHITE : p < 0.7 ? AQUA[2] : AQUA[1];
      for (let a = 0; a < 96; a++) {
        const ang = a / 96 * Math.PI * 2;
        line(b, 36 + Math.cos(ang) * rx, 53 + Math.sin(ang) * ry, 36 + Math.cos(ang) * rx, 53 + Math.sin(ang) * ry, col, p < 0.5 ? 2.2 : 1.3, 2);
      }
    }
    const motes = [[-13,44,0],[12,38,7],[-8,26,14],[15,28,21],[-16,33,28],[7,19,11]];
    for (const [ox, oy, lag] of motes) {
      const mp = ((t + lag) % 36) / 36;
      const sx = 36 + ox + Math.sin(mp * Math.PI * 2) * 2;
      const sy = oy - mp * 12;
      if (sy >= 10 && sy <= 56) star(b, sx, sy, mp < 0.45 ? 3 : 2, lag % 2 === 0 ? GOLD[1] : AQUA[2], WHITE, 9);
    }

    const p = t < fallEnd ? t / fallEnd : 0;
    const cy = t < fallEnd ? (18 + p * p * 29) : (26 - Math.sin((t - fallEnd) / 20 * Math.PI) * 4);
    poly(b, [[36, cy - 12],[45, cy + 1],[36, cy + 6],[27, cy + 1]], (u, v) => v < 0.3 ? WHITE : GOLD[1], 3);
    disc(b, 36, cy + 2, 8.8, (u, v) => {
      const r = Math.hypot(u, v);
      if (r < 0.34) return WHITE;
      if (u < 0 && v < 0) return GOLD[2];
      if (v > 0.32) return AQUA[1];
      return GOLD[1];
    }, 3);
    star(b, 36, 12, 2.5, GOLD[2], WHITE, 9);

    outline(b, (x, y, nc) => {
      if (nc === GOLD[2] || nc === GOLD[1] || nc === WHITE) return hex("#a87b22");
      return hex("#1c6d8c");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return starlight_heal_drop_16bit;
},
function(){
const desert_sand_yacht_16bit = (() => {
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

  const SAIL = [hex("#8f1e26"), hex("#d43638"), hex("#f56652"), hex("#ffaa94")];
  const FRAME = [hex("#384052"), hex("#65728c"), hex("#9eabbf")];
  const TIRE = [hex("#1f1e2b"), hex("#3a3a4a")];
  const SAND = [hex("#b3844f"), hex("#deb376"), hex("#f7dca8")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const puff = Math.round(Math.sin(ph) * 2.2);
    const bounce = Math.round(Math.sin(ph * 2) * 1.0);

    // Kicking sandy dust clouds trailing behind rear wheel!
    for (let k = 0; k < 3; k++) {
      const p = (t / 36 + k * 0.33) % 1;
      const dx = 19 - p * 10;
      const dy = 56 - Math.sin(p * Math.PI) * 5;
      const dr = 3.8 * (1 - p * 0.5);
      disc(b, dx, dy, dr, p < 0.45 ? SAND[2] : SAND[1], 9);
    }

    // Rear axle & dark spinning spoke wheels
    line(b, 19, 54 + bounce, 53, 54 + bounce, FRAME[1], 3, 1);
    line(b, 26, 48 + bounce, 45, 51 + bounce, FRAME[2], 2.5, 1);
    // Pilot seat bucket
    rrect(b, 27, 45 + bounce, 11, 7, 2, hex("#593a24"), 2);

    // Big red triangular billowing sail!
    const mastX = 39;
    line(b, mastX, 11 + bounce, mastX - 2, 52 + bounce, FRAME[2], 2.6, 2);
    poly(b, [[mastX,12+bounce],[mastX-18-puff,32+bounce],[mastX-16-puff,46+bounce],[mastX+4,46+bounce]], (u, v) => {
      if (u < 0.25) return SAIL[0];
      if (v < 0.35 && u > 0.45) return SAIL[3];
      if (u > 0.55) return SAIL[2];
      return SAIL[1];
    }, 3);
    // Crisp white racing stripe across red sail
    line(b, mastX - 13 - puff, 34 + bounce, mastX + 2, 34 + bounce, hex("#fff5dc"), 2.2, 3);
    line(b, mastX - 15 - puff, 41 + bounce, mastX + 3, 41 + bounce, hex("#fff5dc"), 1.6, 3);
    // Boom spar bottom
    line(b, mastX - 17 - puff, 46 + bounce, mastX + 5, 46 + bounce, FRAME[0], 2.2, 3);

    // Three wheels (rear left, rear mid shadow, front right)
    function wheel(wx, wy, r) {
      disc(b, wx, wy, r, TIRE[0], 4);
      disc(b, wx, wy, r - 2, FRAME[1], 4);
      disc(b, wx, wy, 1.8, FRAME[2], 4);
      const sx = Math.cos(ph * 3) * (r - 2.5), sy = Math.sin(ph * 3) * (r - 2.5);
      line(b, wx - sx, wy - sy, wx + sx, wy + sy, TIRE[1], 1, 4);
    }
    wheel(22, 55, 6.2);
    wheel(54, 55, 5.2);

    // Motion wind streaks rushing past sail!
    line(b, 51, 20, 61, 20, hex("#d9effa"), 1.2, 9);
    line(b, 48, 28, 58, 28, hex("#fff3d4"), 1.2, 9);

    outline(b, (x, y, nc) => {
      if (nc === SAND[2] || nc === SAND[1]) return SAND[0];
      if (nc === hex("#d9effa") || nc === hex("#fff3d4")) return hex("#9cb5c4");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return desert_sand_yacht_16bit;
},
function(){
const combo_flame_counter_16bit = (() => {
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

  const RED = [hex("#8f1c1c"), hex("#d93b26"), hex("#ff6f24")];
  const GOLD = [hex("#ffa81e"), hex("#ffd840"), hex("#fff6b0")];
  const RIM = [hex("#382b47"), hex("#635275"), hex("#9e8cb3")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 24;
    const ph = t / 24 * Math.PI * 2;
    const jump = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);

    // Dancing outer red-orange-yellow flame tongues licking up around circular badge!
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * 0.92 + (k / 8) * Math.PI * 1.16;
      const flick = Math.sin(ph * 3 + k * 1.5) * 4;
      const tipR = 24 + (k === 4 ? 7 : (k % 2 ? 3 : 0)) + flick;
      const bx = 36 + Math.cos(a) * 16;
      const by = 40 + Math.sin(a) * 16;
      const tx = 36 + Math.cos(a - 0.1) * tipR;
      const ty = 39 + Math.sin(a) * tipR;
      const px = Math.cos(a + Math.PI / 2) * 6.5;
      const py = Math.sin(a + Math.PI / 2) * 6.5;
      poly(b, [[bx - px, by - py],[tx, ty],[bx + px, by + py]], (u, v) => v < 0.35 ? GOLD[0] : RED[1], 1);
      poly(b, [[bx - px * 0.55, by - py * 0.55],[tx * 0.72 + bx * 0.28, ty * 0.72 + by * 0.28],[bx + px * 0.55, by + py * 0.55]], GOLD[1], 1);
    }
    // Lower fiery base cradle embers
    ellipse(b, 36, 51, 18, 10, RED[1], 1);
    ellipse(b, 36, 50, 14, 7, RED[2], 1);

    // Metallic dark-violet circular combo badge bezel
    disc(b, 36, 40, 17.5, (u, v) => cel(u, v, RIM.concat(hex("#d8cceb"))), 2);
    disc(b, 36, 40, 13.8, hex("#21162e"), 2);
    // Bright glowing inner gold ring
    for (let a = 0; a < 72; a++) {
      const ang = a / 72 * Math.PI * 2;
      pset(b, 36 + Math.cos(ang) * 14.5, 40 + Math.sin(ang) * 14.5, (a % 6 === 0) ? GOLD[2] : GOLD[0], 2);
    }

    // Center bouncing 5-point combo star!
    const sy = 40 - jump;
    const sc = 8.5 + (jump > 1 ? 1.0 : 0);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? sc : sc * 0.46;
      pts.push([36 + Math.cos(a) * r, sy + Math.sin(a) * r]);
    }
    poly(b, pts, (u, v) => v < 0.35 ? GOLD[2] : v < 0.7 ? GOLD[1] : GOLD[0], 3);
    disc(b, 35, sy - 1, 2.0, hex("#ffffff"), 3);

    // Tiny floating ember sparks
    if (t % 12 < 6) disc(b, 20, 16 - (t % 6), 1.6, GOLD[1], 9);
    if ((t + 6) % 12 < 6) disc(b, 52, 18 - ((t + 6) % 6), 1.6, RED[2], 9);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return combo_flame_counter_16bit;
},
function(){
const stone_well_pavilion_16bit = (() => {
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

  const TILE = [hex("#1f3a61"), hex("#325d94"), hex("#5488c4"), hex("#8dbbe8")];
  const WOOD = [hex("#4d2a16"), hex("#804b27"), hex("#b5733e"), hex("#e3a668")];
  const STONE = [hex("#474a59"), hex("#6f7487"), hex("#9da2b5"), hex("#ccd0de")];
  const WATER = [hex("#1c5887"), hex("#3d97cc"), hex("#a2e6ff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const bucketY = 36 + Math.round(Math.sin(ph) * 4.5);

    // Back wooden pillars
    rect(b, 20, 26, 4, 22, WOOD[0], 1);
    rect(b, 48, 26, 4, 22, WOOD[0], 1);

    // Hanging rope & wooden well bucket bobbing up and down!
    line(b, 36, 26, 36, bucketY, hex("#bfa06c"), 1.5, 2);
    rrect(b, 31, bucketY, 10, 8, 1.5, (u, v) => u < 0.35 ? WOOD[3] : WOOD[1], 2);
    rect(b, 31, bucketY + 2, 10, 1.2, STONE[0], 2);
    rect(b, 31, bucketY + 5, 10, 1.2, STONE[0], 2);

    // Round cobblestone well wall base
    ellipse(b, 36, 56, 20, 6.5, STONE[0], 3);
    rrect(b, 17, 45, 38, 13, 4, (u, v, d) => {
      return v > 0.72 ? STONE[0] : u < 0.25 ? STONE[2] : STONE[1];
    }, 3);
    // Cobblestone masonry lines
    for (let y = 49; y <= 55; y += 3) {
      line(b, 18, y, 54, y, STONE[0], 1, 3);
      for (let x = 22 + ((y % 6) ? 3 : 0); x < 54; x += 7) pset(b, x, y + 1, STONE[0], 3);
    }
    // Well top stone rim & shimmering blue water pool!
    ellipse(b, 36, 45, 20, 6.2, STONE[2], 3);
    ellipse(b, 36, 45, 14.5, 4.2, WATER[0], 3);
    ellipse(b, 36, 45, 11.5, 2.8, WATER[1], 3);
    // Twinkling water glint
    if (t % 16 < 8) line(b, 29, 45, 33, 45, WATER[2], 1, 3);
    else line(b, 39, 44, 43, 44, WATER[2], 1, 3);

    // Front sturdy timber posts supporting roof eaves
    rect(b, 15, 25, 4, 24, WOOD[2], 4);
    line(b, 15, 25, 15, 49, WOOD[3], 1, 4);
    rect(b, 53, 25, 4, 24, WOOD[1], 4);
    // Overhead winch beam
    rect(b, 16, 25, 40, 3.5, WOOD[2], 4);

    // Charming curved blue tiled roof (瓦屋根)!
    poly(b, [[10,27],[26,12],[46,12],[62,27]], (u, v, px, py) => {
      const tileWave = Math.sin(px * 0.85) > 0.3;
      if (v > 0.82) return TILE[0];
      if (tileWave && v < 0.65) return TILE[3];
      return v < 0.35 ? TILE[2] : TILE[1];
    }, 5);
    // Curved ridge beam & decorative end caps
    rrect(b, 23, 9, 26, 4.5, 2, (u, v) => v < 0.5 ? TILE[3] : TILE[0], 5);
    disc(b, 23, 11, 2.6, STONE[3], 5);
    disc(b, 49, 11, 2.6, STONE[2], 5);

    crease(b, STONE[0], 3, 4);
    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return stone_well_pavilion_16bit;
},
function(){
const runic_sling_pouch_16bit = (() => {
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

  const LEATHER = [hex("#4d2a18"), hex("#824829"), hex("#b56c3d"), hex("#de9761")];
  const RUNE = [hex("#1f74b8"), hex("#54c7ff"), hex("#c7f6ff")];
  const STONE = [hex("#425069"), hex("#788ca8"), hex("#b9d0e8"), hex("#f0fcff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const swing = Math.sin(ph) * 0.38;
    const glow = (t % 18 < 9) ? 2 : 1;

    // Pivot top grip ring at (36, 12)
    const px = 36, py = 12;
    const dx = Math.sin(swing) * 34;
    const dy = Math.cos(swing) * 34;
    const bx = px + dx, by = py + dy;

    // Two taut leather sling cords hanging in V-arc!
    qcurve(b, px - 2, py + 2, (px + bx) * 0.5 - 9, (py + by) * 0.5 + 2, bx - 10, by - 4, 2.6, LEATHER[2], 1, 22);
    qcurve(b, px + 2, py + 2, (px + bx) * 0.5 + 9, (py + by) * 0.5 + 2, bx + 10, by - 4, 2.6, LEATHER[1], 1, 22);
    // Top finger loop strap
    ellipse(b, px, py + 2, 5.2, 4.2, LEATHER[1], 2);
    ellipse(b, px, py + 2, 2.6, 2.0, 0, 2);
    pset(b, px, py + 2, 0, 2);

    // Cradled round glowing blue magic stone sitting inside pouch
    disc(b, bx, by - 4, 8.6, (u, v) => {
      const r = Math.hypot(u, v);
      if (r < 0.36) return STONE[3];
      if (u < 0 && v < 0) return RUNE[2];
      return r < 0.72 ? RUNE[1] : STONE[1];
    }, 3);
    star(b, bx - 2, by - 6, glow === 2 ? 3 : 2, RUNE[2], STONE[3], 9);

    // Curved stitched leather sling pouch hugging lower half of stone
    ellipse(b, bx, by + 3, 13.5, 7.6, (u, v) => cel(u, v, LEATHER), 4);
    // Bright glowing arcane rune glyphs carved across leather!
    line(b, bx - 6, by + 2, bx - 4, by + 6, RUNE[glow], 1.5, 4);
    line(b, bx - 4, by + 6, bx - 2, by + 2, RUNE[glow], 1.5, 4);
    line(b, bx, by + 1, bx, by + 7, RUNE[2], 1.5, 4);
    line(b, bx + 3, by + 2, bx + 6, by + 6, RUNE[glow], 1.5, 4);
    line(b, bx + 6, by + 2, bx + 3, by + 6, RUNE[glow], 1.5, 4);

    // Magic motes orbiting glowing stone
    const ma = ph * 2;
    star(b, bx + Math.cos(ma) * 14, by - 4 + Math.sin(ma) * 8, 2, RUNE[1], STONE[3], 9);

    outline(b, (x, y, nc) => {
      if (nc === STONE[3] || nc === RUNE[2]) return RUNE[0];
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return runic_sling_pouch_16bit;
},
function(){
const floating_water_hyacinth_16bit = (() => {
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

  const LEAF = [hex("#1f592e"), hex("#388f41"), hex("#6ac459"), hex("#b2eb82")];
  const PURP = [hex("#4d2275"), hex("#7f42b5"), hex("#b57de3"), hex("#ead0ff")];
  const WATER = [hex("#2f87ba"), hex("#7bd0f2")];
  const GOLD = hex("#ffda4f");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.2);

    // Gentle concentric water surface ripples beneath floating plant
    ellipse(b, 36, 56, 23 + Math.round(Math.sin(ph) * 2), 5.2, WATER[0], 1);
    ellipse(b, 36, 56, 17 + Math.round(Math.cos(ph) * 2), 3.4, WATER[1], 1);

    // Dangling submerged dark root strands
    for (let k = -2; k <= 2; k++) {
      qcurve(b, 36 + k * 5, 50 + bob, 36 + k * 6 + Math.sin(ph + k) * 2, 56, 36 + k * 5, 62, 1.5, hex("#3d2d3d"), 2, 12);
    }

    // Plump swollen bulbous green petioles (classic water hyacinth floats!)
    const bulbs = [[20,46,7.5,6],[30,49,7,5.5],[42,49,7,5.5],[52,46,7.5,6]];
    for (const [bx, by, rx, ry] of bulbs) {
      ellipse(b, bx, by + bob, rx, ry, (u, v) => cel(u, v, LEAF), 3);
    }
    // Glossy fan-shaped green leaves radiating outward
    ellipse(b, 17, 36 + bob, 8.5, 6.2, (u, v) => cel(u, v, LEAF), 4);
    ellipse(b, 55, 36 + bob, 8.5, 6.2, (u, v) => cel(u, v, LEAF), 4);
    ellipse(b, 27, 34 + bob, 7.2, 7.8, (u, v) => cel(u, v, LEAF), 4);
    ellipse(b, 45, 34 + bob, 7.2, 7.8, (u, v) => cel(u, v, LEAF), 4);
    // Leaf veins
    line(b, 14, 34 + bob, 21, 41 + bob, LEAF[3], 1, 4);
    line(b, 58, 34 + bob, 51, 41 + bob, LEAF[3], 1, 4);

    // Tall central lavender-violet hyacinth flower spike!
    rect(b, 34.5, 22 + bob, 3, 24, LEAF[1], 5);
    const petals = [[36,15],[29,21],[43,21],[30,28],[42,28],[36,24]];
    for (const [fx, fy] of petals) {
      ellipse(b, fx, fy + bob, 5.2, 4.2, (u, v) => cel(u, v, PURP), 6);
      disc(b, fx, fy + bob, 1.4, GOLD, 6);
    }
    disc(b, 36, 15 + bob, 1.6, GOLD, 6);
    // Top petal highlight
    pset(b, 34, 13 + bob, hex("#ffffff"), 6);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return floating_water_hyacinth_16bit;
}
]);

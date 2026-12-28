window.pixelBatch("6311-mono",[
function(){
const crystal_stepping_tile_mono = (() => {
  // 水晶の浮遊踏み石 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.147,"c0":0.284,"c1":0.469,"c2":0.697,"c3":0.863,"c4":0.982,"g0":0.436,"g1":0.831};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const bob = Math.sin(t * Math.PI * 2) * 3.5;
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      const cx = 36, cy = 32 + bob;
      // Ground shadow/glow shimmer hovering underneath
      oval(cx, 62, 12 - bob * 0.7, 2.6, (x, y, u) => Math.abs(u) < 0.55 ? 'c2' : 'c1');
      // Lower jagged crystal underside hanging down
      const lowPts = [
        [cx - 24, cy + 1], [cx - 10, cy + 11], [cx + 12, cy + 10], [cx + 24, cy + 1],
        [cx + 16, cy + 19], [cx + 2, cy + 25], [cx - 14, cy + 18]
      ];
      poly(lowPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx < -10) return 'c1';
        if (dx > 8) return 'c0';
        return dy > 16 ? 'c0' : ramp(['c0', 'c1', 'c2'], clamp(0.65 - dx * 0.02 - dy * 0.015, 0, 1), x, y, 0.14);
      });
      // Center vertical facet seam & pulsing inner light veins
      line(cx - 10, cy + 11, cx - 14, cy + 18, 'c2');
      line(cx + 12, cy + 10, cx + 16, cy + 19, 'c0');
      line(cx - 2, cy + 11, cx + 2, cy + 24, pulse > 0.4 ? 'c3' : 'c1');
      // Hexagonal flat crystal stepping top face
      const topPts = [
        [cx - 24, cy + 1], [cx - 12, cy - 11], [cx + 12, cy - 11],
        [cx + 24, cy + 1], [cx + 11, cy + 11], [cx - 11, cy + 11]
      ];
      poly(topPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const vein = Math.abs(Math.abs(dx * 0.6) - Math.abs(dy * 1.1));
        if (vein < 1.3 && pulse > 0.25) return 'c4';
        if (Math.abs(dx) < 11 && dy > -8 && dy < -5) return 'c4';
        return ramp(['c1', 'c2', 'c3', 'c4'], clamp(0.68 - dy * 0.032 - dx * 0.012, 0, 1), x, y, 0.1);
      });
      // Inner bevel hexagon frame
      const inTop = [
        [cx - 17, cy + 1], [cx - 9, cy - 7], [cx + 9, cy - 7],
        [cx + 17, cy + 1], [cx + 8, cy + 7], [cx - 8, cy + 7]
      ];
      for (let i = 0; i < 6; i++) {
        const a = inTop[i], b = inTop[(i + 1) % 6];
        line(a[0], a[1], b[0], b[1], i < 2 ? 'c4' : 'c3');
      }
      // Core diamond rune pulsing inside top
      poly([[cx, cy - 4], [cx + 5, cy], [cx, cy + 4], [cx - 5, cy]], pulse > 0.55 ? 'c4' : 'g1');
      // Floating crystal motes drifting upward
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        const mx = cx + (i % 2 === 0 ? -1 : 1) * (15 + (i >> 1) * 8);
        const my = 48 - u * 34;
        if (u < 0.85) star(mx, my, u > 0.3 && u < 0.6 ? 2 : 1, 'c3', 'c4');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crystal_stepping_tile_mono;
},
function(){
const pleated_tartan_cape_mono = (() => {
  // 格子柄のショートケープ mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.095,"f0":0.156,"f1":0.266,"f2":0.394,"r0":0.158,"r1":0.272,"r2":0.417,"g0":0.443,"g1":0.778,"g2":0.955};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const cx = 36;
      // Billowing pleated tartan capelet
      for (let y = 19; y <= 54; y++) {
        const v = (y - 19) / 35;
        const halfW = 10.5 + Math.pow(v, 0.82) * 16.5;
        const wave = Math.sin(v * 3.5 - t * Math.PI * 2) * v * 1.8;
        for (let x = Math.floor(cx - halfW + wave); x <= Math.ceil(cx + halfW + wave); x++) {
          const u = (x - (cx + wave)) / halfW;
          const hemWave = Math.sin(u * Math.PI * 3 + t * Math.PI * 2) * 2.0 * v;
          if (y > 51.5 + hemWave) continue;
          const pleat = Math.sin(u * Math.PI * 4.5);
          const shade = 0.5 + pleat * 0.25 - Math.max(0, u - 0.3) * 0.25;
          const pxU = Math.floor(((u * (1 + v * 0.35)) + 2) * 13);
          const pyV = Math.floor(((v + 0.1) * 12));
          const isRedX = (pxU % 7) === 0 || (pxU % 7) === 1;
          const isRedY = (pyV % 6) === 0;
          const isGoldX = (pxU % 7) === 4;
          const isGoldY = (pyV % 6) === 3;
          let c;
          if (isGoldX && isGoldY) c = 'g2';
          else if (isGoldX || isGoldY) c = shade > 0.45 ? 'g1' : 'g0';
          else if (isRedX && isRedY) c = 'r2';
          else if (isRedX || isRedY) c = shade > 0.55 ? 'r2' : shade > 0.3 ? 'r1' : 'r0';
          else c = shade > 0.62 ? 'f2' : shade > 0.32 ? 'f1' : 'f0';
          if (y > 49 + hemWave) c = shade > 0.45 ? 'g1' : 'g0';
          pt(x, y, c);
        }
      }
      oval(cx, 19, 10.5, 4.4, (x, y, u, v) => v < 0 ? 'K' : 'r0');
      rbox(cx, 18, 11.5, 3.6, 2.0, (x, y, u, v) => v < -0.4 ? 'f2' : Math.abs(u) > 0.7 ? 'f0' : 'f1');
      line(cx, 22, cx + Math.sin(t * Math.PI * 2) * 1.2, 50, 'K', 1.4);
      disc(cx - 5, 23, 3.0, (x, y, dx, dy) => dx + dy < -0.8 ? 'g2' : 'g0');
      disc(cx + 5, 23, 3.0, (x, y, dx, dy) => dx + dy < -0.8 ? 'g2' : 'g0');
      for (let i = -5; i <= 5; i++) {
        const u = i / 5;
        pt(cx + i, 26.2 - u * u * 2.5, 'g2');
        pt(cx + i, 27.2 - u * u * 2.5, 'g0');
      }
      if (Math.sin(t * Math.PI * 4) > 0.4) star(cx - 5, 22, 2, 'g1', 'g2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pleated_tartan_cape_mono;
},
function(){
const iced_hojicha_latte_mono = (() => {
  // 二層の冷たいほうじ茶ラテ mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.117,"g0":0.441,"g1":0.698,"g2":0.909,"g3":0.985,"m0":0.73,"m1":0.869,"m2":0.989,"t0":0.179,"t1":0.299,"t2":0.45,"t3":0.606,"i0":0.724,"i1":0.92,"i2":1,"st":0.285};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const cx = 36, topY = 20, botY = 62;
      // Glass straw tilted diagonally up-right
      cap(39, 32, 50, 9, 2.2, 2.2, (x, y, s, d, dx) => dx < -0.4 ? 'g3' : dx > 0.8 ? 'st' : 'g1');
      // Tapered clear glass tumbler
      for (let y = topY; y <= botY; y++) {
        const q = (y - topY) / (botY - topY);
        const hw = 16.5 - q * 3.0;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Thick clear glass base
          if (y > botY - 4) {
            pt(x, y, u < -0.3 ? 'g3' : u > 0.6 ? 'g0' : 'g1');
            continue;
          }
          // Outer glass walls
          if (Math.abs(u) > 0.88) {
            pt(x, y, u < 0 ? 'g3' : 'g0');
            continue;
          }
          const wave = Math.sin(u * Math.PI * 1.4 + t * Math.PI * 2) * 1.4;
          const seam = 42 + wave;
          const surf = 26 + Math.sin(u * 2.5 - t * Math.PI * 2) * 1.0;
          if (y < surf) {
            pt(x, y, u < -0.5 ? 'g3' : u > 0.6 ? 'g0' : 'g2');
          } else if (y < seam - 1.5) {
            // Top roasted brown hojicha tea layer
            pt(x, y, ramp(['t0', 't1', 't2', 't3'], clamp(0.65 - u * 0.35 - (y - surf) * 0.02, 0, 1), x, y, 0.14));
          } else if (y < seam + 2.2) {
            // Marbled swirl transition
            const mix = (y - (seam - 1.5)) / 3.7;
            pt(x, y, bayer(x, y) < mix ? 'm1' : 't2');
          } else {
            // Creamy white milk bottom layer
            pt(x, y, ramp(['m0', 'm1', 'm2'], clamp(0.75 - u * 0.35 - (y - seam) * 0.012, 0, 1), x, y, 0.08));
          }
        }
      }
      // Bobbing translucent ice cubes inside tea top
      const bob1 = Math.sin(t * Math.PI * 2) * 1.6;
      const bob2 = Math.sin(t * Math.PI * 2 + 2.1) * 1.4;
      rotOval(cx - 5, 31 + bob1, 5.2, 4.4, -0.25 + bob1 * 0.04, (x, y, u, v) => (u + v < -0.4) ? 'i2' : (u + v > 0.5) ? 'i0' : 'i1');
      rotOval(cx + 5, 34 + bob2, 4.6, 4.0, 0.3, (x, y, u, v) => (u + v < -0.4) ? 'i2' : 'i0');
      // Elliptical glass mouth rim
      oval(cx, topY, 17, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? (v > 0 ? 'g3' : 'g1') : 'g2');
      // Subtle specular reflection streaks down glass
      line(23, 28, 25, 56, 'g3', 1.5);
      line(47, 29, 45, 55, 'g2');
      // Condensation droplets on outside of chilled glass
      const dropY = Math.round(((t * 1.5) % 1) * 12);
      disc(21, 38 + dropY, 1.3, 'g3');
      disc(49, 45, 1.4, 'g2');
      pt(49, 44, 'g3');
      star(22, 34, 2, 'g2', 'i2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_hojicha_latte_mono;
},
function(){
const clockwork_tin_whale_mono = (() => {
  // ぜんまい仕掛けのブリキ鯨 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.117,"b0":0.218,"b1":0.366,"b2":0.565,"b3":0.797,"b4":0.958,"c0":0.667,"c1":0.856,"c2":0.988,"r0":0.179,"r1":0.3,"r2":0.549};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      const tailFlap = Math.sin(t * Math.PI * 4) * 5.2;
      const bob = Math.sin(t * Math.PI * 4) * 1.0;
      const cx = 31, cy = 41 + bob;
      // Red wind-up key spinning atop back
      const spin = Math.cos(t * Math.PI * 2);
      const loopW = Math.max(1.2, Math.abs(spin) * 6.2);
      rect(cx + 1, cy - 23, 3.2, 8, 'r0');
      oval(cx + 2.6 - loopW, cy - 25, loopW, 4.2, 'r1');
      oval(cx + 2.6 + loopW, cy - 25, loopW, 4.2, 'r2');
      // Key cutouts when facing viewer
      if (loopW > 3) {
        oval(cx + 2.6 - loopW, cy - 25, loopW - 2.1, 1.8, 'K');
        oval(cx + 2.6 + loopW, cy - 25, loopW - 2.1, 1.8, 'K');
      }
      disc(cx + 2.6, cy - 25, 2.2, 'r2');
      // Articulated flapping tail fluke at right
      const tx = 55, ty = 37 + bob + tailFlap;
      cap(43, cy + 1, tx, ty, 6.5, 2.5, (x, y, s, d, dx, dy) => ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - dy * 0.1, 0, 1), x, y, 0.1));
      poly([[tx - 1, ty], [tx + 8, ty - 11], [tx + 10, ty - 5], [tx + 4, ty + 1], [tx + 9, ty + 9], [tx + 5, ty + 10]], (x, y) => {
        return y < ty - 2 ? 'b3' : y > ty + 3 ? 'b0' : 'b2';
      });
      // Rounded retro tin whale body
      oval(cx, cy, 19.5, 14.5, (x, y, u, v) => {
        // Painted ribbed cream belly
        if (v > 0.25 - u * 0.22) {
          const rib = ((x + Math.round(y * 0.2)) % 4 === 0) ? -0.18 : 0;
          return ramp(['c0', 'c1', 'c2'], clamp(0.68 - v * 0.45 + rib, 0, 1), x, y, 0.1);
        }
        // Tin seam line & rivets across middle
        if (Math.abs(u - 0.15) < 0.06) return 'b0';
        return ramp(['b0', 'b1', 'b2', 'b3', 'b4'], clamp(0.62 - v * 0.65 - u * 0.18, 0, 1), x, y, 0.12);
      });
      // Tin rivet dots
      for (const ry of [cy - 10, cy - 4, cy + 2]) pt(cx + 3, ry, 'b4');
      // Cheerful big painted eye & smile
      disc(cx - 10, cy - 2, 3.6, 'K');
      disc(cx - 10, cy - 2, 2.5, 'c2');
      disc(cx - 11, cy - 2, 1.4, 'K');
      pt(cx - 11.5, cy - 3, 'b4');
      line(cx - 17, cy + 4, cx - 10, cy + 6, 'b0');
      // Tiny stubby side flipper
      rotOval(cx + 2, cy + 7, 5.2, 2.8, 0.35 + Math.sin(t * Math.PI * 4) * 0.15, (x, y, u, v) => v < 0 ? 'b3' : 'b0');
      // Glossy enamel highlight arc
      oval(cx - 4, cy - 9, 6, 2.1, 'b4');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_tin_whale_mono;
},
function(){
const archery_quiver_stand_mono = (() => {
  // 競技アーチェリーの矢立て mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.101,"b0":0.201,"b1":0.359,"b2":0.565,"b3":0.802,"w0":0.654,"w1":0.898,"w2":1,"g0":0.429,"g1":0.679,"g2":0.886,"r0":0.312,"y0":0.789,"t0":0.561,"o0":0.548,"s0":0.267};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const sway = Math.sin(t * Math.PI * 2);
      // 5 colorful fletched arrows poking up from slanted quiver!
      const arrows = [
        { ox: -9, ang: -0.22, f: 'r0', len: 24 },
        { ox: -4, ang: -0.10, f: 'y0', len: 28 },
        { ox: 1, ang: 0.02, f: 't0', len: 26 },
        { ox: 6, ang: 0.14, f: 'o0', len: 29 },
        { ox: 10, ang: 0.24, f: 'w2', len: 23 }
      ];
      for (let i = 0; i < arrows.length; i++) {
        const ar = arrows[i];
        const a = ar.ang + sway * 0.03 * (i % 2 ? 1 : -1);
        const bx = 34 + ar.ox, by = 32;
        const tx = bx + Math.sin(a) * ar.len, ty = by - Math.cos(a) * ar.len;
        // Carbon shaft
        line(bx, by, tx, ty, 's0', 1.4);
        // Colorful feathered fletching vanes
        const mx = bx + Math.sin(a) * (ar.len - 8), my = by - Math.cos(a) * (ar.len - 8);
        const nx = Math.cos(a), ny = Math.sin(a);
        poly([[mx, my], [tx - Math.sin(a) * 1.5, ty + Math.cos(a) * 1.5], [tx - nx * 4, ty - ny * 4], [mx - nx * 3.5, my - ny * 3.5]], ar.f);
        poly([[mx, my], [tx - Math.sin(a) * 1.5, ty + Math.cos(a) * 1.5], [tx + nx * 4, ty + ny * 4], [mx + nx * 3.5, my + ny * 3.5]], i % 2 ? 'w2' : ar.f);
        // Gleaming gold arrowhead nock tip
        disc(tx, ty, 1.8, 'g2');
        pt(tx, ty, 'w2');
      }
      // Subtle sport tripod rear leg
      cap(33, 52, 19, 63, 1.8, 1.5, 's0');
      cap(41, 52, 54, 63, 1.8, 1.5, 's0');
      // Blue & white competition quiver cylinder slanted gently
      const qPts = [[22, 29], [46, 29], [42, 62], [26, 62]];
      poly(qPts, (x, y) => {
        const u = (x - 34) / 11;
        // Vivid sporty white diagonal stripe band
        const stripe = Math.abs((y - 42) - (x - 34) * 0.35) < 4.5;
        if (stripe) return u > 0.35 ? 'w0' : u < -0.25 ? 'w2' : 'w1';
        return ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - u * 0.45, 0, 1), x, y, 0.1);
      });
      // Outer zipper pocket on front
      rbox(34, 52, 5.8, 6.2, 1.8, (x, y, u, v) => v < -0.6 ? 'b3' : u > 0.4 ? 'b0' : 'b1');
      // Oval mouth rim of quiver
      oval(34, 29, 13, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? 'w1' : 'b0');
      // Gold glint twinkling near arrow tips
      if (Math.sin(t * Math.PI * 4) > 0.2) star(41, 10, 2, 'g1', 'g2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return archery_quiver_stand_mono;
},
function(){
const amber_glass_suncatcher_mono = (() => {
  // 琥珀ガラスの窓飾り mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.104,"g0":0.307,"g1":0.54,"g2":0.767,"g3":0.942,"a0":0.215,"a1":0.369,"a2":0.555,"a3":0.745,"a4":0.925};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const turn = Math.cos(t * Math.PI * 2);
      const rx = Math.max(4, Math.abs(turn) * 18);
      const cx = 36, cy = 32;
      // Top hanging gold ring & chain
      oval(cx, 10, 3.2, 3.2, (x, y, u, v) => Math.hypot(u, v) > 0.5 ? 'g2' : 0);
      line(cx, 12, cx, 15, 'g2', 1.4);
      // Outer circular gold filigree hoop rotating gently
      oval(cx, cy, rx + 2, 18.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.85) return 0;
        return u + v < 0 ? 'g3' : 'g1';
      });
      // Multi-faceted honey-amber cut glass diamond core inside hoop
      const coreW = Math.max(3, rx * 0.72);
      poly([[cx, cy - 13], [cx + coreW, cy], [cx, cy + 13], [cx - coreW, cy]], (x, y) => {
        const dx = (x - cx) / coreW, dy = (y - cy) / 13;
        if (dx < 0 && dy < 0) return 'a4';
        if (dx > 0 && dy < 0) return 'a3';
        if (dx < 0 && dy >= 0) return 'a2';
        return 'a1';
      });
      // Facet inner diamond glint lines
      line(cx - coreW, cy, cx + coreW, cy, 'g2');
      line(cx, cy - 13, cx, cy + 13, 'g2');
      poly([[cx, cy - 6], [cx + coreW * 0.45, cy], [cx, cy + 6], [cx - coreW * 0.45, cy]], (x, y) => x < cx ? 'a4' : 'a3');
      // 3 hanging amber teardrop crystals below hoop
      const drops = [[-11, 56, 3.2], [0, 62, 4.4], [11, 56, 3.2]];
      for (const [ox, dy, dr] of drops) {
        const px = cx + ox * Math.max(0.3, Math.abs(turn));
        line(px, cy + 16, px, dy - dr, 'g2');
        oval(px, dy, dr * 0.82, dr * 1.35, (x, y, u, v) => (u + v < -0.25) ? 'a4' : (u > 0.3) ? 'a0' : 'a2');
      }
      // Bursting warm gold light motes twinkling around suncatcher
      for (let i = 0; i < 4; i++) {
        const a = t * Math.PI * 2 + i * Math.PI / 2;
        const r = 21 + Math.sin(t * Math.PI * 4 + i) * 3;
        const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * (r * 0.85);
        star(sx, sy, (i + Math.floor(t * 8)) % 2 === 0 ? 2 : 1, 'g2', 'a4');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return amber_glass_suncatcher_mono;
},
function(){
const ceramic_ocarina_bird_mono = (() => {
  // 小鳥形の陶器オカリナ mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.127,"s0":0.285,"s1":0.467,"s2":0.672,"s3":0.86,"s4":0.981,"c0":0.73,"c1":0.897,"c2":0.989,"y0":0.492,"y1":0.755,"y2":0.925,"n0":0.574,"n1":0.87};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const bob = Math.sin(t * Math.PI * 2) * 1.8;
      const cx = 36, cy = 41 + bob;
      // Curved ceramic bird tail mouthpiece (left-up)
      poly([[22, cy - 3], [9, cy - 13], [14, cy - 17], [28, cy - 9]], (x, y) => y < cy - 11 ? 's3' : 's1');
      // Round chubby glossy sky-blue bird body
      oval(cx, cy, 19, 14.5, (x, y, u, v) => {
        // Creamy glazed underside belly
        if (v > 0.35 - u * 0.15) return ramp(['c0', 'c1', 'c2'], clamp(0.65 - v * 0.35 - u * 0.2, 0, 1), x, y, 0.08);
        return ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.58 - v * 0.55 - u * 0.22, 0, 1), x, y, 0.1);
      });
      // Cute rounded bird head puff on right
      disc(cx + 12, cy - 10, 9.5, (x, y, dx, dy) => ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.62 - dy * 0.055 - dx * 0.03, 0, 1), x, y, 0.1));
      // Cute ceramic beak pointing right
      poly([[cx + 20, cy - 11], [cx + 28, cy - 8], [cx + 20, cy - 5]], (x, y) => y < cy - 8 ? 'y2' : 'y0');
      // Painted dark bead eye + specular dot
      disc(cx + 15, cy - 12, 2.0, 'K'); pt(cx + 14.5, cy - 12.8, 's4');
      // Tucked sculpted wing bulge
      rotOval(cx - 2, cy - 1, 9.5, 5.6, -0.18, (x, y, u, v) => v < -0.4 ? 's3' : v > 0.5 ? 's0' : 's2');
      // Finger holes along the bird's flank
      for (const [hx, hy, hr] of [[cx - 9, cy - 1, 1.9], [cx - 4, cy + 4, 2.1], [cx + 2, cy + 5, 2.0], [cx + 8, cy + 2, 1.8]]) {
        disc(hx, hy, hr, 'K');
        pt(hx, hy + hr, 's3');
      }
      // Glossy glaze highlight arcs
      rotOval(cx + 8, cy - 15, 3.6, 1.6, -0.4, 's4');
      rotOval(cx - 10, cy - 7, 4.5, 1.8, -0.25, 's4');
      // Floating musical notes & sound sparkles rising upward
      const drawNote = (nx, ny, c) => {
        oval(nx, ny, 2.5, 1.9, c);
        rect(nx + 1.5, ny - 7, 1.5, 7, c);
        rect(nx + 1.5, ny - 7, 4.5, 1.8, c);
      };
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 0.5) % 1;
        const ny = 24 - u * 15;
        const nx = 26 + i * 16 + Math.sin(u * Math.PI * 2) * 3;
        if (u < 0.85) drawNote(nx, ny, i === 0 ? 'n0' : 'n1');
      }
      star(22 + Math.sin(t * Math.PI * 4) * 2, 14, 1, 's3', 's4');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ceramic_ocarina_bird_mono;
},
function(){
const raw_indigo_leaves_mono = (() => {
  // 摘みたての藍の生葉束 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.117,"l0":0.182,"l1":0.303,"l2":0.448,"l3":0.64,"l4":0.835,"r0":0.295,"r1":0.471,"r2":0.709,"d0":0.181,"d1":0.369,"d2":0.714,"d3":0.961};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const sway = Math.sin(t * Math.PI * 2) * 1.4;
      const cx = 36;
      // Bundle of fresh deep blue-green indigo leaves fanning upward
      const leaf = (bx, by, ang, len, wid, bright) => {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const br = len + 2;
        for (let y = Math.floor(by - br); y <= Math.ceil(by + br); y++) {
          for (let x = Math.floor(bx - br); x <= Math.ceil(bx + br); x++) {
            const dx = x - bx, dy = y - by;
            const along = (dx * ca + dy * sa) / len;
            const across = (-dx * sa + dy * ca) / wid;
            if (along < 0 || along > 1) continue;
            const profile = Math.sin(along * Math.PI) * (1 - along * 0.2);
            if (Math.abs(across) > profile) continue;
            if (Math.abs(across) < 0.08) { pt(x, y, 'l4'); continue; }
            const v = 0.55 + bright * 0.18 - Math.abs(across) * 0.35 + (across < 0 ? 0.15 : -0.15);
            pt(x, y, ramp(['l0', 'l1', 'l2', 'l3', 'l4'], clamp(v, 0, 1), x, y, 0.14));
          }
        }
      };
      // Stems gathered at bottom-right
      cap(cx - 2, 42, cx - 10 + sway, 62, 1.8, 1.2, 'l0');
      cap(cx, 42, cx + sway, 63, 1.8, 1.2, 'l1');
      cap(cx + 2, 42, cx + 10 + sway, 60, 1.8, 1.2, 'l0');
      // Layered bouquet of 7 pointed ovate indigo leaves
      leaf(cx - 4, 44, -2.3 + sway * 0.03, 28, 8.5, -0.4);
      leaf(cx + 4, 44, -0.8 + sway * 0.03, 28, 8.5, -0.3);
      leaf(cx - 2, 44, -1.9 + sway * 0.02, 31, 9.5, 0.1);
      leaf(cx + 2, 44, -1.2 + sway * 0.02, 32, 9.5, 0.2);
      leaf(cx, 45, -1.55 + sway * 0.02, 34, 10.5, 0.5);
      // Coiled warm hemp twine tie wrapping stems tightly
      for (let i = -2; i <= 2; i++) {
        line(cx - 7, 45 + i * 1.8, cx + 7, 45 + i * 1.8, i & 1 ? 'r0' : 'r2', 1.8);
      }
      // Hanging deep indigo dewdrop forming on lowest left leaf tip & dripping
      const dropPhase = (t * 1.2) % 1;
      const tipX = 16, tipY = 30;
      if (dropPhase < 0.55) {
        const sc = 0.6 + (dropPhase / 0.55) * 1.8;
        oval(tipX, tipY + sc, sc * 0.9, sc * 1.3, (x, y, u, v) => (u + v < -0.3) ? 'd3' : 'd1');
      } else {
        const f = (dropPhase - 0.55) / 0.45;
        const dy = tipY + 2 + f * f * 33;
        if (dy < 64) {
          oval(tipX, dy, 2.0, 2.8, (x, y, u, v) => v < -0.2 ? 'd3' : 'd1');
          pt(tipX - 1, dy - 1, 'd3');
        }
      }
      // Tiny sparkle on top leaf
      if (Math.sin(t * Math.PI * 4) > 0.3) star(36, 17, 2, 'l3', 'd3');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return raw_indigo_leaves_mono;
},
function(){
const copper_tea_canister_mono = (() => {
  // 鎚目模様の銅製茶筒 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.095,"c0":0.173,"c1":0.302,"c2":0.468,"c3":0.663,"c4":0.892,"b0":0.385,"b1":0.658,"b2":0.889,"t0":0.259,"t1":0.431,"t2":0.692,"s0":0.926,"s1":0.988};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 60) / 60;
      const lift = Math.max(0, Math.sin(t * Math.PI * 2)) * 13;
      const cx = 36;
      // Cylindrical reddish-copper tea canister body with hammered dimples!
      rbox(cx, 46, 15.5, 16, 2.5, (x, y, u, v) => {
        if (v > 0.85) return 'c0';
        const gx = Math.floor(x / 5), gy = Math.floor(y / 5);
        const cx2 = (gx + 0.5) * 5, cy2 = (gy + 0.5) * 5;
        const dimp = (Math.hypot(x - cx2, y - cy2) < 2.2) ? (h2(gx, gy) - 0.4) * 0.25 : 0;
        const sheen = Math.exp(-Math.pow((u + 0.38) * 3.8, 2)) * 0.42;
        return ramp(['c0', 'c1', 'c2', 'c3', 'c4'], clamp(0.45 - u * 0.35 + sheen + dimp, 0, 1), x, y, 0.08);
      });
      // Bottom rolled lip shadow
      oval(cx, 61, 15.5, 3.6, (x, y, u, v) => v > 0.2 ? 'c0' : 'c2');
      // Brass inner collar rim revealed as lid lifts!
      rbox(cx, 28, 13.5, 4.5, 1.5, (x, y, u) => u < -0.3 ? 'b2' : u > 0.4 ? 'b0' : 'b1');
      // Lush green tea leaves heaped inside open top
      oval(cx, 25, 12.2, 3.4, (x, y, u) => ((x + y) & 1) ? 't1' : u < 0 ? 't2' : 't0');
      // Fragrant curling pale-green tea steam drifting up when open
      if (lift > 2.5) {
        for (let i = 0; i < 3; i++) {
          const u = ((t * 2) + i / 3) % 1;
          const sy = 25 - u * 11;
          const sx = cx + (i - 1) * 6 + Math.sin(u * Math.PI * 2 + i) * 2.5;
          disc(sx, sy, 2.2 - u * 0.8, i & 1 ? 's1' : 's0');
        }
      }
      // Removable hammered copper dome lid rising gracefully
      const ly = 21 - lift;
      rbox(cx, ly + 3, 16, 4.2, 1.6, (x, y, u) => {
        const sheen = Math.exp(-Math.pow((u + 0.38) * 3.8, 2)) * 0.4;
        return ramp(['c0', 'c1', 'c2', 'c3', 'c4'], clamp(0.48 - u * 0.35 + sheen, 0, 1), x, y, 0.08);
      });
      oval(cx, ly - 1, 16, 4.2, (x, y, u, v) => v < -0.2 ? 'c4' : ramp(['c1', 'c2', 'c3'], clamp(0.65 - u * 0.4, 0, 1), x, y, 0.1));
      // Small brass top finial knob on lid
      oval(cx, ly - 4, 3.8, 2.1, (x, y, u, v) => v < 0 ? 'b2' : 'b0');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return copper_tea_canister_mono;
},
function(){
const prism_star_burst_mono = (() => {
  // 七色星の炸裂エフェクト mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.108,"w":1,"y":0.874,"r":0.424,"b":0.544,"c":0.801,"m":0.524,"g":0.826};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const lum = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lid = new Uint16Array(S * S);
  let curId = 1;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const SC = S / 72;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lumOf(c) {
    if (c === 0 || c === undefined || c === null) return -1;
    if (typeof c === "number") return c;
    return LUM[c] !== undefined ? LUM[c] : -1;
  }
  function putHi(xi, yi, lv) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || lv < 0) return;
    const i = yi * S + xi;
    occ[i] = 1;
    lum[i] = lv;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const lv = lumOf(c); if (lv < 0) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, lv);
    putHi(x0 + 1, y0, lv);
    putHi(x0, y0 + 1, lv);
    putHi(x0 + 1, y0 + 1, lv);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return occ[yi * S + xi] ? 1 : 0;
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const cv0 = isFn ? 0 : lumOf(c);
    if (!isFn && cv0 < 0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? lumOf(c(i / SC, j / SC)) : cv0);
    }
  }
  function disc(cx, cy, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, R = r * SC, rr = R * R;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - R); j <= Math.ceil(Cy + R); j++) {
      for (let i = Math.floor(Cx - R); i <= Math.ceil(Cx + R); i++) {
        const dx = i - Cx, dy = j - Cy;
        if (dx * dx + dy * dy <= rr) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - Ry); j <= Math.ceil(Cy + Ry); j++) {
      for (let i = Math.floor(Cx - Rx); i <= Math.ceil(Cx + Rx); i++) {
        const u = (i - Cx) / Rx, v = (j - Cy) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, Rx = rx * SC, Ry = ry * SC;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(Rx, Ry) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - br); j <= Math.ceil(Cy + br); j++) {
      for (let i = Math.floor(Cx - br); i <= Math.ceil(Cx + br); i++) {
        const dx = i - Cx, dy = j - Cy;
        const u = (dx * ca - dy * sa) / Rx;
        const v = (dx * sa + dy * ca) / Ry;
        if (u * u + v * v <= 1) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(1.0, (th ? th * 0.5 : 0.55) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = X0 + dx * t, cy = Y0 + dy * t;
      const lv = lumOf(isFn ? c(cx / SC, cy / SC, t) : c);
      if (lv < 0) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, lv);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const R0 = r0 * SC, R1 = r1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(R0, R1) + 1;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Math.min(Y0, Y1) - rm); j <= Math.ceil(Math.max(Y0, Y1) + rm); j++) {
      for (let i = Math.floor(Math.min(X0, X1) - rm); i <= Math.ceil(Math.max(X0, X1) + rm); i++) {
        const t = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1);
        const cx = X0 + dx * t, cy = Y0 + dy * t, r = R0 + (R1 - R0) * t;
        const d = Math.hypot(i - cx, j - cy);
        if (d <= r) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
      }
    }
  }
  function poly(pts, c) {
    curId++;
    const P2 = pts.map(p => [p[0] * SC, p[1] * SC]);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const p of P2) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const isFn = typeof c === "function";
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = P2.length - 1; a < P2.length; b = a++) {
          const xi = P2[a][0], yi = P2[a][1], xj = P2[b][0], yj = P2[b][1];
          if (((yi > j) !== (yj > j)) && (i < (xj - xi) * (j - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) putHi(i, j, lumOf(isFn ? c(i / SC, j / SC) : c));
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    curId++;
    const Cx = cx * SC, Cy = cy * SC, HW = hw * SC, HH = hh * SC, R = r * SC;
    const isFn = typeof c === "function";
    for (let j = Math.floor(Cy - HH); j <= Math.ceil(Cy + HH); j++) {
      for (let i = Math.floor(Cx - HW); i <= Math.ceil(Cx + HW); i++) {
        const qx = Math.max(Math.abs(i - Cx) - (HW - R), 0);
        const qy = Math.max(Math.abs(j - Cy) - (HH - R), 0);
        if (qx * qx + qy * qy <= R * R) {
          putHi(i, j, lumOf(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r) {
    // Crisp black-haloed diamond sparkle (woodcut manga highlight)
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.15));
    curId++;
    for (let k = -R - 1; k <= R + 1; k++) { putHi(X + k, Y, 0.05); putHi(X, Y + k, 0.05); }
    for (let k = -R + 1; k <= R - 1; k++) { putHi(X + k, Y, 0.99); putHi(X, Y + k, 0.99); }
    putHi(X, Y, 1.0);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.6 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function outline() {
    // Convert high-res luminance + layer-contour map into crisp 1-bit woodcut ink engraving!
    // 1. Auto-stretch contrast per-frame slightly? No, keep deterministic palette contrast!
    let minL = 1, maxL = 0;
    for (let i = 0; i < occ.length; i++) if (occ[i]) {
      const l = lum[i]; if (l < minL) minL = l; if (l > maxL) maxL = l;
    }
    const span = Math.max(0.28, maxL - minL);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const lv = (lum[i] - minL) / span;
        // Internal ink contour edge wherever luminance leaps sharply or a new part layer meets another!
        const lL = occ[i - 1] ? lum[i - 1] : -1, lR = occ[i + 1] ? lum[i + 1] : -1;
        const lU = occ[i - S] ? lum[i - S] : -1, lD = occ[i + S] ? lum[i + S] : -1;
        const hardJump =
          (lL >= 0 && Math.abs(lL - lum[i]) > 0.36) ||
          (lU >= 0 && Math.abs(lU - lum[i]) > 0.36);
        const layerEdge =
          (occ[i - 1] && lid[i - 1] !== lid[i] && Math.abs(lum[i - 1] - lum[i]) > 0.14) ||
          (occ[i - S] && lid[i - S] !== lid[i] && Math.abs(lum[i - S] - lum[i]) > 0.14);
        if (hardJump || layerEdge) {
          px[i] = BLACK;
          continue;
        }
        // Woodcut / manga screentone mapping with 4 crisp engraving zones:
        let isBlack = false;
        const bd = B4[((y & 3) << 2) | (x & 3)];
        const dH1 = ((x + y) % 5) === 0;
        const dH2 = ((x - y + 512) % 6) === 0;
        if (lv >= 0.78) {
          isBlack = false;
        } else if (lv >= 0.58) {
          isBlack = bd < Math.round((0.78 - lv) / 0.20 * 4.0);
        } else if (lv >= 0.36) {
          isBlack = dH1 || bd < Math.round((0.58 - lv) / 0.22 * 6.5);
        } else if (lv >= 0.18) {
          isBlack = dH1 || (dH2 && ((x + y) & 1) === 0) || bd < Math.round((0.36 - lv) / 0.18 * 10.5);
        } else {
          isBlack = bd > 2 || lv < 0.08;
        }
        px[i] = isBlack ? BLACK : WHITE;
      }
    }
    // 2. Clean 2.5px hand-engraved black outer ink silhouette (slightly thicker on shadow bottom!)
    const baseOcc = occ.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) continue;
        const near1 = baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S];
        const near2 = x >= 2 && y >= 2 && x < S - 2 && y < S - 2 &&
          (baseOcc[i - 2] || baseOcc[i + 2] || baseOcc[i - S * 2] || baseOcc[i + S * 2] ||
           baseOcc[i - S - 1] || baseOcc[i - S + 1] || baseOcc[i + S - 1] || baseOcc[i + S + 1]);
        if (near1 || (near2 && (y > S * 0.56 || x > S * 0.56))) {
          px[i] = BLACK;
        }
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      // Expanding briskly then converging back crisply (starts vivid & big on frame 0!)
      const e = 0.5 + 0.5 * Math.cos(t * Math.PI * 2);
      const rMain = 14 + e * 15;
      const cx = 36, cy = 36;
      const cols = ['r', 'y', 'g', 'c', 'b', 'm'];
      // 6 outer vibrant prismatic sharp star spikes
      for (let i = 0; i < 6; i++) {
        const a = t * Math.PI * 0.66 + i * (Math.PI / 3);
        const len = rMain * (i % 2 === 0 ? 1.0 : 0.78);
        const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const bw = 4.2 + e * 1.4;
        poly([[cx + nx * bw, cy + ny * bw], [tx, ty], [cx - nx * bw, cy - ny * bw]], cols[i]);
        // Inner bright highlight ridge along spike
        line(cx, cy, cx + Math.cos(a) * len * 0.7, cy + Math.sin(a) * len * 0.7, 'w', 1.4);
      }
      // Blazing white core star flash
      for (let i = 0; i < 8; i++) {
        const a = -t * Math.PI + i * (Math.PI / 4);
        const l = (i % 2 === 0 ? 11 : 6) + e * 4;
        const nx = -Math.sin(a) * 2.5, ny = Math.cos(a) * 2.5;
        poly([[cx + nx, cy + ny], [cx + Math.cos(a) * l, cy + Math.sin(a) * l], [cx - nx, cy - ny]], 'w');
      }
      disc(cx, cy, 4.5 + e * 2.5, 'w');
      // Flying prism diamond shards around perimeter
      for (let i = 0; i < 8; i++) {
        const a = t * 1.8 + i * (Math.PI / 4) + 0.3;
        const dr = 11 + e * 19;
        const sx = cx + Math.cos(a) * dr, sy = cy + Math.sin(a) * dr;
        const s = 1.6 + (i % 2) * 1.1;
        poly([[sx, sy - s], [sx + s, sy], [sx, sy + s], [sx - s, sy]], cols[(i + 2) % 6]);
        pt(sx, sy, 'w');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    lum.fill(0);
    occ.fill(0);
    lid.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return prism_star_burst_mono;
}
]);

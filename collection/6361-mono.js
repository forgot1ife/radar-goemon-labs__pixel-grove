window.pixelBatch("6361-mono",[
function(){
const diving_puffin_chick_mono = (() => {
  // よちよち歩くツノメドリ雛 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.1,"d0":0.194,"d1":0.324,"d2":0.505,"w0":0.751,"w1":0.92,"w2":1,"o0":0.382,"o1":0.606,"o2":0.837};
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
      const waddle = Math.sin(t * Math.PI * 4);
      const cx = 34, cy = 43 - Math.abs(waddle) * 2.5;
      oval(cx - 8, 61 - Math.max(0, waddle) * 3.5, 6.2, 3.0, 'o1');
      oval(cx + 8, 61 + Math.min(0, waddle) * 3.5, 6.2, 3.0, 'o0');
      oval(cx, cy, 19.2, 18.2, (x, y, u, v) => {
        if (Math.hypot(u, v - 0.15) < 0.66 && v > -0.25) return ramp(['w0', 'w1', 'w2'], clamp(0.7 - u * 0.2, 0, 1), x, y, 0.1);
        return ramp(['d0', 'd1', 'd2'], clamp(0.55 - v * 0.4 - u * 0.2, 0, 1), x, y, 0.16);
      });
      disc(cx + 3, cy - 14, 13.0, (x, y, dx, dy) => ramp(['d0', 'd1', 'd2'], clamp(0.55 - dy * 0.05, 0, 1), x, y, 0.14));
      oval(cx + 6, cy - 13, 8.2, 7.0, 'w2');
      poly([[cx + 13, cy - 16], [cx + 26, cy - 11], [cx + 13, cy - 8]], (x, y) => x < cx + 18 ? 'o1' : 'o2');
      disc(cx + 7, cy - 15, 2.3, 'K'); pt(cx + 6.4, cy - 16, 'w2');
      rotOval(cx - 19, cy - 1, 8.5, 4.2, -0.4 + waddle * 0.45, 'd1');
      rotOval(cx + 18, cy + 1, 7.5, 3.8, 0.4 - waddle * 0.45, 'd0');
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
return diving_puffin_chick_mono;
},
function(){
const crispy_garlic_toast_mono = (() => {
  // 香ばしいガーリックトースト mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.105,"c0":0.213,"c1":0.369,"c2":0.578,"b0":0.518,"b1":0.811,"b2":0.945,"b3":1,"g0":0.356,"g1":0.615,"s":0.989};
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
      const cx = 36, cy = 40;
      // Thick toasted diagonal baguette crust silhouette
      rotOval(cx, cy + 5, 27.5, 17, -0.18, 'c0');
      rotOval(cx, cy, 27.5, 17, -0.18, (x, y, u, v) => {
        if (Math.hypot(u, v) > 0.84) return u + v > 0.2 ? 'c0' : 'c2';
        // Toasted golden breadcrumb texture & melted butter glaze pool
        const pore = h2(x >> 1, y >> 1);
        if (Math.hypot(u - 0.05, v + 0.05) < 0.56) {
          return (u + v < -0.3) ? 'b3' : 'b2';
        }
        return pore > 0.85 ? 'c1' : ramp(['c2', 'b0', 'b1'], clamp(0.68 - v * 0.35, 0, 1), x, y, 0.14);
      });
      // Golden melting butter sheen specks + vivid green chopped parsley flecks!
      for (const [px, py] of [[26, 39], [36, 35], [44, 38], [32, 43], [41, 43], [29, 36], [49, 35]]) {
        disc(px, py, 1.5, ((px + py) & 1) ? 'g1' : 'g0');
      }
      // Glossy oil glint pulsing smoothly
      star(32, 34, Math.sin(t * Math.PI * 4) > 0.2 ? 3 : 2, 'b2', 'b3');
      // Subtle curling warm garlic aroma steam wisps
      for (let i = 0; i < 3; i++) {
        const u = (t + i / 3) % 1;
        const sy = 25 - u * 13;
        const sx = 26 + i * 11 + Math.sin(u * Math.PI * 2 + i) * 2.5;
        if (u < 0.85) disc(sx, sy, 2.2 - u * 1.1, 's');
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
return crispy_garlic_toast_mono;
},
function(){
const blinking_eyelid_lash_mono = (() => {
  // ぱちりと瞬くまつげの瞳 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.084,"s0":0.737,"s1":0.903,"s2":1,"a0":0.207,"a1":0.453,"a2":0.731,"a3":0.902,"sk0":0.644,"sk1":0.797};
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
      // Smooth playful blink cycle (stays vividly open on frame 0!)
      const b = t > 0.72 && t < 0.90 ? Math.sin(((t - 0.72) / 0.18) * Math.PI) : 0;
      const openH = Math.max(1.2, 13.5 * (1 - b));
      const cx = 36, cy = 37;
      // Soft skin contour shadow around eyelid
      oval(cx, cy, 27, openH + 5, 'sk0');
      // Crisp almond eye opening
      oval(cx, cy, 24, openH, (x, y, u, v) => {
        if (openH < 3.5) return 'K';
        const d = Math.hypot(u * 2.1, v);
        if (d < 0.34) return 'K';
        if (d < 0.85) {
          // Warm amber iris gradient + radial glint
          if (Math.hypot(u * 2.1 + 0.32, v + 0.35) < 0.28) return 's2';
          return ramp(['a0', 'a1', 'a2', 'a3'], clamp(0.45 + v * 0.45 + (d > 0.65 ? -0.35 : 0.1), 0, 1), x, y, 0.12);
        }
        return v < -0.4 ? 's0' : 's2';
      });
      // Bold curving upper eyelid lash line + fanning long black eyelashes!
      for (let i = -24; i <= 24; i++) {
        const u = i / 24;
        const ly = cy - Math.sqrt(Math.max(0, 1 - u * u)) * (openH + 0.5);
        disc(cx + i, ly, 1.8, 'K');
        if (Math.abs(i) % 7 === 0 && i > -22) {
          line(cx + i, ly, cx + i + u * 6, ly - 5 - Math.abs(u) * 2.5, 'K', 1.6);
        }
      }
      // Twinkling sparkle on iris highlight when wide open!
      if (b < 0.2 && Math.sin(t * Math.PI * 4) > 0) star(cx - 4, cy - 4, 2, 'a3', 's2');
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
return blinking_eyelid_lash_mono;
},
function(){
const glass_mortar_pestle_mono = (() => {
  // 調剤用のガラス乳鉢と棒 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.131,"g0":0.462,"g1":0.732,"g2":0.925,"g3":1,"p0":0.818,"p1":0.954,"p2":1};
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
      const grind = Math.sin(t * Math.PI * 2);
      const cx = 36;
      // Back translucent glass bowl lip
      oval(cx, 35, 22, 6.2, 'g1');
      // Swirling white powder mound inside bottom of clear bowl
      oval(cx, 48, 13, 4.2, 'p1');
      // Tilted glass pestle grinding smoothly in circles!
      cap(cx + grind * 8, 46, 48 + grind * 5, 13, 4.2, 3.2, (x, y, s, d, rx) => rx < -0.5 ? 'g3' : rx > 1.2 ? 'g0' : 'g1');
      // Thick clear glass apothecary mortar bowl + sturdy foot
      rbox(cx, 59, 13, 3.0, 1.5, 'g0');
      for (let y = 35; y <= 57; y++) {
        const q = (y - 35) / 22;
        const hw = 22 * Math.sqrt(Math.max(0.22, 1 - q * q * 0.78));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 0.85 || y > 54) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          if (y > 46 + Math.sin(u * 4) * 1.5) pt(x, y, u < -0.2 ? 'p2' : 'p0');
          else pt(x, y, u < -0.45 ? 'g3' : u > 0.5 ? 'g0' : 'g2');
        }
      }
      // Front pouring spout rim lip
      for (let i = -22; i <= 22; i++) {
        const u = i / 22;
        const ry = 35 + Math.sqrt(Math.max(0, 1 - u * u)) * 6.2;
        pt(cx + i, ry, 'g3'); pt(cx + i, ry + 1, 'g1');
      }
      // Rising powdery puffs dancing up from grinding pestle
      for (let i = 0; i < 4; i++) {
        const u = (t * 2 + i * 0.25) % 1;
        disc(cx + Math.cos(u * Math.PI * 2 + i) * 7, 41 - u * 12, 1.8 - u * 0.8, 'p2');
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
return glass_mortar_pestle_mono;
},
function(){
const cordless_garment_brush_mono = (() => {
  // 充電式の電動ほこり取り機 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.115,"w0":0.646,"w1":0.891,"w2":1,"b0":0.251,"b1":0.464,"b2":0.809,"l":0.846};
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
      const t = (frame % 24) / 24;
      const cx = 31;
      // Sleek rounded white handheld body joined cleanly into brush neck
      rbox(cx + 10, 41, 12, 7.5, 4.0, 'w0');
      rbox(cx, 33, 21.5, 11.5, 9.5, (x, y, u, v) => {
        if (v > 0.55) return 'w0';
        return ramp(['w0', 'w1', 'w2'], clamp(0.75 - v * 0.4 - u * 0.2, 0, 1), x, y, 0.08);
      });
      disc(cx - 9, 31, 2.2, 'l');
      rbox(cx - 1, 27, 8, 2.0, 1.0, 'b1');
      // Spinning blue roller brush nozzle nestled tightly inside lower-right shroud!
      const rx = 50, ry = 46;
      rotOval(rx, ry, 11.5, 7.8, -0.2, (x, y, u, v) => {
        const stripe = ((Math.round((u + t * 4) * 5)) & 1) === 0;
        return stripe ? 'b2' : v > 0.3 ? 'b0' : 'b1';
      });
      // Little white lint motes zipping into rotating brush!
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        const lx = 62 - u * 11, ly = 60 - u * 11 + Math.sin(i * 2) * 3;
        if (u < 0.9) disc(lx, ly, 1.6, 'w2');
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
return cordless_garment_brush_mono;
},
function(){
const tin_spinning_top_whistle_mono = (() => {
  // 鳴るブリキの色独楽 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.097,"r0":0.249,"r1":0.441,"y0":0.573,"y1":0.86,"b0":0.251,"b1":0.497,"s0":0.412,"s1":0.857,"s2":1,"n":0.574};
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
      const t = (frame % 24) / 24;
      const wob = Math.sin(t * Math.PI * 2) * 1.8;
      const cx = 36 + wob, cy = 38;
      // Steel spinning pivot tip resting smoothly below
      poly([[cx - 4, cy + 8], [cx + 4, cy + 8], [cx, 62]], (x, y) => x < cx ? 's2' : 's0');
      // Plump striped disc tin body spinning fast!
      oval(cx, cy, 22, 11.5, (x, y, u, v) => {
        // Vertical scrolling color bands (red/yellow/blue) for crisp spinning look!
        const band = ((u + t * 2 + 10) * 3) % 3;
        if (band < 1) return v < -0.2 ? 'r1' : 'r0';
        if (band < 2) return v < -0.2 ? 'y1' : 'y0';
        return v < -0.2 ? 'b1' : 'b0';
      });
      // Top shiny silver rim ring + pumping plunger stem handle
      oval(cx, cy - 3, 18, 4.2, (x, y, u) => u < 0 ? 's2' : 's0');
      rect(cx - 2.6, 17, 5.2, 17, (x) => x < cx ? 's2' : 's0');
      oval(cx, 16, 6.2, 2.8, 's2');
      // Whistle hole notch & tiny musical note popping out clearly!
      disc(cx + 9, cy + 2, 1.8, 'K');
      const nu = (t + 0.32) % 1;
      const nx = cx + 14 + nu * 7, ny = cy - nu * 14;
      if (nu < 0.85) {
        oval(nx, ny, 2.6, 1.9, 'n');
        rect(nx + 1.5, ny - 6.5, 1.6, 6.5, 'n');
        rect(nx + 1.5, ny - 6.5, 4.2, 1.8, 'n');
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
return tin_spinning_top_whistle_mono;
},
function(){
const ceramic_ink_dish_mono = (() => {
  // 青い花柄の陶器インク皿 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.107,"w0":0.659,"w1":0.898,"w2":1,"b0":0.141,"b1":0.253,"b2":0.435,"b3":0.765};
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
      const cx = 36, cy = 38;
      // Sturdy white porcelain saucer dish resting at 3/4 tilt
      oval(cx, cy + 5, 25, 16, 'w0');
      oval(cx, cy, 25, 15.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        // Painted cobalt floral dots circling porcelain rim
        if (r > 0.72) {
          const a = Math.atan2(v, u);
          if (Math.sin(a * 8) > 0.45 && r < 0.9) return 'b2';
          return v < 0 ? 'w2' : 'w1';
        }
        return 'b1';
      });
      // Deep ultramarine liquid ink pool rippling smoothly!
      oval(cx, cy + 1, 16.5, 10.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        const rip = Math.sin(d * 10 - t * Math.PI * 4);
        if (rip > 0.72 && d < 0.85) return 'b3';
        if (Math.hypot(u + 0.35, v + 0.3) < 0.24) return 'w2';
        return d < 0.45 ? 'b0' : 'b1';
      });
      star(cx - 5, cy - 3, 2, 'b3', 'w2');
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
return ceramic_ink_dish_mono;
},
function(){
const foldable_camp_table_mono = (() => {
  // 折りたたみ木製キャンプ机 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.111,"w0":0.226,"w1":0.38,"w2":0.57,"w3":0.808,"w4":0.943,"s0":0.331};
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
      const bob = Math.sin(t * Math.PI * 2) * 1.1;
      const sheenX = 14 + t * 44;
      const cx = 36;
      // Crossed folding X-legs under tabletop!
      cap(18, 36 + bob, 48, 60, 2.5, 2.2, 'w0');
      cap(54, 36 + bob, 24, 60, 2.5, 2.2, 'w1');
      // Brass center cross rivet bolt
      disc(cx, 48 + bob * 0.5, 2.0, 's0');
      // Slatted roll-up wooden camp tabletop at crisp 3/4 view!
      poly([[11, 33 + bob], [26, 21 + bob], [61, 21 + bob], [48, 33 + bob]], (x, y) => {
        const slat = (y % 4) === 0;
        if (slat) return 'w0';
        const gl = Math.abs(x - sheenX) < 5 ? 0.25 : 0;
        return ramp(['w1', 'w2', 'w3', 'w4'], clamp(0.65 - (y - 21) * 0.03 + gl, 0, 1), x, y, 0.08);
      });
      // Front tabletop thickness edge lip
      rect(11, 33 + bob, 37, 3.2, 'w0');
      rect(48, 33 + bob, 13, 3.2, 'w0');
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
return foldable_camp_table_mono;
},
function(){
const magnetic_levitation_top_mono = (() => {
  // 磁力で宙に浮かぶコマ実験 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.107,"b0":0.201,"b1":0.359,"b2":0.654,"b3":0.921,"s0":0.332,"s1":0.6,"s2":0.857,"s3":1};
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
      const bob = Math.sin(t * Math.PI * 2) * 3.0;
      const cx = 36;
      // Heavy circular cobalt magnetic disc base
      oval(cx, 56, 25, 10.2, 'b0');
      oval(cx, 51, 25, 9.6, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? 'b3' : ramp(['b0', 'b1', 'b2'], clamp(0.65 - u * 0.35 - v * 0.25, 0, 1), x, y, 0.08));
      // Pulsing magnetic field levitation rings floating mid-air!
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 0.5) % 1;
        const ry = 49 - u * 19;
        const rx = 15 - u * 4;
        for (let a = 0; a < Math.PI * 2; a += 0.22) {
          pt(cx + Math.cos(a) * rx, ry + Math.sin(a) * (rx * 0.32), 'b3');
        }
      }
      // Small gleaming silver spinning top levitating freely!
      const ty = 24 + bob;
      poly([[cx - 12.5, ty], [cx + 12.5, ty], [cx, ty + 16]], (x, y) => x < cx ? 's2' : 's0');
      oval(cx, ty, 12.8, 4.8, (x, y, u) => ((Math.round((u + t * 4) * 4)) & 1) ? 's3' : 's1');
      rect(cx - 2.0, ty - 12, 4.0, 12, (x) => x < cx ? 's3' : 's0');
      star(cx - 6, ty - 4, 2, 'b3', 's3');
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
return magnetic_levitation_top_mono;
},
function(){
const portable_vinyl_spinner_mono = (() => {
  // スーツケース型レコード機 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.096,"r0":0.171,"r1":0.272,"r2":0.417,"r3":0.634,"c0":0.672,"c1":0.858,"v0":0.092,"v1":0.223,"s":0.857,"n":0.878};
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
      const cx = 36;
      // Open crimson suitcase lid standing tall behind platter
      rbox(cx, 25, 22, 12.5, 3.0, (x, y, u, v) => Math.abs(u) > 0.85 || Math.abs(v) > 0.78 ? 'r1' : 'c1');
      // Brass latch clasps on lid
      rect(cx - 10, 13, 3.5, 2.5, 'n'); rect(cx + 6.5, 13, 3.5, 2.5, 'n');
      // Red portable vinyl deck body
      rbox(cx, 49, 24, 12, 3.0, (x, y, u, v) => v > 0.5 ? 'r0' : ramp(['r0', 'r1', 'r2'], clamp(0.62 - u * 0.25, 0, 1), x, y, 0.08));
      // Spinning black vinyl record platter with subtle rotating sheen!
      oval(cx - 4, 46, 15, 7.6, (x, y, u, v) => {
        const a = Math.atan2(v, u) + t * Math.PI * 2;
        if (Math.hypot(u, v) < 0.28) return 'r2';
        return Math.abs(Math.sin(a * 2)) < 0.22 ? 'v1' : 'v0';
      });
      pt(cx - 4, 46, 'c1');
      // Slender tonearm resting on record groove
      line(cx + 15, 39, cx + 4, 46, 's', 2.0);
      disc(cx + 15, 39, 3.0, 's');
      // Bouncing musical note floating out from open lid!
      const nu = t;
      const nx = 46 + Math.sin(nu * Math.PI * 2) * 3, ny = 24 - nu * 11;
      if (nu < 0.86) { oval(nx, ny, 2.3, 1.7, 'n'); rect(nx + 1.5, ny - 6, 1.4, 6, 'n'); }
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
return portable_vinyl_spinner_mono;
}
]);

window.pixelBatch("6371-mono",[
function(){
const solar_garden_bollard_mono = (() => {
  // 太陽光充電の低い庭灯柱 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.084,"d0":0.136,"d1":0.258,"d2":0.442,"b0":0.229,"b1":0.481,"b2":0.834,"o0":0.431,"o1":0.663,"o2":0.897,"o3":0.983};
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
      const glow = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
      const cx = 36;
      // Soft radiating warm orange light halo around garden bollard
      if (glow > 0.2) oval(cx, 35, 16 + glow * 8, 9 + glow * 3.5, 'o0');
      // Black pedestal stake & shaft
      rbox(cx, 62, 11, 2.8, 1.2, 'd0');
      rbox(cx, 48, 5.2, 13, 1.0, (x, y, u) => u < -0.2 ? 'd2' : u > 0.4 ? 'K' : 'd1');
      // Glowing transparent warm orange lantern pane!
      rbox(cx, 31, 6.2, 7.2, 1.5, (x, y, u, v) => glow > 0.55 && Math.hypot(u, v) < 0.6 ? 'o3' : glow > 0.25 ? 'o2' : 'o1');
      // Thin dark cage bars across lamp pane
      line(cx - 5, 24, cx - 5, 38, 'K');
      line(cx + 5, 24, cx + 5, 38, 'K');
      // Angled black solar cap holding shining blue solar panel!
      oval(cx, 19, 13, 6.2, 'd0');
      oval(cx, 17.5, 10.5, 4.2, (x, y, u, v) => {
        if ((Math.round(u * 6) & 1) === 0 && Math.abs(v) < 0.8) return 'b2';
        return u + v < 0 ? 'b1' : 'b0';
      });
      if (glow > 0.4) star(cx - 4, 15, 2, 'b2', 'o3');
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
return solar_garden_bollard_mono;
},
function(){
const autumn_mountain_ropeway_mono = (() => {
  // 紅葉の谷を渡るゴンドラ mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.095,"sk0":0.557,"sk1":0.782,"sk2":0.951,"m0":0.198,"m1":0.337,"m2":0.539,"m3":0.752,"r0":0.166,"r1":0.325,"r2":0.553,"gl":0.893,"c":0.168};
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
      // Scenic autumn sky rounded frame
      rbox(36, 36, 30, 29, 8, (x, y) => y < 25 ? 'sk0' : y < 38 ? 'sk1' : 'sk2');
      // Layered vibrant crimson & gold autumn foliage valley hills!
      for (let y = 32; y <= 63; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!get(x, y)) continue;
          const h1 = 36 + Math.sin(x * 0.14) * 5;
          const h2 = 46 + Math.sin(x * 0.18 + 2) * 5;
          if (y > h2) pt(x, y, h2 > 47 ? 'm0' : (((x + y) >> 2) & 1) ? 'm1' : 'm2');
          else if (y > h1) pt(x, y, (((x >> 2) + (y >> 1)) & 1) ? 'm2' : 'm3');
        }
      }
      // Diagonal steel cable crossing gorge
      line(7, 25, 64, 15, 'c', 1.6);
      // Little red gondola cabin gliding steadily across cable!
      const gx = 16 + t * 38;
      const gy = 23 - t * 6.5;
      line(gx, gy, gx, gy + 8, 'c', 1.4);
      rbox(gx, gy + 13, 6.2, 5.2, 2.0, (x, y, u, v) => v < 0 ? 'gl' : u < 0 ? 'r2' : 'r1');
      // Drifting crimson maple leaves fluttering in valley breeze!
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        const lx = 18 + i * 11 + Math.sin(u * Math.PI * 2 + i) * 4;
        const ly = 34 + u * 24;
        disc(lx, ly, 1.8, i & 1 ? 'm3' : 'r2');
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
return autumn_mountain_ropeway_mono;
},
function(){
const ice_crystal_bridge_mono = (() => {
  // 透き通る氷結晶の細橋 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.124,"c0":0.251,"c1":0.464,"c2":0.714,"c3":0.918,"c4":1};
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
      // Graceful arched crystal ice footbridge spanning left to right
      for (let x = 9; x <= 62; x++) {
        const u = (x - 35.5) / 26.5;
        const topY = 38 - (1 - u * u) * 10;
        const th = 4.5 + u * u * 6.5;
        for (let y = Math.floor(topY); y <= Math.ceil(topY + th); y++) {
          const facet = Math.sin(x * 0.55 + y * 0.35);
          if (y === Math.floor(topY)) pt(x, y, 'c4');
          else pt(x, y, facet > 0.45 ? 'c3' : facet > -0.2 ? 'c2' : 'c1');
        }
        // Hanging sharp crystalline icicles beneath bridge arch
        if (Math.abs(x - 35.5) > 5 && x % 7 === 0) {
          const len = 5 + ((x * 3) % 8);
          poly([[x - 2, topY + th], [x + 2, topY + th], [x, topY + th + len]], 'c2');
          line(x - 1, topY + th, x, topY + th + len, 'c4');
        }
      }
      // Sparkling cold frost particles drifting across ice bridge!
      for (let i = 0; i < 6; i++) {
        const u = (t + i / 6) % 1;
        const sx = 10 + u * 52;
        const uu = (sx - 35.5) / 26.5;
        const sy = 33 - (1 - uu * uu) * 10 + Math.sin(u * Math.PI * 4 + i) * 3;
        star(sx, sy, i % 2 === 0 ? 2 : 1, 'c3', 'c4');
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
return ice_crystal_bridge_mono;
},
function(){
const quilted_puffer_mittens_mono = (() => {
  // 中綿入りのぷっくり手袋 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.094,"r0":0.166,"r1":0.298,"r2":0.472,"r3":0.672,"w0":0.699,"w1":0.902,"w2":1};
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
      const sw = Math.sin(t * Math.PI * 2) * 0.08;
      // Pair of plump quilted crimson puffer mittens linked by a little white cord!
      line(19, 11, 53, 11, 'w2', 1.8);
      const mitten = (mx, my, side, rot) => {
        rotOval(mx, my + 19, 10.2, 5.2, rot, (x, y, u, v) => {
          const fuzz = (((x + y) & 1) ? 0.1 : -0.1);
          return ramp(['w0', 'w1', 'w2'], clamp(0.75 - v * 0.4 + fuzz, 0, 1), x, y, 0.08);
        });
        rotOval(mx, my, 12.2, 17.0, rot, (x, y, u, v) => {
          const quilt = Math.abs(Math.sin(v * Math.PI * 2.2)) < 0.14 || Math.abs(u) < 0.07;
          if (quilt) return 'r0';
          return ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.68 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.1);
        });
        rotOval(mx + side * 11.0, my + 4.0, 5.6, 8.2, rot + side * 0.55, (x, y, u, v) => v < -0.2 ? 'r3' : 'r1');
      };
      mitten(21, 36, 1, -0.18 + sw);
      mitten(51, 38, -1, 0.18 - sw);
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
return quilted_puffer_mittens_mono;
},
function(){
const iced_yuzu_honey_tea_mono = (() => {
  // 輪切りゆずの蜂蜜アイス茶 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.11,"g0":0.441,"g1":0.698,"g2":0.909,"g3":1,"t0":0.395,"t1":0.649,"t2":0.848,"t3":0.95,"y0":0.489,"y1":0.823,"y2":0.983};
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
      // Clear straw peeking out upper-right
      cap(39, 32, 49, 9, 2.2, 2.2, (x, y, s, d, rx) => rx < 0 ? 'g3' : 'g1');
      // Tapered clear glass tumbler filled with golden honey-yuzu iced tea!
      for (let y = topY; y <= botY; y++) {
        const q = (y - topY) / (botY - topY);
        const hw = 16.5 - q * 3.0;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > botY - 4) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          if (Math.abs(u) > 0.88) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          const surf = 26 + Math.sin(u * 2.5 - t * Math.PI * 2) * 1.0;
          if (y < surf) { pt(x, y, u < -0.45 ? 'g3' : 'g2'); continue; }
          pt(x, y, ramp(['t0', 't1', 't2', 't3'], clamp(0.65 - u * 0.32 - (y - surf) * 0.015, 0, 1), x, y, 0.1));
        }
      }
      // Bright yellow floating yuzu citrus slice wheel with pale segments!
      const bob = Math.sin(t * Math.PI * 2) * 1.6;
      oval(cx - 2, 34 + bob, 9.2, 7.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.82) return 'y1';
        if (r > 0.7) return 'y2';
        const a = Math.atan2(v, u);
        if (Math.abs(Math.sin(a * 4)) < 0.12) return 'y2';
        return 't2';
      });
      // Translucent floating ice cube & sparkling rising fizz bubbles!
      rotOval(cx + 6, 46 - bob, 4.5, 4.0, 0.3, (x, y, u, v) => (u + v < -0.4) ? 'g3' : 'g2');
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        disc(cx - 9 + i * 6, 56 - u * 26, 1.3, 't3');
      }
      // Glass mouth rim + specular streak
      oval(cx, topY, 17, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? (v > 0 ? 'g3' : 'g1') : 'g2');
      line(23, 28, 25, 56, 'g3', 1.5);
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
return iced_yuzu_honey_tea_mono;
},
function(){
const balsa_glider_plane_mono = (() => {
  // 軽木のゴム飛ばし飛行機  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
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
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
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
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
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
    const n = steps || 36;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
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
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 7.5);
    const pitch = Math.sin(t * Math.PI / 12 - 0.5) * 0.05;
    const cx = 78, cy = 80 + bob;
    const K = 2.16;
    const P = (x, y) => rot(x * K, y * K + bob, cx, cy, pitch);

    // Back far wing (clean light woodgrain + engraved dark stripe)
    const bw = [P(28, 28), P(44, 17), P(51, 20), P(36, 33)];
    poly(bw, (x, y) => ink(0.88 - (y - 35) * 0.004, x, y, "grain"));
    poly([P(39, 20), P(45, 17), P(49, 19), P(43, 23)], (x, y) => ink(0.32, x, y, "hatch"));
    edgeLine(bw, 2, 0.8);

    // Tail vertical fin (woodcut crosshatched red racing stripe)
    const tf = [P(9, 29), P(17, 25), P(20, 38), P(12, 39)];
    poly(tf, (x, y) => ink(y < 68 + bob ? 0.42 : 0.25, x, y, "cross"));
    line(...P(11, 30), ...P(17, 27), 1, 0.8);
    edgeLine(tf, 2, 0.9);

    // Tail horizontal stabilizer
    const ts = [P(7, 40), P(19, 36), P(23, 39), P(11, 44)];
    poly(ts, (x, y) => ink(0.86, x, y, "grain"));
    edgeLine(ts, 2, 0.8);

    // Long slender cream balsa fuselage beam + twisted rubber band line
    const f0 = P(10, 41), f1 = P(57, 29);
    capsule(f0[0], f0[1], f1[0], f1[1], 4.8, (x, y, u, nd, dx, dy) =>
      nd > 0.72 ? 2 : dy < -0.25 ? 1 : ink(0.76 - dy * 0.35, x, y, "grain")
    );
    for (let i = 0; i < 8; i++) {
      const u = 0.14 + i * 0.1;
      const rx0 = f0[0] + (f1[0] - f0[0]) * u;
      const ry0 = f0[1] + (f1[1] - f0[1]) * u + 7;
      line(rx0, ry0, rx0 + 7.5, ry0 - 2 + ((i + t) % 2 === 0 ? 2.2 : -2.2), 2, 1.1);
    }

    // Front main swept balsa wing + engraved wing ribs & dark accent stripe
    const fw = [P(24, 36), P(36, 33), P(50, 46), P(38, 52)];
    poly(fw, (x, y) => ink(0.88 - ((x - 52) * 0.004), x, y, "grain"));
    poly([P(30, 41), P(42, 38), P(45, 42), P(34, 46)], (x, y) => ink(0.30, x, y, "hatch"));
    line(...P(28, 35), ...P(39, 46), 2, 0.7);
    line(...P(33, 34), ...P(44, 45), 2, 0.7);
    line(...P(26, 38), ...P(38, 50), 1, 1.1);
    edgeLine(fw, 2, 1.0);

    // Nose hub & spinning woodcut propeller blades
    const nPos = P(57, 29);
    ellipse(nPos[0], nPos[1], 6.4, 5.8, (x, y, u, v, d) => d > 0.75 ? 2 : ink(0.42 - u * 0.25 - v * 0.2, x, y, "hatch"));
    const pCen = P(60, 28);
    const spin = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      capsule(pCen[0], pCen[1], pCen[0] + Math.sin(a) * 8, pCen[1] + Math.cos(a) * 23, 2.8,
        (x, y, u, nd) => nd > 0.65 ? 2 : ink(0.82 - u * 0.35, x, y, "grain")
      );
    }
    ring(pCen[0], pCen[1], 8, 22, 0.6, 2, spin + 0.3, spin + 1.0);
    ellipse(pCen[0], pCen[1], 3.4, 3.4, 1);
    outlineInk(2);
    if (t % 12 < 8) {
      const wx = 18 + (t % 6) * 2;
      line(wx - 4, 52 + bob, wx + 8, 49 + bob, 2, 0.8);
      line(wx + 2, 108 + bob, wx + 14, 103 + bob, 2, 0.8);
    }

    return flush();
  };
})();
return balsa_glider_plane_mono;
},
function(){
const fencing_scoring_box_mono = (() => {
  // フェンシングの得点ランプ器  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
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
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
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
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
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
    const n = steps || 36;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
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
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const peak = ((t + 10) % 36) >= 8 && ((t + 10) % 36) <= 16;

    bez([24, 112], [14, 124], [28, 132], 3.5, 2, 16);
    bez([132, 112], [142, 124], [128, 132], 3.5, 2, 16);
    rrect(32, 114, 20, 12, 3, (x, y) => ink(y < 120 ? 0.55 : 0.25, x, y, "vert"));
    rrect(104, 114, 20, 12, 3, (x, y) => ink(y < 120 ? 0.55 : 0.25, x, y, "vert"));

    // Main sturdy dark scoring box housing (rich crosshatched metal!)
    rrect(22, 46, 112, 74, 10, (x, y, u, v) => {
      if (v < 0.12) return 1;
      if (v > 0.88) return ink(0.18, x, y, "cross");
      return ink(0.32 + (u < 0.08 ? 0.25 : 0) - (u > 0.92 ? 0.15 : 0), x, y, "cross");
    });
    rrect(30, 56, 96, 52, 6, (x, y, u, v) => (v < 0.08 || u < 0.03 || u > 0.97) ? 2 : ink(0.18, x, y, "hatch"));
    line(30, 50, 124, 50, 1, 1.0);

    // Left bezel & standby red lamp (darker hatch with louver lines)
    ellipse(56, 82, 23, 23, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.75 - (u + v) * 0.3, x, y, "vert"));
    ellipse(56, 82, 18.5, 18.5, (x, y, u, v, d) => {
      if (d > 0.90) return 2;
      if (Math.hypot(u + 0.34, v + 0.34) < 0.25) return 1;
      if (Math.abs(v - 0.32) < 0.08 || Math.abs(v + 0.30) < 0.08) return 2;
      return ink(0.34 - (u + v) * 0.18, x, y, "hatch");
    });

    // Right bezel & LIT green lamp (dazzling stark paper white with radial tick rays!)
    ellipse(100, 82, 23, 23, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.78 - (u + v) * 0.3, x, y, "vert"));
    ellipse(100, 82, 18.5, 18.5, (x, y, u, v, d) => {
      if (d > 0.90) return 2;
      if (hit) {
        if (d < (peak ? 0.65 : 0.48)) return 1;
        return ink(0.92 - d * 0.45, x, y, "stipple");
      }
      if (Math.hypot(u + 0.34, v + 0.34) < 0.20) return 1;
      return ink(0.28, x, y, "cross");
    });

    rrect(74, 98, 8, 7, 1, hit ? 1 : 2);
    rrect(68, 34, 20, 12, 3, (x, y, u) => ink(0.75 - u * 0.4, x, y, "vert"));
    outlineInk(3);

    if (hit) {
      const burst = t - 6;
      sparkle(100, 42 - Math.round((burst % 10)), peak ? 8 : 5);
      sparkle(126, 56, 6);
      line(100, 48, 100, 30, 2, 1.3);
      line(120, 58, 134, 44, 2, 1.3);
      line(124, 82, 138, 82, 2, 1.3);
    }

    return flush();
  };
})();
return fencing_scoring_box_mono;
},
function(){
const stained_glass_moon_charm_mono = (() => {
  // 三日月のステンド飾り  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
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
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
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
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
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
    const n = steps || 36;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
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
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const pivX = 78, pivY = 19;
    const P = (x, y) => rot(x, y, pivX, pivY, swing);

    ring(pivX, pivY, 6.5, 6.5, 1.8, 2);
    ring(pivX, pivY, 6.5, 6.5, 0.7, 1, Math.PI * 1.1, Math.PI * 1.6);
    const chEnd = P(78, 39);
    line(pivX, pivY + 6, chEnd[0], chEnd[1], 2, 1.6);

    const moonC = P(76, 82), cutC = P(93, 76);
    for (let y = 30; y < 136; y++) {
      for (let x = 28; x < 132; x++) {
        const d1 = Math.hypot(x - moonC[0], y - moonC[1]);
        const d2 = Math.hypot(x - cutC[0], y - cutC[1]);
        if (d1 <= 44 && d2 >= 31) {
          const lp = rot(x, y, pivX, pivY, -swing);
          const ang = Math.atan2(lp[1] - 82, lp[0] - 76);
          const rad = Math.hypot(lp[0] - 76, lp[1] - 82);
          const seg = Math.floor((ang + Math.PI) / 0.68);
          const seamA = Math.abs(((ang + Math.PI) % 0.68) - 0.34) > 0.305;
          const seamR = Math.abs(rad - 33.8) < 1.6;
          if (seamA || seamR || d1 > 41 || d2 < 34) px(x, y, 2);
          else {
            const inner = rad < 33.8;
            const modes = ["hatch", "rhatch", "cross", "stipple"];
            const lit = inner ? (seg % 2 === 0 ? 0.86 : 0.64) : (seg % 3 === 0 ? 0.56 : 0.30);
            px(x, y, ink(lit, x, y, modes[seg & 3]));
          }
        }
      }
    }

    const stTop = P(93, 58), stPos = P(95, 82);
    line(stTop[0], stTop[1], stPos[0], stPos[1], 2, 1.2);
    const sPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + swing;
      const rr = i % 2 === 0 ? 12.2 : 5.4;
      sPts.push([stPos[0] + Math.cos(a) * rr, stPos[1] + Math.sin(a) * rr]);
    }
    poly(sPts, (x, y) => ink(0.86 - (x - stPos[0]) * 0.02, x, y, "stipple"));
    edgeLine(sPts, 2, 1.2);

    const bdTop = P(72, 123), bdPos = P(72, 132);
    line(bdTop[0], bdTop[1], bdPos[0], bdPos[1] - 4, 2, 1.2);
    ellipse(bdPos[0], bdPos[1], 5.6, 7.2, (x, y, u, v, d) => d > 0.72 ? 2 : ink(0.75 - (u + v) * 0.3, x, y, "hatch"));
    outlineInk(2);

    if (Math.sin(t * Math.PI / 12) > 0.25) sparkle(...P(43, 67), 7);
    if (Math.sin((t + 16) * Math.PI / 12) > 0.25) sparkle(...P(102, 108), 6);

    return flush();
  };
})();
return stained_glass_moon_charm_mono;
},
function(){
const wooden_rain_wheel_mono = (() => {
  // 砂が鳴る回転木製ドラム  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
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
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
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
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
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
    const n = steps || 36;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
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
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const ang = (t / 48) * Math.PI * 2;
    const cx = 78, cy = 78;

    ellipse(cx + 4, cy + 6, 48, 48, (x, y) => ink(0.24, x, y, "cross"));
    ellipse(cx, cy, 48, 48, (x, y, u, v, d) => {
      if (d > 0.94) return 2;
      return ink(0.68 - u * 0.28 - v * 0.32, x, y, "grain");
    });
    for (let i = 0; i < 8; i++) {
      const a = ang + (i / 8) * Math.PI * 2;
      ellipse(cx + Math.cos(a) * 41, cy + Math.sin(a) * 41, 3.0, 3.0, 2);
      px(Math.round(cx + Math.cos(a) * 41 - 1), Math.round(cy + Math.sin(a) * 41 - 1), 1);
    }

    ellipse(cx, cy, 35.5, 35.5, (x, y, u, v, d) => {
      if (d > 0.92) return 2;
      if (u + v < -0.68) return 1;
      return ink(0.84 - d * 0.16, x, y, "stipple");
    });
    for (let i = 0; i < 4; i++) {
      const a = ang + i * (Math.PI / 2);
      capsule(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 2.8,
        (x, y, u, nd) => nd > 0.65 ? 2 : ink(0.55, x, y, "grain")
      );
    }
    ellipse(cx, cy, 7.8, 7.8, (x, y, u, v, d) => d > 0.72 ? 2 : ink(0.75 - u * 0.3, x, y, "grain"));

    for (let i = 0; i < 24; i++) {
      const seed = (i * 19 + 7) % 29;
      const fall = ((t * 3.0 + seed * 3.7) % 56) - 28;
      const sx = cx + Math.sin(seed * 1.3 + ang * 0.4) * 25;
      const sy = cy + fall;
      if (Math.hypot(sx - cx, sy - cy) < 32) ellipse(sx, sy, 1.5, 1.5, 2);
    }
    ellipse(cx, cy + 27, 20, 7.5, (x, y, u, v) => {
      if (Math.hypot(x - cx, y - cy) > 34) return 0;
      return ink(0.68 - v * 0.4, x, y, "stipple");
    });
    line(54, 63, 67, 50, 1, 1.3);
    outlineInk(3);

    const p1 = (t % 24) / 24;
    if (p1 < 0.85) {
      const rr = 52 + p1 * 15;
      ring(cx, cy, rr, rr, 1.0, 2, -0.55, 0.55);
      ring(cx, cy, rr, rr, 1.0, 2, Math.PI - 0.55, Math.PI + 0.55);
    }

    return flush();
  };
})();
return wooden_rain_wheel_mono;
},
function(){
const braided_hemp_cord_mono = (() => {
  // 撚り合わせた太い麻紐巻き  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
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
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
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
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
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
    const n = steps || 36;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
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
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20) * 6.5;
    const cx = 74, cy = 76;

    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 22 - layer * 20;
      const rx = 43 - layer * 3, ry = 22.5 - layer * 1.0;
      if (layer === 2) ellipse(cx, ly, rx - 10, ry - 6, (x, y) => ink(0.14, x, y, "cross"));
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const twist = Math.sin(a * 14 + layer * 1.8);
        ellipse(cx + Math.cos(a) * rx, ly + Math.sin(a) * ry, 10.0, 9.2, (x, y, u, v, d) => {
          if (d > 0.86) return 2;
          if (Math.abs(twist) > 0.82 && v > -0.15) return 2;
          return ink(0.76 - v * 0.34 - u * 0.16 + twist * 0.22, x, y, "hatch");
        });
      }
    }
    for (let i = 0; i <= 22; i++) {
      const a = 0.4 + (i / 22) * Math.PI * 1.65;
      const twist = Math.sin(a * 10);
      ellipse(cx + Math.cos(a) * 25, cy - 19 + Math.sin(a) * 13, 7.8, 7.0, (x, y, u, v, d) =>
        d > 0.84 ? 2 : ink(0.78 - v * 0.3 + twist * 0.24, x, y, "hatch")
      );
    }
    const tx = 125 + sway * 0.5, ty = 112 - Math.abs(sway) * 0.4;
    bez([106, 95], [119 + sway * 0.3, 95], [tx, ty], 7.2, (x, y, u, nd, dx, dy) =>
      nd > 0.8 ? 2 : ink(0.74 - dy * 0.32 + Math.sin(u * 18) * 0.22, x, y, "hatch")
    , 28);
    for (let k = -2; k <= 2; k++) {
      line(tx + 2, ty + k * 1.3, tx + 11 + sway * (0.25 + k * 0.08), ty + k * 4.2 + Math.sin(t * Math.PI / 10 + k) * 2.5, 2, 0.9);
    }
    capsule(32, 62, 37, 94, 4.4, (x, y, u, nd, dx) => nd > 0.72 ? 2 : ink(0.55 - dx * 0.35, x, y, "vert"));
    outlineInk(3);

    return flush();
  };
})();
return braided_hemp_cord_mono;
}
]);

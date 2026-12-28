window.pixelBatch("6331-mono",[
function(){
const matcha_warabi_cup_mono = (() => {
  // 黒蜜がけ抹茶わらび餅 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.1,"c0":0.242,"c1":0.417,"c2":0.63,"c3":0.804,"m0":0.184,"m1":0.328,"m2":0.525,"m3":0.705,"m4":0.884,"s0":0.105,"s1":0.209,"s2":0.37,"s3":0.874,"k0":0.529,"k1":0.732,"p0":0.365};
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
      const jig = Math.sin(t * Math.PI * 4) * 1.3;
      const cx = 36;
      // Bamboo toothpick pick leaning upper-right
      line(45, 31, 56, 12, 'k1', 1.8);
      line(46, 31, 57, 12, 'k0');
      // Small ceramic stoneware bowl
      for (let y = 40; y <= 62; y++) {
        const q = (y - 40) / 22;
        const hw = 24 * Math.sqrt(Math.max(0.28, 1 - q * q * 0.72));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > 59) { pt(x, y, 'c0'); continue; }
          if (y < 44 && Math.abs(u) > 0.2) { pt(x, y, u < 0 ? 'c3' : 'c1'); continue; }
          const speck = h2(x >> 1, y >> 1) > 0.88 ? -0.2 : 0;
          pt(x, y, ramp(['c0', 'c1', 'c2', 'c3'], clamp(0.65 - u * 0.42 - q * 0.22 + speck, 0, 1), x, y, 0.12));
        }
      }
      // Three plump translucent matcha warabi-mochi cubes jiggling smoothly!
      const cube = (bx, by, w, h, ph) => {
        const jx = Math.sin(t * Math.PI * 4 + ph) * 1.0;
        const jy = jig * (ph ? 0.6 : 1.0);
        rbox(bx + jx, by + jy, w, h, 3.5, (x, y, u, v) => {
          // Golden kinako powder flecks
          if (h2(x, y) > 0.88 && v < 0.2) return 'k1';
          // Glossy dark kuromitsu brown syrup drizzling over top!
          if (v < -0.15 + Math.sin(u * 4 + ph) * 0.28) {
            return (u + v < -0.65) ? 's3' : (u > 0.35) ? 's0' : 's1';
          }
          return ramp(['m0', 'm1', 'm2', 'm3', 'm4'], clamp(0.68 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.12);
        });
      };
      cube(cx - 10, 36, 9, 7.5, 0.8);
      cube(cx + 9, 36, 9, 7.5, 1.6);
      cube(cx, 27, 10.5, 8.2, 0);
      // Syrup gleam sparkle popping on top mochi
      if (Math.sin(t * Math.PI * 4) > 0.15) star(cx - 4, 23 + jig, 2, 's3', 'm4');
      // Subtle ceramic rim lip arc
      for (let i = -23; i <= 23; i++) {
        const u = i / 23;
        pt(cx + i, 40 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5, u < 0 ? 'c3' : 'c1');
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
return matcha_warabi_cup_mono;
},
function(){
const arched_cat_stretch_mono = (() => {
  // 背中を伸ばす猫のシルエット体 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.077,"c0":0.135,"c1":0.229,"c2":0.372,"c3":0.571,"r0":0.384,"r1":0.602,"e0":0.878};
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
      const arch = Math.sin(t * Math.PI * 2) * 3.8;
      const cat = (c) => ramp(['c0', 'c1', 'c2'], c, 0, 0, 0);
      // Front paws stretched forward low on ground-left
      cap(12, 57, 25, 53, 2.8, 3.0, 'c1');
      disc(11, 56, 3.0, 'c2');
      // Lowered chest curving up into high arched spine
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const x = 23 + u * 27;
        const y = 50 - Math.sin(u * Math.PI) * (20 + arch) - u * 11;
        const r = 6.2 - Math.abs(u - 0.5) * 1.4;
        disc(x, y, r, (px2, py2, dx, dy) => dy < -2 ? 'c2' : dy > 2 ? 'c0' : 'c1');
      }
      // Head lowered playfully near paws with pointed ears & glowing amber eye
      oval(21, 47 + arch * 0.15, 7.2, 6.2, (x, y, u, v) => v < -0.3 ? 'c2' : 'c1');
      poly([[16, 42], [14, 34], [21, 41]], 'c1');
      poly([[22, 42], [25, 35], [27, 42]], 'c0');
      pt(17, 47, 'e0'); pt(18, 47, 'e0');
      // High hind legs anchored on right
      cap(50, 39 - arch * 0.25, 55, 57, 4.5, 2.6, 'c0');
      disc(53, 57, 2.9, 'c1');
      cap(47, 41 - arch * 0.25, 48, 57, 3.8, 2.4, 'c1');
      // Expressive sweeping S-curved tail curled high at right
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const tx = 52 + Math.sin(u * Math.PI * 1.15) * 9;
        const ty = 37 - arch * 0.25 - u * 21;
        disc(tx, ty, 2.4 - u * 0.5, u > 0.6 ? 'c2' : 'c1');
      }
      // Bouncing crimson stretch-motion arcs hovering above the high arched back!
      const ry = 18 - arch * 0.8;
      for (const ox of [-9, 0, 9]) {
        line(36 + ox, ry - 4, 37 + ox * 0.7, ry + 1, Math.abs(ox) === 0 ? 'r0' : 'r1', 1.5);
      }
      // Subtle highlight curve down spine
      pt(35, 29 - arch * 0.7, 'c3'); pt(38, 28 - arch * 0.7, 'c3'); pt(41, 29 - arch * 0.7, 'c3');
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
return arched_cat_stretch_mono;
},
function(){
const sterile_forceps_jar_mono = (() => {
  // ピンセット立ての滅菌瓶 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.131,"g0":0.424,"g1":0.699,"g2":0.904,"g3":1,"l0":0.427,"l1":0.662,"l2":0.893,"s0":0.328,"s1":0.586,"s2":0.837,"s3":1};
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
      // Back jar rim lip
      oval(cx, 25, 16.5, 4.4, 'g1');
      // Two tall silver medical forceps standing crossed inside jar!
      const forceps = (ox, lean, topY) => {
        const bx = cx + ox * 0.3, by = 54;
        const tx = cx + ox + lean, ty = topY;
        line(bx - 1, by, tx - 3.5, ty, 's1', 1.8);
        line(bx + 1, by, tx + 3.5, ty, 's2', 1.8);
        // Finger ring loops atop forceps
        oval(tx - 4.2, ty - 2, 3.2, 3.6, (x, y, u, v) => Math.hypot(u, v) > 0.45 ? 's3' : 0);
        oval(tx + 4.2, ty - 2, 3.2, 3.6, (x, y, u, v) => Math.hypot(u, v) > 0.45 ? 's2' : 0);
      };
      forceps(-9, -4, 15);
      forceps(9, 4, 18);
      // Thick clear cylindrical glass sterilization jar
      for (let y = 25; y <= 61; y++) {
        const hw = 16.5;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          const wave = Math.sin(u * 2.8 + t * Math.PI * 2) * 1.4;
          if (y > 57) { pt(x, y, u < 0 ? 'g2' : 'g0'); continue; }
          if (Math.abs(u) > 0.85) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          if (y >= 41 + wave) {
            // Subtle liquid tint preserving forceps silhouette beneath
            const sub = (Math.abs(x - (cx - 4)) < 1.5 || Math.abs(x - (cx + 4)) < 1.5) && y < 54;
            pt(x, y, sub ? 's0' : ramp(['l0', 'l1', 'l2'], clamp(0.65 - u * 0.35 - (y - 41) * 0.02, 0, 1), x, y, 0.1));
          } else {
            // Clear upper glass
            if (Math.abs(u + 0.55) < 0.12) pt(x, y, 'g3');
            else if (Math.abs(x - (cx - 7)) < 1.4 || Math.abs(x - (cx + 7)) < 1.4) pt(x, y, 's2');
            else if ((y & 1) === 0 && Math.abs(u) < 0.72) pt(x, y, 'g2');
          }
        }
      }
      // Bright meniscus line on liquid surface
      for (let i = -14; i <= 14; i++) {
        const u = i / 14;
        pt(cx + i, 41 + Math.sin(u * 2.8 + t * Math.PI * 2) * 1.4, 'l2');
      }
      // Front glass rim lip
      for (let i = -16; i <= 16; i++) {
        const u = i / 16;
        const ry = 25 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.4;
        pt(cx + i, ry, 'g3'); pt(cx + i, ry + 1, 'g1');
      }
      // Crisp specular highlight + sparkling metal glint at tips!
      line(cx - 12, 31, cx - 12, 54, 'g3', 1.4);
      const gl = Math.sin(t * Math.PI * 4);
      if (gl > 0.1) star(cx - 15, 11, 2, 's2', 's3');
      else star(cx + 15, 14, 2, 's2', 's3');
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
return sterile_forceps_jar_mono;
},
function(){
const electric_milk_frother_mono = (() => {
  // 卓上の電動ミルク泡立て器 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.115,"s0":0.321,"s1":0.577,"s2":0.839,"s3":1,"b0":0.266,"b1":0.466,"b2":0.714,"w":0.985};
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
      const cx = 36;
      // Sturdy tabletop sleek silver base stand hint
      rbox(cx, 62, 11, 3.0, 1.5, (x, y, u, v) => v < 0 ? 's2' : 's0');
      // Ergonomic cylindrical silver handheld body
      rbox(cx, 25, 6.2, 13.5, 5.2, (x, y, u, v) => {
        if (v < -0.7) return 's3';
        return ramp(['s0', 's1', 's2', 's3'], clamp(0.62 - u * 0.52, 0, 1), x, y, 0.08);
      });
      // Power slide button pulsing blue when on
      rbox(cx, 20, 2.2, 4.0, 1.2, 'b1');
      pt(cx, 19, 'b2');
      // Slim metallic spinning shaft descending into whisk coil
      rect(cx - 1.3, 38, 2.6, 17, (x) => x < cx ? 's3' : 's0');
      // High-speed spinning spiral coil ring whisk at bottom
      const blur = Math.sin(t * Math.PI * 8);
      oval(cx, 54.5, 9.5 + Math.abs(blur) * 1.6, 3.8, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.45) return 0;
        const stripe = ((Math.round((u + blur) * 8)) & 1) === 0;
        return stripe ? 's3' : 's1';
      });
      // Swirling bright white milk foam bubbles dancing off whisk!
      for (let i = 0; i < 6; i++) {
        const u = (t + i / 6) % 1;
        const a = u * Math.PI * 2 + i;
        const rx = 10 + Math.sin(u * Math.PI) * 9;
        const bx = cx + Math.cos(a) * rx;
        const by = 54 + Math.sin(a * 0.5) * 4 - u * 8;
        disc(bx, by, 2.0 + (i % 2) * 1.1, 'w');
        if (i % 2 === 0) pt(bx + 1, by + 1, 'b2');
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
return electric_milk_frother_mono;
},
function(){
const wooden_jacobs_ladder_mono = (() => {
  // ぱたぱた返る板からくり mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.107,"w0":0.226,"w1":0.376,"w2":0.557,"w3":0.771,"r0":0.158,"r1":0.294,"r2":0.472};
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
      // Cascading Jacob's ladder: 4 wooden blocks flipping cleanly top-to-bottom!
      for (let i = 0; i < 4; i++) {
        const phase = Math.max(0, Math.min(1, ((t + 0.14) % 1) * 4 - i));
        const flip = Math.cos(phase * Math.PI);
        const h = Math.max(2.6, Math.abs(flip) * 5.6);
        const xOff = Math.sin(phase * Math.PI) * (i % 2 === 0 ? 8.5 : -8.5) + (i % 2 === 0 ? -2.2 : 2.2);
        const by = 15 + i * 13.5;
        // Shadow edge below block
        rbox(cx + xOff, by + 2.5, 16, h, 1.8, 'w0');
        // Wood block main face showing alternating light/dark wood side on flip!
        const lit = flip >= 0;
        rbox(cx + xOff, by, 16, h, 1.8, (x, y, u, v) => {
          if (Math.abs(u) > 0.78 || v > 0.75) return 'w0';
          return lit ? ramp(['w1', 'w2', 'w3'], clamp(0.65 - u * 0.25 - v * 0.25, 0, 1), x, y, 0.12)
                     : ramp(['w0', 'w1', 'w2'], clamp(0.55 - u * 0.2, 0, 1), x, y, 0.12);
        });
        // Three bright crimson woven ribbon straps crossing face & linking next block
        if (i % 2 === 0) {
          rect(cx + xOff - 10, by - h, 3.2, h * 2 + 1.5, 'r1');
          rect(cx + xOff + 6.8, by - h, 3.2, h * 2 + 1.5, 'r2');
        } else {
          rect(cx + xOff - 1.6, by - h, 3.2, h * 2 + 1.5, 'r2');
        }
        // Vertical connecting ribbons to block below
        if (i < 3) {
          const nextP = Math.max(0, Math.min(1, t * 4 - (i + 1)));
          const nOff = Math.sin(nextP * Math.PI) * ((i + 1) % 2 === 0 ? 7.5 : -7.5);
          if (i % 2 === 0) {
            line(cx + xOff - 8.4, by + h, cx + nOff - 8.4, by + 13.5 - 4, 'r0', 2.4);
            line(cx + xOff + 8.4, by + h, cx + nOff + 8.4, by + 13.5 - 4, 'r1', 2.4);
          } else {
            line(cx + xOff, by + h, cx + nOff, by + 13.5 - 4, 'r1', 2.6);
          }
        }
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
return wooden_jacobs_ladder_mono;
},
function(){
const brass_wax_seal_stamp_mono = (() => {
  // 月紋章の真鍮シーリング印 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.097,"w0":0.123,"w1":0.207,"w2":0.324,"w3":0.49,"w4":0.701,"b0":0.282,"b1":0.512,"b2":0.748,"b3":0.937};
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
      const tilt = Math.sin(t * Math.PI * 2) * 3.5;
      const cx = 36;
      // Tilted gleaming brass stamp head + engraved crescent moon emblem!
      const sy = 50;
      // Neck flare linking wooden handle to brass head
      cap(cx - tilt * 0.4, 34, cx + tilt * 0.3, 47, 5.5, 13, (x, y, s, d, rx) => ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - rx * 0.08, 0, 1), x, y, 0.1));
      // Thick cylindrical brass base disc
      oval(cx + tilt * 0.4, sy, 15.5, 9.2, (x, y, u, v) => {
        if (v < -0.1) return 'b2';
        return ramp(['b0', 'b1', 'b2'], clamp(0.65 - u * 0.3, 0, 1), x, y, 0.1);
      });
      // Visible tilted underside stamp face gleaming with engraved crescent moon!
      oval(cx + tilt * 0.5, sy + 2.5, 14.2, 8.2, (x, y, u, v) => {
        const dx = u - 0.12, dy = v;
        const inOuter = Math.hypot(u, v) < 0.62;
        const inCut = Math.hypot(dx - 0.22, dy + 0.05) < 0.52;
        if (inOuter && !inCut) return Math.sin(t * Math.PI * 4) > 0 ? 'b3' : 'b0';
        return ramp(['b0', 'b1', 'b2'], clamp(0.55 - u * 0.28 + v * 0.15, 0, 1), x, y, 0.08);
      });
      // Brass neck collar ring
      oval(cx - tilt * 0.4, 34, 6.2, 2.5, 'b2');
      // Rich turned dark mahogany wooden handle rising gracefully
      cap(cx - tilt * 0.5, 32, cx - tilt * 0.9, 17, 4.4, 8.8, (x, y, s, d, rx) => {
        return ramp(['w0', 'w1', 'w2', 'w3', 'w4'], clamp(0.62 - rx * 0.12, 0, 1), x, y, 0.1);
      });
      disc(cx - tilt * 0.9, 16, 8.6, (x, y, dx, dy) => ramp(['w0', 'w1', 'w2', 'w3', 'w4'], clamp(0.65 - (dx + dy) * 0.075, 0, 1), x, y, 0.12));
      // Glossy highlight dot on mahogany top & crescent sparkle
      rotOval(cx - tilt * 0.9 - 3, 12, 3.2, 1.5, -0.5, 'w4');
      star(cx + tilt * 0.5 - 5, sy + 3, Math.sin(t * Math.PI * 4) > 0 ? 3 : 2, 'b2', 'b3');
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
return brass_wax_seal_stamp_mono;
},
function(){
const rattan_magazine_basket_mono = (() => {
  // 籐編みの持ち手付き籠棚 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.111,"r0":0.235,"r1":0.388,"r2":0.569,"r3":0.771,"m0":0.432,"m1":0.409,"m2":0.761,"m3":0.561,"w":0.982};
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
      const sw = Math.sin(t * Math.PI * 2) * 1.2;
      const cx = 36;
      // Arched curved rattan carry handle rising from basket center
      for (let i = -18; i <= 18; i++) {
        const u = i / 18;
        const hx = cx + u * 21;
        const hy = 31 - Math.sqrt(Math.max(0, 1 - u * u)) * 18;
        disc(hx, hy, 2.5, (px2, py2, dx, dy) => dy < -0.5 ? 'r3' : dy > 1 ? 'r0' : 'r1');
      }
      // Colorful magazines peeking upward from inside basket
      const mag = (mx, my, w, h, ang, col) => {
        const dx = Math.sin(ang + sw * 0.02) * h;
        const dy = Math.cos(ang) * h;
        poly([[mx - w, my], [mx + w, my], [mx + w + dx, my - dy], [mx - w + dx, my - dy]], col);
        line(mx - w * 0.3 + dx * 0.7, my - dy * 0.7, mx + w * 0.5 + dx * 0.7, my - dy * 0.7, 'w', 1.4);
      };
      mag(cx - 10, 44, 7.5, 22, -0.14, 'm0');
      mag(cx + 1, 44, 8, 25, 0.04, 'm1');
      mag(cx + 11, 44, 7, 19, 0.16, 'm2');
      mag(cx - 3, 44, 6.5, 21, -0.05, 'm3');
      // Curved woven honey-brown rattan basket front body
      for (let y = 37; y <= 61; y++) {
        const q = (y - 37) / 24;
        const hw = 25 - q * 5.2;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Crisp woven basket crosshatch texture
          const cellX = (x + ((y >> 2) & 1) * 3) % 6;
          const cellY = y % 4;
          const weave = (cellX < 4 && cellY < 3) ? 0.16 : -0.22;
          const rim = y < 41 ? 0.25 : y > 58 ? -0.25 : 0;
          pt(x, y, ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.55 - u * 0.28 + weave + rim, 0, 1), x, y, 0.06));
        }
      }
      // Thick braided top rattan rim edge
      rbox(cx, 37, 25.5, 2.3, 1.5, (x, y, u, v) => v < 0 ? 'r3' : (Math.floor(x / 3) & 1) ? 'r1' : 'r2');
      // Glint sliding gently across rattan edge
      const gx = cx - 18 + t * 36;
      if (t < 0.85) pt(gx, 36, 'w');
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
return rattan_magazine_basket_mono;
},
function(){
const tuning_fork_resonance_mono = (() => {
  // 共鳴箱付き音叉の実験 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.106,"w0":0.226,"w1":0.38,"w2":0.57,"w3":0.765,"s0":0.332,"s1":0.586,"s2":0.858,"s3":1,"c0":0.492,"c1":0.809,"c2":0.972};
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
      const vib = Math.sin(t * Math.PI * 12) * 1.3;
      const cx = 36;
      // Warm wooden resonance box base with hollow opening on left front!
      rbox(cx, 53, 21, 9.5, 2.2, (x, y, u, v) => {
        if (v < -0.58) return 'w3';
        if (u > 0.65) return 'w0';
        return ramp(['w0', 'w1', 'w2'], clamp(0.55 - u * 0.25 - v * 0.22, 0, 1), x, y, 0.12);
      });
      // Dark resonant opening cavity on left face
      rbox(cx - 10, 54, 6.2, 5.2, 1.0, 'K');
      // Mounting socket collar on top of box
      rbox(cx + 2, 42, 4.2, 2.8, 1.0, 's0');
      // Upright silver tuning fork vibrating crisply!
      cap(cx + 2, 42, cx + 2, 33, 2.2, 2.2, 's1');
      // U-curve base
      for (let i = -8; i <= 8; i++) {
        const u = i / 8;
        disc(cx + 2 + u * 8.5, 33 - (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 5, 2.0, 's2');
      }
      // Left & right steel tines vibrating in opposite phase!
      cap(cx - 6.5, 30, cx - 6.5 + vib, 12, 2.0, 2.0, (x, y, s, d, rx) => rx < 0 ? 's3' : 's1');
      cap(cx + 10.5, 30, cx + 10.5 - vib, 12, 2.0, 2.0, (x, y, s, d, rx) => rx < 0 ? 's3' : 's1');
      // Expanding cyan soundwave arcs radiating from fork & box opening!
      for (let i = 0; i < 2; i++) {
        const u = (t * 2 + i * 0.5) % 1;
        const rad = 5 + u * 16;
        for (let a = -0.6; a <= 0.6; a += 0.08) {
          pt(cx + 12 + Math.cos(a) * rad, 20 + Math.sin(a) * rad, u < 0.5 ? 'c1' : 'c0');
          pt(cx - 8 - Math.cos(a) * rad, 20 + Math.sin(a) * rad, u < 0.5 ? 'c1' : 'c0');
        }
        // Opening wave arcs drifting left
        for (let a = 2.6; a <= 3.7; a += 0.14) {
          pt(cx - 12 + Math.cos(a) * (4 + u * 10), 54 + Math.sin(a) * (4 + u * 10), 'c2');
        }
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
return tuning_fork_resonance_mono;
},
function(){
const field_cassette_deck_mono = (() => {
  // 肩掛けの小型録音機 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.092,"d0":0.152,"d1":0.263,"d2":0.412,"s0":0.476,"s1":0.747,"s2":0.934,"s3":1,"r0":0.205,"r1":0.371,"r2":0.636,"b0":0.16,"b1":0.303,"y":0.792,"br":0.246};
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
      const cx = 36, cy = 41;
      // Shoulder strap arch hanging cleanly over top
      for (let i = -20; i <= 20; i++) {
        const u = i / 20;
        const sx = cx + u * 23;
        const sy = 25 - Math.sqrt(Math.max(0, 1 - u * u)) * 13;
        disc(sx, sy, 1.9, 'br');
      }
      // Rugged portable silver & black cassette recorder body
      rbox(cx, cy, 24, 17, 3.0, (x, y, u, v) => {
        if (v < -0.68) return 's2';
        if (v > 0.72) return 'd0';
        return Math.abs(u) > 0.85 || v < -0.35 ? 's1' : 'd1';
      });
      // Control buttons along upper silver bezel
      for (let i = 0; i < 4; i++) {
        rbox(18 + i * 6.5, 29, 2.5, 2.0, 0.5, i === 0 ? 'r1' : 'd0');
      }
      // VU recording meter pane with dancing red needle!
      rbox(50, 30, 6.2, 3.6, 0.8, 's3');
      const vu = Math.sin(t * Math.PI * 6) * 0.75;
      line(50, 33, 50 + Math.sin(vu) * 4.5, 28, 'r1');
      // Transparent cassette bay pane + twin spinning tape reels!
      rbox(cx - 2, 46, 15.5, 8.2, 1.4, 'b0');
      rbox(cx - 2, 46, 13.5, 6.2, 1.0, 'b1');
      const spin = t * Math.PI * 4;
      for (const rx of [cx - 9, cx + 5]) {
        disc(rx, 46, 4.4, 'K');
        disc(rx, 46, 3.1, 's2');
        for (let s = 0; s < 3; s++) {
          const a = spin + s * (Math.PI * 2 / 3);
          pt(rx + Math.cos(a) * 1.9, 46 + Math.sin(a) * 1.9, 'K');
        }
      }
      // Glowing red record LED blinking
      disc(52, 41, 1.8, Math.sin(t * Math.PI * 8) > -0.2 ? 'r1' : 'r0');
      // Speaker grille dots lower-right
      for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) pt(49 + gx * 2.5, 47 + gy * 2.5, 'K');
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
return field_cassette_deck_mono;
},
function(){
const retro_milk_box_mono = (() => {
  // 軒先の木製牛乳受け箱 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.107,"w0":0.232,"w1":0.392,"w2":0.589,"w3":0.776,"c0":0.742,"c1":0.919,"c2":1,"b0":0.289,"b1":0.508,"b2":0.809,"r0":0.372};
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
      const open = Math.max(0, Math.sin(t * Math.PI * 2)) * 12;
      const cx = 36;
      // Slanted wooden roof lid over milk box
      poly([[11, 22], [36, 13], [61, 22], [61, 26], [11, 26]], (x, y) => y < 19 ? 'w3' : y < 23 ? 'w2' : 'w0');
      // Outer warm wooden box frame
      rbox(cx, 44, 21, 19, 2.0, (x, y, u, v) => {
        if (Math.abs(u) > 0.85 || Math.abs(v) > 0.85) return u > 0 ? 'w0' : 'w2';
        return 'K';
      });
      // Interior dark cavity revealing two gleaming white glass milk bottles!
      rbox(cx, 44, 17, 15, 1.0, 'w0');
      for (const bx of [cx - 7, cx + 6]) {
        rbox(bx, 49, 5.2, 8.8, 2.2, (x, y, u) => u < -0.3 ? 'c2' : u > 0.4 ? 'c0' : 'c1');
        rect(bx - 2.6, 36, 5.2, 6, 'c1');
        rect(bx - 3.2, 34.5, 6.4, 2.2, bx < cx ? 'r0' : 'b1');
      }
      // Swinging white painted front door hinging open leftward!
      const doorW = 34 - open;
      const rightEdge = 19 + doorW;
      poly([[19, 28], [rightEdge, 28 + open * 0.2], [rightEdge, 59 - open * 0.2], [19, 59]], (x, y) => {
        const u = (x - 19) / Math.max(1, doorW);
        if (u < 0.08 || u > 0.92) return 'c0';
        return u < 0.35 ? 'c2' : 'c1';
      });
      // Iconic cobalt-blue milk bottle emblem painted on door face
      if (doorW > 18) {
        const ex = 19 + doorW * 0.5;
        rbox(ex, 45, Math.min(5, doorW * 0.16), 7, 1.8, 'b1');
        rect(ex - 2, 36, 4, 4, 'b0');
        // Handle knob on right side of door
        disc(rightEdge - 3.5, 44, 2.0, 'w1');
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
return retro_milk_box_mono;
}
]);

window.pixelBatch("6321-mono",[
function(){
const retro_tram_bell_car_mono = (() => {
  // 赤いレトロ路面車両 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.097,"r0":0.171,"r1":0.272,"r2":0.417,"r3":0.634,"c0":0.672,"c1":0.858,"c2":0.978,"g0":0.285,"g1":0.588,"g2":0.89,"y0":0.435,"y1":0.745,"y2":0.941,"s0":0.226,"s1":0.457,"s2":0.716,"sp":0.826};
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
      const bounce = Math.round(Math.sin(t * Math.PI * 8) * 0.9);
      const cx = 36, by = 40 + bounce;
      // Overhead diamond pantograph sparking blue!
      const pTop = 10 + bounce * 0.3;
      line(cx - 10, 24 + bounce, cx - 1, pTop + 6, 's0', 1.4);
      line(cx + 10, 24 + bounce, cx + 1, pTop + 6, 's0', 1.4);
      line(cx - 1, pTop + 6, cx - 9, pTop + 12, 's1', 1.4);
      line(cx - 9, pTop + 12, cx + 9, pTop + 12, 's2', 1.6);
      line(cx - 1, pTop + 6, cx + 9, pTop + 12, 's1', 1.4);
      rect(cx - 10, pTop + 4, 20, 2, 's2');
      // Crisp electric blue spark flashes at pantograph contact!
      const spark = Math.floor(t * 12) % 3 === 0;
      if (spark) {
        star(cx + Math.round(Math.sin(t * 25) * 4), pTop + 4, 3, 'sp', 'c2');
      }
      // Subtle rail line underneath
      rect(8, 62, 56, 2, 's1');
      // Rounded vintage arched cream-silver roof
      rbox(cx, 25 + bounce, 22, 4.2, 3.2, (x, y, u, v) => v < -0.3 ? 's2' : 's1');
      // Tram car body (cream upper glass band, red lower skirt)
      rbox(cx, by, 23, 13, 3.5, (x, y, u, v) => {
        if (v < -0.15) return u > 0.65 ? 'c0' : u < -0.55 ? 'c2' : 'c1';
        if (v < -0.02) return 'y1';
        return ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.62 - u * 0.25 - v * 0.25, 0, 1), x, y, 0.08);
      });
      // Three large panoramic sky-blue tram glass panes
      for (const wx of [cx - 13, cx, cx + 13]) {
        rbox(wx, 33 + bounce, 5.2, 4.6, 1.4, (x, y, u, v) => (u + v < -0.35) ? 'g2' : (u > 0.4) ? 'g0' : 'g1');
      }
      // Glowing round vintage headlight + tiny brass bumper bell!
      disc(cx - 18, 45 + bounce, 3.6, 'y1');
      disc(cx - 18, 45 + bounce, 2.2, 'y2');
      rbox(cx - 23, 51 + bounce, 2.4, 2.8, 1.0, (x, y, u, v) => v < 0 ? 'y2' : 'y0');
      // Undercarriage chassis + spinning steel wheels
      rbox(cx, 54 + bounce, 20, 3.2, 1.2, 's0');
      for (const wx of [cx - 12, cx + 12]) {
        disc(wx, 57, 4.8, 's0');
        disc(wx, 57, 2.8, (x, y, dx, dy) => (Math.floor(t * 8 + dx + dy) & 1) ? 's2' : 's1');
        pt(wx, 57, 'K');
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
return retro_tram_bell_car_mono;
},
function(){
const stamina_wheel_ring_mono = (() => {
  // 緑の円形スタミナ輪 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.111,"d0":0.167,"d1":0.27,"g0":0.343,"g1":0.607,"g2":0.848,"g3":0.972,"w":1};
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
      // Smoothly drains then zips back to full, popping a bright white ring flash!
      let pct;
      if (t < 0.45) pct = 1 - (t / 0.45) * 0.72;
      else if (t < 0.80) pct = 0.28 + ((t - 0.45) / 0.35) * 0.72;
      else pct = 1.0;
      const burst = t >= 0.80 ? (t - 0.80) / 0.20 : 0;
      const cx = 36, cy = 36;
      const rOut = 23, rIn = 13.8;
      // Crisp outer burst halo when refilled to 100%!
      if (burst > 0 && burst < 0.9) {
        const br = 24 + burst * 5.2;
        for (let y = 6; y < 66; y++) for (let x = 6; x < 66; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (Math.abs(d - br) < 1.1) pt(x, y, burst < 0.45 ? 'w' : 'g3');
        }
        star(cx, 8, burst < 0.5 ? 2 : 1, 'g2', 'w');
      }
      // Circular stamina gauge track + vibrant emerald progress arc
      for (let y = 10; y < 62; y++) {
        for (let x = 10; x < 62; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d < rIn || d > rOut) continue;
          if (d < rIn + 2 || d > rOut - 2) {
            pt(x, y, d > rOut - 2 ? 'd0' : 'd1');
            continue;
          }
          // Angle clockwise starting from top (-PI/2)
          let ang = Math.atan2(dy, dx) + Math.PI / 2;
          if (ang < 0) ang += Math.PI * 2;
          const frac = ang / (Math.PI * 2);
          if (frac <= pct) {
            const bright = (burst > 0 && burst < 0.4) ? 0.95 : (rOut - d) / (rOut - rIn);
            pt(x, y, bright > 0.72 ? 'g3' : bright > 0.35 ? 'g2' : frac > pct - 0.12 ? 'g3' : 'g1');
          } else {
            pt(x, y, 'd0');
          }
        }
      }
      // Leading tip white highlight cap on arc
      if (pct < 0.99) {
        const tipA = pct * Math.PI * 2 - Math.PI / 2;
        disc(cx + Math.cos(tipA) * 19.2, cy + Math.sin(tipA) * 19.2, 2.5, 'w');
      }
      // Clean center lightning stamina icon (game UI clarity!)
      poly([[cx + 3, cy - 8], [cx - 6, cy + 1], [cx, cy + 1], [cx - 3, cy + 8], [cx + 6, cy - 1], [cx, cy - 1]], pct > 0.4 ? 'g2' : 'd1');
      if (pct > 0.4) pt(cx + 1, cy - 4, 'w');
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
return stamina_wheel_ring_mono;
},
function(){
const glass_clock_pavilion_mono = (() => {
  // 硝子屋根の時計あずまや mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.14,"w0":0.646,"w1":0.881,"w2":1,"g0":0.386,"g1":0.653,"g2":0.876,"g3":0.981,"s0":0.321,"s1":0.53,"s2":0.772,"c0":0.384,"c1":0.725,"c2":0.95};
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
      // Stepped circular stone garden plinth
      rbox(cx, 62, 24, 3.2, 1.5, (x, y, u, v) => v < -0.3 ? 's2' : v > 0.4 ? 's0' : 's1');
      rbox(cx, 57, 20, 3.0, 1.5, (x, y, u, v) => v < -0.3 ? 's2' : 's0');
      // Airy translucent interior back columns
      rect(cx - 11, 37, 2.2, 19, 'w0');
      rect(cx + 9, 37, 2.2, 19, 'w0');
      // Curved pale-blue glass dome roof with moving diagonal sunlight reflection
      const refl = -1 + ((t * 2) % 2);
      for (let y = 17; y <= 35; y++) {
        const q = (35 - y) / 18;
        const hw = 21 * Math.sqrt(Math.max(0, 1 - q * q * 0.92));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rib = Math.abs(u) < 0.06 || Math.abs(Math.abs(u) - 0.5) < 0.055;
          if (rib) { pt(x, y, u < 0 ? 'w2' : 'w1'); continue; }
          const sun = Math.abs(u - refl * 0.65) < 0.22;
          pt(x, y, sun ? 'g3' : u > 0.45 ? 'g0' : u < -0.25 ? 'g2' : 'g1');
        }
      }
      // White wrought-iron cornice ring
      rbox(cx, 35, 22, 2.4, 1.2, (x, y, u, v) => v < 0 ? 'w2' : 'w0');
      // Foreground slender iron columns & scalloped balustrade rail
      for (const px of [cx - 18, cx - 7, cx + 6, cx + 17]) {
        rect(px - 1.2, 37, 2.6, 19, (x) => x < px ? 'w2' : 'w0');
      }
      // Balustrade rail & vertical pickets (leaving center archway open)
      rbox(cx - 12.5, 48, 5.5, 1.2, 0.5, 'w2');
      rbox(cx + 11.5, 48, 5.5, 1.2, 0.5, 'w2');
      for (const bx of [cx - 15, cx - 12, cx - 9, cx + 9, cx + 12, cx + 15]) {
        rect(bx, 48, 1.2, 8, 'w1');
      }
      // Crown turret holding round gold-rimmed clock with spinning hands!
      rbox(cx, 16, 6.2, 3.2, 1.5, 'w1');
      disc(cx, 13, 6.2, (x, y, dx, dy) => dx + dy < -1 ? 'c2' : 'c0');
      disc(cx, 13, 4.4, 'w2');
      const mA = t * Math.PI * 2 - Math.PI / 2;
      const hA = t * Math.PI * 0.5 - Math.PI / 2;
      line(cx, 13, cx + Math.cos(mA) * 3.6, 13 + Math.sin(mA) * 3.6, 'K');
      line(cx, 13, cx + Math.cos(hA) * 2.4, 13 + Math.sin(hA) * 2.4, 'c0');
      pt(cx, 13, 'K');
      pt(cx, 6, 'c2');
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
return glass_clock_pavilion_mono;
},
function(){
const lunar_chakram_ring_mono = (() => {
  // 銀月の双刃チャクラム mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.105,"s0":0.334,"s1":0.588,"s2":0.838,"s3":0.98,"c0":0.404,"c1":0.681,"c2":0.932,"g0":0.175,"g1":0.327};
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
      const spin = t * Math.PI * 2;
      const cx = 36, cy = 36;
      // Swirling icy-cyan magic arc trail orbiting around weapon
      for (let i = 0; i < 45; i++) {
        const a = spin - i * 0.085;
        const r = 24.5;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i < 16) disc(px, py, 2.0, 'c2');
        else if (i < 30) pt(px, py, 'c1');
        else if ((i & 1) === 0) pt(px, py, 'c0');
      }
      // Circular forged silver throwing ring with outer bevelled twin blades
      for (let y = 10; y <= 62; y++) {
        for (let x = 10; x <= 62; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d < 11.5 || d > 22.8) continue;
          const a = Math.atan2(dy, dx);
          // Crescent moon notches engraved on spinning ring
          const moon = Math.cos((a - spin) * 2);
          if (d > 19.6) {
            // Razor-sharp outer cutting bevel
            pt(x, y, Math.cos(a - spin + 0.5) > 0.2 ? 's3' : 's2');
            continue;
          }
          if (d > 15.2 && moon > 0.55) {
            // Glowing pale-blue carved crescent runes
            pt(x, y, 'c2');
            continue;
          }
          // Leather-wrapped dark grip band opposite sides
          if (Math.abs(Math.sin(a - spin)) < 0.24 && d < 18.2) {
            pt(x, y, ((Math.round(a * 16) & 1) === 0) ? 'g1' : 'g0');
            continue;
          }
          const lit = 0.55 - 0.35 * Math.cos(a + 0.9);
          pt(x, y, ramp(['s0', 's1', 's2', 's3'], clamp(lit, 0, 1), x, y, 0.12));
        }
      }
      // Two sleek curved twin crescent blades sweeping around perimeter
      for (let k = 0; k < 2; k++) {
        const baseA = spin + k * Math.PI;
        const pts = [];
        for (let s = 0; s <= 6; s++) {
          const u = s / 6;
          const aa = baseA - 0.55 + u * 0.95;
          const rr = 20.5 + Math.sin(u * Math.PI) * 6.5;
          pts.push([cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr]);
        }
        for (let s = 6; s >= 0; s--) {
          const u = s / 6;
          const aa = baseA - 0.45 + u * 0.72;
          pts.push([cx + Math.cos(aa) * 19.5, cy + Math.sin(aa) * 19.5]);
        }
        poly(pts, k === 0 ? 's3' : 's2');
      }
      // Sparkling star glint chasing leading edge
      star(cx + Math.cos(spin) * 26, cy + Math.sin(spin) * 26, 2, 'c1', 's3');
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
return lunar_chakram_ring_mono;
},
function(){
const dewdrop_fern_spiral_mono = (() => {
  // 朝露光るゼンマイの渦 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.13,"f0":0.258,"f1":0.436,"f2":0.634,"f3":0.807,"f4":0.957,"b0":0.258,"b1":0.397,"d0":0.427,"d1":0.704,"d2":0.934,"d3":1};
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
      const fR = ['f0', 'f1', 'f2', 'f3', 'f4'];
      // Unfurling small side leaflets at base of fern stem
      const leaflet = (x, y, ang, l, w) => {
        rotOval(x + Math.cos(ang) * l * 0.5, y + Math.sin(ang) * l * 0.5, l * 0.5, w, ang, (px2, py2, u, v) => v < 0 ? 'f3' : 'f1');
      };
      leaflet(26, 56, -2.55 + sway * 0.04, 15, 3.6);
      leaflet(33, 52, -0.45 + sway * 0.04, 14, 3.4);
      leaflet(27, 46, -2.7 + sway * 0.04, 11, 2.8);
      // Graceful curved stem + tightly coiled fiddlehead spiral
      for (let i = 0; i <= 65; i++) {
        const u = i / 65;
        let x, y, r;
        if (u < 0.35) {
          const s = u / 0.35;
          x = 28 + Math.sin(s * 1.1) * 5 + sway * s * 0.6;
          y = 63 - s * 30;
          r = 4.6 - s * 0.7;
        } else {
          const s = (u - 0.35) / 0.65;
          const ang = -Math.PI + s * Math.PI * 2.55;
          const rad = 16.5 * (1 - s * 0.78);
          x = 39 + sway + Math.cos(ang) * rad;
          y = 29 + Math.sin(ang) * rad;
          r = 3.9 - s * 2.1;
        }
        disc(x, y, r, (px2, py2, dx, dy) => {
          const ridge = (i % 4 === 0) ? -0.18 : 0;
          return ramp(fR, clamp(0.62 - dy * 0.14 - dx * 0.08 + ridge, 0, 1), px2, py2, 0.1);
        });
        if (i % 9 === 0 && u > 0.3 && u < 0.85) pt(x, y, 'b1');
      }
      // Tender plump crystal-clear morning dewdrop perched on top curve!
      const dx = 39 + sway * 1.1, dy = 10.5;
      const wob = Math.sin(t * Math.PI * 4) * 0.7;
      oval(dx, dy, 4.5 + wob * 0.5, 4.8 - wob * 0.4, (x, y, u, v) => {
        if (Math.hypot(u + 0.35, v + 0.38) < 0.35) return 'd3';
        if (v > 0.35) return 'd2';
        return ramp(['d0', 'd1', 'd2'], clamp(0.65 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.08);
      });
      // Sunrise sparkle popping on dewdrop
      if (Math.sin(t * Math.PI * 4) > 0.1) star(dx - 3, dy - 3, 2, 'd2', 'd3');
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
return dewdrop_fern_spiral_mono;
},
function(){
const leather_stitch_awl_mono = (() => {
  // 革細工の丸柄千枚通し mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.106,"w0":0.175,"w1":0.305,"w2":0.465,"w3":0.662,"w4":0.845,"b0":0.33,"b1":0.597,"b2":0.873,"s0":0.339,"s1":0.6,"s2":0.857,"s3":1,"g":0.945};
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
      const push = Math.sin(t * Math.PI * 2) * 3.0;
      const dx = Math.cos(0.78) * push, dy = Math.sin(0.78) * push;
      // Round turned wooden handle (top-left -> center)
      cap(17 + dx, 18 + dy, 33 + dx, 34 + dy, 9.2, 5.2, (x, y, s, d, rx, ry) => {
        const grain = Math.sin((s * 9) + rx * 0.5) * 0.08;
        const lit = 0.62 - (rx + ry) * 0.09 + grain;
        return ramp(['w0', 'w1', 'w2', 'w3', 'w4'], clamp(lit, 0, 1), x, y, 0.12);
      });
      // Brass ferrule collar joining handle & steel blade
      cap(33 + dx, 34 + dy, 38 + dx, 39 + dy, 4.6, 3.3, (x, y, s, d, rx, ry) => (rx + ry) < -0.5 ? 'b2' : (rx + ry) > 1.2 ? 'b0' : 'b1');
      // Sharp tapered forged steel awl needle pointing down-right
      cap(38 + dx, 39 + dy, 58 + dx, 59 + dy, 2.3, 0.5, (x, y, s, d, rx, ry) => (rx + ry) < -0.2 ? 's3' : (rx + ry) > 0.7 ? 's0' : 's1');
      line(39 + dx, 39 + dy, 56 + dx, 56 + dy, 's3');
      // Handle dome highlight
      rotOval(16 + dx, 16 + dy, 3.6, 1.9, -0.78, 'w4');
      // Small golden sparkle glint hovering at tip
      const gl = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      star(59 + dx, 59 + dy, gl > 0.45 ? 3 : 2, 'b2', 's3');
      if (gl > 0.6) pt(55 + dx, 52 + dy, 'g');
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
return leather_stitch_awl_mono;
},
function(){
const teacup_cloud_sprite_mono = (() => {
  // 湯呑みに住む雲の精 mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.129,"c0":0.548,"c1":0.818,"c2":0.952,"c3":1,"b0":0.251,"b1":0.41,"b2":0.616,"p0":0.728,"t0":0.367,"t1":0.565,"s0":0.827,"s1":0.954};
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
      const bob = Math.sin(t * Math.PI * 2) * 2.2;
      const blink = (frame % 48) >= 34 && (frame % 48) <= 37;
      const cx = 36;
      // Back teacup rim
      oval(cx, 37, 19, 5.5, 'b0');
      // Fluffy white cloud sprite peeking up out of teacup!
      const sy = 27 + bob;
      disc(cx, sy, 13.5, (x, y, dx, dy) => dy > 6 ? 'c1' : dy < -4 ? 'c3' : 'c2');
      disc(cx - 10, sy + 2, 8.2, (x, y, dx, dy) => dy > 4 ? 'c1' : 'c3');
      disc(cx + 10, sy + 2, 8.2, (x, y, dx, dy) => dy > 4 ? 'c1' : 'c2');
      disc(cx - 5, sy - 9, 7.2, 'c3');
      disc(cx + 6, sy - 8, 6.5, (x, y, dx, dy) => dx > 2 ? 'c2' : 'c3');
      // Cute rosy cheeks & blinking eyes
      disc(cx - 8, sy + 3, 2.2, 'p0'); disc(cx + 8, sy + 3, 2.2, 'p0');
      if (blink) {
        line(cx - 7, sy, cx - 3, sy, 'K', 1.4);
        line(cx + 3, sy, cx + 7, sy, 'K', 1.4);
      } else {
        disc(cx - 5, sy, 2.0, 'K'); pt(cx - 5.5, sy - 0.8, 'c3');
        disc(cx + 5, sy, 2.0, 'K'); pt(cx + 4.5, sy - 0.8, 'c3');
      }
      pt(cx, sy + 2.5, 'K');
      // Tiny green tea surface peeking at front rim
      oval(cx, 38, 17, 4.2, 't1');
      // Japanese ceramic yunomi teacup front body
      for (let y = 37; y <= 61; y++) {
        const q = (y - 37) / 24;
        const hw = 18.8 - q * 5.2;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > 58) { pt(x, y, u < 0 ? 'c1' : 'c0'); continue; }
          // Cobalt wave stripe pattern
          const stripe = (y > 42 && y < 47) || (y > 51 && y < 53);
          if (stripe) pt(x, y, u > 0.45 ? 'b0' : u < -0.35 ? 'b2' : 'b1');
          else pt(x, y, ramp(['c0', 'c1', 'c2', 'c3'], clamp(0.75 - u * 0.42 - q * 0.15, 0, 1), x, y, 0.08));
        }
      }
      // Front teacup lip
      for (let i = -18; i <= 18; i++) {
        const u = i / 18;
        const ry = 37 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
        pt(cx + i, ry, u < 0 ? 'c3' : 'c1');
        pt(cx + i, ry + 1, 'b1');
      }
      // Tiny steam wisps swaying up from sprite
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 0.5) % 1;
        const mx = cx + (i === 0 ? -15 : 15) + Math.sin(u * Math.PI * 2) * 2;
        const my = 20 - u * 10;
        if (u < 0.85) disc(mx, my, 2.0 - u * 0.9, 's1');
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
return teacup_cloud_sprite_mono;
},
function(){
const clockmaker_apprentice_mono = (() => {
  // 拡大鏡の時計見習い mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.106,"sk0":0.533,"sk1":0.719,"sk2":0.884,"h0":0.158,"h1":0.266,"h2":0.417,"v0":0.206,"v1":0.353,"v2":0.52,"w0":0.692,"w1":0.911,"w2":1,"g0":0.373,"g1":0.656,"g2":0.892,"gl":0.885,"s0":0.521};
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
      const lift = Math.sin(t * Math.PI * 2) * 2.0;
      const cx = 33;
      // Shoulders in white shirt + forest-green buttoned vest
      rbox(cx, 54, 15, 11, 6, (x, y, u) => Math.abs(u) > 0.35 ? (u > 0.6 ? 'v0' : 'v1') : 'w1');
      poly([[cx - 9, 43], [cx - 3, 55], [cx - 14, 60]], 'v1');
      poly([[cx + 9, 43], [cx + 3, 55], [cx + 14, 60]], 'v0');
      // Brass vest buttons & folded cuffs
      pt(cx, 54, 'g2'); pt(cx, 59, 'g2');
      // Warm head & tousled brown hair
      oval(cx, 28, 12.5, 13, (x, y, u, v) => ramp(['sk0', 'sk1', 'sk2'], clamp(0.68 - u * 0.25 - v * 0.22, 0, 1), x, y, 0.08));
      oval(cx, 19, 13.8, 8.2, (x, y, u, v) => v < -0.35 ? 'h2' : u > 0.4 ? 'h0' : 'h1');
      poly([[cx - 13, 18], [cx - 16, 29], [cx - 9, 25]], 'h1');
      poly([[cx + 13, 18], [cx + 15, 29], [cx + 9, 25]], 'h0');
      // Strap & brass magnifying loupe strapped over right eye!
      line(cx - 12, 24, cx + 12, 27, 'h0', 1.6);
      disc(cx + 5.5, 28, 5.2, (x, y, dx, dy) => dx + dy < -1 ? 'g2' : 'g0');
      disc(cx + 5.5, 28, 3.4, (x, y, dx, dy) => dx + dy < -0.8 ? 'w2' : 'gl');
      // Left friendly eye & gentle smile
      disc(cx - 5, 29, 2.1, 'K'); pt(cx - 5.5, 28.2, 'w2');
      line(cx - 3, 35, cx + 2, 35.5, 'sk0'); pt(cx + 3, 34.5, 'sk0');
      // Right arm raised holding delicate steel tweezers & golden gear!
      cap(cx + 11, 50, 50, 42 + lift, 4.0, 3.2, 'w1');
      disc(50, 42 + lift, 3.2, 'sk1');
      // Tweezers prongs reaching toward gear
      line(50, 41 + lift, 54, 30 + lift, 's0', 1.4);
      line(52, 41 + lift, 56, 30 + lift, 'w0', 1.4);
      // Gleaming miniature gold clockwork gear turning gently
      const gx = 55, gy = 25 + lift;
      const ga = t * Math.PI * 2;
      for (let i = 0; i < 8; i++) {
        const a = ga + i * (Math.PI / 4);
        disc(gx + Math.cos(a) * 5.2, gy + Math.sin(a) * 5.2, 1.5, 'g2');
      }
      disc(gx, gy, 4.4, (x, y, dx, dy) => dx + dy < -1 ? 'g2' : 'g1');
      disc(gx, gy, 1.8, 'K');
      if (Math.sin(t * Math.PI * 4) > 0.3) star(gx + 5, gy - 5, 2, 'g1', 'g2');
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
return clockmaker_apprentice_mono;
},
function(){
const dark_mode_moon_bar_mono = (() => {
  // 月太陽のテーマ切替バー mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.101,"d0":0.131,"d1":0.241,"d2":0.387,"l0":0.562,"l1":0.747,"l2":0.913,"s0":0.524,"s1":0.742,"s2":0.928,"m0":0.648,"m1":0.898,"m2":1};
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
      // Smooth toggle sliding back & forth between Day (left) and Night (right)
      const p = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      const isNight = p > 0.5;
      const cx = 36, cy = 36;
      // Pill switch track with soft bevel & dynamic Day/Night backdrop!
      rbox(cx, cy, 29, 14.5, 14, (x, y, u, v) => {
        if (Math.abs(u) > 0.9 || Math.abs(v) > 0.85) return isNight ? 'd0' : 'l0';
        const mix = bayer(x, y);
        if (mix < p) {
          // Night indigo sky + tiny twinkling stars
          if ((x === 21 && y === 29) || (x === 29 && y === 39) || (x === 16 && y === 41)) return 'm2';
          return v < -0.2 ? 'd1' : 'd0';
        }
        // Day sky blue + soft cloud puff
        if (Math.hypot(u - 0.45, v - 0.25) < 0.25 || Math.hypot(u - 0.25, v - 0.35) < 0.22) return 'm2';
        return v < -0.2 ? 'l2' : 'l1';
      });
      // Sliding circular knob morphing from Golden Sun -> Silver Crescent Moon!
      const kx = Math.round(23 + p * 26);
      // Drop shadow inside track
      disc(kx, cy + 2, 10.6, isNight ? 'd0' : 'l0');
      disc(kx, cy, 10.5, (x, y, dx, dy) => {
        if (!isNight) {
          if (Math.hypot(dx + 3, dy + 3) < 4.5) return 's2';
          return ramp(['s0', 's1', 's2'], clamp(0.65 - (dx + dy) * 0.05, 0, 1), x, y, 0.1);
        }
        // Silver full sphere carved into bright crescent moon!
        if (Math.hypot(dx - 3.6, dy + 2.2) < 6.8) return 'd1';
        return ramp(['m0', 'm1', 'm2'], clamp(0.75 - dx * 0.06, 0, 1), x, y, 0.1);
      });
      // Crisp solar rays when in Day state
      if (p < 0.45) {
        for (let i = 0; i < 8; i++) {
          const a = t * Math.PI * 2 + i * (Math.PI / 4);
          pt(kx + Math.cos(a) * 12.8, cy + Math.sin(a) * 12.8, 's2');
        }
      } else {
        star(kx - 14, cy - 5, 1, 'm1', 'm2');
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
return dark_mode_moon_bar_mono;
},
function(){
const sleeping_red_fox_mono = (() => {
  // 丸まって眠る子キツネ mono (1-bit woodcut engraving, 2 colors only)
  const S = 156;
  const LUM = {"K":0.106,"f0":0.266,"f1":0.403,"f2":0.56,"f3":0.729,"f4":0.859,"c0":0.701,"c1":0.884,"c2":0.988,"r0":0.677,"z":0.725};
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
      const br = Math.sin(t * Math.PI * 2) * 1.4;
      const cx = 36, cy = 41;
      // Curled plump orange back rising smoothly with breath
      oval(cx - 2, cy - br * 0.4, 23, 15.5 + br * 0.7, (x, y, u, v) => {
        if (v > 0.45) return 'f0';
        return ramp(['f0', 'f1', 'f2', 'f3', 'f4'], clamp(0.68 - v * 0.55 - u * 0.22, 0, 1), x, y, 0.14);
      });
      // Tucked head resting left-front
      oval(cx - 11, cy + 1 + br * 0.2, 11.5, 9.2, (x, y, u, v) => {
        if (v > 0.18 && u < 0.3) return 'c2';
        return ramp(['f1', 'f2', 'f3'], clamp(0.68 - v * 0.4, 0, 1), x, y, 0.1);
      });
      // Triangular fox ears twitching subtly!
      const earBob = br * 0.5;
      poly([[cx - 20, cy - 5 + earBob], [cx - 22, cy - 17 + earBob], [cx - 12, cy - 9 + earBob]], 'f2');
      poly([[cx - 18, cy - 7 + earBob], [cx - 20, cy - 14 + earBob], [cx - 14, cy - 9 + earBob]], 'r0');
      poly([[cx - 8, cy - 6 - earBob * 0.5], [cx - 4, cy - 18 - earBob * 0.5], [cx + 2, cy - 8 - earBob * 0.5]], 'f1');
      poly([[cx - 6, cy - 7 - earBob * 0.5], [cx - 4, cy - 14 - earBob * 0.5], [cx, cy - 8 - earBob * 0.5]], 'r0');
      // Peacefully closed curved sleeping eye + tiny nose button
      line(cx - 14, cy + 1, cx - 10, cy + 2, 'K');
      disc(cx - 19, cy + 4, 1.8, 'K');
      // Fluffy oversized curled tail sweeping across front & wrapping white tip over nose!
      cap(cx + 18, cy + 4, cx - 2, cy + 13, 8.2, 8.8, (x, y, s, d, dx, dy) => {
        return ramp(['f0', 'f1', 'f2', 'f3'], clamp(0.66 - dy * 0.12, 0, 1), x, y, 0.14);
      });
      // Fluffy cream tail tip tucked near muzzle
      oval(cx - 10, cy + 11, 8.5, 5.8, (x, y, u, v) => v < -0.25 ? 'c2' : v > 0.45 ? 'c0' : 'c1');
      poly([[cx - 17, cy + 11], [cx - 22, cy + 8], [cx - 16, cy + 6]], 'c2');
      // Tiny drifting sleepy Z sparkle rising upward
      const zu = t;
      const zx = 47 + Math.sin(zu * Math.PI * 2) * 2.5;
      const zy = 25 - zu * 11;
      if (zu < 0.85) {
        rect(zx, zy, 5, 1.5, 'z'); line(zx + 4, zy, zx, zy + 4, 'z', 1.4); rect(zx, zy + 4, 5, 1.5, 'z');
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
return sleeping_red_fox_mono;
}
]);

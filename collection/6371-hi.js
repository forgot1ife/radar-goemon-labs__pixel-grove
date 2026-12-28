window.pixelBatch("6371-hi",[
function(){
const solar_garden_bollard_hi = (() => {
  // 太陽光充電の低い庭灯柱 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#14151e","d0":"#202230","d1":"#3d4157","d2":"#6a708c","b0":"#163d8a","b1":"#3585e0","b2":"#a4dfff","o0":"#c95c14","o1":"#ff9c2e","o2":"#ffe878","o3":"#fffce0"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Uint32Array(S * S);
  const lid = new Uint16Array(S * S);
  const dist = new Uint8Array(S * S);
  let curId = 1;
  const SC = S / 72;
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function putHi(xi, yi, v) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || !v) return;
    const i = yi * S + xi;
    raw[i] = v;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const v = col(c); if (!v) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, v); putHi(x0 + 1, y0, v);
    putHi(x0, y0 + 1, v); putHi(x0 + 1, y0 + 1, v);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return raw[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const v0 = isFn ? 0 : col(c);
    if (!isFn && !v0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? col(c(i / SC, j / SC)) : v0);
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(0.95, (th ? th * 0.5 : 0.52) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = X0 + dx * t, cy = Y0 + dy * t;
      const v = col(isFn ? c(cx / SC, cy / SC, t) : c);
      if (!v) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, v);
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
        if (d <= r) putHi(i, j, col(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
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
        if (inside) putHi(i, j, col(isFn ? c(i / SC, j / SC) : c));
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.1));
    const v1 = col(c), v2 = col(cCore || c);
    curId++;
    for (let k = -R; k <= R; k++) {
      putHi(X + k, Y, Math.abs(k) < R * 0.5 ? v2 : v1);
      putHi(X, Y + k, Math.abs(k) < R * 0.5 ? v2 : v1);
    }
    putHi(X - 1, Y - 1, v2); putHi(X + 1, Y - 1, v1);
    putHi(X - 1, Y + 1, v1); putHi(X + 1, Y + 1, v1);
  }
  function ramp(arr, v, x, y, amt) {
    // Rich smooth gradient index quantized softly with 4x4 ordered Bayer dithering
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.85 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function qShade(abgr, delta) {
    let r = (abgr & 255) + (delta * 1.1 | 0);
    let g = ((abgr >> 8) & 255) + (delta * 0.92 | 0);
    let b = ((abgr >> 16) & 255) + (delta * 0.54 | 0);
    r = r < 18 ? 18 : r > 255 ? 255 : (r & 248);
    g = g < 14 ? 14 : g > 255 ? 255 : (g & 248);
    b = b < 24 ? 24 : b > 255 ? 255 : (b & 248);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function outline() {
    let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const id = lid[i];
        if (!id) { dist[i] = 0; continue; }
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
        let d = 1 + (lid[i - 1] === id ? dist[i - 1] : 0);
        const du = 1 + (lid[i - S] === id ? dist[i - S] : 0);
        if (du < d) d = du;
        dist[i] = d > 12 ? 12 : d;
      }
    }
    if (bx0 > bx1) return;
    if (bx0 < 2) bx0 = 2; if (by0 < 2) by0 = 2;
    if (bx1 > S - 3) bx1 = S - 3; if (by1 > S - 3) by1 = S - 3;
    for (let y = by1; y >= by0; y--) {
      const row = y * S;
      for (let x = bx1; x >= bx0; x--) {
        const i = row + x;
        const id = lid[i];
        if (!id) continue;
        let d2 = 1 + (lid[i + 1] === id ? dist[i + 1] : 0);
        const dd = 1 + (lid[i + S] === id ? dist[i + S] : 0);
        if (dd < d2) d2 = dd;
        if (d2 < dist[i]) dist[i] = d2;
      }
    }
    const ox0 = bx0 - 1, oy0 = by0 - 1, ox1 = bx1 + 1, oy1 = by1 + 1;
    const hCut = S * 0.42 | 0, wCut = S * 0.55 | 0, bCut = S * 0.55 | 0;
    for (let y = oy0; y <= oy1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      const litY = y < hCut;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        const base = raw[i];
        if (base) {
          const d = dist[i];
          let light = 0;
          if (d <= 6) {
            const nx = dist[i + 1] - dist[i - 1];
            const ny = dist[i + S] - dist[i - S];
            light = (nx * 0.65 + ny * 0.72) * (1 - d * 0.11) * 14;
          }
          const ghash = (((x >> 1) * 73 + (y >> 1) * 151) ^ (x * 13)) & 15;
          const grain = (ghash - 7.5) * 0.55 + (B4[bRow | (x & 3)] - 7.5) * 0.9;
          const lidI = lid[i];
          const crease = ((lid[i - 1] && lid[i - 1] !== lidI) || (lid[i - S] && lid[i - S] !== lidI)) ? -14 : 0;
          px[i] = qShade(base, light + grain + crease);
        } else {
          const nb = raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S];
          if (nb) {
            const litEdge = litY && x < wCut;
            const r = clamp((((nb & 255) * (litEdge ? 0.42 : 0.24)) | 0) + 18, 20, 120);
            const g = clamp(((((nb >> 8) & 255) * (litEdge ? 0.34 : 0.18)) | 0) + 10, 12, 95);
            const b = clamp(((((nb >> 16) & 255) * (litEdge ? 0.42 : 0.28)) | 0) + 22, 24, 115);
            px[i] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
          } else if (y > bCut && raw[i - S] && !raw[i + S]) {
            px[i] = 0xff261522;
          }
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return solar_garden_bollard_hi;
},
function(){
const autumn_mountain_ropeway_hi = (() => {
  // 紅葉の谷を渡るゴンドラ hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#1f161a","sk0":"#5e96cc","sk1":"#9ed0eb","sk2":"#e8f5fa","m0":"#6e231c","m1":"#b83e22","m2":"#e67824","m3":"#f5be35","r0":"#781422","r1":"#d92e36","r2":"#ff705c","gl":"#b8eeff","c":"#2d2938"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Uint32Array(S * S);
  const lid = new Uint16Array(S * S);
  const dist = new Uint8Array(S * S);
  let curId = 1;
  const SC = S / 72;
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function putHi(xi, yi, v) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || !v) return;
    const i = yi * S + xi;
    raw[i] = v;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const v = col(c); if (!v) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, v); putHi(x0 + 1, y0, v);
    putHi(x0, y0 + 1, v); putHi(x0 + 1, y0 + 1, v);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return raw[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const v0 = isFn ? 0 : col(c);
    if (!isFn && !v0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? col(c(i / SC, j / SC)) : v0);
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(0.95, (th ? th * 0.5 : 0.52) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = X0 + dx * t, cy = Y0 + dy * t;
      const v = col(isFn ? c(cx / SC, cy / SC, t) : c);
      if (!v) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, v);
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
        if (d <= r) putHi(i, j, col(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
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
        if (inside) putHi(i, j, col(isFn ? c(i / SC, j / SC) : c));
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.1));
    const v1 = col(c), v2 = col(cCore || c);
    curId++;
    for (let k = -R; k <= R; k++) {
      putHi(X + k, Y, Math.abs(k) < R * 0.5 ? v2 : v1);
      putHi(X, Y + k, Math.abs(k) < R * 0.5 ? v2 : v1);
    }
    putHi(X - 1, Y - 1, v2); putHi(X + 1, Y - 1, v1);
    putHi(X - 1, Y + 1, v1); putHi(X + 1, Y + 1, v1);
  }
  function ramp(arr, v, x, y, amt) {
    // Rich smooth gradient index quantized softly with 4x4 ordered Bayer dithering
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.85 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function qShade(abgr, delta) {
    let r = (abgr & 255) + (delta * 1.1 | 0);
    let g = ((abgr >> 8) & 255) + (delta * 0.92 | 0);
    let b = ((abgr >> 16) & 255) + (delta * 0.54 | 0);
    r = r < 18 ? 18 : r > 255 ? 255 : (r & 248);
    g = g < 14 ? 14 : g > 255 ? 255 : (g & 248);
    b = b < 24 ? 24 : b > 255 ? 255 : (b & 248);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function outline() {
    let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const id = lid[i];
        if (!id) { dist[i] = 0; continue; }
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
        let d = 1 + (lid[i - 1] === id ? dist[i - 1] : 0);
        const du = 1 + (lid[i - S] === id ? dist[i - S] : 0);
        if (du < d) d = du;
        dist[i] = d > 12 ? 12 : d;
      }
    }
    if (bx0 > bx1) return;
    if (bx0 < 2) bx0 = 2; if (by0 < 2) by0 = 2;
    if (bx1 > S - 3) bx1 = S - 3; if (by1 > S - 3) by1 = S - 3;
    for (let y = by1; y >= by0; y--) {
      const row = y * S;
      for (let x = bx1; x >= bx0; x--) {
        const i = row + x;
        const id = lid[i];
        if (!id) continue;
        let d2 = 1 + (lid[i + 1] === id ? dist[i + 1] : 0);
        const dd = 1 + (lid[i + S] === id ? dist[i + S] : 0);
        if (dd < d2) d2 = dd;
        if (d2 < dist[i]) dist[i] = d2;
      }
    }
    const ox0 = bx0 - 1, oy0 = by0 - 1, ox1 = bx1 + 1, oy1 = by1 + 1;
    const hCut = S * 0.42 | 0, wCut = S * 0.55 | 0, bCut = S * 0.55 | 0;
    for (let y = oy0; y <= oy1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      const litY = y < hCut;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        const base = raw[i];
        if (base) {
          const d = dist[i];
          let light = 0;
          if (d <= 6) {
            const nx = dist[i + 1] - dist[i - 1];
            const ny = dist[i + S] - dist[i - S];
            light = (nx * 0.65 + ny * 0.72) * (1 - d * 0.11) * 14;
          }
          const ghash = (((x >> 1) * 73 + (y >> 1) * 151) ^ (x * 13)) & 15;
          const grain = (ghash - 7.5) * 0.55 + (B4[bRow | (x & 3)] - 7.5) * 0.9;
          const lidI = lid[i];
          const crease = ((lid[i - 1] && lid[i - 1] !== lidI) || (lid[i - S] && lid[i - S] !== lidI)) ? -14 : 0;
          px[i] = qShade(base, light + grain + crease);
        } else {
          const nb = raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S];
          if (nb) {
            const litEdge = litY && x < wCut;
            const r = clamp((((nb & 255) * (litEdge ? 0.42 : 0.24)) | 0) + 18, 20, 120);
            const g = clamp(((((nb >> 8) & 255) * (litEdge ? 0.34 : 0.18)) | 0) + 10, 12, 95);
            const b = clamp(((((nb >> 16) & 255) * (litEdge ? 0.42 : 0.28)) | 0) + 22, 24, 115);
            px[i] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
          } else if (y > bCut && raw[i - S] && !raw[i + S]) {
            px[i] = 0xff261522;
          }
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return autumn_mountain_ropeway_hi;
},
function(){
const ice_crystal_bridge_hi = (() => {
  // 透き通る氷結晶の細橋 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#162038","c0":"#16458a","c1":"#2d82d9","c2":"#6ec4ff","c3":"#c8f2ff","c4":"#ffffff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Uint32Array(S * S);
  const lid = new Uint16Array(S * S);
  const dist = new Uint8Array(S * S);
  let curId = 1;
  const SC = S / 72;
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function putHi(xi, yi, v) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || !v) return;
    const i = yi * S + xi;
    raw[i] = v;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const v = col(c); if (!v) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, v); putHi(x0 + 1, y0, v);
    putHi(x0, y0 + 1, v); putHi(x0 + 1, y0 + 1, v);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return raw[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const v0 = isFn ? 0 : col(c);
    if (!isFn && !v0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? col(c(i / SC, j / SC)) : v0);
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(0.95, (th ? th * 0.5 : 0.52) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = X0 + dx * t, cy = Y0 + dy * t;
      const v = col(isFn ? c(cx / SC, cy / SC, t) : c);
      if (!v) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, v);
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
        if (d <= r) putHi(i, j, col(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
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
        if (inside) putHi(i, j, col(isFn ? c(i / SC, j / SC) : c));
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.1));
    const v1 = col(c), v2 = col(cCore || c);
    curId++;
    for (let k = -R; k <= R; k++) {
      putHi(X + k, Y, Math.abs(k) < R * 0.5 ? v2 : v1);
      putHi(X, Y + k, Math.abs(k) < R * 0.5 ? v2 : v1);
    }
    putHi(X - 1, Y - 1, v2); putHi(X + 1, Y - 1, v1);
    putHi(X - 1, Y + 1, v1); putHi(X + 1, Y + 1, v1);
  }
  function ramp(arr, v, x, y, amt) {
    // Rich smooth gradient index quantized softly with 4x4 ordered Bayer dithering
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.85 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function qShade(abgr, delta) {
    let r = (abgr & 255) + (delta * 1.1 | 0);
    let g = ((abgr >> 8) & 255) + (delta * 0.92 | 0);
    let b = ((abgr >> 16) & 255) + (delta * 0.54 | 0);
    r = r < 18 ? 18 : r > 255 ? 255 : (r & 248);
    g = g < 14 ? 14 : g > 255 ? 255 : (g & 248);
    b = b < 24 ? 24 : b > 255 ? 255 : (b & 248);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function outline() {
    let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const id = lid[i];
        if (!id) { dist[i] = 0; continue; }
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
        let d = 1 + (lid[i - 1] === id ? dist[i - 1] : 0);
        const du = 1 + (lid[i - S] === id ? dist[i - S] : 0);
        if (du < d) d = du;
        dist[i] = d > 12 ? 12 : d;
      }
    }
    if (bx0 > bx1) return;
    if (bx0 < 2) bx0 = 2; if (by0 < 2) by0 = 2;
    if (bx1 > S - 3) bx1 = S - 3; if (by1 > S - 3) by1 = S - 3;
    for (let y = by1; y >= by0; y--) {
      const row = y * S;
      for (let x = bx1; x >= bx0; x--) {
        const i = row + x;
        const id = lid[i];
        if (!id) continue;
        let d2 = 1 + (lid[i + 1] === id ? dist[i + 1] : 0);
        const dd = 1 + (lid[i + S] === id ? dist[i + S] : 0);
        if (dd < d2) d2 = dd;
        if (d2 < dist[i]) dist[i] = d2;
      }
    }
    const ox0 = bx0 - 1, oy0 = by0 - 1, ox1 = bx1 + 1, oy1 = by1 + 1;
    const hCut = S * 0.42 | 0, wCut = S * 0.55 | 0, bCut = S * 0.55 | 0;
    for (let y = oy0; y <= oy1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      const litY = y < hCut;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        const base = raw[i];
        if (base) {
          const d = dist[i];
          let light = 0;
          if (d <= 6) {
            const nx = dist[i + 1] - dist[i - 1];
            const ny = dist[i + S] - dist[i - S];
            light = (nx * 0.65 + ny * 0.72) * (1 - d * 0.11) * 14;
          }
          const ghash = (((x >> 1) * 73 + (y >> 1) * 151) ^ (x * 13)) & 15;
          const grain = (ghash - 7.5) * 0.55 + (B4[bRow | (x & 3)] - 7.5) * 0.9;
          const lidI = lid[i];
          const crease = ((lid[i - 1] && lid[i - 1] !== lidI) || (lid[i - S] && lid[i - S] !== lidI)) ? -14 : 0;
          px[i] = qShade(base, light + grain + crease);
        } else {
          const nb = raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S];
          if (nb) {
            const litEdge = litY && x < wCut;
            const r = clamp((((nb & 255) * (litEdge ? 0.42 : 0.24)) | 0) + 18, 20, 120);
            const g = clamp(((((nb >> 8) & 255) * (litEdge ? 0.34 : 0.18)) | 0) + 10, 12, 95);
            const b = clamp(((((nb >> 16) & 255) * (litEdge ? 0.42 : 0.28)) | 0) + 22, 24, 115);
            px[i] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
          } else if (y > bCut && raw[i - S] && !raw[i + S]) {
            px[i] = 0xff261522;
          }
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_crystal_bridge_hi;
},
function(){
const quilted_puffer_mittens_hi = (() => {
  // 中綿入りのぷっくり手袋 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#24141b","r0":"#781422","r1":"#c92936","r2":"#f25852","r3":"#ff968a","w0":"#b8b0b8","w1":"#ebe4eb","w2":"#ffffff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Uint32Array(S * S);
  const lid = new Uint16Array(S * S);
  const dist = new Uint8Array(S * S);
  let curId = 1;
  const SC = S / 72;
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function putHi(xi, yi, v) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || !v) return;
    const i = yi * S + xi;
    raw[i] = v;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const v = col(c); if (!v) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, v); putHi(x0 + 1, y0, v);
    putHi(x0, y0 + 1, v); putHi(x0 + 1, y0 + 1, v);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return raw[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const v0 = isFn ? 0 : col(c);
    if (!isFn && !v0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? col(c(i / SC, j / SC)) : v0);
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(0.95, (th ? th * 0.5 : 0.52) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = X0 + dx * t, cy = Y0 + dy * t;
      const v = col(isFn ? c(cx / SC, cy / SC, t) : c);
      if (!v) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, v);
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
        if (d <= r) putHi(i, j, col(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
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
        if (inside) putHi(i, j, col(isFn ? c(i / SC, j / SC) : c));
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.1));
    const v1 = col(c), v2 = col(cCore || c);
    curId++;
    for (let k = -R; k <= R; k++) {
      putHi(X + k, Y, Math.abs(k) < R * 0.5 ? v2 : v1);
      putHi(X, Y + k, Math.abs(k) < R * 0.5 ? v2 : v1);
    }
    putHi(X - 1, Y - 1, v2); putHi(X + 1, Y - 1, v1);
    putHi(X - 1, Y + 1, v1); putHi(X + 1, Y + 1, v1);
  }
  function ramp(arr, v, x, y, amt) {
    // Rich smooth gradient index quantized softly with 4x4 ordered Bayer dithering
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.85 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function qShade(abgr, delta) {
    let r = (abgr & 255) + (delta * 1.1 | 0);
    let g = ((abgr >> 8) & 255) + (delta * 0.92 | 0);
    let b = ((abgr >> 16) & 255) + (delta * 0.54 | 0);
    r = r < 18 ? 18 : r > 255 ? 255 : (r & 248);
    g = g < 14 ? 14 : g > 255 ? 255 : (g & 248);
    b = b < 24 ? 24 : b > 255 ? 255 : (b & 248);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function outline() {
    let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const id = lid[i];
        if (!id) { dist[i] = 0; continue; }
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
        let d = 1 + (lid[i - 1] === id ? dist[i - 1] : 0);
        const du = 1 + (lid[i - S] === id ? dist[i - S] : 0);
        if (du < d) d = du;
        dist[i] = d > 12 ? 12 : d;
      }
    }
    if (bx0 > bx1) return;
    if (bx0 < 2) bx0 = 2; if (by0 < 2) by0 = 2;
    if (bx1 > S - 3) bx1 = S - 3; if (by1 > S - 3) by1 = S - 3;
    for (let y = by1; y >= by0; y--) {
      const row = y * S;
      for (let x = bx1; x >= bx0; x--) {
        const i = row + x;
        const id = lid[i];
        if (!id) continue;
        let d2 = 1 + (lid[i + 1] === id ? dist[i + 1] : 0);
        const dd = 1 + (lid[i + S] === id ? dist[i + S] : 0);
        if (dd < d2) d2 = dd;
        if (d2 < dist[i]) dist[i] = d2;
      }
    }
    const ox0 = bx0 - 1, oy0 = by0 - 1, ox1 = bx1 + 1, oy1 = by1 + 1;
    const hCut = S * 0.42 | 0, wCut = S * 0.55 | 0, bCut = S * 0.55 | 0;
    for (let y = oy0; y <= oy1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      const litY = y < hCut;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        const base = raw[i];
        if (base) {
          const d = dist[i];
          let light = 0;
          if (d <= 6) {
            const nx = dist[i + 1] - dist[i - 1];
            const ny = dist[i + S] - dist[i - S];
            light = (nx * 0.65 + ny * 0.72) * (1 - d * 0.11) * 14;
          }
          const ghash = (((x >> 1) * 73 + (y >> 1) * 151) ^ (x * 13)) & 15;
          const grain = (ghash - 7.5) * 0.55 + (B4[bRow | (x & 3)] - 7.5) * 0.9;
          const lidI = lid[i];
          const crease = ((lid[i - 1] && lid[i - 1] !== lidI) || (lid[i - S] && lid[i - S] !== lidI)) ? -14 : 0;
          px[i] = qShade(base, light + grain + crease);
        } else {
          const nb = raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S];
          if (nb) {
            const litEdge = litY && x < wCut;
            const r = clamp((((nb & 255) * (litEdge ? 0.42 : 0.24)) | 0) + 18, 20, 120);
            const g = clamp(((((nb >> 8) & 255) * (litEdge ? 0.34 : 0.18)) | 0) + 10, 12, 95);
            const b = clamp(((((nb >> 16) & 255) * (litEdge ? 0.42 : 0.28)) | 0) + 22, 24, 115);
            px[i] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
          } else if (y > bCut && raw[i - S] && !raw[i + S]) {
            px[i] = 0xff261522;
          }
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return quilted_puffer_mittens_hi;
},
function(){
const iced_yuzu_honey_tea_hi = (() => {
  // 輪切りゆずの蜂蜜アイス茶 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#241a18","g0":"#5e738c","g1":"#9bb6cf","g2":"#d8ebf7","g3":"#ffffff","t0":"#9e5c14","t1":"#e0a21c","t2":"#ffdc42","t3":"#fff6a6","y0":"#b87612","y1":"#f7d828","y2":"#fffce0"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Uint32Array(S * S);
  const lid = new Uint16Array(S * S);
  const dist = new Uint8Array(S * S);
  let curId = 1;
  const SC = S / 72;
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function putHi(xi, yi, v) {
    if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3 || !v) return;
    const i = yi * S + xi;
    raw[i] = v;
    lid[i] = curId;
  }
  function pt(x, y, c) {
    const v = col(c); if (!v) return;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    putHi(x0, y0, v); putHi(x0 + 1, y0, v);
    putHi(x0, y0 + 1, v); putHi(x0 + 1, y0 + 1, v);
  }
  function get(x, y) {
    const xi = Math.round(x * SC), yi = Math.round(y * SC);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return raw[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    curId++;
    const x0 = Math.round(x * SC), y0 = Math.round(y * SC);
    const x1 = Math.round((x + w) * SC), y1 = Math.round((y + h) * SC);
    const isFn = typeof c === "function";
    const v0 = isFn ? 0 : col(c);
    if (!isFn && !v0) return;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      putHi(i, j, isFn ? col(c(i / SC, j / SC)) : v0);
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, dx / SC, dy / SC) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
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
        if (u * u + v * v <= 1) putHi(i, j, col(isFn ? c(i / SC, j / SC, u, v) : c));
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    curId++;
    const X0 = x0 * SC, Y0 = y0 * SC, X1 = x1 * SC, Y1 = y1 * SC;
    const dx = X1 - X0, dy = Y1 - Y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const r = Math.max(0.95, (th ? th * 0.5 : 0.52) * SC);
    const rr = r * r;
    const isFn = typeof c === "function";
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = X0 + dx * t, cy = Y0 + dy * t;
      const v = col(isFn ? c(cx / SC, cy / SC, t) : c);
      if (!v) continue;
      for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
        for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++)
          if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) putHi(i, j, v);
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
        if (d <= r) putHi(i, j, col(isFn ? c(i / SC, j / SC, t, d / (r || 1), (i - cx) / SC, (j - cy) / SC) : c));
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
        if (inside) putHi(i, j, col(isFn ? c(i / SC, j / SC) : c));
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
          putHi(i, j, col(isFn ? c(i / SC, j / SC, (i - Cx) / HW, (j - Cy) / HH) : c));
        }
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const X = Math.round(cx * SC), Y = Math.round(cy * SC), R = Math.max(3, Math.round(r * SC * 1.1));
    const v1 = col(c), v2 = col(cCore || c);
    curId++;
    for (let k = -R; k <= R; k++) {
      putHi(X + k, Y, Math.abs(k) < R * 0.5 ? v2 : v1);
      putHi(X, Y + k, Math.abs(k) < R * 0.5 ? v2 : v1);
    }
    putHi(X - 1, Y - 1, v2); putHi(X + 1, Y - 1, v1);
    putHi(X - 1, Y + 1, v1); putHi(X + 1, Y + 1, v1);
  }
  function ramp(arr, v, x, y, amt) {
    // Rich smooth gradient index quantized softly with 4x4 ordered Bayer dithering
    const d = amt ? (bayer(Math.round(x * SC), Math.round(y * SC)) - 0.5) * amt * 0.85 : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function qShade(abgr, delta) {
    let r = (abgr & 255) + (delta * 1.1 | 0);
    let g = ((abgr >> 8) & 255) + (delta * 0.92 | 0);
    let b = ((abgr >> 16) & 255) + (delta * 0.54 | 0);
    r = r < 18 ? 18 : r > 255 ? 255 : (r & 248);
    g = g < 14 ? 14 : g > 255 ? 255 : (g & 248);
    b = b < 24 ? 24 : b > 255 ? 255 : (b & 248);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function outline() {
    let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const id = lid[i];
        if (!id) { dist[i] = 0; continue; }
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
        let d = 1 + (lid[i - 1] === id ? dist[i - 1] : 0);
        const du = 1 + (lid[i - S] === id ? dist[i - S] : 0);
        if (du < d) d = du;
        dist[i] = d > 12 ? 12 : d;
      }
    }
    if (bx0 > bx1) return;
    if (bx0 < 2) bx0 = 2; if (by0 < 2) by0 = 2;
    if (bx1 > S - 3) bx1 = S - 3; if (by1 > S - 3) by1 = S - 3;
    for (let y = by1; y >= by0; y--) {
      const row = y * S;
      for (let x = bx1; x >= bx0; x--) {
        const i = row + x;
        const id = lid[i];
        if (!id) continue;
        let d2 = 1 + (lid[i + 1] === id ? dist[i + 1] : 0);
        const dd = 1 + (lid[i + S] === id ? dist[i + S] : 0);
        if (dd < d2) d2 = dd;
        if (d2 < dist[i]) dist[i] = d2;
      }
    }
    const ox0 = bx0 - 1, oy0 = by0 - 1, ox1 = bx1 + 1, oy1 = by1 + 1;
    const hCut = S * 0.42 | 0, wCut = S * 0.55 | 0, bCut = S * 0.55 | 0;
    for (let y = oy0; y <= oy1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      const litY = y < hCut;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        const base = raw[i];
        if (base) {
          const d = dist[i];
          let light = 0;
          if (d <= 6) {
            const nx = dist[i + 1] - dist[i - 1];
            const ny = dist[i + S] - dist[i - S];
            light = (nx * 0.65 + ny * 0.72) * (1 - d * 0.11) * 14;
          }
          const ghash = (((x >> 1) * 73 + (y >> 1) * 151) ^ (x * 13)) & 15;
          const grain = (ghash - 7.5) * 0.55 + (B4[bRow | (x & 3)] - 7.5) * 0.9;
          const lidI = lid[i];
          const crease = ((lid[i - 1] && lid[i - 1] !== lidI) || (lid[i - S] && lid[i - S] !== lidI)) ? -14 : 0;
          px[i] = qShade(base, light + grain + crease);
        } else {
          const nb = raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S];
          if (nb) {
            const litEdge = litY && x < wCut;
            const r = clamp((((nb & 255) * (litEdge ? 0.42 : 0.24)) | 0) + 18, 20, 120);
            const g = clamp(((((nb >> 8) & 255) * (litEdge ? 0.34 : 0.18)) | 0) + 10, 12, 95);
            const b = clamp(((((nb >> 16) & 255) * (litEdge ? 0.42 : 0.28)) | 0) + 22, 24, 115);
            px[i] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
          } else if (y > bCut && raw[i - S] && !raw[i + S]) {
            px[i] = 0xff261522;
          }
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_yuzu_honey_tea_hi;
},
function(){
const balsa_glider_plane_hi = (() => {
  // 軽木のゴム飛ばし飛行機  12fps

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

  const W = mkRamp(["#5e3820","#b57b47","#edd09e","#fff7e0"], 11);
  const R = mkRamp(["#4a1118","#a8222a","#e8493f","#ffaa8f"], 11);
  const B = mkRamp(["#4a341d","#9e7540","#ecc973","#fff4ba"], 11);
  const S = mkRamp(["#4c5c75","#96adc7","#dce8f5","#ffffff"], 11);
  const G = hex("#dff5ff");
  const Y = hex("#ffe375");
  const oL = hex("#8a5b39");
  const oM = hex("#5e3622");
  const oD = hex("#301a16");
  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 8);
    const pitch = Math.sin(t * Math.PI / 12 - 0.5) * 0.05;
    const K = 2.27, P = (x, y) => rot(x * K, y * K + bob, 82, 84 + bob, pitch);

    const bw = [P(28, 28), P(44, 17), P(51, 20), P(36, 33)];
    poly(bw, (x, y) => shade(W, 0.72 - (y - 38) * 0.005, x, y, "woody"));
    poly([P(39, 20), P(45, 17), P(49, 19), P(43, 23)], (x, y) => shade(R, 0.55 - (y - 38) * 0.006, x, y, "gloss"));

    const tf = [P(9, 29), P(17, 25), P(20, 38), P(12, 39)];
    poly(tf, (x, y) => shade(R, 0.72 - (y - 56 - bob) * 0.012, x, y, "gloss"));
    line(...P(11, 30), ...P(17, 27), R[10], 1.1);

    const ts = [P(7, 40), P(19, 36), P(23, 39), P(11, 44)];
    poly(ts, (x, y) => shade(W, 0.80 - (y - 82 - bob) * 0.014, x, y, "woody"));

    const f0 = P(10, 41), f1 = P(57, 29);
    capsule(f0[0], f0[1], f1[0], f1[1], 5.0, (x, y, u, nd, dx, dy) => shade(W, 0.68 - dy * 0.44 - nd * 0.14, x, y, "woody"));
    for (let i = 0; i < 8; i++) {
      const u = 0.14 + i * 0.1, rx0 = f0[0] + (f1[0] - f0[0]) * u, ry0 = f0[1] + (f1[1] - f0[1]) * u + 7.2;
      line(rx0, ry0, rx0 + 8, ry0 - 2 + ((i + t) % 2 === 0 ? 2 : -2), i % 2 === 0 ? Y : B[3], 1.0);
    }

    const fw = [P(24, 36), P(36, 33), P(50, 46), P(38, 52)];
    poly(fw, (x, y) => shade(W, 0.84 - (x - 54) * 0.004 - (y - 75 - bob) * 0.005, x, y, "woody"));
    poly([P(30, 41), P(42, 38), P(45, 42), P(34, 46)], (x, y) => shade(R, 0.68 - (y - 88 - bob) * 0.014, x, y, "gloss"));
    line(...P(28, 35), ...P(39, 46), W[2], 0.7); line(...P(33, 34), ...P(44, 45), W[2], 0.7);
    line(...P(26, 38), ...P(38, 50), W[10], 1.2);

    ellipse(...P(57, 29), 6.8, 6.2, (x, y, u, v, d) => shade(R, 0.62 - (u + v) * 0.35 - d * 0.12, x, y, "gloss"));
    const pCen = P(60, 28), spin = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      capsule(pCen[0], pCen[1], pCen[0] + Math.sin(a) * 8.5, pCen[1] + Math.cos(a) * 24, 3.0, (x, y, u, nd) => shade(B, 0.78 - u * 0.25 - nd * 0.2, x, y, "woody"));
    }
    ring(pCen[0], pCen[1], 8.2, 23, 0.6, G, spin + 0.3, spin + 1.0);
    ellipse(pCen[0], pCen[1], 3.8, 3.8, (x, y, u, v) => shade(S, 0.75 - (u + v) * 0.35, x, y, "metal"));
    outlineSel(oL, oM, oD);
    if (t % 12 < 8) { line(18 + (t % 6) * 2, 54 + bob, 30 + (t % 6) * 2, 51 + bob, G, 0.8); }

    return flush();
  };
})();
return balsa_glider_plane_hi;
},
function(){
const fencing_scoring_box_hi = (() => {
  // フェンシングの得点ランプ器  12fps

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

  const D = mkRamp(["#121421","#272e45","#475375","#8294bd"], 11);
  const M = mkRamp(["#3d475e","#7c8ca8","#c5d4eb","#ffffff"], 11);
  const R = mkRamp(["#3d0c12","#8f1b22","#e03932","#ff9685"], 11);
  const G = mkRamp(["#0b3620","#188545","#42eb77","#e6ffdb"], 11);
  const Y = mkRamp(["#75470c","#d9981c","#ffe266","#fffce0"], 11);
  const oL = hex("#566485");
  const oM = hex("#2d3347");
  const oD = hex("#11121c");
  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const peak = ((t + 10) % 36) >= 8 && ((t + 10) % 36) <= 16;
    bez([25, 118], [16, 130], [30, 139], 3.6, D[2], 16);
    bez([139, 118], [148, 130], [134, 139], 3.6, D[2], 16);
    rrect(34, 120, 21, 12, 3, (x, y) => shade(M, y < 126 ? 0.65 : 0.28, x, y, "metal"));
    rrect(109, 120, 21, 12, 3, (x, y) => shade(M, y < 126 ? 0.65 : 0.28, x, y, "metal"));

    rrect(23, 48, 118, 78, 11, (x, y, u, v) => shade(D, 0.72 - v * 0.48 - Math.abs(u - 0.35) * 0.16, x, y, "metal"));
    rrect(32, 59, 100, 55, 6, (x, y, u, v) => shade(D, 0.20 + (v < 0.08 ? -0.1 : v * 0.12), x, y, "stone"));
    line(32, 52, 132, 52, M[8], 1.2);

    ellipse(59, 86, 24, 24, (x, y, u, v, d) => shade(M, d > 0.88 ? 0.25 : 0.72 - (u + v) * 0.34, x, y, "metal"));
    ellipse(59, 86, 19.5, 19.5, (x, y, u, v, d) => {
      if (Math.hypot(u + 0.34, v + 0.34) < 0.22) return R[10];
      return shade(R, 0.62 - d * 0.42 - (u + v) * 0.18, x, y, "gloss");
    });

    ellipse(105, 86, 24, 24, (x, y, u, v, d) => shade(M, d > 0.88 ? 0.25 : 0.72 - (u + v) * 0.34, x, y, "metal"));
    ellipse(105, 86, 19.5, 19.5, (x, y, u, v, d) => {
      if (hit) {
        if (Math.hypot(u + 0.30, v + 0.32) < 0.26) return M[10];
        return shade(G, 1.0 - d * (peak ? 0.35 : 0.56), x, y, "gloss");
      }
      if (Math.hypot(u + 0.34, v + 0.34) < 0.20) return G[7];
      return shade(G, 0.48 - d * 0.34, x, y, "gloss");
    });
    rrect(77, 102, 10, 7, 1.5, hit ? Y[9] : Y[2]);
    rrect(71, 36, 22, 12, 3, (x, y, u) => shade(M, 0.78 - u * 0.42, x, y, "metal"));
    outlineSel(oL, oM, oD);
    if (hit) {
      sparkle(105, 42 - ((t - 6) % 10), peak ? 9 : 6, M[10], G[8]);
      sparkle(132, 58, 6, M[10], Y[8]);
      line(105, 49, 105, 30, G[10], 1.4); line(126, 61, 141, 46, G[9], 1.3);
    }

    return flush();
  };
})();
return fencing_scoring_box_hi;
},
function(){
const stained_glass_moon_charm_hi = (() => {
  // 三日月のステンド飾り  12fps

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

  const B = mkRamp(["#0c1a4d","#1c46a8","#3c96f5","#c2efff"], 11);
  const I = mkRamp(["#1c1459","#3f30ad","#7566ed","#d4d1ff"], 11);
  const G = mkRamp(["#593810","#ba8226","#f2c852","#fff7ba"], 11);
  const L = hex("#1b1d30");
  const W = hex("#ffffff");
  const oL = hex("#4c5985");
  const oM = hex("#262b4d");
  const oD = hex("#111224");
  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const pivX = 82, pivY = 20, P = (x, y) => rot(x, y, pivX, pivY, swing);
    ring(pivX, pivY, 7, 7, 1.8, G[6]);
    line(pivX, pivY + 6, ...P(82, 41), G[4], 1.6);
    const moonC = P(80, 86), cutC = P(98, 80);
    for (let y = 32; y < 144; y++) {
      for (let x = 28; x < 140; x++) {
        const d1 = Math.hypot(x - moonC[0], y - moonC[1]), d2 = Math.hypot(x - cutC[0], y - cutC[1]);
        if (d1 <= 46 && d2 >= 33) {
          const lp = rot(x, y, pivX, pivY, -swing);
          const ang = Math.atan2(lp[1] - 86, lp[0] - 80), rad = Math.hypot(lp[0] - 80, lp[1] - 86);
          const seg = Math.floor((ang + Math.PI) / 0.68);
          if (Math.abs(((ang + Math.PI) % 0.68) - 0.34) > 0.305 || Math.abs(rad - 35.5) < 1.5 || d1 > 43.2 || d2 < 35.5) px(x, y, L);
          else {
            const ramp = (seg % 4 === 2) ? I : B;
            const sh = 0.52 + (rad < 35.5 ? 0.28 : 0.0) + Math.sin(t * Math.PI / 24 + seg * 0.9) * 0.16;
            px(x, y, shade(ramp, sh - (lp[0] - 80) * 0.005, x, y, "gloss"));
          }
        }
      }
    }
    const stTop = P(98, 61), stPos = P(100, 86);
    line(stTop[0], stTop[1], stPos[0], stPos[1], G[5], 1.2);
    const sp = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + swing, rr = i % 2 === 0 ? 12.8 : 5.6; sp.push([stPos[0] + Math.cos(a) * rr, stPos[1] + Math.sin(a) * rr]); }
    poly(sp, (x, y) => shade(G, 0.85 - (x - stPos[0] + y - stPos[1]) * 0.025, x, y, "metal"));
    const bdPos = P(75, 139); line(...P(75, 130), bdPos[0], bdPos[1] - 4, G[5], 1.2);
    ellipse(bdPos[0], bdPos[1], 5.8, 7.6, (x, y, u, v) => shade(B, 0.72 - (u + v) * 0.35, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.25) sparkle(...P(45, 70), 8, W, B[9]);
    if (Math.sin((t + 16) * Math.PI / 12) > 0.25) sparkle(...P(107, 114), 6, W, G[9]);

    return flush();
  };
})();
return stained_glass_moon_charm_hi;
},
function(){
const wooden_rain_wheel_hi = (() => {
  // 砂が鳴る回転木製ドラム  12fps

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

  const W = mkRamp(["#3b1b10","#7c4024","#bd7642","#f2bd80"], 11);
  const G = mkRamp(["#4a6b8a","#85b3cf","#c9e8fa","#ffffff"], 11);
  const S = mkRamp(["#8c621c","#d9a643","#ffe278","#fff8d4"], 11);
  const C = mkRamp(["#1c5e8c","#35a6db","#8ee6ff","#e6fcff"], 11);
  const M = mkRamp(["#4f3718","#b88b32","#ffe073"], 11);
  const oL = hex("#9e623a");
  const oM = hex("#61341e");
  const oD = hex("#2e1610");
  return function(frame = 0) {
    clear();

    const t = frame % 48, ang = (t / 48) * Math.PI * 2, cx = 82, cy = 82;
    ellipse(cx + 4, cy + 6, 50, 50, (x, y) => shade(W, 0.26, x, y, "woody"));
    ellipse(cx, cy, 50, 50, (x, y, u, v) => shade(W, 0.66 - u * 0.30 - v * 0.34, x, y, "woody"));
    for (let i = 0; i < 8; i++) {
      const a = ang + (i / 8) * Math.PI * 2;
      ellipse(cx + Math.cos(a) * 43, cy + Math.sin(a) * 43, 3.2, 3.2, (x, y, u, v) => shade(M, 0.72 - (u + v) * 0.35, x, y, "metal"));
    }
    ellipse(cx, cy, 37.5, 37.5, (x, y, u, v, d) => {
      if (d > 0.92) return W[1];
      if (u + v < -0.68) return G[10];
      return shade(G, 0.72 - d * 0.32 - (u + v) * 0.14, x, y, "gloss");
    });
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      capsule(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * 35, cy + Math.sin(a) * 35, 3.0, (x, y, u, nd, dx, dy) => shade(W, 0.66 - dy * 0.3 - nd * 0.18, x, y, "woody"));
    }
    ellipse(cx, cy, 8.2, 8.2, (x, y, u, v) => shade(W, 0.76 - (u + v) * 0.32, x, y, "woody"));
    for (let i = 0; i < 24; i++) {
      const seed = (i * 19 + 7) % 29, fall = ((t * 3.1 + seed * 3.8) % 58) - 29;
      const sx = cx + Math.sin(seed * 1.3 + ang * 0.4) * 26, sy = cy + fall;
      if (Math.hypot(sx - cx, sy - cy) < 34) ellipse(sx, sy, 1.8, 1.8, i % 2 === 0 ? S[9] : C[7]);
    }
    ellipse(cx, cy + 28, 21, 8, (x, y, u, v) => Math.hypot(x - cx, y - cy) > 36 ? 0 : shade(S, 0.72 - v * 0.35, x, y, "moss"));
    line(56, 66, 70, 52, G[10], 1.5);
    outlineSel(oL, oM, oD);
    const p1 = (t % 24) / 24;
    if (p1 < 0.85) { const rr = 53 + p1 * 15; ring(cx, cy, rr, rr, 1.1, p1 < 0.45 ? C[10] : C[6], -0.55, 0.55); ring(cx, cy, rr, rr, 1.1, p1 < 0.45 ? C[10] : C[6], Math.PI - 0.55, Math.PI + 0.55); }

    return flush();
  };
})();
return wooden_rain_wheel_hi;
},
function(){
const braided_hemp_cord_hi = (() => {
  // 撚り合わせた太い麻紐巻き  12fps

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

  const H = mkRamp(["#3d2516","#7d5634","#bd925f","#f7e5c1"], 11);
  const oL = hex("#9e754d");
  const oM = hex("#634128");
  const oD = hex("#2e1d14");
  return function(frame = 0) {
    clear();

    const t = frame % 40, sway = Math.sin(t * Math.PI / 20) * 6.8, cx = 78, cy = 80;
    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 23 - layer * 21, rx = 45 - layer * 3, ry = 23.5 - layer * 1.1;
      if (layer === 2) ellipse(cx, ly, rx - 11, ry - 7, H[1]);
      for (let i = 0; i <= 34; i++) {
        const a = (i / 34) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const twist = Math.sin(a * 14 + layer * 1.8);
        ellipse(cx + Math.cos(a) * rx, ly + Math.sin(a) * ry, 10.6, 9.6, (x, y, u, v, d) =>
          shade(H, 0.66 - v * 0.34 - u * 0.14 + twist * 0.22 - d * 0.12, x, y, "knit")
        );
      }
    }
    for (let i = 0; i <= 22; i++) {
      const a = 0.4 + (i / 22) * Math.PI * 1.65, twist = Math.sin(a * 10);
      ellipse(cx + Math.cos(a) * 26, cy - 20 + Math.sin(a) * 14, 8.2, 7.2, (x, y, u, v, d) => shade(H, 0.72 - v * 0.32 + twist * 0.22 - d * 0.12, x, y, "knit"));
    }
    const tx = 132 + sway * 0.5, ty = 118 - Math.abs(sway) * 0.4;
    bez([112, 100], [125 + sway * 0.3, 100], [tx, ty], 7.6, (x, y, u, nd, dx, dy) => shade(H, 0.68 - dy * 0.35 + Math.sin(u * 18) * 0.22 - nd * 0.16, x, y, "knit"), 16);
    for (let k = -2; k <= 2; k++) line(tx + 2, ty + k * 1.4, tx + 11 + sway * 0.3, ty + k * 4.4 + Math.sin(t * Math.PI / 10 + k) * 2.5, k % 2 === 0 ? H[9] : H[5], 1.1);
    capsule(34, 65, 39, 98, 4.6, (x, y, u, nd, dx) => shade(H, 0.54 - dx * 0.35, x, y, "grain"));
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return braided_hemp_cord_hi;
}
]);

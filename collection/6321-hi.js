window.pixelBatch("6321-hi",[
function(){
const retro_tram_bell_car_hi = (() => {
  // 赤いレトロ路面車両 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#1f1620","r0":"#701824","r1":"#b82534","r2":"#e64949","r3":"#ff8a7a","c0":"#bfa98a","c1":"#ebd9bd","c2":"#fff9eb","g0":"#2d4d6e","g1":"#5fa0d4","g2":"#c2eaff","y0":"#9e6a14","y1":"#f0bd35","y2":"#fff49c","s0":"#3a384a","s1":"#75728c","s2":"#b8b4cc","sp":"#7ce8ff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_tram_bell_car_hi;
},
function(){
const stamina_wheel_ring_hi = (() => {
  // 緑の円形スタミナ輪 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#141e24","d0":"#1f2d36","d1":"#354854","g0":"#166e3a","g1":"#28c456","g2":"#7dff66","g3":"#e8ffe0","w":"#ffffff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stamina_wheel_ring_hi;
},
function(){
const glass_clock_pavilion_hi = (() => {
  // 硝子屋根の時計あずまや hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#1d2433","w0":"#98a6bd","w1":"#d8e2ee","w2":"#ffffff","g0":"#356a9c","g1":"#6eb2db","g2":"#b8e8ff","g3":"#f2fcff","s0":"#4a5266","s1":"#7d889e","s2":"#bbc6d6","c0":"#8a5d1c","c1":"#e6b83c","c2":"#fff5b0"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_clock_pavilion_hi;
},
function(){
const lunar_chakram_ring_hi = (() => {
  // 銀月の双刃チャクラム hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#181a2c","s0":"#4a5578","s1":"#8697ba","s2":"#c9d7ed","s3":"#f5fbff","c0":"#2e6ec9","c1":"#68baff","c2":"#ccf6ff","g0":"#402820","g1":"#754c3b"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lunar_chakram_ring_hi;
},
function(){
const dewdrop_fern_spiral_hi = (() => {
  // 朝露光るゼンマイの渦 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#1a241b","f0":"#274d20","f1":"#488229","f2":"#7ab83a","f3":"#b8e05a","f4":"#ebffa3","b0":"#5e3c28","b1":"#8c5e3c","d0":"#2a7ab0","d1":"#68c4ed","d2":"#d2f5ff","d3":"#ffffff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dewdrop_fern_spiral_hi;
},
function(){
const leather_stitch_awl_hi = (() => {
  // 革細工の丸柄千枚通し hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#24181e","w0":"#4a2618","w1":"#7d4425","w2":"#b36b38","w3":"#dea062","w4":"#f7d49c","b0":"#785014","b1":"#cc9428","b2":"#ffe070","s0":"#4c5770","s1":"#8b9ab8","s2":"#cedcf0","s3":"#ffffff","g":"#fff4a8"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_stitch_awl_hi;
},
function(){
const teacup_cloud_sprite_hi = (() => {
  // 湯呑みに住む雲の精 hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#1f2030","c0":"#7f8da6","c1":"#c4d2e6","c2":"#ecf4fc","c3":"#ffffff","b0":"#1f4478","b1":"#3570b5","b2":"#68a6e0","p0":"#f5a8b8","t0":"#2e6e48","t1":"#56a662","s0":"#b8d8f0","s1":"#e6f6ff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_cloud_sprite_hi;
},
function(){
const clockmaker_apprentice_hi = (() => {
  // 拡大鏡の時計見習い hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#231820","sk0":"#bd7c60","sk1":"#e6ae8c","sk2":"#ffdcc0","h0":"#3b241c","h1":"#633d2b","h2":"#946241","v0":"#203b32","v1":"#356652","v2":"#569474","w0":"#b8b0a0","w1":"#ede8de","w2":"#ffffff","g0":"#8a5a14","g1":"#dca42c","g2":"#ffe678","gl":"#b8ebff","s0":"#78869e"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockmaker_apprentice_hi;
},
function(){
const dark_mode_moon_bar_hi = (() => {
  // 月太陽のテーマ切替バー hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#171928","d0":"#1b2042","d1":"#2f3d6e","d2":"#4e639e","l0":"#499ce0","l1":"#7ecbff","l2":"#ccefff","s0":"#d97818","s1":"#ffb82e","s2":"#fff280","m0":"#98a6c4","m1":"#dbe6f7","m2":"#ffffff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dark_mode_moon_bar_hi;
},
function(){
const sleeping_red_fox_hi = (() => {
  // 丸まって眠る子キツネ hi (painterly 164px pixel art, hue-shifted bevel shading)
  const S = 164;
  const PAL = {"K":"#261724","f0":"#8a331c","f1":"#c45222","f2":"#f07c2b","f3":"#ffb052","f4":"#ffd88f","c0":"#c7b094","c1":"#efe0c8","c2":"#fffcf2","r0":"#ff969c","z":"#7cc4ff"};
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
    raw.fill(0);
    lid.fill(0);
    dist.fill(0);
    curId = 1;
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sleeping_red_fox_hi;
}
]);

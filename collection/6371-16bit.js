window.pixelBatch("6371-16bit",[
function(){
const solar_garden_bollard_16bit = (() => {
  // 太陽光充電の低い庭灯柱 16bit
  const S = 72;
  const PAL = {"K":"#14151e","d0":"#202230","d1":"#3d4157","d2":"#6a708c","b0":"#163d8a","b1":"#3585e0","b2":"#a4dfff","o0":"#c95c14","o1":"#ff9c2e","o2":"#ffe878","o3":"#fffce0"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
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
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = col(c);
    if (v) px[yi * S + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return px[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c);
    if (!v) return;
    for (let j = y0; j < y1; j++) {
      if (j < 1 || j >= S - 1) continue;
      for (let i = x0; i < x1; i++) {
        if (i < 1 || i >= S - 1) continue;
        px[j * S + i] = v;
      }
    }
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++) {
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx;
        const v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - rm), maxX = Math.ceil(Math.max(x0, x1) + rm);
    const minY = Math.floor(Math.min(y0, y1) - rm), maxY = Math.ceil(Math.max(y0, y1) + rm);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      pt(ri + i, rj, c);
      pt(ri, rj + i, c);
    }
    if (rr >= 3) {
      pt(ri - 1, rj - 1, c); pt(ri + 1, rj - 1, c);
      pt(ri - 1, rj + 1, c); pt(ri + 1, rj + 1, c);
    }
    if (cCore) pt(ri, rj, cCore);
  }
  function outline(cKey, onlyInside) {
    const v = col(cKey);
    const copy = px.slice();
    const stop = onlyInside ? 1 : 0;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S]) {
          if (x >= stop && y >= stop) px[i] = v;
        }
      }
    }
  }
  function outlineDiag(cKey) {
    const v = col(cKey);
    const copy = px.slice();
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S] ||
            copy[i - S - 1] || copy[i - S + 1] || copy[i + S - 1] || copy[i + S + 1]) {
          px[i] = v;
        }
      }
    }
  }
  function shadeClip(fn) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) {
          const nc = fn(x, y, px[i]);
          if (nc) px[i] = col(nc);
        }
      }
    }
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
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
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return solar_garden_bollard_16bit;
},
function(){
const autumn_mountain_ropeway_16bit = (() => {
  // 紅葉の谷を渡るゴンドラ 16bit
  const S = 72;
  const PAL = {"K":"#1f161a","sk0":"#5e96cc","sk1":"#9ed0eb","sk2":"#e8f5fa","m0":"#6e231c","m1":"#b83e22","m2":"#e67824","m3":"#f5be35","r0":"#781422","r1":"#d92e36","r2":"#ff705c","gl":"#b8eeff","c":"#2d2938"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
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
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = col(c);
    if (v) px[yi * S + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return px[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c);
    if (!v) return;
    for (let j = y0; j < y1; j++) {
      if (j < 1 || j >= S - 1) continue;
      for (let i = x0; i < x1; i++) {
        if (i < 1 || i >= S - 1) continue;
        px[j * S + i] = v;
      }
    }
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++) {
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx;
        const v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - rm), maxX = Math.ceil(Math.max(x0, x1) + rm);
    const minY = Math.floor(Math.min(y0, y1) - rm), maxY = Math.ceil(Math.max(y0, y1) + rm);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      pt(ri + i, rj, c);
      pt(ri, rj + i, c);
    }
    if (rr >= 3) {
      pt(ri - 1, rj - 1, c); pt(ri + 1, rj - 1, c);
      pt(ri - 1, rj + 1, c); pt(ri + 1, rj + 1, c);
    }
    if (cCore) pt(ri, rj, cCore);
  }
  function outline(cKey, onlyInside) {
    const v = col(cKey);
    const copy = px.slice();
    const stop = onlyInside ? 1 : 0;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S]) {
          if (x >= stop && y >= stop) px[i] = v;
        }
      }
    }
  }
  function outlineDiag(cKey) {
    const v = col(cKey);
    const copy = px.slice();
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S] ||
            copy[i - S - 1] || copy[i - S + 1] || copy[i + S - 1] || copy[i + S + 1]) {
          px[i] = v;
        }
      }
    }
  }
  function shadeClip(fn) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) {
          const nc = fn(x, y, px[i]);
          if (nc) px[i] = col(nc);
        }
      }
    }
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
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
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return autumn_mountain_ropeway_16bit;
},
function(){
const ice_crystal_bridge_16bit = (() => {
  // 透き通る氷結晶の細橋 16bit
  const S = 72;
  const PAL = {"K":"#162038","c0":"#16458a","c1":"#2d82d9","c2":"#6ec4ff","c3":"#c8f2ff","c4":"#ffffff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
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
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = col(c);
    if (v) px[yi * S + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return px[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c);
    if (!v) return;
    for (let j = y0; j < y1; j++) {
      if (j < 1 || j >= S - 1) continue;
      for (let i = x0; i < x1; i++) {
        if (i < 1 || i >= S - 1) continue;
        px[j * S + i] = v;
      }
    }
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++) {
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx;
        const v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - rm), maxX = Math.ceil(Math.max(x0, x1) + rm);
    const minY = Math.floor(Math.min(y0, y1) - rm), maxY = Math.ceil(Math.max(y0, y1) + rm);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      pt(ri + i, rj, c);
      pt(ri, rj + i, c);
    }
    if (rr >= 3) {
      pt(ri - 1, rj - 1, c); pt(ri + 1, rj - 1, c);
      pt(ri - 1, rj + 1, c); pt(ri + 1, rj + 1, c);
    }
    if (cCore) pt(ri, rj, cCore);
  }
  function outline(cKey, onlyInside) {
    const v = col(cKey);
    const copy = px.slice();
    const stop = onlyInside ? 1 : 0;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S]) {
          if (x >= stop && y >= stop) px[i] = v;
        }
      }
    }
  }
  function outlineDiag(cKey) {
    const v = col(cKey);
    const copy = px.slice();
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S] ||
            copy[i - S - 1] || copy[i - S + 1] || copy[i + S - 1] || copy[i + S + 1]) {
          px[i] = v;
        }
      }
    }
  }
  function shadeClip(fn) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) {
          const nc = fn(x, y, px[i]);
          if (nc) px[i] = col(nc);
        }
      }
    }
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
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
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_crystal_bridge_16bit;
},
function(){
const quilted_puffer_mittens_16bit = (() => {
  // 中綿入りのぷっくり手袋 16bit
  const S = 72;
  const PAL = {"K":"#24141b","r0":"#781422","r1":"#c92936","r2":"#f25852","r3":"#ff968a","w0":"#b8b0b8","w1":"#ebe4eb","w2":"#ffffff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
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
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = col(c);
    if (v) px[yi * S + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return px[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c);
    if (!v) return;
    for (let j = y0; j < y1; j++) {
      if (j < 1 || j >= S - 1) continue;
      for (let i = x0; i < x1; i++) {
        if (i < 1 || i >= S - 1) continue;
        px[j * S + i] = v;
      }
    }
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++) {
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx;
        const v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - rm), maxX = Math.ceil(Math.max(x0, x1) + rm);
    const minY = Math.floor(Math.min(y0, y1) - rm), maxY = Math.ceil(Math.max(y0, y1) + rm);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      pt(ri + i, rj, c);
      pt(ri, rj + i, c);
    }
    if (rr >= 3) {
      pt(ri - 1, rj - 1, c); pt(ri + 1, rj - 1, c);
      pt(ri - 1, rj + 1, c); pt(ri + 1, rj + 1, c);
    }
    if (cCore) pt(ri, rj, cCore);
  }
  function outline(cKey, onlyInside) {
    const v = col(cKey);
    const copy = px.slice();
    const stop = onlyInside ? 1 : 0;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S]) {
          if (x >= stop && y >= stop) px[i] = v;
        }
      }
    }
  }
  function outlineDiag(cKey) {
    const v = col(cKey);
    const copy = px.slice();
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S] ||
            copy[i - S - 1] || copy[i - S + 1] || copy[i + S - 1] || copy[i + S + 1]) {
          px[i] = v;
        }
      }
    }
  }
  function shadeClip(fn) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) {
          const nc = fn(x, y, px[i]);
          if (nc) px[i] = col(nc);
        }
      }
    }
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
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
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return quilted_puffer_mittens_16bit;
},
function(){
const iced_yuzu_honey_tea_16bit = (() => {
  // 輪切りゆずの蜂蜜アイス茶 16bit
  const S = 72;
  const PAL = {"K":"#241a18","g0":"#5e738c","g1":"#9bb6cf","g2":"#d8ebf7","g3":"#ffffff","t0":"#9e5c14","t1":"#e0a21c","t2":"#ffdc42","t3":"#fff6a6","y0":"#b87612","y1":"#f7d828","y2":"#fffce0"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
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
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = col(c);
    if (v) px[yi * S + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= S || yi >= S) return 0;
    return px[yi * S + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c);
    if (!v) return;
    for (let j = y0; j < y1; j++) {
      if (j < 1 || j >= S - 1) continue;
      for (let i = x0; i < x1; i++) {
        if (i < 1 || i >= S - 1) continue;
        px[j * S + i] = v;
      }
    }
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++) {
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx;
        const v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const rm = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - rm), maxX = Math.ceil(Math.max(x0, x1) + rm);
    const minY = Math.floor(Math.min(y0, y1) - rm), maxY = Math.ceil(Math.max(y0, y1) + rm);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    const y0 = Math.floor(cy - hh), y1 = Math.ceil(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
    }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      pt(ri + i, rj, c);
      pt(ri, rj + i, c);
    }
    if (rr >= 3) {
      pt(ri - 1, rj - 1, c); pt(ri + 1, rj - 1, c);
      pt(ri - 1, rj + 1, c); pt(ri + 1, rj + 1, c);
    }
    if (cCore) pt(ri, rj, cCore);
  }
  function outline(cKey, onlyInside) {
    const v = col(cKey);
    const copy = px.slice();
    const stop = onlyInside ? 1 : 0;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S]) {
          if (x >= stop && y >= stop) px[i] = v;
        }
      }
    }
  }
  function outlineDiag(cKey) {
    const v = col(cKey);
    const copy = px.slice();
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - S] || copy[i + S] ||
            copy[i - S - 1] || copy[i - S + 1] || copy[i + S - 1] || copy[i + S + 1]) {
          px[i] = v;
        }
      }
    }
  }
  function shadeClip(fn) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) {
          const nc = fn(x, y, px[i]);
          if (nc) px[i] = col(nc);
        }
      }
    }
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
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
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_yuzu_honey_tea_16bit;
},
function(){
const balsa_glider_plane_16bit = (() => {
  // 軽木のゴム飛ばし飛行機  12fps
  const S = 72;
  const PAL = {"K":"#251728","w0":"#a97445","w1":"#d19e66","w2":"#edd09e","w3":"#fff1d2","r0":"#8d2428","r1":"#cc3732","r2":"#f25c49","r3":"#ff967d","b0":"#6e5234","b1":"#b88f54","b2":"#f0cf7b","y0":"#c7932c","y1":"#ffe073","s0":"#6c7c96","s1":"#b6c7de","s2":"#ffffff","g0":"#9ac7d9","g1":"#dcf4fc"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 3.5);
    const pitch = Math.sin(t * Math.PI / 12 - 0.5) * 0.05;
    const cx = 36, cy = 37 + bob;
    const P = (x, y) => rot(x, y, cx, cy, pitch);

    // Back wing far half (upper-left)
    const bw = [P(28, 28), P(44, 17), P(51, 20), P(36, 33)];
    poly(bw, (x, y) => (x + y < 65 ? C.w2 : C.w1));
    poly([P(39, 20), P(45, 17), P(49, 19), P(43, 23)], C.r1);

    // Tail vertical fin (left rear)
    poly([P(9, 29), P(17, 25), P(20, 38), P(12, 39)], (x, y) => y < 31 ? C.r2 : C.r1);
    line(...P(11, 30), ...P(17, 27), C.r3, 0);

    // Tail horizontal stabilizer
    poly([P(7, 40), P(19, 36), P(23, 39), P(11, 44)], (x, y) => y < 40 + bob ? C.w3 : C.w1);
    line(...P(9, 41), ...P(14, 39), C.r1, 0);

    // Fuselage balsa stick (long slender cream wood bar)
    const f0 = P(10, 41), f1 = P(57, 29);
    capsule(f0[0], f0[1], f1[0], f1[1], 2.2, (x, y, u, nd, dx, dy) =>
      dy < -0.3 ? C.w3 : dy < 0.35 ? C.w2 : C.w0
    );
    // Twisted yellow rubber band running beneath fuselage
    for (let i = 0; i < 8; i++) {
      const u = 0.14 + i * 0.1;
      const rx0 = f0[0] + (f1[0] - f0[0]) * u;
      const ry0 = f0[1] + (f1[1] - f0[1]) * u + 3.2;
      const rx1 = rx0 + 3.5, ry1 = ry0 - 0.8 + ((i + t) % 2 === 0 ? 1 : -1) * 0.6;
      line(rx0, ry0, rx1, ry1, i % 2 === 0 ? C.y1 : C.y0, 0);
    }
    // Tail hook pin
    rpx(...P(12, 43), C.s1);
    rpx(...P(13, 44), C.s0);

    // Front main wing sweeping toward viewer (lower-right)
    const fw = [P(24, 36), P(36, 33), P(50, 46), P(38, 52)];
    poly(fw, (x, y) => {
      const rel = (x - (24)) + (y - (36 + bob)) * 0.6;
      return rel > 22 ? C.w1 : rel > 10 ? C.w2 : C.w3;
    });
    // Red racing stripe across front wing
    poly([P(30, 41), P(42, 38), P(45, 42), P(34, 46)], (x, y) => (y - bob) < 42 ? C.r2 : C.r1);
    line(...P(26, 38), ...P(38, 50), C.w3, 0);
    // Wood rib accents
    line(...P(28, 35), ...P(39, 46), C.w0, 0);
    line(...P(33, 34), ...P(44, 45), C.w0, 0);

    // Nose plastic bearing hub
    const nPos = P(57, 29);
    ellipse(nPos[0], nPos[1], 3.0, 2.7, (x, y, u, v) => u + v < -0.4 ? C.r3 : u + v < 0.4 ? C.r1 : C.r0);

    // Spinning propeller at front nose
    const pCen = P(60, 28);
    const spin = (t / 24) * Math.PI * 8;
    const len = 10.5;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      const tipX = pCen[0] + Math.sin(a) * 3.8;
      const tipY = pCen[1] + Math.cos(a) * len;
      capsule(pCen[0], pCen[1], tipX, tipY, 1.3, (x, y, u) => u < 0.5 ? C.b2 : C.b1);
    }
    // Crisp prop blur arc accents
    ring(pCen[0], pCen[1], 3.6, 10.2, 0.4, C.g1, spin + 0.3, spin + 1.0);
    ring(pCen[0], pCen[1], 3.6, 10.2, 0.4, C.s2, spin + 3.4, spin + 4.0);
    ellipse(pCen[0], pCen[1], 1.6, 1.6, C.s2);
    px(pCen[0] + 1, pCen[1] + 1, C.s0);

    outline(C.K);
    // Light wind trails behind wingtip & tail
    if (t % 12 < 8) {
      const wx = 8 + (t % 6);
      line(wx - 2, 24 + bob, wx + 2, 23 + bob, C.g1, 0);
      line(wx + 1, 50 + bob, wx + 6, 48 + bob, C.s2, 0);
    }

    return flush();
  };
})();
return balsa_glider_plane_16bit;
},
function(){
const fencing_scoring_box_16bit = (() => {
  // フェンシングの得点ランプ器  12fps
  const S = 72;
  const PAL = {"K":"#201824","d0":"#1f2230","d1":"#31374a","d2":"#49526b","d3":"#687494","m0":"#58627a","m1":"#9aa7bf","m2":"#dce6f5","r0":"#5c1418","r1":"#941f22","r2":"#cc332e","r3":"#ff6a5c","g0":"#125432","g1":"#1c964d","g2":"#3be06e","g3":"#a8ff9f","gw":"#eaffde","y0":"#a36818","y1":"#f0b932","y2":"#fff08a","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const peak = ((t + 10) % 36) >= 8 && ((t + 10) % 36) <= 16;
    const pulse = hit ? (0.65 + 0.35 * Math.sin((t - 6) * 0.7)) : 0;

    // Coiled sensor cable stubs on bottom left/right
    bez([11, 52], [7, 57], [13, 61], 1.6, C.d1, 14);
    bez([60, 52], [65, 57], [59, 61], 1.6, C.d1, 14);

    // Little angled base stand feet
    rrect(15, 53, 9, 5, 1.5, (x, y) => y < 55 ? C.m1 : C.d0);
    rrect(48, 53, 9, 5, 1.5, (x, y) => y < 55 ? C.m1 : C.d0);

    // Main sturdy dark scoring box casing with beveled top
    rrect(10, 21, 52, 34, 4.5, (x, y, u, v) => {
      if (v < 0.14) return u < 0.8 ? C.d3 : C.d2;
      if (v > 0.88) return C.d0;
      return u < 0.08 ? C.d2 : u > 0.92 ? C.d0 : C.d1;
    });
    // Recessed matte dark face plate
    rrect(14, 26, 44, 24, 2.5, (x, y, u, v) => v < 0.15 ? C.d0 : C.d1);
    // Metallic top trim rim & side corner screws
    line(14, 23, 56, 23, C.m1, 0);
    px(13, 25, C.m2); px(58, 25, C.m0);
    px(13, 51, C.m0); px(58, 51, C.m0);

    // Left lamp bezel & red dome lens (standby dim red)
    ellipse(26, 38, 10.5, 10.5, (x, y, u, v) => u + v < -0.2 ? C.m2 : u + v < 0.4 ? C.m1 : C.m0);
    ellipse(26, 38, 8.6, 8.6, (x, y, u, v, d) => {
      if (d > 0.88) return C.r0;
      if (Math.hypot(u + 0.34, v + 0.34) < 0.25) return C.r3;
      return u + v < 0.1 ? C.r2 : C.r1;
    });
    // Inner dark horizontal lens louver
    line(20, 41, 32, 41, C.r0, 0);
    line(21, 35, 31, 35, C.r0, 0);

    // Right lamp bezel & green dome lens (LIGHTS UP brightly!)
    ellipse(46, 38, 10.5, 10.5, (x, y, u, v) => u + v < -0.2 ? C.m2 : u + v < 0.4 ? C.m1 : C.m0);
    ellipse(46, 38, 8.6, 8.6, (x, y, u, v, d) => {
      if (d > 0.90) return hit ? C.g1 : C.g0;
      if (hit) {
        if (Math.hypot(u + 0.32, v + 0.34) < 0.30) return C.W;
        if (d < (peak ? 0.55 : 0.38)) return C.gw;
        if (d < 0.72) return C.g3;
        return C.g2;
      }
      if (Math.hypot(u + 0.34, v + 0.34) < 0.22) return C.g2;
      return u + v < 0.1 ? C.g1 : C.g0;
    });
    if (!hit) { line(40, 41, 52, 41, C.g0, 0); line(41, 35, 51, 35, C.g0, 0); }

    // Center white/yellow indicator strip & tiny button leds
    rrect(34, 46, 4, 3, 0.5, hit ? C.y2 : C.y0);
    px(35, 29, C.y1); px(36, 29, C.y1);
    px(35, 32, hit ? C.g3 : C.d2);

    // Top mini switch & aerial stub
    rrect(31, 16, 10, 5, 1.5, (x, y, u) => u < 0.4 ? C.m2 : C.m0);
    ellipse(36, 17, 2.2, 1.4, hit ? C.y2 : C.y1);

    outline(C.K);

    // Crisp white & bright green spark burst above lit green lamp
    if (hit) {
      const burst = t - 6;
      const spread = Math.min(10, burst * 0.75 + 2);
      const pts = [
        [46, 20 - Math.round(spread * 0.8)],
        [56 + Math.round(spread * 0.5), 24 - Math.round(spread * 0.5)],
        [58 + Math.round(spread * 0.6), 37],
        [40, 19 - Math.round(spread * 0.4)]
      ];
      pts.forEach((p, idx) => {
        if (burst < 15 || idx % 2 === 0) {
          sparkle(p[0], p[1], peak && idx < 2 ? 3 : 2, C.W, idx === 2 ? C.g3 : C.y2);
        }
      });
      // Outer flash halo rays around top of green dome
      if (pulse > 0.55) {
        line(46, 22, 46, 14, C.W, 0);
        line(55, 27, 61, 21, C.gw, 0);
        line(57, 38, 63, 38, C.g3, 0);
      }
      // Subtle pixel dots flying off
      if (burst > 1 && burst < 18) {
        rpx(46 - burst * 0.6, 15 - (burst % 6), C.W);
        rpx(55 + burst * 0.5, 29 + Math.sin(burst) * 3, C.g3);
      }
    }

    return flush();
  };
})();
return fencing_scoring_box_16bit;
},
function(){
const stained_glass_moon_charm_16bit = (() => {
  // 三日月のステンド飾り  12fps
  const S = 72;
  const PAL = {"K":"#1a1526","l0":"#161b2e","l1":"#2e354f","b0":"#13245c","b1":"#1d44a8","b2":"#2d74d9","b3":"#5caeff","b4":"#a8e0ff","i0":"#271e6e","i1":"#4435b5","i2":"#6e64e6","g0":"#9e6b20","g1":"#e0a938","g2":"#ffe57f","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const pivX = 36, pivY = 9;
    const P = (x, y) => rot(x, y, pivX, pivY, swing);

    // Hanging brass ring & slender chain at top
    ring(pivX, pivY, 3.0, 3.0, 0.7, C.g1);
    px(pivX - 1, pivY - 3, C.g2);
    const chEnd = P(36, 18);
    line(pivX, pivY + 3, chEnd[0], chEnd[1], C.g0, 0);
    px(Math.round((pivX + chEnd[0]) / 2), Math.round((pivY + 3 + chEnd[1]) / 2), C.g2);

    // Crescent moon stained-glass body (rotated around hanging pivot)
    const moonC = P(35, 38);
    const cutC = P(43, 35);
    for (let y = 14; y < 62; y++) {
      for (let x = 14; x < 60; x++) {
        const d1 = Math.hypot(x - moonC[0], y - moonC[1]);
        const d2 = Math.hypot(x - cutC[0], y - cutC[1]);
        if (d1 <= 20.5 && d2 >= 14.5) {
          // Local unrotated coords for stable mosaic lead seams
          const lp = rot(x, y, pivX, pivY, -swing);
          const lx = lp[0], ly = lp[1];
          const ang = Math.atan2(ly - 38, lx - 35);
          const rad = Math.hypot(lx - 35, ly - 38);
          const seg = Math.floor((ang + Math.PI) / 0.68);
          const seamA = Math.abs(((ang + Math.PI) % 0.68) - 0.34) > 0.31;
          const seamR = Math.abs(rad - 15.6) < 0.7;
          if (seamA || seamR || d1 > 19.3 || d2 < 15.7) {
            px(x, y, C.l0);
          } else {
            const inner = rad < 15.6;
            const sh = Math.sin(t * Math.PI / 24 + seg * 0.9) * 0.5 + 0.5;
            if (seg % 4 === 0) px(x, y, inner ? C.b4 : sh > 0.6 ? C.b3 : C.b2);
            else if (seg % 4 === 1) px(x, y, inner ? C.b2 : C.b1);
            else if (seg % 4 === 2) px(x, y, inner ? C.i2 : C.i1);
            else px(x, y, inner ? C.b3 : C.b0);
            if ((lx + ly) % 7 === 0 && inner) px(x, y, C.b4);
          }
        }
      }
    }

    // Little stained-glass star charm dangling in crescent hollow
    const stTop = P(43, 27), stPos = P(44, 38);
    line(stTop[0], stTop[1], stPos[0], stPos[1], C.g1, 0);
    const sPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + swing;
      const rr = i % 2 === 0 ? 5.6 : 2.5;
      sPts.push([stPos[0] + Math.cos(a) * rr, stPos[1] + Math.sin(a) * rr]);
    }
    poly(sPts, (x, y) => (x + y < stPos[0] + stPos[1]) ? C.g2 : C.g1);
    px(Math.round(stPos[0]), Math.round(stPos[1]), C.W);

    // Lower tiny blue glass teardrop bead
    const bdTop = P(33, 57), bdPos = P(33, 61);
    line(bdTop[0], bdTop[1], bdPos[0], bdPos[1] - 2, C.g1, 0);
    ellipse(bdPos[0], bdPos[1], 2.5, 3.2, (x, y, u, v) => u + v < -0.3 ? C.b4 : C.b2);

    outline(C.K);

    // Twinkling starlight glints
    const tw1 = Math.sin(t * Math.PI / 12);
    const tw2 = Math.sin((t + 16) * Math.PI / 12);
    if (tw1 > 0.25) {
      const p1 = P(20, 31);
      sparkle(p1[0], p1[1], tw1 > 0.7 ? 4 : 2, C.W, C.b4);
    }
    if (tw2 > 0.25) {
      const p2 = P(47, 50);
      sparkle(p2[0], p2[1], tw2 > 0.7 ? 3 : 2, C.W, C.g2);
    }

    return flush();
  };
})();
return stained_glass_moon_charm_16bit;
},
function(){
const wooden_rain_wheel_16bit = (() => {
  // 砂が鳴る回転木製ドラム  12fps
  const S = 72;
  const PAL = {"K":"#261820","w0":"#5e311d","w1":"#8c4c2a","w2":"#bf7642","w3":"#e8a86b","g0":"#6485a3","g1":"#9dc9e3","g2":"#e1f5ff","s0":"#d1a34b","s1":"#ffe078","c0":"#2e8bc0","c1":"#6ed4ff","c2":"#d9f8ff","m0":"#6b4f27","m1":"#d9aa43"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const ang = (t / 48) * Math.PI * 2;
    const cx = 36, cy = 36;

    // Slight wooden drum side rim depth (tilted bottom-right thickness)
    ellipse(cx + 2, cy + 3, 22, 22, (x, y, u, v) => v > 0.3 ? C.w0 : C.w1);
    // Main round wooden drum bezel
    ellipse(cx, cy, 22, 22, (x, y, u, v, d) => {
      const grain = Math.sin((u * 3 + v * 2) * 5) * 0.1;
      const lit = 0.55 - u * 0.32 - v * 0.38 + grain;
      return pick([C.w0, C.w1, C.w2, C.w3], lit, x, y, 0.22);
    });
    // Brass rivets around wooden rim rotating with wheel
    for (let i = 0; i < 8; i++) {
      const a = ang + (i / 8) * Math.PI * 2;
      const rx = cx + Math.cos(a) * 19, ry = cy + Math.sin(a) * 19;
      ellipse(rx, ry, 1.3, 1.3, i % 2 === 0 ? C.m1 : C.m0);
    }

    // Clear recessed glass chamber inside drum
    ellipse(cx, cy, 16.5, 16.5, (x, y, u, v, d) => {
      if (d > 0.90) return C.w0;
      if (u + v < -0.75) return C.g2;
      if (u * u + v * v < 0.7 && u < -0.1 && v < 0.1) return C.g1;
      return C.g0;
    });

    // Rotating internal wooden peg baffles
    for (let i = 0; i < 4; i++) {
      const a = ang + i * (Math.PI / 2);
      const px0 = cx + Math.cos(a) * 4, py0 = cy + Math.sin(a) * 4;
      const px1 = cx + Math.cos(a) * 15, py1 = cy + Math.sin(a) * 15;
      line(px0, py0, px1, py1, C.w1, 1.1);
      line(px0, py0 - 1, px1, py1 - 1, C.w3, 0);
    }
    // Center wood hub cap
    ellipse(cx, cy, 3.6, 3.6, (x, y, u, v) => u + v < -0.2 ? C.w3 : C.w1);
    px(cx - 1, cy - 1, C.m1);

    // Falling sand & colorful beads showering downward inside glass chamber
    for (let i = 0; i < 18; i++) {
      const seed = (i * 19 + 7) % 29;
      const fall = ((t * 1.4 + seed * 1.7) % 26) - 13;
      const sx = cx + Math.sin(seed * 1.3 + ang * 0.4) * 11.5;
      const sy = cy + fall;
      if (Math.hypot(sx - cx, sy - cy) < 15.0) {
        const col = i % 3 === 0 ? C.s1 : i % 3 === 1 ? C.c1 : C.s0;
        rpx(sx, sy, col);
        if (i % 4 === 0) rpx(sx, sy + 1, C.g2);
      }
    }
    // Settled little sand pile at bottom rim
    ellipse(cx, cy + 12.5, 9, 3.5, (x, y, u, v) => {
      if (Math.hypot(x - cx, y - cy) > 15.8) return 0;
      return v < 0 ? C.s1 : C.s0;
    });

    // Crisp diagonal glass glare streak
    line(25, 29, 31, 23, C.g2, 0.5);
    line(27, 33, 35, 25, C.g2, 0);

    outline(C.K);

    // Soft cyan sound-wave ripples expanding symmetrically outside drum
    const rPhase1 = (t % 24) / 24;
    const rPhase2 = ((t + 12) % 24) / 24;
    if (rPhase1 < 0.85) {
      const rr = 23 + rPhase1 * 8;
      ring(cx, cy, rr, rr, 0.5, rPhase1 < 0.45 ? C.c2 : C.c1, -0.55, 0.55);
      ring(cx, cy, rr, rr, 0.5, rPhase1 < 0.45 ? C.c2 : C.c1, Math.PI - 0.55, Math.PI + 0.55);
    }
    if (rPhase2 < 0.75) {
      const rr = 23 + rPhase2 * 7;
      ring(cx, cy, rr, rr, 0.4, C.c0, -0.35, 0.35);
      ring(cx, cy, rr, rr, 0.4, C.c0, Math.PI - 0.35, Math.PI + 0.35);
    }

    return flush();
  };
})();
return wooden_rain_wheel_16bit;
},
function(){
const braided_hemp_cord_16bit = (() => {
  // 撚り合わせた太い麻紐巻き  12fps
  const S = 72;
  const PAL = {"K":"#261b18","h0":"#5e4028","h1":"#8c663e","h2":"#b88e5c","h3":"#dbb884","h4":"#f5dfb8"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20) * 3.0;
    const cx = 34, cy = 35;

    // Stacked coiled hemp rope (3 chunky isometric-ish oval turns from bottom up)
    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 10 - layer * 9.5;
      const rx = 20 - layer * 1.4;
      const ry = 10.5 - layer * 0.5;
      // Inner shadow hole on top loop
      if (layer === 2) {
        ellipse(cx, ly, rx - 5, ry - 3, C.h0);
      }
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue; // hidden rear
        const px0 = cx + Math.cos(a) * rx;
        const py0 = ly + Math.sin(a) * ry;
        const twist = Math.sin(a * 14 + layer * 1.8);
        ellipse(px0, py0, 4.6, 4.2, (x, y, u, v) => {
          const lit = 0.55 - v * 0.35 - u * 0.15 + twist * 0.24;
          if (Math.abs(twist) > 0.85 && v > -0.1) return C.h0;
          return pick([C.h0, C.h1, C.h2, C.h3, C.h4], lit, x, y, 0.2);
        });
      }
    }
    // Inner top coil spiral wrap
    const steps2 = 40;
    for (let i = 0; i <= steps2; i++) {
      const a = 0.4 + (i / steps2) * Math.PI * 1.65;
      const px0 = cx + Math.cos(a) * 11.5;
      const py0 = cy - 9 + Math.sin(a) * 6.0;
      const twist = Math.sin(a * 10);
      ellipse(px0, py0, 3.6, 3.2, (x, y, u, v) =>
        pick([C.h0, C.h1, C.h2, C.h3, C.h4], 0.58 - v * 0.3 + twist * 0.25, x, y, 0.18)
      );
    }

    // Loose unraveling hemp tail curling outward on bottom-right & swaying gently
    const tx = 58 + sway * 0.5, ty = 52 - Math.abs(sway) * 0.4;
    bez([49, 44], [55 + sway * 0.3, 44], [tx, ty], 3.3, (x, y, u, nd, dx, dy) => {
      const tw = Math.sin(u * 18);
      return pick([C.h0, C.h1, C.h2, C.h3, C.h4], 0.58 - dy * 0.35 + tw * 0.22, x, y, 0.18);
    }, 26);

    // Individual frayed fiber tufts fluttering at tip
    for (let k = -2; k <= 2; k++) {
      const fx = tx + 5 + Math.abs(k) * 0.3 + sway * (0.25 + k * 0.08);
      const fy = ty + k * 1.9 + Math.sin(t * Math.PI / 10 + k) * 1.2;
      line(tx + 1, ty + k * 0.6, fx, fy, k % 2 === 0 ? C.h4 : C.h2, 0);
    }

    // Small fiber binding wrap at left of bundle
    capsule(15, 29, 17, 43, 2.0, (x, y, u, nd, dx) => dx < -0.2 ? C.h3 : dx > 0.3 ? C.h0 : C.h1);

    outline(C.K);

    return flush();
  };
})();
return braided_hemp_cord_16bit;
}
]);

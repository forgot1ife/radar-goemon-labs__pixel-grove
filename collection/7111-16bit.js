window.pixelBatch("7111-16bit",[
function(){
const bamboo_leaf_bo_staff_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1b2024", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.65 * ex - 0.76 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BAM = ["#15483c", "#20725a", "#38a678", "#6ed494", "#aef2b6"];
  const BRASS = ["#5e3c0e", "#9e6c1c", "#d8a836", "#f8da6e", "#fff6c0"];
  const LEAF = ["#1f5824", "#3b8a36", "#6ec248", "#a8e870"];
  const CORD = ["#6e121e", "#b0282c", "#e44c3c", "#ff9a72"];

  function drawLeaf(bx, by, tx, ty, w, side) {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * side, ny = dx / L * side;
    part(() => {
      poly([
        [bx, by],
        [bx + dx * 0.35 + nx * w, by + dy * 0.35 + ny * w],
        [bx + dx * 0.72 + nx * w * 0.45, by + dy * 0.72 + ny * w * 0.45],
        [tx, ty],
        [bx + dx * 0.68 - nx * w * 0.45, by + dy * 0.68 - ny * w * 0.45],
        [bx + dx * 0.32 - nx * w * 0.75, by + dy * 0.32 - ny * w * 0.75]
      ], LEAF);
      seg(bx + dx * 0.1, by + dy * 0.1, tx - dx * 0.14, ty - dy * 0.14, "#cff89c");
      seg(bx, by, bx + dx * 0.72, by + dy * 0.72, "#1c4a20");
    }, "#142a18");
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const bobY = Math.sin(a) * 1.4;
    const tilt = Math.sin(a) * 0.03;
    const cx = 34, cy = 34 + bobY;
    const half = 31;
    const ang = -Math.PI * 0.25 + tilt;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const x0 = cx - ux * half, y0 = cy - uy * half;
    const x1 = cx + ux * half, y1 = cy + uy * half;

    part(() => {
      cap(x0, y0, x1, y1, 3.3, 3.3, BAM);
      const sPos = -0.25 + ((f % 36) / 36) * 1.5;
      for (const nt of [0.22, 0.40, 0.58, 0.76]) {
        const jx = x0 + (x1 - x0) * nt, jy = y0 + (y1 - y0) * nt;
        seg(jx - nx * 3.8, jy - ny * 3.8, jx + nx * 3.8, jy + ny * 3.8, "#10382e");
        seg(jx - nx * 3.5 - ux, jy - ny * 3.5 - uy, jx + nx * 3.5 - ux, jy + ny * 3.5 - uy, "#aef2b6");
        seg(jx - nx * 3.3 + ux, jy - ny * 3.3 + uy, jx + nx * 3.3 + ux, jy + ny * 3.3 + uy, "#247058");
      }
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        if (t > 0.14 && t < 0.86) {
          const px0 = x0 + (x1 - x0) * t + nx * 1.2;
          const py0 = y0 + (y1 - y0) * t + ny * 1.2;
          if (Math.abs(t - sPos) < 0.08) {
            px(px0, py0, W);
            px(px0 - nx, py0 - ny, "#d4ffe0");
          } else if (Math.abs(t - sPos) < 0.14) {
            px(px0, py0, "#b8f8c4");
          }
        }
      }
    }, K);

    const drawTip = (tStart, tEnd) => {
      const tx0 = x0 + (x1 - x0) * tStart, ty0 = y0 + (y1 - y0) * tStart;
      const tx1 = x0 + (x1 - x0) * tEnd, ty1 = y0 + (y1 - y0) * tEnd;
      part(() => {
        cap(tx0, ty0, tx1, ty1, 3.8, 3.8, BRASS);
        const mx = (tx0 + tx1) * 0.5, my = (ty0 + ty1) * 0.5;
        seg(tx0 - nx * 4.0, ty0 - ny * 4.0, tx0 + nx * 4.0, ty0 + ny * 4.0, "#684210");
        seg(mx - nx * 3.4, my - ny * 3.4, mx + nx * 3.4, my + ny * 3.4, "#fff6c0");
      }, "#362008");
    };
    drawTip(0.0, 0.14);
    drawTip(0.86, 1.0);

    const kt = 0.72;
    const kx = x0 + (x1 - x0) * kt, ky = y0 + (y1 - y0) * kt;
    const sway1 = Math.sin(a + 0.4) * 2.5;
    const sway2 = Math.sin(a - 0.8) * 2.8;

    drawLeaf(kx - nx * 2.2, ky - ny * 2.2, kx - nx * 17 + ux * 4 + sway1, ky - ny * 17 + uy * 4 - Math.abs(sway1) * 0.3, 4.4, -1);
    drawLeaf(kx + nx * 2.2, ky + ny * 2.2, kx + nx * 16 - ux * 5 + sway2 * 0.6, ky + ny * 16 - uy * 5 + sway2 * 0.4, 4.0, 1);

    part(() => {
      for (const dt of [-0.025, 0.0, 0.025]) {
        const bx = x0 + (x1 - x0) * (kt + dt), by = y0 + (y1 - y0) * (kt + dt);
        cap(bx - nx * 3.4, by - ny * 3.4, bx + nx * 3.4, by + ny * 3.4, 1.4, 1.4, CORD);
      }
      cap(kx - nx * 1, ky - ny * 1, kx + nx * 2.5 - ux * 4, ky + ny * 2.5 - uy * 4, 1.3, 0.9, CORD);
    }, "#3d0c14");

    const f1 = f % 36;
    if (f1 < 8) star(x0 + 2, y0 - 1, [0, 1, 2, 2, 1, 0, 0, -1][f1], "#ffe66d");
    const f2 = (f - 28 + 36) % 36;
    if (f2 < 8) star(x1 - 1, y1 + 1, [0, 1, 2, 2, 1, 0, 0, -1][f2], "#ffe66d");
    const f3 = (f - 18 + 48) % 48;
    if (f3 < 7) star(kx - nx * 10, ky - ny * 10, [0, 1, 2, 1, 0, -1, -1][f3], "#d8ffaa");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_leaf_bo_staff_16bit;
},
function(){
const owl_ear_tufts_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241614", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.38 * u - 0.58 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function rot(px0, py0, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = px0 - cx, dy = py0 - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BROWN = ["#3e2214", "#643a22", "#8e5834", "#b87c4e", "#d6a476"];
  const CREAM = ["#b08c68", "#d4b896", "#eedec6", "#fff8ee"];

  function drawFeather(bx, by, len, wid, ang, tipLight) {
    const r = (x, y) => rot(bx + x, by + y, bx, by, ang);
    part(() => {
      poly([
        r(-wid * 0.65, 2),
        r(-wid, -len * 0.35),
        r(-wid * 0.65, -len * 0.72),
        r(0, -len),
        r(wid * 0.7, -len * 0.68),
        r(wid * 0.95, -len * 0.3),
        r(wid * 0.6, 2)
      ], BROWN);
      for (let k = 0.18; k <= 0.78; k += 0.24) {
        const y = -len * k;
        const w = wid * (1 - k * 0.45);
        const s1 = r(-w * 0.75, y + 1.5), s2 = r(w * 0.75, y - 0.5);
        seg(s1[0], s1[1], s2[0], s2[1], "#eedec6");
        const d1 = r(-w * 0.7, y - 2.0), d2 = r(w * 0.7, y - 3.6);
        seg(d1[0], d1[1], d2[0], d2[1], "#3e2214");
      }
      if (tipLight) {
        const t1 = r(-wid * 0.35, -len * 0.78), t2 = r(wid * 0.25, -len * 0.90);
        seg(t1[0], t1[1], t2[0], t2[1], "#fff6e6");
      }
      const sh0 = r(0, 0), sh1 = r(0, -len * 0.85);
      seg(sh0[0], sh0[1], sh1[0], sh1[1], "#3a1e12");
    }, K);
  }

  function drawTuft(bx, by, side, ang) {
    const ba = side * 0.30 + ang;
    drawFeather(bx + side * 4.5, by + 1, 18, 4.6, ba + side * 0.24, false);
    drawFeather(bx - side * 1.5, by + 2, 23, 5.2, ba - side * 0.10, true);
    drawFeather(bx + side * 1.5, by, 28, 5.5, ba + side * 0.06, true);
    part(() => {
      const p1 = rot(bx - side * 4.5, by - 4, bx, by, ba);
      const p2 = rot(bx - side * 1.8, by - 13, bx, by, ba);
      const p3 = rot(bx + side * 3.5, by - 6, bx, by, ba);
      poly([p1, p2, p3, [bx + side * 4.5, by + 4], [bx - side * 4.5, by + 4]], CREAM);
      for (let i = -3; i <= 3; i += 2) {
        const q = rot(bx + i, by - 6, bx, by, ba);
        px(q[0], q[1], i % 4 === 0 ? "#8e5834" : W);
      }
    }, "#4e2e1c");
  }

  function scene(f) {
    let angL = 0, angR = 0, bob = 0;
    if (f < 8) {
      angL = -Math.sin(f / 8 * Math.PI) * 0.18;
    } else if (f < 12) {
      angL = -Math.sin((f - 8) / 4 * Math.PI) * 0.12;
    } else if (f < 22) {
      bob = Math.sin((f - 12) / 10 * Math.PI) * 1.1;
    } else if (f < 30) {
      angR = Math.sin((f - 22) / 8 * Math.PI) * 0.20;
    } else if (f < 34) {
      angR = Math.sin((f - 30) / 4 * Math.PI) * 0.14;
    } else if (f < 42) {
      const t = (f - 34) / 8;
      const w = Math.sin(t * Math.PI);
      angL = -w * 0.11;
      angR = w * 0.11;
      bob = -w * 1.1;
    } else {
      bob = Math.sin((f - 42) / 6 * Math.PI) * 0.6;
    }

    const by = 48 + bob;
    drawTuft(23, by - 2, -1, angL);
    drawTuft(45, by - 2, 1, angR);

    part(() => {
      ell(34, by + 3, 18.5, 6.8, BROWN);
      ell(26, by + 1, 8.8, 4.0, CREAM);
      ell(42, by + 1, 8.8, 4.0, CREAM);
      poly([[29, by - 2], [34, by + 6], [39, by - 2], [34, by + 1]], "#3e2214");
      for (let i = -14; i <= 14; i += 4) {
        const yOff = Math.abs(i) * 0.12;
        px(34 + i, by + 3.5 + yOff, "#3e2214");
        px(34 + i + 1, by + 4.5 + yOff, "#eedec6");
        px(34 + i, by + 1 + yOff, "#fff8ee");
      }
      seg(17, by + 3, 21, by - 2, "#fff8ee");
      seg(51, by + 3, 47, by - 2, "#fff8ee");
    }, K);

    if (f >= 3 && f <= 9) {
      const t = f - 3;
      if (t < 6) {
        glint(10 + (t > 2 ? 1 : 0), 19 - t * 0.5, W);
        glint(8, 22, "#eedec6");
      }
    }
    if (f >= 25 && f <= 31) {
      const t = f - 25;
      if (t < 6) {
        glint(58 - (t > 2 ? 1 : 0), 19 - t * 0.5, W);
        glint(60, 22, "#eedec6");
      }
    }
    if (f >= 36 && f <= 40) {
      glint(34, 15, W);
      glint(33, 16, "#ffe8b8");
      glint(35, 16, "#ffe8b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return owl_ear_tufts_16bit;
},
function(){
const tennis_ball_hopper_wire_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#201a28", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BALL = ["#4b7a16", "#7cb21a", "#b4de22", "#def646", "#f6ff8a"];
  const SEAM = "#e8f0d8";
  const WIRE_DARK = "#586274";
  const WIRE_MID = "#9aa4b8";
  const WIRE_HI = "#e4ecfa";

  function drawBall(cx, cy, rx, ry, seamMode) {
    part(() => {
      ell(cx, cy, rx, ry, BALL);
      if (seamMode === 0) {
        seg(cx - rx * 0.72, cy - ry * 0.25, cx - rx * 0.1, cy - ry * 0.15, SEAM);
        seg(cx - rx * 0.1, cy - ry * 0.15, cx + rx * 0.2, cy + ry * 0.65, SEAM);
        seg(cx + rx * 0.15, cy - ry * 0.72, cx + rx * 0.68, cy - ry * 0.1, SEAM);
      } else {
        seg(cx - rx * 0.55, cy - ry * 0.55, cx, cy, SEAM);
        seg(cx, cy, cx + rx * 0.6, cy + ry * 0.25, SEAM);
        seg(cx - rx * 0.4, cy + ry * 0.65, cx + rx * 0.45, cy + ry * 0.45, SEAM);
      }
      px(cx - rx * 0.35, cy - ry * 0.35, W);
    }, "#263c12");
  }

  function wireBarH(x, y, w) {
    rect(x, y - 1, w, 1, K);
    rect(x, y, w, 1, WIRE_HI);
    rect(x, y + 1, w, 1, WIRE_MID);
    rect(x, y + 2, w, 1, K);
  }
  function wireBarV(x, y, h) {
    rect(x - 1, y, 1, h, K);
    rect(x, y, 1, h, WIRE_MID);
    rect(x + 1, y, 1, h, WIRE_DARK);
    rect(x + 2, y, 1, h, K);
  }

  function scene(f) {
    let by = 0, rx = 4.6, ry = 4.5, ripple = 0;
    if (f < 4) {
      const t = f / 4;
      rx = 4.6 + Math.sin(t * Math.PI) * 0.9;
      ry = 4.5 - Math.sin(t * Math.PI) * 0.9;
    } else if (f < 18) {
      const t = (f - 4) / 14;
      const p = 1 - Math.pow(2 * t - 1, 2);
      by = -p * 11.5;
      rx = t > 0.2 && t < 0.8 ? 4.4 : 4.7;
      ry = t > 0.2 && t < 0.8 ? 4.9 : 4.4;
    } else if (f < 22) {
      const t = (f - 18) / 4;
      rx = 4.6 + Math.sin(t * Math.PI) * 1.1;
      ry = 4.5 - Math.sin(t * Math.PI) * 1.0;
      ripple = Math.sin(t * Math.PI) * 1.1;
    } else if (f < 32) {
      const t = (f - 22) / 10;
      const p = 1 - Math.pow(2 * t - 1, 2);
      by = -p * 6.5;
      rx = 4.45;
      ry = 4.75;
    } else if (f < 36) {
      const t = (f - 32) / 4;
      rx = 4.6 + Math.sin(t * Math.PI) * 0.6;
      ry = 4.5 - Math.sin(t * Math.PI) * 0.6;
      ripple = Math.sin(t * Math.PI) * 0.5;
    }

    part(() => {
      seg(11, 30, 11, 56, WIRE_DARK);
      seg(12, 30, 12, 56, WIRE_MID);
      seg(55, 30, 55, 56, WIRE_DARK);
      seg(56, 30, 56, 56, WIRE_MID);
      rect(14, 24, 40, 2, WIRE_DARK);
      rect(14, 25, 40, 1, WIRE_MID);
    }, K);

    part(() => {
      rect(16, 26, 36, 29, "#2d4c14");
    }, K);

    const rows = [
      [[21, 50, 0], [30, 50, 1], [38, 50, 0], [47, 50, 1]],
      [[25, 43, 1], [34, 43, 0], [43, 43, 1]],
      [[20, 36, 0], [29, 36, 1], [38, 36, 0], [47, 36, 1]],
      [[24, 29 + ripple * 0.5, 1], [34, 29 + ripple, 0], [44, 29 + ripple * 0.5, 1]]
    ];
    for (const row of rows) {
      for (const [cx, cy, sm] of row) drawBall(cx, cy, 4.6, 4.5, sm);
    }

    drawBall(29, 23 + ripple * 0.8, 4.6, 4.4, 0);
    drawBall(39, 23 + ripple * 0.8, 4.6, 4.4, 1);

    if (by < -1) ell(34, 20.5, Math.max(1.5, 3.8 + by * 0.16), 1.3, "#365c14");
    drawBall(34, 19 + by, rx, ry, 0);

    for (const x of [17, 25, 33, 41, 49]) wireBarV(x, 28, 28);
    wireBarH(14, 29, 40);
    wireBarH(14, 38, 40);
    wireBarH(14, 47, 40);
    wireBarH(14, 55, 40);

    part(() => {
      rect(13, 27, 42, 2, WIRE_HI);
      rect(13, 29, 42, 1, WIRE_DARK);
      rect(10, 29, 4, 2, WIRE_MID);
      rect(10, 31, 2, 12, WIRE_MID);
      rect(54, 29, 4, 2, WIRE_MID);
      rect(56, 31, 2, 12, WIRE_MID);
      rect(14, 56, 40, 2, WIRE_DARK);
      rect(11, 56, 5, 2, WIRE_HI);
      rect(52, 56, 5, 2, WIRE_HI);
      rect(11, 58, 3, 2, "#3a404c");
      rect(54, 58, 3, 2, "#3a404c");
    }, K);

    if (f >= 18 && f <= 21) {
      glint(27, 18, W); glint(41, 18, W);
    }
    if (f >= 10 && f <= 13) {
      glint(29, 9, "#f6ff9a"); glint(39, 9, "#f6ff9a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return tennis_ball_hopper_wire_16bit;
},
function(){
const roll_sticky_memo_cube_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#242230", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BOX_TOP = ["#e6ebf6", "#f4f6fc", W];
  const BOX_LEFT = ["#c6cee0", "#d8dfee", "#e8eef8"];
  const BOX_RIGHT = ["#9ba6be", "#b2bcd2", "#c6cee2"];
  const YEL = ["#b48208", "#dcac12", "#f6d028", "#ffe85c", "#fff6a8"];
  const YEL_SIDE = ["#8e6208", "#bc8a10", "#e2b820"];
  const METAL = ["#5a6476", "#8c96aa", "#c8d0e2", "#f4f8ff"];

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const pull = 3.2 + Math.sin(a) * 2.2;
    const flutter = Math.sin(a * 2 + 0.4) * 1.4;
    const bob = Math.sin(a) * 0.6;

    const oy0 = Math.round(bob);
    part(() => {
      poly([[11, 27 + oy0], [31, 18 + oy0], [52, 27 + oy0], [32, 37 + oy0]], BOX_TOP);
      poly([[11, 27 + oy0], [32, 37 + oy0], [32, 57 + oy0], [11, 47 + oy0]], BOX_LEFT);
      poly([[32, 37 + oy0], [52, 27 + oy0], [52, 47 + oy0], [32, 57 + oy0]], BOX_RIGHT);
      seg(11, 27 + oy0, 32, 37 + oy0, W);
      seg(32, 37 + oy0, 52, 27 + oy0, "#d8e0f0");
      seg(32, 37 + oy0, 32, 57 + oy0, "#7c869e");
      seg(12, 46 + oy0, 31, 55 + oy0, "#aeb8ce");
      seg(33, 55 + oy0, 51, 46 + oy0, "#848ea6");
    }, K);

    part(() => {
      ell(42, 42 + oy0, 6.2, 7.6, "#3a4052");
      ell(42, 42 + oy0, 5.2, 6.6, YEL_SIDE);
      ell(42, 42 + oy0, 3.8, 4.9, "#f6d028");
      ell(42, 42 + oy0, 2.2, 2.9, "#bc8a10");
      ell(42, 42 + oy0, 1.3, 1.7, "#3e2e20");
      const rOff = (f * 0.25) % (Math.PI * 2);
      px(42 + Math.cos(rOff) * 3.0, 42 + oy0 + Math.sin(rOff) * 3.8, "#fff498");
      px(42 - Math.cos(rOff) * 3.0, 42 + oy0 - Math.sin(rOff) * 3.8, "#a87408");
    }, K);

    part(() => {
      poly([[19, 25 + oy0], [34, 32 + oy0], [37, 29 + oy0], [22, 22 + oy0]], "#2c2838");
      poly([[21, 24 + oy0], [33, 30 + oy0], [35, 28 + oy0], [23, 22 + oy0]], YEL);
    }, K);

    part(() => {
      poly([[17, 28 + oy0], [31, 35 + oy0], [33, 33 + oy0], [19, 26 + oy0]], METAL);
      for (let i = 0; i < 6; i++) {
        px(19 + i * 2.2, 28 + oy0 + i * 1.1, i % 2 === 0 ? W : "#5a6476");
      }
    }, K);

    part(() => {
      const steps = 10;
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const dist = t * (10 + pull * 1.3);
        const cx = 24 - dist * 0.72;
        const cy = 26 + oy0 - dist * 0.85 + Math.sin(t * Math.PI * 1.3) * (3.2 + flutter * 0.5);
        topPts.push([cx - 5.5, cy + 2.8]);
        botPts.push([cx + 7.2, cy - 3.6]);
      }
      const p = topPts.concat(botPts.slice().reverse());
      poly(p, YEL);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const dist = t * (10 + pull * 1.3);
        const cx = 24 - dist * 0.72;
        const cy = 26 + oy0 - dist * 0.85 + Math.sin(t * Math.PI * 1.3) * (3.2 + flutter * 0.5);
        if (i % 3 === 0) seg(cx - 4.0, cy + 2.0, cx + 5.0, cy - 2.2, "#ffe85c");
      }
      const a0 = topPts[steps], a1 = botPts[steps];
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const x = a0[0] + (a1[0] - a0[0]) * t;
        const y = a0[1] + (a1[1] - a0[1]) * t;
        px(x, y, "#fff8b8");
        if (k % 2 === 1) px(x - 1, y - 1, "#fff8b8");
      }
      seg(topPts[0][0], topPts[0][1], topPts[steps][0], topPts[steps][1], "#c8960c");
      seg(botPts[0][0], botPts[0][1], botPts[steps][0], botPts[steps][1], "#fff6a8");
    }, "#5c3d06");

    const st = (f + 8) % 24;
    if (st < 6) star(28, 33 + oy0, [0, 1, 2, 1, 0, -1][st], "#ffe868");
    const st2 = (f + 20) % 24;
    if (st2 < 5) star(14, 15 + oy0, [0, 1, 1, 0, -1][st2], "#fff4a0");

    part(() => {
      px(21, 46 + oy0, "#9aa6c0");
      px(22, 46 + oy0, "#9aa6c0");
      px(23, 47 + oy0, "#9aa6c0");
      px(21, 48 + oy0, "#d8dfee");
    }, null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return roll_sticky_memo_cube_16bit;
},
function(){
const silver_wire_spool_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#201e2c", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.42 * u - 0.58 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.5 * ex - 0.85 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#8e6644", "#b88e64", "#d9b78a", "#eed6b0", "#faf0da"];
  const WOOD_RIM = ["#745032", "#9e744e", "#c49c70"];
  const SIL = ["#525c72", "#7a88a4", "#a8b6cf", "#d6e2f4", "#f4f8ff"];

  function scene(f) {
    const cx = 27;
    const sweep = (f % 48) / 48;
    const sheenY = 19 + sweep * 26;
    const sheenX = 16 + Math.sin(sweep * Math.PI * 2) * 3 + sweep * 22;

    part(() => {
      ell(cx, 51, 17, 6.2, WOOD_RIM);
      ell(cx, 48.5, 17, 6.0, WOOD);
      for (let i = -12; i <= 12; i += 4) {
        px(cx + i, 50.5, "#7c5636");
      }
    }, "#3b2616");

    part(() => {
      for (let y = 20; y <= 47; y++) {
        const w = 11.2;
        const alt = y % 2 === 0;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const u = dx / w;
          const curve = Math.cos(u * Math.PI * 0.5);
          if (curve <= 0) continue;
          let colIdx = Math.floor((0.45 - 0.55 * u + 0.35 * curve) * SIL.length);
          if (!alt) colIdx = Math.max(0, colIdx - 1);
          const dSheen = Math.abs((y - sheenY) + dx * 0.35);
          let c = SIL[Math.max(0, Math.min(SIL.length - 1, colIdx))];
          if (dSheen < 1.8) c = W;
          else if (dSheen < 3.6 && colIdx >= 2) c = "#e6f2ff";
          const yy = y + Math.round((1 - curve) * 1.4);
          px(cx + dx, yy, c);
        }
      }
      for (let y = 22; y <= 45; y += 3) {
        px(cx - 11, y, "#424a5e");
        px(cx + 11, y, "#424a5e");
      }
    }, "#262838");

    part(() => {
      ell(cx, 19.5, 17, 6.0, WOOD_RIM);
      ell(cx, 17.5, 17, 5.8, WOOD);
      ell(cx, 17.5, 11.5, 3.8, "#d9b78a");
      ell(cx, 17.5, 8.2, 2.7, "#c8a074");
      ell(cx, 17.5, 4.6, 1.8, "#523822");
      ell(cx, 18.0, 3.6, 1.2, "#2f1e14");
      seg(cx - 11, 14.5, cx - 5, 13.0, W);
    }, "#3b2616");

    const pts = [];
    const curlN = 28;
    const wave = Math.sin(f * Math.PI * 2 / 48) * 1.4;
    for (let i = 0; i <= curlN; i++) {
      const t = i / curlN;
      let wx, wy;
      if (t < 0.45) {
        const k = t / 0.45;
        wx = cx + 10.5 + k * 14;
        wy = 35 + Math.sin(k * Math.PI) * 7.5 + k * wave;
      } else {
        const k = (t - 0.45) / 0.55;
        const ang = Math.PI * 0.6 - k * Math.PI * 1.85;
        const rad = 8.2 - k * 2.2;
        wx = 50.5 + Math.cos(ang) * rad;
        wy = 32.5 + Math.sin(ang) * rad * 0.95 + wave * 0.5;
      }
      pts.push([wx, wy]);
    }

    part(() => {
      const wirePos = ((f - 16 + 48) % 48) / 48;
      for (let i = 0; i < pts.length - 1; i++) {
        const t = i / pts.length;
        const d = Math.abs(t - wirePos);
        const col = d < 0.08 ? W : d < 0.16 ? "#dceaff" : i % 3 === 0 ? "#8e9eb8" : "#cfdcf0";
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.1, 1.0, col);
      }
      const tip = pts[pts.length - 1];
      px(tip[0], tip[1], W);
    }, "#262838");

    const st1 = f % 24;
    if (st1 < 7) star(21, 29, [0, 1, 2, 2, 1, 0, -1][st1], "#cce4ff");
    const st2 = (f - 28 + 48) % 48;
    if (st2 < 8) {
      const tp = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.72))];
      star(tp[0], tp[1], [0, 1, 2, 2, 1, 0, -1, -1][st2], "#e0f2ff");
    }
    void sheenX;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return silver_wire_spool_16bit;
},
function(){
const faction_reputation_seal_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#26101a", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WAX = ["#4a0818", "#741022", "#a21c2e", "#cc323c", "#ee5c56"];
  const RIB = ["#460818", "#721226", "#a41e32", "#d03842"];
  const GOLD = ["#7a4a0a", "#b87c16", "#eab82a", "#ffe05c", "#fff8b8"];

  function ribbon(xTop, dir, wave) {
    part(() => {
      const x1 = xTop + dir * 6 + wave * 0.5;
      const x2 = xTop + dir * 13 + wave;
      const y1 = 44;
      const y2 = 60;
      const notchX = (x1 + x2) * 0.5 - dir * 1.2 + wave * 0.3;
      const notchY = 54.5;
      poly([
        [xTop - 4, 34],
        [xTop + 4, 34],
        [x2, y2],
        [notchX, notchY],
        [x1, y2]
      ], RIB);
      seg(xTop - 3, 36, x1 + (dir > 0 ? 1 : -1), y2 - 2, "#eab82a");
      seg(xTop + 3, 36, x2 - (dir > 0 ? 1 : -1), y2 - 2, "#eab82a");
      seg(xTop, 36, notchX, notchY - 2, "#d03842");
      void y1;
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const wL = Math.sin(a) * 2.2;
    const wR = Math.sin(a - 0.6) * 2.4;
    const bob = Math.sin(a) * 0.8;
    const cy = 26 + bob;
    const cx = 34;

    ribbon(28, -1, wL);
    ribbon(40, 1, wR);

    part(() => {
      area(cx - 21, cy - 21, cx + 21, cy + 21, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const rEdge = 17.5 + Math.sin(ang * 10 + 0.3) * 1.15 + Math.cos(ang * 5) * 0.85;
        if (dist > rEdge) return null;
        if (dist > 14.3) {
          const l = -0.5 * (dx / rEdge) - 0.6 * (dy / rEdge) + 0.45;
          return tone(WAX, Math.floor((l + 0.35) / 1.15 * WAX.length));
        }
        if (dist > 12.6) {
          return dist > 13.5 ? "#520918" : "#df4646";
        }
        const l2 = -0.3 * (dx / 12.6) - 0.4 * (dy / 12.6) + 0.35;
        return tone(WAX, Math.floor((l2 + 0.25) / 1.1 * (WAX.length - 1)));
      });

      const shPos = -30 + ((f % 36) / 36) * 62;
      area(cx - 17, cy - 17, cx + 17, cy + 17, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > 16.5 * 16.5) return null;
        const d = (dx + dy * 0.85) - shPos;
        if (Math.abs(d) < 1.6) return "#ffa090";
        if (Math.abs(d) < 3.0) return "#e45450";
        return null;
      });
    }, K);

    part(() => {
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4;
        px(cx + Math.cos(ang) * 13.6, cy + Math.sin(ang) * 13.6, i < 4 ? "#ffe05c" : "#eab82a");
      }
      poly([[cx - 10, cy - 3], [cx - 5, cy - 4], [cx - 1, cy - 1], [cx - 5, cy + 4], [cx - 10, cy + 3]], GOLD);
      poly([[cx + 10, cy - 3], [cx + 5, cy - 4], [cx + 1, cy - 1], [cx + 5, cy + 4], [cx + 10, cy + 3]], GOLD);
      ell(cx, cy - 0.5, 4.4, 3.3, GOLD);
      seg(cx - 2.5, cy + 2, cx + 1.5, cy + 2, "#8a560e");
      seg(cx - 3.5, cy + 0.2, cx + 2.0, cy - 1.2, "#8a560e");
      seg(cx - 2.2, cy - 2.2, cx + 2.2, cy - 2.2, "#fff8b8");
      px(cx - 8, cy - 2, "#fff8b8");
      px(cx + 7, cy - 2, "#fff8b8");
      px(cx - 1, cy - 5, "#ffe05c");
      px(cx, cy - 6, "#fff8b8");
      px(cx + 1, cy - 5, "#ffe05c");
    }, "#4e2806");

    const st = (f + 4) % 36;
    if (st >= 14 && st <= 21) {
      star(cx - 9, cy - 10, [0, 1, 2, 3, 2, 1, 0, -1][st - 14], "#ffe66d");
    }
    const st2 = (f + 22) % 36;
    if (st2 >= 10 && st2 <= 16) {
      star(cx + 10, cy + 7, [0, 1, 2, 1, 0, -1, -1][st2 - 10], "#ffe66d");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return faction_reputation_seal_16bit;
},
function(){
const copper_measuring_spoons_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#261412", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function rot(px0, py0, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = px0 - cx, dy = py0 - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const COP = ["#5a2012", "#8e381e", "#c45a2e", "#e88852", "#ffbe88"];
  const BOWL_IN = ["#3d140a", "#682614", "#9c4024", "#d0683a", "#f4a46a"];
  const RING = ["#4e5668", "#8892a8", "#ccd4e6", "#f4f8ff"];

  function drawSpoon(pivX, pivY, ang, len, bowlR, shineOn) {
    const p1 = rot(pivX, pivY + 4, pivX, pivY, ang);
    const p2 = rot(pivX, pivY + len, pivX, pivY, ang);
    const b = rot(pivX, pivY + len + bowlR * 0.45, pivX, pivY, ang);
    part(() => {
      cap(p1[0], p1[1], p2[0], p2[1], 2.0, 2.3, COP);
      const mid = rot(pivX, pivY + len * 0.52, pivX, pivY, ang);
      px(mid[0], mid[1], "#ffd6aa");
      px(mid[0], mid[1] + 2, "#ffd6aa");
      ell(b[0], b[1], bowlR, bowlR * 0.92, COP);
      ell(b[0], b[1] - 0.5, bowlR * 0.72, bowlR * 0.65, BOWL_IN);
      px(b[0] - bowlR * 0.45, b[1] - bowlR * 0.35, shineOn ? W : "#ffcea0");
      px(b[0] - bowlR * 0.25, b[1] - bowlR * 0.55, shineOn ? W : "#ffbe88");
      if (shineOn) {
        px(b[0] + bowlR * 0.15, b[1] - bowlR * 0.2, "#fff0c8");
      }
      px(b[0] + bowlR * 0.2, b[1] + bowlR * 0.3, "#f8a872");
    }, K);
    return b;
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const spread = 0.78 + Math.sin(a) * 0.32;
    const pivX = 34, pivY = 14;

    part(() => {
      area(pivX - 7.5, pivY - 7.5, pivX + 7.5, pivY + 7.5, (x, y) => {
        const d = Math.hypot(x - pivX, y - pivY);
        if (d > 6.8 || d < 3.8) return null;
        const l = -0.5 * (x - pivX) / 6.8 - 0.6 * (y - pivY) / 6.8;
        return tone(RING, Math.floor((l + 0.7) / 1.4 * RING.length));
      });
      px(pivX - 4, pivY - 5, W);
    }, K);

    const specs = [
      { ang: -0.52 * spread, len: 31, r: 8.2, at: 24 },
      { ang: -0.17 * spread, len: 29, r: 6.8, at: 28 },
      { ang: 0.18 * spread, len: 26, r: 5.6, at: 32 },
      { ang: 0.50 * spread, len: 23, r: 4.5, at: 36 }
    ];

    const bowls = [];
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const sh = Math.abs(((f - s.at + 48) % 48)) < 4;
      bowls.push(drawSpoon(pivX, pivY + 1, s.ang, s.len, s.r, sh));
    }

    part(() => {
      area(pivX - 7, pivY - 2, pivX + 7, pivY + 7, (x, y) => {
        const d = Math.hypot(x - pivX, y - pivY);
        if (d > 6.8 || d < 3.8 || y < pivY + 2) return null;
        return tone(RING, x < pivX ? 3 : 1);
      });
    }, K);

    for (let i = 0; i < specs.length; i++) {
      const st = (f - specs[i].at + 48) % 48;
      if (st < 6) {
        star(bowls[i][0] - 2, bowls[i][1] - 2, [0, 1, 2, 1, 0, -1][st], "#ffe090");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return copper_measuring_spoons_16bit;
},
function(){
const floating_hexagon_shelves_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#261a16", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.42 * u - 0.58 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#7a4822", "#a86c36", "#d29654", "#ecc07e", "#ffe0aa"];
  const WOOD_IN = ["#5e361a", "#824f28", "#ab6f3a"];
  const BACK = ["#d8cfb8", "#ebe4d2", "#f6f2e6"];
  const POT = ["#7a301e", "#b04c2c", "#dc7244", "#f4a072"];
  const POT2 = ["#c8c0b4", "#e4ded4", "#faf6ee"];
  const LEAF = ["#1f5828", "#3a8838", "#6ec04c", "#a8e674"];

  function hexPts(cx, cy, r) {
    const p = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p;
  }

  function drawHex(cx, cy, rOut, rIn, sheenPos, contentFn) {
    const o = hexPts(cx, cy, rOut);
    const n = hexPts(cx, cy, rIn);
    part(() => {
      poly(o, WOOD);
      poly(n, BACK);
      poly([n[0], n[1], [n[1][0], n[1][1] - 2.2], [n[0][0], n[0][1] - 2.2]], WOOD_IN);
      poly([n[1], n[2], [n[2][0], n[2][1] - 2.2], [n[1][0], n[1][1] - 2.2]], "#6e421f");
      poly([n[3], n[4], [n[4][0], n[4][1] + 2.2], [n[3][0], n[3][1] + 2.2]], "#8e582c");
      poly([n[4], n[5], [n[5][0], n[5][1] + 2.2], [n[4][0], n[4][1] + 2.2]], "#be8246");
      contentFn();
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        seg(o[i][0], o[i][1], o[j][0], o[j][1], i >= 3 ? "#ffe6b8" : "#8c562a");
      }
      if (sheenPos >= -4 && sheenPos <= 4) {
        const k = (sheenPos + 4) / 8;
        const hx = o[4][0] + (o[5][0] - o[4][0]) * k;
        const hy = o[4][1] + (o[5][1] - o[4][1]) * k;
        glint(hx, hy, W);
        glint(hx + 1, hy, "#fff0b8");
      }
    }, K);
  }

  function potBase(cx, yBot, w, h, pal) {
    poly([[cx - w, yBot - h], [cx + w, yBot - h], [cx + w * 0.72, yBot], [cx - w * 0.72, yBot]], pal);
    poly([[cx - w - 1, yBot - h - 2], [cx + w + 1, yBot - h - 2], [cx + w + 1, yBot - h], [cx - w - 1, yBot - h]], pal);
    seg(cx - w + 1, yBot - h - 1, cx + w, yBot - h - 1, pal[pal.length - 1]);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const sw1 = Math.sin(a) * 1.4;
    const sw2 = Math.sin(a + 1.1) * 1.2;
    const sw3 = Math.sin(a - 0.8) * 1.3;
    const sp = ((f % 48) / 48) * 18 - 9;

    drawHex(23, 25, 15.2, 11.4, sp + 2, () => {
      part(() => {
        potBase(23, 33.5, 4.2, 5.2, POT);
        ell(23 + sw1 * 0.5, 24.5, 3.0, 4.0, LEAF);
        ell(19.5 + sw1 * 0.7, 25.5, 2.8, 2.2, LEAF);
        ell(26.5 + sw1 * 0.6, 25.2, 2.8, 2.2, LEAF);
        px(22 + sw1 * 0.5, 22, "#c8f898");
      }, "#1e3a1a");
    });

    drawHex(46, 25, 15.2, 11.4, sp - 1, () => {
      part(() => {
        potBase(46, 33.5, 4.0, 4.8, POT2);
        seg(46, 27, 46 + sw2 * 0.4, 21, "#2d6a2e");
        ell(43.2 + sw2 * 0.6, 22.8, 2.6, 1.8, LEAF);
        ell(48.8 + sw2 * 0.6, 23.2, 2.6, 1.8, LEAF);
        ell(46 + sw2 * 0.8, 20.0, 2.0, 2.4, LEAF);
        px(45.5 + sw2 * 0.8, 19.0, "#c8f898");
      }, "#1e3a1a");
    });

    drawHex(34.5, 45, 15.2, 11.4, sp - 4, () => {
      part(() => {
        potBase(34.5, 53.5, 4.6, 5.0, POT);
        ell(30.8 + sw3 * 0.7, 44.5, 3.1, 2.4, LEAF);
        ell(38.2 + sw3 * 0.6, 44.8, 3.1, 2.3, LEAF);
        ell(34.5 + sw3 * 0.5, 42.8, 3.2, 3.2, LEAF);
        px(33.5 + sw3 * 0.5, 41.2, "#d8f8a8");
      }, "#1e3a1a");
    });

    if (f % 24 < 6) {
      const k = f % 24;
      if (k === 2 || k === 3) {
        glint(49, 13, W);
        glint(48, 13, "#ffe8a0");
        glint(50, 13, "#ffe8a0");
        glint(49, 12, "#ffe8a0");
        glint(49, 14, "#ffe8a0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return floating_hexagon_shelves_16bit;
},
function(){
const cordless_mini_mop_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1e2234", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = ["#b8c2d8", "#d6deee", "#ecf0fa", W];
  const PAD = ["#103874", "#1b5ea8", "#348ce0", "#64bcf6", "#b6e6ff"];
  const SIL = ["#687288", "#9ea8be", "#d4dce8", W];

  function drawPad(cx, cy, ang) {
    part(() => {
      area(cx - 14.5, cy - 6.5, cx + 14.5, cy + 10.5, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dy >= 0) {
          const d = (dx / 13.8) ** 2 + ((dy - 3.5) / 5.8) ** 2;
          if (d <= 1) {
            const pAng = Math.atan2((dy - 3.5) / 5.8, dx / 13.8);
            const spoke = Math.sin(pAng * 6 + ang);
            const idx = spoke > 0.35 ? 3 : spoke > -0.35 ? 2 : 1;
            return dy > 6.5 ? PAD[Math.max(0, idx - 1)] : PAD[idx];
          }
        }
        const d2 = (dx / 13.8) ** 2 + (dy / 5.8) ** 2;
        if (d2 <= 1) {
          const pAng = Math.atan2(dy / 5.8, dx / 13.8);
          const spoke = Math.sin(pAng * 6 + ang);
          const l = -0.35 * (dx / 13.8) - 0.55 * (dy / 5.8) + 0.5;
          let idx = Math.floor(l * 3.5) + (spoke > 0.4 ? 1 : spoke < -0.5 ? -1 : 0);
          return tone(PAD, idx);
        }
        return null;
      });
      ell(cx, cy + 1, 2.5, 1.3, "#143060");
      for (let i = 0; i < 6; i++) {
        const a = ang + i * Math.PI / 3;
        const bx = cx + Math.cos(a) * 11.2;
        const by = cy + Math.sin(a) * 4.4 + (Math.sin(a) > 0 ? 2 : 0);
        px(bx, by, i % 2 === 0 ? "#d6f2ff" : "#348ce0");
      }
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 24;
    const vib = Math.sin(f * Math.PI / 3) * 0.5;
    const cy = 44 + vib;

    drawPad(21, cy, a);
    drawPad(47, cy, -a);

    part(() => {
      cap(34, 34 + vib, 34, 14, 3.0, 2.4, SIL);
      ell(34, 12, 4.4, 3.2, BODY);
      cap(30, 12, 38, 12, 2.2, 2.2, "#348ce0");
      px(32, 11, "#d6f2ff");
    }, K);

    part(() => {
      ell(34, 39 + vib, 25, 9.8, "#94a0bc");
      ell(34, 36.5 + vib, 24.5, 9.0, BODY);
      ell(23, 35.5 + vib, 10.5, 5.2, W);
      ell(45, 35.5 + vib, 10.5, 5.2, "#ecf0fa");
      ell(34, 35 + vib, 6.2, 4.2, "#b8c2d8");
      ell(34, 34 + vib, 4.6, 3.1, "#9aa6c0");
      seg(15, 39 + vib, 53, 39 + vib, "#8490ac");
      const ledOn = f % 12 < 8;
      ell(34, 41.5 + vib, 2.0, 1.3, ledOn ? "#4cf0ff" : "#287696");
      if (ledOn) px(34, 41.5 + vib, W);
    }, K);

    const p1 = f % 16;
    if (p1 < 7) {
      const t = p1 / 6;
      star(10 - t * 2, 49 - t * 4, [0, 1, 2, 1, 0, -1, -1][p1], "#b6f0ff");
    }
    const p2 = (f + 8) % 16;
    if (p2 < 7) {
      const t = p2 / 6;
      star(58 + t * 2, 48 - t * 4, [0, 1, 2, 1, 0, -1, -1][p2], "#b6f0ff");
    }
    const p3 = (f + 4) % 12;
    if (p3 < 5) {
      glint(34 + Math.cos(f) * 6, 51 + (p3 % 3), W);
      glint(22 + (p3 * 3) % 8, 52, "#a8eaff");
      glint(46 - (p3 * 3) % 8, 52, "#a8eaff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return cordless_mini_mop_16bit;
},
function(){
const covered_wooden_bridge_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#201620", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!t[i] && o && prev[i]) {
          if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (y > 0 && t[i - S]) || (y < S - 1 && t[i + S])) {
            prev[i] = o;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!base[i]) {
          if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S])) {
            out[i] = K;
          }
        }
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const ROOF = ["#242634", "#363a4c", "#4c5268", "#68708a"];
  const RED = ["#5e1018", "#8e1c24", "#bc2c2e", "#dc4842"];
  const RED_F = ["#4e0c14", "#78161c", "#a42428"];
  const STONE = ["#46424a", "#68626c", "#8e8892", "#b4aeb8"];
  const WATER = ["#104480", "#1e6eb8", "#3ea0e0", "#7cd0f8"];
  const DECK = ["#5c381e", "#84542e", "#a87242"];

  function scene(f) {
    const a = f * Math.PI * 2 / 24;
    const glow = Math.sin(a) > 0.25 ? 2 : Math.sin(a) > -0.35 ? 1 : 0;
    const winCol = glow === 2 ? "#fff6b0" : glow === 1 ? "#ffe06e" : "#f4b83c";

    part(() => {
      poly([[7, 45], [61, 45], [59, 55], [9, 55]], WATER);
      for (let y = 46; y <= 54; y++) {
        for (let x = 9; x <= 59; x++) {
          const w = Math.sin((x - f * 1.4) * 0.35 + y * 0.9);
          if (w > 0.65) px(x, y, y < 49 ? "#a8e6ff" : "#5cb8f0");
          else if (w > 0.2 && y % 2 === 0) px(x, y, "#3ea0e0");
          else if (w < -0.55) px(x, y, "#104480");
        }
      }
      for (const wx of [34, 46]) {
        const refX = wx + Math.round(Math.sin(a + wx) * 1.2);
        px(refX, 49, "#ffe06e");
        px(refX + 1, 51, "#f4b83c");
      }
      rect(14, 53, 4, 1, "#d8f4ff");
      const rx2 = 16 + (f % 36);
      if (rx2 < 56) rect(rx2, 50, 5, 1, "#eaf8ff");
      const rx3 = 12 + ((f + 18) % 36);
      if (rx3 < 55) rect(rx3, 47, 4, 1, "#d8f4ff");
    }, "#102848");

    part(() => {
      poly([[6, 40], [19, 40], [17, 54], [7, 54]], STONE);
      poly([[49, 40], [62, 40], [61, 54], [51, 54]], STONE);
      for (const sx of [6, 49]) {
        seg(sx + 1, 44, sx + 12, 44, "#38343c");
        seg(sx + 1, 49, sx + 11, 49, "#38343c");
        px(sx + 6, 41, "#38343c");
        px(sx + 4, 45, "#38343c");
        px(sx + 9, 50, "#38343c");
        seg(sx + 2, 41, sx + 11, 41, "#b4aeb8");
      }
      rect(18, 41, 32, 3, "#4e3018");
      rect(18, 40, 32, 1, "#8c5a32");
      seg(18, 44, 50, 44, "#2c1a0e");
    }, K);

    part(() => {
      poly([[27, 27], [60, 24], [60, 40], [27, 42]], RED);
      for (let x = 29; x < 60; x += 3) {
        seg(x, 26, x, 41, "#5e1018");
        seg(x + 1, 26, x + 1, 41, "#d2403a");
      }
      for (const wx of [34, 46]) {
        rect(wx - 1, 30, 8, 7, "#efeae2");
        rect(wx, 31, 6, 5, winCol);
        seg(wx + 3, 31, wx + 3, 35, "#efeae2");
        seg(wx, 33, wx + 5, 33, "#efeae2");
        if (glow === 2) px(wx + 1, 32, W);
      }
      seg(27, 40, 60, 38, "#efeae2");
    }, K);

    part(() => {
      poly([[8, 28], [18, 17], [28, 27], [28, 42], [8, 42]], RED_F);
      for (let x = 10; x < 28; x += 3) {
        const topY = x < 18 ? 28 - (x - 8) : 17 + (x - 18);
        seg(x, Math.max(18, topY), x, 41, "#4e0c14");
      }
      poly([[12, 41], [12, 30], [18, 27], [24, 30], [24, 41]], "#20141c");
      poly([[13, 41], [18, 36], [23, 41]], DECK);
      seg(12, 41, 12, 30, "#efeae2");
      seg(12, 30, 18, 27, "#efeae2");
      seg(18, 27, 24, 30, "#efeae2");
      seg(24, 30, 24, 41, "#efeae2");
      px(18, 30, winCol);
      px(17, 31, "#f4b83c");
      px(19, 31, "#f4b83c");
      seg(8, 28, 18, 18, "#efeae2");
      seg(18, 18, 28, 27, "#efeae2");
    }, K);

    part(() => {
      poly([[18, 14], [52, 12], [62, 23], [27, 27]], ROOF);
      poly([[5, 29], [18, 14], [27, 27], [25, 29], [18, 18], [7, 30]], "#363a4c");
      for (let r = 1; r < 5; r++) {
        const t = r / 5;
        const x0 = 18 + (27 - 18) * t;
        const y0 = 14 + (27 - 14) * t;
        const x1 = 52 + (62 - 52) * t;
        const y1 = 12 + (23 - 12) * t;
        seg(x0, y0, x1, y1, r % 2 === 0 ? "#242634" : "#5e667e");
      }
      seg(18, 14, 52, 12, "#8088a4");
      seg(27, 27, 62, 23, "#242634");
    }, K);

    if (glow === 2) {
      glint(36, 32, W);
      glint(48, 32, W);
    }
    glint(22, 51, "#e8f8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return covered_wooden_bridge_16bit;
}
]);

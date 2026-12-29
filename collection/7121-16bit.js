window.pixelBatch("7121-16bit",[
function(){
const finger_cot_protector_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f1c2e", W = "#ffffff";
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
      const l = -0.45 * u - 0.52 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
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

  const COT = ["#6a7594", "#8a96b8", "#b4bfd9", "#d6deed", "#edf1f9", W];
  const ROLL = ["#566282", "#7885a6", "#a2aecb", "#cbd4e8", W];
  const INSIDE = ["#363d57", "#505a78", "#6e7999"];

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const bounce = Math.sin(a * 2) > 0 ? Math.sin(a * 2) * 3.8 : 0;
    const sq = Math.sin(a * 2) < 0 ? -Math.sin(a * 2) * 0.08 : -Math.sin(a * 2) * 0.04;
    const sx = 1 + sq;
    const sy = 1 - sq;
    const cx = 34, botY = 54 - bounce;
    const h = 44 * sy;
    const wBase = 15.2 * sx;
    const sheenPos = ((f % 36) / 36) * 52 - 6;

    const shW = Math.max(8, 13.5 - bounce * 0.7);
    ell(cx, 57, shW, 2.5, "#606a82");

    part(() => {
      ell(cx, botY, wBase + 1.2, 6.2 * sy, INSIDE);
    }, K);

    part(() => {
      area(cx - 22, botY - h - 4, cx + 22, botY + 2, (x, y) => {
        const dy = botY - y;
        if (dy < 0 || dy > h) return null;
        const t = dy / h;
        let hw;
        if (t < 0.72) {
          hw = wBase * (1 - t * 0.14);
        } else {
          const u = (t - 0.72) / 0.28;
          if (u >= 1) return null;
          hw = wBase * (1 - 0.72 * 0.14) * Math.sqrt(1 - u * u);
        }
        const curveOff = Math.sin(t * Math.PI * 0.6) * 0.8;
        const dx = x - (cx + curveOff);
        if (Math.abs(dx) > hw) return null;
        const u = dx / (hw || 1);
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const l = -0.55 * u + 0.35 * t + 0.58 * nz;
        let c = tone(COT, Math.floor((l + 0.42) / 1.45 * COT.length));
        if (u > 0.72 && t > 0.12 && t < 0.85) c = "#e6ebf4";
        if (u > -0.68 && u < -0.30 && t > 0.18 && t < 0.88) {
          c = u > -0.58 && u < -0.40 ? W : "#f4f7fc";
        }
        const ds = Math.abs((dy + dx * 0.65) - sheenPos);
        if (ds < 2.2 && nz > 0.35) c = W;
        return c;
      });
    }, K);

    part(() => {
      area(cx - 22, botY - 8, cx + 22, botY + 8, (x, y) => {
        const dx = x - cx;
        const dy = y - (botY - 1.5);
        const rxOut = wBase + 3.6;
        const ryOut = 6.8 * sy;
        const dOut = (dx / rxOut) ** 2 + (dy / ryOut) ** 2;
        if (dOut > 1) return null;
        if (dy < -1.8 && (dx / (wBase * 0.94)) ** 2 + ((dy + 1.8) / (3.4 * sy)) ** 2 < 1) return null;
        const u = dx / rxOut;
        const v = dy / ryOut;
        const l = -0.45 * u - 0.55 * v + 0.55;
        let c = tone(ROLL, Math.floor((l + 0.25) / 1.25 * ROLL.length));
        if (dy > 3.2 && Math.abs(dx) < wBase * 0.85) c = "#707a94";
        if (dy < -0.2 && dx < -4 && dx > -wBase) c = W;
        return c;
      });
    }, K);

    part(() => {
      ell(cx - 2, botY - 1.2, wBase * 0.72, 2.2 * sy, "#6a748e");
    }, null);

    const st = f % 24;
    if (st < 8) {
      star(cx - 9, botY - h * 0.76, [0, 1, 2, 3, 2, 1, 0, -1][st], "#a8ecff");
    }
    const st2 = (f + 12) % 24;
    if (st2 < 7) {
      star(cx + 12, botY - h * 0.42, [0, 1, 2, 1, 0, -1, -1][st2], "#b8f4ff");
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
return finger_cot_protector_16bit;
},
function(){
const convection_tank_loop_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1e1a28", W = "#ffffff";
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return typeof r === "string" ? r : tone(r, Math.floor(((-0.4 * ex - 0.8 * ey) / (w || 1) + 1) / 2 * r.length));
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

  const WARM = ["#a01624", "#dc2830", "#f85446", "#ff9678"];
  const MIX = ["#582a7e", "#8844b0", "#b868dc"];
  const COOL = ["#0c3c86", "#1a6cd0", "#3ca4f2", "#88d8ff"];
  const FRAME = ["#32384c", "#4e5872", "#7884a0", "#bcc8e0"];

  function loopPoint(t) {
    const a = (t % 1) * Math.PI * 2;
    const rx = 18.5;
    const ry = 12.2;
    const x = 34 - Math.cos(a) * rx;
    const y = 33 - Math.sin(a) * ry;
    return [x, y];
  }

  function colorForT(t) {
    const u = ((t % 1) + 1) % 1;
    if (u < 0.34) return WARM;
    if (u < 0.48) return MIX;
    if (u < 0.84) return COOL;
    return MIX;
  }

  function scene(f) {
    const ph = f / 48;

    part(() => {
      rect(6, 51, 56, 5, "#282c3e");
      rect(8, 52, 20, 3, "#d83828");
      rect(10, 52, 16, 1, "#ff9060");
      rect(40, 52, 20, 3, "#2088e0");
      rect(42, 52, 16, 1, "#88e0ff");
    }, K);

    part(() => {
      rect(9, 14, 50, 37, "#1a2844");
      area(10, 17, 57, 49, (x, y) => {
        const wave = Math.sin((x - f * 1.1) * 0.25) * 0.7;
        if (y < 18 + wave) return null;
        if (y < 19.5 + wave) return "#c8f0ff";
        return (x + y) % 4 === 0 ? "#243658" : "#1b2c4a";
      });

      const N = 40;
      for (let i = 0; i < N; i++) {
        const t0 = i / N;
        const p = loopPoint(t0);
        const pal = colorForT(t0);
        const r = 4.2 + Math.sin((t0 * 6 - ph * 6) * Math.PI * 2) * 0.9;
        cap(p[0], p[1], p[0], p[1], r, r, pal);
      }

      for (let s = 0; s < 12; s++) {
        const t = (s / 12 + ph * 2) % 1;
        const p = loopPoint(t);
        const pal = colorForT(t);
        px(p[0], p[1], pal[pal.length - 1]);
        px(p[0] + 1, p[1], W);
        px(p[0], p[1] + 1, pal[pal.length - 2]);
      }

      for (let k = 0; k < 6; k++) {
        const tt = (k / 6 + ph) % 1;
        const p = loopPoint(tt);
        const pNext = loopPoint(tt + 0.03);
        const dx = pNext[0] - p[0], dy = pNext[1] - p[1];
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const nx = -uy, ny = ux;
        const pal = colorForT(tt);
        const tipX = p[0] + ux * 2.5, tipY = p[1] + uy * 2.5;
        seg(tipX, tipY, p[0] + nx * 2.4, p[1] + ny * 2.4, W);
        seg(tipX, tipY, p[0] - nx * 2.4, p[1] - ny * 2.4, pal[pal.length - 1]);
      }

      for (let b = 0; b < 3; b++) {
        const bt = (f * 0.04 + b * 0.33) % 1;
        const bx = 16 + b * 3 + Math.sin(bt * Math.PI * 3) * 1.1;
        const by = 48 - bt * 27;
        px(bx, by, "#ffd4c8");
        px(bx, by + 1, "#ff7464");
      }

      for (let x = 13; x <= 21; x++) px(x, 19, "#ffffff");
      seg(12, 20, 12, 46, "#b8e0ff");
      seg(13, 21, 13, 35, "#e0f4ff");
      seg(55, 22, 55, 45, "#6888b8");
      seg(45, 20, 51, 26, "#d4ecff");
      seg(42, 20, 44, 22, "#d4ecff");
    }, K);

    part(() => {
      rect(8, 13, 52, 2, FRAME[3]);
      rect(8, 14, 52, 1, FRAME[1]);
      rect(8, 49, 52, 3, FRAME[1]);
      rect(8, 49, 52, 1, FRAME[2]);
      rect(8, 13, 3, 39, FRAME[2]);
      rect(9, 13, 1, 39, FRAME[3]);
      rect(57, 13, 3, 39, FRAME[0]);
      rect(58, 13, 1, 39, FRAME[2]);
      rect(7, 12, 4, 3, FRAME[1]);
      rect(57, 12, 4, 3, FRAME[1]);
      rect(7, 49, 4, 3, FRAME[0]);
      rect(57, 49, 4, 3, FRAME[0]);
    }, K);

    glint(15, 23, W);
    glint(15, 24, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return convection_tank_loop_16bit;
},
function(){
const bicycle_courier_youth_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#221622", W = "#ffffff";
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

  const SKIN = ["#b87450", "#dc9a72", "#f6c29a", "#ffe0c2"];
  const HAIR = ["#2c1c18", "#4e3226", "#744c3a"];
  const HELM = ["#a06808", "#dc9e10", "#f8d428", "#ffea68", "#fff8b8"];
  const BAG = ["#680e1a", "#a41e28", "#dc3432", "#f8604c", "#ff9e82"];
  const SHIRT = ["#16485e", "#22708a", "#3ca2b8", "#78d2dc"];
  const PANT = ["#1c2234", "#303a54", "#4a587a"];
  const SHOE = ["#b02828", "#dc4438", "#f6785c"];

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const hop = Math.abs(Math.sin(a * 2)) * 3.4;
    let tip = 0;
    if (f >= 4 && f < 22) tip = Math.sin((f - 4) / 18 * Math.PI);
    const wink = f >= 12 && f <= 15;
    const y0 = Math.round(-hop);

    ell(34, 59, Math.max(7, 11.5 - hop * 0.9), 2.3, "#44364a");

    part(() => {
      cap(29, 46 + y0, 27, 54 + y0 * 0.8, 3.2, 2.8, PANT);
      cap(39, 46 + y0, 41, 54 + y0 * 0.8, 3.2, 2.8, PANT);
      ell(26, 56 + y0 * 0.8, 4.4, 2.6, SHOE);
      ell(42, 56 + y0 * 0.8, 4.4, 2.6, SHOE);
      seg(23, 57.5 + y0 * 0.8, 29, 57.5 + y0 * 0.8, W);
      seg(39, 57.5 + y0 * 0.8, 45, 57.5 + y0 * 0.8, W);
    }, K);

    part(() => {
      cap(24, 34 + y0, 20, 44 + y0, 3.0, 2.6, SHIRT);
      ell(20, 45 + y0, 2.6, 2.5, SKIN);
    }, K);

    part(() => {
      poly([[24, 32 + y0], [44, 32 + y0], [46, 48 + y0], [22, 48 + y0]], SHIRT);
      seg(23, 39 + y0, 45, 39 + y0, "#78d2dc");
      seg(30, 32 + y0, 34, 36 + y0, "#f8d428");
      seg(34, 36 + y0, 38, 32 + y0, "#f8d428");
    }, K);

    part(() => {
      seg(24, 33 + y0, 42, 45 + y0, "#262834");
      seg(25, 33 + y0, 43, 45 + y0, "#3a3e50");
      seg(26, 33 + y0, 44, 45 + y0, "#262834");
      poly([[33, 37 + y0], [36, 39 + y0], [34, 41 + y0], [31, 39 + y0]], "#d4dce8");
    }, null);

    part(() => {
      poly([[34, 39 + y0], [51, 37 + y0], [53, 50 + y0], [35, 51 + y0]], BAG);
      poly([[34, 39 + y0], [51, 37 + y0], [52, 44 + y0], [34, 45 + y0]], BAG);
      seg(34, 44 + y0, 52, 43 + y0, "#680e1a");
      seg(36, 38 + y0, 49, 37 + y0, "#ff9e82");
      seg(43, 43 + y0, 43, 46 + y0, "#262834");
      px(43, 45 + y0, "#e6eef8");
      seg(36, 48 + y0, 49, 47 + y0, "#a41e28");
    }, K);

    part(() => {
      ell(34, 24 + y0, 9.6, 8.8, SKIN);
      ell(27, 27 + y0, 2.2, 1.4, "#ff9ea4");
      ell(41, 27 + y0, 2.2, 1.4, "#ff9ea4");
      poly([[24, 21 + y0], [28, 25 + y0], [25, 29 + y0]], HAIR);
      poly([[44, 21 + y0], [40, 25 + y0], [43, 29 + y0]], HAIR);
      if (wink) {
        seg(28, 24.5 + y0, 31, 24.5 + y0, K);
        seg(37, 24.5 + y0, 40, 24.5 + y0, K);
      } else {
        px(30, 24 + y0, K); px(30, 25 + y0, K); px(30, 23 + y0, W);
        px(38, 24 + y0, K); px(38, 25 + y0, K); px(38, 23 + y0, W);
      }
      seg(32, 28.5 + y0, 36, 28.5 + y0, "#8e4038");
      px(36, 28 + y0, "#8e4038");
    }, K);

    part(() => {
      const brimShift = Math.round(tip * 1.4);
      ell(34, 17 + y0, 12.2, 9.2, HELM);
      poly([[23, 20 + y0 + brimShift], [45, 20 + y0 + brimShift], [47, 22 + y0 + brimShift], [21, 22 + y0 + brimShift]], HELM);
      seg(24, 13 + y0, 30, 11 + y0, W);
      seg(30, 11 + y0, 35, 11 + y0, "#fff8b8");
      seg(28, 15 + y0, 31, 17 + y0, "#a06808");
      seg(37, 15 + y0, 40, 17 + y0, "#a06808");
      seg(25, 22 + y0, 29, 30 + y0, "#323648");
      seg(43, 22 + y0, 39, 30 + y0, "#323648");
    }, K);

    part(() => {
      const handX = 43 + tip * 2.5;
      const handY = 39 + y0 - tip * 17.5;
      const elbowX = 46 + tip * 4.5;
      const elbowY = 37 + y0 - tip * 5.0;
      cap(43, 34 + y0, elbowX, elbowY, 2.9, 2.7, SHIRT);
      cap(elbowX, elbowY, handX, handY, 2.6, 2.4, SHIRT);
      ell(handX, handY, 2.7, 2.5, SKIN);
      px(handX - 0.5, handY - 0.5, "#ffe8d0");
    }, K);

    if (tip > 0.65) {
      glint(49, 17 + y0, W);
      glint(51, 19 + y0, "#fff0a0");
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
return bicycle_courier_youth_16bit;
},
function(){
const cotton_grass_tuffets_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f2a22", W = "#ffffff";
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
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return typeof r === "string" ? r : tone(r, Math.floor(((-0.5 * ex - 0.8 * ey) / (w || 1) + 1) / 2 * r.length));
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

  const STEM = ["#1d4a26", "#2f7436", "#50a048", "#88cc64"];
  const COT = ["#b8c4d8", "#d4deee", "#eaf0fa", "#f7f9ff", W];
  const CALYX = ["#3c2e24", "#644c38", "#8e7054"];

  function drawStalk(bx, by, tx, ty, sway, r) {
    const mx = (bx + tx) * 0.5 + sway * 0.45;
    const my = (by + ty) * 0.5;
    const ex = tx + sway;
    const ey = ty + Math.abs(sway) * 0.22;

    part(() => {
      const steps = 12;
      let px0 = bx, py0 = by;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const x = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * mx + t * t * ex;
        const y = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * my + t * t * ey;
        cap(px0, py0, x, y, 1.35, 1.15, STEM);
        px0 = x; py0 = y;
      }
    }, "#142e1a");

    part(() => {
      ell(ex, ey + r * 0.65, r * 0.36, r * 0.25, CALYX);
      const puffs = [
        [0, 0, r * 0.72, r * 0.68],
        [-r * 0.52, -r * 0.08, r * 0.55, r * 0.52],
        [r * 0.55, -r * 0.06, r * 0.55, r * 0.50],
        [-r * 0.28, -r * 0.48, r * 0.52, r * 0.48],
        [r * 0.30, -r * 0.45, r * 0.50, r * 0.46],
        [0, r * 0.32, r * 0.58, r * 0.44]
      ];
      const windPush = sway * 0.16;
      for (const [ox0, oy0, rx, ry] of puffs) {
        ell(ex + ox0 + windPush, ey + oy0, rx, ry, COT);
      }
      ell(ex - r * 0.15 + windPush, ey - r * 0.22, r * 0.48, r * 0.42, W);
      px(ex + r * 0.68 + windPush, ey - r * 0.15, W);
      px(ex - r * 0.68 + windPush, ey - r * 0.12, "#eaf0fa");
      px(ex + windPush * 0.5, ey + r * 0.48, "#b8c4d8");
    }, "#3d465a");

    return [ex, ey];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const wind = Math.sin(a) * 5.2 + Math.sin(a * 2 + 0.5) * 1.4;

    part(() => {
      ell(33, 56.5, 11.5, 3.0, "#24542a");
      const blades = [
        [27, 56, 15 + wind * 0.3, 46],
        [30, 56, 20 + wind * 0.35, 39],
        [33, 56, 30 + wind * 0.25, 42],
        [36, 56, 44 + wind * 0.4, 41],
        [39, 56, 50 + wind * 0.35, 48]
      ];
      for (const [bx, by, tx, ty] of blades) {
        const mx = (bx + tx) * 0.5;
        const my = Math.min(by, ty) + (by - ty) * 0.2;
        seg(bx, by, mx, my, "#50a048");
        seg(mx, my, tx, ty, "#88cc64");
        seg(bx + 1, by, mx + 1, my, "#1d4a26");
      }
    }, "#142e1a");

    const p1 = drawStalk(29, 55, 18, 25, wind * 0.92, 7.6);
    const p2 = drawStalk(33, 55, 34, 16, wind * 1.05, 8.8);
    const p3 = drawStalk(37, 55, 48, 28, wind * 0.85, 7.2);

    const wispT = f / 48;
    const wx = 34 + wispT * 24 + (wispT > 0.8 ? -(wispT - 0.8) * 5 : 0);
    if (f >= 6 && f <= 32) {
      const k = (f - 6) / 26;
      const gx = p2[0] + 4 + k * 17;
      const gy = p2[1] - 2 + Math.sin(k * Math.PI * 3) * 3.5;
      if (gx < 64 && gy > 4) {
        glint(gx, gy, W);
        glint(gx + 1, gy, "#eaf0fa");
        glint(gx, gy + 1, "#d4deee");
      }
    }
    if (f >= 22 && f <= 46) {
      const k = (f - 22) / 24;
      const gx = p1[0] + 6 + k * 20;
      const gy = p1[1] - 3 + Math.sin(k * Math.PI * 2.5) * 3;
      if (gx < 64 && gy > 4) {
        glint(gx, gy, W);
        glint(gx - 1, gy + 1, "#d4deee");
      }
    }
    void wx; void p3;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return cotton_grass_tuffets_16bit;
},
function(){
const patch_bay_modular_synth_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#12101a", W = "#ffffff";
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      return typeof r === "string" ? r : tone(r, Math.floor(((-0.5 * ex - 0.8 * ey) / (w || 1) + 1) / 2 * r.length));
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

  const PANEL = ["#1a1d28", "#262a38", "#343a4c"];
  const SIL = ["#586276", "#8c96aa", "#cad4e6", "#f4f8ff"];
  const CAB_R = ["#8c1424", "#d62c34", "#f86858"];
  const CAB_B = ["#12428c", "#287ee4", "#70c4ff"];
  const CAB_Y = ["#9c6e0a", "#e6b41c", "#ffe868"];
  const CAB_G = ["#166a3c", "#32b462", "#84ea9a"];

  function drawJack(x, y) {
    ell(x, y, 2.3, 2.3, SIL);
    px(x, y, "#0e0c14");
    px(x - 1, y - 1, W);
  }
  function drawKnob(x, y, ang) {
    ell(x, y, 3.0, 3.0, "#141620");
    ell(x, y, 2.2, 2.2, ["#343a4c", "#505870", "#76809a"]);
    px(x + Math.cos(ang) * 1.5, y + Math.sin(ang) * 1.5, W);
  }
  function drawCable(x0, y0, x1, y1, droop, pal, pulseT) {
    const mx = (x0 + x1) * 0.5;
    const my = Math.max(y0, y1) + droop;
    const steps = 20;
    part(() => {
      let lx = x0, ly = y0;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const nx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
        const ny = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
        const d = Math.abs(t - pulseT);
        const col = d < 0.08 ? W : d < 0.16 ? pal[2] : pal;
        cap(lx, ly, nx, ny, 1.35, 1.35, col);
        lx = nx; ly = ny;
      }
      ell(x0, y0, 2.2, 2.2, pal);
      ell(x1, y1, 2.2, 2.2, pal);
      px(x0 - 0.5, y0 - 0.5, W);
      px(x1 - 0.5, y1 - 0.5, W);
    }, K);
  }

  function scene(f) {
    const step = Math.floor(f / 4) % 4;
    const beat = Math.floor(f / 6) % 2;

    part(() => {
      rect(6, 13, 56, 39, "#2a3040");
      rect(8, 15, 52, 35, PANEL[1]);
      rect(8, 15, 52, 2, "#464e64");
      rect(8, 48, 52, 2, PANEL[0]);
      seg(25, 15, 25, 49, "#141620");
      seg(26, 15, 26, 49, "#464e64");
      seg(43, 15, 43, 49, "#141620");
      seg(44, 15, 44, 49, "#464e64");
      for (const [sx, sy] of [[9, 16], [58, 16], [9, 48], [58, 48], [23, 16], [28, 16], [41, 16], [46, 16]]) {
        ell(sx, sy, 1.1, 1.1, "#9aa4b8");
        px(sx, sy, "#4a5266");
      }
    }, K);

    drawKnob(16, 23, -1.8);
    drawKnob(34, 23, -0.5 + (beat ? 0.25 : 0));
    drawKnob(52, 23, -2.4);

    const leds = [
      [12, 31, step === 0, "#4cff80", "#1c5e30"],
      [16, 31, step === 1, "#4cff80", "#1c5e30"],
      [20, 31, step === 2, "#ffe04a", "#685614"],
      [30, 31, step === 3, "#ff5454", "#681c20"],
      [34, 31, beat === 0, "#48e4ff", "#16546a"],
      [38, 31, beat === 1, "#ffe04a", "#685614"],
      [48, 31, (f % 8) < 4, "#ff68b4", "#682048"],
      [52, 31, (f % 12) < 5, "#48e4ff", "#16546a"],
      [56, 31, (f % 6) < 3, "#4cff80", "#1c5e30"]
    ];
    for (const [lx, ly, on, cOn, cOff] of leds) {
      ell(lx, ly, 1.5, 1.5, on ? cOn : cOff);
      if (on) {
        glint(lx, ly, W);
        glint(lx - 1, ly, cOn);
        glint(lx + 1, ly, cOn);
      }
    }

    const jacks = [
      [13, 39], [20, 39], [13, 45], [20, 45],
      [31, 39], [38, 39], [31, 45], [38, 45],
      [49, 39], [55, 39], [49, 45], [55, 45]
    ];
    for (const [jx, jy] of jacks) drawJack(jx, jy);

    const pR = ((f % 24) / 24);
    const pB = (((f + 8) % 24) / 24);
    const pY = (((f + 16) % 24) / 24);
    const pG = (((f + 12) % 24) / 24);

    drawCable(13, 39, 38, 45, 9, CAB_R, pR);
    drawCable(20, 45, 49, 39, 10, CAB_B, pB);
    drawCable(31, 39, 55, 45, 7, CAB_Y, pY);
    drawCable(20, 39, 31, 45, 11, CAB_G, pG);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return patch_bay_modular_synth_16bit;
},
function(){
const iced_jasmine_flower_tea_16bit = (() => {
  // 白い花が浮かぶ冷たいジャスミン茶　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.4));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      seg(qx, qy, nx, ny, c, w);
      qx = nx; qy = ny;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    const w = col("#ffffff"), g = col(c);
    px(x, y, w);
    for (let i = 1; i <= r; i++) {
      const k = i === r ? g : w;
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const GLASS_EDGE = ["#5889a8", "#88bdd9", "#bde3f2", "#e8f8ff"];
  const TEA = ["#8f5416", "#be7c22", "#e0a534", "#f5c852", "#ffe286"];
  const TOP_TEA = ["#d89d34", "#eec154", "#fae086", "#fff2b8"];
  const ICE = ["#78b8d6", "#a8dcf0", "#d4f2fc", "#f5fdff"];
  const PETAL = ["#b5c4d6", "#dde6f0", "#f3f7fc", "#ffffff"];

  // ピッチャーの輪郭幅関数（丸みある腹・くびれた首・注ぎ口）
  function pitcherHalfW(y) {
    if (y < 14 || y > 58) return 0;
    if (y < 23) {
      const t = (y - 14) / 9;
      return 14.2 - t * 2.2;
    }
    if (y < 43) {
      const t = (y - 23) / 20;
      return 12 + Math.sin(t * Math.PI * 0.5) * 6.8;
    }
    const t = (y - 43) / 15;
    return 18.8 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.85));
  }

  function drawIceCube(cx, cy, rot, size) {
    const s = size;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    part(() => {
      for (let dy = -s; dy <= s; dy++) {
        for (let dx = -s; dx <= s; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) <= s * 0.72 && Math.abs(v) <= s * 0.56) {
            const top = v < -s * 0.08;
            const shade = top ? (u < -0.5 ? 3 : 2) : (u < 0 ? 1 : 0);
            px(cx + dx, cy + dy, ICE[shade]);
          }
        }
      }
      px(cx - 2, cy - 2, "#ffffff");
      px(cx - 1, cy - 2, "#ffffff");
    }, "#3b6785", 1);
  }

  function drawFlower(cx, cy, ang, sc) {
    part(() => {
      // 5枚の白い花びら
      for (let i = 0; i < 5; i++) {
        const a = ang + i * (Math.PI * 2 / 5);
        const fx = cx + Math.cos(a) * sc * 3.1;
        const fy = cy + Math.sin(a) * sc * 1.95;
        ell(fx, fy, sc * 1.95, sc * 1.4, (x, y) => {
          const d = (y - cy) * 0.08 + (x - cx) * 0.03;
          return pick(PETAL, 0.78 - d + (bayer(x, y) - 0.5) * 0.25, x, y, 0.6);
        });
      }
      // 中央の花芯（淡い黄緑〜黄金）
      ell(cx, cy, sc * 1.2, sc * 0.9, "#f5d75f");
      px(cx, cy, "#fff6b8");
      px(cx + 1, cy + 1, "#9ebc56");
    }, "#4e647d", 1);
  }

  function drawTeaLeaf(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = -3; i <= 3; i++) {
      const lx = cx + i * ca, ly = cy + i * sa * 0.55;
      px(lx, ly, i === 0 ? "#4a6632" : "#678542");
      if (Math.abs(i) < 2) px(lx, ly - 1, "#86a354");
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 31;

    // 接地シャドウ（卓上のかすかな水色反射ではなく輪郭引き締まった底影）
    ell(cx + 1, 59, 13, 2.2, "#46657d");

    // ガラス取っ手（右側）
    part(() => {
      arc(cx + 16.5, 36, 9.5, 11.5, -1.25, 1.32, GLASS_EDGE[1], 4);
      arc(cx + 16.5, 36, 9.2, 11.2, -1.18, 1.25, GLASS_EDGE[2], 2);
      arc(cx + 17.5, 35, 8.6, 10.6, -1.0, -0.15, "#ffffff", 1);
      // 下端の厚み光
      seg(cx + 17, 46, cx + 22, 43, GLASS_EDGE[3], 1);
    }, K, 1);

    // ピッチャー本体（奥ガラス壁）
    part(() => {
      for (let y = 14; y <= 58; y++) {
        const hw = pitcherHalfW(y);
        const spout = y < 21 ? Math.max(0, (21 - y) * 0.85) : 0;
        const x0 = Math.round(cx - hw - spout);
        const x1 = Math.round(cx + hw);
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / (hw || 1);
          const edgeDist = Math.min(x - x0, x1 - x);
          if (edgeDist < 2) {
            px(x, y, pick(GLASS_EDGE, u < 0 ? 0.85 : 0.45, x, y, 0.4));
          } else {
            px(x, y, pick(["#a8d4e8", "#c8eaf7", "#e2f5fc", "#f4fcff"], 0.55 - u * 0.3, x, y, 0.5));
          }
        }
      }
      // くちばしの注ぎ口ハイライト
      seg(cx - 19, 15, cx - 14, 17, "#d9f3ff", 2);
    }, K, 1);

    // 淡い黄金色のお茶（ピッチャー内部）
    const liquidTop = 27;
    const liquidBot = 55;
    for (let y = liquidTop; y <= liquidBot; y++) {
      const hw = Math.max(4, pitcherHalfW(y) - 2.3);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const v = (y - liquidTop) / (liquidBot - liquidTop);
        // 内部の屈折と底の深い琥珀色
        let l = 0.78 - v * 0.44 - Math.abs(u + 0.18) * 0.36;
        if (y > 50) l -= 0.15;
        if (u > 0.65) l += 0.14;
        if (u < -0.72) l += 0.16;
        px(x, y, pick(TEA, l, x, y, 0.65));
      }
    }

    // 沈んだ茶葉・小さな氷の透過反射
    drawTeaLeaf(cx - 6, 48 + Math.round(Math.sin(ph) * 0.8), 0.3 + Math.sin(ph) * 0.15);
    drawTeaLeaf(cx + 5, 50 + Math.round(Math.cos(ph) * 0.8), -0.4 - Math.sin(ph) * 0.1);
    drawTeaLeaf(cx - 1, 52, 0.1);

    // お茶の中の気泡（ゆっくり上へ昇る）
    for (let i = 0; i < 6; i++) {
      const by = 52 - ((f * 0.65 + i * 7.5) % 21);
      const bx = cx - 9 + (i * 7) % 18 + Math.sin(ph * 2 + i) * 1.4;
      if (by > liquidTop + 3) {
        px(bx, by, "#fff3b8");
        if (i % 2 === 0) px(bx + 1, by + 1, "#d99d32");
      }
    }

    // 底の分厚いガラス層
    for (let y = 54; y <= 57; y++) {
      const hw = Math.max(4, pitcherHalfW(y) - 1.2);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        px(x, y, pick(GLASS_EDGE, y === 55 ? 0.85 : (0.52 - Math.abs(u) * 0.3), x, y, 0.5));
      }
    }
    seg(cx - 9, 55, cx + 6, 55, "#ffffff", 1);

    // 液面の楕円
    const surfRx = 12.2, surfRy = 3.8;
    ell(cx, liquidTop, surfRx + 0.8, surfRy + 0.8, "#f0d37c");
    ell(cx, liquidTop, surfRx, surfRy, (x, y) => {
      const u = (x - cx) / surfRx, v = (y - liquidTop) / surfRy;
      const l = 0.62 - v * 0.25 - u * 0.18 + Math.sin(ph * 2 + u * 3) * 0.08;
      return pick(TOP_TEA, l, x, y, 0.6);
    });
    // 水面の波紋リング
    const ripple = (f % 24) / 24;
    arc(cx, liquidTop, 3 + ripple * 7, 1 + ripple * 2, 0.2, 2.9, "#fff6c8", 1);

    // 水面上でゆったり回転・揺れ動く氷と白いジャスミン花（Zソート）
    const floaters = [
      { kind: "ice", a: ph, r: 6.8, s: 4, rot: ph * 0.5 },
      { kind: "ice", a: ph + Math.PI * 0.92, r: 6.0, s: 3.5, rot: -ph * 0.5 + 0.4 },
      { kind: "flower", a: ph + Math.PI * 0.38, r: 5.5, sc: 1.05, spin: ph },
      { kind: "flower", a: ph + Math.PI * 1.48, r: 6.6, sc: 0.9, spin: -ph * 0.5 + 1.0 },
      { kind: "petal", a: ph + Math.PI * 1.85, r: 8.2 }
    ];
    for (const it of floaters) {
      it.x = cx + Math.cos(it.a) * it.r;
      it.y = liquidTop + Math.sin(it.a) * (it.r * 0.34) + Math.sin(ph * 2 + it.a) * 0.6;
    }
    floaters.sort((a, b) => a.y - b.y);
    for (const it of floaters) {
      if (it.kind === "ice") {
        drawIceCube(it.x, it.y - 1, it.rot, it.s);
      } else if (it.kind === "flower") {
        drawFlower(it.x, it.y - 1.5, it.spin, it.sc);
      } else {
        ell(it.x, it.y, 1.8, 1.1, "#ffffff");
        px(it.x + 1, it.y + 1, "#c8d9e8");
      }
    }

    // グラス前面のリム（注ぎ口の縁・上端も輪郭引き締め）
    arc(cx, 15.5, 13.8, 3.6, 0.08, Math.PI - 0.08, "#d4f0fc", 2);
    arc(cx, 15.5, 13.8, 3.6, Math.PI + 0.12, Math.PI * 2 - 0.08, "#9fd2ea", 1);
    arc(cx, 14.5, 14.2, 3.6, Math.PI + 0.12, Math.PI * 2 - 0.08, K, 1);
    seg(cx - 19, 13, cx - 12, 16, "#e8f8ff", 2);
    px(cx - 19, 13, K);
    seg(cx - 19, 14, cx - 13, 18, "#6aa0be", 1);

    // ガラス側面の縦ハイライト（立体感と透明感）
    const shimmer = Math.sin(ph) * 0.8;
    seg(cx - 12 + shimmer * 0.3, 25, cx - 14 + shimmer * 0.3, 47, "#ffffff", 2);
    seg(cx - 13, 30, cx - 15, 45, "#e6f8ff", 1);
    seg(cx + 12, 29, cx + 14, 46, "#dff4ff", 1);
    rect(cx - 9, 31, 2, 7, "#fff4c2");

    // 結露の水滴（小さな艶玉）
    for (const [dx, dy] of [[cx + 9, 36], [cx + 11, 41], [cx - 7, 43]]) {
      px(dx, dy, "#ffffff");
      px(dx, dy + 1, "#8cc4de");
      px(dx + 1, dy + 1, "#4e809c");
    }

    // キラキラ反射（冷たいグラスと花）
    const k1 = f % 48;
    if (k1 >= 4 && k1 < 14) star(cx - 14, 21, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][k1 - 4], "#c8f2ff");
    const k2 = (f + 22) % 48;
    if (k2 >= 4 && k2 < 14) star(cx + 13, 29, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][k2 - 4], "#fff09c");
    // 漂う冷気の小粒
    for (let i = 0; i < 3; i++) {
      const cyP = 11 - ((f * 0.25 + i * 3) % 5);
      const cxP = cx - 9 + i * 9 + Math.sin(ph + i * 2) * 1.6;
      if (i !== 1 || f % 6 < 4) px(cxP, cyP, i === 1 ? "#ffffff" : "#bfe9fc");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_jasmine_flower_tea_16bit;
},
function(){
const airport_baggage_tug_16bit = (() => {
  // 荷台を連ねる小さな空港牽引車　12fps・48コマ
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const YEL = ["#a85c10", "#d98f1c", "#f5be2c", "#ffe064", "#fff4a8"];
  const BLU = ["#1b3f73", "#2b64ab", "#4389d6", "#78b6f2"];
  const GRY = ["#3c4354", "#5c667a", "#8894ab", "#b8c4d9"];
  const TIRE = ["#1e1b26", "#302d3d", "#48455a"];
  const BAG_R = ["#7a1e2e", "#b32e3c", "#e05054", "#ff8478"];
  const BAG_T = ["#1a5c5e", "#2b8a85", "#4bb8a8", "#8ae0ce"];
  const BAG_B = ["#5e341c", "#8c502b", "#ba7440", "#e0a268"];

  function drawWheel(cx, cy, r, ang) {
    part(() => {
      ell(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > r * 0.56) {
          const l = (-dx * 0.3 - dy * 0.5) / r + 0.55;
          return pick(TIRE, l, x, y, 0.3);
        }
        return col(d < 1.3 ? "#dce6f5" : "#8b98b0");
      });
      // 回転スポーク
      for (let i = 0; i < 4; i++) {
        const a = ang + i * Math.PI * 0.5;
        px(cx + Math.cos(a) * (r * 0.48), cy + Math.sin(a) * (r * 0.48), "#dce6f5");
        px(cx + Math.cos(a) * (r * 0.8), cy + Math.sin(a) * (r * 0.8), "#605c72");
      }
      px(cx - 1, cy - 1, "#ffffff");
    }, K, 1);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bounceTug = (f % 8 < 4) ? 0 : -1;
    const bounceCart = ((f + 4) % 8 < 4) ? 0 : -1;
    const wAng = -f / 12 * Math.PI * 2;

    // 地面の影と走る滑走路破線
    ell(21, 51, 14, 2.4, "#586278");
    ell(51, 51, 13, 2.2, "#586278");
    for (let i = 0; i < 3; i++) {
      const lx = 5 + ((i * 22 + f * 3) % 60);
      if (lx + 5 < 64) rect(lx, 54, 6, 1, "#9aa6ba");
    }

    // 排気ポンポン（左向き走行なので牽引車後ろ＝右側下方から）
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 24) / 24;
      const ex = 35 + p * 8;
      const ey = 46 - p * 6 + Math.sin(p * 6) * 1.2;
      const er = p < 0.35 ? 1.8 : p < 0.7 ? 2.4 : 1.2;
      if (p < 0.88) {
        part(() => ell(ex, ey, er, er * 0.85, p < 0.5 ? "#f0f4ff" : "#cfd9ec"), "#6c768f", 1);
      }
    }

    // 連結ドローバー（牽引車とカートを結ぶ）
    part(() => {
      seg(32, 44 + bounceTug, 39, 44 + bounceCart, GRY[1], 2);
      seg(32, 43 + bounceTug, 39, 43 + bounceCart, GRY[3], 1);
      px(35, 44 + bounceTug, "#f5be2c");
    }, K, 1);

    // === 青い手荷物カート（右側）===
    const cyB = bounceCart;
    part(() => {
      // 奥側の青いフレーム柵
      rect(39, 28 + cyB, 2, 16, BLU[0]);
      rect(60, 28 + cyB, 2, 16, BLU[0]);
      rect(40, 29 + cyB, 21, 2, BLU[1]);
      // 積み上げたスーツケース（茶・赤・ティール）
      // 下段・左（赤いスーツケース）
      rect(42, 34 + cyB, 11, 8, (x, y) => {
        const l = 0.82 - (y - 34 - cyB) * 0.08 - (x - 42) * 0.03;
        return pick(BAG_R, l, x, y, 0.35);
      });
      rect(44, 34 + cyB, 1, 8, "#ffd480");
      rect(50, 34 + cyB, 1, 8, "#ffd480");
      rect(46, 32 + cyB, 3, 2, GRY[2]);
      // 下段・右（ティール鞄）
      rect(52, 33 + cyB, 8, 9, (x, y) => {
        const l = 0.85 - (y - 33 - cyB) * 0.08;
        return pick(BAG_T, l, x, y, 0.35);
      });
      rect(54, 33 + cyB, 1, 9, "#e8f8f5");
      // 上段（茶色い革トランク）
      rect(45, 26 + cyB, 11, 8, (x, y) => {
        const l = 0.86 - (y - 26 - cyB) * 0.09 - (x - 45) * 0.025;
        return pick(BAG_B, l, x, y, 0.4);
      });
      rect(45, 26 + cyB, 2, 2, "#f0cf70");
      rect(54, 26 + cyB, 2, 2, "#f0cf70");
      rect(49, 24 + cyB, 3, 2, "#5c3318");
      // ステッカー
      rect(48, 29 + cyB, 3, 2, "#ffef96");
      // 手前側カート荷台＆ブルー柵
      rect(39, 41 + cyB, 23, 5, (x, y) => pick(BLU, 0.82 - (y - 41 - cyB) * 0.17, x, y, 0.3));
      rect(39, 41 + cyB, 23, 1, BLU[3]);
      rect(41, 37 + cyB, 19, 1, BLU[2]);
      rect(40, 31 + cyB, 1, 10, BLU[2]);
      rect(60, 31 + cyB, 1, 10, BLU[2]);
      // 白い安全ライン
      for (let x = 42; x < 59; x += 4) px(x, 43 + cyB, "#ffffff");
    }, K, 1);

    // === 黄色い牽引車（左側）===
    const tyB = bounceTug;
    part(() => {
      // 運転席の内部・シート・ハンドル
      rect(18, 25 + tyB, 11, 10, "#2f3447");
      rect(24, 28 + tyB, 4, 6, "#5c4238");
      seg(18, 33 + tyB, 21, 29 + tyB, "#a8b4cc", 2);
      // 運転手風の黄色いヘルメット・上着（小ぶりで可愛く）
      ell(24, 26 + tyB, 2.3, 2.2, "#ffe67a");
      rect(23, 28 + tyB, 3, 4, "#3b76ba");

      // フロントガラス・ルーフピラー・屋根
      seg(15, 34 + tyB, 18, 20 + tyB, "#99d4f2", 2);
      seg(16, 33 + tyB, 18, 21 + tyB, "#e8f8ff", 1);
      seg(29, 20 + tyB, 30, 34 + tyB, YEL[1], 2);
      // 屋根
      rect(16, 18 + tyB, 15, 3, (x, y) => pick(YEL, 0.9 - (y - 18 - tyB) * 0.25, x, y, 0.2));
      rect(17, 18 + tyB, 12, 1, YEL[4]);

      // 牽引車ボディ（コンパクトで丸みある黄色のボンネット・後部フェンダー）
      for (let y = 33; y <= 45; y++) {
        const x0 = y < 35 ? 10 : (y > 43 ? 9 : 8);
        const x1 = y < 35 ? 31 : 32;
        for (let x = x0; x <= x1; x++) {
          let l = 0.85 - (y - 33) * 0.055 - Math.abs(x - 18) * 0.015;
          if (y === 33) l = 0.95;
          px(x, y + tyB, pick(YEL, l, x, y, 0.35));
        }
      }
      // ボンネットのスリット・黒い警戒ストライプ
      rect(10, 37 + tyB, 4, 1, "#9c560f");
      rect(10, 39 + tyB, 4, 1, "#9c560f");
      for (let x = 22; x < 31; x += 4) {
        rect(x, 40 + tyB, 2, 2, "#2e2a38");
      }
      // 黒いフロントバンパー・リアバンパー
      rect(6, 40 + tyB, 3, 5, GRY[0]);
      rect(6, 40 + tyB, 2, 1, GRY[2]);
      rect(31, 41 + tyB, 3, 4, GRY[0]);
      // ヘッドライト（明るく点灯）
      rect(8, 35 + tyB, 2, 3, "#fff6a8");
      px(8, 35 + tyB, "#ffffff");
      // 小さなテールランプ
      px(31, 35 + tyB, "#ff4d5a");
      px(31, 36 + tyB, "#d92b3a");
      // タイヤハウス影
      ell(14, 45 + tyB, 5.2, 4.6, "#2b2433");
      ell(27, 45 + tyB, 5.2, 4.6, "#2b2433");
    }, K, 1);

    // === 上部の橙色回転灯ビーコン（ぴかぴか点滅＋光の筋）===
    const flash = Math.sin(ph * 4);
    const bright = flash > 0.15;
    const beaconX = 23, beaconY = 14 + tyB;
    part(() => {
      rect(beaconX - 3, beaconY + 2, 7, 2, GRY[1]);
      ell(beaconX, beaconY, 2.8, 3.0, (x, y) => {
        if (bright) return col((x === beaconX && y === beaconY) ? "#ffffff" : (y < beaconY ? "#fff0a0" : "#ff9b2e"));
        return col(x < beaconX ? "#ff8e2b" : "#c74d14");
      });
    }, K, 1);
    if (flash > 0.05) {
      const r = flash > 0.65 ? 5 : 3;
      const gCol = flash > 0.65 ? "#fff6b0" : "#ffaa33";
      for (let i = 1; i <= r; i++) {
        const c = i < 3 ? "#ffffff" : gCol;
        px(beaconX - i - 2, beaconY - 1, c);
        px(beaconX + i + 2, beaconY - 1, c);
        if (i <= 4) px(beaconX, beaconY - i - 2, c);
      }
      px(beaconX - 4, beaconY - 4, gCol);
      px(beaconX + 4, beaconY - 4, gCol);
      if (flash > 0.65) {
        px(beaconX - 6, beaconY - 5, "#ffba42");
        px(beaconX + 6, beaconY - 5, "#ffba42");
      }
    }

    // === タイヤ（最後に手前に重ねる・元気に回転）===
    drawWheel(14, 46, 4.3, wAng);
    drawWheel(27, 46, 4.3, wAng);
    drawWheel(44, 46, 3.5, wAng * 1.2);
    drawWheel(56, 46, 3.5, wAng * 1.2);

    // 牽引車のライト光線（わずかに前方へちらちら）
    const lp = f % 6 < 3 ? 1 : 0;
    px(4, 35 + tyB, lp ? "#fff6a8" : "#ffe064");
    px(5, 36 + tyB, "#ffe064");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_baggage_tug_16bit;
},
function(){
const obsidian_feather_vortex_16bit = (() => {
  // 漆黒の羽根が旋回する影の渦　12fps・48コマ
  const N = 68;
  const K = "#140b1f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(4, by0 - t); y <= Math.min(N - 5, by1 + t); y++) {
      for (let x = Math.max(4, bx0 - t); x <= Math.min(N - 5, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WIND = ["#2d1947", "#4c2a75", "#7646ab", "#a876e0", "#dab8ff"];
  const FEA = ["#160d24", "#241638", "#3b2659", "#60428c", "#a37de0"];
  const CORE = ["#12091c", "#2c144a", "#5f2fa3", "#b87cff", "#ffffff"];

  // 細長く鋭い漆黒の羽根（羽軸が飛び出て、羽枝に鋭い切れ込み）
  function drawFeather(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      // 根元の羽軸（クイル）
      for (let i = -3; i <= 0; i++) {
        const along = -len * 0.5 + i;
        px(cx + along * ca, cy + along * sa, "#cbb0f2");
      }
      const steps = Math.max(12, Math.round(len * 2.2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = (t - 0.5) * len;
        const curve = Math.sin(t * Math.PI) * 1.9;
        // 先がすっと尖る細身の羽根プロフィール
        let profile;
        if (t < 0.25) profile = (t / 0.25) * wid * 0.9;
        else profile = Math.pow(1 - (t - 0.25) / 0.75, 0.72) * wid;
        // はっきりとした羽枝の切れ込み
        const notch = ((t > 0.3 && t < 0.78) && (Math.abs(t - 0.42) < 0.035 || Math.abs(t - 0.65) < 0.03)) ? 0.42 : 1.0;
        const hw = profile * notch;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const x = cx + along * ca - (w + curve) * sa;
          const y = cy + along * sa + (w + curve) * ca;
          if (Math.abs(w) <= 0.55) {
            px(x, y, t < 0.7 ? "#9d76d9" : "#dec4ff");
          } else {
            const rim = w < -hw + 0.9 ? 0.9 : (w < 0 ? 0.48 - t * 0.14 : 0.18 - t * 0.08);
            px(x, y, pick(FEA, rim, Math.round(x), Math.round(y), 0.3));
          }
        }
      }
      px(cx + len * 0.48 * ca, cy + len * 0.48 * sa, "#ebd6ff");
    }, K, 1);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 34, cy = 34;

    // 渦の奥行き風層（半径23以内にすっきり収めてocc≈82%）
    for (let y = 10; y <= 58; y++) {
      for (let x = 10; x <= 58; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 23.5 || r < 2) continue;
        const a = Math.atan2(dy, dx);
        const sp = Math.sin(a * 4 + r * 0.3 - ph * 2);
        if (sp > 0.74) {
          const edge = Math.min(1, (23.5 - r) / 6);
          const l = (0.18 + (sp - 0.74) * 1.6) * edge;
          px(x, y, pick(WIND, l, x, y, 0.7));
        }
      }
    }

    // 螺旋の細い紫風線リボン（4本が中央へ吸い込まれる）
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      for (let k = 0; k <= 32; k++) {
        const t = k / 32;
        const r = 23.5 - t * 19.5;
        const a = baseA + t * 2.5;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const c = k % 3 === 0 ? WIND[4] : (t > 0.32 && t < 0.78 ? WIND[3] : WIND[2]);
        ell(x, y, t > 0.2 && t < 0.7 ? 1.15 : 0.7, t > 0.2 && t < 0.7 ? 1.15 : 0.7, k < 5 ? WIND[1] : c);
        px(x + 1, y + 1, WIND[0]);
      }
    }

    // 吸い込まれる影の粒子
    for (let i = 0; i < 12; i++) {
      const t = ((f / 48 + i / 12) % 1);
      const r = 22.5 * (1 - t * 0.8);
      const a = i * 1.8 + t * 4.0 - ph * 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      px(x, y, i % 3 === 0 ? "#eedbff" : "#a16ee0");
    }

    // 旋回する細身の漆黒の羽根（6枚・半径と長さをバランス調整）
    const feathers = [
      { off: 0.0, r: 17.5, len: 16, wid: 2.8, tilt: 0.35 },
      { off: 1.05, r: 14.5, len: 14, wid: 2.5, tilt: 0.44 },
      { off: 2.1, r: 18.5, len: 15, wid: 2.7, tilt: 0.3 },
      { off: 3.15, r: 13.0, len: 13, wid: 2.4, tilt: 0.48 },
      { off: 4.2, r: 17.8, len: 15, wid: 2.7, tilt: 0.33 },
      { off: 5.25, r: 14.0, len: 12, wid: 2.3, tilt: 0.44 }
    ];
    for (const fe of feathers) {
      const a = fe.off - ph;
      const breath = Math.sin(ph * 2 + fe.off) * 1.5;
      const rr = fe.r + breath;
      const fx = cx + Math.cos(a) * rr;
      const fy = cy + Math.sin(a) * rr;
      drawFeather(fx, fy, a - Math.PI * 0.5 + fe.tilt, fe.len, fe.wid);
    }

    // 中心の影の芯
    part(() => {
      ell(cx, cy, 5.6, 5.6, (x, y) => {
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
        return pick(CORE, d / 5.6 * 0.62, x, y, 0.4);
      });
    }, "#7c47cc", 1);

    // 芯でぱちりと光る紫電
    const sparkPhase = f % 12;
    const baseZ = Math.floor(f / 12) * 1.57;
    if (sparkPhase < 9) {
      const len = sparkPhase < 3 ? 6 : sparkPhase < 6 ? 8 : 5;
      for (let b = 0; b < 3; b++) {
        const ba = baseZ + b * 2.09 + (sparkPhase % 2) * 0.25;
        let zx = cx, zy = cy;
        for (let s = 1; s <= 3; s++) {
          const jag = (s % 2 ? 1 : -1) * 1.8;
          const r = s * (len / 3);
          const nx = cx + Math.cos(ba) * r - Math.sin(ba) * jag;
          const ny = cy + Math.sin(ba) * r + Math.cos(ba) * jag;
          seg(zx, zy, nx, ny, s === 1 ? "#ffffff" : "#d8a8ff", 1);
          zx = nx; zy = ny;
        }
      }
      ell(cx, cy, sparkPhase < 4 ? 2.2 : 1.4, sparkPhase < 4 ? 2.2 : 1.4, "#ffffff");
      px(cx + 1, cy + 1, "#c78cff");
      px(cx - 1, cy - 1, "#c78cff");
    } else {
      px(cx, cy, "#d8a8ff");
      px(cx + 1, cy, "#8d4de0");
      px(cx - 1, cy, "#8d4de0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_feather_vortex_16bit;
},
function(){
const floating_market_dawn_16bit = (() => {
  // 朝霧に賑わう運河の水上市場　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function px(x, y, c, clip = true) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const i = y * N + x;
    if (clip && !mask[i]) return;
    base[i] = typeof c === "number" ? c : col(c);
  }
  function rect(x, y, w, h, c, clip = true) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, clip);
  }
  function ell(cx, cy, rx, ry, fn, clip = true) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c, clip);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, clip = true) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, clip);
    }
  }

  // 角丸ビネット窓マスク（x:7..60, y:7..60, r:11）
  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60, RAD = 11;
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let inside = true;
      if (x < X0 + RAD && y < Y0 + RAD) inside = (x - (X0 + RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y < Y0 + RAD) inside = (x - (X1 - RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x < X0 + RAD && y > Y1 - RAD) inside = (x - (X0 + RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y > Y1 - RAD) inside = (x - (X1 - RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      if (inside) mask[y * N + x] = 1;
    }
  }

  const SKY = ["#5d5e96", "#8d74a8", "#cc8f9e", "#f2ba8d", "#ffe3a8", "#fff6cf"];
  const RIVER = ["#1b4a4c", "#246660", "#328575", "#4ea382", "#86c493"];
  const WOOD = ["#3d2018", "#613624", "#8a5233", "#b87a4b"];
  const ROOF = ["#4a221c", "#753528", "#a84e34"];
  const LEAF = ["#244a38", "#356e4b", "#4e915c"];

  function drawBoat(cx, cy, sc, flip, bob, hasFruits) {
    const dir = flip ? -1 : 1;
    const y0 = Math.round(cy + bob);
    // 水面の影
    ell(cx, y0 + Math.round(4 * sc), 12 * sc, 2.1 * sc, "#183b3a");

    // 荷物の果物山（船の上）
    if (hasFruits === 1) {
      // マンゴー(黄)・赤果物・緑ライム
      ell(cx - 2 * dir * sc, y0 - 2.5 * sc, 4 * sc, 2.8 * sc, "#f7c736");
      px(cx - 3 * dir * sc, y0 - 4 * sc, "#fff29c");
      ell(cx + 3 * dir * sc, y0 - 2.2 * sc, 3.6 * sc, 2.6 * sc, "#e04646");
      px(cx + 2 * dir * sc, y0 - 3.6 * sc, "#ff9999");
      ell(cx, y0 - 4.2 * sc, 2.8 * sc, 2.0 * sc, "#6dc24a");
      px(cx - 1, y0 - 5 * sc, "#b8f084");
    } else if (hasFruits === 2) {
      // スイカ・ドラゴンフルーツ・バナナ
      ell(cx - 2.5 * dir * sc, y0 - 2.4 * sc, 3.5 * sc, 2.5 * sc, "#e84a7f");
      px(cx - 3 * dir * sc, y0 - 3.5 * sc, "#ffb3cc");
      ell(cx + 2.8 * dir * sc, y0 - 2.2 * sc, 3.8 * sc, 2.4 * sc, "#3b8f42");
      px(cx + 2 * dir * sc, y0 - 3.2 * sc, "#8ae06c");
      ell(cx, y0 - 3.8 * sc, 3.0 * sc, 1.8 * sc, "#ffda45");
    } else {
      ell(cx, y0 - 2 * sc, 3.5 * sc, 2 * sc, "#f08c32");
    }

    // 笠をかぶった船頭シルエット
    const vx = cx - 7 * dir * sc;
    // 体
    rect(vx - 1.5 * sc, y0 - 5.5 * sc, Math.max(2, Math.round(3 * sc)), Math.max(3, Math.round(5 * sc)), "#4a6ca8");
    // 麦わら笠（三角）
    const hatY = y0 - 7.5 * sc;
    for (let j = 0; j < Math.round(3.5 * sc); j++) {
      const hw = j * 1.45 + 0.5;
      seg(vx - hw, hatY + j, vx + hw, hatY + j, j === 0 ? "#fff0a8" : "#d9b25f");
    }
    seg(vx - 3.5 * sc, hatY + 3 * sc, vx + 3.5 * sc, hatY + 3 * sc, "#6e4e20");

    // 湾曲した木造小舟
    const hw = 13 * sc;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / hw;
      const lift = u * u * 3.6 * sc;
      const topY = Math.round(y0 - lift);
      const botY = Math.round(y0 + (1 - u * u * 0.72) * 3.8 * sc);
      for (let y = topY; y <= botY; y++) {
        const l = y === topY ? 0.9 : (y === botY ? 0.12 : 0.55 - (y - topY) * 0.15);
        px(cx + dx, y, pick(WOOD, l, cx + dx, y, 0.3));
      }
      // 船首・船尾の引き締め暗線
      if (Math.abs(u) > 0.88) px(cx + dx, topY - 1, K);
    }
    // 船べり暗色縁取り
    for (let dx = -Math.round(hw) + 1; dx <= Math.round(hw) - 1; dx++) {
      const u = dx / hw;
      const topY = Math.round(y0 - u * u * 3.6 * sc);
      px(cx + dx, topY - 1, "#2a1612");
      if (Math.abs(dx) < hw * 0.6) px(cx + dx, topY + 1, WOOD[3]);
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const horizon = 31;

    // 1. 朝焼けの空
    for (let y = Y0; y < horizon; y++) {
      const t = (y - Y0) / (horizon - Y0);
      for (let x = X0; x <= X1; x++) {
        px(x, y, pick(SKY, t, x, y, 0.85));
      }
    }
    // 朝日（水平線近く・やわらかい光輪）
    ell(35, 27, 8, 6, (x, y) => {
      const d = Math.sqrt((x - 35) ** 2 + (y - 27) ** 2);
      if (d < 4.2) return col("#fffbe0");
      if (d < 6.0) return pick(["#ffe69e", "#fffbe0"], (6 - d) / 2, x, y, 0.8);
      return pick(["#f2ba8d", "#ffe3a8"], (8 - d) / 2, x, y, 0.9);
    });
    // 薄い朝雲
    for (const [cx, cy, rw] of [[18, 16, 8], [48, 14, 9], [28, 21, 6]]) {
      const mx = cx + Math.sin(ph) * 1.4;
      ell(mx, cy, rw, 2.0, (x, y) => col(y < cy ? "#ffe6d4" : "#d99ea8"));
    }

    // 2. 遠景の椰子/木々と高床式木造家屋（両岸）
    for (let x = X0; x <= X1; x++) {
      const edge = Math.min(x - X0, X1 - x);
      const bushH = edge < 14 ? 8 + Math.round(Math.sin(x * 0.45) * 2.5) : 3 + Math.round(Math.sin(x * 0.7) * 1.2);
      for (let y = horizon - bushH; y < horizon + 1; y++) {
        const l = (horizon - y) / (bushH + 1);
        px(x, y, pick(LEAF, l, x, y, 0.55));
      }
    }
    // 左岸の高床家屋と右岸の屋根
    rect(10, 22, 10, 9, WOOD[1]);
    for (let i = 0; i < 4; i++) rect(8 + i, 19 + (3 - i), 14 - i * 2, 1, ROOF[i === 0 ? 2 : 1]);
    rect(13, 25, 2, 2, "#ffd980"); // 窓の明かり
    rect(47, 23, 9, 8, WOOD[0]);
    for (let i = 0; i < 4; i++) rect(45 + i, 20 + (3 - i), 13 - i * 2, 1, ROOF[i === 0 ? 2 : 0]);
    rect(50, 26, 2, 2, "#ffca6e");

    // 3. 緑の運河水面
    for (let y = horizon; y <= Y1; y++) {
      const t = (y - horizon) / (Y1 - horizon);
      for (let x = X0; x <= X1; x++) {
        // 遠景の光を中央水路に少し映す
        const dx = Math.abs(x - 35);
        const colDist = Math.max(0, 1 - dx / 18);
        const l = 0.72 - t * 0.52 + colDist * 0.14;
        px(x, y, pick(RIVER, l, x, y, 0.75));
      }
    }
    // 水面に揺れる朝日の細い反射
    for (let y = horizon + 1; y < Y1 - 2; y += 2) {
      const spread = 2 + (y - horizon) * 0.34;
      const sx = 35 + Math.sin(ph * 2 + y * 0.65) * 2.2;
      const len = 3 + ((y * 7 + f * 3) % 5);
      for (let dx = -len; dx <= len; dx++) {
        if (Math.abs(dx) < spread && ((dx + y + f) & 1) === 0) {
          px(sx + dx, y, y < 40 ? "#fff4ba" : "#ffd68a");
        }
      }
    }

    // 4. 遠景の朝霧（ゆっくり左→右へ流れるディザ霧帯）
    const mistOff = f * 0.9;
    for (let y = 26; y <= 35; y++) {
      for (let x = X0; x <= X1; x++) {
        const w = Math.sin((x - mistOff) * 0.18 + y * 0.4) + Math.sin((x - mistOff * 0.5) * 0.09);
        if (w > 0.78 && bayer(x, y) < 0.58) {
          px(x, y, y < 30 ? "#ffebd9" : "#d9ede3");
        }
      }
    }

    // 5. 運河の小舟たち（奥→手前）
    drawBoat(35, 36, 0.55, false, Math.sin(ph + 1.2) * 0.5, 3);
    drawBoat(22, 46, 0.95, false, Math.sin(ph) * 0.9, 1);
    drawBoat(46, 51, 1.0, true, Math.sin(ph + 2.1) * 0.9, 2);

    // 6. 手前を薄く横切る朝霧リボンと光の粒
    const mistOff2 = f * 1.1;
    for (let y = 39; y <= 43; y++) {
      for (let x = X0; x <= X1; x++) {
        const w = Math.sin((x - mistOff2) * 0.15 + y * 0.7);
        if (w > 0.85 && ((x + y) % 2 === 0)) px(x, y, "#e6f5ed");
      }
    }
    // 朝日に光る水面スパーク
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 48;
      if (k < 5) {
        const sx = 28 + (i * 9) % 18;
        const sy = 34 + (i * 7) % 16;
        px(sx, sy, "#ffffff");
        if (k === 2) { px(sx - 1, sy, "#ffe89e"); px(sx + 1, sy, "#ffe89e"); }
      }
    }

    // 7. ビネット窓の美しい濃色木縁フレーム（外周透明・端接触ゼロ）
    for (let y = Y0 - 2; y <= Y1 + 2; y++) {
      for (let x = X0 - 2; x <= X1 + 2; x++) {
        const inside = (x >= 0 && y >= 0 && x < N && y < N) ? mask[y * N + x] : 0;
        if (inside) continue;
        // 4近傍がマスク内なら内枠ハイライト／影、2px外なら黒縁
        let n1 = false, n2 = false;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) n1 = true;
        }
        for (const [dx, dy] of [[2,0],[-2,0],[0,2],[0,-2],[1,1],[1,-1],[-1,1],[-1,-1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) n2 = true;
        }
        if (n1) px(x, y, (y < 34) ? "#8c613d" : "#5e3c26", false);
        else if (n2) px(x, y, K, false);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_market_dawn_16bit;
},
function(){
const park_outdoor_chess_table_16bit = (() => {
  // 石盤が埋め込まれた公園対局机　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const STONE = ["#595e6b", "#777e8c", "#9da4b3", "#c4cad6", "#e4e8f0"];
  const MOSS = ["#486e3b", "#6b994c"];
  const SQ_W = ["#d6d0c0", "#eee9dc", "#fffaf0"];
  const SQ_B = ["#282836", "#3d3f52", "#55586e"];
  const W_PC = ["#b5a48b", "#dbccb4", "#f2ead8", "#ffffff"];
  const B_PC = ["#362116", "#593724", "#82553a", "#b07f5e"];

  function drawPiece(cx, cy, ramp, sqX, sqY, isJump) {
    // マス上の接地影
    ell(sqX, sqY + 1, isJump ? 3.2 : 4.2, isJump ? 1.5 : 2.1, "#4a4e5c");
    part(() => {
      // 台座
      ell(cx, cy, 4.3, 2.2, (x, y) => pick(ramp, 0.72 - (x - cx) * 0.08 - (y - cy) * 0.12, x, y, 0.25));
      // 胴体（くびれのある旋盤木駒）
      for (let j = 1; j <= 8; j++) {
        const w = j < 3 ? 3.4 : j < 6 ? 2.1 : j === 6 ? 3.2 : 1.7;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const l = 0.85 - dx * 0.14 - j * 0.03;
          px(cx + dx, cy - j, pick(ramp, l, cx + dx, cy - j, 0.25));
        }
      }
      // 丸頭と王冠ピン
      ell(cx, cy - 10, 2.6, 2.6, (x, y) => {
        const l = 0.85 - (x - cx) * 0.16 - (y - (cy - 10)) * 0.14;
        return pick(ramp, l, x, y, 0.2);
      });
      px(cx - 1, cy - 11, ramp[3]);
      px(cx, cy - 13, ramp[2]);
    }, K, 1);
  }

  function boardPt(u, v) {
    // u,v in [0..1], 遠近感のある台形石盤
    const topY = 17, botY = 38;
    const y = topY + (botY - topY) * v;
    const halfW = 15.5 + v * 6.5;
    return [34 + (u * 2 - 1) * halfW, y];
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;

    // 地面影
    ell(34, 59, 17, 3.3, "#4e5666");

    // 1. 石造りの丸脚・台座
    part(() => {
      // 台座下段（楕円ベース）
      ell(34, 55, 13.5, 5.2, (x, y) => {
        const l = 0.72 - (x - 34) * 0.03 - (y - 55) * 0.06;
        return pick(STONE, l, x, y, 0.55);
      });
      ell(34, 52, 11.8, 4.2, (x, y) => pick(STONE, 0.84 - (x - 34) * 0.04, x, y, 0.4));
      // 円柱の丸脚
      for (let y = 39; y <= 53; y++) {
        for (let x = 26; x <= 42; x++) {
          const u = (x - 34) / 8;
          const l = 0.65 - u * 0.45 - (y < 43 ? 0.22 : 0);
          const sp = ((x * 13 + y * 29) % 19 === 0) ? -0.15 : 0;
          px(x, y, pick(STONE, l + sp, x, y, 0.55));
        }
      }
      // 公園らしい小さな苔のアクセント
      px(27, 52, MOSS[0]); px(28, 53, MOSS[1]); px(27, 53, MOSS[0]);
      px(39, 54, MOSS[0]); px(40, 54, MOSS[1]);
    }, K, 1);

    // 公園の小さな草葉（左右台座脇でわずかにそよぐ）
    const sway = Math.round(Math.sin(ph) * 0.8);
    px(18 + sway, 54, MOSS[1]); px(19, 55, MOSS[0]); px(20, 56, MOSS[0]);
    px(48, 56, MOSS[0]); px(49 + sway, 55, MOSS[1]); px(50 + sway, 54, MOSS[1]);

    // 2. 厚みのある石テーブル天板
    part(() => {
      // 天板の側面（厚み）
      for (let j = 0; j < 7; j++) {
        ell(34, 34 + j, 27.5, 13.5, (x, y) => {
          const u = (x - 34) / 27.5;
          const l = 0.52 - u * 0.25 - j * 0.04;
          return pick(STONE, l, x, y, 0.5);
        });
      }
      // 天板の上面
      ell(34, 28, 27.5, 13.5, (x, y) => {
        const u = (x - 34) / 27.5, v = (y - 28) / 13.5;
        const grain = ((x * 17 + y * 31) % 23 === 0) ? -0.1 : 0;
        const l = 0.78 - u * 0.14 - v * 0.18 + grain;
        return pick(STONE, l, x, y, 0.5);
      });
      // 上縁の明るい面取りハイライト
      for (let a = Math.PI * 0.1; a < Math.PI * 0.9; a += 0.05) {
        const x = 34 + Math.cos(a) * 26.8;
        const y = 34 + Math.sin(a) * 13.0;
        px(x, y, STONE[2]);
      }
    }, K, 1);

    // 3. 埋め込まれた白黒の市松盤面（4x4の大きく読みやすい対局盤）
    part(() => {
      const b0 = boardPt(-0.04, -0.05), b1 = boardPt(1.04, -0.05);
      const b2 = boardPt(1.04, 1.05), b3 = boardPt(-0.04, 1.05);
      poly([b0, b1, b2, b3], STONE[0]);
    }, "#3b3e4a", 1);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const p0 = boardPt(c / 4, r / 4);
        const p1 = boardPt((c + 1) / 4, r / 4);
        const p2 = boardPt((c + 1) / 4, (r + 1) / 4);
        const p3 = boardPt(c / 4, (r + 1) / 4);
        const white = (r + c) % 2 === 0;
        poly([p0, p1, p2, p3], (x, y) => {
          const ramp = white ? SQ_W : SQ_B;
          const l = 0.72 - (r * 0.08) - ((x - 34) * 0.008);
          return pick(ramp, l, x, y, 0.3);
        });
      }
    }
    // 盤上の小さな光沢ハイライト
    const gl = f % 48;
    if (gl >= 10 && gl < 18) {
      const gx = 24 + (gl - 10) * 3;
      const gy = 20 + (gl - 10) * 1.5;
      px(gx, gy, "#ffffff");
      px(gx + 1, gy, "#fff9de");
    }

    // 4. 二個の木駒（奥＝黒駒固定、手前＝白駒がぴょんと隣マスへ往復）
    const bPos = boardPt(0.625, 0.375);
    drawPiece(bPos[0], bPos[1], B_PC, bPos[0], bPos[1], false);

    // 白駒のジャンプ軌道（0..10待機, 10..22右へ跳ぶ, 22..34待機, 34..46戻る）
    let tMove = 0, arcH = 0;
    if (f >= 10 && f < 22) {
      const p = (f - 10) / 12;
      tMove = p;
      arcH = Math.sin(p * Math.PI) * 11;
    } else if (f >= 22 && f < 34) {
      tMove = 1;
    } else if (f >= 34 && f < 46) {
      const p = (f - 34) / 12;
      tMove = 1 - p;
      arcH = Math.sin(p * Math.PI) * 11;
    }
    const wU = 0.375 + tMove * 0.25;
    const wV = 0.625;
    const wPos = boardPt(wU, wV);
    drawPiece(wPos[0], wPos[1] - arcH, W_PC, wPos[0], wPos[1], arcH > 1.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_outdoor_chess_table_16bit;
}
]);

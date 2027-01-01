window.pixelBatch("9121-16bit",[
function(){
const drink_mixed_juice_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const KG = rgb("#28304d");
  const GL = [rgb("#5f749c"), rgb("#91abc9"), rgb("#c5dbf0"), rgb("#eaf4ff"), rgb("#ffffff")];
  const JU = [rgb("#b86b28"), rgb("#dc8d32"), rgb("#f2b444"), rgb("#ffd466"), rgb("#ffe999"), rgb("#fff7c7")];
  const FOAM = [rgb("#d9c29c"), rgb("#f2e4c9"), rgb("#fff6e3"), rgb("#ffffff")];
  const OR = [rgb("#9c330c"), rgb("#d15116"), rgb("#f27922"), rgb("#ff9f3b"), rgb("#ffc866")];
  const OR_P = [rgb("#d4ccb8"), rgb("#f2ebda"), rgb("#fffaf0")];
  const OR_R = [rgb("#8a2b0d"), rgb("#c94e14"), rgb("#f27922"), rgb("#ffa63d")];
  const CH = [rgb("#4f0716"), rgb("#870d23"), rgb("#c71c36"), rgb("#f2384e"), rgb("#ff7888"), rgb("#ffd4da")];
  const ST_G = [rgb("#1f4d28"), rgb("#3c8539"), rgb("#6ec24f")];
  const STR_R = [rgb("#8c1b29"), rgb("#d12e3f"), rgb("#f75966")];
  const STR_W = [rgb("#b5b8cc"), rgb("#e1e4f0"), rgb("#ffffff")];
  const SPARK = rgb("#fff4a3");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const v = l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0);
    const i = Math.floor(v);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (!r || r <= 0.6) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) {
          main[idx] = edge;
        }
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function glassHalfW(y) {
    if (y < 24) return 15.5 - (24 - y) * 0.22;
    if (y < 36) return 15.5 + Math.sin((y - 24) / 12 * Math.PI) * 1.4;
    if (y < 46) return 15.5 - Math.pow((y - 36) / 10, 1.6) * 7.8;
    if (y < 52) return 7.7 - Math.pow((y - 46) / 6, 1.1) * 3.9;
    return 3.8;
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);
    const wave = Math.sin(ph * 2);

    // Back straw behind rim (angled cleanly clear of orange slice)
    part(() => {
      const bend = Math.round(sw * 0.7);
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = 35 + t * 5.5 + bend * t * t;
        const y = 24 - t * 14.5;
        const stripe = ((i + 1) % 5) < 3;
        const ramp = stripe ? STR_R : STR_W;
        px(x - 1, y, ramp[0]);
        px(x, y, ramp[1]);
        px(x + 1, y, ramp[2]);
        px(x + 2, y, ramp[0]);
      }
      ell(40.5 + bend, 9.5, 2, 1.1, rgb("#6b1b26"));
    }, K, 1);

    // Footed glass stem and base
    part(() => {
      for (let y = 51; y <= 57; y++) {
        const hw = y === 57 ? 6.5 : 3.9 + (y - 51) * 0.18;
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          const lum = 0.52 - u * 0.35 + (u < -0.4 && u > -0.75 ? 0.35 : 0);
          px(x, y, pick(GL, lum, x, y, 0.4));
        }
      }
      ell(33, 59, 13.5, 4.2, (x, y) => {
        const u = (x - 33) / 13.5, v = (y - 59) / 4.2;
        if (v > 0.35) return pick(GL, 0.25 + (1 - Math.abs(u)) * 0.22, x, y, 0.3);
        const rim = Math.abs(u * u + v * v - 0.65) < 0.25;
        return pick(GL, rim ? 0.85 : 0.48 - u * 0.25, x, y, 0.35);
      });
      // Base specular arc
      for (let x = 23; x <= 32; x++) {
        px(x, 58 - Math.round((x - 27) * (x - 27) / 40), GL[4]);
      }
      px(25, 60, GL[3]); px(26, 60, GL[3]); px(27, 60, GL[3]);
      px(39, 59, GL[2]); px(40, 59, GL[2]);
    }, K, 1);

    // Main footed glass bowl
    part(() => {
      for (let y = 18; y <= 51; y++) {
        const hw = glassHalfW(y);
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          const c = pick(GL, 0.55 - u * 0.28, x, y, 0.35);
          px(x, y, c);
        }
      }
      // Glass hollow rim inside
      ell(33, 18.5, 14.3, 3.6, (x, y) => {
        const u = (x - 33) / 14.3, v = (y - 18.5) / 3.6;
        return pick(GL, 0.42 + (v > 0 ? 0.32 : -0.1) - u * 0.15, x, y, 0.3);
      });

      // Creamy yellow mixed juice fill
      for (let y = 21; y <= 49; y++) {
        const hw = glassHalfW(y) - 1.9;
        if (hw < 1.5) continue;
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          const surface = 22.5 + Math.sin(u * 2.8 + ph) * 1.15 + wave * 0.35;
          if (y < surface) continue;
          const depth = (y - surface) / 27;
          let lum = 0.88 - depth * 0.48 - u * 0.18 - u * u * 0.22;
          if (u < -0.58 && u > -0.82 && depth > 0.08 && depth < 0.78) lum += 0.25;
          px(x, y, pick(JU, lum, x, y, 0.65));
        }
      }

      // Floating frothy cream top surface
      for (let y = 19; y <= 26; y++) {
        const hw = glassHalfW(y) - 1.9;
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          const edge = 22.5 + Math.sin(u * 2.8 + ph) * 1.15 + wave * 0.35;
          const back = 19.6 + Math.pow(u, 2) * 1.6;
          if (y >= back && y <= edge + 1.4) {
            const lum = y < edge - 0.1 ? 0.9 - Math.abs(u) * 0.25 : 0.45 + (1 - Math.abs(u)) * 0.35;
            px(x, y, pick(FOAM, lum, x, y, 0.55));
          }
        }
      }

      // Tiny rising pulp bubbles inside juice
      const bubs = [[26, 39, 0], [31, 35, 16], [37, 41, 28], [41, 33, 8], [28, 30, 36]];
      for (const b of bubs) {
        const bt = (f + b[2]) % P;
        const by = b[1] - Math.floor(bt / 6);
        const bx = b[0] + Math.round(Math.sin(bt / P * Math.PI * 2) * 0.8);
        if (by > 25 && by < 46) {
          px(bx, by, JU[5]);
          if (bt < 26) px(bx + 1, by + 1, JU[1]);
        }
      }

      // Crisp thick glass wall rim & vertical highlight streaks
      for (let y = 20; y <= 49; y++) {
        const hw = glassHalfW(y);
        const lx = Math.round(33 - hw + 1.2);
        const rx = Math.round(33 + hw - 1.2);
        px(lx, y, y < 38 ? GL[4] : GL[3]);
        if (y >= 24 && y <= 41) px(lx + 2, y, W);
        px(rx, y, GL[1]);
        if (y >= 26 && y <= 38) px(rx - 2, y, GL[3]);
      }
      // Curved bottom shine of bowl
      for (let x = 25; x <= 41; x++) {
        const u = (x - 33) / 8;
        const by = Math.round(48 + (1 - u * u) * 2.2);
        px(x, by, Math.abs(u) < 0.65 ? GL[3] : GL[1]);
      }
      // Outer glass rim lip
      for (let x = 20; x <= 46; x++) {
        const u = (x - 33) / 13.5;
        const yFront = Math.round(21.4 + Math.sqrt(Math.max(0, 1 - u * u)) * 1.4);
        px(x, yFront, Math.abs(u) < 0.5 ? W : GL[2]);
      }
      // Sliding cold condensation droplet
      const dropY = 27 + Math.floor((f % 48) / 3);
      if (dropY < 42) {
        px(44, dropY, GL[4]);
        px(44, dropY + 1, GL[2]);
      }
    }, K, 1);

    // Mandarin orange slice perched on the right rim
    part(() => {
      const cx = 46, cy = 20;
      const tilt = Math.round(sw * 0.4);
      // Rind semicircle facing up-right
      ell(cx, cy + tilt, 9.2, 8.2, (x, y) => {
        const dx = x - cx, dy = y - (cy + tilt);
        if (dx * -0.55 + dy * 0.85 > 2.2) return 0;
        const d = Math.sqrt(dx * dx / 84 + dy * dy / 67);
        if (d > 0.83) return pick(OR_R, 0.72 - dx * 0.04, x, y, 0.25);
        if (d > 0.72) return pick(OR_P, 0.75 - dy * 0.03, x, y, 0.2);
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 3.5)) < 0.14;
        if (d < 0.18 || spoke) return OR_P[2];
        return pick(OR, 0.78 - d * 0.42 - dy * 0.03, x, y, 0.45);
      });
      // Wet specular pixel on orange wedge
      px(cx - 2, cy - 3 + tilt, W);
      px(cx - 1, cy - 4 + tilt, OR[4]);
    }, K, 1);

    // Glossy maraschino cherry perched on left rim
    part(() => {
      const cx = 23, cy = 19;
      // Curved green cherry stem (slightly more compact for ideal margin)
      for (let i = 0; i <= 11; i++) {
        const t = i / 11;
        const sx = cx + 1 - Math.sin(t * 2.1) * 2.8 - t * 1.4 + sw * 0.7 * t;
        const sy = cy - 4 - t * 8.2;
        px(sx, sy, i % 3 === 0 ? ST_G[2] : ST_G[1]);
        px(sx + 1, sy, ST_G[0]);
      }
      // Small glossy cherry body
      ell(cx, cy, 5.4, 5.1, (x, y) => {
        const u = (x - cx) / 5.4, v = (y - cy) / 5.1;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.2 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        return pick(CH, l, x, y, 0.4);
      });
      // Glossy traveling cherry highlight
      const gx = cx - 2 + Math.round(Math.sin(ph) * 0.6);
      px(gx, cy - 2, W); px(gx + 1, cy - 2, CH[5]); px(gx, cy - 1, CH[5]);
      px(cx + 2, cy + 2, CH[3]);
    }, K, 1);

    // Extra glass rim lip highlight pixel line on top of orange/cherry base
    const st = (f + 6) % P;
    if (st < 10) star(21, 16, [0, 1, 2, 2, 3, 2, 2, 1, 0, 0][st], SPARK);
    const st2 = (f + 30) % P;
    if (st2 < 10) star(52, 14, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][st2], SPARK);
    const st3 = (f + 18) % P;
    if (st3 < 8) star(24, 34, [0, 1, 2, 2, 1, 1, 0, 0][st3], W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_mixed_juice_16bit;
},
function(){
const drink_melon_juice_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#1b1a2e");
  const W = rgb("#ffffff");
  const GL = [rgb("#4e6d8a"), rgb("#7ca2bf"), rgb("#b5d6eb"), rgb("#e1f2fc"), rgb("#ffffff")];
  const MJ = [rgb("#0a4730"), rgb("#127347"), rgb("#1ea65c"), rgb("#4fd172"), rgb("#8af08e"), rgb("#caffbe")];
  const ICE = [rgb("#5ba89e"), rgb("#91dbcb"), rgb("#c8f5ea"), rgb("#ecfffb"), rgb("#ffffff")];
  const MR = [rgb("#1c4a2b"), rgb("#2e733b"), rgb("#4d9c4b")];
  const MNET = rgb("#b8d99a");
  const MP = [rgb("#98db72"), rgb("#cbf0a1"), rgb("#edffd6")];
  const MF = [rgb("#1f8040"), rgb("#3ab852"), rgb("#75e36b"), rgb("#b5ff94")];
  const STR = [rgb("#0e4a2b"), rgb("#1b8244"), rgb("#35ba5a"), rgb("#80ed88")];
  const SPARK = rgb("#d9ffad");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawIceCube(cx, cy, s, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [[-s, -s], [s, -s], [s, s], [-s, s]].map(p => [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]);
    part(() => {
      poly(pts, (x, y) => {
        const lx = (x - cx) * ca + (y - cy) * sa;
        const ly = -(x - cx) * sa + (y - cy) * ca;
        const lum = 0.55 - lx / (s * 2.2) - ly / (s * 2.0);
        if (Math.abs(lx - (-s + 1.5)) < 1.1 || Math.abs(ly - (-s + 1.5)) < 1.1) return ICE[4];
        if (lx > s - 2 || ly > s - 2) return ICE[0];
        return pick(ICE, lum, x, y, 0.35);
      });
    }, rgb("#155e4d"), 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);

    // Green bent straw sticking out upper-left
    part(() => {
      const sway = sw * 0.7;
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        let x, y;
        if (i < 16) {
          const u = i / 16;
          x = 29 - u * 5 + sway * 0.3;
          y = 26 - u * 16;
        } else {
          const u = (i - 16) / 10;
          x = 24 - u * 9 + sway * (0.4 + u * 0.8);
          y = 10 - u * 2.2;
        }
        px(x - 1, y, STR[0]);
        px(x, y, i % 4 === 0 ? STR[3] : STR[2]);
        px(x + 1, y, STR[1]);
        px(x + 2, y, STR[0]);
      }
      // Subtle bend ridges
      for (let k = -1; k <= 1; k++) px(23 + k, 10, STR[0]);
      for (let k = -1; k <= 1; k++) px(23 + k, 12, STR[0]);
    }, K, 1);

    // Tall curved retro tumbler glass
    part(() => {
      for (let y = 18; y <= 60; y++) {
        const t = (y - 18) / 42;
        const hw = 15.2 - t * 2.8 + Math.sin(t * Math.PI) * 0.8;
        for (let x = Math.round(31 - hw); x <= Math.round(31 + hw); x++) {
          const u = (x - 31) / hw;
          const lum = 0.54 - u * 0.28;
          px(x, y, pick(GL, lum, x, y, 0.3));
        }
      }
      // Thick crystal glass bottom
      for (let y = 55; y <= 60; y++) {
        const t = (y - 18) / 42;
        const hw = 15.2 - t * 2.8 + Math.sin(t * Math.PI) * 0.8;
        for (let x = Math.round(31 - hw); x <= Math.round(31 + hw); x++) {
          const u = (x - 31) / hw;
          const isMid = y === 57 && Math.abs(u) < 0.72;
          px(x, y, isMid ? GL[4] : pick(GL, 0.32 + (1 - Math.abs(u)) * 0.36 - (y - 55) * 0.05, x, y, 0.3));
        }
      }
      // Rounded bottom ellipse edge
      ell(31, 60, 12.2, 2.2, (x, y) => {
        const u = (x - 31) / 12.2;
        return pick(GL, 0.22 + (1 - Math.abs(u)) * 0.25, x, y, 0.3);
      });
      // Glass inner opening ellipse
      ell(31, 18.5, 14.5, 3.0, (x, y) => {
        const u = (x - 31) / 14.5;
        return pick(GL, 0.4 + (y > 18.5 ? 0.32 : -0.05) - u * 0.14, x, y, 0.3);
      });

      // Emerald green melon juice body
      for (let y = 21; y <= 54; y++) {
        const t = (y - 18) / 42;
        const hw = 15.2 - t * 2.8 + Math.sin(t * Math.PI) * 0.8 - 2.0;
        for (let x = Math.round(31 - hw); x <= Math.round(31 + hw); x++) {
          const u = (x - 31) / hw;
          const waveY = 23.0 + Math.sin(u * 3.1 + ph) * 1.1;
          if (y < waveY) continue;
          const depth = (y - waveY) / 31;
          let lum = 0.84 - depth * 0.46 - u * 0.16 - u * u * 0.24;
          if (u < -0.55 && u > -0.82 && depth > 0.1 && depth < 0.85) lum += 0.22;
          px(x, y, pick(MJ, lum, x, y, 0.65));
        }
      }

      // Frothy bright emerald top surface
      for (let y = 20; y <= 26; y++) {
        const t = (y - 18) / 42;
        const hw = 15.2 - t * 2.8 + Math.sin(t * Math.PI) * 0.8 - 2.0;
        for (let x = Math.round(31 - hw); x <= Math.round(31 + hw); x++) {
          const u = (x - 31) / hw;
          const waveY = 23.0 + Math.sin(u * 3.1 + ph) * 1.1;
          if (y >= 20.5 + u * u * 1.2 && y <= waveY + 1.0) {
            px(x, y, pick(MJ, 0.82 + (1 - Math.abs(u)) * 0.18, x, y, 0.45));
          }
        }
      }

      // Rising fresh sparkling bubbles
      const bs = [[23, 50, 0], [28, 48, 12], [35, 51, 24], [39, 46, 34], [32, 44, 42]];
      for (const b of bs) {
        const bt = (f + b[2]) % P;
        const by = b[1] - Math.floor(bt / 3);
        const bx = b[0] + Math.round(Math.sin(bt * 0.35));
        if (by > 25 && by < 53) {
          px(bx, by, W);
          if (bt < 30) px(bx + 1, by + 1, MJ[5]);
        }
      }
    }, K, 1);

    // Floating ice cubes (drawn cleanly as separate non-nested layers!)
    drawIceCube(25, 29 + Math.round(Math.sin(ph) * 1.1), 4.4, -0.22 + Math.sin(ph) * 0.08);
    drawIceCube(36, 33 + Math.round(Math.cos(ph) * 1.0), 4.0, 0.28 + Math.cos(ph) * 0.08);
    drawIceCube(29, 40 + Math.round(Math.sin(ph + 1.7) * 0.8), 3.4, 0.12 + Math.sin(ph + 1.2) * 0.06);

    // Front vertical crisp glass reflections & glistening condensation droplets
    cur = main;
    for (let y = 21; y <= 55; y++) {
      const t = (y - 18) / 42;
      const hw = 15.2 - t * 2.8 + Math.sin(t * Math.PI) * 0.8;
      const lx = Math.round(31 - hw + 1.1);
      const rx = Math.round(31 + hw - 1.1);
      px(lx, y, y < 44 ? GL[4] : GL[3]);
      if (y >= 24 && y <= 50) px(lx + 2, y, W);
      px(rx, y, GL[1]);
      if (y >= 27 && y <= 46) px(rx - 2, y, GL[3]);
    }
    const d1 = 29 + Math.floor((f % 48) / 4);
    px(18, d1, W); px(18, d1 + 1, GL[2]); px(19, d1, GL[3]);
    const d2 = 34 + Math.floor(((f + 22) % 48) / 4);
    px(41, d2, W); px(41, d2 + 1, GL[2]);

    // Classic crescent melon wedge perched on right rim
    part(() => {
      const cx = 44, cy = 22;
      const tilt = Math.round(Math.sin(ph) * 0.4);
      ell(cx, cy + tilt, 13.0, 12.0, (x, y) => {
        const dx = x - cx, dy = y - (cy + tilt);
        // Cut slice diagonally to form wedge
        if (dx * -0.82 + dy * -0.58 > 1.8) return 0;
        const d = Math.sqrt(dx * dx / 169 + dy * dy / 144);
        if (d > 0.82) {
          const net = ((x + y) % 4 === 0) || ((x - y + 40) % 5 === 0);
          return net ? MNET : pick(MR, 0.55 - dy * 0.04, x, y, 0.25);
        }
        if (d > 0.68) return pick(MP, 0.72 - dy * 0.04, x, y, 0.2);
        return pick(MF, 0.85 - d * 0.42 - dy * 0.025, x, y, 0.45);
      });
      // Highlight juicy ridge along cut edge
      for (let i = -7; i <= 7; i++) {
        px(cx - 2 - i * 0.55, cy + tilt + i * 0.82, MF[3]);
      }
      px(cx + 2, cy - 3 + tilt, W);
    }, K, 1);

    // Sparkles dancing around melon & cold glass
    const s1 = (f + 4) % P;
    if (s1 < 10) star(52, 13, [0, 1, 2, 2, 3, 2, 2, 1, 0, 0][s1], SPARK);
    const s2 = (f + 22) % P;
    if (s2 < 10) star(14, 24, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][s2], W);
    const s3 = (f + 36) % P;
    if (s3 < 9) star(48, 39, [0, 1, 2, 2, 1, 1, 0, 0, 0][s3], SPARK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_melon_juice_16bit;
},
function(){
const drink_kiwi_smoothie_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#211a26");
  const W = rgb("#ffffff");
  const GL = [rgb("#5c758c"), rgb("#8aa9bf"), rgb("#c2dceb"), rgb("#e8f6ff"), rgb("#ffffff")];
  const SM = [rgb("#234f17"), rgb("#3a781d"), rgb("#5ba826"), rgb("#88d43c"), rgb("#b8ed66"), rgb("#e0ff9e")];
  const SK = [rgb("#452c1b"), rgb("#6e482c"), rgb("#966941")];
  const KR = [rgb("#488a1e"), rgb("#72bd2b"), rgb("#a9e64c"), rgb("#d7ff8a")];
  const KC = [rgb("#cad9a7"), rgb("#ebfae1"), rgb("#ffffff")];
  const SD = rgb("#1f161c");
  const STR = [rgb("#184d37"), rgb("#298a5b"), rgb("#54cf86")];
  const STR_W = [rgb("#bcc7c4"), rgb("#e4ebe8"), rgb("#ffffff")];
  const DROP = [rgb("#6ea4bf"), rgb("#b0dcf0"), rgb("#ffffff")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function kiwiWheel(cx, cy, rx, ry, skin) {
    ell(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = Math.sqrt(u * u + v * v);
      if (skin && d > 0.85) return pick(SK, 0.55 - v * 0.35 - u * 0.2, x, y, 0.35);
      const sd = skin ? d / 0.85 : d;
      if (sd < 0.27) return pick(KC, 0.72 - v * 0.3, x, y, 0.2);
      const ang = Math.atan2(v, u);
      const ray = Math.abs(Math.sin(ang * 6)) < 0.22;
      if (sd < 0.55 && ray) return pick(KC, 0.55 - sd * 0.4, x, y, 0.15);
      return pick(KR, 0.78 - sd * 0.45 - v * 0.18, x, y, 0.4);
    });
    // Ring of distinct black kiwi seeds
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + 0.2;
      const sx = Math.round(cx + Math.cos(a) * rx * 0.48);
      const sy = Math.round(cy + Math.sin(a) * ry * 0.48);
      px(sx, sy, SD);
    }
    px(Math.round(cx - rx * 0.2), Math.round(cy - ry * 0.2), W);
  }

  function glassW(y) {
    if (y < 24) return 15.2 + (y - 20) * 0.35;
    if (y < 46) return 16.6 + Math.sin((y - 24) / 22 * Math.PI) * 1.4;
    return 16.6 - Math.pow((y - 46) / 14, 1.5) * 4.8;
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);

    // Striped tilted cafe straw
    part(() => {
      const wiggle = sw * 1.2;
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = 35 + t * 10 + wiggle * t;
        const y = 24 - t * 17;
        const isG = ((i + 1) % 5) < 3;
        const ramp = isG ? STR : STR_W;
        px(x - 1, y, ramp[0]);
        px(x, y, ramp[1]);
        px(x + 1, y, ramp[2]);
        px(x + 2, y, ramp[0]);
      }
      ell(45 + wiggle, 7, 2.2, 1.2, STR[0]);
    }, K, 1);

    // Cute bulbous cafe smoothie glass
    part(() => {
      for (let y = 21; y <= 60; y++) {
        const hw = glassW(y);
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          px(x, y, pick(GL, 0.56 - u * 0.26, x, y, 0.3));
        }
      }
      // Thick crystal base
      for (let y = 55; y <= 60; y++) {
        const hw = glassW(y);
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          px(x, y, y === 57 && Math.abs(u) < 0.7 ? GL[4] : pick(GL, 0.35 + (1 - Math.abs(u)) * 0.3, x, y, 0.3));
        }
      }
      ell(33, 60, 11.8, 2.4, (x, y) => pick(GL, 0.25 + (1 - Math.abs(x - 33) / 12) * 0.22, x, y, 0.3));

      // Vivid kiwi smoothie interior
      for (let y = 20; y <= 54; y++) {
        const hw = glassW(y) - 1.9;
        for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
          const u = (x - 33) / hw;
          const depth = (y - 20) / 34;
          let lum = 0.85 - depth * 0.48 - u * 0.14 - u * u * 0.24;
          if (u < -0.5 && u > -0.78 && depth > 0.15 && depth < 0.85) lum += 0.22;
          px(x, y, pick(SM, lum, x, y, 0.7));
        }
      }

      // Frothy domed smoothie top
      ell(33, 21.5, 13.8, 4.4, (x, y) => {
        const u = (x - 33) / 13.8, v = (y - 21.5) / 4.4;
        return pick(SM, 0.86 - u * 0.22 - v * 0.28, x, y, 0.55);
      });
      // Creamy swirled highlights on top
      for (let x = 23; x <= 41; x++) {
        const u = (x - 33) / 10;
        px(x, 20 + Math.round(u * u * 1.8), SM[5]);
      }

      // Signature kiwi slice pressed inside left glass wall
      kiwiWheel(26, 38, 7.6, 8.8, false);
      // Secondary peeking kiwi slice on lower right
      kiwiWheel(42, 47, 5.2, 6.2, false);

      // Scattered crisp black kiwi seeds inside smoothie
      const seeds = [
        [24, 27], [31, 25], [38, 28], [43, 31], [36, 35], [34, 43],
        [29, 49], [37, 52], [23, 47], [40, 23], [27, 22], [35, 21]
      ];
      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        px(s[0], s[1], SD);
        if (i % 3 === 0) px(s[0] + 1, s[1], SM[1]);
      }

      // Vertical glossy glass highlight bands
      for (let y = 23; y <= 55; y++) {
        const hw = glassW(y);
        const lx = Math.round(33 - hw + 1.1);
        const rx = Math.round(33 + hw - 1.1);
        px(lx, y, GL[4]);
        if (y >= 26 && y <= 50 && y !== 37 && y !== 38) px(lx + 2, y, W);
        px(rx, y, GL[1]);
      }
      // Subtle rim band highlight
      for (let x = 20; x <= 46; x++) {
        const u = (x - 33) / 13.5;
        px(x, Math.round(23.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.0), Math.abs(u) < 0.55 ? W : GL[3]);
      }

      // Sparkling outer cold water droplets sliding slowly
      const dropPositions = [[21, 30, 0], [45, 36, 18], [43, 27, 34]];
      for (const d of dropPositions) {
        const dt = (f + d[2]) % P;
        const dy = d[1] + Math.floor(dt / 8);
        const dx = d[0];
        if (dy < 52) {
          px(dx, dy, DROP[2]);
          px(dx, dy + 1, DROP[1]);
          px(dx + 1, dy + 1, DROP[0]);
        }
      }
    }, K, 1);

    // Fresh fuzzy kiwi slice perched on left rim
    part(() => {
      kiwiWheel(20, 21 + Math.round(sw * 0.35), 9.2, 8.8, true);
    }, K, 1);

    // Tiny cold mint-white sparkles
    const s1 = (f + 8) % P;
    if (s1 < 10) star(12, 13, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][s1], rgb("#dbffb5"));
    const s2 = (f + 28) % P;
    if (s2 < 10) star(52, 28, [0, 1, 2, 2, 3, 2, 1, 0, 0, 0][s2], W);
    const s3 = (f + 40) % P;
    if (s3 < 8) star(49, 44, [0, 1, 2, 1, 1, 0, 0, 0][s3], rgb("#dbffb5"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_kiwi_smoothie_16bit;
},
function(){
const drink_hot_lemon_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = [];
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#2b1c26");
  const W = rgb("#ffffff");
  const GL = [rgb("#6e7e99"), rgb("#9fb0c9"), rgb("#d1dfed"), rgb("#f0f6fc"), rgb("#ffffff")];
  const HL = [rgb("#9c5212"), rgb("#c97518"), rgb("#eb9f26"), rgb("#ffc945"), rgb("#ffe57d"), rgb("#fff7bd")];
  const LR = [rgb("#9c700d"), rgb("#cc9c18"), rgb("#f2cc2e"), rgb("#fff075")];
  const LP = [rgb("#d4caa8"), rgb("#f2ebd5"), rgb("#fffdf2")];
  const LF = [rgb("#c99d1c"), rgb("#f2ca38"), rgb("#ffe666"), rgb("#fff6ab")];
  const MIST_C = rgb("#f7f9ff");
  const MIST_O = rgb("#8d99b8");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function addSteam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const phase = (k - Math.floor(f / 2) + seed * 7 + 96) % 16;
      if (phase >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed) * 2.1);
      const sy = Math.round(y - k);
      if (sy < 3 || sy > N - 4) continue;
      mist.push([sx, sy]);
      if (k < h - 3) mist.push([sx + 1, sy]);
    }
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;

    // Thick clear glass C-handle on the right
    part(() => {
      for (let a = -1.35; a <= 1.35; a += 0.04) {
        const hx = 43 + Math.cos(a) * 11.2;
        const hy = 43 + Math.sin(a) * 9.8;
        ell(hx, hy, 2.5, 2.5, (x, y) => {
          const d = Math.hypot(x - hx, y - hy);
          if (d < 1.2) return a < -0.15 ? GL[4] : GL[2];
          return pick(GL, 0.45 - Math.sin(a) * 0.25, x, y, 0.25);
        });
      }
    }, K, 1);

    // Clear heat-resistant rounded glass mug body
    part(() => {
      for (let y = 26; y <= 60; y++) {
        const t = (y - 26) / 34;
        const hw = 16.5 - Math.pow(Math.max(0, t - 0.65) / 0.35, 2) * 3.8 + Math.sin(t * Math.PI) * 1.2;
        for (let x = Math.round(29 - hw); x <= Math.round(29 + hw); x++) {
          const u = (x - 29) / hw;
          px(x, y, pick(GL, 0.56 - u * 0.26, x, y, 0.3));
        }
      }
      // Thick crystal glass floor
      for (let y = 55; y <= 60; y++) {
        const t = (y - 26) / 34;
        const hw = 16.5 - Math.pow(Math.max(0, t - 0.65) / 0.35, 2) * 3.8 + Math.sin(t * Math.PI) * 1.2;
        for (let x = Math.round(29 - hw); x <= Math.round(29 + hw); x++) {
          const u = (x - 29) / hw;
          px(x, y, y === 57 && Math.abs(u) < 0.7 ? GL[4] : pick(GL, 0.38 + (1 - Math.abs(u)) * 0.28, x, y, 0.3));
        }
      }
      ell(29, 60, 12.6, 2.3, (x, y) => pick(GL, 0.25 + (1 - Math.abs(x - 29) / 13) * 0.22, x, y, 0.3));

      // Pale warm honey-gold hot lemon tea
      for (let y = 28; y <= 55; y++) {
        const t = (y - 26) / 34;
        const hw = 16.5 - Math.pow(Math.max(0, t - 0.65) / 0.35, 2) * 3.8 + Math.sin(t * Math.PI) * 1.2 - 2.0;
        for (let x = Math.round(29 - hw); x <= Math.round(29 + hw); x++) {
          const u = (x - 29) / hw;
          const surf = 30.8 + Math.sin(u * 2.8 + ph) * 1.0;
          if (y < surf) continue;
          const depth = (y - surf) / 24;
          // Rich honey amber pooling gently toward bottom
          let lum = 0.88 - depth * 0.56 - u * 0.14 - u * u * 0.18;
          if (u < -0.45 && u > -0.78 && depth > 0.1 && depth < 0.75) lum += 0.22;
          px(x, y, pick(HL, lum, x, y, 0.6));
        }
      }

      // Warm golden upper surface meniscus
      ell(29, 30.5, 14.2, 4.1, (x, y) => {
        const u = (x - 29) / 14.2, v = (y - 30.5) / 4.1;
        return pick(HL, 0.9 - u * 0.16 - v * 0.18 + Math.sin(u * 3 + ph) * 0.08, x, y, 0.4);
      });

      // Submerged lemon slice glimmer deeper inside mug
      ell(33, 45 + bob * 0.5, 9.0, 4.6, (x, y) => {
        const u = (x - 33) / 9.0, v = (y - (45 + bob * 0.5)) / 4.6;
        const d = Math.sqrt(u * u + v * v);
        if (d > 0.82) return HL[2];
        if (d > 0.66) return HL[5];
        return pick(HL, 0.76 - d * 0.22, x, y, 0.35);
      });

      // Tiny honey-bubble glint drifting at meniscus
      const bx = 37 + Math.round(Math.sin(ph) * 1.2);
      px(bx, 31, W); px(bx + 1, 31, HL[5]);
      px(19, 32, W);

      // Subtle amber rim glow reflected along lower curve
      for (let x = 20; x <= 38; x++) {
        px(x, 54, Math.abs(x - 29) < 6 ? HL[4] : HL[2]);
      }
    }, K, 1);

    // Floating hero lemon wheel bobbing cleanly on top surface (non-nested!)
    const ly = 31.2 + bob;
    part(() => {
      ell(28, ly, 10.6, 5.2, (x, y) => {
        const u = (x - 28) / 10.6, v = (y - ly) / 5.2;
        const d = Math.sqrt(u * u + v * v);
        if (d > 0.8) return pick(LR, 0.72 - v * 0.35 - u * 0.15, x, y, 0.2);
        if (d > 0.64) return pick(LP, 0.75 - v * 0.2, x, y, 0.2);
        if (d < 0.17) return LP[2];
        const ang = Math.atan2(v, u);
        if (Math.abs(Math.sin(ang * 4)) < 0.14) return LP[1];
        return pick(LF, 0.85 - d * 0.32 - v * 0.2, x, y, 0.35);
      });
      px(24, Math.round(ly - 1), W);
      px(25, Math.round(ly - 1), LF[3]);
    }, rgb("#8c620a"), 1);

    // Glass outer highlights & crisp lip over top
    cur = main;
    ell(29, 27, 15.8, 3.6, (x, y) => {
      const u = (x - 29) / 15.8, v = (y - 27) / 3.6;
      const d = Math.sqrt(u * u + v * v);
      if (d < 0.88) return 0;
      return v > 0 ? GL[4] : GL[2];
    });
    for (let y = 30; y <= 55; y++) {
      const t = (y - 26) / 34;
      const hw = 16.5 - Math.pow(Math.max(0, t - 0.65) / 0.35, 2) * 3.8 + Math.sin(t * Math.PI) * 1.2;
      const lx = Math.round(29 - hw + 1.2);
      const rx = Math.round(29 + hw - 1.2);
      px(lx, y, GL[4]);
      if (y >= 34 && y <= 50) px(lx + 2, y, W);
      px(rx, y, GL[1]);
      if (y >= 36 && y <= 49) px(rx - 2, y, GL[3]);
    }

    // Rising gentle steam wisps
    addSteam(21, 24, 16, f, 0);
    addSteam(30, 23, 19, f, 1);
    addSteam(38, 25, 14, f, 2);

    // Outline and paint opaque steam pixels
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const sx = m[0] + dx, sy = m[1] + dy;
        if (sx >= 2 && sy >= 2 && sx <= N - 3 && sy <= N - 3) {
          const i = sy * N + sx;
          if (!main[i]) main[i] = MIST_O;
        }
      }
    }
    for (const m of mist) {
      if (m[0] >= 2 && m[1] >= 2 && m[0] <= N - 3 && m[1] <= N - 3) {
        main[m[1] * N + m[0]] = MIST_C;
      }
    }

    // Occasional warm steam sparkle
    const st = (f + 14) % P;
    if (st < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][st];
      if (r > 0) {
        px(13, 21, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? rgb("#ffe88a") : W;
          px(13 - k, 21, c); px(13 + k, 21, c); px(13, 21 - k, c); px(13, 21 + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    temp.fill(0);
    cur = main;
    mist.length = 0;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hot_lemon_16bit;
},
function(){
const drink_double_espresso_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = [];
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#261823");
  const W = rgb("#ffffff");
  const PO = [rgb("#6e738c"), rgb("#9ca3bd"), rgb("#cfd5e8"), rgb("#ebeff7"), rgb("#f8faff"), rgb("#ffffff")];
  const GOLD = [rgb("#8a5d1c"), rgb("#c79332"), rgb("#f0c85b"), rgb("#fff0a8")];
  const CF = [rgb("#1f0c0a"), rgb("#3b1712"), rgb("#5c2619")];
  const CR = [rgb("#6b3114"), rgb("#994d1e"), rgb("#c7702e"), rgb("#e89a4a"), rgb("#ffc473")];
  const SIL = [rgb("#5d687d"), rgb("#909cb3"), rgb("#c6d2e3"), rgb("#f2f7ff")];
  const MIST_C = rgb("#f5f0e8");
  const MIST_O = rgb("#8f828a");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (!r || r <= 0.6) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function addSteam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const phase = (k - Math.floor(f / 2) + seed * 6 + 96) % 15;
      if (phase >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 2.4);
      const sy = Math.round(y - k);
      if (sy < 4 || sy > N - 4) continue;
      mist.push([sx, sy]);
      if (k < h - 4) mist.push([sx + 1, sy]);
    }
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const glint = (f % P) / P;

    // White porcelain saucer with classic rim
    part(() => {
      // Saucer underside
      ell(33, 52.5, 25.5, 8.2, (x, y) => {
        const u = (x - 33) / 25.5;
        return pick(PO, 0.25 - u * 0.12 + (1 - Math.abs(u)) * 0.2, x, y, 0.35);
      });
      // Saucer top concave dish
      ell(33, 50.5, 24.5, 7.6, (x, y) => {
        const u = (x - 33) / 24.5, v = (y - 50.5) / 7.6;
        const d = Math.sqrt(u * u + v * v);
        if (d > 0.88) return pick(GOLD, 0.65 - u * 0.3 - v * 0.2, x, y, 0.2);
        if (d < 0.56) return pick(PO, 0.42 - u * 0.18, x, y, 0.3);
        return pick(PO, 0.86 - u * 0.25 - v * 0.15, x, y, 0.35);
      });
      // Soft porcelain cast shadow beneath demitasse cup
      ell(31, 51, 13.5, 4.2, PO[0]);
      // Front saucer rim highlight
      for (let x = 18; x <= 44; x++) {
        const u = (x - 33) / 24.5;
        const y = Math.round(50.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 7.1);
        px(x, y, Math.abs(u) < 0.4 ? W : PO[4]);
      }
    }, K, 1);

    // Dainty miniature silver espresso spoon resting on saucer right
    part(() => {
      // Spoon handle extending lower-left -> lower-right
      seg(41, 51, 55, 46, (x, y) => {
        return pick(SIL, 0.62 - (y - 46) * 0.05, x, y, 0.2);
      }, 1.1);
      // Spoon tip highlight & tiny bowl
      ell(41, 51.5, 3.6, 1.9, (x, y) => {
        const u = (x - 41) / 3.6;
        return pick(SIL, 0.72 - u * 0.35, x, y, 0.25);
      });
      px(52, 46, W);
      px(40, 51, W);
    }, K, 1);

    // Small delicate white demitasse ear handle
    part(() => {
      for (let a = -1.35; a <= 1.35; a += 0.05) {
        const hx = 43 + Math.cos(a) * 8.4;
        const hy = 38.5 + Math.sin(a) * 6.8;
        ell(hx, hy, 2.3, 2.3, (x, y) => {
          return pick(PO, 0.58 - Math.sin(a) * 0.32 - Math.cos(a) * 0.1, x, y, 0.25);
        });
      }
      // Subtle gold accent line along outer handle curve
      for (let a = -0.8; a <= 0.5; a += 0.12) {
        px(43 + Math.cos(a) * 10.2, 38.5 + Math.sin(a) * 8.4, GOLD[2]);
      }
    }, K, 1);

    // Classic stout white demitasse cup
    part(() => {
      for (let y = 28; y <= 52; y++) {
        const t = (y - 28) / 24;
        const hw = 16.5 - Math.pow(t, 1.45) * 6.2;
        for (let x = Math.round(31 - hw); x <= Math.round(31 + hw); x++) {
          const u = (x - 31) / hw;
          let lum = 0.72 - u * 0.44 - t * 0.16;
          if (u < -0.4 && u > -0.75 && t < 0.75) lum += 0.28;
          px(x, y, pick(PO, lum, x, y, 0.55));
        }
      }
      // Curved cup base foot ring
      ell(31, 51.8, 10.5, 2.5, (x, y) => {
        const u = (x - 31) / 10.5;
        return pick(GOLD, 0.55 - u * 0.32, x, y, 0.25);
      });
      // Porcelain golden rim stripe
      for (let x = 15; x <= 47; x++) {
        const u = (x - 31) / 16.5;
        const yr = Math.round(28 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
        px(x, yr + 2, pick(GOLD, 0.75 - u * 0.35, x, yr + 2, 0.2));
        px(x, yr + 3, GOLD[0]);
      }
      // Crisp vertical specular reflection on porcelain
      for (let y = 34; y <= 47; y++) {
        px(21 + Math.round((y - 34) * 0.15), y, W);
        px(22 + Math.round((y - 34) * 0.15), y, PO[4]);
      }

      // Inner porcelain rim opening
      ell(31, 28.5, 16.2, 5.4, (x, y) => {
        const u = (x - 31) / 16.2, v = (y - 28.5) / 5.4;
        const d = Math.sqrt(u * u + v * v);
        if (d > 0.86) return v > 0 ? PO[5] : PO[2];
        return CF[0];
      });

      // Double espresso liquid & rich tiger-striped golden crema foam
      ell(31, 29.2, 13.8, 4.3, (x, y) => {
        const u = (x - 31) / 13.8, v = (y - 29.2) / 4.3;
        const d = Math.sqrt(u * u + v * v);
        const swirl = Math.sin(u * 4.2 + v * 3.0 + ph) * 0.5 + Math.cos(d * 6.5 - ph) * 0.5;
        // Deep espresso center showing subtly beneath thick crema ring
        if (d < 0.36 && swirl < 0.25) return pick(CF, 0.5 + swirl, x, y, 0.3);
        // Velvety golden crema rim & tiger striping
        const lum = 0.62 + (d > 0.7 ? 0.22 : 0) + swirl * 0.26 - u * 0.12 - v * 0.12;
        if (d < 0.82 && swirl < -0.55) return CF[2];
        return pick(CR, lum, x, y, 0.5);
      });
      // Creamy micro-bubble highlights on crema ring
      px(22, 29, CR[4]); px(23, 28, CR[4]); px(26, 27, CR[4]);
      px(36, 31, CR[3]); px(39, 29, CR[4]);
      // Subtle animated crema shimmer pixel
      const gx = 24 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 10);
      px(gx, 30, rgb("#ffe0a3"));
    }, K, 1);

    // Delicate curling espresso steam wisps
    addSteam(22, 24, 17, f, 0);
    addSteam(31, 23, 20, f, 1);
    addSteam(40, 24, 16, f, 2);

    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const sx = m[0] + dx, sy = m[1] + dy;
        if (sx >= 2 && sy >= 2 && sx <= N - 3 && sy <= N - 3) {
          const i = sy * N + sx;
          if (!main[i]) main[i] = MIST_O;
        }
      }
    }
    for (const m of mist) {
      if (m[0] >= 2 && m[1] >= 2 && m[0] <= N - 3 && m[1] <= N - 3) {
        main[m[1] * N + m[0]] = MIST_C;
      }
    }

    // Glint traveling on silver spoon handle
    if (glint > 0.2 && glint < 0.45) {
      const k = Math.sin((glint - 0.2) / 0.25 * Math.PI);
      if (k > 0.35) {
        px(50, 47, W); px(51, 47, W); px(49, 47, W);
        px(50, 46, W); px(50, 48, W);
        if (k > 0.75) { px(50, 45, rgb("#fff5bf")); px(50, 49, rgb("#fff5bf")); }
      }
    }
    // Glint on golden cup rim
    const st2 = (f + 26) % P;
    if (st2 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][st2];
      if (r > 0) {
        px(16, 31, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? rgb("#fff2a8") : W;
          px(16 - k, 31, c); px(16 + k, 31, c); px(16, 31 - k, c); px(16, 31 + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    mist.length = 0;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_double_espresso_16bit;
},
function(){
const ani_french_bulldog_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#211626");
  const W = rgb("#ffffff");
  const WH = [rgb("#9aa0b8"), rgb("#cbd0e0"), rgb("#eceff7"), rgb("#fffdf8"), rgb("#ffffff")];
  const BK = [rgb("#232233"), rgb("#35344a"), rgb("#4f4e6b"), rgb("#737191")];
  const PK = [rgb("#b85d72"), rgb("#e0899a"), rgb("#f7b7c2"), rgb("#ffd9e0")];
  const TG = [rgb("#a82c45"), rgb("#e04a68"), rgb("#ff7891"), rgb("#ffbcc8")];
  const EYE = rgb("#1a101d");
  const NOSE = [rgb("#1f1b2b"), rgb("#44425c"), rgb("#797899")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Energetic bouncy hop every half-cycle (compact vertical range for ideal 80-86% occ)
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.0);
    const by = 2 - hop;
    const squash = hop === 0 ? 1 : 0;
    const earTwitch = (f >= 10 && f <= 15) ? -0.18 * Math.sin((f - 10) / 5 * Math.PI) : 0;
    const earTwitchR = (f >= 32 && f <= 37) ? 0.16 * Math.sin((f - 32) / 5 * Math.PI) : 0;
    const blink = f === 22 || f === 23 || f === 45;
    const pant = Math.sin(ph * 4) * 0.7;

    // Tiny nub tail peeking at back left
    part(() => {
      ell(17, 50 + by, 4.2, 3.6, (x, y) => {
        const lum = 0.65 - (y - (47 + by)) * 0.08;
        return pick(BK, lum, x, y, 0.35);
      });
    }, K, 1);

    // Compact rounded rear haunch & hind foot
    part(() => {
      ell(23, 51 + by, 9.5, 8.8, (x, y) => {
        const u = (x - 23) / 9.5, v = (y - (51 + by)) / 8.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Pied black saddle patch on hip
        const isBlack = (x - 19) * (x - 19) + (y - (49 + by)) * (y - (49 + by)) < 48;
        return pick(isBlack ? BK : WH, l, x, y, 0.45);
      });
      // Cute hind paw
      ell(21, 59 + Math.min(0, by + 1), 5.6, 3.3, sphere(21, 59 + by, 5.6, 3.3, WH, 0.3));
      px(18, 60, K); px(21, 60, K);
    }, K, 1);

    // Compact chunky barrel torso with pied black-white coat
    part(() => {
      ell(33, 48 + by, 14.2 + squash * 0.5, 11.4 - squash * 0.3, (x, y) => {
        const u = (x - 33) / 14.2, v = (y - (48 + by)) / 11.4;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Black pied patch over upper back & flank
        const patch1 = (x - 24) * (x - 24) / 72 + (y - (44 + by)) * (y - (44 + by)) / 50 < 1;
        const patch2 = (x - 42) * (x - 42) / 36 + (y - (45 + by)) * (y - (45 + by)) / 42 < 1;
        return pick(patch1 || patch2 ? BK : WH, l, x, y, 0.45);
      });
      // Fluffy white chest ruff
      ell(35, 45 + by, 7.2, 6.2, sphere(35, 45 + by, 7.2, 6.2, WH, 0.35));
    }, K, 1);

    // Sturdy little front legs and paws
    part(() => {
      ell(30, 56 + by, 4.4, 5.8, sphere(30, 56 + by, 4.4, 5.8, WH, 0.35));
      ell(30, 60 + Math.min(0, by + 1), 5.0, 3.2, sphere(30, 60, 5.0, 3.2, WH, 0.3));
      px(28, 61, K); px(31, 61, K);
    }, K, 1);
    part(() => {
      ell(41, 56 + by, 4.4, 5.8, sphere(41, 56 + by, 4.4, 5.8, WH, 0.35));
      ell(41, 60 + Math.min(0, by + 1), 5.0, 3.2, sphere(41, 60, 5.0, 3.2, WH, 0.3));
      px(39, 61, K); px(42, 61, K);
    }, K, 1);

    // Huge iconic upright BAT EARS (left & right)
    part(() => {
      ell(22, 18 + by, 7.2, 9.2, (x, y) => {
        const dx = x - 22, dy = y - (18 + by);
        const l = 0.65 - dy * 0.03 - dx * 0.02;
        return pick(BK, l, x, y, 0.4);
      }, -0.32 + earTwitch);
      ell(23, 19 + by, 4.2, 6.2, (x, y) => {
        const dy = y - (19 + by);
        return pick(PK, 0.55 - dy * 0.045, x, y, 0.4);
      }, -0.32 + earTwitch);
    }, K, 1);

    part(() => {
      ell(45, 18 + by, 7.2, 9.2, (x, y) => {
        const dx = x - 45, dy = y - (18 + by);
        const l = 0.62 - dy * 0.03 - dx * 0.02;
        return pick(BK, l, x, y, 0.4);
      }, 0.32 + earTwitchR);
      ell(44, 19 + by, 4.2, 6.2, (x, y) => {
        const dy = y - (19 + by);
        return pick(PK, 0.55 - dy * 0.045, x, y, 0.4);
      }, 0.32 + earTwitchR);
    }, K, 1);

    // Broad blocky charming head with pied black patches around both eyes
    part(() => {
      ell(34, 30 + by, 15.6, 13.0, (x, y) => {
        const u = (x - 34) / 15.6, v = (y - (30 + by)) / 13.0;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Classic pied black patches around ears/eyes with white forehead blaze!
        const leftPatch = Math.pow((x - 24.5) / 8.8, 2) + Math.pow((y - (26.5 + by)) / 8.8, 2) < 1;
        const rightPatch = Math.pow((x - 43.8) / 8.4, 2) + Math.pow((y - (27 + by)) / 8.2, 2) < 1;
        // Crisp white stripe right down center of brow
        if (Math.abs(x - 34.5) < 3.4 && y < 30 + by) return pick(WH, l, x, y, 0.35);
        return pick(leftPatch || rightPatch ? BK : WH, l, x, y, 0.4);
      });
      // Cute plump white jowls/cheeks
      ell(26, 35 + by, 6.2, 5.2, sphere(26, 35 + by, 6.2, 5.2, WH, 0.3));
      ell(42, 35 + by, 6.0, 5.2, sphere(42, 35 + by, 6.0, 5.2, WH, 0.3));
      // Subtle forehead wrinkle crease
      px(32, 23 + by, WH[0]); px(33, 24 + by, WH[0]); px(34, 24 + by, WH[0]); px(35, 24 + by, WH[0]); px(36, 23 + by, WH[0]);
      px(33, 21 + by, WH[0]); px(34, 21 + by, WH[0]); px(35, 21 + by, WH[0]);

      // Rosy soft cheek tint
      ell(23, 34 + by, 2.2, 1.3, PK[2]);
      ell(45, 34 + by, 2.2, 1.3, PK[2]);

      // Big glossy expressive dark eyes
      if (blink) {
        for (let i = -2; i <= 2; i++) {
          px(26 + i, 28 + by, W);
          px(42 + i, 28 + by, W);
        }
      } else {
        ell(26.5, 28 + by, 3.0, 3.2, EYE);
        ell(42.5, 28 + by, 3.0, 3.2, EYE);
        px(25, 27 + by, W); px(26, 26 + by, W); px(28, 29 + by, BK[3]);
        px(41, 27 + by, W); px(42, 26 + by, W); px(44, 29 + by, BK[3]);
      }

      // Broad cute squished snout & glossy dark pug nose
      ell(34.5, 34.5 + by, 6.6, 4.4, sphere(34.5, 34.5 + by, 6.6, 4.4, WH, 0.3));
      ell(34.5, 32.5 + by, 3.6, 2.4, (x, y) => {
        const u = (x - 34.5) / 3.6, v = (y - (32.5 + by)) / 2.4;
        if (v > 0.25 && Math.abs(u) > 0.3 && Math.abs(u) < 0.72) return K;
        return pick(NOSE, 0.65 - v * 0.45 - u * 0.2, x, y, 0.2);
      });
      px(33, 31 + by, W);

      // Cute wide smile crease
      for (let x = 29; x <= 40; x++) {
        const u = (x - 34.5) / 5.5;
        px(x, Math.round(37 + by - u * u * 1.4), K);
      }
      px(34.5, 35 + by, K);
    }, K, 1);

    // Animated happy pink tongue (separate non-nested part!)
    const tLen = 3.5 + pant;
    part(() => {
      ell(35, 38.6 + by + tLen * 0.28, 3.0, tLen * 0.75, (x, y) => {
        const u = (x - 35) / 3.0, v = (y - (38.6 + by)) / (tLen * 0.8);
        if (Math.abs(u) < 0.18 && v < 0.4) return TG[0];
        return pick(TG, 0.7 - u * 0.2 - v * 0.25, x, y, 0.25);
      });
      px(34, 39 + by, TG[3]);
    }, K, 1);

    // Tiny energetic hop puff lines when airborne
    if (hop >= 2) {
      px(20, 62, WH[1]); px(21, 62, WH[2]);
      px(46, 62, WH[1]); px(47, 62, WH[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_french_bulldog_16bit;
},
function(){
const ani_pomeranian_fluff_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#2b1922");
  const W = rgb("#ffffff");
  const CR = [rgb("#9c6b49"), rgb("#c99567"), rgb("#e8c394"), rgb("#f7e2be"), rgb("#fff5e0"), rgb("#fffcf2")];
  const EAR_P = [rgb("#b86b72"), rgb("#e3989c"), rgb("#f7c3c6")];
  const EYE = rgb("#1f111a");
  const PK = [rgb("#b33951"), rgb("#ed6880"), rgb("#ffa6b5")];
  const BLUSH = rgb("#f5a9a9");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  // Fluffy cloud-puff shape made of overlapping lobes with fur-tuft radial modulation
  function puff(cx, cy, rx, ry, lobes, amp, phase, ramp) {
    const R = Math.max(rx, ry) + amp + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const mod = 1 + Math.abs(Math.sin(ang * lobes * 0.5 + phase)) * (amp / rx);
        const u = dx / (rx * mod), v = dy / (ry * mod);
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const tuft = Math.sin(ang * lobes + phase) * 0.06;
        const l = 0.24 + 0.78 * Math.max(0, -0.42 * u - 0.58 * v + 0.7 * z) + tuft;
        px(x, y, pick(ramp, l, x, y, 0.5));
      }
    }
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 2) * 1.3);
    const tailX = Math.round(Math.sin(ph * 2) * 4.5);
    const tailY = Math.round(Math.cos(ph * 2) * 2.0);
    const blink = f === 20 || f === 21 || f === 42;

    // Big extravagant fluffy plume tail waving vigorously behind back-left
    part(() => {
      const tx = 18 + tailX;
      const ty = 28 + bounce + tailY;
      puff(tx, ty, 10.2, 10.5, 9, 2.2, ph * 0.5, CR);
      puff(tx - 3, ty - 4, 5.2, 5.0, 5, 1.4, 0.3, CR);
      puff(tx + 4, ty + 5, 5.8, 5.5, 6, 1.2, 1.1, CR);
    }, K, 1);

    // Dainty tiny tucked cream paws peaking out below fluff
    part(() => {
      ell(27, 57, 4.2, 3.0, (x, y) => pick(CR, 0.65 - (y - 54) * 0.1, x, y, 0.3));
      px(26, 58, K); px(28, 58, K);
    }, K, 1);
    part(() => {
      ell(41, 57, 4.2, 3.0, (x, y) => pick(CR, 0.65 - (y - 54) * 0.1, x, y, 0.3));
      px(40, 58, K); px(42, 58, K);
    }, K, 1);
    part(() => {
      ell(20, 55, 3.6, 2.8, (x, y) => pick(CR, 0.52 - (y - 52) * 0.1, x, y, 0.3));
    }, K, 1);

    // Round cloud-puff fluffy body
    part(() => {
      puff(34, 44 + bounce, 16.5, 13.8, 12, 2.2, Math.sin(ph) * 0.12, CR);
      // Extra silky bright white-cream chest bib ruff
      puff(36, 42 + bounce, 10.5, 8.8, 7, 1.5, 0.4, CR.slice(2));
    }, K, 1);

    // Tiny perky triangular ears peeking out of crown fluff
    part(() => {
      for (let j = 0; j < 11; j++) {
        const hw = (j + 1) * 0.52;
        for (let i = -hw; i <= hw; i++) {
          const inner = j > 2 && Math.abs(i) < hw * 0.56;
          px(25 + i - j * 0.12, 11 + bounce + j, inner ? pick(EAR_P, 0.7 - j * 0.05, 25 + i, 11 + j, 0.3) : pick(CR, 0.55 - j * 0.03, 25 + i, 11 + j, 0.3));
        }
      }
    }, K, 1);

    part(() => {
      for (let j = 0; j < 11; j++) {
        const hw = (j + 1) * 0.52;
        for (let i = -hw; i <= hw; i++) {
          const inner = j > 2 && Math.abs(i) < hw * 0.56;
          px(45 + i + j * 0.12, 11 + bounce + j, inner ? pick(EAR_P, 0.7 - j * 0.05, 45 + i, 11 + j, 0.3) : pick(CR, 0.5 - j * 0.03, 45 + i, 11 + j, 0.3));
        }
      }
    }, K, 1);

    // Giant round marshmallow-fluff head
    part(() => {
      puff(36, 28 + bounce, 16.5, 13.8, 12, 2.0, -Math.sin(ph) * 0.08, CR);
      // Soft brighter face mask puff
      ell(37, 29 + bounce, 11.2, 8.8, (x, y) => {
        const u = (x - 37) / 11.2, v = (y - (29 + bounce)) / 8.8;
        return pick(CR, 0.78 - u * 0.14 - v * 0.18, x, y, 0.4);
      });
      // Cute fluffy brow tufts accent
      px(33, 18 + bounce, CR[5]); px(34, 17 + bounce, CR[5]); px(35, 18 + bounce, CR[5]);
      px(38, 18 + bounce, CR[5]); px(39, 17 + bounce, CR[5]);

      // Rosy little cheeks
      ell(27, 31 + bounce, 2.8, 1.6, BLUSH);
      ell(47, 31 + bounce, 2.8, 1.6, BLUSH);

      // Shiny black button eyes
      if (blink) {
        for (let i = -2; i <= 2; i++) {
          px(31 + i, 27 + bounce + (Math.abs(i) === 2 ? 1 : 0), K);
          px(43 + i, 27 + bounce + (Math.abs(i) === 2 ? 1 : 0), K);
        }
      } else {
        ell(30.5, 27 + bounce, 2.5, 2.7, EYE);
        ell(43.5, 27 + bounce, 2.5, 2.7, EYE);
        px(29, 26 + bounce, W); px(30, 26 + bounce, W);
        px(42, 26 + bounce, W); px(43, 26 + bounce, W);
      }

      // Adorable tiny glossy button nose & smiling V mouth with tiny pink tongue
      ell(37.5, 30.2 + bounce, 2.4, 1.7, EYE);
      px(36, 29 + bounce, W);
      // Happy Pom smile
      px(37.5, 32 + bounce, K);
      px(35, 33 + bounce, K); px(36, 33 + bounce, K); px(34, 32 + bounce, K);
      px(39, 33 + bounce, K); px(40, 33 + bounce, K); px(41, 32 + bounce, K);
      // Happy tiny pink tongue bobbing gently
      const tx = 37.5, ty = 34.4 + bounce + (Math.sin(ph * 4) > 0 ? 0.5 : 0);
      ell(tx, ty, 2.0, 2.2, (x, y) => pick(PK, 0.7 - (y - ty) * 0.15, x, y, 0.2));
      px(37, Math.round(ty), PK[2]);
    }, K, 1);

    // Cute subtle sparkle puff when tail hits peak wag
    if (Math.abs(tailX) >= 4) {
      const sy = 18 + bounce;
      px(10, sy, W); px(9, sy, CR[5]); px(11, sy, CR[5]); px(10, sy - 1, CR[5]); px(10, sy + 1, CR[5]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pomeranian_fluff_16bit;
},
function(){
const ani_akita_dog_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#26161d");
  const W = rgb("#ffffff");
  const RED = [rgb("#6e2e14"), rgb("#9c471e"), rgb("#c9692c"), rgb("#e88f46"), rgb("#f7b774")];
  const UJ = [rgb("#a89b8d"), rgb("#cfc4b6"), rgb("#eae2d6"), rgb("#faf5ed"), rgb("#ffffff")];
  const EAR_IN = [rgb("#693d35"), rgb("#9c6356"), rgb("#c78e7f")];
  const EYE = rgb("#1f1112");
  const NOSE = [rgb("#1a141c"), rgb("#3d3545"), rgb("#6f677a")];
  const COL = [rgb("#6b1422"), rgb("#a62436"), rgb("#d9414e")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 0.8;
    const tailSway = Math.sin(ph) * 2.8;
    const blink = f === 28 || f === 29;

    // Majestic thick Akita curled tail resting over left flank (gently swaying)
    part(() => {
      for (let i = 0; i <= 34; i++) {
        const t = i / 34;
        const a = Math.PI * 0.75 + t * Math.PI * 1.48;
        const r = 8.4 - t * 2.1;
        const tx = 18.5 + Math.cos(a) * r + tailSway * t;
        const ty = 35.5 + Math.sin(a) * (r * 1.15) - t * 1.5;
        const thick = 5.4 - Math.pow(t - 0.45, 2) * 5.2;
        ell(tx, ty, thick, thick * 0.92, (x, y) => {
          const isCream = (Math.sin(a) > 0.25) || (t > 0.72);
          const lum = 0.72 - (y - (ty - 4)) * 0.08 - (x - (tx - 3)) * 0.04;
          return pick(isCream ? UJ : RED, lum, x, y, 0.4);
        });
      }
    }, K, 1);

    // Sturdy seated rear haunch
    part(() => {
      ell(24, 49, 10.6, 10.4, sphere(24, 49, 10.6, 10.4, RED, 0.45));
      ell(23, 55, 6.8, 4.4, sphere(23, 55, 6.8, 4.4, UJ, 0.35));
      ell(21, 59, 5.2, 3.2, sphere(21, 59, 5.2, 3.2, UJ, 0.3));
      px(19, 60, K); px(22, 60, K);
    }, K, 1);

    // Broad muscular chest & noble seated torso
    part(() => {
      ell(34, 44 + breath * 0.5, 13.6, 13.8, (x, y) => {
        const u = (x - 34) / 13.6, v = (y - (44 + breath * 0.5)) / 13.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Classic crisp urajiro snowy-white chest & belly front
        const whiteFront = (x > 29 && Math.abs(x - 38.5) < 8.8 - v * 2.2) && y > 32;
        return pick(whiteFront ? UJ : RED, l, x, y, 0.45);
      });
      // Soft snowy fluffy chest fur peak
      poly([[32, 34 + breath], [45, 34 + breath], [44, 46], [39, 52], [33, 47]], (x, y) => {
        const u = (x - 38) / 8, v = (y - 42) / 12;
        return pick(UJ, 0.78 - u * 0.22 - v * 0.25, x, y, 0.35);
      });
    }, K, 1);

    // Sturdy thick Akita front legs & white paws
    part(() => {
      poly([[31, 44], [38, 44], [38, 59], [31, 59]], (x, y) => {
        const u = (x - 34.5) / 4;
        const ramp = y > 51 ? UJ : RED;
        return pick(ramp, 0.68 - u * 0.26 - (y - 44) * 0.015, x, y, 0.35);
      });
      ell(35, 60, 4.8, 3.0, sphere(35, 60, 4.8, 3.0, UJ, 0.3));
      px(33, 61, K); px(36, 61, K);
    }, K, 1);

    part(() => {
      poly([[41, 44], [48, 44], [48, 59], [41, 59]], (x, y) => {
        const u = (x - 44.5) / 4;
        const ramp = y > 51 ? UJ : RED;
        return pick(ramp, 0.64 - u * 0.28 - (y - 44) * 0.015, x, y, 0.35);
      });
      ell(45, 60, 4.8, 3.0, sphere(45, 60, 4.8, 3.0, UJ, 0.3));
      px(43, 61, K); px(46, 61, K);
    }, K, 1);

    // Simple crimson neck band accent (subtle Japanese charm)
    part(() => {
      poly([[29, 32 + breath * 0.6], [47, 32 + breath * 0.6], [46, 36 + breath * 0.6], [30, 36 + breath * 0.6]], (x, y) => {
        return pick(COL, 0.7 - (x - 30) * 0.03, x, y, 0.25);
      });
    }, K, 1);

    const hy = Math.round(breath * 0.6);

    // Strong thick forward-angled Akita triangle ears
    part(() => {
      poly([[25, 22 + hy], [24, 9 + hy], [34, 15 + hy]], (x, y) => {
        const l = 0.7 - (y - (9 + hy)) * 0.04;
        return pick(RED, l, x, y, 0.35);
      });
      poly([[26.5, 19 + hy], [26.2, 12.5 + hy], [31, 16.5 + hy]], (x, y) => {
        return pick(EAR_IN, 0.72 - (y - (12 + hy)) * 0.05, x, y, 0.3);
      });
    }, K, 1);

    part(() => {
      poly([[42, 15 + hy], [50, 9 + hy], [52, 22 + hy]], (x, y) => {
        const l = 0.66 - (y - (9 + hy)) * 0.04;
        return pick(RED, l, x, y, 0.35);
      });
      poly([[44.5, 16.5 + hy], [48.8, 12.5 + hy], [49.5, 19 + hy]], (x, y) => {
        return pick(EAR_IN, 0.68 - (y - (12 + hy)) * 0.05, x, y, 0.3);
      });
    }, K, 1);

    // Broad triangular Akita head with unmistakable urajiro cheek/muzzle mask
    part(() => {
      ell(39, 25 + hy, 14.5, 12.0, (x, y) => {
        const u = (x - 39) / 14.5, v = (y - (25 + hy)) / 12.0;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z);
        // Classic crisp cream-white Akita cheeks + lower jaw
        const isWhite = (y > 26 + hy && Math.abs(x - 41.5) < 11.5) ||
          (Math.pow((x - 34) / 6.2, 2) + Math.pow((y - (29 + hy)) / 5.2, 2) < 1) ||
          (Math.pow((x - 48) / 5.5, 2) + Math.pow((y - (29 + hy)) / 5.2, 2) < 1);
        return pick(isWhite ? UJ : RED, l, x, y, 0.4);
      });
      // Cute cream eyebrow "maro" dots
      ell(35.5, 20.5 + hy, 1.8, 1.1, UJ[3]);
      ell(45.5, 20.5 + hy, 1.8, 1.1, UJ[3]);

      // Plump fluffy white cheek tufts
      ell(27, 29 + hy, 4.0, 3.6, sphere(27, 29 + hy, 4.0, 3.6, UJ, 0.3));
      ell(51, 29 + hy, 3.6, 3.4, sphere(51, 29 + hy, 3.6, 3.4, UJ, 0.3));

      // Gentle dignified almond dark-brown eyes
      if (blink) {
        for (let i = -2; i <= 2; i++) {
          px(35 + i, 24 + hy, K);
          px(46 + i, 24 + hy, K);
        }
      } else {
        ell(35.2, 23.6 + hy, 2.2, 1.9, EYE);
        ell(46.0, 23.6 + hy, 2.2, 1.9, EYE);
        px(34, 23 + hy, W); px(45, 23 + hy, W);
        px(36, 24 + hy, RED[3]); px(47, 24 + hy, RED[3]);
      }

      // Strong dignified white muzzle & wet black nose
      ell(41.5, 29 + hy, 6.2, 4.6, sphere(41.5, 29 + hy, 6.2, 4.6, UJ, 0.3));
      ell(42.5, 27 + hy, 3.1, 2.0, (x, y) => {
        const u = (x - 42.5) / 3.1, v = (y - (27 + hy)) / 2.0;
        return pick(NOSE, 0.65 - v * 0.4 - u * 0.15, x, y, 0.2);
      });
      px(41, 26 + hy, W);

      // Calm kind gentle smile
      px(42, 29 + hy, K);
      px(41, 30 + hy, K); px(40, 31 + hy, K); px(38, 31 + hy, K); px(39, 31 + hy, K);
      px(43, 30 + hy, K); px(44, 31 + hy, K); px(45, 31 + hy, K);
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_akita_dog_16bit;
},
function(){
const ani_dalmatian_dog_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#1e1a2b");
  const W = rgb("#ffffff");
  const WH = [rgb("#8693b0"), rgb("#bcc7de"), rgb("#e3e9f5"), rgb("#f7f9ff"), rgb("#ffffff")];
  const SP = [rgb("#1a1929"), rgb("#2c2a40"), rgb("#45435e")];
  const RED = [rgb("#6e1120"), rgb("#b01e2f"), rgb("#eb3c49"), rgb("#ff7a7a")];
  const GLD = [rgb("#9c6b17"), rgb("#d9a22e"), rgb("#ffd45c"), rgb("#fff4ad")];
  const EYE = rgb("#1c1118");
  const EAR_IN = rgb("#c99ea6");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function coatColor(x, y, l, spots) {
    for (const s of spots) {
      const dx = (x - s[0]) / s[2], dy = (y - s[1]) / s[3];
      if (dx * dx + dy * dy <= 1.0) return pick(SP, l * 0.85, x, y, 0.25);
    }
    return pick(WH, l, x, y, 0.4);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bodyBob = Math.round(Math.abs(step) * -1.4);
    const tailWag = Math.sin(ph * 2) * 5.2;
    const blink = f === 20 || f === 21;

    const flLift = Math.round(Math.max(0, step) * 3.0);
    const brLift = Math.round(Math.max(0, -step) * 2.5);

    // Long slender wagging Dalmatian tail curving joyfully up-left
    part(() => {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const tx = 18 - t * 6.5 + tailWag * t * t;
        const ty = 37 + bodyBob - Math.sin(t * 2.2) * 14 - t * 3;
        const r = 2.4 - t * 0.8;
        ell(tx, ty, r, r, (x, y) => {
          const isSpot = (i >= 5 && i <= 7) || (i >= 12 && i <= 15);
          return isSpot ? SP[1] : pick(WH, 0.72 - t * 0.15, x, y, 0.3);
        });
      }
    }, K, 1);

    // Back legs (far pair slightly shaded)
    part(() => {
      const hy = 57 - Math.round(Math.max(0, step) * 2.0);
      seg(21, 44 + bodyBob, 19, hy, (x, y) => coatColor(x, y, 0.42, [[20, 50, 2.2, 2.6]]), 2.6);
      ell(20, hy + 1, 3.3, 2.0, WH[1]);
    }, K, 1);
    part(() => {
      const fy = 58 - Math.round(Math.max(0, -step) * 2.5);
      seg(39, 44 + bodyBob, 41, fy, (x, y) => coatColor(x, y, 0.46, [[40, 52, 2.0, 2.2]]), 2.4);
      ell(42, fy + 1, 3.4, 2.0, WH[1]);
    }, K, 1);

    // Sleek athletic white Dalmatian torso covered in bold natural polka spots
    const bodySpots = [
      [21, 38 + bodyBob, 3.0, 2.8], [28, 35 + bodyBob, 2.5, 2.3],
      [26, 42 + bodyBob, 2.0, 1.9], [34, 39 + bodyBob, 3.3, 2.6],
      [33, 33 + bodyBob, 2.0, 1.7], [40, 36 + bodyBob, 2.6, 2.4],
      [38, 43 + bodyBob, 1.8, 1.9], [23, 45 + bodyBob, 2.1, 1.8]
    ];
    part(() => {
      ell(31, 39.5 + bodyBob, 14.5, 8.6, (x, y) => {
        const u = (x - 31) / 14.5, v = (y - (39.5 + bodyBob)) / 8.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z);
        return coatColor(x, y, l, bodySpots);
      }, -0.06);
      // Graceful arched chest curving up into neck
      ell(40, 37 + bodyBob, 7.6, 8.5, (x, y) => {
        const u = (x - 40) / 7.6, v = (y - (37 + bodyBob)) / 8.5;
        const l = 0.78 - u * 0.25 - v * 0.22;
        return coatColor(x, y, l, [[41, 37 + bodyBob, 2.2, 2.0]]);
      });
    }, K, 1);

    // Near hind leg & front leg (animated trot step)
    part(() => {
      const hy = 58 - brLift;
      seg(24, 44 + bodyBob, 23, hy, (x, y) => coatColor(x, y, 0.72 - (x - 21) * 0.05, [[24, 48 + bodyBob, 2.3, 2.2], [23, 55, 1.6, 1.8]]), 2.8);
      ell(25, hy + 1, 3.6, 2.2, WH[3]);
    }, K, 1);
    part(() => {
      const fy = 58 - flLift;
      seg(41, 43 + bodyBob, 45 - flLift * 0.4, fy, (x, y) => coatColor(x, y, 0.76 - (x - 41) * 0.05, [[42, 48 + bodyBob, 2.0, 2.1], [44, 54, 1.5, 1.5]]), 2.5);
      ell(46 - flLift * 0.4, fy + 1, 3.5, 2.2, WH[3]);
    }, K, 1);

    // Upright graceful neck
    part(() => {
      seg(40, 34 + bodyBob, 44, 24 + bodyBob, (x, y) => coatColor(x, y, 0.76 - (x - 40) * 0.05, [[42, 28 + bodyBob, 2.1, 1.8]]), 5.2);
    }, K, 1);

    // Iconic crimson-red collar & dangling shimmering gold ID tag
    part(() => {
      ell(42, 31 + bodyBob, 6.2, 2.5, (x, y) => {
        const u = (x - 42) / 6.2;
        return pick(RED, 0.74 - u * 0.35 - (y - 31) * 0.08, x, y, 0.25);
      }, 0.25);
      // Shiny gold round dog tag swinging slightly
      const tagX = 46 + Math.round(step * 1.1);
      const tagY = 35 + bodyBob;
      ell(tagX, tagY, 2.5, 2.6, (x, y) => {
        const u = (x - tagX) / 2.5, v = (y - tagY) / 2.6;
        return pick(GLD, 0.78 - u * 0.3 - v * 0.3, x, y, 0.2);
      });
      if ((f % 24) < 8) px(tagX - 1, tagY - 1, W);
    }, K, 1);

    // Stylish Dalmatian head in 3/4 view facing right
    const hy = Math.round(bodyBob + step * 0.4);
    part(() => {
      // Back floppy ear peeking
      ell(50, 20 + hy, 3.6, 5.8, SP[1], -0.2);
      // Cranium
      ell(46, 20 + hy, 8.2, 7.2, (x, y) => {
        const u = (x - 46) / 8.2, v = (y - (20 + hy)) / 7.2;
        const l = 0.78 - u * 0.2 - v * 0.26;
        return coatColor(x, y, l, [[44, 17 + hy, 2.8, 2.4], [49, 15 + hy, 2.0, 1.8]]);
      });
      // Sleek proud long Dalmatian snout
      ell(54, 22.8 + hy, 5.8, 3.8, (x, y) => {
        const u = (x - 54) / 5.8, v = (y - (22.8 + hy)) / 3.8;
        return coatColor(x, y, 0.78 - v * 0.32 - u * 0.1, [[52, 23 + hy, 1.5, 1.3]]);
      });
      // Glossy black nose
      ell(59, 21.8 + hy, 2.2, 1.7, EYE);
      px(58, 21 + hy, W);
      // Happy mouth line
      px(57, 25 + hy, K); px(56, 25 + hy, K); px(55, 25 + hy, K); px(54, 24 + hy, K);
      // Cute warm dark eye
      if (blink) {
        px(49, 20 + hy, K); px(50, 20 + hy, K); px(51, 20 + hy, K);
      } else {
        ell(49.5, 19.6 + hy, 2.0, 2.1, EYE);
        px(49, 19 + hy, W); px(50, 20 + hy, rgb("#a87b56"));
      }
      // Large stylish foreground floppy velvet ear
      ell(40.5, 23.5 + hy, 4.4, 7.6, (x, y) => {
        const v = (y - (23.5 + hy)) / 7.6;
        const isBlack = y < 22 + hy || (y > 26 + hy && x < 41);
        return pick(isBlack ? SP : WH, 0.65 - v * 0.25, x, y, 0.3);
      }, 0.28 + step * 0.05);
      px(41, 18 + hy, SP[2]); px(40, 20 + hy, EAR_IN);
    }, K, 1);

    // Subtle trotting sparkle near lifting paw
    if (flLift >= 2) {
      px(52, 60, WH[2]); px(53, 59, WH[1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dalmatian_dog_16bit;
},
function(){
const ani_pug_dog_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#211621");
  const W = rgb("#ffffff");
  const FN = [rgb("#784d2f"), rgb("#a67149"), rgb("#cf9c6e"), rgb("#ebd0a2"), rgb("#f7e5c3")];
  const MK = [rgb("#211e2b"), rgb("#363145"), rgb("#524b66"), rgb("#756e8c")];
  const TG = [rgb("#a82c45"), rgb("#e04d6a"), rgb("#ff8097")];
  const EYE = rgb("#120d17");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.22 + 0.78 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Cute pug head-tilt cycle!
    const tilt = Math.sin(ph) * 0.16;
    const pant = Math.sin(ph * 4) * 0.8;
    const tailWig = Math.sin(ph * 2) * 1.4;
    const blink = f === 24 || f === 25;

    // Tiny tightly-curled cinnamon-roll pug tail peeking left
    part(() => {
      const tx = 16 + tailWig * 0.4, ty = 43 + Math.sin(ph * 2) * 0.7;
      ell(tx, ty, 5.4, 5.4, (x, y) => {
        const d = Math.hypot(x - tx, y - ty);
        if (d > 2.2 && d < 3.4 && x < tx + 2 && y < ty + 2) return FN[0];
        return pick(FN, 0.72 - (y - ty) * 0.12, x, y, 0.35);
      });
      px(tx, ty, FN[0]);
      px(tx + 1, ty, FN[0]);
    }, K, 1);

    // Chubby plump rear haunch & little paw
    part(() => {
      ell(23, 51, 9.8, 8.8, sphere(23, 51, 9.8, 8.8, FN, 0.45));
      ell(21, 59, 4.8, 3.0, sphere(21, 59, 4.8, 3.0, FN, 0.35));
      px(19, 60, K); px(22, 60, K);
    }, K, 1);

    // Plump wrinkly barrel body with soft cream-fawn belly
    part(() => {
      ell(34, 48 + pant * 0.4, 15.2, 11.4, (x, y) => {
        const u = (x - 34) / 15.2, v = (y - 48) / 11.4;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Darker dorsal spine stripe typical of fawn pugs
        const dorsal = y < 44 && x < 28 && x > 18;
        return pick(FN, dorsal ? l - 0.2 : l, x, y, 0.45);
      });
      // Cute plump neck roll wrinkles!
      for (let x = 26; x <= 44; x++) {
        const dy = Math.round(Math.sin((x - 26) / 18 * Math.PI) * 1.4);
        px(x, 40 + dy, FN[0]);
        px(x, 41 + dy, FN[3]);
      }
      // Bright plump chest front
      ell(37, 48 + pant * 0.4, 7.6, 6.8, sphere(37, 48, 7.6, 6.8, FN.slice(1), 0.35));
    }, K, 1);

    // Cute stout front legs with adorable dark-toasted pug toes
    part(() => {
      ell(31, 56, 4.4, 5.4, sphere(31, 56, 4.4, 5.4, FN, 0.35));
      ell(31, 60, 4.8, 3.0, sphere(31, 60, 4.8, 3.0, FN, 0.3));
      px(29, 61, K); px(32, 61, K);
    }, K, 1);
    part(() => {
      ell(43, 56, 4.4, 5.4, sphere(43, 56, 4.4, 5.4, FN, 0.35));
      ell(43, 60, 4.8, 3.0, sphere(43, 60, 4.8, 3.0, FN, 0.3));
      px(41, 61, K); px(44, 61, K);
    }, K, 1);

    // Head group rotated slightly around neck pivot (35, 34) for adorable pug head tilt!
    const hcx = 35, hcy = 34;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function rot(x, y) {
      const dx = x - hcx, dy = y - hcy;
      return [hcx + dx * ca - dy * sa, hcy + dx * sa + dy * ca];
    }

    part(() => {
      // Big adorable velvety round-square pug head
      const hc = rot(36, 26);
      ell(hc[0], hc[1], 15.8, 13.8, (x, y) => {
        const dx = x - hcx, dy = y - hcy;
        const lx = hcx + dx * ca + dy * sa;
        const ly = hcy - dx * sa + dy * ca;
        const u = (lx - 36) / 15.8, v = (ly - 26) / 13.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        // Classic velvety black mask around muzzle & big expressive eyes!
        const inMask = (Math.pow((lx - 36.5) / 11.4, 2) + Math.pow((ly - 30) / 8.5, 2) < 1) ||
          (Math.pow((lx - 28.5) / 4.4, 2) + Math.pow((ly - 25.5) / 4.2, 2) < 1) ||
          (Math.pow((lx - 44.5) / 4.4, 2) + Math.pow((ly - 25.5) / 4.2, 2) < 1);
        if (inMask) return pick(MK, l, x, y, 0.35);
        // Cute dark forehead diamond wrinkle creases!
        if (Math.abs(ly - (18.5 + Math.abs(lx - 36) * 0.2)) < 0.8 && Math.abs(lx - 36) < 6.5) return FN[0];
        if (Math.abs(ly - (21.5 + Math.abs(lx - 36) * 0.15)) < 0.8 && Math.abs(lx - 36) < 5.0) return FN[0];
        return pick(FN, l, x, y, 0.45);
      }, tilt);

      // Cute folded-down velvety small black button ears
      const le = rot(21.5, 21.5);
      ell(le[0], le[1], 5.2, 6.8, (x, y) => pick(MK, 0.55 - (y - le[1]) * 0.05, x, y, 0.3), tilt + 0.45);
      const re = rot(50.5, 21.5);
      ell(re[0], re[1], 5.2, 6.8, (x, y) => pick(MK, 0.55 - (y - re[1]) * 0.05, x, y, 0.3), tilt - 0.45);

      // Huge soulful round glossy dark pug eyes
      const eyL = rot(28, 25.5), eyR = rot(44.5, 25.5);
      if (blink) {
        for (let i = -3; i <= 3; i++) {
          px(eyL[0] + i, eyL[1], W);
          px(eyR[0] + i, eyR[1], W);
        }
      } else {
        ell(eyL[0], eyL[1], 3.7, 3.8, EYE);
        ell(eyR[0], eyR[1], 3.7, 3.8, EYE);
        px(eyL[0] - 1.5, eyL[1] - 1.5, W); px(eyL[0] - 0.5, eyL[1] - 2.0, W);
        px(eyR[0] - 1.5, eyR[1] - 1.5, W); px(eyR[0] - 0.5, eyR[1] - 2.0, W);
        px(eyL[0] + 1.5, eyL[1] + 1.5, MK[3]);
        px(eyR[0] + 1.5, eyR[1] + 1.5, MK[3]);
      }

      // Adorable squishy wrinkled snout roll & tiny button nose
      const sn = rot(36.5, 30.5);
      ell(sn[0], sn[1], 7.4, 4.4, sphere(sn[0], sn[1], 7.4, 4.4, MK, 0.3), tilt);
      const ns = rot(36.5, 28.5);
      ell(ns[0], ns[1], 3.1, 2.0, EYE);
      px(ns[0] - 1, ns[1] - 0.8, W);

      // Plump smile crease
      const mC = rot(36.5, 32.8);
      px(mC[0] - 3, mC[1], K); px(mC[0] - 2, mC[1], K); px(mC[0] - 1, mC[1], K);
      px(mC[0], mC[1] - 1, K); px(mC[0] + 1, mC[1], K); px(mC[0] + 2, mC[1], K); px(mC[0] + 3, mC[1], K);
    }, K, 1);

    // Cute peeking pink tongue (separate non-nested part!)
    const tPos = rot(38.5, 34.4 + pant * 0.4);
    part(() => {
      ell(tPos[0], tPos[1], 2.2, 2.2 + pant * 0.3, (x, y) => pick(TG, 0.72 - (y - tPos[1]) * 0.12, x, y, 0.2));
      px(tPos[0], tPos[1], TG[2]);
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pug_dog_16bit;
}
]);

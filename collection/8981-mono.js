window.pixelBatch("8981-mono",[
function(){
const furn_round_stool_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2, col = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) {
          dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) dot(x, y, c);
      else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dx * dx + dy * dy <= (w * w) / 3.2) dot(x + dx, y + dy, c);
      }
    }
  }
  function woodLeg(x0, y0, x1, y1, r0, r1, shade) {
    paintLayer(() => {
      cap(x0, y0, x1, y1, r0, r1, (x, y, t, ex, ey, r) => {
        const nx = (x - (x0 + (x1 - x0) * t)) / (r || 1);
        let d = shade + nx * 0.28 + t * 0.14;
        if (nx < -0.58) d -= 0.18;
        if (Math.abs((x + (y >> 2)) % 6) === 0 && hash(x >> 1, y >> 2) > 0.65) d += 0.26;
        if (d > 0.42 && ((x - y) & 3) === 0) d += 0.2;
        return ink(clamp(d, 0.04, 0.88), x, y);
      });
    }, 2);
  }
  function drawScene(bob, splay) {
    const sy = bob;
    // Back legs (darker cross-hatched for clear depth)
    woodLeg(58, 72 + sy, 48 - splay, 128, 6.2, 4.4, 0.52);
    woodLeg(98, 72 + sy, 108 + splay, 128, 6.2, 4.4, 0.56);

    // Rear lower cross-rung between back legs
    paintLayer(() => {
      cap(50 - splay * 0.6, 102 + sy * 0.3, 106 + splay * 0.6, 102 + sy * 0.3, 3.8, 3.8, (x, y, t, ex, ey) => {
        let d = 0.58 + (ey / 4) * 0.24;
        if (ey < -1.8) d = 0.16;
        return ink(clamp(d, 0.08, 0.88), x, y);
      });
    }, 2);

    // Side cross-rungs linking back to front legs
    paintLayer(() => {
      cap(51 - splay * 0.6, 103 + sy * 0.3, 41 - splay * 0.7, 114 + sy * 0.15, 3.6, 3.6, (x, y, t, ex, ey) =>
        ink(ey < -1.2 ? 0.18 : 0.48 + ey * 0.06, x, y));
      cap(105 + splay * 0.6, 103 + sy * 0.3, 115 + splay * 0.7, 114 + sy * 0.15, 3.6, 3.6, (x, y, t, ex, ey) =>
        ink(ey < -1.2 ? 0.22 : 0.56 + ey * 0.06, x, y));
    }, 2);

    // Under-seat shadow apron
    paintLayer(() => {
      oval(78, 69 + sy, 44, 15, (x, y, u, v) => {
        const d = 0.68 + v * 0.22 + (u > 0.2 ? 0.14 : 0);
        return ((x + y) & 1) === 0 || bayer(x, y) < d ? 2 : 1;
      });
    }, 2);

    // Front legs (lighter lit left edge, warm hatched right curve)
    woodLeg(52, 74 + sy, 36 - splay, 138, 7.2, 5.2, 0.24);
    woodLeg(104, 74 + sy, 120 + splay, 138, 7.2, 5.2, 0.32);

    // Front lower horizontal stretcher bar
    paintLayer(() => {
      cap(41 - splay * 0.7, 113 + sy * 0.15, 115 + splay * 0.7, 113 + sy * 0.15, 4.6, 4.6, (x, y, t, ex, ey) => {
        let d = 0.28 + (ey / 5) * 0.36;
        if (ey < -2.3) d = 0.0;
        else if (ey < -1.1) d = 0.1;
        else if (ey > 2.0) d = 0.72;
        if (Math.abs((y - Math.round(113 + sy * 0.15)) % 3) === 1 && hash(x >> 2, y) > 0.6) d += 0.18;
        return ink(clamp(d, 0, 0.9), x, y);
      });
    }, 2);

    // Foot bottom pads (dark rubber/wood shadow caps)
    for (const [fx, fy, fr] of [
      [36 - splay, 138, 4.8], [120 + splay, 138, 4.8],
      [48 - splay, 128, 3.8], [108 + splay, 128, 3.8]
    ]) {
      oval(fx, fy + 1, fr, 2.2, 2);
    }

    // Thick beveled round seat rim
    paintLayer(() => {
      const cy = 54 + sy;
      // Side thickness skirt of the wooden seat
      for (let y = cy - 4; y <= cy + 20; y++) {
        for (let x = 22; x <= 134; x++) {
          const u = (x - 78) / 55;
          const topY = cy - 4 + Math.sqrt(Math.max(0, 1 - u * u)) * 22 - 4;
          const botY = cy + 1 + Math.sqrt(Math.max(0, 1 - u * u)) * 23;
          if (Math.abs(u) <= 1 && y >= cy && y <= botY) {
            const v = clamp((y - (topY - 2)) / 24, 0, 1);
            let d = 0.32 + Math.max(0, u) * 0.24 + v * 0.18;
            if (u < -0.55) d -= 0.18;
            // Wood grain curve along vertical bevel
            const g = Math.sin(y * 0.65 + u * 2.4 + Math.sin(x * 0.08) * 1.6);
            if (g > 0.72) d += 0.28;
            if (y > botY - 2.6) d = 0.78;
            // Crisp hatched shadow on far right
            if (u > 0.35 && ((x + y) % 3 === 0)) d += 0.24;
            dot(x, y, ink(clamp(d, 0.06, 0.9), x, y));
          }
        }
      }
      // Top circular bevel surface (crisp sunlit wood with concentric rings)
      oval(78, cy, 55, 25, (x, y, u, v) => {
        const rr = Math.hypot((u - 0.06) * 1.05, (v - 0.08) * 1.35);
        // Subtle bevel highlight around upper-left rim
        let d = 0.03 + Math.max(0, u * 0.12 + v * 0.16);
        if (v < -0.78 || (u < -0.68 && v < 0)) d = 0.0;
        if (v > 0.80) d = 0.22 + u * 0.14;
        // Organic concentric wood-grain rings centered slightly off-center
        const warp = Math.sin(u * 4.5 + v * 2.1) * 0.045;
        const ring = (rr + warp) * 7.2;
        const rf = ring - Math.floor(ring);
        if (rf > 0.84 && rr > 0.12 && rr < 0.95) {
          d = rr > 0.55 ? Math.max(d, 0.45) : Math.max(d, 0.30);
        }
        // Subtle small wood knot near front-right
        const kd = Math.hypot(u - 0.38, v - 0.18);
        if (kd < 0.13 && kd > 0.06) d = 0.65;
        else if (kd <= 0.06) d = 0.18;
        // Light fine wood stipple grain
        if (hash(x >> 1, y) > 0.92 && u > -0.3) d += 0.22;
        return ink(clamp(d, 0, 0.85), x, y);
      });
      // Crisp inner groove outlining top edge of beveled seat
      for (let i = -52; i <= 52; i++) {
        const u = i / 55;
        const ey = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * 25);
        dot(78 + i, ey - 1, 2);
        if (Math.abs(u) < 0.88) dot(78 + i, ey - 2, u < 0.15 ? 1 : ink(0.25, 78 + i, ey - 2));
      }
      // Subtle top-left rim bright white gleam
      for (let a = 3.4; a < 4.9; a += 0.04) {
        const gx = Math.round(78 + Math.cos(a) * 51);
        const gy = Math.round(cy + Math.sin(a) * 21);
        dot(gx, gy, 1); dot(gx, gy + 1, 1);
      }
    }, 3);

    // Cute rounded dowel pegs on front apron / leg tops
    for (const [px, py] of [[54, 79 + sy], [102, 79 + sy]]) {
      paintLayer(() => {
        oval(px, py, 3.6, 3.6, (x, y, u, v) => {
          if (u < -0.1 && v < -0.1) return 1;
          return ink(clamp(0.25 + u * 0.35 + v * 0.35, 0, 0.85), x, y);
        });
      }, 1);
    }

    // Extra cute tiny grain glint sparkle at top-right rim on bounce peak
    if (bob <= -3) {
      const sx = 123, sy2 = 34 + sy;
      paintLayer(() => {
        for (let i = -4; i <= 4; i++) { dot(sx + i, sy2, 1); dot(sx, sy2 + i, 1); }
        dot(sx - 1, sy2 - 1, 1); dot(sx + 1, sy2 + 1, 1);
      }, 1);
    }
    // Tiny wood-hop motion ticks near feet when lifting
    if (bob <= -2) {
      line(21, 134, 25, 132, 2, 1);
      line(135, 134, 131, 132, 2, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    // Smooth rhythmic tap-bounce across all 24 frames (bob + spring flex)
    const phase = (t / 24) * Math.PI * 2;
    const bounceWave = Math.sin(phase) * 0.5 + 0.5;
    const bob = -Math.round(Math.pow(bounceWave, 1.3) * 6);
    const splay = Math.round(bounceWave * 2);
    drawScene(bob, splay);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_round_stool_mono;
},
function(){
const furn_coat_rack_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function woodPole(x, y, nx) {
    let d = 0.24 + nx * 0.34;
    if (nx < -0.5) d = 0.04;
    if (nx > 0.55) d = 0.68;
    // Vertical wood grain streaks
    if (Math.abs((x + ((y / 9) | 0)) % 5) === 0 && nx > -0.45 && nx < 0.55) d += 0.22;
    return ink(clamp(d, 0, 0.9), x, y);
  }

  // Build static wooden coat stand base
  function buildStand() {
    // Rear tripod legs (darker cross-hatch)
    paintLayer(() => {
      cap(78, 108, 44, 134, 8.2, 5.2, (x, y, t, ex, ey) => {
        let d = 0.44 + (ey / 7) * 0.26 + (1 - t) * 0.08;
        if (ey < -2.8) d = 0.14;
        if (((x + y) % 3 === 0) && d > 0.35) d += 0.2;
        return ink(clamp(d, 0.06, 0.88), x, y);
      });
      cap(78, 108, 113, 134, 8.2, 5.2, (x, y, t, ex, ey) => {
        let d = 0.56 + (ey / 7) * 0.22;
        if (ey < -2.8) d = 0.2;
        if (((x - y) % 3 === 0) && d > 0.4) d += 0.22;
        return ink(clamp(d, 0.1, 0.9), x, y);
      });
    }, 2);

    // Back-left and back-right upper hooks
    paintLayer(() => {
      cap(76, 48, 56, 36, 4.6, 4.0, (x, y, t, ex, ey) => ink(clamp(0.32 + ey * 0.09, 0.08, 0.8), x, y));
      cap(80, 44, 101, 29, 4.8, 4.2, (x, y, t, ex, ey) => ink(clamp(0.36 + ey * 0.09, 0.08, 0.85), x, y));
      oval(102, 27, 4.6, 4.6, (x, y, u, v) => ink(clamp(0.28 + u * 0.3 + v * 0.3, 0, 0.82), x, y));
    }, 2);

    // Main turned wooden central column
    paintLayer(() => {
      for (let y = 24; y <= 134; y++) {
        const swell = (y > 98 && y < 120) ? 3.2 * Math.sin((y - 98) / 22 * Math.PI) : 0;
        const ring = (y === 68 || y === 96 || y === 120) ? 1.5 : 0;
        const hw = (y < 42 ? 6.2 : 6.8 + (y - 42) * 0.025) + swell + ring;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nx = (x - 78) / hw;
          let c = woodPole(x, y, nx);
          if (ring > 0) c = 2;
          if (y === 69 || y === 97) c = nx < 0.2 ? 1 : 2;
          dot(x, y, c);
        }
      }
      // Top finial ball
      oval(78, 19, 6.2, 6.5, (x, y, u, v) => {
        if (u < -0.25 && v < -0.25) return 1;
        return ink(clamp(0.22 + u * 0.35 + v * 0.35, 0, 0.88), x, y);
      });
    }, 2);

    // Foreground right hook curving gracefully upward
    paintLayer(() => {
      cap(83, 52, 108, 39, 5.2, 4.2, (x, y, t, ex, ey) => ink(clamp(0.22 + ey * 0.09, 0.02, 0.82), x, y));
      cap(108, 39, 114, 32, 4.2, 4.5, (x, y, t, ex, ey) => ink(clamp(0.18 + ex * 0.08 + ey * 0.06, 0, 0.78), x, y));
    }, 2);

    // Front center tripod foot + rounded turned foot caps
    paintLayer(() => {
      cap(78, 110, 72, 139, 8.6, 5.6, (x, y, t, ex, ey) => {
        const nx = ex / 7;
        return woodPole(x, y, nx);
      });
      oval(72, 139, 5.8, 3.2, (x, y, u, v) => ink(clamp(0.35 + v * 0.3 + u * 0.2, 0.1, 0.88), x, y));
    }, 2);
  }

  function drawHat(tilt) {
    // Red cloche hat hung jauntily on upper-left peg
    const cx = 57, cy = 34;
    paintLayer(() => {
      // Dark curved underside of hat brim
      oval(cx + 1, cy + 12, 23, 8.5, (x, y, u, v) => {
        let d = 0.78 + v * 0.16;
        if (((x + y) & 1) === 0) d = Math.max(d, 0.85);
        return ink(d, x, y);
      }, -0.34 + tilt);
      // Hat crown (rich engraved red tone: 55-70% hatch/dither)
      oval(cx - 2, cy + 1, 15.5, 13.5, (x, y, u, v) => {
        let d = 0.50 + u * 0.18 + v * 0.22;
        if (u < -0.45 && v < -0.25) d = 0.16; // soft crisp specular fold
        if (u < -0.6 && v < -0.45) return 1;
        // Diagonal woodcut engraving lines suggesting rich red wool felt
        if (((x + y) % 3) === 0 && d > 0.25) d += 0.24;
        if (((x - y) % 4) === 0 && d > 0.62) d += 0.18;
        return ink(clamp(d, 0.08, 0.94), x, y);
      }, -0.38 + tilt);
      // Crisp white/pale hat ribbon band around crown base
      for (let t = -1; t <= 1; t += 0.04) {
        const ang = -0.34 + tilt;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rx = t * 14.5, ry = 5.5 + Math.sqrt(Math.max(0, 1 - t * t)) * 3.8;
        const px = cx - 1 + rx * ca - ry * sa, py = cy + 1 + rx * sa + ry * ca;
        dot(Math.round(px), Math.round(py), 1);
        dot(Math.round(px), Math.round(py + 1), 1);
        dot(Math.round(px), Math.round(py + 2), 2);
      }
      // Hat brim top lip
      oval(cx + 2, cy + 9, 23, 7.6, (x, y, u, v) => {
        if (v > 0.36 && Math.abs(u) < 0.72) return 2; // crease into underside
        let d = 0.48 + u * 0.18 + v * 0.15;
        if (u < -0.55 && v < -0.1) d = 0.12;
        if (((x + y) % 3) === 0 && d > 0.32) d += 0.22;
        return ink(clamp(d, 0.06, 0.92), x, y);
      }, -0.34 + tilt);
      // Crisp bright white top-left highlight crease on crown
      for (let i = 0; i < 6; i++) {
        dot(cx - 10 + i, cy - 6 - (i >> 1), 1);
      }
    }, 2);
  }

  function drawScarf(phase) {
    // Wrapped knit scarf collar around neck + long striped hanging tail swaying in breeze
    // Hanging tail first (drawn with curved strips per y row!)
    paintLayer(() => {
      const yTop = 50, yBot = 104;
      for (let y = yTop; y <= yBot; y++) {
        const p = (y - yTop) / (yBot - yTop);
        const wave = Math.sin(phase - p * 3.4) * (1.2 + p * 6.8) + Math.sin(phase * 0.5 + p * 1.4) * p * 2.2;
        const cx = 88 + p * 10 + wave;
        const hw = 7.4 + p * 1.6;
        // Alternate bold blue knit stripes and crisp white stripes!
        const stripe = Math.floor((y - yTop) / 7) & 1;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const nx = (x - cx) / hw;
          if (stripe === 0) {
            // Blue knit stripe: medium-dark Bayer + vertical rib stitch lines
            let d = 0.56 + nx * 0.18;
            if ((Math.round(x - cx) & 1) === 0) d += 0.12;
            if (nx < -0.62) d -= 0.2;
            dot(x, y, ink(clamp(d, 0.18, 0.92), x, y));
          } else {
            // White knit stripe: crisp white with subtle stitch & right shadow
            let d = 0.04 + Math.max(0, nx * 0.22);
            if ((Math.round(x - cx) & 3) === 0 && Math.abs(nx) < 0.75) d += 0.16;
            dot(x, y, ink(clamp(d, 0, 0.65), x, y));
          }
        }
        // Dark crisp seam line separating stripes
        if ((y - yTop) % 7 === 0) {
          for (let x = Math.round(cx - hw + 1); x <= Math.round(cx + hw - 1); x += 2) dot(x, y, 2);
        }
      }
      // Back shorter tail end tucked beside main tail
      for (let y = 55; y <= 92; y++) {
        const p = (y - 55) / 37;
        const wave = Math.sin(phase - 0.7 - p * 3.1) * (1.0 + p * 5.2);
        const cx = 74 + p * 4 + wave;
        const hw = 5.4 + p * 0.8;
        const stripe = Math.floor((y - 55) / 6) & 1;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const d = stripe === 0 ? 0.68 + nx * 0.16 : 0.18 + Math.max(0, nx * 0.22);
          dot(x, y, ink(clamp(d, 0.08, 0.94), x, y));
        }
      }
    }, 2);

    // Swaying fringe tassels at bottom of both scarf tails
    const endW1 = Math.sin(phase - 3.4) * 8.0 + Math.sin(phase * 0.5 + 1.4) * 2.2;
    const endX1 = 98 + endW1;
    for (let i = -3; i <= 3; i++) {
      const fx = endX1 + i * 2.4;
      const tipX = fx + Math.sin(phase - 4.1 + i * 0.2) * 3.2;
      paintLayer(() => line(fx, 104, tipX, 112 + (i & 1), i & 1 ? 1 : 2), 1);
    }
    const endW2 = Math.sin(phase - 3.8) * 6.2;
    const endX2 = 78 + endW2;
    for (let i = -2; i <= 2; i++) {
      const fx = endX2 + i * 2.2;
      paintLayer(() => line(fx, 92, fx + Math.sin(phase - 4.5) * 2.6, 99, 1), 1);
    }

    // Thick wrapped knit collar loop hugging the coat rack neck
    paintLayer(() => {
      cap(69, 49, 90, 52, 7.6, 7.8, (x, y, t, ex, ey) => {
        const stripe = Math.floor(t * 4.5) & 1;
        const d = stripe === 0
          ? clamp(0.50 + ey * 0.055 + ((x & 1) ? 0.1 : -0.05), 0.18, 0.9)
          : clamp(0.05 + Math.max(0, ey * 0.045), 0, 0.55);
        return ink(d, x, y);
      });
      // Center folded knot puff
      oval(85, 53, 8.2, 6.8, (x, y, u, v) => {
        let d = 0.52 + u * 0.2 + v * 0.22;
        if (u < -0.4 && v < -0.3) return 1;
        if ((x & 1) === 0 && d > 0.28) d += 0.14;
        return ink(clamp(d, 0.08, 0.9), x, y);
      });
    }, 2);
  }

  function drawBreeze(phase) {
    // Delicate breeze curls wafting right of scarf
    for (let k = 0; k < 2; k++) {
      const prog = ((phase / (Math.PI * 2)) + k * 0.5) % 1;
      const alpha = Math.sin(prog * Math.PI);
      if (alpha < 0.25) continue;
      const bx = 114 + prog * 16;
      const by = 68 + k * 24 + Math.sin(prog * 5 + k) * 3;
      const len = Math.round(7 + alpha * 6);
      for (let i = 0; i < len; i++) {
        const wy = Math.round(by + Math.sin(i * 0.5 + prog * 6) * 1.5);
        dot(Math.round(bx + i), wy, 2);
        dot(Math.round(bx + i), wy - 1, 1);
      }
    }
  }

  buildStand();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.set(base);
    drawHat(Math.sin(phase) * 0.045);
    drawScarf(phase);
    drawBreeze(phase);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_coat_rack_mono;
},
function(){
const app_electric_steamer_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function trayBand(yTop, yBot, wTop, wBot, fn) {
    for (let y = yTop; y <= yBot; y++) {
      const p = (y - yTop) / (yBot - yTop || 1);
      const hw = wTop + (wBot - wTop) * p;
      const curve = Math.sin(p * Math.PI) * 1.5;
      for (let x = Math.round(78 - hw - curve); x <= Math.round(78 + hw + curve); x++) {
        const nx = (x - 78) / (hw + curve);
        dot(x, y, fn(x, y, nx, p));
      }
    }
  }

  function buildSteamer() {
    // Little dark feet under base
    paintLayer(() => {
      oval(42, 136, 9, 4.5, 2);
      oval(114, 136, 9, 4.5, 2);
    }, 1);

    // Rounded white electric steamer base body
    paintLayer(() => {
      trayBand(108, 134, 48, 52, (x, y, nx, p) => {
        let d = 0.04 + Math.max(0, nx * 0.32) + p * 0.14;
        if (nx < -0.58 && p < 0.72) d = 0.0;
        if (nx > 0.62) d = 0.42 + p * 0.18;
        if (p > 0.85) d = 0.52 + Math.max(0, nx) * 0.25;
        return ink(clamp(d, 0, 0.9), x, y);
      });
      // Lower elliptical curved front rim
      oval(78, 132, 51, 8, (x, y, u, v) => {
        if (v < 0.1) return ink(clamp(0.05 + Math.max(0, u * 0.35), 0, 0.65), x, y);
        return ink(clamp(0.42 + u * 0.22 + v * 0.25, 0.2, 0.92), x, y);
      });
      // Top teal-like accent ring rim on base
      for (let y = 104; y <= 111; y++) {
        for (let x = 28; x <= 128; x++) {
          const u = (x - 78) / 50;
          const cy = 105 + Math.sqrt(Math.max(0, 1 - u * u)) * 5;
          if (Math.abs(u) <= 1 && y >= cy - 2 && y <= cy + 4) {
            const d = 0.42 + Math.max(0, u * 0.28) + (y === Math.round(cy - 2) ? -0.3 : 0);
            dot(x, y, ink(clamp(d, 0, 0.85), x, y));
          }
        }
      }
      // Subtle recessed rim seam
      for (let x = 32; x <= 124; x++) {
        const u = (x - 78) / 48;
        const y = Math.round(110 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5);
        dot(x, y, 2);
      }
    }, 2);

    // Control dial + indicator buttons on front base
    paintLayer(() => {
      // Dial bezel
      oval(69, 125, 9.5, 9.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.78) return ink(clamp(0.32 + u * 0.25 + v * 0.25, 0.1, 0.85), x, y);
        let d = 0.06 + u * 0.18 + v * 0.18;
        return ink(clamp(d, 0, 0.7), x, y);
      });
      // Dial ridge notch pointing upward-right
      for (let i = -5; i <= 5; i++) {
        dot(69 + Math.round(i * 0.55), 125 - i, 2);
        dot(70 + Math.round(i * 0.55), 125 - i, 2);
      }
      // Tiny dark tick marks around dial
      for (let a = -2.4; a <= 0.9; a += 0.66) {
        const tx = Math.round(69 + Math.cos(a) * 12);
        const ty = Math.round(125 + Math.sin(a) * 11.5);
        dot(tx, ty, 2);
      }
      // Small oval mode indicator pips
      oval(96, 125, 3.2, 3.2, 2);
      oval(106, 125, 3.2, 3.2, 1);
    }, 1);

    // Side oval ear handles for BOTH transparent steaming tiers
    for (const cy of [62, 88]) {
      paintLayer(() => {
        oval(28, cy, 8, 5, (x, y, u, v) => {
          if (Math.hypot(u, v) < 0.48) return 0;
          return ink(clamp(0.18 + v * 0.32, 0, 0.78), x, y);
        });
        oval(128, cy, 8, 5, (x, y, u, v) => {
          if (Math.hypot(u, v) < 0.48) return 0;
          return ink(clamp(0.38 + v * 0.3, 0.1, 0.85), x, y);
        });
      }, 2);
    }

    // Two stacked clear steaming trays with visible steamed food shapes inside
    for (const [tier, yTop, yBot] of [[0, 77, 104], [1, 51, 77]]) {
      paintLayer(() => {
        // Tray body (clear plastic look: airy white with crisp vertical ribs + curved sheen)
        trayBand(yTop, yBot, 45, 43, (x, y, nx, p) => {
          let d = 0.04 + Math.max(0, nx * 0.25);
          // Steamed veggies/buns dimly visible inside each tray
          if (tier === 0) {
            // Bottom tray: two plump steamed buns + leafy corner
            const b1 = Math.hypot((nx + 0.35) * 1.9, (p - 0.62) * 2.2);
            const b2 = Math.hypot((nx - 0.22) * 1.9, (p - 0.66) * 2.1);
            if (b1 < 0.9) d = Math.max(d, b1 < 0.45 ? 0.12 : 0.32 + b1 * 0.22);
            if (b2 < 0.85) d = Math.max(d, b2 < 0.4 ? 0.16 : 0.38 + b2 * 0.24);
            // Tiny dark leaf/broccoli shadow cluster right
            if (nx > 0.35 && nx < 0.78 && p > 0.38 && p < 0.85) {
              d = Math.max(d, 0.46 + (((x + y) & 1) ? 0.18 : 0));
            }
          } else {
            // Top tray: bright round dumplings & hatched carrot/corn slices
            const c1 = Math.hypot((nx + 0.38) * 2.2, (p - 0.62) * 2.2);
            const c2 = Math.hypot((nx - 0.05) * 2.0, (p - 0.56) * 2.1);
            const c3 = Math.hypot((nx - 0.44) * 2.2, (p - 0.66) * 2.1);
            if (c1 < 0.82) d = Math.max(d, 0.42 + (((x + y) % 3 === 0) ? 0.2 : 0));
            if (c2 < 0.85) d = Math.max(d, c2 < 0.45 ? 0.1 : 0.28);
            if (c3 < 0.8) d = Math.max(d, 0.52 + (((x - y) % 3 === 0) ? 0.18 : 0));
          }
          // Subtle glass wall vertical highlight streak left-center
          if (nx > -0.62 && nx < -0.44) d = 0.0;
          // Crisp darker vertical glass wall reflection near right edge
          if (nx > 0.72 && nx < 0.84) d = Math.max(d, 0.56);
          if (nx > 0.86) d = 0.12;
          // Subtle horizontal condensation rim line
          if (p < 0.1 || p > 0.9) d = Math.max(d, 0.28);
          return ink(clamp(d, 0, 0.88), x, y);
        });
        // Crisp horizontal separation bead line between trays
        for (let x = 34; x <= 122; x++) {
          const u = (x - 78) / 45;
          const sy = Math.round(yBot - 1 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.5);
          dot(x, sy, 2);
        }
      }, 2);
    }

    // Domed clear lid
    paintLayer(() => {
      for (let y = 34; y <= 52; y++) {
        const p = (y - 34) / 18;
        const hw = Math.sqrt(Math.max(0, 1 - (1 - p) * (1 - p))) * 44;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nx = (x - 78) / (hw || 1);
          let d = 0.04 + Math.max(0, nx * 0.26) + (1 - p) * 0.08;
          // Curved bright white glass specular arc on left
          if (nx > -0.66 && nx < -0.42 && p > 0.16 && p < 0.85) d = 0.0;
          // Crisp cool shading band on right dome wall
          if (nx > 0.58 && nx < 0.82) d = Math.max(d, 0.44);
          if (p > 0.84) d = 0.28 + Math.max(0, nx * 0.35);
          dot(x, y, ink(clamp(d, 0, 0.85), x, y));
        }
      }
      // Curved bottom lip of lid
      for (let x = 34; x <= 122; x++) {
        const u = (x - 78) / 44;
        const sy = Math.round(52 + Math.sqrt(Math.max(0, 1 - u * u)) * 3);
        dot(x, sy, 2);
      }
    }, 2);

    // Lid top handle knob
    paintLayer(() => {
      oval(78, 32, 11, 4.2, (x, y, u, v) => {
        let d = 0.16 + u * 0.22 + v * 0.26;
        if (u < -0.3 && v < -0.2) return 1;
        return ink(clamp(d, 0, 0.8), x, y);
      });
    }, 2);
  }

  function drawSteamPuff(cx, cy, r, fade) {
    if (r < 2) return;
    paintLayer(() => {
      oval(cx, cy, r, r * 0.86, (x, y, u, v) => {
        if (fade > 0.65) return ink(0.08, x, y);
        if (v > 0.42) return ink(0.22 + v * 0.14, x, y);
        return 1;
      });
    }, 1);
  }

  function drawScene(t) {
    const phase = (t / 48) * Math.PI * 2;
    // Blinking power indicator light on base (alternating crisp white/black shimmer)
    const glow = Math.sin(phase * 2) > 0;
    oval(87, 125, 2.8, 2.8, glow ? 1 : 2);
    if (glow) { dot(87, 121, 2); dot(87, 129, 2); }

    // Internal gentle rising misty steam bands visible through the 2 clear trays
    for (let tier = 0; tier < 2; tier++) {
      const yMin = tier === 0 ? 79 : 53;
      const yMax = tier === 0 ? 101 : 74;
      for (let i = 0; i < 3; i++) {
        const prog = ((t / 48) + i / 3 + tier * 0.2) % 1;
        const py = yMax - prog * (yMax - yMin);
        const px = 56 + i * 22 + Math.sin(prog * 6 + i * 2) * 5;
        const rx = 6 + Math.sin(prog * Math.PI) * 5;
        const ry = 3 + Math.sin(prog * Math.PI) * 2.5;
        for (let y = Math.floor(py - ry); y <= Math.ceil(py + ry); y++) {
          if (y < yMin || y > yMax) continue;
          for (let x = Math.floor(px - rx); x <= Math.ceil(px + rx); x++) {
            const u = (x - px) / rx, v = (y - py) / ry;
            if (u * u + v * v <= 1 && ((x + y) & 1) === 0) dot(x, y, 1);
          }
        }
      }
    }

    // Three graceful rising steam plumes curling upward from the top lid vents!
    for (let s = 0; s < 3; s++) {
      const bx = 56 + s * 22;
      for (let k = 0; k < 4; k++) {
        const prog = ((t / 48) + k * 0.25 + s * 0.14) % 1;
        const py = 35 - prog * 23;
        const px = bx + Math.sin(prog * Math.PI * 2.2 + s * 1.9) * (3 + prog * 4);
        const r = Math.sin(prog * Math.PI) * (s === 1 ? 6.2 : 4.8) + 1.4;
        if (py > 10 && py < 34) drawSteamPuff(px, py, r, prog);
      }
    }
    // Cute tiny crisp white glint star on lid dome
    if (t < 18) {
      const r = Math.round(4 * Math.sin((t / 18) * Math.PI));
      if (r >= 2) {
        const gx = 52, gy = 43;
        paintLayer(() => {
          for (let i = -r; i <= r; i++) { dot(gx + i, gy, 1); dot(gx, gy + i, 1); }
        }, 1);
      }
    }
  }

  buildSteamer();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_steamer_mono;
},
function(){
const app_panel_heater_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildHeater() {
    // Support arched feet underneath the slim panel body
    for (const fx of [43, 107]) {
      paintLayer(() => {
        poly([[fx - 8, 118], [fx + 8, 118], [fx + 14, 134], [fx - 14, 134]], (x, y) => {
          const p = (y - 118) / 16;
          return ink(clamp(0.18 + p * 0.24 + (x > fx + 2 ? 0.22 : 0), 0.05, 0.85), x, y);
        });
        rrect(fx - 16, 132, fx + 16, 137, 2, (x, y) => {
          return y < 134 ? 1 : ink(0.75, x, y);
        });
        // Rubber gripper pads
        rrect(fx - 16, 136, fx - 10, 138, 1, 2);
        rrect(fx + 10, 136, fx + 16, 138, 1, 2);
      }, 2);
    }

    // Main slim white heater body with 3/4 shaded right depth side wall
    paintLayer(() => {
      // Shaded right side panel (cross-hatched for crisp boxy depth!)
      poly([[114, 57], [131, 61], [131, 121], [114, 125]], (x, y) => {
        const u = (x - 114) / 17;
        let d = 0.42 + u * 0.22 + ((y - 57) / 68) * 0.14;
        if (((x + y) % 3) === 0) d += 0.18;
        return ink(clamp(d, 0.2, 0.92), x, y);
      });
      // Top thin beveled lip
      poly([[30, 56], [114, 56], [130, 61], [44, 61]], 1);
      // Clean white front panel
      rrect(25, 57, 117, 126, 7, (x, y) => {
        const u = (x - 25) / 92, v = (y - 57) / 69;
        let d = 0.02 + Math.max(0, u * 0.08 + v * 0.12);
        if (x < 30 || y < 62) d = 0.0; // crisp sunlit bezel rim
        if (v > 0.85) d = 0.22 + u * 0.18;
        if (u > 0.92) d = 0.36;
        return ink(clamp(d, 0, 0.72), x, y);
      });
      // Crisp vertical inner seam dividing front panel & right corner edge
      for (let y = 60; y <= 123; y++) dot(116, y, 2);
      // Subtle molded lower recessed crease
      for (let x = 32; x <= 110; x++) dot(x, 116, ink(0.35, x, 116));
      for (let x = 32; x <= 110; x++) dot(x, 117, 1);

      // Horizontal heat-radiation louver grille slits (6 dark slots)
      for (let row = 0; row < 6; row++) {
        const ry = 69 + row * 7;
        // Dark recessed slot opening
        rrect(36, ry, 106, ry + 3, 1, (x, y) => {
          if (y === ry) return 2;
          return y === ry + 3 ? ink(0.55, x, y) : ink(0.76, x, y);
        });
        // Crisp bright white rib reflection below each slit
        for (let x = 36; x <= 106; x++) dot(x, ry + 4, 1);
      }

      // Small thermostat knob & vents on shaded right side wall
      oval(123, 104, 3.8, 5.2, (x, y, u, v) => {
        if (u < -0.2) return 1;
        return ink(clamp(0.45 + u * 0.3, 0.2, 0.88), x, y);
      });
      for (let k = 0; k < 3; k++) dot(123, 76 + k * 4, 2);
    }, 3);
  }

  function drawWarmth(t) {
    const phase = (t / 36) * Math.PI * 2;
    // Soft glowing flicker alternating inside the heat radiation slits
    for (let row = 0; row < 6; row++) {
      const ry = 69 + row * 7 + 1;
      for (let x = 39; x <= 103; x += 4) {
        const wave = Math.sin(phase * 2 - row * 0.7 + x * 0.13);
        if (wave > 0.25) {
          dot(x, ry, 1);
          dot(x + 1, ry, 1);
          if (wave > 0.65) dot(x, ry + 1, 1);
        }
      }
    }

    // Power indicator dot pulsing softly at bottom right of front panel
    const lit = Math.sin(phase * 2) > -0.2;
    oval(106, 121, 2.5, 2.5, lit ? 1 : 2);
    dot(106, 118, 2); dot(106, 124, 2); dot(103, 121, 2); dot(109, 121, 2);

    // 4 graceful rising wavy warm-air ribbons ascending above the heater!
    const cols = [44, 63, 82, 100];
    for (let c = 0; c < cols.length; c++) {
      const baseX = cols[c];
      const off = c * 1.65;
      paintLayer(() => {
        for (let step = 0; step <= 32; step++) {
          const p = step / 32;
          const y = 52 - p * 34;
          // Shift wave crest continuously upward for flowing warmth!
          const sway = Math.sin(p * Math.PI * 2.4 - phase + off) * (3.2 + p * 1.4);
          const x = baseX + sway;
          const halfW = Math.sin(p * Math.PI) * 3.8 + 0.8;
          if (halfW < 1.1) continue;
          const xi = Math.round(x), yi = Math.round(y);
          const hw = Math.round(halfW);
          for (let dx = -hw; dx <= hw; dx++) {
            // Cozy warm ribbon tone: bright white core with delicate stippled warm edges!
            const edgeRatio = Math.abs(dx) / (hw || 1);
            if (edgeRatio < 0.45) dot(xi + dx, yi, 1);
            else dot(xi + dx, yi, ink(0.32 + ((step + c) & 1) * 0.14, xi + dx, yi));
          }
        }
      }, 1);
    }
  }

  buildHeater();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawWarmth(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_panel_heater_mono;
},
function(){
const app_fridge_two_door_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildFridge() {
    // Dark caster wheels / leveling feet
    paintLayer(() => {
      oval(55, 138, 6.2, 4.5, 2);
      oval(108, 138, 6.8, 4.8, 2);
      rrect(47, 134, 114, 139, 1, 2);
    }, 1);

    // Main fridge cabinet (3/4 silver-white body)
    paintLayer(() => {
      // Shaded right depth side wall with crisp cross-hatching
      poly([[99, 17], [118, 23], [118, 131], [99, 136]], (x, y) => {
        const u = (x - 99) / 19;
        let d = 0.44 + u * 0.24 + ((y - 17) / 119) * 0.14;
        if (((x + y) % 3) === 0) d += 0.16;
        if (y > 76 && y < 79) d = 0.85;
        return ink(clamp(d, 0.22, 0.94), x, y);
      });
      // Top bevel cap
      poly([[46, 17], [99, 17], [117, 23], [60, 23]], 1);

      // Front doors: upper freezer (y=19..71), lower main fridge (y=74..134)
      rrect(43, 19, 100, 71, 5, (x, y) => {
        const u = (x - 43) / 57, v = (y - 19) / 52;
        // Brushed silver-white diagonal sheen gradient
        let d = 0.04 + Math.max(0, u * 0.22 + v * 0.1);
        const band = u * 0.85 + v * 0.35;
        if (band > 0.22 && band < 0.42) d = 0.0;
        if (u < 0.1) d = 0.0;
        if (u > 0.88) d = 0.34 + v * 0.12;
        if (v > 0.9) d = 0.44;
        return ink(clamp(d, 0, 0.82), x, y);
      });
      rrect(43, 75, 100, 134, 5, (x, y) => {
        const u = (x - 43) / 57, v = (y - 75) / 59;
        let d = 0.08 + Math.max(0, u * 0.24 + v * 0.14);
        const band = u * 0.8 + v * 0.38;
        if (band > 0.2 && band < 0.36) d = 0.0;
        if (u < 0.1) d = 0.0;
        if (u > 0.88) d = 0.38 + v * 0.12;
        if (v > 0.9) d = 0.5;
        return ink(clamp(d, 0, 0.85), x, y);
      });
      // Deep recessed divider seam between upper & lower doors
      rrect(44, 71, 99, 74, 0, 2);
      // Right vertical bevel outline
      for (let y = 21; y <= 132; y++) dot(100, y, 2);
    }, 3);

    // Sleek vertical recessed door handles (separate layer so outline stays crisp)
    paintLayer(() => {
      rrect(89, 44, 94, 65, 2, (x, y) => x < 91 ? 1 : ink(0.55, x, y));
      rrect(89, 84, 94, 107, 2, (x, y) => x < 91 ? 1 : ink(0.55, x, y));
    }, 1);

    // Cute heart magnet on upper freezer door (dark hatched red-tone heart + drop shadow + highlight)
    for (let y = -7; y <= 9; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = x / 6.2, v = -(y - 1) / 5.8;
        const eq = Math.pow(u * u + v * v - 1, 3) - u * u * v * v * v;
        if (eq <= 0) dot(62 + x, 40 + y, 2);
      }
    }
    paintLayer(() => {
      for (let y = -7; y <= 9; y++) {
        for (let x = -8; x <= 8; x++) {
          const u = x / 6.2, v = -(y - 1) / 5.8;
          const eq = Math.pow(u * u + v * v - 1, 3) - u * u * v * v * v;
          if (eq <= 0) {
            let d = 0.56 + u * 0.2 - v * 0.18;
            if (u < -0.25 && v > 0.12 && v < 0.62) { dot(61 + x, 39 + y, 1); continue; }
            if (((x + y) % 3) === 0) d += 0.2;
            dot(61 + x, 39 + y, ink(clamp(d, 0.16, 0.94), 61 + x, 39 + y));
          }
        }
      }
    }, 2);

    // Cute 5-point star magnet on upper freezer door (bright stippled warm yellow-tone star!)
    paintLayer(() => {
      const sx = 75, sy = 55, pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const r = i & 1 ? 3.8 : 8.2;
        pts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
      }
      poly(pts, (x, y) => {
        const d = 0.18 + (x - sx) * 0.03 + (y - sy) * 0.03;
        return ink(clamp(d, 0, 0.55), x, y);
      });
      dot(sx - 2, sy - 2, 1); dot(sx - 1, sy - 2, 1);
    }, 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, 1); dot(cx, cy + i, 1); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k) dot(cx + dx, cy + dy, 1);
        }
      }
    }, 2);
  }

  function drawScene(t) {
    // Sweeping crisp cool specular sheen band gliding diagonally across both doors!
    const sweep = ((t / 48) * 185) - 35;
    for (let y = 22; y <= 131; y++) {
      if (y >= 70 && y <= 75) continue;
      for (let x = 46; x <= 97; x++) {
        if (x >= 87 && x <= 95 && ((y >= 42 && y <= 67) || (y >= 82 && y <= 109))) continue;
        // Skip heart & star magnets
        if (x >= 52 && x <= 70 && y >= 31 && y <= 49) continue;
        if (x >= 66 && x <= 84 && y >= 46 && y <= 64) continue;
        const d = Math.abs((x * 0.8 + y * 0.7) - sweep);
        if (d < 4.5) dot(x, y, 1);
      }
    }
    // Cold frost-crystal sparkle glints twinkling around the fridge!
    const p1 = Math.sin(Math.max(0, Math.min(1, (t - 2) / 22)) * Math.PI);
    const p2 = Math.sin(Math.max(0, Math.min(1, ((t + 20) % 48) / 20)) * Math.PI);
    const p3 = Math.sin(Math.max(0, Math.min(1, ((t + 36) % 48) / 16)) * Math.PI);
    drawSparkle(28, 38, Math.round(p1 * 10));
    drawSparkle(128, 52, Math.round(p2 * 7));
    drawSparkle(56, 98, Math.round(p3 * 5));
    // Crisp cool air diamond motif beside upper-left sparkle
    if (p1 > 0.35) {
      const rx = 28, ry = 38;
      for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
        dot(rx + dx, ry + dy, 2);
        dot(rx + dx + (dx > 0 ? -1 : 1), ry + dy + (dy > 0 ? -1 : 1), 1);
      }
    }
  }

  buildFridge();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_fridge_two_door_mono;
},
function(){
const app_washing_machine_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildShell() {
    // Low rubber feet
    paintLayer(() => {
      rrect(36, 132, 49, 138, 2, 2);
      rrect(98, 132, 111, 138, 2, 2);
      rrect(114, 129, 125, 135, 2, 2);
    }, 1);

    // 3/4 Washing machine body
    paintLayer(() => {
      // Shaded right depth side panel
      poly([[111, 20], [129, 26], [129, 126], [111, 133]], (x, y) => {
        const u = (x - 111) / 18;
        let d = 0.42 + u * 0.24 + ((y - 20) / 113) * 0.14;
        if (((x + y) % 3) === 0) d += 0.18;
        return ink(clamp(d, 0.22, 0.94), x, y);
      });
      // Top bevel lid
      poly([[33, 20], [111, 20], [128, 26], [46, 26]], 1);
      // Clean white front panel
      rrect(28, 22, 112, 133, 6, (x, y) => {
        const u = (x - 28) / 84, v = (y - 22) / 111;
        let d = 0.02 + Math.max(0, u * 0.1 + v * 0.08);
        if (x < 34 || y < 27) d = 0.0;
        if (u > 0.9) d = 0.34;
        if (v > 0.9) d = 0.42;
        return ink(clamp(d, 0, 0.78), x, y);
      });
      // Right front vertical edge line
      for (let y = 24; y <= 130; y++) dot(112, y, 2);
      // Upper control panel divider seam
      for (let x = 29; x <= 111; x++) { dot(x, 45, 2); dot(x, 46, 1); }
      // Detergent drawer seam (left of control strip)
      rrect(35, 28, 59, 41, 2, (x, y) => y < 31 ? 1 : ink(0.06, x, y));
      for (let x = 35; x <= 59; x++) dot(x, 41, 2);
      for (let y = 28; y <= 41; y++) dot(59, y, 2);
      // Drawer finger lip
      rrect(40, 35, 54, 38, 1, 2);

      // Graphic LED display strip (NO text — crisp minimal status bars!)
      rrect(84, 29, 106, 39, 2, (x, y) => {
        if (y === 30 || x === 85) return 2;
        return ink(0.68, x, y);
      });
      rrect(88, 32, 95, 36, 0, 1);
      rrect(98, 32, 103, 36, 0, (x, y) => ink(0.25, x, y));

      // Lower front drain filter panel seam
      for (let x = 35; x <= 105; x++) dot(x, 118, ink(0.35, x, 118));
      rrect(87, 121, 104, 129, 2, (x, y) => {
        if (x === 87 || y === 121 || x === 104 || y === 129) return 2;
        return ink(0.08, x, y);
      });
    }, 3);

    // Program rotary dial knob (separate layer)
    paintLayer(() => {
      oval(72, 34, 6.2, 6.2, (x, y, u, v) => {
        if (u < -0.25 && v < -0.25) return 1;
        return ink(clamp(0.28 + u * 0.3 + v * 0.3, 0, 0.85), x, y);
      });
      for (let i = 0; i < 4; i++) dot(72 + Math.round(i * 0.6), 34 - i, 2);
    }, 1);

    // Outer chrome porthole bezel (thick high-contrast metallic ring!)
    paintLayer(() => {
      oval(70, 82, 33, 33, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.72) return 2; // dark rubber inner ring gasket
        const ang = Math.atan2(v, u);
        // Classic chrome alternating white/dark bands around ring
        let d = 0.25 + Math.sin(ang * 2 - 0.8) * 0.38;
        if (r > 0.9 && v > 0.1) d += 0.25;
        if (u < -0.45 && v < -0.35) d = 0.0;
        if (r > 0.76 && r < 0.83) d += 0.32;
        return ink(clamp(d, 0, 0.94), x, y);
      });
      // Door handle latch notch on right side of bezel
      rrect(96, 76, 102, 88, 2, (x, y) => y < 81 ? 1 : 2);
    }, 2);
  }

  function drawDrum(t) {
    const cx = 70, cy = 82, rIn = 23;
    const phase = (t / 36) * Math.PI * 2;
    // Tiny 1px wash vibration subtly on half-beats
    const vib = (t % 6 === 0) ? 1 : 0;

    // Dark recessed inner drum cavity with subtle rotating metal drum perforations
    for (let y = cy - rIn; y <= cy + rIn; y++) {
      for (let x = cx - rIn; x <= cx + rIn; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > rIn * rIn) continue;
        // Swirling dark wash water base
        const a = Math.atan2(dy, dx) - phase;
        const r = Math.hypot(dx, dy);
        let d = 0.72 + Math.sin(a * 3 + r * 0.18) * 0.14;
        if (dy < -8) d -= 0.14;
        dot(x, y, ink(clamp(d, 0.45, 0.96), x, y));
      }
    }

    // 3 tumbling clothes items orbiting smoothly inside the round porthole!
    const items = [
      { ang: phase, dist: 10.5, rx: 10, ry: 7, kind: 0 },        // crisp white shirt fold
      { ang: phase + 2.1, dist: 10.5, rx: 9.5, ry: 7.5, kind: 1 }, // striped cloth/towel
      { ang: phase + 4.2, dist: 10.0, rx: 9, ry: 6.5, kind: 2 }    // hatched dark sock/denim
    ];
    for (const it of items) {
      const ix = cx + Math.cos(it.ang) * it.dist;
      const iy = cy + Math.sin(it.ang) * it.dist + vib * 0.4;
      const rot = it.ang * 1.4;
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.floor(iy - 11); y <= Math.ceil(iy + 11); y++) {
        for (let x = Math.floor(ix - 11); x <= Math.ceil(ix + 11); x++) {
          const dcx = x - cx, dcy = y - cy;
          if (dcx * dcx + dcy * dcy >= (rIn - 0.8) * (rIn - 0.8)) continue;
          const dx = x - ix, dy = y - iy;
          const u = (dx * ca + dy * sa) / it.rx;
          const v = (-dx * sa + dy * ca) / it.ry;
          const rr = u * u + v * v;
          if (rr > 1) continue;
          if (rr > 0.82) { dot(x, y, 2); continue; } // crisp outline around cloth
          if (it.kind === 0) {
            // Crisp white shirt with dark crease line
            dot(x, y, (Math.abs(v) < 0.16 && u > -0.6 && u < 0.6) ? 2 : ink(0.06 + v * 0.18, x, y));
          } else if (it.kind === 1) {
            // Crisp striped towel rotating with the cloth
            const stripe = (Math.floor((u + 1.2) * 3.2) & 1);
            dot(x, y, stripe ? 1 : ink(0.55, x, y));
          } else {
            // Medium-dark cross-hatched denim/knit garment
            const d = 0.48 + (((x + y) % 3 === 0) ? 0.22 : 0);
            dot(x, y, ink(d, x, y));
          }
        }
      }
    }

    // Swirling bubbly white soap suds cresting around inside the drum!
    for (let i = 0; i < 8; i++) {
      const a = phase + i * 0.78;
      const dist = 14 + Math.sin(phase * 2 + i * 1.3) * 4;
      const bx = cx + Math.cos(a) * dist;
      const by = cy + Math.sin(a) * dist;
      const br = 3.2 + (i % 3) * 1.1;
      for (let y = Math.floor(by - br - 1); y <= Math.ceil(by + br + 1); y++) {
        for (let x = Math.floor(bx - br - 1); x <= Math.ceil(bx + br + 1); x++) {
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) >= rIn * rIn) continue;
          const d2 = (x - bx) * (x - bx) + (y - by) * (y - by);
          if (d2 <= br * br) dot(x, y, 1);
          else if (d2 <= (br + 1.1) * (br + 1.1)) dot(x, y, 2);
        }
      }
    }

    // Crisp curved glass dome sheen arcs sweeping across upper-left of porthole!
    for (let a = 3.4; a < 4.7; a += 0.04) {
      const gx = cx + Math.cos(a) * 16;
      const gy = cy + Math.sin(a) * 16;
      dot(Math.round(gx), Math.round(gy), 1);
      dot(Math.round(gx + 1), Math.round(gy + 1), 1);
      dot(Math.round(gx + 2), Math.round(gy + 1), 1);
    }
    // Small lower-right secondary glass glint
    for (let a = 0.4; a < 1.1; a += 0.06) {
      dot(Math.round(cx + Math.cos(a) * 17), Math.round(cy + Math.sin(a) * 17), 1);
    }
    // Tiny wash status pip blinking on control panel
    const lit = (t % 12) < 6;
    oval(100.5, 34, 2, 2, lit ? 1 : 2);
  }

  buildShell();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawDrum(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_washing_machine_mono;
},
function(){
const app_humidifier_mist_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  // Smooth teardrop humidifier silhouette half-width profile
  function bodyHalfWidth(p) {
    // p=0 at nozzle neck (y=58), p=1 at rounded bottom (y=134)
    if (p < 0.14) return 10 + p * 40;
    if (p < 0.65) {
      const q = (p - 0.14) / 0.51;
      return 15.6 + Math.pow(Math.sin(q * Math.PI * 0.5), 1.15) * 31.4;
    }
    const q = (p - 0.65) / 0.35;
    return 47 - Math.pow(q, 1.8) * 14;
  }

  function buildBody() {
    // Small base foot pad shadow
    paintLayer(() => {
      oval(78, 134, 34, 7.2, 2);
    }, 1);

    // Main teardrop glossy white ceramic body
    paintLayer(() => {
      const yTop = 58, yBot = 133;
      for (let y = yTop; y <= yBot; y++) {
        const p = (y - yTop) / (yBot - yTop);
        const hw = bodyHalfWidth(p);
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nx = (x - 78) / (hw || 1);
          // Smooth spherical-conical light shading: clean bright white left, soft Bayer shadow right!
          let d = 0.02 + Math.max(0, (nx + 0.15) * 0.42) + Math.max(0, p - 0.62) * 0.35;
          // Crisp glossy banana highlight streak on upper-left curve
          if (nx > -0.68 && nx < -0.34 && p > 0.2 && p < 0.72) d = 0.0;
          // Subtle soft mid-reflection rim along far right edge
          if (nx > 0.86 && p > 0.28 && p < 0.78) d = 0.26;
          // Lower rim crease shadow near base
          if (p > 0.88) d = 0.38 + Math.max(0, nx * 0.25);
          // Subtle neck crease under nozzle
          if (p < 0.08) d = 0.36 + Math.max(0, nx * 0.35);
          dot(x, y, ink(clamp(d, 0, 0.88), x, y));
        }
      }

      // Front rounded base flat ellipse curve
      oval(78, 131, 33, 6.5, (x, y, u, v) => {
        if (v < 0.1) return ink(clamp(0.14 + Math.max(0, u * 0.24), 0, 0.6), x, y);
        return ink(clamp(0.42 + u * 0.18 + v * 0.24, 0.2, 0.88), x, y);
      });

      // Tiny recessed circular touch power button on lower front belly
      oval(78, 125, 4.2, 3.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.7) return 2;
        return 1;
      });
      dot(78, 125, 2);

      // Sleek curved LED band bezel wrapping across lower belly
      for (let x = 33; x <= 123; x++) {
        const u = (x - 78) / 45.5;
        if (Math.abs(u) > 0.99) continue;
        const cy = 109 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.8;
        const iy = Math.round(cy);
        dot(x, iy - 3, 2);
        dot(x, iy + 3, 2);
        for (let dy = -2; dy <= 2; dy++) {
          dot(x, iy + dy, ink(0.54 + Math.abs(dy) * 0.12 + Math.abs(u) * 0.12, x, iy + dy));
        }
      }

      // Top dark recessed oval mist nozzle well
      oval(78, 58, 10.2, 4.4, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.65) return 2;
        return ink(clamp(0.28 + v * 0.3, 0, 0.82), x, y);
      });
    }, 3);
  }

  function drawMistAndLight(t) {
    const phase = (t / 48) * Math.PI * 2;
    // Animated glowing blue LED wave traveling smoothly across the curved front strip!
    const pulseX = Math.sin(phase * 2) * 32;
    for (let x = 35; x <= 121; x++) {
      const u = (x - 78) / 45.5;
      const cy = Math.round(109 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.8);
      const dist = Math.abs((x - 78) - pulseX);
      if (dist < 15) {
        dot(x, cy - 1, 1);
        dot(x, cy, 1);
        if (dist < 8) dot(x, cy + 1, 1);
      } else if (((x + t) & 3) === 0) {
        dot(x, cy, 1);
      }
    }
    // Cute soft sparkle halo near lit strip peak
    if (Math.sin(phase * 2) > 0.2 || Math.sin(phase * 2) < -0.2) {
      const sx = Math.round(78 + pulseX), sy = Math.round(109 + Math.sqrt(Math.max(0, 1 - Math.pow(pulseX / 45.5, 2))) * 5.8);
      for (let i = -3; i <= 3; i++) { dot(sx + i, sy, 1); dot(sx, sy + i, 1); }
    }

    // Billowing fine white mist puffs rising continuously from the top nozzle!
    const puffs = [
      { off: 0.00, drift: -1.1, maxR: 9.5 },
      { off: 0.17, drift:  0.9, maxR: 10.5 },
      { off: 0.34, drift: -0.4, maxR: 11.2 },
      { off: 0.51, drift:  1.2, maxR: 9.8 },
      { off: 0.68, drift: -0.9, maxR: 10.4 },
      { off: 0.84, drift:  0.5, maxR: 8.6 }
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const prog = ((t / 48) + pf.off) % 1;
      const py = 56 - prog * 40;
      const px = 78 + pf.drift * prog * 13 + Math.sin(prog * Math.PI * 2 + i) * 3;
      const r = 3.2 + Math.sin(prog * Math.PI) * (pf.maxR - 3.2);
      if (py < 13 || r < 2.2) continue;
      paintLayer(() => {
        oval(px, py, r * 1.12, r * 0.9, (x, y, u, v) => {
          // Dissolving airy stippled cloud near upper peak, crisp bright white puff near nozzle
          if (prog > 0.72) {
            if (bayer(x, y) > (prog - 0.65) * 1.8) return 1;
            return 0;
          }
          if (v > 0.48) return ink(0.18 + v * 0.12, x, y);
          return 1;
        });
      }, prog > 0.78 ? 1 : 2);
    }
    // Cute tiny crisp mist droplets floating at sides
    const dp = (t / 48) * Math.PI * 2;
    for (let k = 0; k < 2; k++) {
      const pr = ((t / 48) + k * 0.5) % 1;
      const dx = 78 + (k === 0 ? -19 - pr * 6 : 19 + pr * 6);
      const dy = 44 - pr * 22 + Math.sin(dp + k * 3) * 2;
      if (dy > 16 && dy < 46) {
        paintLayer(() => oval(dx, dy, 2.0, 2.0, 1), 1);
      }
    }
  }

  buildBody();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);
    drawMistAndLight(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_humidifier_mist_mono;
},
function(){
const app_toaster_pop_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function drawToast(cx, yBot, w, h, darker) {
    const hw = w / 2;
    paintLayer(() => {
      // Rounded dome loaf top
      oval(cx, yBot - h + 10, hw + 3, 12.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.72) return ink(darker ? 0.82 : 0.68, x, y); // crisp toasted crust
        let d = (darker ? 0.36 : 0.24) + u * 0.14 + v * 0.1;
        if (hash(x >> 1, y >> 1) > 0.84) d += 0.24; // porous toasted bread crumb
        return ink(clamp(d, 0.08, 0.9), x, y);
      });
      // Rectangular bread body
      rrect(Math.round(cx - hw), Math.round(yBot - h + 11), Math.round(cx + hw), Math.round(yBot), 3, (x, y) => {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 0.82) {
          // Thick golden-brown side crust
          return ink(clamp(0.62 + (((x + y) % 3 === 0) ? 0.2 : 0), 0.4, 0.92), x, y);
        }
        let d = (darker ? 0.38 : 0.22) + nx * 0.14;
        // Toasted golden diagonal grid specks & soft bread pore texture
        if (hash(x >> 1, y >> 1) > 0.86) d += 0.26;
        if (nx > -0.45 && nx < -0.15 && y < yBot - 14) d -= 0.1;
        return ink(clamp(d, 0.06, 0.88), x, y);
      });
      // Crisp bright melted-butter sheen pat on front slice
      if (!darker) {
        rrect(Math.round(cx - 5), Math.round(yBot - h + 16), Math.round(cx + 5), Math.round(yBot - h + 22), 2, 1);
      }
    }, 2);
  }

  function drawScene(t) {
    // Cheerful spring pop-up cycle across 24 frames!
    // Frames 0..7 resting low, 8..11 snap high with overshoot, 12..19 bob/settle high, 20..23 drop back down
    let lift = 0, leverDrop = 0, spark = 0;
    if (t < 6) {
      lift = 0;
      leverDrop = 10;
    } else if (t < 9) {
      const p = (t - 6) / 3;
      lift = Math.round(p * 26);
      leverDrop = Math.round((1 - p) * 10);
      spark = p > 0.5 ? 1 : 0;
    } else if (t < 13) {
      const p = (t - 9) / 4;
      lift = 26 - Math.round(Math.sin(p * Math.PI) * 5);
      spark = 1;
    } else if (t < 18) {
      lift = 21 + Math.round(Math.sin((t - 13) / 5 * Math.PI) * 2);
    } else {
      const p = (t - 18) / 6;
      lift = Math.round((1 - p) * 21);
      leverDrop = Math.round(p * 10);
    }

    // Back toast slice pops slightly out of sync for playful depth!
    const lift2 = Math.max(0, lift + (t >= 7 && t < 17 ? 3 : 0));

    // Draw dark recessed toast slots first (visible behind bread)
    const slotY = 72;

    // Two toasted bread slices emerging from the toaster top slots!
    drawToast(82, slotY + 12 - lift2, 42, 42, true);
    drawToast(66, slotY + 15 - lift, 44, 42, false);

    // Pop-up toaster rubber feet & chrome bottom base tray
    paintLayer(() => {
      oval(42, 134, 7.5, 4.2, 2);
      oval(104, 134, 7.5, 4.2, 2);
      oval(122, 129, 6.2, 3.8, 2);
      // Chrome lower base rim
      rrect(26, 118, 125, 132, 4, (x, y) => {
        if (y < 122) return 1;
        return ink(clamp(0.42 + ((x - 26) / 99) * 0.25 + ((y - 122) / 10) * 0.22, 0.2, 0.92), x, y);
      });
    }, 2);

    // Main retro rounded cream toaster body (3/4 view with right dark side wall)
    paintLayer(() => {
      // Shaded right depth side panel
      rrect(98, 67, 125, 124, 10, (x, y) => {
        const u = (x - 98) / 27, v = (y - 67) / 57;
        let d = 0.44 + u * 0.2 + v * 0.14;
        if (((x + y) % 3) === 0) d += 0.18;
        return ink(clamp(d, 0.22, 0.92), x, y);
      });
      // Main rounded retro front cream casing
      rrect(25, 67, 112, 124, 16, (x, y) => {
        const u = (x - 25) / 87, v = (y - 67) / 57;
        let d = 0.04 + Math.max(0, u * 0.18 + v * 0.18);
        // Retro cream glossy curved shoulder highlight
        if (v < 0.28 && u > 0.08 && u < 0.72) d = 0.0;
        if (u < 0.1 && v < 0.75) d = 0.0;
        if (v > 0.84) d = 0.34 + u * 0.18;
        if (u > 0.86) d = 0.36 + v * 0.14;
        return ink(clamp(d, 0, 0.84), x, y);
      });
      // Chrome vertical slot seam separating front & side
      for (let y = 76; y <= 122; y++) {
        dot(111, y, 2);
        dot(109, y, 1);
      }
      // Subtle top recessed dark slot lip peeking around bread base
      for (let x = 39; x <= 97; x++) dot(x, 67, 2);

      // Small dark indicator button next to dial
      oval(76, 105, 3.2, 3.2, 2);
      dot(75, 104, 1);
    }, 3);

    // Front retro browning control dial knob (separate layer)
    paintLayer(() => {
      oval(54, 103, 9.2, 9.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.8) return ink(clamp(0.45 + u * 0.25 + v * 0.25, 0.2, 0.88), x, y);
        if (u < -0.2 && v < -0.2) return 1;
        return ink(clamp(0.18 + u * 0.28 + v * 0.26, 0, 0.78), x, y);
      });
      for (let i = 0; i < 5; i++) dot(54 - Math.round(i * 0.4), 103 - i, 2);
    }, 1);

    // Side vertical lever slot track + moving lever handle knob!
    rrect(117, 78, 121, 106, 1, 2);
    const ly = 86 + leverDrop;
    paintLayer(() => {
      rrect(117, ly - 3, 134, ly + 3, 2, (x, y) => y < ly ? 1 : ink(0.45, x, y));
      oval(133, ly, 4.5, 4.8, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return 1;
        return ink(clamp(0.48 + u * 0.25 + v * 0.25, 0.2, 0.9), x, y);
      });
    }, 2);

    // Celebratory pop motion rays & steam curls on spring pop!
    if (spark) {
      paintLayer(() => {
        for (let i = -3; i <= 3; i++) { dot(34 + i, 32, 1); dot(34, 32 + i, 1); }
      }, 1);
      paintLayer(() => {
        for (let i = -4; i <= 4; i++) { dot(116 + i, 28, 1); dot(116, 28 + i, 1); }
      }, 1);
    }
    if (lift >= 14) {
      // Crisp little rising pop speed lines beside toast!
      for (const lx of [35, 111]) {
        for (let y = 52 - (t % 6); y <= 62 - (t % 6); y++) {
          dot(lx, y, 2); dot(lx + 1, y, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_toaster_pop_mono;
},
function(){
const app_hair_dryer_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildDryer() {
    // Hanging loop cord stub at bottom of grip handle
    paintLayer(() => {
      oval(58, 127, 6, 8, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.45) return 0;
        return 2;
      });
    }, 1);

    // Ergonomic angled pistol-grip handle
    paintLayer(() => {
      cap(47, 74, 59, 122, 12.2, 8.6, (x, y, t, ex, ey, r) => {
        const nx = (x - (47 + t * 12)) / (r || 1);
        let d = 0.24 + nx * 0.28 + t * 0.1;
        if (nx < -0.58) d = 0.0;
        if (nx > 0.6) d = 0.56;
        // Molded grip ribs on lower half
        if (t > 0.55 && ((Math.round(y) % 5) === 0)) d = 0.72;
        return ink(clamp(d, 0, 0.9), x, y);
      });
    }, 3);

    // Contrasting power switch slider button on front edge of handle (separate layer)
    paintLayer(() => {
      cap(61, 86, 63, 98, 4.2, 3.8, (x, y, t, ex) => {
        return ink(clamp(0.66 + (ex / 4) * 0.18 + (((x + y) & 1) ? 0.1 : -0.04), 0.3, 0.92), x, y);
      });
      dot(61, 89, 1); dot(61, 90, 1);
    }, 1);

    // Main plump pale-blue rounded cylindrical barrel (angled slightly upward toward right)
    paintLayer(() => {
      cap(39, 64, 88, 56, 21.5, 13.5, (x, y, t, ex, ey, r) => {
        const ny = (y - (64 - t * 8)) / (r || 1);
        // Smooth cylindrical pale-blue tone: crisp white top gloss, soft mid Bayer, dark lower curve!
        let d = 0.24 + ny * 0.34;
        if (ny > -0.78 && ny < -0.38) d = 0.0; // gleaming horizontal specular highlight
        if (ny > 0.55) d = 0.56 + (ny - 0.55) * 0.5;
        if (t > 0.75) d += 0.06;
        // Subtle seam groove ring separating motor cap & nozzle neck
        if (Math.abs(t - 0.28) < 0.025) d = 0.85;
        return ink(clamp(d, 0, 0.94), x, y);
      });

      // Dark contoured concentrator nozzle head on right end
      poly([[84, 42], [100, 41], [103, 66], [86, 70]], (x, y) => {
        const u = (x - 84) / 19;
        const v = (y - 42) / 27;
        let d = 0.62 + u * 0.18 + v * 0.2;
        if (v > 0.16 && v < 0.32 && u < 0.8) d = 0.12; // sharp glossy rim highlight
        if (((x + y) % 3) === 0 && d > 0.35) d += 0.2;
        return ink(clamp(d, 0.06, 0.94), x, y);
      });
      // Dark oval bore opening facing right
      oval(100, 54, 4.8, 12.2, (x, y, u, v) => {
        if (u > -0.2) return 2;
        return ink(0.76, x, y);
      });
    }, 3);

    // Circular rear air-intake mesh grille on left side of barrel!
    paintLayer(() => {
      oval(34, 65, 13.5, 19.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.84) return ink(clamp(0.45 + v * 0.28, 0.2, 0.9), x, y);
        // Fine cross-hatch intake screen mesh!
        if (((x + y) % 4 === 0) || ((x - y + 100) % 4 === 0)) return 2;
        return ink(0.28 + r * 0.22, x, y);
      });
    }, 2);

    // Small crisp metallic sheen rivet on side
    oval(52, 62, 3.2, 3.2, (x, y, u, v) => (u < -0.1 && v < -0.1) ? 1 : 2);
  }

  function drawAirflow(t) {
    const phase = (t / 36) * Math.PI * 2;
    // Short coiled cord wiggle at handle bottom
    for (let i = 0; i < 16; i++) {
      const cy = 128 + i * 0.5 + Math.sin(phase + i * 0.35) * 1.2;
      const cx = 56 - i * 1.3;
      dot(Math.round(cx), Math.round(cy), 2);
      dot(Math.round(cx), Math.round(cy - 1), 2);
      dot(Math.round(cx), Math.round(cy + 1), 2);
    }

    // Dynamic breezy wind wave ribbons blasting rightward from the nozzle!
    const lanes = [-11, 0, 11];
    for (let l = 0; l < lanes.length; l++) {
      const oy = lanes[l];
      const prog = ((t / 36) + l * 0.33) % 1;
      const startX = 107 + prog * 10;
      const len = 24 - prog * 5;
      paintLayer(() => {
        for (let i = 0; i <= len; i++) {
          const p = i / len;
          const x = startX + i;
          if (x > 142) break;
          const spread = oy * (1 + p * 0.65);
          const wave = Math.sin(p * Math.PI * 2.2 - phase * 2 + l * 1.8) * (2.2 + p * 1.6);
          const y = 54 + spread + wave;
          const hw = Math.sin(p * Math.PI) * 1.9 + 0.3;
          for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
            dot(Math.round(x), Math.round(y + dy), 1);
          }
        }
        // Cute breeze curl tip on upper & lower streams
        if (l !== 1 && startX + len < 138) {
          const cx = startX + len;
          const cy = 54 + oy * 1.6 + (l === 0 ? -3 : 3);
          for (let a = 0; a < 4.2; a += 0.35) {
            dot(Math.round(cx + Math.cos(a) * 3.2), Math.round(cy + Math.sin(a) * 2.8), 1);
          }
        }
      }, 1);
    }
    // Quick tiny heat sparkle flecks right outside nozzle
    for (let k = 0; k < 3; k++) {
      const pr = ((t / 36) + k * 0.34) % 1;
      const sx = Math.round(108 + pr * 28);
      const sy = Math.round(45 + k * 9 + Math.sin(pr * 7 + k) * 3);
      if (sx < 140) { dot(sx, sy, 2); dot(sx + 1, sy, 1); dot(sx + 2, sy, 2); }
    }
  }

  buildDryer();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawAirflow(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_hair_dryer_mono;
},
function(){
const app_desk_fan_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }

  const FCX = 68, FCY = 60, FR = 42;

  function buildStand() {
    // Retro mint-green neck stem & rounded trapezoid motor base
    paintLayer(() => {
      // Sturdy neck column
      poly([[59, 98], [77, 98], [80, 118], [56, 118]], (x, y) => {
        const nx = (x - 68) / 10;
        let d = 0.28 + nx * 0.28;
        if (nx < -0.5) d = 0.04;
        return ink(clamp(d, 0, 0.85), x, y);
      });
      // Rounded dome base
      poly([[39, 134], [97, 134], [90, 116], [46, 116]], (x, y) => {
        const nx = (x - 68) / 28, p = (y - 116) / 18;
        let d = 0.28 + nx * 0.24 + p * 0.14;
        if (nx < -0.55 && p < 0.7) d = 0.04;
        if (p > 0.82) d = 0.56;
        return ink(clamp(d, 0, 0.9), x, y);
      });
      oval(68, 133, 29.5, 5.2, (x, y, u, v) => {
        return ink(clamp(0.42 + u * 0.2 + v * 0.28, 0.18, 0.9), x, y);
      });
      // Front tactile speed button bar (3 distinct buttons, NO text!)
      rrect(51, 125, 85, 131, 2, 2);
      rrect(53, 126, 61, 130, 1, 1);
      rrect(64, 126, 72, 130, 1, (x, y) => ink(0.32, x, y));
      rrect(75, 126, 83, 130, 1, (x, y) => ink(0.68, x, y));
    }, 3);

    // Outer circular cage backing rim shadow
    paintLayer(() => {
      oval(FCX, FCY, FR + 1, FR + 1, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.9) return ink(clamp(0.38 + u * 0.25 + v * 0.25, 0.12, 0.9), x, y);
        return ink(clamp(0.76 + v * 0.12, 0.55, 0.95), x, y);
      });
    }, 3);
  }

  function drawFanHead(t) {
    const phase = (t / 24) * Math.PI * 2;
    const rot = phase * 2; // 2 full rapid revolutions per 24-frame loop!

    // Deep dark cage interior + 3 spinning curved blades + radial speed blur arcs
    for (let y = FCY - FR + 4; y <= FCY + FR - 4; y++) {
      for (let x = FCX - FR + 4; x <= FCX + FR - 4; x++) {
        const dx = x - FCX, dy = y - FCY;
        const r = Math.hypot(dx, dy);
        if (r > FR - 4) continue;
        let a = Math.atan2(dy, dx) - rot;
        // Wrap angle cleanly to [-PI, PI]
        a = Math.atan2(Math.sin(a), Math.cos(a));
        let isBlade = false;
        let isTrail = false;
        for (let b = 0; b < 3; b++) {
          const ba = b * (Math.PI * 2 / 3);
          const diff = Math.atan2(Math.sin(a - ba), Math.cos(a - ba));
          // Plump paddle blade widening outward from center
          const bladeW = 0.24 + (r / FR) * 0.34;
          if (r > 8 && r < FR - 6 && Math.abs(diff - r * 0.008) < bladeW) {
            isBlade = true;
            // Bright glossy front edge of blade vs shaded trailing curve
            const edgePos = (diff - r * 0.008) / bladeW;
            dot(x, y, edgePos < -0.55 ? 2 : edgePos < 0.2 ? 1 : ink(0.28 + edgePos * 0.24, x, y));
            break;
          }
          // Crisp speed motion-blur trail behind each blade
          if (r > 13 && r < FR - 7 && diff < -bladeW && diff > -bladeW - 0.55) {
            isTrail = true;
          }
        }
        if (!isBlade) {
          if (isTrail && ((x + y) & 1) === 0 && r > 18) dot(x, y, 1);
          else dot(x, y, ink(0.84, x, y));
        }
      }
    }

    // Crisp concentric wire guard rings (white highlight over ink border for clarity!)
    for (const rr of [15, 25, 34, 40]) {
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const px = Math.round(FCX + Math.cos(a) * rr);
        const py = Math.round(FCY + Math.sin(a) * rr);
        dot(px, py + 1, 2);
        dot(px, py, rr === 40 ? 2 : 1);
      }
    }
    // 10 crisp radial wire spokes converging cleanly on hub
    for (let s = 0; s < 10; s++) {
      const a = s * (Math.PI * 2 / 10);
      line(FCX + Math.cos(a) * 9, FCY + Math.sin(a) * 9, FCX + Math.cos(a) * (FR - 1), FCY + Math.sin(a) * (FR - 1), 1);
    }

    // Center circular mint-green fan emblem hub cap
    paintLayer(() => {
      oval(FCX, FCY, 9.5, 9.5, (x, y, u, v) => {
        if (Math.hypot(u, v) > 0.78) return 2;
        if (u < -0.25 && v < -0.25) return 1;
        return ink(clamp(0.32 + u * 0.28 + v * 0.26, 0.08, 0.85), x, y);
      });
      oval(FCX, FCY, 3.8, 3.8, 1);
    }, 2);

    // Lively cool breeze stream lines whipping rightward off the fan cage!
    const rows = [34, 58, 82];
    for (let r = 0; r < 3; r++) {
      const prog = ((t / 24) + r * 0.33) % 1;
      const sx = 109 + prog * 10;
      const len = 24 - prog * 5;
      paintLayer(() => {
        for (let i = 0; i <= len; i++) {
          const p = i / len;
          const x = sx + i;
          if (x > 142) break;
          const y = rows[r] + Math.sin(p * Math.PI * 2 - phase * 2 + r * 1.9) * 3.0;
          dot(Math.round(x), Math.round(y), 1);
          if (p > 0.15 && p < 0.85) dot(Math.round(x), Math.round(y - 1), 1);
        }
        // Cute wind curl swirl at tail end
        const cx = Math.min(139, sx + len), cy = rows[r] - 3;
        for (let a = 0; a < 3.8; a += 0.45) {
          dot(Math.round(cx + Math.cos(a) * 2.5), Math.round(cy + Math.sin(a) * 2.2), 1);
        }
      }, 1);
    }
  }

  buildStand();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.set(base);
    drawFanHead(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_desk_fan_mono;
}
]);

window.pixelBatch("7221-hi",[
function(){
const glass_herb_keeper_pod_hi = (() => {
  // 葉を新鮮に保つガラスのハーブ容器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const backBuf = new Uint32Array(N * N);
  const frontGlass = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * k) | (Math.round(ag + (bg - ag) * k) << 8) | (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#1f2b38");
  const OUT_GL = rgb("#3f6982");
  const OUT_LF = rgb("#143b1d");
  const GLASS = ramp("#3c6d87", "#5e96b0", "#87bdd1", "#b0dae8", "#d1ecf5", "#e8f7fc", "#f5fcff", "#ffffff");
  const WATER = ramp("#104d61", "#18718a", "#2598ab", "#42bdd1", "#75deed", "#b2f2fa", "#e6fdff");
  const LEAF = ramp("#12361a", "#1c5424", "#2c782d", "#419c36", "#64bf43", "#8ede5b", "#beed82", "#e8ffc4");
  const LID = ramp("#4a626b", "#68828c", "#8aa4ad", "#adc5cc", "#cfe1e6", "#ebf4f7", "#ffffff");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(dst, edgeD = OUT_D, edgeL = OUT_GL) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 120;
          dst[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  const cx = 82;
  // Build static glass cylinder shell + lid + silicone base (y=16..146 => 130px = 79.3%)
  // Brushed lid knob
  ovalL(cx, 20, 12.2, 5.8, (x, y, u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return pick(LID, 0.22 + 0.74 * Math.max(0, -0.4 * u - 0.5 * v + 0.76 * z), x, y, 0.22);
  });
  setL(cx - 5, 18, W); setL(cx - 4, 18, W);
  commit(backBuf, OUT_D, OUT_GL);

  // Sturdy brushed-steel upper cap ring
  ovalL(cx, 29, 39.2, 10.6, (x, y, u, v) => {
    const brush = (hash2(Math.floor(x / 2), y) - 0.5) * 0.05;
    return pick(LID, 0.76 - u * 0.26 - v * 0.34 + brush, x, y, 0.26);
  });
  for (let x = cx - 35; x <= cx + 35; x++) {
    const d = Math.abs(x - cx) / 39;
    const yy = Math.round(35 - (1 - d * d) * 1.2);
    setL(x, yy, d > 0.7 ? LID[2] : LID[6]);
  }
  commit(backBuf, OUT_D, OUT_GL);

  // Main cylindrical clear glass wall (inner back tint)
  for (let y = 32; y <= 132; y++) {
    for (let x = cx - 38; x <= cx + 38; x++) {
      const u = (x - cx) / 38;
      const au = Math.abs(u);
      // Thick glass refraction edges on both sides
      let c;
      if (au > 0.90) c = GLASS[0];
      else if (au > 0.80) c = GLASS[u < 0 ? 3 : 1];
      else if (au > 0.68) c = GLASS[u < 0 ? 5 : 2];
      else if (au > 0.45) c = GLASS[4];
      else c = GLASS[5];
      setL(x, y, c);
    }
  }
  ovalL(cx, 132, 38.0, 10.5, (x, y, u, v) => pick(GLASS, 0.66 - u * 0.24 - v * 0.28, x, y, 0.25));
  // Weighted mint-silver silicone base collar
  for (let y = 128; y <= 141; y++) {
    const hw = y > 137 ? 36 : 39.2;
    const v = (y - 128) / 13;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const grain = (hash2(x, y) - 0.5) * 0.04;
      setL(x, y, pick(LID, 0.72 - u * 0.28 - v * 0.32 + grain, x, y, 0.26));
    }
  }
  ovalL(cx, 141, 36.2, 5.8, (x, y, u, v) => pick(LID, 0.52 - u * 0.28 - v * 0.36, x, y, 0.24));
  // Crisp bottom silicone groove line
  for (let x = cx - 35; x <= cx + 35; x++) {
    const d = Math.abs(x - cx) / 39;
    setL(x, Math.round(134 + (1 - d * d) * 3.0), LID[1]);
    setL(x, Math.round(133 + (1 - d * d) * 3.0), LID[5]);
  }
  commit(backBuf, OUT_D, OUT_GL);

  // Subtle front glass specular arcs cached in frontGlass
  for (let y = 40; y <= 125; y++) {
    // Primary sharp left glass reflection band
    frontGlass[y * N + (cx - 28)] = W;
    frontGlass[y * N + (cx - 27)] = W;
    frontGlass[y * N + (cx - 26)] = GLASS[5];
    if (y > 46 && y < 118) frontGlass[y * N + (cx - 25)] = GLASS[4];
    // Secondary crisp rim highlight on right curve
    if (y > 42 && y < 122) {
      frontGlass[y * N + (cx + 28)] = GLASS[4];
      frontGlass[y * N + (cx + 29)] = GLASS[5];
    }
  }
  // Curved lid-bottom rim highlight reflection
  for (let x = cx - 33; x <= cx + 33; x++) {
    const d = (x - cx) / 38;
    const yy = Math.round(40 - (1 - d * d) * 2.5);
    frontGlass[yy * N + x] = W;
    frontGlass[(yy + 1) * N + x] = GLASS[5];
  }
  // Outer right dark beveled rim line inside cylinder
  for (let y = 37; y <= 127; y++) {
    frontGlass[y * N + (cx + 35)] = GLASS[0];
    frontGlass[y * N + (cx + 34)] = GLASS[1];
  }

  // Lush serrated fresh parsley leaflet cluster helper
  function drawLeafCluster(lx, ly, rad, sway, bright) {
    const lobes = 5;
    for (let i = 0; i < lobes; i++) {
      const a = -Math.PI * 0.5 + (i - 2) * 1.12;
      const ox = lx + Math.cos(a) * rad * 0.62 + sway;
      const oy = ly + Math.sin(a) * rad * 0.54;
      ovalL(ox, oy, rad * 0.42, rad * 0.36, (x, y, u, v) => {
        // Delicate serrated notch edge feel & center leaf vein
        const d = Math.hypot(u, v);
        const vein = Math.abs(Math.cos(a) * v - Math.sin(a) * u) < 0.14;
        let l = bright + 0.48 - u * 0.28 - v * 0.34;
        if (vein && d < 0.72) l += 0.18;
        if (d > 0.78) l -= 0.16;
        return pick(LEAF, l, x, y, 0.28);
      });
      // Tiny crisp scalloped edge dot
      const tipX = ox + Math.cos(a) * rad * 0.34;
      const tipY = oy + Math.sin(a) * rad * 0.30;
      setL(tipX, tipY, LEAF[6]);
    }
    ovalL(lx + sway, ly, rad * 0.34, rad * 0.32, (x, y, u, v) => pick(LEAF, bright + 0.38 - v * 0.25, x, y, 0.25));
    setL(lx + sway - 1, ly - 1, LEAF[7]);
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function sparkle(sx, sy, r) {
    for (let k = -r; k <= r; k++) {
      pxM(sx + k, sy, Math.abs(k) < r * 0.45 ? W : LEAF[7]);
      pxM(sx, sy + k, Math.abs(k) < r * 0.45 ? W : LEAF[7]);
    }
    pxM(sx, sy, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 1.4;
    main.set(backBuf);

    // Clear cool water volume inside lower cylinder (y=98..128)
    for (let y = 98; y <= 128; y++) {
      const dep = (y - 98) / 30;
      for (let x = cx - 35; x <= cx + 35; x++) {
        const u = (x - cx) / 35;
        let l = 0.85 - dep * 0.58 - Math.abs(u) * 0.22;
        if (Math.sin(x * 0.22 + ph) * 0.04 > 0.02 && y < 112) l += 0.1;
        main[y * N + x] = pick(WATER, l, x, y, 0.28);
      }
    }
    // Elliptical water surface meniscus top
    const ry = 6.8;
    for (let y = Math.floor(98 - ry); y <= Math.ceil(98 + ry); y++) {
      const dy = (y - 98) / ry;
      if (Math.abs(dy) > 1) continue;
      const hw = 34.5 * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        main[y * N + x] = dy > 0.55 ? WATER[5] : WATER[4];
      }
    }
    // Two smoothly expanding concentric surface ripples
    for (const off of [0, 24]) {
      const p = ((f + off) % 48) / 48;
      const rad = 4 + p * 27;
      const col = p < 0.45 ? WATER[6] : p < 0.78 ? WATER[5] : WATER[3];
      for (let a = 0; a < 48; a++) {
        const ang = a * Math.PI * 2 / 48;
        const rx = cx + Math.cos(ang) * rad;
        const ry2 = 98 + Math.sin(ang) * rad * 0.19;
        pxM(rx, ry2, col);
      }
    }

    // Lush herb stems extending down into water (slightly refracted tint below meniscus!)
    const stems = [
      [cx - 8, 123, cx - 18, 70],
      [cx - 1, 126, cx + 2, 56],
      [cx + 8, 123, cx + 19, 72]
    ];
    for (const st of stems) {
      segL(st[0], st[1], st[2] + sway * 0.5, st[3], (x, y) => {
        if (y > 99) return mix(LEAF[2], WATER[2], 0.45);
        return LEAF[2];
      }, 3.6);
      segL(st[0] - 0.5, st[1], st[2] - 0.5 + sway * 0.5, st[3], (x, y) => {
        if (y > 99) return mix(LEAF[4], WATER[3], 0.45);
        return LEAF[4];
      }, 1.4);
    }
    // Lush layered parsley leaves
    drawLeafCluster(cx - 17, 72, 12.2, sway * 0.7, 0.08);
    drawLeafCluster(cx + 18, 74, 11.8, sway * 0.7, 0.02);
    drawLeafCluster(cx - 2, 79, 11.2, sway * 0.5, -0.02);
    drawLeafCluster(cx - 10, 58, 12.0, sway * 0.9, 0.18);
    drawLeafCluster(cx + 12, 60, 11.6, sway * 0.9, 0.14);
    drawLeafCluster(cx + 1, 49, 12.5, sway * 1.1, 0.28);
    commit(main, OUT_LF, rgb("#255926"));

    // Front glass crisp reflection ribbons & water meniscus lip gleam
    for (let i = 0; i < N * N; i++) {
      if (frontGlass[i]) main[i] = frontGlass[i];
    }
    for (let x = cx - 31; x <= cx + 31; x++) {
      const d = (x - cx) / 35;
      const my = Math.round(103.5 - (1 - d * d) * 0.8);
      if (x % 4 !== 0) pxM(x, my, W);
    }

    // Fresh dewdrop glints sliding gently on glass & sparkling herbs
    const d1 = (f % 48) / 48;
    const dropY = 64 + Math.sin(d1 * Math.PI) * 14;
    pxM(cx - 16, dropY, W);
    pxM(cx - 16, dropY + 1, GLASS[5]);
    pxM(cx - 15, dropY + 1, GLASS[4]);

    const t1 = f % 24;
    if (t1 < 10) {
      const r = [1, 3, 5, 5, 4, 2, 1, 0, 0, 0][t1];
      if (r >= 1) sparkle(cx - 10, 56, r);
    }
    const t2 = (f + 24) % 48;
    if (t2 < 9) {
      const r = [1, 3, 4, 3, 2, 1, 0, 0, 0][t2];
      if (r >= 1) sparkle(cx + 15, 70, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_herb_keeper_pod_hi;
},
function(){
const hanging_macrame_hammock_hi = (() => {
  // フリンジ揺れる吊り編み椅子　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }

  const OUT_D = rgb("#2b1c1c");
  const OUT_CR = rgb("#5e4330");
  const OUT_CU = rgb("#5c2822");
  const CORD = ramp("#573e2c", "#75563d", "#967354", "#b5916d", "#cfb08c", "#e3cca8", "#f0e1c6", "#f8f0df", "#fffcf2");
  const WOOD = ramp("#422616", "#663e23", "#8c5933", "#b37949", "#d69d66", "#efc086");
  const CUSH = ramp("#662c22", "#8a3e30", "#b05642", "#d1715a", "#e89279", "#f7b59c", "#ffd6c2");
  const GOLD = ramp("#613c0b", "#8c5c12", "#ba811c", "#e3ab33", "#ffd566", "#fff2a8");
  const BREEZE = rgb("#b8d7f0");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_CR) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function segRope(x0, y0, x1, y1, w, shadeOff = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const n = Math.ceil(len * 1.4);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const twist = Math.sin(t * len * 0.65) * 0.14;
      ovalL(x, y, w * 0.5, w * 0.5, (px, py, u, v) => {
        const l = 0.64 - u * 0.24 - v * 0.22 + twist + shadeOff;
        return pick(CORD, l, px, py, 0.28);
      });
    }
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function render(f) {
    // Graceful slow pendulum swing across 48 frames
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 6.8;
    const lag = Math.sin(ph - 0.72) * 10.2;

    const topX = 82, topY = 20;
    const midX = 82 + sway * 0.55;
    const seatX = 82 + sway;
    const seatY = 99;

    // Gentle breeze whisper curves
    if (Math.sin(ph) > 0.2) {
      for (let i = 0; i < 12; i++) {
        pxM(24 + i, 118 + Math.round(Math.sin(i * 0.4) * 1.2), i < 3 ? W : BREEZE);
      }
      for (let i = 0; i < 9; i++) {
        pxM(21 + i, 127 + Math.round(Math.sin(i * 0.5) * 1.0), BREEZE);
      }
    } else if (Math.sin(ph) < -0.2) {
      for (let i = 0; i < 12; i++) {
        pxM(128 + i, 115 + Math.round(Math.sin(i * 0.4) * 1.2), i > 8 ? W : BREEZE);
      }
      for (let i = 0; i < 9; i++) {
        pxM(133 + i, 125 + Math.round(Math.sin(i * 0.5) * 1.0), BREEZE);
      }
    }

    // Top ceiling brass mounting ring & braided suspension ropes
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rx = topX + Math.cos(a) * 6.8;
      const ry = topY + Math.sin(a) * 5.6;
      ovalL(rx, ry, 2.3, 2.2, (x, y, u, v) => pick(GOLD, 0.72 - u * 0.28 - v * 0.35, x, y, 0.2));
    }
    commit(OUT_D, rgb("#8c5e16"));

    // Braided hanging cords fanning from ring down to seat hoop
    const anchors = [
      [seatX - 41, seatY - 6, -0.05],
      [seatX - 28, seatY - 4, 0.04],
      [seatX + 28, seatY - 4, 0.0],
      [seatX + 41, seatY - 6, -0.08]
    ];
    for (const [ax, ay, sh] of anchors) {
      segRope(topX, topY + 6, ax, ay, 3.8, sh);
    }
    // Wrapped cotton gathering collar knot just below brass ring
    ovalL(topX + sway * 0.1, topY + 13, 5.4, 4.4, (x, y, u, v) => {
      const wrap = Math.sin(y * 1.8) * 0.12;
      return pick(CORD, 0.74 - u * 0.24 - v * 0.26 + wrap, x, y, 0.24);
    });
    commit(OUT_CR, rgb("#8c6c4d"));

    // Thick arched woven cotton backrest hoop
    const archCX = midX + sway * 0.42, archCY = 88;
    for (let i = 0; i <= 62; i++) {
      const a = Math.PI + (i / 62) * Math.PI;
      const ax = archCX + Math.cos(a) * 41;
      const ay = archCY + Math.sin(a) * 39;
      const coil = Math.sin(i * 1.9) * 0.16;
      ovalL(ax, ay, 4.8, 4.6, (x, y, u, v) => pick(CORD, 0.7 - u * 0.25 - v * 0.25 + coil, x, y, 0.28));
    }
    commit(OUT_D, OUT_CR);

    // Intricate open-weave macrame diamond lattice & wooden bead knots across backrest
    for (let row = 0; row < 4; row++) {
      const y = 58 + row * 10;
      const span = 34 + (row > 1 ? 4 : row * 2);
      const count = 5;
      for (let k = -2; k <= 2; k++) {
        const x = archCX - sway * 0.08 + k * (span / (count - 1) * 1.45);
        if (Math.hypot((x - archCX) / 37, (y - archCY) / 35) > 0.98) continue;
        // Diagonal twisted macrame strings
        segRope(x, y, x - 7, y + 9, 2.2, 0.04);
        segRope(x, y, x + 7, y + 9, 2.2, -0.06);
        // Chunky knot bead (alternating warm walnut wood & cream double knot)
        if ((row + k) % 2 === 0) {
          ovalL(x, y, 2.7, 2.5, (px, py, u, v) => pick(WOOD, 0.72 - u * 0.3 - v * 0.35, px, py, 0.2));
        } else {
          ovalL(x, y, 2.6, 2.2, (px, py, u, v) => pick(CORD, 0.85 - u * 0.2 - v * 0.2, px, py, 0.2));
        }
      }
    }
    commit(OUT_CR, rgb("#8f7254"));

    // Soft tufted terracotta seat cushion tucked behind front hoop
    ovalL(seatX, seatY - 9, 28, 12.5, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      // Subtle linen weave texture + tufted seam dimples
      const weave = ((x + y) & 1) ? 0.035 : -0.03;
      const tuft = (Math.hypot(u - 0.38, v + 0.1) < 0.16 || Math.hypot(u + 0.38, v + 0.1) < 0.16) ? -0.22 : 0;
      const pip = (Math.abs(v + 0.18) < 0.08) ? 0.14 : 0;
      return pick(CUSH, 0.28 + 0.68 * Math.max(0, -0.35 * u - 0.45 * v + 0.82 * z) + weave + tuft + pip, x, y, 0.32);
    });
    commit(OUT_CU, rgb("#9c4938"));

    // Front thick braided seat hoop frame (wrapped rope segments)
    ovalL(seatX, seatY, 44, 10.6, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const coil = Math.sin(x * 0.68 + y * 0.25) * 0.12;
      return pick(CORD, 0.24 + 0.68 * Math.max(0, -0.32 * u - 0.55 * v + 0.76 * z) + coil, x, y, 0.32);
    });
    // Crisp top wrapped cotton highlights
    for (let x = -34; x <= 34; x += 9) {
      setL(seatX + x, seatY - 3, CORD[8]);
      setL(seatX + x + 1, seatY - 3, CORD[7]);
      setL(seatX + x + 3, seatY + 4, CORD[1]);
    }
    commit(OUT_D, OUT_CR);

    // Lush swinging fringed macrame tassels hanging below seat hoop (y=105..144)
    const numTassels = 9;
    for (let i = 0; i < numTassels; i++) {
      const u = (i / (numTassels - 1)) * 2 - 1;
      const bx = seatX + u * 33;
      const by = seatY + 7 + (1 - u * u) * 3.0;
      const len = 24 + (1 - Math.abs(u)) * 11;
      const tipX = bx + lag * (0.85 + Math.abs(u) * 0.18) + Math.sin(ph * 1.5 + i * 0.65) * 2.2;
      const tipY = by + len;
      // Gently curved hanging tassel cord
      const mx = (bx + tipX) * 0.5 + lag * 0.12;
      const my = (by + tipY) * 0.5;
      segRope(bx, by, mx, my, 2.8, i % 2 === 0 ? 0.08 : -0.05);
      segRope(mx, my, tipX, tipY, 2.4, i % 2 === 0 ? 0.12 : -0.02);
      // Fanned soft fringe tip threads
      segRope(tipX, tipY - 3, tipX - 1.5, tipY + 2, 1.5, 0.15);
      segRope(tipX, tipY - 3, tipX + 1.5, tipY + 2, 1.5, -0.05);
      // Small wooden decorative bead collar at each tassel root
      ovalL(bx, by + 2.5, 2.6, 2.4, (px, py, ox, oy) => pick(WOOD, 0.72 - ox * 0.25 - oy * 0.3, px, py, 0.2));
    }
    commit(OUT_CR, rgb("#8f7254"));

    // Highlight sparkles on brightest swaying tassels
    for (let i = 1; i < numTassels; i += 2) {
      const u = (i / (numTassels - 1)) * 2 - 1;
      const bx = seatX + u * 33;
      const tx = bx + lag * 0.45;
      pxM(tx, seatY + 20, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hanging_macrame_hammock_hi;
},
function(){
const kendo_bogu_kote_hi = (() => {
  // 藍染めの堅牢な剣道の小手　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.3) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#17192b");
  const OUT_IN = rgb("#1f335c");
  const OUT_LE = rgb("#3b1c12");
  const INDIGO = ramp("#0c1329", "#132042", "#1c2e5c", "#264078", "#355696", "#4970b5", "#6892d4", "#98bce8", "#d4e6ff");
  const LEATHER = ramp("#29130b", "#422114", "#5e301d", "#7d4329", "#9e5c3a", "#bd7950", "#d99b6e", "#f0c295", "#fae2c3");
  const CORD = ramp("#420d1b", "#6e172a", "#9e253b", "#cc3b4d", "#f06972");
  const STITCH = rgb("#abc4e8");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(dst, edgeD = OUT_D, edgeL = OUT_IN) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          dst[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }
  function sparkle(sx, sy, r) {
    for (let k = -r; k <= r; k++) {
      pxM(sx + k, sy, Math.abs(k) < r * 0.45 ? W : LEATHER[8]);
      pxM(sx, sy + k, Math.abs(k) < r * 0.45 ? W : LEATHER[8]);
    }
    pxM(sx, sy, W);
  }

  // Precompute static indigo diamond-quilted sashiko cotton forearm guard into baseBuf
  polyL([
    [18, 108], [58, 67], [92, 101], [53, 142], [24, 130]
  ], (x, y) => {
    const u = (x - 18) / 74, v = (y - 67) / 75;
    const d1 = Math.sin((x + y) * 0.52);
    const d2 = Math.sin((x - y) * 0.52);
    const puff = Math.max(0, d1 * d2) * 0.22;
    const crease = (Math.abs(d1) < 0.16 || Math.abs(d2) < 0.16) ? -0.18 : 0;
    const weave = ((x ^ y) & 1) ? 0.035 : -0.03;
    let l = 0.68 - u * 0.22 - v * 0.34 + puff + crease + weave;
    if (Math.abs(d1) < 0.16 && Math.abs(d2) < 0.16 && hash2(x, y) > 0.3) return STITCH;
    return pick(INDIGO, l, x, y, 0.3);
  });
  segL(18, 108, 49, 140, (x, y, t) => pick(LEATHER, 0.78 - t * 0.36, x, y, 0.24), 6.2);
  segL(18, 108, 35, 125, LEATHER[6], 1.8);
  segL(34, 127, 52, 136, CORD[2], 3.2);
  segL(35, 126, 51, 135, CORD[4], 1.1);
  commit(baseBuf, OUT_D, OUT_IN);

  function render(f) {
    const ph = f * Math.PI / 24;
    const flex = Math.sin(ph) * 4.8;
    const glintPos = ((f % 36) / 36) * 155 + 14;
    main.set(baseBuf);

    // 2) Double-tiered armored wrist gusset pads (kera)
    for (let k = 0; k < 2; k++) {
      const ox = 57 + k * 13, oy = 69 - k * 4 + flex * 0.25;
      segL(ox, oy, ox + 32, oy + 34, (x, y, t) => {
        const ridge = Math.sin(t * Math.PI);
        const sweep = Math.abs((x + y * 0.78) - glintPos) < 5.0 ? 0.22 : 0;
        const arr = k === 0 ? INDIGO : LEATHER;
        return pick(arr, 0.42 + ridge * 0.36 - t * 0.22 + sweep, x, y, 0.26);
      }, 11.2);
      for (let s = 1; s < 10; s++) {
        const u = s / 10;
        setL(ox + 32 * u, oy + 34 * u, k === 0 ? STITCH : LEATHER[7]);
      }
      commit(main, k === 0 ? OUT_D : OUT_LE, k === 0 ? OUT_IN : rgb("#6e3922"));
    }

    // 3) Padded fist dome (kote-gashira) covered in indigo cotton & burnished deer leather
    const fx = 109, fy = 57 - flex * 0.85;
    ovalL(fx, fy, 35, 30.5, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const grain = (hash2(x, y) - 0.5) * 0.05;
      const sweep = Math.abs((x + y * 0.78) - glintPos) < 6.0 ? 0.26 : 0;
      return pick(INDIGO, 0.24 + 0.68 * Math.max(0, -0.4 * u - 0.45 * v + 0.78 * z) + grain + sweep, x, y, 0.3);
    });
    // Protective brown deer-leather reinforcement shield across knuckles
    ovalL(fx + 5, fy - 2, 26, 22, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const peb = (hash2(x >> 1, y >> 1) - 0.5) * 0.09;
      const sweep = Math.abs((x + y * 0.78) - glintPos) < 5.0 ? 0.28 : 0;
      let l = 0.22 + 0.72 * Math.max(0, -0.45 * u - 0.42 * v + 0.78 * z) + peb + sweep;
      if (Math.hypot(u, v) > 0.85) l -= 0.2;
      return pick(LEATHER, l, x, y, 0.3);
    });
    // Gentle padded knuckle panel dividing line & contrast running stitches
    segL(fx - 15, fy - 8, fx + 18, fy - 3, LEATHER[1], 1.4);
    for (let s = 0; s <= 9; s++) {
      const u = s / 9;
      setL(fx - 13 + 29 * u, fy - 5 + 5 * u, s % 2 === 0 ? LEATHER[8] : LEATHER[6]);
    }
    segL(fx - 10, fy - 15, fx + 11, fy - 11, LEATHER[8], 1.8);
    // Low-profile side thumb flap tucked along upper edge of fist
    polyL([
      [fx - 26, fy - 14], [fx - 14, fy - 27], [fx + 3, fy - 26], [fx + 4, fy - 17], [fx - 18, fy - 10]
    ], (x, y) => {
      const v = (y - (fy - 27)) / 17;
      return pick(LEATHER, 0.82 - v * 0.52, x, y, 0.24);
    });
    segL(fx - 15, fy - 24, fx - 1, fy - 24, LEATHER[8], 1.5);
    commit(main, OUT_LE, rgb("#5e311d"));

    // Crisp dignified specular flash on fist & sashiko indigo cuff
    if (f >= 18 && f <= 26) {
      const r = [1, 3, 5, 7, 5, 3, 2, 1, 0][f - 18];
      if (r >= 1) sparkle(fx - 2, fy - 10, r);
    }
    if (f >= 6 && f <= 13) {
      const r = [1, 2, 3, 2, 1, 1, 0, 0][f - 6];
      if (r >= 1) sparkle(50, 99, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kendo_bogu_kote_hi;
},
function(){
const raw_ochre_pigment_lump_hi = (() => {
  // 絵の具の原料となる黄土の顔料塊　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.34) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return vnoise(x, y) * 0.56 + vnoise(x * 2.1, y * 2.1) * 0.30 + vnoise(x * 4.5, y * 4.5) * 0.14;
  }

  const OUT_D = rgb("#2b150c");
  const OUT_M = rgb("#5c2e12");
  const OUT_L = rgb("#8a4f1b");
  const OCH = ramp("#331709", "#4f250d", "#733912", "#995017", "#bd6d1d", "#db8e25", "#f0ae32", "#fccb4e", "#ffe382", "#fff5bf");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) baseBuf[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 110;
          baseBuf[i] = lit ? edgeL : (y > 118 ? edgeD : OUT_M);
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  // 1) Wide soft bed of sifted golden-ochre pigment powder & cone pile (spans x=18..146 => 128px = 78%)
  ovalL(94, 122, 52, 18.5, (x, y, u, v) => {
    const grit = (hash2(x, y) - 0.5) * 0.16 + (fbm(x * 0.25, y * 0.25) - 0.5) * 0.14;
    return pick(OCH, 0.56 - u * 0.16 - v * 0.36 + grit, x, y, 0.36);
  });
  ovalL(54, 126, 36, 14, (x, y, u, v) => {
    const grit = (hash2(x, y) - 0.5) * 0.16 + (fbm(x * 0.25, y * 0.25) - 0.5) * 0.14;
    return pick(OCH, 0.64 - u * 0.18 - v * 0.32 + grit, x, y, 0.36);
  });
  // Soft powdery sifted cone right beside the boulder
  polyL([[91, 128], [112, 105], [130, 113], [146, 128], [126, 138], [91, 136]], (x, y) => {
    const grit = (hash2(x, y) - 0.5) * 0.18;
    const slope = x < 113 ? 0.80 : 0.42;
    return pick(OCH, slope - (y - 105) * 0.011 + grit, x, y, 0.36);
  });
  // Tiny scattered dust dots clinging to powder skirt
  for (let i = 0; i < 60; i++) {
    const gx = 24 + Math.floor(hash2(i, 1) * 116);
    const gy = 114 + Math.floor(hash2(i, 2) * 24);
    if (layer[gy * N + gx]) setL(gx, gy, i % 3 === 0 ? OCH[8] : i % 3 === 1 ? OCH[4] : OCH[2]);
  }
  commit(OUT_M, rgb("#a8651e"));

  // 2) Rugged multi-faceted raw golden-ochre mineral boulder (y=36..126)
  function mineralTex(x, y, base) {
    const n1 = fbm(x * 0.13, y * 0.13);
    const n2 = hash2(x, y);
    const crack = Math.abs(n1 - 0.48) < 0.014 ? -0.22 : 0;
    const chalk = (n2 - 0.5) * 0.11;
    const fleck = n2 > 0.985 ? 0.28 : 0;
    return base + (n1 - 0.5) * 0.16 + crack + chalk + fleck;
  }
  // Silhouette base fill
  polyL([
    [24, 106], [28, 72], [50, 42], [81, 35], [107, 50],
    [119, 82], [112, 114], [85, 126], [42, 124]
  ], (x, y) => pick(OCH, mineralTex(x, y, 0.44), x, y, 0.36));

  // Upper bright sunlit plane
  polyL([[34, 70], [50, 42], [81, 35], [98, 52], [75, 67], [50, 77]], (x, y) => {
    return pick(OCH, mineralTex(x, y, 0.88 - (y - 35) * 0.006), x, y, 0.34);
  });
  // Left warm golden sunlit flank
  polyL([[24, 106], [28, 72], [50, 77], [58, 105], [42, 124]], (x, y) => {
    return pick(OCH, mineralTex(x, y, 0.72 - (y - 72) * 0.007), x, y, 0.34);
  });
  // Central fractured sloped face
  polyL([[50, 77], [75, 67], [92, 90], [85, 126], [58, 105]], (x, y) => {
    return pick(OCH, mineralTex(x, y, 0.56 - (x - 50) * 0.003), x, y, 0.36);
  });
  // Right deep burnt-umber shadowed facet
  polyL([[75, 67], [98, 52], [107, 50], [119, 82], [112, 114], [85, 126], [92, 90]], (x, y) => {
    return pick(OCH, mineralTex(x, y, 0.24 + (95 - y) * 0.004), x, y, 0.34);
  });
  // Crisp sharp mineral ridges & fractured dark cleavage seams
  segL(50, 42, 75, 67, OCH[9], 2.0);
  segL(28, 72, 50, 77, OCH[9], 1.8);
  segL(50, 77, 75, 67, OCH[8], 1.8);
  segL(75, 67, 92, 90, OCH[1], 2.0);
  segL(58, 105, 85, 126, OCH[0], 2.0);
  segL(38, 89, 54, 92, OCH[1], 1.5);
  segL(96, 75, 112, 82, OCH[0], 1.5);
  segL(65, 50, 76, 56, OCH[3], 1.4);
  // Subtle chalky mineral highlights on top face
  ovalL(60, 52, 5.5, 3.0, OCH[9]);
  ovalL(42, 83, 4.0, 2.2, OCH[7]);
  commit(OUT_D, OUT_L);

  // 3) Small broken flat ochre rock chips nestled in the powder bed
  polyL([[24, 127], [30, 118], [41, 117], [49, 124], [43, 132], [29, 132]], (x, y) => pick(OCH, mineralTex(x, y, y < 123 ? 0.72 : 0.30), x, y, 0.3));
  segL(30, 118, 41, 117, OCH[9], 1.2);
  commit(OUT_M, OUT_L);

  polyL([[94, 124], [100, 116], [111, 115], [119, 122], [112, 129], [99, 129]], (x, y) => pick(OCH, mineralTex(x, y, y < 121 ? 0.78 : 0.34), x, y, 0.3));
  segL(100, 116, 111, 115, OCH[9], 1.2);
  commit(OUT_M, OUT_L);

  function pxW(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    work[y * N + x] = c;
  }

  // Gently drifting golden ochre dust motes
  const specks = [
    [116, 100, 0, 1.1], [126, 88, 7, 1.25], [112, 77, 14, 0.95], [132, 110, 21, 1.1],
    [35, 65, 10, 0.95], [58, 38, 28, 1.0], [138, 79, 36, 0.9], [102, 54, 42, 1.05],
    [122, 95, 18, 0.85], [44, 58, 32, 1.0]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    work.set(baseBuf);

    for (let i = 0; i < specks.length; i++) {
      const sp = specks[i];
      const t = (f + sp[2]) % 48;
      if (t >= 36) continue;
      const p = t / 36;
      const x = sp[0] + Math.sin(p * Math.PI * 2 + i) * 5.2 + p * 8.0;
      const y = sp[1] - p * 26 * sp[3];
      const col = t < 12 ? OCH[9] : t < 24 ? OCH[7] : OCH[5];
      pxW(x, y, col);
      pxW(x + 1, y, col);
      if (t < 24 && i % 2 === 0) {
        pxW(x, y + 1, OCH[6]);
        pxW(x + 1, y + 1, OCH[4]);
      }
    }

    // Tiny glittering mica mineral pinpoints on boulder facets
    const tw = f % 24;
    if (tw < 8) {
      const r = [1, 2, 4, 2, 1, 0, 0, 0][tw];
      for (let k = -r; k <= r; k++) {
        pxW(60 + k, 53, Math.abs(k) < 2 ? W : OCH[8]);
        pxW(60, 53 + k, Math.abs(k) < 2 ? W : OCH[8]);
      }
    }
    const tw2 = (f + 12) % 24;
    if (tw2 < 7) {
      pxW(99, 85, W);
      pxW(98, 85, OCH[8]); pxW(100, 85, OCH[8]);
      pxW(99, 84, OCH[8]); pxW(99, 86, OCH[8]);
    }

    screen.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_ochre_pigment_lump_hi;
},
function(){
const sand_hourglass_scarab_hi = (() => {
  // 背に砂時計を乗せた黄金の甲虫　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }

  const OUT_D = rgb("#17192b");
  const OUT_BL = rgb("#11264d");
  const OUT_GD = rgb("#523109");
  const SHELL = ramp("#071029", "#0b1e4d", "#12327a", "#1c4bab", "#2d6cd1", "#4e94eb", "#82bfff", "#bfe2ff", "#f0f9ff");
  const GOLD = ramp("#4a2906", "#70420b", "#995f12", "#c4841b", "#e6ab2c", "#ffd04d", "#ffea85", "#fffad1");
  const GLASS = ramp("#3f788f", "#68a3ba", "#99ccde", "#cbeaf5", "#effaff", "#ffffff");
  const SAND = ramp("#7d4708", "#b36f10", "#e39c1c", "#fcc435", "#ffe575", "#fff6bd");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_GD) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function drawLeg(x0, y0, kx, ky, fx, fy, isBack) {
    segL(x0, y0, kx, ky, (x, y, t) => pick(GOLD, (isBack ? 0.42 : 0.72) - t * 0.14, x, y, 0.22), 5.0);
    segL(kx, ky, fx, fy, (x, y, t) => pick(GOLD, (isBack ? 0.30 : 0.56) - t * 0.18, x, y, 0.22), 4.2);
    // Tiny scarab tibial spikes & gleaming joint bead
    ovalL(kx, ky, 2.8, 2.8, isBack ? GOLD[3] : GOLD[6]);
    ovalL(fx, fy, 3.0, 1.8, GOLD[1]);
    commit(OUT_GD, rgb("#9c6614"));
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function render(f) {
    const ph = f * Math.PI / 6; // Brisk jaunty tripod scurry gait
    const bob = Math.sin(ph) * 2.1;
    const stepA = Math.sin(ph) * 6.8;
    const stepB = -stepA;
    const cx = 79, cy = Math.round(99 + bob);

    // 1) Far side 3 articulated golden legs
    drawLeg(50, cy + 9, 36, cy + 20, 27 + stepB, 138, true);
    drawLeg(76, cy + 12, 74, cy + 24, 69 + stepA, 141, true);
    drawLeg(104, cy + 10, 117, cy + 20, 126 + stepB, 138, true);

    // 2) Ornate miniature brass-and-glass hourglass perched on carapace
    const hx = 72, hy = Math.round(54 + bob * 0.65);
    // Curved gold cradle claws hugging shell
    polyL([[hx - 20, hy + 24], [hx + 20, hy + 24], [hx + 25, hy + 32], [hx - 25, hy + 32]], (x, y) => {
      return pick(GOLD, 0.56 - (y - (hy + 24)) * 0.04, x, y, 0.25);
    });
    // Top & bottom molded brass frame caps
    polyL([[hx - 18, hy - 28], [hx + 18, hy - 28], [hx + 18, hy - 21], [hx - 18, hy - 21]], (x, y) => {
      const u = (x - hx) / 18;
      return pick(GOLD, (y < hy - 25 ? 0.85 : 0.45) - u * 0.24, x, y, 0.22);
    });
    polyL([[hx - 18, hy + 19], [hx + 18, hy + 19], [hx + 18, hy + 26], [hx - 18, hy + 26]], (x, y) => {
      const u = (x - hx) / 18;
      return pick(GOLD, (y < hy + 22 ? 0.72 : 0.35) - u * 0.24, x, y, 0.22);
    });
    // Side brass support columns with tiny mid-rings
    for (const side of [-1, 1]) {
      const px = hx + side * 15;
      segL(px, hy - 21, px, hy + 19, (x) => pick(GOLD, side < 0 ? 0.72 - (x - px) * 0.1 : 0.44 - (x - px) * 0.1, x, hy, 0.2), 3.6);
      ovalL(px, hy - 1, 3.0, 2.0, GOLD[5]);
    }
    // Upper & lower crystal glass hourglass bulbs
    polyL([
      [hx - 13, hy - 21], [hx + 13, hy - 21], [hx + 13, hy - 9],
      [hx + 3, hy - 1], [hx - 3, hy - 1], [hx - 13, hy - 9]
    ], (x, y) => pick(GLASS, 0.65 - (x - hx) * 0.02, x, y, 0.22));
    polyL([
      [hx - 3, hy - 1], [hx + 3, hy - 1], [hx + 13, hy + 8],
      [hx + 13, hy + 19], [hx - 13, hy + 19], [hx - 13, hy + 8]
    ], (x, y) => pick(GLASS, 0.58 - (x - hx) * 0.02, x, y, 0.22));
    // Upper golden sand reservoir (subtle surface ripple)
    const rip = Math.sin(f * Math.PI / 6) * 0.8;
    polyL([
      [hx - 11, hy - 16 + rip], [hx + 11, hy - 16 - rip], [hx + 11, hy - 9],
      [hx + 2, hy - 2], [hx - 2, hy - 2], [hx - 11, hy - 9]
    ], (x, y) => pick(SAND, 0.82 - (y - (hy - 16)) * 0.032 - (x - hx) * 0.015, x, y, 0.24));
    // Lower conical golden sand mound
    polyL([[hx, hy + 4], [hx + 11, hy + 18], [hx - 11, hy + 18]], (x, y) => {
      return pick(SAND, (x < hx ? 0.8 : 0.44) - (y - (hy + 4)) * 0.012, x, y, 0.26);
    });
    // Endless glistening falling sand stream through the narrow waist
    for (let y = hy - 2; y <= hy + 13; y++) {
      const sparkleDot = (y + Math.floor(f)) % 4 === 0;
      setL(hx, y, sparkleDot ? W : SAND[4]);
      if (y % 5 === 0) setL(hx + (sparkleDot ? 1 : -1), y, SAND[3]);
    }
    // Crisp curved glass specular reflection arcs
    segL(hx - 10, hy - 19, hx - 10, hy - 10, W, 1.4);
    segL(hx - 10, hy + 10, hx - 10, hy + 17, W, 1.4);
    // Tiny lapis-blue crown jewel finial atop brass cap
    ovalL(hx, hy - 31, 4.2, 4.2, (x, y, u, v) => pick(SHELL, 0.72 - u * 0.3 - v * 0.35, x, y, 0.2));
    setL(hx - 1, hy - 32, W);
    commit(OUT_GD, rgb("#a87018"));

    // 3) Iridescent sapphire-blue scarab elytra carapace with sweeping luster band
    const shX = ((f * 3.1) % 98) + 34;
    ovalL(cx, cy, 42, 25.5, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const sweep = Math.abs(x - shX) < 6.0 && y < cy + 4 ? 0.34 : 0;
      const micro = Math.sin(x * 0.25) * 0.03;
      return pick(SHELL, 0.2 + 0.68 * Math.max(0, -0.35 * u - 0.5 * v + 0.78 * z) + sweep + micro, x, y, 0.32);
    });
    // Ornamental hammered-gold carapace seam bands & rim border
    segL(41, cy + 9, 117, cy + 7, GOLD[4], 2.2);
    segL(56, cy - 20, 52, cy + 19, GOLD[3], 2.0);
    segL(92, cy - 21, 99, cy + 14, GOLD[4], 2.2);
    segL(39, cy + 2, 112, cy, GOLD[5], 1.5);
    // Mirror-bright curved blue-white highlight streak
    segL(58, cy - 12, 86, cy - 14, SHELL[8], 2.2);
    setL(89, cy - 13, SHELL[7]);
    commit(OUT_D, OUT_BL);

    // 4) Regal armored head shield, curved gold rhino horn, mandibles & glowing amber eye
    ovalL(115, cy + 2, 17, 15, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(SHELL, 0.24 + 0.7 * Math.max(0, -0.4 * u - 0.45 * v + 0.78 * z), x, y, 0.28);
    });
    // Sweeping golden crest horn arching up-right
    polyL([[123, cy - 5], [142, cy - 21], [146, cy - 13], [129, cy + 3]], (x, y) => {
      const v = (y - (cy - 21)) / 24;
      return pick(GOLD, 0.88 - v * 0.58, x, y, 0.24);
    });
    segL(126, cy - 6, 141, cy - 19, GOLD[7], 1.3);
    // Lower golden curved mandible pincer
    polyL([[124, cy + 4], [140, cy + 8], [131, cy + 15]], (x, y) => pick(GOLD, 0.56 - (y - cy) * 0.04, x, y, 0.22));
    // Glowing golden-amber compound eye
    ovalL(119, cy - 1, 3.8, 3.6, SAND[4]);
    setL(118, cy - 2, W);
    // Forehead decorative gold inlay bar
    segL(110, cy - 7, 117, cy - 7, GOLD[6], 1.8);
    commit(OUT_D, OUT_BL);

    // 5) Foreground 3 articulated golden legs walking briskly
    drawLeg(56, cy + 14, 41, cy + 26, 35 + stepA, 143, false);
    drawLeg(83, cy + 15, 86, cy + 29, 82 + stepB, 145, false);
    drawLeg(108, cy + 12, 123, cy + 25, 131 + stepA, 143, false);

    // Mystical floating golden sand motes trailing behind hourglass
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      if (t >= 26) continue;
      const p = t / 26;
      const side = i % 2 === 0 ? -1 : 1;
      const mx = hx + side * (22 + p * 12);
      const my = hy - 8 + p * 16 - (i & 1) * 8;
      pxM(mx, my, p < 0.5 ? W : SAND[4]);
      pxM(mx + 1, my, SAND[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_hourglass_scarab_hi;
},
function(){
const bimetallic_bell_circuit_hi = (() => {
  // 鳴り続ける電鈴の振動回路　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const OUT_D = rgb("#1f1724");
  const OUT_WD = rgb("#3b1e14");
  const OUT_MT = rgb("#354152");
  const OUT_RD = rgb("#520e1b");
  const WOOD = ramp("#2e150c", "#4a2414", "#6b371f", "#8f4e2b", "#b36b3e", "#d18b56", "#e8ad76");
  const SILVER = ramp("#2c3847", "#48586e", "#6b7e96", "#91a5bd", "#b7c9de", "#d9e6f2", "#f0f7fc", "#ffffff");
  const COIL = ramp("#3d0814", "#631020", "#8f1928", "#bd2731", "#de3f40", "#f76b59", "#ffa68f", "#ffd9c9");
  const GOLD = ramp("#563208", "#7d4c0e", "#a86d17", "#cf9122", "#ebba38", "#ffdc63", "#fff4ab");
  const WAVE = ramp("#0d4487", "#1a6fc7", "#3ca1f7", "#87d6ff", "#e0f7ff");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(dst, edgeD = OUT_D, edgeL = OUT_MT) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 120;
          dst[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  // Static elements cached into baseBuf (board width: x=17..147 => 130px = 79.3%)
  // 1) Varnished walnut wooden experiment board
  polyL([[21, 118], [142, 118], [147, 136], [17, 136]], (x, y) => {
    const warp = vnoise(x * 0.06, y * 0.12) * 1.6;
    const grain = Math.sin((y + warp) * 0.85) * 0.08 + (vnoise(x * 0.35, y * 0.8) - 0.5) * 0.08;
    if (y <= 120) return pick(WOOD, 0.86 - (x - 21) * 0.002 + grain, x, y, 0.25);
    if (y >= 134) return WOOD[0];
    return pick(WOOD, 0.54 - (y - 120) * 0.025 - (x - 21) * 0.001 + grain, x, y, 0.3);
  });
  segL(20, 125, 144, 125, WOOD[1], 1.5);
  commit(baseBuf, OUT_WD, rgb("#6b3c25"));

  // Recessed copper wiring traces running along top of board
  segL(31, 120, 62, 120, GOLD[2], 2.2);
  segL(62, 120, 108, 120, COIL[2], 2.2);
  segL(108, 120, 134, 120, COIL[3], 2.2);
  commit(baseBuf, 0, 0);

  // Brass binding terminal posts at left & right ends
  for (const tx of [29, 134]) {
    polyL([[tx - 3, 108], [tx + 3, 108], [tx + 3, 121], [tx - 3, 121]], (x) => pick(GOLD, 0.68 - (x - tx) * 0.12, x, 114, 0.2));
    ovalL(tx, 107, 5.4, 3.6, (x, y, u, v) => pick(GOLD, 0.78 - u * 0.28 - v * 0.32, x, y, 0.22));
    setL(tx - 2, 105, W);
    commit(baseBuf, OUT_D, rgb("#9c6614"));
  }

  // Steel support post under dome bell
  polyL([[51, 74], [58, 74], [58, 121], [51, 121]], (x) => pick(SILVER, 0.65 - (x - 51) * 0.08, x, 96, 0.2));
  commit(baseBuf, OUT_D, OUT_MT);

  // Twin crimson enameled electromagnet copper coils on right
  for (const cx of [104, 124]) {
    // Upper & lower steel bobbin flanges
    polyL([[cx - 9, 57], [cx + 9, 57], [cx + 9, 62], [cx - 9, 62]], (x, y) => pick(SILVER, 0.76 - (x - cx) * 0.03 - (y - 57) * 0.08, x, y, 0.2));
    polyL([[cx - 9, 111], [cx + 9, 111], [cx + 9, 116], [cx - 9, 116]], (x, y) => pick(SILVER, 0.56 - (x - cx) * 0.03 - (y - 111) * 0.08, x, y, 0.2));
    // Wound horizontal copper wire turns with glossy cylinder highlight
    for (let y = 62; y <= 110; y++) {
      const turn = Math.sin(y * 1.45) * 0.22;
      for (let x = cx - 7; x <= cx + 7; x++) {
        const u = (x - cx) / 7;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        const sheen = (u > -0.58 && u < -0.2) ? 0.16 : 0;
        setL(x, y, pick(COIL, 0.22 + cyl * 0.52 - u * 0.18 + turn + sheen, x, y, 0.26));
      }
    }
    commit(baseBuf, OUT_RD, rgb("#9c222e"));
  }
  // Bottom steel magnetic iron yoke bridging both coils
  polyL([[99, 111], [129, 111], [129, 119], [99, 119]], (x, y) => pick(SILVER, y < 113 ? 0.76 : 0.34, x, y, 0.22));
  commit(baseBuf, OUT_D, OUT_MT);

  function pxW(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    work[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Fast 6-frame chime strike cycle matching 16bit
    const sub = f % 6;
    const hit = (sub === 0 || sub === 1);
    const hamX = hit ? 80 : sub === 2 ? 86 : sub === 3 ? 91 : sub === 4 ? 88 : 83;
    const bellShake = hit ? -2 : 0;
    work.set(baseBuf);

    // Vibrating polished brushed-silver dome bell
    const bx = 54 + bellShake, by = 58;
    ovalL(bx, by, 29.5, 28.5, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const d = Math.hypot(u, v);
      // Subtle radial brushed metallic sheen & crisp sky reflection
      const brush = Math.sin(Math.atan2(v, u) * 18) * 0.03;
      let l = 0.22 + 0.68 * Math.max(0, -0.45 * u - 0.45 * v + 0.76 * z) + brush;
      if (u < -0.2 && v < -0.15 && d > 0.3 && d < 0.78) l += 0.24;
      if (d > 0.86) l -= 0.22;
      return pick(SILVER, l, x, y, 0.28);
    });
    // Crisp curved gloss highlight crescent on upper left dome
    segL(bx - 18, by - 11, bx - 9, by - 19, W, 2.2);
    segL(bx - 21, by - 4, bx - 18, by - 12, SILVER[7], 1.8);
    // Gleaming central brass dome cap nut
    ovalL(bx, by, 6.8, 6.8, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(GOLD, 0.26 + 0.72 * Math.max(0, -0.42 * u - 0.45 * v + 0.78 * z), x, y, 0.2);
    });
    setL(bx - 2, by - 2, W);
    commit(work, OUT_D, OUT_MT);

    // Vibrating flexible bimetallic striker arm & brass hammer ball
    polyL([[89, 94], [94, 94], [94, 119], [89, 119]], (x) => pick(GOLD, 0.68 - (x - 89) * 0.08, x, 106, 0.2));
    segL(91, 104, hamX, 64, (x, y) => pick(SILVER, 0.72 - (x - hamX) * 0.015, x, y, 0.2), 3.6);
    ovalL(hamX, 62, 7.2, 7.2, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(GOLD, 0.26 + 0.72 * Math.max(0, -0.45 * u - 0.45 * v + 0.76 * z), x, y, 0.22);
    });
    setL(hamX - 2, 60, W);
    commit(work, OUT_D, rgb("#9c6614"));

    // Tiny electric contact spark when bimetallic spring breaks open
    if (sub === 2 || sub === 3) {
      pxW(91, 95, W);
      pxW(93, 93, WAVE[3]); pxW(89, 96, WAVE[3]);
      pxW(94, 96, WAVE[2]); pxW(90, 92, WAVE[2]);
    }

    // Crisp bright strike flash at bell rim impact
    if (hit) {
      const fx = 81, fy = 62;
      for (let k = -5; k <= 5; k++) {
        pxW(fx + k, fy, Math.abs(k) < 2 ? W : GOLD[5]);
        pxW(fx, fy + k, Math.abs(k) < 2 ? W : GOLD[5]);
      }
    }

    // Radiating vivid sky-blue sound wave arcs bouncing off left side of bell
    for (let w = 0; w < 2; w++) {
      const p = ((f + w * 12) % 24) / 24;
      const rad = 32 + p * 10;
      if (rad > 42) continue;
      const cMain = p < 0.35 ? WAVE[3] : p < 0.72 ? WAVE[2] : WAVE[1];
      const cRim = p < 0.35 ? W : WAVE[0];
      for (let k = -7; k <= 7; k++) {
        const ang = Math.PI * 1.12 + k * 0.11;
        const ax = bx + Math.cos(ang) * rad;
        const ay = by + Math.sin(ang) * rad;
        pxW(ax, ay, cMain);
        pxW(ax - 1, ay, cRim);
        pxW(ax, ay + 1, cMain);
        if (Math.abs(k) < 4 && p < 0.6) pxW(ax + 1, ay, WAVE[4]);
      }
    }

    screen.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bimetallic_bell_circuit_hi;
},
function(){
const frog_vocal_sac_hi = (() => {
  // ぷくっと膨れるカエルの鳴嚢　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.3) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#172b1c");
  const OUT_L = rgb("#2b5e26");
  const OUT_SC = rgb("#6b591e");
  const FROG = ramp("#113318", "#1a5220", "#277324", "#3d9626", "#5fb82c", "#8ad63e", "#b8ed66", "#e0ff9c", "#f5ffd1");
  const SPOT = ramp("#17471d", "#246624", "#348529");
  const SAC = ramp("#7d6822", "#a89238", "#cfbd53", "#ebe078", "#f7f2a1", "#fdfad1", "#fffef2");
  const EYE = ramp("#523107", "#99600e", "#d49118", "#f7c438", "#ffe46e", "#fff7ba");
  const WAVE = ramp("#1b807a", "#32b3a8", "#6de3cf", "#bffff2");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 110;
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function render(f) {
    // 24-frame rhythmic croak inflation cycle (exact 16bit tempo)
    const t = f % 24;
    let puff = 0;
    if (t < 7) puff = Math.sin((t / 7) * Math.PI * 0.5);
    else if (t < 14) puff = 1 + Math.sin((t - 7) * 2.1) * 0.06;
    else if (t < 20) puff = Math.cos(((t - 14) / 6) * Math.PI * 0.5);
    else puff = 0.08 * Math.sin(((t - 20) / 4) * Math.PI);

    const rise = puff * 5.2;
    const squatY = 128 - rise * 0.6;

    // 1) Plump folded hind leg & webbed toes (reaches x=22)
    ovalL(53, squatY - 12, 27, 19, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.05;
      return pick(FROG, 0.24 + 0.68 * Math.max(0, -0.35 * u - 0.45 * v + 0.8 * z) + grain, x, y, 0.3);
    });
    ovalL(44, squatY - 22, 8.5, 3.0, FROG[7]);
    segL(28, squatY + 5, 58, squatY + 5, FROG[4], 6.0);
    ovalL(26, squatY + 5, 4.4, 3.6, FROG[5]);
    ovalL(33, squatY + 7, 3.8, 3.0, FROG[4]);
    commit(OUT_D, OUT_L);

    // 2) Bright yellow-green frog torso & head profile
    polyL([
      [27, 108], [38, 72 - rise], [63, 49 - rise], [94, 41 - rise],
      [118, 56 - rise], [123, 75 - rise], [102, 100], [67, 119], [35, 121]
    ], (x, y) => {
      const u = (x - 74) / 52, v = (y - (78 - rise)) / 44;
      const damp = (hash2(x >> 1, y >> 1) - 0.5) * 0.05;
      let l = 0.72 - u * 0.14 - v * 0.44 + damp;
      const s1 = Math.hypot(x - 56, y - (72 - rise));
      const s2 = Math.hypot(x - 74, y - (61 - rise));
      const s3 = Math.hypot(x - 45, y - (88 - rise));
      if (s1 < 7.5 || s2 < 6.0 || s3 < 5.5) {
        return pick(SPOT, 0.75 - v * 0.3, x, y, 0.25);
      }
      return pick(FROG, l, x, y, 0.3);
    });
    // Soft pale-yellow belly curve
    ovalL(74, 104 - rise * 0.5, 29, 13.5, (x, y, u, v) => pick(SAC, 0.58 - v * 0.26 - u * 0.12, x, y, 0.28));
    // Dewy glossy sheen along dorsal spine ridge
    segL(65, 51 - rise, 88, 45 - rise, FROG[8], 2.4);
    segL(49, 64 - rise, 60, 56 - rise, FROG[7], 1.8);
    // Cute tiny nostril & calm smiling frog jaw line
    ovalL(116, 59 - rise, 1.8, 1.4, FROG[0]);
    segL(88, 72 - rise, 122, 70 - rise, FROG[0], 2.0);
    segL(90, 74 - rise, 120, 72 - rise, SAC[4], 1.0);
    commit(OUT_D, OUT_L);

    // 3) Sturdy foreground foreleg bracing on resting surface
    segL(78, 92 - rise * 0.4, 83, 126, (x, y, t) => pick(FROG, 0.72 - (x - 78) * 0.04 - t * 0.16, x, y, 0.26), 9.2);
    ovalL(94, 129, 13, 5.2, (x, y, u, v) => pick(FROG, 0.65 - u * 0.18 - v * 0.3, x, y, 0.24));
    //Cute rounded toe pads
    ovalL(105, 129, 3.8, 3.0, FROG[6]);
    ovalL(98, 131, 3.6, 2.8, FROG[5]);
    commit(OUT_D, OUT_L);

    // 4) Iconic large bulging golden frog eye
    const ex = 94, ey = 42 - rise;
    ovalL(ex, ey, 13.5, 13.2, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(FROG, 0.26 + 0.68 * Math.max(0, -0.4 * u - 0.5 * v + 0.76 * z), x, y, 0.26);
    });
    ovalL(ex + 2, ey, 9.6, Math.max(6.8, 9.6 - puff * 1.4), (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(EYE, 0.28 + 0.72 * Math.max(0, -0.35 * u - 0.48 * v + 0.8 * z), x, y, 0.22);
    });
    // Horizontal slit amphibian pupil
    ovalL(ex + 3, ey, 5.2, 2.4, rgb("#12101a"));
    // Bright glossy dewy eye catchlights
    ovalL(ex - 1.5, ey - 3.6, 2.8, 2.2, W);
    setL(ex + 4.5, ey + 3.2, EYE[5]);
    commit(OUT_D, OUT_L);

    // 5) Main feature: translucent backlit ballooning pale-yellow vocal sac!
    const sacRX = 13.5 + puff * 20.5;
    const sacRY = 9.5 + puff * 18.8;
    const sacX = 104 + puff * 6.5;
    const sacY = 82 + puff * 9.5;
    ovalL(sacX, sacY, sacRX, sacRY, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
      // Translucent backlit glowing membrane feel!
      let l = 0.26 + 0.72 * Math.max(0, -0.35 * u - 0.35 * v + 0.85 * z);
      if (Math.hypot(u + 0.32, v + 0.32) < 0.46) l += 0.24;
      // Subtle rim glow near underside where light shines through thin stretched skin
      if (d > 0.74 && v > 0.1) l += 0.16;
      // Delicate faint organic vein hints when stretched full
      if (puff > 0.45 && Math.abs(Math.sin(u * 6.5 + v * 3.0)) < 0.09 && v > -0.2) l -= 0.12;
      return pick(SAC, l, x, y, 0.3);
    });
    if (puff > 0.3) {
      ovalL(sacX - sacRX * 0.32, sacY - sacRY * 0.32, sacRX * 0.22, sacRY * 0.18, SAC[6]);
      setL(sacX - sacRX * 0.34, sacY - sacRY * 0.34, W);
    }
    commit(OUT_SC, rgb("#a8923a"));

    // 6) Crisp rippling sound wave arcs emanating from inflated vocal sac
    if (t >= 4 && t <= 18) {
      const p = (t - 4) / 14;
      const rad = 28 + p * 18;
      const c1 = p < 0.35 ? WAVE[3] : p < 0.7 ? WAVE[2] : WAVE[1];
      for (let k = -6; k <= 6; k++) {
        const ang = 0.05 + k * 0.13;
        const wx = 108 + Math.cos(ang) * rad;
        const wy = 86 + Math.sin(ang) * rad;
        pxM(wx, wy, c1);
        pxM(wx + 1, wy, WAVE[0]);
        pxM(wx, wy + 1, c1);
      }
      if (p < 0.58) {
        for (let k = -4; k <= 4; k++) {
          const ang = 0.05 + k * 0.15;
          const wx = 108 + Math.cos(ang) * (rad - 8);
          const wy = 86 + Math.sin(ang) * (rad - 8);
          pxM(wx, wy, WAVE[3]);
          pxM(wx + 1, wy, WAVE[2]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frog_vocal_sac_hi;
},
function(){
const feather_cape_pauldron_hi = (() => {
  // 白い羽根が重なる翼の肩鎧　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#1f2538");
  const OUT_MT = rgb("#3b4c6b");
  const OUT_FE = rgb("#5d718f");
  const STEEL = ramp("#212b3d", "#364561", "#526685", "#758cad", "#9eb3cf", "#c7d7eb", "#e8f1fa", "#ffffff");
  const FEATH = ramp("#667a94", "#8297b3", "#a2b5cc", "#c1d1e3", "#dce7f2", "#eef4fa", "#f8fbff", "#ffffff");
  const GOLD = ramp("#563208", "#7d4c0e", "#a86d17", "#cf9122", "#ebba38", "#ffdc63", "#fff4ab");
  const GEM = ramp("#0a2352", "#144899", "#2673d9", "#5caeff", "#a8dcff", "#f2fbff");
  const STRAP = ramp("#2e1618", "#4f2726", "#703c35", "#94574b");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_MT) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  // Detailed pure white wing feather with central rachis shaft and angled barbule striations
  function drawFeather(bx, by, tx, ty, w, shadeOff) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const mx = bx + dx * 0.56, my = by + dy * 0.56;
    polyL([
      [bx, by],
      [mx + nx * w, my + ny * w],
      [tx, ty],
      [mx - nx * w * 0.72, my - ny * w * 0.72]
    ], (x, y) => {
      const rx = x - bx, ry = y - by;
      const u = (rx * ux + ry * uy) / len;
      const s = (rx * nx + ry * ny) / w;
      // Individual delicate angled feather barbs radiating from central shaft!
      const barb = Math.sin((u * 42 - Math.abs(s) * 4.5)) * 0.085;
      let l = 0.56 + u * 0.34 + s * 0.24 - shadeOff + barb;
      // Crisp central rachis quill crease
      if (Math.abs(s) < 0.11) l -= 0.18;
      // Soft feather tip glow
      if (u > 0.8) l += 0.12;
      return pick(FEATH, l, x, y, 0.26);
    });
    // Crisp central white-silver quill shaft
    segL(bx + dx * 0.12, by + dy * 0.12, tx - dx * 0.08, ty - dy * 0.08, FEATH[1], 1.1);
    segL(bx + dx * 0.14, by + dy * 0.14 - 0.8, tx - dx * 0.1, ty - dy * 0.1 - 0.8, W, 0.9);
    commit(OUT_FE, rgb("#8398b5"));
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }
  function sparkle(sx, sy, r) {
    for (let k = -r; k <= r; k++) {
      pxM(sx + k, sy, Math.abs(k) < r * 0.45 ? W : GEM[4]);
      pxM(sx, sy + k, Math.abs(k) < r * 0.45 ? W : GEM[4]);
    }
    pxM(sx, sy, W);
  }

  function render(f) {
    const ph = f * Math.PI / 24;
    const glintX = ((f % 36) / 36) * 118 + 14;

    // 1) Stitched dark leather harness strap peeking underneath
    polyL([[34, 118], [62, 138], [56, 144], [29, 124]], (x, y) => {
      return pick(STRAP, 0.65 - (y - 118) * 0.02, x, y, 0.25);
    });
    ovalL(50, 133, 4.2, 4.2, GOLD[4]);
    setL(49, 132, W);
    commit(OUT_D, rgb("#6b3f36"));

    // 2) Long outer primary white wing feathers rippling in breeze (reaches x=147)
    const outerFeathers = [
      [81, 37, 140, 24, 10.8],
      [85, 51, 147, 46, 10.4],
      [85, 67, 145, 68, 9.8],
      [81, 83, 137, 89, 9.2],
      [74, 98, 122, 106, 8.6]
    ];
    for (let i = 0; i < outerFeathers.length; i++) {
      const f0 = outerFeathers[i];
      const wave = Math.sin(ph - i * 0.62) * 4.5;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], 0.16);
    }

    // 3) Overlapping mid-tier covert feathers with crisp soft shadows
    const midFeathers = [
      [63, 55, 115, 39, 10.2],
      [69, 69, 117, 61, 9.8],
      [69, 82, 112, 81, 9.2],
      [65, 97, 100, 101, 8.6]
    ];
    for (let i = 0; i < midFeathers.length; i++) {
      const f0 = midFeathers[i];
      const wave = Math.sin(ph - i * 0.62 - 0.52) * 2.8;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], 0.02);
    }

    // 4) Articulated lower brushed-steel lames plate
    polyL([[19, 114], [33, 89], [82, 99], [74, 127], [34, 134]], (x, y) => {
      const u = (x - 19) / 63, v = (y - 89) / 45;
      const brush = (hash2(x >> 1, y) - 0.5) * 0.045;
      const sweep = Math.abs(x - glintX) < 5.5 ? 0.30 : 0;
      return pick(STEEL, 0.72 - u * 0.25 - v * 0.32 + brush + sweep, x, y, 0.28);
    });
    segL(20, 119, 73, 127, GOLD[4], 3.2);
    segL(21, 118, 72, 126, GOLD[6], 1.1);
    commit(OUT_D, OUT_MT);

    // 5) Main sculpted silver shoulder dome with gilded gold edging & rivets
    polyL([[20, 88], [33, 57], [65, 50], [87, 70], [82, 107], [46, 117], [22, 107]], (x, y) => {
      const u = (x - 20) / 67, v = (y - 50) / 67;
      const brush = (hash2(x >> 1, y) - 0.5) * 0.045;
      const sweep = Math.abs((x + y * 0.4) - glintX) < 6.0 ? 0.32 : 0;
      let l = 0.78 - u * 0.28 - v * 0.36 + brush + sweep;
      return pick(STEEL, l, x, y, 0.3);
    });
    // Embossed gold trim borders
    segL(31, 60, 65, 51, GOLD[5], 3.6);
    segL(65, 51, 86, 70, GOLD[4], 3.6);
    segL(22, 105, 80, 107, GOLD[4], 3.4);
    // Gleaming raised brass rivets
    for (const [rx, ry] of [[31, 100], [49, 103], [69, 103]]) {
      ovalL(rx, ry, 2.5, 2.5, GOLD[5]);
      setL(rx - 0.5, ry - 0.5, W);
    }
    // Crisp curved satin silver polish reflections
    segL(34, 70, 52, 62, W, 2.4);
    segL(31, 80, 46, 74, STEEL[6], 1.8);
    // Faceted royal sapphire clasp jewel in gold bezel setting
    ovalL(67, 72, 9.2, 9.2, (x, y, u, v) => pick(GOLD, 0.74 - u * 0.3 - v * 0.3, x, y, 0.2));
    ovalL(67, 72, 6.2, 6.2, (x, y, u, v) => {
      const facet = (Math.abs(u) < 0.38 && Math.abs(v) < 0.38) ? 0.22 : (u < 0 && v < 0 ? 0.14 : -0.14);
      return pick(GEM, 0.54 - v * 0.34 - u * 0.2 + facet, x, y, 0.2);
    });
    setL(64.5, 69.5, W); setL(65.5, 69.5, W);
    commit(OUT_D, OUT_MT);

    // Sparkling glints on sapphire clasp & fluttering wing feather tips
    const t = f % 24;
    if (t < 8) {
      const r = [1, 3, 5, 5, 3, 2, 1, 0][t];
      if (r >= 1) sparkle(65, 70, r);
    }
    if (f >= 24 && f <= 31) {
      const r = Math.max(1, 3 - Math.abs(f - 27));
      sparkle(139, 25 + Math.round(Math.sin(ph) * 4), r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return feather_cape_pauldron_hi;
},
function(){
const clipboard_diff_check_ui_hi = (() => {
  // 内容一致を確認する二重書類UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.24) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#1f283b");
  const OUT_BL = rgb("#3d5375");
  const OUT_OK = rgb("#0d4724");
  const PAPER = ramp("#768aa6", "#98abc7", "#bccce0", "#d9e4f0", "#edf3fa", "#f8fbff", "#ffffff");
  const HEADER = ramp("#244c8a", "#386eb8", "#5992db", "#8cc0f5");
  const LINE = ramp("#6f85a6", "#8ea3c2");
  const SCAN = ramp("#0f54b8", "#2487f0", "#5ec0ff", "#a8e0ff", "#e8f8ff");
  const OK = ramp("#0a4522", "#107036", "#1ca34a", "#3dd46d", "#85f2a2", "#d9ffe3");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_BL) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) work[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          work[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function pxW(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    work[y * N + x] = c;
  }
  function sparkle(sx, sy, r) {
    for (let k = -r; k <= r; k++) {
      pxW(sx + k, sy, Math.abs(k) < r * 0.45 ? W : OK[5]);
      pxW(sx, sy + k, Math.abs(k) < r * 0.45 ? W : OK[5]);
    }
    pxW(sx, sy, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Scanning bar sweeps down frames 0..35, green check badge pulses frames 32..46
    const scanY = f < 36 ? 21 + Math.round((f / 35) * 116) : -99;
    const donePulse = f >= 32 && f <= 46 ? Math.sin(((f - 32) / 14) * Math.PI) : 0;
    work.fill(0);

    // 1) Rear white document sheet offset upper-left (x=24..104, y=19..121)
    const bx = 24, by = 19, bw = 80, bh = 102;
    for (let y = by; y < by + bh; y++) {
      for (let x = bx; x < bx + bw; x++) {
        const grain = (hash2(x, y) - 0.5) * 0.04;
        if (x <= bx + 1 || y <= by + 1) setL(x, y, PAPER[5]);
        else if (x >= bx + bw - 3 || y >= by + bh - 3) setL(x, y, PAPER[1]);
        else setL(x, y, pick(PAPER, 0.46 - (y - by) * 0.002 + grain, x, y, 0.22));
      }
    }
    // Header band & faded text lines on back document
    for (let y = by + 12; y < by + 19; y++) {
      for (let x = bx + 10; x < bx + 54; x++) {
        setL(x, y, pick(HEADER, 0.35 - (y - by - 12) * 0.04, x, y, 0.15));
      }
    }
    for (let i = 0; i < 6; i++) {
      const ly = by + 29 + i * 12;
      const lw = i === 5 ? 30 : 48;
      const hit = scanY >= 19 && Math.abs(ly - scanY) < 9;
      for (let y = ly; y < ly + 5; y++) {
        for (let x = bx + 10; x < bx + 10 + lw; x++) {
          setL(x, y, hit ? SCAN[2] : PAPER[0]);
        }
      }
    }
    commit(OUT_D, OUT_BL);

    // 2) Front white document sheet overlapping lower-right (x=51..133, y=36..140) with folded dog-ear corner
    const fx = 51, fy = 36, fw = 82, fh = 104, fold = 18;
    // Soft subtle drop shadow cast onto back sheet
    for (let y = fy + 4; y < Math.min(by + bh, fy + fh); y++) {
      for (let x = fx - 4; x < fx; x++) {
        if (x >= bx && y >= by && x < bx + bw) work[y * N + x] = PAPER[0];
      }
    }
    for (let y = fy; y < fy + fh; y++) {
      for (let x = fx; x < fx + fw; x++) {
        // Clip upper-right dog-ear corner
        if (x - (fx + fw - fold) + (fy + fold - y) > fold) continue;
        const grain = (hash2(x, y) - 0.5) * 0.03;
        let col;
        if (x >= fx + fw - 4 || y >= fy + fh - 4) col = PAPER[2];
        else if (x <= fx + 1 || y <= fy + 1) col = W;
        else if (y > fy + fh - 12) col = PAPER[4];
        else col = pick(PAPER, 0.90 - (x - fx) * 0.0012 - (y - fy) * 0.0008 + grain, x, y, 0.18);
        // Subtle cyan wash trailing behind scanner bar
        if (scanY >= fy && y >= scanY - 12 && y < scanY) {
          col = y >= scanY - 5 ? SCAN[3] : SCAN[4];
        }
        setL(x, y, col);
      }
    }
    // Folded dog-ear triangle flap with crisp bevel shadow
    for (let j = 0; j < fold; j++) {
      for (let i = 0; i <= j; i++) {
        const px = fx + fw - fold + i, py = fy + 1 + j;
        if (i === j) setL(px, py, PAPER[0]);
        else setL(px, py, pick(PAPER, 0.48 - (j - i) * 0.02, px, py, 0.2));
      }
    }
    // Bold blue header bar on front sheet
    for (let y = fy + 14; y < fy + 22; y++) {
      for (let x = fx + 10; x < fx + 52; x++) {
        setL(x, y, pick(HEADER, y < fy + 17 ? 0.72 : 0.36, x, y, 0.15));
      }
    }
    // Verification document rows turning vivid emerald green as scanner passes!
    const widths = [60, 52, 62, 46, 58, 36];
    for (let i = 0; i < widths.length; i++) {
      const ly = fy + 31 + i * 12;
      const passed = scanY >= ly + 2 || f >= 36;
      const near = scanY >= fy && Math.abs(ly - scanY) < 9;
      for (let y = ly; y < ly + 5; y++) {
        for (let x = fx + 10; x < fx + 10 + widths[i]; x++) {
          const c = near ? (y === ly ? SCAN[3] : SCAN[1]) : (passed ? (y === ly ? OK[3] : OK[2]) : (y === ly ? LINE[1] : LINE[0]));
          setL(x, y, c);
        }
      }
    }
    commit(OUT_D, OUT_BL);

    // 3) Glowing crisp cyan-blue horizontal scan bar sweeping over both sheets
    if (scanY >= 20 && scanY <= 138) {
      const sx0 = scanY < 36 ? 21 : (scanY > 122 ? 48 : 21);
      const sx1 = scanY < 36 ? 107 : 136;
      for (let x = sx0; x <= sx1; x++) {
        pxW(x, scanY, W);
        pxW(x, scanY - 1, SCAN[2]);
        pxW(x, scanY - 2, SCAN[1]);
        pxW(x, scanY + 1, SCAN[3]);
        pxW(x, scanY + 2, SCAN[2]);
      }
      // Crisp glowing endcap nodes
      for (const ex of [sx0 - 2, sx1 + 2]) {
        for (let j = -2; j <= 2; j++) {
          pxW(ex, scanY + j, Math.abs(j) < 2 ? SCAN[1] : SCAN[0]);
        }
        pxW(ex, scanY, W);
      }
    }

    // 4) Glossy circular emerald completion checkmark badge lower-right
    const gx = 128, gy = 130;
    const rad = 14.5 + donePulse * 2.5;
    ovalL(gx, gy, rad, rad, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.25 + 0.65 * Math.max(0, -0.38 * u - 0.48 * v + 0.78 * z);
      if (donePulse > 0.25) l += donePulse * 0.22;
      return pick(OK, l, x, y, 0.24);
    });
    // Glossy specular upper crescent inside green badge
    ovalL(gx - 3, gy - 6, rad * 0.48, rad * 0.2, (x, y, u, v) => Math.hypot(u, v) < 0.85 ? OK[5] : 0);
    // Bold crisp white checkmark
    segL(gx - 6, gy + 1, gx - 2, gy + 6, W, 3.0);
    segL(gx - 2, gy + 6, gx + 7, gy - 5, W, 3.0);
    commit(OUT_OK, rgb("#1c8044"));

    // Bright completion star glint popping out upper-right of badge
    if (donePulse > 0.35) {
      const r = Math.round(3 + donePulse * 5);
      sparkle(gx + 15, gy - 13, r);
    }

    screen.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clipboard_diff_check_ui_hi;
},
function(){
const dialogue_skip_fast_ui_hi = (() => {
  // 会話を早送りする二重羽根矢印UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.24) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#47170d");
  const OUT_L = rgb("#993814");
  const OUT_AR = rgb("#7d240b");
  const ORG = ramp("#5c180a", "#87250e", "#b53812", "#de5414", "#f5761d", "#ff992b", "#ffbc47", "#ffd970", "#fff2b3");
  const ARR = ramp("#b0c7e3", "#cfe0f2", "#e8f2fc", "#f7fbff", "#ffffff");
  const STREAK = rgb("#ffe294");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 100;
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function rrectL(x0, y0, w, h, rad, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < rad && j < rad) ok = (i - rad + 0.5) ** 2 + (j - rad + 0.5) ** 2 <= rad * rad;
        else if (i >= w - rad && j < rad) ok = (i - (w - rad - 0.5)) ** 2 + (j - rad + 0.5) ** 2 <= rad * rad;
        else if (i < rad && j >= h - rad) ok = (i - rad + 0.5) ** 2 + (j - (h - rad - 0.5)) ** 2 <= rad * rad;
        else if (i >= w - rad && j >= h - rad) ok = (i - (w - rad - 0.5)) ** 2 + (j - (h - rad - 0.5)) ** 2 <= rad * rad;
        if (ok) {
          const c = typeof fn === "function" ? fn(x0 + i, y0 + j, i / w, j / h) : fn;
          if (c) setL(x0 + i, y0 + j, c);
        }
      }
    }
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function drawWingChevron(cx, cy, clipL, clipR) {
    const pts = [
      [cx - 24, cy - 25],
      [cx - 5, cy - 25],
      [cx + 19, cy],
      [cx - 5, cy + 25],
      [cx - 24, cy + 25],
      [cx - 5, cy + 7],
      [cx + 2, cy],
      [cx - 5, cy - 7]
    ];
    polyL(pts, (x, y) => {
      if (x < clipL || x > clipR) return 0;
      const v = (y - (cy - 25)) / 50;
      // Subtle glossy horizontal facet sheen across chevron wing
      if (y < cy - 11) return ARR[4];
      if (y < cy - 2) return ARR[3];
      return pick(ARR, 0.86 - v * 0.62, x, y, 0.18);
    });
    commit(OUT_AR, rgb("#9c3311"));
  }

  function render(f) {
    // Crisp snappy double-tap forward glide every 24 frames (exact 16bit rhythm)
    const t = f % 24;
    let slide = 0, streak = false, nudge = 0;
    if (t < 6) {
      slide = t * 2.2;
      streak = t >= 2;
      nudge = (t >= 2 && t <= 4) ? 2 : 0;
    } else if (t < 11) {
      slide = (11 - t) * 0.85;
    } else if (t < 17) {
      slide = (t - 11) * 2.6;
      streak = t >= 12;
      nudge = (t >= 13 && t <= 15) ? 2 : 0;
    } else {
      slide = Math.max(0, (23 - t) * 0.72);
    }

    const bx = 17 + nudge, by = 34, bw = 130, bh = 96;

    // 1) Tactile 3D extruded lower button edge base
    rrectL(bx, by + 10, bw, bh - 6, 24, (x, y, u, v) => {
      return pick(ORG, v > 0.84 ? 0.08 : 0.24 - Math.abs(u - 0.5) * 0.12, x, y, 0.2);
    });
    commit(OUT_D, OUT_D);

    // 2) Vibrant glossy tangerine rounded-rect button cap face
    const capH = bh - 12;
    rrectL(bx, by, bw, capH, 24, (x, y, u, v) => {
      const grain = (hash2(x, y) - 0.5) * 0.03;
      let l = 0.86 - v * 0.56 - u * 0.08 + grain;
      // Subtle molded inner bevel frame glow
      if (v < 0.09 && u > 0.12 && u < 0.88) l += 0.18;
      if (v > 0.90) l -= (v - 0.90) * 1.4;
      // Curved upper glossy satin highlight band
      if (v > 0.06 && v < 0.24 && u > 0.08 && u < 0.92) l += 0.12;
      return pick(ORG, l, x, y, 0.26);
    });
    // Crisp top glass gloss strip along upper edge
    for (let x = bx + 26; x <= bx + bw - 26; x++) {
      setL(x, by + 5, ORG[8]);
      if (x > bx + 36 && x < bx + bw - 54) {
        setL(x, by + 7, W);
        setL(x, by + 8, ORG[8]);
      }
    }
    commit(OUT_D, OUT_L);

    // Subtle crisp inner recessed groove framing the arrows
    const iy = by + 9, ih = capH - 18, ix = bx + 10, iw = bw - 20;
    for (let x = ix + 14; x <= ix + iw - 14; x++) {
      pxM(x, iy, ORG[7]);
      pxM(x, iy + ih, ORG[2]);
    }

    // Trailing bright golden speed streaks behind gliding arrows
    const cy = by + Math.floor(capH / 2);
    if (streak) {
      for (let i = 0; i < 16; i++) {
        const sx = bx + 16 + i;
        if (sx < bx + bw - 14) {
          pxM(sx, cy - 14, i > 10 ? W : STREAK);
          pxM(sx, cy - 13, STREAK);
          pxM(sx - 4, cy + 14, i > 10 ? W : STREAK);
          pxM(sx - 4, cy + 15, STREAK);
        }
      }
    }

    // 3) Gleaming twin white winged fast-forward chevrons
    drawWingChevron(bx + 49 + Math.round(slide * 0.72), cy, bx + 10, bx + bw - 12);
    drawWingChevron(bx + 83 + Math.round(slide), cy, bx + 10, bx + bw - 12);

    // Crisp corner sparkle glint during second fast-forward pulse
    if (t >= 13 && t <= 16) {
      const gx = bx + bw - 20, gy = by + 16;
      const r = t === 14 || t === 15 ? 6 : 3;
      for (let k = -r; k <= r; k++) {
        pxM(gx + k, gy, Math.abs(k) < 2 ? W : ORG[8]);
        pxM(gx, gy + k, Math.abs(k) < 2 ? W : ORG[8]);
      }
      pxM(gx, gy, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dialogue_skip_fast_ui_hi;
}
]);

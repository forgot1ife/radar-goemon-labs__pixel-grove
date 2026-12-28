window.pixelBatch("6611-16bit",[
function(){
const quilted_down_mitten_16bit = (() => {
  // もこもこキルトの赤い手袋 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    H: "#ff8c8c", R: "#e84855", r: "#bd2c3e", D: "#851a30", d: "#541126",
    G: "#ffe275", g: "#d99e32",
    W: "#ffffff", C: "#edf2f7", S: "#c4d1e0", s: "#8e9eb8",
    A: "#d4f4ff", a: "#8cd6f5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const RED = [C.d, C.D, C.r, C.R, C.H];

  // Draw one plump quilted winter down mitten tilted gently left (-1) or right (+1)
  function drawMitten(cx, cy, tilt, darker) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    function rot(u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; }

    part(() => {
      // Main plump mitten pouch built from overlapping puffy horizontal down baffles!
      for (let b = 0; b < 4; b++) {
        const v = -9 + b * 6.0;
        const rx = b === 0 ? 8.8 : (b === 3 ? 9.8 : 10.6);
        const ry = 5.0;
        const p = rot(0, v);
        oval(p[0], p[1], rx, ry, (x, y) => {
          const dx = x - p[0], dy = y - p[1];
          const lu = (dx * c + dy * s) / rx;
          const lv = (-dx * s + dy * c) / ry;
          const puff = 1 - (lu * lu * 0.52 + lv * lv * 0.68);
          let l = 0.3 + puff * 0.7 - lu * 0.22 - (darker ? 0.14 : 0);
          if (b < 3 && lv < -0.25 && lu < 0.2) l += 0.15;
          if (lv > 0.72) l -= 0.24;
          return RED[Math.max(0, Math.min(4, Math.floor(l * 5)))];
        });
      }
      // Softer crimson quilted baffle creases (reads plush & fabric-like instead of dark lines!)
      const seamCol = darker ? C.D : C.r;
      const q1 = rot(-8, -3), q2 = rot(8, -3);
      const q3 = rot(-9, 3), q4 = rot(9, 3);
      const q5 = rot(-9, 9), q6 = rot(9, 9);
      line(q1[0], q1[1], q2[0], q2[1], seamCol, 1);
      line(q3[0], q3[1], q4[0], q4[1], seamCol, 1);
      line(q5[0], q5[1], q6[0], q6[1], seamCol, 1);
      // Warm soft puff top sheen on upper dome
      const h0 = rot(-5, -11.5), h1 = rot(1, -12);
      line(h0[0], h0[1], h1[0], h1[1], darker ? C.R : C.H, 2);
      // Plump side thumb tucked inward
      const thumbSign = tilt < 0 ? 1 : -1;
      const tp = rot(thumbSign * 9.0, 2.5);
      oval(tp[0], tp[1], 4.8, 6.2, (x, y) => {
        const dx = x - tp[0], dy = y - tp[1];
        const l = 0.75 - dx * 0.08 - dy * 0.08 - (darker ? 0.14 : 0);
        return RED[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      px(tp[0] - 1, tp[1] - 3, darker ? C.R : C.H);
    }, C.K, 1);

    // Cute tiny gold snap/stitch badge near wrist
    const badge = rot(tilt < 0 ? -4 : 4, 9.5);
    px(badge[0], badge[1], C.G);
    px(badge[0] + 1, badge[1], C.g);

    // Fluffy cloud-like white faux-fur winter cuff!
    part(() => {
      const puffs = [-7.5, -2.5, 2.5, 7.5];
      puffs.forEach((pu, i) => {
        const pp = rot(pu, 15.5 + (i % 2 === 0 ? 0.6 : -0.4));
        oval(pp[0], pp[1], 4.7, 4.6, (x, y) => {
          const dy = y - pp[1], dx = x - pp[0];
          const l = 0.85 - dy * 0.1 - dx * 0.05 - (darker ? 0.1 : 0);
          return l > 0.68 ? C.W : (l > 0.42 ? C.C : (l > 0.18 ? C.S : C.s));
        });
      });
      // Soft top sheen dots
      const w0 = rot(-6, 13);
      px(w0[0], w0[1], C.W); px(w0[0] + 1, w0[1], C.W);
    }, C.K, 1);
  }

  function snowflake(cx, cy, r) {
    part(() => {
      if (r >= 2) {
        for (let i = -r; i <= r; i++) {
          px(cx + i, cy, Math.abs(i) < 1 ? C.W : C.A);
          px(cx, cy + i, Math.abs(i) < 1 ? C.W : C.A);
        }
        px(cx - 1, cy - 1, C.a); px(cx + 1, cy - 1, C.a);
        px(cx - 1, cy + 1, C.a); px(cx + 1, cy + 1, C.a);
        px(cx, cy, C.W);
      } else {
        px(cx, cy, C.W);
      }
    }, C.s, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bob1 = Math.sin(ph) * 1.4;
    const bob2 = Math.sin(ph + 0.9) * 1.4;

    // Connecting knit wool mitten string arching softly behind cuffs
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const sx = 21 + u * 26;
        const sy = 51 + Math.sin(u * Math.PI) * 5;
        px(sx, sy, i % 2 === 0 ? C.R : C.H);
        px(sx, sy + 1, C.D);
      }
    }, C.K, 1);

    // Back mitten (slightly darker for crisp depth separation)
    drawMitten(43, 35 + bob2, 0.2, true);
    // Front mitten overlapping snugly in cozy pair
    drawMitten(24, 34 + bob1, -0.18, false);

    // Soft drifting delicate snowflakes falling across & around the cozy mittens!
    const flakes = [
      [14, 12, 2, 0.0],
      [35, 10, 2, 0.35],
      [55, 16, 2, 0.65],
      [28, 18, 1, 0.18],
      [51, 30, 1, 0.82],
      [13, 38, 1, 0.52]
    ];
    flakes.forEach((f, idx) => {
      const p = ((t / 48) + f[3]) % 1;
      const fy = f[1] + p * 36;
      const fx = f[0] + Math.sin(p * Math.PI * 2 + idx) * 2.5;
      if (fy > 7 && fy < 59 && fx > 7 && fx < 59) {
        snowflake(fx, fy, f[2]);
      }
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_down_mitten_16bit;
},
function(){
const matcha_bamboo_whisk_cup_16bit = (() => {
  // 泡立つ抹茶の黒い茶碗 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    C: "#5c5766", c: "#3e3947", D: "#292533", H: "#807a8c",
    E: "#8c6449", e: "#634330",
    G: "#bdf26d", g: "#7fd649", M: "#47a83c", m: "#277030", F: "#e8ffbd",
    B: "#f2d68a", b: "#cfa557", d: "#8c662e",
    W: "#fffefd", P: "#edf5eb", p: "#d1e3cf"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const RAKU = [C.D, C.c, C.C, C.H];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const swirl = Math.sin(ph) * 1.4;
    const cx = 31;

    // 1. Delicate slender curls of warm steam rising smoothly above matcha!
    for (let s = 0; s < 3; s++) {
      const sp = ((t / 48) + s / 3) % 1;
      const sy = 28 - sp * 19;
      const sx = 22 + s * 9 + Math.sin(sp * Math.PI * 2 + s * 1.3) * 2.5;
      if (sp > 0.08 && sp < 0.9 && sy >= 8) {
        part(() => {
          px(sx, sy, C.W);
          px(sx + 1, sy - 1, C.P);
          if (sp < 0.6) px(sx - 1, sy + 1, C.P);
        }, C.p, 1);
      }
    }

    // 2. Bamboo chasen whisk resting diagonally behind right edge of the bowl!
    part(() => {
      // Handle tube leaning right with crisp rounded bamboo grip
      poly([[46, 30], [52, 16], [57, 18], [51, 32]], (x, y) => {
        const d = (x - 49) - (y - 22) * 0.4;
        return d < -1 ? C.B : (d < 2 ? C.b : C.d);
      });
      oval(54.5, 17, 2.8, 1.8, C.b);
      line(52, 16, 56, 17, C.B, 1);
      // Black silk binding thread near tines base
      line(45, 29, 51, 31, C.d, 2);
      // Spreading delicate bamboo whisk tines fanning cleanly
      for (let i = 0; i < 6; i++) {
        const tx = 42 + i * 2.0;
        line(tx + 3, 30, tx, 40, i < 3 ? C.B : C.b, 1);
      }
    }, C.K, 1);

    // 3. Hefty organic hand-thrown black Raku chawan tea bowl! (slightly wider for lush presence)
    part(() => {
      // Rough warm terracotta clay foot ring (kodai)
      oval(cx, 54.5, 12.5, 3.8, (x, y) => (y < 54.5 ? C.E : C.e));
      // Thick rounded dark stoneware belly
      poly([
        [10, 31], [52, 31], [52, 44], [47, 52], [40, 55.5],
        [22, 55.5], [15, 52], [10, 44]
      ], (x, y) => {
        const u = (x - cx) / 22;
        const v = (y - 31) / 24;
        // Organic wabi-sabi mottled Raku glaze variation (soft warm kiln blush)
        const tex = ((Math.round(x * 1.1 + y * 2.2) % 9 === 0) ? 0.12 : 0);
        const kilnDx = (x - 42) / 6.5, kilnDy = (y - 43) / 5.5;
        const kd = kilnDx * kilnDx + kilnDy * kilnDy;
        if (kd < 0.45 && ((x + y) % 3 !== 0)) return C.e;
        if (kd < 0.95 && ((x * 2 + y) % 4 === 0)) return kilnDy < 0 ? C.c : C.e;
        const l = 0.72 - u * 0.42 - v * 0.3 + tex;
        return RAKU[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      // Soft matte specular glaze highlight on left rounded shoulder
      arc(cx, 41, 17, 9.5, 2.3, 3.7, C.H, 2);
      line(13, 38, 15, 45, C.H, 1);
      // Handmade slight horizontal throwing ridges on Raku clay
      line(14, 42, 30, 43, C.c, 1);
      line(21, 48, 39, 48, C.D, 1);
      // Thick irregular upper rim ellipse
      oval(cx, 31, 21, 7.6, (x, y) => (y < 29 ? C.C : C.c));
      arc(cx, 31, 19.6, 6.6, 3.2, 5.2, C.H, 1);
      // Dark interior wall peeking behind green foam
      oval(cx, 31, 17.8, 5.8, C.D);
    }, C.K, 1);

    // 4. Vivid emerald-green whisked matcha tea with creamy micro-foam!
    const fy = 32;
    part(() => {
      oval(cx, fy, 17, 5.1, (x, y) => {
        const dx = (x - cx + swirl * 0.6) / 15.8;
        const dy = (y - fy) / 4.8;
        const d = dx * dx + dy * dy;
        const bub = ((x + Math.floor(t / 6)) * 3 + y * 5) % 11 === 0;
        if (bub && d < 0.75) return C.F;
        if (d < 0.35) return C.G;
        if (d < 0.78) return C.g;
        return y < fy ? C.M : C.m;
      });
      // Soft swirling creamy foam arcs gently undulating
      arc(cx + swirl * 0.5, fy, 9, 2.3, 0.3, 2.4, C.F, 1);
      arc(cx - swirl * 0.4, fy - 0.5, 6, 1.5, 3.4, 5.6, C.F, 1);
      // Tiny animated frothy bubbles popping gently
      const b1 = Math.sin(ph);
      const b2 = Math.cos(ph);
      if (b1 > 0) px(cx - 5 + swirl, fy + 1, C.W);
      if (b2 > 0) px(cx + 6 - swirl, fy - 1, C.W);
      px(cx + 1, fy + 2, C.F);
    }, C.m, 1);

    // Warm crisp highlight on rim edge above foam
    line(19, 25, 29, 24, C.H, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return matcha_bamboo_whisk_cup_16bit;
},
function(){
const clockwork_tin_duck_16bit = (() => {
  // ねじ巻きブリキの黄色いアヒル 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    Y: "#fff280", y: "#ffd642", M: "#e8a825", m: "#b56e16", D: "#7d4312",
    O: "#ff943b", o: "#db5a24", d: "#96331b",
    W: "#ffffff", C: "#dce6f2", S: "#9cb0c9", s: "#647691", b: "#3c485e",
    R: "#e84855", r: "#a82438",
    E: "#2e4d82", e: "#63b3ed"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const YELLOW = [C.D, C.m, C.M, C.y, C.Y];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    // Playful forward-waddle stride loop
    const waddle = Math.sin(ph * 4);
    const bob = Math.round(Math.abs(waddle) * 2.2);
    const strideX = Math.round(Math.sin(ph) * 2.5);
    const cx = 33 + strideX;
    const cy = 38 - bob;

    // 1. Subtle ground contact shadow under toy duck
    oval(cx + 1, 56, 15, 2.8, C.s);

    // 2. Back orange tin webbed foot stepping alternately
    const f1x = cx - 4 + Math.round(waddle * 3.5);
    const f2x = cx + 5 - Math.round(waddle * 3.5);
    part(() => {
      line(f1x, cy + 12, f1x, 54, C.d, 2);
      oval(f1x + 2, 55, 4.5, 2, (x, y) => (y < 55 ? C.o : C.d));
    }, C.K, 1);

    // 3. Silver rotating wind-up key protruding from back!
    const spin = Math.cos(ph * 3); // 3D foreshortening
    const wingR = Math.max(1.2, Math.abs(spin) * 5.2);
    const kx = cx - 15, ky = cy - 4;
    part(() => {
      // Key shaft stem into duck's back
      line(cx - 10, cy - 1, kx + 1, ky, C.S, 2);
      // Rotating butterfly wind-up ears
      oval(kx, ky - 3.8, wingR, 3.3, (x, y) => (y < ky - 4 ? C.W : C.C));
      if (wingR > 2.8) oval(kx, ky - 3.8, Math.max(0.5, wingR - 2.1), 1.3, C.b);
      oval(kx, ky + 3.8, wingR, 3.3, (x, y) => (y < ky + 3.5 ? C.C : C.S));
      if (wingR > 2.8) oval(kx, ky + 3.8, Math.max(0.5, wingR - 2.1), 1.3, C.b);
      rect(kx - 1, ky - 1, 3, 2, C.W);
    }, C.K, 1);

    // 4. Plump retro yellow tin duck body + upturned tail!
    part(() => {
      // Cute upturned tail fin
      poly([[cx - 15, cy - 2], [cx - 8, cy + 6], [cx - 12, cy + 10], [cx - 18, cy + 3]], (x, y) =>
        (y < cy + 2 ? C.y : C.m)
      );
      // Main egg-shaped tin body
      oval(cx, cy + 4, 15.5, 10.5, (x, y) => {
        const u = (x - (cx - 2)) / 16, v = (y - cy) / 12;
        const l = 0.88 - u * 0.28 - v * 0.48;
        return YELLOW[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Glossy stamped tin center seam line & rivets
      line(cx - 12, cy + 1, cx + 12, cy + 1, C.m, 1);
      px(cx - 9, cy + 2, C.W); px(cx + 8, cy + 2, C.m);
      // Bright painted retro tin glossy chest highlight
      line(cx - 5, cy - 3, cx + 4, cy - 3, C.Y, 2);
      // Cozy red vintage neck ribbon collar!
      poly([[cx + 3, cy - 7], [cx + 12, cy - 4], [cx + 12, cy - 1], [cx + 2, cy - 4]], (x, y) =>
        (y < cy - 4 ? C.R : C.r)
      );
    }, C.K, 1);

    // 5. Rounded duck head + bright retro painted eye & rosy bill!
    part(() => {
      oval(cx + 9, cy - 10, 9.8, 9.2, (x, y) => {
        const u = (x - (cx + 6)) / 10, v = (y - (cy - 13)) / 10;
        const l = 0.9 - u * 0.35 - v * 0.48;
        return YELLOW[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Soft tin tuft crest
      oval(cx + 5, cy - 19, 2.8, 2.1, C.y);
      px(cx + 4, cy - 19, C.Y);
      // Glossy enamel highlight arc on forehead
      line(cx + 5, cy - 16, cx + 11, cy - 16, C.W, 1);
      // Retro cheerful big painted button eye
      oval(cx + 12, cy - 11, 2.8, 3.2, C.W);
      oval(cx + 12.8, cy - 11, 1.9, 2.3, C.K);
      px(cx + 12, cy - 12, C.W);
      // Cute rosy orange cheek dot
      oval(cx + 8, cy - 7, 2.1, 1.3, C.O);
    }, C.K, 1);

    // Bright orange rounded duck beak
    part(() => {
      poly([[cx + 17, cy - 12], [cx + 25, cy - 9], [cx + 23, cy - 5], [cx + 16, cy - 6]], (x, y) => {
        if (y < cy - 9) return C.O;
        return y < cy - 7 ? C.o : C.d;
      });
      line(cx + 17, cy - 9, cx + 24, cy - 8, C.d, 1);
      px(cx + 19, cy - 11, C.Y);
    }, C.K, 1);

    // 6. Articulated scalloped tin side wing with rivet!
    const flap = Math.round(waddle * 1.4);
    part(() => {
      oval(cx - 2, cy + 3 + flap * 0.5, 7.6, 5.2, (x, y) => {
        const l = 0.85 - (y - (cy + 3)) * 0.14 - (x - (cx - 4)) * 0.04;
        return (y > cy + 5) ? C.o : (l > 0.65 ? C.Y : (l > 0.35 ? C.y : C.M));
      });
      // Wing blue retro stripe accent
      line(cx - 6, cy + 3 + flap * 0.5, cx + 3, cy + 4 + flap * 0.5, C.e, 1);
      line(cx - 5, cy + 4 + flap * 0.5, cx + 2, cy + 5 + flap * 0.5, C.E, 1);
      // Metallic wing pivot rivet
      px(cx + 3, cy + 2 + flap * 0.5, C.W);
      px(cx + 3, cy + 3 + flap * 0.5, C.s);
    }, C.K, 1);

    // 7. Front orange tin webbed foot stepping briskly
    part(() => {
      line(f2x, cy + 12, f2x, 54, C.o, 2);
      oval(f2x + 2, 55, 4.8, 2.2, (x, y) => (y < 54.5 ? C.O : (y < 56 ? C.o : C.d)));
      px(f2x + 1, 54, C.Y);
    }, C.K, 1);

    // Tiny wind-up click-motion puff lines behind tail when waddling!
    if ((t % 12) < 6) {
      px(cx - 20, cy + 7, C.C);
      px(cx - 22, cy + 4, C.S);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_duck_16bit;
},
function(){
const stained_glass_suncatcher_16bit = (() => {
  // ステンドグラスの青い小鳥飾り 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728", L: "#323747", S: "#7a8599", s: "#c4cedb", W: "#ffffff",
    A: "#9cf2ff", a: "#47c4f5", B: "#2081db", b: "#184699", D: "#11245e",
    T: "#54e0c7", t: "#26a69e",
    Y: "#ffe866", O: "#ff9b42", R: "#ff669c", P: "#c88cff", G: "#78f08c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const ang = Math.sin(ph) * 0.14; // graceful pendulum sway around top ring
    const pivX = 34, pivY = 9;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function tr(x, y) {
      const dx = x - pivX, dy = y - pivY;
      return [pivX + dx * ca - dy * sa, pivY + dx * sa + dy * ca];
    }
    function pane(pts, c1, c2, lead = C.L) {
      const tp = pts.map(q => tr(q[0], q[1]));
      poly(tp, (x, y) => {
        const glint = Math.sin((x + y) * 0.16 + ph * 2);
        return glint > 0.86 ? C.W : (glint > 0.05 ? c1 : c2);
      });
      for (let i = 0; i < tp.length; i++) {
        const a = tp[i], b = tp[(i + 1) % tp.length];
        line(a[0], a[1], b[0], b[1], lead, 1);
      }
    }

    // 1. Crisp hollow hanging brass/silver ring & beaded V-chain at top
    part(() => {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        px(pivX + Math.cos(a) * 2.8, pivY + Math.sin(a) * 2.8, a > Math.PI * 0.8 && a < Math.PI * 1.9 ? C.W : C.S);
      }
    }, C.K, 1);
    // Delicate hanging V-chain connecting ring to bird's back & head
    const cL = tr(24, 24), cR = tr(40, 22);
    line(pivX, pivY + 2, cL[0], cL[1], C.S, 1);
    line(pivX, pivY + 2, cR[0], cR[1], C.s, 1);

    // 2. Stained-glass bluebird ornament with leaded jewel panes!
    part(() => {
      // Swept stained-glass tail fan (cobalt + teal + aqua facets)
      pane([[22, 34], [10, 41], [15, 45], [24, 39]], C.a, C.B);
      pane([[21, 36], [11, 47], [18, 49], [25, 41]], C.T, C.t);
      pane([[23, 39], [17, 52], [23, 52], [28, 42]], C.B, C.b);

      // Belly rounded turquoise & azure panes
      pane([[24, 39], [36, 40], [34, 49], [25, 46]], C.A, C.a);
      pane([[34, 49], [46, 41], [36, 40]], C.T, C.t);

      // Upper chest cobalt & bright sky-blue panes
      pane([[36, 40], [46, 41], [49, 31], [39, 31]], C.a, C.B);
      pane([[24, 39], [26, 28], [39, 31], [36, 40]], C.B, C.b);

      // Raised soaring wing mosaic!
      pane([[26, 28], [15, 19], [24, 18], [34, 26]], C.A, C.a);
      pane([[15, 19], [10, 25], [19, 31], [26, 28]], C.a, C.B);
      pane([[19, 31], [12, 33], [22, 35], [26, 28]], C.T, C.t);

      // Jewel-cut bird head & cheerful golden amber beak!
      pane([[36, 31], [40, 21], [49, 22], [49, 31]], C.a, C.B);
      pane([[40, 21], [45, 18], [50, 22]], C.A, C.a);
      pane([[49, 24], [57, 25], [50, 29]], C.Y, C.O);

      // Dark ruby-cobalt leaded jewel eye
      const ep = tr(45.5, 25.5);
      oval(ep[0], ep[1], 1.7, 1.7, C.D);
      px(ep[0] - 0.5, ep[1] - 0.5, C.W);
    }, C.K, 1);

    // 3. Dangling teardrop prism crystal hanging below bluebird's belly!
    const d0 = tr(34, 49), d1 = tr(34, 54);
    line(d0[0], d0[1], d1[0], d1[1], C.S, 1);
    part(() => {
      const tp = tr(34, 55.5);
      poly([
        [tp[0], tp[1] - 3],
        [tp[0] + 2.8, tp[1] + 1],
        [tp[0], tp[1] + 3.5],
        [tp[0] - 2.8, tp[1] + 1]
      ], (x, y) => (x < tp[0] ? C.W : (y < tp[1] ? C.A : C.P)));
    }, C.K, 1);

    // 4. Shimmering rainbow light motes scattering outward as it sways!
    const rainCols = [C.R, C.O, C.Y, C.G, C.A, C.P];
    for (let i = 0; i < 6; i++) {
      const p = ((t / 48) + i / 6) % 1;
      const a = i * (Math.PI * 2 / 6) + Math.sin(ph) * 0.4;
      const dist = 12 + p * 17;
      const mx = 34 + Math.cos(a) * dist;
      const my = 34 + Math.sin(a) * dist * 0.85;
      if (mx > 6 && mx < 61 && my > 6 && my < 61) {
        const col = rainCols[i];
        const sz = Math.sin(p * Math.PI);
        if (sz > 0.25) {
          part(() => {
            px(mx, my, sz > 0.72 ? C.W : col);
            if (sz > 0.65) {
              px(mx - 1, my, col); px(mx + 1, my, col);
              px(mx, my - 1, col); px(mx, my + 1, col);
            }
          }, 0, 1);
        }
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_suncatcher_16bit;
},
function(){
const wooden_bocce_ball_set_16bit = (() => {
  // 芝生に転がる木製ボッチャ球 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    G: "#9ef05b", g: "#66c443", M: "#3f9438", m: "#286130", D: "#1d4226",
    E: "#8c5c38", e: "#633c26",
    R: "#ff7878", r: "#db3b42", Q: "#a61e2e", q: "#661224",
    B: "#78c8ff", b: "#3380d1", U: "#1f5199", u: "#133063",
    Y: "#ffe880", y: "#d49a35",
    W: "#fffdf8", C: "#dce6f2", S: "#a4b3c9"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const RED = [C.q, C.Q, C.r, C.R];
  const BLUE = [C.u, C.U, C.b, C.B];

  // Draw a polished wooden bocce ball with carved turning stripes & warm wood sheen
  function bocceBall(cx, cy, r, ramp, rot, stripeCol, stripeDark) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Rotating carved band longitude around Y-axis for believable rolling!
        const lon = Math.atan2(u, z) + rot;
        const ring = Math.sin(lon * 2);
        const light = Math.max(0, Math.min(1, 0.22 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z)));
        // Polished wooden grain bands
        const isStripe = Math.abs(ring) > 0.78;
        if (isStripe) return light > 0.55 ? stripeCol : stripeDark;
        const grain = Math.abs(Math.sin(v * 7 + u * 2)) < 0.14 ? -0.1 : 0;
        return ramp[Math.max(0, Math.min(3, Math.floor((light + grain) * 4)))];
      });
      // Glossy lacquered wood specular glint
      px(cx - r * 0.35, cy - r * 0.4, C.W);
      px(cx - r * 0.2, cy - r * 0.45, C.W);
      px(cx - r * 0.35, cy - r * 0.25, C.Y);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    // Smooth roll cycle: red ball rolls in briskly from left, decelerates, taps snug near white pallino, rests, then resets
    let p = 0;
    if (t < 24) {
      const u = t / 24;
      p = 1 - (1 - u) * (1 - u); // smooth ease-out deceleration
    } else if (t < 40) {
      p = 1; // snug stop beside the white jack!
    } else {
      const u = (t - 40) / 8;
      p = 1 - u * u;
    }

    // 1. Lush shaped green turf island (with thin soil edge for tactile 16bit depth!)
    part(() => {
      // Dark earthy turf rim underneath
      oval(34, 48.5, 25, 9.5, (x, y) => (y < 51 ? C.E : C.e));
      // Vibrant sunlit manicured lawn top surface
      oval(34, 45.5, 25, 9.5, (x, y) => {
        const stripe = ((Math.floor(x / 6) & 1) === 0);
        const l = (y - 36) / 19;
        if (l < 0.35) return stripe ? C.G : C.g;
        if (l < 0.7) return stripe ? C.g : C.M;
        return C.m;
      });
      // Cute protruding individual grass tufts around rim
      const blades = [[13, 42], [17, 39], [28, 37], [41, 38], [52, 41], [55, 45]];
      blades.forEach(b => {
        line(b[0], b[1], b[0] - 1, b[1] - 3, C.G, 1);
        line(b[0] + 1, b[1], b[0] + 2, b[1] - 2, C.g, 1);
      });
    }, C.K, 1);

    // 2. Stationary wooden blue-striped bocce ball resting back-right
    oval(47, 45, 7.5, 2.5, C.D);
    bocceBall(47, 38, 8.2, BLUE, 0.35, C.Y, C.y);

    // 3. Small crisp white pallino target jack nestled front-right!
    const jackNudge = (t >= 23 && t < 27) ? Math.sin((t - 23) / 4 * Math.PI) * 1.4 : 0;
    const jx = 42 + jackNudge;
    oval(jx, 50.5, 4.2, 1.5, C.D);
    part(() => {
      oval(jx, 47.2, 4.2, 4.2, (x, y) => {
        const u = (x - jx) / 4.2, v = (y - 47.2) / 4.2;
        const l = 0.85 - u * 0.35 - v * 0.4;
        return l > 0.65 ? C.W : (l > 0.35 ? C.C : C.S);
      });
      px(jx - 1, 45.5, C.W);
    }, C.K, 1);

    // 4. Rolling red wooden bocce ball decelerating cleanly to stop beside the white jack!
    const rx = 18 + p * 12;
    const ry = 42.5 + p * 1.5;
    const rot = p * Math.PI * 3.1;
    oval(rx, ry + 7.5, 8.5, 2.6, C.D);
    bocceBall(rx, ry, 8.6, RED, rot, C.Y, C.y);

    // Crisp playful roll trail ticks when moving briskly
    if (t < 18) {
      const m = t % 6;
      px(rx - 11 - m * 0.5, ry + 4, C.W);
      px(rx - 13 - m * 0.4, ry + 1, C.G);
      px(rx - 10, ry + 6, C.g);
    }

    // Happy celebratory "tock!" glint sparkle when red ball settles next to the white jack!
    if (t >= 22 && t < 34) {
      const sp = 1 - Math.abs((t - 28) / 6);
      const sr = Math.max(1, Math.round(sp * 3));
      part(() => {
        for (let i = -sr; i <= sr; i++) { px(38 + i, 37, C.Y); px(38, 37 + i, C.Y); }
        px(38, 37, C.W);
      }, C.K, 1);
    }
    // Gentle breeze sway blades in foreground for extra life
    const breeze = Math.sin(ph) * 1.2;
    line(19, 53, 19 + breeze, 49, C.G, 1);
    line(50, 52, 50 + breeze, 48, C.G, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_bocce_ball_set_16bit;
},
function(){
const wooden_kalimba_thumb_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function rrect(x, y, w, h, r, ramp) {
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.ceil(x + w - 1), y1 = Math.ceil(y + h - 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x + r ? (x + r) - i : i > x + w - 1 - r ? i - (x + w - 1 - r) : 0;
        const dy = j < y + r ? (y + r) - j : j > y + h - 1 - r ? j - (y + h - 1 - r) : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) {
          if (typeof ramp === "string") px(i, j, ramp);
          else {
            const t = (1 - (j - y0) / (h || 1)) * 0.65 + (1 - (i - x0) / (w || 1)) * 0.35;
            const k = Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)));
            px(i, j, ramp[k]);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          if (typeof ramp === "string") px(i, j, ramp);
          else {
            const l = -0.4 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
            const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.5) / 1.5 * ramp.length)));
            px(i, j, ramp[k]);
          }
        }
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          base[i] = lc;
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    if (r < 0) return;
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function noteDot(cx, cy, cFill, cRim, hasStem) {
    ppx(cx, cy, cFill); ppx(cx + 1, cy, cFill);
    ppx(cx, cy + 1, cFill); ppx(cx + 1, cy + 1, cRim);
    if (hasStem) {
      ppx(cx + 1, cy - 1, cRim);
      ppx(cx + 1, cy - 2, cRim);
      ppx(cx + 1, cy - 3, cFill);
      ppx(cx + 2, cy - 3, cFill);
      ppx(cx + 3, cy - 2, cRim);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
        const idx = y * S + x;
        if (!out[idx]) {
          const outline = col("#5a3214");
          if (x > 2 && !out[idx - 1]) out[idx - 1] = outline;
          if (x < S - 3 && !out[idx + 1]) out[idx + 1] = outline;
          if (y > 2 && !out[idx - S]) out[idx - S] = outline;
          if (y < S - 3 && !out[idx + S]) out[idx + S] = outline;
        }
        out[idx] = c;
      }
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const WOOD_DARK = ["#3c1918", "#58241d", "#7a3424", "#9e4b2e"];
  const WOOD_FACE = ["#6b2a1e", "#8e3a25", "#b25230", "#cc6c3e", "#e28d54"];
  const GOLD = ["#8a541a", "#c4842c", "#ebc052", "#fff0a0"];
  const STEEL = ["#586378", "#8391aa", "#b6c4da", "#e5eefc", "#ffffff"];

  // Pluck schedule: tine index, start frame
  const PLUCKS = [
    [4, 0], [2, 6], [6, 12], [3, 18], [5, 24], [1, 30], [7, 36], [4, 42]
  ];
  // 9 tines across center x=34
  const TINE_LEN = [17, 20, 23, 26, 29, 26, 23, 20, 17];
  const TINE_X = [18, 22, 26, 30, 34, 38, 42, 46, 50];

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    const breath = Math.round(Math.sin(phase) * 0.4);

    // Subtle wooden thickness shadow bottom wall
    part(() => {
      poly([
        [12, 50], [16, 61], [52, 61], [56, 50],
        [54, 42], [14, 42]
      ], (x, y) => {
        if (y >= 58) return WOOD_DARK[0];
        if (y >= 55) return WOOD_DARK[1];
        return x < 34 ? WOOD_DARK[2] : WOOD_DARK[1];
      });
      // Vertical grain notches on side rim
      for (let x = 18; x <= 50; x += 5) seg(x, 54, x + (x < 34 ? -1 : 1), 60, "#431a16");
    }, "#251728");

    // Main mahogany soundboard face (slightly trapezoid arched box)
    part(() => {
      poly([
        [17, 17], [51, 17],
        [55, 21], [56, 48], [52, 55],
        [16, 55], [12, 48], [13, 21]
      ], (x, y) => {
        const dx = Math.abs(x - 34) / 22;
        const grain = Math.sin(x * 0.7 + Math.sin(y * 0.25) * 1.4);
        const shade = (1 - (y - 17) / 40) * 0.55 + (1 - dx) * 0.3 + grain * 0.14;
        if (y > 51) return WOOD_FACE[0];
        if (shade > 0.76) return WOOD_FACE[4];
        if (shade > 0.54) return WOOD_FACE[3];
        if (shade > 0.34) return WOOD_FACE[2];
        if (shade > 0.16) return WOOD_FACE[1];
        return WOOD_FACE[0];
      });
      // Warm beveled top highlight & left rim highlight
      seg(18, 18, 50, 18, "#f0a96e");
      seg(14, 21, 13, 47, "#d98249");
      seg(17, 54, 51, 54, "#542117");
      seg(54, 21, 55, 47, "#64261c");
      // Subtle inlaid double pinstripe border
      seg(18, 20, 50, 20, "#ecc26b");
      seg(16, 23, 15, 46, "#b86b35");
      seg(52, 23, 53, 46, "#964628");
      // Subtle wood grain dark streaks
      for (const gx of [19, 25, 43, 49]) {
        for (let y = 24; y < 51; y++) {
          const sx = gx + Math.round(Math.sin(y * 0.28 + gx) * 0.6);
          if ((y + gx) % 5 !== 0) px(sx, y, "#6d2c1e");
        }
      }
      // Subtle diagonal polish sheen sweeping slowly
      const sheen = (f * 1.6) % 76 - 10;
      for (let y = 19; y <= 52; y++) {
        const sx = Math.round(sheen - (y - 20) * 0.65);
        if (sx >= 15 && sx <= 52 && Math.abs(sx - 34) < 19) {
          if (y > 41 || sx < 24 || sx > 44) px(sx, y, "#eda367");
        }
      }
    }, "#251728");

    // Soundhole carved in center-lower body
    const hy = 46;
    ell(34, hy, 7.6, 6.2, "#ecc26b");
    ell(34, hy, 6.4, 5.1, "#4e1d15");
    ell(34, hy + 0.5, 5.4, 4.3, "#2a121b");
    ell(34, hy + 1.3, 4.2, 2.8, "#1b0b12");
    // Decorative gold-cream rosette dots around soundhole
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2 + phase * 0.25;
      const rx = Math.round(34 + Math.cos(a) * 8.4);
      const ry = Math.round(hy + Math.sin(a) * 6.9);
      px(rx, ry, k % 2 ? "#ffe896" : "#d08a38");
    }

    // Carved decorative bottom thumb notches
    px(17, 55, "#421712"); px(51, 55, "#421712");
    seg(22, 52, 26, 52, "#d88a50"); seg(42, 52, 46, 52, "#d88a50");

    // Lower bridge block (curved rosewood saddle)
    part(() => {
      rrect(16, 20, 36, 4, 1, ["#4d1c16", "#6b291e", "#8f3c26"]);
      seg(17, 21, 50, 21, "#d98c54");
    }, "#2e1215");

    // Steel clamping pressure bar + brass screws
    part(() => {
      rrect(16, 25, 36, 3, 1, ["#4a5568", "#8f9eb5", "#d9e4f5"]);
      seg(17, 25, 50, 25, "#ffffff");
      for (const sx of [18, 26, 34, 42, 50]) {
        px(sx, 26, "#ebc052");
        px(sx, 27, "#8a541a");
      }
    }, "#251728");

    // Rosewood front rest rail (gives tines crisp elevation)
    part(() => {
      poly([[15, 29], [53, 29], [52, 31], [16, 31]], "#4a1b16");
      seg(16, 29, 52, 29, "#a65332");
    }, "#2e1215");

    // Compute tine vibrations
    const vib = new Array(9).fill(0);
    const glow = new Array(9).fill(0);
    for (let p = 0; p < PLUCKS.length; p++) {
      const idx = PLUCKS[p][0];
      const dt = (f - PLUCKS[p][1] + F) % F;
      if (dt < 12) {
        const amp = Math.exp(-dt * 0.28);
        vib[idx] += Math.sin(dt * 2.15) * amp * 2.1;
        glow[idx] = Math.max(glow[idx], amp);
      }
    }

    // 9 steel tines extending down from y=21 past bar over soundhole
    for (let i = 0; i < 9; i++) {
      const tx = TINE_X[i];
      const len = TINE_LEN[i];
      const dy = Math.round(vib[i]);
      const yTop = 21;
      const yTip = 22 + len + dy;
      const sway = Math.abs(vib[i]) > 0.7 ? (vib[i] > 0 ? 1 : -1) : 0;

      // Cast shadow under tine tip onto mahogany/soundhole
      seg(tx + 1, 29, tx + 1, Math.min(52, yTip + 2), "#3a1715");
      // Tine body
      for (let y = yTop; y <= yTip; y++) {
        const frac = (y - yTop) / len;
        const ox = frac > 0.55 ? sway * Math.round((frac - 0.55) * 1.4) : 0;
        const hot = glow[i] > 0.35 && frac > 0.5;
        px(tx - 1 + ox, y, "#343b4d");
        px(tx + ox, y, hot ? "#fff6c8" : (frac < 0.35 ? STEEL[3] : STEEL[2]));
        px(tx + 1 + ox, y, hot ? "#ffd966" : STEEL[1]);
        // Bright highlight near tip
        if (y === yTip - 1 || y === yTip) {
          px(tx - 1 + ox, y, "#505d75");
          px(tx + ox, y, hot ? "#ffffff" : "#eef4ff");
          px(tx + 1 + ox, y, hot ? "#ffe485" : "#9baac4");
        }
      }
      // Rounded shiny tip cap
      px(tx + (sway), yTip + 1, "#2a2030");
    }

    // Small gold sound-wave ring puff inside soundhole on active plucks
    for (let p = 0; p < PLUCKS.length; p++) {
      const dt = (f - PLUCKS[p][1] + F) % F;
      if (dt < 8) {
        const rx = 3 + dt * 0.5;
        const ry = 2 + dt * 0.35;
        for (let a = 0; a < 8; a++) {
          const ang = a / 8 * Math.PI * 2 + dt * 0.25;
          ppx(Math.round(34 + Math.cos(ang) * rx), Math.round(hy + Math.sin(ang) * ry), dt < 4 ? "#fff3b8" : "#ebc052");
        }
      }
    }

    // Floating golden musical note particles springing from plucked tines!
    for (let p = 0; p < PLUCKS.length; p++) {
      const idx = PLUCKS[p][0];
      const dt = (f - PLUCKS[p][1] + F) % F;
      if (dt < 16) {
        const t = dt / 15;
        const sx = TINE_X[idx] + Math.round(Math.sin(t * 4.5 + p) * 2.8 + (idx - 4) * t * 0.9);
        const sy = 20 + TINE_LEN[idx] - Math.round(t * (28 + (p % 3) * 3)) + breath;
        if (sy >= 5 && sy <= 58) {
          if (dt >= 1 && dt < 3) {
            star(TINE_X[idx], 22 + TINE_LEN[idx] - 3, 1, "#ffd24d", "#fffce0");
          }
          if (dt >= 2 && dt < 13) {
            if (p % 2 === 0) noteDot(sx, sy, "#fff2ad", "#ebad34", dt < 11);
            else star(sx, sy, dt < 7 ? 2 : 1, "#f2b844", "#fffce0");
          } else if (dt >= 13) {
            ppx(sx, sy, "#ffe28a");
          }
        }
      }
    }
    // Delicate floating eighth-note right above top rim on frame 0..12
    const nLift = (f * 0.5) % 8;
    noteDot(28, Math.round(13 - nLift * 0.5), "#fff2ad", "#d49328", true);

    // Corner polish twinkle on top mahogany rim
    const tw = (f - 10 + F) % F;
    if (tw < 8) star(22, 19, [0, 1, 2, 2, 2, 1, 0, 0][tw], "#ffd261", "#ffffff");
    const tw2 = (f - 34 + F) % F;
    if (tw2 < 8) star(47, 50, [0, 1, 2, 1, 1, 0, 0, 0][tw2], "#ffe082", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return wooden_kalimba_thumb_16bit;
},
function(){
const iridescent_abalone_shell_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    if (c == null) return;
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function star(cx, cy, r, cEdge, cCore) {
    if (r < 0) return;
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  // Deep saturated jewel-like abalone mother-of-pearl iridescent ramp
  const IRID = [
    col("#1b2154"), // midnight indigo
    col("#22428c"), // deep sapphire
    col("#176d9c"), // ocean blue
    col("#149c9c"), // rich teal
    col("#2cc7b0"), // vibrant seafoam
    col("#5ee0bd"), // luminous aqua
    col("#8cf0e3"), // pale opal-aqua
    col("#6898f2"), // cobalt shimmer
    col("#7e5ce6"), // deep royal violet
    col("#b55cd4"), // rich orchid purple
    col("#e878b8"), // rose magenta pearl
    col("#ffbad6"), // soft pink highlight
    col("#6f78db"), // twilight blue-violet
    col("#1c6e9e")  // ocean return
  ];
  const RIM = [col("#3b2d2f"), col("#5c4743"), col("#856a5d"), col("#b0947f"), col("#d9c2ab")];

  // Classic graceful wide ear-shaped abalone shell (tilted gently ~18 deg)
  function shellSDF(x, y) {
    const cx = 34, cy = 34;
    const dx = x - cx, dy = y - cy;
    const ca = 0.94, sa = -0.34;
    const u = dx * ca - dy * sa;
    const v = dx * sa + dy * ca;
    // Asymmetrical wide bowl: narrower spiral apex on left, broad flared lip on right
    const rx = 25.8;
    const widen = 1 + 0.24 * Math.tanh(u / 14);
    const ry = 17.8 * widen;
    const arch = 2.8 * (1 - (u * u) / 680);
    const vn = (v + arch - 0.5) / ry;
    const un = u / rx;
    const ang = Math.atan2(vn, un);
    const ruffle = 0.03 * Math.sin(ang * 6 + 0.3);
    return Math.sqrt(un * un + vn * vn) - ruffle;
  }

  const insideMask = new Uint8Array(N);
  const rimDist = new Float32Array(N);
  const uCoord = new Float32Array(N);
  const vCoord = new Float32Array(N);

  // 5 oval respiratory pores strictly embedded inside the upper-left pearly ridge
  const PORES = [
    [19, 32],
    [25, 25],
    [32, 21],
    [40, 19],
    [48, 20]
  ];

  for (let y = 8; y <= 60; y++) {
    for (let x = 5; x <= 63; x++) {
      const d = shellSDF(x, y);
      if (d <= 1.0) {
        const i = y * S + x;
        insideMask[i] = 1;
        rimDist[i] = d;
        const dx = x - 34, dy = y - 34;
        uCoord[i] = dx * 0.94 - dy * 0.34;
        vCoord[i] = dx * 0.34 + dy * 0.94;
      }
    }
  }

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 0.4);

    // 1. Thick curved calcareous rocky crust underside (sculpted 3D bowl weight)
    part(() => {
      for (let y = 10; y <= 58; y++) {
        for (let x = 6; x <= 62; x++) {
          const i = y * S + x;
          if (!insideMask[i]) continue;
          const yy = y + 3 + bob;
          if (yy >= 4 && yy < S - 4) {
            const bump = ((x * 5 + y * 9) % 4 === 0) ? 1 : 0;
            const shade = y > 47 ? 0 : (x > 42 ? 1 : 2);
            px(x, yy, RIM[Math.min(4, shade + bump)]);
          }
        }
      }
    }, K);

    // 2. Concave luminous iridescent abalone shell body
    part(() => {
      for (let y = 8; y <= 60; y++) {
        for (let x = 5; x <= 63; x++) {
          const i = y * S + x;
          if (!insideMask[i]) continue;
          const d = rimDist[i];
          const u = uCoord[i], v = vCoord[i];
          const yy = y + bob;

          // Rocky natural outer lip framing the jewel interior
          if (d > 0.87) {
            const rib = Math.sin(Math.atan2(v, u) * 14) > 0.15 ? 1 : 0;
            const lit = (v < -2 && u < 14) ? 2 : (v > 6 || u > 16 ? 0 : 1);
            px(x, yy, RIM[Math.min(4, lit + rib + (d < 0.93 ? 1 : 0))]);
            continue;
          }

          // Smooth pearly opalescent rim ring
          if (d > 0.79) {
            const edgeT = ((u * 0.05 - v * 0.04 + phase / (Math.PI * 2)) % 1 + 1) % 1;
            const edgeIdx = Math.floor(edgeT * IRID.length) % IRID.length;
            px(x, yy, d > 0.83 ? (v < 0 ? "#c8b8d6" : "#5e4c63") : IRID[edgeIdx]);
            continue;
          }

          // Concave interior flowing rainbow bands sweeping smoothly around spiral growth ripples
          const su = u + 19, sv = v - 6;
          const rSpiral = Math.sqrt(su * su + sv * sv);
          const ripple = Math.sin(rSpiral * 0.65) * 0.12;
          const curve = (u * 0.028 + v * 0.036 + rSpiral * 0.015 + ripple - phase / (Math.PI * 2)) % 1;
          const t = (curve + 1) % 1;

          let idx = Math.floor(t * IRID.length) % IRID.length;
          // Crisp 16-bit checker dither along band transitions
          const frac = t * IRID.length - Math.floor(t * IRID.length);
          if (frac > 0.78 && ((x + y) & 1) === 0) idx = (idx + 1) % IRID.length;

          // Deep indigo occlusion inside hinge curl & concave shadow pocket
          if (rSpiral < 10 && d > 0.45) idx = 0;
          else if (v > 7 && d > 0.62) idx = Math.min(2, idx);

          // Sleek narrow gliding specular wet pearl sheen arc (never washes out the rich jewel hues!)
          const sheenArc = Math.sin(phase) * 10 + 3;
          const sDist = Math.abs((u - sheenArc) * 0.65 + v * 0.75 + ripple * 7);
          if (sDist < 1.15 && d < 0.72 && rSpiral > 9) {
            px(x, yy, (x + y) % 2 === 0 ? "#ffffff" : "#e3fff8");
          } else if (sDist < 2.1 && d < 0.74 && rSpiral > 9) {
            px(x, yy, ((x + y) & 1) ? "#ffd9ef" : "#b8f7ff");
          } else {
            px(x, yy, IRID[idx]);
          }
        }
      }

      // Sculpted nested spiral apex tucked snugly inside lower-left edge!
      for (let t = 0; t < 26; t++) {
        const a = t * 0.34 + 1.2;
        const r = 1.2 + t * 0.14;
        const sx = Math.round(16 + Math.cos(a) * r);
        const sy = Math.round(42 + bob + Math.sin(a) * r * 0.7);
        if (insideMask[sy * S + sx]) {
          px(sx, sy, t < 10 ? "#21152c" : "#5c4743");
          if (t > 6 && insideMask[(sy - 1) * S + sx]) px(sx, sy - 1, "#d9c2ab");
        }
      }

      // 5 iconic respiratory pores cleanly nested INSIDE the upper rim ridge!
      for (let k = 0; k < PORES.length; k++) {
        const px0 = PORES[k][0], py0 = PORES[k][1] + bob;
        // Raised pearly rim halo
        px(px0 - 2, py0, "#d7c9e6"); px(px0 + 2, py0, "#5e4c63");
        px(px0 - 1, py0 - 1, "#f0e8ff"); px(px0, py0 - 1, "#f0e8ff"); px(px0 + 1, py0 - 1, "#c8b8d6");
        px(px0 - 1, py0 + 1, "#4a384c"); px(px0, py0 + 1, "#3b2c40"); px(px0 + 1, py0 + 1, "#3b2c40");
        // Deep jewel pore hole
        px(px0 - 1, py0, "#1c1328"); px(px0, py0, "#243b7a"); px(px0 + 1, py0, "#1c1328");
        if (((f + k * 8) % F) < 9) px(px0 - 1, py0 - 1, "#ffffff");
      }

      // Crisp concave bowl growth lip highlight sweeping inside lower-right rim
      for (let s = 0; s < 22; s++) {
        const x = 25 + s;
        const y = Math.round(46 - Math.sin(s / 21 * Math.PI * 0.9) * 10) + bob;
        if (s % 3 !== 0 && insideMask[y * S + x]) px(x, y, "#bff7ed");
      }
    }, K);

    // Subtle crisp pearl sparkles gliding across the wet nacre interior
    const sp1 = (f - 4 + F) % F;
    if (sp1 < 10) star(43, 30 + bob, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][sp1], "#5ee0bd", "#ffffff");
    const sp2 = (f - 22 + F) % F;
    if (sp2 < 10) star(31, 37 + bob, [0, 1, 2, 2, 3, 2, 1, 0, 0, 0][sp2], "#ffbad6", "#ffffff");
    const sp3 = (f - 36 + F) % F;
    if (sp3 < 8) star(52, 29 + bob, [0, 1, 2, 1, 1, 0, 0, 0][sp3], "#8cf0e3", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return iridescent_abalone_shell_16bit;
},
function(){
const cedar_bath_stool_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];
  const mist = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) px(i, j, c);
      }
    }
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function steamRibbon(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = (k - Math.floor(f * 0.5) + seed * 7 + F) % 12;
      if (cyc >= 7) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed) * 2.1);
      const sy = Math.round(y - k);
      if (sy < 4 || sy > S - 4) continue;
      mist.push(sx, sy);
      if (k < h - 4 && cyc < 5) mist.push(sx + 1, sy);
    }
  }
  function star(cx, cy, r, cEdge, cCore) {
    if (r < 0) return;
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    // Draw soft bath steam with gentle lavender-blue tint so it reads smoothly on light & dark backgrounds
    const mOut = col("#a8b6cf");
    const mCore = col("#f9fbff");
    for (let i = 0; i < mist.length; i += 2) {
      const mx = mist[i], my = mist[i + 1];
      if (mx < 3 || my < 3 || mx >= S - 3 || my >= S - 3) continue;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (my + ay) * S + (mx + ax);
        if (!out[idx]) out[idx] = mOut;
      }
    }
    for (let i = 0; i < mist.length; i += 2) {
      const mx = mist[i], my = mist[i + 1];
      if (mx >= 3 && my >= 3 && mx < S - 3 && my < S - 3) out[my * S + mx] = mCore;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  // Fresh pale warm hinoki cypress wood ramp
  const H_TOP = ["#b98d59", "#d6ab74", "#ecc893", "#f7dfb6", "#fff1d6"];
  const H_FRONT = ["#7c5534", "#9e6f44", "#c2925e", "#dbaf79", "#ebd09e"];
  const H_SIDE = ["#5e3e28", "#7d5536", "#9f7148", "#bd8f5d"];
  const DROP = ["#3c7fa6", "#6fc4eb", "#b8ecff", "#ffffff"];

  function drawScene(f) {
    // 1. Rear cross-rail & shadow leg behind arched gap
    part(() => {
      // Back crossbar rail visible under front arch
      poly([[18, 43], [46, 43], [46, 48], [18, 48]], (x, y) => y === 43 ? H_SIDE[2] : (y >= 46 ? H_SIDE[0] : H_SIDE[1]));
      // Inner shadow of back-left leg
      poly([[16, 41], [23, 41], [22, 57], [15, 57]], H_SIDE[0]);
      // Inner shadow of back-right leg
      poly([[45, 39], [52, 39], [53, 56], [46, 56]], H_SIDE[0]);
    }, "#2e1b21");

    // 2. Right side angled slab wall (darker shaded plane)
    part(() => {
      poly([
        [45, 33], [56, 27], [59, 55], [53, 58],
        [52, 51], [48, 53], [46, 61], [43, 61]
      ], (x, y) => {
        // Horizontal grain ripples
        const gr = Math.sin(y * 0.65 + x * 0.08);
        const shade = (1 - (y - 27) / 36) * 0.55 + gr * 0.25;
        if (shade > 0.62) return H_SIDE[3];
        if (shade > 0.35) return H_SIDE[2];
        if (shade > 0.12) return H_SIDE[1];
        return H_SIDE[0];
      });
      // Bevel join edge
      seg(55, 29, 58, 54, "#543522");
      seg(46, 34, 44, 59, "#9e6f44");
      // Fine hinoki horizontal grain streaks
      for (const gy of [37, 42, 47, 52]) seg(46, gy, 57, gy - 3, "#6d482b");
    }, "#251728");

    // 3. Front slab face with traditional curved arch cutout
    part(() => {
      poly([
        [10, 32], [45, 32],
        [46, 60], [38, 60],
        [37, 51], [34, 47], [28, 45], [22, 47], [19, 51],
        [18, 60], [9, 60]
      ], (x, y) => {
        const gr = Math.sin(y * 0.72 + Math.sin(x * 0.25) * 0.9);
        const warm = (1 - (y - 32) / 30) * 0.55 + (1 - x / 46) * 0.22 + gr * 0.22;
        // Wet darker bottom feet!
        if (y >= 56) return H_FRONT[0];
        if (y === 55 && ((x + 1) % 3 !== 0)) return H_FRONT[1];
        if (warm > 0.78) return H_FRONT[4];
        if (warm > 0.54) return H_FRONT[3];
        if (warm > 0.30) return H_FRONT[2];
        if (warm > 0.10) return H_FRONT[1];
        return H_FRONT[0];
      });
      // Top bevel highlight under overhanging seat slab
      seg(11, 33, 44, 33, "#6e472c");
      seg(11, 34, 44, 34, "#f0d4a2");
      // Left lit bevel highlight
      seg(10, 34, 9, 58, "#e6c38c");
      // Inner arch shadow rim
      seg(19, 51, 22, 47, "#6c482c");
      seg(22, 47, 28, 45, "#593824");
      seg(28, 45, 34, 47, "#6c482c");
      seg(34, 47, 37, 51, "#7c5534");
      // Subtle wood grain & charming small hinoki knot
      for (const gy of [37, 41, 44, 53]) {
        seg(12, gy, 18, gy, "#ab7d4e");
        seg(38, gy, 44, gy, "#ab7d4e");
      }
      seg(13, 39, 42, 39, "#a57548");
      // Small oval wood knot on left leg
      ell(14, 49, 2, 1.2, "#7e5433");
      px(14, 49, "#5c3b23");
      // Dowel mortise joints (classic wooden bath stool joinery!)
      for (const dx of [13, 42]) {
        for (const dy of [36, 44]) {
          px(dx, dy, "#6c472c");
          px(dx + 1, dy, "#c99b66");
        }
      }
    }, "#251728");

    // 4. Thick overhanging top seat plank (slight charming 3/4 perspective)
    part(() => {
      // Under-bevel front & side lip thickness
      poly([[7, 29], [46, 29], [58, 23], [58, 27], [46, 33], [7, 33]], (x, y) => x > 46 ? H_SIDE[1] : H_FRONT[2]);
      seg(7, 32, 46, 32, "#7c5534");
      seg(46, 32, 58, 26, "#5e3e28");

      // Bright top plank face
      poly([[19, 21], [57, 21], [58, 23], [46, 29], [7, 29], [7, 27]], (x, y) => {
        const gr = Math.sin((y + x * 0.14) * 1.15);
        const lit = (1 - (x - 7) / 52) * 0.45 + (1 - (y - 21) / 10) * 0.3 + gr * 0.2;
        if (lit > 0.72) return H_TOP[4];
        if (lit > 0.48) return H_TOP[3];
        if (lit > 0.26) return H_TOP[2];
        if (lit > 0.08) return H_TOP[1];
        return H_TOP[0];
      });
      // Crisp bright bevel edge on front/left lip
      seg(8, 28, 45, 28, "#fff5e0");
      seg(8, 27, 20, 21, "#fff5e0");
      seg(46, 28, 57, 22, "#ecc893");
      // Wood slat seam lines across seat top
      seg(15, 24, 53, 24, "#be915c");
      seg(11, 26, 49, 26, "#c99b66");
    }, "#251728");

    // Iconic central oval finger-grip hole in seat top
    ell(33, 25, 6.8, 2.3, "#7a5330");
    ell(33, 25.5, 5.8, 1.6, "#2c1b18");
    seg(28, 24, 38, 24, "#cfa26c");

    // Glossy water beads clinging to wet stool top + sliding droplet on front slab!
    // Static glistening droplets on top edge
    const beads = [[14, 27], [24, 27], [43, 25], [49, 24], [12, 31], [44, 31]];
    for (let i = 0; i < beads.length; i++) {
      const bx = beads[i][0], by = beads[i][1];
      px(bx, by, DROP[1]);
      px(bx + 1, by, DROP[0]);
      px(bx, by - 1, ((f + i * 7) % 16 < 5) ? DROP[3] : DROP[2]);
    }
    // Sliding droplet traveling slowly down the front right slab edge
    const dProg = (f % 24) / 24;
    const dropY = 34 + Math.round(dProg * 21);
    const dropX = 41 + (dProg > 0.5 ? 0 : 0);
    // Faint wet trail above droplet
    for (let ty = 34; ty < dropY; ty += 2) px(dropX, ty, "#a47a4e");
    ppx(dropX, dropY, DROP[1]);
    ppx(dropX, dropY + 1, DROP[0]);
    ppx(dropX, dropY - 1, DROP[2]);
    ppx(dropX - 1, dropY, DROP[3]);

    // Second droplet falling on left leg offset by half cycle
    const d2Prog = ((f + 12) % 24) / 24;
    const d2Y = 35 + Math.round(d2Prog * 19);
    ppx(16, d2Y, DROP[1]);
    ppx(16, d2Y + 1, DROP[0]);
    ppx(15, d2Y, DROP[3]);

    // Soft rising fragrant bath steam ribbons!
    steamRibbon(19, 22, 16, f, 0);
    steamRibbon(32, 20, 18, f, 2);
    steamRibbon(46, 21, 16, f, 4);

    // Subtle droplet sparkle twinkles
    const t1 = (f - 6 + F) % F;
    if (t1 < 8) star(24, 26, [0, 1, 2, 2, 1, 1, 0, 0][t1], "#7cd6ff", "#ffffff");
    const t2 = (f - 28 + F) % F;
    if (t2 < 8) star(45, 25, [0, 1, 2, 1, 1, 0, 0, 0][t2], "#7cd6ff", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    mist.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return cedar_bath_stool_16bit;
},
function(){
const golden_petal_spiral_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const post = [];
  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) base[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush(outlineCol) {
    out.set(base);
    // Selective warm plum/amber crisp outline so luminous spiral reads clearly on light & dark backgrounds
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = outlineCol;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  // Palettes: Gold petal, Peach-Sakura petal, Warm Wind Ribbon
  const GOLD = [col("#8a4f1c"), col("#d18c2e"), col("#f7c852"), col("#fff09c"), col("#fffbe6")];
  const PINK = [col("#7a2e46"), col("#c95a7a"), col("#f294ad"), col("#ffc9d8"), col("#fff2f6")];
  const RIBBON = [col("#c97e38"), col("#f2b65a"), col("#ffe294"), col("#fff7d6")];
  const RIBBON_P = [col("#c76985"), col("#f5a6be"), col("#ffdce8")];
  const OUT_C = col("#42202d");

  // Draw a crisp pixel-art flower petal tilted & foreshortened in 3D
  function drawPetal(cx, cy, rx, ry, ang, isPink, flipScale, bright) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pal = isPink ? PINK : GOLD;
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    const rEff = Math.max(0.9, ry * flipScale);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        // Rotate into petal space
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Heart-notched cherry/gold petal curve
        const un = u / rx;
        const notch = un > 0.45 ? Math.max(0, 1 - Math.abs(v / rEff) * 2.2) * 0.28 : 0;
        const taper = 1 + 0.28 * un;
        const vn = v / (rEff * Math.max(0.35, taper));
        const d = (un + notch) * (un + notch) + vn * vn;
        if (d <= 1.0) {
          const lit = bright ? 0.22 : 0;
          const shade = (-un * 0.35 - vn * 0.38 + 0.55) + lit;
          let k = Math.max(0, Math.min(4, Math.floor(shade * 5)));
          if (d > 0.72 && !bright) k = Math.max(0, k - 1);
          px(Math.round(cx + dx), Math.round(cy + dy), pal[k]);
        }
      }
    }
  }

  // Spiral wind ribbon strand (double-helix tapered comet arc)
  function drawHelixBand(f, strandIdx, passFront) {
    const phase = f / F * Math.PI * 2;
    const segs = 120;
    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1); // 0 bottom .. 1 top
      const zAngle = t * Math.PI * 3.1 - phase + strandIdx * Math.PI;
      const depth = Math.sin(zAngle); // -1 back .. +1 front
      if (passFront ? depth < 0 : depth >= 0) continue;

      // Tapered cone vortex widening gracefully within 78-85% occupancy
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const radius = 4 + env * 14.5;
      const cx = 34 + Math.cos(zAngle) * radius;
      const cy = 56 - t * 44;

      // Break into graceful airy dashed wind ribbons flowing upward
      const dash = (t * 3.6 - f / F * 2 + strandIdx * 0.5) % 1;
      const modDash = (dash + 1) % 1;
      if (modDash > 0.68) continue;

      const thick = modDash > 0.14 && modDash < 0.52 ? (passFront ? 1.7 : 1.0) : 0.7;
      const isP = strandIdx === 1;
      const colCore = isP ? (passFront ? RIBBON_P[2] : RIBBON_P[1]) : (passFront ? RIBBON[3] : RIBBON[1]);
      const colEdge = isP ? RIBBON_P[0] : (passFront ? RIBBON[2] : RIBBON[0]);

      const x0 = Math.round(cx), y0 = Math.round(cy);
      px(x0, y0, colCore);
      if (thick > 1.2) {
        px(x0, y0 + 1, colEdge);
        if (passFront && modDash > 0.22 && modDash < 0.44) px(x0 + 1, y0, colCore);
      }
    }
  }

  // Deterministic set of 20 dancing petals rising along the helix
  const PETALS = [];
  for (let i = 0; i < 20; i++) {
    PETALS.push({
      tOff: i / 20,
      strand: i % 2,
      aOff: (i * 1.7) % (Math.PI * 2),
      rMul: 0.72 + ((i * 37) % 10) * 0.055,
      size: 2.8 + (i % 3) * 0.75,
      pink: i % 2 === 1,
      spinDir: i % 3 === 0 ? -1 : 1,
      spd: (i % 2 === 0 ? 1 : 2)
    });
  }

  function drawPetals(f, passFront) {
    const phase = f / F * Math.PI * 2;
    const list = [];
    for (let i = 0; i < PETALS.length; i++) {
      const p = PETALS[i];
      // Seamless vertical cycle wrapping over 48 frames (1 full wrap per loop)
      const t = (p.tOff + f / F) % 1;
      const zAngle = t * Math.PI * 3.1 - phase + p.aOff;
      const depth = Math.sin(zAngle);
      if (passFront ? depth < 0 : depth >= 0) continue;

      const env = Math.sin(Math.pow(t, 0.75) * Math.PI);
      const radius = (3.5 + env * 15.2) * p.rMul;
      const cx = 34 + Math.cos(zAngle) * radius;
      const cy = 56 - t * 44;
      // Fade scale smoothly at very bottom birth & top release
      const lifeScale = Math.min(1, t * 5.2, (1 - t) * 5.0);
      const rx = p.size * (0.72 + lifeScale * 0.45) * (passFront ? 1.1 : 0.84);
      const ry = rx * 0.68;
      const flip = 0.42 + Math.abs(Math.cos(phase * p.spd + i * 1.3)) * 0.58;
      const ang = phase * p.spinDir + i * 0.9;
      list.push({ cx, cy, rx, ry, ang, pink: p.pink, flip, depth, bright: passFront && depth > 0.4 });
    }
    list.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (q.rx < 1.2) continue;
      drawPetal(q.cx, q.cy, q.rx, q.ry, q.ang, q.pink, q.flip, q.bright);
    }
  }

  function drawScene(f) {
    // 1. Back half of wind ribbons + far petals
    drawHelixBand(f, 0, false);
    drawHelixBand(f, 1, false);
    drawPetals(f, false);

    // 2. Front luminous wind ribbons + near tumbling petals
    drawHelixBand(f, 0, true);
    drawHelixBand(f, 1, true);
    drawPetals(f, true);

    // 3. Swirling sparkling light particles rising & twinkling smoothly
    const phase = f / F * Math.PI * 2;
    for (let i = 0; i < 12; i++) {
      const t = (i / 12 + f / F) % 1;
      const a = t * Math.PI * 3.8 + i * 1.1 - phase;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const r = 4.5 + env * 15;
      const sx = Math.round(34 + Math.cos(a) * r);
      const sy = Math.round(55 - t * 43);
      const tw = (f + i * 7) % 12;
      if (t > 0.08 && t < 0.92) {
        if (tw < 2) star(sx, sy, 2, i % 2 ? "#ffd2eb" : "#ffd252", "#ffffff");
        else if (tw < 5) star(sx, sy, 1, i % 2 ? "#ff9ec4" : "#ffe078", "#fffce6");
        else if (tw < 9) ppx(sx, sy, i % 2 ? "#ffc9d8" : "#fff09c");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    drawScene(f);
    flush(OUT_C);
    return canvas;
  };
})();
return golden_petal_spiral_16bit;
},
function(){
const health_bar_gem_frame_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    if (c == null) return;
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.ceil(x + w - 1), y1 = Math.ceil(y + h - 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x + r ? (x + r) - i : i > x + w - 1 - r ? i - (x + w - 1 - r) : 0;
        const dy = j < y + r ? (y + r) - j : j > y + h - 1 - r ? j - (y + h - 1 - r) : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    if (r < 0) return;
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#593112", "#995c1c", "#d1932d", "#f5cd58", "#fff09c"];
  const RUBY = ["#5e0b22", "#9e1432", "#db2a42", "#ff5e6c", "#ffa6b0", "#ffffff"];
  const GREEN = ["#0d4728", "#177a3f", "#2ab34e", "#61de5e", "#b8ff8f"];
  const CAV = ["#140c1a", "#21152b", "#33223e"];

  // Hand-sculpted classic crisp plump RPG heart mask (21x19 outer bezel, 15x13 gem)
  // Row-by-row symmetric half-widths from top to bottom point!
  const BEZEL_ROWS = [
    [2, 5, 2],  // y - 10: twin top arches (left half start, end, gap?) -> use explicit spans
  ];
  function drawCrispHeart(cx, cy, outer, fn) {
    // outer=true -> 23w x 20h ornate bezel; outer=false -> 17w x 15h jewel heart
    const h = outer ? 20 : 15;
    const hw = outer ? [
      [3, 7],   // twin lobes row 0 (gap in middle)
      [2, 9],   // row 1
      [1, 10],  // row 2
      [1, 11],  // row 3
      [0, 11],  // row 4 (center meets!)
      [0, 11],  // row 5
      [0, 11],  // row 6
      [0, 10],  // row 7
      [0, 10],  // row 8
      [0, 9],   // row 9
      [0, 8],   // row 10
      [0, 7],   // row 11
      [0, 6],   // row 12
      [0, 5],   // row 13
      [0, 4],   // row 14
      [0, 3],   // row 15
      [0, 2],   // row 16
      [0, 1],   // row 17
      [0, 0],   // row 18
      [0, 0]
    ] : [
      [2, 5],   // row 0
      [1, 7],   // row 1
      [1, 8],   // row 2
      [0, 8],   // row 3 (center meets)
      [0, 8],   // row 4
      [0, 8],   // row 5
      [0, 7],   // row 6
      [0, 6],   // row 7
      [0, 5],   // row 8
      [0, 4],   // row 9
      [0, 3],   // row 10
      [0, 2],   // row 11
      [0, 1],   // row 12
      [0, 0],   // row 13
      [0, 0]
    ];
    const y0 = cy - Math.floor(h / 2);
    const maxW = outer ? 11 : 8;
    for (let r = 0; r < h; r++) {
      const a = hw[r][0], b = hw[r][1];
      const y = y0 + r;
      if (a === 0 && b === 0) {
        px(cx, y, fn(cx, y, 0, (r - h * 0.4) / (h * 0.5)));
      } else {
        for (let dx = -b; dx <= b; dx++) {
          if (Math.abs(dx) < a) continue;
          px(cx + dx, y, fn(cx + dx, y, dx / maxW, (r - h * 0.4) / (h * 0.5)));
        }
      }
    }
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function drawScene(f) {
    // Smooth HP fill curve: starts at lively 52%, fills to 100%, gleams, cycles cleanly to 34% and back!
    let fill;
    let fullFlash = false;
    if (f < 20) {
      fill = 0.52 + 0.48 * easeInOut(f / 19);
    } else if (f < 30) {
      fill = 1.0;
      fullFlash = f < 26;
    } else if (f < 40) {
      fill = 1.0 - 0.66 * easeInOut((f - 30) / 9);
    } else {
      fill = 0.34 + 0.18 * easeInOut((f - 40) / 7);
    }

    const barX = 24, barY = 27, barW = 33, barH = 14;

    // 1. Ornate right gold arrow scroll finial + tiny center emerald crest!
    part(() => {
      poly([[56, 28], [62, 34], [56, 40], [53, 34]], (x, y) => y < 33 ? GOLD[3] : (y === 34 ? GOLD[2] : GOLD[1]));
      seg(56, 29, 60, 34, GOLD[4]);
      px(58, 34, fill > 0.96 ? "#b8ff8f" : "#2ab34e");
      // Subtle sculpted gold crest wings above/below bar middle
      poly([[34, 21], [39, 23], [44, 23], [49, 21], [49, 24], [34, 24]], (x, y) => y <= 22 ? GOLD[3] : GOLD[2]);
      px(41, 22, "#4ef07c"); px(42, 22, "#b8ff8f");
      poly([[36, 44], [47, 44], [45, 47], [38, 47]], (x, y) => y <= 45 ? GOLD[2] : GOLD[0]);
    }, K);

    // 2. Main gilded horizontal gauge frame
    part(() => {
      rrect(17, 24, 42, 20, 4, (x, y) => {
        if (y <= 25) return GOLD[4];
        if (y <= 27) return GOLD[3];
        if (y >= 42) return GOLD[0];
        if (y >= 40) return GOLD[1];
        return GOLD[2];
      });
      // Outer metallic rivets along top/bottom rail
      for (const rx of [29, 41, 53]) {
        px(rx, 25, GOLD[4]); px(rx + 1, 25, GOLD[1]);
        px(rx, 42, GOLD[3]); px(rx + 1, 42, GOLD[0]);
      }
      seg(24, 26, 56, 26, GOLD[0]);
      seg(24, 41, 56, 41, GOLD[4]);
      // Subtle gold shine gliding along top bar rail
      const railSh = Math.round((f * 1.4) % 44 + 20);
      if (railSh >= 24 && railSh <= 56) {
        px(railSh, 24, "#ffffff");
        px(railSh + 1, 24, GOLD[4]);
      }
    }, K);

    // 3. Dark recessed cavity trough
    part(() => {
      rrect(barX, barY, barW, barH, 2, (x, y) => {
        if (y <= barY + 1 || x <= barX + 1) return CAV[0];
        if (y >= barY + barH - 2) return CAV[2];
        return CAV[1];
      });
      for (let y = barY + 2; y < barY + barH - 1; y++) {
        for (let x = barX + 2; x < barX + barW - 1; x++) {
          if (((x - y) & 3) === 0) px(x, y, "#2a1c36");
        }
      }
    }, "#3b2316");

    // 4. Glossy vibrant emerald-lime HP fill bar!
    const fillW = Math.max(2, Math.round((barW - 2) * fill));
    const fx0 = barX + 1, fy0 = barY + 1, fh = barH - 2;
    const sweep = (f * 2.1) % 54 - 10;
    for (let y = fy0; y < fy0 + fh; y++) {
      const ly = y - fy0;
      for (let x = fx0; x < fx0 + fillW; x++) {
        let c;
        if (fullFlash) {
          c = ly <= 2 ? "#ffffff" : (ly >= fh - 2 ? "#61de5e" : "#ccffb5");
        } else if (ly === 0) {
          c = GREEN[4];
        } else if (ly <= 2) {
          c = GREEN[3];
        } else if (ly === 3) {
          c = ((x & 3) !== 0) ? GREEN[4] : GREEN[3];
        } else if (ly <= 7) {
          c = GREEN[2];
        } else if (ly <= 9) {
          c = GREEN[1];
        } else {
          c = GREEN[0];
        }
        const dSh = (x - fx0) - (ly * 0.6) - sweep;
        if (!fullFlash && dSh > -1.8 && dSh < 1.8) c = ly < 5 ? "#f5fff0" : "#b8ff8f";
        if (x === fx0 + fillW - 1 && fill < 0.99) c = ly < 6 ? "#ffffff" : "#b8ff8f";
        px(x, y, c);
      }
    }

    // Crisp vertical graduation notches
    for (const gx of [33, 41, 49]) {
      for (let y = barY + 1; y < barY + barH - 1; y++) {
        if (gx < fx0 + fillW - 1) {
          if (y === barY + 1 || y >= barY + barH - 3) px(gx, y, "#0f522f");
        } else if (y % 2 === 0) {
          px(gx, y, "#3d2d4a");
        }
      }
    }

    // 5. Crisp classic ornate GOLD HEART bezel on the left!
    const hx = 17, hy = 35;
    const pulse = (f >= 20 && f < 26) || (f >= 2 && f < 6);
    part(() => {
      drawCrispHeart(hx, hy, true, (x, y, ux, uy) => {
        if (uy < -0.25) return GOLD[4];
        if (uy > 0.35) return GOLD[0];
        return ux < 0 ? GOLD[3] : GOLD[1];
      });
      // Tiny gleaming corner studs flanking upper heart arches
      px(hx - 6, hy - 10, GOLD[4]); px(hx + 6, hy - 10, GOLD[4]);
    }, K);

    // 6. Faceted luminous ruby-red heart gem inside the gold bezel!
    part(() => {
      drawCrispHeart(hx, hy - 1, false, (x, y, ux, uy) => {
        if (pulse && ux < 0.25 && uy < 0.2) {
          return (ux < -0.15 && uy < -0.25) ? RUBY[5] : RUBY[4];
        }
        // Clean cut jewel facets
        if (ux < -0.25 && uy < -0.1) return RUBY[4];
        if (ux < 0.1 && uy < -0.45) return RUBY[3];
        if (uy > 0.45 || (ux > 0.3 && uy > -0.1)) return RUBY[0];
        if (ux > 0.15 || uy > 0.1) return RUBY[1];
        return RUBY[2];
      });
      // Sharp white jewel specular crescent on upper-left lobe
      px(hx - 4, hy - 4, "#ffffff");
      px(hx - 3, hy - 5, "#ffffff");
      px(hx - 5, hy - 3, RUBY[4]);
      px(hx + 3, hy + 1, RUBY[4]);
    }, "#420919");

    // 7. Crisp sparkle glints & tiny heal particles
    const tGem = (f - 22 + F) % F;
    if (tGem < 10) star(12, 27, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][tGem], "#ffb0bd", "#ffffff");
    const tEnd = (f - 10 + F) % F;
    if (tEnd < 8) star(54, 29, [0, 1, 2, 2, 1, 0, 0, 0][tEnd], "#b8ff8f", "#ffffff");
    const tTip = (f - 24 + F) % F;
    if (tTip < 8) star(59, 34, [0, 1, 2, 2, 1, 0, 0, 0][tTip], "#fff09c", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return health_bar_gem_frame_16bit;
}
]);

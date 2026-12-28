window.pixelBatch("6641-16bit",[
function(){
const obsidian_lava_ledge_16bit = (() => {
  // 溶岩が脈打つ黒曜石の足場 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    // Sharp glossy volcanic obsidian crystal tones (cool violet-indigo dark stone)
    oH: "#8578ab",
    o1: "#584c78",
    o2: "#3b3054",
    o3: "#281e3b",
    o4: "#1b1229",
    // Molten pulsing lava tones
    l0: "#fff8a6",
    l1: "#ffc83d",
    l2: "#ff6624",
    l3: "#c7241e",
    l4: "#78141c",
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else {
        px(x, y, c);
        px(x + 1, y, c);
        px(x, y + 1, c);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const pulse2 = 0.5 + 0.5 * Math.sin(ph * 2 + 0.7);
    const hotCore = pulse > 0.45 ? C.l0 : C.l1;
    const midMagma = pulse > 0.3 ? C.l1 : C.l2;
    const edgeMagma = pulse > 0.65 ? C.l2 : C.l3;
    const warmRim = pulse > 0.55 ? C.l3 : C.l4;

    part(() => {
      // Jagged angular obsidian crystal stalactites/rock mass hanging underneath
      poly([
        [10, 30], [13, 40], [18, 38], [23, 50], [29, 43],
        [34, 54], [40, 45], [47, 50], [52, 39], [57, 32],
        [58, 28], [10, 28],
      ], (x, y) => {
        if (x < 19 && y < 40) return C.o2;
        if (x < 28 && y < 48) return (x + y) % 5 === 0 ? C.o3 : C.o2;
        if (x > 46 && y < 44) return C.o4;
        if (y > 46) return C.o4;
        return C.o3;
      });

      // Distinct sharp obsidian side shards & crisp glass-stone highlight ridges
      poly([[10, 30], [17, 31], [18, 38], [13, 40]], C.o1);
      poly([[19, 31], [27, 31], [29, 43], [23, 50]], C.o2);
      poly([[29, 31], [38, 31], [40, 45], [34, 54]], C.o3);
      poly([[34, 54], [38, 39], [40, 45]], C.o4);
      poly([[42, 31], [51, 31], [47, 50], [40, 45]], C.o2);
      poly([[51, 31], [57, 32], [52, 39]], C.o4);

      // Glossy angular top flat-ish obsidian walking slab
      poly([
        [9, 26], [16, 20], [34, 18], [52, 20], [59, 26],
        [54, 32], [35, 34], [15, 32],
      ], (x, y) => {
        if (y < 23 && x < 42) return C.o1;
        if (y < 28 && x < 30) return C.o1;
        if (y > 29 && x > 42) return C.o3;
        return C.o2;
      });
      // Razor-sharp violet obsidian specular bevels along top edge
      line(10, 26, 17, 21, C.oH, 1);
      line(17, 21, 35, 19, C.oH, 1);
      line(35, 19, 51, 21, C.o1, 1);
      line(15, 31, 35, 33, C.oH, 1);
      line(10, 27, 15, 31, C.o1, 1);
      line(14, 39, 17, 31, C.oH, 1);
      line(23, 49, 26, 33, C.o1, 1);
      line(34, 52, 34, 34, C.o1, 1);
      line(47, 49, 48, 32, C.o1, 1);

      // Glowing magma fissures crisscrossing top deck & dripping down front rock face!
      // Outer heat-glow halo rim staining nearby obsidian edges
      const glowPts = [
        [20, 24, 28, 29], [28, 29, 39, 25], [39, 25, 49, 27],
        [28, 29, 31, 38], [31, 38, 34, 49], [39, 25, 43, 35],
        [43, 35, 45, 43], [20, 24, 15, 30], [15, 30, 19, 37],
      ];
      for (const [x0, y0, x1, y1] of glowPts) line(x0, y0, x1, y1, warmRim, 2);
      for (const [x0, y0, x1, y1] of glowPts) line(x0, y0, x1, y1, edgeMagma, 2);
      // Bright orange lava veins
      line(20, 24, 28, 29, midMagma, 1);
      line(28, 29, 39, 25, midMagma, 1);
      line(39, 25, 49, 27, midMagma, 1);
      line(28, 29, 31, 38, midMagma, 1);
      line(31, 38, 34, 48, edgeMagma, 1);
      line(39, 25, 43, 35, midMagma, 1);
      line(43, 35, 45, 42, edgeMagma, 1);
      line(20, 24, 15, 30, midMagma, 1);
      line(15, 30, 18, 36, edgeMagma, 1);
      // White-hot pulsing core nodes at fissure intersections
      px(28, 29, hotCore);
      px(29, 29, hotCore);
      px(28, 30, midMagma);
      px(39, 25, hotCore);
      px(40, 25, C.l1);
      px(20, 24, pulse2 > 0.5 ? C.l0 : C.l1);
      px(31, 38, pulse2 > 0.4 ? C.l0 : C.l1);
      px(43, 35, pulse > 0.5 ? C.l0 : C.l2);
      px(15, 30, pulse > 0.5 ? C.l1 : C.l2);
      px(33, 45, pulse > 0.6 ? C.l1 : C.l2);
      // Tiny glowing magma pool glowing under top right crack
      px(47, 26, pulse > 0.55 ? C.l0 : C.l1);
      px(48, 27, C.l2);
    }, C.K, 2);

    // Rising tiny volcanic ember sparks floating gently above glowing cracks
    const embers = [
      [28, 24, 0.0],
      [40, 21, 0.35],
      [18, 21, 0.65],
      [48, 23, 0.85],
    ];
    for (let i = 0; i < embers.length; i++) {
      const [ex0, ey0, off] = embers[i];
      const u = ((t / 48) + off) % 1;
      const ey = Math.round(ey0 - u * 13);
      const ex = Math.round(ex0 + Math.sin(u * Math.PI * 2 + i * 2) * 2.5);
      if (u < 0.82 && ey >= 5) {
        const col = u < 0.35 ? C.l0 : u < 0.62 ? C.l1 : C.l2;
        px(ex, ey, col);
        if (u < 0.45) px(ex + 1, ey, C.l2);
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
return obsidian_lava_ledge_16bit;
},
function(){
const knit_pom_earmuffs_16bit = (() => {
  // ぽんぽん付き白いニット耳当て 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    w1: "#f3eef0",
    w2: "#dbd4dd",
    w3: "#b2a9bd",
    w4: "#7f768e",
    // Warm rose-gold / wood clasp accents connecting band to plush cuffs
    aH: "#ffd9c2",
    a1: "#e39d82",
    a2: "#a85f4e",
    // Cozy subtle winter frost sparkle
    Q: "#d8f5ff",
    P: "#ffd2dc",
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // Fluffy cloud-tuft circular ear cushion / pom-pom
  function fluffBall(cx, cy, r, blush = false) {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.25;
      const ox = cx + Math.cos(a) * (r * 0.56);
      const oy = cy + Math.sin(a) * (r * 0.56);
      oval(ox, oy, r * 0.48, r * 0.46, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r;
        const lit = -0.45 * u - 0.55 * v + 0.42;
        if (lit > 0.65) return C.W;
        if (lit > 0.35) return C.w1;
        if (lit > 0.1) return C.w2;
        return C.w3;
      });
    }
    oval(cx, cy, r * 0.86, r * 0.82, (x, y) => {
      const u = (x - cx) / r, v = (y - cy) / r;
      const lit = -0.4 * u - 0.5 * v + 0.45;
      if (blush && u * u + v * v < 0.18) return C.P;
      if (lit > 0.68) return C.W;
      if (lit > 0.38) return C.w1;
      if (lit > 0.12) return C.w2;
      return C.w3;
    });
    // Cozy warm plush highlights
    oval(cx - r * 0.28, cy - r * 0.32, r * 0.24, r * 0.18, C.W);
  }
  function star(x, y, r, c = C.W, core = C.Q) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, core);
    }, C.K, 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bounce = Math.round(-Math.abs(Math.sin(ph)) * 2.2);
    const flex = Math.sin(ph * 2) * 1.1;
    const pomSwingL = Math.sin(ph - 0.55) * 2.6;
    const pomSwingR = Math.sin(ph - 0.35) * 2.6;

    const cx = 34;
    const bandCY = 32 + bounce;
    const cuffY = 39 + bounce;
    const leftX = Math.round(18 - flex);
    const rightX = Math.round(50 + flex);

    // Cable-knit arching white wool headband
    part(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI + (i / steps) * Math.PI;
        const hx = cx + Math.cos(a) * (17.5 + flex);
        const hy = bandCY + Math.sin(a) * 16;
        // Alternating cable-knit braided stitch pattern with cozy warm-pink shade!
        const braid = Math.sin(i * 1.65);
        oval(hx, hy, 4.0, 4.0, (x, y) => {
          const v = (y - hy) / 4.0;
          if (v > 0.45) return C.w3;
          if (braid > 0.45 && v < 0.25) return C.W;
          if (braid < -0.55) return C.w2;
          return v < -0.15 ? C.W : C.w1;
        });
      }
      // Crisp cable-knit diagonal V stitch shadows along top crest
      for (let i = 3; i <= 35; i += 4) {
        const a = Math.PI + (i / steps) * Math.PI;
        const hx = cx + Math.cos(a) * (17.5 + flex);
        const hy = bandCY + Math.sin(a) * 16;
        px(hx, hy + 1, C.w3);
        px(hx - 1, hy, C.w2);
        px(hx + 1, hy, C.w2);
        px(hx, hy - 2, C.W);
      }
    }, C.K, 2);

    // Hanging braided cords & bouncy fluffy pom-poms swinging softly beneath each cuff!
    const lpx = leftX + pomSwingL, lpy = cuffY + 13;
    const rpx = rightX + pomSwingR, rpy = cuffY + 13;
    part(() => {
      line(leftX, cuffY + 6, lpx, lpy, C.w3, 2);
      line(leftX, cuffY + 6, lpx, lpy, C.W, 1);
      line(rightX, cuffY + 6, rpx, rpy, C.w3, 2);
      line(rightX, cuffY + 6, rpx, rpy, C.W, 1);
    }, C.K, 1);

    // Oversized plush fluffy white ear cuffs with cozy blush-cream core warmth!
    part(() => {
      fluffBall(leftX, cuffY, 9.2, false);
      oval(leftX + 3, cuffY + 1, 4.5, 6, (x, y) => (x > leftX + 4 ? C.w3 : C.w2));
      fluffBall(leftX - 1, cuffY - 1, 7.2, true);
    }, C.K, 2);

    part(() => {
      fluffBall(rightX, cuffY, 9.2, false);
      oval(rightX - 3, cuffY + 1, 4.5, 6, (x, y) => (x < rightX - 4 ? C.w3 : C.w2));
      fluffBall(rightX + 1, cuffY - 1, 7.2, true);
    }, C.K, 2);

    // Warm rose-gold clasp caps layered ON TOP where knitted band meets plush cuffs!
    part(() => {
      rect(leftX - 4, cuffY - 10, 8, 4, C.a1);
      line(leftX - 3, cuffY - 10, leftX + 2, cuffY - 10, C.aH, 1);
      line(leftX - 4, cuffY - 7, leftX + 3, cuffY - 7, C.a2, 1);

      rect(rightX - 4, cuffY - 10, 8, 4, C.a1);
      line(rightX - 3, cuffY - 10, rightX + 2, cuffY - 10, C.aH, 1);
      line(rightX - 4, cuffY - 7, rightX + 3, cuffY - 7, C.a2, 1);
    }, C.K, 1);

    // Cute swinging plush pom-poms hanging below cuffs
    part(() => { fluffBall(lpx, lpy, 4.8, true); }, C.K, 2);
    part(() => { fluffBall(rpx, rpy, 4.8, true); }, C.K, 2);

    // Tiny cozy frost-twinkle sparkles around fluffy wool
    const s1 = pulse(t, 4, 11, 16, 23);
    const s2 = pulse(t, 24, 30, 36, 43);
    star(14, 18 + bounce, 3 * s1 + (s1 > 0.35 ? 1 : 0), C.Q, C.W);
    star(54, 20 + bounce, 3 * s2 + (s2 > 0.35 ? 1 : 0), C.W, C.Q);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return knit_pom_earmuffs_16bit;
},
function(){
const spiced_chai_clay_cup_16bit = (() => {
  // 素焼きカップの湯気立つチャイ 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    S: "#e2edf7",
    // Warm terracotta unglazed clay tones
    tH: "#f2ae80",
    t1: "#d47c4f",
    t2: "#a85231",
    t3: "#753322",
    t4: "#4f201b",
    // Creamy spiced masala chai tones
    m0: "#fff6e0",
    m1: "#edd0a0",
    m2: "#cfa16b",
    m3: "#a37042",
    // Rolled cinnamon stick & spice flecks
    cH: "#d68c54",
    c1: "#9e5328",
    c2: "#662d18",
    c3: "#3d1810",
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const cx = 33, topY = 33, botY = 54;

    // Rolled cinnamon stick poking warmly out of the spiced chai cup
    part(() => {
      line(37, 32, 49, 18, C.c2, 4);
      line(37, 31, 49, 17, C.c1, 3);
      line(36, 31, 48, 17, C.cH, 1);
      // Hollow spiral end of rolled cinnamon bark at tip
      oval(49, 18, 2.2, 2.2, C.c3);
      px(49, 17, C.cH);
      px(50, 18, C.c1);
    }, C.K, 2);

    // Traditional terracotta kulhad clay handleless cup
    part(() => {
      // Tapered rounded potter's clay body
      for (let y = topY; y <= botY; y++) {
        const v = (y - topY) / (botY - topY);
        const hw = Math.round(16 - v * 4.5 + Math.sin(v * Math.PI) * 1.4);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          // Subtle speckled terracotta wheel ridge texture
          const ridge = (y === 41 || y === 46 || y === 50) ? -0.18 : 0;
          const speck = ((x * 7 + y * 13) % 19 === 0) ? -0.14 : 0;
          const lit = 0.56 - u * 0.45 - v * 0.22 + ridge + speck;
          if (lit > 0.72) px(x, y, C.tH);
          else if (lit > 0.44) px(x, y, bayer(x, y) > 0.35 ? C.t1 : C.tH);
          else if (lit > 0.16) px(x, y, bayer(x, y) > 0.4 ? C.t2 : C.t1);
          else if (lit > -0.05) px(x, y, C.t3);
          else px(x, y, C.t4);
        }
      }
      // Footed unglazed bottom ring base
      oval(cx, botY + 1, 11, 3.8, (x, y) => (x < cx - 2 ? C.t2 : y > botY + 2 ? C.t4 : C.t3));
      // Warm rim bevel band near top of cup
      arc(cx, topY + 2, 16, 6.2, 0.2, 2.95, C.t2, 1);
      // Warm sunlit terracotta highlight streak left side
      for (let y = topY + 5; y <= botY - 3; y++) {
        if ((y % 4) !== 0) px(cx - 10 + Math.floor((y - topY) * 0.14), y, C.tH);
      }
      // Top outer terracotta lip ellipse
      oval(cx, topY, 16.5, 6.8, (x, y) => ((x - cx) < -2 && y < topY ? C.tH : C.t1));
      arc(cx, topY, 16.5, 6.8, 3.3, 5.2, C.tH, 1);

      // Creamy steaming spiced chai milk tea pool inside rim!
      oval(cx, topY + 0.6, 13.6, 5.0, (x, y) => {
        const u = (x - cx) / 13.6, v = (y - (topY + 0.6)) / 5.0;
        const r = Math.sqrt(u * u + v * v);
        // Gentle swirling creamy foam ribbon drifting slowly
        const swirl = Math.sin(r * 7.5 + Math.atan2(v, u) - ph) * 0.25;
        if (r > 0.85) return C.m3;
        if (r < 0.55 + swirl * 0.4) return C.m0;
        return (bayer(x, y) > 0.42 + swirl) ? C.m1 : C.m2;
      });
      // Cinnamon stick shadow & entry line dipping into the creamy chai
      px(36, 33, C.c2);
      px(37, 33, C.c1);
      px(38, 32, C.c2);
      // Tiny aromatic floating spice specks (cardamom / ground cinnamon dust)
      const specks = [[26, 33], [31, 35], [40, 34], [29, 32], [34, 32]];
      for (const [sx, sy] of specks) px(sx, sy, C.c2);
    }, C.K, 2);

    // Sweet airy curling white steam ribbons swirling gently upward (NO dark outline!)
    for (let i = 0; i < 2; i++) {
      const baseOff = i * 0.5;
      for (let s = 0; s < 16; s++) {
        const age = ((t / 48) + baseOff + s * 0.042) % 1;
        const sy = Math.round(29 - age * 21);
        const sx = Math.round(cx - 5 + i * 9 + Math.sin(age * Math.PI * 3.0 + i * 2.1) * (2.2 + age * 2.6));
        const r = age < 0.2 ? 1.0 + age * 5.0 : age < 0.65 ? 2.0 : Math.max(0, 2.0 * (1 - (age - 0.65) / 0.35));
        if (r >= 0.7 && sy >= 7 && sy <= 30) {
          oval(sx, sy, r + 0.5, r * 0.8 + 0.4, C.S);
        }
      }
      for (let s = 0; s < 16; s++) {
        const age = ((t / 48) + baseOff + s * 0.042) % 1;
        const sy = Math.round(29 - age * 21);
        const sx = Math.round(cx - 5 + i * 9 + Math.sin(age * Math.PI * 3.0 + i * 2.1) * (2.2 + age * 2.6));
        const r = age < 0.2 ? 0.6 + age * 4.0 : age < 0.65 ? 1.4 : Math.max(0, 1.4 * (1 - (age - 0.65) / 0.35));
        if (r >= 0.5 && sy >= 7 && sy <= 30) {
          oval(sx, sy - 0.3, r, r * 0.75, C.W);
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
return spiced_chai_clay_cup_16bit;
},
function(){
const wooden_marionette_cat_16bit = (() => {
  // 糸で踊る木製あやつり黒猫 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    // Warm wooden control crossbar & dowel joints
    wH: "#f5cf8f",
    w1: "#d19852",
    w2: "#98632e",
    w3: "#61391e",
    // Fine taut cream strings
    s1: "#f7eed2",
    s2: "#c2b086",
    // Sleek dark slate-charcoal black cat puppet with warm violet highlight
    cH: "#7b7399",
    c1: "#4e4768",
    c2: "#332d47",
    c3: "#201b2e",
    // Cute inner ear pink, golden eyes, red bow tie
    P: "#f094a8",
    Y: "#ffe862",
    y2: "#e8a82e",
    R: "#f04656",
    r2: "#b51f34",
    rH: "#ffa4ac",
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function catShade(x, y, cx, cy, r) {
    const u = (x - cx) / r, v = (y - cy) / r;
    const lit = -0.45 * u - 0.5 * v + 0.45;
    if (lit > 0.7) return C.cH;
    if (lit > 0.35) return C.c1;
    if (lit > 0.05) return C.c2;
    return C.c3;
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    // Playful marionette tilt & alternating paw/leg dance!
    const dance = Math.sin(ph * 2);
    const sway = Math.sin(ph) * 2.0;
    const tilt = dance * 2.8;
    const bob = Math.round(Math.abs(dance) * -1.8);

    const cx = Math.round(34 + sway * 0.5);
    const barY = 11;
    // Cross control bar tilted smoothly matching puppet lifts
    const barLX = cx - 15, barLY = Math.round(barY - tilt * 0.8);
    const barRX = cx + 15, barRY = Math.round(barY + tilt * 0.8);

    const headX = cx, headY = 29 + bob;
    const bodyX = cx, bodyY = 42 + bob;

    // Alternating cute hand & foot lift targets
    const handL = [cx - 12, Math.round(39 + bob - dance * 5.2)];
    const handR = [cx + 12, Math.round(39 + bob + dance * 5.2)];
    const footL = [cx - 7, Math.round(56 + bob + dance * 3.8)];
    const footR = [cx + 7, Math.round(56 + bob - dance * 3.8)];

    // Fine taut cream strings connecting cross control bar down to dancing puppet
    line(barLX, barLY + 2, handL[0], handL[1], C.s1, 1);
    line(barRX, barRY + 2, handR[0], handR[1], C.s1, 1);
    line(cx, barY + 2, headX, headY - 7, C.s2, 1);
    line(cx - 5, barY + 1, footL[0] + 1, footL[1] - 3, C.s2, 1);
    line(cx + 5, barY + 1, footR[0] - 1, footR[1] - 3, C.s2, 1);

    // Top wooden cross control bar
    part(() => {
      // Back shorter cross-piece depth bar
      line(cx - 6, barY - 3, cx + 6, barY + 3, C.w2, 3);
      line(cx - 6, barY - 3, cx + 6, barY + 3, C.w1, 1);
      // Main long wooden bar tilting playfully
      line(barLX, barLY, barRX, barRY, C.w2, 4);
      line(barLX, barLY - 1, barRX, barRY - 1, C.w1, 2);
      line(barLX, barLY - 1, barRX, barRY - 1, C.wH, 1);
      // Center peg finial knob
      oval(cx, barY - 2, 2.5, 2.5, C.w1);
      px(cx - 1, barY - 3, C.wH);
      // String eyelets on bar tips
      px(barLX, barLY + 1, C.w3);
      px(barRX, barRY + 1, C.w3);
    }, C.K, 1);

    // Curled black-cat tail wagging playfully behind body
    part(() => {
      const tx = cx + 14 + Math.round(Math.sin(ph) * 2.5);
      const ty = 43 + bob + Math.round(Math.cos(ph * 2) * 2.2);
      line(bodyX + 5, bodyY + 4, tx - 2, ty + 4, C.c2, 3);
      line(tx - 2, ty + 4, tx, ty, C.c1, 3);
      px(tx, ty - 1, C.cH);
    }, C.K, 1);

    // Articulated dancing wooden black-cat legs with tiny wooden knee joints!
    part(() => {
      line(bodyX - 4, bodyY + 6, footL[0], footL[1], C.c2, 4);
      line(bodyX - 4, bodyY + 6, footL[0], footL[1], C.c1, 2);
      oval(footL[0] - 1, footL[1] + 1, 3.2, 2.2, C.c1);
      oval(bodyX - 4, bodyY + 6, 1.8, 1.8, C.w1); // wooden hip peg joint

      line(bodyX + 4, bodyY + 6, footR[0], footR[1], C.c2, 4);
      line(bodyX + 4, bodyY + 6, footR[0], footR[1], C.c1, 2);
      oval(footR[0] + 1, footR[1] + 1, 3.2, 2.2, C.c1);
      oval(bodyX + 4, bodyY + 6, 1.8, 1.8, C.w1);
    }, C.K, 1);

    // Plump cat torso & cute red marionette bow tie!
    part(() => {
      oval(bodyX, bodyY, 7.5, 8.2, (x, y) => catShade(x, y, bodyX, bodyY, 8.5));
      // Tiny wooden chest belly sheen seam
      oval(bodyX, bodyY + 1, 3.2, 4.2, C.c1);
      // Vibrant red ribbon bow tie at neck
      poly([[bodyX - 6, headY + 7], [bodyX, headY + 9], [bodyX - 6, headY + 12]], C.R);
      poly([[bodyX + 6, headY + 7], [bodyX, headY + 9], [bodyX + 6, headY + 12]], C.r2);
      rect(bodyX - 1, headY + 8, 3, 3, C.R);
      px(bodyX - 5, headY + 8, C.rH);
      px(bodyX - 4, headY + 8, C.rH);
      px(bodyX, headY + 8, C.rH);
    }, C.K, 2);

    // Articulated dancing arms with wooden shoulder ball joints
    part(() => {
      line(bodyX - 6, bodyY - 3, handL[0], handL[1], C.c2, 3);
      line(bodyX - 6, bodyY - 3, handL[0], handL[1], C.c1, 1);
      oval(handL[0], handL[1], 2.6, 2.4, C.c1);
      px(handL[0] - 1, handL[1] - 1, C.cH);
      oval(bodyX - 6, bodyY - 3, 1.6, 1.6, C.w1);

      line(bodyX + 6, bodyY - 3, handR[0], handR[1], C.c2, 3);
      line(bodyX + 6, bodyY - 3, handR[0], handR[1], C.c1, 1);
      oval(handR[0], handR[1], 2.6, 2.4, C.c1);
      px(handR[0], handR[1] - 1, C.cH);
      oval(bodyX + 6, bodyY - 3, 1.6, 1.6, C.w1);
    }, C.K, 1);

    // Adorable round black-cat wooden head with pointy ears & glowing golden button eyes
    part(() => {
      // Pointy cat ears
      poly([[headX - 9, headY - 4], [headX - 8, headY - 12], [headX - 2, headY - 7]], C.c1);
      poly([[headX + 9, headY - 4], [headX + 8, headY - 12], [headX + 2, headY - 7]], C.c2);
      // Pink inner ear triangles
      poly([[headX - 7, headY - 5], [headX - 7, headY - 9], [headX - 4, headY - 7]], C.P);
      poly([[headX + 7, headY - 5], [headX + 7, headY - 9], [headX + 4, headY - 7]], C.P);
      // Round cat head
      oval(headX, headY, 9.2, 7.6, (x, y) => catShade(x, y, headX, headY, 9.5));
      // Glossy top-left sheen arc
      px(headX - 5, headY - 4, C.cH);
      px(headX - 4, headY - 5, C.cH);
      px(headX - 3, headY - 5, C.cH);
      // Glowing golden button eyes!
      oval(headX - 4, headY, 2.2, 2.4, C.Y);
      oval(headX + 4, headY, 2.2, 2.4, C.Y);
      px(headX - 4, headY + 1, C.y2);
      px(headX + 4, headY + 1, C.y2);
      px(headX - 4, headY - 1, C.K);
      px(headX + 4, headY - 1, C.K);
      px(headX - 5, headY - 1, C.W);
      px(headX + 3, headY - 1, C.W);
      // Tiny pink triangle nose & cute cat w-smile
      px(headX, headY + 2, C.P);
      px(headX - 1, headY + 3, C.s1);
      px(headX + 1, headY + 3, C.s1);
      // Delicate white whisker specks
      px(headX - 8, headY + 1, C.s2);
      px(headX + 8, headY + 1, C.s2);
    }, C.K, 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_cat_16bit;
},
function(){
const brass_ship_bell_wall_16bit = (() => {
  // 真鍮の壁掛けマリンベル 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    // Warm dark oak mounting wall plaque
    wH: "#c48a54",
    w1: "#8f5932",
    w2: "#5c3420",
    w3: "#3b1f16",
    // Gleaming polished nautical brass bell tones
    b0: "#fffad1",
    b1: "#ffdc64",
    b2: "#e39f2c",
    b3: "#a6621c",
    b4: "#663516",
    // Braided natural hemp bell pull lanyard rope & tassel
    rH: "#f7e6c0",
    r1: "#d1ac72",
    r2: "#946d3d",
    r3: "#5c4024",
    // Crisp ringing chime sparkle accent
    Q: "#b8ebff",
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bellAng = Math.sin(ph) * 0.24; // rhythmic ship-bell swing left-right
    const ropeAng = Math.sin(ph - 0.65) * 0.36; // lagging hemp rope & tassel swing!
    const pivX = 35, pivY = 17;

    // 1. Sturdy dark-oak wall mounting plaque & curved brass arm bracket
    part(() => {
      // Back dark oak shield plaque flush on left wall side
      oval(18, 17, 6.2, 10.5, (x, y) => {
        if (x < 16 && y < 17) return C.wH;
        if (x < 18) return C.w1;
        return y > 22 ? C.w3 : C.w2;
      });
      // Brass bolt rivets top & bottom of oak plaque
      rect(17, 10, 2, 2, C.b1); px(17, 10, C.b0);
      rect(17, 23, 2, 2, C.b2); px(17, 23, C.b1);
      // Curved solid brass wall bracket arm projecting right to support bell ring!
      line(18, 14, 34, 14, C.b3, 4);
      line(18, 13, 34, 13, C.b1, 2);
      line(18, 13, 32, 13, C.b0, 1);
      line(19, 17, 29, 14, C.b2, 2);
      // Mounting swivel ring loop at arm tip
      oval(pivX, pivY - 1, 3.2, 3.2, C.b2);
      px(pivX - 1, pivY - 2, C.b0);
    }, C.K, 2);

    // Helper mapping local bell coords around pivot (pivX, pivY)
    const bc = Math.cos(bellAng), bs = Math.sin(bellAng);
    const bellPt = (lx, ly) => [pivX + lx * bc - ly * bs, pivY + lx * bs + ly * bc];

    // 2. Brass clapper knob & thick braided hemp pull lanyard rope + flared knotted tassel
    const clapAnchor = bellPt(0, 20);
    const rc = Math.cos(ropeAng), rs = Math.sin(ropeAng);
    const knotPt = [clapAnchor[0] - 11 * rs, clapAnchor[1] + 11 * rc];
    const tasEnd = [clapAnchor[0] - 20 * rs, clapAnchor[1] + 20 * rc];

    part(() => {
      // Braided pull cord
      line(clapAnchor[0], clapAnchor[1], knotPt[0], knotPt[1], C.r2, 3);
      line(clapAnchor[0], clapAnchor[1], knotPt[0], knotPt[1], C.r1, 2);
      for (let i = 2; i <= 10; i += 3) {
        const px0 = clapAnchor[0] - i * rs, py0 = clapAnchor[1] + i * rc;
        px(px0 - 1, py0, C.rH);
      }
      // Round Turk's-head rope knot collar
      oval(knotPt[0], knotPt[1], 3.2, 2.5, C.r1);
      px(knotPt[0] - 1, knotPt[1] - 1, C.rH);
      // Flared hemp tassel fringe strands swaying cheerfully
      for (let s = -2; s <= 2; s++) {
        const spread = s * 2.2;
        const tx = tasEnd[0] + spread * rc;
        const ty = tasEnd[1] + spread * rs;
        line(knotPt[0] + s * 0.8, knotPt[1] + 1, tx, ty, s < 0 ? C.rH : s === 0 ? C.r1 : C.r2, s === 0 ? 2 : 1);
      }
    }, C.K, 1);

    // 3. Gleaming flared golden ship bell body swinging smoothly!
    const sweepPos = -0.75 + ((t / 48) * 1.55); // bright moving sheen streak!
    part(() => {
      // Draw bell profile row-by-row rotated cleanly
      for (let ly = 0; ly <= 23; ly += 0.65) {
        // Classic flared maritime bell contour
        let hw;
        if (ly < 3) hw = 4.2 + ly * 1.3;
        else if (ly < 15) hw = 8.1 + Math.pow((ly - 3) / 12, 1.35) * 4.5;
        else hw = 12.6 + Math.pow((ly - 15) / 8, 1.5) * 6.4;
        for (let lx = -hw; lx <= hw; lx += 0.65) {
          const [wx, wy] = bellPt(lx, ly);
          const u = lx / hw;
          // Blinding diagonal highlight glint sweeping across brass dome
          const bandDist = Math.abs(u - sweepPos);
          let col;
          if (bandDist < 0.16) col = C.b0;
          else if (u < -0.25 && u > -0.68) col = C.b0;
          else if (u < 0.15) col = C.b1;
          else if (u < 0.58) col = C.b2;
          else col = C.b3;
          // Engraved twin decorative bell rim grooves near lip
          if (Math.abs(ly - 19.2) < 0.6 || Math.abs(ly - 21.8) < 0.5) {
            col = u < 0 ? C.b2 : C.b4;
          }
          px(wx, wy, col);
        }
      }
      // Dark bronze hollow bell underside ellipse with swinging brass clapper ball peeking out!
      const rimC = bellPt(0, 23);
      oval(rimC[0], rimC[1], 18.2, 4.6, C.b4);
      arc(rimC[0], rimC[1] - 0.5, 18.2, 4.5, 0.15, 3.0, C.b3, 1);
      arc(rimC[0], rimC[1] - 0.5, 17.5, 4.2, 0.45, 2.2, C.b2, 1);
      // Gleaming brass clapper ball right inside mouth
      const clapPt = bellPt(-Math.sin(ropeAng - bellAng) * 5, 22);
      oval(clapPt[0], clapPt[1], 3.4, 3.4, (x, y) => (x < clapPt[0] ? C.b1 : C.b3));
      px(clapPt[0] - 1, clapPt[1] - 1, C.b0);
    }, C.K, 2);

    // 4. Crisp sound chime arcs & dazzling sparkle when bell swings past outer peaks!
    const ringR = pulse(t, 8, 12, 16, 21);
    const ringL = pulse(t, 32, 36, 40, 45);
    if (ringR > 0.1) {
      arc(52, 36, 5, 7, -0.7, 0.7, C.b0, 1);
      if (ringR > 0.45) arc(56, 36, 6, 9, -0.6, 0.6, C.Q, 1);
    }
    if (ringL > 0.1) {
      arc(17, 36, 5, 7, 2.4, 3.8, C.b0, 1);
      if (ringL > 0.45) arc(13, 36, 6, 9, 2.5, 3.7, C.Q, 1);
    }
    // Bright brass glare sparkle star gliding on upper bell lip
    const sp = pulse(t, 12, 17, 22, 28);
    if (sp > 0.2) {
      const st = bellPt(-6, 10);
      const r = Math.round(sp * 3) + 1;
      for (let i = -r; i <= r; i++) { px(st[0] + i, st[1], C.b0); px(st[0], st[1] + i, C.b0); }
      px(st[0], st[1], C.W);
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
return brass_ship_bell_wall_16bit;
},
function(){
const shuttlecock_feather_arc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_FTH = C("#3e385c");
  const K_BAND = C("#591826");
  const W = C("#ffffff");
  const CORK = ["#a89ab0", "#d4cbd8", "#f1ecf4", "#ffffff"].map(C);
  const BAND = ["#8b1d32", "#c82d44", "#ed5a68", "#ff99a2"].map(C);
  const FTH = ["#99a6cc", "#c4cee8", "#e6ecfa", "#f8faff", "#ffffff"].map(C);
  const FTH_BACK = ["#6e7aa3", "#8d99be", "#b3bdd8"].map(C);
  const CORD = C("#b04736");
  const CORD_HI = C("#df7b5c");
  const GOLD = C("#ffe66d");
  const TRAIL = C("#d6ecff");
  const TRAIL_E = C("#6a8ec4");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const tmp2 = new Uint32Array(S * S);
  const post = [];
  const trailPts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function pxRaw(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= S - 3 && iy <= S - 3) buf[iy * S + ix] = c;
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < trailPts.length; i++) {
      const t = trailPts[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = t[0] + dx, ny = t[1] + dy;
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3 && !u32[ny * S + nx]) {
          u32[ny * S + nx] = TRAIL_E;
        }
      }
    }
    for (let i = 0; i < trailPts.length; i++) {
      const t = trailPts[i];
      if (t[0] >= 2 && t[1] >= 2 && t[0] <= S - 3 && t[1] <= S - 3 && !u32[t[1] * S + t[0]]) {
        u32[t[1] * S + t[0]] = t[2];
      } else if (t[0] >= 2 && t[1] >= 2 && t[0] <= S - 3 && t[1] <= S - 3 && base[t[1] * S + t[0]] === 0) {
        u32[t[1] * S + t[0]] = t[2];
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Graceful arcing flight path (smooth loop, always full-sized and dynamic)
    const cx = 34 + Math.sin(t) * 6.5;
    const cy = 35 - Math.abs(Math.sin(t)) * 5.5 + Math.cos(t * 2) * 1.8;
    // Shuttle axis points forward along the arc tangent
    const ang = -0.78 + Math.cos(t) * 0.34;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Spin phase rotates feather vanes around the cone axis
    const spin = f * Math.PI * 2 / 16;

    // Motion ribbon trail behind the feather rim
    for (let k = 1; k <= 14; k++) {
      const tt = t - k * 0.08;
      const tx = 34 + Math.sin(tt) * 6.5 - ca * 14;
      const ty = 35 - Math.abs(Math.sin(tt)) * 5.5 + Math.cos(tt * 2) * 1.8 - sa * 14;
      const ix = Math.round(tx), iy = Math.round(ty);
      if (k < 10) trailPts.push([ix, iy, k < 5 ? W : TRAIL]);
      if (k < 7) trailPts.push([ix, iy + 1, TRAIL]);
      const ty2 = ty - 7, tx2 = tx + 4;
      if (k < 11 && (k + f) % 2 === 0) trailPts.push([Math.round(tx2), Math.round(ty2), k < 6 ? W : TRAIL]);
    }

    // Transform helper: local (u along axis: +cork, -tail; v across cone)
    const toWorld = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // Draw back-side interior feathers seen inside the flared cone opening
    for (let i = 0; i < 6; i++) {
      const th = spin + (i + 0.5) * Math.PI * 2 / 6;
      const sv = Math.sin(th), cv = Math.cos(th);
      if (cv >= 0) continue; // back side only
      for (let u = -19; u <= -5; u += 0.45) {
        const s = (u - (-19)) / 14; // 0 at tail rim, 1 at collar
        const halfR = 13.5 * (1 - s) + 5.2 * s;
        const w = 3.2 * (1 - s * 0.52);
        const centerV = sv * halfR;
        for (let dv = -w; dv <= w; dv += 0.45) {
          const [wx, wy] = toWorld(u, centerV + dv);
          const shade = dv > w - 1 ? 0 : (cv < -0.5 ? 1 : 2);
          px(wx, wy, FTH_BACK[shade]);
        }
      }
    }

    // Dark interior hollow depth behind the rim
    for (let y = -16; y <= 16; y += 0.5) {
      for (let x = -22; x <= -15; x += 0.5) {
        const du = (x + 18.5) / 2.6;
        const dv = y / 12.2;
        if (du * du + dv * dv <= 1) {
          const [wx, wy] = toWorld(x, y);
          px(wx, wy, C("#464b70"));
        }
      }
    }

    // Front feathers layered cleanly with ribbed quill shafts and rounded scalloped tips
    const order = [];
    for (let i = 0; i < 8; i++) {
      const th = spin + i * Math.PI * 2 / 8;
      order.push({ i, th, sv: Math.sin(th), cv: Math.cos(th) });
    }
    order.sort((a, b) => a.cv - b.cv);

    for (const fth of order) {
      if (fth.cv < -0.15) continue;
      part(tmp1, () => {
        for (let u = -20; u <= -2.5; u += 0.35) {
          const s = (u - (-20)) / 17.5; // 0 at tail, 1 at cork collar
          const rCone = 14.2 * (1 - s) + 5.2 * s;
          const vMid = fth.sv * rCone;
          const w = (3.6 * (1 - s * 0.5)) * (0.68 + 0.32 * Math.abs(fth.cv));
          // Rounded feather vane tip curve at the tail rim
          let tipCut = 0;
          if (s < 0.16) tipCut = (1 - s / 0.16) * w * 0.6;
          const wEff = w - tipCut;
          if (wEff < 0.4) continue;
          for (let dv = -wEff; dv <= wEff; dv += 0.35) {
            const [wx, wy] = toWorld(u, vMid + dv);
            // Smooth clean directional shading across each feather vane
            const light = (-dv / (wEff + 0.01)) * 0.5 + fth.cv * 0.52 + (1 - s) * 0.22;
            let idx = light > 0.62 ? 4 : light > 0.34 ? 3 : light > 0.06 ? 2 : light > -0.24 ? 1 : 0;
            // Clean central quill spine running down each feather
            let col = FTH[idx];
            if (Math.abs(dv) < 0.45 && s > 0.1) col = s > 0.52 ? FTH[1] : FTH[2];
            px(wx, wy, col);
          }
        }
      }, fth.cv > 0.4 ? K_FTH : C("#565c84"));
    }

    // Two woven binding thread rings circling the feathers
    for (const uRing of [-6.8, -11.8]) {
      const s = (uRing - (-20)) / 17.5;
      const rRing = 14.5 * (1 - s) + 5.5 * s;
      for (let v = -rRing; v <= rRing; v += 0.35) {
        const z = Math.sqrt(Math.max(0, 1 - (v / rRing) * (v / rRing)));
        const [wx, wy] = toWorld(uRing + z * 1.1, v);
        px(wx, wy, v < -1 ? CORD_HI : CORD);
        const [wx2, wy2] = toWorld(uRing + z * 1.1 + 0.85, v);
        px(wx2, wy2, v < 1.5 ? C("#f2ab88") : CORD);
      }
    }

    // Cork head & crimson leather collar band
    part(tmp2, () => {
      for (let u = -4; u <= 15; u += 0.35) {
        for (let v = -9; v <= 9; v += 0.35) {
          // Rounded hemispherical nose + slight tapered neck
          if (u >= 5.5) {
            const du = (u - 5.5) / 7.2;
            const dv = v / 7.2;
            if (du * du + dv * dv > 1) continue;
            const nz = Math.sqrt(Math.max(0, 1 - du * du - dv * dv));
            const l = -0.42 * dv + 0.45 * du + 0.65 * nz;
            const idx = Math.max(0, Math.min(3, Math.floor((l + 0.3) / 1.35 * 4)));
            const [wx, wy] = toWorld(u, v);
            px(wx, wy, CORK[idx]);
          } else {
            const frac = (u - (-4)) / 9.5;
            const halfW = 5.4 + frac * 1.8;
            if (Math.abs(v) > halfW) continue;
            const nv = v / halfW;
            const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
            const l = -0.52 * nv + 0.62 * nz;
            const isBand = u >= -0.2 && u <= 3.6;
            const [wx, wy] = toWorld(u, v);
            if (isBand) {
              const idx = Math.max(0, Math.min(3, Math.floor((l + 0.25) / 1.2 * 4)));
              px(wx, wy, BAND[idx]);
            } else {
              const idx = Math.max(0, Math.min(3, Math.floor((l + 0.25) / 1.2 * 4)));
              px(wx, wy, CORK[idx]);
            }
          }
        }
      }
      // Glossy specular crescent on the white cork dome
      const [sx, sy] = toWorld(9.5, -2.5);
      px(sx, sy, W); px(sx - 1, sy, W); px(sx, sy + 1, W);
    }, K_BAND);

    // Subtle shimmering sparkles trailing and popping on the cork
    const tw1 = (f + 4) % 48;
    if (tw1 < 10) star(cx + ca * 12 - sa * -5, cy + sa * 12 + ca * -5, [0, 1, 2, 2, 3, 2, 2, 1, 1, 0][tw1], GOLD);
    const tw2 = (f + 26) % 48;
    if (tw2 < 9) star(cx - ca * 18 - sa * 11, cy - sa * 18 + ca * 11, [0, 1, 2, 2, 1, 1, 0, 0, 0][tw2], C("#a8e6ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    trailPts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return shuttlecock_feather_arc_16bit;
},
function(){
const brass_french_horn_mini_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_BRASS = C("#4a2510");
  const W = C("#ffffff");
  const BRASS = ["#6e3310", "#a65416", "#d98422", "#f5b83d", "#ffe382", "#fff7c8"].map(C);
  const BELL_IN = ["#260f12", "#4d1a14", "#803418", "#b3581e"].map(C);
  const SILV = ["#555f78", "#8d9ab8", "#c8d6ed", "#ffffff"].map(C);
  const NOTE_C = C("#2d1838");
  const NOTE_HI = C("#ffdf66");
  const GOLD = C("#ffe054");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  const notePts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, sheen) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w) continue;
        const l = (-0.52 * ex - 0.78 * ey) / (w || 1);
        let idx = Math.floor((l + 0.95) / 1.9 * ramp.length);
        if (sheen && Math.abs(l - 0.35) < 0.22) idx = ramp.length - 1;
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, idx))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function ringPipe(cx, cy, rad, rPipe, a0, a1, ramp, sheenAng) {
    const steps = Math.max(12, Math.ceil(Math.abs(a1 - a0) * rad * 1.4));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      const diff = Math.abs(Math.sin((a - sheenAng) * 0.5));
      for (let dy = -Math.ceil(rPipe); dy <= Math.ceil(rPipe); dy++) {
        for (let dx = -Math.ceil(rPipe); dx <= Math.ceil(rPipe); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rPipe * rPipe) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2 / (rPipe * rPipe)));
          const l = -0.48 * (dx / rPipe) - 0.58 * (dy / rPipe) + 0.65 * z;
          let idx = Math.floor((l + 0.45) / 1.4 * ramp.length);
          if (diff < 0.24 && z > 0.4) idx = Math.min(ramp.length - 1, idx + 2);
          px(x + dx, y + dy, ramp[Math.max(0, Math.min(ramp.length - 1, idx))]);
        }
      }
    }
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function drawNote(nx, ny, type, col) {
    const ix = Math.round(nx), iy = Math.round(ny);
    const pts = type === 0
      ? [
          [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2],
          [1, -1], [1, -2], [1, -3], [1, -4], [1, -5],
          [2, -5], [3, -4], [3, -3]
        ]
      : [
          [-2, 1], [-1, 1], [-2, 2], [-1, 2],
          [2, 0], [3, 0], [2, 1], [3, 1],
          [-1, 0], [-1, -1], [-1, -2], [-1, -3], [-1, -4],
          [3, -1], [3, -2], [3, -3], [3, -4], [3, -5],
          [0, -4], [1, -4], [2, -5]
        ];
    for (const [dx, dy] of pts) {
      notePts.push([ix + dx, iy + dy, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    // Note halo outline for crisp separation on any bg
    for (let i = 0; i < notePts.length; i++) {
      const p = notePts[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p[0] + dx, y = p[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) {
          u32[y * S + x] = W;
        }
      }
    }
    for (let i = 0; i < notePts.length; i++) {
      const p = notePts[i];
      if (p[0] >= 2 && p[1] >= 2 && p[0] <= S - 3 && p[1] <= S - 3) u32[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const swayY = Math.sin(t) * 1.4;
    const swayX = Math.cos(t) * 0.9;
    const breath = 1 + Math.sin(t * 2) * 0.04;
    const cx = 30 + swayX, cy = 38 + swayY;
    const sheenAng = t;

    // Mouthpiece lead pipe sticking up-left
    part(tmp1, () => {
      cap(cx - 16.5, cy - 15.5, cx - 9, cy - 8, 1.4, 2.2, BRASS, false);
      // Silver mouthpiece cup
      cap(cx - 18.5, cy - 17.5, cx - 16, cy - 15, 2.4, 1.7, SILV, true);
    }, K_BRASS);

    // Outer coiled circular brass body
    ringPipe(cx, cy, 15.8, 3.0, 0, Math.PI * 2, BRASS, sheenAng);

    // Inner coil overlapping loop
    part(tmp1, () => {
      ringPipe(cx, cy, 10.2, 2.5, 0.25, Math.PI * 2.2, BRASS, sheenAng + 1.4);
    }, K_BRASS);

    // Horizontal tuning slide & inner brace struts
    part(tmp1, () => {
      cap(cx - 9, cy + 4.5, cx + 9, cy - 2, 1.8, 1.8, BRASS, false);
      cap(cx - 2, cy - 9, cx + 1, cy + 9, 1.4, 1.4, BRASS, false);
      cap(cx - 10.5, cy - 4.5, cx + 10.5, cy + 3.5, 1.4, 1.4, BRASS, false);
    }, K_BRASS);

    // Three rotary valve caps + silver key paddles inside coil center
    part(tmp1, () => {
      for (let i = 0; i < 3; i++) {
        const vx = cx - 4.8 + i * 4.8;
        const vy = cy - 3.5 + (i === 1 ? -1.4 : 0);
        const press = Math.sin(t * 2 + i * 1.9) > 0.5 ? 1 : 0;
        cap(vx, vy - 2, vx, vy + 2, 2.0, 2.0, BRASS, false);
        cap(vx - 1.3, vy - 5.0 + press, vx + 1.3, vy - 5.0 + press, 1.2, 1.2, SILV, true);
      }
    }, K_BRASS);

    // Flared brass bell emerging upward-right
    part(tmp1, () => {
      const bellX = cx + 19.5, bellY = cy - 6.5;
      const bellRx = 7.4 * breath, bellRy = 9.8 * breath;
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const px0 = cx + 9.5 + u * 10;
        const py0 = cy + 12.5 - u * 19 - Math.sin(u * Math.PI) * 2.5;
        const rad = 2.9 + Math.pow(u, 2.2) * 7.5 * breath;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const z = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
            const l = -0.52 * (dx / rad) - 0.62 * (dy / rad) + 0.65 * z;
            let idx = Math.floor((l + 0.4) / 1.35 * BRASS.length);
            if (u > 0.6 && dy < -rad * 0.35) idx = BRASS.length - 1;
            px(px0 + dx, py0 + dy, BRASS[Math.max(0, Math.min(BRASS.length - 1, idx))]);
          }
        }
      }
      // Bell outer gold rim oval
      for (let y = Math.floor(-bellRy - 1); y <= Math.ceil(bellRy + 1); y++) {
        for (let x = Math.floor(-bellRx - 1); x <= Math.ceil(bellRx + 1); x++) {
          const rotX = x * 0.85 + y * 0.52;
          const rotY = -x * 0.52 + y * 0.85;
          const d = (rotX / bellRx) * (rotX / bellRx) + (rotY / bellRy) * (rotY / bellRy);
          if (d <= 1.0 && d >= 0.54) {
            const l = -0.45 * (x / bellRx) - 0.65 * (y / bellRy) + 0.5;
            const idx = Math.max(2, Math.min(BRASS.length - 1, Math.floor((l + 0.4) / 1.2 * BRASS.length)));
            px(bellX + x, bellY + y, BRASS[idx]);
          } else if (d < 0.54) {
            const idx = Math.max(0, Math.min(BELL_IN.length - 1, Math.floor((1 - d / 0.54) * -0.8 + (rotX / bellRx + 1) * 1.8)));
            px(bellX + x, bellY + y, BELL_IN[idx]);
          }
        }
      }
      // Dark resonant center throat
      for (let y = -4; y <= 4; y++) {
        for (let x = -3; x <= 3; x++) {
          if (x * x / 7 + y * y / 13 <= 1) px(bellX - 0.5 + x, bellY + 0.5 + y, BELL_IN[0]);
        }
      }
    }, K_BRASS);

    // Floating musical notes puffing joyfully from the bell mouth (kept snug inside 80-84% occ)
    for (let i = 0; i < 2; i++) {
      const ph = ((f + i * 24) % 48) / 48;
      const nx = cx + 19 + ph * 6.5 + Math.sin(ph * Math.PI * 2 + i) * 1.6;
      const ny = cy - 11 - ph * 11.5;
      if (nx <= 56 && ny >= 12) {
        drawNote(nx, ny, i % 2, ph < 0.55 ? NOTE_C : C("#7d38a3"));
      }
    }

    // Golden polish twinkles around the horn & bell
    const tw1 = f % 48;
    if (tw1 < 10) star(cx - 10, cy - 11, [0, 1, 2, 2, 2, 1, 1, 0, 0, 0][tw1], GOLD);
    const tw2 = (f + 16) % 48;
    if (tw2 < 10) star(cx + 21, cy - 16, [0, 1, 2, 2, 2, 1, 1, 0, 0, 0][tw2], GOLD);
    const tw3 = (f + 32) % 48;
    if (tw3 < 9) star(cx + 10, cy + 14, [0, 1, 2, 1, 1, 0, 0, 0, 0][tw3], NOTE_HI);

    // Small shimmering drifting gold dust specks from the bell
    for (let k = 0; k < 3; k++) {
      const ph = ((f + k * 16) % 48) / 48;
      const gx = cx + 21 + ph * 5 + Math.cos(ph * 5 + k) * 1.4;
      const gy = cy - 9 - ph * 10 + (k % 2 ? 2 : -1);
      if (gx <= 58 && gy >= 10) post.push([Math.round(gx), Math.round(gy), k % 2 ? GOLD : W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    notePts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_french_horn_mini_16bit;
},
function(){
const polished_amber_fossil_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_AMB = C("#4a1b0e");
  const W = C("#ffffff");
  const AMB = ["#591c0d", "#8c330f", "#c25714", "#e6851c", "#f9b42c", "#ffdb63", "#fff4ad"].map(C);
  const LEAF = ["#174720", "#266e2c", "#429e3a", "#78cc4a", "#b4ee6b"].map(C);
  const VEIN = C("#0f3318");
  const BUB = C("#fff3b8");
  const GOLD = C("#ffe866");

  const base = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const bobY = Math.sin(t) * 2.2;
    const tilt = -0.22 + Math.sin(t) * 0.05;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const cx = 34, cy = 35 + bobY;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    const sweepPos = ((f % 48) / 48) * 60 - 30;

    // Soft grounded translucent glow reflection below
    const rx = 22.5, ry = 24.5;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        // Rounded jewel-like organic polished amber pebble profile
        const wob = 0.032 * Math.sin(Math.atan2(v, u) * 3 + 0.8) + 0.035 * Math.cos(Math.atan2(v, u) * 2);
        const r2 = u * u + v * v;
        const rim = (1 + wob) * (1 + wob);
        if (r2 > rim) continue;
        const rn = Math.sqrt(r2 / rim);
        const nz = Math.sqrt(Math.max(0, 1 - rn * rn));

        // Translucent honey core glows warm golden while rim holds deeper cognac & warm bounce light
        let lum = -0.35 * u - 0.55 * v + 0.72 * nz;
        // Warm internal glow wave radiating outward
        const internal = Math.max(0, 1 - Math.hypot(u - 0.05, v - 0.08) * 1.45);
        lum += internal * (0.28 + 0.22 * pulse);
        // Bottom warm internal bounce refraction (classic gem effect!)
        if (v > 0.35 && rn > 0.45 && rn < 0.88) lum += 0.32 * (v - 0.35);

        // Diagonal golden shimmer sweeping gently through the amber
        const shDist = Math.abs((dx + dy * 0.7) - sweepPos);
        if (shDist < 5 && rn < 0.86) lum += (1 - shDist / 5) * 0.34;

        let idx = Math.floor((lum + 0.35) / 1.42 * AMB.length);
        // Beveled rim facet band near outer edge
        if (rn > 0.86) {
          idx = (u + v < -0.1) ? Math.min(AMB.length - 1, idx + 1) : Math.max(0, idx - 2);
        }
        // Subtle darker amber outline rim inside lower-right
        if (rn > 0.94 && u + v > 0.5) {
          px(x, y, K_AMB);
        } else {
          px(x, y, AMB[Math.max(0, Math.min(AMB.length - 1, idx))]);
        }
      }
    }

    // Ancient trapped green fossil leaf inside the honey center (slight parallax wobble)
    const lx0 = cx + Math.sin(t) * 0.7;
    const ly0 = cy + 1 + Math.cos(t) * 0.4;
    const lAng = -0.45 + Math.sin(t) * 0.03;
    const lca = Math.cos(lAng), lsa = Math.sin(lAng);
    for (let v = -13; v <= 13; v += 0.4) {
      const s = (v + 13) / 26; // 0 tip, 1 stem
      // Plump almond leaf with serrated scalloped margin
      let wMax = 8.4 * Math.sin(s * Math.PI) * (0.72 + 0.45 * (1 - s * 0.35));
      if (s > 0.88) wMax = 0.9; // petiole stem
      else if (s > 0.12) wMax += Math.sin(s * Math.PI * 10) * 1.1; // ancient leaf serrations!
      const curve = Math.sin(s * Math.PI) * 1.8;
      for (let u = -wMax; u <= wMax; u += 0.4) {
        const rxL = (u + curve) * lca - v * lsa;
        const ryL = (u + curve) * lsa + v * lca;
        const wx = lx0 + rxL, wy = ly0 + ryL;
        if (Math.abs(u) < 0.65 && s > 0.06) {
          px(wx, wy, VEIN);
          continue;
        }
        // Angled lateral leaf veins
        const vDist = Math.abs(((s * 14) - Math.abs(u) * 0.55) % 2.4);
        const shade = (-u / (wMax + 1)) * 0.5 + (1 - s) * 0.35 + pulse * 0.25;
        let idx = shade > 0.72 ? 4 : shade > 0.42 ? 3 : shade > 0.12 ? 2 : shade > -0.2 ? 1 : 0;
        if (vDist < 0.32 && s > 0.15 && s < 0.82 && Math.abs(u) > 1.2) idx = Math.max(0, idx - 1);
        // Subtle dark amber edge hug so leaf sits *inside* the gem
        if (Math.abs(u) > wMax - 0.55 && s < 0.88) px(wx, wy, K_AMB);
        else px(wx, wy, LEAF[idx]);
      }
    }

    // Tiny trapped golden air bubbles bobbing gently inside the amber resin
    const bubbles = [
      [-10, -5, 1.8, 0.2], [9, 6, 1.5, 1.7], [-7, 9, 1.2, 3.1], [10, -8, 1.2, 4.4], [1, -13, 1.0, 2.2]
    ];
    for (const [bx, by, br, ph] of bubbles) {
      const yy = by + Math.sin(t + ph) * 0.9;
      for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
        for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
          if (dx * dx + dy * dy <= br * br) {
            px(cx + bx + dx, cy + yy + dy, (dx <= 0 && dy <= 0) ? W : BUB);
          }
        }
      }
    }

    // Glossy glass-like curved specular arc on the top-left polished dome
    for (let a = 3.55; a <= 4.35; a += 0.08) {
      const gx = cx + Math.cos(a) * 16.5;
      const gy = cy + Math.sin(a) * 17.5;
      px(gx, gy, W);
      px(gx + 1, gy, W);
      if (a > 3.72 && a < 4.18) px(gx + 1, gy + 1, AMB[6]);
    }
    px(cx - 10, cy - 16, W);
    px(cx - 9, cy - 16, W);
    px(cx + 12, cy + 12, AMB[6]);
    px(cx + 11, cy + 13, AMB[5]);

    // Orbiting sparkling amber light glints
    const tw1 = f % 48;
    if (tw1 < 12) star(cx - 15, cy - 14, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][tw1], GOLD);
    const tw2 = (f + 18) % 48;
    if (tw2 < 12) star(cx + 16, cy - 6, [0, 1, 2, 2, 3, 2, 2, 1, 1, 0, 0, 0][tw2], GOLD);
    const tw3 = (f + 34) % 48;
    if (tw3 < 10) star(cx + 10, cy + 15, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw3], AMB[6]);
    // Faint drifting inner golden motes outside rim
    for (let k = 0; k < 2; k++) {
      const a = t + k * Math.PI;
      post.push([Math.round(cx + Math.cos(a) * 26), Math.round(cy + Math.sin(a) * 22), k ? GOLD : W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return polished_amber_fossil_16bit;
},
function(){
const copper_kettle_whistle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_COP = C("#471b14");
  const W = C("#ffffff");
  const COP = ["#541c14", "#8a321d", "#ba502b", "#de7b42", "#f5ac6c", "#ffe0ab"].map(C);
  const BRASS = ["#6b3c10", "#b87422", "#ebae40", "#fff09c"].map(C);
  const IRON = ["#1d1624", "#362c42", "#584a69", "#87799c"].map(C);
  const STEAM_IN = C("#dce6ff");
  const STEAM_HI = C("#ffffff");
  const STEAM_E = C("#8984ad");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const mist = [];
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.46 * u - 0.54 * v + 0.68 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.5 * ex - 0.8 * ey) / (w || 1);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.95) / 1.9 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function steamPuff(cx, cy, r, col) {
    const rr = Math.max(0.8, r);
    for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
      for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
        if (dx * dx + dy * dy <= rr * rr) {
          mist.push([Math.round(cx + dx), Math.round(cy + dy), dy < -rr * 0.1 || dx < -rr * 0.1 ? STEAM_HI : col]);
        }
      }
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) {
          u32[y * S + x] = STEAM_E;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      if (m[0] >= 2 && m[1] >= 2 && m[0] <= S - 3 && m[1] <= S - 3) u32[m[1] * S + m[0]] = m[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Playful boiling rumble & gentle hop rhythm
    const vibX = Math.sin(t * 8) * 0.65;
    const vibY = -Math.abs(Math.sin(t * 4)) * 1.4;
    const cx = 27 + vibX;
    const cy = 44 + vibY;

    // Arched overhead handle (drawn behind lid rim)
    part(tmp1, () => {
      for (let a = Math.PI * 1.02; a <= Math.PI * 1.98; a += 0.05) {
        const hx = cx + Math.cos(a) * 16.5;
        const hy = cy - 11 + Math.sin(a) * 15.5;
        const isGrip = a > Math.PI * 1.32 && a < Math.PI * 1.68;
        const r = isGrip ? 3.2 : 1.9;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              const l = -0.5 * (dx / r) - 0.8 * (dy / r);
              px(hx + dx, hy + dy, isGrip ? IRON[Math.max(0, Math.min(3, Math.floor((l + 0.9) / 1.8 * 4)))] : BRASS[Math.max(0, Math.min(3, Math.floor((l + 0.9) / 1.8 * 4)))]);
            }
          }
        }
      }
      // Handle bracket rivets on shoulders
      ell(cx - 15.5, cy - 10, 2.5, 2.8, BRASS);
      ell(cx + 15.5, cy - 10, 2.5, 2.8, BRASS);
    }, K);

    // S-curved copper spout shooting diagonally up-right
    part(tmp1, () => {
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const sx = cx + 13 + u * 13;
        const sy = cy - 1 - u * 15 + Math.sin(u * Math.PI) * 3.2;
        const r = 4.6 * (1 - u * 0.44);
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (r * r)));
              const l = -0.5 * (dx / r) - 0.6 * (dy / r) + 0.65 * z;
              px(sx + dx, sy + dy, COP[Math.max(0, Math.min(COP.length - 1, Math.floor((l + 0.4) / 1.35 * COP.length)))]);
            }
          }
        }
      }
      // Brass flange ring & hinged whistle cap vibrating open
      const tipX = cx + 25.5, tipY = cy - 15.5;
      cap(tipX - 2, tipY + 1, tipX + 2, tipY - 2, 2.8, 2.8, BRASS);
      const lift = 1.4 + Math.abs(Math.sin(t * 6)) * 1.8;
      ell(tipX - 1.5, tipY - 4 - lift * 0.5, 2.2, 1.5, IRON);
    }, K_COP);

    // Plump round copper belly
    part(tmp1, () => {
      for (let y = Math.floor(cy - 15); y <= Math.ceil(cy + 15); y++) {
        for (let x = Math.floor(cx - 19); x <= Math.ceil(cx + 19); x++) {
          const u = (x - cx) / 18.2;
          const v = (y - cy) / 14.2;
          // Flattened sturdy bottom resting warmly on a stove ring
          let d = u * u + v * v;
          if (y > cy + 11.5) continue;
          if (y > cy + 9) {
            if (Math.abs(u) > 0.72) continue;
            d = Math.min(d, 0.85);
          }
          if (d > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - d));
          let l = -0.46 * u - 0.55 * v + 0.68 * z;
          // Warm lower stove bounce glow
          if (v > 0.45) l += 0.16;
          let idx = Math.floor((l + 0.45) / 1.42 * COP.length);
          // Classic horizontal seam rib near the bottom shoulder
          if (Math.abs(y - (cy + 5)) < 0.7) idx = Math.max(0, idx - 1);
          if (Math.abs(y - (cy + 6)) < 0.7) idx = Math.min(COP.length - 1, idx + 1);
          px(x, y, COP[Math.max(0, Math.min(COP.length - 1, idx))]);
        }
      }
      // Subtle hammered copper dimples + curved glossy specular sheen highlight
      for (let dy = -9; dy <= -2; dy++) {
        const dx = -10 + Math.abs(dy + 5.5) * 0.45;
        px(cx + dx, cy + dy, W);
        px(cx + dx + 1, cy + dy, W);
        px(cx + dx + 2, cy + dy, COP[5]);
      }
      px(cx - 6, cy - 10, W);
      px(cx - 12, cy + 1, COP[5]);
      // Sturdy rolled base rim
      cap(cx - 12, cy + 12, cx + 12, cy + 12, 1.8, 1.8, BRASS);
    }, K_COP);

    // Fitted domed copper lid + cute black knob
    part(tmp1, () => {
      // Brass collar rim
      ell(cx, cy - 12.2, 10.6, 2.8, BRASS);
      ell(cx, cy - 14.0, 9.6, 4.4, COP);
      // Black Bakelite retro knob
      ell(cx, cy - 19.2, 4.0, 2.9, IRON);
      px(cx - 1, cy - 20.5, W);
    }, K);

    // Energetic puffing white whistle steam blasting up-right from the spout
    const tipX = cx + 27.5, tipY = cy - 17.5;
    for (let i = 0; i < 6; i++) {
      const ph = ((f + i * 8) % 48) / 48;
      const sx = tipX + ph * 8.5 + Math.sin(ph * Math.PI * 2 + i) * 2.2;
      const sy = tipY - ph * 16.5;
      const sr = (2.1 + ph * 2.4) * (ph > 0.78 ? (1 - ph) / 0.22 * 1.15 : 1);
      if (sr >= 0.7 && sx >= 5 && sx <= 61 && sy >= 7 && sy <= 60) {
        steamPuff(sx, sy, sr, ph < 0.45 ? W : STEAM_IN);
      }
    }
    // Crisp whistle-line pop ticks near nozzle
    if (f % 12 < 6) {
      post.push([Math.round(tipX + 4), Math.round(tipY + 1), W]);
      post.push([Math.round(tipX + 5), Math.round(tipY + 2), BRASS[3]]);
    } else {
      post.push([Math.round(tipX + 1), Math.round(tipY - 5), W]);
      post.push([Math.round(tipX + 2), Math.round(tipY - 6), BRASS[3]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    mist.length = 0;
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return copper_kettle_whistle_16bit;
},
function(){
const frost_crystal_burst_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#192345");
  const W = C("#ffffff");
  const ICE = ["#1e4078", "#2d6cb0", "#4da6e0", "#82d4f7", "#c6f3ff", "#ffffff"].map(C);
  const RING_C = C("#a8ecff");
  const RING_E = C("#2a67a8");

  const base = new Uint32Array(S * S);
  const post = [];
  const ringPts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function shard(cx, cy, ang, len, wid, litShift) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.4) {
      const s = u / len;
      const wMax = s < 0.25 ? (s / 0.25) * wid : (1 - (s - 0.25) / 0.75) * wid;
      for (let v = -wMax; v <= wMax; v += 0.4) {
        const wx = cx + u * ca - v * sa;
        const wy = cy + u * sa + v * ca;
        // Faceted ridge splits crystal blade down the center
        let idx = v < -0.25 ? 4 : v > 0.25 ? 2 : 5;
        if (s > 0.78) idx = Math.min(5, idx + 1);
        else if (s < 0.22 && v > 0) idx = Math.max(1, idx - 1);
        idx = Math.max(0, Math.min(5, idx + litShift));
        px(wx, wy, ICE[idx]);
      }
    }
  }
  function diamond(cx, cy, r, c) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          post.push([ix + dx, iy + dy, Math.abs(dx) + Math.abs(dy) < r ? W : c]);
        }
      }
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p[0] + dx, y = p[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) u32[y * S + x] = RING_E;
      }
    }
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      if (p[0] >= 2 && p[1] >= 2 && p[0] <= S - 3 && p[1] <= S - 3) u32[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const cx = 34, cy = 34;
    const rot = t * 0.25;
    const mainPulse = Math.sin(t * 2);

    // Two out-of-phase expanding cold shockwave rings so every frame is full & juicy
    for (let w = 0; w < 2; w++) {
      const ph = ((f + w * 24) % 48) / 48;
      const rr = 12 + ph * 16.5;
      if (rr > 27.5) continue;
      const segs = 36;
      for (let i = 0; i < segs; i++) {
        // Dashed crystalline ring segments break outward as it expands
        if (ph > 0.65 && i % 3 === 0) continue;
        if (ph > 0.82 && i % 2 === 0) continue;
        const a = (i / segs) * Math.PI * 2 + w * 0.52 + ph * 0.25;
        const rx = Math.round(cx + Math.cos(a) * rr);
        const ry = Math.round(cy + Math.sin(a) * rr);
        if (rx >= 4 && ry >= 4 && rx <= S - 5 && ry <= S - 5) {
          ringPts.push([rx, ry, ph < 0.45 ? W : RING_C]);
        }
      }
    }

    // 6 minor diagonal frost icicles between the main arms
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + Math.PI / 6;
      const len = 14 + Math.sin(t * 2 + i * 0.8) * 3.2;
      shard(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, a, len, 3.2, -1);
    }

    // 6 bold primary hexagonal snowflake crystal spikes + side chevrons
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 - Math.PI / 2;
      const len = 22.5 + mainPulse * 3.0;
      shard(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, a, len, 4.6, 0);
      // Paired side crystal barbs sprouting along each arm
      const bx = cx + Math.cos(a) * (len * 0.58);
      const by = cy + Math.sin(a) * (len * 0.58);
      shard(bx, by, a - 0.78, 7.2 + mainPulse * 0.8, 2.2, 1);
      shard(bx, by, a + 0.78, 7.2 + mainPulse * 0.8, 2.2, 0);
    }

    // Bold faceted hexagonal core crystal plate at center
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const hDist = Math.max(ay * 0.866 + ax * 0.5, ax);
        const rHex = 8.4 + mainPulse * 0.9;
        if (hDist <= rHex) {
          let idx = hDist < 3.6 ? 5 : (dx + dy < 0 ? 4 : 3);
          if (hDist > rHex - 1.6) idx = (dx + dy < 0 ? 4 : 1);
          px(cx + dx, cy + dy, ICE[idx]);
        }
      }
    }

    // Radiating glittering ice diamond particles bursting outward and shrinking cleanly
    for (let k = 0; k < 8; k++) {
      const ph = ((f + k * 6) % 48) / 48;
      const a = k * (Math.PI * 2 / 8) + 0.28 + ph * 0.22;
      const d = 14 + ph * 14.5;
      const ix = cx + Math.cos(a) * d;
      const iy = cy + Math.sin(a) * d;
      const rad = ph < 0.22 ? 1 : ph < 0.62 ? 2 : ph < 0.84 ? 1 : 0;
      if (rad > 0 && ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) {
        diamond(ix, iy, rad, ph < 0.5 ? ICE[4] : ICE[2]);
      }
    }

    // Crisp bright center starburst cross
    const starR = Math.round(3 + Math.abs(mainPulse) * 2);
    for (let k = 0; k <= starR; k++) {
      post.push([cx - k, cy, k === starR ? ICE[4] : W]);
      post.push([cx + k, cy, k === starR ? ICE[4] : W]);
      post.push([cx, cy - k, k === starR ? ICE[4] : W]);
      post.push([cx, cy + k, k === starR ? ICE[4] : W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    ringPts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return frost_crystal_burst_16bit;
}
]);

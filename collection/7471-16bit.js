window.pixelBatch("7471-16bit",[
function(){
const ui_game_crafting_anvil_16bit = (() => {
  // 鍛冶製作ボタンUI（金枠・金床・ハンマー打撃・黄金火花）12fps・24コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  const GOLD_D = col("#5a2c0e");
  const GOLD_1 = col("#8e4a14");
  const GOLD_2 = col("#c4781c");
  const GOLD_3 = col("#ebb432");
  const GOLD_4 = col("#ffe06e");
  const GOLD_W = col("#fff7c8");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function drawBadge(glow) {
    // Drop bevel shadow edge beneath rounded badge
    part(() => {
      for (let y = 9; y <= 60; y++) {
        for (let x = 7; x <= 60; x++) {
          if (inRoundRect(x, y, 7, 9, 60, 60, 11)) px(x, y, "#3a1a18");
        }
      }
    }, K);
    // Outer antique gold frame
    part(() => {
      for (let y = 7; y <= 58; y++) {
        for (let x = 7; x <= 60; x++) {
          if (!inRoundRect(x, y, 7, 7, 60, 58, 11)) continue;
          const onInner = inRoundRect(x, y, 12, 12, 55, 53, 7);
          if (onInner) {
            // Recessed warm dark forge backdrop
            const dx = (x - 32) / 22, dy = (y - 36) / 20;
            const d2 = dx * dx + dy * dy;
            const heat = Math.max(0, 1 - d2 * 1.15) * (0.45 + 0.55 * glow);
            const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.03;
            const h = heat + b;
            let c;
            if (h > 0.78) c = "#a83820";
            else if (h > 0.56) c = "#782820";
            else if (h > 0.36) c = "#522126";
            else if (h > 0.18) c = "#381c2b";
            else c = "#261629";
            if (x === 12 || y === 12) c = "#1b1020";
            else if (x === 13 || y === 13) c = "#2e1a28";
            if (x === 55 || y === 53) c = "#4e2a1e";
            px(x, y, c);
            continue;
          }
          // Beveled gold rim
          const edgeDist = Math.min(x - 7, 60 - x, y - 7, 58 - y);
          const diag = (60 - x) * 0.45 + (58 - y) * 0.55;
          const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.4;
          let c;
          if (edgeDist === 0 && (y > 40 || x > 44)) c = GOLD_D;
          else if (diag + b > 40) c = GOLD_W;
          else if (diag + b > 31) c = GOLD_4;
          else if (diag + b > 21) c = GOLD_3;
          else if (diag + b > 12) c = GOLD_2;
          else c = GOLD_1;
          // Crisp chamfer highlight along inner lower-right lip & upper-left lip
          const innerLip = inRoundRect(x, y, 11, 11, 56, 54, 8);
          if (innerLip) {
            c = (x + y < 64) ? GOLD_D : GOLD_4;
          }
          // Subtle bottom rim darkening
          if (y === 58 && edgeDist === 0) c = GOLD_D;
          px(x, y, c);
        }
      }
      // Corner rivets on the gold bezel
      const rivets = [[12, 12], [55, 12], [12, 53], [55, 53]];
      for (const [rx, ry] of rivets) {
        rect(rx - 1, ry - 1, 3, 3, GOLD_D);
        px(rx - 1, ry - 1, GOLD_W);
        px(rx, ry, GOLD_3);
        px(rx + 1, ry + 1, GOLD_1);
      }
      // Tiny top gloss glint across bezel
      seg(21, 8, 36, 8, "#fff8d4");
      px(38, 8, GOLD_4);
    }, K);
  }

  function drawAnvil(glow) {
    part(() => {
      // Base contact shadow inside badge
      rect(18, 49, 28, 2, "#19101c");
      // Heavy forged iron body polygon (left horn, flat face, curved waist, splayed feet)
      const anvil = [
        [13, 34], [22, 33], [46, 33], [49, 34],
        [49, 37], [46, 39], [39, 40], [38, 44],
        [43, 47], [45, 50], [37, 50], [35, 48],
        [28, 48], [26, 50], [18, 50], [20, 47],
        [25, 44], [24, 40], [19, 39], [16, 36]
      ];
      poly(anvil, (x, y) => {
        if (y <= 34) {
          if (x >= 22 && x <= 45) return glow > 0.35 ? "#ffd47e" : "#c6d2e8";
          return "#8d9bb6";
        }
        if (y === 35) return x < 24 ? "#6b7794" : (glow > 0.4 ? "#f0a256" : "#8090ad");
        if (y <= 38) return x < 30 ? "#4e5872" : (x < 44 ? "#3a4259" : "#2b3044");
        if (y <= 43) return x < 30 ? "#3c435a" : (x < 35 ? "#2e3346" : "#222536");
        if (y <= 47) return x < 26 ? "#464f68" : (x < 38 ? "#32384c" : "#24283a");
        return x < 26 ? "#555f7c" : "#2e3347";
      });
      // Bevel highlights on face & horn
      seg(15, 34, 21, 33, "#99a9c6");
      seg(22, 33, 46, 33, glow > 0.4 ? "#fff3bd" : "#e6eeff");
      seg(23, 35, 46, 35, "#5d6988");
      // Square hardy hole / dark detail on shoulder
      rect(42, 36, 3, 2, "#1c2030");
      px(43, 36, glow > 0.3 ? "#d88a42" : "#3a425a");
      // Warm orange forge bounce along right waist during impact
      if (glow > 0.25) {
        seg(27, 35, 36, 35, "#ffba5a");
        px(24, 39, "#d97a34");
        px(25, 41, "#b85c28");
        px(39, 39, "#ff9d42");
      }
      // Foot bevel highlight
      seg(19, 49, 25, 49, "#6d7896");
      seg(37, 49, 44, 49, "#4d5670");
    }, "#14101c");
  }

  function rot(px0, py0, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + (px0 - cx) * c - (py0 - cy) * s, cy + (px0 - cx) * s + (py0 - cy) * c];
  }

  function drawHammer(ang) {
    // Pivot near lower-right handle end; positive ang lifts left head UP cleanly above anvil face (y=33)
    const pivX = 50, pivY = 31;
    const hPts = [
      rot(28, 29, pivX, pivY, ang),
      rot(52, 29.5, pivX, pivY, ang),
      rot(52, 33, pivX, pivY, ang),
      rot(28, 32.5, pivX, pivY, ang)
    ];
    // Forged hammer head centered near local x=29, y=30 (bottom strikes y=33 cleanly at ang~-0.18..0)
    const head = [
      rot(25, 22, pivX, pivY, ang),
      rot(34, 22, pivX, pivY, ang),
      rot(35, 24, pivX, pivY, ang),
      rot(35, 35, pivX, pivY, ang),
      rot(34, 37, pivX, pivY, ang),
      rot(25, 37, pivX, pivY, ang),
      rot(24, 35, pivX, pivY, ang),
      rot(24, 24, pivX, pivY, ang)
    ];
    const headHi = [
      rot(25, 23, pivX, pivY, ang),
      rot(33, 23, pivX, pivY, ang),
      rot(33, 27, pivX, pivY, ang),
      rot(25, 27, pivX, pivY, ang)
    ];
    const headLo = [
      rot(25, 32, pivX, pivY, ang),
      rot(34, 32, pivX, pivY, ang),
      rot(34, 36, pivX, pivY, ang),
      rot(25, 36, pivX, pivY, ang)
    ];
    part(() => {
      // Wooden hickory handle with leather grip wrap near pommel
      poly(hPts, (x, y) => {
        const d = (y - (pivY - 4)) * 0.5;
        return d < 2 ? "#c98948" : (d < 4 ? "#9c5e2c" : "#6c3c1b");
      });
      const grip = [
        rot(44, 29.3, pivX, pivY, ang),
        rot(51, 29.5, pivX, pivY, ang),
        rot(51, 33, pivX, pivY, ang),
        rot(44, 32.8, pivX, pivY, ang)
      ];
      poly(grip, (x, y) => ((x + y) & 1) ? "#6b2824" : "#4a191b");
      // Forged steel head
      poly(head, (x, y) => {
        if (y < 24) return "#8fa0be";
        if (y < 30) return "#6c7b99";
        return "#4c5670";
      });
      poly(headHi, "#dbe5f6");
      poly(headLo, "#30364c");
      // Steel collar strap
      const colPts = [
        rot(28, 29, pivX, pivY, ang),
        rot(31, 29, pivX, pivY, ang),
        rot(31, 32.5, pivX, pivY, ang),
        rot(28, 32.5, pivX, pivY, ang)
      ];
      poly(colPts, "#f0c14c");
    }, K);
  }

  function star(cx, cy, r, core, halo) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 0) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? halo : core;
        px(cx + i, cy, c);
        px(cx, cy + i, c);
      }
      if (r >= 2) {
        px(cx - 1, cy - 1, halo); px(cx + 1, cy - 1, halo);
        px(cx - 1, cy + 1, halo); px(cx + 1, cy + 1, halo);
      }
      px(cx, cy, "#fffef0");
    }, "#5a2810");
  }

  function drawSparks(t) {
    // Impact occurs at t = 0 and repeats every 24 frames
    const age = t % 24;
    if (age >= 12) return;
    const p = age / 11;
      // Flash burst blooming below-left of hammer contact seam (29, 33) so hammer silhouette stays crisp!
    if (age <= 4) {
      const br = [4, 3, 2, 1, 1][age];
      star(28, 34, br, "#ffdf6a", "#ff8e2b");
    }
    const rays = [
      [-14, -15, 0], [-9, -18, 1], [6, -17, 0], [13, -13, 2],
      [-17, -7, 1], [15, -5, 1], [-6, -10, 0], [9, -9, 2]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [vx, vy, delay] = rays[i];
      const u = (age - delay * 0.6) / 10;
      if (u <= 0 || u >= 1) continue;
      const sx = 31 + vx * u * 1.15;
      const sy = 32 + vy * u + 12 * u * u;
      const c = u < 0.35 ? "#fff9c8" : (u < 0.68 ? "#ffcf48" : "#f26f24");
      const sz = u < 0.45 ? 2 : 1;
      part(() => {
        rect(Math.round(sx), Math.round(sy), sz, sz, c);
        if (sz === 2) px(Math.round(sx), Math.round(sy), "#ffffff");
        if (u < 0.55) {
          px(Math.round(sx - vx * 0.08), Math.round(sy - vy * 0.08), "#ff9c32");
        }
      }, "#4e2210");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    // Pivot near right handle end; in screen coords (+y down), positive angle lifts left head UP cleanly!
    let ang;
    if (f === 0) ang = 0.08;
    else if (f <= 2) ang = 0.08 + f * 0.07;
    else if (f <= 6) ang = 0.22 + (f - 2) * 0.08;
    else if (f <= 16) {
      const u = (f - 6) / 10;
      ang = 0.54 + 0.16 * Math.sin(u * Math.PI * 0.5);
    } else if (f <= 19) {
      ang = 0.70 + (f - 16) * 0.02; // brief wind-up hold high above anvil
    } else {
      const u = (f - 19) / 5;
      ang = 0.76 - 0.68 * u * u; // crisp downward slam into f=0
    }
    const glow = f < 10 ? Math.max(0, 1 - f / 9) : 0;
    drawBadge(glow);
    drawAnvil(glow);
    drawHammer(ang);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_crafting_anvil_16bit;
},
function(){
const venetian_vaporetto_ferry_16bit = (() => {
  // ベネチア風水上バス（白い航跡と青い運河波・上下揺れ）12fps・32コマ
  const N = 70;
  const K = "#20182b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBoat(bob, f) {
    const oy = bob;
    // Mast + pennant + lantern behind roof edge
    part(() => {
      rect(27, 15 + oy, 2, 10, "#4c5c75");
      px(27, 16 + oy, "#92a4bf");
      // Tiny radar dome
      oval(23, 21 + oy, 3, 1.5, (x, y) => y <= 20 + oy ? "#f4f7ff" : "#a8b4c8");
      // Warm masthead lantern
      rect(26, 13 + oy, 3, 2, (f & 8) ? "#fff4a0" : "#ffd248");
      // Fluttering Venetian red-gold pennant flying to the right
      const w1 = Math.round(Math.sin(f * Math.PI / 8) * 1.1);
      const w2 = Math.round(Math.sin(f * Math.PI / 8 - 1.2) * 1.4);
      poly([
        [29, 15 + oy], [34, 15 + oy + w1], [38, 16 + oy + w2],
        [34, 18 + oy + w1], [29, 18 + oy]
      ], (x, y) => (y === 16 + oy + w1) ? "#ffd85e" : "#c83236");
    }, K);

    // Aft deck open boarding platform (right side)
    part(() => {
      // Deck floor overhang + dark interior bulkhead
      rect(47, 30 + oy, 11, 11, "#8d99ad");
      rect(48, 31 + oy, 8, 9, "#c4ccd8");
      // Cute passenger silhouette standing by stern rail
      oval(52, 31 + oy, 2, 2, "#f0b898");
      rect(51, 30 + oy, 3, 1, "#5c3424");
      rect(50, 33 + oy, 4, 5, "#d8584e");
      // Rear cabin awning posts & metal railing
      rect(56, 26 + oy, 1, 14, "#586882");
      rect(48, 35 + oy, 10, 1, "#e8edf5");
      rect(48, 38 + oy, 10, 1, "#3d4c63");
      rect(51, 35 + oy, 1, 5, "#3d4c63");
      rect(54, 35 + oy, 1, 5, "#3d4c63");
    }, K);

    // Main passenger cabin superstructure (white & row of blue-glass windows)
    part(() => {
      const cab = [
        [17, 25 + oy], [49, 25 + oy], [49, 39 + oy],
        [14, 39 + oy], [15, 31 + oy]
      ];
      poly(cab, (x, y) => {
        if (y <= 26 + oy) return "#c6d0de"; // overhang shadow
        if (y >= 37 + oy) return "#d8dee8";
        return x < 24 ? "#ffffff" : "#edf1f7";
      });
      // Front angled captain bridge windshield
      poly([
        [16, 27 + oy], [22, 27 + oy], [21, 34 + oy], [15, 34 + oy]
      ], (x, y) => {
        if (x === 17 && y < 32 + oy) return "#cbeeff";
        return y < 30 + oy ? "#4689bd" : "#224a73";
      });
      // Warm interior glow dot behind wheelhouse
      px(19, 32 + oy, "#ffd870");
      // Row of 4 Venetian cabin windows with sky sheen & mullions
      const glint = ((f * 2) % 32) - 4;
      for (let i = 0; i < 4; i++) {
        const wx = 24 + i * 6;
        rect(wx, 28 + oy, 5, 6, "#1f4268");
        rect(wx + 1, 29 + oy, 3, 4, "#3b7cb3");
        // Diagonal light reflection + moving glint
        px(wx + 1, 29 + oy, "#82ccf2");
        px(wx + 2, 29 + oy, "#b4e6ff");
        px(wx + 1, 30 + oy, "#64b2de");
        const gx = wx + 2 - Math.floor(glint * 0.25);
        if (gx >= wx && gx < wx + 4 && (f % 32) < 16) {
          px(gx, 30 + oy, "#e8f9ff");
        }
        // Subtle passenger silhouettes inside windows 1 & 3
        if (i === 0 || i === 2) {
          px(wx + 2, 32 + oy, "#1b2e47");
          px(wx + 3, 32 + oy, "#1b2e47");
          px(wx + 2, 31 + oy, "#26405e");
        }
        // Window frame sill
        rect(wx, 34 + oy, 5, 1, "#8d9ab0");
      }
      // Subtle yellow trim strip beneath windows
      rect(15, 36 + oy, 34, 1, "#f2b82a");
      rect(15, 37 + oy, 34, 1, "#c47f14");
    }, K);

    // Signature Venetian BLUE arched canopy roof
    part(() => {
      const roof = [
        [16, 22 + oy], [57, 22 + oy], [59, 24 + oy],
        [59, 26 + oy], [14, 26 + oy], [14, 24 + oy]
      ];
      poly(roof, (x, y) => {
        if (y === 22 + oy) return "#79c2f5";
        if (y === 23 + oy) return x < 42 ? "#4a92d8" : "#3a7ec2";
        if (y === 24 + oy) return "#2760a6";
        return "#193e75";
      });
      // Sun highlight stripe + roof panel ribs
      seg(18, 22 + oy, 46, 22 + oy, "#b6e3ff");
      for (let rx = 25; rx <= 53; rx += 7) {
        seg(rx, 22 + oy, rx, 25 + oy, "#1e4d8a");
      }
    }, K);

    // White & bold Venetian YELLOW hull with bow curve and dark waterline
    part(() => {
      const hull = [
        [7, 36 + oy], [15, 38 + oy], [58, 38 + oy], [60, 40 + oy],
        [59, 49 + oy], [14, 49 + oy], [10, 45 + oy]
      ];
      poly(hull, (x, y) => {
        // Dark iron bow fender
        if (x <= 10 && y <= 41 + oy) return "#2f3646";
        // Lower dark navy waterline band
        if (y >= 46 + oy) return y === 46 + oy ? "#3b4c68" : "#1d2738";
        // Bold golden-yellow Venetian stripe band
        if (y >= 41 + oy && y <= 43 + oy) {
          if (y === 41 + oy) return "#ffe066";
          if (y === 42 + oy) return "#f0ad22";
          return "#bd7810";
        }
        // Cream white upper/lower hull planking
        if (y <= 40 + oy) return x < 24 ? "#ffffff" : "#eef2f8";
        return x < 30 ? "#dfe5f0" : "#c5cedc";
      });
      // Brass side rub-rail + black bumper pads
      seg(10, 39 + oy, 59, 39 + oy, "#7e511e");
      rect(18, 40 + oy, 4, 2, "#2a3040");
      rect(34, 40 + oy, 4, 2, "#2a3040");
      rect(50, 40 + oy, 4, 2, "#2a3040");
      // Bright orange-red lifebuoy ring mounted on cabin/hull side
      oval(45, 42 + oy, 2.5, 2.5, "#e04838");
      px(45, 42 + oy, "#f0ad22");
      px(44, 40 + oy, "#fff5ea");
      px(46, 40 + oy, "#fff5ea");
      // Bow crest mark (gold dot, no text)
      rect(12, 41 + oy, 2, 2, "#ffdf66");
      // Small red-green bow lantern
      px(9, 36 + oy, "#ff6854");
      px(10, 36 + oy, "#fff2cc");
    }, K);
  }

  function drawWavesAndWake(f) {
    // Tight ribbon of blue canal waves + white stern wake trailing right (no big background!)
    part(() => {
      for (let x = 6; x <= 64; x++) {
        const wave = Math.sin((x - f * 2) * 0.34) * 1.4;
        const topY = Math.round(48 + wave + (x > 55 ? (x - 55) * 0.3 : 0));
        const botY = Math.round(54 + (x < 12 ? -(12 - x) * 0.5 : 0) - (x > 56 ? (x - 56) * 0.55 : 0) + Math.sin((x - f * 2) * 0.25 + 1) * 0.9);
        for (let y = topY; y <= botY; y++) {
          let c;
          if (y === topY) c = ((x + f) % 7 < 4) ? "#f4fbff" : "#9ae0ff";
          else if (y === topY + 1) c = "#50aae0";
          else if (y <= topY + 3) c = "#2874b3";
          else c = "#1a4a82";
          // Darker trough shadow right under hull
          if (x >= 13 && x <= 57 && y <= 49) c = y === topY ? "#d8f2ff" : "#1d5791";
          px(x, y, c);
        }
      }
      // Crisp white bow splash curled up on the left
      const sp = (f % 16) < 8 ? 1 : 0;
      oval(10, 47 - sp, 2.2, 1.5, "#eef9ff");
      px(8, 45 - sp, "#ffffff");
      px(7, 46, "#b8eaff");
      // Trailing white foamy wake puffs drifting right behind stern
      for (let i = 0; i < 4; i++) {
        const u = ((f + i * 8) % 32) / 32;
        const wx = 56 + u * 8;
        const wy = 49 + Math.sin(u * 5 + i) * 1.3;
        if (u < 0.85) {
          const rad = u < 0.5 ? 2 : 1;
          rect(Math.round(wx), Math.round(wy), rad, 1, u < 0.55 ? "#ffffff" : "#bcebff");
        }
      }
      // Extra shimmering wave crest accents below
      const crest = ((f * 2) % 24);
      for (let k = 0; k < 3; k++) {
        const cx = 14 + ((k * 16 + crest) % 44);
        seg(cx, 51 + (k & 1), cx + 4, 51 + (k & 1), "#a6e6ff");
      }
    }, "#15325c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    const bob = Math.round(Math.sin(f * Math.PI / 16) * 1.6);
    drawBoat(bob, f);
    drawWavesAndWake(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return venetian_vaporetto_ferry_16bit;
},
function(){
const oast_house_hop_kiln_16bit = (() => {
  // 英国のホップ乾燥小屋（赤レンガ丸胴・白い円錐屋根・回転する換気フード）12fps・48コマ
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 35;

  function drawBase() {
    part(() => {
      oval(CX, 59, 21, 4.2, (x, y, u, v) => {
        if (v < -0.25) return x < CX ? "#76b04e" : "#558a3b";
        if (v < 0.25) return "#446e30";
        return "#2f4e25";
      });
      // Small garden stone steps and flower tufts
      rect(31, 59, 8, 2, "#b8b4aa");
      seg(31, 59, 38, 59, "#e6e2d8");
      // Tiny British hop/daisy tufts along left/right edges
      px(19, 57, "#ffe875"); px(20, 58, "#5f9c40"); px(18, 58, "#477832");
      px(50, 57, "#fff5db"); px(51, 58, "#4f8536");
    }, K);
  }

  function drawTower(f) {
    part(() => {
      // Round red-brick drum (y = 40..59, x = 19..51)
      const hw = 16;
      for (let y = 40; y <= 58; y++) {
        const curve = y === 58 ? 0 : 0;
        const w = hw - curve;
        for (let x = CX - w; x <= CX + w; x++) {
          const u = (x - CX) / hw; // -1..1
          const row = Math.floor((y - 40) / 3);
          const inMortarH = ((y - 40) % 3) === 2;
          const off = (row & 1) ? 3 : 0;
          const inMortarV = ((x + off) % 6) === 0;
          const shade = u * 0.85 + 0.1; // darker on right
          const brickHash = ((x >> 2) * 13 + row * 7) & 3;
          let c;
          if (y === 40 || y === 41) {
            c = "#4c1f20"; // deep eaves shadow under conical roof
          } else if (inMortarH || inMortarV) {
            c = shade < -0.1 ? "#b89f90" : (shade < 0.35 ? "#8b6d62" : "#5e433f");
          } else if (shade < -0.45) {
            c = brickHash === 0 ? "#ea8462" : "#d96748";
          } else if (shade < -0.05) {
            c = brickHash === 1 ? "#ce5b3e" : "#b84a32";
          } else if (shade < 0.4) {
            c = brickHash === 2 ? "#9e3d2e" : "#8a3228";
          } else {
            c = brickHash === 3 ? "#6b2626" : "#541d22";
          }
          // Stone plinth course at bottom
          if (y >= 57) c = u < 0 ? "#9fa0a8" : (u < 0.4 ? "#7d7e88" : "#585966");
          px(x, y, c);
        }
      }
      // Curved bottom lip highlight
      // Arched wooden cottage door at center-bottom
      for (let y = 49; y <= 58; y++) {
        for (let x = 31; x <= 39; x++) {
          const dx = x - 35, dy = y - 53;
          if (y < 53 && dx * dx + dy * dy > 16) continue;
          const frame = (x === 31 || x === 39 || (y < 53 && dx * dx + dy * dy > 10.5));
          if (frame) {
            px(x, y, x < 35 ? "#d8d0c4" : "#9c9388");
          } else {
            const plank = (x === 33 || x === 35 || x === 37);
            px(x, y, plank ? "#48281d" : (x < 35 ? "#7a4a32" : "#623826"));
          }
        }
      }
      px(36, 54, "#f0c858"); // tiny brass knob
      // Upper left mullion pane (warm glowing lantern flicker inside)
      const warm = (f % 48) < 24 ? "#ffd970" : "#ffca52";
      rect(22, 46, 6, 6, "#d9d2c8");
      rect(23, 47, 4, 4, warm);
      px(23, 47, "#fff2ad");
      seg(25, 47, 25, 50, "#4f3224");
      seg(23, 49, 26, 49, "#4f3224");
      rect(22, 52, 6, 1, "#8f857a");
      // Right smaller pane
      rect(42, 46, 5, 5, "#9c948c");
      rect(43, 47, 3, 3, "#3b4c68");
      px(43, 47, "#769ec4");
      // Lush green climbing ivy creeping along left brick wall
      const ivy = [[20, 44], [21, 45], [19, 46], [20, 48], [21, 50], [20, 52], [22, 53], [21, 55], [23, 56]];
      for (const [ix, iy] of ivy) {
        rect(ix, iy, 2, 2, "#3c7a36");
        px(ix, iy, "#6eb84f");
      }
      // Crisp eaves fascia / white trim band separating brick from roof
      rect(18, 39, 34, 2, "#542a22");
      seg(18, 39, 51, 39, "#e2e6ef");
    }, K);
  }

  function drawRoof() {
    // Tall pure white British oast kiln conical roof (y = 18..39, base half-width 19)
    part(() => {
      for (let y = 18; y <= 39; y++) {
        const t = (y - 18) / 21;
        const hw = Math.max(2, Math.round(2.5 + t * 17.5));
        for (let x = CX - hw; x <= CX + hw; x++) {
          const u = (x - CX) / hw;
          // Subtle horizontal shingle/tile courses
          const course = ((y - 18) % 3) === 2;
          let c;
          if (u < -0.35) {
            c = course ? "#e3ebf5" : "#ffffff";
          } else if (u < 0.08) {
            c = course ? "#d4dfec" : "#f2f6fb";
          } else if (u < 0.5) {
            c = course ? "#b8c6d8" : "#d8e1ee";
          } else {
            c = course ? "#8c9eb5" : "#a8b7cc";
          }
          // Tiny vertical tile seam stagger
          const seam = ((x + (y & 2)) % 5) === 0;
          if (seam && course) c = u < 0 ? "#ced8e6" : "#7e90a8";
          px(x, y, c);
        }
      }
      // Crisp left sunlit edge line
      seg(CX - 3, 18, CX - 19, 38, "#ffffff");
      // Small wooden dormer hatch opening on right-front slope
      rect(39, 30, 4, 4, "#6e4e3d");
      rect(40, 31, 2, 2, "#2f3d54");
      px(39, 30, "#a8826a");
      // Brass rotating collar ring at cone neck
      rect(CX - 3, 17, 7, 2, "#a87424");
      seg(CX - 3, 17, CX + 1, 17, "#f5d066");
    }, K);
  }

  function drawCowl(f) {
    // Rotating iconic white ventilator cowl (scoop hood + pointed weathervane fin)
    const ang = (f / 48) * Math.PI * 2;
    const dir = Math.cos(ang); // +1 facing right, -1 facing left, 0 front/back
    const front = Math.sin(ang); // >0 mouth facing viewer!

    // Wispy warm hop-drying steam puff drifting gently off the exhaust mouth
    if (front > -0.35) {
      part(() => {
        for (let k = 0; k < 3; k++) {
          const u = ((f + k * 16) % 48) / 48;
          const sx = CX + dir * (4 + u * 7) + Math.sin(u * 6 + k) * 0.8;
          const sy = 10 - u * 4;
          if (u < 0.7) {
            const r = u < 0.35 ? 1.5 : 1;
            oval(sx, sy, r, r, "#f6f8ff");
          }
        }
      }, "#9ba8be");
    }

    part(() => {
      // Base cylinder neck on spindle
      for (let y = 14; y < 18; y++) {
        for (let x = CX - 3; x <= CX + 3; x++) {
          px(x, y, x < CX ? "#f6f8fc" : (x < CX + 2 ? "#d0dbe8" : "#9cb0c7"));
        }
      }
      // Rounded scoop body
      const hoodPts = [
        [CX - 4, 15],
        [CX - 5, 11],
        [CX - 2, 7],
        [CX + 3, 7],
        [CX + 5, 10],
        [CX + 4, 15]
      ];
      poly(hoodPts, (x, y) => {
        if (y <= 8) return "#ffffff";
        if (x < CX - 1) return "#f4f7fc";
        if (x < CX + 2) return "#d2dce9";
        return "#9cb0c7";
      });
      // Exhaust mouth opening shifts smoothly left <-> center <-> right!
      const mx = CX + dir * 3.8;
      const mw = 1.6 + Math.abs(front) * 2.2;
      if (front > -0.45) {
        oval(mx, 11.5, mw, 3.2, (x, y) => {
          return (x - mx) * (x - mx) < 2 && y > 10 ? "#242736" : "#40465e";
        });
      }
      // Pointed rear weathervane tail fin pointing opposite the mouth!
      const vx = CX - dir * 8.5;
      const tailTip = [
        [CX - dir * 3, 8],
        [vx, 7],
        [vx - dir * 2.5, 9],
        [vx, 12],
        [CX - dir * 3, 13]
      ];
      if (Math.abs(dir) > 0.18) {
        poly(tailTip, (x, y) => y <= 9 ? "#ffffff" : "#cfd9e8");
        seg(CX - dir * 3, 9, vx, 9, "#e6ecf5");
      } else {
        // Fin seen edge-on
        rect(CX - 1, 6, 2, 5, "#f4f7fc");
      }
      // Crisp bright top highlight on white cowl dome
      seg(CX - 2, 7, CX + 2, 7, "#ffffff");
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawBase();
    drawTower(f);
    drawRoof();
    drawCowl(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oast_house_hop_kiln_16bit;
},
function(){
const clockwork_astrolabe_shield_16bit = (() => {
  // 天球儀の円盾（逆回転する二つの黄金星盤リングと三日月針）12fps・48コマ
  const N = 70;
  const K = "#1b1429";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 35, CY = 35;
  const GOLD = [col("#5a300e"), col("#965718"), col("#cc881e"), col("#f0bf42"), col("#ffe685"), col("#fffad0")];
  const NAVY = [col("#0d1329"), col("#152044"), col("#1f3366"), col("#2d4a88"), col("#3e64ab")];
  const CYAN = [col("#1f6488"), col("#3aa6cc"), col("#78e3ff"), col("#d4faff"), col("#ffffff")];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function goldShade(x, y) {
    const l = (CX - x) * 0.025 + (CY - y) * 0.032 + 0.55;
    const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.02;
    const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor((l + b) * GOLD.length)));
    return GOLD[idx];
  }

  function drawShieldBase(f) {
    part(() => {
      for (let y = CY - 28; y <= CY + 28; y++) {
        for (let x = CX - 28; x <= CX + 28; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          // 4 subtle cardinal crest lugs protruding from the golden rim
          const crest = Math.pow(Math.abs(Math.cos(ang * 2)), 18) * 1.9;
          if (r > 26.5 + crest) continue;

          if (r >= 22.6) {
            // Outer beveled antique gold rim
            if (r > 25.8 + crest * 0.6 && dx + dy > 0) px(x, y, GOLD[0]);
            else if (r > 24.4 && r < 25.4) px(x, y, goldShade(x - 4, y - 4));
            else px(x, y, goldShade(x, y));
          } else {
            // Deep midnight navy domed enamel field
            const u = dx / 22.6, v = dy / 22.6;
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const lit = -0.35 * u - 0.45 * v + 0.65 * z;
            const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.015;
            const idx = Math.max(0, Math.min(NAVY.length - 1, Math.floor((lit + 0.1 + b) * NAVY.length)));
            px(x, y, NAVY[idx]);
          }
        }
      }
      // 8 outer bezel rivet studs (turquoise jewels on cardinals, bright gold on diagonals)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = Math.round(CX + Math.cos(a) * 24.8);
        const ry = Math.round(CY + Math.sin(a) * 24.8);
        if ((i & 1) === 0) {
          px(rx, ry, CYAN[3]);
          px(rx + 1, ry, CYAN[1]);
          px(rx, ry + 1, CYAN[1]);
          px(rx - 1, ry, GOLD[0]);
        } else {
          px(rx, ry, GOLD[5]);
          px(rx + 1, ry + 1, GOLD[1]);
        }
      }
      // Tiny background starfield inside navy enamel
      const stars = [
        [20, 27], [48, 25], [22, 46], [50, 44], [30, 18], [41, 51], [17, 36], [52, 34]
      ];
      for (let i = 0; i < stars.length; i++) {
        const [sx, sy] = stars[i];
        const tw = ((f + i * 7) % 24) < 5;
        px(sx, sy, tw ? "#fff7cf" : "#6b88c4");
      }
    }, K);
  }

  function drawAstrolabeRings(f) {
    // Outer ring rotates CLOCKWISE (+a); inner ring rotates COUNTER-CLOCKWISE (-a)
    const a1 = (f / 48) * Math.PI * 2;
    const a2 = -(f / 48) * Math.PI * 2;

    // Outer toothed golden gear ring (r = 16.5..20.4)
    part(() => {
      for (let y = CY - 22; y <= CY + 22; y++) {
        for (let x = CX - 22; x <= CX + 22; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 15.8 || r > 22.0) continue;
          const ang = Math.atan2(dy, dx) - a1;
          const teeth = Math.cos(ang * 12) > 0.35 ? 1.4 : 0;
          const inRing = r >= 16.8 && r <= 19.6 + teeth;
          if (!inRing) continue;
          // Recessed dark tick marks around the golden ring
          const tick = Math.abs(Math.sin(ang * 12)) < 0.14 && r > 17.5 && r < 19.2;
          if (tick) px(x, y, GOLD[0]);
          else if (r > 19.3) px(x, y, goldShade(x, y));
          else if (r < 17.6) px(x, y, GOLD[1]);
          else px(x, y, goldShade(x - 2, y - 2));
        }
      }
      // 4 bright sapphire gem pins rotating clockwise with outer ring
      for (let i = 0; i < 4; i++) {
        const a = a1 + i * Math.PI * 0.5;
        const gx = Math.round(CX + Math.cos(a) * 18.2);
        const gy = Math.round(CY + Math.sin(a) * 18.2);
        px(gx, gy, CYAN[4]);
        px(gx + 1, gy, CYAN[2]);
        px(gx, gy + 1, CYAN[1]);
      }
    }, "#141021");

    // Inner counter-rotating astrolabe gear ring + 4 diagonal cross spokes (r = 9.5..14.0)
    part(() => {
      for (let y = CY - 16; y <= CY + 16; y++) {
        for (let x = CX - 16; x <= CX + 16; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 5.5 || r > 15.0) continue;
          const ang = Math.atan2(dy, dx) - a2;
          const gear = Math.cos(ang * 8) > 0.25 ? 1.15 : 0;
          const inRing = r >= 9.8 && r <= 12.6 + gear;
          const inSpoke = r >= 5.5 && r <= 10.2 && Math.abs(Math.sin(ang * 2)) < 0.2;
          if (!inRing && !inSpoke) continue;
          if (inSpoke && !inRing) {
            px(x, y, Math.sin(ang * 2) > 0 ? GOLD[4] : GOLD[1]);
          } else if (r < 10.6) {
            px(x, y, GOLD[0]);
          } else {
            px(x, y, goldShade(x + 2, y + 2));
          }
        }
      }
      // Subtle counter-rotating ecliptic accent beads
      for (let i = 0; i < 4; i++) {
        const a = a2 + Math.PI * 0.25 + i * Math.PI * 0.5;
        const bx = Math.round(CX + Math.cos(a) * 11.4);
        const by = Math.round(CY + Math.sin(a) * 11.4);
        px(bx, by, GOLD[5]);
      }
    }, "#141021");
  }

  function drawCenterCrescentAndCore(f) {
    // Rotating golden crescent moon needle slowly sweeping with outer beat
    const cAng = (f / 48) * Math.PI * 2;
    part(() => {
      for (let y = CY - 9; y <= CY + 9; y++) {
        for (let x = CX - 9; x <= CX + 9; x++) {
          const dx = x - CX, dy = y - CY;
          const lx = dx * Math.cos(-cAng) - dy * Math.sin(-cAng);
          const ly = dx * Math.sin(-cAng) + dy * Math.cos(-cAng);
          const dOut = Math.hypot(lx, ly);
          const dIn = Math.hypot(lx - 2.6, ly);
          // Crescent silhouette + tiny needle tip opposite
          const inCres = dOut <= 7.8 && dIn >= 5.5;
          const inNeedle = Math.abs(ly) <= 1.2 && lx >= 4 && lx <= 9.2 && (9.2 - lx) * 0.45 >= Math.abs(ly);
          if (inCres || inNeedle) {
            px(x, y, (ly < 0 || dOut > 6.5) ? GOLD[5] : (dOut > 5.8 ? GOLD[3] : GOLD[2]));
          }
        }
      }
      // Glowing cyan celestial core boss orb
      const pulse = Math.sin((f / 48) * Math.PI * 2) > 0.3;
      for (let y = CY - 4; y <= CY + 4; y++) {
        for (let x = CX - 4; x <= CX + 4; x++) {
          const r = Math.hypot(x - CX, y - CY);
          if (r > 3.8) continue;
          if (r < 1.3) px(x, y, pulse ? CYAN[4] : CYAN[3]);
          else if (x - CX + y - CY < -1) px(x, y, CYAN[3]);
          else if (r < 2.8) px(x, y, CYAN[2]);
          else px(x, y, CYAN[0]);
        }
      }
      px(CX - 1, CY - 1, "#ffffff");
    }, K);

    // One delicate magic sparkle on the upper rim every cycle
    const sp = (f % 24);
    if (sp < 7) {
      const r = [0, 1, 2, 3, 2, 1, 0][sp];
      const sx = 20, sy = 19;
      part(() => {
        px(sx, sy, "#ffffff");
        for (let k = 1; k <= r; k++) {
          const c = k === r ? "#8be8ff" : "#fff9d4";
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }, "#192647");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawShieldBase(f);
    drawAstrolabeRings(f);
    drawCenterCrescentAndCore(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_astrolabe_shield_16bit;
},
function(){
const sea_glass_pebbles_cluster_16bit = (() => {
  // 海色のシーグラス群（五粒の小石と優しい透過光のきらめき）12fps・48コマ
  const N = 68;
  const K = "#202a3b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // Five distinct smooth frosted sea glass pebbles (back-to-front order)
  const PEBBLES = [
    // 1. Back-left Emerald Green
    {
      cx: 22, cy: 26, rx: 11.5, ry: 9.2, ang: -0.35, phase: 0, edge: "#163b34",
      ramp: ["#1b5e4c", "#2e8f70", "#4ec295", "#8ce5bc", "#d2fae6", "#ffffff"],
      skew: (u, v) => u * v * 0.18
    },
    // 2. Back-right Cobalt Blue
    {
      cx: 45, cy: 24, rx: 10.6, ry: 11.0, ang: 0.25, phase: 11, edge: "#18234a",
      ramp: ["#1c3272", "#2d55ad", "#4980e0", "#82b4ff", "#cde4ff", "#ffffff"],
      skew: (u, v) => -u * 0.12
    },
    // 3. Center-top Milky White / Frosted Opal
    {
      cx: 35, cy: 36, rx: 8.8, ry: 7.4, ang: -0.1, phase: 20, edge: "#4d5e73",
      ramp: ["#8c9eb0", "#b2c2d2", "#d2dfea", "#e9f2f9", "#f7fbff", "#ffffff"],
      skew: (u, v) => 0.08 * Math.sin(u * 2)
    },
    // 4. Front-left Aqua / Sky Cyan
    {
      cx: 20, cy: 43, rx: 12.2, ry: 8.6, ang: 0.18, phase: 30, edge: "#183e4d",
      ramp: ["#1f6c82", "#3aa2ba", "#68d2e4", "#a8f0fa", "#e0fcff", "#ffffff"],
      skew: (u, v) => -u * v * 0.15
    },
    // 5. Front-right Seafoam Mint-Emerald
    {
      cx: 46, cy: 44, rx: 11.2, ry: 8.8, ang: -0.28, phase: 39, edge: "#1a3c3c",
      ramp: ["#236c68", "#3aa096", "#66cfc0", "#a6ece0", "#dcfff7", "#ffffff"],
      skew: (u, v) => v * 0.14
    }
  ];

  function drawPebble(p, f) {
    // Traveling caustic light pulse passing softly across each pebble
    const dist = Math.min(Math.abs(((f - p.phase + 48) % 48)), Math.abs(((p.phase - f + 48) % 48)));
    const glow = Math.max(0, 1 - dist / 11);
    const wavePos = -1.3 + (((f - p.phase + 48) % 48) / 14) * 2.6; // sweeps diagonally when glowing
    const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
    const R = Math.ceil(Math.max(p.rx, p.ry)) + 2;

    part(() => {
      for (let y = Math.floor(p.cy - R); y <= Math.ceil(p.cy + R); y++) {
        for (let x = Math.floor(p.cx - R); x <= Math.ceil(p.cx + R); x++) {
          const dx = x - p.cx, dy = y - p.cy;
          const lu = (dx * ca + dy * sa) / p.rx;
          const lv = (-dx * sa + dy * ca) / p.ry;
          const d2 = lu * lu + lv * lv + p.skew(lu, lv);
          if (d2 > 1.0) continue;
          const r = Math.sqrt(Math.max(0, d2));
          // Frosted sea-glass look: darker rim edge, soft backlit translucent lower-right core!
          const rimDark = r > 0.78 ? -0.35 : (r > 0.6 ? -0.1 : 0);
          const transCore = Math.max(0, 0.55 - Math.hypot(lu - 0.18, lv - 0.25)) * 1.15;
          const topLit = Math.max(0, -0.45 * lu - 0.5 * lv) * 0.55;
          // Sweeping caustic band across pebble surface
          const band = glow > 0 ? Math.max(0, 1 - Math.abs((lu + lv * 0.6) - wavePos) * 2.8) * glow : 0;
          const frost = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.025;
          const val = 0.34 + rimDark + transCore + topLit + band * 0.58 + frost;
          const idx = Math.max(0, Math.min(4, Math.floor(val * 5)));
          let c = p.ramp[idx];
          // Crisp wet frosted highlight crescent on upper-left shoulder
          if (r > 0.42 && r < 0.72 && lu < -0.15 && lv < -0.18 && (lu + lv) < -0.7) {
            c = p.ramp[5];
          } else if (r > 0.62 && r < 0.8 && lu > 0.1 && lv > 0.22 && glow > 0.2) {
            c = p.ramp[4]; // warm subsurface backlit caustic rim
          }
          px(x, y, c);
        }
      }
      // Dainty glint dot on upper-left face
      px(Math.round(p.cx - p.rx * 0.35), Math.round(p.cy - p.ry * 0.35), "#ffffff");
    }, p.edge);

    // Sparkle star popping gently when caustic wave crests (soft tinted halo, no harsh dark cross box!)
    if (dist <= 4) {
      const sr = [2, 2, 1, 1, 0][dist];
      const sx = Math.round(p.cx - p.rx * 0.3);
      const sy = Math.round(p.cy - p.ry * 0.32);
      px(sx, sy, "#ffffff");
      for (let k = 1; k <= sr; k++) {
        const c = k === sr ? p.ramp[4] : "#ffffff";
        px(sx - k, sy, c); px(sx + k, sy, c);
        px(sx, sy - k, c); px(sx, sy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    // Subtle dark wet-sand contact shadow beneath the whole pebble cluster
    for (const p of PEBBLES) {
      const sy = Math.round(p.cy + p.ry * 0.72);
      for (let x = Math.round(p.cx - p.rx * 0.7); x <= Math.round(p.cx + p.rx * 0.7); x++) {
        if (x >= 2 && x <= N - 3 && sy >= 2 && sy <= N - 3) {
          px(x, sy + 1, "#2a3b4e");
        }
      }
    }
    for (const p of PEBBLES) drawPebble(p, f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_pebbles_cluster_16bit;
},
function(){
const blacksmith_scroll_tongs_16bit = (() => {
  // 鍛冶職人の長い鉄やっとこ（赤熱の鉄片・脈動する熱・跳ねる火の粉）12fps・36コマ
  const N = 70;
  const K = "#201726";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, ex, ey, r, t));
      }
    }
  }
  function curve(pts, r0, r1, fn) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const ra = r0 + (r1 - r0) * ((i - 1) / (pts.length - 1));
      const rb = r0 + (r1 - r0) * (i / (pts.length - 1));
      cap(a[0], a[1], b[0], b[1], ra, rb, fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function steelShade(heat) {
    return (x, y, ex, ey, r) => {
      const lit = (-0.55 * ex - 0.7 * ey) / (r || 1);
      // Warm orange firelight bouncing onto iron near upper-left jaws
      const dHot = Math.hypot(x - 20, y - 20);
      if (dHot < 14 && (ex + ey > -0.2) && heat > 0.2) {
        if (dHot < 9) return heat > 0.55 ? "#c96e3c" : "#8f4a32";
        return "#66403e";
      }
      // Subtle forged hammer-scale texture
      const tex = ((x * 7 + y * 13) & 7) === 0 ? -0.18 : 0;
      const v = lit + tex;
      if (v > 0.55) return "#8d98b5";
      if (v > 0.15) return "#5d657f";
      if (v > -0.25) return "#3d4257";
      return "#282a3b";
    };
  }

  function drawHotIron(heat) {
    // Glowing forged red-hot iron piece gripped between curved scroll jaws at (18, 18)
    part(() => {
      const billet = [
        [12, 16], [18, 11], [26, 17], [24, 24], [17, 26], [11, 21]
      ];
      poly(billet, (x, y) => {
        const d = Math.hypot(x - 18.5, y - 18.5);
        const core = (1 - d / 8.5) + heat * 0.35;
        if (core > 0.96) return "#fffbe0";
        if (core > 0.78) return "#ffe066";
        if (core > 0.58) return "#ff962e";
        if (core > 0.38) return "#e8481c";
        if (core > 0.2) return "#a61e1a";
        return "#5e151c";
      });
      // Beveled corner specular facets
      px(17, 14, "#fffbe0"); px(18, 14, "#ffe87a");
      px(16, 18, "#ffffff"); px(17, 18, "#fff7c4"); px(18, 19, "#ffe46b");
      // Dark cooling slag speckles near back corners
      px(23, 21, "#6b181b"); px(13, 20, "#751b1e");
    }, "#421016");
  }

  function drawTongs(heat) {
    const steel = steelShade(heat);
    // Lower/back arm (upper-right rein -> crossing pivot -> left curved scroll jaw)
    part(() => {
      // Back jaw hooking around lower-left of iron piece
      curve([[31, 31], [27, 29], [20, 29], [14, 27], [11, 22], [13, 19]], 2.6, 1.5, steel);
      // Lower long forged rein extending down-right with subtle grip bow
      curve([[31, 31], [38, 40], [46, 51], [54, 59]], 2.5, 1.7, steel);
      // Forged scroll end ball finial
      oval(55.5, 59.5, 2.3, 2.3, (x, y, u, v) => (u + v < -0.2) ? "#8d98b5" : (u + v < 0.6 ? "#4c526a" : "#282a3b"));
    }, K);

    // Hot iron sits neatly nestled inside the jaws!
    drawHotIron(heat);

    // Upper/front arm (lower-left rein -> crossing pivot -> upper curved scroll jaw)
    part(() => {
      // Upper curved scroll jaw clasping top-right of iron piece
      curve([[31, 31], [29, 24], [29, 17], [24, 12], [19, 10], [16, 12]], 2.6, 1.5, steel);
      // Upper long forged rein extending right-down
      curve([[31, 31], [41, 37], [51, 45], [59, 51]], 2.5, 1.7, steel);
      // Forged scroll end ball finial
      oval(60, 52, 2.3, 2.3, (x, y, u, v) => (u + v < -0.2) ? "#8d98b5" : (u + v < 0.6 ? "#4c526a" : "#282a3b"));
      // Warm orange reflection inside front jaw inner edge
      px(26, 15, heat > 0.4 ? "#ff9f45" : "#a84e30");
      px(27, 18, heat > 0.4 ? "#f07e34" : "#8e402c");
      px(27, 21, "#824136");
    }, K);

    // Heavy round forged pivot boss rivet joining both arms at (31, 31)
    part(() => {
      oval(31, 31, 4.6, 4.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.72) return (u + v < 0) ? "#6d7896" : "#252638";
        return (u + v < -0.3) ? "#b0bdd9" : (u < 0.2 && v < 0.2 ? "#6f7996" : "#3a3e54");
      });
      // Center domed rivet stud catching slight forge glow
      oval(31, 31, 2.0, 2.0, (x, y, u, v) => (u + v < -0.2) ? "#ffd89e" : (u < 0 ? "#8e98b5" : "#40455e"));
    }, K);
  }

  function drawSparks(f) {
    // Primary snappy ember popping off the red-hot iron piece ("ぱちん")
    const sparks = [
      { s: 0, dx: -8, dy: -9, colA: "#fffbd1", colB: "#ffae36", colC: "#e84a1e" },
      { s: 18, dx: -11, dy: -5, colA: "#fff3b0", colB: "#ff992e", colC: "#d43e1c" },
      { s: 10, dx: -4, dy: -11, colA: "#ffffff", colB: "#ffd254", colC: "#f06824" }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const age = (f - sp.s + 36) % 36;
      if (age >= 13) continue;
      const u = age / 12;
      const sx = 17 + sp.dx * u;
      const sy = 15 + sp.dy * u + 4.5 * u * u;
      const c = u < 0.35 ? sp.colA : (u < 0.7 ? sp.colB : sp.colC);
      part(() => {
        if (i === 0 && age < 4) {
          // crisp tiny burst pop at launch
          rect(Math.round(sx), Math.round(sy), 2, 2, c);
          px(Math.round(sx), Math.round(sy), "#ffffff");
          if (age < 2) {
            px(Math.round(sx) - 1, Math.round(sy), "#ffcf4a");
            px(Math.round(sx) + 2, Math.round(sy), "#ffcf4a");
            px(Math.round(sx), Math.round(sy) - 1, "#ffcf4a");
            px(Math.round(sx), Math.round(sy) + 2, "#ffcf4a");
          }
        } else {
          px(sx, sy, c);
          if (u < 0.45) px(sx + 1, sy, "#ffcf4a");
        }
      }, "#4a1618");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const heat = 0.55 + 0.45 * Math.sin((f / 36) * Math.PI * 2 + 0.5);
    drawTongs(heat);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blacksmith_scroll_tongs_16bit;
},
function(){
const mon_accordion_mimic_imp_16bit = (() => {
  // アコーディオン妖精（蛇腹がびよーんと伸び縮みし陽気に弾む楽器魔物）12fps・32コマ
  const N = 72;
  const K = "#251428";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawNote(x, y, c) {
    part(() => {
      oval(x, y + 4, 2, 1.5, c);
      rect(x + 1, y - 1, 1, 5, c);
      rect(x + 2, y - 1, 2, 1, c);
      px(x + 3, y, c);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    const ph = (f / 32) * Math.PI * 2;
    // Cheerful double hop & dramatic accordion bellows stretch!
    const stretch = Math.sin(ph); // -1 compressed .. +1 wide open
    const hop = Math.round(Math.abs(Math.sin(ph)) * 5);
    const gap = Math.round(14 + stretch * 4.5); // 10px compressed .. 19px stretched wide!
    const bodyH = Math.round(22 - stretch * 2); // squash & stretch!
    const cx = 36;
    const cy = 39 - hop;
    const topY = cy - Math.floor(bodyH / 2);
    const botY = topY + bodyH;
    const lx0 = cx - Math.floor(gap / 2) - 11;
    const lx1 = cx - Math.floor(gap / 2);
    const rx0 = cx + Math.ceil(gap / 2);
    const rx1 = rx0 + 11;

    // Ground contact shadow shrinking slightly when hopping high
    const shR = 21 - hop;
    oval(cx, 60, shR, 3, "#36253c");

    // Cute hopping imp feet & legs beneath red cases
    const kick = Math.round(Math.sin(ph * 2) * 2);
    part(() => {
      // Left leg & little boot
      rect(lx0 + 4, botY - 1, 4, 5 + Math.max(0, -kick), "#4c223c");
      oval(lx0 + 5, botY + 5 + Math.max(0, -kick), 4, 2.5, (x, y, u, v) => v < -0.1 ? "#c22b44" : "#6b152a");
      // Right leg & little boot
      rect(rx0 + 4, botY - 1, 4, 5 + Math.max(0, kick), "#4c223c");
      oval(rx0 + 7, botY + 5 + Math.max(0, kick), 4, 2.5, (x, y, u, v) => v < -0.1 ? "#c22b44" : "#6b152a");
    }, K);

    // Cute waving arms & gloved hands on outer sides
    const armY = cy + Math.round(Math.cos(ph * 2) * 3);
    part(() => {
      seg(lx0 + 1, cy + 2, lx0 - 4, armY - 1, "#5c2640", 3);
      oval(lx0 - 5, armY - 2, 2.8, 2.6, (x, y, u, v) => v < -0.1 ? "#fffaf0" : "#cad0de");
      seg(rx1 - 1, cy + 2, rx1 + 4, armY - 1, "#5c2640", 3);
      oval(rx1 + 5, armY - 2, 2.8, 2.6, (x, y, u, v) => v < -0.1 ? "#fffaf0" : "#cad0de");
    }, K);

    // Accordion pleated bellows body stretching wide & squeezing tight!
    part(() => {
      const pleats = 5;
      for (let y = topY + 1; y <= botY - 1; y++) {
        // Gentle cheerful outward curve on top/bottom bellows belly
        const v = (y - cy) / (bodyH * 0.5);
        for (let x = lx1; x < rx0; x++) {
          const u = (x - lx1) / Math.max(1, rx0 - lx1);
          const wave = Math.sin(u * pleats * Math.PI * 2);
          // Alternating bright ivory pleat ridges and cool plum-grey fold valleys
          let c;
          if (Math.abs(v) > 0.85) c = wave > 0 ? "#b8b0c4" : "#40324a";
          else if (wave > 0.45) c = v < 0 ? "#fffdf7" : "#ebe6f0";
          else if (wave > -0.15) c = v < 0 ? "#dbd4e3" : "#bcb3c9";
          else if (wave > -0.65) c = "#8c829c";
          else c = "#4b3c58";
          px(x, y, c);
        }
      }
      // Cheerful open singing mouth tucked right across middle of bellows!
      const mouthW = Math.round(4 + Math.max(0, stretch) * 3);
      const mouthH = Math.round(3 + Math.max(0, stretch) * 2);
      oval(cx, cy + 4, mouthW, mouthH, (x, y, u, v) => {
        if (v < -0.45 && Math.abs(u) < 0.7) return "#fffdf5"; // happy top fang teeth rim
        if (v > 0.35 && Math.abs(u) < 0.65) return "#ff7890"; // cute pink tongue
        return "#4a1228";
      });
    }, K);

    // Little curved devilish imp horns perched atop each red casing!
    part(() => {
      poly([[lx0 + 4, topY + 1], [lx0 + 1, topY - 7], [lx0 + 9, topY + 1]], (x, y) => {
        if (y < topY - 4) return "#59384a";
        return x < lx0 + 5 ? "#fff4d4" : "#d9b98b";
      });
      poly([[rx1 - 4, topY + 1], [rx1 - 1, topY - 7], [rx1 - 9, topY + 1]], (x, y) => {
        if (y < topY - 4) return "#59384a";
        return x < rx1 - 5 ? "#fff4d4" : "#d9b98b";
      });
    }, K);

    // Clean explicit shaded left & right red casings with piano keys, pearl buttons, brass trim & expressive eyes!
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = lx0; x <= lx1; x++) {
          let c;
          if (y === topY || y === botY) c = y === topY ? "#ffd66b" : "#9c6218"; // gold edge trim
          else if (x === lx0) c = "#f2666e";
          else if (x === lx1) c = "#701327";
          else if (x < lx0 + 4) c = y < cy ? "#e6394c" : "#bd2238";
          else c = y < cy ? "#c7243a" : "#91182c";
          px(x, y, c);
        }
      }
      // Cute ivory piano keys along lower-left outer edge
      for (let k = 0; k < 4; k++) {
        const ky = topY + 8 + k * 3;
        if (ky + 2 >= botY) break;
        rect(lx0 + 1, ky, 5, 2, "#fffdf5");
        px(lx0 + 5, ky + 1, "#d8dbe6");
        if (k < 3) rect(lx0 + 1, ky + 2, 3, 1, "#2a2033");
      }
      // Brass corner studs
      px(lx0 + 1, topY + 1, "#fff2b0"); px(lx0 + 1, botY - 1, "#e8b43c");
      // Expressive BIG round eye riding on inner-top edge of left case!
      oval(lx1 - 3, topY + 6, 3.2, 3.8, "#1e1226");
      oval(lx1 - 3, topY + 6, 2.2, 2.8, "#fffef8");
      rect(lx1 - 3, topY + 5, 2, 3, "#1f1429");
      px(lx1 - 4, topY + 4, "#ffffff"); // bright sparkle catchlight
      // Rosy happy cheek
      rect(lx1 - 4, topY + 11, 3, 2, "#ff8da8");
    }, K);

    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = rx0; x <= rx1; x++) {
          let c;
          if (y === topY || y === botY) c = y === topY ? "#ffd66b" : "#9c6218";
          else if (x === rx0) c = "#f2666e";
          else if (x === rx1) c = "#701327";
          else if (x < rx0 + 6) c = y < cy ? "#e6394c" : "#bd2238";
          else c = y < cy ? "#b82036" : "#801528";
          px(x, y, c);
        }
      }
      // Neat round pearl bass buttons along right outer side
      for (let k = 0; k < 4; k++) {
        const by = topY + 8 + k * 3;
        if (by + 1 >= botY) break;
        px(rx1 - 2, by, "#fffdf5");
        px(rx1 - 3, by + 1, "#c8d0e0");
      }
      px(rx1 - 1, topY + 1, "#ffe58c"); px(rx1 - 1, botY - 1, "#c99224");
      // Expressive BIG round eye riding on inner-top edge of right case!
      oval(rx0 + 3, topY + 6, 3.2, 3.8, "#1e1226");
      oval(rx0 + 3, topY + 6, 2.2, 2.8, "#fffef8");
      rect(rx0 + 2, topY + 5, 2, 3, "#1f1429");
      px(rx0 + 2, topY + 4, "#ffffff");
      // Rosy happy cheek
      rect(rx0 + 2, topY + 11, 3, 2, "#ff8da8");
    }, K);

    // Cheerful floating golden & aqua musical notes drifting up!
    const n1 = (f % 16) / 16;
    drawNote(cx - 5 - Math.round(n1 * 3), Math.round(topY - 7 - n1 * 7), "#ffe05e");
    const n2 = ((f + 8) % 16) / 16;
    drawNote(cx + 8 + Math.round(n2 * 3), Math.round(topY - 6 - n2 * 7), "#80e8ff");

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_accordion_mimic_imp_16bit;
},
function(){
const person_bell_founder_16bit = (() => {
  // 鐘鋳物師（溶けた青銅を鐘の鋳型へ注ぐ職人）12fps・36コマ
  const N = 70;
  const K = "#241624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBaseShadow() {
    part(() => {
      oval(34, 60, 23, 3.2, "#352838");
      oval(48, 59, 10, 2.5, "#4a3846");
    }, K);
  }

  function drawBellMold(glow) {
    // Classic flared refractory clay-and-iron bell mold on right side (x=37..59, y=38..59)
    part(() => {
      const mold = [
        [43, 39], [53, 39], [55, 44], [57, 52], [59, 59],
        [37, 59], [39, 52], [41, 44]
      ];
      poly(mold, (x, y) => {
        const u = (x - 48) / 10;
        // Refractory clay tone lit warmly on left-top by molten pour
        if (y <= 42) return glow > 0.4 ? "#b8784e" : "#96644c";
        if (u < -0.3) return "#8f7568";
        if (u < 0.25) return "#755e55";
        return "#4c3d3c";
      });
      // Two dark forged iron clamping hoops encircling the mold
      for (const hy of [46, 54]) {
        const hw = hy === 46 ? 8 : 10;
        for (let x = 48 - hw; x <= 48 + hw; x++) {
          px(x, hy, x < 44 ? "#737a91" : (x < 52 ? "#4a4e61" : "#2e3140"));
          px(x, hy + 1, "#2a2b38");
        }
        // Brass hoop bolt studs
        px(48 - hw + 1, hy, "#e8b44c");
        px(48 + hw - 1, hy, "#c98b32");
      }
      // Subtle molded bell relief rib inside clay outline
      seg(43, 42, 41, 57, "#a88b7a");
      seg(53, 42, 55, 57, "#3a2e30");
      // Pouring funnel basin rim glowing intensely molten gold inside
      oval(48, 39.5, 6.2, 2.6, (x, y, u, v) => {
        if (Math.hypot(u, v) > 0.72) return v < 0 ? "#8f7264" : "#5c4640";
        const c = Math.hypot(u, v);
        if (c < 0.35) return "#fffbd4";
        return glow > 0.3 ? "#ffce48" : "#f28e2b";
      });
    }, K);
  }

  function drawArtisan(shift, glow) {
    // Grounded brown boots
    part(() => {
      rect(16, 55, 6, 5, "#4a2e26");
      rect(17, 56, 4, 2, "#6e4635");
      rect(15, 59, 8, 2, "#36201c");
      rect(25, 55, 6, 5, "#4a2e26");
      rect(26, 56, 4, 2, "#6e4635");
      rect(25, 59, 8, 2, "#36201c");
    }, K);

    // Charcoal trousers & thick saddle-brown leather artisan apron
    part(() => {
      // Back legs
      rect(17, 46, 12, 10, "#383548");
      rect(22, 47, 2, 9, "#242230");
      // Torso cream linen shirt
      poly([
        [15, 25 + shift], [30, 25 + shift], [31, 38 + shift], [14, 38 + shift]
      ], (x, y) => {
        if (x > 26 && glow > 0.25) return "#ffe1b0";
        return x < 23 ? "#f0e8d8" : "#cdc4b4";
      });
      // Thick leather blacksmith/founder apron wrapping chest & knees
      poly([
        [18, 26 + shift], [28, 26 + shift], [31, 38 + shift],
        [32, 54], [16, 54], [16, 38 + shift]
      ], (x, y) => {
        if (x >= 28 && y < 48 && glow > 0.2) return glow > 0.55 ? "#d98b45" : "#b56a36";
        if (x < 21) return "#a86438";
        if (x < 27) return "#824926";
        return "#5a311c";
      });
      // Leather shoulder straps & brass buckle
      seg(18, 25 + shift, 19, 30 + shift, "#6e3b22", 2);
      seg(27, 25 + shift, 28, 30 + shift, "#6e3b22", 2);
      rect(27, 28 + shift, 2, 2, "#f0c14c");
      // Waist belt & stitched front pocket
      rect(16, 37 + shift, 15, 2, "#4a2819");
      rect(26, 37 + shift, 2, 2, "#f0c14c");
      rect(20, 42, 7, 5, "#6b3b22");
      seg(20, 42, 26, 42, "#c27c44");
    }, K);

    // Expressive Head, rolled artisan cloth cap, warm firelit face looking down-right at pour!
    part(() => {
      // Neck
      rect(20, 22 + shift, 6, 4, "#e3a682");
      // Head sphere
      oval(23, 18 + shift, 6.2, 6.6, (x, y, u, v) => {
        if (u > 0.3 && v > -0.1) return glow > 0.4 ? "#ffd8aa" : "#f7bfa0"; // firelit cheek!
        if (u < -0.3) return "#cf8d70";
        return "#f0b494";
      });
      // Focused dark eye looking down-right toward crucible
      rect(26, 17 + shift, 2, 2, "#241624");
      px(26, 17 + shift, "#fff7df");
      // Determined little brow & nose
      seg(25, 15 + shift, 28, 16 + shift, "#5e3628");
      px(29, 19 + shift, "#d99272");
      // Curly dark brown sideburn & back hair
      oval(18, 17 + shift, 3.2, 4.2, "#4a2b24");
      px(20, 21 + shift, "#6e4234");
      // Classic rolled linen/brown founder cap tilted gently
      oval(22.5, 12.5 + shift, 6.8, 3.6, (x, y, u, v) => {
        if (v > 0.25) return "#7a5846";
        return u < 0 ? "#8a6856" : "#5e4338";
      });
      seg(16, 14 + shift, 29, 14 + shift, "#c2a288");
    }, K);

    // Extended arms + heavy dark leather gauntlets gripping the pouring crucible
    part(() => {
      // Left-back arm holding crucible base
      seg(24, 29 + shift, 32, 30 + shift, "#d9c9b4", 3);
      oval(33, 29 + shift, 3.2, 2.5, "#4f2c22");
      // Right-front arm extended pouring forward
      seg(18, 29 + shift, 29, 32 + shift, "#f2e8d8", 4);
      // Rolled shirt cuff
      rect(28, 30 + shift, 2, 4, "#c9bba6");
      // Heavy leather gauntlet glove
      oval(33, 33 + shift, 3.8, 2.6, (x, y, u, v) => u > 0.2 ? "#8f5132" : "#543022");
      // Short iron crucible tong rod
      seg(32, 32 + shift, 38, 29 + shift, "#484e63", 2);
    }, K);
  }

  function drawCrucibleAndPour(shift, f, glow) {
    // Small tilted refractory ceramic/graphite crucible brimming with glowing molten bronze
    const cx = 41, cy = 28 + shift;
    part(() => {
      const pot = [
        [cx - 6, cy - 3], [cx + 4, cy - 1], [cx + 7, cy + 2],
        [cx + 1, cy + 6], [cx - 6, cy + 4]
      ];
      poly(pot, (x, y) => {
        if (y <= cy - 1) return "#ffbd38";
        if (x > cx + 2) return "#8a5a44";
        return x < cx - 2 ? "#423a46" : "#61565c";
      });
      // Glowing molten surface pool at lip
      oval(cx + 1, cy - 1, 4.5, 2.0, "#ffe46b");
      seg(cx + 1, cy - 1, cx + 6, cy + 1, "#fffbd4");
    }, K);

    // Continuous rippling golden molten bronze stream pouring down into funnel (48, 39)
    part(() => {
      const sx0 = 46.5, sy0 = 29 + shift;
      const sx1 = 48.0, sy1 = 39.5;
      for (let y = Math.floor(sy0); y <= Math.ceil(sy1); y++) {
        const u = (y - sy0) / (sy1 - sy0);
        const mx = sx0 + (sx1 - sx0) * u + Math.sin(u * 6 - f * 0.55) * 0.45;
        const ripple = ((y - f * 2) & 3) === 0;
        const w = u < 0.25 ? 2.2 : 1.5;
        for (let x = Math.round(mx - w); x <= Math.round(mx + w); x++) {
          const dist = Math.abs(x - mx);
          if (dist <= 0.7) px(x, y, ripple ? "#ffffff" : "#fff6bd");
          else if (dist <= 1.5) px(x, y, "#ffd248");
          else px(x, y, "#f07222");
        }
      }
      // Small hot splash bead at funnel contact point
      const sp = (f % 6) < 3 ? 1 : 0;
      px(45 - sp, 37, "#ffe46b");
      px(51 + sp, 37, "#ff9e2e");
    }, "#5e2214");

    // Warm floating ember sparks drifting upward from the molten mold funnel
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 9) % 36) / 36;
      const sx = 46 + i * 1.5 + Math.sin(u * 8 + i * 2) * 3.5;
      const sy = 36 - u * 27;
      if (sy < 7) continue;
      const c = u < 0.3 ? "#fff8bd" : (u < 0.65 ? "#ffbd38" : "#f26424");
      part(() => {
        px(sx, sy, c);
        if (i % 2 === 0 && u < 0.5) px(sx + 1, sy, "#ffe57a");
      }, "#4a1b16");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const shift = Math.sin((f / 36) * Math.PI * 2) > 0.45 ? 1 : 0;
    const glow = 0.5 + 0.5 * Math.sin((f / 36) * Math.PI * 4);
    drawBaseShadow();
    drawBellMold(glow);
    drawArtisan(shift, glow);
    drawCrucibleAndPour(shift, f, glow);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_bell_founder_16bit;
},
function(){
const animal_chevrotain_mouse_deer_16bit = (() => {
  // 森の小さなマメジカ（鉛筆のように細い脚・白い斑点列・潤んだ瞳）12fps・48コマ
  const N = 68;
  const K = "#251624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // Subtle mossy ground base anchor shadow
    const stepPhase = f >= 14 && f <= 30 ? Math.sin(((f - 14) / 16) * Math.PI) : 0;
    const breath = (f % 24) >= 12 ? 1 : 0;
    const twitch = (f === 8 || f === 9 || f === 38 || f === 39) ? 1 : 0;
    const blink = (f === 32 || f === 33);
    const tailWag = (f % 24) < 6 ? 1 : 0;

    // Ground contact moss tuft strip
    part(() => {
      oval(35, 58, 22, 2.5, "#3a5932");
      seg(15, 57, 25, 57, "#6da64c");
      seg(41, 57, 52, 57, "#5e9442");
      px(17, 56, "#88c75e"); px(49, 56, "#88c75e");
    }, K);

    // FAR pencil-thin back-left leg & far front leg (darker shade behind body)
    part(() => {
      // Far front leg (standing upright)
      seg(29, 39, 28, 56, "#663020", 1);
      seg(29, 39, 29, 56, "#4d2318", 1);
      rect(27, 56, 2, 2, "#241624");
      // Far rear leg (slender deer hock angle)
      seg(44, 37, 46, 46, "#663020", 2);
      seg(46, 46, 44, 56, "#57281b", 1);
      seg(47, 46, 45, 56, "#421d15", 1);
      rect(43, 56, 2, 2, "#241624");
    }, K);

    // Short fluffy mouse-deer tail with bright white underside
    part(() => {
      oval(55, 30 - tailWag, 3.2, 4.2, (x, y, u, v) => u < 0 ? "#8a3e24" : "#fffbf0");
    }, K);

    // Plump arched reddish-brown chevrotain body + crisp rows of creamy white spots!
    part(() => {
      const cyBody = 32 + (breath ? 0 : 0);
      // Higher rounded rump on right tapering softly down to chest on left
      oval(40, cyBody, 15.5, 10.5, (x, y, u, v) => {
        if (v > 0.65 && u < 0.5) return "#f7efe0"; // creamy white belly undercoat
        if (v > 0.45 && u < 0.5) return "#d9b99a";
        if (v < -0.5) return "#e88b4f"; // warm sunlight ridge along back
        if (v < -0.1) return "#c76032";
        if (u > 0.4 && v > 0.1) return "#7a3420";
        return "#a84c28";
      });
      // Rounded chest shoulder contour blending smoothly toward neck
      oval(28, 33 + breath * 0.4, 7.5, 7.5, (x, y, u, v) => {
        if (u < -0.25 && v > 0.1) return "#fffaf0"; // bright white throat/chest bib!
        if (v > 0.5) return "#e8d5c0";
        return v < -0.2 ? "#cf6936" : "#a84c28";
      });
      // Crisp horizontal dashed/dotted rows of white chevrotain flank markings!
      const spots = [
        [33, 28], [38, 28], [43, 28], [48, 29],
        [31, 32], [36, 32], [41, 32], [46, 32], [51, 33],
        [34, 36], [39, 36], [44, 36], [49, 36]
      ];
      for (const [sx, sy] of spots) {
        rect(sx, sy, 2, 1, "#fffaf0");
        if ((sx + sy) % 3 === 0) px(sx + 2, sy, "#f0dfc4");
      }
      // Curved slender neck connecting smoothly to delicate head
      poly([
        [24, 21], [29, 25], [30, 34], [21, 32], [20, 24]
      ], (x, y) => {
        if (x < 23 && y > 24) return "#fff9ed"; // crisp white throat stripe
        return y < 26 ? "#c96434" : "#a84c28";
      });
    }, K);

    // NEAR pencil-thin hind leg (blended smoothly into hip without harsh inner cut line!)
    part(() => {
      oval(49, 36, 4.8, 6.2, (x, y, u, v) => u < -0.1 ? "#bd572e" : (u < 0.4 ? "#9c4324" : "#702f1e"));
      seg(50, 40, 52, 46, "#a64a28", 2);
      seg(52, 46, 51, 56, "#8c3d22", 1);
      px(50, 47, "#e0844c"); px(50, 51, "#e0844c");
      rect(49, 56, 3, 2, "#241624");
    }, "#5e251a");
    // Re-ink outer dark outline softly only on the right/bottom silhouette via thin body blend spots
    px(46, 32, "#a84c28"); px(45, 33, "#a84c28"); px(45, 34, "#a84c28");
    px(46, 36, "#a84c28"); px(46, 37, "#9c4324");
    rect(49, 56, 3, 2, "#241624");

    // NEAR pencil-thin front leg (gently lifts, bends & steps forward!)
    part(() => {
      const liftY = Math.round(stepPhase * 6);
      const fwdX = Math.round(stepPhase * 6);
      const kneeX = 24 - Math.round(stepPhase * 4);
      const kneeY = 47 - Math.round(stepPhase * 3);
      const hoofX = 23 - fwdX;
      const hoofY = 56 - liftY;
      // Slender shoulder-to-knee upper leg
      seg(25, 38, kneeX, kneeY, "#c76032", 1);
      seg(26, 38, kneeX + 1, kneeY, "#8c3d22", 1);
      // Pencil-thin lower shin to tiny pointed hoof
      seg(kneeX, kneeY, hoofX, hoofY, "#a84c28", 1);
      seg(kneeX + 1, kneeY, hoofX + 1, hoofY, "#6e2e1d", 1);
      rect(hoofX - 1, hoofY, 3, 2, "#241624");
    }, K);

    // Back ear (slightly darker brown behind head)
    part(() => {
      poly([
        [23, 19], [25, 11], [28, 13], [26, 20]
      ], (x, y) => x < 26 ? "#853822" : "#5e271a");
    }, K);

    // Delicate dainty head + huge luminous dewy eye + pointed nose
    part(() => {
      const hy = 22 + breath * 0.2;
      // Cranium & cheeks
      oval(20, hy, 7.2, 6.2, (x, y, u, v) => {
        if (v < -0.4) return "#e88a4e";
        if (v > 0.45) return "#fff6e8";
        return u < -0.2 ? "#cf6a36" : "#a84c28";
      });
      // Delicate tapering snout facing left
      poly([
        [15, hy - 3], [8, hy + 1], [10, hy + 4], [17, hy + 5]
      ], (x, y) => {
        if (y >= hy + 2) return "#f7e8d6";
        return x < 12 ? "#8c3e24" : "#c45f32";
      });
      // Tiny dark shiny nose tip
      rect(8, hy + 1, 2, 2, "#241624");
      px(8, hy + 1, "#6b5a6e");
      // Tiny shy smile mark
      px(10, hy + 3, "#54271e");
      // Huge adorable dewy mouse-deer eye (with quick cute blink!)
      if (blink) {
        seg(16, hy, 20, hy, "#241624");
        px(17, hy + 1, "#241624");
      } else {
        oval(18, hy - 0.5, 2.8, 3.0, "#1d1322");
        px(17, hy - 2, "#ffffff"); // primary crisp white glint
        px(19, hy, "#d4ecff");     // secondary dewy sparkle!
        px(17, hy + 1, "#5c4a6b"); // subtle soft lower iris rim
      }
      // Faint cute cream eyebrow dash
      px(18, hy - 4, "#f0cca8");
    }, K);

    // Near rounded teardrop ear (twitches cheerfully!)
    part(() => {
      const tx = twitch ? 2 : 0;
      const ty = twitch ? 2 : 0;
      poly([
        [21, 18], [22 + tx, 11 + ty], [26 + tx, 13 + ty], [24, 19]
      ], (x, y) => {
        if (x >= 22 + tx * 0.5 && x <= 24 + tx * 0.5 && y >= 13 + ty && y <= 17 + ty) return "#f2a094"; // pink inner ear
        return y < 14 ? "#d97542" : "#9c4324";
      });
    }, K);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_chevrotain_mouse_deer_16bit;
},
function(){
const food_paris_brest_ring_16bit = (() => {
  // パリブレスト（車輪型リングシュー・プラリネクリーム・アーモンド・粉砂糖）12fps・48コマ
  const N = 68;
  const K = "#2d191c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 34;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function drawChouxRing(cy, rxOut, ryOut, rxIn, ryIn, isTop, f) {
    part(() => {
      for (let y = Math.floor(cy - ryOut - 2); y <= Math.ceil(cy + ryOut + 2); y++) {
        for (let x = Math.floor(CX - rxOut - 2); x <= Math.ceil(CX + rxOut + 2); x++) {
          const dx = x - CX, dy = y - cy;
          const rOut = Math.hypot(dx / rxOut, dy / ryOut);
          const rIn = Math.hypot(dx / rxIn, dy / ryIn);
          if (rOut > 1.0 || rIn < 1.0) continue;
          const ang = Math.atan2(dy / ryOut, dx / rxOut);
          const bump = Math.sin(ang * 10) * 0.08;
          // Radial rounded cross-section position (0 inner wall .. 1 outer wall)
          const t = Math.max(0, Math.min(1, (rOut - (rxIn / rxOut)) / (1 - rxIn / rxOut)));
          const dome = Math.sin(t * Math.PI); // 1 along crest ridge
          const topLit = -0.35 * (dx / rxOut) - 0.55 * (dy / ryOut) + 0.55 * dome + bump;
          const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.025;
          const l = topLit + b;
          let c;
          if (!isTop) {
            // Lower baked base slightly deeper golden-toasted
            if (l > 0.5) c = "#de943e";
            else if (l > 0.25) c = "#b86b24";
            else if (l > 0.0) c = "#8c4a18";
            else c = "#5c2e12";
          } else {
            if (l > 0.62) c = "#f5c470";
            else if (l > 0.36) c = "#e09940";
            else if (l > 0.12) c = "#b86b26";
            else if (l > -0.1) c = "#8a481a";
            else c = "#5c2c14";
            // Delicate powdered sugar dusting speckled softly across top dome!
            const sugarZone = dome > 0.45 && (dy / ryOut < 0.72);
            const dust = (BAYER[(y & 3) * 4 + (x & 3)] / 16) + 0.15 * Math.sin(ang * 7);
            if (sugarZone && dust > 0.72) c = "#fffdf7";
            else if (sugarZone && dust > 0.58) c = "#f2ece6";
          }
          px(x, y, c);
        }
      }
      // Crisp inner choux wall thickness lip
      if (isTop) {
        for (let a = 0; a < 40; a++) {
          const ang = (a / 40) * Math.PI * 2;
          const ix = CX + Math.cos(ang) * (rxIn + 0.4);
          const iy = cy + Math.sin(ang) * (ryIn + 0.4);
          px(ix, iy, "#612f16");
        }
      }
    }, K);
  }

  function drawCreamSwirls(f) {
    // Rich wavy piped praline buttercream rosette ring sandwiched prominently between pastry halves!
    const sweep = (f / 48) * Math.PI * 2;
    const count = 14;
    // Draw back rosettes first, front rosettes last for true 3D depth!
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      list.push({ a, y: Math.sin(a) });
    }
    list.sort((p, q) => p.y - q.y);

    part(() => {
      for (const s of list) {
        const px0 = CX + Math.cos(s.a) * 19.2;
        const py0 = 33.5 + Math.sin(s.a) * 12.2;
        // Distance to moving shimmer band sweeping around the praline cream ring
        let dAng = Math.abs(s.a - (sweep - Math.PI));
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const shine = Math.max(0, 1 - dAng / 0.85);
        oval(px0, py0, 4.4, 3.8, (x, y, u, v) => {
          // Swirled scalloped piping ridge grooves
          const r = Math.hypot(u, v);
          const swirl = Math.sin(Math.atan2(v, u) * 3 + r * 3.5);
          const lit = -0.35 * u - 0.5 * v + (1 - r) * 0.45 + swirl * 0.18 + shine * 0.38;
          if (lit > 0.72) return "#fff6e0";
          if (lit > 0.46) return "#f0c284";
          if (lit > 0.2) return "#d49250";
          if (lit > -0.05) return "#a86430";
          return "#6e3b1b";
        });
      }
    }, "#422116");
  }

  function drawAlmonds() {
    // Crisp toasted sliced almonds nestled naturally around the upper golden choux crown
    const almonds = [
      { x: 18, y: 20, ang: -0.5 }, { x: 26, y: 15, ang: 0.2 },
      { x: 36, y: 14, ang: -0.15 }, { x: 47, y: 17, ang: 0.55 },
      { x: 52, y: 24, ang: 1.1 }, { x: 14, y: 27, ang: 1.2 },
      { x: 21, y: 31, ang: -0.35 }, { x: 32, y: 34, ang: 0.15 },
      { x: 44, y: 32, ang: -0.4 }, { x: 50, y: 29, ang: 0.3 }
    ];
    for (const a of almonds) {
      const ca = Math.cos(a.ang), sa = Math.sin(a.ang);
      part(() => {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const u = (dx * ca + dy * sa) / 3.4;
            const v = (-dx * sa + dy * ca) / 1.8;
            if (u * u + v * v > 1) continue;
            // Toasted dark brown border + crisp pale almond slice core
            if (u * u + v * v > 0.65) px(a.x + dx, a.y + dy, "#9c5c28");
            else if (u + v < -0.2) px(a.x + dx, a.y + dy, "#fff0cf");
            else px(a.x + dx, a.y + dy, "#e8bd80");
          }
        }
      }, "#4a2414");
    }
  }

  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 7) return;
    const r = [0, 1, 2, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? "#ffe89e" : "#ffffff";
        px(x - k, y, c); px(x + k, y, c);
        px(x, y - k, c); px(x, y + k, c);
      }
    }, "#5c341e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // Subtle bakery cast shadow under lower ring
    part(() => {
      oval(CX, 44, 24.5, 13.0, "#382124");
    }, K);

    // Bottom baked golden choux ring
    drawChouxRing(39.5, 25.0, 14.5, 10.2, 6.2, false, f);
    // Lush piped wavy praline cream filling sandwiched in between
    drawCreamSwirls(f);
    // Deep shadowed hollow center cavity showing genuine ring opening through pastry!
    oval(CX, 27.5, 8.8, 4.2, (x, y, u, v) => {
      if (v > 0.25) return "#7a4424"; // inner back wall of lower choux ring
      if (v > -0.15) return "#542a18";
      return "#331712";
    });
    // Top domed choux crown dusted softly with powdered sugar
    drawChouxRing(24.5, 24.2, 13.5, 9.8, 5.5, true, f);
    // Toasted sliced almonds crowning the top pastry ring
    drawAlmonds();
    // Delicate elegant pastry sugar & cream glints
    twinkle(f, 0, 22, 18);
    twinkle(f, 16, 46, 20);
    twinkle(f, 32, 33, 35);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_paris_brest_ring_16bit;
}
]);

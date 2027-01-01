window.pixelBatch("9161-16bit",[
function(){
const mon_dark_knight_mini_16bit = (() => {
  const S = 70;
  const K = "#1f1526";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const ARMOR = ["#1d1828", "#2d283f", "#453f5e", "#665f85", "#948db8", "#c8c3e0"].map(c32);
  const CAPE = ["#191224", "#281e38", "#3d2f52", "#594872"].map(c32);
  const BLADE = ["#343952", "#565e7f", "#808bb0", "#b1bcd8", "#e0e7f5", "#ffffff"].map(c32);
  const GOLD = ["#5a3918", "#966126", "#d49c3a", "#ffdf78"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = bx0 <= bx1 ? Math.max(0, by0) : 0; y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function sphereShade(ramp) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.25 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
      return rampPick(ramp, l * 0.9);
    };
  }

  function drawCape(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway1 = Math.round(Math.sin(ph) * 2.5);
    const sway2 = Math.round(Math.sin(ph - 0.9) * 3.0);
    const sway3 = Math.round(Math.sin(ph - 1.7) * 2.2);
    part(() => {
      const leftEdge = [
        [24, 30],
        [18 + Math.round(sway1 * 0.4), 38],
        [13 + sway1, 47],
        [9 + sway2, 55],
        [13 + sway3, 58],
        [19 + sway2, 55],
        [22 + sway3, 60],
        [30 + Math.round(sway1 * 0.5), 57],
        [37, 58],
        [41, 49],
        [40, 34]
      ];
      poly(leftEdge, (x, y) => {
        const fold = Math.sin((x - 10 + (y - 30) * 0.35 - sway1 * 0.6) * 0.65);
        const lit = 0.55 - (y - 30) * 0.012 + fold * 0.26;
        return rampPick(CAPE, lit);
      });
      // Flowing highlight crease lines
      line(21, 34, 15 + sway2, 53, CAPE[3]);
      line(27, 36, 22 + sway2, 56, CAPE[2]);
      line(34, 36, 33 + Math.round(sway1 * 0.4), 54, CAPE[0]);
      // Subtle tattered trim notch shadow
      px(13 + sway2, 56, CAPE[0]);
      px(22 + sway3, 58, CAPE[0]);
    }, KC);
  }

  function drawLegs(bob) {
    // Back/right leg
    part(() => {
      poly([[34, 48 + bob], [42, 48 + bob], [43, 59], [35, 59]], (x, y) => {
        const u = (x - 35) / 8;
        return rampPick(ARMOR, 0.58 - u * 0.38 - (y - 48) * 0.012);
      });
      rect(34, 57, 11, 4, ARMOR[1]);
      rect(35, 57, 8, 2, ARMOR[3]);
      rect(36, 57, 4, 1, ARMOR[4]);
      line(35, 52, 42, 52, ARMOR[0]);
      px(36, 51, ARMOR[4]);
    }, KC);
    // Front/left leg
    part(() => {
      poly([[24, 48 + bob], [33, 48 + bob], [33, 60], [24, 60]], (x, y) => {
        const u = (x - 24) / 9;
        return rampPick(ARMOR, 0.72 - u * 0.42 - (y - 48) * 0.01);
      });
      // Knee cop
      ell(28, 52 + bob, 4, 2.5, sphereShade(ARMOR));
      // Sabaton boot
      poly([[21, 58], [32, 57], [34, 62], [20, 62]], (x, y) => {
        return y < 60 ? (x < 27 ? ARMOR[4] : ARMOR[2]) : ARMOR[0];
      });
      rect(22, 59, 4, 1, ARMOR[5]);
      px(25, 51 + bob, GOLD[2]);
    }, KC);
  }

  function drawTorso(bob) {
    // Waist tassets / armored skirt
    part(() => {
      poly([[22, 43 + bob], [44, 43 + bob], [46, 51 + bob], [20, 51 + bob]], (x, y) => {
        const seg = (x % 6 === 0) ? -0.25 : 0;
        const lit = 0.58 - (x - 22) * 0.015 + seg - (y - 44) * 0.015;
        return rampPick(ARMOR, lit);
      });
      // Belt with gold buckle
      rect(22, 43 + bob, 22, 3, GOLD[0]);
      rect(22, 43 + bob, 22, 1, GOLD[2]);
      rect(30, 42 + bob, 6, 5, GOLD[2]);
      rect(31, 43 + bob, 4, 3, GOLD[0]);
      px(31, 42 + bob, GOLD[3]);
      px(34, 42 + bob, GOLD[3]);
    }, KC);

    // Cuirass breastplate
    part(() => {
      poly([[22, 32 + bob], [44, 32 + bob], [43, 44 + bob], [23, 44 + bob]], (x, y) => {
        const nx = (x - 31) / 12;
        const ny = (y - 36 - bob) / 10;
        const l = 0.58 - nx * 0.35 - ny * 0.16;
        return rampPick(ARMOR, l);
      });
      // Chest center ridge and specular plates
      line(33, 33 + bob, 33, 43 + bob, ARMOR[4]);
      line(32, 33 + bob, 32, 42 + bob, ARMOR[5]);
      line(24, 35 + bob, 31, 38 + bob, ARMOR[4]);
      line(25, 36 + bob, 31, 39 + bob, ARMOR[0]);
      line(41, 35 + bob, 35, 38 + bob, ARMOR[0]);
      // Clasp gem on gorget
      ell(33, 33 + bob, 2, 1.5, c32("#d92647"));
      px(32, 32 + bob, c32("#ff8ea3"));
      // Gold trim collar
      line(24, 32 + bob, 30, 34 + bob, GOLD[2]);
      line(36, 34 + bob, 42, 32 + bob, GOLD[1]);
    }, KC);

    // Left shoulder pauldron (viewer left)
    part(() => {
      ell(20, 34 + bob, 6.5, 5.5, sphereShade(ARMOR));
      line(15, 35 + bob, 25, 35 + bob, ARMOR[0]);
      line(16, 34 + bob, 24, 34 + bob, ARMOR[4]);
      // Horned ridge spike
      poly([[15, 31 + bob], [12, 26 + bob], [19, 29 + bob]], (x, y) => y < 29 + bob ? ARMOR[4] : ARMOR[2]);
      px(17, 32 + bob, GOLD[3]);
      px(22, 33 + bob, GOLD[2]);
      // Left gauntlet fist
      ell(17, 42 + bob, 4, 4, sphereShade(ARMOR));
      rect(14, 43 + bob, 6, 1, ARMOR[0]);
      px(16, 40 + bob, ARMOR[5]);
    }, KC);
  }

  function drawHelmet(bob, f) {
    const pulse = Math.sin(f * Math.PI * 2 / 24) * 0.5 + 0.5;
    const gleam = f >= 10 && f <= 20;
    const gleamX = gleam ? (f - 10) : -1;

    part(() => {
      // Back curved helm crest plume
      poly([[29, 13 + bob], [22, 8 + bob], [17, 13 + bob], [24, 15 + bob]], (x, y) => {
        return y < 11 + bob ? c32("#a81e39") : c32("#5e1026");
      });
      line(21, 9 + bob, 27, 13 + bob, c32("#ff5270"));

      // Main great-helm dome
      poly([
        [24, 13 + bob], [32, 10 + bob], [41, 13 + bob],
        [45, 20 + bob], [44, 31 + bob], [36, 34 + bob],
        [26, 33 + bob], [21, 29 + bob], [20, 19 + bob]
      ], (x, y) => {
        const u = (x - 31) / 13;
        const v = (y - 19 - bob) / 13;
        const d = Math.min(0.99, u * u + v * v);
        const z = Math.sqrt(1 - d);
        const l = 0.16 + 0.88 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        return rampPick(ARMOR, l);
      });

      // Curved helm horns
      poly([[23, 18 + bob], [16, 12 + bob], [15, 16 + bob], [21, 22 + bob]], (x, y) => {
        return y < 16 + bob ? ARMOR[5] : ARMOR[2];
      });
      poly([[42, 17 + bob], [49, 11 + bob], [49, 16 + bob], [44, 21 + bob]], (x, y) => {
        return y < 15 + bob ? ARMOR[4] : ARMOR[1];
      });

      // Helmet crown band / ridge
      line(34, 11 + bob, 36, 20 + bob, ARMOR[5]);
      line(33, 11 + bob, 35, 20 + bob, ARMOR[4]);
      line(22, 18 + bob, 43, 18 + bob, GOLD[2]);
      line(23, 17 + bob, 42, 17 + bob, GOLD[3]);
      line(22, 19 + bob, 43, 19 + bob, GOLD[0]);

      // Deep dark visor slit recess
      poly([[26, 21 + bob], [43, 21 + bob], [43, 26 + bob], [26, 26 + bob]], c32("#0c0812"));
      // Outer crimson rim reflection
      const rim = pulse > 0.5 ? c32("#7a142c") : c32("#4d0d1c");
      rect(27, 26 + bob, 15, 1, rim);
      rect(28, 20 + bob, 14, 1, rim);

      // Fierce glowing crimson eyes
      const eyeOuter = pulse > 0.45 ? c32("#ff2a4d") : c32("#d91438");
      const eyeMid = pulse > 0.55 ? c32("#ff6b81") : c32("#ff3355");
      const eyeCore = c32("#ffe8ec");
      // Left eye (slanted sharp)
      rect(29, 22 + bob, 5, 3, eyeOuter);
      rect(30, 22 + bob, 3, 2, eyeMid);
      px(31, 23 + bob, eyeCore);
      px(29, 24 + bob, c32("#0c0812"));
      // Right eye (slanted sharp)
      rect(37, 22 + bob, 5, 3, eyeOuter);
      rect(38, 22 + bob, 3, 2, eyeMid);
      px(39, 23 + bob, eyeCore);
      px(41, 24 + bob, c32("#0c0812"));

      // Sharp horizontal crimson glare streak during peak
      if (gleam) {
        const gCol = c32("#ff9ab0");
        const gx0 = Math.max(27, 29 + gleamX);
        const gx1 = Math.min(43, gx0 + 5);
        for (let gx = gx0; gx <= gx1; gx++) {
          px(gx, 23 + bob, gx === gx0 + 2 ? eyeCore : gCol);
        }
      }

      // Faceplate breather slits / chin guard
      line(34, 27 + bob, 35, 32 + bob, ARMOR[4]);
      for (const vx of [29, 31, 38, 40]) {
        line(vx, 28 + bob, vx, 31 + bob, ARMOR[0]);
      }
      // Subtle specular glint on upper dome
      rect(26, 13 + bob, 4, 2, ARMOR[5]);
      px(25, 15 + bob, ARMOR[4]);
    }, KC);
  }

  function drawSwordAndRightArm(bob, f) {
    const ph = f * Math.PI * 2 / 48;
    const swBob = Math.round(Math.sin(ph - 0.5) * 1.2);
    const sweep = ((f + 16) % 48) * 1.6 - 12;

    // Massive dark greatsword angled heroically on viewer right
    part(() => {
      // Blade polygon (tip upper-right -> guard lower-right/center)
      const blade = [
        [45, 39 + swBob],
        [52, 37 + swBob],
        [60, 12 + swBob],
        [59, 6 + swBob],
        [54, 10 + swBob]
      ];
      poly(blade, (x, y) => {
        // Compute relative position along cross-section for bevel split
        const cx = 50.5 + (38 + swBob - y) * 0.285;
        const dx = x - cx;
        let t = dx < 0 ? 0.72 + dx * 0.04 : 0.34 - dx * 0.05;
        const along = (38 + swBob - y) / 32;
        t += along * 0.14;
        // Traveling sheen gleam
        const dist = Math.abs((x - 48) * 0.5 + (36 + swBob - y) - sweep);
        if (dist < 2.2) return BLADE[5];
        if (dist < 4.2) t += 0.28;
        return rampPick(BLADE, t);
      });
      // Dark fuller groove down center
      line(49, 36 + swBob, 57, 13 + swBob, BLADE[0]);
      line(48, 36 + swBob, 56, 13 + swBob, BLADE[4]);

      // Heavy iron crossguard
      poly([
        [40, 39 + swBob], [43, 36 + swBob], [57, 40 + swBob],
        [55, 44 + swBob], [49, 41 + swBob], [43, 42 + swBob]
      ], (x, y) => {
        return y < 40 + swBob ? ARMOR[4] : ARMOR[1];
      });
      // Crimson gem on crossguard
      rect(47, 38 + swBob, 3, 3, c32("#d92647"));
      px(48, 38 + swBob, c32("#ff99ad"));
      px(42, 38 + swBob, GOLD[3]);
      px(55, 41 + swBob, GOLD[2]);

      // Grip & pommel
      line(47, 42 + swBob, 45, 51 + swBob, c32("#3b1c2e"), 3.2);
      line(47, 44 + swBob, 46, 44 + swBob, GOLD[2], 1.5);
      line(46, 47 + swBob, 45, 47 + swBob, GOLD[2], 1.5);
      ell(44, 52 + swBob, 3, 2.5, sphereShade(GOLD));
    }, KC);

    // Right shoulder pauldron & armored gauntlet gripping hilt
    part(() => {
      ell(43, 34 + bob, 5.5, 4.5, sphereShade(ARMOR));
      line(39, 35 + bob, 47, 35 + bob, ARMOR[0]);
      line(40, 34 + bob, 46, 34 + bob, ARMOR[4]);
      px(45, 32 + bob, GOLD[2]);
      // Forearm & fist gripping sword handle
      ell(46, 44 + swBob, 4.5, 3.8, sphereShade(ARMOR));
      line(43, 44 + swBob, 49, 44 + swBob, ARMOR[0]);
      px(44, 42 + swBob, ARMOR[5]);
      px(46, 43 + swBob, ARMOR[5]);
    }, KC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.1);
    main.fill(0);
    drawCape(f);
    drawLegs(bob);
    drawTorso(bob);
    drawSwordAndRightArm(bob, f);
    drawHelmet(bob, f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_dark_knight_mini_16bit;
},
function(){
const mon_cactus_monster_16bit = (() => {
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GREEN = ["#1b4d32", "#28733d", "#45a64a", "#7ad654", "#b8f274"].map(c32);
  const FLOWER = ["#7a1632", "#b81f3d", "#eb4055", "#ff7a82", "#ffc7c2"].map(c32);
  const GOLD = ["#b86416", "#f0a629", "#ffe566"].map(c32);
  const SPINE = c32("#fff5d1");
  const SPINE_SH = c32("#d9c28a");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.72 * ey) / (w || 1);
        const col = typeof fn === "function" ? fn(x, y, l, t) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function ribShade(x, y, u, v) {
    const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
    // Sculpted vertical cactus ribs
    const rib = Math.cos(u * Math.PI * 3.1);
    const l = 0.22 + 0.65 * Math.max(0, -0.35 * u - 0.35 * v + 0.72 * z) + rib * 0.22;
    return rampPick(GREEN, l);
  }

  function drawSpinePair(x, y, dx, dy) {
    px(x, y, SPINE_SH);
    px(x + dx, y + dy, SPINE);
  }

  function drawArm(side, lift, hopY, sq) {
    const ax0 = 34 + side * 12;
    const ay0 = 40 + hopY;
    const ex = ax0 + side * 9;
    const ey = ay0 - 2 + Math.round(lift * 2.5);
    const tx = ex + side * (side < 0 ? 0.5 : 1);
    const ty = ey - 11 + Math.round(lift * 4) + sq;
    part(() => {
      cap(ax0, ay0, ex, ey, 4.4, 4.0, (x, y, l) => rampPick(GREEN, 0.52 + l * 0.42 - side * 0.1));
      cap(ex, ey, tx, ty, 4.2, 4.4, (x, y, l) => {
        const ridge = Math.cos((x - tx) * 1.1) * 0.15;
        return rampPick(GREEN, 0.56 + l * 0.38 + ridge - side * 0.08);
      });
      // Cute tiny arm spines
      drawSpinePair(tx + side * 4, ty - 2, side, -1);
      drawSpinePair(tx + side * 4, ty + 3, side, 0);
      drawSpinePair(ex + side * 2, ey + 4, side, 1);
    }, KC);
  }

  function drawFlower(cx, cy, tilt) {
    part(() => {
      const petals = [
        [-6, -2, 4.2, 3.2],
        [6, -2, 4.2, 3.2],
        [-3.5, -5.5, 3.6, 3.8],
        [3.5, -5.5, 3.6, 3.8],
        [0, -7, 3.5, 3.8],
        [0, -1, 4.5, 3.0]
      ];
      for (const [ox, oy, rx, ry] of petals) {
        ell(cx + ox + tilt * 0.7, cy + oy, rx, ry, (x, y, u, v) => {
          const d = u * u + v * v;
          const lit = 0.72 - d * 0.3 - u * 0.18 - v * 0.28 + (oy < -4 ? 0.12 : -0.1);
          return rampPick(FLOWER, lit);
        });
      }
      // Small bright leaf sepals
      ell(cx - 5, cy + 1, 3.2, 1.8, GREEN[2]);
      ell(cx + 5, cy + 1, 3.2, 1.8, GREEN[1]);
      // Golden center stamens
      ell(cx + tilt * 0.5, cy - 3.5, 3.2, 2.2, (x, y, u, v) => {
        return v < -0.1 ? GOLD[2] : (u > 0.2 ? GOLD[0] : GOLD[1]);
      });
      px(cx - 1 + tilt * 0.5, cy - 4, c32("#fffbe0"));
    }, KC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f % 24;
    // Bouncy hop profile across 24 frames
    let hopY = 0, sq = 0;
    if (t < 4) {
      hopY = 2; sq = 2;
    } else if (t < 15) {
      const u = (t - 4) / 11;
      const arc = Math.sin(u * Math.PI);
      hopY = Math.round(1 - arc * 9);
      sq = arc > 0.45 ? -1 : 0;
    } else if (t < 19) {
      hopY = 2; sq = 2;
    } else {
      hopY = 0; sq = 0;
    }

    const leftLift = Math.sin(f * Math.PI * 2 / 24);
    const rightLift = -leftLift;
    const blink = f === 34 || f === 35;

    main.fill(0);

    // Cute stubby hopping feet
    const lfY = hopY < -2 ? hopY + 55 : 57;
    const rfY = hopY < -2 ? hopY + 57 : 57;
    const footSpread = sq > 0 ? 1 : 0;
    part(() => {
      cap(27 - footSpread, 51 + hopY, 24 - footSpread, lfY, 3.6, 3.2, (x, y, l) => rampPick(GREEN, 0.42 + l * 0.42));
      px(22 - footSpread, lfY + 1, GREEN[3]);
      px(25 - footSpread, lfY + 2, GREEN[2]);
    }, KC);
    part(() => {
      cap(41 + footSpread, 51 + hopY, 44 + footSpread, rfY, 3.6, 3.2, (x, y, l) => rampPick(GREEN, 0.35 + l * 0.38));
      px(45 + footSpread, rfY + 1, GREEN[2]);
      px(42 + footSpread, rfY + 2, GREEN[1]);
    }, KC);

    // Left & right arms pumping asynchronously
    drawArm(-1, leftLift, hopY, sq);
    drawArm(1, rightLift, hopY, sq);

    // Plump ribbed cactus barrel body
    const rx = 14 + sq;
    const ry = 17 - Math.round(sq * 0.7);
    const cy = 38 + hopY + Math.round(sq * 0.7);
    part(() => {
      ell(34, cy, rx, ry, ribShade);

      // Subtle vertical seam grooves on body ribs for crisp 16bit read
      for (const ru of [-0.55, 0, 0.55]) {
        const vx = Math.round(34 + ru * rx);
        for (let y = cy - ry + 3; y <= cy + ry - 3; y++) {
          const nv = (y - cy) / ry;
          const x = Math.round(34 + ru * rx * Math.sqrt(Math.max(0.25, 1 - nv * nv * 0.65)));
          if (ru !== 0 && (y % 4 === 0)) px(x, y, GREEN[0]);
          if (ru === 0 && y < cy - 5) px(vx - 1, y, GREEN[4]);
        }
      }

      // Crisp cream spine needles around silhouette sides
      drawSpinePair(34 - rx - 1, cy - 7, -1, -1);
      drawSpinePair(34 - rx - 1, cy + 2, -1, 0);
      drawSpinePair(34 + rx + 1, cy - 6, 1, -1);
      drawSpinePair(34 + rx + 1, cy + 3, 1, 0);
      // Tiny surface spine dots on ridges
      px(26, cy - 9, SPINE_SH); px(26, cy + 6, SPINE_SH);
      px(42, cy - 8, SPINE_SH); px(42, cy + 6, SPINE_SH);

      // Cute rosy cheek blushes
      ell(25.5, cy + 1, 2.5, 1.5, c32("#ff7d8e"));
      ell(42.5, cy + 1, 2.5, 1.5, c32("#ff7d8e"));

      // Expressive cute eyes
      const eyeY = cy - 4;
      if (blink) {
        rect(26, eyeY + 2, 5, 1, KC);
        rect(37, eyeY + 2, 5, 1, KC);
      } else {
        ell(28.5, eyeY + 1, 2.6, 3.2, KC);
        ell(39.5, eyeY + 1, 2.6, 3.2, KC);
        rect(27, eyeY - 1, 2, 2, c32("#ffffff"));
        px(30, eyeY + 2, c32("#d9f2ff"));
        rect(38, eyeY - 1, 2, 2, c32("#ffffff"));
        px(41, eyeY + 2, c32("#d9f2ff"));
      }

      // Sweet little smile
      px(32, eyeY + 5, KC);
      rect(33, eyeY + 6, 2, 1, KC);
      px(35, eyeY + 5, KC);
    }, KC);

    // Vibrant red desert flower crown bobbing with inertia
    const tilt = Math.round(leftLift * 1.4);
    drawFlower(34, cy - ry + 1, tilt);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_cactus_monster_16bit;
},
function(){
const mon_lightning_wisp_16bit = (() => {
  const S = 68;
  const K = "#1c203b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GOLD = ["#9e440e", "#e68612", "#ffc824", "#fff06b", "#ffffe8"].map(c32);
  const ARC_C = ["#16439e", "#248ef5", "#6be6ff", "#ffffff"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function bolt(pts, outer, mid, core) {
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], outer, 2.0);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], mid, 1.2);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], core, 1);
      }
    }, KC);
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function diamond(x, y, r, col, edge = KC) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, i === 0 ? ARC_C[3] : col);
        px(x, y + i, i === 0 ? ARC_C[3] : col);
      }
      px(x, y, ARC_C[3]);
    }, edge);
  }

  function makeArcPoints(cx, cy, rBase, a0, a1, segs, phase, amp) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const ang = a0 + (a1 - a0) * u;
      const jig = (i === 0 || i === segs) ? 0 : Math.sin(u * 13.7 + phase) * amp;
      const rr = rBase + jig;
      pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
    }
    return pts;
  }

  function drawSpikeFlame(cx, cy, ang, len, baseW, fShift) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const nx = -dy, ny = dx;
    for (let k = 0; k <= len; k++) {
      const u = k / len;
      const sway = Math.sin(u * 4.2 + fShift) * 1.4 * u;
      const px0 = cx + dx * k + nx * sway;
      const py0 = cy + dy * k + ny * sway;
      const w = (1 - u) * baseW;
      for (let s = -w; s <= w; s += 0.8) {
        const col = u < 0.35 ? GOLD[2] : u < 0.7 ? GOLD[1] : GOLD[0];
        px(px0 + nx * s, py0 + ny * s, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const cx = 34 + Math.round(Math.sin(ph) * 1.6);
    const cy = 34 + Math.round(Math.sin(ph * 2) * 2.2);
    const pulse = Math.sin(f * Math.PI * 2 / 12) * 0.5 + 0.5;
    const step = Math.floor(f / 2);

    main.fill(0);

    // Back orbiting blue electric arc
    const backA0 = ph + 2.3;
    const backPts = makeArcPoints(cx, cy, 18.2, backA0, backA0 + 2.1, 6, step * 2.3, 3.0);
    bolt(backPts, ARC_C[0], ARC_C[1], ARC_C[2]);

    // Tapered glowing elemental plasma wisps & bright radiant core orb
    part(() => {
      // Sharp tapered corona flame spikes (no round bear-ears!)
      const spikeAngles = [-1.57, -0.5, 0.55, 2.55, 3.6, 1.57];
      for (let i = 0; i < spikeAngles.length; i++) {
        const ang = spikeAngles[i] + Math.sin(ph + i) * 0.12;
        const len = i === 0 ? 18 : i === 5 ? 16 : 15;
        drawSpikeFlame(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4, ang, len, i === 0 ? 4.2 : 3.2, ph * 2 + i * 1.3);
      }

      // Main radiant yellow-white sphere spirit
      ell(cx, cy, 12.2, 12.2, (x, y, u, v) => {
        const d = Math.sqrt(u * u + v * v);
        const lit = 1.06 - d * 0.94 + pulse * 0.1 - (u * 0.08 + v * 0.1);
        if (lit > 0.85) return GOLD[4];
        if (lit > 0.62) return GOLD[3];
        if (lit > 0.36) return GOLD[2];
        if (lit > 0.16) return GOLD[1];
        return GOLD[0];
      });

      // Spirited dark-indigo eyes with electric cyan sparks
      const eyeY = cy - 1;
      const blink = f === 28 || f === 29;
      if (blink) {
        rect(cx - 7, eyeY + 1, 4, 2, c32("#231c3d"));
        rect(cx + 3, eyeY + 1, 4, 2, c32("#231c3d"));
      } else {
        rect(cx - 7, eyeY - 1, 4, 4, c32("#231c3d"));
        rect(cx + 3, eyeY - 1, 4, 4, c32("#231c3d"));
        px(cx - 7, eyeY - 2, c32("#231c3d"));
        px(cx + 6, eyeY - 2, c32("#231c3d"));
        rect(cx - 6, eyeY, 2, 2, ARC_C[2]);
        px(cx - 6, eyeY, ARC_C[3]);
        rect(cx + 4, eyeY, 2, 2, ARC_C[2]);
        px(cx + 4, eyeY, ARC_C[3]);
      }
      // Small crackling electric smirk
      px(cx - 3, cy + 5, c32("#4d281c"));
      px(cx - 2, cy + 6, c32("#4d281c"));
      px(cx - 1, cy + 5, c32("#4d281c"));
      px(cx, cy + 6, c32("#4d281c"));
      px(cx + 1, cy + 5, c32("#4d281c"));
      px(cx + 2, cy + 6, c32("#4d281c"));
      px(cx + 3, cy + 5, c32("#4d281c"));
    }, KC);

    // Crisp front crackling lightning arcs
    const frontA0 = ph - 0.55;
    const frontPts1 = makeArcPoints(cx, cy, 17.5, frontA0, frontA0 + 1.8, 5, step * 3.1 + 1.1, 3.2);
    bolt(frontPts1, ARC_C[0], ARC_C[2], ARC_C[3]);

    const frontA1 = -ph + 1.2;
    const frontPts2 = makeArcPoints(cx, cy, 16.5, frontA1, frontA1 + 1.5, 5, step * 2.7 + 4.0, 2.9);
    bolt(frontPts2, ARC_C[0], ARC_C[2], ARC_C[3]);

    // Periodic snapping fork bolts bursting outward (well inside bounds!)
    const burst = f % 12;
    if (burst < 5) {
      const bAng = (Math.floor(f / 12) * 1.57) + 0.65;
      const sx = cx + Math.cos(bAng) * 13;
      const sy = cy + Math.sin(bAng) * 13;
      const mx = cx + Math.cos(bAng + 0.25) * 17;
      const my = cy + Math.sin(bAng + 0.25) * 17;
      const ex = cx + Math.cos(bAng - 0.1) * 20.5;
      const ey = cy + Math.sin(bAng - 0.1) * 20.5;
      bolt([[sx, sy], [mx, my], [ex, ey]], ARC_C[0], ARC_C[1], ARC_C[3]);
    }

    // Orbiting tiny lightning diamond sparks
    for (let i = 0; i < 3; i++) {
      const sa = ph * 2 + i * 2.1;
      const sr = 20 + (i % 2) * 1;
      const r = ((f + i * 7) % 16) < 6 ? 2 : 1;
      diamond(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr, r, i % 2 ? ARC_C[2] : GOLD[3]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_lightning_wisp_16bit;
},
function(){
const mon_pumpkin_knight_16bit = (() => {
  const S = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const PUMP = ["#7a2612", "#bd4419", "#eb7521", "#ffa834", "#ffd966"].map(c32);
  const STEM = ["#243d25", "#3f6632", "#6c9942"].map(c32);
  const IRON = ["#363b4d", "#555e75", "#7f8aa3", "#b4bfd4"].map(c32);
  const RUST = ["#6e2e19", "#a34a24", "#d17336"].map(c32);
  const WOOD = ["#3d2318", "#6e4028", "#9e633a"].map(c32);
  const FIRE = ["#ff6e1a", "#ffb829", "#ffea66", "#fffbe0"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function armorCol(x, y, lit) {
    const h = ((x * 73 + y * 151) ^ (x * 13)) & 15;
    if (h < 4) return rampPick(RUST, lit * 0.9);
    return rampPick(IRON, lit);
  }

  function drawCape(bob, f) {
    const sway = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.8);
    part(() => {
      poly([[22, 39 + bob], [40, 39 + bob], [38, 57], [15 + sway, 58], [13 + sway, 50]], (x, y) => {
        return x < 24 ? c32("#8f2424") : c32("#5c161e");
      });
      line(21, 41 + bob, 16 + sway, 55, c32("#c23d30"));
    }, KC);
  }

  function drawLegs(bob) {
    // Right leg
    part(() => {
      rect(33, 52 + bob, 7, 8, (x, y) => 0);
      poly([[33, 52 + bob], [40, 52 + bob], [40, 59], [33, 59]], (x, y) => armorCol(x, y, 0.52 - (x - 33) * 0.05));
      poly([[32, 58], [42, 58], [43, 62], [32, 62]], (x, y) => armorCol(x, y, y < 60 ? 0.65 : 0.2));
    }, KC);
    // Left leg
    part(() => {
      poly([[22, 52 + bob], [29, 52 + bob], [29, 60], [22, 60]], (x, y) => armorCol(x, y, 0.68 - (x - 22) * 0.05));
      poly([[20, 58], [30, 58], [31, 62], [19, 62]], (x, y) => armorCol(x, y, y < 60 ? 0.78 : 0.25));
      px(23, 54 + bob, RUST[2]);
    }, KC);
  }

  function drawBody(bob) {
    // Tattered orange-brown belt skirt
    part(() => {
      poly([[20, 47 + bob], [42, 47 + bob], [44, 54 + bob], [18, 54 + bob]], (x, y) => {
        return ((x + y) % 5 === 0) ? c32("#5c2a1b") : c32("#8f3f24");
      });
      rect(21, 46 + bob, 20, 3, c32("#3d2219"));
      rect(29, 46 + bob, 4, 3, c32("#d9a23b"));
      px(30, 47 + bob, c32("#3d2219"));
    }, KC);

    // Rusted iron breastplate
    part(() => {
      poly([[20, 37 + bob], [42, 37 + bob], [41, 47 + bob], [21, 47 + bob]], (x, y) => {
        const l = 0.68 - (x - 20) * 0.025 - (y - 37 - bob) * 0.02;
        return armorCol(x, y, l);
      });
      line(31, 38 + bob, 31, 46 + bob, IRON[3]);
      line(23, 40 + bob, 39, 40 + bob, IRON[0]);
      // Little rust patch highlight
      rect(24, 42 + bob, 4, 2, RUST[1]);
      px(25, 42 + bob, RUST[2]);
      rect(35, 39 + bob, 3, 2, RUST[0]);
      // Rivets
      px(23, 38 + bob, IRON[3]);
      px(39, 38 + bob, IRON[3]);
    }, KC);

    // Left pauldron & hand
    part(() => {
      ell(18, 39 + bob, 5, 4.5, (x, y, u, v) => armorCol(x, y, 0.72 - u * 0.35 - v * 0.25));
      px(16, 37 + bob, IRON[3]);
      ell(17, 46 + bob, 3.2, 3.2, (x, y, u, v) => armorCol(x, y, 0.62 - u * 0.3));
    }, KC);
  }

  function drawSpear(bob, f) {
    const ph = f * Math.PI * 2 / 48;
    const thrust = Math.round(Math.sin(ph) * 2.2);
    const sx = 46 + Math.round(thrust * 0.4);
    const sy = thrust;
    const wave = Math.round(Math.sin(ph * 2) * 1.6);

    part(() => {
      // Pennant flag fluttering near spearhead
      poly([
        [sx + 4, 22 + sy],
        [sx + 15, 24 + sy + wave],
        [sx + 11, 28 + sy + wave],
        [sx + 15, 32 + sy + wave],
        [sx + 3, 30 + sy]
      ], (x, y) => {
        return y < 27 + sy ? c32("#eb5e28") : c32("#a82c20");
      });
      line(sx + 5, 25 + sy, sx + 12, 26 + sy + wave, c32("#ffb347"));

      // Wooden shaft
      line(sx - 5, 61 + sy, sx + 5, 19 + sy, WOOD[1], 2.2);
      line(sx - 6, 61 + sy, sx + 4, 19 + sy, WOOD[2], 1);
      // Grip wrap
      rect(sx - 2, 43 + sy, 4, 4, c32("#3b2024"));

      // Iron spear collar & diamond head
      rect(sx + 3, 18 + sy, 4, 3, IRON[1]);
      poly([
        [sx + 5, 7 + sy],
        [sx + 9, 16 + sy],
        [sx + 5, 19 + sy],
        [sx + 1, 16 + sy]
      ], (x, y) => {
        return x < sx + 5 ? IRON[3] : (y > 15 + sy ? RUST[1] : IRON[1]);
      });
      px(sx + 4, 10 + sy, c32("#ffffff"));
      // Butt cap
      px(sx - 5, 61 + sy, IRON[2]);
    }, KC);

    // Right pauldron & iron hand gripping spear
    part(() => {
      ell(41, 39 + bob, 4.8, 4.2, (x, y, u, v) => armorCol(x, y, 0.58 - u * 0.35 - v * 0.25));
      ell(sx - 1, 45 + sy, 3.6, 3.3, (x, y, u, v) => armorCol(x, y, 0.7 - u * 0.3 - v * 0.25));
      px(sx - 2, 43 + sy, IRON[3]);
    }, KC);
  }

  function drawPumpkinHead(bob, f) {
    const flick = [0, 1, 2, 1, 0, 2, 3, 2, 1, 0, 1, 3, 2, 1, 0, 2][Math.floor(f / 3) % 16];
    const glow = flick >= 2 ? FIRE[3] : FIRE[2];
    const mid = flick >= 2 ? FIRE[2] : FIRE[1];
    const baseF = flick >= 1 ? FIRE[1] : FIRE[0];

    part(() => {
      // Curved dark-green stem & vine curl
      poly([[29, 16 + bob], [28, 9 + bob], [34, 7 + bob], [36, 10 + bob], [33, 15 + bob]], (x, y) => {
        return x < 32 ? STEM[2] : (y > 12 + bob ? STEM[0] : STEM[1]);
      });
      line(34, 12 + bob, 40, 11 + bob, STEM[1]);
      px(41, 13 + bob, STEM[2]);

      // Plump ribbed pumpkin head
      ell(31, 26 + bob, 14.5, 11.5, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        // Distinct pumpkin vertical ribs
        const rib = Math.cos(u * Math.PI * 3.0);
        const lit = 0.22 + 0.62 * Math.max(0, -0.35 * u - 0.48 * v + 0.7 * z) + rib * 0.24 + (flick * 0.03);
        return rampPick(PUMP, lit);
      });

      // Carved dark-rimmed rib groove hints at top/bottom
      for (const rx of [23, 31, 39]) {
        px(rx, 16 + bob, PUMP[0]);
        px(rx, 36 + bob, PUMP[0]);
      }

      // Carved triangular left eye
      poly([[22, 26 + bob], [26, 20 + bob], [29, 26 + bob]], baseF);
      poly([[23, 25 + bob], [26, 21 + bob], [28, 25 + bob]], mid);
      rect(25, 23 + bob - (flick >= 2 ? 1 : 0), 2, 2, glow);

      // Carved triangular right eye
      poly([[33, 26 + bob], [36, 20 + bob], [40, 26 + bob]], baseF);
      poly([[34, 25 + bob], [36, 21 + bob], [39, 25 + bob]], mid);
      rect(35, 23 + bob - (flick >= 2 ? 1 : 0), 2, 2, glow);

      // Tiny carved nose triangle
      poly([[30, 28 + bob], [31, 26 + bob], [32, 28 + bob]], mid);

      // Jagged glowing jack-o'-lantern grin
      poly([
        [22, 29 + bob], [25, 31 + bob], [28, 30 + bob], [31, 32 + bob],
        [34, 30 + bob], [37, 31 + bob], [40, 29 + bob],
        [38, 34 + bob], [34, 34 + bob], [31, 35 + bob], [28, 34 + bob], [24, 34 + bob]
      ], baseF);
      rect(26, 31 + bob, 10, 2, mid);
      rect(29, 32 + bob, 4, 2, glow);
      // Dark pumpkin teeth silhouettes
      px(26, 30 + bob, PUMP[0]);
      px(35, 30 + bob, PUMP[0]);
      px(31, 34 + bob, PUMP[0]);
    }, KC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.1);
    main.fill(0);
    drawCape(bob, f);
    drawLegs(bob);
    drawBody(bob);
    drawSpear(bob, f);
    drawPumpkinHead(bob, f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_pumpkin_knight_16bit;
},
function(){
const equip_silver_sword_16bit = (() => {
  const S = 70;
  const K = "#201a30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const SILVER = ["#3b4a69", "#5c7096", "#8ea4c9", "#c2d6f0", "#ebf3ff", "#ffffff"].map(c32);
  const GUARD = ["#334160", "#55688f", "#849bc4", "#b8cde8", "#edf5ff"].map(c32);
  const GEM = ["#122e73", "#1d5ccc", "#4aa6ff", "#9ce0ff", "#ffffff"].map(c32);
  const GRIP = ["#1d223f", "#2f3b69", "#495d96", "#7a93cc"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
    if (r >= 3) {
      post.push([x - 1, y - 1, col], [x + 1, y - 1, col], [x - 1, y + 1, col], [x + 1, y + 1, col]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = f * 2.2 - 14;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.1);
    main.fill(0);
    post.length = 0;

    // Blade pointing upper-right from (26,44) to (61,9)
    part(() => {
      const pts = [
        [22, 41 + bob],
        [49, 13 + bob],
        [61, 8 + bob],
        [56, 20 + bob],
        [28, 47 + bob]
      ];
      poly(pts, (x, y) => {
        // Signed coordinate along blade axis (u) and perpendicular (v)
        const dx = x - 25;
        const dy = y - (44 + bob);
        const u = (dx - dy) * 0.7071; // 0 near guard -> ~50 near tip
        const v = (dx + dy) * 0.7071; // negative upper-left bright side, positive lower-right shade
        let lit = v < 0 ? 0.78 - Math.abs(v) * 0.02 + u * 0.004 : 0.36 - v * 0.03 + u * 0.003;
        if (Math.abs(v) < 1.1) lit = v < 0 ? 0.92 : 0.14;
        // Razor edge bright highlights
        if (v < -3.2) lit = 0.95;
        if (v > 3.2) lit = 0.25;
        // Sweeping diagonal white gleam
        const gleamDist = Math.abs(u - sweep);
        if (gleamDist < 2.2) return SILVER[5];
        if (gleamDist < 4.5) lit = Math.max(lit, 0.85);
        return rampPick(SILVER, lit);
      });

      // Crisp fuller line near guard
      line(27, 42 + bob, 47, 22 + bob, SILVER[0]);
      line(26, 41 + bob, 46, 21 + bob, SILVER[4]);
    }, KC);

    // Handle grip (lower-left) & faceted pommel
    part(() => {
      line(12, 57 + bob, 23, 46 + bob, GRIP[1], 4.2);
      // Leather diagonal wraps
      for (let i = 0; i < 4; i++) {
        const gx = 13 + i * 2.5;
        const gy = 56 + bob - i * 2.5;
        line(gx - 1.5, gy - 1.5, gx + 1.5, gy + 1.5, i % 2 ? GRIP[3] : GRIP[0], 1);
      }
      // Faceted silver pommel
      poly([
        [7, 57 + bob], [12, 53 + bob], [16, 57 + bob],
        [12, 62 + bob], [7, 59 + bob]
      ], (x, y) => {
        const nx = (x - 11) / 4.5, ny = (y - (57 + bob)) / 4.5;
        return rampPick(GUARD, 0.65 - nx * 0.35 - ny * 0.35);
      });
      // Pommel mini sapphire
      ell(11.5, 57.5 + bob, 1.8, 1.8, (x, y, u, v) => v < 0 ? GEM[3] : GEM[1]);
    }, KC);

    // Winged flared silver crossguard cradling royal blue gem
    part(() => {
      const guard = [
        [12, 33 + bob],
        [19, 32 + bob],
        [24, 38 + bob],
        [29, 43 + bob],
        [36, 48 + bob],
        [36, 56 + bob],
        [30, 52 + bob],
        [23, 47 + bob],
        [16, 40 + bob]
      ];
      poly(guard, (x, y) => {
        const nx = (x - 24) / 12;
        const ny = (y - (44 + bob)) / 12;
        return rampPick(GUARD, 0.65 - nx * 0.35 - ny * 0.35);
      });
      // Crisp guard wing tips highlights
      line(14, 34 + bob, 22, 39 + bob, GUARD[4]);
      line(27, 45 + bob, 34, 50 + bob, GUARD[3]);
      line(16, 39 + bob, 33, 53 + bob, GUARD[0]);

      // Socket bezel & faceted sapphire jewel
      ell(24.5, 43.5 + bob, 4.4, 4.4, (x, y, u, v) => (u + v < 0) ? GUARD[4] : GUARD[0]);
      poly([
        [24.5, 39.5 + bob],
        [28.5, 43.5 + bob],
        [24.5, 47.5 + bob],
        [20.5, 43.5 + bob]
      ], (x, y) => {
        const dx = x - 24.5, dy = y - (43.5 + bob);
        if (dx < 0 && dy < 0) return GEM[3];
        if (dx <= 0 && dy >= 0) return GEM[2];
        if (dx > 0 && dy < 0) return GEM[1];
        return GEM[0];
      });
      // Pulse core highlight on sapphire
      const gemPulse = (f >= 6 && f <= 16) || (f >= 30 && f <= 38);
      px(23, 42 + bob, GEM[4]);
      if (gemPulse) {
        px(24, 42 + bob, GEM[4]);
        px(23, 43 + bob, GEM[4]);
      }
    }, KC);

    // Animated crisp sparkles
    const gt = (f + 4) % 48;
    if (gt < 10) star(24, 42 + bob, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][gt], GEM[3]);
    const tt = (f + 22) % 48;
    if (tt < 10) star(58, 11 + bob, [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][tt], c32("#bde8ff"));
    const mt = (f + 36) % 48;
    if (mt < 8) star(38, 25 + bob, [0, 1, 2, 3, 2, 1, 0, 0][mt], c32("#ffffff"));

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_sword_16bit;
},
function(){
const equip_flame_wand_16bit = (() => {
  const S = 70;
  const K = "#29141d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const WOOD = ["#3d1c14", "#6e3320", "#a6502d", "#d47944"].map(c32);
  const GOLD = ["#6b3812", "#ab661d", "#e6a82e", "#ffe26a", "#fff7bd"].map(c32);
  const RUBY = ["#4a081d", "#8c1028", "#cc2438", "#f74d56", "#ff9e9e", "#ffffff"].map(c32);
  const FLAME = ["#a81818", "#e8421a", "#ff8c1a", "#ffd93b", "#fffbd1"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.65 * ex - 0.72 * ey) / (w || 1);
        const col = typeof fn === "function" ? fn(x, y, l, t) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function drawFlamePlume(cx, cy, f, height, swayAmp, phase) {
    const ph = f * Math.PI * 2 / 24 + phase;
    part(() => {
      for (let k = 0; k < height; k++) {
        const u = k / (height - 1);
        const w = (1 - u * 0.88) * (height * 0.42) * (0.85 + 0.15 * Math.sin(u * Math.PI * 1.4));
        const sx = cx + Math.sin(ph - u * 3.0) * swayAmp * u;
        const sy = cy - k;
        ell(sx, sy, w, 1.8, (x, y, eu) => {
          const core = 1 - Math.abs(eu) * 0.85 - u * 0.56;
          if (core > 0.6) return FLAME[4];
          if (core > 0.4) return FLAME[3];
          if (core > 0.2) return FLAME[2];
          if (core > 0.04) return FLAME[1];
          return FLAME[0];
        });
      }
    }, c32("#451018"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const pulse = Math.sin(f * Math.PI * 2 / 16) * 0.5 + 0.5;
    main.fill(0);

    // Rich animated crimson-amber flame crown rising above ruby orb
    const fh = 13 + Math.round(Math.sin(ph * 2) * 1.8);
    drawFlamePlume(44, 24, f, fh, 2.8, 0.0);
    drawFlamePlume(38, 27, f, 9 + (f % 6 < 3 ? 1 : 0), 1.9, 1.8);
    drawFlamePlume(50, 27, f, 9 + ((f + 3) % 6 < 3 ? 1 : 0), 2.1, 3.4);

    // Golden feathered wing ornaments flanking ruby mount
    part(() => {
      poly([[37, 33], [26, 30], [20, 22], [25, 22], [30, 26], [28, 19], [33, 22], [38, 28]], (x, y) => {
        const lit = 0.86 - (y - 19) * 0.04 - (x - 20) * 0.015;
        return rampPick(GOLD, lit);
      });
      line(24, 23, 34, 30, GOLD[0]);
      line(29, 21, 36, 28, GOLD[0]);
      line(22, 23, 30, 28, GOLD[4]);
    }, KC);

    part(() => {
      poly([[42, 37], [46, 47], [53, 52], [52, 47], [49, 43], [56, 44], [54, 39], [47, 35]], (x, y) => {
        const lit = 0.72 - (y - 35) * 0.032 - (x - 42) * 0.012;
        return rampPick(GOLD, lit);
      });
      line(45, 38, 51, 48, GOLD[0]);
      line(48, 37, 54, 41, GOLD[0]);
      line(46, 37, 51, 42, GOLD[3]);
    }, KC);

    // Mahogany wooden wand shaft (tighter span for clean ~84% occupancy!)
    part(() => {
      cap(15, 56, 40, 31, 3.0, 2.4, (x, y, l, t) => {
        const grain = Math.sin(t * 24 + l * 2.5) * 0.1;
        return rampPick(WOOD, 0.5 + l * 0.45 + grain);
      });
      line(34, 33, 39, 38, GOLD[2], 2.2);
      line(34, 33, 37, 36, GOLD[4], 1);
      line(21, 46, 26, 51, GOLD[2], 1.8);
      // Pommel gold finial orb at bottom-left
      ell(14, 57, 4.0, 4.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(GOLD, 0.25 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      ell(11.5, 59.5, 1.6, 1.6, (x, y, u, v) => v < 0 ? RUBY[3] : RUBY[1]);
    }, KC);

    // Golden cradle ring & deep glowing faceted ruby jewel (clean crystal gleam!)
    part(() => {
      ell(41, 31, 6.8, 6.8, (x, y, u, v) => rampPick(GOLD, 0.55 - u * 0.35 - v * 0.35));
      line(36, 33, 41, 22, GOLD[2], 2.0);
      line(39, 36, 50, 30, GOLD[1], 2.0);

      // Deep glossy crimson ruby orb
      ell(44.5, 27, 7.2, 7.2, (x, y, u, v) => {
        const d = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, d)));
        let lit = 0.2 + 0.68 * Math.max(0, -0.42 * u - 0.5 * v + 0.68 * z) + pulse * 0.08;
        if (d > 0.68) lit -= 0.16;
        // Faceted bottom-right ruby caustic glow
        if (u > 0.15 && v > 0.15 && d < 0.78 && d > 0.35) return RUBY[3];
        return rampPick(RUBY, Math.min(0.76, lit));
      });
      // Clean crisp white specular arc on upper-left of ruby
      px(40, 24, RUBY[5]); px(41, 23, RUBY[5]); px(42, 22, RUBY[5]); px(43, 22, RUBY[4]);
      px(40, 25, RUBY[4]);
      // Subtle bounce highlight on right gold claw
      px(49, 30, GOLD[4]);
    }, KC);

    // Small rising animated ember sparks inside safe margins
    for (let i = 0; i < 3; i++) {
      const life = (f + i * 16) % 24;
      const u = life / 23;
      const ex = 44 + Math.sin(u * 5.5 + i * 2.1) * 7;
      const ey = 22 - u * 11;
      if (u < 0.85 && ey > 8) {
        const ec = u < 0.35 ? FLAME[4] : u < 0.65 ? FLAME[3] : FLAME[1];
        part(() => px(ex, ey, ec), KC);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_flame_wand_16bit;
},
function(){
const equip_ice_staff_16bit = (() => {
  const S = 70;
  const K = "#19203b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const SILVER = ["#384666", "#5c759c", "#8eaad1", "#c6def7", "#f0f7ff"].map(c32);
  const ICE = ["#1b4f9c", "#2d80d9", "#5cc2ff", "#a6e8ff", "#e8fbff", "#ffffff"].map(c32);
  const GRIP = ["#223052", "#344f82", "#557ab8"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.65 * ex - 0.72 * ey) / (w || 1);
        const col = typeof fn === "function" ? fn(x, y, l, t) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, ICE[5]]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : ICE[5];
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const cBob = Math.round(Math.sin(ph) * 1.6);
    main.fill(0);
    post.length = 0;

    // Slender silver staff shaft (lower-left to upper-right)
    part(() => {
      cap(11, 61, 39, 33, 2.3, 2.1, (x, y, l, t) => {
        if (t > 0.36 && t < 0.6) {
          const wrap = Math.sin(t * 95) * 0.25;
          return rampPick(GRIP, 0.52 + l * 0.32 + wrap);
        }
        return rampPick(SILVER, 0.55 + l * 0.45);
      });
      // Finial spike & tiny ice bead at base
      poly([[7, 63], [12, 57], [14, 60]], (x, y) => y < 60 ? SILVER[4] : SILVER[1]);
      // Ornate collar bands
      line(34, 33, 39, 38, SILVER[3], 2.2);
      line(34, 33, 37, 36, SILVER[4], 1);
      line(20, 48, 25, 53, SILVER[2], 1.6);
    }, KC);

    // Curved silver cradle ring / frost prongs framing floating crystal
    part(() => {
      const cx = 48, cy = 22;
      // Left crescent prong
      poly([
        [37, 33], [32, 26], [33, 15], [39, 10],
        [37, 16], [37, 24], [41, 29]
      ], (x, y) => rampPick(SILVER, 0.78 - (y - 10) * 0.025));
      // Right crescent prong
      poly([
        [38, 34], [45, 38], [55, 36], [60, 29],
        [54, 32], [46, 33], [42, 30]
      ], (x, y) => rampPick(SILVER, 0.52 - (x - 38) * 0.018));
      // Side ice crown spikes on prongs
      poly([[32, 16], [28, 12], [35, 13]], SILVER[4]);
      poly([[55, 36], [59, 39], [57, 32]], SILVER[2]);
    }, KC);

    // Floating rotating hexagonal ice crystal!
    const ccx = 47;
    const ccy = 20 + cBob;
    part(() => {
      // Hexagonal crystal rotated gently in 3D (width of inner facets oscillates)
      const spin = Math.cos(ph);
      const top = [ccx, ccy - 11];
      const bot = [ccx, ccy + 11];
      const lUp = [ccx - 8, ccy - 4];
      const lDn = [ccx - 8, ccy + 4];
      const rUp = [ccx + 8, ccy - 4];
      const rDn = [ccx + 8, ccy + 4];

      // Moving vertical inner ridge edges simulating smooth crystal spin
      const rx1 = ccx + spin * 4.5;
      const rx2 = ccx - spin * 4.5;

      // Outer crystal body silhouette
      poly([top, rUp, rDn, bot, lDn, lUp], (x, y) => {
        const dy = y - ccy;
        const t = x < ccx ? 0.62 : 0.35;
        return rampPick(ICE, t - dy * 0.018);
      });

      // Rotating inner facet planes
      if (spin >= 0) {
        poly([top, [rx1, ccy - 3], [rx1, ccy + 3], bot, lDn, lUp], ICE[3]);
        poly([top, rUp, rDn, bot, [rx1, ccy + 3], [rx1, ccy - 3]], ICE[1]);
        // Center specular facet triangle
        poly([top, [rx1, ccy - 3], lUp], ICE[4]);
        poly([bot, [rx1, ccy + 3], rDn], ICE[0]);
      } else {
        poly([top, [rx2, ccy - 3], [rx2, ccy + 3], bot, lDn, lUp], ICE[2]);
        poly([top, rUp, rDn, bot, [rx2, ccy + 3], [rx2, ccy - 3]], ICE[3]);
        poly([top, [rx2, ccy - 3], rUp], ICE[4]);
        poly([bot, [rx2, ccy + 3], lDn], ICE[0]);
      }

      // Crisp inner white edge ridges
      const ridge = spin >= 0 ? rx1 : rx2;
      line(ccx, ccy - 11, ridge, ccy - 3, ICE[5]);
      line(ridge, ccy - 3, ridge, ccy + 3, ICE[4]);
      line(ridge, ccy + 3, ccx, ccy + 11, ICE[2]);
      line(ccx - 8, ccy - 4, ridge, ccy - 3, ICE[4]);
      line(ccx + 8, ccy - 4, ridge, ccy - 3, ICE[3]);
      // Specular glint dots inside crystal
      px(ccx - 3, ccy - 5, ICE[5]);
      px(ccx - 2, ccy - 6, ICE[5]);
    }, KC);

    // Orbiting frost motes & crisp sparkles
    for (let i = 0; i < 4; i++) {
      const a = ph + i * Math.PI * 0.5;
      const sx = ccx + Math.cos(a) * 14;
      const sy = ccy + Math.sin(a) * 12;
      const pulse = (f + i * 12) % 24;
      if (pulse < 8) {
        star(sx, sy, [1, 2, 3, 3, 2, 1, 1, 0][pulse], ICE[2]);
      } else {
        post.push([Math.round(sx), Math.round(sy), ICE[3]]);
      }
    }
    // Tiny top-left twinkle inside crystal tip
    const tipT = (f + 6) % 48;
    if (tipT < 10) star(ccx - 2, ccy - 7, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][tipT], ICE[3]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_ice_staff_16bit;
},
function(){
const equip_iron_kite_shield_16bit = (() => {
  const S = 68;
  const K = "#1f1d30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const STEEL = ["#2b3347", "#4d5b78", "#7e90b0", "#b8c9e3", "#e8effa", "#ffffff"].map(c32);
  const BLUE = ["#0d1f4f", "#163580", "#2252b0", "#3a78d9", "#69a8f5"].map(c32);
  const WHITE = ["#b5c4de", "#dce6f5", "#ffffff"].map(c32);
  const GOLD = ["#734914", "#b88224", "#f0c248", "#fff09e"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function shieldHalfWidth(y, topY, botY, maxW) {
    if (y < topY || y > botY) return -1;
    const u = (y - topY) / (botY - topY);
    if (u < 0.35) {
      return maxW * (0.94 + Math.sin(u / 0.35 * Math.PI * 0.5) * 0.06);
    }
    const v = (u - 0.35) / 0.65;
    return maxW * Math.pow(Math.max(0, 1 - v), 0.72);
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Offset sweep so frame 0 shows crisp blue enamel + gleaming edge bar!
    const sweep = ((f + 14) % 48) * 2.5 - 30;
    const cx = 34;
    main.fill(0);
    post.length = 0;

    part(() => {
      for (let y = 8; y <= 60; y++) {
        const hw = shieldHalfWidth(y, 8, 60, 22.5);
        if (hw < 0) continue;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const dx = x - cx;
          const archTop = 8 + (Math.abs(dx) > 15 ? Math.round((Math.abs(dx) - 15) * 0.28) : 0);
          if (y < archTop) continue;
          const distEdge = Math.min(hw - Math.abs(dx), y - archTop, (60 - y) * 0.85);
          const nx = dx / 22.5;
          const ny = (y - 32) / 26;
          // Crisp narrow metallic diagonal gleam sweeping smoothly across shield
          const sheenPos = dx * 0.85 + (y - 32) * 0.55 - sweep;
          const sheenBright = Math.abs(sheenPos) < 2.2 ? 0.45 : Math.abs(sheenPos) < 4.5 ? 0.18 : 0;

          if (distEdge <= 4.3) {
            let l = 0.56 - nx * 0.36 - ny * 0.16 + sheenBright * 0.9;
            if (distEdge < 1.3 && nx < 0.2) l += 0.16;
            if (distEdge > 3.5) l -= 0.24;
            px(x, y, rampPick(STEEL, l));
          } else if (distEdge <= 5.4) {
            px(x, y, rampPick(GOLD, 0.7 - nx * 0.35 - ny * 0.2 + sheenBright * 0.45));
          } else {
            const isCross = (Math.abs(dx) <= 3.5 && y <= 50) || (Math.abs(y - 26) <= 3.5 && Math.abs(dx) <= 16);
            const isCrossTrim = !isCross && ((Math.abs(dx) <= 4.5 && y <= 51) || (Math.abs(y - 26) <= 4.5 && Math.abs(dx) <= 17));
            if (isCross) {
              let wl = 0.82 - nx * 0.3 - ny * 0.16 + sheenBright * 0.5;
              if (Math.abs(dx) < 1 && Math.abs(y - 26) > 3.5) wl += 0.18;
              px(x, y, rampPick(WHITE, wl));
            } else if (isCrossTrim) {
              px(x, y, rampPick(GOLD, 0.65 - nx * 0.35 + sheenBright * 0.4));
            } else {
              let bl = 0.46 - nx * 0.34 - ny * 0.18 + sheenBright * 0.72;
              px(x, y, rampPick(BLUE, bl));
            }
          }
        }
      }

      const rivets = [
        [15, 13], [24, 11], [34, 10], [44, 11], [53, 13],
        [14, 24], [54, 24],
        [16, 36], [52, 36],
        [23, 47], [45, 47],
        [34, 56]
      ];
      for (const [rx, ry] of rivets) {
        px(rx, ry, STEEL[0]);
        px(rx - 1, ry - 1, STEEL[4]);
        px(rx, ry - 1, STEEL[3]);
        px(rx - 1, ry, STEEL[2]);
      }

      ell(cx, 26, 4.6, 4.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(GOLD, 0.25 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      ell(cx, 26, 2.8, 2.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(STEEL, 0.24 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      px(cx - 1, 25, STEEL[5]);
    }, KC);

    const t1 = (f + 36) % 48;
    if (t1 < 10) star(18, 15, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t1], STEEL[3]);
    const t2 = (f + 16) % 48;
    if (t2 < 9) star(34, 25, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], c32("#fff3b0"));

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_kite_shield_16bit;
},
function(){
const equip_battle_hammer_16bit = (() => {
  const S = 70;
  const K = "#201926";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const STEEL = ["#2b3245", "#485470", "#7281a1", "#a9b9d6", "#e1eafc", "#ffffff"].map(c32);
  const WOOD = ["#3d2316", "#6b3d24", "#9e6038", "#c98652"].map(c32);
  const LEATHER = ["#2c181d", "#4f2a2d", "#7a4440"].map(c32);
  const GOLD = ["#734916", "#b87e24", "#f0ba42", "#fff099"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.65 * ex - 0.72 * ey) / (w || 1);
        const col = typeof fn === "function" ? fn(x, y, l, t) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = ((f + 18) % 48) * 1.9 - 16;
    main.fill(0);
    post.length = 0;

    // Long thick oak shaft with leather grip wrap & studded steel pommel
    part(() => {
      cap(12, 58, 52, 18, 3.6, 3.1, (x, y, l, t) => {
        if (t > 0.08 && t < 0.36) {
          const rib = Math.sin(t * 78) * 0.25;
          return rampPick(LEATHER, 0.52 + l * 0.34 + rib);
        }
        const grain = Math.sin(t * 36 + l * 2.1) * 0.08;
        return rampPick(WOOD, 0.55 + l * 0.42 + grain);
      });
      line(31, 35, 36, 40, STEEL[2], 2.5);
      line(31, 35, 33, 37, STEEL[4], 1);
      line(19, 47, 24, 52, STEEL[2], 2.0);
      ell(11, 59, 4.6, 4.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(STEEL, 0.22 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      px(9, 57, STEEL[5]);
    }, KC);

    // Bold chamfered rectangular steel warhammer head (clean 3D block silhouette!)
    // Center near (44, 26), rotated 45° perpendicular to handle
    part(() => {
      // Back-top chamfer face (bright sunlit steel)
      poly([[29, 21], [37, 13], [57, 33], [49, 41]], (x, y) => {
        const u = (x - 43) * 0.707 + (y - 27) * 0.707; // along length (-14..+14)
        const v = -(x - 43) * 0.707 + (y - 27) * 0.707; // across width (-6..+6)
        const sheen = Math.abs(u - sweep) < 2.2 ? 0.45 : 0;
        if (Math.abs(u) > 9.5) {
          // Raised heavy striking flange caps at both ends
          return rampPick(STEEL, (v < 0 ? 0.82 : 0.48) - u * 0.012 + sheen);
        }
        return rampPick(STEEL, (v < 0 ? 0.66 : 0.36) - u * 0.01 + sheen);
      });

      // Left-upper striking end plate (chunky bevel)
      poly([[24, 22], [35, 11], [39, 14], [28, 25]], (x, y) => {
        const l = 0.88 - (x - 24) * 0.018 - (y - 11) * 0.015;
        return rampPick(STEEL, l);
      });

      // Right-lower striking end plate (heavy shaded iron bevel)
      poly([[47, 45], [59, 33], [55, 29], [43, 41]], (x, y) => {
        const grid = ((x + y) % 3 === 0) ? -0.1 : 0;
        return rampPick(STEEL, 0.38 - (y - 29) * 0.015 + grid);
      });

      // Solid protruding central iron socket band + shaft collar cap
      poly([[37, 21], [41, 17], [51, 27], [47, 31]], (x, y) => {
        return (x - y < 14) ? STEEL[3] : STEEL[1];
      });
      line(38, 21, 48, 31, GOLD[2], 1.4);
      line(41, 17, 51, 27, GOLD[1], 1.3);

      // Stubby rounded iron finial cap protruding from top-right of socket
      ell(52.5, 17.5, 3.2, 3.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(STEEL, 0.25 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      px(51, 16, STEEL[5]);

      // Sharp specular chamfer edge highlights along hammerhead
      line(24, 22, 35, 11, STEEL[5]);
      line(35, 11, 55, 31, STEEL[4]);
      line(29, 21, 49, 41, STEEL[3]);
      line(28, 25, 43, 40, STEEL[0]);

      // Brass rivets framing central steel collar
      px(36, 20, GOLD[3]);
      px(45, 29, GOLD[2]);
      px(39, 17, GOLD[3]);
      px(49, 27, GOLD[2]);
    }, KC);

    // Sharp metallic corner glints
    const t1 = (f + 42) % 48;
    if (t1 < 10) star(35, 11, [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][t1], c32("#cce5ff"));
    const t2 = (f + 22) % 48;
    if (t2 < 9) star(25, 22, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], c32("#ffffff"));

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_battle_hammer_16bit;
},
function(){
const equip_crossbow_wood_16bit = (() => {
  const S = 70;
  const K = "#241926";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const WOOD = ["#3b1f14", "#6b3b24", "#9e5d38", "#cf8854"].map(c32);
  const STEEL = ["#2c354a", "#526282", "#879ab8", "#c8d7f0", "#ffffff"].map(c32);
  const BRASS = ["#6b4514", "#b07b22", "#e8b942", "#fff099"].map(c32);
  const STRING = c32("#ede4d3");
  const FLETCH = ["#821e28", "#c93838", "#f06e56"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const taut = (f === 18 || f === 20) ? 1 : 0;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.9);
    main.fill(0);
    post.length = 0;

    // Front steel foot stirrup loop
    part(() => {
      line(45, 21 + bob, 55, 11 + bob, STEEL[1], 1.8);
      line(55, 11 + bob, 60, 16 + bob, STEEL[2], 1.8);
      line(60, 16 + bob, 50, 26 + bob, STEEL[0], 1.8);
    }, KC);

    // Sturdy curved steel recurve bow prod
    part(() => {
      poly([[46, 22 + bob], [40, 12 + bob], [26, 8 + bob], [18, 12 + bob], [22, 15 + bob], [35, 18 + bob], [42, 26 + bob]], (x, y) => {
        return rampPick(STEEL, 0.78 - (y - 8) * 0.025);
      });
      line(21, 10 + bob, 40, 15 + bob, STEEL[3]);
      poly([[48, 24 + bob], [58, 31 + bob], [61, 44 + bob], [58, 51 + bob], [55, 45 + bob], [51, 35 + bob], [43, 28 + bob]], (x, y) => {
        return rampPick(STEEL, 0.56 - (y - 24) * 0.015);
      });
      line(47, 25 + bob, 56, 35 + bob, STEEL[2]);
      ell(20, 12 + bob, 2.4, 2.4, BRASS[2]);
      ell(57, 48 + bob, 2.4, 2.4, BRASS[1]);
    }, KC);

    // Wooden carved stock
    part(() => {
      poly([[22, 48 + bob], [26, 56 + bob], [22, 57 + bob], [18, 50 + bob]], (x, y) => {
        return y < 53 + bob ? STEEL[2] : STEEL[0];
      });
      poly([
        [9, 55 + bob], [14, 49 + bob], [29, 39 + bob], [45, 21 + bob],
        [50, 26 + bob], [34, 44 + bob], [17, 57 + bob], [12, 60 + bob]
      ], (x, y) => {
        const grain = Math.sin((x - y) * 0.9) * 0.1;
        const lit = 0.72 - ((x - 10) * 0.008 + (y - 24) * 0.012) + grain;
        return rampPick(WOOD, lit);
      });
      line(15, 49 + bob, 44, 22 + bob, WOOD[3]);
      poly([[42, 22 + bob], [46, 18 + bob], [52, 24 + bob], [48, 28 + bob]], (x, y) => {
        return (x + y < 70 + bob) ? BRASS[3] : BRASS[1];
      });
      px(46, 23 + bob, BRASS[0]);
      line(10, 56 + bob, 14, 60 + bob, BRASS[2], 2.0);
      ell(27, 43 + bob, 2.8, 2.8, (x, y, u, v) => (u + v < 0) ? STEEL[3] : STEEL[0]);
    }, KC);

    // Taut bowstring pulled straight back to latch
    part(() => {
      line(21, 13 + bob, 26 + taut, 41 + bob, STRING, 1);
      line(56, 47 + bob, 28 + taut, 43 + bob, STRING, 1);
    }, KC);

    // Loaded crossbow bolt with red fletching & sharp diamond steel arrowhead
    part(() => {
      line(27, 41 + bob, 55, 13 + bob, WOOD[2], 2.0);
      line(27, 40 + bob, 54, 13 + bob, WOOD[3], 1);
      poly([[25, 41 + bob], [29, 37 + bob], [33, 35 + bob], [30, 40 + bob]], FLETCH[2]);
      poly([[27, 43 + bob], [31, 41 + bob], [35, 39 + bob], [31, 45 + bob]], FLETCH[1]);
      line(26, 41 + bob, 32, 36 + bob, FLETCH[0]);
      poly([
        [62, 7 + bob],
        [59, 17 + bob],
        [54, 14 + bob],
        [51, 9 + bob]
      ], (x, y) => {
        const upper = (x - 54) + (y - 14 - bob) < 0;
        return upper ? STEEL[4] : STEEL[2];
      });
      line(55, 14 + bob, 61, 8 + bob, STEEL[4]);
    }, KC);

    // Offset sparkle phase so frame 0 shows crisp arrowhead cleanly!
    const t1 = (f + 34) % 48;
    if (t1 < 11) star(61, 8 + bob, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0][t1], c32("#cce6ff"));
    const t2 = (f + 16) % 48;
    if (t2 < 8) star(29, 10 + bob, [0, 1, 2, 3, 2, 1, 0, 0][t2], c32("#ffffff"));

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_crossbow_wood_16bit;
}
]);

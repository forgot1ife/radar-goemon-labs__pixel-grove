window.pixelBatch("7361-16bit",[
function(){
const rowing_coxswain_mega_16bit = (() => {
  // ボートの掛け声用小型拡声器 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const waves = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#21121e");
  const W = rgb("#ffffff");
  const RED = ["#590d1b", "#941729", "#d12d34", "#f2574c", "#ff8e7a", "#ffd1c7"].map(rgb);
  const IN_RED = ["#29060d", "#450b16", "#6b1220"].map(rgb);
  const WHT = ["#8f9ab0", "#bcc7db", "#e1e8f5", "#f7faff", "#ffffff"].map(rgb);
  const CORD = ["#7e879c", "#adb7cc", "#dce3f0", "#ffffff"].map(rgb);
  const WAVE = ["#194696", "#2b78db", "#62baff", "#d6f2ff"].map(rgb);
  const IN_K = rgb("#1b3159");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Rhythmic coxswain cheer recoil twice per 48-frame loop ("テンポよく")!
    const beat = (f % 24) / 24;
    const kick = beat < 0.22 ? Math.sin(beat / 0.22 * Math.PI) : 0;
    const ox = -Math.round(kick * 1.4);
    const oy = Math.round(kick * 0.8);

    // Axis vector from mouthpiece (x0,y0) to flared bell mouth (x1,y1)
    const x0 = 10 + ox, y0 = 37 + oy;
    const ang = -0.26; // tilted crisply upward-right
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const len = 24;
    const sway = Math.sin(ph * 2) * 1.9;

    // 1. White wrist-strap lanyard dangling in a charming curved loop behind mouthpiece!
    part(() => {
      const aX = x0 + 2, aY = y0 + 5;
      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const loopAng = t * Math.PI * 2;
        const lx = aX + Math.sin(loopAng) * 5.8 - (1 - Math.cos(loopAng)) * 1.0 + sway * Math.pow(Math.sin(t * Math.PI), 1.4);
        const ly = aY + (1 - Math.cos(loopAng)) * 8.6;
        pts.push([lx, ly]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const t = i / (pts.length - 1);
        const c = t < 0.4 ? CORD[3] : t < 0.72 ? CORD[2] : CORD[1];
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, 1.05);
      }
      // Small white sliding cord bead near top knot
      ell(aX, aY + 1.5, 2.0, 1.5, WHT[3]);
    }, K);

    // 2. Main lightweight red conical rowing megaphone body
    part(() => {
      for (let y = 10; y <= 52; y++) {
        for (let x = 4; x <= 50; x++) {
          const dx = x - x0, dy = y - y0;
          // Longitudinal u along horn axis (0..len), perpendicular v
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < -1.5 || u > len) continue;
          const t = Math.max(0, u / len);
          // Graceful flared conical racing megaphone radius
          const rad = 3.8 + t * 5.8 + t * t * 6.4;
          if (Math.abs(v) > rad) continue;

          // Cylindrical shading normal along perpendicular v
          const nv = v / rad;
          // White flared front collar ring (u near len)
          if (u > len - 2.6) {
            if (nv < -0.45) px(x, y, WHT[4]);
            else if (nv < 0.1) px(x, y, WHT[3]);
            else if (nv < 0.55) px(x, y, WHT[1]);
            else px(x, y, WHT[0]);
            continue;
          }
          // Compact white rear mouthpiece flange
          if (u < 3.6) {
            if (nv < -0.3) px(x, y, WHT[4]);
            else if (nv < 0.3) px(x, y, WHT[2]);
            else px(x, y, WHT[0]);
            continue;
          }
          // Thin crisp white stripe band around middle of red cone
          if (u > 11.5 && u < 14.0) {
            px(x, y, nv < -0.25 ? WHT[4] : nv < 0.3 ? WHT[2] : WHT[0]);
            continue;
          }
          // Glossy red molded plastic/fiberglass body with bold highlight streak!
          if (nv > -0.62 && nv < -0.36 && u > 4 && u < len - 3) {
            px(x, y, nv > -0.54 && nv < -0.44 ? RED[5] : RED[4]);
          } else if (nv < -0.1) {
            px(x, y, RED[3]);
          } else if (nv < 0.35) {
            px(x, y, RED[2]);
          } else if (nv < 0.72) {
            px(x, y, RED[1]);
          } else {
            px(x, y, RED[0]);
          }
        }
      }
      // Small molded white strap-eyelet ring beneath rear collar
      ell(x0 + 2, y0 + 5.2, 2.0, 2.0, (x, y, u, v) => v < 0 ? WHT[4] : WHT[1]);
    }, K);

    // 3. Flared open bell mouth hollow oval (facing right-upward clearly!)
    const mx = x0 + ca * len;
    const my = y0 + sa * len;
    part(() => {
      for (let y = Math.floor(my - 19); y <= Math.ceil(my + 19); y++) {
        for (let x = Math.floor(mx - 10); x <= Math.ceil(mx + 10); x++) {
          const dx = x - mx, dy = y - my;
          // Rotated ellipse axes matching horn mouth tilt
          const u = (dx * ca + dy * sa) / 5.4;
          const v = (-dx * sa + dy * ca) / 15.8;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          if (d > 0.76) {
            // Thick crisp white lip edge catching light on upper half
            px(x, y, v < -0.15 ? WHT[4] : v < 0.35 ? WHT[2] : WHT[0]);
          } else {
            // Recessed dark crimson inside cone throat
            const inner = Math.hypot(u - 0.12, v * 1.1);
            if (inner < 0.32) px(x, y, IN_RED[0]);
            else if (u < 0.05 && v < 0.25) px(x, y, IN_RED[2]);
            else px(x, y, IN_RED[1]);
          }
        }
      }
      // Center tiny acoustic diaphragm dot deep inside throat
      ell(mx - 1, my + 0.5, 1.8, 2.8, IN_RED[2]);
    }, K);

    // 4. Three strong blue rhythm sound-wave arcs ALWAYS visible & pulsing outward in tempo!
    for (let i = 0; i < 3; i++) {
      // Smooth continuous travel outward staggered cleanly across all 3 waves
      const pulse = Math.sin(beat * Math.PI * 2 - i * 1.05);
      const lift = (pulse + 1) * 0.5; // 0..1 brightness/thickness tempo pulse!
      const dist = 4.2 + i * 3.8 + beat * 2.2;
      const rad = 5.4 + i * 2.8 + beat * 1.0;
      const spread = 0.54 + i * 0.05;
      const wcX = mx + ca * dist;
      const wcY = my + sa * dist;
      const colMain = lift > 0.65 ? WAVE[3] : lift > 0.3 ? WAVE[2] : WAVE[1];
      const colEdge = lift > 0.45 ? WAVE[1] : WAVE[0];
      const arcSteps = 15;
      for (let k = -arcSteps; k <= arcSteps; k++) {
        const wa = ang + (k / arcSteps) * spread;
        const px1 = wcX + Math.cos(wa) * rad;
        const py1 = wcY + Math.sin(wa) * rad;
        waves.push([Math.round(px1), Math.round(py1), colMain]);
        waves.push([Math.round(px1 + Math.cos(wa)), Math.round(py1 + Math.sin(wa)), colEdge]);
        if (lift > 0.55 && Math.abs(k) < arcSteps - 3) {
          waves.push([Math.round(px1 - Math.cos(wa) * 0.9), Math.round(py1 - Math.sin(wa) * 0.9), WAVE[3]]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); waves.length = 0; cur = main;
    scene(f);
    const out = main.slice();
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const w of waves) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = w[0] + a, y = w[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = IN_K;
      }
    }
    for (const w of waves) if (inner(w[0], w[1])) out[w[1] * S + w[0]] = w[2];
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rowing_coxswain_mega_16bit;
},
function(){
const golden_gorse_thorny_twig_16bit = (() => {
  // 黄金の小花が密集するハリエニシダ 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#162118");
  const W = rgb("#ffffff");
  const GRN = ["#112b17", "#1f4a24", "#336e31", "#529644", "#7fc45a"].map(rgb);
  const WOOD = ["#2b2416", "#453b22", "#61542f"].map(rgb);
  const YEL = ["#7a3d06", "#b5640b", "#e39412", "#fac71e", "#ffe84d", "#fff8b8"].map(rgb);
  const IN_F = rgb("#6b3609");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function thorn(x, y, ang, len) {
    const tx = x + Math.cos(ang) * len;
    const ty = y + Math.sin(ang) * len;
    seg(x, y, tx, ty, GRN[2], 0.9);
    seg(x, y, tx, ty, GRN[3], 0.35);
    px(tx, ty, GRN[4]);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 2, 1, 1, 0, 0][t];
    glints.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? YEL[5] : W;
      glints.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      glints.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  // Distinct golden-yellow butterfly-shaped gorse pea flower!
  function blossom(cx, cy, ang, scale, bounce) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bx = cx, by = cy + bounce;
    part(() => {
      // Tiny dark-olive green-brown velvety calyx base
      ell(bx - ca * 2.2, by - sa * 2.2, 2.0 * scale, 1.6 * scale, GRN[1]);
      // Side folded yellow wing petals
      ell(bx - sa * 1.9 + ca * 0.5, by + ca * 1.9 + sa * 0.5, 2.8 * scale, 1.8 * scale, (x, y, u, v) => v < 0 ? YEL[3] : YEL[1]);
      ell(bx + sa * 1.9 + ca * 0.5, by - ca * 1.9 + sa * 0.5, 2.8 * scale, 1.8 * scale, (x, y, u, v) => v < 0 ? YEL[2] : YEL[0]);
      // Broad radiant upper banner petal (distinctive butterfly silhouette!)
      ell(bx + ca * 2.0, by + sa * 2.0 - 0.8, 3.6 * scale, 2.9 * scale, (x, y, u, v, d) => {
        const lit = -0.45 * u - 0.55 * v;
        if (lit > 0.45) return YEL[5];
        if (lit > 0.08) return YEL[4];
        if (lit > -0.3) return YEL[3];
        return YEL[2];
      });
      // Center deep honey-gold crease dot
      px(bx + ca * 0.4, by + sa * 0.4, YEL[1]);
    }, IN_F);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.7;
    const sw2 = Math.sin(ph + 1.1) * 1.3;

    // 1. Dark thorny woody gorse twigs & dense green spines
    part(() => {
      // Main curving diagonal twig rising from lower-left (9, 57) to upper-right (52 + sw, 12)
      seg(9, 57, 25, 39, WOOD[1], 1.7);
      seg(9, 56, 25, 38, GRN[2], 0.9);
      seg(25, 39, 41 + sw * 0.6, 24, GRN[1], 1.5);
      seg(41 + sw * 0.6, 24, 53 + sw, 12, GRN[2], 1.1);

      // Left upper fork climbing sharply
      seg(20, 44, 17 + sw2 * 0.6, 28, GRN[1], 1.4);
      seg(17 + sw2 * 0.6, 28, 22 + sw2, 13, GRN[2], 1.0);

      // Right horizontal-ish lower fork
      seg(29, 36, 44 + sw2 * 0.7, 39, GRN[1], 1.4);
      seg(44 + sw2 * 0.7, 39, 57 + sw2, 41, GRN[2], 1.0);

      // Crisp dark-green prickly thorns jutting cleanly out everywhere!
      thorn(13, 52, -2.1, 7);
      thorn(16, 49, 0.3, 7);
      thorn(20, 45, 0.9, 6);
      thorn(26, 38, -2.3, 6);
      thorn(33, 31, -2.4, 7);
      thorn(40 + sw * 0.5, 25, 0.55, 7);
      thorn(46 + sw * 0.7, 19, -1.9, 6);
      thorn(51 + sw, 14, -0.5, 6);
      thorn(52 + sw, 13, 0.7, 5);
      thorn(18 + sw2 * 0.5, 34, -2.6, 7);
      thorn(19 + sw2 * 0.7, 23, -2.4, 6);
      thorn(21 + sw2, 16, -1.2, 6);
      thorn(37 + sw2 * 0.4, 38, 1.1, 7);
      thorn(47 + sw2 * 0.8, 39, -0.9, 7);
      thorn(54 + sw2, 40, 0.15, 6);
      thorn(51 + sw2 * 0.9, 41, 1.05, 6);
    }, K);

    // 2. Dense vibrant clusters of golden butterfly blossoms blanketing the thorny twigs!
    const blooms = [
      // Left-up fork cluster
      [18 + sw2 * 0.5, 31, -2.0, 0.98, 0.1],
      [23 + sw2 * 0.7, 26, -0.5, 1.08, 0.5],
      [16 + sw2 * 0.8, 22, -2.5, 1.05, 0.9],
      [23 + sw2, 19, -0.8, 1.12, 1.4],
      [20 + sw2, 14, -1.6, 0.96, 1.8],
      // Main central-upper sweep cluster
      [27 + sw * 0.2, 34, -1.1, 1.1, 0.3],
      [33 + sw * 0.35, 30, -0.3, 1.15, 0.8],
      [31 + sw * 0.4, 24, -2.1, 1.05, 1.2],
      [39 + sw * 0.55, 25, 0.2, 1.14, 1.6],
      [37 + sw * 0.6, 19, -1.4, 1.08, 2.0],
      [44 + sw * 0.8, 20, -0.4, 1.12, 2.4],
      [43 + sw * 0.85, 14, -1.8, 1.0, 2.9],
      [50 + sw, 15, -0.7, 1.06, 3.3],
      // Lower-right thorny fork cluster
      [35 + sw2 * 0.35, 41, 1.4, 1.06, 0.6],
      [41 + sw2 * 0.55, 36, -0.5, 1.14, 1.1],
      [44 + sw2 * 0.7, 43, 0.8, 1.08, 1.7],
      [49 + sw2 * 0.85, 37, -0.3, 1.1, 2.2],
      [52 + sw2, 42, 0.3, 1.0, 2.7],
      // Lower-left rich accent blossoms
      [15, 46, -2.4, 0.95, 0.2],
      [22, 43, 0.9, 1.0, 0.7]
    ];

    for (const [bx, by, ang, sc, p] of blooms) {
      const b = Math.round(Math.sin(ph * 2 + p) * 0.65);
      blossom(bx, by, ang, sc, b);
    }

    // Playful bouncing golden flower shimmer sparkles & drifting yellow petal motes!
    twinkle(f, 4, 22 + sw2, 16);
    twinkle(f, 16, 40 + sw * 0.5, 22);
    twinkle(f, 28, 49 + sw, 14);
    twinkle(f, 38, 46 + sw2 * 0.7, 38);

    // 2 tiny golden petal motes drifting rightward in the spring breeze
    for (let i = 0; i < 2; i++) {
      const u = ((f / 48) + i * 0.5) % 1;
      if (u > 0.08 && u < 0.88) {
        const mx = Math.round(32 + u * 28 + Math.sin(u * 9) * 2);
        const my = Math.round(28 - u * 16 + i * 16 + Math.cos(u * 8) * 2.5);
        glints.push([mx, my, YEL[4]], [mx + 1, my, YEL[5]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_gorse_thorny_twig_16bit;
},
function(){
const fluorite_banded_slice_16bit = (() => {
  // 紫と緑の縞が美しい蛍石板 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#1b1129");
  const W = rgb("#ffffff");
  const EDGE = ["#241736", "#3d2759", "#5c3e82", "#8663ad"].map(rgb);
  const PUR = ["#361259", "#5e2196", "#8c42d6", "#bd7ef7", "#e8ccff"].map(rgb);
  const TEAL = ["#0c4745", "#167a70", "#29ad98", "#65dec4", "#c4fff0"].map(rgb);
  const QTZ = ["#a9b4c9", "#cfd7e8", "#edf1fa", "#ffffff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 9) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][t];
    glints.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      glints.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      glints.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i / 6) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function scene(f) {
    const cx = 33, cy = 33;
    const rot = -0.36; // tasteful diagonal hexagon posture
    const R = 24.5;
    const topHex = hexPts(cx, cy, R, rot);
    const botHex = hexPts(cx + 3, cy + 4, R, rot);

    // Sweeping glassy crystalline sheen traveling smoothly diagonally across the straight color bands!
    const sweep = -34 + (f / 48) * 68;

    // 1. Thick polished rocky slab side bevels (depth downward-right)
    part(() => {
      poly(botHex, (x, y) => {
        if (y > 46) return EDGE[0];
        if (x > 46) return EDGE[1];
        return EDGE[2];
      });
      // Vertical facet seams connecting top hexagon corners to bottom bevel
      for (let i = 0; i < 6; i++) {
        const a = topHex[i], b = topHex[(i + 1) % 6];
        const c = botHex[(i + 1) % 6], d = botHex[i];
        poly([a, b, c, d], (x, y) => {
          if (i === 0 || i === 1) return EDGE[0];
          if (i === 2) return EDGE[1];
          return EDGE[2];
        });
      }
    }, K);

    // 2. Crisp banded hexagonal fluorite top polished face!
    part(() => {
      // Precompute hexagon edge normals for sharp straight banded zones
      const cA = Math.cos(rot), sA = Math.sin(rot);
      poly(topHex, (x, y) => {
        const dx = x - cx, dy = y - cy;
        // Exact straight-banded hexagonal distance metric (concentric crisp layers)
        const rx = dx * cA + dy * sA;
        const ry = -dx * sA + dy * cA;
        let maxD = 0;
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          const proj = Math.abs(rx * Math.cos(a) + ry * Math.sin(a));
          if (proj > maxD) maxD = proj;
        }
        // Plus subtle straight parallel chevron band modulation along one axis so stripes read unmistakably!
        const bandVal = (rx * 0.42 + ry * 0.91 + 28) / 56; // 0..1 crisp parallel bands
        const normD = maxD / 23.2; // 0 center -> 1 rim

        // Blend straight diagonal layers across the hexagon: purple, teal, snow-white!
        const pos = bandVal * 9.6; // ~10 vivid crisp straight mineral stripes!
        const idx = Math.floor(pos);
        const fSub = pos - idx;
        const stripeOrder = [
          PUR, PUR, QTZ, TEAL, TEAL, QTZ, PUR, TEAL, QTZ, PUR
        ];
        const ramp = stripeOrder[Math.max(0, Math.min(stripeOrder.length - 1, idx))];

        // Subtle crystalline color variation between thick bands and upper-left bevel facet
        let lvl = normD > 0.88 ? 3 : 2;
        if (fSub < 0.14) lvl = 1; // crisp razor-thin band boundary line!
        if (fSub > 0.85 && ramp === PUR) lvl = 3;
        // Inner core hex shimmer subtle darker/lighter contrast
        if (idx === 0 || idx === 9) lvl = Math.max(0, lvl - 1);
        if (idx === 4 && fSub > 0.25 && fSub < 0.7) lvl = 3;
        if (ramp === QTZ) lvl = fSub < 0.18 ? 1 : fSub > 0.65 ? 3 : 2;

        // Animated translucent glassy sheen band gliding cleanly across the crystal slice!
        const sDist = (rx * 0.42 + ry * 0.91) - sweep;
        const sheen1 = Math.abs(sDist) < 3.4;
        const sheen2 = Math.abs(sDist - 6.2) < 1.3;
        if (sheen1) {
          if (ramp === QTZ) return W;
          if (Math.abs(sDist) < 1.4) return W;
          return ramp[ramp.length - 1];
        }
        if (sheen2) return ramp[Math.min(ramp.length - 1, lvl + 1)];

        // Subtle crisp corner cleavage line gleam
        const cornerRim = normD > 0.92 && (dx + dy) < 0;
        if (cornerRim) return ramp[ramp.length - 1];

        return ramp[Math.max(0, Math.min(ramp.length - 1, lvl))];
      });
    }, K);

    // Subtle crisp mineral sparkles traveling along band edges
    twinkle(f, 8, 22, 18, TEAL[4]);
    twinkle(f, 22, 34, 30, W);
    twinkle(f, 36, 44, 42, PUR[4]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluorite_banded_slice_16bit;
},
function(){
const desktop_telegraph_printer_16bit = (() => {
  // 細い紙帯を打ち出すテレタイプ機 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#171f1a");
  const W = rgb("#ffffff");
  const GRN = ["#11261e", "#1c3d2f", "#2c5e47", "#468262", "#6bab86", "#a2d6b6"].map(rgb);
  const IN_G = rgb("#0e1f18");
  const PAPER = ["#9e8c6b", "#c9b895", "#ebe0c2", "#fff9e8"].map(rgb);
  const INK = rgb("#2b2620");
  const METAL = ["#4a5261", "#768094", "#a8b2c4", "#e3e8f0"].map(rgb);
  const KEY = ["#1c1d26", "#313342", "#50546b"].map(rgb);
  const LAMP = ["#7a500c", "#d9921e", "#ffe366", "#ffffff"].map(rgb);
  const FOOT = rgb("#18161f");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function scene(f) {
    // Mechanical staccato ratchet tick every 6 frames! ("カタカタと小刻みに伸びる")
    const stepIdx = Math.floor(f / 6); // 0..7
    const sub = f % 6;
    const clack = sub === 0 ? 1 : 0; // crisp 1px mechanical typing snap
    const lampOn = sub < 2;
    const reelAng = stepIdx * 0.785; // visible notch click every 6 frames!
    const oy = clack;

    // 1. Cream paper tape feed spool perched on top-back of housing
    part(() => {
      rect(14, 18 + oy, 3, 7, METAL[1]);
      rect(24, 18 + oy, 3, 7, METAL[0]);
      ell(20.5, 17 + oy, 6.2, 6.2, (x, y, u, v, d) => {
        if (d < 0.14) return METAL[2];
        const a = Math.atan2(v, u) + reelAng;
        const spoke = Math.abs(Math.sin(a * 2)) < 0.16;
        if (d < 0.42 && spoke) return PAPER[0];
        if (d > 0.85) return PAPER[0];
        if (u + v < -0.3) return PAPER[3];
        if (u + v < 0.3) return PAPER[2];
        return PAPER[1];
      });
    }, K);

    // 2. Heavy dark forest-green enameled metal teletype housing
    part(() => {
      // Sturdy rubber leveling feet at bottom
      rect(9, 53, 6, 4, FOOT);
      rect(34, 53, 6, 4, FOOT);

      // Stepped main body housing box
      poly([[7, 25 + oy], [10, 21 + oy], [38, 21 + oy], [41, 25 + oy], [41, 41 + oy], [44, 46 + oy], [44, 54 + oy], [6, 54 + oy], [6, 44 + oy]], (x, y) => {
        if (y <= 22 + oy) return GRN[5];
        if (y <= 25 + oy) return GRN[4];
        if (x >= 38) return GRN[0];
        if (x >= 33) return GRN[1];
        if (x <= 10) return GRN[4];
        return y < 40 + oy ? GRN[3] : GRN[2];
      });
      // Glossy top-edge specular highlight rim
      rect(11, 22 + oy, 26, 2, GRN[5]);
      // Side recessed tape-exit metal chute slot on right side
      rect(38, 30 + oy, 4, 10, METAL[0]);
      rect(39, 31 + oy, 2, 8, METAL[2]);

      // Small glass viewing pane revealing internal spinning type wheel!
      rect(12, 26 + oy, 19, 8, IN_G);
      rect(13, 27 + oy, 17, 6, (x, y) => {
        if (x === 14 || x === 15) return METAL[2];
        const notch = (x + stepIdx) % 3 === 0;
        if (y >= 29 + oy && y <= 31 + oy) return notch ? METAL[3] : METAL[1];
        return rgb("#16211c");
      });
      // Crisp tiny diagonal glass reflection glint
      px(14, 27 + oy, W); px(15, 28 + oy, W);

      // Classic embossed cream nameplate bar
      rect(12, 36 + oy, 14, 3, PAPER[2]);
      rect(13, 37 + oy, 10, 1, INK);

      // Amber-gold typing status lamp & tiny toggle switch
      ell(32, 37.5 + oy, 2.2, 2.2, (x, y, u, v) => {
        if (lampOn) return u + v < 0 ? LAMP[3] : LAMP[2];
        return u + v < 0 ? LAMP[1] : LAMP[0];
      });
      if (lampOn) {
        glints.push([32, 34 + oy, LAMP[2]], [35, 37 + oy, LAMP[2]], [32, 37 + oy, W]);
      }

      // Slanted compact front dark keyboard deck (3 crisp rows of vintage keys!)
      rect(8, 43 + oy, 33, 9, IN_G);
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 8; k++) {
          const kx = 10 + k * 3.7 + (r % 2) * 1.1;
          const ky = 44 + r * 2.5 + oy;
          // Spacebar look on bottom center row
          if (r === 2 && k >= 2 && k <= 5) {
            rect(18, ky, 14, 2, k === 2 ? KEY[2] : KEY[1]);
            continue;
          }
          // Single key taps briefly in sync with staccato print tick!
          const pressed = clack && ((stepIdx * 3 + k + r) % 7 === 0);
          px(kx, ky + (pressed ? 1 : 0), pressed ? KEY[0] : KEY[2]);
          px(kx + 1, ky + (pressed ? 1 : 0), KEY[1]);
        }
      }
      // Subtle lower bevel highlight
      rect(7, 53 + oy, 36, 1, GRN[1]);
    }, K);

    // 3. Long cream ticker paper tape advancing outward in staccato ticks ("カタカタと小刻みに伸びる")!
    // Tape grows noticeably rightward across the 8-step sequence (min 14px -> max 22px -> ripples!)
    const grow = [0, 2, 4, 6, 8, 9, 10, 11][stepIdx];
    const tapeLen = 13 + grow * 0.72; // extends safely up to x = 40 + 21 = 61 (zero edge touch!)
    part(() => {
      const n = Math.ceil(tapeLen * 2);
      for (let i = 0; i <= n; i++) {
        const s = (i / n) * tapeLen;
        const t = s / tapeLen;
        const tx = 40 + s;
        // Graceful S-ribbon curl drifting outward-right then softly dipping!
        const curlY = Math.sin(t * Math.PI * 1.4 - stepIdx * 0.35) * 1.8 + Math.pow(t, 2.2) * 5.2;
        const ty = 32 + curlY;
        const thick = 6;
        for (let dy = 0; dy < thick; dy++) {
          const y = ty + dy;
          let col = dy === 0 ? PAPER[3] : dy === thick - 1 ? PAPER[0] : PAPER[2];
          if (t > 0.8 && dy > 2) col = PAPER[1];
          // Crisp tiny dark printed Morse dot-dash ticker pattern marching outward!
          const uPrint = Math.round(s - stepIdx * 2);
          if (dy === 2 || dy === 3) {
            const ptn = ((uPrint + 96) % 7);
            if ((dy === 2 && (ptn === 0 || ptn === 2 || ptn === 3)) ||
                (dy === 3 && (ptn === 4 || ptn === 5))) {
              if (s > 1.5 && s < tapeLen - 1.5) col = INK;
            }
          }
          px(tx, y, col);
        }
      }
      // Subtle crisp dark cut-zig edge at very end of curling paper tape
      const ex = Math.round(40 + tapeLen);
      const ey = Math.round(32 + Math.sin(Math.PI * 1.4 - stepIdx * 0.35) * 1.8 + 5.2);
      for (let dy = 0; dy < 6; dy += 2) px(ex, ey + dy, PAPER[0]);
    }, K);

    // Subtle mechanical clack shock-ticks near exit chute on impact frames
    if (sub < 2) {
      glints.push([42, 28, W], [44, 27, PAPER[3]], [43, 40, PAPER[2]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desktop_telegraph_printer_16bit;
},
function(){
const spiral_coil_binding_comb_16bit = (() => {
  // 製本用の青い螺旋リング綴じ具 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#0d1e38");
  const W = rgb("#ffffff");
  const BACK = ["#092547", "#0f3d73", "#18599e", "#267bc7"].map(rgb);
  const FRONT = ["#0f4880", "#1972bd", "#30a1eb", "#66ccff", "#a8e6ff", "#e8f9ff"].map(rgb);
  const END_CAP = ["#0a2f57", "#1e79c4", "#70d1ff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 7) return;
    const r = [0, 1, 2, 3, 2, 1, 0][t];
    glints.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? FRONT[4] : W;
      glints.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      glints.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  function scene(f) {
    // True 3D diagonal spiral helix running cleanly from lower-left to upper-right!
    const x0 = 13, y0 = 51;
    const x1 = 55, y1 = 16;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    // Axis unit vector (ax, ay) and perpendicular radial vector (pxv, pyv)
    const ax = dx / L, ay = dy / L;
    const pxv = -ay, pyv = ax;

    const turns = 5.6;
    const radius = 10.6;
    const tubeR = 1.65;
    const steps = 420;
    // Glossy white highlight pulse sliding smoothly end-to-end along the helix!
    const shineT = -0.14 + (f / 48) * 1.28;

    // Sample all helix points with real 3D depth (z < 0 back arc, z >= 0 front arc)
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * turns * Math.PI * 2;
      const rOff = Math.cos(theta) * radius;
      const z = Math.sin(theta); // -1 backmost, +1 frontmost
      // Tiny perspective compression along axis gives rich 3D tunnel depth
      const sx = x0 + dx * t + pxv * rOff;
      const sy = y0 + dy * t + pyv * rOff;
      pts.push({ t, sx, sy, z, rOff, theta });
    }

    // 1. Back half of every spiral coil ring drawn FIRST in deep ocean-blue shadow
    part(() => {
      for (const p of pts) {
        if (p.z > 0.04) continue;
        // Distance to traveling white sheen pulse
        const sd = Math.abs(p.t - shineT);
        const lit = Math.max(0, 1 - sd / 0.08);
        ell(p.sx, p.sy, tubeR, tubeR, (x, y, u, v, d) => {
          const tubeLit = -0.45 * u - 0.55 * v + lit * 0.5;
          if (tubeLit > 0.65) return BACK[3];
          if (tubeLit > 0.1) return BACK[2];
          if (tubeLit > -0.35) return BACK[1];
          return BACK[0];
        });
      }
    }, K);

    // 2. Front half of every spiral coil ring drawn ON TOP with crisp inner dark-blue border!
    for (let turnIdx = 0; turnIdx < turns; turnIdx++) {
      part(() => {
        for (const p of pts) {
          if (p.z < -0.04) continue;
          const idx = Math.floor(p.theta / (Math.PI * 2));
          if (idx !== turnIdx) continue;
          const sd = Math.abs(p.t - shineT);
          const coreShine = sd < 0.045;
          const softShine = sd < 0.11;
          ell(p.sx, p.sy, tubeR + 0.1, tubeR + 0.1, (x, y, u, v, d) => {
            // Smooth round cylindrical plastic shading with crisp white sheen wave!
            const rim = -0.48 * u - 0.58 * v + p.z * 0.35;
            if (coreShine && rim > -0.15) return W;
            if (coreShine) return FRONT[5];
            if (softShine && rim > 0.25) return W;
            if (softShine && rim > -0.25) return FRONT[4];
            if (rim > 0.62) return FRONT[5];
            if (rim > 0.32) return FRONT[4];
            if (rim > 0.02) return FRONT[3];
            if (rim > -0.28) return FRONT[2];
            if (rim > -0.58) return FRONT[1];
            return FRONT[0];
          });
        }
      }, K);
    }

    // Crisp cut tube cross-section ends (bottom-left start & top-right finish)
    const pStart = pts[0], pEnd = pts[pts.length - 1];
    part(() => {
      ell(pStart.sx, pStart.sy, tubeR, tubeR, (x, y, u, v) => u + v < 0 ? END_CAP[2] : END_CAP[1]);
      ell(pEnd.sx, pEnd.sy, tubeR, tubeR, (x, y, u, v) => u + v < -0.2 ? END_CAP[2] : END_CAP[0]);
    }, K);

    // Sparkling star riding smoothly along the traveling white sheen crest!
    const cl = Math.max(0.03, Math.min(0.97, shineT));
    const sp = pts[Math.round(cl * steps)];
    if (shineT > 0.02 && shineT < 0.98) {
      glints.push([Math.round(sp.sx), Math.round(sp.sy), W]);
      for (const [dx1, dy1] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        glints.push([Math.round(sp.sx) + dx1, Math.round(sp.sy) + dy1, W]);
      }
      for (const [dx2, dy2] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
        glints.push([Math.round(sp.sx) + dx2, Math.round(sp.sy) + dy2, FRONT[4]]);
      }
    }
    // Gentle bonus twinkle bursts as sheen passes key points
    twinkle(f, 12, 21, 40);
    twinkle(f, 26, 36, 29);
    twinkle(f, 38, 47, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiral_coil_binding_comb_16bit;
},
function(){
const hand_shadow_bird_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const INNER = col("#6e352d");
  const SKIN = ["#944d3e", "#bc6d55", "#dc9070", "#f2b893", "#ffdbc0"].map(col);
  const PALM_SHADOW = ["#824136", "#a85c48", "#c97d60"].map(col);
  const NAIL = col("#ffe8db");
  const CREASE = col("#8e4a3d");
  const SWOOSH = col("#fff4cf");
  const SWOOSH_EDGE = col("#d49c62");
  const SPARK = col("#ffe885");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(x0, x1) - R), maxX = Math.ceil(Math.max(x0, x1) + R);
    const minY = Math.floor(Math.min(y0, y1) - R), maxY = Math.ceil(Math.max(y0, y1) + R);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (w * w + 0.001)));
        const l = (-0.42 * ex - 0.58 * ey) / (w || 1) * 0.65 + nz * 0.55;
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.3 * ramp.length)));
        px(x, y, ramp[idx]);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx;
        const v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const l = -0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.42 * ramp.length)));
        px(x, y, ramp[idx]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
            prev[i] = line;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function fxPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) fx[iy * S + ix] = c;
  }
  function drawStar(x, y, r) {
    if (r < 0) return;
    fxPx(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPARK : W;
      fxPx(x - k, y, c); fxPx(x + k, y, c); fxPx(x, y - k, c); fxPx(x, y + k, c);
    }
  }

  function drawWing(side, flap, bob) {
    // side: -1 left hand, +1 right hand
    const cx = 34 + side * 6.5;
    const cy = 37 + bob;
    const angBase = -0.32 + flap * 0.54;
    const specs = [
      { ox: 1, oy: 5, len: 10.5, r0: 2.9, r1: 2.1, da: 0.42 },  // pinky
      { ox: 1.8, oy: 1.8, len: 13.8, r0: 3.1, r1: 2.3, da: 0.22 }, // ring
      { ox: 2.4, oy: -1.6, len: 15.2, r0: 3.3, r1: 2.4, da: 0.02 }, // middle
      { ox: 1.8, oy: -4.8, len: 13.5, r0: 3.2, r1: 2.3, da: -0.20 } // index
    ];
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const a = angBase + sp.da + flap * 0.08 * (3 - i);
      const x0 = cx + side * sp.ox;
      const y0 = cy + sp.oy;
      const x1 = x0 + side * Math.cos(a) * sp.len;
      const y1 = y0 + Math.sin(a) * sp.len;
      const ramp = i === 0 ? PALM_SHADOW : SKIN;
      part(() => {
        cap(x0, y0, x1, y1, sp.r0, sp.r1, ramp);
        const mx = x0 + (x1 - x0) * 0.42, my = y0 + (y1 - y0) * 0.42;
        px(mx, my - 1, SKIN[4]);
        const nx = x0 + (x1 - x0) * 0.86, ny = y0 + (y1 - y0) * 0.86;
        px(nx, ny, NAIL);
        px(nx + side * 0.5, ny - 0.8, NAIL);
      }, INNER);
    }
  }

  function drawPalm(side, bob, flap) {
    const px0 = 34 + side * 6.5;
    const py0 = 39 + bob;
    part(() => {
      cap(34 + side * 3.0, 48 + bob * 0.5, 34 + side * 4.6, 42.5 + bob * 0.8, 4.2, 4.8, PALM_SHADOW);
      ell(px0, py0, 6.8, 7.6, SKIN, side * (-0.32 + flap * 0.12));
      px(px0 - side * 2, py0 + 2, CREASE);
      px(px0 - side * 1, py0 + 3, CREASE);
      px(px0, py0 + 3, CREASE);
      px(px0 + side * 1, py0 + 1, CREASE);
      px(px0 + side * 2, py0, CREASE);
      px(px0 - side * 2, py0 - 2, SKIN[4]);
      px(px0 - side * 3, py0 - 1, SKIN[4]);
    }, INNER);
  }

  function drawScene(f) {
    // 4 smooth flaps per 48 frames (every 12 frames = 1 sec)
    const ph = (f % 12) / 12 * Math.PI * 2;
    const flap = Math.sin(ph);
    const bob = -Math.sin(ph + 0.3) * 2.2;

    // Back wrist join / slight shadow bridge
    ell(34, 46 + bob * 0.6, 6.2, 5.0, PALM_SHADOW);

    // Draw wrists/palms and 4 flapping wing fingers for each hand
    drawWing(-1, flap, bob);
    drawWing(1, flap, bob);
    drawPalm(-1, bob, flap);
    drawPalm(1, bob, flap);

    // Interlocked thumbs forming the bird's cute body/neck heart cross
    part(() => {
      cap(27, 42 + bob, 36.5, 31 + bob, 3.6, 3.0, SKIN);
      px(36, 30 + bob, NAIL);
      px(37, 30 + bob, NAIL);
      px(31, 35 + bob, SKIN[4]);
      px(32, 34 + bob, SKIN[4]);
    }, INNER);
    part(() => {
      cap(41, 42 + bob, 31.5, 31 + bob, 3.6, 3.0, SKIN);
      px(31, 30 + bob, NAIL);
      px(32, 30 + bob, NAIL);
      px(34, 34 + bob, SKIN[4]);
      px(35, 35 + bob, SKIN[4]);
    }, INNER);
    // Tiny cute thumb-overlap crease line so interlocking is unmistakably readable
    px(33, 35 + bob, INNER);
    px(34, 36 + bob, INNER);
    px(34, 37 + bob, INNER);
    px(33, 38 + bob, INNER);

    // Subtle tiny curved "head/beak" thumb tip peek accent shadow? Keep purely hands + playful motion lines!
    // Wing flap swoosh arcs on crisp motion peaks
    const swoo = Math.abs(Math.cos(ph));
    if (swoo > 0.52) {
      const dir = Math.cos(ph) > 0 ? 1 : -1;
      const wy = Math.round(dir > 0 ? 23 + bob : 43 + bob);
      for (const side of [-1, 1]) {
        const bx = 34 + side * 21;
        fxPx(bx, wy, SWOOSH);
        fxPx(bx + side, wy + dir, SWOOSH);
        fxPx(bx + side, wy + dir * 2, SWOOSH);
        if (swoo > 0.78) {
          fxPx(bx - side * 2, wy + dir * 3, SWOOSH_EDGE);
          fxPx(bx - side, wy + dir * 4, SWOOSH);
          fxPx(bx, wy + dir * 5, SWOOSH);
        }
      }
    }

    // Playful tiny sparkle stars above bird wings
    const t1 = f % 24;
    if (t1 < 8) drawStar(34, 18, [0, 1, 2, 2, 1, 1, 0, 0][t1]);
    const t2 = (f + 12) % 24;
    if (t2 < 6) drawStar(18, 20, [0, 1, 1, 2, 1, 0][t2]);
    const t3 = (f + 6) % 24;
    if (t3 < 6) drawStar(50, 20, [0, 1, 2, 1, 1, 0][t3]);
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) {
          screen[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (fx[i]) screen[i] = fx[i];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.fill(0);
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return hand_shadow_bird_16bit;
},
function(){
const vintage_mobile_coffee_van_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const mist = [];
  const glints = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const AQUA = ["#1f5878", "#327fa3", "#52acc9", "#83d2e8", "#bceef7"].map(col);
  const CREAM = ["#b09e89", "#d4c6b0", "#ede3d1", "#faf4e8", "#fffdf7"].map(col);
  const GLASS = ["#243d59", "#3c6487", "#6ca1c4", "#a8d8f0"].map(col);
  const TIRE = ["#16131c", "#292433", "#40394d"].map(col);
  const STEEL = ["#626d82", "#8d9ab0", "#bcc7d9", "#eaf0f7"].map(col);
  const WOOD = ["#5e341d", "#8c512c", "#ba7543"].map(col);
  const INT = col("#2e1c24");
  const LAMP = col("#ffe278");
  const LAMP_HOT = col("#fff7c7");
  const RED = col("#d4464e");
  const BRASS = ["#7d5618", "#b88228", "#e8b948", "#fff09c"].map(col);
  const COFFEE = col("#542815");
  const MIST_FILL = col("#f5f8ff");
  const MIST_EDGE = col("#8f9ab8");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.4) / 1.4 * ramp.length)))]);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    let minY = 999, maxY = -999;
    for (const q of p) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y - 0.01) !== (b[1] > y - 0.01)) {
          xs.push(a[0] + (y - 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function addSteam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 10 >= 6) continue;
      const sx = Math.round(x + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 3) mist.push([sx + 1, Math.round(y - k)]);
    }
  }

  function drawScene(f) {
    // Cozy tiny idle bob every 24 frames (roof ornament stays smooth)
    const bob = (f % 16 === 6 || f % 16 === 7) ? 1 : 0;

    // Ground soft oval contact shadow
    ell(34, 59, 25, 2.2, col("#30253a"));

    // Roof coffee cup ornament on brass pedestal
    part(() => {
      rect(34, 21 + bob, 4, 3, BRASS[1]);
      px(35, 21 + bob, BRASS[3]);
      // mug saucer
      rect(30, 19 + bob, 12, 2, CREAM[1]);
      rect(31, 18 + bob, 10, 1, CREAM[4]);
      // mug body
      poly([[31, 12 + bob], [41, 12 + bob], [40, 18 + bob], [32, 18 + bob]], CREAM[3]);
      rect(31, 12 + bob, 3, 6, CREAM[4]);
      rect(38, 12 + bob, 2, 6, CREAM[1]);
      rect(32, 13 + bob, 8, 1, COFFEE);
      // cute coffee stripe
      rect(32, 15 + bob, 7, 1, AQUA[2]);
      // handle
      rect(41, 13 + bob, 2, 1, CREAM[2]);
      rect(42, 14 + bob, 1, 2, CREAM[2]);
      rect(41, 16 + bob, 2, 1, CREAM[1]);
    }, K);

    // Main retro rounded van body
    part(() => {
      // cream upper cabin
      for (let y = 24; y <= 39; y++) {
        const inset = y < 27 ? 27 - y : 0;
        const x0 = 13 + (y < 32 ? Math.round((32 - y) * 0.9) : 0) + (y < 27 ? inset : 0);
        const x1 = 58 - inset;
        const c = y < 26 ? CREAM[4] : y < 30 ? CREAM[3] : y < 37 ? CREAM[2] : CREAM[1];
        for (let x = x0; x <= x1; x++) px(x, y + bob, c);
      }
      // retro roof dome trim
      rect(22, 23 + bob, 34, 1, CREAM[4]);
      // rounded aqua lower body
      for (let y = 39; y <= 53; y++) {
        const noseCurve = y < 44 ? Math.round((44 - y) * 0.45) : 0;
        const botCut = y > 51 ? y - 51 : 0;
        const x0 = 7 + noseCurve + botCut;
        const x1 = 59 - botCut;
        const c = y < 42 ? AQUA[3] : y < 47 ? AQUA[2] : y < 51 ? AQUA[1] : AQUA[0];
        for (let x = x0; x <= x1; x++) px(x, y + bob, c);
      }
      // glossy front nose rounding highlight
      rect(11, 39 + bob, 14, 1, AQUA[4]);
      rect(9, 41 + bob, 8, 1, AQUA[4]);
      // chrome beltline stripe separating cream & aqua
      rect(9, 39 + bob, 50, 2, STEEL[2]);
      rect(10, 39 + bob, 48, 1, STEEL[3]);
      // retro rounded aqua V-accent on front
      seg(10, 41 + bob, 19, 48 + bob, AQUA[4]);
      seg(10, 42 + bob, 19, 49 + bob, AQUA[0]);

      // Windshield (front left)
      poly([[19, 27 + bob], [25, 27 + bob], [25, 37 + bob], [13, 37 + bob]], GLASS[1]);
      poly([[19, 28 + bob], [24, 28 + bob], [24, 36 + bob], [15, 36 + bob]], GLASS[2]);
      seg(18, 28 + bob, 15, 34 + bob, GLASS[3]);
      seg(19, 28 + bob, 16, 34 + bob, W);

      // Door panel seam + chrome handle
      seg(26, 27 + bob, 26, 52 + bob, AQUA[0]);
      rect(23, 42 + bob, 3, 1, STEEL[3]);

      // Side serving hatch recess (dark warm interior)
      rect(29, 27 + bob, 25, 13, INT);
      // Warm breathing interior lamp glow
      const warm = Math.sin(f * Math.PI / 12) > 0;
      rect(34, 28 + bob, 14, 2, warm ? LAMP_HOT : LAMP);
      rect(31, 30 + bob, 21, 5, col("#4f302e"));
      // tiny espresso machine inside right
      rect(44, 31 + bob, 7, 6, STEEL[1]);
      rect(45, 31 + bob, 5, 2, STEEL[3]);
      rect(46, 34 + bob, 3, 1, K);
      // wood counter shelf
      rect(28, 37 + bob, 27, 2, WOOD[2]);
      rect(28, 39 + bob, 27, 1, WOOD[0]);
      // cute coffee cup visible on counter!
      rect(33, 33 + bob, 5, 4, W);
      rect(37, 34 + bob, 1, 2, CREAM[1]);
      rect(34, 34 + bob, 3, 1, RED);
      // tiny second cup
      rect(40, 34 + bob, 4, 3, AQUA[4]);
      rect(40, 35 + bob, 3, 1, CREAM[3]);

      // cute side menu chalkboard decal on lower aqua side
      rect(32, 43 + bob, 16, 7, col("#24212e"));
      rect(33, 44 + bob, 14, 5, col("#343140"));
      rect(34, 45 + bob, 7, 1, CREAM[3]);
      rect(34, 47 + bob, 5, 1, LAMP);
      rect(43, 45 + bob, 3, 3, RED);

      // front glowing headlight & turn indicator
      ell(8, 46 + bob, 2.2, 2.8, STEEL[2]);
      ell(7.5, 46 + bob, 1.4, 2.0, LAMP);
      px(7, 45 + bob, LAMP_HOT);
      rect(8, 50 + bob, 3, 1, col("#ff9b38"));
      // rear taillight
      rect(57, 47 + bob, 2, 4, RED);
      px(58, 47 + bob, col("#ff8d94"));
      // front & rear chrome bumpers
      rect(5, 51 + bob, 6, 2, STEEL[3]);
      rect(5, 53 + bob, 5, 1, STEEL[0]);
      rect(57, 52 + bob, 4, 2, STEEL[3]);
    }, K);

    // Propped-open upward side hatch awning (lifting proudly outward!)
    part(() => {
      poly([[29, 26 + bob], [54, 26 + bob], [57, 21 + bob], [26, 21 + bob]], AQUA[2]);
      rect(27, 22 + bob, 29, 1, AQUA[4]);
      rect(28, 24 + bob, 27, 1, CREAM[3]);
      // scalloped cute red & cream awning edge under hatch
      for (let x = 27; x <= 54; x += 4) {
        rect(x, 25 + bob, 2, 2, ((x - 27) / 4) % 2 === 0 ? RED : CREAM[4]);
      }
    }, K);
    // Struts holding open hatch
    seg(29, 27 + bob, 28, 35 + bob, STEEL[2]);
    seg(54, 27 + bob, 55, 35 + bob, STEEL[2]);

    // Tiny fluttering cafe pennant on hatch corner
    const fl = Math.round(Math.sin(f * Math.PI / 6));
    px(56, 22 + bob, RED);
    px(57, 22 + bob + (fl > 0 ? 1 : 0), RED);
    px(58, 22 + bob + fl, col("#ff858a"));

    // Two retro rounded wheels with chrome hubcaps
    for (const wx of [18, 48]) {
      part(() => {
        ell(wx, 53, 6.2, 6.2, TIRE);
        ell(wx, 53, 3.3, 3.3, STEEL);
        ell(wx, 53, 1.5, 1.5, STEEL[3]);
        px(wx - 1, 52, W);
      }, K);
    }

    // Running specular glint across roof/body
    const gx = (f % 48) * 1.6 - 4;
    if (gx >= 12 && gx <= 56) {
      glints.push([Math.round(gx), 25 + bob, W]);
      glints.push([Math.round(gx) + 1, 25 + bob, AQUA[4]]);
    }

    // Fragrant white steam rising softly from the roof coffee ornament
    addSteam(35, 11 + bob, 7, f, 0);
    addSteam(38, 11 + bob, 6, f, 2);
    // Subtle tiny coffee aroma wisp from the counter coffee cup
    if ((f % 16) < 10) {
      const sy = 32 + bob - Math.floor((f % 16) / 3);
      mist.push([35, sy]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !screen[y * S + x]) screen[y * S + x] = MIST_EDGE;
      }
    }
    for (const m of mist) {
      if (m[0] > 1 && m[1] > 1 && m[0] < S - 2 && m[1] < S - 2) screen[m[1] * S + m[0]] = MIST_FILL;
    }
    for (const gl of glints) {
      if (gl[0] > 1 && gl[1] > 1 && gl[0] < S - 2 && gl[1] < S - 2) screen[gl[1] * S + gl[0]] = gl[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    mist.length = 0;
    glints.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return vintage_mobile_coffee_van_16bit;
},
function(){
const plaza_misting_arch_gate_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const drops = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const PIPE = ["#1d5175", "#2d7ca6", "#50add1", "#85d8f0", "#cef4ff"].map(col);
  const JOINT = ["#47566e", "#7083a1", "#a3b5cc", "#dce6f2"].map(col);
  const BASE = ["#3d495e", "#5d6e87", "#889ab5", "#b9c8db"].map(col);
  const NOZ = col("#f0c85c");
  const NOZ_D = col("#9c6d1b");
  const MIST = col("#f5fbff");
  const MIST_BLUE = col("#bdeeff");
  const MIST_EDGE = col("#7b9ec2");
  const SIGN = ["#1e6fa3", "#389ed4", "#6fd0f5"].map(col);
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.52 * ex - 0.85 * ey) / (w || 1);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.95) / 1.9 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  // Precompute 5 nozzle positions along inner arch curve
  const nozzles = [];
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + 0.35 + i * ((Math.PI - 0.7) / 4);
    nozzles.push([34 + Math.cos(a) * 19.5, 34 + Math.sin(a) * 20.5, a]);
  }

  function drawScene(f) {
    // Soft ground shadow bars under the two gate bases
    for (const bx of [13, 55]) {
      rect(bx - 7, 59, 14, 2, col("#342840"));
    }

    // Back arch brace subtle depth pipe for 3D park structure
    part(() => {
      for (let i = 0; i <= 32; i++) {
        const a = Math.PI + (i / 32) * Math.PI;
        const x = 34 + Math.cos(a) * 21.5;
        const y = 34 + Math.sin(a) * 22.5;
        cap(x + 2, y + 1, x + 2, y + 1, 2.0, 2.0, JOINT);
      }
      cap(15, 34, 15, 56, 2.0, 2.0, JOINT);
      cap(57, 34, 57, 56, 2.0, 2.0, JOINT);
    }, K);

    // Front main sky-blue arch gate pipe
    part(() => {
      for (let i = 0; i < 40; i++) {
        const a0 = Math.PI + (i / 40) * Math.PI;
        const a1 = Math.PI + ((i + 1) / 40) * Math.PI;
        cap(
          34 + Math.cos(a0) * 21, 34 + Math.sin(a0) * 22,
          34 + Math.cos(a1) * 21, 34 + Math.sin(a1) * 22,
          3.1, 3.1, PIPE
        );
      }
      // Left & right vertical pillars
      cap(13, 34, 13, 55, 3.1, 3.1, PIPE);
      cap(55, 34, 55, 55, 3.1, 3.1, PIPE);
      // Small horizontal side tie-bars linking front & back pipes
      for (const ty of [40, 48]) {
        rect(14, ty, 3, 2, JOINT[2]);
        rect(54, ty, 3, 2, JOINT[1]);
      }
    }, K);

    // Metal coupling collars on arch (snug rounded fit)
    for (const [cx, cy] of [[13, 34], [55, 34], [19, 20], [49, 20]]) {
      part(() => {
        rect(cx - 2, cy - 1, 5, 3, JOINT[1]);
        rect(cx - 1, cy - 2, 3, 1, JOINT[3]);
        px(cx - 1, cy + 1, JOINT[0]);
        px(cx + 1, cy + 1, JOINT[0]);
      }, K);
    }

    // Little cooling snowflake emblem plaque at crown of the arch
    part(() => {
      rect(29, 8, 11, 8, SIGN[1]);
      rect(30, 9, 9, 6, SIGN[2]);
      rect(30, 8, 9, 1, PIPE[4]);
      // Crisp pixel snowflake
      px(34, 10, W); px(34, 11, MIST_BLUE); px(34, 12, W); px(34, 13, MIST_BLUE); px(34, 14, W);
      px(32, 12, W); px(33, 12, MIST_BLUE); px(35, 12, MIST_BLUE); px(36, 12, W);
      px(32, 10, W); px(36, 10, W); px(32, 14, W); px(36, 14, W);
    }, K);

    // Sturdy anchored base plates with bolts
    for (const bx of [13, 55]) {
      part(() => {
        rect(bx - 5, 53, 11, 4, BASE[1]);
        rect(bx - 4, 53, 9, 1, BASE[3]);
        rect(bx - 6, 56, 13, 3, BASE[0]);
        rect(bx - 5, 56, 11, 1, BASE[2]);
        px(bx - 4, 57, BASE[3]);
        px(bx + 4, 57, BASE[3]);
      }, K);
    }

    // Brass mist nozzles inside arch
    for (const [nx, ny, a] of nozzles) {
      const ix = nx - Math.cos(a) * 1.8;
      const iy = ny - Math.sin(a) * 1.8;
      px(ix, iy, NOZ);
      px(nx, ny, NOZ_D);
    }

    // Fine white cooling mist particles drifting down from all 5 nozzles
    const breeze = Math.sin(f * Math.PI / 24) * 2.0;
    for (let n = 0; n < nozzles.length; n++) {
      const [nx, ny] = nozzles[n];
      const ox = nx - Math.cos(nozzles[n][2]) * 2.2;
      const oy = ny - Math.sin(nozzles[n][2]) * 2.2;
      for (let p = 0; p < 14; p++) {
        const life = ((f * 1.5 + p * 3.43 + n * 7.1) % 48) / 48;
        const spread = ((p % 3) - 1) * (1.0 + life * 4.8) + Math.sin(life * 8 + n + p) * 1.3;
        const mx = Math.round(ox + spread + breeze * life);
        const my = Math.round(oy + 1 + life * (49 - oy + 6));
        if (my < 16 || my > 57 || mx < 17 || mx > 51) continue;
        const c = life > 0.72 ? MIST_BLUE : (p % 2 === 0 ? W : MIST);
        drops.push([mx, my, c, life < 0.42 && p % 2 === 0]);
        if (life < 0.34 && p % 2 === 0) {
          drops.push([mx + 1, my, MIST, false]);
        }
      }
    }

    // Tiny cool mist twinkle stars drifting inside the gate
    for (let s = 0; s < 3; s++) {
      const t = (f + s * 16) % 24;
      if (t < 8) {
        const sx = 24 + s * 10 + Math.round(Math.sin(s * 2 + f * 0.1) * 2);
        const sy = 26 + ((s * 9 + t) % 22);
        drops.push([sx, sy, W, true]);
        if (t >= 2 && t <= 5) {
          drops.push([sx - 1, sy, MIST_BLUE, false]);
          drops.push([sx + 1, sy, MIST_BLUE, false]);
          drops.push([sx, sy - 1, MIST_BLUE, false]);
          drops.push([sx, sy + 1, MIST_BLUE, false]);
        }
      }
    }

    // Soft cool mist puff clusters at bottom center above ground
    for (let k = 0; k < 6; k++) {
      const cx = 21 + k * 5 + Math.round(Math.sin(f * Math.PI / 12 + k) * 1.4);
      const cy = 56 + (k % 2);
      drops.push([cx, cy, k % 2 === 0 ? MIST : MIST_BLUE, false]);
      drops.push([cx + 1, cy, MIST, false]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    // Delicate cool-blue rim around main mist droplets only so they stay crisp & airy
    for (const d of drops) {
      if (!d[3]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = d[0] + dx, y = d[1] + dy;
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !screen[y * S + x]) screen[y * S + x] = MIST_EDGE;
      }
    }
    for (const d of drops) {
      if (d[0] > 1 && d[1] > 1 && d[0] < S - 2 && d[1] < S - 2) screen[d[1] * S + d[0]] = d[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    drops.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return plaza_misting_arch_gate_16bit;
},
function(){
const electric_soup_blender_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const mist = [];
  const glints = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const WHITE = ["#98a2ba", "#bfc8db", "#e2e8f5", "#f5f8ff", "#ffffff"].map(col);
  const STEEL = ["#4c566b", "#6f7d94", "#98a7bd", "#c6d2e3", "#eff4fa"].map(col);
  const DARK = ["#222536", "#353b52", "#4e5773"].map(col);
  const LED_OFF = col("#1f5a99");
  const LED_ON = col("#4ab8ff");
  const LED_HOT = col("#ccf2ff");
  const MIST_FILL = col("#fff7ec");
  const MIST_EDGE = col("#9fa4c4");
  const STAR_C = col("#ffe791");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - u * u - v * v);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.4) / 1.4 * ramp.length)))]);
      }
    }
  }
  function tube(x0, x1, y, ramp) {
    const w = x1 - x0;
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const u = (x - x0) / (w || 1) * 2 - 1;
      const l = Math.cos((u + 0.35) * 1.15);
      px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(Math.max(0, l) * ramp.length)))]);
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function addSteam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 10 >= 6) continue;
      const sx = Math.round(x + Math.sin(k * 0.52 - f * Math.PI / 12 + seed) * 2.0);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k)]);
    }
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 2, 2, 1, 0, 0][t];
    glints.push([x, y, W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? STAR_C : W;
      glints.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawScene(f) {
    // Blending vibration cycles (active stirring bursts)
    const burst = Math.sin(f * Math.PI / 12) > -0.35;
    const vibX = burst ? ((f % 2 === 0) ? 1 : -1) : 0;
    const vibY = (burst && f % 4 === 0) ? 1 : 0;
    const cx = 33 + vibX;
    const oy = vibY;

    // Ground soft contact shadow (stationary)
    ell(33, 59, 13, 2.2, col("#30253a"));

    // Ergonomic curved white/silver side handle (behind main rim join)
    part(() => {
      rect(cx + 9, 25 + oy, 9, 3, WHITE[3]);
      rect(cx + 9, 27 + oy, 8, 1, WHITE[1]);
      rect(cx + 15, 27 + oy, 4, 21, WHITE[2]);
      rect(cx + 15, 27 + oy, 2, 20, WHITE[4]);
      rect(cx + 18, 28 + oy, 1, 19, WHITE[0]);
      rect(cx + 9, 45 + oy, 9, 3, WHITE[2]);
      rect(cx + 9, 47 + oy, 8, 1, WHITE[0]);
      // grip inner shadow
      rect(cx + 11, 28 + oy, 4, 1, STEEL[1]);
    }, K);

    // Tall sleek stainless-steel & white pot body
    part(() => {
      // Dark bottom rubber feet & heater base
      rect(cx - 10, 56 + oy, 5, 2, DARK[0]);
      rect(cx + 6, 56 + oy, 5, 2, DARK[0]);
      for (let y = 51; y <= 56; y++) {
        const w = y < 53 ? 11 : 12;
        tube(cx - w, cx + w, y + oy, DARK);
      }

      // Main cylindrical brushed stainless pitcher (slightly wider at bottom)
      for (let y = 30; y <= 51; y++) {
        const t = (y - 30) / 21;
        const hw = 10 + t * 2.1;
        tube(cx - hw, cx + hw, y + oy, STEEL);
        // extra crisp vertical specular reflection band
        px(cx - 5, y + oy, STEEL[4]);
        if (y % 2 === 0 || (f % 16) < 8) px(cx - 4, y + oy, W);
        // subtle horizontal brushed seam
        if (y === 48) {
          for (let x = Math.round(cx - hw + 1); x <= Math.round(cx + hw - 1); x++) {
            px(x, y + oy, STEEL[0]);
          }
        }
      }

      // Little volume measurement tick lines on steel body
      for (const my of [36, 40, 44]) {
        rect(cx + 4, my + oy, 3, 1, STEEL[0]);
        px(cx + 4, my + oy, STEEL[4]);
      }

      // Upper sleek white collar / control head
      for (let y = 20; y <= 30; y++) {
        const hw = y < 22 ? 10.6 : 11.2;
        tube(cx - hw, cx + hw, y + oy, WHITE);
      }
      // Subtle pouring spout lip on upper left
      rect(cx - 13, 21 + oy, 3, 3, WHITE[3]);
      rect(cx - 14, 21 + oy, 2, 1, WHITE[4]);
      rect(cx - 13, 23 + oy, 3, 1, WHITE[1]);

      // Small rounded lid top cap
      for (let y = 17; y <= 20; y++) {
        const hw = y === 17 ? 7 : y === 18 ? 9.5 : 10.5;
        tube(cx - hw, cx + hw, y + oy, WHITE);
      }
      // Tiny steam vent recessed slot on top lid
      rect(cx - 2, 17 + oy, 4, 1, DARK[0]);
      // Top steel accent ring
      tube(cx - 10, cx + 10, 20 + oy, STEEL);
      tube(cx - 11, cx + 11, 30 + oy, WHITE);
    }, K);

    // Glowing blue indicator bar & tiny control buttons on upper white head
    const pulse = (Math.sin(f * Math.PI / 12) + 1) * 0.5;
    const ledMain = pulse > 0.55 ? LED_HOT : pulse > 0.2 ? LED_ON : LED_OFF;
    const ledSide = pulse > 0.35 ? LED_ON : LED_OFF;
    // recessed bezel
    rect(cx - 5, 22 + oy, 10, 4, DARK[1]);
    // glowing blue LED strip
    rect(cx - 4, 23 + oy, 8, 2, ledSide);
    rect(cx - 2, 23 + oy, 4, 2, ledMain);
    px(cx - 1, 23 + oy, W);
    // tiny power/mode dots below strip
    rect(cx - 3, 27 + oy, 2, 1, STEEL[0]);
    rect(cx + 1, 27 + oy, 2, 1, STEEL[0]);

    // Sweet aroma steam curling smoothly upward from the top lid vent
    addSteam(cx - 1, 16 + oy, 9, f, 0);
    addSteam(cx + 2, 16 + oy, 7, f, 3);
    // Tiny cute sparkle glints near stainless surface & sweet steam
    twinkle(f, 10, 21, 15);
    twinkle(f, 34, 46, 33);

    // Tiny motion vibration lines on sides during stirring burst
    if (burst && f % 4 < 2) {
      glints.push([cx - 14, 38 + oy, STEEL[3]], [cx - 15, 40 + oy, W], [cx - 14, 42 + oy, STEEL[3]]);
      glints.push([cx + 20, 35 + oy, STEEL[3]], [cx + 21, 37 + oy, W], [cx + 20, 39 + oy, STEEL[3]]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !screen[y * S + x]) screen[y * S + x] = MIST_EDGE;
      }
    }
    for (const m of mist) {
      if (m[0] > 1 && m[1] > 1 && m[0] < S - 2 && m[1] < S - 2) screen[m[1] * S + m[0]] = MIST_FILL;
    }
    for (const gl of glints) {
      if (gl[0] > 1 && gl[1] > 1 && gl[0] < S - 2 && gl[1] < S - 2) screen[gl[1] * S + gl[0]] = gl[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    mist.length = 0;
    glints.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return electric_soup_blender_16bit;
},
function(){
const mikan_daifuku_half_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const MOCHI = ["#b7aec2", "#d4cde0", "#ebe6f2", "#f8f6fc", "#ffffff"].map(col);
  const ANKO = ["#c4b08c", "#dfd0ae", "#f2e7ca", "#fcf7e8"].map(col);
  const PITH = col("#fff6e0");
  const PITH_SH = col("#e3caa1");
  const RIND = ["#b53c07", "#d9570c", "#f57d18", "#ffa430"].map(col);
  const PULP = ["#b83b05", "#db5e0a", "#f58216", "#ffaa2e", "#ffd45c"].map(col);
  const SPARK = col("#fff094");
  const POWDER = col("#ffffff");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 0, 0][t];
    fx.push([x, y, W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPARK : W;
      fx.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawScene(f) {
    // Soft bouncy mochi squash & stretch (ぷにっと弾む!)
    const ph = (f / 24) * Math.PI * 2;
    const sq = Math.sin(ph) * 0.055;
    const bounceY = Math.round(Math.max(0, -Math.sin(ph)) * 1.5);
    const rx = 25.2 * (1 + sq);
    const ry = 21.0 * (1 - sq);
    const cx = 34;
    const cy = 37 + bounceY;

    // Ground soft oval contact shadow (gentle warm slate)
    ell(34, 57, 19 * (1 + sq * 0.5), 1.9, col("#5c4e66"));

    // Rounded pillowy back/top dome of white mochi behind the cross-section
    part(() => {
      ell(cx, cy - 2.0, rx * 1.0, ry * 0.98, MOCHI);
      // Soft rice flour dusting highlights on dome
      for (let i = 0; i < 16; i++) {
        const px0 = cx - 18 + (i * 11) % 36;
        const py0 = cy - ry + 2 + (i * 5) % 6;
        px(px0, py0, POWDER);
      }
    }, K);

    // Flat cut face showing chewy white mochi outer ring
    part(() => {
      ell(cx, cy + 2, rx * 0.94, ry * 0.84, MOCHI);
      // Inner soft edge rim on upper mochi cross-section
      for (let y = Math.floor(cy + 2 - ry * 0.84); y <= Math.ceil(cy + 2 + ry * 0.84); y++) {
        for (let x = Math.floor(cx - rx * 0.94); x <= Math.ceil(cx + rx * 0.94); x++) {
          const u = (x - cx) / (rx * 0.94);
          const v = (y - (cy + 2)) / (ry * 0.84);
          const d = u * u + v * v;
          if (d < 0.99 && d > 0.72) {
            px(x, y, v < 0.15 ? MOCHI[4] : MOCHI[2]);
          }
        }
      }
    }, col("#9c91ab"));

    // Creamy white bean paste (shiro-an) middle ring
    part(() => {
      ell(cx, cy + 2.2, rx * 0.77, ry * 0.70, ANKO);
      // tiny warm textured speckles inside shiro-an
      for (let i = 0; i < 20; i++) {
        const a = i * 1.9;
        const rr = 0.82 + (i % 3) * 0.04;
        px(cx + Math.cos(a) * rx * 0.7 * rr, cy + 2.2 + Math.sin(a) * ry * 0.64 * rr, i % 2 ? ANKO[3] : ANKO[0]);
      }
    }, col("#a89373"));

    // Whole fresh vibrant orange mikan slice right in the center!
    const mRx = rx * 0.61;
    const mRy = ry * 0.56;
    const mCy = cy + 2.4;
    part(() => {
      // Thin white pith ring around mikan
      ell(cx, mCy, mRx, mRy, PITH);
      // Thin vivid orange membrane ring just under pith
      ell(cx, mCy, mRx * 0.91, mRy * 0.90, RIND);

      // 8 juicy plump citrus segments radiating from center!
      const segs = 8;
      for (let y = Math.floor(mCy - mRy); y <= Math.ceil(mCy + mRy); y++) {
        for (let x = Math.floor(cx - mRx); x <= Math.ceil(cx + mRx); x++) {
          const u = (x - cx) / (mRx * 0.86);
          const v = (y - mCy) / (mRy * 0.85);
          const r = Math.sqrt(u * u + v * v);
          if (r > 1.0) continue;
          if (r < 0.14) {
            px(x, y, PITH);
            continue;
          }
          const ang = Math.atan2(v, u) + Math.PI;
          const pos = (ang / (Math.PI * 2)) * segs;
          const frac = pos - Math.floor(pos);
          // Crisp radial white pith lines dividing segments
          const lineW = 0.08 + (1 - r) * 0.06;
          if (frac < lineW || frac > 1 - lineW) {
            px(x, y, v > 0.2 ? PITH_SH : PITH);
            continue;
          }
          // Pulp gradient (deep near rim & bottom, bright glowing juicy core!)
          const light = -0.35 * u - 0.45 * v + (1 - r) * 0.48 + 0.35;
          // Sparkling individual pulp juice grain texture
          const cell = ((x * 7 + y * 13) & 3) === 0;
          const cell2 = ((x * 11 + y * 5 + Math.floor(f / 8)) & 7) === 0;
          let idx = Math.floor(light * PULP.length);
          if (cell) idx += 1;
          if (cell2 && light > 0.35) {
            px(x, y, W);
            continue;
          }
          idx = Math.max(0, Math.min(PULP.length - 1, idx));
          px(x, y, PULP[idx]);
        }
      }
      // Central crisp white pith dot + tiny shading
      ell(cx, mCy, 1.8, 1.5, PITH);
      px(cx + 1, mCy + 1, PITH_SH);
    }, col("#8c2d06"));

    // Crisp traveling juicy shine band across the orange cross-section
    const sh = (f % 32) - 8;
    for (let j = -6; j <= 6; j++) {
      const sx = Math.round(cx + sh + j * 0.6);
      const sy = Math.round(mCy + j);
      const u = (sx - cx) / (mRx * 0.78);
      const v = (sy - mCy) / (mRy * 0.78);
      if (u * u + v * v < 0.85 && (Math.abs(j) < 5)) {
        fx.push([sx, sy, PULP[4]]);
        if (Math.abs(j) <= 2) fx.push([sx, sy, W]);
      }
    }

    // Sparkly fresh juice glints on the citrus wedges and mochi rim
    twinkle(f, 4, 27, 36 + bounceY);
    twinkle(f, 22, 41, 41 + bounceY);
    twinkle(f, 36, 22, 23 + bounceY);
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mikan_daifuku_half_16bit;
}
]);

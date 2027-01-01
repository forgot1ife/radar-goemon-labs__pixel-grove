window.pixelBatch("9441-16bit",[
function(){
const char_red_mage_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function vgrad(ya, yb, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const t = (y - ya) / (yb - ya || 1);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor((1 - t) * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const RED = ["#5b1424", "#8f1e30", "#c42d3b", "#e8494c", "#ff7d6b"];
  const RED_D = ["#3e0e1a", "#661626", "#962232", "#bd2c3a"];
  const GOLD = ["#744214", "#ad6c1c", "#de9f2c", "#f9cf4c", "#fff09c"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#3b1d1c", "#633128", "#8f4a34", "#bc6d4a", "#dc956c"];
  const BOOT = ["#2d1a20", "#4d2c2d", "#74453a", "#9c634b"];
  const WHITE = ["#a9b0c6", "#dce2ee", "#f6f8ff", "#ffffff"];
  const BOOK = ["#3c1d28", "#5f2a38", "#873d4c"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const sway = Math.sin(ph - 0.7);
    const sway2 = Math.sin(ph - 1.4);
    const blink = (f === 22 || f === 23 || f === 45);
    const rapLift = Math.round(Math.sin(ph + 0.5) * 1.1);

    // Ground soft oval shadow
    ell(31, 61, 14, 2.6, "#8c82a0");

    // Back coat tail flaring behind
    part(() => {
      const dx = Math.round(sway * 1.8);
      poly([
        [22, 41 + bob], [40, 41 + bob],
        [43 - Math.round(sway * 0.6), 54 + bob],
        [33, 52 + bob],
        [21 + dx, 55 + bob],
        [15 + dx, 50 + bob]
      ], vgrad(40 + bob, 55 + bob, RED_D));
      seg(16 + dx, 50 + bob, 22 + dx, 54 + bob, GOLD[2]);
      seg(36, 52 + bob, 42 - Math.round(sway * 0.6), 53 + bob, GOLD[1]);
    });

    // Legs & musketeer cuffed boots
    part(() => {
      // Back right leg
      box(32, 49 + bob, 5, 6, "#2c2235");
      poly([[31, 53], [38, 53], [39, 60], [31, 60]], BOOT[1]);
      box(30, 52, 8, 2, BOOT[2]);
      box(31, 53, 6, 1, BOOT[3]);
      box(31, 58, 9, 2, BOOT[0]);
      dot(32, 57, BOOT[3]); dot(33, 57, BOOT[3]);
      dot(38, 56, GOLD[3]);
      // Front left leg
      box(24, 49 + bob, 5, 6, "#3a2e46");
      poly([[22, 53], [29, 53], [30, 60], [21, 60]], BOOT[2]);
      box(22, 52, 8, 2, BOOT[3]);
      box(23, 52, 6, 1, "#b87f5c");
      box(21, 58, 9, 2, BOOT[0]);
      box(22, 57, 4, 1, BOOT[3]);
      dot(29, 56, GOLD[3]);
    });

    // Torso red coat with gold lapels & ruffled cravat
    part(() => {
      poly([[22, 36 + bob], [39, 36 + bob], [40, 48 + bob], [20, 48 + bob]], sph(28, 41 + bob, 12, 10, RED));
      // Open inner dark vest
      poly([[28, 37 + bob], [34, 37 + bob], [33, 47 + bob], [29, 47 + bob]], "#2f1b2c");
      // Gold vertical coat trim + buttons
      seg(27, 37 + bob, 27, 47 + bob, GOLD[3]);
      seg(34, 37 + bob, 34, 47 + bob, GOLD[2]);
      dot(26, 40 + bob, GOLD[4]); dot(26, 43 + bob, GOLD[4]);
      dot(35, 40 + bob, GOLD[3]); dot(35, 43 + bob, GOLD[3]);
      // White ruffled cravat at collar
      poly([[27, 35 + bob], [35, 35 + bob], [33, 40 + bob], [29, 40 + bob]], WHITE[2]);
      box(28, 36 + bob, 6, 1, WHITE[3]);
      dot(31, 38 + bob, RED[3]); dot(30, 39 + bob, WHITE[0]); dot(32, 39 + bob, WHITE[0]);
      // Leather belt & ornate gold buckle
      box(21, 45 + bob, 19, 3, BOOT[0]);
      box(22, 46 + bob, 17, 1, BOOT[1]);
      box(28, 44 + bob, 6, 4, GOLD[2]);
      box(29, 45 + bob, 4, 2, GOLD[4]);
      dot(30, 46 + bob, "#3b2316"); dot(31, 46 + bob, "#3b2316");
      // Shoulder capelet / mantle
      poly([[20, 36 + bob], [41, 36 + bob], [42, 39 + bob], [35, 41 + bob], [25, 41 + bob], [19, 39 + bob]], RED_D[2]);
      seg(20, 39 + bob, 26, 41 + bob, GOLD[3]);
      seg(35, 41 + bob, 41, 39 + bob, GOLD[2]);
    });

    // Left shoulder & arm holding open spellbook
    part(() => {
      cap(22, 38 + bob, 17, 45 + bob, 3.2, 2.7, RED[2]);
      // White lace cuff
      box(15, 44 + bob, 5, 2, WHITE[2]);
      ell(15, 45 + bob, 2.5, 2.2, SKIN[2]);
    });

    // Open magic grimoire book
    part(() => {
      const bx = 9, by = 36 + bob;
      // Cover backing
      poly([[bx, by + 2], [bx + 9, by], [bx + 15, by + 3], [bx + 13, by + 13], [bx + 7, by + 10], [bx - 1, by + 12]], BOOK[1]);
      // Pages
      poly([[bx + 1, by + 2], [bx + 8, by + 1], [bx + 7, by + 9], [bx + 1, by + 10]], WHITE[2]);
      poly([[bx + 9, by + 2], [bx + 14, by + 4], [bx + 12, by + 11], [bx + 8, by + 9]], WHITE[1]);
      // Page fold seam
      seg(bx + 8, by + 1, bx + 7, by + 9, BOOK[0]);
      // Gold clasp / runes
      const pulse = Math.sin(ph * 2) > 0.2 ? "#ffda5c" : "#cf4b58";
      dot(bx + 3, by + 4, pulse); dot(bx + 5, by + 4, "#c8a0b0");
      dot(bx + 3, by + 6, "#a68098"); dot(bx + 4, by + 6, pulse);
      dot(bx + 10, by + 5, "#8f6f8a"); dot(bx + 11, by + 6, pulse);
      dot(bx + 10, by + 8, "#8f6f8a");
      // Gold corner studs
      dot(bx, by + 11, GOLD[3]); dot(bx + 13, by + 12, GOLD[3]);
    });

    // Head (chibi proportions)
    part(() => {
      ell(31, 27 + bob, 9.5, 8.8, sph(29, 25 + bob, 10, 9.5, SKIN));
      // Soft blush
      box(23, 29 + bob, 3, 2, "#f2969a");
      box(36, 29 + bob, 3, 2, "#f2969a");
      dot(24, 29 + bob, "#ffbeb8"); dot(37, 29 + bob, "#ffbeb8");
      // Eyes
      if (blink) {
        box(25, 27 + bob, 3, 1, K);
        box(34, 27 + bob, 3, 1, K);
      } else {
        // Left eye
        box(25, 24 + bob, 3, 5, K);
        dot(26, 28 + bob, "#cf7a2c"); dot(27, 28 + bob, "#f5aa3d");
        dot(25, 25 + bob, "#ffffff"); dot(26, 25 + bob, "#ffffff");
        // Right eye
        box(34, 24 + bob, 3, 5, K);
        dot(34, 28 + bob, "#cf7a2c"); dot(35, 28 + bob, "#f5aa3d");
        dot(34, 25 + bob, "#ffffff"); dot(35, 25 + bob, "#ffffff");
      }
      // Confident smirk
      dot(30, 31 + bob, "#a44b48"); dot(31, 31 + bob, "#8a363c");
      dot(32, 30 + bob, "#a44b48");
      // Sleek chestnut hair bangs & side locks peeking under hat
      poly([[21, 23 + bob], [41, 22 + bob], [40, 29 + bob], [38, 26 + bob], [37, 23 + bob], [34, 26 + bob], [32, 22 + bob], [29, 25 + bob], [26, 22 + bob], [23, 27 + bob], [21, 30 + bob]], HAIR[2]);
      poly([[22, 22 + bob], [40, 21 + bob], [37, 24 + bob], [25, 24 + bob]], HAIR[1]);
      seg(24, 22 + bob, 26, 21 + bob, HAIR[4]);
      seg(32, 21 + bob, 35, 22 + bob, HAIR[3]);
      dot(22, 28 + bob, HAIR[0]); dot(39, 28 + bob, HAIR[0]);
      dot(22, 25 + bob, HAIR[3]); dot(39, 24 + bob, HAIR[3]);
    });

    // Plume feather sweeping gracefully from hat back-left
    part(() => {
      const tipX = 10 + Math.round(sway2 * 2.2);
      const tipY = 10 + bob + Math.round(sway * 1.4);
      const midX = 18 + Math.round(sway * 1.1);
      const midY = 7 + bob;
      // Soft feather shaft curve
      poly([
        [27, 17 + bob], [24, 12 + bob], [midX + 2, midY - 1], [tipX + 2, tipY],
        [tipX, tipY + 3], [midX - 3, midY + 4], [21, 13 + bob], [25, 19 + bob]
      ], sph(20, 12 + bob, 11, 7, WHITE));
      // Cream-gold tips & feather notches
      seg(tipX + 1, tipY + 1, tipX + 4, tipY + 1, "#ffe6a0");
      dot(tipX, tipY + 2, "#f8cc6c");
      seg(22, 13 + bob, midX, midY + 2, WHITE[0]);
      seg(midX - 1, midY + 1, tipX + 2, tipY + 2, "#bcc4da");
      dot(15 + Math.round(sway * 1.2), 11 + bob, "#ffffff");
    });

    // Wide-brimmed crimson red-mage hat
    part(() => {
      // Hat crown
      poly([
        [23, 18 + bob], [26, 9 + bob], [33, 7 + bob], [38, 12 + bob], [40, 18 + bob]
      ], sph(30, 12 + bob, 10, 8, RED));
      // Crown pinch dent highlight
      seg(27, 10 + bob, 32, 9 + bob, RED[4]);
      seg(28, 11 + bob, 33, 10 + bob, RED[3]);
      // Gold hatband & brass buckle pin
      poly([[22, 16 + bob], [40, 16 + bob], [41, 19 + bob], [21, 19 + bob]], GOLD[2]);
      seg(23, 17 + bob, 38, 17 + bob, GOLD[4]);
      box(26, 15 + bob, 4, 4, GOLD[1]);
      box(27, 16 + bob, 2, 2, "#ff7280");
      // Sweeping wide brim curved stylishly
      poly([
        [15, 22 + bob], [21, 18 + bob], [41, 18 + bob], [48, 15 + bob],
        [46, 20 + bob], [39, 23 + bob], [22, 23 + bob], [16, 24 + bob]
      ], sph(30, 20 + bob, 17, 5, RED));
      // Underside shadow
      poly([
        [17, 23 + bob], [23, 21 + bob], [38, 21 + bob], [44, 19 + bob],
        [39, 23 + bob], [22, 23 + bob]
      ], RED_D[0]);
      // Gold brim trim
      seg(16, 23 + bob, 22, 23 + bob, GOLD[3]);
      seg(22, 23 + bob, 39, 23 + bob, GOLD[2]);
      seg(39, 23 + bob, 46, 19 + bob, GOLD[4]);
      // Bright crown top rim
      dot(29, 8 + bob, RED[4]); dot(30, 8 + bob, RED[4]);
    });

    // Right arm extended forward wielding gleaming rapier
    part(() => {
      cap(39, 39 + bob, 45, 42 + bob + rapLift, 3.0, 2.5, RED[3]);
      box(43, 40 + bob + rapLift, 3, 4, WHITE[2]);
      ell(46, 42 + bob + rapLift, 2.4, 2.1, SKIN[2]);
    });

    // Rapier sword (ornate gold basket hilt + slender steel blade angled up-right)
    part(() => {
      const hx = 47, hy = 41 + bob + rapLift;
      const tx = 61, ty = 15 + bob + rapLift;
      // Pommel & grip
      dot(hx - 2, hy + 2, GOLD[3]);
      seg(hx - 1, hy + 1, hx + 1, hy - 1, "#5c2f24");
      // Blade
      seg(hx + 2, hy - 2, tx, ty, "#8f9db8", 2);
      seg(hx + 2, hy - 3, tx - 1, ty, "#dfe8f8", 1);
      // Moving blade gleam highlight
      const gPos = (f % 36) / 36;
      if (gPos < 0.72) {
        const gt = gPos / 0.72;
        const gx = Math.round(hx + 3 + (tx - hx - 3) * gt);
        const gy = Math.round(hy - 3 + (ty - hy + 3) * gt);
        dot(gx, gy, "#ffffff"); dot(gx - 1, gy + 1, "#fff6c8");
      }
      // Basket guard & crossguard
      seg(hx - 1, hy - 3, hx + 5, hy + 1, GOLD[2]);
      seg(hx, hy - 3, hx + 4, hy - 1, GOLD[4]);
      ell(hx + 1, hy - 1, 2.1, 1.5, GOLD[3]);
      dot(hx + 2, hy - 2, GOLD[4]);
      dot(tx, ty, "#ffffff");
    });

    // Sparkle star at rapier tip & faint floating magic mote by book
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.3) star(61, 14 + bob + rapLift, sp1 > 0.78 ? 3 : 2, "#fff5b8", "#744214");
    const moteY = Math.round(32 + bob - ((f * 0.35) % 10));
    const moteX = 12 + Math.round(Math.sin(ph + moteY * 0.3) * 1.5);
    if ((f % 16) < 12) star(moteX, moteY, (f % 16) > 3 && (f % 16) < 9 ? 2 : 1, "#ffd86e", "#5b1424");
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_red_mage_16bit;
},
function(){
const char_healer_cleric_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function glowRing(cx, cy, r, phase, col1, col2) {
    const steps = Math.max(20, Math.ceil(r * 7));
    for (let i = 0; i < steps; i++) {
      if ((i + phase) % 3 === 0) continue;
      const a = i / steps * Math.PI * 2;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 === 0 ? col1 : col2);
    }
  }
  function crossStar(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const ROBE = ["#959fc0", "#c2cae2", "#e8ecf8", "#fafbff", "#ffffff"];
  const GOLD = ["#7d4d16", "#b87a20", "#e6ab2e", "#ffd452", "#fff4a8"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#805526", "#b57d36", "#dda54d", "#f5cb74"];
  const GEM = ["#1a6e7c", "#2ca6b0", "#68dce0", "#d4ffff"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 0.8);
    const hemSway = Math.round(Math.sin(ph - 0.8) * 1.1);
    const blink = (f === 18 || f === 19 || f === 41);

    // Expanding gentle golden healing aura around cross staff tip (drawn behind staff!)
    const sx = 48, sy = 21 + bob;
    const r1 = 6 + (f % 24) * 0.35;
    const r2 = 6 + ((f + 12) % 24) * 0.35;
    if (r1 < 12.5) glowRing(sx, sy, r1, Math.floor(f / 2), r1 < 9.5 ? "#fff2a0" : "#ffd65c", "#f0b438");
    if (r2 < 12.5) glowRing(sx, sy, r2, Math.floor(f / 2) + 1, r2 < 9.5 ? "#fff2a0" : "#ffd65c", "#f0b438");

    // Soft ground shadow
    ell(29, 61, 13, 2.5, "#9ea4be");

    // Back hooded veil drape
    part(() => {
      poly([
        [15, 22 + bob], [42, 22 + bob], [44 + hemSway, 45 + bob],
        [37, 47 + bob], [20, 47 + bob], [13 + hemSway, 45 + bob]
      ], sph(27, 30 + bob, 16, 15, ["#7e87a8", "#aab3cf", "#d4dcf0", "#f4f7ff"]));
      seg(15 + hemSway, 44 + bob, 20, 46 + bob, GOLD[2]);
      seg(37, 46 + bob, 43 + hemSway, 44 + bob, GOLD[1]);
    });

    // Little brown clerical shoes
    part(() => {
      ell(23, 59, 4.2, 2.3, "#5a3529");
      ell(35, 59, 4.2, 2.3, "#5a3529");
      dot(22, 58, "#8c5944"); dot(34, 58, "#8c5944");
    });

    // Layered white & gold clerical robe
    part(() => {
      poly([
        [19, 36 + bob], [39, 36 + bob], [43 + hemSway, 57 + bob],
        [36, 59 + bob], [22, 59 + bob], [15 + hemSway, 57 + bob]
      ], sph(27, 45 + bob, 14, 14, ROBE));
      // Vertical cloth fold shadows
      seg(21, 41 + bob, 18 + hemSway, 56 + bob, ROBE[0]);
      seg(37, 41 + bob, 40 + hemSway, 56 + bob, ROBE[0]);
      seg(24, 42 + bob, 23, 57 + bob, ROBE[1]);
      // Bottom gold hem band
      seg(16 + hemSway, 55 + bob, 42 + hemSway, 55 + bob, GOLD[2], 2);
      seg(16 + hemSway, 55 + bob, 42 + hemSway, 55 + bob, GOLD[4], 1);
      // Central golden stole sash with red/gold cross emblem
      poly([[26, 37 + bob], [32, 37 + bob], [32, 56 + bob], [26, 56 + bob]], GOLD[2]);
      seg(27, 37 + bob, 27, 55 + bob, GOLD[4]);
      seg(31, 37 + bob, 31, 55 + bob, GOLD[0]);
      // Cross embroidered on sash
      box(28, 46 + bob, 2, 7, ROBE[4]);
      box(27, 48 + bob, 4, 2, ROBE[4]);
      dot(29, 49 + bob, GEM[2]);
      // White shoulder capelet with gold border
      poly([
        [17, 37 + bob], [41, 37 + bob], [42, 42 + bob],
        [35, 44 + bob], [29, 42 + bob], [23, 44 + bob], [16, 42 + bob]
      ], sph(28, 38 + bob, 14, 6, ROBE));
      seg(17, 42 + bob, 23, 44 + bob, GOLD[3]);
      seg(23, 44 + bob, 29, 42 + bob, GOLD[4]);
      seg(29, 42 + bob, 35, 44 + bob, GOLD[3]);
      seg(35, 44 + bob, 41, 42 + bob, GOLD[2]);
      // Ruby/gold clasp brooch
      ell(29, 39 + bob, 2.5, 2.2, GOLD[3]);
      dot(29, 39 + bob, "#4fd4d8"); dot(28, 38 + bob, "#ffffff");
    });

    // Head with soft honey-blonde hair & serene smiling expression
    part(() => {
      ell(29, 26 + bob, 9.5, 8.8, sph(27, 24 + bob, 10, 9.5, SKIN));
      // Soft cheeks
      box(22, 28 + bob, 3, 2, "#f498a2");
      box(33, 28 + bob, 3, 2, "#f498a2");
      // Gentle emerald eyes
      if (blink) {
        seg(23, 26 + bob, 26, 26 + bob, K);
        seg(32, 26 + bob, 35, 26 + bob, K);
      } else {
        box(24, 24 + bob, 3, 4, K);
        dot(24, 27 + bob, "#34a668"); dot(25, 27 + bob, "#7ee098");
        dot(24, 24 + bob, "#ffffff");
        box(32, 24 + bob, 3, 4, K);
        dot(33, 27 + bob, "#34a668"); dot(34, 27 + bob, "#7ee098");
        dot(32, 24 + bob, "#ffffff");
      }
      // Serene smile
      dot(28, 30 + bob, "#a4585c"); dot(29, 31 + bob, "#8a3e46"); dot(30, 30 + bob, "#a4585c");
      // Soft blonde bangs & framing locks
      poly([[19, 21 + bob], [39, 21 + bob], [38, 30 + bob], [36, 26 + bob], [35, 22 + bob], [32, 25 + bob], [29, 21 + bob], [26, 24 + bob], [23, 22 + bob], [21, 29 + bob]], HAIR[2]);
      seg(22, 21 + bob, 26, 20 + bob, HAIR[3]);
      seg(31, 20 + bob, 35, 21 + bob, HAIR[3]);
      seg(20, 26 + bob, 21, 29 + bob, HAIR[0]);
      seg(37, 26 + bob, 37, 29 + bob, HAIR[0]);
    });

    // Clerical white hood/veil headpiece with gold brow band & jewel
    part(() => {
      poly([
        [18, 22 + bob], [20, 14 + bob], [29, 11 + bob], [38, 14 + bob], [40, 22 + bob],
        [37, 19 + bob], [29, 18 + bob], [21, 19 + bob]
      ], sph(28, 15 + bob, 12, 7, ROBE));
      // Gold embroidered headband
      poly([[19, 18 + bob], [39, 18 + bob], [39, 20 + bob], [19, 20 + bob]], GOLD[2]);
      seg(21, 18 + bob, 37, 18 + bob, GOLD[4]);
      // Forehead sapphire/teal drop gem
      ell(29, 19 + bob, 2.2, 2.3, GOLD[3]);
      dot(29, 19 + bob, GEM[2]); dot(28, 18 + bob, GEM[3]);
      // Tiny cross finial atop hood
      box(28, 9 + bob, 2, 4, GOLD[3]);
      box(27, 10 + bob, 4, 2, GOLD[3]);
      dot(28, 9 + bob, GOLD[4]);
    });

    // Ornate tall golden Cross Staff raised on right side, held by both hands
    part(() => {
      // Wooden-gold shaft
      seg(43, 59, 48, 26 + bob, "#7a4d22", 2);
      seg(44, 59, 49, 26 + bob, GOLD[2], 1);
      // Decorative gold collar rings
      box(45, 34 + bob, 4, 2, GOLD[3]);
      box(44, 46 + bob, 4, 2, GOLD[2]);
      // Glowing cross head
      const cx = sx, cy = sy;
      box(cx - 2, cy - 8, 5, 16, GOLD[2]);
      box(cx - 7, cy - 2, 15, 5, GOLD[2]);
      box(cx - 1, cy - 7, 3, 14, GOLD[4]);
      box(cx - 6, cy - 1, 13, 3, GOLD[4]);
      // Flared ornate cross tips
      dot(cx, cy - 9, GOLD[4]); dot(cx - 8, cy, GOLD[4]); dot(cx + 8, cy, GOLD[4]);
      // Center healing jewel pulsing brightly
      const pulse = Math.sin(ph * 2);
      ell(cx, cy, 3.0, 3.0, pulse > 0 ? "#fff8b8" : GOLD[4]);
      dot(cx, cy, "#ffffff"); dot(cx - 1, cy - 1, "#fffce0");
      if (pulse > 0.35) {
        dot(cx - 1, cy + 1, GEM[3]); dot(cx + 1, cy - 1, GEM[3]);
      }
    });

    // Both gentle hands gripping & raising the staff toward the right
    part(() => {
      // Left sleeve reaching across body
      cap(22, 41 + bob, 43, 41 + bob, 3.1, 2.7, ROBE[3]);
      seg(24, 42 + bob, 40, 42 + bob, ROBE[0]);
      box(41, 39 + bob, 2, 4, GOLD[3]);
      ell(44, 41 + bob, 2.2, 2.0, SKIN[2]);
      // Right sleeve lifting slightly higher on shaft
      cap(39, 39 + bob, 46, 33 + bob, 3.1, 2.6, ROBE[2]);
      box(44, 32 + bob, 3, 3, GOLD[3]);
      ell(47, 32 + bob, 2.3, 2.1, SKIN[2]);
    });

    // Floating warm golden recovery sparkles
    const spks = [
      [14, 26, 0], [11, 41, 14], [42, 13, 8], [56, 31, 26], [38, 16, 34]
    ];
    for (const [bx, by, off] of spks) {
      const t = (f + off) % 24;
      if (t < 15) {
        const y = Math.max(10, by - Math.floor(t * 0.35));
        const r = t < 4 ? 1 : t < 10 ? 2 : 1;
        crossStar(bx, y, r, t < 10 ? "#fff49e" : "#ffd04c", "#7d4d16");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_healer_cleric_16bit;
},
function(){
const char_viking_warrior_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const STEEL = ["#3a4258", "#5f6e88", "#8da0ba", "#c2d2e8", "#f0f6ff"];
  const HORN = ["#8f7454", "#bfa47c", "#e4cfb0", "#fff5dc"];
  const BEARD = ["#6b2616", "#a8421c", "#d86426", "#f48f3e", "#ffbd6b"];
  const SKIN = ["#b87054", "#dc9574", "#f2b896", "#ffd5b8"];
  const FUR = ["#66574c", "#8f7d6e", "#baa998", "#dfd4c6"];
  const LTH = ["#3b2219", "#5c3525", "#824e35", "#aa6d4a"];
  const TUNIC = ["#233b56", "#355a7e", "#4e7ca4", "#70a2c8"];
  const GOLD = ["#824d14", "#bd7e20", "#f0b936", "#ffec8c"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const heave = Math.round((Math.sin(ph) + 0.35) * 1.1);
    const axeBob = Math.round(Math.sin(ph - 0.5) * 1.3);
    const blink = (f === 22 || f === 23);

    // Shadow
    ell(31, 61, 15, 2.8, "#8e849c");

    // Mighty double-headed battle axe resting across right shoulder
    part(() => {
      const bx0 = 40, by0 = 47 + axeBob;
      const bx1 = 55, by1 = 15 + axeBob;
      // Oak handle shaft
      seg(bx0, by0, bx1, by1, "#5c3620", 3);
      seg(bx0, by0, bx1, by1, "#9c623a", 1);
      // Leather grip wraps
      seg(43, 41 + axeBob, 45, 39 + axeBob, LTH[0], 2);
      seg(47, 33 + axeBob, 49, 31 + axeBob, LTH[0], 2);
      // Pommel cap
      ell(bx0 - 1, by0 + 1, 2.4, 2.4, GOLD[2]);
      // Crescent double-headed steel blades!
      const cx = 52, cy = 20 + axeBob;
      // Left inner blade facing inward
      poly([
        [cx - 1, cy - 2], [cx - 8, cy - 9], [cx - 11, cy - 3],
        [cx - 9, cy + 5], [cx - 2, cy + 3]
      ], sph(cx - 6, cy - 2, 6, 7, STEEL));
      // Right outer blade sweeping boldly
      poly([
        [cx + 1, cy - 1], [cx + 8, cy - 6], [cx + 10, cy + 3],
        [cx + 5, cy + 10], [cx, cy + 4]
      ], sph(cx + 6, cy + 2, 6, 8, STEEL));
      // Gleaming sharpened edges
      seg(cx - 8, cy - 8, cx - 10, cy - 3, STEEL[4]);
      seg(cx - 10, cy - 3, cx - 9, cy + 4, STEEL[3]);
      seg(cx + 8, cy - 5, cx + 10, cy + 3, STEEL[4]);
      seg(cx + 10, cy + 3, cx + 5, cy + 9, STEEL[3]);
      // Small battle nick on right blade
      dot(cx + 9, cy + 1, STEEL[1]);
      // Moving sharp glint racing down outer axe blade
      const gt = (f % 24) / 24;
      if (gt < 0.6) {
        const u = gt / 0.6;
        const gx = Math.round(cx + 8 + u * (-2));
        const gy = Math.round(cy - 4 + u * 12);
        dot(gx, gy, "#ffffff"); dot(gx - 1, gy, "#e8f6ff");
      }
      // Central iron collar & brass rivet
      box(cx - 2, cy - 3, 5, 6, STEEL[1]);
      dot(cx, cy, GOLD[3]); dot(cx, cy - 2, GOLD[2]);
    });

    // Sturdy wide-stance boots & legs
    part(() => {
      // Left leg
      box(20, 49 + heave, 8, 6, TUNIC[1]);
      box(18, 53, 10, 7, LTH[1]);
      box(18, 52, 10, 2, FUR[2]);
      box(17, 58, 11, 2, LTH[0]);
      dot(19, 57, LTH[3]); dot(22, 57, LTH[3]);
      // Right leg
      box(34, 49 + heave, 8, 6, TUNIC[0]);
      box(34, 53, 10, 7, LTH[1]);
      box(34, 52, 10, 2, FUR[2]);
      box(34, 58, 11, 2, LTH[0]);
      dot(36, 57, LTH[3]); dot(39, 57, LTH[3]);
    });

    // Barrel-chested torso with blue Nordic tunic, leather harness & gold belt
    part(() => {
      poly([
        [18, 35 + heave], [44, 35 + heave], [43, 50 + heave], [19, 50 + heave]
      ], sph(29, 41 + heave, 14, 10, TUNIC));
      // Diagonal studded leather harness strap
      seg(21, 36 + heave, 40, 47 + heave, LTH[2], 3);
      seg(21, 36 + heave, 40, 47 + heave, LTH[0], 1);
      dot(25, 38 + heave, GOLD[3]); dot(31, 42 + heave, GOLD[3]); dot(36, 45 + heave, GOLD[3]);
      // Wide viking belt & huge brass round buckle
      box(19, 45 + heave, 24, 4, LTH[0]);
      box(20, 46 + heave, 22, 2, LTH[1]);
      ell(31, 47 + heave, 4.2, 3.0, GOLD[2]);
      ell(31, 47 + heave, 2.5, 1.8, GOLD[1]);
      dot(30, 46 + heave, GOLD[3]);
      // Shaggy wool fur mantle draped across broad shoulders!
      poly([
        [14, 35 + heave], [48, 35 + heave], [49, 40 + heave],
        [45, 42 + heave], [42, 40 + heave], [39, 42 + heave],
        [34, 40 + heave], [27, 42 + heave], [22, 40 + heave],
        [18, 42 + heave], [13, 39 + heave]
      ], sph(29, 36 + heave, 18, 6, FUR));
      // Tufts
      for (const tx of [16, 21, 26, 33, 38, 44]) seg(tx, 37 + heave, tx - 1, 40 + heave, FUR[0]);
      seg(18, 36 + heave, 25, 36 + heave, FUR[3]);
      seg(34, 36 + heave, 42, 36 + heave, FUR[3]);
    });

    // Left arm fist clenched proudly on hip
    part(() => {
      cap(16, 37 + heave, 11, 44 + heave, 3.5, 3.0, SKIN[2]);
      cap(11, 44 + heave, 17, 46 + heave, 2.8, 2.8, LTH[2]);
      // Brass wristband stud
      dot(13, 45 + heave, GOLD[3]);
      ell(18, 46 + heave, 2.8, 2.6, SKIN[2]);
      dot(17, 45 + heave, SKIN[3]);
    });

    // Right arm raised holding the battle axe handle
    part(() => {
      cap(45, 37 + heave, 47, 36 + axeBob, 3.8, 3.2, SKIN[2]);
      box(43, 34 + axeBob, 5, 4, LTH[2]);
      dot(44, 35 + axeBob, GOLD[3]);
      ell(47, 34 + axeBob, 3.0, 2.8, SKIN[2]);
      dot(46, 33 + axeBob, SKIN[3]);
    });

    // Head + fierce grinning face + big braided red beard
    part(() => {
      ell(31, 26 + heave, 9.5, 8.2, sph(29, 24 + heave, 10, 9, SKIN));
      // Thick red eyebrows & determined amber eyes
      if (blink) {
        box(25, 26 + heave, 3, 1, K);
        box(34, 26 + heave, 3, 1, K);
      } else {
        box(25, 24 + heave, 3, 4, K); dot(25, 25 + heave, "#ffffff"); dot(26, 27 + heave, "#ffb844");
        box(34, 24 + heave, 3, 4, K); dot(34, 25 + heave, "#ffffff"); dot(35, 27 + heave, "#ffb844");
      }
      seg(24, 22 + heave, 28, 24 + heave, BEARD[1], 2);
      seg(38, 22 + heave, 34, 24 + heave, BEARD[1], 2);
      // Button hearty nose
      ell(31, 27 + heave, 2.2, 1.8, SKIN[1]);
      dot(30, 26 + heave, SKIN[3]);
      // Huge fiery ginger beard & bushy mustache!
      poly([
        [20, 27 + heave], [24, 28 + heave], [31, 29 + heave], [38, 28 + heave], [42, 27 + heave],
        [43, 35 + heave], [38, 41 + heave], [31, 44 + heave], [24, 41 + heave], [19, 35 + heave]
      ], sph(29, 33 + heave, 13, 10, BEARD));
      // Bold hearty grin showing bright teeth inside beard
      poly([[26, 30 + heave], [36, 30 + heave], [34, 34 + heave], [28, 34 + heave]], "#52161c");
      box(27, 30 + heave, 8, 2, "#fff8f0");
      dot(29, 31 + heave, "#d8c8c0"); dot(33, 31 + heave, "#d8c8c0");
      // Beard braiding texture lines & gold beard clasp
      seg(25, 34 + heave, 26, 40 + heave, BEARD[0]);
      seg(31, 35 + heave, 31, 42 + heave, BEARD[0]);
      seg(37, 34 + heave, 36, 40 + heave, BEARD[0]);
      box(29, 41 + heave, 4, 2, GOLD[3]);
      dot(30, 42 + heave, GOLD[1]);
      // Mustache highlight sweeps
      seg(24, 29 + heave, 29, 29 + heave, BEARD[4]);
      seg(33, 29 + heave, 38, 29 + heave, BEARD[3]);
    });

    // Iconic horned iron Viking helmet
    part(() => {
      // Left horn curving boldly upward
      poly([
        [22, 19 + heave], [14, 15 + heave], [11, 8 + heave],
        [15, 7 + heave], [19, 13 + heave], [24, 15 + heave]
      ], sph(18, 13 + heave, 7, 7, HORN));
      seg(13, 10 + heave, 18, 15 + heave, HORN[3]);
      seg(15, 13 + heave, 18, 12 + heave, HORN[0]);
      // Right horn curving boldly upward
      poly([
        [40, 19 + heave], [48, 15 + heave], [51, 8 + heave],
        [47, 7 + heave], [43, 13 + heave], [38, 15 + heave]
      ], sph(43, 13 + heave, 7, 7, HORN));
      seg(49, 10 + heave, 44, 15 + heave, HORN[3]);
      seg(45, 13 + heave, 47, 12 + heave, HORN[0]);
      // Iron helmet dome
      poly([
        [20, 21 + heave], [21, 14 + heave], [26, 9 + heave],
        [36, 9 + heave], [41, 14 + heave], [42, 21 + heave]
      ], sph(29, 14 + heave, 12, 8, STEEL));
      // Raised center crest & steel brow band with rivets
      seg(31, 9 + heave, 31, 20 + heave, STEEL[1], 2);
      seg(30, 10 + heave, 30, 19 + heave, STEEL[4]);
      box(19, 19 + heave, 24, 3, STEEL[1]);
      seg(20, 19 + heave, 41, 19 + heave, STEEL[3]);
      for (const rx of [22, 27, 35, 40]) dot(rx, 20 + heave, GOLD[3]);
      // Tiny iron noseguard drop
      box(30, 21 + heave, 2, 4, STEEL[2]);
      dot(30, 21 + heave, STEEL[4]);
      // Specular dome glint
      dot(25, 12 + heave, "#ffffff"); dot(26, 12 + heave, "#e0eeff"); dot(25, 13 + heave, "#e0eeff");
    });

    // Crisp battle star gleam on the axe blade peak
    const gs = Math.sin(ph);
    if (gs > 0.45) star(61, 15 + axeBob, gs > 0.8 ? 3 : 2, "#fff8be", "#3a4258");
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_viking_warrior_16bit;
},
function(){
const char_samurai_ronin_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const NAVY = ["#1a223b", "#26365c", "#385080", "#5272ab"];
  const HAKAMA = ["#181c2b", "#282e46", "#3b4464", "#556187"];
  const STRAW = ["#6d4b24", "#9c6d30", "#c99646", "#ebc26e", "#fae39d"];
  const SKIN = ["#be7d63", "#df9e82", "#f4c2a6", "#ffdcc4"];
  const GOLD = ["#7a4814", "#b87a20", "#f0b936", "#fff19b"];
  const CREAM = ["#b5a894", "#ded3be", "#f7f1e3"];
  const HAIR = ["#1b1622", "#332b40", "#4d425c"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 0.7);
    const wind = Math.sin(ph - 0.6);
    const wind2 = Math.sin(ph - 1.5);
    const flutter = Math.round(wind * 2.1 + 1.4);
    const blink = (f === 30 || f === 31);

    // Shadow
    ell(33, 61, 15, 2.5, "#8f8da6");

    // Katana scabbard (saya) extending behind right hip
    part(() => {
      seg(30, 44 + bob, 57, 36 + bob, "#1b1424", 3);
      seg(30, 43 + bob, 56, 35 + bob, "#453a54", 1);
      // Gold chape tip
      box(55, 34 + bob, 3, 2, GOLD[2]);
      dot(57, 34 + bob, GOLD[3]);
    });

    // Dark ronin ponytail fluttering to the right in breeze
    part(() => {
      const px = 45 + Math.round(wind * 2.2);
      poly([[39, 25 + bob], [45, 28 + bob], [px + 2, 34 + bob], [px - 3, 33 + bob], [38, 29 + bob]], HAIR[1]);
      seg(40, 27 + bob, px, 32 + bob, HAIR[2]);
    });

    // White tabi socks & straw waraji sandals
    part(() => {
      box(22, 57, 6, 4, CREAM[2]); box(21, 59, 7, 2, STRAW[1]); dot(24, 59, "#962c32");
      box(37, 57, 6, 4, CREAM[2]); box(37, 59, 7, 2, STRAW[1]); dot(40, 59, "#962c32");
    });

    // Wide pleated billowing hakama trousers catching wind to the right
    part(() => {
      poly([
        [23, 45 + bob], [41, 45 + bob], [46 + flutter, 58 + bob],
        [36 + Math.round(flutter * 0.5), 59 + bob],
        [32, 52 + bob],
        [28 + Math.round(flutter * 0.3), 59 + bob],
        [18 + Math.round(flutter * 0.6), 58 + bob]
      ], sph(30, 51 + bob, 16, 10, HAKAMA));
      // Crisp pleated lines flowing rightward
      seg(25, 46 + bob, 22 + Math.round(flutter * 0.6), 57 + bob, HAKAMA[0]);
      seg(29, 46 + bob, 26 + Math.round(flutter * 0.3), 58 + bob, HAKAMA[3]);
      seg(36, 46 + bob, 39 + Math.round(flutter * 0.5), 58 + bob, HAKAMA[0]);
      seg(39, 46 + bob, 43 + flutter, 57 + bob, HAKAMA[3]);
    });

    // Deep indigo-navy kimono upper torso + wide flowing sleeve
    part(() => {
      // Wide kimono robe torso
      poly([
        [22, 34 + bob], [42, 34 + bob], [44, 46 + bob], [21, 46 + bob]
      ], sph(31, 39 + bob, 12, 8, NAVY));
      // Billowing wind-swept right sleeve
      poly([
        [39, 34 + bob], [47, 36 + bob], [50 + flutter, 46 + bob], [41 + Math.round(flutter * 0.5), 48 + bob]
      ], sph(43, 40 + bob, 8, 8, NAVY));
      seg(46, 38 + bob, 48 + flutter, 45 + bob, NAVY[3]);
      // White inner han-eri collar & overlapping navy collar (left over right!)
      poly([[27, 33 + bob], [36, 33 + bob], [32, 41 + bob]], CREAM[2]);
      seg(25, 34 + bob, 32, 42 + bob, NAVY[3], 2);
      seg(38, 34 + bob, 33, 39 + bob, NAVY[0], 2);
      // Small diamond crest on chest
      dot(36, 37 + bob, CREAM[2]); dot(35, 38 + bob, CREAM[2]); dot(37, 38 + bob, CREAM[2]); dot(36, 39 + bob, CREAM[2]);
      // Wide cream-and-gold obi sash with trailing ribbon fluttering right
      poly([[21, 43 + bob], [43, 43 + bob], [43, 47 + bob], [21, 47 + bob]], CREAM[1]);
      seg(22, 44 + bob, 42, 44 + bob, GOLD[2]);
      seg(22, 46 + bob, 42, 46 + bob, STRAW[1]);
      // Trailing obi sash tail blowing right
      const tx = 48 + Math.round(wind2 * 2.5 + 1.5);
      poly([[42, 44 + bob], [46, 45 + bob], [tx, 50 + bob], [tx - 3, 52 + bob], [41, 47 + bob]], CREAM[0]);
      seg(43, 45 + bob, tx - 1, 50 + bob, GOLD[3]);
    });

    // Left sleeve & hand poised coolly on the katana hilt
    part(() => {
      poly([
        [15, 38 + bob], [23, 34 + bob], [25, 44 + bob], [16, 48 + bob]
      ], sph(19, 40 + bob, 7, 8, NAVY));
      seg(17, 46 + bob, 23, 43 + bob, NAVY[0]);
      ell(22, 43 + bob, 2.5, 2.2, SKIN[2]);
    });

    // Katana hilt (tsuka) & gleaming golden tsuba guard tucked in front of waist
    part(() => {
      const gx = 28, gy = 44 + bob;
      // Diamond-wrapped handle protruding left-down
      seg(15, 48 + bob, gx - 1, gy, "#30243d", 3);
      for (let k = 0; k < 4; k++) {
        dot(17 + k * 3, 47 + bob - k, CREAM[2]);
      }
      // Gold ornate tsuba disc guard
      ell(gx, gy, 2.0, 3.6, GOLD[2]);
      dot(gx, gy - 2, GOLD[3]); dot(gx, gy + 2, GOLD[1]);
    });

    // Head peeking sternly beneath the wide conical jingasa hat
    part(() => {
      ell(32, 27 + bob, 8.8, 7.8, sph(30, 25 + bob, 9.5, 8.5, SKIN));
      // Cool cast shadow under hat brim
      poly([[23, 22 + bob], [41, 22 + bob], [40, 26 + bob], [24, 26 + bob]], "#9c6854");
      // Determined sharp eyes
      if (blink) {
        seg(26, 28 + bob, 29, 28 + bob, K);
        seg(35, 28 + bob, 38, 28 + bob, K);
      } else {
        box(26, 26 + bob, 3, 3, K); dot(26, 27 + bob, "#ffffff"); dot(28, 28 + bob, "#7da0d0");
        box(35, 26 + bob, 3, 3, K); dot(35, 27 + bob, "#ffffff"); dot(37, 28 + bob, "#7da0d0");
      }
      // Stoic thin mouth line
      seg(30, 32 + bob, 34, 32 + bob, "#7a3b38");
      // Dark hair side locks
      poly([[23, 24 + bob], [25, 24 + bob], [24, 30 + bob], [22, 28 + bob]], HAIR[0]);
      poly([[39, 24 + bob], [41, 24 + bob], [42, 28 + bob], [40, 30 + bob]], HAIR[0]);
      // Hat chin cord (himo)
      seg(26, 30 + bob, 31, 34 + bob, "#a62c38");
      seg(38, 30 + bob, 32, 34 + bob, "#a62c38");
      dot(32, 34 + bob, "#c93844");
    });

    // Wide conical woven bamboo ronin hat (jingasa / sandogasa)
    part(() => {
      poly([
        [7, 23 + bob], [20, 14 + bob], [32, 9 + bob],
        [44, 14 + bob], [57, 23 + bob], [43, 26 + bob],
        [32, 27 + bob], [21, 26 + bob]
      ], sph(28, 15 + bob, 25, 11, STRAW));
      // Woven bamboo radial ribs & concentric ring texture
      for (const rx of [16, 23, 32, 41, 48]) {
        seg(32, 10 + bob, rx, 24 + bob, STRAW[0]);
      }
      seg(13, 20 + bob, 51, 20 + bob, STRAW[1]);
      seg(21, 15 + bob, 43, 15 + bob, STRAW[4]);
      // Subtle navy lacquered rim & top peak
      seg(8, 23 + bob, 21, 26 + bob, NAVY[1]);
      seg(21, 26 + bob, 43, 26 + bob, NAVY[0]);
      seg(43, 26 + bob, 56, 23 + bob, NAVY[1]);
      box(30, 8 + bob, 4, 2, STRAW[4]);
      // Sunlit left slant highlight
      seg(14, 19 + bob, 28, 11 + bob, STRAW[4]);
    });

    // Subtle crisp breeze streaks & drifting pale petal passing rightward
    const wShift = (f * 2) % 60;
    const wy1 = 15 + Math.round(Math.sin(ph) * 2);
    const wx1 = 5 + wShift;
    if (wx1 < 58 && wx1 > 3) {
      seg(wx1, wy1, Math.min(62, wx1 + 6), wy1, "#d8e6f8");
    }
    const px = 8 + ((f * 1.4 + 20) % 52);
    const py = Math.round(48 - ((f * 0.4) % 16) + Math.sin(ph + px * 0.2) * 3);
    if (px < 62) {
      part(() => { dot(px, py, "#ffbac8"); dot(px + 1, py + 1, "#ffe6ec"); }, c32("#8a4658"));
    }

    // Crisp glint star flashing on the gold katana tsuba guard
    const gs = (f + 10) % 48;
    if (gs < 10) {
      const r = gs < 5 ? gs : 9 - gs;
      star(28, 43 + bob, Math.min(3, r), "#fff6b0", "#7a4814");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_samurai_ronin_16bit;
},
function(){
const char_witch_apprentice_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const PURP = ["#2d1946", "#4b2b74", "#7042a8", "#9c68d6", "#c79cf2"];
  const CLOAK = ["#1e1a2a", "#302a42", "#473f62", "#675b88"];
  const GOLD = ["#824d14", "#bd7e20", "#f0b936", "#fff19b"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#5e2a28", "#8d4338", "#bc664b", "#e6946e"];
  const STRAW = ["#80551d", "#b57e2c", "#e0ad48", "#fce082"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const hover = Math.round(Math.sin(ph) * 2.2);
    const tipNod = Math.round(Math.sin(ph - 0.9) * 2.2);
    const capeSway = Math.round(Math.sin(ph - 0.7) * 1.8);
    const blink = (f === 26 || f === 27);

    // Subtle tiny floating ground shadow shrinking when higher
    const shR = 11 - Math.round((2 - hover) * 0.6);
    ell(33, 61, Math.max(8, shR), 2.1, "#9b92b2");

    // Wooden broomstick behind legs (angled diagonally up-left to bristles down-right)
    part(() => {
      const xA = 14, yA = 50 + hover;
      const xB = 50, yB = 34 + hover;
      // Handle shaft
      seg(xA, yA, xB, yB, "#5e361c", 3);
      seg(xA, yA, xB, yB, "#9c6034", 1);
      // Golden twine wrap
      seg(19, 46 + hover, 21, 50 + hover, "#d84852", 2);
      // Bushy straw broom bristles fanning down-left!
      poly([
        [19, 47 + hover], [10, 44 + hover], [6, 51 + hover + capeSway * 0.3],
        [11, 56 + hover + capeSway * 0.3], [19, 51 + hover]
      ], sph(13, 49 + hover, 7, 6, STRAW));
      seg(18, 48 + hover, 8, 49 + hover, STRAW[0]);
      seg(18, 49 + hover, 9, 53 + hover, STRAW[0]);
      seg(17, 47 + hover, 10, 46 + hover, STRAW[3]);
    });

    // Flared midnight-black cloak billowing behind
    part(() => {
      poly([
        [23, 35 + hover], [43, 35 + hover], [49 + capeSway, 50 + hover],
        [33, 52 + hover], [17 - Math.round(capeSway * 0.5), 49 + hover]
      ], sph(32, 41 + hover, 15, 10, CLOAK));
      // Star trim dots along cloak bottom
      dot(23, 48 + hover, GOLD[3]); dot(33, 50 + hover, GOLD[3]); dot(44 + capeSway, 48 + hover, GOLD[3]);
    });

    // Striped stockings & cute tucked pointed floating boots
    part(() => {
      // Left leg tucked slightly forward
      box(26, 48 + hover, 4, 6, PURP[3]);
      box(26, 49 + hover, 4, 1, "#2a1f36");
      box(26, 51 + hover, 4, 1, "#2a1f36");
      poly([[22, 54 + hover], [30, 52 + hover], [30, 56 + hover], [24, 57 + hover]], CLOAK[1]);
      dot(26, 53 + hover, GOLD[3]);
      // Right leg tucked playfully
      box(35, 48 + hover, 4, 6, PURP[3]);
      box(35, 49 + hover, 4, 1, "#2a1f36");
      box(35, 51 + hover, 4, 1, "#2a1f36");
      poly([[34, 52 + hover], [42, 54 + hover], [40, 57 + hover], [34, 56 + hover]], CLOAK[1]);
      dot(37, 53 + hover, GOLD[3]);
    });

    // Plum witch dress & cute black capelet with gold ribbon bow
    part(() => {
      poly([
        [25, 36 + hover], [41, 36 + hover], [44, 50 + hover], [22, 50 + hover]
      ], sph(32, 42 + hover, 11, 9, PURP));
      seg(23, 48 + hover, 43, 48 + hover, GOLD[2]);
      // High collar capelet
      poly([
        [23, 36 + hover], [43, 36 + hover], [45, 40 + hover],
        [33, 42 + hover], [21, 40 + hover]
      ], CLOAK[2]);
      // Gold bow clasp at neck
      dot(31, 37 + hover, GOLD[3]); dot(35, 37 + hover, GOLD[3]);
      ell(33, 37 + hover, 1.5, 1.5, "#ff7894");
    });

    // Cute wavy hair back behind face
    part(() => {
      ell(33, 29 + hover, 11.5, 8.8, HAIR[1]);
      ell(23, 32 + hover, 3.0, 3.5, HAIR[0]);
      ell(43, 32 + hover, 3.0, 3.5, HAIR[0]);
    });

    // Adorable chibi face with happy open smile
    part(() => {
      ell(33, 28 + hover, 9.2, 8.4, sph(31, 26 + hover, 9.5, 9, SKIN));
      box(26, 30 + hover, 3, 2, "#f896aa");
      box(37, 30 + hover, 3, 2, "#f896aa");
      if (blink) {
        seg(27, 27 + hover, 30, 27 + hover, K);
        seg(36, 27 + hover, 39, 27 + hover, K);
      } else {
        box(28, 25 + hover, 3, 4, K);
        dot(28, 26 + hover, "#ffffff"); dot(29, 28 + hover, "#c890ff");
        box(36, 25 + hover, 3, 4, K);
        dot(36, 26 + hover, "#ffffff"); dot(37, 28 + hover, "#c890ff");
      }
      // Joyful open D-smile
      box(31, 31 + hover, 4, 2, "#8f2c4a");
      dot(32, 32 + hover, "#ff7d96"); dot(33, 32 + hover, "#ff7d96");
      // Fluffy bangs
      poly([
        [23, 23 + hover], [43, 23 + hover], [41, 28 + hover], [39, 25 + hover],
        [36, 27 + hover], [33, 23 + hover], [30, 27 + hover], [27, 24 + hover], [25, 29 + hover]
      ], HAIR[2]);
      seg(27, 23 + hover, 31, 22 + hover, HAIR[3]);
      seg(35, 22 + hover, 39, 23 + hover, HAIR[3]);
    });

    // Arms cheerfully hugging the broomstick
    part(() => {
      cap(26, 38 + hover, 29, 44 + hover, 2.8, 2.4, CLOAK[2]);
      ell(30, 44 + hover, 2.2, 2.0, SKIN[2]);
      cap(41, 38 + hover, 43, 40 + hover, 2.8, 2.4, CLOAK[1]);
      ell(44, 40 + hover, 2.2, 2.0, SKIN[2]);
    });

    // Iconic crooked purple pointed witch hat nodding gently!
    part(() => {
      const tipX = 48 + tipNod;
      const tipY = 6 + hover + Math.abs(tipNod) * 0.5;
      // Wide brim
      ell(33, 21 + hover, 15.5, 4.4, sph(31, 20 + hover, 16, 5, PURP));
      // Tall crooked cone bent playfully up-right
      poly([
        [23, 20 + hover], [27, 10 + hover], [35, 7 + hover],
        [tipX, tipY], [42, 13 + hover], [43, 20 + hover]
      ], sph(32, 13 + hover, 12, 9, PURP));
      // Gold hatband & cute brass buckle + little star charm
      poly([[23, 17 + hover], [43, 17 + hover], [43, 20 + hover], [23, 20 + hover]], "#f08eb4");
      seg(24, 18 + hover, 42, 18 + hover, GOLD[3]);
      box(30, 16 + hover, 5, 4, GOLD[2]);
      box(31, 17 + hover, 3, 2, PURP[0]);
      dot(38, 12 + hover, GOLD[3]); dot(29, 13 + hover, PURP[4]); dot(30, 12 + hover, PURP[4]);
    });

    // Popping cute little starlight sparks from near her hat & broom!
    const bursts = [
      [16, 22, 0, "#fff298"],
      [53, 17, 12, "#a8f4ff"],
      [56, 28, 24, "#ffd0f0"],
      [19, 12, 36, "#fff298"]
    ];
    for (const [bx, by, off, col] of bursts) {
      const t = (f + off) % 24;
      if (t < 11) {
        const y = by - Math.floor(t * 0.45);
        const r = t < 3 ? 1 : t < 7 ? 3 : 2;
        star(bx, y, r, col, "#4b2b74");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_witch_apprentice_16bit;
},
function(){
const char_doctor_white_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function ring(cx, cy, r, col) {
    const steps = Math.max(16, Math.ceil(r * 8));
    for (let i = 0; i < steps; i++) {
      const a = i / steps * Math.PI * 2;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
    }
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const COAT = ["#9fb0c8", "#c8d6e8", "#eef3fa", "#ffffff"];
  const SHIRT = ["#78a8cc", "#a8d2f0", "#d4ecff"];
  const TIE = ["#1b4e5a", "#2a7684", "#44a0ad"];
  const PANTS = ["#2a3446", "#3f4d66", "#5a6b88"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#2c2020", "#4a3632", "#6c5048", "#94746a"];
  const WOOD = ["#6e4222", "#9e6438", "#c98b54"];
  const SHOE = ["#2a1c1a", "#4d342c", "#735042"];
  const SPEC = ["#6e7e96", "#a2b4cc", "#e0ecff"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.round(Math.sin(ph) * 0.9);
    const nod = (f >= 6 && f <= 16) ? Math.round(Math.sin((f - 6) / 10 * Math.PI) * 1.9) : 0;
    const bodyBob = Math.round(Math.sin(ph * 2) * 0.45);
    const stethSwing = Math.round(Math.sin(ph - 0.6) * 1.1);
    const blink = (f === 10 || f === 11 || f === 35);

    // Shadow
    ell(33, 61, 13, 2.5, "#94a0b8");

    // Legs & polished shoes
    part(() => {
      box(24, 49 + bodyBob, 7, 8, PANTS[1]);
      box(25, 49 + bodyBob, 2, 7, PANTS[2]);
      box(35, 49 + bodyBob, 7, 8, PANTS[0]);
      box(36, 49 + bodyBob, 2, 7, PANTS[1]);
      // Polished shoes
      ell(26, 59, 4.8, 2.4, SHOE[1]);
      dot(24, 58, SHOE[2]); dot(25, 58, "#a6806c");
      ell(39, 59, 4.8, 2.4, SHOE[1]);
      dot(37, 58, SHOE[2]); dot(38, 58, "#a6806c");
    });

    // Crisp white doctor lab coat with shirt, tie, lapels & pen pocket
    part(() => {
      // Back lower coat flaps
      poly([
        [20, 35 + bodyBob], [45, 35 + bodyBob], [46 + sway, 53 + bodyBob],
        [34, 54 + bodyBob], [32, 48 + bodyBob], [30, 54 + bodyBob], [19 + sway, 53 + bodyBob]
      ], sph(31, 43 + bodyBob, 14, 12, COAT));
      // Inner light-blue shirt & dark teal tie
      poly([[28, 35 + bodyBob], [37, 35 + bodyBob], [35, 46 + bodyBob], [30, 46 + bodyBob]], SHIRT[1]);
      seg(31, 36 + bodyBob, 34, 36 + bodyBob, SHIRT[2]);
      poly([[31, 37 + bodyBob], [34, 37 + bodyBob], [34, 44 + bodyBob], [32.5, 46 + bodyBob], [31, 44 + bodyBob]], TIE[1]);
      dot(32, 39 + bodyBob, TIE[2]); dot(32, 42 + bodyBob, TIE[2]);
      // White notched lapels
      poly([[26, 35 + bodyBob], [29, 36 + bodyBob], [30, 46 + bodyBob], [25, 41 + bodyBob]], COAT[3]);
      poly([[39, 35 + bodyBob], [36, 36 + bodyBob], [35, 46 + bodyBob], [40, 41 + bodyBob]], COAT[2]);
      seg(25, 41 + bodyBob, 30, 46 + bodyBob, COAT[0]);
      seg(40, 41 + bodyBob, 35, 46 + bodyBob, COAT[0]);
      // Coat center seam buttons
      dot(34, 48 + bodyBob, COAT[0]); dot(34, 51 + bodyBob, COAT[0]);
      // Breast pocket with red & blue pens!
      box(37, 42 + bodyBob, 5, 4, COAT[1]);
      box(37, 42 + bodyBob, 5, 1, COAT[0]);
      dot(38, 40 + bodyBob, "#d83c48"); dot(38, 41 + bodyBob, "#d83c48");
      dot(40, 40 + bodyBob, "#2c74c8"); dot(40, 41 + bodyBob, "#2c74c8");
      // Lower side coat pockets
      box(22, 47 + bodyBob, 5, 4, COAT[1]);
      box(22, 47 + bodyBob, 5, 1, COAT[0]);
      box(38, 47 + bodyBob, 5, 4, COAT[1]);
      box(38, 47 + bodyBob, 5, 1, COAT[0]);
    });

    // Iconic teal stethoscope draped around neck with dangling silver diaphragm
    part(() => {
      seg(26, 34 + bodyBob, 25, 41 + bodyBob, TIE[0], 2);
      seg(39, 34 + bodyBob, 39, 41 + bodyBob, TIE[0], 2);
      // Curved tube loop
      seg(25, 41 + bodyBob, 27, 45 + bodyBob, TIE[1], 2);
      seg(27, 45 + bodyBob, 32, 46 + bodyBob, TIE[1], 2);
      // Hanging chestpiece swaying softly
      seg(39, 41 + bodyBob, 40 + stethSwing, 45 + bodyBob, TIE[1], 1);
      ell(40 + stethSwing, 46 + bodyBob, 2.3, 2.3, SPEC[1]);
      dot(39 + stethSwing, 45 + bodyBob, "#ffffff");
      // Small ear bud tip on left side
      ell(25, 42 + bodyBob, 1.8, 1.8, SPEC[1]);
    });

    // Left arm warmly tucked near hip
    part(() => {
      cap(43, 37 + bodyBob, 48, 44 + bodyBob, 3.0, 2.6, COAT[2]);
      ell(48, 45 + bodyBob, 2.4, 2.2, SKIN[2]);
      dot(47, 44 + bodyBob, SKIN[3]);
    });

    // Wooden medical clipboard (karte) held by right arm
    part(() => {
      const cx = 10, cy = 35 + bodyBob;
      poly([[cx, cy + 1], [cx + 12, cy], [cx + 13, cy + 16], [cx + 1, cy + 17]], WOOD[1]);
      seg(cx, cy + 2, cx + 1, cy + 16, WOOD[2]);
      // Crisp white paper sheet
      poly([[cx + 1, cy + 2], [cx + 11, cy + 1], [cx + 12, cy + 14], [cx + 2, cy + 15]], "#ffffff");
      // Metal top clip
      box(cx + 4, cy - 1, 5, 3, SPEC[1]);
      box(cx + 5, cy - 1, 3, 1, "#ffffff");
      // Little red medical cross & chart lines
      box(cx + 4, cy + 4, 2, 4, "#e04854");
      box(cx + 3, cy + 5, 4, 2, "#e04854");
      seg(cx + 8, cy + 5, cx + 10, cy + 5, "#4c88c4");
      seg(cx + 3, cy + 9, cx + 10, cy + 8, "#8fa4bc");
      seg(cx + 4, cy + 11, cx + 10, cy + 10, "#8fa4bc");
      seg(cx + 4, cy + 13, cx + 8, cy + 12, "#5ca888");
    });

    // Right arm holding the clipboard
    part(() => {
      cap(22, 37 + bodyBob, 20, 44 + bodyBob, 3.0, 2.6, COAT[3]);
      ell(20, 44 + bodyBob, 2.3, 2.1, SKIN[2]);
    });

    // Head nodding gently with reassurance & kind round glasses!
    const hy = nod + Math.round(bodyBob * 0.5);
    part(() => {
      // Friendly rounded face
      ell(33, 24 + hy, 10.2, 9.2, sph(31, 22 + hy, 10.5, 9.5, SKIN));
      // Ears
      ell(22, 25 + hy, 2.2, 2.8, SKIN[1]);
      ell(44, 25 + hy, 2.2, 2.8, SKIN[1]);
      // Soft cheeks
      box(25, 27 + hy, 3, 2, "#f49aa2");
      box(38, 27 + hy, 3, 2, "#f49aa2");
      // Warm brown smiling eyes
      if (blink) {
        seg(26, 24 + hy, 30, 24 + hy, K);
        seg(36, 24 + hy, 40, 24 + hy, K);
      } else {
        box(27, 22 + hy, 3, 4, K); dot(27, 23 + hy, "#ffffff"); dot(28, 25 + hy, "#946244");
        box(36, 22 + hy, 3, 4, K); dot(36, 23 + hy, "#ffffff"); dot(37, 25 + hy, "#946244");
      }
      // Cute reassuring smile
      seg(31, 29 + hy, 35, 29 + hy, "#9c4e48");
      dot(30, 28 + hy, "#b8685c"); dot(36, 28 + hy, "#b8685c");
      // Round silver wire-rimmed glasses!
      ring(28, 24 + hy, 4.1, SPEC[0]);
      ring(38, 24 + hy, 4.1, SPEC[0]);
      // Bridge & temple bars
      seg(32, 24 + hy, 34, 24 + hy, SPEC[1]);
      seg(22, 23 + hy, 24, 23 + hy, SPEC[0]);
      seg(42, 23 + hy, 44, 23 + hy, SPEC[0]);
      // Diagonal glass glare sweep
      const gl = (f % 36 < 10) ? Math.floor((f % 36) / 3) : 0;
      if (gl > 0 && gl < 4) {
        dot(26 + gl, 22 + hy, "#ffffff");
        dot(36 + gl, 22 + hy, "#ffffff");
      } else {
        dot(26, 22 + hy, "#ffffff");
        dot(36, 22 + hy, "#ffffff");
      }
      // Neat parted dark-brown hair with friendly silver streak at temples
      poly([
        [21, 22 + hy], [21, 14 + hy], [26, 9 + hy], [36, 8 + hy],
        [43, 12 + hy], [45, 22 + hy], [42, 21 + hy], [40, 17 + hy],
        [36, 18 + hy], [32, 16 + hy], [28, 19 + hy], [24, 17 + hy], [22, 22 + hy]
      ], sph(31, 14 + hy, 12, 8, HAIR));
      // Hair sheen band & distinguished silver-grey temple hints
      seg(25, 11 + hy, 35, 10 + hy, HAIR[3]);
      seg(22, 21 + hy, 22, 23 + hy, "#b8c0ce");
      seg(44, 21 + hy, 44, 23 + hy, "#b8c0ce");
      dot(33, 15 + hy, HAIR[0]);
    });

    // Subtle reassuring sparkle beside clipboard/glasses
    const sp = (f + 12) % 36;
    if (sp < 12) {
      star(54, 16, sp < 6 ? Math.min(2, sp) : Math.max(0, 11 - sp), "#a8ecff", "#2a7684");
    }
    const sp2 = (f + 30) % 36;
    if (sp2 < 10) {
      star(11, 26, sp2 < 5 ? Math.min(2, sp2) : Math.max(0, 9 - sp2), "#ffe680", "#8a5a18");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_doctor_white_16bit;
},
function(){
const char_nurse_cap_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const PINK = ["#b85e78", "#de849e", "#f7b4c6", "#ffd8e4", "#fff0f4"];
  const WHITE = ["#b0b8cc", "#d8deec", "#f4f7ff", "#ffffff"];
  const RED = ["#8c1c2c", "#cc2d3e", "#f2505c", "#ff9094"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#3f221e", "#693b30", "#965846", "#c47c62"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const stepL = Math.max(0, Math.round(Math.sin(ph) * 2.0));
    const stepR = Math.max(0, Math.round(-Math.sin(ph) * 2.0));
    const bob = Math.round(Math.abs(Math.sin(ph)) * -1.0);
    const sway = Math.round(Math.sin(ph) * 1.0);
    const blink = (f === 20 || f === 21);

    // Shadow
    ell(34, 61, 13, 2.5, "#b09ab0");

    // Back bob hair silhouette
    part(() => {
      ell(34 + sway, 27 + bob, 12.2, 9.6, HAIR[1]);
      ell(23 + sway, 32 + bob, 3.2, 4.0, HAIR[0]);
      ell(45 + sway, 32 + bob, 3.2, 4.0, HAIR[0]);
    });

    // Cute alternating stepping legs & clean white nurse shoes
    part(() => {
      // Left leg
      box(26, 51 - stepL, 5, 7, WHITE[1]);
      box(27, 51 - stepL, 2, 6, WHITE[3]);
      ell(27, 59 - stepL, 4.4, 2.4, WHITE[2]);
      seg(24, 60 - stepL, 30, 60 - stepL, PINK[1]);
      dot(25, 58 - stepL, WHITE[3]);
      // Right leg
      box(37, 51 - stepR, 5, 7, WHITE[0]);
      box(38, 51 - stepR, 2, 6, WHITE[2]);
      ell(40, 59 - stepR, 4.4, 2.4, WHITE[2]);
      seg(37, 60 - stepR, 43, 60 - stepR, PINK[1]);
      dot(38, 58 - stepR, WHITE[3]);
    });

    // Clean pastel-pink collared nurse dress with white trim & pocket
    part(() => {
      poly([
        [24 + sway, 36 + bob], [44 + sway, 36 + bob],
        [47 + sway, 52 + bob], [21 + sway, 52 + bob]
      ], sph(32 + sway, 43 + bob, 13, 10, PINK));
      // White skirt hem trim
      seg(22 + sway, 50 + bob, 46 + sway, 50 + bob, WHITE[2], 2);
      // White rounded Peter-Pan collar
      ell(30 + sway, 37 + bob, 4.2, 2.2, WHITE[3]);
      ell(38 + sway, 37 + bob, 4.2, 2.2, WHITE[2]);
      dot(34 + sway, 38 + bob, PINK[0]);
      // White waist belt accent
      box(23 + sway, 45 + bob, 22, 2, WHITE[2]);
      box(32 + sway, 44 + bob, 4, 4, PINK[2]);
      dot(33 + sway, 45 + bob, WHITE[3]);
      // Tiny cute buttons
      dot(34 + sway, 41 + bob, WHITE[3]);
      dot(34 + sway, 43 + bob, WHITE[3]);
    });

    // Head with sweet smile & neat bangs
    part(() => {
      ell(34 + sway, 26 + bob, 9.6, 8.8, sph(32 + sway, 24 + bob, 10, 9.5, SKIN));
      box(27 + sway, 28 + bob, 3, 2, "#f898aa");
      box(39 + sway, 28 + bob, 3, 2, "#f898aa");
      dot(28 + sway, 28 + bob, "#ffc8d4"); dot(40 + sway, 28 + bob, "#ffc8d4");
      if (blink) {
        seg(28 + sway, 26 + bob, 31 + sway, 26 + bob, K);
        seg(37 + sway, 26 + bob, 40 + sway, 26 + bob, K);
      } else {
        box(28 + sway, 24 + bob, 3, 4, K);
        dot(28 + sway, 25 + bob, "#ffffff"); dot(29 + sway, 27 + bob, "#b06c48");
        box(37 + sway, 24 + bob, 3, 4, K);
        dot(37 + sway, 25 + bob, "#ffffff"); dot(38 + sway, 27 + bob, "#b06c48");
      }
      // Sweet open smile
      seg(32 + sway, 30 + bob, 36 + sway, 30 + bob, "#9e3b4f");
      dot(33 + sway, 31 + bob, "#f4788f"); dot(35 + sway, 31 + bob, "#f4788f");
      // Smooth chestnut bob bangs with cute side hairclip
      poly([
        [24 + sway, 21 + bob], [44 + sway, 21 + bob], [43 + sway, 28 + bob],
        [41 + sway, 24 + bob], [38 + sway, 21 + bob], [35 + sway, 24 + bob],
        [32 + sway, 20 + bob], [29 + sway, 24 + bob], [26 + sway, 21 + bob], [24 + sway, 28 + bob]
      ], HAIR[2]);
      seg(27 + sway, 20 + bob, 32 + sway, 19 + bob, HAIR[3]);
      seg(36 + sway, 19 + bob, 41 + sway, 20 + bob, HAIR[3]);
      // Tiny pastel pink hairclip on right temple
      box(40 + sway, 23 + bob, 3, 2, PINK[3]);
      dot(42 + sway, 23 + bob, WHITE[3]);
    });

    // Crisp classic Nurse Cap with radiant red cross emblem
    part(() => {
      poly([
        [24 + sway, 19 + bob], [22 + sway, 11 + bob], [34 + sway, 8 + bob],
        [46 + sway, 11 + bob], [44 + sway, 19 + bob]
      ], sph(32 + sway, 13 + bob, 12, 6, WHITE));
      // Soft pink brim band
      seg(24 + sway, 17 + bob, 44 + sway, 17 + bob, PINK[2], 2);
      // Red cross badge
      box(33 + sway, 10 + bob, 2, 6, RED[1]);
      box(31 + sway, 12 + bob, 6, 2, RED[1]);
      dot(33 + sway, 12 + bob, RED[3]);
    });

    // First-aid pouch hugged snug across the chest with glowing red cross!
    const px = 34 + sway, py = 43 + bob;
    const crossGlow = Math.sin(ph);
    part(() => {
      // Handle loop peeking above pouch
      seg(px - 3, py - 6, px + 3, py - 6, RED[2], 2);
      // Rounded white-and-coral medical pouch
      poly([
        [px - 8, py - 4], [px + 8, py - 4], [px + 9, py + 5], [px - 9, py + 5]
      ], sph(px - 1, py, 9, 6, WHITE));
      // Soft zipper line & side coral piping
      seg(px - 8, py - 2, px + 8, py - 2, PINK[1]);
      dot(px + 5, py - 2, "#c8d0e0");
      seg(px - 8, py + 4, px + 8, py + 4, PINK[2]);
      // Prominent red cross pulsing with bright warmth!
      const cc = crossGlow > 0.5 ? RED[3] : crossGlow > -0.2 ? RED[2] : RED[1];
      box(px - 1, py - 1, 3, 6, cc);
      box(px - 3, py + 1, 7, 2, cc);
      dot(px, py + 1, crossGlow > 0.35 ? "#ffffff" : "#ffc0c6");
    });

    // Both gentle arms hugging the first-aid pouch
    part(() => {
      cap(22 + sway, 38 + bob, px - 8, py + 1, 2.8, 2.5, PINK[3]);
      ell(px - 8, py + 1, 2.3, 2.2, SKIN[2]);
      cap(46 + sway, 38 + bob, px + 8, py + 1, 2.8, 2.5, PINK[2]);
      ell(px + 8, py + 1, 2.3, 2.2, SKIN[2]);
    });

    // Sparkling shine glinting off the red cross emblem & cheerful healing mote!
    if (crossGlow > 0.45) {
      star(px + 3, py - 1, crossGlow > 0.8 ? 3 : 2, "#fff5cc", "#8c1c2c");
    }
    const ht = (f + 8) % 24;
    if (ht < 12) {
      const hy = 22 - Math.floor(ht * 0.6);
      star(54, hy, ht < 6 ? Math.min(2, ht) : Math.max(0, 11 - ht), "#ffd0de", "#b85e78");
    }
    const ht2 = (f + 20) % 24;
    if (ht2 < 10) {
      star(14, 34 - Math.floor(ht2 * 0.5), ht2 < 5 ? 2 : 1, "#fff6be", "#b85e78");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_nurse_cap_16bit;
},
function(){
const char_police_officer_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const NAVY = ["#1a223d", "#263662", "#3a528c", "#5675b8"];
  const SHIRT = ["#94c4ec", "#c4e2fa", "#eef7ff"];
  const GOLD = ["#824d14", "#bd7e20", "#f0b936", "#fff19b"];
  const BLACK = ["#181a24", "#2a2e40", "#454c66", "#7a86a8"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#1d1c28", "#353348", "#504d68"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const bob = Math.round(Math.sin(ph) * 0.65);
    const saluteLift = Math.round((Math.sin(ph - 0.3) * 0.5 + 0.5) * -2.2);
    const blink = (f === 28 || f === 29);

    // Shadow
    ell(34, 61, 13, 2.5, "#8d96b0");

    // Legs & glossy black leather uniform shoes
    part(() => {
      box(25, 49 + bob, 7, 8, NAVY[1]);
      box(26, 49 + bob, 2, 7, NAVY[2]);
      box(36, 49 + bob, 7, 8, NAVY[0]);
      box(37, 49 + bob, 2, 7, NAVY[1]);
      // Crisp trouser crease line
      ell(27, 59, 4.8, 2.4, BLACK[1]); dot(25, 58, BLACK[3]); dot(26, 58, "#ffffff");
      ell(40, 59, 4.8, 2.4, BLACK[1]); dot(38, 58, BLACK[3]); dot(39, 58, "#ffffff");
    });

    // Crisp navy uniform jacket with gold buttons, belt, radio pouch & badge
    part(() => {
      poly([
        [23, 35 + bob], [45, 35 + bob], [45, 50 + bob], [23, 50 + bob]
      ], sph(32, 41 + bob, 13, 10, NAVY));
      // Sky-blue collared shirt & dark navy tie
      poly([[30, 35 + bob], [38, 35 + bob], [36, 42 + bob], [32, 42 + bob]], SHIRT[1]);
      poly([[33, 36 + bob], [35, 36 + bob], [35, 43 + bob], [34, 44 + bob], [33, 43 + bob]], NAVY[0]);
      // Shoulder epaulets with gold pip
      box(23, 34 + bob, 6, 2, NAVY[2]); dot(26, 35 + bob, GOLD[3]);
      box(39, 34 + bob, 6, 2, NAVY[2]); dot(42, 35 + bob, GOLD[3]);
      // Double-breasted gleaming gold buttons!
      for (const by of [39, 42]) {
        dot(30, by + bob, GOLD[3]); dot(31, by + bob, GOLD[2]);
        dot(37, by + bob, GOLD[3]); dot(38, by + bob, GOLD[2]);
      }
      // Gold breast shield badge (viewer right)
      box(38, 37 + bob, 4, 4, GOLD[2]);
      dot(39, 38 + bob, GOLD[3]); dot(40, 38 + bob, "#ffffff");
      // Breast pocket flap
      box(25, 39 + bob, 4, 2, NAVY[0]);
      // Wide utility belt & silver buckle + waist radio pouch
      box(23, 45 + bob, 22, 3, BLACK[0]);
      box(24, 46 + bob, 20, 1, BLACK[2]);
      box(32, 45 + bob, 4, 3, GOLD[2]); dot(33, 46 + bob, "#fff6b8");
      // Little black pouch on right hip
      box(42, 45 + bob, 4, 5, BLACK[1]); dot(43, 46 + bob, GOLD[2]);
    });

    // Left arm straight & crisp at side
    part(() => {
      cap(45, 37 + bob, 48, 46 + bob, 3.0, 2.7, NAVY[1]);
      box(45, 45 + bob, 5, 2, GOLD[2]);
      ell(48, 48 + bob, 2.4, 2.2, SKIN[2]);
    });

    // Head with cheerful honest smile
    part(() => {
      ell(34, 25 + bob, 9.6, 8.8, sph(32, 23 + bob, 10, 9.5, SKIN));
      ell(23, 25 + bob, 2.0, 2.6, SKIN[1]);
      ell(45, 25 + bob, 2.0, 2.6, SKIN[1]);
      box(27, 27 + bob, 3, 2, "#f498a2");
      box(39, 27 + bob, 3, 2, "#f498a2");
      if (blink) {
        seg(28, 25 + bob, 31, 25 + bob, K);
        seg(37, 25 + bob, 40, 25 + bob, K);
      } else {
        box(28, 23 + bob, 3, 4, K); dot(28, 24 + bob, "#ffffff"); dot(29, 26 + bob, "#5080c8");
        box(37, 23 + bob, 3, 4, K); dot(37, 24 + bob, "#ffffff"); dot(38, 26 + bob, "#5080c8");
      }
      // Dependable cheerful grin
      seg(32, 29 + bob, 36, 29 + bob, "#8a3e44");
      dot(33, 30 + bob, "#d4646c"); dot(35, 30 + bob, "#d4646c");
      // Short tidy dark hair peeking below cap
      poly([[23, 21 + bob], [45, 21 + bob], [44, 25 + bob], [42, 22 + bob], [26, 22 + bob], [24, 25 + bob]], HAIR[1]);
    });

    // Crisp Navy Peaked Police Cap with glossy visor & radiant gold shield!
    part(() => {
      // Wide octagonal crown
      poly([
        [20, 14 + bob], [27, 8 + bob], [41, 8 + bob], [48, 14 + bob],
        [44, 20 + bob], [24, 20 + bob]
      ], sph(31, 13 + bob, 14, 7, NAVY));
      // Dark cap band & gold chin-cord
      box(23, 17 + bob, 22, 3, BLACK[1]);
      seg(24, 18 + bob, 44, 18 + bob, GOLD[2]);
      // Shiny curved black visor peak
      poly([
        [23, 20 + bob], [45, 20 + bob], [43, 23 + bob], [25, 23 + bob]
      ], BLACK[0]);
      seg(26, 21 + bob, 38, 21 + bob, BLACK[3]);
      dot(29, 21 + bob, "#d8e6ff");
      // Gold crest emblem badge centered on crown
      poly([[34, 10 + bob], [38, 13 + bob], [36, 17 + bob], [32, 17 + bob], [30, 13 + bob]], GOLD[2]);
      box(33, 12 + bob, 2, 3, GOLD[3]);
      dot(33, 12 + bob, "#ffffff");
    });

    // Right arm bent sharply in a crisp energetic SALUTE!
    part(() => {
      // Upper arm out to left
      cap(23, 37 + bob, 13, 36 + bob + Math.round(saluteLift * 0.4), 3.1, 2.8, NAVY[2]);
      // Forearm angled crisply up to cap brim!
      cap(13, 36 + bob + Math.round(saluteLift * 0.4), 22, 23 + bob + saluteLift, 2.8, 2.4, NAVY[3]);
      // Gold cuff stripe
      seg(19, 26 + bob + saluteLift, 22, 28 + bob + saluteLift, GOLD[3]);
      // Flat white-gloved saluting hand right by the cap visor
      poly([
        [20, 21 + bob + saluteLift], [26, 20 + bob + saluteLift],
        [27, 23 + bob + saluteLift], [21, 25 + bob + saluteLift]
      ], "#f6f8ff");
      dot(21, 22 + bob + saluteLift, "#ffffff");
      seg(22, 24 + bob + saluteLift, 26, 22 + bob + saluteLift, "#bcc6dc");
    });

    // Gleaming star sparkles flashing on gold buttons & cap badge in sequence!
    const g1 = f % 24;
    if (g1 < 7) {
      star(34, 11 + bob, g1 < 4 ? Math.min(3, g1) : 6 - g1, "#fff8b0", "#824d14");
    }
    const g2 = (f + 10) % 24;
    if (g2 < 7) {
      star(40, 38 + bob, g2 < 4 ? Math.min(2, g2) : 6 - g2, "#fff8b0", "#824d14");
    }
    const g3 = (f + 18) % 24;
    if (g3 < 6) {
      star(30, 42 + bob, g3 < 3 ? 2 : 1, "#fff8b0", "#824d14");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_police_officer_16bit;
},
function(){
const char_firefighter_hero_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const COAT = ["#1f2430", "#323a4c", "#4b556e", "#697594"];
  const RED = ["#6a141c", "#a8242e", "#e03c3c", "#ff7064"];
  const YEL = ["#b58616", "#e6b824", "#ffe04c", "#fff6a8"];
  const SILV = ["#8696ab", "#bccade", "#eef4ff"];
  const BRASS = ["#7a4814", "#bc7e22", "#f0b936", "#fff09c"];
  const SKIN = ["#be785c", "#e09c7c", "#f4c0a0", "#ffdcc4"];
  const HOSE = ["#8c8478", "#bdb4a4", "#e4dccd"];
  const WATER = ["#2b80c8", "#58b8f0", "#a6e6ff", "#f2fbff"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const bob = Math.round(Math.sin(ph) * 0.65);
    const recoil = (f % 6 < 2) ? -1 : 0;

    // Shadow
    ell(26, 61, 14, 2.6, "#8d92a2");

    // Heavy black bunker pants & yellow-trimmed fire boots
    part(() => {
      box(16, 48 + bob, 7, 8, COAT[1]);
      box(16, 51 + bob, 7, 2, YEL[2]);
      box(27, 48 + bob, 7, 8, COAT[0]);
      box(27, 51 + bob, 7, 2, YEL[1]);
      // Thick rubber boots with yellow toe rim
      box(14, 55, 10, 6, COAT[0]);
      seg(15, 59, 22, 59, YEL[2]);
      dot(15, 56, COAT[3]);
      box(27, 55, 10, 6, COAT[0]);
      seg(28, 59, 35, 59, YEL[2]);
      dot(28, 56, COAT[3]);
    });

    // Heavy dark bunker coat with vivid yellow/silver reflective safety stripes!
    part(() => {
      poly([
        [15, 34 + bob], [35, 34 + bob], [36, 50 + bob], [14, 50 + bob]
      ], sph(23, 41 + bob, 12, 10, COAT));
      // Vertical zipper flap
      box(24, 35 + bob, 3, 14, COAT[0]);
      // Bright yellow reflective horizontal bands with silver center gleam!
      box(15, 39 + bob, 20, 3, YEL[2]);
      seg(16, 40 + bob, 34, 40 + bob, SILV[2]);
      box(14, 46 + bob, 22, 3, YEL[2]);
      seg(15, 47 + bob, 35, 47 + bob, SILV[2]);
      // Moving reflective sheen shimmer
      const sh = 15 + (f % 20);
      if (sh < 34) { dot(sh, 40 + bob, "#ffffff"); dot(sh, 47 + bob, "#ffffff"); }
      // High collar with red flap
      box(19, 33 + bob, 12, 3, COAT[2]);
      box(23, 34 + bob, 4, 2, YEL[2]);
    });

    // Trailing coiled canvas fire hose looping under arm to nozzle
    part(() => {
      seg(11, 58, 9, 46 + bob, HOSE[1], 4);
      seg(9, 46 + bob, 14, 42 + bob, HOSE[1], 4);
      seg(14, 42 + bob, 29 + recoil, 42 + bob, HOSE[2], 3);
      // Inner seam lines
      seg(11, 58, 9, 46 + bob, HOSE[0], 1);
      seg(14, 42 + bob, 29 + recoil, 42 + bob, HOSE[0], 1);
      // Brass coupling collar
      box(28 + recoil, 40 + bob, 3, 5, BRASS[2]);
      dot(29 + recoil, 41 + bob, BRASS[3]);
    });

    // Left rear hand supporting the hose loop
    part(() => {
      cap(16, 36 + bob, 14, 42 + bob, 3.0, 2.5, COAT[2]);
      seg(13, 39 + bob, 17, 40 + bob, YEL[2]);
      ell(15, 43 + bob, 2.6, 2.3, "#c47428");
    });

    // Head with brave determined grin
    part(() => {
      ell(25, 25 + bob, 9.4, 8.6, sph(23, 23 + bob, 10, 9, SKIN));
      box(18, 27 + bob, 3, 2, "#eb908a");
      box(30, 27 + bob, 3, 2, "#eb908a");
      // Determined brows & eyes looking right toward water spray
      box(21, 23 + bob, 3, 4, K); dot(22, 24 + bob, "#ffffff"); dot(22, 26 + bob, "#a66c3e");
      box(30, 23 + bob, 3, 4, K); dot(31, 24 + bob, "#ffffff"); dot(31, 26 + bob, "#a66c3e");
      seg(20, 21 + bob, 24, 22 + bob, "#593224", 2);
      seg(34, 21 + bob, 29, 22 + bob, "#593224", 2);
      // Confident grin
      box(24, 29 + bob, 5, 2, "#7e2d32");
      box(25, 29 + bob, 3, 1, "#fff8f0");
    });

    // Iconic glossy red Firefighter Helmet with crest, badge & flipped-up visor!
    part(() => {
      // Wide flared rear neck-brim
      poly([
        [10, 22 + bob], [14, 18 + bob], [36, 18 + bob],
        [40, 20 + bob], [35, 22 + bob], [13, 25 + bob]
      ], sph(23, 20 + bob, 15, 4, RED));
      // Tall glossy dome
      poly([
        [15, 19 + bob], [17, 10 + bob], [25, 7 + bob],
        [33, 10 + bob], [35, 19 + bob]
      ], sph(23, 12 + bob, 11, 8, RED));
      // Raised center crest ridge
      seg(25, 7 + bob, 25, 18 + bob, RED[1], 2);
      seg(24, 8 + bob, 24, 17 + bob, RED[3]);
      // Yellow front shield badge
      poly([[23, 11 + bob], [28, 11 + bob], [29, 17 + bob], [25.5, 19 + bob], [22, 17 + bob]], YEL[2]);
      dot(25, 13 + bob, RED[1]); dot(26, 13 + bob, RED[1]); dot(25, 15 + bob, YEL[3]);
      // Specular glossy helmet highlight
      dot(19, 11 + bob, "#ffffff"); dot(20, 10 + bob, "#ffcabf"); dot(19, 12 + bob, "#ffcabf");
      // Flipped-up clear-blue visor shield resting across front brim
      poly([[16, 18 + bob], [35, 17 + bob], [36, 20 + bob], [17, 21 + bob]], "#80c8ec");
      seg(18, 18 + bob, 28, 18 + bob, "#e8f8ff");
    });

    // Front right arm bracing chunky brass/silver fire nozzle!
    part(() => {
      cap(33, 37 + bob, 37 + recoil, 42 + bob, 3.0, 2.6, COAT[3]);
      seg(32, 39 + bob, 37, 40 + bob, YEL[2]);
      ell(35 + recoil, 42 + bob, 2.6, 2.3, "#d88830");
    });

    // Chunky metallic Fire Nozzle pointed forward-right!
    part(() => {
      const nx = 30 + recoil, ny = 42 + bob;
      poly([[nx, ny - 2], [nx + 10, ny - 3], [nx + 15, ny - 2], [nx + 15, ny + 2], [nx + 10, ny + 3], [nx, ny + 2]], SILV[1]);
      seg(nx + 1, ny - 1, nx + 13, ny - 1, SILV[2]);
      // Brass shutoff grip handle underneath & front nozzle tip ring
      box(nx + 6, ny + 2, 3, 4, BRASS[1]);
      box(nx + 13, ny - 3, 3, 6, BRASS[2]);
      dot(nx + 14, ny - 2, BRASS[3]);
    });

    // Dynamic glistening water spray jet shooting out of nozzle (cleanly inside right margin!)
    const sx = 46 + recoil, sy = 42 + bob;
    part(() => {
      const len = 11 + (f % 3);
      const wOff = Math.round(Math.sin(f * 0.9) * 1.1);
      // Main bright water stream cone
      poly([
        [sx, sy - 1], [sx + len, sy - 5 + wOff],
        [sx + len + 2, sy + wOff], [sx + len, sy + 5 + wOff], [sx, sy + 2]
      ], sph(sx + 7, sy, 9, 5, WATER));
      // Inner foam streak highlights
      seg(sx + 1, sy, sx + len - 2, sy - 2 + wOff, "#f2fbff");
      seg(sx + 2, sy + 1, sx + len - 1, sy + 1 + wOff, "#ffffff");
      // Sparkling spray droplets shooting & fanning gently
      for (let i = 0; i < 6; i++) {
        const dt = (f * 2 + i * 5) % 13;
        const dx = sx + 3 + dt;
        const dy = sy + Math.round((i % 2 === 0 ? -1 : 1) * (dt * 0.4) + Math.sin(dt + i) * 1.4);
        if (dx <= 60 && dy >= 30 && dy <= 53) {
          dot(dx, dy, dt < 7 ? "#ffffff" : WATER[2]);
          if (dt % 3 === 0) dot(dx - 1, dy, WATER[1]);
        }
      }
    }, c32("#2368a8"));
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_firefighter_hero_16bit;
},
function(){
const char_basketball_player_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const RED = ["#6e1420", "#b0202c", "#e03838", "#ff6d5e"];
  const WHITE = ["#b0b6c6", "#dce2ee", "#f8faff", "#ffffff"];
  const GOLD = ["#b87a1c", "#f0b832", "#ffea82"];
  const SKIN = ["#8f5236", "#b8704a", "#d68e62", "#f0b082"];
  const HAIR = ["#18141c", "#2e2632", "#4a3e4c"];
  const BALL = ["#8a320e", "#cc5214", "#f47820", "#ffaa42", "#ffd884"];

  function drawScene(f) {
    // 2 crisp dribble bounces per 48 frames (period = 24f)
    const t = (f % 24) / 24;
    // Parabolic bounce height (0 at floor, 1 at hand)
    const bounceNorm = 4 * t * (1 - t);
    const hitFloor = (t < 0.08 || t > 0.94);
    const squashX = hitFloor ? 1.4 : 0;
    const squashY = hitFloor ? -1.4 : 0;
    const ballY = Math.round(53 - bounceNorm * 16);
    const kneeDip = Math.round((1 - bounceNorm) * 1.4);
    const handY = Math.round(42 - Math.max(0, bounceNorm - 0.35) * 9);
    const blink = (f === 36 || f === 37);

    // Contact shadows under player and under bouncing basketball!
    ell(26, 61, 13, 2.4, "#9290a6");
    ell(51, 61, Math.round(4.5 + (1 - bounceNorm) * 3.0), 1.9, "#9290a6");

    // Athletic legs, striped white socks & chunky red/white high-top sneakers!
    part(() => {
      // Back left leg
      box(18, 49 + kneeDip, 5, 7 - Math.round(kneeDip * 0.5), SKIN[1]);
      box(18, 53, 5, 4, WHITE[2]); seg(18, 54, 22, 54, RED[2]);
      poly([[15, 57], [24, 57], [24, 60], [15, 60]], RED[1]);
      box(15, 59, 9, 2, WHITE[2]); dot(18, 57, WHITE[3]);
      // Front right leg
      box(30, 49 + kneeDip, 5, 7 - Math.round(kneeDip * 0.5), SKIN[2]);
      box(30, 53, 5, 4, WHITE[2]); seg(30, 54, 34, 54, RED[2]);
      poly([[29, 57], [38, 57], [38, 60], [29, 60]], RED[2]);
      box(29, 59, 9, 2, WHITE[3]); dot(33, 57, WHITE[3]);
    });

    // Red basketball shorts with crisp white side stripe
    part(() => {
      poly([
        [18, 43 + kneeDip], [36, 43 + kneeDip], [38, 52 + kneeDip],
        [28, 52 + kneeDip], [27, 48 + kneeDip], [26, 52 + kneeDip], [16, 52 + kneeDip]
      ], sph(25, 47 + kneeDip, 12, 6, RED));
      seg(18, 44 + kneeDip, 17, 51 + kneeDip, WHITE[2]);
      seg(36, 44 + kneeDip, 37, 51 + kneeDip, WHITE[2]);
      box(18, 43 + kneeDip, 18, 2, WHITE[2]);
    });

    // Red sleeveless jersey with gold/white collar trim & crisp number 7!
    part(() => {
      poly([
        [19, 32 + kneeDip], [35, 32 + kneeDip], [36, 44 + kneeDip], [18, 44 + kneeDip]
      ], sph(25, 37 + kneeDip, 10, 8, RED));
      // White/gold neck & armhole trim
      seg(22, 32 + kneeDip, 32, 32 + kneeDip, WHITE[3]);
      seg(23, 33 + kneeDip, 31, 33 + kneeDip, GOLD[1]);
      // Side stripe
      seg(19, 34 + kneeDip, 18, 43 + kneeDip, WHITE[2]);
      seg(35, 34 + kneeDip, 36, 43 + kneeDip, WHITE[2]);
      // Bold number "7" on chest
      box(25, 36 + kneeDip, 5, 1, WHITE[3]);
      seg(29, 37 + kneeDip, 27, 42 + kneeDip, WHITE[3], 2);
      seg(29, 37 + kneeDip, 27, 41 + kneeDip, WHITE[3], 1);
    });

    // Left arm held out for athletic balance/guard
    part(() => {
      cap(18, 34 + kneeDip, 10, 41 + kneeDip, 2.7, 2.3, SKIN[2]);
      // White wristband
      box(9, 40 + kneeDip, 3, 2, WHITE[2]);
      ell(9, 43 + kneeDip, 2.4, 2.1, SKIN[2]);
    });

    // Head with crisp spiky hair, white headband & joyful athletic grin!
    part(() => {
      ell(27, 23 + kneeDip, 9.6, 8.8, sph(25, 21 + kneeDip, 10, 9.5, SKIN));
      box(20, 26 + kneeDip, 3, 2, "#cc6c58");
      box(32, 26 + kneeDip, 3, 2, "#cc6c58");
      if (blink) {
        seg(22, 23 + kneeDip, 25, 23 + kneeDip, K);
        seg(31, 23 + kneeDip, 34, 23 + kneeDip, K);
      } else {
        box(23, 21 + kneeDip, 3, 4, K); dot(23, 22 + kneeDip, "#ffffff"); dot(24, 24 + kneeDip, "#f4a442");
        box(31, 21 + kneeDip, 3, 4, K); dot(31, 22 + kneeDip, "#ffffff"); dot(32, 24 + kneeDip, "#f4a442");
      }
      // Confident athletic grin
      box(25, 27 + kneeDip, 6, 2, "#5e1c24");
      box(26, 27 + kneeDip, 4, 1, "#fff8f0");
      // White sweatband with red stripe!
      poly([[18, 17 + kneeDip], [36, 17 + kneeDip], [37, 20 + kneeDip], [17, 20 + kneeDip]], WHITE[3]);
      seg(18, 18 + kneeDip, 36, 18 + kneeDip, RED[2]);
      // Spiky dark-espresso hair above headband
      poly([
        [17, 17 + kneeDip], [15, 13 + kneeDip], [20, 12 + kneeDip], [21, 7 + kneeDip],
        [26, 11 + kneeDip], [29, 7 + kneeDip], [32, 11 + kneeDip], [36, 8 + kneeDip],
        [37, 13 + kneeDip], [39, 15 + kneeDip], [36, 17 + kneeDip]
      ], sph(25, 12 + kneeDip, 11, 6, HAIR));
      dot(22, 11 + kneeDip, HAIR[2]); dot(29, 10 + kneeDip, HAIR[2]);
    });

    // Right arm reaching smoothly out & down to dribble the basketball!
    part(() => {
      cap(35, 34 + kneeDip, 43, 38 + kneeDip, 2.7, 2.4, SKIN[2]);
      cap(43, 38 + kneeDip, 49, handY, 2.4, 2.2, SKIN[2]);
      // Red athletic wristband
      box(47, handY - 2, 3, 2, RED[2]);
      ell(50, handY + 1, 2.6, 2.0, SKIN[2]);
    });

    // Iconic ribbed orange basketball bouncing rhythmically with squash & seams!
    const bx = 51, by = ballY;
    part(() => {
      ell(bx, by, 7.6 + squashX, 7.6 + squashY, sph(bx - 2, by - 2, 8 + squashX, 8 + squashY, BALL));
      // Rotating black basketball seam curves!
      const rot = Math.round(Math.sin(t * Math.PI * 2) * 2);
      seg(bx - 6, by + rot, bx + 6, by - rot, "#3a1610");
      seg(bx, by - 7 - squashY, bx, by + 7 + squashY, "#3a1610");
      seg(bx - 4, by - 5, bx - 3, by + 5, "#4d1e14");
      seg(bx + 4, by - 5, bx + 3, by + 5, "#4d1e14");
      // Glossy orange highlight
      dot(bx - 3, by - 4, "#fff2bc"); dot(bx - 2, by - 4, BALL[4]);
    });

    // Crisp floor impact puff marks when basketball hits floor!
    if (t < 0.16) {
      seg(41, 59, 43, 58, "#e6ecf8");
      seg(59, 59, 61, 58, "#e6ecf8");
      dot(42, 56, "#ffffff"); dot(60, 56, "#ffffff");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_basketball_player_16bit;
}
]);

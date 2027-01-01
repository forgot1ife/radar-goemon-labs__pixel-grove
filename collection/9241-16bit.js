window.pixelBatch("9241-16bit",[
function(){
const veh_propeller_biplane_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const topBuf = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#21172b"),
    W: rgb("#ffffff"),
    B0: rgb("#16396b"), B1: rgb("#235da8"), B2: rgb("#3b89db"), B3: rgb("#6ec0fa"), B4: rgb("#bce8ff"),
    C0: rgb("#89a1bd"), C1: rgb("#bfd1e3"), C2: rgb("#eaf3fb"), C3: rgb("#ffffff"),
    R0: rgb("#7d1a2c"), R1: rgb("#bd2c3e"), R2: rgb("#f05456"), R3: rgb("#ff998a"),
    G0: rgb("#7a3c14"), G1: rgb("#bd6820"), G2: rgb("#f0a435"), G3: rgb("#ffe075"),
    L0: rgb("#1a3452"), L1: rgb("#2d618a"), L2: rgb("#5cb0d9"), L3: rgb("#c7f2ff"),
    M0: rgb("#3d475c"), M1: rgb("#697791"), M2: rgb("#9fb0c7"), M3: rgb("#d8e4f0"),
    T0: rgb("#1e1b29"), T1: rgb("#36334a"), T2: rgb("#5a5875"),
    P0: rgb("#a6bfd4"), P1: rgb("#e3f2ff"),
    S0: rgb("#808ea6"), S1: rgb("#b8c8db"), S2: rgb("#e8f3ff")
  };
  const BLUE = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const CREAM = [C.C0, C.C1, C.C2, C.C3];
  const RED = [C.R0, C.R1, C.R2, C.R3];
  const GOLD = [C.G0, C.G1, C.G2, C.G3];
  const METAL = [C.M0, C.M1, C.M2, C.M3];
  const GLASS = [C.L0, C.L1, C.L2, C.L3];
  const TIRE = [C.T0, C.T1, C.T2];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(v * ramp.length + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r, d) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.25 + 0.75 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l, x, y, d || 0));
        }
      }
    }
  }
  function poly(p, r, d) {
    let lo = 999, hi = -999, lx = 999, hx = -999;
    for (const q of p) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > hx) hx = q[0];
    }
    const spanY = Math.max(1, hi - lo), spanX = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else {
            const t = 1 - ((y - lo) / spanY * 0.65 + (x - lx) / spanX * 0.35);
            px(x, y, tone(r, t, x, y, d || 0));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function paintProp(cx, cy, f) {
    cur = topBuf; bx0 = by0 = S; bx1 = by1 = 0;
    const ang = (f * Math.PI * 2) / 6;
    // Translucent-free crisp pixel blur ring segments alternating like fast spin
    const ringR = 12;
    for (let a = 0; a < 24; a++) {
      const th = a * Math.PI / 12 + (f % 4) * 0.25;
      if ((a + f) % 3 !== 0) continue;
      const sx = cx + Math.cos(th) * 3.8;
      const sy = cy + Math.sin(th) * ringR;
      const ex = cx + Math.cos(th + 0.35) * 4.2;
      const ey = cy + Math.sin(th + 0.35) * ringR;
      seg(sx, sy, ex, ey, (a % 2 === 0) ? C.P1 : C.P0, 1);
    }
    // Two primary propeller blades
    for (let b = 0; b < 2; b++) {
      const th = ang + b * Math.PI;
      const dx = Math.cos(th) * 3.4;
      const dy = Math.sin(th) * 12.2;
      // Outer dark blade outline simulated via thicker pass
      seg(cx, cy, cx + dx, cy + dy, C.K, 4);
    }
    for (let b = 0; b < 2; b++) {
      const th = ang + b * Math.PI;
      const dx = Math.cos(th) * 3.2;
      const dy = Math.sin(th) * 11.4;
      seg(cx, cy, cx + dx, cy + dy, C.M2, 2);
      seg(cx + dx * 0.72, cy + dy * 0.72, cx + dx * 0.94, cy + dy * 0.94, C.R2, 2);
      px(cx + dx * 0.35, cy + dy * 0.35, C.W);
    }
    // Gold/silver spinner cone
    part(() => {}, 0);
    cur = topBuf;
    ell(cx, cy, 4.2, 4.2, C.K);
    ell(cx, cy, 3.3, 3.3, RED);
    px(cx - 1, cy - 1, C.W);
    px(cx, cy - 2, C.R3);
    px(cx + 2, cy + 1, C.R0);
    cur = base;
    for (let i = 0; i < S * S; i++) if (topBuf[i]) base[i] = topBuf[i];
    topBuf.fill(0);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const dy = Math.round(Math.sin(t) * 2.2);
    const pitch = Math.round(Math.cos(t) * 0.6);

    // Trailing speed breeze wisps behind plane
    for (let i = 0; i < 3; i++) {
      const phase = (f * 3 + i * 16) % 48;
      const lx = 14 - Math.floor(phase * 0.25);
      const len = phase < 24 ? 5 + (i % 2) * 2 : 3;
      const ly = 22 + i * 11 + dy - (i === 1 ? 2 : 0);
      if (lx >= 4 && lx + len <= 22) {
        part(() => seg(lx, ly, lx + len, ly, i % 2 === 0 ? C.S2 : C.S1, 1), C.B1, 0);
      }
    }

    // Far upper wing tip (behind fuselage)
    part(() => {
      poly([[20, 14 + dy], [47, 15 + dy], [52, 20 + dy], [23, 19 + dy]], BLUE, 0.3);
      seg(21, 15 + dy, 48, 16 + dy, C.B4);
      seg(24, 18 + dy, 50, 19 + dy, C.B0);
      poly([[29, 14 + dy], [35, 14 + dy], [38, 19 + dy], [32, 19 + dy]], CREAM);
    }, C.K, 1);

    // Far horizontal tail stabilizer
    part(() => {
      poly([[7, 29 + dy + pitch], [17, 28 + dy + pitch], [20, 32 + dy + pitch], [10, 33 + dy + pitch]], BLUE);
      seg(8, 29 + dy + pitch, 17, 28 + dy + pitch, C.B3);
    }, C.K, 1);

    // Far landing gear wheel
    part(() => {
      seg(43, 40 + dy, 46, 48 + dy, C.M1, 2);
      seg(38, 41 + dy, 46, 48 + dy, C.M0, 1);
    }, C.K, 1);
    part(() => {
      ell(46, 51 + dy, 4.4, 4.4, TIRE);
      ell(46, 51 + dy, 1.8, 1.8, C.M2);
      px(45, 50 + dy, C.W);
    }, C.K, 1);

    // Rear lower wing peeking
    part(() => {
      poly([[38, 36 + dy], [55, 34 + dy], [59, 39 + dy], [41, 41 + dy]], BLUE);
      seg(39, 36 + dy, 55, 34 + dy, C.B3);
      seg(43, 40 + dy, 57, 38 + dy, C.B0);
    }, C.K, 1);

    // Tail vertical fin (bright blue with red & white stripes)
    part(() => {
      poly([
        [9, 28 + dy + pitch], [13, 17 + dy + pitch], [18, 16 + dy + pitch],
        [22, 26 + dy + pitch], [21, 33 + dy + pitch], [10, 33 + dy + pitch]
      ], BLUE, 0.25);
      poly([[13, 21 + dy + pitch], [19, 20 + dy + pitch], [20, 23 + dy + pitch], [12, 24 + dy + pitch]], CREAM);
      poly([[12, 24 + dy + pitch], [20, 23 + dy + pitch], [21, 26 + dy + pitch], [11, 27 + dy + pitch]], RED);
      seg(14, 18 + dy + pitch, 17, 17 + dy + pitch, C.B4);
      seg(10, 29 + dy + pitch, 10, 32 + dy + pitch, C.B0);
    }, C.K, 1);

    // Main plump fuselage
    part(() => {
      poly([
        [10, 31 + dy + pitch], [22, 26 + dy], [34, 24 + dy], [46, 25 + dy],
        [54, 29 + dy], [55, 38 + dy], [48, 43 + dy], [34, 43 + dy],
        [21, 40 + dy + pitch], [10, 35 + dy + pitch]
      ], BLUE, 0.3);
      // White sweeping racing stripe along fuselage side
      poly([
        [11, 32 + dy + pitch], [28, 32 + dy], [44, 33 + dy], [52, 33 + dy],
        [52, 36 + dy], [43, 37 + dy], [27, 36 + dy], [11, 34 + dy + pitch]
      ], CREAM);
      // Thin red accent line under white stripe
      seg(12, 35 + dy + pitch, 51, 37 + dy, C.R1, 1);
      // Top glossy fuselage highlight
      seg(24, 26 + dy, 45, 26 + dy, C.B4);
      seg(21, 27 + dy, 35, 25 + dy, C.B3);
      // Deep belly shadow
      seg(20, 39 + dy + pitch, 34, 42 + dy, C.B0);
      seg(34, 42 + dy, 48, 42 + dy, C.B0);
      // Nose brass/gold cowling band
      poly([[47, 25 + dy], [53, 27 + dy], [55, 34 + dy], [53, 41 + dy], [47, 42 + dy]], GOLD);
      seg(48, 26 + dy, 52, 28 + dy, C.G3);
      seg(48, 41 + dy, 52, 40 + dy, C.G0);
      // Engine cowl vents / rivets
      px(50, 29 + dy, C.G0); px(50, 32 + dy, C.G0); px(50, 38 + dy, C.G0);
      px(45, 28 + dy, C.B1); px(45, 39 + dy, C.B0);
    }, C.K, 1);

    // Exhaust stub pipe on nose side
    part(() => {
      seg(45, 36 + dy, 49, 36 + dy, C.M1, 2);
      px(44, 36 + dy, C.T0);
      px(47, 35 + dy, C.M3);
    }, C.K, 1);

    // Cute pilot helmet & goggles peeking from cockpit + windshield
    part(() => {
      // Cockpit cutout rim
      ell(31, 26 + dy, 6.2, 4.2, C.G1);
      ell(31, 27 + dy, 5.2, 3.0, C.T1);
      // Aviator leather cap head
      ell(30, 24 + dy, 3.8, 3.6, GOLD);
      px(28, 23 + dy, C.G3);
      // Cute face + scarf
      rect(31, 24 + dy, 2, 2, C.R3);
      seg(26, 26 + dy, 28 - Math.round(Math.sin(t * 2)), 26 + dy, C.R2);
      // Goggles lens glint
      px(31, 23 + dy, C.L3); px(32, 23 + dy, C.L2);
    }, C.K, 1);

    // Curved tinted cockpit windshield in front of pilot
    part(() => {
      poly([[34, 25 + dy], [39, 21 + dy], [42, 25 + dy]], GLASS);
      seg(36, 24 + dy, 39, 22 + dy, C.L3);
      px(38, 23 + dy, C.W);
    }, C.K, 1);

    // Upper wing struts connecting lower & upper wing
    part(() => {
      seg(31, 21 + dy, 27, 39 + dy, C.M1, 2);
      seg(40, 21 + dy, 36, 39 + dy, C.M1, 2);
      seg(31, 21 + dy, 27, 38 + dy, C.M3, 1);
      seg(40, 21 + dy, 36, 38 + dy, C.M3, 1);
    }, C.K, 1);

    // Near side lower wing
    part(() => {
      poly([[19, 39 + dy], [38, 36 + dy], [43, 42 + dy], [22, 46 + dy]], BLUE, 0.25);
      poly([[25, 38 + dy], [31, 37 + dy], [35, 43 + dy], [29, 44 + dy]], CREAM);
      seg(20, 40 + dy, 38, 37 + dy, C.B4);
      seg(23, 45 + dy, 42, 42 + dy, C.B0);
      // Cute red wingtip stripe & roundel star dot
      poly([[19, 39 + dy], [23, 38 + dy], [26, 45 + dy], [22, 46 + dy]], RED);
      px(30, 40 + dy, C.R2); px(31, 40 + dy, C.R2);
    }, C.K, 1);

    // Near foreground upper wing (bold chunky silhouette)
    part(() => {
      poly([
        [16, 17 + dy], [42, 16 + dy], [47, 21 + dy], [20, 23 + dy]
      ], BLUE, 0.2);
      poly([[24, 17 + dy], [30, 17 + dy], [33, 22 + dy], [27, 22 + dy]], CREAM);
      poly([[16, 17 + dy], [20, 17 + dy], [23, 22 + dy], [20, 23 + dy]], RED);
      seg(17, 17 + dy, 41, 16 + dy, C.B4);
      seg(21, 22 + dy, 46, 20 + dy, C.B0);
      // Subtle rib lines on canvas wing
      seg(34, 17 + dy, 36, 21 + dy, C.B1);
      seg(39, 17 + dy, 41, 21 + dy, C.B1);
    }, C.K, 1);

    // Near landing gear & chunky wheel
    part(() => {
      seg(34, 42 + dy, 31, 51 + dy, C.M1, 2);
      seg(41, 42 + dy, 33, 51 + dy, C.M0, 1);
      seg(34, 42 + dy, 31, 50 + dy, C.M3, 1);
    }, C.K, 1);
    part(() => {
      ell(31, 52 + dy, 5.2, 5.2, TIRE);
      ell(31, 52 + dy, 2.4, 2.4, METAL);
      px(30, 51 + dy, C.W);
      px(29, 49 + dy, C.T2);
      px(33, 54 + dy, C.T0);
    }, C.K, 1);

    // Small tail wheel
    part(() => {
      seg(12, 35 + dy + pitch, 11, 40 + dy + pitch, C.M1, 1);
      ell(11, 41 + dy + pitch, 2.3, 2.3, TIRE);
      px(11, 41 + dy + pitch, C.M2);
    }, C.K, 1);

    // Rotating front propeller right on nose (x=56, y=34+dy)
    paintProp(56, 34 + dy, f);

    // Tiny subtle sparkle glint gliding across windshield/wing
    const g = (f + 6) % 48;
    if (g < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][g];
      if (r > 0) {
        const sx = 39, sy = 17 + dy;
        px(sx, sy, C.W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.G3 : C.W;
          px(sx - k, sy, c); px(sx + k, sy, c); px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_propeller_biplane_16bit;
},
function(){
const veh_rescue_helicopter_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#231526"),
    W: rgb("#ffffff"),
    R0: rgb("#631226"), R1: rgb("#9e1c30"), R2: rgb("#d9323d"), R3: rgb("#ff6357"), R4: rgb("#ffab91"),
    C0: rgb("#899cb8"), C1: rgb("#bfd0e3"), C2: rgb("#ebf3fa"), C3: rgb("#ffffff"),
    G0: rgb("#173654"), G1: rgb("#2b618c"), G2: rgb("#57a8d6"), G3: rgb("#a6e2fa"), G4: rgb("#e6f9ff"),
    M0: rgb("#2a3042"), M1: rgb("#47516b"), M2: rgb("#7483a1"), M3: rgb("#b1c0d6"), M4: rgb("#e3ecf5"),
    Y0: rgb("#994b14"), Y1: rgb("#de8b1d"), Y2: rgb("#ffd147"), Y3: rgb("#fff5ad"),
    S0: rgb("#7c9cb8"), S1: rgb("#c2dcf0")
  };
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const CREAM = [C.C0, C.C1, C.C2, C.C3];
  const GLASS = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const METAL = [C.M0, C.M1, C.M2, C.M3];
  const GOLD = [C.Y0, C.Y1, C.Y2, C.Y3];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function tone(ramp, v, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(v * ramp.length + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, d) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l, x, y, d || 0));
        }
      }
    }
  }
  function poly(p, r, d) {
    let lo = 999, hi = -999, lx = 999, hx = -999;
    for (const q of p) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > hx) hx = q[0];
    }
    const sySpan = Math.max(1, hi - lo), sxSpan = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else {
            const t = 1 - ((y - lo) / sySpan * 0.7 + (x - lx) / sxSpan * 0.3);
            px(x, y, tone(r, t, x, y, d || 0));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const dy = Math.round(Math.sin(t) * 2.5);
    const beaconOn = (f % 16) < 7;

    // Gentle hover wind arcs under skids (clean crisp wisps)
    const wShift = f % 12;
    const wy = 56 + dy + Math.floor(wShift / 6);
    if (wy < 63) {
      const len = 14 - Math.floor(wShift * 0.4);
      part(() => {
        seg(28 - Math.floor(len / 2), wy, 28 + Math.floor(len / 2), wy, C.S0, 1);
        seg(46 - Math.floor(len / 2), wy + 1, 46 + Math.floor(len / 2), wy + 1, C.S1, 1);
      }, 0);
    }

    // Far landing skid (behind fuselage)
    part(() => {
      seg(36, 44 + dy, 35, 50 + dy, C.M1, 2);
      seg(50, 44 + dy, 49, 50 + dy, C.M1, 2);
      seg(29, 50 + dy, 56, 50 + dy, C.M0, 2);
      seg(56, 50 + dy, 59, 48 + dy, C.M1, 2);
    }, C.K, 1);

    // Tail rotor (spinning behind tail fin)
    part(() => {
      const ta = f * Math.PI / 3;
      for (let b = 0; b < 4; b++) {
        const th = ta + b * Math.PI / 2;
        const dx = Math.cos(th) * 5.6;
        const dy2 = Math.sin(th) * 5.6;
        seg(12, 27 + dy, 12 + dx, 27 + dy + dy2, b % 2 === 0 ? C.M3 : C.M1, 2);
        px(12 + dx * 0.85, 27 + dy + dy2 * 0.85, C.R3);
      }
      ell(12, 27 + dy, 2.1, 2.1, C.M2);
    }, C.K, 1);

    // Tail boom & vertical stabilizer fin
    part(() => {
      // Swept vertical red fin
      poly([
        [10, 30 + dy], [11, 18 + dy], [15, 18 + dy], [20, 28 + dy], [17, 36 + dy], [12, 35 + dy]
      ], RED, 0.25);
      // White stripe on tail fin
      poly([[11, 22 + dy], [17, 21 + dy], [18, 24 + dy], [11, 25 + dy]], CREAM);
      seg(12, 19 + dy, 14, 19 + dy, C.R4);
      // Small horizontal tailplane winglet
      poly([[16, 31 + dy], [24, 30 + dy], [26, 33 + dy], [18, 34 + dy]], C.R1);
      // Tapered tail boom connecting to main cabin
      poly([
        [16, 29 + dy], [32, 26 + dy], [34, 34 + dy], [16, 34 + dy]
      ], RED, 0.25);
      // Crisp white stripe along boom
      poly([[16, 31 + dy], [33, 30 + dy], [33, 32 + dy], [16, 33 + dy]], CREAM);
      seg(17, 29 + dy, 32, 26 + dy, C.R4);
      seg(17, 34 + dy, 32, 34 + dy, C.R0);
    }, C.K, 1);

    // Tail fin warning beacon light
    part(() => {
      ell(13, 16 + dy, 2.0, 2.0, beaconOn ? GOLD : [C.R0, C.R1, C.R2]);
      if (beaconOn) {
        px(13, 15 + dy, C.W);
        px(13, 12 + dy, C.Y2);
        px(9, 16 + dy, C.Y2);
        px(17, 16 + dy, C.Y2);
      }
    }, C.K, 1);

    // Main rotor mast & engine cowling hump on roof
    part(() => {
      poly([[29, 24 + dy], [32, 18 + dy], [47, 19 + dy], [51, 25 + dy]], RED, 0.2);
      seg(32, 19 + dy, 46, 19 + dy, C.R4);
      // Exhaust port
      rect(31, 20 + dy, 4, 3, C.M1);
      px(31, 21 + dy, C.M0);
      px(34, 20 + dy, C.M3);
      // Vertical steel mast shaft
      rect(39, 13 + dy, 4, 7, C.M1);
      seg(40, 14 + dy, 40, 18 + dy, C.M3);
      px(39, 15 + dy, C.M0);
      // Swashplate collar
      rect(37, 16 + dy, 8, 2, C.M2);
    }, C.K, 1);

    // Main rounded rescue helicopter body
    part(() => {
      poly([
        [27, 25 + dy], [34, 21 + dy], [47, 21 + dy], [54, 25 + dy],
        [59, 32 + dy], [59, 39 + dy], [54, 44 + dy], [42, 46 + dy],
        [31, 44 + dy], [26, 37 + dy]
      ], RED, 0.28);
      // Rounded white rescue stripe wrapping lower-mid side
      poly([
        [26, 34 + dy], [43, 35 + dy], [58, 34 + dy],
        [58, 38 + dy], [43, 39 + dy], [27, 38 + dy]
      ], CREAM);
      // Glossy top shoulder highlight
      seg(34, 22 + dy, 46, 22 + dy, C.R4);
      // Deep belly shadow
      seg(31, 43 + dy, 43, 45 + dy, C.R0);
      seg(43, 45 + dy, 54, 43 + dy, C.R0);
      // Subtle rescue white emblem patch on side door
      rect(31, 29 + dy, 9, 9, C.C2);
      rect(34, 30 + dy, 3, 7, C.R2);
      rect(32, 32 + dy, 7, 3, C.R2);
      // Door handle & panel seam
      seg(42, 24 + dy, 42, 42 + dy, C.R0);
      rect(39, 35 + dy, 2, 1, C.M1);
      // Nose headlight dome
      ell(57, 39 + dy, 2.2, 2.0, GOLD);
      px(57, 38 + dy, C.W);
      // Tiny rivet highlights along belly
      px(35, 41 + dy, C.R3); px(45, 41 + dy, C.R3);
    }, C.K, 1);

    // Large rounded front bubble cockpit glass
    part(() => {
      poly([
        [43, 24 + dy], [51, 24 + dy], [56, 29 + dy],
        [57, 34 + dy], [51, 35 + dy], [43, 34 + dy]
      ], GLASS, 0.25);
      // Vertical steel cabin divider strut
      seg(51, 24 + dy, 53, 35 + dy, C.M0, 1);
      // Bright glossy diagonal glass specular bands
      seg(45, 26 + dy, 49, 25 + dy, C.G4);
      seg(45, 27 + dy, 48, 26 + dy, C.W);
      seg(44, 30 + dy, 48, 27 + dy, C.G3);
      px(53, 28 + dy, C.G4);
      px(54, 29 + dy, C.G3);
    }, C.K, 1);

    // Near landing skid (foreground, thick & sturdy)
    part(() => {
      seg(32, 44 + dy, 30, 52 + dy, C.M1, 2);
      seg(48, 44 + dy, 46, 52 + dy, C.M1, 2);
      seg(32, 44 + dy, 30, 51 + dy, C.M3, 1);
      seg(48, 44 + dy, 46, 51 + dy, C.M3, 1);
      // Horizontal runner bar + upturned front toe
      seg(24, 52 + dy, 55, 52 + dy, C.M2, 3);
      seg(55, 52 + dy, 59, 49 + dy, C.M2, 2);
      seg(25, 51 + dy, 54, 51 + dy, C.M4, 1);
      seg(25, 53 + dy, 55, 53 + dy, C.M0, 1);
      px(59, 48 + dy, C.R2); // orange bumper tip
    }, C.K, 1);

    // Top main rotor spinning ellipse blur & sweeping blades
    const spin = f * Math.PI / 4;
    const rx1 = Math.cos(spin) * 19.5;
    const ry1 = Math.sin(spin) * 2.5;
    const rx2 = Math.cos(spin + Math.PI / 2) * 19.5;
    const ry2 = Math.sin(spin + Math.PI / 2) * 2.5;
    const rcy = 12 + dy;

    // Subtle motion-streak arc dashes around rotor disk
    part(() => {
      for (let i = 0; i < 16; i++) {
        const a = (i + (f % 4) * 0.45) * Math.PI / 8;
        if (i % 2 === 0) continue;
        const x0 = 40 + Math.cos(a) * 17;
        const y0 = rcy + Math.sin(a) * 2.4;
        const x1 = 40 + Math.cos(a + 0.35) * 18.5;
        const y1 = rcy + Math.sin(a + 0.35) * 2.4;
        seg(x0, y0, x1, y1, C.S1, 1);
      }
    }, 0);

    // Back blade then hub then front blade
    part(() => {
      seg(40, rcy, 40 - rx2, rcy - ry2, C.M1, 2);
      seg(40, rcy, 40 + rx2, rcy + ry2, C.M2, 2);
      px(40 + rx2 * 0.9, rcy + ry2 * 0.9, C.R3);
      px(40 - rx2 * 0.9, rcy - ry2 * 0.9, C.R3);
      seg(40, rcy, 40 - rx1, rcy - ry1, C.M2, 3);
      seg(40, rcy, 40 + rx1, rcy + ry1, C.M3, 3);
      seg(40 + rx1 * 0.25, rcy + ry1 * 0.25, 40 + rx1 * 0.72, rcy + ry1 * 0.72, C.W, 1);
      px(40 + rx1 * 0.92, rcy + ry1 * 0.92, C.R2);
      px(40 - rx1 * 0.92, rcy - ry1 * 0.92, C.R2);
      // Central rotor cap dome
      ell(40, rcy, 4.0, 2.4, METAL);
      px(39, rcy - 1, C.W);
      px(40, rcy - 1, C.M4);
    }, C.K, 1);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_rescue_helicopter_16bit;
},
function(){
const veh_steam_train_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d1424"),
    W: rgb("#ffffff"),
    D0: rgb("#201e30"), D1: rgb("#34324d"), D2: rgb("#525173"), D3: rgb("#7b7ea3"), D4: rgb("#b8c0de"),
    R0: rgb("#631226"), R1: rgb("#a11f32"), R2: rgb("#db393e"), R3: rgb("#ff6c5c"), R4: rgb("#ffb299"),
    G0: rgb("#7a4211"), G1: rgb("#c2761d"), G2: rgb("#f0b530"), G3: rgb("#ffe675"), G4: rgb("#fff7bd"),
    M0: rgb("#424d63"), M1: rgb("#6d7c96"), M2: rgb("#a4b5cc"), M3: rgb("#dce8f5"),
    L0: rgb("#24425c"), L1: rgb("#447ba3"), L2: rgb("#89d0f2"), L3: rgb("#e0f8ff"),
    P0: rgb("#93a0ba"), P1: rgb("#cdd7e8"), P2: rgb("#eef4fc"), P3: rgb("#ffffff")
  };
  const DARK = [C.D0, C.D1, C.D2, C.D3, C.D4];
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const METAL = [C.M0, C.M1, C.M2, C.M3];
  const GLASS = [C.L0, C.L1, C.L2, C.L3];
  const PUFF = [C.P0, C.P1, C.P2, C.P3];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, r) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const span = Math.max(1, hi - lo);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else px(x, y, tone(r, 1 - (y - lo) / span));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function wheel(cx, cy, r, ang) {
    part(() => {
      // Tire rim metal outer edge
      ell(cx, cy, r, r, METAL);
      ell(cx, cy, r - 1.3, r - 1.3, RED);
      // Inner spoke cutouts dark
      ell(cx, cy, r - 2.3, r - 2.3, C.D0);
      // Rotating 4 spokes
      for (let s = 0; s < 4; s++) {
        const a = ang + s * Math.PI / 2;
        seg(cx, cy, cx + Math.cos(a) * (r - 1.8), cy + Math.sin(a) * (r - 1.8), C.R2, 2);
      }
      // Hub center
      ell(cx, cy, 2.0, 2.0, GOLD);
      px(cx - 1, cy - 1, C.W);
      // Counterweight crescent rim highlight
      const ca = ang + Math.PI;
      px(cx + Math.cos(ca) * (r - 2.4), cy + Math.sin(ca) * (r - 2.4), C.R4);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const chug = (f % 12 === 2 || f % 12 === 3 || f % 12 === 8 || f % 12 === 9) ? -1 : 0;
    const ang = f * Math.PI * 2 / 24;

    // Animated rising round white steam puffs from chimney (top-right -> drifting left-up)
    for (let p = 0; p < 3; p++) {
      const life = ((f + p * 16) % 48) / 48; // 0..1
      if (life > 0.94) continue;
      const sx = 46 - life * 28 - Math.sin(life * 5) * 1.5;
      const sy = 24 - life * 16;
      const rad = 2.8 + Math.sin(life * Math.PI) * 3.8;
      if (sy - rad < 3 || sx - rad < 3) continue;
      part(() => {
        ell(sx, sy, rad + 0.6, rad * 0.9 + 0.5, PUFF);
        ell(sx + rad * 0.35, sy - rad * 0.2, rad * 0.72, rad * 0.65, PUFF);
        px(sx - 1, sy - Math.floor(rad * 0.45), C.W);
      }, C.D2, 1);
    }

    // Small golden brass steam dome on top of boiler
    part(() => {
      ell(35, 31 + chug, 4.6, 5.2, GOLD);
      rect(31, 32 + chug, 9, 4, C.G1);
      seg(32, 28 + chug, 35, 27 + chug, C.G4);
      px(33, 29 + chug, C.W);
    }, C.K, 1);

    // Tall classic chimney funnel with gold crown rim
    part(() => {
      poly([
        [43, 24 + chug], [51, 24 + chug], [49, 34 + chug], [45, 34 + chug]
      ], DARK);
      // Gold flared crown band
      poly([[41, 21 + chug], [53, 21 + chug], [51, 25 + chug], [43, 25 + chug]], GOLD);
      seg(42, 22 + chug, 52, 22 + chug, C.G4);
      seg(45, 26 + chug, 45, 33 + chug, C.D3);
      px(42, 21 + chug, C.W);
    }, C.K, 1);

    // Locomotive main dark boiler barrel (cylindrical highlight ramp!)
    part(() => {
      rect(27, 32 + chug, 25, 16, C.D1);
      for (let x = 27; x <= 51; x++) {
        px(x, 32 + chug, C.D3);
        px(x, 33 + chug, C.D4);
        px(x, 34 + chug, C.D3);
        px(x, 35 + chug, C.D2);
        px(x, 36 + chug, C.D1);
        px(x, 45 + chug, C.D0);
        px(x, 46 + chug, C.D0);
      }
      // Gold boiler brass bands
      for (const bx of [32, 41, 49]) {
        for (let y = 32; y <= 46; y++) {
          px(bx, y + chug, y < 35 ? C.G3 : y < 41 ? C.G2 : C.G0);
        }
      }
      // Front smokebox silver face disk
      ell(51, 40 + chug, 4.0, 7.6, DARK);
      ell(51, 40 + chug, 2.2, 4.0, C.D2);
      px(52, 37 + chug, C.D4);
      // Small brass headlamp mounted high on smokebox front
      const glow = 1 + Math.round(Math.sin(f * Math.PI / 12) * 0.5 + 0.5);
      ell(55, 33 + chug, 2.5, 2.5, GOLD);
      rect(54, 32 + chug, 2, 2, glow > 1 ? C.W : C.G4);
    }, C.K, 1);

    // Cute red driver cab on left side
    part(() => {
      // Cab main boxy body
      rect(10, 26 + chug, 19, 22, C.R2);
      for (let y = 26; y <= 47; y++) {
        px(10, y + chug, C.R0);
        px(11, y + chug, C.R1);
        px(27, y + chug, C.R1);
        px(28, y + chug, C.R0);
      }
      // Top warm highlight & gold trim line
      seg(12, 26 + chug, 26, 26 + chug, C.R4);
      seg(11, 39 + chug, 27, 39 + chug, C.G2);
      seg(11, 40 + chug, 27, 40 + chug, C.G0);
      seg(11, 46 + chug, 27, 46 + chug, C.R0);
      // Decorative gold plaque rivet plate
      rect(15, 41 + chug, 9, 4, C.G1);
      rect(16, 42 + chug, 7, 2, C.G3);
      // Cab arched cream/gold-framed glass pane
      rect(14, 29 + chug, 11, 9, C.G2);
      rect(15, 30 + chug, 9, 7, C.L1);
      seg(16, 31 + chug, 20, 30 + chug, C.L3);
      seg(16, 32 + chug, 18, 31 + chug, C.W);
      px(22, 35 + chug, C.L0);
    }, C.K, 1);

    // Overhanging curved black cab roof
    part(() => {
      poly([
        [7, 26 + chug], [10, 22 + chug], [28, 22 + chug], [31, 26 + chug]
      ], DARK);
      seg(11, 23 + chug, 27, 23 + chug, C.D4);
      seg(8, 26 + chug, 30, 26 + chug, C.D0);
    }, C.K, 1);

    // Red lower underframe chassis & front buffer beam + cowcatcher
    part(() => {
      rect(9, 47 + chug, 47, 5, C.R2);
      seg(9, 47 + chug, 55, 47 + chug, C.R4);
      seg(9, 51 + chug, 55, 51 + chug, C.R0);
      // Brass side coupling bracket
      rect(7, 48 + chug, 3, 4, C.M1);
      // Front angled cowcatcher (pilot) with steel ribs
      poly([[55, 47 + chug], [62, 56], [52, 56], [52, 47 + chug]], RED);
      seg(55, 48 + chug, 60, 55, C.R0);
      seg(57, 49 + chug, 61, 55, C.M2);
      seg(54, 49 + chug, 56, 55, C.M1);
      // Red front round buffer knob
      rect(55, 44 + chug, 3, 3, C.M2);
      px(58, 45 + chug, C.R3);
    }, C.K, 1);

    // Tiny subtle dark track shadow rail baseline
    part(() => {
      seg(8, 59, 60, 59, C.D1, 2);
      seg(9, 58, 59, 58, C.M2, 1);
      for (let x = 11; x <= 57; x += 6) rect(x, 60, 3, 2, C.G0);
    }, C.K, 1);

    // Three red spoked wheels (1 large rear, 2 chunky driving wheels)
    wheel(17, 52, 6.2, ang);
    wheel(33, 52, 6.2, ang);
    wheel(47, 53, 5.1, ang * 1.2);

    // Steel piston cylinder housing on front side
    part(() => {
      rect(44, 46 + chug, 7, 5, C.D2);
      seg(45, 46 + chug, 50, 46 + chug, C.M3);
      px(45, 48 + chug, C.G2); px(49, 48 + chug, C.G2);
    }, C.K, 1);

    // Orbiting steel coupling rod linking wheels
    const rx = Math.round(Math.cos(ang) * 2.5);
    const ry = Math.round(Math.sin(ang) * 2.5);
    part(() => {
      seg(17 + rx, 52 + ry, 33 + rx, 52 + ry, C.M2, 3);
      seg(33 + rx, 52 + ry, 46 + rx, 51 + ry, C.M2, 2);
      seg(17 + rx, 51 + ry, 33 + rx, 51 + ry, C.W, 1);
      ell(17 + rx, 52 + ry, 1.5, 1.5, C.G3);
      ell(33 + rx, 52 + ry, 1.5, 1.5, C.G3);
    }, C.K, 1);

    // Soft warm glow pulse glint right ahead of lamp
    if (f % 12 < 6) {
      part(() => {
        px(59, 32 + chug, C.G3);
        px(60, 33 + chug, C.G4);
        px(59, 34 + chug, C.G2);
      }, 0);
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_steam_train_red_16bit;
},
function(){
const veh_rubber_raft_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#221826"),
    W: rgb("#ffffff"),
    Y0: rgb("#8c440f"), Y1: rgb("#c97316"), Y2: rgb("#f0ad1c"), Y3: rgb("#ffda47"), Y4: rgb("#fff5a3"),
    F0: rgb("#5c3d16"), F1: rgb("#8c6125"), F2: rgb("#bf8d3b"), F3: rgb("#e3ba64"),
    O0: rgb("#7d2116"), O1: rgb("#c43d22"), O2: rgb("#f77040"), O3: rgb("#ffb085"),
    B0: rgb("#163466"), B1: rgb("#2459a8"), B2: rgb("#4290e8"), B3: rgb("#8fd0ff"), B4: rgb("#dbf4ff"),
    U0: rgb("#163d6e"), U1: rgb("#2366a3"), U2: rgb("#4399cf"), U3: rgb("#8ad4ed"), U4: rgb("#edfcff"),
    M0: rgb("#424d5c"), M1: rgb("#7a8ba3"), M2: rgb("#c4d4e6")
  };
  const YELLOW = [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4];
  const FLOOR = [C.F0, C.F1, C.F2, C.F3];
  const ORANGE = [C.O0, C.O1, C.O2, C.O3];
  const OAR = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const WATER = [C.U0, C.U1, C.U2, C.U3, C.U4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, r) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const span = Math.max(1, hi - lo);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else px(x, y, tone(r, 1 - (y - lo) / span));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function oar(hx, hy, bx, by, bladeAng) {
    part(() => {
      // Shaft
      seg(hx, hy, bx, by, C.B2, 3);
      seg(hx, hy - 1, bx, by - 1, C.B4, 1);
      // Grip handle
      seg(hx - 2 * Math.cos(bladeAng), hy - 2 * Math.sin(bladeAng), hx, hy, C.K, 3);
      // Rounded wide paddle blade
      const dx = Math.cos(bladeAng), dy = Math.sin(bladeAng);
      const nx = -dy, ny = dx;
      const tipX = bx + dx * 10, tipY = by + dy * 10;
      poly([
        [bx + nx * 2.2, by + ny * 2.2],
        [bx + dx * 5 + nx * 4.2, by + dy * 5 + ny * 4.2],
        [tipX + nx * 2.8, tipY + ny * 2.8],
        [tipX - nx * 2.8, tipY - ny * 2.8],
        [bx + dx * 5 - nx * 4.2, by + dy * 5 - ny * 4.2],
        [bx - nx * 2.2, by - ny * 2.2]
      ], OAR);
      seg(bx + dx * 2, by + dy * 2, bx + dx * 8, by + dy * 8, C.B3, 1);
      px(bx + dx * 7 + nx, by + dy * 7 + ny, C.W);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 2.0);
    const tilt = Math.sin(t + 0.8) * 1.4;
    const sweep = Math.sin(t * 2) * 0.25;

    // Back blue wave crest peeking behind raft
    part(() => {
      for (let x = 7; x <= 60; x++) {
        const top = 40 + Math.sin(x * 0.22 + t * 2) * 2.5;
        const bot = 52;
        for (let y = Math.round(top); y <= bot; y++) {
          const d = y - top;
          px(x, y, d < 2 ? C.U3 : d < 5 ? C.U2 : C.U1);
        }
      }
      for (let x = 10; x <= 57; x++) {
        if (((x + f) % 7) < 3) {
          const wy = Math.round(40 + Math.sin(x * 0.22 + t * 2) * 2.5);
          px(x, wy, C.U4);
        }
      }
    }, C.K, 1);

    // Back/far blue oar dipping behind raft edge
    const angB = -2.2 + sweep;
    oar(24, 30 + bob - tilt * 0.4, 24 + Math.cos(angB) * 14, 30 + bob - tilt * 0.4 + Math.sin(angB) * 10, angB);

    // Raft inflatable yellow hull (chunky 3/4 oval ring with recessed ribbed floor)
    part(() => {
      const cy = 34 + bob;
      // Outer plump rounded yellow tube wall
      ell(34, cy + 5, 24.5, 11.5, YELLOW);
      ell(34, cy + 1, 24.5, 11.0, YELLOW);
      // Red/orange side bumper stripe wrapping outer tube
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 24.5;
        if (Math.abs(u) >= 0.99) continue;
        const yMid = Math.round(cy + 6 + Math.sqrt(1 - u * u) * 9.5);
        px(x, yMid, C.O1);
        px(x, yMid + 1, C.O2);
        px(x, yMid + 2, C.O0);
      }
      // Subtle seam lines dividing yellow air chambers
      for (const sx of [21, 34, 47]) {
        const u = (sx - 34) / 24.5;
        const ys = cy + 1 + Math.sqrt(Math.max(0, 1 - u * u)) * 11;
        seg(sx, ys - 4, sx, ys + 5, C.Y0, 1);
      }
      // Recessed warm yellow-brown ribbed inflated cockpit floor
      ell(34, cy, 17.5, 6.8, FLOOR);
      for (let x = 20; x <= 48; x += 4) {
        seg(x, cy - 4, x, cy + 4, C.F0, 1);
        seg(x + 1, cy - 3, x + 1, cy + 3, C.F2, 1);
      }
      // Two bright yellow inflated bench thwarts across middle
      for (const bx of [27, 41]) {
        ell(bx, cy, 2.8, 6.2, YELLOW);
        px(bx - 1, cy - 3, C.Y4);
      }
      // Top glossy tube highlight rim
      for (let x = 16; x <= 52; x++) {
        const u = (x - 34) / 23.0;
        const hy = Math.round(cy - Math.sqrt(Math.max(0, 1 - u * u)) * 9.2);
        px(x, hy, C.Y4);
        px(x, hy + 1, C.Y3);
      }
      // Inner rim dark contact line
      for (let x = 17; x <= 51; x++) {
        const u = (x - 34) / 17.5;
        if (Math.abs(u) >= 0.99) continue;
        const iy = Math.round(cy - Math.sqrt(1 - u * u) * 6.5);
        px(x, iy, C.Y0);
      }
      // Cute metal oarlock brackets on near & far rim
      ell(25, cy - 7, 2.0, 1.5, C.M1); px(25, cy - 8, C.M2);
      ell(39, cy + 8, 2.2, 1.7, C.M1); px(39, cy + 7, C.M2);
      // Orange rescue grab-rope loops draped along front side
      for (let i = 0; i < 3; i++) {
        const lx = 19 + i * 10;
        const ly = cy + 8 + (i === 1 ? 3 : 1);
        seg(lx, ly, lx + 4, ly + 3, C.O2, 1);
        seg(lx + 4, ly + 3, lx + 8, ly + (i === 1 ? 0 : 1), C.O2, 1);
        px(lx, ly, C.M2); px(lx + 8, ly + (i === 1 ? 0 : 1), C.M2);
      }
      // Valve patch detail on front tube
      ell(51, cy + 2, 1.8, 1.2, C.M0);
      px(51, cy + 2, C.M2);
    }, C.K, 1);

    // Front blue wave curling cleanly across bottom base of raft
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const u = (x - 34) / 28;
        if (Math.abs(u) > 1) continue;
        const crest = 46 + Math.sin(x * 0.25 - t * 2) * 2.4 + u * u * 3;
        const bot = 57 - u * u * 7;
        if (bot < crest) continue;
        for (let y = Math.round(crest); y <= Math.round(bot); y++) {
          const d = y - crest;
          if (d < 1.8) px(x, y, C.U4);
          else if (d < 4.0) px(x, y, C.U3);
          else if (d < 7.0) px(x, y, C.U2);
          else px(x, y, C.U1);
        }
      }
      // Sculpted curled white foam highlights
      for (let i = 0; i < 4; i++) {
        const fx = 14 + ((i * 12 + Math.floor(f * 0.6)) % 40);
        const fy = Math.round(50 + Math.sin(fx * 0.25 - t * 2) * 1.8);
        seg(fx, fy, fx + 4, fy, C.W, 1);
      }
      // Deep water underside band
      for (let x = 12; x <= 55; x++) {
        const u = (x - 34) / 28;
        const bot = Math.round(56 - u * u * 7);
        px(x, bot, C.U0);
      }
    }, C.K, 1);

    // Foreground near blue oar pivoting forward/back smoothly over water
    const angF = 0.85 - sweep * 1.4;
    oar(39, 40 + bob + tilt * 0.3, 39 + Math.cos(angF) * 10.5, 40 + bob + tilt * 0.3 + Math.sin(angF) * 7.5, angF);

    // Tiny lively water splash droplets bouncing near rowing paddle tip
    const sp = f % 24;
    if (sp < 12) {
      part(() => {
        const lift = Math.sin((sp / 12) * Math.PI) * 5;
        px(54 + Math.floor(sp * 0.3), Math.round(51 - lift), C.U4);
        px(56 + Math.floor(sp * 0.2), Math.round(53 - lift * 0.7), C.W);
      }, C.U1, 0);
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_rubber_raft_16bit;
},
function(){
const veh_wooden_rowboat_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#24161e"),
    W: rgb("#ffffff"),
    H0: rgb("#381e18"), H1: rgb("#5c3221"), H2: rgb("#874d2c"), H3: rgb("#b8723e"), H4: rgb("#de9c5f"), H5: rgb("#f5cc90"),
    I0: rgb("#2b1817"), I1: rgb("#47261f"), I2: rgb("#693a29"),
    O0: rgb("#693d1f"), O1: rgb("#9e6233"), O2: rgb("#d18f52"), O3: rgb("#f2c280"),
    G0: rgb("#7d4f16"), G1: rgb("#c98f24"), G2: rgb("#ffd659"),
    U0: rgb("#174054"), U1: rgb("#246680"), U2: rgb("#4296ab"), U3: rgb("#82ced9"), U4: rgb("#e6fcff")
  };
  const WOOD = [C.H0, C.H1, C.H2, C.H3, C.H4, C.H5];
  const OAR = [C.O0, C.O1, C.O2, C.O3];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.25 + 0.75 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, r) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const span = Math.max(1, hi - lo);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else px(x, y, tone(r, 1 - (y - lo) / span));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function oar(hx, hy, bx, by, ang) {
    part(() => {
      seg(hx, hy, bx, by, C.O1, 3);
      seg(hx, hy - 1, bx, by - 1, C.O3, 1);
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      poly([
        [bx + nx * 1.8, by + ny * 1.8],
        [bx + dx * 6 + nx * 3.8, by + dy * 6 + ny * 3.8],
        [bx + dx * 12 + nx * 2.2, by + dy * 12 + ny * 2.2],
        [bx + dx * 12 - nx * 2.2, by + dy * 12 - ny * 2.2],
        [bx + dx * 6 - nx * 3.8, by + dy * 6 - ny * 3.8],
        [bx - nx * 1.8, by - ny * 1.8]
      ], OAR);
      seg(bx + dx * 3, by + dy * 3, bx + dx * 10, by + dy * 10, C.O2, 1);
      px(bx + dx * 9 + nx, by + dy * 9 + ny, C.H5);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 1.8);
    const stroke = Math.sin(t * 2);
    const sweep = stroke * 0.28;
    const dip = Math.max(0, Math.cos(t * 2)) * 2.0;

    // Gentle back lake water oval behind hull
    part(() => {
      ell(34, 48, 24, 8.5, C.U1);
      for (let x = 12; x <= 56; x++) {
        if (((x + Math.floor(f * 0.5)) % 9) < 4) px(x, 42 + Math.round(Math.sin(x * 0.2 + t) * 1), C.U3);
      }
    }, C.K, 1);

    // Far wooden oar angled above far gunwale
    const angB = -2.25 + sweep * 0.9;
    oar(25, 30 + bob, 25 + Math.cos(angB) * 12.5, 30 + bob + Math.sin(angB) * 7.5 - dip * 0.5, angB);

    // Inner dark boat cavity + bench seats (thwarts) + upturned bow/stern posts
    part(() => {
      // Far gunwale lip curving gracefully up to pointed bow & stern
      poly([
        [10, 29 + bob], [18, 26 + bob], [34, 24 + bob], [50, 26 + bob], [58, 28 + bob],
        [52, 39 + bob], [34, 40 + bob], [16, 39 + bob]
      ], C.I1);
      // Shaded floor ribs inside boat
      for (let x = 18; x <= 50; x += 6) seg(x, 30 + bob, x, 38 + bob, C.I0, 1);
      // Far curved wood rim edge highlight
      seg(12, 29 + bob, 34, 25 + bob, C.H4, 2);
      seg(34, 25 + bob, 56, 28 + bob, C.H3, 2);
      // Two warm cedar bench planks (thwarts)
      for (const bx of [25, 43]) {
        poly([[bx - 3, 28 + bob], [bx + 3, 28 + bob], [bx + 4, 37 + bob], [bx - 4, 37 + bob]], WOOD);
        seg(bx - 2, 29 + bob, bx + 2, 29 + bob, C.H5, 1);
      }
      // Small brass bow ring cleat
      ell(55, 30 + bob, 1.5, 1.5, C.G1);
      px(55, 29 + bob, C.G2);
    }, C.K, 1);

    // Curved wooden outer hull planks (rich overlapping clinker shading!)
    part(() => {
      poly([
        [10, 29 + bob], [16, 33 + bob], [34, 36 + bob], [52, 33 + bob], [58, 28 + bob],
        [54, 44 + bob], [47, 49 + bob], [21, 49 + bob], [14, 44 + bob]
      ], WOOD);
      // Four clinker plank horizontal seams with crisp shadow + top lip highlight
      for (let p = 0; p < 4; p++) {
        const yOff = 33 + p * 4 + bob;
        for (let x = 12 + p * 2; x <= 56 - p * 2; x++) {
          const u = (x - 34) / (23 - p * 2);
          const sag = (1 - u * u) * 3.8;
          const yy = Math.round(yOff + sag);
          px(x, yy, C.H0);
          if (yy - 1 > 28 + bob) px(x, yy - 1, p < 2 ? C.H4 : C.H3);
        }
      }
      // Chunky front gunwale trim bar
      seg(11, 30 + bob, 17, 34 + bob, C.H5, 2);
      seg(17, 34 + bob, 34, 36 + bob, C.H5, 2);
      seg(34, 36 + bob, 51, 34 + bob, C.H4, 2);
      seg(51, 34 + bob, 57, 29 + bob, C.H4, 2);
      // Dark upturned stern & bow stem cap pieces
      poly([[9, 28 + bob], [13, 27 + bob], [14, 34 + bob], [11, 34 + bob]], C.H1);
      poly([[55, 27 + bob], [59, 27 + bob], [57, 34 + bob], [54, 33 + bob]], C.H1);
      // Subtle iron rivets along hull planking
      for (const rx of [18, 26, 34, 42, 50]) {
        px(rx, 39 + bob, C.H0);
        px(rx, 43 + bob, C.H0);
      }
      // Brass oarlock fork on front gunwale
      ell(38, 35 + bob, 2.1, 1.8, C.G1);
      px(38, 34 + bob, C.G2);
      // Far oarlock fork
      ell(25, 26 + bob, 1.8, 1.5, C.G0);
      px(25, 25 + bob, C.G2);
    }, C.K, 1);

    // Calm layered lake water base hugging hull waterline
    part(() => {
      for (let x = 10; x <= 58; x++) {
        const u = (x - 34) / 24;
        if (Math.abs(u) > 1) continue;
        const top = 47 + Math.sin(x * 0.25 + t * 2) * 1.4 + u * u * 2;
        const bot = 57 - u * u * 7;
        if (bot < top) continue;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const d = y - top;
          px(x, y, d < 1.5 ? C.U3 : d < 4.5 ? C.U2 : d < 7.5 ? C.U1 : C.U0);
        }
      }
      // Horizontal rippling glint dashes
      for (let i = 0; i < 4; i++) {
        const rx = 16 + ((i * 10 + Math.floor(f * 0.5)) % 34);
        const ry = 50 + (i % 2) * 3;
        seg(rx, ry, rx + 5, ry, i % 2 === 0 ? C.U4 : C.U3, 1);
      }
      // Delicate hull-edge foam line
      for (let x = 16; x <= 52; x++) {
        if (((x + Math.floor(f * 0.4)) % 6) < 3) {
          px(x, Math.round(48 + Math.sin(x * 0.25 + t * 2) * 1.2), C.U4);
        }
      }
    }, C.K, 1);

    // Foreground wooden oar dipping into water & rowing
    const angF = 0.85 - sweep * 1.3;
    oar(38, 36 + bob, 38 + Math.cos(angF) * 11, 36 + bob + Math.sin(angF) * 7.5 + dip, angF);

    // Concentric white ripple arc around foreground blade entry
    const rPulse = (f % 24) / 24;
    const tx = Math.round(38 + Math.cos(angF) * 20);
    const ty = Math.round(36 + bob + Math.sin(angF) * 13 + dip);
    part(() => {
      const rx = 2 + rPulse * 6;
      for (let a = -1.2; a <= 1.2; a += 0.35) {
        const px0 = tx + Math.cos(a) * rx;
        const py0 = Math.min(58, Math.max(46, ty + Math.sin(a) * (rx * 0.45)));
        px(px0, py0, rPulse < 0.6 ? C.U4 : C.U3);
      }
    }, 0);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_wooden_rowboat_16bit;
},
function(){
const veh_ufo_saucer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1f152e"),
    W: rgb("#ffffff"),
    M0: rgb("#38425c"), M1: rgb("#5c6b8a"), M2: rgb("#8c9ebd"), M3: rgb("#c2d1e6"), M4: rgb("#eef5fc"),
    D0: rgb("#1f4566"), D1: rgb("#2f759e"), D2: rgb("#59b5db"), D3: rgb("#9ee6fa"), D4: rgb("#e6fcff"),
    A0: rgb("#265c4b"), A1: rgb("#429e73"), A2: rgb("#7de39c"),
    R0: rgb("#7a1b33"), R1: rgb("#f04662"), R2: rgb("#ff9ea8"),
    Y0: rgb("#995c14"), Y1: rgb("#ffd43b"), Y2: rgb("#fff5ad"),
    G0: rgb("#1b6e4e"), G1: rgb("#3ee089"), G2: rgb("#c2ffdb"),
    B0: rgb("#1b4f8c"), B1: rgb("#38b6ff"), B2: rgb("#c4f1ff"),
    P0: rgb("#6e247a"), P1: rgb("#eb5cff"), P2: rgb("#fcc2ff"),
    U0: rgb("#446699"), U1: rgb("#82e0ff"), U2: rgb("#d9fbff")
  };
  const METAL = [C.M0, C.M1, C.M2, C.M3, C.M4];
  const DOME = [C.D0, C.D1, C.D2, C.D3, C.D4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, r) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const span = Math.max(1, hi - lo);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (typeof r === "number") px(x, y, r);
          else px(x, y, tone(r, 1 - (y - lo) / span));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function star(x, y, r, c) {
    if (r < 1) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  const LIGHTS = [
    [C.R0, C.R1, C.R2],
    [C.Y0, C.Y1, C.Y2],
    [C.G0, C.G1, C.G2],
    [C.B0, C.B1, C.B2],
    [C.P0, C.P1, C.P2],
    [C.Y0, C.Y1, C.Y2],
    [C.R0, C.R1, C.R2]
  ];

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 2.5);
    const cy = 34 + bob;
    const pulse = (f % 16) / 16;

    // Animated sci-fi hover energy rings radiating below thruster
    for (let k = 0; k < 2; k++) {
      const ph = ((f + k * 8) % 16) / 16;
      const ry = cy + 12 + Math.round(ph * 10);
      const rx = 10 + ph * 8;
      if (ry > 62) continue;
      part(() => {
        for (let a = -0.3; a <= Math.PI + 0.3; a += 0.22) {
          const px0 = 34 + Math.cos(a) * rx;
          const py0 = ry + Math.sin(a) * (rx * 0.2);
          px(px0, py0, ph < 0.5 ? C.U2 : C.U1);
        }
      }, 0);
    }

    // Small underside thruster pods (silver cone + glowing cyan core)
    part(() => {
      ell(34, cy + 10, 12.5, 5.2, [C.M0, C.M1, C.M2]);
      ell(34, cy + 11, 8.0, 3.2, pulse < 0.5 ? C.D3 : C.D2);
      ell(34, cy + 11, 4.6, 1.8, pulse < 0.5 ? C.W : C.D4);
      // Side landing bump feet underneath saucer belly
      ell(20, cy + 8, 2.2, 1.8, C.M1);
      ell(48, cy + 8, 2.2, 1.8, C.M1);
    }, C.K, 1);

    // Lower saucer hull dish (dark cool underside curving out to wide lip)
    part(() => {
      ell(34, cy + 3, 27.5, 10.5, [C.M0, C.M1, C.M2, C.M3]);
      // Metallic underside panel seams curving toward center
      for (const sx of [16, 25, 34, 43, 52]) {
        seg(sx, cy + 5, 34 + (sx - 34) * 0.45, cy + 11, C.M0, 1);
      }
      // Bright horizontal edge bevel rim
      for (let x = 8; x <= 60; x++) {
        const u = (x - 34) / 27.5;
        if (Math.abs(u) >= 0.99) continue;
        const ey = Math.round(cy + 3 + Math.sqrt(1 - u * u) * 7.8);
        px(x, ey - 1, C.M4);
        px(x, ey, C.M3);
      }
    }, C.K, 1);

    // Upper metallic saucer dome skirt (bright polished silver!)
    part(() => {
      ell(34, cy - 1, 27.0, 9.6, METAL);
      // Panel seams radiating on top deck
      for (const dx of [-18, -9, 0, 9, 18]) {
        seg(34 + dx * 0.5, cy - 6, 34 + dx * 1.15, cy + 2, C.M1, 1);
        px(34 + dx * 0.5 + 1, cy - 5, C.M4);
      }
      // Crisp dark metallic waist ring around glass dome base
      ell(34, cy - 4, 15.8, 5.6, C.M1);
      ell(34, cy - 4, 14.5, 4.6, C.M0);
      // Glossy top rim left specular arc
      for (let x = 11; x <= 40; x++) {
        const u = (x - 34) / 26.0;
        const ry = Math.round(cy - 1 - Math.sqrt(Math.max(0, 1 - u * u)) * 8.0);
        if (x < 28) px(x, ry, C.W);
      }
    }, C.K, 1);

    // Cute retro glass dome canopy with faint pilot silhouette inside!
    part(() => {
      // Base rounded dome
      ell(34, cy - 7, 13.5, 13.0, DOME);
      // Trim flat bottom to sit snugly inside saucer collar
      for (let y = cy - 3; y <= cy + 6; y++) {
        for (let x = 20; x <= 48; x++) {
          if (temp[y * S + x]) {
            const u = (x - 34) / 14.2;
            const cut = cy - 3 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
            if (y > cut) temp[y * S + x] = 0;
          }
        }
      }
      // Faint cute tiny alien head & eyes inside dome
      ell(34, cy - 8, 3.8, 4.2, [C.A0, C.A1, C.A2]);
      ell(34, cy - 3, 4.4, 2.4, C.A0);
      px(32, cy - 8, C.K); px(36, cy - 8, C.K);
      px(32, cy - 7, C.D4); px(36, cy - 7, C.D4);
      // Little antenna tip on dome roof
      seg(34, cy - 19, 34, cy - 22, C.M2, 1);
      px(34, cy - 23, f % 12 < 6 ? C.R2 : C.R1);
      // Glossy curved left glass reflection arc
      seg(25, cy - 12, 29, cy - 16, C.W, 2);
      seg(24, cy - 8, 25, cy - 11, C.D4, 2);
      px(29, cy - 17, C.D4);
      // Moving diagonal shimmer across glass
      const sh = (f % 48) - 10;
      if (sh >= 23 && sh <= 42) {
        seg(sh, cy - 15, sh - 3, cy - 9, C.D4, 1);
      }
      // Soft right inner rim bounce reflection
      seg(43, cy - 11, 44, cy - 6, C.D3, 1);
    }, C.K, 1);

    // 7 colorful glowing rim lamps chasing sequentially around saucer equator!
    const active = Math.floor(f / 4) % 7;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.14 + (i / 6) * (Math.PI * 0.72);
      const lx = Math.round(34 + Math.cos(Math.PI - a) * 23.0);
      const ly = Math.round(cy + 2.5 + Math.sin(a) * 5.2);
      const lit = (i === active) || ((i + 6) % 7 === active && (f % 4) < 2);
      const pal = LIGHTS[i];
      part(() => {
        ell(lx, ly, 2.3, 2.0, lit ? pal[2] : pal[1]);
        px(lx, ly - 1, lit ? C.W : pal[2]);
        if (!lit) px(lx + 1, ly + 1, pal[0]);
      }, C.K, 1);
    }

    // Floating sci-fi sparkles twinkling around saucer
    const s1 = f % 24;
    if (s1 < 8) star(12, cy - 10, [0, 1, 2, 2, 1, 0, 0, 0][s1], C.D3);
    const s2 = (f + 12) % 24;
    if (s2 < 8) star(56, cy - 7, [0, 1, 2, 2, 1, 0, 0, 0][s2], C.Y2);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_ufo_saucer_16bit;
},
function(){
const nat_palm_tree_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#211621"),
    W: rgb("#fffbe6"),
    T0: rgb("#3b211a"), T1: rgb("#633824"), T2: rgb("#8c5431"), T3: rgb("#bd7b48"), T4: rgb("#dea46c"),
    N0: rgb("#2b1714"), N1: rgb("#4f2a1d"), N2: rgb("#7a442b"), N3: rgb("#a8653e"),
    L0: rgb("#16402a"), L1: rgb("#246936"), L2: rgb("#439c40"), L3: rgb("#78cc4b"), L4: rgb("#bef06e"),
    S0: rgb("#9e6b36"), S1: rgb("#cf9b51"), S2: rgb("#edd07b"), S3: rgb("#fff0b3"),
    G0: rgb("#2d733c"), G1: rgb("#5db349")
  };
  const TRUNK = [C.T0, C.T1, C.T2, C.T3, C.T4];
  const NUT = [C.N0, C.N1, C.N2, C.N3];
  const LEAF = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const SAND = [C.S0, C.S1, C.S2, C.S3];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function frond(ox, oy, ang, len, droop, sway, back) {
    part(() => {
      const steps = 22;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = ang + sway * u * u;
        const fx = ox + Math.cos(a) * len * u;
        const fy = oy + Math.sin(a) * len * u + droop * u * u;
        pts.push([fx, fy]);
      }
      // Feathered palm leaflets dropping downward along spine
      for (let i = 2; i < steps; i++) {
        const u = i / steps;
        const [bx, by] = pts[i];
        const lLen = Math.sin(u * Math.PI) * 9.5 + 2.2;
        const dirX = Math.cos(ang) >= 0 ? 1 : -1;
        // Down-hanging blade notch
        const tx = bx + dirX * lLen * 0.25 + sway * 1.4 * u;
        const ty = by + lLen;
        const col = back ? (u < 0.5 ? C.L1 : C.L0) : (i % 2 === 0 ? C.L2 : C.L3);
        seg(bx, by, tx, ty, col, 2);
        // Upward crisp feather tip on upper fronds
        if (!back && i < steps - 4) {
          seg(bx, by, bx + dirX * 1.5, by - lLen * 0.26, u > 0.3 && u < 0.8 ? C.L4 : C.L3, 1);
        }
        // Deep lower shadow tip
        px(tx, ty, back ? C.L0 : C.L1);
      }
      // Central arching midrib stem
      for (let i = 0; i < steps; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        seg(x0, y0, x1, y1, back ? C.L2 : (i < steps * 0.7 ? C.L4 : C.L3), 2);
      }
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sw = Math.sin(t) * 0.14;
    const crownX = 35 + Math.sin(t) * 1.0;
    const crownY = 23;

    // Small golden sandy mound at base of trunk
    part(() => {
      ell(28, 57, 16.5, 5.2, SAND);
      ell(26, 55, 12.0, 3.0, C.S3);
      // Tiny grass tuft accents beside base
      seg(17, 56, 15, 52, C.G1, 1);
      seg(18, 56, 19, 51, C.G0, 1);
      seg(38, 55, 40, 51, C.G1, 1);
      px(34, 57, C.S0); px(21, 58, C.S0); px(29, 56, C.S3);
    }, C.K, 1);

    // Back palm fronds (darker lush depth behind crown)
    frond(crownX, crownY, -2.55, 21, 9, sw * 0.9, true);
    frond(crownX, crownY, -0.55, 21, 9, sw * 0.8, true);
    frond(crownX, crownY, -1.62, 16, 3, sw * 1.1, true);

    // Gracefully curved segmented brown palm trunk
    part(() => {
      const segs = 13;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs; // 0=base, 1=crown
        const tx = 27 + Math.sin(u * Math.PI * 0.65) * 8 + (u > 0.5 ? (u - 0.5) * 2 * (crownX - 35) : 0);
        const ty = 56 - u * 32;
        const rad = 5.4 - u * 1.9;
        ell(tx, ty, rad, 2.7, TRUNK);
        // Distinct palm bark chevron dark seam + sunlit left edge
        if (i < segs) {
          for (let dx = -rad + 1; dx <= rad - 1; dx++) {
            px(tx + dx, ty + 1.8, dx < 0 ? C.T1 : C.T0);
          }
          px(tx - rad + 1.2, ty - 0.5, C.T4);
        }
      }
      // Flared trunk roots gripping sand
      seg(22, 56, 20, 58, C.T1, 2);
      seg(31, 56, 34, 58, C.T0, 2);
    }, C.K, 1);

    // Front sweeping vibrant green palm fronds
    frond(crownX, crownY - 1, -2.92, 23, 13, sw * 1.2, false);
    frond(crownX, crownY - 1, -2.18, 22, 7, sw * 1.0, false);
    frond(crownX, crownY - 1, -0.92, 22, 7, sw * 1.0, false);
    frond(crownX, crownY - 1, -0.18, 23, 13, sw * 1.25, false);

    // Three plump glossy brown coconuts nestled under fronds!
    const nuts = [
      [crownX - 4, crownY + 3],
      [crownX + 4, crownY + 3],
      [crownX, crownY + 5]
    ];
    for (let i = 0; i < nuts.length; i++) {
      const [nx, ny] = nuts[i];
      part(() => {
        ell(nx, ny, 3.6, 3.4, NUT);
        px(nx - 1, ny - 1, i === 2 ? C.T4 : C.N3);
        px(nx - 2, ny - 1, C.W);
        px(nx + 1, ny + 2, C.N0);
      }, C.K, 1);
    }

    // Subtle sunlit breeze glint on top-left frond
    const gl = f % 24;
    if (gl < 8) {
      const gx = 20 + Math.round(Math.sin(t) * 1);
      const gy = 14;
      const r = [0, 1, 2, 1, 0, 0, 0, 0][gl];
      if (r > 0) {
        px(gx, gy, C.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, C.L4); px(gx + k, gy, C.L4); px(gx, gy - k, C.L4); px(gx, gy + k, C.L4);
        }
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_palm_tree_16bit;
},
function(){
const nat_bamboo_stalks_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#18241d"),
    W: rgb("#f7fff0"),
    B0: rgb("#163d28"), B1: rgb("#236638"), B2: rgb("#3c9647"), B3: rgb("#70c95b"), B4: rgb("#b8eb8a"),
    N0: rgb("#5c6334"), N1: rgb("#c2cc74"), N2: rgb("#eff5b8"),
    L0: rgb("#123626"), L1: rgb("#1e5936"), L2: rgb("#368a46"), L3: rgb("#63bf54"), L4: rgb("#a6e878"),
    M0: rgb("#223828"), M1: rgb("#3c6b3a"), M2: rgb("#6da352"),
    Y0: rgb("#e6ff99")
  };
  const LEAF = [C.L0, C.L1, C.L2, C.L3, C.L4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function leaf(ox, oy, ang, len, wid, dark) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const mx = ox + dx * len * 0.42, my = oy + dy * len * 0.42;
      const tx = ox + dx * len, ty = oy + dy * len;
      poly([
        [ox, oy],
        [mx + nx * wid, my + ny * wid],
        [tx, ty],
        [mx - nx * wid, my - ny * wid]
      ], dark ? C.L1 : C.L2);
      // Lit upper half
      poly([
        [ox, oy],
        [mx - nx * wid, my - ny * wid],
        [tx, ty]
      ], dark ? C.L2 : C.L3);
      // Center crisp vein highlight
      seg(ox, oy, tx - dx * 2, ty - dy * 2, dark ? C.L3 : C.L4, 1);
      px(mx - nx * wid * 0.5, my - ny * wid * 0.5, dark ? C.L3 : C.W);
    }, C.K, 1);
  }

  function stalk(bx, byTop, byBot, w, lean, nodes, sway) {
    part(() => {
      for (let y = byBot; y >= byTop; y--) {
        const u = (byBot - y) / Math.max(1, byBot - byTop);
        const cx = bx + lean * u + sway * u * u;
        for (let i = -w; i <= w; i++) {
          const v = (i + w) / (2 * w);
          let c = v < 0.2 ? C.B4 : v < 0.45 ? C.B3 : v < 0.72 ? C.B2 : v < 0.88 ? C.B1 : C.B0;
          px(cx + i, y, c);
        }
      }
      // Raised pale-gold ringed bamboo nodes
      for (const nu of nodes) {
        const ny = Math.round(byBot - (byBot - byTop) * nu);
        const cx = bx + lean * nu + sway * nu * nu;
        for (let i = -w - 1; i <= w + 1; i++) {
          px(cx + i, ny - 1, C.B0);
          px(cx + i, ny, i < 0 ? C.N2 : C.N1);
          px(cx + i, ny + 1, C.B0);
        }
      }
      // Rounded flat cut top rim
      const tx = bx + lean + sway;
      ell(tx, byTop, w + 0.5, 1.5, C.N1);
      px(tx, byTop, C.B0);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sw1 = Math.sin(t) * 1.4;
    const sw2 = Math.sin(t + 1.1) * 1.2;
    const sw3 = Math.sin(t + 2.2) * 1.6;
    const leafSw = Math.sin(t + 0.5) * 0.14;

    // Subtle dark mossy base tuft grounding the trio
    part(() => {
      ell(34, 55, 16, 3.8, C.M1);
      ell(31, 53.5, 11, 2.2, C.M2);
      px(23, 55, C.M0); px(39, 56, C.M0);
    }, C.K, 1);

    // Back-layer bamboo leaves for lush depth
    leaf(21, 28, -2.55 + leafSw, 12, 2.6, true);
    leaf(46, 31, -0.4 + leafSw, 12, 2.5, true);
    leaf(34, 19, -2.0 + leafSw * 0.8, 11, 2.5, true);

    // Three staggered jade-green bamboo stalks (left, right, center-tall)
    stalk(23, 21, 55, 2.7, -3.0, [0.24, 0.5, 0.76], sw1);
    stalk(44, 25, 55, 2.5, 3.2, [0.28, 0.57, 0.84], sw3);
    stalk(33, 15, 56, 3.2, 1.0, [0.22, 0.45, 0.68, 0.88], sw2);

    // Delicate node twigs + crisp fanned clusters of bamboo leaves
    const bxL = 23 + (-3.0) * 0.76 + sw1 * 0.58;
    const bxR = 44 + 3.2 * 0.84 + sw3 * 0.70;
    const bxM = 33 + 1.0 * 0.88 + sw2 * 0.77;
    const bxM2 = 33 + 1.0 * 0.68 + sw2 * 0.46;

    // Left cluster
    part(() => seg(bxL, 29, bxL - 4, 25, C.B1, 1), C.K, 0);
    leaf(bxL - 3, 26, -2.75 + leafSw * 1.1, 11, 2.4, false);
    leaf(bxL - 2, 26, 2.65 + leafSw * 1.2, 10, 2.2, false);
    leaf(bxL - 3, 25, -1.9 + leafSw, 10, 2.1, false);

    // Center top crown cluster
    part(() => seg(bxM, 20, bxM + 4, 17, C.B1, 1), C.K, 0);
    leaf(bxM - 2, 20, -2.4 + leafSw * 0.9, 11, 2.5, false);
    leaf(bxM + 2, 18, -0.55 + leafSw * 1.0, 12, 2.5, false);
    leaf(bxM + 3, 19, 0.35 + leafSw * 1.2, 10, 2.3, false);

    // Center mid-right cluster
    part(() => seg(bxM2 + 2, 29, bxM2 + 6, 25, C.B1, 1), C.K, 0);
    leaf(bxM2 + 5, 26, -0.25 + leafSw * 1.3, 11, 2.4, false);
    leaf(bxM2 + 4, 27, 0.75 + leafSw * 1.1, 10, 2.1, false);

    // Right cluster
    part(() => seg(bxR + 2, 30, bxR + 6, 26, C.B1, 1), C.K, 0);
    leaf(bxR + 5, 27, -0.35 + leafSw * 1.2, 11, 2.4, false);
    leaf(bxR + 5, 28, 0.68 + leafSw * 1.0, 10, 2.2, false);

    // Lower fresh sprig sprouting near bottom-left
    leaf(21, 44, 2.7 + leafSw * 0.7, 9, 1.9, false);
    leaf(22, 43, -2.5 + leafSw * 0.7, 8, 1.8, false);

    // Gentle drifting golden breeze motes
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 16) % 48) / 48;
      const mx = Math.round(14 + ph * 40);
      const my = Math.round(20 + i * 14 + Math.sin(ph * Math.PI * 2 + i) * 3);
      if (mx > 4 && mx < 63 && my > 4 && my < 63) {
        if (ph > 0.1 && ph < 0.9) px(mx, my, i === 1 ? C.W : C.Y0);
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_bamboo_stalks_16bit;
},
function(){
const nat_weeping_willow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d1a21"),
    W: rgb("#f7fff0"),
    T0: rgb("#361f1a"), T1: rgb("#593524"), T2: rgb("#825132"), T3: rgb("#b0764a"), T4: rgb("#d4a272"),
    B0: rgb("#143b2f"), B1: rgb("#205c43"), B2: rgb("#378757"),
    L0: rgb("#1b5239"), L1: rgb("#31824f"), L2: rgb("#5cb564"), L3: rgb("#93db74"), L4: rgb("#cef59d"),
    G0: rgb("#295c34"), G1: rgb("#4c9142"), G2: rgb("#88c758")
  };
  const BARK = [C.T0, C.T1, C.T2, C.T3, C.T4];
  const CANOPY = [C.L0, C.L1, C.L2, C.L3, C.L4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function strand(bx, by, len, t, phase, tier) {
    const colA = tier === 0 ? C.B1 : tier === 1 ? C.L1 : C.L2;
    const colB = tier === 0 ? C.B2 : tier === 1 ? C.L2 : C.L3;
    const colHi = tier === 2 ? C.L4 : C.L3;
    for (let k = 0; k <= len; k++) {
      const u = k / len;
      const sway = Math.sin(t + phase - u * 1.4) * (1.2 + u * 2.8);
      const sx = bx + sway;
      const sy = by + k;
      px(sx, sy, u < 0.25 ? colB : (k % 3 === 0 ? colHi : colA));
      if (k % 3 === 1 && u < 0.92) {
        const side = (k % 2 === 0) ? 1 : -1;
        px(sx + side, sy, tier === 0 ? C.B0 : C.L1);
      }
      if (k === len) px(sx, sy, C.B1);
    }
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;

    // Small mossy riverside turf mound anchoring trunk
    part(() => {
      ell(34, 58, 16, 4.4, [C.G0, C.G1, C.G2]);
      ell(31, 56, 11, 2.5, C.G2);
    }, C.K, 1);

    // Back curtain of deep teal-green willow strands behind trunk
    part(() => {
      const backX = [16, 20, 24, 29, 39, 44, 48, 52];
      backX.forEach((x, idx) => {
        const len = 24 + (idx % 3) * 4;
        strand(x, 26, len, t, idx * 0.7, 0);
      });
    }, C.K, 1);

    // Sturdy gnarled brown trunk flaring into riverside roots
    part(() => {
      // Main curved trunk body
      for (let y = 26; y <= 57; y++) {
        const u = (y - 26) / 31;
        const cx = 34 + Math.sin(u * 3.1) * 1.6;
        const rad = 3.2 + u * 3.6 + (u > 0.78 ? (u - 0.78) * 14 : 0);
        for (let dx = -rad; dx <= rad; dx++) {
          const v = (dx + rad) / (2 * rad);
          px(cx + dx, y, v < 0.22 ? C.T3 : v < 0.48 ? C.T2 : v < 0.78 ? C.T1 : C.T0);
        }
      }
      // Subtle bark vertical crevices
      seg(32, 34, 31, 49, C.T0, 1);
      seg(36, 37, 37, 53, C.T0, 1);
      seg(31, 35, 30, 48, C.T4, 1);
      // Forking roots
      seg(29, 54, 24, 58, C.T1, 2);
      seg(39, 54, 44, 58, C.T0, 2);
      seg(33, 55, 34, 59, C.T2, 2);
      // Upper thick branching boughs supporting crown
      seg(33, 29, 21, 22, C.T1, 3);
      seg(35, 29, 47, 22, C.T1, 3);
    }, C.K, 1);

    // Lush domed upper canopy foliage clusters (organic billowing mounds!)
    part(() => {
      ell(34, 19, 18.5, 10.2, CANOPY);
      ell(20, 23, 10.5, 8.2, CANOPY);
      ell(48, 23, 10.5, 8.2, CANOPY);
      ell(25, 14, 9.2, 7.0, CANOPY);
      ell(35, 12, 8.8, 6.2, CANOPY);
      ell(44, 15, 8.6, 6.4, CANOPY);
      // Crisp leafy cluster highlights on upper-left dome
      for (const [hx, hy, r] of [[23, 11, 3], [34, 9, 3.2], [18, 19, 2.5], [41, 13, 2.5]]) {
        ell(hx, hy, r, r * 0.75, C.L4);
      }
    }, C.K, 1);

    // Mid-layer cascading willow curtains draping over trunk sides
    part(() => {
      const midX = [12, 17, 22, 27, 41, 46, 51, 56];
      midX.forEach((x, idx) => {
        const y0 = (idx === 0 || idx === 7) ? 24 : 22;
        const len = (idx === 0 || idx === 7) ? 21 : 26 + (idx % 2) * 3;
        strand(x, y0, len, t, idx * 0.65 + 0.4, 1);
      });
    }, C.K, 1);

    // Bright sunlit foreground willow strands framing center opening gracefully
    part(() => {
      const frontX = [14, 19, 25, 31, 37, 43, 49, 54];
      frontX.forEach((x, idx) => {
        const centerGap = (idx === 3 || idx === 4);
        const y0 = centerGap ? 19 : 21;
        const len = centerGap ? 14 : 23 + (idx % 3) * 3;
        strand(x, y0, len, t, idx * 0.55 + 1.1, 2);
      });
    }, C.K, 1);

    // Sunlit drifting willow pollen glint specks
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 16) % 48) / 48;
      const sx = Math.round(16 + ph * 36);
      const sy = Math.round(18 + i * 11 + Math.sin(ph * Math.PI * 2 + i) * 3);
      if (ph > 0.12 && ph < 0.88) px(sx, sy, i === 0 ? C.W : C.L4);
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_weeping_willow_16bit;
},
function(){
const nat_pink_rose_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#291426"),
    W: rgb("#ffffff"),
    P0: rgb("#6e1836"), P1: rgb("#a82952"), P2: rgb("#db4c78"), P3: rgb("#f782a6"), P4: rgb("#ffbed2"), P5: rgb("#ffe8f0"),
    G0: rgb("#163d28"), G1: rgb("#266939"), G2: rgb("#429c49"), G3: rgb("#78cc5a"), G4: rgb("#bef08a"),
    D0: rgb("#4da8cc"), D1: rgb("#99e3fa"), D2: rgb("#e6fcff"),
    Y0: rgb("#ffe680")
  };
  const PETAL = [C.P0, C.P1, C.P2, C.P3, C.P4, C.P5];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function roseLeaf(ox, oy, ang, len, wid, side) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const mx = ox + dx * len * 0.45, my = oy + dy * len * 0.45;
      const tx = ox + dx * len, ty = oy + dy * len;
      poly([
        [ox, oy],
        [mx + nx * wid, my + ny * wid],
        [ox + dx * len * 0.78 + nx * wid * 0.65, oy + dy * len * 0.78 + ny * wid * 0.65],
        [tx, ty],
        [ox + dx * len * 0.78 - nx * wid * 0.65, oy + dy * len * 0.78 - ny * wid * 0.65],
        [mx - nx * wid, my - ny * wid]
      ], side < 0 ? C.G2 : C.G1);
      // Lit half
      poly([
        [ox, oy],
        [mx - nx * wid * side, my - ny * wid * side],
        [tx, ty]
      ], side < 0 ? C.G3 : C.G2);
      // Central vein + side veins
      seg(ox, oy, tx - dx * 2, ty - dy * 2, C.G4, 1);
      seg(mx, my, mx + dx * 3 + nx * wid * 0.55, my + dy * 3 + ny * wid * 0.55, C.G0, 1);
      seg(mx, my, mx + dx * 3 - nx * wid * 0.55, my + dy * 3 - ny * wid * 0.55, C.G1, 1);
    }, C.K, 1);
  }

  function petal(cx, cy, rx, ry, colMain, colEdge, colDark) {
    part(() => {
      ell(cx, cy, rx, ry, colMain);
      // Bottom shade crescent
      for (let y = Math.floor(cy + ry * 0.25); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v <= 1 && v > 0.35) px(x, y, colDark);
        }
      }
      // Crisp bright top rim lip
      for (let x = Math.floor(cx - rx * 0.75); x <= Math.ceil(cx + rx * 0.75); x++) {
        const u = (x - cx) / rx;
        const py0 = Math.round(cy - Math.sqrt(Math.max(0, 1 - u * u)) * ry);
        px(x, py0, colEdge);
        if (Math.abs(u) < 0.45) px(x, py0 + 1, colEdge);
      }
    }, C.P0, 1);
  }

  function star(x, y, r) {
    if (r < 1) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.D1 : C.W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sw = Math.sin(t) * 1.4;
    const bx = 35 + sw;
    const by = 24;
    const breath = Math.sin(t * 2) * 0.5;

    // Gracefully curved emerald stem with crisp thorns
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const sx = bx - u * 4 - Math.sin(u * Math.PI) * 2;
        const sy = 34 + u * 25;
        seg(sx, sy, sx, sy, C.G1, 3);
        px(sx - 1, sy, C.G3);
        px(sx + 1, sy, C.G0);
      }
      // Two classic sharp rose thorns
      poly([[bx - 3, 41], [bx - 7, 40], [bx - 3, 44]], C.G0);
      px(bx - 5, 41, C.G3);
      poly([[bx - 2, 48], [bx + 3, 47], [bx - 2, 51]], C.G0);
      px(bx + 1, 48, C.G2);
    }, C.K, 1);

    // Pair of lush serrated rose leaves flanking stem
    roseLeaf(bx - 3, 44, 2.75 + Math.sin(t + 0.5) * 0.08, 17, 6.2, -1);
    roseLeaf(bx - 1, 47, 0.35 + Math.sin(t + 0.8) * 0.08, 18, 6.5, 1);

    // Green calyx sepals cupping bottom of rose bloom
    part(() => {
      poly([[bx - 10, by + 11], [bx - 2, by + 8], [bx + 1, by + 13]], C.G2);
      poly([[bx + 10, by + 11], [bx + 2, by + 8], [bx - 1, by + 13]], C.G1);
      ell(bx, by + 11, 5.2, 3.6, [C.G0, C.G1, C.G2, C.G3]);
      px(bx - 2, by + 10, C.G4);
    }, C.K, 1);

    // Outer broad velvet rose petals (dark outer outline around the whole blossom)
    part(() => {
      ell(bx - 9 - breath, by + 1, 8.6, 8.2, C.P2);
      ell(bx + 9 + breath, by + 1, 8.6, 8.2, C.P1);
      ell(bx, by - 5 - breath * 0.5, 10.5, 8.0, C.P3);
      ell(bx, by + 5, 11.2, 7.6, C.P2);
    }, C.K, 1);

    // Layered inner spiral rose petals with soft tinted inner outlines!
    petal(bx - 8 - breath * 0.6, by, 7.2, 6.8, C.P3, C.P5, C.P1);
    petal(bx + 8 + breath * 0.6, by, 7.0, 6.6, C.P2, C.P4, C.P1);
    petal(bx, by - 5 - breath * 0.3, 8.4, 5.6, C.P3, C.P5, C.P2);
    petal(bx, by + 4, 8.6, 5.6, C.P2, C.P4, C.P0);

    // Middle cupped rosette swirl
    petal(bx - 4, by - 1, 5.6, 5.0, C.P4, C.P5, C.P2);
    petal(bx + 4, by - 1, 5.2, 4.8, C.P3, C.P4, C.P1);
    petal(bx, by + 1.5, 5.8, 4.0, C.P2, C.P4, C.P1);

    // Deep velvety crimson spiral rose heart
    part(() => {
      ell(bx, by - 2, 3.8, 3.2, C.P1);
      ell(bx, by - 2.5, 2.3, 1.9, C.P0);
      // Tiny highlight curl inside heart
      px(bx - 2, by - 3, C.P5);
      px(bx - 1, by - 4, C.P4);
      px(bx + 1, by - 1, C.P3);
      px(bx, by - 2, C.P1);
    }, C.P0, 1);

    // Outer petal highlight polish
    px(bx - 10, by - 4, C.W);
    px(bx - 4, by - 9, C.W);

    // Crystal morning dewdrop resting on the right rose leaf edge
    const dx = Math.round(bx + 10);
    const dy = 50;
    part(() => {
      ell(dx, dy, 2.2, 2.0, C.D1);
      px(dx, dy - 1, C.W);
      px(dx + 1, dy + 1, C.D0);
    }, C.G0, 1);

    // Twinkling dewdrop sparkle + petal glint
    const gl1 = f % 24;
    if (gl1 < 8) star(dx, dy - 1, [0, 1, 2, 2, 1, 0, 0, 0][gl1]);
    const gl2 = (f + 12) % 24;
    if (gl2 < 6) star(Math.round(bx - 7), by - 6, [0, 1, 2, 1, 0, 0][gl2]);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_pink_rose_16bit;
}
]);

window.pixelBatch("6861-16bit",[
function(){
const blue_morning_glory_vine_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const K = hex("#1d2030");

  const BLUE = [
    hex("#132b75"),
    hex("#1d4cc2"),
    hex("#367ef0"),
    hex("#6eb2ff"),
    hex("#bddfff")
  ];
  const STAR = [hex("#dbeeff"), hex("#f5fbff"), hex("#ffffff")];
  const THROAT = [hex("#9e701e"), hex("#e6b635"), hex("#fff299")];
  const LEAF = [
    hex("#174730"),
    hex("#246e42"),
    hex("#3a9c51"),
    hex("#69c961"),
    hex("#b2ed80")
  ];
  const STEM = [hex("#1f5932"), hex("#358245"), hex("#65b357")];
  const DEW = [hex("#65c2f5"), hex("#c9f3ff"), hex("#ffffff")];

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function disc(cx, cy, r, col) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r * r) pset(x, y, col);
      }
    }
  }
  function line(x0, y0, x1, y1, w, colFn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      disc(px, py, w, typeof colFn === "function" ? colFn(t) : colFn);
    }
  }
  function star(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, col);
      pset(xi, yi + d, col);
    }
    if (core) pset(xi, yi, core);
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  function drawHeartLeaf(lx, ly, ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(13 * scale);
    for (let oy = -rr; oy <= rr; oy++) {
      for (let ox = -rr; ox <= rr; ox++) {
        // Rotate into local leaf space (tip points +y in local space)
        const u = (ox * ca + oy * sa) / scale;
        const v = (-ox * sa + oy * ca) / scale;
        // Classic morning glory cordate heart shape
        const vn = (v + 3.5) / 13.0; // 0 base -> 1 tip
        if (vn < -0.25 || vn > 1.05) continue;
        const halfW = vn < 0.15
          ? 7.8 * Math.sqrt(Math.max(0, 1 - Math.pow((vn - 0.15) / 0.42, 2)))
          : 8.6 * Math.pow(Math.max(0, 1 - (vn - 0.15) / 0.9), 0.72);
        const notch = vn < 0.08 ? Math.max(0, (0.08 - vn) * 20) : 0;
        if (Math.abs(u) <= halfW && Math.abs(u) >= notch * 0.45) {
          // Veins & shading
          const vein = Math.abs(u) < 0.75 || (Math.abs(Math.abs(u) - (vn - 0.05) * 6.5) < 0.65 && vn > 0.15 && vn < 0.72);
          const lit = -0.35 * (ox / rr) - 0.55 * (oy / rr) + (1 - Math.abs(u) / (halfW + 0.5)) * 0.25;
          let ci;
          if (vein) ci = vn < 0.6 ? 4 : 3;
          else if (lit > 0.52) ci = 3;
          else if (lit > 0.15) ci = 2;
          else if (lit > -0.25) ci = 1;
          else ci = 0;
          pset(lx + ox, ly + oy, LEAF[ci]);
        }
      }
    }
  }

  function drawTrumpetFlower(fx, fy, outerR, rot, ripple) {
    // 5-lobed morning glory corolla with bold white star rays from throat!
    const x0 = Math.floor(fx - outerR - 3), x1 = Math.ceil(fx + outerR + 3);
    const y0 = Math.floor(fy - outerR - 3), y1 = Math.ceil(fy + outerR + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - fx;
        const dy = y + 0.5 - fy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - rot;
        // Gentle 5-lobe scalloped silhouette
        const lobe = Math.cos(a * 5);
        const maxR = outerR * (0.91 + 0.09 * lobe + 0.025 * Math.sin(a * 5 + ripple));
        if (r > maxR) continue;
        const rn = r / maxR;

        // Crisp 5-point white star rays reaching along lobe ribs!
        const ray = Math.pow(Math.max(0, lobe * 0.5 + 0.5), 5.5);
        const inStar = rn < 0.26 || (ray > 0.36 && rn < 0.78 + ray * 0.12);
        const ribLine = Math.abs(Math.sin(a * 2.5)) < 0.12 && rn < 0.74;

        let col;
        if (rn < 0.14) {
          col = rn < 0.07 ? THROAT[2] : THROAT[1];
        } else if (rn < 0.20) {
          col = THROAT[0];
        } else if (inStar || ribLine) {
          col = rn < 0.48 ? STAR[2] : rn < 0.72 ? STAR[1] : STAR[0];
        } else {
          // Lush royal-to-cobalt radial shading + crisp ruffled edge highlight
          const light = -0.35 * (dx / outerR) - 0.45 * (dy / outerR);
          if (rn > 0.88 && light > -0.1) col = BLUE[4];
          else if (rn > 0.65) col = light > 0.18 ? BLUE[3] : light > -0.25 ? BLUE[2] : BLUE[1];
          else if (rn > 0.36) col = light > 0.1 ? BLUE[2] : BLUE[1];
          else col = BLUE[0];
        }
        pset(x, y, col);
      }
    }
    // Delicate stamen dots in the center
    pset(fx, fy, THROAT[2]);
    pset(fx - 1, fy + 1, STAR[2]);
    pset(fx + 1, fy - 1, STAR[2]);
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.6;
    const sway2 = Math.sin(ph - 0.8) * 2.0;

    // Graceful looping green morning-glory vine stem
    let px = 11, py = 57;
    for (let s = 1; s <= 40; s++) {
      const t = s / 40;
      const nx = 11 + t * 47 + Math.sin(t * Math.PI * 2.1) * 5.2 + sway * t * 0.8;
      const ny = 57 - t * 47 + Math.cos(t * Math.PI * 1.8) * 3.8 + sway2 * t * 0.3;
      disc(nx, ny, t < 0.3 ? 1.7 : t < 0.75 ? 1.4 : 1.1, (t > 0.2 && t < 0.8) ? STEM[1] : STEM[0]);
      if (s % 4 === 0) pset(nx - 0.6, ny - 0.6, STEM[2]);
      px = nx; py = ny;
    }

    // Curly vine tendril swirling gracefully at top-right!
    for (let s = 0; s <= 26; s++) {
      const t = s / 26;
      const a = t * Math.PI * 2.8;
      const rad = 5.5 * (1 - t * 0.68);
      const tx = 54 + sway * 1.1 + Math.cos(a) * rad;
      const ty = 15 + sway2 * 0.6 + Math.sin(a) * rad;
      disc(tx, ty, 0.85, t < 0.5 ? STEM[1] : STEM[2]);
    }

    // Supporting heart-shaped morning glory leaves (left, lower-right, upper)
    drawHeartLeaf(19 + sway * 0.3, 45 + sway2 * 0.2, 2.35 + sway * 0.04, 1.05);
    drawHeartLeaf(49 + sway * 0.4, 47 + sway2 * 0.25, -2.05 + sway * 0.05, 0.98);
    drawHeartLeaf(22 + sway * 0.7, 21 + sway2 * 0.3, 1.35 + sway * 0.06, 0.85);

    // Cute spiral unopened purple-blue bud tucked near bottom-left
    const bx = 14 + sway * 0.5, by = 32 + sway2 * 0.4;
    line(18, 37, bx, by, 1.1, STEM[1]);
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const rx = bx - t * 4.5, ry = by - t * 6.5;
      const w = (1 - Math.abs(t - 0.45) * 1.55) * 2.9;
      if (w > 0.4) disc(rx, ry, w, t > 0.6 ? BLUE[4] : t > 0.3 ? BLUE[2] : LEAF[2]);
    }

    // Small companion side blossom behind upper-right
    const sFx = 50 + sway * 0.85, sFy = 24 + sway2 * 0.45;
    line(45, 29, sFx, sFy, 1.1, STEM[0]);
    drawTrumpetFlower(sFx, sFy, 9.8, -0.35 + sway * 0.06, ph + 1.2);

    // Hero foreground trumpet morning glory blossom with bright white star!
    const hFx = 36 + sway * 0.95, hFy = 30 + sway2 * 0.5;
    drawTrumpetFlower(hFx, hFy, 16.5, -Math.PI * 0.5 + sway * 0.065, ph);

    // Glistening morning dewdrop perched on lower-right leaf & hero petal!
    const d1x = Math.round(50 + sway * 0.4), d1y = Math.round(46 + sway2 * 0.25);
    disc(d1x, d1y, 1.8, DEW[0]);
    pset(d1x, d1y - 1, DEW[1]);
    pset(d1x - 1, d1y - 1, DEW[2]);

    const d2x = Math.round(hFx - 9), d2y = Math.round(hFy + 8);
    disc(d2x, d2y, 1.6, DEW[0]);
    pset(d2x, d2y - 1, DEW[2]);

    // Animated morning sparkle glints on dewdrops
    const gl1 = Math.sin(ph);
    const gl2 = Math.sin(ph + 2.8);
    if (gl1 > 0.55) star(d1x - 1, d1y - 1, gl1 > 0.85 ? 2 : 1, DEW[1], DEW[2]);
    if (gl2 > 0.55) star(d2x, d2y - 1, gl2 > 0.85 ? 2 : 1, DEW[1], DEW[2]);

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_morning_glory_vine_16bit;
},
function(){
const wooden_carpenter_mallet_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const K = hex("#26171d");

  // Warm hardwood head ramp (rich walnut/beech)
  const HEAD = [
    hex("#422114"),
    hex("#6b381d"),
    hex("#9c582b"),
    hex("#c97e42"),
    hex("#e8a866"),
    hex("#ffd59c")
  ];
  // Pale ash handle ramp so handle contrasts crisply against head
  const HANDLE = [
    hex("#59371f"),
    hex("#8a5832"),
    hex("#bd8248"),
    hex("#e3b06f"),
    hex("#fce0a8")
  ];
  const WEDGE = [hex("#2e1810"), hex("#542d1a")];
  const SPARK = [hex("#ffd870"), hex("#fff8cc"), hex("#ffffff")];

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function star(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, col);
      pset(xi, yi + d, col);
    }
    if (core) pset(xi, yi, core);
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  // Draw mallet rotated by angle around grip pivot (px, py)
  function drawMallet(pivX, pivY, ang, sheenPos, impact) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Transform local (u along handle up-right, v perpendicular) -> screen
    // Local space: handle bottom at (0, +24), head center at (0, -14)
    for (let y = 3; y < sz - 3; y++) {
      for (let x = 3; x < sz - 3; x++) {
        const dx = x + 0.5 - pivX;
        const dy = y + 0.5 - pivY;
        const u = dx * ca + dy * sa;      // across head / perpendicular to handle
        const v = -dx * sa + dy * ca;     // along handle (-up toward head, +down to grip)

        let col = 0;

        // Tapered wooden handle passing vertically down from head (v=-26..+24)
        if (v >= -25.5 && v <= 23.0) {
          const vt = (v + 25.5) / 48.5;
          // Handle slightly widens toward rounded butt & narrows slightly at neck
          const hw = v < -21.5 ? 4.4 : 3.2 + Math.sin(vt * Math.PI * 0.72) * 1.1;
          if (Math.abs(u) <= hw && !(v > 21.0 && Math.abs(u) > hw - (v - 21.0) * 1.4)) {
            const un = u / hw;
            if (v < -22.2) {
              // Dark mortise end-grain & locking wedge visible atop head!
              col = Math.abs(u) < 1.1 ? WEDGE[0] : Math.abs(u) < 2.2 ? WEDGE[1] : HANDLE[1];
            } else {
              const grain = ((Math.round(u * 1.7 + Math.sin(v * 0.25) * 0.9)) & 1) === 0 ? 0.14 : -0.1;
              const l = -0.58 * un + 0.22 + grain - (v < -2.0 && v > -6.5 ? 0.18 : 0);
              col = l > 0.56 ? HANDLE[4] : l > 0.25 ? HANDLE[3] : l > -0.05 ? HANDLE[2] : l > -0.35 ? HANDLE[1] : HANDLE[0];
              // Tiny neck shadow right beneath mallet head
              if (v > -4.6 && v < -2.2) col = HANDLE[0];
            }
          }
        }

        // Massive chamfered hardwood carpenter's mallet head (u=-19..+19, v=-23..-4)
        if (v >= -23.0 && v <= -4.5) {
          const vc = v + 13.75; // -9.25..+9.25
          // Classic angled trapezoidal head wider at top than bottom!
          const halfLen = 18.8 - (vc + 9.25) * 0.16;
          // Chamfered 45-degree beveled corners!
          const cham = Math.abs(u) - (halfLen - 2.6) + Math.abs(vc) - 6.8;
          if (Math.abs(u) <= halfLen && Math.abs(vc) <= 9.25 && cham <= 1.2) {
            const topBevel = vc < -6.3;
            const botBevel = vc > 6.2;
            const leftFace = u < -halfLen + 5.0;
            const rightFace = u > halfLen - 5.2;
            const distSheen = Math.abs(u + vc * 0.65 - sheenPos);

            // Organic wood grain waves
            const ring = Math.sin(vc * 0.92 + Math.sin(u * 0.18) * 1.4);
            let ci;
            if (leftFace) {
              // Angled striking end-grain face on left (warm lit rings!)
              const er = Math.hypot((u + halfLen - 2.2) * 0.85, vc * 0.82);
              ci = (Math.round(er * 0.95) & 1) ? 4 : 3;
              if (vc > 3.5) ci -= 1;
              if (vc > 6.5) ci -= 1;
            } else if (rightFace) {
              // Shadowed opposite striking end-grain face on right
              const er = Math.hypot((u - halfLen + 2.2) * 0.85, vc * 0.82);
              ci = (Math.round(er * 0.95) & 1) ? 2 : 1;
              if (vc > 3.5) ci -= 1;
            } else if (topBevel) {
              // Crisp sunlit upper chamfer!
              ci = u < 4 ? 5 : 4;
            } else if (botBevel) {
              // Deep underside chamfer shadow
              ci = u < -6 ? 1 : 0;
            } else {
              // Main front body slab with subtle wood grain bands
              ci = ring > 0.45 ? 3 : ring < -0.55 ? 1 : 2;
              if (u < -4 && vc < 0) ci = Math.min(4, ci + 1);
              if (u > 6 && vc > 1) ci = Math.max(1, ci - 1);
            }

            // Crisp warm sliding gloss sheen across face when swung!
            if (distSheen < 2.2 && !botBevel && !rightFace) {
              ci = Math.min(5, ci + 1);
              if (distSheen < 0.9 && topBevel) ci = 5;
            }
            // Subtle dark seam groove framing striking end faces
            if (Math.abs(Math.abs(u) - (halfLen - 5.1)) < 0.6) ci = Math.max(0, ci - 2);
            // Tiny chisel wear nicks on left striking bevel
            if (leftFace && impact > 0.5 && Math.abs(vc) < 2) ci = 5;

            col = HEAD[ci];
          }
        }

        if (col) pset(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 24) + 24) % 24;
    // Smooth carpenter tap cycle: resting tilted -> wind back -> crisp tap! -> settle
    let angDeg;
    let impact = 0;
    if (f < 6) {
      angDeg = 28 + Math.sin((f / 6) * Math.PI * 0.5) * 14; // wind back to +42°
    } else if (f < 11) {
      const t = (f - 6) / 5;
      angDeg = 42 - t * t * 50; // brisk tap down to -8°
    } else if (f < 14) {
      const t = (f - 11) / 3;
      angDeg = -8 + Math.sin(t * Math.PI) * 5;
      impact = 1 - t;
    } else {
      const t = (f - 14) / 10;
      const ease = 1 - Math.pow(1 - t, 2);
      angDeg = -8 + ease * 36; // gentle return to +28°
    }

    const ang = (angDeg * Math.PI) / 180;
    const sheen = -18 + (f / 24) * 38;

    drawMallet(34, 39, ang, sheen, impact);

    // Subtle crisp tap impact lines & warm sparkle right below left striking face
    if (f >= 11 && f <= 15) {
      const k = f - 11;
      const ix = 13 - k * 1.4;
      const iy = 34 + k * 0.8;
      star(ix, iy - 5, k <= 2 ? 2 : 1, SPARK[0], SPARK[2]);
      pset(ix - 3, iy + 2, SPARK[1]);
      pset(ix - 1, iy + 5, SPARK[0]);
      if (k <= 2) {
        pset(ix + 1, iy - 10, SPARK[1]);
        pset(ix - 4, iy - 1, SPARK[2]);
      }
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_carpenter_mallet_16bit;
},
function(){
const acorn_lantern_wisp_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const K = hex("#1f162b");

  // Spectral blue wisp spirit palette
  const WISP = [
    hex("#1b4d9e"),
    hex("#2d78d6"),
    hex("#57b8ff"),
    hex("#a8e4ff"),
    hex("#e8faff")
  ];
  // Warm chestnut acorn lantern palette
  const SHELL = [
    hex("#3b1e14"),
    hex("#693722"),
    hex("#9e5a33"),
    hex("#cf874d"),
    hex("#edb578")
  ];
  const CAP = [
    hex("#2b1915"),
    hex("#4d2e24"),
    hex("#754a36"),
    hex("#9c6d4d")
  ];
  const EYE = hex("#171f3b");
  const CHEEK = hex("#6ed4ff");
  const FIRE = [hex("#1f74db"), hex("#47c6ff"), hex("#aaf5ff"), hex("#ffffff")];

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= sz - 4 || yi < 4 || yi >= sz - 4 || !c) return;
    b[yi * sz + xi] = c;
  }
  function disc(cx, cy, r, colFn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.8;
    const flicker = Math.sin(ph * 3) * 0.8 + Math.cos(ph * 2) * 0.4;

    const cx = 34.5;
    const wy = 27.5 + bob * 0.85; // wisp center shifted slightly lower for clean top margin

    // Wavy blue spirit flame tail curling gracefully upward from head!
    for (let s = 0; s <= 24; s++) {
      const t = s / 24;
      const fx = cx - t * 6.0 + Math.sin(t * 5.2 - ph * 2) * (1.8 + t * 2.4);
      const fy = wy - 5.2 - t * 12.2;
      const fr = (1 - t) * 7.2 + 0.8;
      disc(fx, fy, fr, (u, v, d) => {
        if (d < 0.42 && t < 0.55) return WISP[4];
        if (d < 0.68) return WISP[3];
        if (u + v < 0.2) return WISP[2];
        return WISP[1];
      });
    }

    // Chubby adorable blue forest-spirit head/torso
    disc(cx, wy, 12.2, (u, v, d) => {
      // Soft glowing inner aura + lit bottom edge reflected from lantern fire!
      if (v > 0.5 && Math.abs(u) < 0.72) return WISP[4];
      if (d < 0.48 && v < 0.25) return WISP[3];
      const l = -0.35 * u - 0.35 * v + (1 - d) * 0.5;
      if (l > 0.65) return WISP[3];
      if (l > 0.30) return WISP[2];
      if (l > -0.1) return WISP[1];
      return WISP[0];
    });

    // Cute side wispy flame ears/tufts
    disc(cx - 11.2, wy - 1.5, 3.2, (_u, v) => v < 0 ? WISP[3] : WISP[1]);
    disc(cx + 11.2, wy - 1.5, 3.2, (_u, v) => v < 0 ? WISP[3] : WISP[1]);

    // Expressive happy blink-free face
    const blink = (f >= 32 && f <= 34);
    for (const side of [-1, 1]) {
      const ex = cx + side * 4.5;
      const ey = wy + 0.5;
      if (blink) {
        pset(ex - 1, ey, EYE);
        pset(ex, ey, EYE);
        pset(ex + 1, ey, EYE);
      } else {
        disc(ex, ey, 1.8, EYE);
        pset(ex - 0.5, ey - 0.7, WISP[4]);
      }
      // Glowing little cheeks
      pset(ex + side * 2.1, ey + 2.4, CHEEK);
      pset(ex + side * 1.4, ey + 2.4, CHEEK);
    }
    // Sweet tiny smile
    pset(cx - 1, wy + 3.5, EYE);
    pset(cx, wy + 4.1, EYE);
    pset(cx + 1, wy + 3.5, EYE);

    // --- Acorn-shell lantern held snugly below/in front of spirit ---
    const lx = cx;
    const ly = 48.0 + bob * 0.9; // slight soft drag below spirit body

    // Lantern handle arch + acorn stem
    for (let a = 0; a <= 16; a++) {
      const ang = Math.PI + (a / 16) * Math.PI;
      pset(lx + Math.cos(ang) * 5.0, ly - 10.5 + Math.sin(ang) * 3.8, CAP[1]);
    }

    // Chestnut acorn lantern lower shell (tapered rounded cone tip)
    for (let oy = -6; oy <= 12; oy++) {
      const t = (oy + 6) / 18;
      // Plump upper body tapering cleanly to cute acorn point at bottom!
      const hw = t < 0.78
        ? 11.4 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.25) / 0.78, 2) * 0.62))
        : 9.2 * Math.max(0.08, (1 - t) / 0.22);
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const nx = ox / Math.max(1, hw);
        const rimGlow = Math.abs(ox) < 5.5 && oy > -3 && oy < 5;
        let ci;
        if (oy >= 10) ci = 0;
        else if (nx < -0.45) ci = 3;
        else if (nx < 0.15) ci = 2;
        else if (nx < 0.62) ci = 1;
        else ci = 0;
        if (oy === -5 && nx < 0.3) ci = Math.min(4, ci + 1);
        // Subtle blue bounce light around the glowing cutout opening
        let col = SHELL[ci];
        if (rimGlow && (Math.abs(ox) >= 4.2 || oy === -3 || oy === 4)) {
          col = SHELL[4];
        }
        pset(lx + ox, ly + oy, col);
      }
    }

    // Carved lantern chamber glowing with lively blue forest fire!
    for (let oy = -2; oy <= 4; oy++) {
      const hw = oy === -2 || oy === 4 ? 3.5 : 4.6;
      for (let ox = -Math.floor(hw); ox <= Math.floor(hw); ox++) {
        const dx = ox + flicker * 0.35;
        const dy = oy - 0.5;
        const dist = Math.hypot(dx * 0.9, dy * 1.15);
        let col;
        if (dist < 1.35 + flicker * 0.25) col = FIRE[3];
        else if (dist < 2.6 + flicker * 0.2) col = FIRE[2];
        else if (dist < 4.1) col = FIRE[1];
        else col = FIRE[0];
        pset(lx + ox, ly + oy, col);
      }
    }
    // Delicate wooden lattice bar across middle of acorn opening
    for (let oy = -2; oy <= 4; oy++) {
      if ((oy & 1) === 0 || oy === 1) pset(lx, ly + oy, SHELL[1]);
    }
    // Small curved side lantern slits glowing electric cyan
    for (let side of [-1, 1]) {
      pset(lx + side * 7, ly + 1, FIRE[1]);
      pset(lx + side * 7, ly + 2, FIRE[2]);
      pset(lx + side * 7, ly + 3, FIRE[0]);
    }

    // Textured cross-hatched acorn cap lid resting over lantern!
    for (let oy = -11; oy <= -4; oy++) {
      const t = (oy + 11) / 7;
      const hw = 13.0 * Math.sqrt(Math.max(0.08, 1 - Math.pow(1 - t, 2) * 0.85));
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const hatch = ((Math.round(ox + oy) & 3) === 0) || ((Math.round(ox - oy) & 3) === 0);
        const nx = ox / Math.max(1, hw);
        let ci;
        if (oy >= -5) ci = 0; // rim shadow
        else if (hatch) ci = Math.max(0, nx < 0 ? 1 : 0);
        else if (nx < -0.3) ci = 3;
        else if (nx < 0.35) ci = 2;
        else ci = 1;
        pset(lx + ox, ly + oy, CAP[ci]);
      }
    }

    // Cute tiny blue spirit hands hugging the acorn cap sides!
    disc(cx - 10.2, ly - 5.2, 3.0, (_u, v) => v < -0.1 ? WISP[3] : WISP[2]);
    disc(cx + 10.2, ly - 5.2, 3.0, (_u, v) => v < -0.1 ? WISP[3] : WISP[2]);

    // Floating tiny luminous blue ember motes drifting upward!
    const motes = [
      { x: 16, off: 0.0, amp: 2.2 },
      { x: 52, off: 0.33, amp: -2.0 },
      { x: 22, off: 0.67, amp: 1.5 },
      { x: 49, off: 0.82, amp: -1.6 }
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = ((f / 36) + m.off) % 1;
      const mx = m.x + Math.sin(p * Math.PI * 2) * m.amp;
      const my = 56 - p * 44;
      if (p > 0.08 && p < 0.92) {
        const c = p < 0.45 ? FIRE[2] : p < 0.72 ? FIRE[1] : FIRE[0];
        pset(mx, my, c);
        if (p > 0.25 && p < 0.6) pset(mx, my - 1, FIRE[3]);
      }
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acorn_lantern_wisp_16bit;
},
function(){
const barista_latte_pourer_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz);
  const K = hex("#261820");
  const K_STEAM = hex("#8e99ad");

  const SKIN = [hex("#c98265"), hex("#ebb08e"), hex("#ffcfb0"), hex("#ffe8d6")];
  const CHEEK = hex("#f08a80");
  const HAIR = [hex("#291714"), hex("#472920"), hex("#6b4031"), hex("#8c5843")];
  const SHIRT = [hex("#b0a496"), hex("#d6ccbe"), hex("#f2ece2"), hex("#fffdf9")];
  const APRON = [hex("#3d2219"), hex("#633927"), hex("#8f5538"), hex("#b8754f")];
  const PANTS = [hex("#252c3d"), hex("#3a455e"), hex("#556482")];
  const STEEL = [hex("#495366"), hex("#7f8ea8"), hex("#bcc8db"), hex("#f2f7ff")];
  const MUG = [hex("#94a0b5"), hex("#c7d1e0"), hex("#e9eff7"), hex("#ffffff")];
  const COFFEE = [hex("#381f13"), hex("#5c341f"), hex("#875231")];
  const MILK = [hex("#d9e4f0"), hex("#f4f8fc"), hex("#ffffff")];
  const STEAM = [hex("#d1dae6"), hex("#eef3fa"), hex("#ffffff")];

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, c, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3 || !c) return;
    const i = yi * sz + xi;
    b[i] = c;
    g[i] = grp;
  }
  function rect(x, y, w, h, c, grp = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pset(x + i, y + j, c, grp);
  }
  function disc(cx, cy, r, colFn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn, grp);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    const sg = new Uint8Array(g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const g1 = sg[i - 1], g2 = sg[i + 1], g3 = sg[i - sz], g4 = sg[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        b[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? K : K_STEAM;
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const bob = Math.sin(ph) * 0.75;
    const tilt = Math.sin(ph) * 0.08;

    // --- Standing smiling barista (shifted slightly left so centered cleanly!) ---
    const bx = 23;
    const by = Math.round(bob);

    // Legs / dark slate trousers peek below apron
    rect(bx - 7, 54, 6, 9, PANTS[1]);
    rect(bx - 7, 54, 2, 9, PANTS[2]);
    rect(bx + 1, 54, 6, 9, PANTS[0]);
    rect(bx + 1, 54, 3, 9, PANTS[1]);
    // Neat dark shoes
    rect(bx - 8, 62, 8, 3, HAIR[0]);
    rect(bx + 1, 62, 8, 3, HAIR[0]);

    // Cream rolled-sleeve barista shirt torso
    for (let y = 30 + by; y <= 55; y++) {
      const hw = 10 + (y > 42 ? 1 : 0);
      for (let x = bx - hw; x <= bx + hw; x++) {
        pset(x, y, x < bx - 4 ? SHIRT[3] : x < bx + 3 ? SHIRT[2] : SHIRT[0]);
      }
    }
    // Shirt collar V-neck
    rect(bx - 4, 29 + by, 8, 3, SKIN[1]);
    rect(bx - 3, 30 + by, 6, 2, SKIN[2]);

    // Classic rich BROWN canvas cafe apron with neck strap & front pocket!
    rect(bx - 6, 30 + by, 2, 6, APRON[1]);
    rect(bx + 4, 30 + by, 2, 6, APRON[1]);
    for (let y = 34 + by; y <= 57; y++) {
      const hw = y < 42 ? 6 : 9;
      for (let x = bx - hw; x <= bx + hw; x++) {
        let col = APRON[2];
        if (x < bx - hw + 3) col = APRON[3];
        else if (x > bx + hw - 3) col = APRON[0];
        else if (x > bx + 1) col = APRON[1];
        if (y === 41 + by) col = APRON[0]; // waist tie crease
        if (y >= 46 && y <= 52 && x >= bx - 5 && x <= bx + 4) {
          col = y === 46 ? APRON[0] : (x < bx ? APRON[2] : APRON[1]);
        }
        pset(x, y, col);
      }
    }
    // Brass apron rivets + little white cafe cloth tucked into waist tie!
    pset(bx - 5, 35 + by, STEEL[2]);
    pset(bx + 4, 35 + by, STEEL[2]);
    rect(bx - 10, 42 + by, 3, 8, SHIRT[2]);
    rect(bx - 10, 42 + by, 1, 7, SHIRT[3]);

    // Cute round smiling barista head
    const hx = bx;
    const hy = 20 + by;
    // Back espresso hair volume
    ellipse(hx - 1, hy - 1, 11.2, 10.6, (u, v) => (v < -0.35 ? HAIR[2] : u > 0.3 ? HAIR[0] : HAIR[1]));
    // Warm smiling face
    ellipse(hx + 1.5, hy + 1.2, 8.8, 8.2, (u, v) => {
      if (v < -0.3 && u < 0.2) return SKIN[3];
      if (u > 0.45 || v > 0.55) return SKIN[0];
      return u < 0 ? SKIN[2] : SKIN[1];
    });
    // Swept bangs + cute dark barista cap visor on top!
    ellipse(hx, hy - 5.2, 9.6, 5.2, (u, v) => (v < -0.25 && u < 0.1 ? HAIR[3] : u > 0.3 ? HAIR[0] : HAIR[1]));
    // Little brown cafe cap brim pointing right
    rect(hx - 5, hy - 10, 12, 4, APRON[1]);
    rect(hx - 4, hy - 10, 8, 2, APRON[2]);
    rect(hx + 5, hy - 7, 8, 2, APRON[0]);
    rect(hx + 6, hy - 8, 6, 1, APRON[2]);

    // Expressive happy crescent eyes & bright smile!
    const ey = hy + 1;
    pset(hx - 1, ey, HAIR[0]);
    pset(hx - 2, ey + 1, HAIR[0]);
    pset(hx, ey + 1, HAIR[0]);
    pset(hx + 6, ey, HAIR[0]);
    pset(hx + 5, ey + 1, HAIR[0]);
    pset(hx + 7, ey + 1, HAIR[0]);
    // Rosy cheeks
    pset(hx - 3, ey + 3, CHEEK);
    pset(hx - 2, ey + 3, CHEEK);
    pset(hx + 7, ey + 3, CHEEK);
    pset(hx + 8, ey + 3, CHEEK);
    // Big cheerful smile
    pset(hx + 2, ey + 4, HAIR[1]);
    pset(hx + 3, ey + 5, HAIR[1]);
    pset(hx + 4, ey + 4, HAIR[1]);

    // --- Left arm reaching forward holding white ceramic mug ---
    // Back rolled sleeve
    rect(bx + 8, 35 + by, 10, 5, SHIRT[1]);
    rect(bx + 15, 36 + by, 7, 4, SKIN[1]);
    // Hand cupping under/left of white mug
    const mx = 47, my = 46;
    disc(mx - 8, my + 2, 2.8, SKIN[1]);

    // Chunky WHITE ceramic cafe mug with glossy espresso top!
    // Mug handle on right
    for (let a = -65; a <= 65; a += 10) {
      const ar = (a * Math.PI) / 180;
      disc(mx + 6.5 + Math.cos(ar) * 4.5, my + 1 + Math.sin(ar) * 4.5, 1.35, a < 0 ? MUG[3] : MUG[1]);
    }
    // Mug cylindrical body
    for (let y = my - 5; y <= my + 8; y++) {
      for (let x = mx - 7; x <= mx + 7; x++) {
        const nx = (x - mx) / 7;
        let col = nx < -0.35 ? MUG[3] : nx < 0.25 ? MUG[2] : nx < 0.65 ? MUG[1] : MUG[0];
        if (y === my + 8) col = MUG[0];
        pset(x, y, col);
      }
    }
    // Mug saucer base
    ellipse(mx, my + 9.2, 10.5, 2.6, (_u, v) => v < 0 ? MUG[2] : MUG[0]);
    // Rich brown espresso liquid ellipse at top of mug
    ellipse(mx, my - 5.2, 6.2, 2.6, (u, v) => (u + v < -0.3 ? COFFEE[2] : v > 0.35 ? COFFEE[0] : COFFEE[1]));
    // Blooming white latte-art heart ripples inside coffee!
    const pulse = 0.72 + 0.28 * Math.sin(ph);
    ellipse(mx, my - 5.0, 3.8 * pulse, 1.5 * pulse, MILK[1]);
    disc(mx - 1.1 * pulse, my - 5.5, 1.1 * pulse, MILK[2]);
    disc(mx + 1.1 * pulse, my - 5.5, 1.1 * pulse, MILK[2]);

    // --- Right arm raised, tilting shiny SILVER milk pitcher! ---
    rect(bx + 6, 30 + by, 10, 5, SHIRT[2]);
    rect(bx + 7, 30 + by, 8, 2, SHIRT[3]);
    rect(bx + 14, 27 + by, 10, 5, SHIRT[2]);
    rect(bx + 21, 26 + by, 6, 4, SKIN[2]);

    // Tilted silver frothing pitcher positioned above-right of mug!
    const px = 52.5, py = 27.5 + by * 0.6;
    const pAng = -0.62 + tilt; // spout tilted down-left toward mug
    const ca = Math.cos(pAng), sa = Math.sin(pAng);
    // Pitcher loop handle
    for (let s = 0; s <= 12; s++) {
      const a = -1.2 + (s / 12) * 2.4;
      const lx = 5.8 + Math.cos(a) * 3.8;
      const ly = Math.sin(a) * 4.2;
      const sx = px + lx * ca - ly * sa;
      const sy = py + lx * sa + ly * ca;
      disc(sx, sy, 1.15, STEEL[1]);
    }
    // Pitcher glossy stainless body & tapered spout
    for (let oy = -9; oy <= 9; oy++) {
      for (let ox = -11; ox <= 8; ox++) {
        // Transform inverse into pitcher local frame
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const inBody = Math.abs(lx) <= 5.8 && Math.abs(ly) <= 6.2;
        const inSpout = lx >= -9.5 && lx < -5.2 && ly >= -6.2 && ly <= -2.0 + (lx + 9.5) * 0.35;
        if (inBody || inSpout) {
          let ci;
          if (ly < -3.0) ci = 3;
          else if (ly < 0.8) ci = 2;
          else if (ly < 3.6) ci = 1;
          else ci = 0;
          if (Math.abs(lx + 1.5) < 1.1 && !inSpout) ci = 3;
          pset(px + ox, py + oy, STEEL[ci]);
        }
      }
    }
    // Small hand gripping handle of pitcher
    disc(px + 6.5, py - 2.0, 2.5, SKIN[2]);

    // --- Glossy white milk stream pouring from pitcher spout into mug! ---
    const spX = 44.8, spY = 27.5 + by * 0.5;
    for (let y = Math.floor(spY); y <= my - 5; y++) {
      const u = (y - spY) / Math.max(1, my - 5 - spY);
      const sx = spX + Math.sin(u * 1.6) * 1.2 + u * 2.1;
      const sh = ((Math.round(y * 0.9 - f * 0.9) & 3) === 0);
      pset(sx, y, sh ? MILK[2] : MILK[1]);
      pset(sx + 1, y, MILK[0]);
      if (u > 0.72) pset(sx - 1, y, MILK[1]);
    }
    // Crisp splash droplet near impact
    if ((f & 3) < 2) pset(mx - 2, my - 7, MILK[2]);
    else pset(mx + 2, my - 7, MILK[2]);

    // --- Aromatic curling white steam wisps drifting upward from mug! ---
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const sx = mx + 5 + Math.sin(st * Math.PI * 2 + i) * 2.8;
      const sy = my - 10 - st * 17;
      if (sy < 11) continue;
      const r = st < 0.4 ? 1.5 : st < 0.75 ? 1.2 : 0.8;
      disc(sx, sy, r, st < 0.45 ? STEAM[2] : st < 0.78 ? STEAM[1] : STEAM[0], 2);
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barista_latte_pourer_16bit;
},
function(){
const chat_bubble_typing_ui_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const K = hex("#1b2540");

  // Crisp glossy sky-blue speech bubble ramp
  const SKY = [
    hex("#1b5799"),
    hex("#2d80cf"),
    hex("#50b3f5"),
    hex("#8cd6ff"),
    hex("#d4f3ff"),
    hex("#f2fbff")
  ];
  const DOT = [hex("#b3ddfa"), hex("#e3f5ff"), hex("#ffffff")];
  const SHADOW_DOT = hex("#2671ba");

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function disc(cx, cy, r, colFn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const breathe = Math.sin(t * Math.PI * 2) * 0.7;

    // Rounded sky-blue pill-shaped chat bubble (x=7..62, y=13..49) + curved tail down to y=59
    const bx = 7, by = 13 + Math.round(breathe), bw = 56, bh = 37, r = 13;
    const cx = bx + bw * 0.5, cy = by + bh * 0.5;
    const hw = bw * 0.5 - r, hh = bh * 0.5 - r;

    for (let y = by - 1; y <= by + bh + 1; y++) {
      for (let x = bx - 1; x <= bx + bw + 1; x++) {
        const dx = Math.max(Math.abs(x + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(y + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const vn = (y - by) / bh;
          const un = (x - bx) / bw;
          let ci;
          if (vn < 0.08 && un > 0.12 && un < 0.88) ci = 4; // crisp top bevel
          else if (vn > 0.88) ci = 0; // tactile dark bottom lip
          else if (vn > 0.76) ci = 1;
          else if (vn < 0.28) ci = 3;
          else ci = 2;
          // Glossy curved pill reflection near top-left
          if (vn >= 0.12 && vn <= 0.23 && un >= 0.12 && un <= 0.56 && d < r - 2.0) {
            ci = vn <= 0.17 ? 5 : 4;
          }
          // Subtle inner side rim highlight
          if (d > r - 2.1 && vn < 0.65 && un < 0.25) ci = Math.max(ci, 3);
          if (d > r - 2.2 && vn > 0.35 && un > 0.75) ci = Math.min(ci, 1);
          pset(x, y, SKY[ci]);
        }
      }
    }

    // Cute curved bottom-left speech tail!
    for (let y = by + bh - 4; y <= by + bh + 10; y++) {
      const ty = (y - (by + bh - 4)) / 14;
      const xLeft = 17 - ty * 6.8 + ty * ty * 2.0;
      const xRight = 30.5 - ty * 17.5 + ty * ty * 2.6;
      for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
        let col = SKY[1];
        if (ty < 0.45 && x < xLeft + 3) col = SKY[2];
        if (ty > 0.65 || x > xRight - 2.2) col = SKY[0];
        pset(x, y, col);
      }
    }

    // Soft sweeping top rim glint passing left -> right
    const glX = 16 + ((t * 1.4) % 1) * 40;
    if (glX >= 14 && glX <= 54) {
      pset(glX, by + 2, SKY[5]);
      pset(glX + 1, by + 2, SKY[5]);
      pset(glX + 2, by + 2, SKY[4]);
    }

    // Three lively white dots bouncing LEFT -> MIDDLE -> RIGHT (pon-pon-pon!)
    const baseY = cy + 2.0;
    const dotXs = [21.5, 35.0, 48.5];
    for (let i = 0; i < 3; i++) {
      // Staggered phase: each dot gets a snappy joyful hop across ~12 frames
      const local = ((f - i * 11 + 36) % 36) / 14;
      let jump = 0;
      let sq = 0;
      if (local >= 0 && local <= 1) {
        jump = Math.sin(local * Math.PI) * 7.8;
        if (local < 0.14 || local > 0.86) sq = 0.7; // gentle squash at launch/landing
        else sq = -0.5 * Math.sin(local * Math.PI); // tiny stretch at apex
      }

      const dx = dotXs[i];
      const dy = baseY - jump;
      const rx = 4.6 + sq;
      const ry = 4.6 - sq;

      // Grounded shadow dot inside bubble stays below to emphasize bouncy height!
      ellipse(dx, baseY + 4.4, Math.max(2.0, 4.0 - jump * 0.25), 1.4, SHADOW_DOT);

      // Plump bright white circular typing dot with subtle cool lower bevel
      ellipse(dx, dy, rx, ry, (u, v) => {
        if (v > 0.68 || (u > 0.62 && v > 0.3)) return DOT[0];
        if (v < -0.15 && u < 0.25) return DOT[2];
        return DOT[1];
      });
      // Crisp top specular highlight dot
      pset(dx - 1.5, dy - 1.8, DOT[2]);
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chat_bubble_typing_ui_16bit;
},
function(){
const chinchilla_dust_roll_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const K = hex("#262030");

  // Silky lavender-gray chinchilla fur ramp
  const FUR = [
    hex("#565369"),
    hex("#7b7891"),
    hex("#a5a3b8"),
    hex("#ceccd9"),
    hex("#f2f0f7")
  ];
  const BELLY = [hex("#c9c5c9"), hex("#e6e3e6"), hex("#fcfafa")];
  const PINK = [hex("#a86577"), hex("#db91a2"), hex("#ffc2cf")];
  const EYE = hex("#181524");
  const WHITE = hex("#ffffff");
  const SPARK = [hex("#ffd97d"), hex("#fff8d1")];

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function disc(cx, cy, r, colFn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    // Cute trembling purupuru wiggle + lively tail swish
    const tremble = Math.sin(ph * 4) * 0.9 + Math.sin(ph) * 0.8;
    const bounce = Math.abs(Math.sin(ph * 2)) * 1.4;
    const tailSwish = Math.sin(ph * 2) * 2.2;
    const earTwitch = Math.sin(ph * 2 + 0.6) * 1.1;

    const cx = 31.5 + tremble;
    const cy = 39.5 - bounce;

    // --- Big fluffy curling plumed tail rising behind right side ---
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const tx = 41 + t * 14 + Math.sin(t * 2.2) * 2.5 + tailSwish * t * 0.9;
      const ty = 52 - t * 23 - Math.sin(t * 1.5) * 4.0 + Math.abs(tailSwish) * 0.3;
      const tr = 4.6 + Math.sin(t * Math.PI) * 3.8 + (t > 0.72 ? -1.4 * (t - 0.72) / 0.28 : 0);
      disc(tx, ty, tr, (u, v, d) => {
        // Soft silky feathered streaks along fluffy tail
        const tuft = (((Math.round((u + v) * 3 + s * 0.5)) & 1) === 0) ? 0.14 : -0.08;
        const l = -0.45 * u - 0.5 * v + (1 - d) * 0.25 + tuft;
        if (l > 0.62) return FUR[4];
        if (l > 0.28) return FUR[3];
        if (l > -0.06) return FUR[2];
        if (l > -0.38) return FUR[1];
        return FUR[0];
      });
    }

    // --- Big velvety round ears behind head ---
    for (const side of [-1, 1]) {
      const ex = cx + side * 12.2;
      const ey = cy - 17.5 + (side === -1 ? earTwitch : -earTwitch * 0.6);
      ellipse(ex, ey, 8.6, 9.8, (u, v, d) => {
        if (d > 0.85) return u * side > 0 ? FUR[0] : FUR[2];
        if (v < -0.25 && u < 0.2) return FUR[3];
        return v > 0.4 ? FUR[0] : FUR[1];
      });
      // Soft pink rounded inner ear hollow
      ellipse(ex + side * 0.6, ey + 0.8, 5.2, 6.2, (u, v) => {
        if (v > 0.35) return PINK[2];
        if (u * side < -0.2) return PINK[0];
        return PINK[1];
      });
    }

    // --- Little pink hind feet peeking at bottom ---
    ellipse(cx - 8.5, 58.5, 5.0, 2.8, (_u, v) => v < 0 ? PINK[2] : PINK[0]);
    ellipse(cx + 8.5, 58.5, 5.0, 2.8, (_u, v) => v < 0 ? PINK[2] : PINK[0]);

    // --- Chubby round pear-shaped silky gray body ---
    ellipse(cx, cy + 7.5, 17.2, 13.8, (u, v, d) => {
      const fluff = (d > 0.82 && ((Math.round(Math.atan2(v, u) * 9) & 1) === 0)) ? 0.1 : 0;
      const l = -0.38 * u - 0.48 * v + (1 - d) * 0.25 + fluff;
      if (l > 0.65) return FUR[4];
      if (l > 0.32) return FUR[3];
      if (l > -0.04) return FUR[2];
      if (l > -0.36) return FUR[1];
      return FUR[0];
    });

    // Plush creamy-white chinchilla belly oval
    ellipse(cx, cy + 10.5, 10.8, 8.8, (u, v) => {
      if (v > 0.48 || u > 0.62) return BELLY[0];
      if (v < -0.15 && u < 0.2) return BELLY[2];
      return BELLY[1];
    });

    // --- Fluffy round head overlapping torso seamlessly ---
    ellipse(cx, cy - 6.0, 15.8, 12.8, (u, v, d) => {
      const l = -0.36 * u - 0.52 * v + (1 - d) * 0.28;
      if (l > 0.64) return FUR[4];
      if (l > 0.32) return FUR[3];
      if (l > -0.06) return FUR[2];
      if (l > -0.36) return FUR[1];
      return FUR[0];
    });
    // Cute soft forehead fur tuft
    ellipse(cx - 1.0, cy - 17.8, 4.0, 2.2, (_u, v) => v < 0 ? FUR[4] : FUR[3]);

    // Soft pale muzzle cheeks
    ellipse(cx - 4.0, cy - 2.0, 5.2, 3.8, BELLY[1]);
    ellipse(cx + 4.0, cy - 2.0, 5.2, 3.8, BELLY[1]);

    // --- Big glossy adorable dark chinchilla eyes ---
    for (const side of [-1, 1]) {
      const ex = cx + side * 7.2;
      const ey = cy - 6.8;
      disc(ex, ey, 3.1, EYE);
      // Big bright upper-left catchlight & tiny secondary sparkle
      pset(ex - 1.1, ey - 1.1, WHITE);
      pset(ex - 0.2, ey - 1.1, WHITE);
      pset(ex + 1.0, ey + 1.0, BELLY[1]);
      // Subtle rosy blush beside eyes
      pset(ex + side * 3.4, ey + 2.8, PINK[2]);
      pset(ex + side * 2.5, ey + 2.8, PINK[2]);
    }

    // Tiny button pink nose + cute w-mouth
    disc(cx, cy - 2.4, 1.5, (_u, v) => v < 0 ? PINK[2] : PINK[0]);
    pset(cx - 1, cy - 0.3, FUR[0]);
    pset(cx + 1, cy - 0.3, FUR[0]);
    pset(cx, cy - 0.8, FUR[0]);

    // Delicate dark whiskers fluttering with wiggle
    const wk = Math.round(Math.sin(ph * 4) * 0.6);
    for (let i = 0; i < 4; i++) {
      pset(cx - 11 - i, cy - 2.5 + (i > 1 ? 1 : 0) + wk, FUR[0]);
      pset(cx - 11 - i, cy - 0.5 + (i > 1 ? 1 : 0) - wk, FUR[0]);
      pset(cx + 11 + i, cy - 2.5 + (i > 1 ? 1 : 0) + wk, FUR[0]);
      pset(cx + 11 + i, cy - 0.5 + (i > 1 ? 1 : 0) - wk, FUR[0]);
    }

    // --- Tiny fluffy arms & pink hands pressed together happily in front! ---
    const pawBob = Math.sin(ph * 4) * 1.1;
    // Left arm & right arm cradling chest
    ellipse(cx - 6.2, cy + 4.8 + pawBob * 0.5, 4.6, 3.2, (_u, v) => v < 0 ? FUR[3] : FUR[1]);
    ellipse(cx + 6.2, cy + 4.8 + pawBob * 0.5, 4.6, 3.2, (_u, v) => v < 0 ? FUR[3] : FUR[1]);
    // Both adorable pink paws pressed right together at chest center!
    disc(cx - 2.1, cy + 5.2 + pawBob, 2.3, (_u, v) => v < 0 ? PINK[2] : PINK[1]);
    disc(cx + 2.1, cy + 5.2 + pawBob, 2.3, (_u, v) => v < 0 ? PINK[2] : PINK[1]);
    // Subtle dark crease between clasped hands
    pset(cx, cy + 4 + pawBob, PINK[0]);
    pset(cx, cy + 5 + pawBob, PINK[0]);
    pset(cx, cy + 6 + pawBob, PINK[0]);

    // Tiny joyful wiggle motion ticks beside chubby cheeks!
    if ((f % 6) < 3) {
      pset(cx - 19, cy - 11, SPARK[0]);
      pset(cx - 20, cy - 10, SPARK[1]);
      pset(cx + 18, cy - 22, SPARK[0]);
      pset(cx + 19, cy - 21, SPARK[1]);
    } else {
      pset(cx - 18, cy - 15, SPARK[1]);
      pset(cx + 19, cy - 17, SPARK[1]);
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinchilla_dust_roll_16bit;
},
function(){
const glazed_mitarashi_bowl_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz);
  const K = hex("#24151c");
  const K_STEAM = hex("#8e99ad");

  // Indigo-navy stoneware ceramic bowl ramp
  const BOWL = [
    hex("#161d33"),
    hex("#243054"),
    hex("#384b7a"),
    hex("#5771a8"),
    hex("#8ca6d6"),
    hex("#cddbf2")
  ];
  // Toasted white-gold rice-cake dango ramp
  const DANGO = [
    hex("#9e6b40"),
    hex("#c99963"),
    hex("#e8cca0"),
    hex("#faf0dc"),
    hex("#fffdf7")
  ];
  const CHAR = [hex("#4d2514"), hex("#7a3c1a")];
  // Rich glossy amber soy mitarashi glaze ramp!
  const GLAZE = [
    hex("#4f1c07"),
    hex("#87340b"),
    hex("#c25a11"),
    hex("#eb8e23"),
    hex("#ffc957"),
    hex("#fff2bd"),
    hex("#ffffff")
  ];
  const STICK = [hex("#6e4c28"), hex("#b5864c"), hex("#e3b978")];
  const STEAM = [hex("#d4dce8"), hex("#edf2fa"), hex("#ffffff")];

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, c, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3 || !c) return;
    const i = yi * sz + xi;
    b[i] = c;
    g[i] = grp;
  }
  function disc(cx, cy, r, colFn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn, grp);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    const sg = new Uint8Array(g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const g1 = sg[i - 1], g2 = sg[i + 1], g3 = sg[i - sz], g4 = sg[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        b[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? K : K_STEAM;
      }
    }
  }

  function drawDangoBall(dx, dy, r, sheenShift, charBias) {
    disc(dx, dy, r, (u, v, d) => {
      // Base plump toasted mochi sphere
      const l = -0.35 * u - 0.55 * v + (1 - d) * 0.42;
      let c = l > 0.72 ? DANGO[4] : l > 0.42 ? DANGO[3] : l > 0.14 ? DANGO[2] : l > -0.15 ? DANGO[1] : DANGO[0];

      // Subtle savory char grill kiss-marks near shoulder!
      const cDist = Math.hypot(u - charBias, v - 0.12);
      if (cDist < 0.38) c = cDist < 0.2 ? CHAR[0] : CHAR[1];
      const cDist2 = Math.hypot(u + charBias * 0.7, v + 0.38);
      if (cDist2 < 0.22) c = CHAR[1];

      // Thick glossy amber mitarashi glaze cap flowing over top & dripping sides!
      const drip = Math.sin(u * 6.5 + charBias * 4) * 0.16 + Math.cos(u * 3.1) * 0.08;
      if (v < 0.06 + drip) {
        const gl = -0.3 * u - 0.5 * v + (1 - d) * 0.32;
        if (gl > 0.65) c = GLAZE[4];
        else if (gl > 0.36) c = GLAZE[3];
        else if (gl > 0.08) c = GLAZE[2];
        else c = GLAZE[1];
        if (Math.abs(v - (0.06 + drip)) < 0.11) c = GLAZE[0];
      }

      // Moving wet syrupy specular reflection arc!
      const su = u + 0.32 - sheenShift * 0.22;
      const sv = v + 0.42;
      if (Math.hypot(su * 0.9, sv * 1.45) < 0.28) {
        c = Math.hypot(su, sv * 1.2) < 0.14 ? GLAZE[6] : GLAZE[5];
      }

      return c;
    });
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const sh = Math.sin(ph);

    const cx = 35.5;

    // --- Deep ceramic stoneware bowl base (y=36..62) ---
    // Foot ring
    ellipse(cx, 59.5, 13.5, 4.0, (_u, v) => v < 0 ? BOWL[1] : BOWL[0]);
    // Outer curved ceramic body
    for (let y = 36; y <= 59; y++) {
      const vt = (y - 36) / 23;
      const hw = 27.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(vt, 1.85) * 0.72));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        let ci;
        if (nx < -0.58) ci = 3;
        else if (nx < -0.15) ci = 2;
        else if (nx < 0.45) ci = 1;
        else ci = 0;
        // Subtle horizontal wheel-thrown stoneware grooves + speckled glaze dots
        if (y === 41 || y === 47 || y === 53) ci = Math.min(4, ci + 1);
        if (y === 42 && nx < 0.1) ci = 4;
        if (((x * 11 + y * 17) & 31) === 0 && ci > 0) ci = Math.min(5, ci + 1);
        pset(x, y, BOWL[ci]);
      }
    }

    // Thick cream-rimmed opening ellipse showing interior
    ellipse(cx, 36.2, 27.5, 10.2, (u, v, d) => {
      if (d > 0.88) return u + v < -0.2 ? BOWL[5] : v > 0.35 ? BOWL[2] : BOWL[4];
      return v < -0.2 ? BOWL[1] : BOWL[0];
    });

    // Pooled rich glossy amber mitarashi sauce inside bowl!
    ellipse(cx, 37.2, 24.0, 8.2, (u, v, d) => {
      const wave = Math.sin(u * 5.0 + ph) * 0.15 + Math.cos(v * 6.0 - ph) * 0.12;
      const gl = -0.3 * u - 0.5 * v + wave;
      if (d > 0.88) return GLAZE[0];
      if (gl > 0.55) return GLAZE[4];
      if (gl > 0.22) return GLAZE[3];
      if (gl > -0.12) return GLAZE[2];
      return GLAZE[1];
    });
    // Animated wet sauce pool glint band
    const glintX = cx - 10 + Math.sin(ph) * 5;
    pset(glintX, 41, GLAZE[5]);
    pset(glintX + 1, 41, GLAZE[6]);
    pset(glintX + 2, 41, GLAZE[5]);

    // --- Mound of plump glazed dango nestled in the bowl sauce! ---
    drawDangoBall(25, 34, 8.2, sh, -0.35);
    drawDangoBall(46, 33, 8.0, -sh * 0.8, 0.32);
    drawDangoBall(35.5, 36.5, 8.6, sh * 0.6, 0.12);

    // --- Hero diagonal bamboo skewer of 3 grilled mitarashi dango resting across bowl! ---
    // Lower bamboo handle sticking out bottom-left
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const sx = 9 + u * 49;
      const sy = 40 - u * 18.5;
      pset(sx, sy, u < 0.2 ? STICK[2] : STICK[1]);
      pset(sx, sy + 1, STICK[0]);
    }
    // 3 hero plump toasted dango skewered neatly on top!
    drawDangoBall(28.5, 29.5, 8.5, sh, 0.25);
    drawDangoBall(40.5, 25.0, 8.3, sh * 0.85, -0.3);
    drawDangoBall(52.0, 21.0, 7.8, sh * 0.7, 0.18);

    // Bamboo tip peeking slightly out upper-right
    for (let s = 0; s <= 4; s++) {
      pset(58 + s, 18.5 - s * 0.4, s < 3 ? STICK[2] : STICK[1]);
    }

    // Thick dripping glossy amber drop stretching slowly on front dango!
    const dripLen = 2.0 + Math.sin(ph) * 1.4;
    for (let oy = 0; oy <= Math.ceil(dripLen); oy++) {
      pset(36, 42 + oy, oy === Math.ceil(dripLen) ? GLAZE[4] : GLAZE[2]);
    }
    pset(36, 42 + Math.ceil(dripLen), GLAZE[5]);

    // Front bowl lip overlap slightly at bottom so inner pool sits inside!
    for (let x = 14; x <= 57; x++) {
      const dx = (x - cx) / 27.5;
      const arcY = 36.2 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 10.2;
      if (Math.abs(dx) < 0.92) {
        pset(x, Math.round(arcY), dx < 0 ? BOWL[4] : BOWL[3]);
        pset(x, Math.round(arcY) + 1, dx < -0.2 ? BOWL[2] : BOWL[1]);
      }
    }

    // --- Soft curling warm white steam wisps rising lazily above hot dango! ---
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const baseX = i === 0 ? 22 : i === 1 ? 35 : 49;
      const sx = baseX + Math.sin(st * Math.PI * 2 + i * 1.3) * 3.0;
      const sy = 20 - st * 12;
      if (sy < 8) continue;
      const r = st < 0.35 ? 1.8 : st < 0.7 ? 1.4 : 0.95;
      disc(sx, sy, r, st < 0.4 ? STEAM[2] : st < 0.78 ? STEAM[1] : STEAM[0], 2);
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_mitarashi_bowl_16bit;
},
function(){
const peace_sign_v_hand_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz);
  const K = hex("#261522");

  const SKIN = [
    hex("#b56c55"),
    hex("#d98f6f"),
    hex("#f2b691"),
    hex("#ffd9bd"),
    hex("#fff0e3")
  ];
  const NAIL = [hex("#eb9f96"), hex("#ffddd9")];
  const CUFF = [hex("#1c587a"), hex("#2e85b0"), hex("#5bc0e8"), hex("#d9f5ff")];
  const STAR_Y = [hex("#f0a828"), hex("#ffe575"), hex("#ffffff")];
  const STAR_P = [hex("#e05a9a"), hex("#ffa6cf"), hex("#ffffff")];
  const STAR_C = [hex("#2da3e0"), hex("#8ce4ff"), hex("#ffffff")];

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, c, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    const i = yi * sz + xi;
    b[i] = c;
    g[i] = grp;
  }
  function star(cx, cy, r, pal) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, Math.abs(d) <= 1 ? pal[1] : pal[0], 9);
      pset(xi, yi + d, Math.abs(d) <= 1 ? pal[1] : pal[0], 9);
    }
    pset(xi, yi, pal[2], 9);
  }
  function rotPt(x, y, cx, cy, ca, sa) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function capsule(x0, y0, x1, y1, r, ramp, grp = 1, nailTip = false) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          // Side normal lighting (left/top bright, right/bottom warm shadow)
          const side = ((px - qx) * 0.72 + (py - qy) * 0.48) / Math.max(0.5, r);
          let c = side < -0.45 ? ramp[4] : side < -0.08 ? ramp[3] : side < 0.35 ? ramp[2] : side < 0.72 ? ramp[1] : ramp[0];
          // Tiny fingertip knuckle crease or bright nail glint
          if (nailTip && t > 0.86 && d < r * 0.72) {
            c = side < 0 ? NAIL[1] : NAIL[0];
          } else if (Math.abs(t - 0.52) < 0.045 && Math.abs(side) < 0.45) {
            c = ramp[1];
          }
          pset(x, y, c, grp);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn, grp);
      }
    }
  }
  function outlineAndCreases() {
    const src = new Uint32Array(b);
    const sg = new Uint8Array(g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) {
          // Selective soft inner finger-overlap lines
          if (sg[i] === 4 && (sg[i - 1] === 3 || sg[i + 1] === 3 || sg[i + sz] === 3)) {
            b[i] = SKIN[0];
          }
          continue;
        }
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    // Energetic left-right rhythmic tilt around wrist pivot!
    const tilt = Math.sin(ph) * 0.165;
    const bounce = Math.abs(Math.sin(ph)) * 1.4;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 34.5, pivY = 58.0 - bounce;

    const P = (x, y) => rotPt(x, y + 3.0 - bounce, pivX, pivY, ca, sa);

    // --- Sporty light-blue striped wrist cuff grounding the hand ---
    for (let y = 51; y <= 61; y++) {
      for (let x = 25; x <= 44; x++) {
        const [rx, ry] = P(x, y);
        const stripe = y >= 54 && y <= 56;
        const nx = (x - 34.5) / 9.5;
        let col;
        if (stripe) col = nx < 0.2 ? CUFF[3] : CUFF[2];
        else col = nx < -0.35 ? CUFF[2] : nx < 0.25 ? CUFF[1] : CUFF[0];
        if (y === 51) col = CUFF[3];
        pset(rx, ry, col, 2);
      }
    }
    // Wrist cylinder entering cuff
    const w0 = P(34.5, 42.5), w1 = P(34.5, 51.0);
    capsule(w0[0], w0[1], w1[0], w1[1], 8.2, SKIN, 1);

    // --- Index & Middle fingers raised tall in a crisp cheerful V! ---
    const idxBase = P(29.0, 32.5), idxTip = P(22.0, 13.0);
    const midBase = P(37.5, 31.8), midTip = P(43.2, 12.2);
    capsule(idxBase[0], idxBase[1], idxTip[0], idxTip[1], 4.4, SKIN, 2, true);
    capsule(midBase[0], midBase[1], midTip[0], midTip[1], 4.4, SKIN, 2, true);

    // Subtle dark crease between base of V fingers
    const vMid = P(33.2, 31.0);
    pset(vMid[0], vMid[1], SKIN[0], 2);
    pset(vMid[0], vMid[1] + 1, SKIN[0], 2);

    // --- Plump friendly palm cushion ---
    const pc = P(34.5, 39.5);
    ellipse(pc[0], pc[1], 11.6, 10.2, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      if (l > 0.55) return SKIN[4];
      if (l > 0.2) return SKIN[3];
      if (l > -0.2) return SKIN[2];
      if (l > -0.55) return SKIN[1];
      return SKIN[0];
    }, 3);

    // --- Ring & Pinky fingers curled neatly down across right side of palm ---
    const r0 = P(43.0, 35.5), r1 = P(40.0, 42.2);
    const k0 = P(47.2, 38.5), k1 = P(45.2, 44.5);
    capsule(r0[0], r0[1], r1[0], r1[1], 3.8, SKIN, 4);
    capsule(k0[0], k0[1], k1[0], k1[1], 3.3, SKIN, 4);

    // Cute dark fold shadows under curled ring/pinky fingers
    const s1 = P(40.5, 44.5), s2 = P(44.8, 46.2);
    pset(s1[0], s1[1], SKIN[0], 3);
    pset(s2[0], s2[1], SKIN[0], 3);

    // --- Thumb tucked diagonally inward across the curled ring finger ---
    const th0 = P(24.5, 42.0), th1 = P(36.2, 37.8);
    capsule(th0[0], th0[1], th1[0], th1[1], 4.2, SKIN, 5);
    // Thumb edge crease separating from palm
    const tc = P(28.5, 44.5);
    pset(tc[0], tc[1], SKIN[0], 3);
    pset(tc[0] + 1, tc[1] + 1, SKIN[0], 3);

    // --- Cheerful little star sparkles popping rhythmically around V hand! ---
    const bursts = [
      { x: 11, y: 18, off: 0, pal: STAR_Y },
      { x: 56, y: 17, off: 8, pal: STAR_P },
      { x: 32, y: 12, off: 16, pal: STAR_C },
      { x: 58, y: 34, off: 4, pal: STAR_Y },
      { x: 10, y: 34, off: 12, pal: STAR_C }
    ];
    for (const sp of bursts) {
      const age = (f - sp.off + 24) % 24;
      if (age < 10) {
        const lift = age * 0.45;
        const r = age < 3 ? 1 : age < 6 ? 2 : 1;
        star(sp.x, sp.y - lift, r, sp.pal);
      }
    }

    outlineAndCreases();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peace_sign_v_hand_16bit;
},
function(){
const glass_eye_wash_cup_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const b = new Uint32Array(sz * sz);
  const K = hex("#171d33");

  // Luminous cobalt-blue apothecary vessel ramp
  const COB = [
    hex("#0c2463"),
    hex("#16419e"),
    hex("#266ad9"),
    hex("#4f9ef5"),
    hex("#94d1ff"),
    hex("#dff4ff"),
    hex("#ffffff")
  ];
  // Pure sparkling crystal-cyan rinse water inside cup
  const WAT = [
    hex("#55bde8"),
    hex("#9ce6ff"),
    hex("#e0f8ff"),
    hex("#ffffff")
  ];

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function star(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, col);
      pset(xi, yi + d, col);
    }
    if (core) pset(xi, yi, core);
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const slosh = Math.sin(ph);
    const ripple = Math.cos(ph * 2);

    const cx = 34.5;

    // --- Pedestal scalloped base foot (y=51..61) ---
    for (let y = 51; y <= 61; y++) {
      const vt = (y - 51) / 10;
      const hw = vt < 0.72 ? 6.8 + vt * 16.5 : 18.8 - (vt - 0.72) * 5.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const facet = ((Math.round((nx + 1) * 4) & 1) === 0) ? 1 : 0;
        let ci;
        if (vt > 0.78) ci = nx < -0.2 ? 1 : 0;
        else if (nx < -0.55) ci = 4 + (facet ? 1 : 0);
        else if (nx < -0.15) ci = 3 + facet;
        else if (nx < 0.45) ci = 2 - (facet ? 0 : 1);
        else ci = 1;
        // Bright curved top shoulder glint on pedestal foot
        if (y === 54 && nx > -0.7 && nx < -0.15) ci = 5;
        pset(x, y, COB[ci]);
      }
    }

    // --- Slender fluted stem connecting cup to base (y=39..52) ---
    for (let y = 39; y <= 52; y++) {
      const vt = (y - 39) / 13;
      const hw = 4.6 + Math.pow(Math.abs(vt - 0.48) * 2, 1.6) * 2.6;
      const ring = (y === 45 || y === 46);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        let ci = nx < -0.42 ? 4 : nx < -0.05 ? 3 : nx < 0.42 ? 2 : 0;
        if (ring) ci = nx < 0.1 ? Math.min(5, ci + 1) : Math.max(0, ci - 1);
        if (nx > -0.68 && nx < -0.48) ci = 6;
        pset(x, y, COB[ci]);
      }
    }

    // --- Ergonomic flared eye-wash cup bowl with curved saddle rim! ---
    // Iconic vintage shape: center dips down gently while left & right lips sweep gracefully up!
    for (let y = 9; y <= 41; y++) {
      const vt = (y - 9) / 32; // 0 top saddle tips -> 1 bottom base of bowl
      // Width swells cleanly to broad oval rim (~21.5 half width) then tapers to stem
      const hw = vt < 0.35
        ? 22.8 - (0.35 - vt) * 3.8
        : 22.8 * Math.pow(Math.max(0.18, Math.cos(((vt - 0.35) / 0.65) * Math.PI * 0.44)), 1.35);

      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const absN = Math.abs(nx);

        // Graceful saddle top edge curve: higher rounded ears at sides, smooth dip at middle!
        const rimTopY = 17.5 - Math.pow(absN, 1.85) * 7.8;
        const rimBotY = 19.5 + Math.sqrt(Math.max(0, 1 - absN * absN * 0.96)) * 6.5;
        if (y < rimTopY) continue;

        // Inside open top mouth shows crisp sloshing water!
        const inMouth = y < rimBotY - 1.5 && absN < 0.89;
        if (inMouth) {
          // Back cobalt rim wall behind clear water
          const waterLine = 17.6 + nx * slosh * 2.4 + Math.sin(nx * 5 + ph) * 0.55 + ripple * 0.3;
          if (y < waterLine) {
            // Luminous inner back curve of cobalt cup
            const backCi = absN > 0.68 ? 2 : nx < -0.1 ? 3 : 1;
            pset(x, y, COB[backCi]);
          } else {
            // Sparkling sloshing crystal rinse water!
            const depth = y - waterLine;
            if (depth < 1.35) pset(x, y, WAT[3]); // crisp white meniscus crest
            else if (depth < 3.4) pset(x, y, WAT[2]);
            else if (nx < 0.15) pset(x, y, WAT[1]);
            else pset(x, y, WAT[0]);
          }
          continue;
        }

        // Translucent cobalt front bowl exterior shading with bright crisp vertical highlights
        const thr = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
        let ci;
        if (absN > 0.86) {
          ci = nx < 0 ? 4 : 1; // luminous cobalt thickness edge
        } else if (nx < -0.52 && nx > -0.74) {
          ci = y > 22 && y < 35 ? 6 : 5; // bold curved vertical shine band!
        } else if (nx > 0.52 && nx < 0.68) {
          ci = 4; // subtle secondary cool rim bounce on right
        } else if (y > 24 && y < 32 && absN < 0.66) {
          // Clear water volume shining visibly right THROUGH the translucent cobalt bowl!
          const wWave = 23.0 + nx * slosh * 2.1 + Math.sin(nx * 4.5 + ph) * 0.5;
          if (y > wWave && y < wWave + 1.4) ci = 5;
          else if (y >= wWave + 1.4 && (nx < 0.2 || thr < 0.5)) ci = 3;
          else ci = nx < -0.1 ? 3 : 2;
        } else {
          ci = nx < -0.15 ? 3 : nx < 0.3 ? 2 : nx < 0.72 ? 1 : 0;
        }

        // Thick bright white edge rounding along saddle lip
        if (Math.abs(y - rimTopY) < 1.35 || Math.abs(y - rimBotY) < 1.0) {
          ci = nx < 0.45 ? 5 : 4;
        }
        // Dark cobalt refractive meniscus right at very bottom of bowl curve
        if (y > 37 && absN > 0.3) ci = Math.max(0, ci - 1);

        pset(x, y, COB[ci]);
      }
    }

    // Crisp floating sparkle highlights twinkling on cobalt rim & sloshing water
    const s1 = Math.sin(ph);
    const s2 = Math.sin(ph + 2.3);
    if (s1 > 0.4) star(16, 12, s1 > 0.8 ? 3 : 2, COB[5], COB[6]);
    if (s2 > 0.4) star(47, 21, s2 > 0.8 ? 2 : 1, WAT[2], WAT[3]);
    if (Math.sin(ph + 4.4) > 0.65) star(28, 30, 1, COB[4], COB[6]);

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_eye_wash_cup_16bit;
},
function(){
const mini_air_purifier_cyl_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz);
  const K = hex("#212638");
  const K_AIR = hex("#2f7ba8");

  // Clean satin white cylindrical appliance ramp
  const WHT = [
    hex("#8493ab"),
    hex("#b4c2d6"),
    hex("#d7e2f0"),
    hex("#eef4fc"),
    hex("#ffffff")
  ];
  const VENT = [hex("#242e42"), hex("#3a4863"), hex("#5d6e8c")];
  // Pale cyan-blue LED ring & fresh clean air flow ramp
  const AIR = [
    hex("#1f74b8"),
    hex("#42a9eb"),
    hex("#7ed8ff"),
    hex("#c9f4ff"),
    hex("#f2fdff")
  ];
  const BASE_RUBBER = hex("#454e63");

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, c, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3 || !c) return;
    const i = yi * sz + xi;
    b[i] = c;
    g[i] = grp;
  }
  function disc(cx, cy, r, col, grp = 1) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r * r) pset(x, y, col, grp);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, colFn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof colFn === "function" ? colFn(u, v, Math.sqrt(d)) : colFn);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    const sg = new Uint8Array(g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const g1 = sg[i - 1], g2 = sg[i + 1], g3 = sg[i - sz], g4 = sg[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        b[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? K : K_AIR;
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    const cx = 34.5;
    const topY = 27.5;
    const botY = 58.0;
    const rx = 16.5;
    const ry = 5.4;

    // --- Tiny rubber feet beneath cylinder ---
    pset(cx - 10, 62, BASE_RUBBER);
    pset(cx - 9, 62, BASE_RUBBER);
    pset(cx + 9, 62, BASE_RUBBER);
    pset(cx + 10, 62, BASE_RUBBER);

    // --- Cylindrical white appliance body (y=27..59) ---
    for (let y = Math.floor(topY); y <= Math.ceil(botY + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        // Curved rounded lower ellipse contour
        const maxBottom = botY + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        if (y > maxBottom) continue;

        let ci;
        if (nx < -0.58) ci = 2;
        else if (nx < -0.18) ci = 4; // bright vertical cylindrical sheen stripe!
        else if (nx < 0.25) ci = 3;
        else if (nx < 0.65) ci = 1;
        else ci = 0;

        let col = WHT[ci];

        // Subtle recessed seam line separating upper housing & lower filter grille
        const seamY = 40.5 + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry * 0.85;
        if (Math.abs(y - seamY) < 0.65) {
          col = WHT[0];
        } else if (y > seamY + 1.4 && y < maxBottom - 2.2) {
          // Precision circular-dot 360° air intake perforation grille!
          const dotX = ((x + 1) % 3 === 0);
          const dotY = ((y - Math.round(seamY)) % 3 === 0);
          if (dotX && dotY && Math.abs(nx) < 0.86) {
            col = Math.abs(nx) < 0.45 ? VENT[0] : VENT[1];
          }
        }

        // Subtle pale-blue reflected bounce near top edge from breathing LED ring
        if (y < topY + 3.2 && glow > 0.35 && Math.abs(nx) < 0.72) {
          col = WHT[4];
        }

        // Little modern power button & speed dot on upper front panel
        if (Math.abs(nx) < 0.14 && Math.abs(y - 36.8) < 1.8) {
          col = AIR[glow > 0.5 ? 2 : 1];
        }

        pset(x, y, col);
      }
    }

    // --- Angled top surface with recessed dark grille & glowing blue LED ring! ---
    ellipse(cx, topY, rx, ry, (u, v, d) => {
      // Crisp white bevel rim
      if (d > 0.88) return v < 0 ? WHT[4] : WHT[2];
      // Glowing pale-blue circular LED ring!
      if (d > 0.66 && d <= 0.88) {
        if (glow > 0.62) return AIR[4];
        if (glow > 0.25) return AIR[3];
        return AIR[2];
      }
      // Subtle dark inner vent grille slats
      if (d <= 0.66) {
        const ring = Math.abs(d - 0.36) < 0.08 || Math.abs(u) < 0.08;
        return ring ? VENT[2] : VENT[0];
      }
      return WHT[3];
    });

    // Subtle inward cool-air breeze ticks drifting into lower intake grille!
    for (const side of [-1, 1]) {
      const p = (t * 2 + (side === 1 ? 0.5 : 0)) % 1;
      const bx = cx + side * (23 - p * 6);
      const by = 48 + Math.sin(ph + side) * 2.0;
      if (p > 0.1 && p < 0.9) {
        pset(bx, by, AIR[2], 2);
        pset(bx + side, by, AIR[3], 2);
      }
    }

    // --- Refreshing pale-cyan purified air streams curling gently upward from top vent! ---
    const streams = [
      { ox: -7.5, off: 0.0, amp: 2.8 },
      { ox: 0.0, off: 0.33, amp: -3.0 },
      { ox: 7.5, off: 0.66, amp: 2.5 }
    ];
    for (let i = 0; i < streams.length; i++) {
      const st = streams[i];
      for (let s = 0; s < 15; s++) {
        const seg = s / 14;
        const p = (t + st.off + seg * 0.55) % 1;
        const ay = topY - 2.0 - seg * 18.5;
        const ax = cx + st.ox * (0.7 + seg * 0.65) + Math.sin(seg * Math.PI * 2.2 - ph * 1.0 + i * 1.6) * st.amp;
        if (ay < 6) continue;
        const w = Math.sin(seg * Math.PI) * 1.6 + 0.55;
        const c = p > 0.65 || seg < 0.25 ? AIR[4] : seg < 0.55 ? AIR[3] : seg < 0.8 ? AIR[2] : AIR[1];
        disc(ax, ay, w, c, 2);
      }
    }

    // Tiny fresh clean-air sparkle motes rising playfully above streams
    const motes = [
      { x: 22, off: 0.1 },
      { x: 35, off: 0.45 },
      { x: 47, off: 0.78 }
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = (t + m.off) % 1;
      const mx = m.x + Math.sin(p * Math.PI * 2 + i) * 2.2;
      const my = 22 - p * 16;
      if (p > 0.12 && p < 0.88) {
        pset(mx, my, p < 0.5 ? AIR[4] : AIR[2], 2);
        if (p > 0.3 && p < 0.62) {
          pset(mx - 1, my, AIR[3], 2);
          pset(mx + 1, my, AIR[3], 2);
          pset(mx, my - 1, AIR[3], 2);
          pset(mx, my + 1, AIR[3], 2);
        }
      }
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_air_purifier_cyl_16bit;
}
]);

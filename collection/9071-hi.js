window.pixelBatch("9071-hi",[
function(){
const toy_wooden_train_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_W = c32("#2c181d");
  const OUT_S = c32("#8f8ca8");
  const RED = [c32("#540e1c"), c32("#821828"), c32("#b52432"), c32("#de3d3d"), c32("#ff7a6b"), c32("#ffc0b5")];
  const BLUE = [c32("#0e2047"), c32("#183878"), c32("#2455ad"), c32("#3878d9"), c32("#6caaf5"), c32("#add6ff")];
  const YEL = [c32("#6e4107"), c32("#a3690e"), c32("#d4931a"), c32("#f2be35"), c32("#ffdc6b"), c32("#fff2ad")];
  const WOOD = [c32("#4f2f18"), c32("#784925"), c32("#a86e3b"), c32("#d49c60"), c32("#ecc792"), c32("#faebd0")];
  const METAL = [c32("#2f354a"), c32("#56607a"), c32("#8a95b3"), c32("#c4cee3"), c32("#f0f4ff"), c32("#ffffff")];
  const SMOKE = [c32("#9d99b8"), c32("#c3c1db"), c32("#e1e1f2"), c32("#f4f5ff"), c32("#ffffff")];
  const SH_D = c32("#463f5c");
  const SH_M = c32("#6b6485");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function woodTex(x, y) {
    return Math.sin(y * 0.42 + snoise(x * 0.08, y * 0.09) * 3.2) * 0.06 + (hash(x, y) - 0.5) * 0.03;
  }
  function rbox(x, y, w, h, ramp, rad) {
    const r = rad || 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const cx = i < r ? r - i : (i > w - 1 - r ? i - (w - 1 - r) : 0);
        const cy = j < r ? r - j : (j > h - 1 - r ? j - (h - 1 - r) : 0);
        if (cx > 0 && cy > 0 && cx + cy > r + 0.5) continue;
        const u = i / Math.max(1, w - 1), v = j / Math.max(1, h - 1);
        let lum = 0.68 - u * 0.14 - v * 0.34 + woodTex(x + i, y + j);
        if (j <= 1 || i <= 1) lum += 0.24;
        else if (j >= h - 2 || i >= w - 2) lum -= 0.24;
        if (j >= 4 && j <= 5 && i > 2 && i < w - 4) lum += 0.16;
        px(lay, x + i, y + j, pick(ramp, Math.max(0, Math.min(1, lum)), x + i, y + j));
      }
    }
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }
  function drawWheel(cx, cy, r, ang) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2);
        const lit = 0.50 + (-dx * 0.48 - dy * 0.55) / r * 0.38;
        let col;
        if (d > r - 2.9) {
          col = pick(WOOD, Math.max(0, Math.min(1, lit + woodTex(cx + dx, cy + dy))), Math.round(cx + dx), Math.round(cy + dy));
        } else if (d < 4.0) {
          col = pick(METAL, Math.max(0, Math.min(1, 0.40 + (-dx * 0.5 - dy * 0.6) / 4 * 0.45)), Math.round(cx + dx), Math.round(cy + dy));
        } else {
          const a = Math.atan2(dy, dx) + ang;
          const spoke = Math.cos(a * 2) > 0.72;
          col = spoke
            ? pick(YEL, Math.max(0, Math.min(1, lit + 0.16)), Math.round(cx + dx), Math.round(cy + dy))
            : pick(RED, Math.max(0, Math.min(1, lit)), Math.round(cx + dx), Math.round(cy + dy));
        }
        px(lay, cx + dx, cy + dy, col);
      }
    }
    merge(OUT_W);
  }
  function drawSmoke(cx, cy, r) {
    if (r < 2.2) return;
    lay.fill(0);
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = 0.16 + 0.80 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz);
        px(lay, cx + dx, cy + dy, pick(SMOKE, lum, Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
    merge(OUT_S);
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const chugA = Math.round(Math.sin(t * 2) * 2.2);
    const chugB = Math.round(Math.sin(t * 2 - 1.1) * 2.2);
    const spin = -t * 2;

    // Grounded Bayer-dithered contact shadow beneath wheels
    for (let y = 132; y <= 142; y++) {
      for (let x = 18; x <= 146; x++) {
        const u = (x - 82) / 63, v = (y - 137) / 4.8;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.45) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    // 1. Puffy wooden-toy steam clouds floating cleanly upward-right
    for (let k = 0; k < 3; k++) {
      const p = ((f / PERIOD) + k / 3) % 1;
      const sx = 37 + p * 56 + Math.sin(p * 8) * 3.0;
      const sy = 60 - p * 42;
      const sr = Math.sin(p * Math.PI) * 12.6;
      drawSmoke(sx, sy, sr);
    }

    // 2. Chrome spherical magnetic couplers between engine & cargo wagon
    for (const [mx, my] of [[86, 114 + chugA], [96, 114 + chugB]]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 25) {
            const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / 25));
            const lum = 0.22 + 0.78 * Math.max(0, -0.4 * dx / 5 - 0.6 * dy / 5 + 0.68 * nz);
            px(lay, mx + dx, my + dy, pick(METAL, lum, mx + dx, my + dy));
          }
        }
      }
    }
    rbox(89, 112 + chugA, 5, 4, METAL, 0);
    merge(OUT_W);

    // 3. Trailing cargo wagon carrying colorful wooden blocks & natural birch log
    const wx = 98, wy = 95 + chugB;
    rbox(wx + 5, wy - 15, 20, 17, BLUE, 2);
    rbox(wx + 27, wy - 10, 17, 12, RED, 2);
    // Natural wood log resting across cargo blocks with growth rings on end
    for (let dy = -4; dy <= 2; dy++) {
      for (let dx = 0; dx < 20; dx++) {
        const lum = 0.72 - Math.abs(dy + 1) * 0.14 + woodTex(wx + 10 + dx, wy - 17 + dy);
        px(lay, wx + 9 + dx, wy - 17 + dy, pick(WOOD, Math.max(0, Math.min(1, lum)), wx + 9 + dx, wy - 17 + dy));
      }
    }
    merge(OUT_W);
    rbox(wx, wy, 48, 17, YEL, 2);
    rbox(wx - 2, wy + 17, 52, 9, WOOD, 2);
    merge(OUT_W);

    // 4. Locomotive: flared yellow stack, rounded red boiler with brass bands, blue cab
    const lx = 19, ly = 82 + chugA;
    for (let j = 0; j < 27; j++) {
      const half = j < 7 ? 9.4 : (j < 10 ? 9.4 - (j - 7) * 1.1 : 6.1);
      for (let dx = -half; dx <= half; dx += 0.5) {
        const nx = dx / half;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const lum = 0.18 + 0.78 * Math.max(0, -0.45 * nx + 0.72 * nz) + (j < 5 ? 0.10 : 0);
        px(lay, lx + 18 + dx, ly - 24 + j, pick(YEL, Math.max(0, Math.min(1, lum)), Math.round(lx + 18 + dx), Math.round(ly - 24 + j)));
      }
    }
    merge(OUT_W);

    // Cowcatcher yellow bumper & brass glowing headlamp nose
    rbox(lx - 2, ly + 27, 12, 11, YEL, 2);
    rbox(lx - 3, ly + 7, 5, 8, METAL, 1);
    const lampOn = f % 18 < 9;
    px(lay, lx - 3, ly + 9, lampOn ? YEL[5] : METAL[5]);
    px(lay, lx - 3, ly + 10, lampOn ? YEL[4] : METAL[4]);
    px(lay, lx - 3, ly + 11, lampOn ? YEL[3] : METAL[3]);
    // Rounded cylindrical red boiler with brass rivet bands
    for (let j = 0; j < 32; j++) {
      const ny = (j / 31) * 2 - 1;
      const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let i = 0; i < 38; i++) {
        const isBand = (i >= 9 && i <= 11) || (i >= 26 && i <= 28);
        let lum = 0.14 + 0.78 * Math.max(0, -0.58 * ny + 0.72 * nz) + woodTex(lx + i, ly + j);
        if (i <= 1) lum -= 0.20;
        const ramp = isBand ? YEL : RED;
        px(lay, lx + i, ly + j, pick(ramp, Math.max(0, Math.min(1, lum)), lx + i, ly + j));
      }
    }
    merge(OUT_W);

    // Royal blue cab with recessed arched beechwood pane
    rbox(lx + 36, ly - 12, 32, 46, BLUE, 2);
    for (let j = 0; j < 19; j++) {
      for (let i = 0; i < 17; i++) {
        if ((i === 0 || i === 16) && j < 2) continue;
        if ((i === 1 || i === 15) && j === 0) continue;
        let c;
        if (i < 2 || j < 2) c = WOOD[1];
        else if (i > 14 || j > 16) c = WOOD[4];
        else if (i > 3 && i < 13 && j > 3 && j < 14) c = j < 8 ? METAL[5] : METAL[4];
        else c = WOOD[3];
        px(lay, lx + 43 + i, ly - 2 + j, c);
      }
    }
    merge(OUT_W);

    // Overhanging red cab roof & beechwood lower chassis rail
    rbox(lx + 32, ly - 19, 40, 9, RED, 2);
    merge(OUT_W);
    rbox(lx - 2, ly + 29, 70, 10, WOOD, 2);
    merge(OUT_W);

    // 5. Four spinning chunky turned-wood wheels + connecting side-rod bar
    drawWheel(lx + 15, 123 + chugA, 10.6, spin);
    drawWheel(lx + 51, 123 + chugA, 11.8, spin);
    drawWheel(wx + 12, 123 + chugB, 10.6, spin);
    drawWheel(wx + 36, 123 + chugB, 10.6, spin);

    const rx = Math.cos(spin) * 4.0, ry = Math.sin(spin) * 4.0;
    const x0 = Math.round(lx + 15 + rx), y0 = Math.round(123 + chugA + ry);
    const x1 = Math.round(lx + 51 + rx), y1 = Math.round(123 + chugA + ry);
    for (let i = 0; i <= 38; i++) {
      const mx = Math.round(x0 + (x1 - x0) * i / 38);
      const my = Math.round(y0 + (y1 - y0) * i / 38);
      px(out, mx, my - 1, METAL[5]);
      px(out, mx, my, METAL[3]);
      px(out, mx, my + 1, METAL[1]);
      px(out, mx, my + 2, OUT_W);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_wooden_train_hi;
},
function(){
const toy_spinning_top_hi = (() => {
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_W = c32("#2c181d");
  const RED = [c32("#540e1c"), c32("#871828"), c32("#bd2434"), c32("#e63e42"), c32("#ff786b"), c32("#ffc0b5")];
  const YEL = [c32("#6e4207"), c32("#a86c0e"), c32("#d99c18"), c32("#f7cc34"), c32("#ffea7a"), c32("#fff8c7")];
  const BLUE = [c32("#0c204a"), c32("#14357a"), c32("#1f54ab"), c32("#3278db"), c32("#69aef7"), c32("#bee0ff")];
  const WOOD = [c32("#4d2c15"), c32("#784824"), c32("#a86e38"), c32("#d69f60"), c32("#f0ca92"), c32("#fcebd0")];
  const TIP = [c32("#2c3145"), c32("#555f7d"), c32("#8c98b8"), c32("#cbd4e8"), c32("#f2f6ff"), c32("#ffffff")];
  const SH_D = c32("#463f5c");
  const SH_M = c32("#6b6485");
  const WHIRL = c32("#fff6c9");
  const STRIPES = [RED, YEL, BLUE];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
    if (b === lay) {
      if (x < lx0) lx0 = x;
      if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y;
      if (y > ly1) ly1 = y;
    }
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    const x0 = Math.max(3, lx0 - 1), x1 = Math.min(N - 4, lx1 + 1);
    const y0 = Math.max(3, ly0 - 1), y1 = Math.min(N - 4, ly1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * N;
      for (let x = lx0; x <= lx1; x++) {
        if (lay[row + x]) { out[row + x] = lay[row + x]; lay[row + x] = 0; }
      }
    }
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }

  function render(f) {
    out.fill(0);
    if (lx1 >= lx0) { lay.fill(0); lx0 = ly0 = N; lx1 = ly1 = 0; }
    const t = (f / PERIOD) * Math.PI * 2;
    const tilt = Math.sin(t) * 0.13;
    const swayX = Math.cos(t) * 3.4;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const spin = t * 2;

    const pivX = 82 + swayX;
    const pivY = 140;

    // Grounded Bayer-dithered contact shadow beneath pivot tip
    for (let y = 136; y <= 148; y++) {
      for (let x = 48; x <= 116; x++) {
        const u = (x - 82) / 32, v = (y - 142) / 5.5;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.42) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.45) px(out, x, y, SH_M);
      }
    }

    // Inverse-mapped integer render (zero holes, fast!) across top body bounds
    const toWorld = (lu, lv) => [pivX + lu * ca - lv * sa, pivY + lu * sa + lv * ca];
    const rx = 52.0, ry = 20.4;
    const bodyMidY = -67;
    const invRx = 1 / rx, invRy = 1 / ry;
    const twoPi = Math.PI * 2;
    const sectorScale = 6 / twoPi;

    for (let iy = 12; iy <= 146; iy++) {
      const dy = iy - pivY;
      for (let ix = 16; ix <= 148; ix++) {
        const dx = ix - pivX;
        const lu = dx * ca + dy * sa;
        const lv = -dx * sa + dy * ca;
        let col = 0;

        // 3. Turned natural beechwood spindle handle knob with crimson stripe
        if (lv >= -117 && lv <= -67 && Math.abs(lu) <= 11) {
          const p = (-lv - 67) / 50;
          let r = 7.6;
          if (p < 0.25) r = 9.4 - p * 7.6;
          else if (p < 0.75) r = 7.5 + Math.sin(((p - 0.25) / 0.5) * Math.PI) * 3.1;
          else r = 7.5 * Math.sqrt(Math.max(0, 1 - Math.pow((p - 0.75) / 0.25, 2)));
          if (Math.abs(lu) <= r) {
            const nx = lu / Math.max(0.6, r);
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
            const lum = 0.20 + 0.76 * Math.max(0, -0.48 * nx + 0.72 * nz + (p > 0.75 ? 0.16 : 0));
            col = (p > 0.64 && p < 0.73)
              ? pick(RED, Math.max(0, Math.min(1, lum)), ix, iy)
              : pick(WOOD, Math.max(0, Math.min(1, lum + Math.sin(lv * 0.9) * 0.05)), ix, iy);
          }
        }

        // 2. Rounded lacquer rim & spinning top dish with 6-fold pinwheel bands
        const vDish = lv - bodyMidY;
        if (!col && Math.abs(vDish) <= ry + 0.5 && Math.abs(lu) <= rx + 0.5) {
          const nu = lu * invRx, nv = vDish * invRy;
          const d2 = nu * nu + nv * nv;
          if (d2 <= 1) {
            const r = Math.sqrt(d2);
            const lum = 0.22 + 0.72 * Math.max(0, -0.45 * nu - 0.55 * nv + 0.65);
            if (r > 0.85) {
              col = pick(RED, Math.max(0, Math.min(1, 0.50 - nu * 0.35 - nv * 0.40)), ix, iy);
            } else if (r < 0.24) {
              col = pick(WOOD, Math.max(0, Math.min(1, lum + Math.sin(r * 45) * 0.08)), ix, iy);
            } else {
              const theta = Math.atan2(nv, nu) - spin + r * 3.1;
              const wrapped = ((theta % twoPi) + twoPi) % twoPi;
              const sector = (Math.floor(wrapped * sectorScale)) % 3;
              const ramp = STRIPES[sector];
              col = pick(ramp, Math.max(0, Math.min(1, lum)), ix, iy);
              if (Math.abs(r - 0.58) < 0.042) col = YEL[5];
              else if (Math.abs(r - 0.62) < 0.015) col = ramp[0];
            }
            if (nu < -0.14 && nv < -0.14 && r > 0.42 && r < 0.70 && ((ix + iy) & 1) === 0) col = TIP[5];
          }
        }

        // 1. Lower glossy conical lacquer belly + machined steel peg tip
        if (!col && lv >= -67 && lv <= 0) {
          const isTip = lv > -18.0;
          const half = isTip
            ? 2.2 + ((-lv) / 18.0) * 6.0
            : 8.2 + Math.pow((-lv - 18.0) / 49.0, 0.72) * (rx - 8.2);
          if (Math.abs(lu) <= half) {
            const nx = lu / Math.max(0.8, half);
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
            let lum = 0.14 + 0.78 * Math.max(0, -0.48 * nx + 0.72 * nz);
            if (isTip) {
              if (nx > -0.52 && nx < -0.25) lum += 0.20;
              col = pick(TIP, Math.max(0, Math.min(1, lum)), ix, iy);
            } else if (lv > -24.5) {
              col = pick(WOOD, Math.max(0, Math.min(1, lum + Math.sin(lv * 1.8) * 0.05)), ix, iy);
            } else {
              const bandY = Math.floor((-lv - 24.5) / 8.8);
              const colIdx = ((bandY % 3) + 3) % 3;
              const ramp = STRIPES[colIdx];
              const seam = (-lv - 24.5) % 8.8;
              if (seam < 0.9) col = ramp[0];
              else {
                if (nx > -0.54 && nx < -0.32) lum += 0.24;
                if (colIdx === 1 && Math.sin((Math.atan2(nx, nz) + spin) * 3) > 0.76) lum += 0.14;
                col = pick(ramp, Math.max(0, Math.min(1, lum)), ix, iy);
              }
            }
          }
        }

        if (col) {
          lay[iy * N + ix] = col;
          if (ix < lx0) lx0 = ix;
          if (ix > lx1) lx1 = ix;
          if (iy < ly0) ly0 = iy;
          if (iy > ly1) ly1 = iy;
        }
      }
    }
    void toWorld;
    commit(OUT_W);

    // Kinetic spinning whirl motion arcs circling waist
    const p1 = (f % 12) / 12, p2 = ((f + 6) % 12) / 12;
    for (let k = 0; k < 14; k++) {
      const a1 = -0.32 + p1 * 0.55 + k * 0.045;
      const a2 = Math.PI - 0.32 + p2 * 0.55 + k * 0.045;
      px(out, 82 + Math.cos(a1) * 63.5, 81 + Math.sin(a1) * 19, k < 7 ? WHIRL : BLUE[4]);
      px(out, 82 + Math.cos(a2) * 63.5, 86 + Math.sin(a2) * 19, k < 7 ? WHIRL : YEL[4]);
      if (k > 2 && k < 10) {
        px(out, 82 + Math.cos(a1) * 65.5, 81 + Math.sin(a1) * 19.5, WHIRL);
        px(out, 82 + Math.cos(a2) * 65.5, 86 + Math.sin(a2) * 19.5, WHIRL);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_spinning_top_hi;
},
function(){
const toy_plush_rabbit_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_R = hex("#452b3d");
  const OUT_P = hex("#592a3d");
  const OUT_B = hex("#182f59");
  const WHITE = [
    hex("#9e8ca6"), hex("#bdaec2"), hex("#d9cdd9"), hex("#ede4e8"),
    hex("#f8f3f4"), hex("#fffcfc"), hex("#ffffff")
  ];
  const PINK = [
    hex("#823250"), hex("#a84d6f"), hex("#cc6e90"), hex("#ea94b2"),
    hex("#f7b8cc"), hex("#ffdbe6"), hex("#fff0f5")
  ];
  const BLUE = [
    hex("#123163"), hex("#1b4c94"), hex("#2e74cc"), hex("#54a3f2"),
    hex("#8fd0ff"), hex("#d4f0ff")
  ];
  const NOSE = hex("#d95979");
  const BLUSH = hex("#f79eb2");
  const BLUSH_L = hex("#ffc2d0");
  const EYE = hex("#22121f");
  const PURE = hex("#ffffff");
  const SPARK = hex("#d9f2ff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
    if (b === lay) {
      if (x < lx0) lx0 = x;
      if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y;
      if (y > ly1) ly1 = y;
    }
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    const x0 = Math.max(3, lx0 - 1), x1 = Math.min(N - 4, lx1 + 1);
    const y0 = Math.max(3, ly0 - 1), y1 = Math.min(N - 4, ly1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * N;
      for (let x = lx0; x <= lx1; x++) {
        if (lay[row + x]) { out[row + x] = lay[row + x]; lay[row + x] = 0; }
      }
    }
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function furBall(cx, cy, rx, ry, ramp, tuft, plushTex) {
    const pad = Math.ceil(Math.max(rx, ry) + 4);
    const invRx = 1 / rx, invRy = 1 / ry;
    const rLen = ramp.length - 1;
    for (let dy = -pad; dy <= pad; dy++) {
      const baseV = dy * invRy;
      const baseV2 = baseV * baseV;
      if (baseV2 > 1.14) continue;
      const iy = Math.round(cy + dy);
      if (iy < 4 || iy > N - 5) continue;
      for (let dx = -pad; dx <= pad; dx++) {
        const baseU = dx * invRx;
        const rawD2 = baseU * baseU + baseV2;
        if (rawD2 > 1.14) continue;
        let u = baseU, v = baseV, d2 = rawD2;
        if (tuft && rawD2 > 0.72) {
          const ang = Math.atan2(baseV, baseU);
          const sc = 1 / (1 + Math.sin(ang * 10 + tuft) * 0.04 + Math.sin(ang * 21 + tuft * 1.4) * 0.018);
          u = baseU * sc; v = baseV * sc; d2 = u * u + v * v;
        }
        if (d2 > 1) continue;
        const ix = Math.round(cx + dx);
        if (ix < 4 || ix > N - 5) continue;
        const nz = Math.sqrt(1 - d2);
        let lum = 0.20 + 0.80 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * nz);
        if (plushTex) lum += (snoise(dx * 0.55 + tuft * 4, dy * 0.35) - 0.5) * 0.14;
        const b = ((BAYER[(iy & 3) * 4 + (ix & 3)] + 0.5) / 16 - 0.5) * 0.42;
        const idx = Math.floor(lum * rLen + b);
        lay[iy * N + ix] = ramp[idx < 0 ? 0 : idx > rLen ? rLen : idx];
        if (ix < lx0) lx0 = ix;
        if (ix > lx1) lx1 = ix;
        if (iy < ly0) ly0 = iy;
        if (iy > ly1) ly1 = iy;
      }
    }
  }
  function drawFloppyEar(ax, ay, side, swing) {
    const len = 70;
    for (let s = 0; s <= len; s += 0.5) {
      const u = s / len;
      const curve = Math.sin(u * Math.PI * 0.85) * 10.8 + u * swing * 10.2;
      const cx = ax + side * (6.2 + u * 19.6 + curve * 0.45);
      const cy = ay + u * 60.0 + Math.abs(swing) * 1.2 * u;
      const r = 6.8 + Math.sin(Math.pow(u, 0.78) * Math.PI) * 7.6;
      for (let w = -r; w <= r; w += 0.5) {
        const nw = w / r;
        const isInner = u > 0.18 && u < 0.88 && Math.abs(nw + side * 0.14) < 0.52;
        const vel = (snoise(cx * 0.4 + w * 0.2, cy * 0.3) - 0.5) * 0.10;
        let lum = 0.22 + 0.74 * Math.max(0, -nw * 0.54 + (1 - u) * 0.32 + 0.28) + vel;
        if (isInner) lum = 0.62 + 0.30 * (1 - Math.abs(nw + side * 0.14) / 0.52) + vel;
        else if (Math.abs(nw) > 0.68) lum -= 0.16;
        px(lay, cx + w, cy, pick(PINK, Math.max(0, Math.min(1, lum)), Math.round(cx + w), Math.round(cy)));
      }
    }
    commit(OUT_P);
  }

  function render(f) {
    out.fill(0);
    if (lx1 >= lx0) { lay.fill(0); lx0 = ly0 = N; lx1 = ly1 = 0; }
    const t = (f / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(t * 2) * 2.2);
    const earL = Math.sin(t * 2) * 0.95;
    const earR = Math.sin(t * 2 - 0.9) * 0.95;
    const tailWig = Math.sin(t * 4) * 2.6;
    const blink = f >= 31 && f <= 33;

    // 1. Fluffy round snowy-white cotton tail wagging cheerfully
    furBall(118 + tailWig, 118 + bob, 15.0, 14.5, WHITE, 1.5, true);
    commit(OUT_R);

    // 2. Right floppy velvet-pink ear behind head
    drawFloppyEar(101, 38 + bob, 1, earR);

    // 3. Plump sitting body & soft chest tuft
    furBall(79, 111 + bob, 31.2, 28.4, WHITE, 0.7, true);
    furBall(75, 108 + bob, 17.4, 14.5, [WHITE[2], WHITE[4], WHITE[5], WHITE[6]], 0, true);
    commit(OUT_R);

    // 4. Stubby little sitting paws with pink velvet pads
    furBall(58, 132 + bob, 12.6, 10.6, WHITE, 0.2, true);
    furBall(55.5, 134 + bob, 6.2, 4.4, PINK, 0, false);
    commit(OUT_R);
    furBall(96, 132 + bob, 14.0, 11.2, WHITE, 0.5, true);
    furBall(94.5, 134 + bob, 6.8, 4.8, PINK, 0, false);
    commit(OUT_R);

    // Cute tucked front arm paws
    furBall(58, 103 + bob, 8.6, 12.6, WHITE, 0, true);
    commit(OUT_R);
    furBall(94, 103 + bob, 8.6, 12.6, WHITE, 0, true);
    commit(OUT_R);

    // 5. Rounded fluffy head
    furBall(75, 63 + bob, 33.2, 29.4, WHITE, 2.1, true);

    // Soft Bayer-dithered rosy cheeks
    for (const bx of [53, 94]) {
      const by = 70 + bob;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = (dx * dx) / 36 + (dy * dy) / 16;
          if (d2 > 1) continue;
          const thr = (BAYER[((by + dy) & 3) * 4 + ((bx + dx) & 3)] + 0.5) / 16;
          if (d2 < 0.45) px(lay, bx + dx, by + dy, BLUSH);
          else if (thr < (1 - d2) * 1.45) px(lay, bx + dx, by + dy, BLUSH_L);
        }
      }
    }

    // Glossy dark button eyes with twin specular glints
    for (const ex of [60, 87]) {
      const ey = 60 + bob;
      if (blink) {
        for (let k = -4; k <= 4; k++) {
          const oy = Math.round(Math.cos((k / 4) * Math.PI * 0.5) * 2.5);
          px(lay, ex + k, ey + oy + 2, EYE);
          px(lay, ex + k, ey + oy + 3, EYE);
        }
      } else {
        for (let dy = -4; dy <= 5; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx / 3.8, dy / 4.8);
            if (d > 1) continue;
            px(lay, ex + dx, ey + dy, EYE);
          }
        }
        px(lay, ex - 1.5, ey - 1.8, PURE);
        px(lay, ex - 0.5, ey - 1.8, PURE);
        px(lay, ex - 1.5, ey - 0.8, PURE);
        px(lay, ex + 1.6, ey + 2.2, PINK[5]);
      }
    }

    // Tiny pink stitched triangle nose & bunny mouth
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = -3 + dy * 0.6; dx <= 3 - dy * 0.6; dx += 0.6) {
        px(lay, 74 + dx, 67 + bob + dy, dy === 0 && dx < 0 ? PINK[6] : NOSE);
      }
    }
    const mouth = [
      [74, 71], [74, 72], [73, 73], [71, 74], [69, 73], [68, 71],
      [75, 73], [77, 74], [79, 73], [80, 71]
    ];
    for (const [mx, my] of mouth) {
      px(lay, mx, my + bob, EYE);
      px(lay, mx, my + bob + 1, EYE);
    }
    commit(OUT_R);

    // 6. Front floppy pale-pink ear draped along left cheek
    drawFloppyEar(51, 38 + bob, -1, earL);

    // 7. Tidy sky-blue satin collar ribbon bow
    const rx = 75, ry = 89 + bob;
    for (const side of [-1, 1]) {
      for (let h = 0; h < 10; h++) {
        const tx = rx + side * (4 + h * 0.45);
        for (let w = -1; w <= 1; w++) {
          px(lay, tx + w, ry + 5 + h, side < 0 ? BLUE[3] : BLUE[2]);
        }
      }
    }
    furBall(rx - 8.6, ry, 7.6, 5.5, BLUE, 0, false);
    furBall(rx + 8.6, ry, 7.6, 5.5, BLUE, 0, false);
    for (let k = -3; k <= 3; k++) {
      px(lay, rx - 6 + k, ry, BLUE[0]);
      px(lay, rx + 6 - k, ry, BLUE[0]);
    }
    furBall(rx, ry, 4.6, 4.8, BLUE, 0, false);
    px(lay, rx - 1, ry - 1, BLUE[5]);
    commit(OUT_B);

    // Tiny soft sparkle beside ribbon bow
    if (f >= 10 && f <= 22) {
      const r = [0, 1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1, 0][f - 10];
      const sx = 26, sy = 52 + bob;
      px(out, sx, sy, PURE);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? SPARK : PURE;
        px(out, sx - k, sy, c); px(out, sx + k, sy, c);
        px(out, sx, sy - k, c); px(out, sx, sy + k, c);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_plush_rabbit_hi;
},
function(){
const toy_toy_robot_hi = (() => {
  const N = 164;
  const PERIOD = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function to32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_M = to32("#131a30");
  const BLUE = [
    to32("#0c1c3d"), to32("#142f66"), to32("#1e4994"), to32("#2e6bc2"),
    to32("#4d94e6"), to32("#87c4fc"), to32("#cdeaff")
  ];
  const STEEL = [
    to32("#2c3247"), to32("#4c5570"), to32("#7883a1"), to32("#acb7d1"),
    to32("#dce3f2"), to32("#ffffff")
  ];
  const RED = [to32("#5c0f1e"), to32("#94192a"), to32("#cc2936"), to32("#f55154"), to32("#ff9c94")];
  const YEL = [to32("#784b0a"), to32("#bd7f10"), to32("#f2bc24"), to32("#ffe45c"), to32("#fffad1")];
  const BRASS = [to32("#54350c"), to32("#8f5d15"), to32("#c99028"), to32("#f0c44d"), to32("#ffed9c")];
  const GREEN_ON = to32("#36e381");
  const CREAM = to32("#f5efe0");
  const SH_D = to32("#463f5c");
  const SH_M = to32("#6b6485");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }
  function tinBox(x, y, w, h, ramp, rad) {
    const r = rad || 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const cx = i < r ? r - i : (i > w - 1 - r ? i - (w - 1 - r) : 0);
        const cy = j < r ? r - j : (j > h - 1 - r ? j - (h - 1 - r) : 0);
        if (cx > 0 && cy > 0 && cx + cy > r + 0.5) continue;
        const u = i / Math.max(1, w - 1), v = j / Math.max(1, h - 1);
        let lum = 0.62 - u * 0.22 - v * 0.30;
        // Crisp stamped sheet-metal diagonal glossy sheen ribbon
        const diag = u * 0.65 + v * 0.35;
        if (diag > 0.22 && diag < 0.34 && i > 2 && j > 2 && i < w - 3 && j < h - 3) lum += 0.24;
        if (diag > 0.44 && diag < 0.49 && i > 2 && j > 2 && i < w - 3 && j < h - 3) lum += 0.14;
        // Subtle brushed metal horizontal micro-streak
        if ((j % 4 === 1) && i > 3 && i < w - 4) lum += 0.03;
        if (i <= 2 || j <= 2) lum += 0.28;
        else if (i >= w - 3 || j >= h - 3) lum -= 0.26;
        px(lay, x + i, y + j, pick(ramp, Math.max(0, Math.min(1, lum)), x + i, y + j));
      }
    }
  }
  function sphere(cx, cy, r, ramp) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = 0.16 + 0.84 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz);
        px(lay, cx + dx, cy + dy, pick(ramp, lum, Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
  }
  function drawArm(sx, sy, swing, side) {
    const dx = side * 9.0, dy = swing * 10.0 + 20.0;
    const endX = sx + dx * 0.9, endY = sy + dy;
    const steps = 38;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = sx + (endX - sx) * t, cy = sy + (endY - sy) * t;
      const isRidge = (i % 6 < 3);
      const half = isRidge ? 6.2 : 4.6;
      for (let k = -half; k <= half; k += 0.5) {
        const nk = k / half;
        const nz = Math.sqrt(Math.max(0, 1 - nk * nk));
        const lum = (isRidge ? 0.26 : 0.12) + 0.72 * Math.max(0, -0.48 * nk + 0.70 * nz);
        px(lay, cx + k, cy, pick(STEEL, Math.max(0, Math.min(1, lum)), Math.round(cx + k), Math.round(cy)));
      }
    }
    sphere(sx, sy, 6.6, RED);
    // Steel C-clamp claw pincer hand
    const hx = Math.round(endX), hy = Math.round(endY + 7);
    for (let dy2 = -6; dy2 <= 8; dy2++) {
      for (let dx2 = -6; dx2 <= 6; dx2++) {
        if (dy2 > 0 && Math.abs(dx2) < 2.6) continue;
        const d = Math.hypot(dx2, dy2);
        if (d > 6.8) continue;
        const lum = 0.45 + (-dx2 * 0.45 - dy2 * 0.4) / 7 * 0.45;
        px(lay, hx + dx2, hy + dy2, pick(STEEL, Math.max(0, Math.min(1, lum)), hx + dx2, hy + dy2));
      }
    }
    merge(OUT_M);
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const stride = Math.sin(t * 2);
    const bob = Math.round(Math.abs(stride) * -4.2);
    const glow = 0.5 + 0.5 * Math.sin(t * 4);
    const stepL = Math.max(0, stride) * 8.4;
    const stepR = Math.max(0, -stride) * 8.4;

    // Grounded contact shadow
    for (let y = 140; y <= 149; y++) {
      for (let x = 44; x <= 118; x++) {
        const u = (x - 81) / 36, v = (y - 144.5) / 4.2;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.45) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    // 1. Turning brass wind-up key on torso right-back
    const keyR = Math.abs(Math.cos(t * 2)) * 8.6 + 2.8;
    for (let dx = 0; dx < 12; dx++) {
      for (let dy = -2; dy <= 2; dy++) px(lay, 111 + dx, 98 + bob + dy, dy < 0 ? BRASS[4] : (dy > 0 ? BRASS[1] : BRASS[2]));
    }
    for (let dy = -Math.ceil(keyR); dy <= Math.ceil(keyR); dy++) {
      const lum = 0.55 - dy / (keyR + 1) * 0.35;
      px(lay, 123, 98 + bob + dy, pick(BRASS, lum, 123, 98 + bob + dy));
      px(lay, 124, 98 + bob + dy, pick(BRASS, lum - 0.1, 124, 98 + bob + dy));
      px(lay, 125, 98 + bob + dy, pick(BRASS, lum - 0.15, 125, 98 + bob + dy));
      if (Math.abs(dy) > keyR - 3.2) {
        px(lay, 126, 98 + bob + dy, BRASS[3]);
        px(lay, 127, 98 + bob + dy, BRASS[2]);
      }
    }
    merge(OUT_M);

    // 2. Chunky marching ribbed steel legs & boxy blue/red tin boots
    for (const [lx, lift] of [[57, stepL], [84, stepR]]) {
      const ly = Math.round(115 + bob - lift);
      for (let j = 0; j < 18; j++) {
        const ridge = (j % 4 < 2);
        for (let i = 0; i < 15; i++) {
          const nu = (i / 14) * 2 - 1;
          const lum = (ridge ? 0.30 : 0.12) + 0.65 * Math.max(0, -0.45 * nu + 0.72 * Math.sqrt(Math.max(0, 1 - nu * nu)));
          px(lay, lx + i, ly + j, pick(STEEL, Math.max(0, Math.min(1, lum)), lx + i, ly + j));
        }
      }
      merge(OUT_M);
      tinBox(lx - 4, ly + 12, 24, 15, BLUE, 3);
      for (let i = 0; i < 20; i++) {
        for (let j = 0; j < 4; j++) px(lay, lx - 2 + i, ly + 19 + j, i < 7 ? RED[3] : (j > 2 ? RED[0] : RED[2]));
      }
      merge(OUT_M);
    }

    // 3. Back-swinging arm behind body
    const armL = stride, armR = -stride;
    if (armL < 0) drawArm(45, 81 + bob, armL, -1);
    else drawArm(114, 81 + bob, armR, 1);

    // 4. Stamped lithographed tin-plate torso with corner rivets & circular brass gauge
    tinBox(48, 74 + bob, 63, 49, BLUE, 5);
    for (const [rx, ry] of [[53, 79], [105, 79], [53, 117], [105, 117]]) {
      sphere(rx, ry + bob, 2.2, STEEL);
    }
    const mx = 79.5, my = 96 + bob;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 15.0) continue;
        if (d > 11.2) {
          const lum = 0.45 + (-dx * 0.45 - dy * 0.55) / 15 * 0.45;
          px(lay, mx + dx, my + dy, pick(BRASS, Math.max(0, Math.min(1, lum)), Math.round(mx + dx), Math.round(my + dy)));
        } else {
          px(lay, mx + dx, my + dy, dy < -4 ? STEEL[4] : CREAM);
        }
      }
    }
    // Gauge ticks & red swinging needle
    for (const a of [-2.4, -2.0, -1.57, -1.14, -0.74]) {
      px(lay, mx + Math.cos(a) * 8.2, my + 1 + Math.sin(a) * 8.2, a > -1.0 ? RED[2] : STEEL[1]);
      px(lay, mx + Math.cos(a) * 9.5, my + 1 + Math.sin(a) * 9.5, a > -1.0 ? RED[2] : STEEL[1]);
    }
    const na = -Math.PI * 0.5 + Math.sin(t * 2) * 0.85;
    for (let s = 0; s <= 9; s++) {
      px(lay, mx + Math.cos(na) * s, my + 2 + Math.sin(na) * s, RED[2]);
    }
    sphere(mx, my + 2, 2.2, STEEL);
    // Twin retro indicator lamps flanking gauge
    for (const [bx, by, c] of [
      [57, 94, glow > 0.5 ? GREEN_ON : STEEL[1]],
      [57, 102, RED[3]],
      [101, 94, YEL[3]],
      [101, 102, glow <= 0.5 ? GREEN_ON : STEEL[1]]
    ]) {
      sphere(bx, by + bob, 2.6, [STEEL[0], c, c === STEEL[1] ? STEEL[3] : CREAM]);
    }
    merge(OUT_M);

    // Steel ribbed neck collar
    tinBox(67, 67 + bob, 25, 9, STEEL, 1);
    merge(OUT_M);

    // 5. Red domed ear bolts & glowing pulsing antenna mast
    sphere(46, 51 + bob, 6.8, RED);
    sphere(113, 51 + bob, 6.8, RED);
    merge(OUT_M);

    for (let j = 0; j < 18; j++) {
      px(lay, 77, 21 + bob + j, STEEL[4]);
      px(lay, 78, 21 + bob + j, STEEL[5]);
      px(lay, 79, 21 + bob + j, STEEL[3]);
      px(lay, 80, 21 + bob + j, STEEL[1]);
    }
    sphere(78.5, 19 + bob, 7.8, glow > 0.65 ? [RED[2], RED[3], YEL[3], YEL[4]] : RED);
    merge(OUT_M);

    // 6. Square tin-plate head with glowing yellow lens eyes & slotted grille mouth
    tinBox(48, 33 + bob, 63, 36, BLUE, 5);
    for (const ex of [64, 94]) {
      const ey = 48 + bob;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 8.4) continue;
          if (d > 6.2) px(lay, ex + dx, ey + dy, dx + dy < 0 ? STEEL[4] : STEEL[0]);
          else if (d < 2.8 && dx <= 0 && dy <= 0) px(lay, ex + dx, ey + dy, YEL[4]);
          else px(lay, ex + dx, ey + dy, glow > 0.5 ? (d < 4.5 ? YEL[3] : YEL[2]) : YEL[1]);
        }
      }
    }
    for (let i = 0; i < 29; i++) {
      const isSlot = (i % 4 < 2);
      for (let j = 0; j < 5; j++) {
        px(lay, 65 + i, 59 + bob + j, isSlot ? (j === 0 ? STEEL[0] : OUT_M) : (j < 2 ? STEEL[5] : STEEL[3]));
      }
    }
    merge(OUT_M);

    // 7. Forward-swinging arm in front
    if (armL >= 0) drawArm(45, 81 + bob, armL, -1);
    else drawArm(114, 81 + bob, armR, 1);

    // Crisp beacon flash rays when antenna glows brightest
    if (glow > 0.76) {
      const sy = 19 + bob;
      for (let k = 0; k < 5; k++) {
        px(out, 64 - k, sy, k < 2 ? YEL[4] : YEL[3]);
        px(out, 93 + k, sy, k < 2 ? YEL[4] : YEL[3]);
        px(out, 79, sy - 10 - k, k < 2 ? YEL[4] : RED[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_toy_robot_hi;
},
function(){
const toy_kaleidoscope_tube_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_B = c32("#131a33");
  const BLUE = [
    c32("#091536"), c32("#10265c"), c32("#1a3e8a"), c32("#2a5cb8"),
    c32("#4480de"), c32("#78b2fa"), c32("#b5dbff")
  ];
  const GOLD = [
    c32("#4d2c09"), c32("#7a4a10"), c32("#b07418"), c32("#e0a62e"),
    c32("#f7cc54"), c32("#fff09c"), c32("#fffbe0")
  ];
  const WHITE = c32("#ffffff");
  const GLASS = [
    c32("#191430"),
    c32("#f24464"),
    c32("#ffcf38"),
    c32("#38d97c"),
    c32("#40a4ff"),
    c32("#b868ff")
  ];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
    if (b === lay) {
      if (x < lx0) lx0 = x;
      if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y;
      if (y > ly1) ly1 = y;
    }
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    if (lx1 < lx0) return;
    const x0 = Math.max(3, lx0 - 1), x1 = Math.min(N - 4, lx1 + 1);
    const y0 = Math.max(3, ly0 - 1), y1 = Math.min(N - 4, ly1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * N;
      for (let x = lx0; x <= lx1; x++) {
        if (lay[row + x]) { out[row + x] = lay[row + x]; lay[row + x] = 0; }
      }
    }
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }

  function render(f) {
    out.fill(0);
    if (lx1 >= lx0) { lay.fill(0); lx0 = ly0 = N; lx1 = ly1 = 0; }
    const t = (f / PERIOD) * Math.PI * 2;
    const roll = t;

    const ang = -Math.PI * 0.24;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const cx0 = 79, cy0 = 84;
    const halfLen = 52.0;

    // 1. Cylindrical blue star-foil paper barrel with brass ferrule trim collars
    for (let s = -halfLen; s <= halfLen; s += 0.62) {
      const u = (s + halfLen) / (halfLen * 2);
      const r = 20.2 + u * 9.2;
      const isCollar = u < 0.14 || u > 0.87;
      const isBead = (u > 0.14 && u < 0.185) || (u > 0.82 && u < 0.87);
      const isGroove = Math.abs(u - 0.14) < 0.01 || Math.abs(u - 0.87) < 0.01;
      for (let w = -r; w <= r; w += 0.62) {
        const nw = w / r;
        const nz = Math.sqrt(Math.max(0, 1 - nw * nw));
        let lum = 0.16 + 0.80 * Math.max(0, -0.56 * nw + 0.70 * nz + 0.07 * u);
        const ix = Math.round(cx0 + ux * s + vx * w);
        const iy = Math.round(cy0 + uy * s + vy * w);
        let col;
        if (isGroove) {
          col = GOLD[0];
        } else if (isCollar || isBead) {
          if (Math.abs(nw + 0.42) < 0.14) lum += 0.22;
          col = pick(GOLD, Math.max(0, Math.min(1, lum + (isBead ? 0.08 : 0))), ix, iy);
        } else {
          // Matte royal-blue embossed paper grain + rotating gold foil stars
          const paper = (hash(ix, iy) - 0.5) * 0.06;
          const phi = Math.atan2(nw, nz) + roll;
          const wrapV = ((phi / (Math.PI * 2)) * 3.0 + 30) % 1;
          const wrapU = ((u - 0.19) * 3.6 + 10) % 1;
          const du = wrapU - 0.5, dv = wrapV - 0.5;
          const star = Math.abs(du) + Math.abs(dv) < 0.17 ||
            (Math.abs(du) < 0.06 && Math.abs(dv) < 0.30) ||
            (Math.abs(dv) < 0.06 && Math.abs(du) < 0.30);
          const dot = Math.hypot((wrapU + 0.5) % 1 - 0.5, (wrapV + 0.5) % 1 - 0.5) < 0.065;
          if (star || dot) {
            col = pick(GOLD, Math.max(0, Math.min(1, lum + 0.18)), ix, iy);
          } else {
            col = pick(BLUE, Math.max(0, Math.min(1, lum + paper)), ix, iy);
          }
        }
        px(lay, ix, iy, col);
      }
    }

    // 2. Machined brass eyepiece aperture at bottom-left
    const ex = cx0 - ux * halfLen, ey = cy0 - uy * halfLen;
    for (let v = -20.8; v <= 20.8; v += 0.60) {
      for (let u = -10.0; u <= 10.0; u += 0.60) {
        const d2 = (u / 10.0) ** 2 + (v / 20.8) ** 2;
        if (d2 > 1) continue;
        const ix = Math.round(ex + ux * u + vx * v), iy = Math.round(ey + uy * u + vy * v);
        if (d2 < 0.45) px(lay, ix, iy, GLASS[0]);
        else px(lay, ix, iy, pick(GOLD, Math.max(0, Math.min(1, 0.52 - v / 34)), ix, iy));
      }
    }
    merge(OUT_B);

    // 3. Open circular upper-right jewel chamber with 6-fold rotating kaleidoscope mandala
    const ax = cx0 + ux * (halfLen + 1.2), ay = cy0 + uy * (halfLen + 1.2);
    const rx = 20.4, ry = 29.4;
    for (let v = -ry - 0.5; v <= ry + 0.5; v += 0.58) {
      const nv = v / ry;
      for (let u = -rx - 0.5; u <= rx + 0.5; u += 0.58) {
        const nu = u / rx;
        const d2 = nu * nu + nv * nv;
        if (d2 > 1) continue;
        const r = Math.sqrt(d2);
        const ix = Math.round(ax + ux * u + vx * v), iy = Math.round(ay + uy * u + vy * v);
        let col;
        if (r > 0.80) {
          const bLum = Math.max(0, Math.min(1, 0.58 - nv * 0.42 - nu * 0.20 + (r > 0.92 ? -0.18 : 0.14)));
          col = pick(GOLD, bLum, ix, iy);
        } else {
          const theta = Math.atan2(nv, nu) - roll;
          const wedge = ((theta / (Math.PI / 3)) + 12) % 1;
          const sym = Math.abs(wedge - 0.5) * 2;
          const pulse = 0.5 + 0.5 * Math.sin(t * 2 + r * 4);
          if (r < 0.14) {
            col = WHITE;
          } else if (r < 0.41 + pulse * 0.08) {
            col = sym < 0.44 ? GLASS[2] : (sym < 0.78 ? GLASS[1] : GLASS[5]);
          } else if (r < 0.64) {
            col = sym < 0.36 ? GLASS[4] : (sym < 0.72 ? GLASS[3] : GLASS[2]);
          } else {
            col = sym < 0.5 ? GLASS[5] : GLASS[1];
          }
          // Crisp dark triangular crystal facet dividers + white shard gleam
          if (Math.abs(sym - 0.5) < 0.036 || Math.abs(r - 0.43) < 0.025 || Math.abs(r - 0.64) < 0.02) {
            col = GLASS[0];
          } else if (Math.abs(sym - 0.22) < 0.05 && r > 0.25 && r < 0.58) {
            if (((ix + iy) & 1) === 0) col = WHITE;
          }
        }
        px(lay, ix, iy, col);
      }
    }
    merge(OUT_B);

    // 4. Twinkling prism light shards drifting gracefully out of open chamber
    const specks = [
      [138, 30, GLASS[1], 0],
      [146, 51, GLASS[2], 9],
      [131, 20, GLASS[4], 18],
      [149, 71, GLASS[3], 27]
    ];
    for (const [sx, sy, col, phase] of specks) {
      const m = (f + phase) % PERIOD;
      const dx = Math.round(Math.cos(t + phase) * 2.8);
      const dy = Math.round(Math.sin(t + phase) * 2.8);
      if (m < 14) {
        const rad = m < 7 ? 4 : 3;
        px(out, sx + dx, sy + dy, WHITE);
        for (let k = 1; k <= rad; k++) {
          const c = k >= rad - 1 ? col : WHITE;
          px(out, sx + dx - k, sy + dy, c);
          px(out, sx + dx + k, sy + dy, c);
          px(out, sx + dx, sy + dy - k, c);
          px(out, sx + dx, sy + dy + k, c);
        }
      } else if (m < 22) {
        px(out, sx + dx, sy + dy, col);
        px(out, sx + dx + 1, sy + dy, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_kaleidoscope_tube_hi;
},
function(){
const play_dice_pair_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_D = c32("#2a243d");
  const TOP = [c32("#ced4eb"), c32("#e4e8f5"), c32("#f2f5fc"), c32("#fafbff"), c32("#ffffff")];
  const LEFT = [c32("#9da5c4"), c32("#b8c0db"), c32("#d0d6eb"), c32("#e4e8f7"), c32("#f2f5fc")];
  const RIGHT = [c32("#6c7394"), c32("#848cad"), c32("#9ea6c4"), c32("#b8c0db"), c32("#ccd3eb")];
  const RED = [c32("#780f22"), c32("#b0182b"), c32("#e02b3b"), c32("#ff666b"), c32("#ffc2be")];
  const BLK = [c32("#120d1c"), c32("#241d33"), c32("#3c344f"), c32("#61587a")];
  const SH_D = c32("#463f5c");
  const SH_M = c32("#6b6485");
  const SPARK = c32("#fff3b0");
  const WHITE = c32("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const PIPS = {
    1: [[0, 0]],
    2: [[-0.50, -0.50], [0.50, 0.50]],
    3: [[-0.52, -0.52], [0, 0], [0.52, 0.52]],
    4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
    5: [[-0.50, -0.50], [0.50, -0.50], [0, 0], [-0.50, 0.50], [0.50, 0.50]],
    6: [[-0.48, -0.55], [0.48, -0.55], [-0.48, 0], [0.48, 0], [-0.48, 0.55], [0.48, 0.55]]
  };

  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  // Exact integer inverse-affine parallelogram face renderer (hole-free, rounded bevels, recessed pips)
  function drawFace(p00, p10, p01, ramp, faceNum, sheenPos) {
    const ux = p10[0] - p00[0], uy = p10[1] - p00[1];
    const vx = p01[0] - p00[0], vy = p01[1] - p00[1];
    const det = ux * vy - vx * uy;
    if (Math.abs(det) < 1e-4) return;
    const p11x = p00[0] + ux + vx, p11y = p00[1] + uy + vy;
    const minx = Math.max(4, Math.floor(Math.min(p00[0], p10[0], p01[0], p11x)));
    const maxx = Math.min(N - 5, Math.ceil(Math.max(p00[0], p10[0], p01[0], p11x)));
    const miny = Math.max(4, Math.floor(Math.min(p00[1], p10[1], p01[1], p11y)));
    const maxy = Math.min(N - 5, Math.ceil(Math.max(p00[1], p10[1], p01[1], p11y)));
    const pts = PIPS[faceNum] || [];
    const pipR = faceNum === 1 ? 0.305 : 0.165;

    for (let y = miny; y <= maxy; y++) {
      const dy = y - p00[1];
      for (let x = minx; x <= maxx; x++) {
        const dx = x - p00[0];
        const u = (dx * vy - vx * dy) / det;
        const v = (ux * dy - dx * uy) / det;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        // Soft rounded molded die corners
        const cu = Math.max(0, Math.abs(u - 0.5) - 0.36);
        const cv = Math.max(0, Math.abs(v - 0.5) - 0.36);
        if (cu * cu + cv * cv > 0.022) continue;

        let lum = 0.62 - u * 0.18 - v * 0.18;
        if (u < 0.09 || v < 0.09) lum += 0.24;
        else if (u > 0.91 || v > 0.91) lum -= 0.28;
        if (Math.abs((u + v) - sheenPos) < 0.13) lum += 0.28;
        let col = pick(ramp, Math.max(0, Math.min(1, lum)), x, y);

        // Concave recessed glossy pip dimple
        for (const [pu, pv] of pts) {
          const du = (u * 2 - 1) - pu;
          const dv = (v * 2 - 1) - pv;
          const d = Math.hypot(du, dv);
          if (d < pipR) {
            if (faceNum === 1) {
              const pLum = 0.25 + (du + dv < 0.08 ? 0.30 : -0.15) + (d < pipR * 0.42 && du < 0 && dv < 0 ? 0.45 : 0);
              col = pick(RED, Math.max(0, Math.min(1, pLum)), x, y);
            } else {
              const pLum = (d > pipR * 0.78 && du + dv < 0) ? 0.05 : ((du + dv > 0.08) ? 0.85 : 0.28);
              col = pick(BLK, pLum, x, y);
            }
            break;
          } else if (d < pipR + 0.04 && (du + dv) > 0.06) {
            col = ramp[ramp.length - 1];
          }
        }
        lay[y * N + x] = col;
      }
    }
  }

  function drawDie(cx, cy, s, rot, topN, leftN, rightN, sheenPos) {
    lay.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    const rx = s * 0.94, ry = s * 0.52, h = s * 0.98;
    const T = tr(0, -ry * 1.9);
    const R = tr(rx, -ry * 0.9);
    const C = tr(0, ry * 0.1);
    const L = tr(-rx, -ry * 0.9);
    const LB = tr(-rx, -ry * 0.9 + h);
    const CB = tr(0, ry * 0.1 + h);

    drawFace(L, C, LB, LEFT, leftN, sheenPos);
    drawFace(C, R, CB, RIGHT, rightN, sheenPos - 0.3);
    drawFace(T, R, L, TOP, topN, sheenPos + 0.1);
    // Crisp molded center highlight ridge
    px(lay, C[0], C[1], TOP[4]);
    px(lay, C[0] - 1, C[1], TOP[4]);
    px(lay, C[0], C[1] - 1, TOP[4]);
    merge(OUT_D);
  }

  function render(f) {
    out.fill(0);
    let liftA = 0, rotA = -0.10, setA = [1, 2, 3];
    let liftB = 0, rotB = 0.14, setB = [6, 2, 4];
    let sheen = -1;

    if (f < 14) {
      sheen = f / 9.5;
    } else if (f < 24) {
      const p = (f - 14) / 10;
      liftA = Math.sin(p * Math.PI) * 34;
      liftB = Math.sin(Math.min(1, p * 1.1) * Math.PI) * 29;
      rotA = -0.10 + p * Math.PI * 0.5;
      rotB = 0.14 - p * Math.PI * 0.45;
      if (p < 0.33) { setA = [2, 3, 6]; setB = [4, 5, 1]; }
      else if (p < 0.66) { setA = [3, 1, 5]; setB = [2, 4, 6]; }
      else { setA = [5, 1, 3]; setB = [1, 3, 2]; }
    } else if (f < 38) {
      setA = [5, 1, 3];
      setB = [1, 3, 2];
      sheen = (f - 24) / 9.5;
    } else {
      const p = (f - 38) / 10;
      liftA = Math.sin(p * Math.PI) * 31;
      liftB = Math.sin(p * Math.PI) * 36;
      rotA = -0.10 - (1 - p) * Math.PI * 0.45;
      rotB = 0.14 + (1 - p) * Math.PI * 0.5;
      if (p < 0.33) { setA = [4, 2, 1]; setB = [3, 6, 5]; }
      else if (p < 0.66) { setA = [6, 4, 2]; setB = [5, 1, 4]; }
      else { setA = [1, 2, 3]; setB = [6, 2, 4]; }
    }

    const shadow = (cx, cy, r) => {
      const rr = Math.max(9, Math.round(r));
      for (let y = cy - 7; y <= cy + 7; y++) {
        for (let x = cx - rr; x <= cx + rr; x++) {
          const u = (x - cx) / rr, v = (y - cy) / 7;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          if (d2 < 0.42) px(out, x, y, SH_D);
          else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
        }
      }
    };
    shadow(109, 117, 30.0 - liftB * 0.42);
    shadow(54, 131, 31.5 - liftA * 0.42);

    drawDie(110, 87 - liftB, 30.4, rotB, setB[0], setB[1], setB[2], sheen);
    drawDie(54, 104 - liftA, 31.4, rotA, setA[0], setA[1], setA[2], sheen - 0.15);

    const drawStar = (cx, cy, r) => {
      px(out, cx, cy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? SPARK : WHITE;
        px(out, cx - k, cy, c); px(out, cx + k, cy, c);
        px(out, cx, cy - k, c); px(out, cx, cy + k, c);
      }
    };
    if (f >= 4 && f <= 9) drawStar(26, 68, [1, 3, 5, 5, 3, 1][f - 4]);
    else if (f >= 28 && f <= 33) drawStar(132, 54, [1, 3, 5, 5, 3, 1][f - 28]);

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_dice_pair_hi;
},
function(){
const play_dice_cup_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_L = hex("#261214");
  const OUT_D = hex("#2b243d");
  const LEATH = [
    hex("#2b110d"), hex("#471d14"), hex("#6b301c"), hex("#944827"),
    hex("#ba6639"), hex("#db8c56"), hex("#f0b57c")
  ];
  const FELT = [hex("#0a2116"), hex("#123b28"), hex("#1c593c"), hex("#2b7d54")];
  const BRASS = [hex("#4d2c09"), hex("#825213"), hex("#bd8320"), hex("#ebbb3d"), hex("#fff09c")];
  const STITCH = hex("#f5cca0");
  const D_TOP = [hex("#d8def0"), hex("#f0f3fc"), hex("#ffffff")];
  const D_L = [hex("#a8b0cc"), hex("#c7cfe3"), hex("#e1e6f5")];
  const D_R = [hex("#78809e"), hex("#959eba"), hex("#b5bdd6")];
  const RED_P = hex("#de2838");
  const BLK_P = hex("#1d1626");
  const SH_D = hex("#463f5c");
  const SH_M = hex("#6b6485");
  const PUFF = hex("#ebe8f7");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const PIPS = {
    1: [[0, 0]],
    2: [[-0.5, -0.5], [0.5, 0.5]],
    3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
    4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
    5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]]
  };

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function drawFace(p00, p10, p01, ramp, num) {
    const ux = p10[0] - p00[0], uy = p10[1] - p00[1];
    const vx = p01[0] - p00[0], vy = p01[1] - p00[1];
    const det = ux * vy - vx * uy;
    if (Math.abs(det) < 1e-4) return;
    const p11x = p00[0] + ux + vx, p11y = p00[1] + uy + vy;
    const minx = Math.max(4, Math.floor(Math.min(p00[0], p10[0], p01[0], p11x)));
    const maxx = Math.min(N - 5, Math.ceil(Math.max(p00[0], p10[0], p01[0], p11x)));
    const miny = Math.max(4, Math.floor(Math.min(p00[1], p10[1], p01[1], p11y)));
    const maxy = Math.min(N - 5, Math.ceil(Math.max(p00[1], p10[1], p01[1], p11y)));
    const pts = PIPS[num] || [];
    const pr = num === 1 ? 0.32 : 0.19;
    for (let y = miny; y <= maxy; y++) {
      const dy = y - p00[1];
      for (let x = minx; x <= maxx; x++) {
        const dx = x - p00[0];
        const u = (dx * vy - vx * dy) / det;
        const v = (ux * dy - dx * uy) / det;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const cu = Math.max(0, Math.abs(u - 0.5) - 0.35);
        const cv = Math.max(0, Math.abs(v - 0.5) - 0.35);
        if (cu * cu + cv * cv > 0.025) continue;
        let col = (u < 0.1 || v < 0.1) ? ramp[2] : (u > 0.9 || v > 0.9 ? ramp[0] : ramp[1]);
        for (const [pu, pv] of pts) {
          if (Math.hypot((u * 2 - 1) - pu, (v * 2 - 1) - pv) < pr) {
            col = num === 1 ? RED_P : BLK_P;
            break;
          }
        }
        lay[y * N + x] = col;
      }
    }
  }

  function drawMiniDie(cx, cy, s, rot, nTop, nL, nR) {
    lay.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    const rx = s * 0.92, ry = s * 0.50, h = s * 0.98;
    const T = tr(0, -ry * 1.9), R = tr(rx, -ry * 0.9), C = tr(0, ry * 0.1), L = tr(-rx, -ry * 0.9);
    const LB = tr(-rx, -ry * 0.9 + h), CB = tr(0, ry * 0.1 + h);
    drawFace(L, C, LB, D_L, nL);
    drawFace(C, R, CB, D_R, nR);
    drawFace(T, R, L, D_TOP, nTop);
    merge(OUT_D);
  }

  function drawCup(cx, cy, tilt) {
    lay.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const toW = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // Stitched pebbled saddle-leather barrel with brass reinforcing bands
    for (let u = -39; u <= 34; u += 0.48) {
      const p = (u + 39) / 73;
      const half = 21.8 + p * 10.6 + (p > 0.86 ? 3.2 : 0);
      const isBand = (p > 0.24 && p < 0.32) || (p > 0.72 && p < 0.80);
      const isGroove = Math.abs(p - 0.24) < 0.012 || Math.abs(p - 0.32) < 0.012 ||
        Math.abs(p - 0.72) < 0.012 || Math.abs(p - 0.80) < 0.012;
      const isStitch = Math.abs(p - 0.14) < 0.024 || Math.abs(p - 0.83) < 0.024;
      for (let v = -half; v <= half; v += 0.48) {
        const nv = v / half;
        const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
        let lum = 0.16 + 0.78 * Math.max(0, -0.52 * nv + 0.70 * nz);
        const [wx, wy] = toW(u, v);
        const ix = Math.round(wx), iy = Math.round(wy);
        let col;
        if (isGroove) col = LEATH[0];
        else if (isBand) {
          if (Math.abs(nv + 0.42) < 0.14) lum += 0.22;
          col = pick(BRASS, Math.max(0, Math.min(1, lum)), ix, iy);
        } else if (isStitch && (Math.round(v + 60) % 6 < 3)) {
          col = STITCH;
        } else {
          const grain = (hash(Math.round(u * 1.4), Math.round(v * 1.4)) - 0.5) * 0.14;
          col = pick(LEATH, Math.max(0, Math.min(1, lum + grain)), ix, iy);
        }
        px(lay, ix, iy, col);
      }
    }

    // Closed stitched leather base cap on upper-left end
    for (let v = -22; v <= 22; v += 0.5) {
      for (let u = -8; u <= 1.2; u += 0.5) {
        const d2 = ((u + 3.0) / 5.2) ** 2 + (v / 22) ** 2;
        if (d2 > 1) continue;
        const [wx, wy] = toW(-39 + u, v);
        px(lay, wx, wy, pick(LEATH, Math.max(0, Math.min(1, 0.52 - v / 38)), Math.round(wx), Math.round(wy)));
      }
    }

    // Open mouth interior lined with rich emerald baize felt
    for (let v = -34.4; v <= 34.4; v += 0.48) {
      for (let u = -13.0; u <= 13.0; u += 0.48) {
        const d2 = (u / 13.0) ** 2 + (v / 34.4) ** 2;
        if (d2 > 1) continue;
        const [wx, wy] = toW(34 + u, v);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (d2 > 0.72) {
          px(lay, ix, iy, pick(LEATH, Math.max(0, Math.min(1, 0.52 - v / 52)), ix, iy));
        } else {
          const nap = (hash(ix, iy) - 0.5) * 0.12;
          px(lay, ix, iy, pick(FELT, Math.max(0, Math.min(1, (d2 > 0.45 ? 0.72 : (u < 0 ? 0.18 : 0.42)) + nap)), ix, iy));
        }
      }
    }
    merge(OUT_L);
  }

  function render(f) {
    out.fill(0);
    let cupTilt = 0.55, cupX = 53, cupY = 60;
    let d1x, d1y, d1r, d1f, d2x, d2y, d2r, d2f, dust = 0;

    if (f < 8) {
      const sh = Math.sin(f * Math.PI * 0.75);
      cupTilt = 0.42 + sh * 0.18;
      cupX = 51 + sh * 3.8;
      cupY = 63 - Math.abs(sh) * 3.6;
      d1x = 82; d1y = 80 + sh * 2.8; d1r = -0.25; d1f = [1, 2, 3];
      d2x = 101; d2y = 102; d2r = 0.25; d2f = [5, 1, 2];
    } else if (f < 22) {
      const p = (f - 8) / 14;
      cupTilt = 0.72 - Math.sin(p * Math.PI) * 0.22;
      cupX = 55 + Math.sin(p * Math.PI) * 3.6;
      cupY = 60;
      const a1 = Math.sin(p * Math.PI);
      d1x = 75 + p * 53; d1y = 80 + p * 43 - a1 * 29;
      d1r = -0.3 + p * Math.PI * 1.1;
      d1f = p < 0.4 ? [2, 3, 5] : (p < 0.75 ? [4, 1, 2] : [1, 2, 4]);
      const a2 = Math.abs(Math.sin(p * Math.PI * 1.5));
      d2x = 72 + p * 31; d2y = 87 + p * 48 - a2 * 19;
      d2r = 0.2 - p * Math.PI * 0.9;
      d2f = p < 0.5 ? [3, 5, 1] : [5, 2, 3];
      if (p > 0.72 && p < 0.92) dust = 1;
    } else {
      const p = (f - 22) / 14;
      cupTilt = 0.55 + Math.sin(p * Math.PI * 2) * 0.08;
      cupX = 53; cupY = 60 + Math.sin(p * Math.PI) * 1.8;
      const hop = Math.sin(p * Math.PI);
      d1x = 128 - p * 46; d1y = 123 - p * 43 - hop * 21;
      d1r = 0.1 + p * 0.4; d1f = [1, 2, 4];
      d2x = 104 - p * 3; d2y = 135 - p * 33 - hop * 14;
      d2r = -0.2 + p * 0.45; d2f = [5, 1, 2];
    }

    // Dithered ground contact shadow under bouncing dice
    for (let y = 132; y <= 144; y++) {
      for (let x = 84; x <= 138; x++) {
        const u = (x - 111) / 26, v = (y - 138) / 5.5;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.44) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    drawCup(cupX, cupY, cupTilt);
    drawMiniDie(d1x, d1y, 17.4, d1r, d1f[0], d1f[1], d1f[2]);
    drawMiniDie(d2x, d2y, 17.8, d2r, d2f[0], d2f[1], d2f[2]);

    if (dust) {
      for (const [bx, by] of [[137, 134], [140, 131], [86, 139]]) {
        px(out, bx, by, PUFF); px(out, bx + 1, by, PUFF); px(out, bx, by + 1, PUFF);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_dice_cup_hi;
},
function(){
const play_chess_board_mini_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_W = c32("#2b1719");
  const OUT_P = c32("#241c33");
  const FRAME_D = [c32("#26120c"), c32("#3d1e14"), c32("#592e1d")];
  const FRAME_M = [c32("#3d1d13"), c32("#63331e"), c32("#874c2c")];
  const FRAME_H = [c32("#663820"), c32("#8f5532"), c32("#b57648")];
  const SQ_D = [c32("#522a16"), c32("#6b3a1f"), c32("#8a502c"), c32("#a8693e")];
  const SQ_L = [c32("#bda278"), c32("#d6be94"), c32("#ebd9b5"), c32("#f7ecd2")];
  const BRASS = [c32("#9c6b16"), c32("#d9a329"), c32("#ffe070")];
  const GOLD_GLOW = c32("#ffe875");
  const WHITE_P = [
    c32("#848ca8"), c32("#acb4cc"), c32("#ced4e8"), c32("#e8ecf7"), c32("#f7f9ff"), c32("#ffffff")
  ];
  const BLACK_P = [
    c32("#100e1c"), c32("#1f1b30"), c32("#342f4f"), c32("#524b73"), c32("#847ca8"), c32("#bfb9db")
  ];
  const SH_D = c32("#3d291e");
  const SH_M = c32("#593e2e");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const OX = 82, OY = 77;
  const SX = 14.3, SY = 7.3;
  function boardPt(u, v) {
    return [OX + (u - v) * SX, OY + (u + v) * SY];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], q = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (q[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (q[0] - a[0]) / (q[1] - a[1]));
        }
      }
      xs.sort((a, q) => a - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(lay, x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function drawBoard(glowSq) {
    lay.fill(0);
    const pad = 0.36;
    const fT = boardPt(-pad, -pad);
    const fR = boardPt(4 + pad, -pad);
    const fB = boardPt(4 + pad, 4 + pad);
    const fL = boardPt(-pad, 4 + pad);
    const slab = 14.5;

    // Beveled walnut cabinet base slab with fine wood grain
    poly([fL, fB, [fB[0], fB[1] + slab], [fL[0], fL[1] + slab]], (x, y) => {
      const g = Math.sin((y - x * 0.5) * 0.45) * 0.14;
      return pick(FRAME_M, Math.max(0, Math.min(1, 0.55 + g)), x, y);
    });
    poly([fB, fR, [fR[0], fR[1] + slab], [fB[0], fB[1] + slab]], (x, y) => {
      const g = Math.sin((y + x * 0.5) * 0.45) * 0.14;
      return pick(FRAME_D, Math.max(0, Math.min(1, 0.45 + g)), x, y);
    });
    poly([fT, fR, fB, fL], (x, y) => {
      const g = Math.sin((x + y * 0.8) * 0.28) * 0.12;
      return pick(FRAME_H, Math.max(0, Math.min(1, 0.62 - (y - fT[1]) * 0.004 + g)), x, y);
    });
    // Antique brass corner brackets
    for (const [cx, cy] of [fT, fR, fB, fL]) {
      for (let dy = -1; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          px(lay, cx + dx, cy + dy, dx + dy < 0 ? BRASS[2] : (dx + dy > 2 ? BRASS[0] : BRASS[1]));
        }
      }
    }

    // Inlaid 4x4 maple & walnut wood-grained squares
    for (let v = 0; v < 4; v++) {
      for (let u = 0; u < 4; u++) {
        const isDark = ((u + v) & 1) === 1;
        const p0 = boardPt(u, v), p1 = boardPt(u + 1, v);
        const p2 = boardPt(u + 1, v + 1), p3 = boardPt(u, v + 1);
        const midX = (p0[0] + p2[0]) * 0.5, midY = (p0[1] + p2[1]) * 0.5;
        const isGlow = glowSq && glowSq[0] === u && glowSq[1] === v;
        poly([p0, p1, p2, p3], (x, y) => {
          const rx = Math.abs(x - midX) / SX + Math.abs(y - midY) / SY;
          if (isGlow && rx > 0.72) return rx > 0.86 ? WHITE_P[5] : GOLD_GLOW;
          const grain = Math.sin(((u & 1) ? x : y) * 0.55 + hash(u * 7 + v, 3) * 6) * 0.08 +
            (hash(x, y) - 0.5) * 0.04;
          const lum = (isGlow ? 0.85 : 0.62) - (v + u) * 0.025 + grain;
          return pick(isDark ? SQ_D : SQ_L, Math.max(0, Math.min(1, lum)), x, y);
        });
      }
    }
    merge(OUT_W);
  }

  // Smoothly interpolated high-bit Staunton lathe profiles
  function sampleProfile(prof, dy) {
    const f = dy / 2.4;
    const i = Math.floor(f);
    if (i < 0 || i >= prof.length - 1) return i === prof.length - 1 ? prof[i] : 0;
    const t = f - i;
    return prof[i] + (prof[i + 1] - prof[i]) * t;
  }
  const KING_PROF = [11.2, 11.9, 11.1, 8.7, 6.8, 6.0, 5.6, 5.3, 5.1, 5.3, 6.3, 9.2, 7.8, 6.0, 7.5, 8.5, 8.7, 6.8, 4.4];
  const PAWN_PROF = [9.2, 9.7, 8.5, 6.0, 4.8, 4.4, 6.3, 5.3, 3.4, 5.6, 6.8, 7.0, 6.3, 4.4];

  function drawPiece(cx, by, prof, ramp, hasCross) {
    lay.fill(0);
    const maxDy = Math.floor((prof.length - 1) * 2.4);
    for (let dy = 0; dy <= maxDy; dy++) {
      const r = sampleProfile(prof, dy);
      const y = by - dy;
      for (let dx = -r; dx <= r; dx += 0.48) {
        const nx = dx / Math.max(0.6, r);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        let lum = 0.14 + 0.80 * Math.max(0, -0.50 * nx + 0.72 * nz);
        if (nx > -0.52 && nx < -0.28) lum += 0.16;
        if (dy === 0 || dy === maxDy) lum -= 0.18;
        px(lay, cx + dx, y, pick(ramp, Math.max(0, Math.min(1, lum)), Math.round(cx + dx), Math.round(y)));
      }
    }
    if (hasCross) {
      const ty = by - maxDy;
      for (let k = 0; k < 9; k++) {
        px(lay, cx - 1, ty - k, ramp[5]);
        px(lay, cx, ty - k, ramp[4]);
        px(lay, cx + 1, ty - k, ramp[2]);
      }
      for (let dx = -5; dx <= 5; dx++) {
        px(lay, cx + dx, ty - 5, dx < 0 ? ramp[5] : ramp[3]);
        px(lay, cx + dx, ty - 4, dx < 0 ? ramp[4] : ramp[1]);
      }
    }
    merge(OUT_P);
  }

  function render(f) {
    out.fill(0);
    let step = 0, hop = 0, glowSq = null, twinkle = 0;
    if (f >= 6 && f < 16) {
      const p = (f - 6) / 10;
      step = p * p * (3 - 2 * p);
      hop = Math.sin(p * Math.PI) * 9.5;
    } else if (f >= 16 && f < 34) {
      step = 1;
      glowSq = [2, 2];
      if (f >= 17 && f <= 26) twinkle = 1;
    } else if (f >= 34 && f < 44) {
      const p = (f - 34) / 10;
      step = 1 - p * p * (3 - 2 * p);
      hop = Math.sin(p * Math.PI) * 8.2;
    }

    drawBoard(glowSq);

    const wpU = 1.5 + step, wpV = 2.5;
    const pieces = [
      { u: 2.5, v: 0.5, prof: KING_PROF, ramp: BLACK_P, cross: true, lift: 0 },
      { u: 3.5, v: 2.5, prof: PAWN_PROF, ramp: BLACK_P, cross: false, lift: 0 },
      { u: 0.5, v: 3.5, prof: KING_PROF, ramp: WHITE_P, cross: true, lift: 0 },
      { u: wpU, v: wpV, prof: PAWN_PROF, ramp: WHITE_P, cross: false, lift: hop }
    ];
    pieces.sort((a, b) => (a.u + a.v) - (b.u + b.v));

    for (const pc of pieces) {
      const [bx, by] = boardPt(pc.u, pc.v);
      const sr = Math.max(4, Math.round(9 - pc.lift * 0.4));
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -sr; dx <= sr; dx++) {
          if ((dx * dx) / (sr * sr) + (dy * dy) / 9 <= 1) {
            px(out, bx + dx, by + dy, dy === 0 ? SH_D : SH_M);
          }
        }
      }
      drawPiece(bx, by - pc.lift, pc.prof, pc.ramp, pc.cross);
    }

    if (twinkle) {
      const [px0, py0] = boardPt(wpU, wpV);
      const sx = Math.round(px0), sy = Math.round(py0 - 43);
      const r = [2, 4, 6, 6, 5, 4, 3, 2, 1, 0][f - 17];
      px(out, sx, sy, WHITE_P[5]);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? GOLD_GLOW : WHITE_P[5];
        px(out, sx - k, sy, c); px(out, sx + k, sy, c);
        px(out, sx, sy - k, c); px(out, sx, sy + k, c);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_chess_board_mini_hi;
},
function(){
const play_go_stones_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function to32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_W = to32("#2b1514");
  const OUT_B = to32("#181629");
  const OUT_S = to32("#4d4c66");
  const WOOD = [
    to32("#2e140d"), to32("#4d2213"), to32("#73371c"), to32("#9c5229"),
    to32("#c4753d"), to32("#e09e60"), to32("#f2c88d"), to32("#fce6be")
  ];
  const BLK = [
    to32("#0c0a14"), to32("#1b1829"), to32("#2f2c45"), to32("#4d496b"),
    to32("#79759c"), to32("#b8b6d9"), to32("#ffffff")
  ];
  const WHT = [
    to32("#8488a3"), to32("#a8adc4"), to32("#c9cde0"), to32("#e3e6f2"),
    to32("#f5f7ff"), to32("#ffffff")
  ];
  const SH_D = to32("#463f5c");
  const SH_M = to32("#6b6485");
  const GLINT = to32("#fffbe0");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function drawBowl(cx, cy, sheen) {
    lay.fill(0);
    const rx = 42.5, ry = 34.4;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const flatten = dy > 14 ? 1.0 + (dy - 14) * 0.017 : 1.0;
        const u = dx / (rx / flatten), v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        // Flowing chestnut/kaya wood-grain contour rings + fine pore noise
        const grain = Math.sin(v * 16.0 + Math.cos(u * 4.5) * 1.5) * 0.11 +
          (hash(Math.round(cx + dx), Math.round(cy + dy)) - 0.5) * 0.03;
        let lum = 0.12 + 0.80 * Math.max(0, -0.46 * u - 0.50 * v + 0.72 * nz) + grain;
        if (Math.abs((u + v * 0.4) - sheen) < 0.13 && v < 0.55) lum += 0.22;
        if (Math.hypot(u + 0.46, v + 0.28) < 0.18) lum = 0.96;
        px(lay, cx + dx, cy + dy, pick(WOOD, Math.max(0, Math.min(1, lum)), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }

    // Open turned rim filled with gleaming mounded black slate stones
    const mouthY = cy - 22.0;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const u = dx / 29.4, v = dy / 13.0;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        if (d2 > 0.68) {
          const rimLit = Math.max(0, Math.min(1, 0.55 - v * 0.42 - u * 0.20));
          px(lay, cx + dx, mouthY + dy, pick(WOOD, rimLit, Math.round(cx + dx), Math.round(mouthY + dy)));
        } else {
          const mound = Math.sin(dx * 0.42) * Math.cos(dy * 0.56);
          const sLum = mound > 0.68 ? 0.68 : (mound > 0.20 ? 0.30 : 0.08);
          px(lay, cx + dx, mouthY + dy, pick(BLK, sLum, Math.round(cx + dx), Math.round(mouthY + dy)));
        }
      }
    }
    merge(OUT_W);

    // Fitted rounded lacquered wood lid resting ajar behind top-right
    lay.fill(0);
    const lx = cx + 14.5, ly = cy - 37.5;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const u = dx / 28.6, v = dy / 10.2;
        if (u * u + v * v > 1) continue;
        const grain = Math.sin(v * 12 + u * 2.5) * 0.08;
        let lum = 0.26 + 0.68 * Math.max(0, -0.45 * u - 0.65 * v + 0.6) + grain;
        if (Math.abs(u + v * 0.4 - sheen) < 0.16) lum += 0.24;
        px(lay, lx + dx, ly + dy, pick(WOOD, Math.max(0, Math.min(1, lum)), Math.round(lx + dx), Math.round(ly + dy)));
      }
    }
    // Turned wooden knob on lid center
    for (let dy = -5; dy <= 3; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / 49 + (dy * dy) / 20 <= 1) {
          const lum = 0.55 - dx * 0.05 - dy * 0.07;
          px(lay, lx + dx, ly - 7 + dy, pick(WOOD, Math.max(0, Math.min(1, lum)), Math.round(lx + dx), Math.round(ly - 7 + dy)));
        }
      }
    }
    merge(OUT_W);
  }

  function drawStone(cx, cy, isWhite, sheenDist) {
    lay.fill(0);
    const rx = 15.0, ry = 11.2;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        let lum = 0.14 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * nz);
        if (isWhite) {
          // Delicate clamshell pearl grain shimmer lines
          const stripe = Math.sin(dx * 0.42 + dy * 0.78) > 0.72 ? -0.09 : 0;
          lum += stripe;
        }
        if (Math.hypot(u + 0.36, v + 0.34) < 0.28) lum = 0.99;
        else if (Math.abs(sheenDist) < 0.20 && v < 0.28) lum += 0.28;
        const ramp = isWhite ? WHT : BLK;
        px(lay, cx + dx, cy + dy, pick(ramp, Math.max(0, Math.min(1, lum)), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
    merge(isWhite ? OUT_S : OUT_B);
  }

  function render(f) {
    out.fill(0);
    const p = f / PERIOD;
    const sheen = -1.6 + p * 3.4;

    // Grounded Bayer-dithered contact shadow under bowl and 6 stones
    for (let y = 99; y <= 141; y++) {
      for (let x = 18; x <= 146; x++) {
        const bSh = ((x - 58) / 44) ** 2 + ((y - 111) / 14) ** 2;
        const sSh = ((x - 106) / 39) ** 2 + ((y - 126) / 13) ** 2;
        const d2 = Math.min(bSh, sSh);
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.44) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    drawBowl(58, 82, sheen * 0.7);

    // Three jet-black Nachiguro slate Go stones
    const blacks = [[99, 87], [128, 94], [104, 109]];
    for (let k = 0; k < blacks.length; k++) {
      drawStone(blacks[k][0], blacks[k][1], false, sheen - (k * 0.22 + 0.15));
    }

    // Three clamshell white Go stones
    const whites = [[133, 116], [101, 130], [67, 128]];
    for (let k = 0; k < whites.length; k++) {
      drawStone(whites[k][0], whites[k][1], true, sheen - (k * 0.22 + 0.45));
    }

    // Travelling glossy diamond star twinkles hopping sequentially across wood & stones
    const sparks = [
      [36, 70, 4], [94, 82, 13], [123, 89, 20],
      [128, 111, 28], [96, 125, 35], [62, 123, 42]
    ];
    for (const [sx, sy, at] of sparks) {
      const d = (f - at + PERIOD) % PERIOD;
      if (d < 6) {
        const r = [0, 2, 4, 4, 2, 0][d];
        px(out, sx, sy, WHT[5]);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? GLINT : WHT[5];
          px(out, sx - k, sy, c); px(out, sx + k, sy, c);
          px(out, sx, sy - k, c); px(out, sx, sy + k, c);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_go_stones_hi;
},
function(){
const play_mahjong_tile_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_T = c32("#232928");
  const IVORY = [
    c32("#9c927c"), c32("#bdb39c"), c32("#d9d0ba"), c32("#ede6d5"), c32("#f7f2e6"), c32("#fffdf5")
  ];
  const GREEN_B = [
    c32("#092b19"), c32("#104d2c"), c32("#187342"), c32("#279e59"), c32("#52cc7d"), c32("#94ebad")
  ];
  const DOT_R = [
    c32("#5e0d1a"), c32("#911828"), c32("#c92434"), c32("#f04d50"), c32("#ff9e96"), c32("#ffdcd6")
  ];
  const DOT_G = [
    c32("#093624"), c32("#10593c"), c32("#1a8256"), c32("#2db874"), c32("#78e3a4"), c32("#ccf7db")
  ];
  const WHITE = c32("#ffffff");
  const GOLD = c32("#ffe875");
  const SH_D = c32("#463f5c");
  const SH_M = c32("#6b6485");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  // Carved ornamental circular pinzu motif (pure geometric rings, zero text)
  function drawPin(cx, cy, r, ramp) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const lit = 0.52 + (-dx * 0.45 - dy * 0.55) / r * 0.36;
        let col;
        if (d > r - 2.0) col = ramp[0];
        else if (d > r - 3.6) col = pick(ramp, Math.max(0, Math.min(1, lit - 0.2)), Math.round(cx + dx), Math.round(cy + dy));
        else if (d < r * 0.36) col = (dx < -0.5 && dy < -0.5) ? WHITE : pick(ramp, lit + 0.15, Math.round(cx + dx), Math.round(cy + dy));
        else if (d < r * 0.56) col = IVORY[5];
        else col = pick(ramp, Math.max(0, Math.min(1, lit + 0.08)), Math.round(cx + dx), Math.round(cy + dy));
        px(lay, cx + dx, cy + dy, col);
      }
    }
  }

  function drawTile(x, y, w, h, dots, sheen) {
    lay.fill(0);
    const dGreen = 12;
    const dIvory = 5;
    const dTot = dGreen + dIvory;
    const rad = 5;

    // 1. Thick emerald-jade acrylic rear lamination layer
    for (let j = -dTot; j < h - dTot; j++) {
      for (let i = dTot; i < w + dTot; i++) {
        const ci = i - dTot < rad ? rad - (i - dTot) : (i - dTot > w - 1 - rad ? (i - dTot) - (w - 1 - rad) : 0);
        const cj = j + dTot < rad ? rad - (j + dTot) : (j + dTot > h - 1 - rad ? (j + dTot) - (h - 1 - rad) : 0);
        if (ci > 0 && cj > 0 && ci + cj > rad + 0.8) continue;
        const lum = j < 0 ? 0.82 : (0.52 - (j / h) * 0.44);
        px(lay, x + i, y + j, pick(GREEN_B, Math.max(0, Math.min(1, lum)), x + i, y + j));
      }
    }
    for (let k = 1; k <= dGreen; k++) {
      const topLum = 0.62 + (k / dGreen) * 0.30;
      for (let i = 2; i < w - 2; i++) {
        px(lay, x + i + k + dIvory - 1, y - k - 1, pick(GREEN_B, topLum, x + i + k, y - k));
      }
      for (let j = 2; j < h - 2; j++) {
        const sideLum = Math.max(0, 0.48 - (j / h) * 0.40);
        px(lay, x + w - 1 + k + dIvory - 1, y + j - k - 1, pick(GREEN_B, sideLum, x + w + k, y + j));
      }
    }

    // 2. Cream bone/ivory center lamination edge
    for (let k = 1; k <= dIvory; k++) {
      for (let i = 2; i < w - 2; i++) px(lay, x + i + k - 1, y - k, IVORY[5]);
      for (let j = 2; j < h - 2; j++) px(lay, x + w - 1 + k - 1, y + j - k, j > h - 16 ? IVORY[0] : IVORY[1]);
    }

    // 3. Smooth glazed ivory front face with rounded beveled edge & passing sheen
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ci = i < rad ? rad - i : (i > w - 1 - rad ? i - (w - 1 - rad) : 0);
        const cj = j < rad ? rad - j : (j > h - 1 - rad ? j - (h - 1 - rad) : 0);
        if (ci > 0 && cj > 0 && ci + cj > rad + 0.8) continue;
        const u = i / (w - 1), v = j / (h - 1);
        let lum = 0.80 - u * 0.14 - v * 0.22;
        if (i <= 2 || j <= 2) lum += 0.24;
        else if (i >= w - 3 || j >= h - 3) lum -= 0.34;
        else if (i >= w - 6 || j >= h - 6) lum -= 0.14;
        if (sheen >= 0 && Math.abs((i + j * 0.58) - sheen) < 5.5) lum = 1.0;
        px(lay, x + i, y + j, pick(IVORY, Math.max(0, Math.min(1, lum)), x + i, y + j));
      }
    }

    for (const [dx, dy, r, ramp] of dots) drawPin(x + dx, y + dy, r, ramp);
    merge(OUT_T);
  }

  function render(f) {
    out.fill(0);
    let slide = 0, sheen = -20, spark = 0;
    if (f >= 6 && f < 16) {
      const p = (f - 6) / 10;
      slide = p * p * (3 - 2 * p);
    } else if (f >= 16 && f < 34) {
      slide = 1;
      sheen = ((f - 16) / 14) * 106 - 10;
      if (f >= 19 && f <= 28) spark = 1;
    } else if (f >= 34 && f < 44) {
      const p = (f - 34) / 10;
      slide = 1 - p * p * (3 - 2 * p);
    }

    const slideY = Math.round(slide * 14);
    const slideX = Math.round(slide * -2);

    // Grounded Bayer-dithered contact shadow strip
    for (let y = 119; y <= 140; y++) {
      for (let x = 16; x <= 146; x++) {
        const u = (x - 81) / 64, v = (y - 129.5) / 10.2;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.45) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.45) px(out, x, y, SH_M);
      }
    }

    const pin2 = [[18.5, 22, 8.8, DOT_G], [18.5, 49, 8.8, DOT_R]];
    const pin3 = [[10.5, 15, 6.8, DOT_G], [18.5, 35.5, 7.0, DOT_R], [26.5, 56, 6.8, DOT_G]];
    const pin5 = [
      [10.5, 15, 6.0, DOT_G], [26.5, 15, 6.0, DOT_G],
      [18.5, 35.5, 7.8, DOT_R],
      [10.5, 56, 6.0, DOT_G], [26.5, 56, 6.0, DOT_G]
    ];

    drawTile(17, 56, 38, 72, pin2, -20);
    drawTile(99, 56, 38, 72, pin3, -20);
    drawTile(58 + slideX, 51 + slideY, 38, 72, pin5, sheen);

    if (spark) {
      const sx = 60 + slideX, sy = 53 + slideY;
      const r = [0, 2, 4, 6, 6, 4, 4, 2, 2, 0][f - 19];
      px(out, sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? GOLD : WHITE;
        px(out, sx - k, sy, c); px(out, sx + k, sy, c);
        px(out, sx, sy - k, c); px(out, sx, sy + k, c);
      }
      if (f >= 22 && f <= 26) {
        const cx = 75 + slideX, cy = 84 + slideY;
        px(out, cx, cy, WHITE);
        px(out, cx - 2, cy, GOLD); px(out, cx + 2, cy, GOLD);
        px(out, cx, cy - 2, GOLD); px(out, cx, cy + 2, GOLD);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_mahjong_tile_hi;
}
]);

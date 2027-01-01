window.pixelBatch("9371-hi",[
function(){
const toy_yoyo_red_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const LACQUER = [
    "#360714", "#590d1f", "#821528", "#b01f30",
    "#d92e37", "#f24d46", "#ff7c6b", "#ffb5a8", "#ffe2db"
  ].map(rgb);
  const CREAM = [
    "#7d7278", "#a89d9e", "#cfc5bf", "#ece3d9", "#faf4eb", "#ffffff"
  ].map(rgb);
  const CORD = [rgb("#8a7d75"), rgb("#bfb2a8"), rgb("#e8ded4"), rgb("#fffbf5")];
  const GOLD = rgb("#ffe366");
  const SPEED = rgb("#ffe6cc");
  const LINE_RED = rgb("#300916");
  const LINE_LIT = rgb("#6e1a2a");
  const LINE_STR = rgb("#524640");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function drawString(endY, phase, sway) {
    // Finger loop ring at top
    const lcx = 80, lcy = 20;
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      const lx = lcx + Math.cos(a) * 9.0;
      const ly = lcy + Math.sin(a) * 6.0;
      const c = Math.sin(a) < 0 ? CORD[3] : CORD[1];
      put(lx, ly, c); put(lx + 1, ly, CORD[2]); put(lx, ly + 1, CORD[1]);
    }
    // Knot right beneath loop
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(lcx + dx, lcy + 7 + dy, dx < 0 ? CORD[3] : CORD[1]);
      }
    }
    // Braided cotton yoyo cord with subtle spiral twist & gentle whip curve
    for (let y = 27; y <= endY; y++) {
      const t = (y - 27) / Math.max(1, endY - 27);
      const sx = 80 + Math.sin(t * Math.PI * 2 + phase) * 3.2 * Math.sin(t * Math.PI) + sway * t;
      const tw = (Math.floor(y * 0.45) & 1);
      put(sx - 1.2, y, tw ? CORD[3] : CORD[2]);
      put(sx - 0.2, y, CORD[2]);
      put(sx + 0.8, y, tw ? CORD[0] : CORD[1]);
    }
    commit(LINE_STR, rgb("#7d6f67"));
  }

  function inStar(px, py, rOut, rIn, rot) {
    const ang = Math.atan2(py, px) - rot + Math.PI * 0.5;
    const sec = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const u = Math.abs(sec - half) / half;
    const edge = rIn + (rOut - rIn) * Math.pow(u, 1.32);
    return Math.hypot(px, py) / edge;
  }

  function drawYoyo(cx, cy, R, rot) {
    const rx = R * 0.93, ry = R;

    // Back lacquered crimson half-shell
    const bx0 = Math.floor(cx + 11 - rx * 0.92 - 2), bx1 = Math.ceil(cx + 11 + rx * 0.92 + 2);
    const by0 = Math.floor(cy - ry - 2), by1 = Math.ceil(cy + ry + 2);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const dx = (x - (cx + 11)) / (rx * 0.92), dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const lit = 0.14 + 0.62 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.65 * z);
        put(x, y, sample(LACQUER, lit, bayer(x, y) * 0.12));
      }
    }
    commit(LINE_RED, LINE_LIT);

    // Cream center spacer groove showing wound cotton cord inside gap
    for (let y = Math.floor(cy - ry + 2); y <= Math.ceil(cy + ry - 2); y++) {
      for (let x = Math.floor(cx - rx * 0.62); x <= Math.ceil(cx + rx * 0.72); x++) {
        const dx = (x - (cx + 5.2)) / (rx * 0.86), dy = (y - cy) / (ry * 0.94);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        let lit = 0.68 - dy * 0.30 - dx * 0.14;
        // Subtle coiled cord ridge marks inside spacer
        if (Math.hypot(dx, dy) < 0.88 && (Math.abs(Math.round(x - cx) % 3) === 0)) lit -= 0.08;
        put(x, y, sample(CREAM, lit, bayer(x, y) * 0.1));
      }
    }
    commit(LINE_RED, LINE_LIT);

    // Front glossy crimson enamel dome with lathe ring bevel & rotating ivory star emblem
    const fx = cx - 3.5;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(fx - rx - 2); x <= Math.ceil(fx + rx + 2); x++) {
        const dx = (x - fx) / rx, dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2), z = Math.sqrt(1 - d2);
        let lit = 0.22 + 0.76 * Math.max(0, -0.48 * dx - 0.55 * dy + 0.68 * z);
        // Sculpted lathe rim channel around star medallion
        if (d > 0.72 && d < 0.84) lit -= 0.16;
        if (d >= 0.84 && d < 0.91 && dx + dy < 0.2) lit += 0.22;
        if (dx * -0.5 + dy * -0.62 > 0.54 && d < 0.78) lit += 0.28;
        const micro = (hash(x, y) - 0.5) * 0.03;
        let c = sample(LACQUER, lit + micro, bayer(x, y) * 0.12);

        // Cream recessed pinstripe ring bordering outer lacquer lip
        if (Math.abs(d - 0.75) < 0.038) {
          c = mix(sample(CREAM, 0.55 - dx * 0.2 - dy * 0.25, 0), c, 0.15);
        }
        // Rotating beveled 5-pointed ivory star emblem
        const lx = x - fx, ly = y - cy;
        const sd = inStar(lx, ly, R * 0.63, R * 0.27, rot);
        if (d < 0.72 && sd <= 1.0) {
          let sLit = 0.74 - dx * 0.34 - dy * 0.38;
          // Raised facet ridges inside star points
          if (sd > 0.82) sLit += (dx + dy < 0) ? 0.22 : -0.25;
          c = sample(CREAM, sLit, bayer(x, y) * 0.1);
          // Delicate golden-ivory bevel line along star rim
          if (sd > 0.90 && dx + dy < 0.1) c = W;
        }
        // Turned center metal axle cap
        const hd = Math.hypot(lx, ly);
        if (hd < 4.5) {
          c = hd < 2.2 ? (lx < 0 && ly < 0 ? W : CREAM[4]) : CREAM[2];
        }
        // Sharp glossy enamel clearcoat specular oval
        if (Math.hypot(dx + 0.48, dy + 0.48) < 0.16) c = W;
        else if (Math.hypot(dx + 0.62, dy + 0.26) < 0.07) c = mix(c, W, 0.75);
        put(x, y, c);
      }
    }
    commit(LINE_RED, LINE_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const drop = 0.5 + 0.5 * Math.cos(p);
    const cy = 74 + drop * 39.5;
    const sway = Math.sin(p * 2) * 3.8;
    const cx = 79 + sway;
    const rot = p * 5;

    drawString(cy - 28, p * 3, sway);

    // Kinetic swoop speed arcs & flying golden spin sparks
    if (drop > 0.6 || (f >= 6 && f <= 16) || (f >= 32 && f <= 42)) {
      for (let i = -1; i <= 1; i += 2) {
        const yOff = i * 21 + Math.sin(f * 0.8 + i) * 4.2;
        const len = 12 + (drop > 0.75 ? 7 : 0);
        for (let k = 0; k < len; k++) {
          const px = cx + (i < 0 ? -43 : 48) + i * Math.round(k * 0.2);
          const py = cy + yOff - k * (drop > 0.8 ? 0 : 1.8);
          put(px, py, k < 3 ? W : SPEED);
          put(px + 1, py, SPEED);
        }
      }
      for (let a = 0; a < 5; a++) {
        const ang = rot + a * 1.26;
        if (drop > 0.72 && Math.sin(ang) > 0.15) {
          const sx = cx - 3.5 + Math.cos(ang) * 40, sy = cy + Math.sin(ang) * 40;
          put(sx, sy, GOLD); put(sx + 1, sy, W); put(sx, sy + 1, GOLD);
        }
      }
      commit(rgb("#945e29"), rgb("#b87c3e"));
    }

    drawYoyo(cx, cy, 34.5, rot);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_yoyo_red_hi;
},
function(){
const toy_kendama_wood_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const BEECH = [
    "#472410", "#693818", "#8f5124", "#b57238",
    "#d49655", "#e8b978", "#f5d79f", "#ffebc2"
  ].map(rgb);
  const TAMA_RED = [
    "#3d0815", "#610f20", "#8c1729", "#ba2230",
    "#e03438", "#f7564a", "#ff8873", "#ffcbc0"
  ].map(rgb);
  const CORD = [rgb("#85776f"), rgb("#bdb0a4"), rgb("#e8dfd5"), rgb("#fffbf5")];
  const HOLE = rgb("#260812");
  const GOLD = rgb("#ffe366");
  const LINE_W = rgb("#361d10");
  const LINE_W_LIT = rgb("#6e4326");
  const LINE_R = rgb("#330814");
  const LINE_STR = rgb("#524640");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  // Pre-bake richly grained Japanese beechwood ken + sarado body
  const kenBuf = new Uint32Array(N * N);
  const kenMask = new Uint8Array(N * N);
  (function bakeKen() {
    const cx = 86;
    // Vertical spike + slip-stop collar + curved handle + bottom cup
    for (let y = 18; y <= 145; y++) {
      let half = 0;
      if (y < 46) half = 2.0 + ((y - 18) / 28) * 7.5; // pointed spike
      else if (y < 68) half = 9.5 + Math.sin(((y - 46) / 22) * Math.PI) * 2.6;
      else if (y < 84) half = 9.8 + ((y - 68) / 16) * 7.6; // flared slip-stop shoulder
      else if (y < 96) half = 17.4 - ((y - 84) / 12) * 6.0;
      else if (y < 134) half = 11.4 + ((y - 96) / 38) * 5.6; // tapered handle
      else half = 17.0 * Math.sqrt(Math.max(0.06, 1 - Math.pow((y - 134) / 11.5, 2)));
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / Math.max(1, half);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Authentic organic vertical beechwood grain + cathedral rings
        const warp = noise(x * 0.10, y * 0.045) * 4.2;
        const grain = Math.sin(u * 10 + warp) * 0.09 + (noise(x * 0.36, y * 0.10) - 0.5) * 0.06;
        let lit = 0.22 + 0.72 * Math.max(0, -0.50 * u + 0.72 * z);
        if (y >= 84 && y <= 94) lit -= 0.16; // underside of slip-stop collar
        if (y >= 132 && y <= 136) lit -= 0.14;
        if (y < 46 && u < -0.1) lit += 0.18;
        let c = sample(BEECH, lit + grain, bayer(x, y) * 0.12);
        // Subtle dark turned ring creases at collar & base cup rim
        if (y === 87 || y === 134) c = BEECH[1];
        if (y === 144 && Math.abs(u) < 0.75) c = BEECH[0];
        const i = y * N + x;
        kenBuf[i] = c; kenMask[i] = 1;
      }
    }

    // Horizontal sarado cross-piece connecting big cup (left) and small cup (right)
    for (let x = -40; x <= 40; x += 0.5) {
      const t = Math.abs(x) / 40;
      let hh = t > 0.44 ? 7.6 + (x < 0 ? 11.4 : 8.5) * ((t - 0.44) / 0.56) : 9.8 - t * 3.0;
      for (let y = -hh; y <= hh; y += 0.5) {
        const v = y / Math.max(1, hh);
        const warp = noise(x * 0.09 + 2, y * 0.15) * 3.0;
        const grain = Math.sin(y * 0.55 + warp) * 0.08;
        let lit = 0.64 - v * 0.46;
        if (x < -28 && Math.abs(y) < hh * 0.74) lit -= 0.22;
        if (x > 30 && Math.abs(y) < hh * 0.74) lit -= 0.20;
        const px = Math.round(cx + x), py = Math.round(62 + y);
        const i = py * N + px;
        kenBuf[i] = sample(BEECH, lit + grain, bayer(px, py) * 0.12);
        kenMask[i] = 1;
      }
    }

    // Hollowed concave Big Cup (left) & Small Cup (right) rims with end-grain depth
    for (const [ox, rx, ry, isLeft] of [[-41, 6.5, 19.0, true], [41, 6.0, 16.0, false]]) {
      for (let y = Math.floor(62 - ry); y <= Math.ceil(62 + ry); y++) {
        for (let x = Math.floor(ox - rx); x <= Math.ceil(ox + rx); x++) {
          const dx = (x - ox) / rx, dy = (y - 62) / ry;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const px = Math.round(cx + x), py = y;
          let c;
          if (d2 < 0.58) {
            c = sample(BEECH, 0.22 - (isLeft ? dx * 0.15 : -dx * 0.15) - dy * 0.18, bayer(px, py) * 0.1);
          } else {
            c = sample(BEECH, 0.68 - dy * 0.36 - (isLeft ? -dx * 0.1 : dx * 0.1), 0);
          }
          const i = py * N + px;
          kenBuf[i] = c; kenMask[i] = 1;
        }
      }
    }
  })();

  function drawKen(oy) {
    const iy = Math.round(oy);
    for (let y = 16; y <= 148; y++) {
      const dy = y + iy;
      if (dy < 6 || dy >= N - 6) continue;
      for (let x = 35; x <= 140; x++) {
        const si = y * N + x;
        if (!kenMask[si]) continue;
        const di = dy * N + x;
        tmp[di] = kenBuf[si]; mask[di] = 1;
      }
    }
    commit(LINE_W, LINE_W_LIT);
  }

  function drawString(x0, y0, x1, y1, slack) {
    const mx = (x0 + x1) * 0.5 - slack * 0.65;
    const my = Math.max(y0, y1) + slack;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const sx = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const sy = u * u * y0 + 2 * u * t * my + t * t * y1;
      put(sx, sy, (i % 3 === 0) ? CORD[0] : CORD[3]);
      put(sx + 1, sy, CORD[2]);
      put(sx, sy + 1, CORD[1]);
    }
    commit(LINE_STR, rgb("#7d6f67"));
  }

  function drawTama(cx, cy, R, holeAng) {
    const rInt = Math.ceil(R + 1);
    for (let y = Math.floor(cy - rInt); y <= Math.ceil(cy + rInt); y++) {
      for (let x = Math.floor(cx - rInt); x <= Math.ceil(cx + rInt); x++) {
        const dx = (x - cx) / R, dy = (y - cy) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let lit = 0.20 + 0.78 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.70 * z);
        if (dx * -0.5 + dy * -0.6 > 0.54 && d2 < 0.76) lit += 0.25;
        // Faint wood warmth beneath glossy crimson enamel lacquer
        const sub = (noise(x * 0.24, y * 0.24) - 0.5) * 0.04;
        let c = sample(TAMA_RED, lit + sub, bayer(x, y) * 0.11);
        // Chamfered string hole showing natural pale beechwood rim ring inside glossy red paint!
        const hx = Math.sin(holeAng) * 0.35, hy = Math.cos(holeAng) * 0.55;
        const hd = Math.hypot(dx - hx, dy - hy);
        if (hd < 0.22) {
          c = HOLE;
        } else if (hd < 0.30) {
          c = sample(BEECH, 0.52 - (dx - hx) * 1.2 - (dy - hy) * 1.2, 0);
        }
        // Bright curved lacquer catchlight spot
        if (Math.hypot(dx + 0.42, dy + 0.45) < 0.20) c = W;
        else if (Math.hypot(dx + 0.15, dy + 0.64) < 0.09) c = mix(c, W, 0.7);
        put(x, y, c);
      }
    }
    commit(LINE_R, rgb("#701826"));
  }

  function easeOut(t) { return 1 - (1 - t) * (1 - t); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    let bx = 40, by = 113, holeAng = 0.2, kenOy = 0, slack = 18;
    if (f < 14) {
      const t = f / 14;
      bx = 38 - Math.sin(t * Math.PI) * 11;
      by = 113 - Math.sin(t * Math.PI * 0.5) * 77;
      holeAng = 0.2 + t * 2.2;
      slack = 23 - t * 14;
    } else if (f < 22) {
      const t = (f - 14) / 8;
      bx = 38 + t * 5.8;
      by = 36 + easeOut(t) * 15;
      holeAng = 2.4 + t * 0.4;
      slack = 12;
      if (f >= 19) kenOy = Math.sin(((f - 19) / 3) * Math.PI) * 4.2;
    } else if (f < 33) {
      bx = 43.8;
      by = 51 + kenOy;
      holeAng = 2.8;
      slack = 16;
      if (f < 25) kenOy = 3.8 * (1 - (f - 22) / 3);
    } else {
      const t = (f - 33) / 15;
      bx = 43.8 - Math.sin(t * Math.PI) * 14;
      by = 51 + Math.pow(t, 1.4) * 62;
      holeAng = 2.8 - t * 2.6;
      slack = 16 + Math.sin(t * Math.PI) * 9;
    }

    drawString(86, 68 + kenOy, bx + 9, by + 7, slack);
    drawKen(kenOy);
    drawTama(bx, by, 24.8, holeAng);

    if (f >= 19 && f <= 26) {
      const r = [3, 6, 8, 8, 6, 3, 1, 0][f - 19];
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          put(28 + i, 26, Math.abs(i) > r * 0.6 ? GOLD : W);
          put(28, 26 + i, Math.abs(i) > r * 0.6 ? GOLD : W);
        }
        commit(rgb("#94621c"), rgb("#94621c"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_kendama_wood_hi;
},
function(){
const toy_toy_drum_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const RED = ["#470a18", "#731124", "#a61c2d", "#d92b36", "#f24c46", "#ff8470"].map(rgb);
  const YEL = ["#753e06", "#b0680b", "#e39c16", "#f7c72c", "#ffe35e", "#fff7b8"].map(rgb);
  const HEAD = ["#8f8377", "#b5a99c", "#d6ccc0", "#ede5db", "#f7f3ec", "#ffffff"].map(rgb);
  const TIN = ["#3b455e", "#5d6c8c", "#8c9ec0", "#c2d0e8", "#e8effa", "#ffffff"].map(rgb);
  const STICK = ["#4d0b1a", "#851526", "#bf2332", "#eb4242", "#ff8878"].map(rgb);
  const NOTE = rgb("#ffe361");
  const RING = rgb("#ffd9a3");
  const LINE_DARK = rgb("#2b1c2e");
  const LINE_LIT = rgb("#695266");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function drawStick(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t, py = y0 + dy * t;
      const rad = 4.6 - t * 1.0;
      for (let w = -rad; w <= rad; w += 0.55) {
        const u = w / rad;
        const lit = 0.62 - u * 0.48 + (t < 0.1 ? 0.15 : 0);
        put(px + nx * w, py + ny * w, sample(STICK, lit, 0));
      }
    }
    // Turned wool/ivory wooden mallet head
    const r = 9.0;
    for (let dy2 = -r; dy2 <= r; dy2++) {
      for (let dx2 = -r; dx2 <= r; dx2++) {
        const d2 = (dx2 * dx2 + dy2 * dy2) / (r * r);
        if (d2 > 1) continue;
        const lit = 0.25 + 0.74 * Math.max(0, -0.45 * dx2 / r - 0.55 * dy2 / r + 0.68 * Math.sqrt(1 - d2));
        put(x1 + dx2, y1 + dy2, sample(HEAD, lit, bayer(Math.round(x1 + dx2), Math.round(y1 + dy2)) * 0.1));
      }
    }
    put(x1 - 3, y1 - 3, W); put(x1 - 2, y1 - 3, W);
    commit(LINE_DARK, LINE_LIT);
  }

  function drawDrum(cx, cy, rx, ry, h, squash, hitL, hitR) {
    const erx = rx + squash * 1.8;
    const ery = ry - squash * 0.45;
    const topY = cy + squash * 1.8;
    const botY = topY + h - squash * 2.0;

    // Drum body cylinder with vintage pewter rolled hoops, riveted lugs & red/gold sawtooth wrap
    for (let x = Math.floor(cx - erx); x <= Math.ceil(cx + erx); x++) {
      const u = (x - cx) / erx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yT = topY + z * ery;
      const yB = botY + z * ery;
      const ang = Math.asin(clamp(u, -1, 1));
      const lit = 0.24 + 0.74 * Math.max(0, -0.48 * u + 0.68 * z) + (u > 0.64 ? 0.12 : 0);

      for (let y = Math.floor(yT); y <= Math.ceil(yB); y++) {
        const v = (y - yT) / Math.max(1, yB - yT);
        let c;
        if (v < 0.16 || v > 0.84) {
          // Rolled pewter tin rim hoops with vertical specular sheen & tiny rivets
          const rimLit = lit + (v < 0.08 ? 0.16 : v > 0.92 ? -0.14 : 0);
          c = sample(TIN, rimLit, bayer(x, y) * 0.1);
          const rivPhase = ang * 4.5;
          const nearRiv = Math.abs(rivPhase - Math.round(rivPhase)) < 0.095;
          if (nearRiv && ((v > 0.05 && v < 0.11) || (v > 0.89 && v < 0.95))) c = LINE_DARK;
        } else {
          // Painted vintage tin red & yellow chevron pennant pattern
          const bv = (v - 0.16) / 0.68;
          const phase = ((ang + Math.PI) / (Math.PI * 0.25)) % 2;
          const tooth = 0.08 + 0.84 * Math.abs(phase - 1);
          const isYel = bv < tooth;
          const grain = (hash(x, y) - 0.5) * 0.03;
          c = sample(isYel ? YEL : RED, lit + grain, bayer(x, y) * 0.12);
          // Crisp dark painted seam along sawtooth teeth
          if (Math.abs(bv - tooth) < 0.032) c = mix(LINE_DARK, isYel ? YEL[0] : RED[0], 0.35);
          // Gold bead dot near tip of each pennant triangle
          if (Math.abs(phase - 1) < 0.12 && Math.abs(bv - 0.84) < 0.06) c = YEL[5];
          // Vertical tin gloss highlight stripe on left shoulder
          if (u > -0.52 && u < -0.36) c = mix(c, W, 0.36);
        }
        put(x, y, c);
      }
    }

    // Small raised tin tuning lug rods along the cylinder curve
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.54;
      const lx = Math.round(cx + Math.sin(a) * (erx * 0.96));
      const yT = topY + Math.cos(a) * ery + 5;
      const yB = botY + Math.cos(a) * ery - 5;
      for (let y = Math.floor(yT); y <= Math.ceil(yB); y++) {
        put(lx, y, TIN[4]); put(lx + 1, y, TIN[1]);
      }
    }

    // Stretched calfskin/parchment drumhead ellipse with subtle organic grain & strike ripples
    const y0 = Math.floor(topY - ery - 1), y1 = Math.ceil(topY + ery + 1);
    const x0 = Math.floor(cx - erx - 1), x1 = Math.ceil(cx + erx + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / erx, dy = (y - topY) / ery;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        if (d > 0.855) {
          const rimLit = 0.64 - dx * 0.34 - dy * 0.28 + (d > 0.94 ? -0.14 : 0.08);
          put(x, y, sample(TIN, rimLit, bayer(x, y) * 0.08));
        } else {
          const pGrain = (noise(x * 0.26, y * 0.26) - 0.5) * 0.07;
          let lit = 0.86 - dx * 0.14 - dy * 0.15 + pGrain;
          if (d > 0.72) lit -= (d - 0.72) * 1.1; // cast rim shadow
          let c = sample(HEAD, lit, bayer(x, y) * 0.1);
          // Delicate concentric hit ripple rings on parchment head
          if (hitL > 0) {
            const hd = Math.hypot(x - (cx - 23), (y - (topY + 2)) * 2.1);
            if (Math.abs(hd - (1 - hitL) * 24) < 2.2) c = W;
          }
          if (hitR > 0) {
            const hd = Math.hypot(x - (cx + 23), (y - (topY + 2)) * 2.1);
            if (Math.abs(hd - (1 - hitR) * 24) < 2.2) c = W;
          }
          put(x, y, c);
        }
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawNote(cx, cy) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 3; dx++) {
        if ((dx + 1) * (dx + 1) / 14 + dy * dy / 9 <= 1) put(cx + dx, cy + dy, NOTE);
      }
    }
    for (let k = 0; k <= 14; k++) {
      put(cx + 2, cy - k, NOTE);
      put(cx + 3, cy - k, mix(NOTE, W, 0.25));
    }
    for (let k = 0; k <= 6; k++) {
      put(cx + 3 + k, cy - 14 + k * 0.65, NOTE);
      put(cx + 3 + k, cy - 13 + k * 0.65, NOTE);
    }
    commit(rgb("#8c5e14"), rgb("#8c5e14"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const beatL = f % 24;
    const beatR = (f + 12) % 24;
    const liftL = beatL < 5 ? (beatL / 5) : beatL < 14 ? (1 - Math.sin(((beatL - 5) / 9) * Math.PI * 0.5)) : 0;
    const liftR = beatR < 5 ? (beatR / 5) : beatR < 14 ? (1 - Math.sin(((beatR - 5) / 9) * Math.PI * 0.5)) : 0;
    const hitL = beatL < 7 ? (1 - beatL / 7) : 0;
    const hitR = beatR < 7 ? (1 - beatR / 7) : 0;
    const squash = Math.max(hitL, hitR) * 4.2;

    drawDrum(82, 79, 55.0, 26.2, 46.0, squash, hitL, hitR);
    drawStick(24, 30 - liftL * 6, 59, 79 - (1 - hitL) * 23);
    drawStick(140, 30 - liftR * 6, 105, 79 - (1 - hitR) * 23);

    if (hitL > 0.25) {
      drawNote(36, 46 - Math.round((1 - hitL) * 14));
      put(51, 61, RING); put(52, 60, W); put(64, 58, RING); put(65, 58, W);
      commit(rgb("#8a5f26"), rgb("#8a5f26"));
    }
    if (hitR > 0.25) {
      drawNote(126, 44 - Math.round((1 - hitR) * 14));
      put(99, 58, RING); put(100, 58, W); put(112, 60, RING); put(113, 61, W);
      commit(rgb("#8a5f26"), rgb("#8a5f26"));
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_drum_hi;
},
function(){
const toy_duck_pull_toy_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const DUCK = [
    "#754108", "#a8640c", "#d99214", "#f5bd25", "#ffd64a", "#ffea8a", "#fff7c7"
  ].map(rgb);
  const WING = ["#824d0b", "#b87816", "#e0a524", "#f7cc4a", "#ffe994"].map(rgb);
  const BEAK = ["#6b1a0c", "#a63112", "#db521a", "#f77d2c", "#ffb566"].map(rgb);
  const PLINTH = ["#3d2010", "#63361c", "#8f532c", "#ba7a47", "#deab76"].map(rgb);
  const RED = ["#3d0917", "#6b1122", "#9e1c2e", "#d42d38", "#f2584d", "#ff9687"].map(rgb);
  const BRASS = [rgb("#996518"), rgb("#e3b038"), rgb("#fff09e")];
  const BLUSH = rgb("#ff9499");
  const PUFF = [rgb("#c9dcf2"), rgb("#edf5ff"), rgb("#ffffff")];
  const LINE_DARK = rgb("#331b21");
  const LINE_LIT = rgb("#6e4334");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function paintedEll(cx, cy, rx, ry, rot, ramp, gloss) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry) + 2);
    const y0 = Math.max(6, Math.floor(cy - pad)), y1 = Math.min(N - 7, Math.ceil(cy + pad));
    const x0 = Math.max(6, Math.floor(cx - pad)), x1 = Math.min(N - 7, Math.ceil(cx + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        // Faint horizontal wooden carving grain peeking beneath glossy toy enamel
        const grain = (noise(x * 0.14, y * 0.42) - 0.5) * 0.06;
        let lit = 0.24 + 0.74 * Math.max(0, -0.42 * nx - 0.56 * ny + 0.70 * z) + grain;
        if (gloss && Math.hypot(nx + 0.36, ny + 0.42) < 0.34) lit += 0.22;
        let c = sample(ramp, lit, bayer(x, y) * 0.11);
        if (gloss && Math.hypot(nx + 0.38, ny + 0.44) < 0.12) c = mix(c, W, 0.75);
        put(x, y, c);
      }
    }
  }

  function drawWheel(cx, cy, r, spin, isBack) {
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        let c;
        if (d < 0.26) {
          c = BRASS[dx < 0 && dy < 0 ? 2 : dx > 0 && dy > 0 ? 0 : 1];
        } else {
          const ang = Math.atan2(dy, dx) + spin;
          let lit = (isBack ? 0.12 : 0.30) + 0.66 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.68 * Math.sqrt(1 - d2));
          if (!isBack && d > 0.42 && d < 0.78 && Math.sin(ang * 4) > 0.66) lit -= 0.38;
          if (!isBack && d > 0.78 && d < 0.90) lit += 0.08;
          c = sample(RED, lit, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.1);
          if (!isBack && d > 0.72 && dx < 0 && dy < 0 && Math.hypot(dx + r * 0.45, dy + r * 0.45) < r * 0.3) c = mix(c, W, 0.55);
        }
        put(cx + dx, cy + dy, c);
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawPullCord(x0, y0, phase) {
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const sx = x0 + t * 33;
      const sy = y0 - t * 14 + Math.sin(t * Math.PI * 2 - phase) * 4.8 * Math.sin(t * Math.PI);
      put(sx, sy, RED[3]); put(sx, sy - 1, RED[4]); put(sx, sy + 1, RED[1]);
    }
    paintedEll(x0 + 34, y0 - 14, 5.2, 5.2, 0, PLINTH, true);
    commit(LINE_DARK, LINE_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const spin = p * 3;
    const bob = Math.abs(Math.sin(p * 2)) * 3.2;
    const nod = Math.sin(p * 2 - 0.6) * 5.6;

    // Rear red wheels
    drawWheel(48, 121, 12.2, spin, true);
    drawWheel(94, 121, 12.2, spin, true);

    // Braided scarlet pull cord & wooden bead knob
    drawPullCord(112, 114 - bob, p * 2);

    // Beveled hardwood plinth base platform
    for (let y = 104; y <= 118; y++) {
      for (let x = 24; x <= 114; x++) {
        const dx = Math.max(0, Math.abs(x - 69) - 39);
        const dy = Math.max(0, Math.abs(y - 111) - 3);
        if (dx * dx + dy * dy > 4.6 * 4.6) continue;
        const grain = (noise(x * 0.14, y * 0.65) - 0.5) * 0.14;
        const lit = 0.72 - (y - 104) * 0.045 + grain;
        put(x, y - bob * 0.5, sample(PLINTH, lit, bayer(x, y) * 0.1));
      }
    }
    commit(LINE_DARK, LINE_LIT);

    // Sculpted yellow duck body, curled tail & arching neck
    const by = 86 - bob;
    paintedEll(30, by - 9, 14.8, 10.2, -0.58, DUCK, true);
    paintedEll(63, by, 35.0, 24.8, -0.06, DUCK, true);
    paintedEll(85, by - 12 + nod * 0.5, 15.2, 22.0, 0.25, DUCK, true);
    commit(LINE_DARK, LINE_LIT);

    // Carved overlapping scalloped wing feathers
    paintedEll(60, by + 2.5, 20.5, 12.5, 0.18, WING, false);
    for (let k = 0; k < 3; k++) {
      const fx = 50 + k * 7, fy = by + 1 + k * 1.4;
      for (let a = -0.6; a <= 1.2; a += 0.12) {
        put(fx + Math.cos(a) * 6, fy + Math.sin(a) * 4, k === 2 ? WING[0] : WING[4]);
      }
    }
    commit(LINE_DARK, LINE_LIT);

    // Glossy tangerine carved beak & head
    const hx = 91 + nod * 0.45, hy = 52 + nod - bob;
    paintedEll(hx + 17.5, hy + 5.8, 14.5, 7.6, 0.12, BEAK, true);
    for (let k = 0; k <= 12; k++) {
      put(hx + 9 + k * 1.4, hy + 6.5 + k * 0.15, BEAK[0]);
    }
    commit(LINE_DARK, LINE_LIT);

    paintedEll(hx, hy, 22.8, 20.8, 0.08, DUCK, true);
    // Cute twin hair tufts on crown
    paintedEll(hx - 3.5, hy - 19.5, 5.2, 6.8, -0.4, DUCK, false);
    paintedEll(hx + 3.0, hy - 20.5, 4.6, 5.8, 0.3, DUCK, false);
    // Rosy cheek dot
    paintedEll(hx + 1.5, hy + 7.2, 6.2, 4.2, 0, [BLUSH, mix(BLUSH, W, 0.3)], false);
    // Shiny black glass button eye
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dy * dy <= 23) put(hx + 7.6 + dx, hy - 2.0 + dy, LINE_DARK);
      }
    }
    put(hx + 6.0, hy - 4.0, W); put(hx + 7.0, hy - 4.0, W);
    commit(LINE_DARK, LINE_LIT);

    // Front red spoked wheels with polished brass hub caps
    drawWheel(38, 124, 14.8, spin, false);
    drawWheel(86, 124, 14.8, spin, false);

    // Tiny rolling dust puff behind rear wheel
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48;
      if (k < 0.6) {
        const px = 21 - k * 11, py = 124 - k * 16;
        const r = Math.sin((k / 0.6) * Math.PI) * 5.8;
        if (r > 2.0) {
          paintedEll(px, py, r, r, 0, PUFF, false);
          commit(rgb("#5e7ba6"), rgb("#7d9dc9"));
        }
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_duck_pull_toy_hi;
},
function(){
const toy_bubble_wand_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const PINK = [
    "#5c1238", "#8f2259", "#bf3777", "#e85999", "#ff8ac0", "#ffc2de", "#fff0f7"
  ].map(rgb);
  const FILM = [rgb("#9ef0ff"), rgb("#f7c2ff"), rgb("#baffdf"), rgb("#fff7ad")];
  // Thin-film iridescent soap bubble rainbow palette
  const IRID = [
    rgb("#62ebff"), rgb("#94ffd6"), rgb("#fff28c"), rgb("#ffaae0"), rgb("#baa8ff"), rgb("#73d5ff")
  ];
  const SHEEN = rgb("#edf9ff");
  const LINE_WAND = rgb("#471230");
  const LINE_WAND_LIT = rgb("#8f3462");
  const LINE_BUB = rgb("#475899");
  const LINE_BUB_LIT = rgb("#7e92cf");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function starRatio(px, py, rOut, rIn, rot) {
    const ang = Math.atan2(py, px) - rot + Math.PI * 0.5;
    const sec = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const u = Math.abs(sec - half) / half;
    const edge = rIn + (rOut - rIn) * Math.pow(u, 1.25);
    return Math.hypot(px, py) / edge;
  }

  function drawWand(sway, filmPhase) {
    const hx0 = 24, hy0 = 140;
    const hx1 = 62 + sway * 0.45, hy1 = 96;
    const dx = hx1 - hx0, dy = hy1 - hy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    // Pearlescent candy-stripe twisted wand handle with rounded pommel base
    for (let s = 0; s <= len; s += 0.55) {
      const px = hx0 + ux * s, py = hy0 + uy * s;
      const rad = 5.8 + (s < 11 ? 3.2 * Math.sin((s / 11) * Math.PI * 0.7) : 0);
      for (let w = -rad; w <= rad; w += 0.55) {
        const u = w / rad;
        const twist = Math.sin(s * 0.36 + u * 2.4) > 0;
        let lit = (twist ? 0.55 : 0.78) - u * 0.38;
        if (Math.abs(u + 0.45) < 0.18) lit += 0.22;
        put(px + nx * w, py + ny * w, sample(PINK, lit, bayer(Math.round(px + nx * w), Math.round(py + ny * w)) * 0.1));
      }
    }

    // Beveled 5-pointed star bubble ring cradling shimmering translucent soap film
    const sx = 69 + sway, sy = 77;
    const rot = -0.25 + sway * 0.025;
    const rOut = 29.8, rIn = 15.2;
    for (let y = Math.floor(sy - 31); y <= Math.ceil(sy + 31); y++) {
      for (let x = Math.floor(sx - 31); x <= Math.ceil(sx + 31); x++) {
        const sd = starRatio(x - sx, y - sy, rOut, rIn, rot);
        if (sd > 1.03) continue;
        if (sd >= 0.63) {
          let lit = 0.72 - ((x - sx) * 0.017 + (y - sy) * 0.019);
          // Rounded plastic rim highlight ridge along center of star bar
          const rimMid = 1 - Math.abs(sd - 0.83) / 0.20;
          lit += rimMid * 0.22;
          put(x, y, sample(PINK, lit, bayer(x, y) * 0.1));
        } else {
          // Subtle swirling soap film inside star opening (solid dithered bands — zero alpha!)
          const wave = Math.sin((x + y) * 0.17 + filmPhase) + Math.cos((x - y) * 0.13 - filmPhase);
          if (wave > 1.05) put(x, y, FILM[0]);
          else if (wave < -1.05) put(x, y, FILM[1]);
          else if (wave > 0.4 && ((x + y) & 1) === 0) put(x, y, FILM[2]);
          else if (Math.abs((x - sx) + (y - sy)) < 3.0 && ((x + y) & 1) === 0) put(x, y, W);
        }
      }
    }
    commit(LINE_WAND, LINE_WAND_LIT);
  }

  // Iridescent soap bubble rendered with crisp rainbow rim, curved reflection & soft bounce sheen
  function drawBubble(cx, cy, r, wobble, phase, tint) {
    if (r < 4) return;
    const rx = r * (1 + wobble), ry = r * (1 - wobble * 0.8);
    const irx = Math.ceil(rx + 1), iry = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - iry); y <= Math.ceil(cy + iry); y++) {
      for (let x = Math.floor(cx - irx); x <= Math.ceil(cx + irx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.72) {
          // Flowing thin-film spectral rainbow interference rim
          const ang = Math.atan2(dy, dx) + phase + tint;
          const t = ((((ang + Math.PI) / (Math.PI * 2)) * IRID.length) % IRID.length + IRID.length) % IRID.length;
          const i0 = Math.floor(t), i1 = (i0 + 1) % IRID.length;
          let c = mix(IRID[i0], IRID[i1], t - i0);
          if (d > 0.88 && dx < 0.1 && dy < 0.1) c = mix(c, W, 0.72);
          else if (d < 0.79 && ((x + y) & 1) === 0) continue; // airy stippled fade inward!
          put(x, y, c);
        } else {
          // Curved crisp glossy specular reflection top-left
          const spA = Math.hypot(dx + 0.38, dy + 0.38);
          if (r >= 9 && spA < 0.24 && Math.hypot(dx + 0.28, dy + 0.28) > 0.11) put(x, y, W);
          else if (r >= 9 && Math.hypot(dx + 0.42, dy + 0.16) < 0.08) put(x, y, W);
          // Secondary smaller opposite bottom-right caustic glint
          else if (r >= 12 && Math.hypot(dx - 0.38, dy - 0.36) < 0.13) put(x, y, W);
          // Very light dithered sheen inside lower rim for spherical volume
          else if (r >= 10 && d > 0.48 && dx > 0 && dy > 0 && (((x + y) & 1) === 0) && bayer(x, y) > 0) put(x, y, SHEEN);
        }
      }
    }
    commit(LINE_BUB, LINE_BUB_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const sway = Math.sin(p) * 4.2;

    drawWand(sway, p * 2);

    drawBubble(121 + Math.sin(p) * 4.6, 40 + Math.cos(p) * 5.0, 21.0, Math.sin(p * 2) * 0.06, p, 0);
    drawBubble(90 + Math.cos(p) * 4.2, 27 + Math.sin(p) * 4.2, 11.4, Math.cos(p * 2) * 0.07, -p, 2.2);
    drawBubble(134 + Math.sin(p + 1.5) * 4.2, 82 + Math.cos(p + 1.5) * 5.0, 13.6, Math.sin(p * 2 + 1.2) * 0.07, p + 1.4, 3.6);

    const u4 = ((f + 10) % 48) / 48;
    const b4x = 90 + u4 * 22;
    const b4y = 77 - u4 * 22 + Math.sin(u4 * Math.PI * 2) * 3.5;
    const b4r = 4.6 + Math.sin(u4 * Math.PI) * 5.2;
    if (b4r > 4.2) drawBubble(b4x, b4y, b4r, 0.04, p * 2, 1.0);

    const g = (f - 4 + 48) % 48;
    if (g < 8) {
      const r = [0, 3, 5, 6, 4, 2, 0, 0][g];
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          put(47 + i, 40, Math.abs(i) === r ? IRID[0] : W);
          put(47, 40 + i, Math.abs(i) === r ? IRID[0] : W);
        }
        commit(LINE_BUB_LIT, LINE_BUB_LIT);
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_bubble_wand_hi;
},
function(){
const toy_paper_airplane_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const P_TOP = ["#ccdcf2", "#dfeafa", "#eff5ff", "#fafcff", "#ffffff"].map(rgb);
  const P_MID = ["#82a0cf", "#9cb8e3", "#b9cff0", "#d4e4fa"].map(rgb);
  const P_SH = ["#4b6696", "#6280b3", "#7d9bc9", "#9ab4db"].map(rgb);
  const P_DK = ["#2d3f66", "#3d5380", "#516b9c"].map(rgb);
  const WIND = [rgb("#2e8ce6"), rgb("#63c4ff"), rgb("#b0ebff"), rgb("#e6f8ff"), rgb("#ffffff")];
  const LINE_P = rgb("#243359");
  const LINE_P_LIT = rgb("#647fa8");
  const LINE_W = rgb("#275b9e");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function tri(a, b, c, colorFn) {
    const minX = Math.max(6, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(N - 7, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(6, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(N - 7, Math.ceil(Math.max(a[1], b[1], c[1])));
    function cross(px, py, x0, y0, x1, y1) {
      return (px - x0) * (y1 - y0) - (py - y0) * (x1 - x0);
    }
    const area = cross(c[0], c[1], a[0], a[1], b[0], b[1]);
    if (Math.abs(area) < 0.05) return;
    const s = area > 0 ? 1 : -1;
    const invA = 1 / Math.abs(area);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e0 = cross(x, y, a[0], a[1], b[0], b[1]) * s;
        const e1 = cross(x, y, b[0], b[1], c[0], c[1]) * s;
        const e2 = cross(x, y, c[0], c[1], a[0], a[1]) * s;
        if (e0 >= -0.3 && e1 >= -0.3 && e2 >= -0.3) {
          put(x, y, colorFn(x, y, e2 * invA, e0 * invA));
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      put(x, y, c);
      if (w >= 2) { put(x, y + 1, c); }
    }
  }

  function drawRibbonTrail(x0, y0, len, amp, phase, thick) {
    const steps = 84;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 - t * len;
      const y = y0 + t * (len * 0.56) + Math.sin(t * 4.6 - phase) * amp * Math.sin(t * Math.PI);
      const r = thick * Math.sin(t * Math.PI * 0.92 + 0.14);
      if (r < 0.7) continue;
      for (let w = -r; w <= r; w += 0.55) {
        const uw = w / r;
        let c;
        if (uw < -0.35) c = t > 0.72 ? WIND[2] : WIND[4];
        else if (uw < 0.15) c = t > 0.65 ? WIND[1] : WIND[3];
        else if (uw < 0.6) c = WIND[1];
        else c = WIND[0];
        put(x, y + w, c);
      }
    }
    commit(LINE_W, rgb("#4e94d4"));
  }

  function drawPlane(cx, cy, pitch, roll) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    function xf(lx, ly) {
      return [cx + lx * cp - ly * sp, cy + lx * sp + ly * cp];
    }

    const nose = xf(52, -2);
    const tailL = xf(-35, -31 + roll * 3.0);
    const foldL = xf(-31, -2);
    const keelB = xf(-26, 24.5);
    const foldR = xf(-28, 7.6);
    const tailR = xf(-21, 27 - roll * 2.2);

    // Subtle laid-paper fiber texture helper
    const fiber = (x, y) => ((y & 3) === 0 ? 0.025 : 0) + (hash(x, y) - 0.5) * 0.03;

    // Deep underside folded inner pocket
    tri(nose, keelB, foldR, (x, y, u, v) => {
      const lit = 0.25 + (1 - u - v) * 0.36 + (v < 0.25 ? 0.25 : 0) + fiber(x, y);
      return sample(P_DK, lit, bayer(x, y) * 0.1);
    });
    // Left inner keel wall in cool sky ambient shadow
    tri(nose, foldL, keelB, (x, y, u, v) => {
      let lit = 0.38 + u * 0.32 + (v < 0.16 ? 0.22 : 0) + fiber(x, y);
      if (v > 0.85) lit -= 0.12;
      return sample(P_SH, lit, bayer(x, y) * 0.1);
    });
    commit(LINE_P, LINE_P_LIT);

    // Lower/right swept wing tilted downward catching soft cool light
    tri(nose, foldR, tailR, (x, y, u, v) => {
      const lit = 0.72 - v * 0.36 - u * 0.16 + fiber(x, y);
      return sample(P_MID, lit, bayer(x, y) * 0.1);
    });
    // Subtle cast wing shadow line onto crease
    seg(nose[0], nose[1], foldR[0], foldR[1], P_SH[0], 1);
    // Razor-sharp paper fold double-thickness edge along right wingtip
    seg(nose[0], nose[1], tailR[0], tailR[1], P_MID[3], 1);
    commit(LINE_P, LINE_P_LIT);

    // Sunlit upper-left main dart wing with subtle folded paper crease sheen
    tri(nose, tailL, foldL, (x, y, u, v) => {
      let lit = 0.86 - (u + v) * 0.32 + (v < 0.38 ? 0.18 : 0) + fiber(x, y);
      if (u < 0.08 || v < 0.06) return W;
      return sample(P_TOP, lit, bayer(x, y) * 0.09);
    });
    // Crisp bright paper edge highlight along leading edge & subtle shadow fold along center spine
    seg(nose[0], nose[1], tailL[0], tailL[1], W, 2);
    seg(nose[0], nose[1], foldL[0], foldL[1], P_MID[2], 1);
    commit(LINE_P, LINE_P_LIT);

    // Subtle gloss crease streak along upper nose ridge
    const g1 = xf(32, -10.5), g2 = xf(5, -16.5);
    seg(g1[0], g1[1], g2[0], g2[1], W, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const glideY = Math.sin(p) * 7.0;
    const glideX = Math.cos(p) * 2.2;
    const pitch = -0.34 + Math.cos(p) * 0.09;
    const roll = Math.sin(p * 2) * 1.1;

    const px = 94 + glideX, py = 63 + glideY;

    // Swirling multi-tier blue slipstream ribbons trailing behind nose and wingtips
    drawRibbonTrail(px - 37, py + 17, 45, 5.2, p * 2, 3.3);
    drawRibbonTrail(px - 28, py + 31, 33, 4.2, p * 2 + 1.4, 2.5);
    drawRibbonTrail(px - 42, py - 4, 28, 3.2, p * 2 + 2.6, 2.1);

    drawPlane(px, py, pitch, roll);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_paper_airplane_hi;
},
function(){
const play_chess_knight_w_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  // Warm carved Staunton alabaster/ivory marble palette
  const IV = [
    "#524135", "#735e4b", "#967f66", "#ba9f82",
    "#d4be9f", "#e8d7bd", "#f5ebd8", "#fdf9f0", "#ffffff"
  ].map(rgb);
  const FELT = [rgb("#452126"), rgb("#6e363c"), rgb("#8f4a50")];
  const GOLD_RIM = rgb("#ffe385");
  const EYE = rgb("#211626");
  const LINE_IV = rgb("#362621");
  const LINE_IV_LIT = rgb("#7a6552");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function polyFill(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      minY = Math.min(minY, Math.floor(q[1]));
      maxY = Math.max(maxY, Math.ceil(q[1]));
    }
    for (let y = Math.max(6, minY); y <= Math.min(N - 7, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(6, Math.floor(xs[i]));
        const x1 = Math.min(N - 7, Math.ceil(xs[i + 1]));
        const span = Math.max(1, x1 - x0);
        for (let x = x0; x <= x1; x++) {
          put(x, y, shadeFn(x, y, (x - x0) / span));
        }
      }
    }
  }

  function line(p0, p1, c, w) {
    const n = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t;
      put(x, y, c);
      if (w >= 2) { put(x + 1, y, c); put(x, y + 1, c); }
    }
  }

  // Subtle carved ivory / alabaster marble veining
  function vein(x, y) {
    const w = noise(x * 0.06, y * 0.06) * 4.5;
    const v = Math.sin(x * 0.09 + y * 0.06 + w);
    return (v > 0.85 ? -0.09 : 0) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.04;
  }

  // Pre-bake multi-tiered lathe-turned Staunton pedestal with felt base pad
  const pedBuf = new Uint32Array(N * N);
  const pedMask = new Uint8Array(N * N);
  (function bakePedestal() {
    const cx = 82;
    const prof = [
      [104, 30.5], [108, 36.8], [113, 31.0], [118, 33.4],
      [125, 44.2], [132, 47.8], [139, 46.0], [146, 42.6]
    ];
    for (let y = 104; y <= 146; y++) {
      let half = 32;
      for (let i = 0; i < prof.length - 1; i++) {
        const [y0, w0] = prof[i], [y1, w1] = prof[i + 1];
        if (y >= y0 && y <= y1) {
          half = w0 + ((y - y0) / (y1 - y0)) * (w1 - w0);
          break;
        }
      }
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / Math.max(1, half);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lit = 0.22 + 0.74 * Math.max(0, -0.50 * u + 0.64 * z);
        if (y === 104 || y === 113 || y === 119 || y === 138) lit -= 0.24;
        if (y === 107 || y === 129 || y === 131) lit += 0.16;
        let c;
        if (y >= 143 && Math.abs(u) < 0.88) {
          // Deep burgundy baize felt pad beneath chess piece
          c = sample(FELT, 0.55 - u * 0.42 + (hash(x, y) - 0.5) * 0.12, 0);
        } else {
          c = sample(IV, lit + vein(x, y), bayer(x, y) * 0.11);
          if ((y === 106 || y === 129) && u < -0.05 && u > -0.62) c = mix(c, W, 0.82);
        }
        const i = y * N + x;
        pedBuf[i] = c; pedMask[i] = 1;
      }
    }
  })();

  function drawPedestal() {
    for (let y = 102; y <= 148; y++) {
      for (let x = 32; x <= 132; x++) {
        const i = y * N + x;
        if (!pedMask[i]) continue;
        tmp[i] = pedBuf[i]; mask[i] = 1;
      }
    }
    commit(LINE_IV, LINE_IV_LIT);
  }

  function drawHorseHead(px, py, tilt, gleamY) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [px + lx * ct - ly * st, py + lx * st + ly * ct];
    }

    // Layered carved mane locks fanning along arched neck crest
    const manePts = [
      xf(9, -73), xf(24, -68), xf(31, -58), xf(26, -51),
      xf(38, -42), xf(33, -35), xf(42, -26), xf(36, -16),
      xf(40, -7), xf(31, 2), xf(14, -2), xf(5, -33), xf(2, -61)
    ];
    polyFill(manePts, (x, y, u) => {
      let lit = 0.62 - u * 0.46 + vein(x, y);
      // Individual sculpted horizontal mane ridge locks
      lit += Math.sin((y - py) * 0.30) * 0.14;
      if (Math.abs(y - gleamY) < 4.5 && u < 0.5) lit += 0.28;
      return sample(IV, lit, bayer(x, y) * 0.12);
    });
    commit(LINE_IV, LINE_IV_LIT);

    // Rear alert pointed ear
    polyFill([xf(0, -64), xf(7, -87), xf(16, -64)], (x, y, u) => IV[u < 0.45 ? 3 : 1]);
    commit(LINE_IV, LINE_IV_LIT);

    // Main sculpted alabaster stallion neck, cheek & proud arched snout
    const neckPts = [
      xf(-31, 2), xf(-26, -16), xf(-12, -31), xf(-16, -35),
      xf(-28, -30), xf(-40, -26), xf(-50, -31), xf(-52, -40),
      xf(-45, -47), xf(-28, -59), xf(-14, -68), xf(-5, -87),
      xf(7, -66), xf(21, -52), xf(28, -31), xf(26, -7), xf(28, 2)
    ];
    polyFill(neckPts, (x, y, u) => {
      let lit = 0.84 - u * 0.54 + vein(x, y);
      if (y - py > -14 && u > 0.36) lit -= 0.12;
      if (Math.abs(y - gleamY) < 4.2 && u < 0.42) return mix(IV[8], W, 0.85);
      // Subtle sculpted hollow shadow along underside of jawbone
      const lx = (x - px) * ct + (y - py) * st;
      const ly = -(x - px) * st + (y - py) * ct;
      if (lx > -26 && lx < -6 && ly > -36 && ly < -26) lit -= 0.12;
      return sample(IV, lit, bayer(x, y) * 0.12);
    });

    // Chiseled facial planes: cheekbone crease, brow ridge highlight, chest curve highlight
    line(xf(-16, -40), xf(-29, -32), IV[2], 2);
    line(xf(-26, -56), xf(-11, -61), W, 2);
    line(xf(-21, -5), xf(-12, -24), W, 2);
    line(xf(-16, -3), xf(0, -18), IV[6], 1);

    // Carved bridle/mane crest groove lines
    line(xf(2, -62), xf(14, -48), IV[2], 1);
    line(xf(8, -42), xf(18, -22), IV[2], 1);

    // Expressive carved dark eye with polished ivory glint
    const eye = xf(-24.5, -49.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3.2) put(eye[0] + dx, eye[1] + dy, EYE);
      }
    }
    put(eye[0] - 1, eye[1] - 1, W);
    // Subtle carved brow shadow above eye
    line(xf(-29, -53), xf(-20, -55), IV[3], 1);

    // Flared carved nostril & slight proud mouth groove
    const nos = xf(-43.5, -36.5);
    put(nos[0], nos[1], IV[0]); put(nos[0] + 1, nos[1], IV[0]);
    put(nos[0], nos[1] + 1, IV[1]); put(nos[0] + 2, nos[1], IV[2]);
    line(xf(-50, -32), xf(-37, -29.5), IV[1], 1);

    // Turned neck collar bead line joining pedestal cleanly
    line(xf(-26, -2), xf(26, -2), IV[1], 2);
    line(xf(-25, -4), xf(-2, -4), W, 1);
    commit(LINE_IV, LINE_IV_LIT);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) > ir * 0.6 ? GOLD_RIM : W;
      put(cx + i, cy, c); put(cx, cy + i, c);
    }
    commit(rgb("#91631e"), rgb("#91631e"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const nod = (Math.sin(p) * 0.5 + 0.5) * -0.125;
    const gleamY = ((f % 48) / 48) * 124 + 18;

    drawPedestal();
    drawHorseHead(82, 104, nod, gleamY);

    const a = (f - 10 + 48) % 48;
    if (a < 9) drawStar(39, 36, [0, 3, 5, 7, 7, 5, 3, 1, 0][a]);
    const b = (f - 32 + 48) % 48;
    if (b < 8) drawStar(127, 54, [0, 2, 4, 6, 5, 3, 1, 0][b]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_chess_knight_w_hi;
},
function(){
const play_poker_chips_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const RED = ["#470a18", "#731124", "#a81b2d", "#d92d38", "#f55249", "#ff8e7a"].map(rgb);
  const BLU = ["#09204a", "#103a7d", "#1859b0", "#2983e8", "#5eb2ff", "#a3d6ff"].map(rgb);
  const GRN = ["#09331f", "#105936", "#18824d", "#28b065", "#5ce092", "#a8f7c7"].map(rgb);
  const CRM = ["#7a849e", "#a7b3cc", "#d1daeb", "#ecf0f8", "#ffffff"].map(rgb);
  const GOLD = rgb("#ffe366");
  const LINE_DARK = rgb("#21182b");
  const LINE_LIT = rgb("#524563");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  // Heavy clay-composite casino chip with ribbed side edge, inlaid ivory edge-spots & diamond face
  function drawChip(cx, cy, rx, ry, h, pal, showTop, phaseRot) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    for (let x = x0; x <= x1; x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yT = cy + z * ry;
      const ang = Math.asin(clamp(u, -1, 1)) + phaseRot;
      const isSpot = Math.cos(ang * 4) > 0.62;
      const lit = 0.22 + 0.72 * Math.max(0, -0.50 * u + 0.66 * z);
      const yEnd = Math.ceil(yT + h);
      for (let y = Math.floor(yT); y <= yEnd; y++) {
        const clay = (hash(x, y) - 0.5) * 0.05;
        let c;
        if (y === yEnd) {
          c = LINE_DARK; // crisp seam contact shadow between stacked chips!
        } else {
          // Subtle molded vertical rim fluting ribs on clay chip edge
          const rib = Math.sin(ang * 24) * 0.045;
          const rimAO = y === yEnd - 1 ? -0.14 : (y === Math.floor(yT) ? 0.14 : 0);
          c = sample(isSpot ? CRM : pal, lit + rib + clay + rimAO, bayer(x, y) * 0.1);
        }
        put(x, y, c);
      }
    }

    if (showTop) {
      const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          const d = Math.hypot(dx, dy);
          if (d > 1) continue;
          const ang = Math.atan2(dy, dx) + phaseRot;
          const edgeSpot = d > 0.74 && Math.cos(ang * 8) > 0.54;
          const ringLine = d > 0.54 && d < 0.63;
          const innerRing = d > 0.45 && d < 0.49;
          const diam = (Math.abs(dx) * 1.4 + Math.abs(dy) * 1.4) < 0.34;
          const clay = (hash(x, y) - 0.5) * 0.045;
          let c;
          if (edgeSpot || ringLine || diam) {
            c = sample(CRM, 0.82 - dx * 0.22 - dy * 0.22 + clay, bayer(x, y) * 0.08);
            if (dx < -0.1 && dy < -0.1 && diam) c = W;
          } else if (innerRing) {
            c = mix(pal[0], pal[2], 0.4);
          } else {
            const lit = 0.68 - dx * 0.26 - dy * 0.22 + clay;
            c = sample(pal, lit, bayer(x, y) * 0.11);
          }
          // Bevel highlight around front-left rim lip
          if (d > 0.90 && dy < 0) c = dx < 0 ? pal[5] : pal[4];
          if (d > 0.90 && dy > 0 && d > 0.94) c = mix(c, W, 0.28);
          put(x, y, c);
        }
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawFlipChip(cx, cy, rx, ry, flipAng, pal) {
    const cF = Math.cos(flipAng);
    const absC = Math.abs(cF);
    const ery = Math.max(4.6, ry * absC + 5.6 * Math.abs(Math.sin(flipAng)));
    const thick = 8.2 + (1 - absC) * 3.4;
    if (absC < 0.28) {
      drawChip(cx, cy - 2, rx * 0.95, 5.2, thick, pal, true, flipAng);
    } else {
      drawChip(cx, cy, rx * (0.94 + 0.06 * absC), ery, 9.2, pal, true, flipAng * 2);
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) > ir * 0.6 ? GOLD : W;
      put(cx + i, cy, c); put(cx, cy + i, c);
    }
    commit(rgb("#91631c"), rgb("#91631c"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    // Back taller stack of blue & emerald casino chips
    const backStack = [BLU, GRN, BLU, GRN, BLU, GRN, BLU];
    for (let i = 0; i < backStack.length; i++) {
      const y = 123 - i * 11.2;
      drawChip(56, y, 34.0, 14.5, 11.2, backStack[i], i === backStack.length - 1, i * 0.25);
    }

    const bounce = (f >= 32 && f <= 37) ? Math.sin(((f - 32) / 5) * Math.PI) * 3.2 : 0;
    // Front stack of emerald, crimson & royal blue chips
    const frontStack = [GRN, RED, BLU, RED, GRN];
    for (let i = 0; i < frontStack.length; i++) {
      const y = 132 - i * 11.2 + bounce;
      drawChip(105, y, 34.6, 15.0, 11.2, frontStack[i], i === frontStack.length - 1, i * 0.3 + 0.4);
    }

    // Dynamic flipping crimson chip arcing gracefully onto front stack
    const topRestY = 132 - frontStack.length * 11.2 + bounce;
    if (f < 28) {
      const t = f / 28;
      const lift = Math.sin(t * Math.PI) * 32.0;
      const flipAng = t * Math.PI * 2;
      drawFlipChip(105, topRestY - lift, 34.6, 15.0, flipAng, RED);
      if (t > 0.32 && t < 0.72) {
        const r = [3, 5, 7, 5, 3][Math.floor(((t - 0.32) / 0.4) * 5)] || 3;
        drawStar(132, Math.round(topRestY - lift - 10), r);
      }
    } else {
      drawChip(105, topRestY, 34.6, 15.0, 11.2, RED, true, 0.2);
      if (f >= 33 && f <= 41) {
        const r = [2, 4, 6, 7, 5, 3, 1, 0, 0][f - 33];
        if (r >= 1) drawStar(77, 68, r);
      }
    }

    const a = (f - 18 + 48) % 48;
    if (a < 8) drawStar(32, 42, [0, 2, 4, 5, 5, 3, 1, 0][a]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_poker_chips_hi;
},
function(){
const play_roulette_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const MAHOG = ["#2b0f0a", "#4a1c12", "#6e2d1b", "#964326", "#bd6036", "#db8656"].map(rgb);
  const BRASS = ["#4a2206", "#783c0c", "#ab6214", "#d99220", "#f5c43b", "#ffe985", "#ffffff"].map(rgb);
  const RED_P = ["#4a0b17", "#801524", "#bd2330", "#e63e42"].map(rgb);
  const BLK_P = ["#12131c", "#212333", "#363a52", "#4e5370"].map(rgb);
  const GRN_P = ["#09361e", "#126337", "#1e9654", "#3ad178"].map(rgb);
  const TRACK = [rgb("#1a0c10"), rgb("#301614"), rgb("#4f271e"), rgb("#733d2d")];
  const BALL = ["#7a88a8", "#a8b6d4", "#d6e0f5", "#f0f5ff", "#ffffff"].map(rgb);
  const LINE_DARK = rgb("#261214");
  const LINE_LIT = rgb("#69392a");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function drawBowl(cx, cy, rx, ry, wheelAng) {
    const baseH = 22.5;
    // Outer lacquered mahogany bowl wall + brass lower trim band
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yT = cy + z * ry;
      const lit = 0.24 + 0.72 * Math.max(0, -0.52 * u + 0.65 * z);
      for (let y = Math.floor(yT); y <= Math.ceil(yT + baseH); y++) {
        const v = (y - yT) / baseH;
        const grain = (noise(x * 0.25, y * 0.14) - 0.5) * 0.12;
        if (v > 0.78) {
          put(x, y, sample(BRASS, lit + (v > 0.90 ? -0.14 : 0.1), bayer(x, y) * 0.1));
        } else {
          put(x, y, sample(MAHOG, lit + grain, bayer(x, y) * 0.12));
          if (u > -0.48 && u < -0.36 && v > 0.12 && v < 0.66) put(x, y, mix(MAHOG[5], W, 0.3));
        }
      }
    }

    // Bowl interior rings: mahogany rim, brass lip, sloped track, diamond frets, 18 pockets, center cone
    const pockets = 18;
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const ang = Math.atan2(dy, dx);
        const lit = 0.62 - dx * 0.34 - dy * 0.30;
        const grain = (noise(x * 0.16, y * 0.16) - 0.5) * 0.10;

        if (d > 0.87) {
          // Polished curved mahogany top rim
          let c = sample(MAHOG, lit + grain + (d > 0.94 ? 0.12 : 0), bayer(x, y) * 0.1);
          if (d > 0.92 && d < 0.96 && dx < 0.1 && dy < 0.1) c = mix(c, W, 0.25);
          put(x, y, c);
        } else if (d > 0.825) {
          put(x, y, sample(BRASS, lit + 0.16, bayer(x, y) * 0.08));
        } else if (d > 0.695) {
          // Sloped mahogany ball track with subtle specular sheen + diamond fret deflectors
          const td = (d - 0.695) / 0.13;
          let c = TRACK[td > 0.58 ? 0 : td < 0.22 ? 3 : td < 0.42 ? 2 : 1];
          // 8 gleaming brass diamond frets mounted around the track
          const da = ((ang / (Math.PI * 2)) * 8 + 8) % 1;
          if (Math.abs(da - 0.5) < 0.045 && Math.abs(td - 0.5) < 0.22) {
            c = BRASS[td < 0.5 ? 5 : 3];
          }
          put(x, y, c);
        } else if (d > 0.64) {
          put(x, y, sample(BRASS, lit + 0.1, bayer(x, y) * 0.08));
        } else if (d > 0.34) {
          // Rotating red / obsidian / emerald zero roulette pocket ring separated by brass dividers!
          const rel = ((ang - wheelAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const pos = (rel / (Math.PI * 2)) * pockets;
          const idx = Math.floor(pos);
          const frac = pos - idx;
          if (frac < 0.12 || frac > 0.88) {
            put(x, y, BRASS[d > 0.50 ? 3 : 5]);
          } else {
            const pal = idx === 0 ? GRN_P : (idx % 2 === 0 ? BLK_P : RED_P);
            const pLit = lit + 0.12 + (d > 0.54 ? -0.14 : 0.08);
            put(x, y, sample(pal, pLit, bayer(x, y) * 0.09));
            // Subtle glossy enamel highlight inside outer pocket bevel
            if (d > 0.58 && d < 0.62) put(x, y, mix(pal[3], W, 0.35));
          }
        } else {
          // Radial brushed brass center cone
          const brush = Math.cos(ang * 2 + 1.2) * 0.12;
          const cone = 0.58 - dx * 0.38 - dy * 0.34 + brush + (d > 0.28 ? -0.14 : 0.10);
          put(x, y, sample(BRASS, cone, bayer(x, y) * 0.08));
        }
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawTurret(cx, cy, wheelAng) {
    // Turned brass turret pedestal stem
    for (let y = Math.floor(cy - 21); y <= Math.ceil(cy + 2); y++) {
      const hw = y < cy - 12 ? 5.2 : 7.6;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        put(x, y, sample(BRASS, 0.66 - u * 0.44 + (Math.abs(u + 0.32) < 0.16 ? 0.22 : 0), 0));
      }
    }

    // 4 spinning cruciform brass handle arms with rounded turned finials
    for (let i = 0; i < 4; i++) {
      const a = wheelAng + i * Math.PI * 0.5;
      const ex = cx + Math.cos(a) * 24.5;
      const ey = (cy - 9) + Math.sin(a) * 16.5;
      const steps = 32;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = cx + (ex - cx) * t, py = (cy - 9) + (ey - (cy - 9)) * t;
        put(px, py - 1, s > steps - 6 ? BRASS[6] : BRASS[5]);
        put(px, py, BRASS[4]);
        put(px, py + 1, BRASS[2]);
        put(px, py + 2, BRASS[1]);
      }
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) {
            put(ex + dx, ey + dy, sample(BRASS, 0.68 - dx * 0.1 - dy * 0.12, 0));
          }
        }
      }
      put(ex - 1, ey - 1, W);
    }

    // Polished brass top finial knob sphere
    const ky = cy - 23;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d2 = (dx * dx + dy * dy) / 48;
        if (d2 > 1) continue;
        const lit = 0.28 + 0.72 * Math.max(0, -0.45 * dx / 7 - 0.55 * dy / 7 + 0.68 * Math.sqrt(1 - d2));
        put(cx + dx, ky + dy, sample(BRASS, lit, 0));
      }
    }
    put(cx - 2, ky - 2, W); put(cx - 1, ky - 2, W);
    commit(rgb("#3d1f0a"), rgb("#8a541a"));
  }

  function drawBall(bx, by) {
    const r = 6.8;
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1) continue;
        const lit = 0.24 + 0.76 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.68 * Math.sqrt(1 - d2));
        put(bx + dx, by + dy, sample(BALL, lit, 0));
      }
    }
    put(bx - 2, by - 2, W); put(bx - 1, by - 2, W); put(bx - 2, by - 1, W);
    commit(rgb("#2b324d"), rgb("#637299"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const wheelAng = p;
    const ballAng = -p * 2 + 0.5;
    const cx = 82, cy = 74;
    const rx = 64.5, ry = 49.0;

    drawBowl(cx, cy, rx, ry, wheelAng);

    const bx = cx + Math.cos(ballAng) * rx * 0.76;
    const by = cy + Math.sin(ballAng) * ry * 0.76;
    const inFront = Math.sin(ballAng) > 0;
    if (!inFront) drawBall(bx, by);
    drawTurret(cx, cy, wheelAng);
    if (inFront) drawBall(bx, by);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_roulette_mini_hi;
},
function(){
const play_bingo_cage_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const BRASS = ["#4a2306", "#783d0d", "#ab6314", "#d99322", "#f5c43b", "#ffe987", "#ffffff"].map(rgb);
  const MAHOG = ["#33140e", "#542416", "#7d3822", "#a85231", "#cc7247"].map(rgb);
  const BALLS = [
    ["#4f0a18", "#8f182a", "#d42b38", "#ff7266", "#ffd4cc"].map(rgb),
    ["#0c2863", "#184ca8", "#2b7de8", "#70bfff", "#d1ebff"].map(rgb),
    ["#6e4206", "#b3730e", "#eba814", "#ffe15c", "#fff7bd"].map(rgb),
    ["#0a4226", "#147844", "#24b062", "#6ee89e", "#c9ffde"].map(rgb)
  ];
  const LINE_B = rgb("#361b0b");
  const LINE_B_LIT = rgb("#855422");
  const SPARK = rgb("#fff08a");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function tube(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(2, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const ir = Math.ceil(r + 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x0 + dx * t, py = y0 + dy * t;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          const d2 = (ox * ox + oy * oy) / (r * r);
          if (d2 > 1) continue;
          const lit = 0.28 + 0.7 * Math.max(0, -0.45 * ox / r - 0.55 * oy / r + 0.65 * Math.sqrt(1 - d2));
          put(px + ox, py + oy, sample(ramp, lit, 0));
        }
      }
    }
  }

  function drawBall(cx, cy, r, pal) {
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1) continue;
        const lit = 0.22 + 0.76 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.68 * Math.sqrt(1 - d2));
        put(cx + dx, cy + dy, sample(pal, lit, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.1));
      }
    }
    // Tiny glossy white number medallion circle + specular dot
    const mx = cx + r * 0.18, my = cy + r * 0.18;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) put(mx + dx, my + dy, W);
      }
    }
    put(cx - r * 0.36, cy - r * 0.36, W);
    put(cx - r * 0.36 + 1, cy - r * 0.36, W);
    commit(rgb("#2b1621"), rgb("#5c3642"));
  }

  function drawStandAndChute() {
    // Beveled mahogany wooden plinth base
    for (let y = 128; y <= 141; y++) {
      for (let x = 22; x <= 125; x++) {
        const u = (y - 128) / 13;
        const grain = (noise(x * 0.14, y * 0.55) - 0.5) * 0.12;
        const lit = 0.76 - u * 0.60 + grain + (y === 128 ? 0.16 : 0);
        put(x, y, sample(MAHOG, lit, bayer(x, y) * 0.1));
      }
    }
    // Brass feet corner rivets
    for (const fx of [26, 121]) {
      put(fx, 134, BRASS[5]); put(fx + 1, 134, BRASS[3]);
    }
    // Curved sturdy A-frame brass stand legs
    tube(30, 130, 38, 68, 4.4, BRASS);
    tube(114, 130, 108, 68, 4.4, BRASS);
    // Decorative brass axle bearings
    for (const bx of [38, 108]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 28) put(bx + dx, 68 + dy, sample(BRASS, 0.66 - dx * 0.08 - dy * 0.1, 0));
        }
      }
    }
    commit(LINE_B, LINE_B_LIT);

    // Curved brass winner ball exit chute ramp
    for (let s = 0; s <= 44; s++) {
      const t = s / 44;
      const sx = 79 + t * 52;
      const sy = 107 + t * 23 - Math.sin(t * Math.PI) * 5.6;
      for (let w = -5.2; w <= 5.2; w += 0.6) {
        const lit = w < -1.5 ? 0.85 : w > 2.0 ? 0.25 : 0.62;
        put(sx, sy + w, sample(BRASS, lit, 0));
      }
    }
    commit(LINE_B, LINE_B_LIT);
  }

  function drawCageRim(cx, cy, R) {
    for (let i = 0; i <= 140; i++) {
      const a = (i / 140) * Math.PI * 2;
      const cos = Math.cos(a), sin = Math.sin(a);
      put(cx + cos * R, cy + sin * R, sin < 0 ? BRASS[4] : BRASS[2]);
      put(cx + cos * (R - 1.5), cy + sin * (R - 1.5), sin < -0.25 ? BRASS[6] : BRASS[4]);
      put(cx + cos * (R - 3.0), cy + sin * (R - 3.0), sin < -0.4 ? BRASS[5] : BRASS[3]);
      put(cx + cos * (R - 4.5), cy + sin * (R - 4.5), BRASS[1]);
    }
    commit(LINE_B, LINE_B_LIT);
  }

  function drawCageWires(cx, cy, R, rot, isFront) {
    const meridians = 6;
    for (let m = 0; m < meridians; m++) {
      const a = rot + (m / meridians) * Math.PI * 2;
      for (let i = 0; i <= 54; i++) {
        const lat = -Math.PI * 0.46 + (i / 54) * Math.PI * 0.92;
        const cr = Math.cos(lat) * (R - 3.4);
        const x = cx + Math.sin(a) * cr;
        const y = cy + Math.sin(lat) * (R - 3.4);
        const z = Math.cos(a) * Math.cos(lat);
        if ((z >= 0) !== isFront) continue;
        put(x, y, isFront ? (y < cy - 6 ? BRASS[6] : BRASS[4]) : BRASS[1]);
        put(x + 1, y, isFront ? BRASS[3] : BRASS[0]);
      }
    }
    for (const lat of [-0.46, 0.0, 0.46]) {
      const cr = Math.cos(lat) * (R - 3.4);
      const py = cy + Math.sin(lat) * (R - 3.4);
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        if ((Math.cos(a) >= 0) !== isFront) continue;
        put(cx + Math.sin(a) * cr, py, isFront ? (lat < 0 ? BRASS[5] : BRASS[3]) : BRASS[1]);
        put(cx + Math.sin(a) * cr, py + 1, isFront ? BRASS[2] : BRASS[0]);
      }
    }
    commit(LINE_B, LINE_B_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const cx = 73, cy = 68, R = 41.5;

    drawStandAndChute();

    // Side-mounted rotating brass crank & turned mahogany handle
    const crankY = 68 + Math.sin(p * 2) * 17.5;
    const crankX = 131 + Math.cos(p * 2) * 5.8;
    tube(108, 68, 126, 68, 3.4, BRASS);
    tube(126, 68, crankX, crankY, 3.6, BRASS);
    tube(crankX, crankY, crankX + 13, crankY, 5.0, MAHOG);
    commit(LINE_B, LINE_B_LIT);

    drawCageRim(cx, cy, R);
    drawCageWires(cx, cy, R, p * 2, false);

    // 7 glossy enamel bingo balls tumbling dynamically inside cage
    const seeds = [
      { ph: 0.0, r: 21.5, col: 0, sp: 2 },
      { ph: 1.2, r: 24.8, col: 1, sp: 2 },
      { ph: 2.3, r: 20.0, col: 2, sp: 2 },
      { ph: 3.4, r: 23.8, col: 3, sp: 2 },
      { ph: 4.5, r: 14.5, col: 1, sp: 2 },
      { ph: 5.3, r: 26.5, col: 2, sp: 2 },
      { ph: 0.6, r: 11.2, col: 0, sp: 2 }
    ];
    for (let i = 0; i < seeds.length; i++) {
      const b = seeds[i];
      const ang = p * b.sp + b.ph;
      const bounce = Math.abs(Math.sin(p * 2 + b.ph * 1.4)) * 8.2;
      const bx = cx + Math.sin(ang) * b.r * 0.85;
      const by = cy + 15.2 + Math.cos(ang * 1.5) * 10.5 - bounce;
      drawBall(bx, by, 10.0, BALLS[b.col]);
    }

    drawCageWires(cx, cy, R, p * 2, true);
    drawCageRim(cx, cy, R);

    // Winning glossy crimson ball rolling out down the brass chute & bouncing cheerfully
    const popT = f / 48;
    if (popT < 0.72) {
      const u = popT / 0.72;
      let ox, oy;
      if (u < 0.45) {
        const s = u / 0.45;
        ox = 84 + s * 42;
        oy = 107 + s * 17.5 - Math.sin(s * Math.PI) * 5.8;
      } else {
        const s = (u - 0.45) / 0.55;
        ox = 126 + s * 12;
        oy = 124.5 - Math.abs(Math.sin(s * Math.PI * 1.6)) * 15.0 * (1 - s * 0.35);
      }
      drawBall(ox, oy, 11.0, BALLS[0]);
      if (u > 0.42 && u < 0.72) {
        const r = [3, 5, 7, 5, 2][Math.floor(((u - 0.42) / 0.3) * 5)] || 2;
        const sx = Math.round(ox + 7), sy = Math.round(oy - 16);
        for (let i = -r; i <= r; i++) {
          put(sx + i, sy, Math.abs(i) > r * 0.6 ? SPARK : W);
          put(sx, sy + i, Math.abs(i) > r * 0.6 ? SPARK : W);
        }
        commit(rgb("#91631c"), rgb("#91631c"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_bingo_cage_hi;
}
]);

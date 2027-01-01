window.pixelBatch("9011-hi",[
function(){
const stat_fountain_pen_blue_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const NAVY = ["#0d1530", "#16244f", "#203673", "#2d4c96", "#3f65b8", "#5a82d4", "#82a8ea", "#b8d2f8", "#edf4ff"].map(hex);
  const GOLD = ["#4f2b09", "#7c470e", "#ab6814", "#d68e1f", "#f2b838", "#ffda68", "#fff1a8", "#ffffff"].map(hex);
  const GRIP = ["#111524", "#1d2438", "#2d3752", "#435070", "#617092"].map(hex);
  const INK_DROP = ["#102d7a", "#1e52bd", "#3c80e8", "#7db8ff", "#ffffff"].map(hex);
  const INK_D = hex("#0f1428");
  const INK_M = hex("#263050");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Oriented along diagonal axis: u=-68 (nib tip bottom-left) to u=+70 (barrel end top-right)
  const cx = 82, cy = 83;
  const ax = 0.7071, ay = -0.7071; // unit vector pointing toward barrel end (top-right)
  const px = -ay, py = ax;         // perpendicular unit vector (pointing down-right)

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=barrel, 2=gold, 3=grip, 4=nib

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ax + dy * ay; // along pen axis
      const v = dx * px + dy * py; // across pen width (- = lit top-left, + = shadow bottom-right)
      const i = y * N + x;

      // 1. Sculpted 18K Gold Nib (u = -78..-34)
      if (u >= -78 && u <= -34) {
        let halfW;
        if (u < -52) {
          const t = (u + 78) / 26;
          halfW = 1.1 + Math.pow(t, 0.88) * 12.2;
        } else {
          const t = (u + 52) / 18;
          halfW = 13.3 - t * t * 3.8;
        }
        if (Math.abs(v) <= halfW) {
          const vn = v / Math.max(1, halfW);
          const nz = Math.sqrt(Math.max(0, 1 - vn * vn * 0.72));
          let l = 0.24 + nz * 0.44 - vn * 0.24 + ((u + 78) / 44) * 0.08;
          if (vn > -0.58 && vn < -0.22) l += 0.22;
          const distEdge = halfW - Math.abs(v);
          if (distEdge > 2.2 && distEdge < 3.4 && u > -70 && u < -39) l -= 0.34;
          if (Math.abs(v) < 0.75 && u < -47) l = 0.08;
          const bd = Math.hypot((u + 46) / 2.7, v / 2.7);
          if (bd < 1.0) {
            base[i] = INK_D;
            tag[i] = 4;
            continue;
          }
          if (u < -72) {
            base[i] = v < 0 ? GOLD[7] : GOLD[5];
            tag[i] = 4;
            continue;
          }
          base[i] = pick(GOLD, l, x, y, 0.36);
          tag[i] = 4;
          continue;
        }
      }

      // 2. Stepped grip section + ribbed ebonite feed collar (u = -35..-15)
      if (u >= -35 && u <= -15) {
        const t = (u + 35) / 20;
        const r = 9.0 + t * 3.6;
        if (Math.abs(v) <= r) {
          const vn = v / r;
          const nz = Math.sqrt(Math.max(0, 1 - vn * vn * 0.85));
          if (u < -31.5) {
            const l = 0.25 + nz * 0.56 - vn * 0.26;
            base[i] = pick(GOLD, l, x, y, 0.3);
            tag[i] = 2;
            continue;
          }
          const rib = Math.sin(u * 1.6) * 0.06;
          let l = 0.16 + nz * 0.44 - vn * 0.26 + rib;
          if (vn > -0.62 && vn < -0.34) l += 0.22;
          base[i] = pick(GRIP, l, x, y, 0.35);
          tag[i] = 3;
          continue;
        }
      }

      // 3. Glossy Midnight-Sapphire Resin Barrel & Gold Cap Rings (u = -15..78)
      if (u >= -15 && u <= 78) {
        let r;
        if (u < -7) {
          r = 13.0 + (u + 15) * 0.2;
        } else if (u < 52) {
          r = 14.5 - (u + 7) * 0.032;
        } else {
          const t = (u - 52) / 26;
          r = 12.6 * Math.sqrt(Math.max(0, 1 - t * t));
        }
        if (r < 0.8 || Math.abs(v) > r) continue;

        const vn = v / Math.max(1, r);
        const nz = Math.sqrt(Math.max(0, 1 - vn * vn * 0.88));
        // Double wide & thin gold center band rings + finial ring
        const isGoldBand = (u >= -13 && u <= -5) || (u >= -2 && u <= 0.6) || (u >= 52 && u <= 55.5);
        if (isGoldBand) {
          let l = 0.20 + nz * 0.48 - vn * 0.28 + Math.sin(u * 0.8) * 0.08;
          if (vn > -0.62 && vn < -0.30) l += 0.30;
          if (u >= -13 && u <= -11.5) l -= 0.18;
          base[i] = pick(GOLD, l, x, y, 0.32);
          tag[i] = 2;
          continue;
        }

        // Deep lacquered sapphire barrel with razor-crisp glossy reflection!
        let l = 0.14 + nz * 0.42 - vn * 0.22;
        // Sharp primary white/sky lacquer reflection ribbon
        if (vn > -0.60 && vn < -0.28) {
          const band = 1 - Math.abs(vn + 0.44) / 0.16;
          l += band * 0.48;
          if (band > 0.72 && u > 4 && u < 48) l = 0.99;
        }
        // Secondary cool bounce highlight near bottom shadow edge
        if (vn > 0.56 && vn < 0.78) l += 0.16;
        // Subtle shadow bevel near gold band
        if ((u > -5 && u < -2) || (u > 0.6 && u < 2.5)) l -= 0.18;
        base[i] = pick(NAVY, l, x, y, 0.42);
        tag[i] = 1;
      }
    }
  }

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 80) spr[i] = INK_D;
    }
  }

  function sparkle(cx0, cy0, r, colHi, colRim) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? colRim : colHi;
      if (cx0 + k > 2 && cx0 + k < N - 3) out[cy0 * N + cx0 + k] = c;
      if (cy0 + k > 2 && cy0 + k < N - 3) out[(cy0 + k) * N + cx0] = c;
    }
    if (r >= 3) {
      out[(cy0 - 1) * N + cx0 - 1] = colHi; out[(cy0 - 1) * N + cx0 + 1] = colHi;
      out[(cy0 + 1) * N + cx0 - 1] = colHi; out[(cy0 + 1) * N + cx0 + 1] = colHi;
    }
  }

  function drawDrop(cx0, cy0, r) {
    if (r < 1.2) return;
    for (let dy = -Math.ceil(r * 1.45); dy <= Math.ceil(r); dy++) {
      const hw = dy < 0 ? r * (1 + dy / (r * 1.45)) : Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px0 = Math.round(cx0 + dx), py0 = Math.round(cy0 + dy);
        if (px0 < 3 || py0 < 3 || px0 > N - 4 || py0 > N - 4) continue;
        if (Math.abs(dx) >= hw - 0.75 || dy === Math.ceil(r) || dy === -Math.ceil(r * 1.45)) out[py0 * N + px0] = INK_DROP[0];
        else out[py0 * N + px0] = (dx < 0 && dy < 0) ? INK_DROP[4] : (dy < 0 ? INK_DROP[3] : INK_DROP[1]);
      }
    }
  }

  const navyIdx = new Map();
  NAVY.forEach((c, idx) => navyIdx.set(c, idx));

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.6);
    const sheenU = ((f / P) * 190) - 90;

    for (let y = 8; y < N - 8; y++) {
      const ty = y + bob;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 8; x < N - 8; x++) {
        const si = y * N + x;
        let c = spr[si];
        if (!c) continue;
        if (tag[si] === 1) {
          const u = (x - cx) * ax + (y - cy) * ay;
          const d = Math.abs(u - sheenU);
          if (d < 8) {
            const idx = navyIdx.get(c);
            if (idx !== undefined) c = NAVY[clamp(idx + (d < 3 ? 2 : 1), 0, NAVY.length - 1)];
          }
        }
        out[ty * N + x] = c;
      }
    }

    // Gleaming sapphire ink droplet swelling & glistening right at the nib tip
    const dropPulse = 0.5 + 0.5 * Math.sin(ph - 0.6);
    drawDrop(24, 141 + bob + dropPulse * 2.2, 2.2 + dropPulse * 2.4);

    // Sparkling star glints on gold nib and cap band
    const g1 = (f + 42) % P;
    if (g1 < 10) sparkle(44, 120 + bob, [1, 2, 4, 6, 6, 4, 3, 2, 1, 0][g1], hex("#ffffff"), hex("#ffe67a"));
    const g2 = (f + 18) % P;
    if (g2 < 9) sparkle(79, 80 + bob, [1, 2, 3, 5, 4, 3, 2, 1, 0][g2], hex("#ffffff"), hex("#ffe67a"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_fountain_pen_blue_hi;
},
function(){
const stat_pastel_markers_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RAMPS = [
    ["#7a2b46", "#ab4365", "#d96a8d", "#f395b2", "#fcc0d2", "#ffe6ed"].map(hex), // pink
    ["#23507d", "#3673ad", "#569ad6", "#80c1f0", "#b2dcf8", "#e3f4ff"].map(hex), // sky
    ["#28614a", "#3d8a68", "#62b58c", "#90d6ae", "#bfead0", "#e6f9ed"].map(hex), // mint
    ["#7d5d1a", "#aa8224", "#d6ad34", "#f0cf54", "#fae588", "#fff6c8"].map(hex)  // lemon
  ];
  const BODY = ["#7d8294", "#a8adbe", "#cbcfdc", "#e6e8f0", "#f5f6fa", "#ffffff"].map(hex);
  const GLASS = ["#5e7d96", "#8fb3cc", "#b9d7ea", "#dcf0fa", "#ffffff"].map(hex);
  const INK_D = hex("#1f2438");
  const INK_M = hex("#414964");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Pre-build 4 crisp vertical pastel marker sprites (28x118 each)
  const MW = 30, MH = 118;
  function buildMarker(ramp, idx) {
    const buf = new Uint32Array(MW * MH);
    const tag = new Uint8Array(MW * MH); // 1=cap, 2=barrel, 3=band
    for (let y = 4; y < MH - 4; y++) {
      for (let x = 2; x < MW - 2; x++) {
        const dx = (x - 15) / 11.2;
        if (Math.abs(dx) > 1.0) continue;
        // Rounded cap top dome
        if (y < 14) {
          const td = Math.hypot(dx, (y - 14) / 9.5);
          if (td > 1.0) continue;
        }
        // Slight narrower white barrel below cap lip
        if (y > 46 && Math.abs(dx) > 0.89) continue;

        const nz = Math.sqrt(Math.max(0, 1 - dx * dx * 0.88));
        const i = y * MW + x;
        if (y <= 46) {
          // Glossy pastel cap with flared bottom lip ring & pocket clip rib
          let l = 0.18 + nz * 0.48 - dx * 0.22;
          if (y < 14) l += (14 - y) * 0.015;
          if (dx > -0.66 && dx < -0.30) l += 0.28; // crisp glossy highlight band
          if (y >= 42 && y <= 45) l += 0.10;
          if (y === 46) l -= 0.22;
          // Raised side clip spine on cap right
          if (y >= 17 && y <= 40 && Math.abs(dx - 0.65) < 0.18) l += 0.24;
          buf[i] = pick(ramp, l, x, y, 0.38);
          tag[i] = 1;
        } else {
          // Matte ivory-white barrel with pastel grip stripe band
          const isBand = (y >= 58 && y <= 67) || (y >= 100 && y <= 107);
          const barrelDx = dx / 0.89;
          const bnz = Math.sqrt(Math.max(0, 1 - barrelDx * barrelDx * 0.85));
          let l = 0.28 + bnz * 0.50 - barrelDx * 0.22;
          if (y < 51) l -= (51 - y) * 0.045; // shadow under cap lip
          if (isBand) {
            buf[i] = pick(ramp, l, x, y, 0.38);
            tag[i] = 3;
          } else {
            if (barrelDx > -0.62 && barrelDx < -0.34) l += 0.16;
            buf[i] = pick(BODY, l, x, y, 0.38);
            tag[i] = 2;
          }
        }
      }
    }
    const spr = new Uint32Array(MW * MH);
    for (let y = 1; y < MH - 1; y++) {
      for (let x = 1; x < MW - 1; x++) {
        const i = y * MH > -1 ? y * MW + x : 0;
        if (buf[i]) { spr[i] = buf[i]; continue; }
        const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - MW], n4 = tag[i + MW];
        if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
      }
    }
    void idx;
    return { spr, tag };
  }

  const markers = RAMPS.map((r, i) => buildMarker(r, i));

  // Clear acrylic back tray shell (drawn behind markers)
  function drawCaseBack() {
    for (let y = 64; y <= 140; y++) {
      for (let x = 22; x <= 142; x++) {
        const isEdge = x <= 25 || x >= 139 || y <= 67 || y >= 137;
        if (!isEdge) {
          out[y * N + x] = (x % 3 === 0 || y % 3 === 0) ? GLASS[3] : GLASS[2];
          continue;
        }
        out[y * N + x] = (x === 22 || x === 142 || y === 64 || y === 140) ? INK_M : (y <= 67 ? GLASS[4] : GLASS[1]);
      }
    }
  }

  // Translucent glossy acrylic front overlay drawn cleanly in solid pixels (checker glass tint + refracted edge highlights!)
  function drawCaseFront() {
    for (let y = 68; y <= 142; y++) {
      for (let x = 22; x <= 142; x++) {
        const i = y * N + x;
        const leftWall = x >= 22 && x <= 26;
        const rightWall = x >= 138 && x <= 142;
        const topLip = y >= 68 && y <= 73;
        const botBase = y >= 135 && y <= 142;
        const divider = Math.abs(x - 52) <= 1 || Math.abs(x - 82) <= 1 || Math.abs(x - 112) <= 1;

        if (leftWall || rightWall || topLip || botBase) {
          const outer = x === 22 || x === 142 || y === 142 || y === 68;
          if (outer) out[i] = INK_D;
          else if (topLip) out[i] = y <= 70 ? GLASS[4] : GLASS[2];
          else if (botBase) out[i] = y <= 137 ? GLASS[4] : (y >= 140 ? GLASS[0] : GLASS[1]);
          else out[i] = (x === 24 || x === 140) ? GLASS[4] : GLASS[2];
          continue;
        }
        // Subtle inner clear acrylic slot dividers
        if (divider && y > 73 && y < 135) {
          if (x === 52 || x === 82 || x === 112) out[i] = GLASS[4];
          else if (((x + y) & 1) === 0) out[i] = GLASS[2];
          continue;
        }
        // Crisp diagonal glossy acrylic glass reflection band across the front pane
        const diag = (x + y * 0.85);
        if ((diag > 128 && diag < 138) || (diag > 144 && diag < 149)) {
          if (((x + y) & 1) === 0 || diag < 133) out[i] = GLASS[4];
        } else if (((x + y) & 3) === 0 && y > 128) {
          out[i] = GLASS[3];
        }
      }
    }
  }

  function sparkle(cx0, cy0, r) {
    if (r < 1) return;
    const w = hex("#ffffff");
    for (let k = -r; k <= r; k++) {
      if (cx0 + k > 2 && cx0 + k < N - 3) out[cy0 * N + cx0 + k] = w;
      if (cy0 + k > 2 && cy0 + k < N - 3) out[(cy0 + k) * N + cx0] = w;
    }
    if (r >= 3) {
      out[(cy0 - 1) * N + cx0 - 1] = w; out[(cy0 - 1) * N + cx0 + 1] = w;
      out[(cy0 + 1) * N + cx0 - 1] = w; out[(cy0 + 1) * N + cx0 + 1] = w;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    drawCaseBack();

    // Draw each pastel marker bouncing slightly in sequence!
    const xs = [24, 53, 82, 111];
    for (let m = 0; m < 4; m++) {
      const t = ((f - m * 12 + P) % P) / P;
      const bounce = t < 0.25 ? Math.round(Math.sin((t / 0.25) * Math.PI) * -9) : 0;
      const ox = xs[m];
      const oy = 22 + bounce;
      const spr = markers[m].spr;
      for (let y = 0; y < MH; y++) {
        const ty = oy + y;
        if (ty < 3 || ty > 136) continue;
        for (let x = 0; x < MW; x++) {
          const c = spr[y * MW + x];
          if (c) out[ty * N + ox + x] = c;
        }
      }
      if (t > 0.02 && t < 0.24) {
        const sr = Math.round(Math.sin(((t - 0.02) / 0.22) * Math.PI) * 5);
        sparkle(ox + 11, oy + 14, sr);
      }
    }

    drawCaseFront();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pastel_markers_hi;
},
function(){
const stat_eraser_sleeve_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const PVC = ["#8d92ab", "#b2b6ca", "#cfd3e2", "#e4e7f1", "#f2f4f9", "#ffffff"].map(hex);
  const BLUE = ["#0d2c78", "#1849ab", "#266be0", "#4f92f6", "#87bdff", "#cfe6ff"].map(hex);
  const WHITE = ["#7e859c", "#aab1c4", "#cdd3e2", "#e8ebf3", "#f7f8fc", "#ffffff"].map(hex);
  const DARK = ["#111524", "#1b2238", "#2a334e", "#3d4868", "#586588"].map(hex);
  const INK_D = hex("#13182b");
  const INK_M = hex("#2e3754");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Isometric box axes centered on canvas: length along bottom-left to top-right
  const cx = 82, cy = 83;
  // Local (u, v, w) in [-1, 1]: u = length (-1 exposed white tip .. +1 sleeved end), v = width, w = thickness
  const ux = 45, uy = -25;
  const vx = 25, vy = 15;
  const wz = -22;
  const det = ux * vy - vx * uy;

  function toUV(dx, dy, w) {
    const ry = dy - w * wz;
    return [(dx * vy - vx * ry) / det, (ux * ry - dx * uy) / det];
  }

  function boxSDF(u, v, w, sleeve) {
    const ru = sleeve ? 1.03 : 1.0;
    const rv = sleeve ? 1.055 : 0.99;
    const rw = sleeve ? 1.07 : 0.98;
    const r = sleeve ? 0.06 : 0.11;
    const qx = Math.max(Math.abs(u) - (ru - r), 0);
    const qy = Math.max(Math.abs(v) - (rv - r), 0);
    const qz = Math.max(Math.abs(w) - (rw - r), 0);
    const inside = Math.min(Math.max(Math.abs(u) - (ru - r), Math.abs(v) - (rv - r), Math.abs(w) - (rw - r)), 0);
    return Math.hypot(qx, qy, qz) + inside - r;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=pvc, 2=sleeve, 3=mouth

  for (let sy = 14; sy < N - 14; sy++) {
    for (let sx = 12; sx < N - 12; sx++) {
      const dx = sx - cx, dy = sy - cy;
      let hit = false, isSleeve = false, tu = 0, tv = 0, tw = 0;

      // Analytic bounding check in (u, v) along w in [-1.07, 1.07] (inlined to avoid allocs)
      const ryHi = dy - 1.15 * wz;
      const uHi = (dx * vy - vx * ryHi) / det;
      const vHi = (ux * ryHi - dx * uy) / det;
      const ryLo = dy + 1.15 * wz;
      const uLo = (dx * vy - vx * ryLo) / det;
      const vLo = (ux * ryLo - dx * uy) / det;
      if (Math.min(uHi, uLo) > 1.10 || Math.max(uHi, uLo) < -1.08 || Math.min(vHi, vLo) > 1.10 || Math.max(vHi, vLo) < -1.10) continue;

      let wPrev = 1.18;
      for (let w = 1.12; w >= -1.10; w -= 0.16) {
        const ry = dy - w * wz;
        const u = (dx * vy - vx * ry) / det;
        const v = (ux * ry - dx * uy) / det;
        if (Math.abs(u) > 1.08 || Math.abs(v) > 1.10) { wPrev = w; continue; }
        const sHit = u >= -0.28 && boxSDF(u, v, w, true) <= 0;
        const pHit = u <= -0.18 && boxSDF(u, v, w, false) <= 0;
        if (sHit || pHit) {
          let lo = w, hi = wPrev;
          for (let k = 0; k < 4; k++) {
            const mid = (lo + hi) * 0.5;
            const mry = dy - mid * wz;
            const mu = (dx * vy - vx * mry) / det;
            const mv = (ux * mry - dx * uy) / det;
            const ms = mu >= -0.28 && boxSDF(mu, mv, mid, true) <= 0;
            const mp = mu <= -0.18 && boxSDF(mu, mv, mid, false) <= 0;
            if (ms || mp) { lo = mid; isSleeve = ms; } else hi = mid;
          }
          const fry = dy - lo * wz;
          tu = (dx * vy - vx * fry) / det;
          tv = (ux * fry - dx * uy) / det;
          tw = lo;
          hit = true;
          break;
        }
        wPrev = w;
      }
      if (!hit) continue;

      const i = sy * N + sx;
      const eps = 0.025;
      const nU = boxSDF(tu + eps, tv, tw, isSleeve) - boxSDF(tu - eps, tv, tw, isSleeve);
      const nV = boxSDF(tu, tv + eps, tw, isSleeve) - boxSDF(tu, tv - eps, tw, isSleeve);
      const nW = boxSDF(tu, tv, tw + eps, isSleeve) - boxSDF(tu, tv, tw - eps, isSleeve);
      const nLen = Math.hypot(nU, nV, nW) || 1;
      const nu = nU / nLen, nv = nV / nLen, nw = nW / nLen;

      const light = clamp(0.32 + nw * 0.48 - nu * 0.16 - nv * 0.24, 0, 1);
      const grain = (hash(sx, sy) - 0.5) * 0.035;

      if (!isSleeve) {
        // Soft velvety white PVC eraser tip + cast shadow right outside the cardboard mouth!
        let l = 0.42 + light * 0.52 + grain;
        if (tu > -0.44) l -= (tu + 0.44) / 0.18 * 0.30; // sleeve occlusion shadow
        if (nw > 0.7 && tu < -0.58 && tv < -0.3) l += 0.14; // rounded corner gloss
        base[i] = pick(PVC, l, sx, sy, 0.42);
        tag[i] = 1;
      } else {
        // Iconic 3-band coated paper sleeve: cobalt blue -> crisp white -> charcoal navy
        let ramp;
        if (tu < 0.20) ramp = BLUE;
        else if (tu < 0.62) ramp = WHITE;
        else ramp = DARK;
        let l = 0.24 + light * 0.62 + grain;
        // Thin cardboard crease edge darkening & glossy coating highlight across top face
        if (Math.abs(tu + 0.28) < 0.045) l += 0.14; // front cut lip
        if (nw > 0.75) {
          const sheen = Math.abs((tu + tv * 0.45) - 0.10);
          if (sheen < 0.14) l += (1 - sheen / 0.14) * 0.22;
        }
        if (Math.abs(tu - 0.20) < 0.025 || Math.abs(tu - 0.62) < 0.025) l -= 0.10;
        base[i] = pick(ramp, l, sx, sy, 0.40);
        tag[i] = 2;
      }
    }
  }

  // Selective outline
  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 90) spr[i] = INK_D;
    }
  }

  function sparkle(cx0, cy0, r) {
    if (r < 1) return;
    const w = hex("#ffffff"), c = hex("#dceaff");
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r * 0.5 ? c : w;
      if (cx0 + k > 2 && cx0 + k < N - 3) out[cy0 * N + cx0 + k] = col;
      if (cy0 + k > 2 && cy0 + k < N - 3) out[(cy0 + k) * N + cx0] = col;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.048;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);

    for (let y = 14; y < N - 14; y++) {
      for (let x = 10; x < N - 10; x++) {
        const dx = x - 82, dy = y - 82 - bob;
        const sx = Math.round(82 + dx * cosA + dy * sinA);
        const sy = Math.round(82 - dx * sinA + dy * cosA);
        if (sx < 1 || sx >= N - 1 || sy < 1 || sy >= N - 1) continue;
        const c = spr[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Crisp glossy gleam at the white PVC corner!
    const g = (f + 40) % P;
    if (g < 11) sparkle(37, 83 + bob, [1, 2, 4, 6, 6, 5, 4, 2, 1, 0, 0][g]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_eraser_sleeve_hi;
},
function(){
const stat_clear_ruler_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const AQUA = ["#3e7fa6", "#63aad1", "#8ccae8", "#b4e1f5", "#d8f2fc", "#f0fbff", "#ffffff"].map(hex);
  const EDGE = ["#1e4466", "#2f648e", "#4b8ab8", "#7ec2e6", "#cff0ff"].map(hex);
  const TICK = hex("#112642");
  const TICK_L = hex("#264c78");
  const INK_D = hex("#122640");
  const INK_M = hex("#2d5a82");

  function pick(ramp, v, x, y, d = 0.36) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Diagonal aqua acrylic ruler from bottom-left to top-right
  const cx = 82, cy = 82;
  const ax = 0.72, ay = -0.694; // length axis toward top-right
  const px = -ay, py = ax;      // width axis (negative = graduated top edge)
  const halfLen = 78;
  const halfWid = 19;
  const cornerR = 4.5;

  function rulerSDF(u, v) {
    const qx = Math.max(Math.abs(u) - (halfLen - cornerR), 0);
    const qy = Math.max(Math.abs(v) - (halfWid - cornerR), 0);
    return Math.hypot(qx, qy) - cornerR;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=face, 2=bevel, 3=tick, 4=hole-rim
  const aquaIdx = new Map();
  AQUA.forEach((c, idx) => aquaIdx.set(c, idx));

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ax + dy * ay;
      const v = dx * px + dy * py;
      const d = rulerSDF(u, v);
      if (d > 0) continue;

      // Circular hanging hole punched near top-right corner
      const hd = Math.hypot(u - 64, v + 1);
      if (hd < 4.5) continue;
      const i = y * N + x;
      if (hd >= 4.5 && hd < 6.5) {
        base[i] = hd < 5.4 && v > 0 ? AQUA[6] : EDGE[hd < 5.4 ? 0 : 2];
        tag[i] = 4;
        continue;
      }

      // Prismatic thickness edge (bottom-right rim catches shadow depth)
      if (d > -3.2) {
        const edgeL = v < 0 ? 0.85 : 0.30;
        base[i] = pick(EDGE, edgeL - (u / halfLen) * 0.14, x, y, 0.25);
        tag[i] = 2;
        continue;
      }

      // Crisp chamfered acrylic face bevel on upper reading edge
      let l = 0.56 - (v / halfWid) * 0.16 - (u / halfLen) * 0.08;
      if (v < -halfWid + 8.5) l += 0.18; // lighter frosted beveled slope
      // Subtle internal refraction caustic streaks
      const streak = Math.sin((u + v * 1.4) * 0.18) * 0.05;
      l += streak;
      // Sparse transparent shimmer checker tint in center
      if (v > -5 && v < 11 && ((x + y) & 1) === 0 && d < -5) l -= 0.08;

      // Razor-crisp dark-navy millimeter, 5mm, and 1cm graduation ticks along upper edge (NO text/numbers!)
      const relU = u + 69; // 0..124
      if (relU >= 0 && relU <= 120 && v > -halfWid + 2.5) {
        const mm = Math.round(relU / 4);
        const tickDist = Math.abs(relU - mm * 4);
        if (tickDist < 0.72) {
          const isCm = mm % 5 === 0;
          const isMid = mm % 5 === 0 ? false : (mm % 2 === 0);
          const len = isCm ? 13.5 : (isMid ? 8.5 : 6.0);
          if (v < -halfWid + 2.5 + len) {
            base[i] = isCm ? TICK : TICK_L;
            tag[i] = 3;
            continue;
          }
        }
      }

      base[i] = pick(AQUA, l, x, y, 0.38);
      tag[i] = 1;
    }
  }

  // Soft 3D acrylic thickness drop lip along bottom-right contour
  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 60) spr[i] = INK_D;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.3);
    const sheenU = ((f / P) * 230) - 115;

    for (let y = 10; y < N - 10; y++) {
      const ty = y + bob;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 10; x < N - 10; x++) {
        const si = y * N + x;
        let c = spr[si];
        if (!c) continue;
        if (tag[si] === 1) {
          const u = (x - cx) * ax + (y - cy) * ay;
          const v = (x - cx) * px + (y - cy) * py;
          const band = Math.abs((u + v * 0.65) - sheenU);
          if (band < 11) {
            const idx = aquaIdx.get(c);
            if (idx !== undefined) c = AQUA[clamp(idx + (band < 4.5 ? 2 : 1), 0, AQUA.length - 1)];
          }
        }
        out[ty * N + x] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clear_ruler_hi;
},
function(){
const stat_hole_punch_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const BLUE = ["#0f2558", "#1a3f88", "#275cb8", "#3b7be0", "#619ef6", "#98c4ff", "#d4e8ff"].map(hex);
  const STEEL = ["#2b3142", "#475068", "#6b7692", "#95a0ba", "#c2cbd9", "#e4e9f2", "#ffffff"].map(hex);
  const BASE = ["#141724", "#222738", "#353c52", "#4d5672", "#6b7594"].map(hex);
  const PAPER = ["#b2b8cb", "#e0e4f0", "#ffffff"].map(hex);
  const INK_D = hex("#111626");
  const INK_M = hex("#263352");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // 1. Static cast-metal base, rubber foot, throat recess & chrome punch columns
  const baseBuf = new Uint32Array(N * N);
  const baseTag = new Uint8Array(N * N); // 1=base, 2=steel, 3=throat

  // Bottom dark non-slip tray base (y=111..132)
  for (let y = 109; y <= 132; y++) {
    for (let x = 22; x <= 142; x++) {
      const i = y * N + x;
      const topSlope = y < 116 && (x < 28 || x > 136);
      if (topSlope) continue;
      if (y === 132 && (x < 26 || x > 138)) continue;
      const nx = (x - 82) / 60;
      const ny = (y - 110) / 22;
      let l = 0.52 - ny * 0.34 - Math.abs(nx) * 0.16;
      if (y === 110 || y === 111) l += 0.18;
      if (y >= 123 && y <= 125) l -= 0.22; // removable chip tray seam
      if (y === 130 || y === 131) l -= 0.18;
      baseBuf[i] = pick(BASE, l, x, y, 0.36);
      baseTag[i] = 1;
    }
  }

  // Silver steel anvil deck (y=101..111)
  for (let y = 101; y <= 111; y++) {
    for (let x = 20; x <= 144; x++) {
      const i = y * N + x;
      const nx = (x - 82) / 62;
      const ny = (y - 101) / 10;
      let l = 0.80 - ny * 0.32 - nx * 0.14;
      if (y === 101) l = 0.96;
      baseBuf[i] = pick(STEEL, l, x, y, 0.34);
      baseTag[i] = 2;
    }
  }

  // Chrome vertical punch housing pillars + throat gap behind handle
  for (const [px0, px1] of [[44, 60], [104, 120]]) {
    for (let y = 78; y <= 101; y++) {
      for (let x = px0; x <= px1; x++) {
        const u = (x - (px0 + px1) * 0.5) / 8;
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
        baseBuf[y * N + x] = pick(STEEL, 0.25 + nz * 0.58 - u * 0.22, x, y, 0.35);
        baseTag[y * N + x] = 2;
      }
    }
  }
  // Curved metallic side guide plate & hinge block on right
  for (let y = 76; y <= 105; y++) {
    for (let x = 116; x <= 139; x++) {
      if (y < 82 && x > 134) continue;
      const u = (x - 127) / 12;
      baseBuf[y * N + x] = pick(BLUE, 0.26 + (1 - Math.abs(u)) * 0.44 - (y - 76) * 0.012, x, y, 0.38);
      baseTag[y * N + x] = 1;
    }
  }
  // Dark recessed mouth gap where paper slips in
  for (let y = 89; y <= 101; y++) {
    for (let x = 26; x <= 44; x++) {
      baseBuf[y * N + x] = BASE[0];
      baseTag[y * N + x] = 3;
    }
    for (let x = 60; x <= 104; x++) {
      baseBuf[y * N + x] = y > 96 ? BASE[1] : BASE[0];
      baseTag[y * N + x] = 3;
    }
  }

  // Silver center paper-guide indicator lip peeking out left
  for (let y = 109; y <= 113; y++) {
    for (let x = 16; x <= 26; x++) {
      baseBuf[y * N + x] = pick(STEEL, 0.72 - (y - 109) * 0.14, x, y, 0.25);
      baseTag[y * N + x] = 2;
    }
  }

  const baseSpr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (baseBuf[i]) { baseSpr[i] = baseBuf[i]; continue; }
      const n1 = baseTag[i - 1], n2 = baseTag[i + 1], n3 = baseTag[i - N], n4 = baseTag[i + N];
      if (n1 || n2 || n3 || n4) baseSpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }

  // 2. Sculpted glossy royal-blue steel handle arm (pre-baked in local frame, pivoted at (128, 86))
  const hBuf = new Uint32Array(N * N);
  const hTag = new Uint8Array(N * N);
  for (let y = 36; y <= 98; y++) {
    for (let x = 20; x <= 144; x++) {
      // Sleeker ergonomic contoured handle sloping gently downward from front palm pad to right hinge
      const t = (x - 20) / 124;
      const topY = 44 + Math.pow(t, 1.55) * 28 + Math.max(0, 0.22 - t) * 48;
      const botY = 66 + smooth(0.0, 0.35, t) * 2 + smooth(0.55, 1.0, t) * 18 - Math.sin(clamp((t - 0.1) / 0.65, 0, 1) * Math.PI) * 7;
      if (y < topY || y > botY) continue;
      if (x < 34 && Math.hypot((x - 34) / 14, (y - (topY + botY) * 0.5) / Math.max(1, (botY - topY) * 0.5)) > 1.0) continue;

      const ny = (y - topY) / Math.max(1, botY - topY);
      const nz = Math.sqrt(Math.max(0, 1 - Math.pow(ny * 2 - 1, 2) * 0.85));
      let l = 0.16 + nz * 0.44 + (1 - ny) * 0.26 - t * 0.14;
      if (ny > 0.12 && ny < 0.32 && x > 30 && x < 122) {
        l += (1 - Math.abs(ny - 0.22) / 0.10) * 0.38;
      }
      if (ny > 0.80) l -= 0.18;
      hBuf[y * N + x] = pick(BLUE, l, x, y, 0.38);
      hTag[y * N + x] = 1;
    }
  }
  const hSpr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (hBuf[i]) { hSpr[i] = hBuf[i]; continue; }
      const n1 = hTag[i - 1], n2 = hTag[i + 1], n3 = hTag[i - N], n4 = hTag[i + N];
      if (n1 || n2 || n3 || n4) hSpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }

  function drawPivotRivet(cx0, cy0) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 16) continue;
        const px = cx0 + dx, py = cy0 + dy;
        if (d > 11) out[py * N + px] = INK_D;
        else out[py * N + px] = pick(STEEL, 0.55 - dx * 0.12 - dy * 0.14, px, py, 0.2);
      }
    }
  }

  function drawPaperDisc(cx0, cy0, rx, ry) {
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d > 1.5) continue;
        const px = x0 + dx, py = y0 + dy;
        if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
        out[py * N + px] = d > 1.0 ? INK_M : (dy < 0 ? PAPER[2] : PAPER[0]);
      }
    }
  }

  const P = 36;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    // Crisp snappy press cycle: pause -> press down -> spring back -> fluttering paper dots!
    let press = 0;
    if (f >= 6 && f < 13) press = smooth(6, 12, f);
    else if (f >= 13 && f < 22) press = 1 - smooth(13, 21, f);

    const angle = -press * 0.16; // rotates downward around right pivot (128, 86)
    const cosA = Math.cos(angle), sinA = Math.sin(angle);

    // Draw base chassis first
    for (let i = 0; i < N * N; i++) if (baseSpr[i]) out[i] = baseSpr[i];

    // Rotate & stamp blue steel handle arm
    const pvx = 128, pvy = 86;
    for (let y = 38; y < 118; y++) {
      for (let x = 14; x < 148; x++) {
        const dx = x - pvx, dy = y - pvy;
        const sx = Math.round(pvx + dx * cosA + dy * sinA);
        const sy = Math.round(pvy - dx * sinA + dy * cosA);
        if (sx < 1 || sx >= N - 1 || sy < 1 || sy >= N - 1) continue;
        const c = hSpr[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }
    drawPivotRivet(128, 86);

    // Two crisp punched white paper confetti discs popping out after press!
    if (f >= 12 && f < 34) {
      const u = (f - 12) / 22;
      const x1 = 42 - u * 16 + Math.sin(u * 10) * 3;
      const y1 = 92 - Math.sin(u * Math.PI) * 28 + u * 20;
      drawPaperDisc(x1, y1, 4.2, 1.8 + Math.abs(Math.cos(u * 9)) * 2.2);

      const x2 = 88 + u * 12 + Math.cos(u * 12) * 3;
      const y2 = 96 - Math.sin(Math.min(1, u * 1.15) * Math.PI) * 22 + u * 24;
      drawPaperDisc(x2, y2, 3.8, 1.6 + Math.abs(Math.sin(u * 10)) * 2.0);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_hole_punch_hi;
},
function(){
const stat_clipboard_pad_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WOOD = ["#301910", "#4b2919", "#693b24", "#885032", "#a86743", "#c48058", "#d99b72"].map(hex);
  const PAPER = ["#9aa1b8", "#c2c8da", "#dfe3ee", "#f1f3f9", "#ffffff"].map(hex);
  const STEEL = ["#30364a", "#4f5870", "#76809c", "#a2acc4", "#ccd3e2", "#eaedf5", "#ffffff"].map(hex);
  const GREEN = ["#115037", "#1e7c54", "#32ab72", "#5fd699", "#b8f5d3"].map(hex);
  const LINE = hex("#9aa6c2");
  const BOX = hex("#4c5674");
  const INK_D = hex("#21120c");
  const INK_M = hex("#3f2618");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function woodGrain(x, y) {
    const w = x * 0.45 + noise(x * 0.14, y * 0.08) * 5.2;
    return Math.sin(w * 2.1) * 0.09 + (noise(x * 0.8, y * 0.12) - 0.5) * 0.08;
  }

  function roundedRectSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    const qx = Math.max(Math.abs(x - cx) - hw, 0);
    const qy = Math.max(Math.abs(y - cy) - hh, 0);
    return Math.hypot(qx, qy) - r;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=wood, 2=paper, 3=clip, 4=check

  // 1. Thick beveled walnut hardboard backing (x=31..133, y=24..148)
  for (let y = 20; y <= 150; y++) {
    for (let x = 28; x <= 136; x++) {
      const d = roundedRectSDF(x, y, 31, 24, 133, 148, 10);
      if (d > 0) continue;
      const i = y * N + x;
      const nx = (x - 82) / 51, ny = (y - 86) / 62;
      let l = 0.58 - nx * 0.16 - ny * 0.16 + woodGrain(x, y);
      // Warm beveled edge thickness along bottom & right
      if (d > -3.5) {
        l += (nx + ny < 0) ? 0.16 : -0.24;
      }
      if (y > 142) l -= 0.18;
      base[i] = pick(WOOD, l, x, y, 0.45);
      tag[i] = 1;
    }
  }

  // Soft cast shadow dropped by paper stack onto the walnut board
  for (let y = 40; y <= 139; y++) {
    for (let x = 44; x <= 125; x++) {
      const i = y * N + x;
      if (tag[i] === 1 && y > 39 && x > 42) {
        const idx = WOOD.indexOf(base[i]);
        if (idx > 0) base[i] = WOOD[Math.max(0, idx - 2)];
      }
    }
  }

  // 2. Stacked crisp white paper sheets underneath (x=42..122, y=35..135)
  for (let y = 35; y <= 135; y++) {
    for (let x = 42; x <= 122; x++) {
      const i = y * N + x;
      if (y >= 131 || x >= 119) {
        const edge = y >= 131 ? (y - 131) : (x - 119);
        base[i] = PAPER[edge % 2 === 0 ? 1 : 0];
        tag[i] = 2;
        continue;
      }
      let l = 0.90 - ((x - 42) / 80) * 0.12 - ((y - 35) / 100) * 0.10;
      if (y < 49 && x >= 50 && x <= 114) l -= (49 - y) * 0.025; // clip shadow
      base[i] = pick(PAPER, l, x, y, 0.28);
      tag[i] = 2;
    }
  }

  // 3. Three drawn checkboxes & crisp horizontal line bars (NO text!)
  const rows = [62, 85, 108];
  for (let r = 0; r < rows.length; r++) {
    const ry = rows[r];
    // Square checkbox outline (12x12)
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const px = 56 + dx, py = ry + dy;
        if (Math.abs(dx) === 6 || Math.abs(dy) === 6) base[py * N + px] = BOX;
        else if (r < 2) base[py * N + px] = hex("#edf9f2");
      }
    }
    // Thick ruled horizontal placeholder bars (clean geometric UI bars, zero text)
    const barW = r === 0 ? 40 : (r === 1 ? 34 : 38);
    for (let y = ry - 2; y <= ry + 2; y++) {
      for (let x = 68; x <= 68 + barW; x++) {
        base[y * N + x] = y === ry - 2 ? hex("#b8c2d8") : LINE;
      }
    }
    // Secondary thin line below bar
    for (let x = 68; x <= 68 + barW - 10; x++) {
      base[(ry + 5) * N + x] = hex("#ccd3e3");
    }
  }

  // 4. Brushed chrome spring clip assembly bolted at top (x=54..110, y=14..42)
  for (let y = 14; y <= 41; y++) {
    for (let x = 52; x <= 112; x++) {
      const i = y * N + x;
      const inTopEar = roundedRectSDF(x, y, 66, 14, 98, 30, 6) <= 0;
      const inClamp = roundedRectSDF(x, y, 52, 23, 112, 41, 4) <= 0;
      if (!inTopEar && !inClamp) continue;
      // Punch hole at very top of hanging tab
      if (Math.hypot(x - 82, y - 20) < 3.6) continue;
      const nx = (x - 82) / 30;
      let l;
      if (inClamp) {
        const ny = (y - 23) / 18;
        l = 0.28 + Math.sin(ny * Math.PI) * 0.42 - nx * 0.14;
        if (y >= 26 && y <= 29) l += 0.28; // crisp mirror reflection stripe
        if (y >= 37) l -= 0.22;
      } else {
        l = 0.62 - nx * 0.18 - (y - 14) * 0.02;
        if (Math.abs(Math.hypot(x - 82, y - 20) - 4.4) < 1.0) l = 0.96;
      }
      base[i] = pick(STEEL, l, x, y, 0.35);
      tag[i] = 3;
    }
  }
  // Twin silver mounting rivets on clip
  for (const rx of [62, 102]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          base[(33 + dy) * N + (rx + dx)] = (dx < 0 && dy < 0) ? STEEL[6] : STEEL[1];
        }
      }
    }
  }

  // Selective outline
  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 136) spr[i] = INK_D;
    }
  }

  function drawCheck(ox, oy, glow) {
    const pts = [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [4, -2], [5, -3], [6, -4]];
    for (const [dx, dy] of pts) {
      for (let wy = -1; wy <= 1; wy++) {
        for (let wx = -1; wx <= 1; wx++) {
          if (Math.abs(wx) + Math.abs(wy) > 1) continue;
          const px = ox + dx + wx, py = oy + dy + wy;
          out[py * N + px] = glow && wy < 1 ? GREEN[4] : (wy < 0 ? GREEN[3] : GREEN[1]);
        }
      }
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    const curlAmt = 6.5 + Math.sin(ph) * 5.0; // gentle animated page corner peel!

    for (let y = 10; y < 154; y++) {
      const ty = y + bob;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 24; x < 140; x++) {
        const c = spr[y * N + x];
        if (c) out[ty * N + x] = c;
      }
    }

    // Animated curled lower-right paper corner flap
    const cx0 = 118, cy0 = 130 + bob;
    const cLen = Math.round(8 + curlAmt);
    for (let dy = 0; dy <= cLen; dy++) {
      for (let dx = 0; dx <= cLen - dy; dx++) {
        const px = cx0 - dx, py = cy0 - dy;
        if (dx + dy === cLen) {
          out[py * N + px] = INK_M;
        } else if (dx + dy > cLen - 2) {
          out[py * N + px] = PAPER[0];
        } else {
          out[py * N + px] = PAPER[clamp(2 + Math.floor((dx + dy) / cLen * 2.5), 0, 4)];
        }
      }
    }
    // Draw shaded board reveal right behind the folded flap diagonal + soft crease shadow
    for (let dy = 0; dy <= cLen; dy++) {
      for (let dx = 0; dx <= cLen; dx++) {
        if (dx + dy > cLen) {
          const px = cx0 - cLen + dx, py = cy0 - cLen + dy;
          if (px <= cx0 && py <= cy0) out[py * N + px] = WOOD[1];
        } else if (dx + dy >= cLen - 2 && dx + dy <= cLen - 1) {
          const px = cx0 - dx, py = cy0 - dy;
          if (px >= 42 && py >= 35) out[py * N + px] = PAPER[0];
        }
      }
    }

    // Shimmering emerald checkmarks inside top two checkboxes
    drawCheck(55, 62 + bob, f >= 8 && f < 22);
    drawCheck(55, 85 + bob, f >= 24 && f < 38);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clipboard_pad_hi;
},
function(){
const stat_sticky_notes_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const YEL = ["#7d500a", "#a86d0e", "#cc8f12", "#e8b31c", "#f9d234", "#ffe45e", "#fff196", "#fff9cb"].map(hex);
  const SIDE_L = ["#8c5f12", "#b37e19", "#d49c24", "#e8b938"].map(hex);
  const SIDE_R = ["#5c3a0b", "#7a4e0e", "#996412", "#b87e1b"].map(hex);
  const INK_D = hex("#2e1c0a");
  const INK_M = hex("#5b3a12");

  function pick(ramp, v, x, y, d = 0.40) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Isometric stack of square canary-yellow sticky notes (~81% canvas occupancy)
  const ux = 56, uy = -28; // u axis goes up-right
  const vx = 48, vy = 25;  // v axis goes down-right
  const stackH = 44;       // thick stack height

  function proj(u, v, z) {
    return [82 + u * ux + v * vx, 78 + u * uy + v * vy - z];
  }
  const det = ux * vy - vx * uy;
  function toUV(x, y, z) {
    const dx = x - 82, dy = y - 78 + z;
    return [(dx * vy - vx * dy) / det, (ux * dy - dx * uy) / det];
  }

  // Pre-bake static stacked pad base (all layers except the animated curling top note!)
  const padBuf = new Uint32Array(N * N);
  const padTag = new Uint8Array(N * N); // 1=top, 2=left-side, 3=right-side

  for (let y = 26; y < 156; y++) {
    for (let x = 10; x < 154; x++) {
      const i = y * N + x;
      const [tu, tv] = toUV(x, y, 0);
      if (Math.abs(tu) <= 0.63 && Math.abs(tv) <= 0.63) {
        let l = 0.72 - tu * 0.14 - tv * 0.16 + (hash(x, y) - 0.5) * 0.04;
        // Soft curved shadow cast onto the pad beneath the lifted front-right note
        const liftZone = clamp((tu + tv + 0.15) / 1.25, 0, 1);
        l -= liftZone * liftZone * 0.40;
        padBuf[i] = pick(YEL, l, x, y, 0.38);
        padTag[i] = 1;
        continue;
      }

      for (let z = 1; z <= stackH; z++) {
        const [u, v] = toUV(x, y, -z);
        if (Math.abs(u) <= 0.63 && Math.abs(v) <= 0.63) {
          const isLeft = Math.abs(u + 0.63) < 0.045;
          const isRight = Math.abs(v - 0.63) < 0.045;
          const sheetWave = (hash(Math.floor(z / 2), isLeft ? 7 : 19) - 0.5) * 0.18;
          const line = (z % 2 === 0 ? -0.14 : 0.10) + sheetWave - (z / stackH) * 0.18;
          if (isLeft) {
            padBuf[i] = pick(SIDE_L, 0.58 + line - (z < 4 ? 0.18 : 0), x, y, 0.3);
            padTag[i] = 2;
          } else if (isRight) {
            padBuf[i] = pick(SIDE_R, 0.52 + line - (z < 4 ? 0.20 : 0), x, y, 0.3);
            padTag[i] = 3;
          } else {
            padBuf[i] = pick(SIDE_L, 0.48 + line, x, y, 0.3);
            padTag[i] = 2;
          }
          break;
        }
      }
    }
  }

  // Selective outline around stacked base
  const padSpr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (padBuf[i]) { padSpr[i] = padBuf[i]; continue; }
      const n1 = padTag[i - 1], n2 = padTag[i + 1], n3 = padTag[i - N], n4 = padTag[i + N];
      if (n1 || n2 || n3 || n4) padSpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!padSpr[i] && padTag[i - N] && y > 106) padSpr[i] = INK_D;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const flutter = Math.sin(ph) * 6.5 + Math.sin(ph * 2 + 0.5) * 1.8;
    const curlHeight = 20 + flutter;

    for (let i = 0; i < N * N; i++) if (padSpr[i]) out[i] = padSpr[i];

    // Smoothly curling top sticky note anchored flat along back-left (u < -0.1), peeling upward smoothly toward front-right!
    const topMask = new Uint8Array(N * N);
    const topBuf = new Uint32Array(N * N);
    const stepsU = 92, stepsV = 92;
    for (let iv = 0; iv <= stepsV; iv++) {
      const v = -0.63 + (iv / stepsV) * 1.26;
      for (let iu = 0; iu <= stepsU; iu++) {
        const u = -0.63 + (iu / stepsU) * 1.26;
        // Diagonal adhesive release peeling cleanly along the right corner (+u, +v)
        const peel = clamp((u * 0.72 + v * 0.52 + 0.08) / 0.86, 0, 1);
        const lift = peel * peel * curlHeight;
        const slope = peel * curlHeight * 0.012;
        const [fx, fy] = proj(u, v, lift);
        const px = Math.round(fx), py = Math.round(fy);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const bendLight = clamp(0.68 + slope - u * 0.14 - v * 0.08, 0, 1);
        const adhesiveLine = (peel < 0.04 && u * 0.72 + v * 0.52 > -0.14) ? -0.05 : 0;
        const col = pick(YEL, bendLight + adhesiveLine + (hash(px, py) - 0.5) * 0.03, px, py, 0.35);
        for (let oy = 0; oy <= 1; oy++) {
          for (let ox = 0; ox <= 1; ox++) {
            const idx = (py + oy) * N + (px + ox);
            topBuf[idx] = col;
            topMask[idx] = 1;
          }
        }
      }
    }

    // Crisp warm ink outline strictly on the curling top sheet
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (topMask[i]) { out[i] = topBuf[i]; continue; }
        if (topMask[i - 1] || topMask[i + 1] || topMask[i - N] || topMask[i + N]) {
          out[i] = (topMask[i - N] && !topMask[i + N]) ? INK_D : INK_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_sticky_notes_hi;
},
function(){
const stat_paper_clip_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const STEEL = ["#1c2336", "#313c56", "#4b5978", "#6d7d9e", "#95a5c4", "#bcc9e0", "#dce4f2", "#eef3fa", "#ffffff"].map(hex);
  const SKY = hex("#9ad0ff");
  const INK_D = hex("#121728");
  const INK_M = hex("#2d3852");

  function pick(ramp, v, x, y, d = 0.35) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Build continuous smooth polyline path of classic double-loop gem paper clip in local coords
  // Oriented diagonally bottom-left to top-right matching ref16
  const localPts = [];
  function line(x0, y0, x1, y1, steps) {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      localPts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  }
  function arc(cx, cy, r, a0, a1, steps) {
    for (let i = 0; i < steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      localPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }

  // Classic gem clip geometry (centered around 0,0, vertical span ~156px rotated by ~35 deg)
  line(-12, 22, -12, -33, 34);                    // inner left leg rising
  arc(0, -33, 12, Math.PI, Math.PI * 2, 28);      // top small inner U-turn
  line(12, -33, 12, 48, 52);                      // middle-right leg descending
  arc(-6.5, 48, 18.5, 0, Math.PI, 34);            // bottom medium U-turn
  line(-25, 48, -25, -50, 60);                    // outer left tall leg rising
  arc(0, -50, 25, Math.PI, Math.PI * 2, 44);      // top large outer U-turn
  line(25, -50, 25, 40, 54);                      // outer right leg descending
  localPts.push([25, 40]);

  const ang = 0.62;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const path = localPts.map(([lx, ly]) => [
    82 + lx * cosA - ly * sinA,
    82 + lx * sinA + ly * cosA
  ]);

  const wireR = 6.0;
  const minDist = new Float32Array(N * N);
  const bestS = new Float32Array(N * N);
  const bestDot = new Float32Array(N * N);
  const mask = new Uint8Array(N * N);
  minDist.fill(999);

  // Fast stamp distance field along polyline segments
  const totPts = path.length;
  for (let p = 0; p < totPts; p++) {
    const [px, py] = path[p];
    const x0 = Math.max(4, Math.floor(px - wireR - 2));
    const x1 = Math.min(N - 5, Math.ceil(px + wireR + 2));
    const y0 = Math.max(4, Math.floor(py - wireR - 2));
    const y1 = Math.min(N - 5, Math.ceil(py + wireR + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        const i = y * N + x;
        if (d < minDist[i]) {
          minDist[i] = d;
          bestS[i] = p / totPts;
          bestDot[i] = (dx * -0.58 + dy * -0.81) / wireR; // lit from upper-left
        }
      }
    }
  }

  const base = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      const d = minDist[i];
      if (d > wireR) continue;
      mask[i] = 1;
      const rn = d / wireR; // 0 center .. 1 edge
      const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
      const lit = bestDot[i];
      // Crisp cylindrical chrome environment reflection: bright top ridge, cool core dark line, silver bounce!
      let l = 0.28 + nz * 0.44 + lit * 0.36;
      if (lit > 0.35 && lit < 0.72) l += 0.24; // sharp mirror ribbon
      if (lit < -0.15 && lit > -0.42) l -= 0.22; // classic chrome dark horizon band
      if (lit < -0.60) l += 0.16; // soft underside bounce
      base[i] = pick(STEEL, l, x, y, 0.32);
      if (lit > 0.46 && lit < 0.62 && l > 0.85 && (x + y) % 5 === 0) base[i] = SKY;
    }
  }

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { spr[i] = base[i]; continue; }
      const n1 = mask[i - 1], n2 = mask[i + 1], n3 = mask[i - N], n4 = mask[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  const steelIdx = new Map();
  STEEL.forEach((c, idx) => steelIdx.set(c, idx));

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const glintS = f / P;

    for (let y = 8; y < N - 8; y++) {
      const ty = y + bob;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 8; x < N - 8; x++) {
        const si = y * N + x;
        let c = spr[si];
        if (!c) continue;
        if (mask[si]) {
          let ds = Math.abs(bestS[si] - glintS);
          ds = Math.min(ds, 1 - ds);
          if (ds < 0.065) {
            if (ds < 0.025) c = STEEL[8];
            else {
              const idx = steelIdx.get(c);
              if (idx !== undefined) c = STEEL[clamp(idx + 2, 0, STEEL.length - 1)];
              else c = STEEL[7];
            }
          }
          // Subtle secondary trailing glint half a loop away
          let ds2 = Math.abs(bestS[si] - ((glintS + 0.5) % 1));
          ds2 = Math.min(ds2, 1 - ds2);
          if (ds2 < 0.032) {
            const idx = steelIdx.get(c);
            if (idx !== undefined) c = STEEL[clamp(idx + 1, 0, STEEL.length - 1)];
          }
        }
        out[ty * N + x] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_paper_clip_hi;
},
function(){
const stat_highlighter_yellow_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const NEON = ["#6e6409", "#9e900d", "#c9ba14", "#e8db1e", "#f7f034", "#fff966", "#fffca8", "#ffffff"].map(hex);
  const FELT = ["#998f0e", "#c9c014", "#e8e320", "#f8f644", "#ffff88"].map(hex);
  const GRIP = ["#151926", "#252b3f", "#3a435c", "#545f7e", "#7682a4"].map(hex);
  const INK_D = hex("#1d1a10");
  const INK_M = hex("#454014");

  function pick(ramp, v, x, y, d = 0.38) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Angled thick flat chisel highlighter pointing bottom-left toward glowing stroke
  const cx = 89, cy = 76;
  const ax = 0.7071, ay = -0.7071;
  const px = -ay, py = ax;

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=barrel, 2=collar, 3=tip, 4=endcap
  const neonIdx = new Map();
  NEON.forEach((c, idx) => neonIdx.set(c, idx));

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ax + dy * ay;
      const v = dx * px + dy * py;
      const i = y * N + x;

      // 1. Beveled chisel felt tip pointing down-left (u = -58..-38)
      if (u >= -58 && u <= -38) {
        const chiselSlope = (u + 58) / 20; // slanted flat wedge tip
        const topV = -8.5 + (1 - chiselSlope) * 1.5;
        const botV = 8.5 - (1 - chiselSlope) * 7.5;
        if (v >= topV && v <= botV) {
          const vn = (v - topV) / Math.max(1, botV - topV);
          const fiber = ((Math.round(u * 2) + Math.round(v * 2)) & 1) ? 0.03 : -0.02;
          const l = 0.85 - vn * 0.42 + (u < -52 ? 0.14 : 0) + fiber;
          base[i] = pick(FELT, l, x, y, 0.3);
          tag[i] = 3;
          continue;
        }
      }

      // 2. Stepped matte charcoal/slate grip collar (u = -39..-18)
      if (u >= -39 && u <= -18) {
        const r = u < -29 ? 11.2 + (u + 39) * 0.25 : 14.5;
        if (Math.abs(v) <= r) {
          const vn = v / r;
          const nz = Math.sqrt(Math.max(0, 1 - vn * vn * 0.85));
          const groove = (u > -26 && u < -23) ? -0.18 : 0;
          let l = 0.18 + nz * 0.48 - vn * 0.24 + groove;
          if (vn > -0.60 && vn < -0.30) l += 0.22;
          base[i] = pick(GRIP, l, x, y, 0.35);
          tag[i] = 2;
          continue;
        }
      }

      // 3. Chunky vivid neon-yellow marker barrel (u = -18..58)
      if (u >= -18 && u <= 58) {
        const r = u > 46 ? 16.5 - (u - 46) * 0.12 : 16.5;
        if (Math.abs(v) <= r) {
          const vn = v / r;
          const nz = Math.sqrt(Math.max(0, 1 - vn * vn * 0.72));
          let l = 0.22 + nz * 0.48 - vn * 0.20;
          // Broad glossy plastic specular highlight running along barrel
          if (vn > -0.62 && vn < -0.24) {
            l += (1 - Math.abs(vn + 0.43) / 0.19) * 0.38;
          }
          // Subtle molded grip ridge & endcap lip seam
          if (Math.abs(u - 42) < 1.3) l -= 0.22;
          if (u > 48 && u <= 58) {
            base[i] = pick(GRIP, 0.22 + nz * 0.42 - vn * 0.22, x, y, 0.35);
            tag[i] = 4;
            continue;
          }
          base[i] = pick(NEON, l, x, y, 0.40);
          tag[i] = 1;
          continue;
        }
      }
    }
  }

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 76) spr[i] = INK_D;
    }
  }

  function sparkle(cx0, cy0, r) {
    if (r < 1) return;
    const w = hex("#ffffff"), c = hex("#fff588");
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r * 0.5 ? c : w;
      if (cx0 + k > 2 && cx0 + k < N - 3) out[cy0 * N + cx0 + k] = col;
      if (cy0 + k > 2 && cy0 + k < N - 3) out[(cy0 + k) * N + cx0] = col;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const strokeProg = 0.30 + 0.70 * (0.5 - 0.5 * Math.cos(ph)); // smooth sweep extending & glowing!

    // 1. Freshly drawn glowing neon-yellow highlighter ribbon underneath tip (no text!)
    const sx0 = 20, sx1 = Math.round(sx0 + 68 * strokeProg);
    for (let y = 124; y <= 140; y++) {
      const slant = Math.round((132 - y) * 0.55);
      for (let x = sx0 + slant; x <= sx1 + slant; x++) {
        if (x < 4 || x > N - 5) continue;
        const isBorder = y === 124 || y === 140 || x === sx0 + slant || x === sx1 + slant;
        if (isBorder) out[y * N + x] = INK_M;
        else {
          const edge = (y < 127) ? 6 : (y > 137 ? 3 : 4);
          const pulse = ((x + f * 3) % 28 < 5) ? 1 : 0;
          out[y * N + x] = NEON[clamp(edge + pulse, 0, NEON.length - 1)];
        }
      }
    }

    // 2. Highlighter body hovering slightly above the glowing stripe
    const sheenU = ((f / P) * 150) - 65;
    for (let y = 8; y < N - 14; y++) {
      const ty = y + bob;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 8; x < N - 8; x++) {
        const si = y * N + x;
        let c = spr[si];
        if (!c) continue;
        if (tag[si] === 1) {
          const u = (x - cx) * ax + (y - cy) * ay;
          const d = Math.abs(u - sheenU);
          if (d < 8) {
            const idx = neonIdx.get(c);
            if (idx !== undefined) c = NEON[clamp(idx + (d < 3.5 ? 2 : 1), 0, NEON.length - 1)];
          }
        }
        out[ty * N + x] = c;
      }
    }

    // Crisp gleam on the felt chisel tip
    const g = (f + 42) % P;
    if (g < 10) sparkle(45, 118 + bob, [1, 2, 4, 5, 5, 4, 3, 2, 1, 0][g]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_highlighter_yellow_hi;
},
function(){
const stat_pencil_sharpener_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RED = ["#3e0a16", "#641122", "#8e192b", "#ba2535", "#dc3942", "#f05a58", "#f9847c", "#fdc1ba", "#ffffff"].map(hex);
  const STEEL = ["#272d40", "#434c64", "#687390", "#95a0ba", "#c2cbe0", "#e4e9f2", "#ffffff"].map(hex);
  const TRAY = ["#254057", "#3d6687", "#6192b5", "#93bfd9", "#cce7f5", "#e8f6ff"].map(hex);
  const WOOD = ["#6e441e", "#9e6632", "#c88d4c", "#e4b46e", "#f7d89c"].map(hex);
  const BASE = ["#141724", "#242a3d", "#394158", "#555f7c"].map(hex);
  const INK_D = hex("#220a13");
  const INK_M = hex("#451825");

  function pick(ramp, v, x, y, d = 0.40) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundedRectSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    const qx = Math.max(Math.abs(x - cx) - hw, 0);
    const qy = Math.max(Math.abs(y - cy) - hh, 0);
    return Math.hypot(qx, qy) - r;
  }

  // Static cast-metal retro red sharpener body, front bezel, charcoal base feet & clear tray shell
  const bodyBuf = new Uint32Array(N * N);
  const bodyTag = new Uint8Array(N * N); // 1=red, 2=bezel, 3=tray, 4=base

  // Dark non-slip base plate & feet (y=129..142)
  for (let y = 128; y <= 143; y++) {
    for (let x = 28; x <= 116; x++) {
      const footL = x >= 32 && x <= 48;
      const footR = x >= 96 && x <= 112;
      if (y > 136 && !footL && !footR) continue;
      if (y === 143 && (x === 32 || x === 48 || x === 96 || x === 112)) continue;
      const ny = (y - 128) / 15;
      bodyBuf[y * N + x] = pick(BASE, 0.65 - ny * 0.45, x, y, 0.3);
      bodyTag[y * N + x] = 4;
    }
  }

  // Translucent smoky-aqua bottom shavings tray (x=30..114, y=93..131)
  for (let y = 93; y <= 131; y++) {
    for (let x = 30; x <= 114; x++) {
      const nx = (x - 72) / 42;
      const wall = x < 35 || x > 109 || y > 126 || y < 96;
      if (wall) {
        let l = 0.56 - (y - 93) / 38 * 0.25 - nx * 0.14;
        if (x < 35) l += 0.18;
        bodyBuf[y * N + x] = pick(TRAY, l, x, y, 0.3);
      } else {
        // Interior depth shading behind clear acrylic front
        let l = 0.22 + (1 - Math.abs(nx)) * 0.16 - ((y - 93) / 38) * 0.08;
        // Subtle inner diagonal glass reflection stripe
        const diag = x + y * 0.7;
        if (diag > 128 && diag < 136) l += 0.42;
        else if (diag > 142 && diag < 146) l += 0.26;
        bodyBuf[y * N + x] = pick(TRAY, l, x, y, 0.32);
      }
      bodyTag[y * N + x] = 3;
    }
  }

  // Streamlined retro enameled cherry-red cast body (x=28..116, y=22..95)
  for (let y = 20; y <= 96; y++) {
    for (let x = 26; x <= 118; x++) {
      const d = roundedRectSDF(x, y, 28, 22, 116, 95, 16);
      if (d > 0) continue;
      // Slight rounded retro dome tapering softly toward top
      if (y < 42 && Math.abs(x - 72) > 36 + (y - 22) * 0.42) continue;
      const i = y * N + x;
      const nx = (x - 72) / 44;
      const ny = (y - 22) / 73;
      const isRightPanel = x > 92;
      let l;
      if (isRightPanel) {
        // Side perspective shaded flank wrapping toward crank shaft
        l = 0.28 + (1 - ny) * 0.30 - ((x - 92) / 24) * 0.24;
      } else {
        const cyl = Math.sqrt(Math.max(0, 1 - Math.pow((x - 60) / 36, 2) * 0.55));
        l = 0.24 + cyl * 0.40 + (1 - ny) * 0.20 - nx * 0.14;
        // Crisp retro glossy enamel specular highlight ribbon across top-left hood!
        if (y > 28 && y < 44 && x > 38 && x < 84) {
          l += (1 - Math.abs(y - 35) / 8) * 0.34;
        }
        // Subtle bevel crease around front face border
        if (Math.abs(x - 91) < 2) l -= 0.18;
      }
      if (y > 90) l -= 0.18;
      bodyBuf[i] = pick(RED, l, x, y, 0.42);
      bodyTag[i] = 1;
    }
  }

  // Front circular chrome bezel & conical dark-steel pencil insertion chuck (cx=62, cy=61)
  const fcx = 62, fcy = 61;
  for (let y = fcy - 24; y <= fcy + 24; y++) {
    for (let x = fcx - 24; x <= fcx + 24; x++) {
      const dx = x - fcx, dy = y - fcy;
      const r = Math.hypot(dx, dy);
      if (r > 21) continue;
      const i = y * N + x;
      if (r > 17.5) {
        // Beveled outer red collar rim shadow
        bodyBuf[i] = RED[dy > 0 ? 1 : 3];
      } else if (r > 12.2) {
        // Brushed chrome bezel ring catching glossy angled light
        const ang = Math.atan2(dy, dx);
        const l = 0.54 + Math.cos(ang + 2.2) * 0.38;
        bodyBuf[i] = pick(STEEL, l, x, y, 0.32);
      } else if (r > 6.5) {
        // Inner stepped chuck funnel
        bodyBuf[i] = pick(BASE, 0.55 - (12.2 - r) * 0.08 + (dy < 0 ? 0.12 : -0.10), x, y, 0.25);
      } else {
        // Dark deep rotary blade cavity
        bodyBuf[i] = (r < 4.5 && ((dx + dy) & 1)) ? BASE[0] : INK_D;
      }
      bodyTag[i] = 2;
    }
  }

  // Selective outline around static body
  const bodySpr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (bodyBuf[i]) { bodySpr[i] = bodyBuf[i]; continue; }
      const n1 = bodyTag[i - 1], n2 = bodyTag[i + 1], n3 = bodyTag[i - N], n4 = bodyTag[i + N];
      if (n1 || n2 || n3 || n4) bodySpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
    }
  }

  function drawShavingCurl(cx0, cy0, rx, ry, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const u = (dx * c + dy * s) / rx;
        const v = (-dx * s + dy * c) / ry;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        const px = Math.round(cx0 + dx), py = Math.round(cy0 + dy);
        if (px < 36 || px > 108 || py < 97 || py > 125) continue;
        const ruffle = Math.sin(Math.atan2(v, u) * 3) * 0.15;
        out[py * N + px] = pick(WOOD, 0.56 - v * 0.22 + ruffle, px, py, 0.25);
      }
    }
  }

  function drawTube(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx0 = x0 + (x1 - x0) * t, cy0 = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 1.0) continue;
          const px = Math.round(cx0 + dx), py = Math.round(cy0 + dy);
          if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
          if (d > r) out[py * N + px] = INK_D;
          else out[py * N + px] = pick(ramp, 0.60 - dy * 0.14 - dx * 0.08, px, py, 0.25);
        }
      }
    }
  }

  function drawKnob(cx0, cy0, rx, ry) {
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d > 1.4) continue;
        const px = x0 + dx, py = y0 + dy;
        if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
        if (d > 1.0) out[py * N + px] = INK_D;
        else {
          const nz = Math.sqrt(1 - d);
          out[py * N + px] = pick(RED, 0.24 + nz * 0.56 - dx * 0.08 - dy * 0.10, px, py, 0.25);
        }
      }
    }
    // Crisp specular dot on red handle knob
    if (y0 - 2 > 3 && x0 - 2 > 3) out[(y0 - 2) * N + x0 - 2] = RED[8];
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const shakeY = Math.round(Math.sin(ph * 2) * 0.8);

    // 1. Stamp static retro sharpener body
    for (let y = 18; y < 148; y++) {
      const ty = y + shakeY;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 22; x < 124; x++) {
        const c = bodySpr[y * N + x];
        if (c) out[ty * N + x] = c;
      }
    }

    // 2. Curly warm-tan cedar wood pencil shavings nestled & subtly tumbling inside clear tray!
    const bob1 = Math.sin(ph) * 2.5;
    const bob2 = Math.cos(ph) * 2.0;
    drawShavingCurl(50, 118 + shakeY + bob1 * 0.4, 6.2, 4.5, 0.3 + bob1 * 0.1);
    drawShavingCurl(70, 115 + shakeY + bob2 * 0.5, 7.2, 5.2, -0.4 + bob2 * 0.12);
    drawShavingCurl(91, 119 + shakeY - bob1 * 0.4, 6.5, 4.2, 0.6 - bob1 * 0.08);
    drawShavingCurl(61, 108 + shakeY + Math.abs(Math.sin(ph)) * -4.0, 4.8, 3.6, ph);

    // Crisp glass specular streak restored cleanly over the shavings inside the clear tray
    for (let y = 96; y <= 125; y++) {
      const gx = Math.round(132 - y * 0.7);
      if (gx >= 36 && gx <= 108 && ((y + shakeY) & 1) === 0) out[(y + shakeY) * N + gx] = TRAY[5];
    }

    // 3. Revolving chrome crank arm & red fluted knob on right flank!
    const pivotX = 114, pivotY = 62 + shakeY;
    const elbowX = 128, elbowY = 62 + shakeY;
    const radius = 26;
    const knobX = elbowX + Math.sin(ph) * 5.5;
    const knobY = elbowY - Math.cos(ph) * radius;
    const inFront = Math.sin(ph) >= 0;

    // Horizontal chrome shaft axle
    drawTube(pivotX, pivotY, elbowX, elbowY, 4.0, STEEL);
    // Depth-ordered revolving crank arm + knob handle
    if (!inFront) {
      drawKnob(knobX + 10, knobY, 6.2, 5.8);
      drawTube(elbowX, elbowY, knobX, knobY, 3.2, STEEL);
      drawTube(knobX, knobY, knobX + 9, knobY, 3.0, STEEL);
    } else {
      drawTube(elbowX, elbowY, knobX, knobY, 3.2, STEEL);
      drawTube(knobX, knobY, knobX + 9, knobY, 3.0, STEEL);
      drawKnob(knobX + 10, knobY, 6.5, 6.0);
    }

    // Tiny smooth center rotation highlight inside the front chuck cavity
    const bladeA = Math.round(fcx + Math.cos(ph * 2) * 3.2);
    const bladeB = Math.round(fcy + shakeY + Math.sin(ph * 2) * 3.2);
    out[bladeB * N + bladeA] = STEEL[5];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pencil_sharpener_hi;
}
]);

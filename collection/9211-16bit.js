window.pixelBatch("9211-16bit",[
function(){
const gui_ranking_podium_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    G0: pack("#754410"), G1: pack("#ad6e18"), G2: pack("#de9e24"),
    G3: pack("#f9cb42"), G4: pack("#fff3a3"),
    S0: pack("#46536e"), S1: pack("#6d7f9e"), S2: pack("#9eb0cc"),
    S3: pack("#cdd8eb"), S4: pack("#f0f6ff"),
    B0: pack("#592916"), B1: pack("#8c4420"), B2: pack("#bd6630"),
    B3: pack("#e09255"), B4: pack("#f7c48b"),
    R0: pack("#7d182d"), R1: pack("#cc2944"), R2: pack("#ff6b7f"),
    E0: pack("#1d8052"), E1: pack("#58e094"),
    U0: pack("#256ad0"), U1: pack("#7cc6ff"),
    W: pack("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= (r + 0.3) * (r + 0.3)) put(x, y, typeof c === "function" ? c(dx, dy) : c);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glint(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : col);
      put(cx, cy + k, k === 0 ? C.W : col);
    }
  }

  function block(x, y, w, h, ramp, shineX) {
    // Top perspective cap ledge
    poly([[x + 2, y - 4], [x + w - 2, y - 4], [x + w, y], [x, y]], (px, py) => {
      return py < y - 2 ? ramp[4] : ramp[3];
    });
    // Beveled front face
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (Math.abs((px + py * 0.45) - shineX) < 1.8) { put(px, py, C.W); continue; }
        if (j === 0) put(px, py, ramp[4]);
        else if (j >= h - 3) put(px, py, ramp[0]);
        else if (i <= 1) put(px, py, ramp[3]);
        else if (i >= w - 2) put(px, py, ramp[0]);
        else if (j === 3 || j === h - 6) put(px, py, ramp[1]);
        else put(px, py, i < w * 0.4 ? ramp[2] : ramp[1]);
      }
    }
    // Inset recessed inner trim panel
    rect(x + 3, y + 5, w - 6, h - 11, ramp[1]);
    rect(x + 3, y + 5, w - 6, 1, ramp[0]);
    rect(x + 3, y + 5, 1, h - 11, ramp[0]);
    rect(x + 4, y + h - 7, w - 7, 1, ramp[3]);
  }

  function render(f) {
    const t = f / 36;
    const crownBob = Math.round(Math.sin(t * Math.PI * 2) * 2.1);
    const shine = ((f * 2.5) % 86) + 2;

    // Three-tier 3D podiums: Left Silver (2nd), Right Bronze (3rd), Center Gold (1st)
    layer(() => {
      // Base foundation plinth under all three blocks
      rect(6, 58, 58, 3, C.S0);
      rect(6, 58, 58, 1, C.S2);

      // Left Silver 2nd place
      block(8, 39, 17, 19, [C.S0, C.S1, C.S2, C.S3, C.S4], shine + 24);
      // Silver twin bar emblem (no digits)
      rect(13, 47, 3, 6, C.S0); rect(13, 47, 2, 5, C.S4);
      rect(18, 47, 3, 6, C.S0); rect(18, 47, 2, 5, C.S4);

      // Right Bronze 3rd place
      block(45, 44, 17, 14, [C.B0, C.B1, C.B2, C.B3, C.B4], shine - 10);
      // Bronze triple chevron dot emblem (no digits)
      disc(53.5, 51, 2.3, (dx, dy) => (dx < 0 && dy < 0 ? C.B4 : C.B0));
      put(53, 50, C.W);

      // Center tallest Gold 1st place
      block(24, 30, 22, 28, [C.G0, C.G1, C.G2, C.G3, C.G4], shine + 10);
      // Central glowing star crest emblem on gold face (no digits)
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5;
        const r = (k & 1) ? 2.8 : 6.0;
        pts.push([35 + Math.cos(a) * r, 44 + Math.sin(a) * r]);
      }
      poly(pts, (x, y) => (x < 35 && y < 44 ? C.W : y < 46 ? C.G4 : C.G0));
      put(34, 43, C.W);
    }, C.K, 2);

    // Floating golden royal crown above gold podium
    const cy = 19 + crownBob;
    layer(() => {
      // Soft crimson velvet inner crown cushion
      poly([[27, cy], [31, cy - 8], [35, cy - 10], [39, cy - 8], [43, cy]], (x, y) => {
        return y < cy - 5 ? C.R2 : x < 35 ? C.R1 : C.R0;
      });
      // Golden 3-prong sculpted crown body
      poly([
        [24, cy - 8], [29, cy - 2], [35, cy - 11],
        [41, cy - 2], [46, cy - 8], [44, cy + 5], [26, cy + 5]
      ], (x, y) => {
        if (y >= cy + 2) return x < 35 ? C.G3 : C.G1;
        if (x < 31) return C.G4;
        if (x < 38) return C.G3;
        return C.G2;
      });
      // Rim bottom bevel band
      rect(26, cy + 2, 18, 3, C.G1);
      rect(26, cy + 2, 16, 1, C.G4);
      // Jewels along crown band (ruby center, emerald left, sapphire right)
      disc(35, cy + 3, 1.8, (dx, dy) => (dx < 0 ? C.R2 : C.R0));
      put(34, cy + 2, C.W);
      put(29, cy + 3, C.E1); put(30, cy + 3, C.E0);
      put(40, cy + 3, C.U1); put(41, cy + 3, C.U0);
      // Round gleaming pearl finials atop prongs
      for (const [px, py] of [[24, cy - 9], [35, cy - 12], [46, cy - 9]]) {
        disc(px, py, 2.0, (dx, dy) => (dx < 0 && dy < 0 ? C.W : dy > 0 ? C.S2 : C.G4));
      }
      // Subtle highlight along center spike
      seg(34, cy - 9, 34, cy, C.W);
    }, C.K, 2);

    // Floating sparkle stars around crown
    if (f >= 2 && f <= 12) glint(19, 13 + crownBob, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0, 0][f - 2], C.G4);
    if (f >= 18 && f <= 28) glint(51, 16 + crownBob, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0, 0][f - 18], C.G4);
    if (f >= 10 && f <= 20) glint(35, 39, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0, 0][f - 10], C.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_ranking_podium_16bit;
},
function(){
const gui_gacha_ticket_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    Y0: pack("#7a4610"), Y1: pack("#b8781c"), Y2: pack("#e8ad2c"),
    Y3: pack("#ffda54"), Y4: pack("#fff4ab"),
    V0: pack("#28164d"), V1: pack("#46237d"), V2: pack("#6c32ab"),
    V3: pack("#9c4ed4"), M0: pack("#cf489e"),
    W: pack("#ffffff"), C0: pack("#a8eeff")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.24;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? C.W : col);
      put(cx, cy + i, i === 0 ? C.W : col);
    }
    if (r >= 2) {
      put(cx - 1, cy - 1, C.W); put(cx + 1, cy - 1, C.W);
      put(cx - 1, cy + 1, C.W); put(cx + 1, cy + 1, C.W);
    }
  }

  function render(f) {
    const t = f / 48;
    const cx = 35, cy = 35 + Math.round(Math.sin(t * Math.PI * 2) * 2.2);
    const ang = -0.34 + Math.sin(t * Math.PI * 2 - 0.6) * 0.08;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = 25, hh = 15;
    const shineU = ((f * 2.0) % 92) - 46;

    // Thick tilted golden-bordered summoning ticket with side notches & stub perforation
    layer(() => {
      // Subtle 3D thickness edge offset downward
      for (let y = cy - 30; y <= cy + 30; y++) {
        for (let x = cx - 32; x <= cx + 32; x++) {
          const dx = x - cx, dy = y - (cy + 3);
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
          if (Math.hypot(Math.abs(u) - hw, v) < 4.5) continue;
          put(x, y, C.Y0);
        }
      }

      // Main front ticket face
      for (let y = cy - 30; y <= cy + 30; y++) {
        for (let x = cx - 32; x <= cx + 32; x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
          // Semicircular punch notches at left and right edges
          if (Math.hypot(Math.abs(u) - hw, v) < 4.5) continue;
          // Slight corner bevel
          if (Math.abs(u) > hw - 1.5 && Math.abs(v) > hh - 1.5) continue;

          // Sweep golden-white light band across entire ticket
          const sheenDist = Math.abs((u + v * 0.7) - shineU);
          const isHotSheen = sheenDist < 2.6;
          const isSoftSheen = sheenDist < 5.5;

          const notchDist = Math.min(Math.hypot(u + hw, v), Math.hypot(u - hw, v));
          const isBorder = Math.abs(u) > hw - 3.6 || Math.abs(v) > hh - 3.6 || notchDist < 7.2;

          if (isBorder) {
            if (isHotSheen) { put(x, y, C.W); continue; }
            const lit = (-u * 0.025 - v * 0.055) + dither(x, y);
            put(x, y, isSoftSheen ? C.Y4 : lit > 0.35 ? C.Y4 : lit > 0.0 ? C.Y3 : lit > -0.35 ? C.Y2 : C.Y1);
            continue;
          }

          // Perforation dashed divider line near right stub
          if (Math.abs(u - 13) < 0.75) {
            const dash = Math.floor((v + hh) / 3) & 1;
            put(x, y, dash ? C.Y3 : C.V0);
            continue;
          }

          // Inner starlit royal purple-to-magenta field
          if (isHotSheen) { put(x, y, C.Y4); continue; }
          if (isSoftSheen) { put(x, y, C.M0); continue; }

          // Gold inner filigree hairline border
          const innerRim = Math.abs(u) > hw - 4.8 || Math.abs(v) > hh - 4.8;
          if (innerRim && ((Math.floor(u + v + 50)) % 3 !== 0)) {
            put(x, y, C.Y1);
            continue;
          }

          // Right stub diamond accents
          if (u > 15.5) {
            const dStub = Math.abs(u - 18.5) + Math.abs(v);
            if (dStub < 2.6) { put(x, y, dStub < 1.2 ? C.Y4 : C.Y2); continue; }
          }

          // Center 5-point sculpted golden star emblem!
          const sx = u + 3.2, sy = v;
          const rDist = Math.hypot(sx, sy);
          const sAng = Math.atan2(sy, sx) + Math.PI / 2;
          const sector = ((sAng % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4);
          const fold = Math.abs(sector - Math.PI * 0.2) / (Math.PI * 0.2);
          const starR = 4.6 + fold * 5.8;
          if (rDist <= starR) {
            if (rDist > starR - 1.15) { put(x, y, C.Y0); continue; }
            if (rDist < 2.2) { put(x, y, C.W); continue; }
            const facet = Math.floor(((sAng + Math.PI * 2) / (Math.PI * 0.2))) & 1;
            put(x, y, facet ? (sy < 2 ? C.Y4 : C.Y3) : (sy < 0 ? C.Y3 : C.Y2));
            continue;
          }

          // Background gradient + stardust flecks
          const grad = 0.55 - (u / hw) * 0.22 - (v / hh) * 0.35 + dither(x, y);
          let c = grad > 0.78 ? C.M0 : grad > 0.52 ? C.V3 : grad > 0.26 ? C.V2 : grad > 0.0 ? C.V1 : C.V0;
          // Crisp star specks
          const gx = Math.round(u + 40), gy = Math.round(v + 30);
          if ((gx * 7 + gy * 13) % 41 === 0 && rDist > 11.5 && u < 11) c = C.Y4;
          put(x, y, c);
        }
      }
    }, C.K, 2);

    // Twinkling corner sparkles orbiting the ticket
    if (f < 14) {
      const r = [0, 1, 2, 3, 4, 4, 3, 2, 2, 1, 1, 0, 0, 0][f];
      star(17, 17, r, C.Y4);
    }
    if (f >= 18 && f < 32) {
      const r = [0, 1, 2, 3, 4, 4, 3, 2, 2, 1, 1, 0, 0, 0][f - 18];
      star(54, 15, r, C.C0);
    }
    if (f >= 32 && f < 46) {
      const r = [0, 1, 2, 3, 4, 3, 2, 2, 1, 1, 0, 0, 0, 0][f - 32];
      star(52, 53, r, C.Y3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_gacha_ticket_16bit;
},
function(){
const gui_stamina_bolt_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    D0: pack("#1a2640"), D1: pack("#263d66"), D2: pack("#375a8f"),
    T0: pack("#2a6880"), T1: pack("#3da6bf"), T2: pack("#75dcf0"), T3: pack("#d2f8ff"),
    M0: pack("#48556e"), M1: pack("#7c8da8"), M2: pack("#bac8df"), M3: pack("#eef4ff"),
    O0: pack("#8f2f0d"), O1: pack("#d45714"), O2: pack("#f78b1e"),
    Y0: pack("#ffc828"), Y1: pack("#ffe85c"), Y2: pack("#fff8b8"),
    W: pack("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) put(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function render(f) {
    const t = f / 36;
    const cx = 34, cy = 34;
    const ringWave = (f % 18) / 18;
    const jolt = [0, 1, 0, -1, 0, 2, 1, 0, 0, 1, 0, -1][f % 12];
    const surge = Math.abs(Math.sin(t * Math.PI * 4));
    const boltScale = 1.0 + surge * 0.08 + (jolt === 2 ? 0.06 : 0);

    // Round energy gauge casing frame with glowing inner halo rings
    layer(() => {
      disc(cx, cy, 24.5 + surge * 1.1, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        // Dark core interior with pulsing concentric energy halo
        if (d < 19.6) {
          const pulseR = 6 + ringWave * 13;
          if (Math.abs(d - pulseR) < 1.9) return ringWave < 0.5 ? C.T3 : C.T2;
          if (d < 11 + surge * 3) return C.D2;
          if (d < 15.5) return C.D1;
          return C.D0;
        }
        // Inner cyan glowing collar
        if (d < 21.6) {
          const ang = Math.atan2(dy, dx) + t * Math.PI * 2;
          return Math.sin(ang * 2) > 0.2 ? C.T3 : C.T1;
        }
        // Outer metallic steel bevel ring
        const nx = dx / d, ny = dy / d;
        const rim = -0.55 * nx - 0.65 * ny + (d > 23.8 ? -0.22 : 0.08);
        return rim > 0.45 ? C.M3 : rim > 0.05 ? C.M2 : rim > -0.35 ? C.M1 : C.M0;
      });
      // Four cardinal node studs on outer casing
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2;
        disc(cx + Math.cos(a) * 23.2, cy + Math.sin(a) * 23.2, 2.4, (x, y, dx, dy) => {
          return dx < 0 && dy < 0 ? C.Y2 : dy > 1 ? C.O1 : C.Y0;
        });
        put(cx + Math.cos(a) * 23.2 - 1, cy + Math.sin(a) * 23.2 - 1, C.W);
      }
    }, C.K, 2);

    // Sculpted jagged yellow-orange lightning bolt slightly breaking out top/bottom
    const rawPts = [
      [4, -24], [-11, 2], [-1, 2], [-8, 24],
      [13, -3], [2, -3]
    ];
    const pts = rawPts.map(([px, py]) => [
      cx + px * boltScale + (jolt === 2 ? 1 : 0),
      cy + py * boltScale
    ]);
    layer(() => {
      poly(pts, (x, y) => {
        const dy = y - cy, dx = x - cx;
        if (surge > 0.72 && Math.abs(dx + dy * 0.25) < 2.2) return C.W;
        if (dy > 11) return dx < 0 ? C.O2 : C.O1;
        if (dy > 4) return dx < 2 ? C.Y0 : C.O2;
        if (dx > 4 || dy > -2) return C.Y0;
        if (dx < -3 && dy < 0) return C.Y2;
        return C.Y1;
      });
      // Bright razor white inner electric core spine
      seg(cx + 2 * boltScale, cy - 18 * boltScale, cx - 5 * boltScale, cy - 1 * boltScale, C.W);
      seg(cx + 6 * boltScale, cy - 1 * boltScale, cx - 5 * boltScale, cy + 17 * boltScale, C.Y2);
      put(cx - 4 * boltScale, cy + 1, C.W);
      // Warm orange shadow rim along bottom-right edge
      seg(cx + 10 * boltScale, cy - 2 * boltScale, cx - 6 * boltScale, cy + 20 * boltScale, C.O1);
    }, C.K, 2);

    // Snappy crackling mini spark arcs jumping around the bolt
    const sparkIdx = f % 6;
    if (sparkIdx === 0 || sparkIdx === 1) {
      seg(cx - 16, cy - 10, cx - 12, cy - 13, C.T3);
      seg(cx - 12, cy - 13, cx - 10, cy - 9, C.W);
    }
    if (sparkIdx === 2 || sparkIdx === 3) {
      seg(cx + 11, cy + 8, cx + 16, cy + 5, C.T3);
      seg(cx + 16, cy + 5, cx + 14, cy + 11, C.W);
    }
    if (sparkIdx === 4 || sparkIdx === 5) {
      seg(cx + 11, cy - 14, cx + 15, cy - 17, C.Y2);
      seg(cx - 14, cy + 13, cx - 17, cy + 10, C.T3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_stamina_bolt_16bit;
},
function(){
const gui_friend_heart_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    Y0: pack("#a66316"), Y1: pack("#de9d24"), Y2: pack("#f9ce42"),
    Y3: pack("#fff3a3"), W: pack("#ffffff"),
    R0: pack("#691026"), R1: pack("#ad1c38"), R2: pack("#e3324f"),
    R3: pack("#ff667e"), R4: pack("#ffadbd"),
    P0: pack("#82183b"), P1: pack("#c92c5c"), P2: pack("#f5567e"),
    P3: pack("#ff8aa8"), P4: pack("#ffc8d6")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawHeart(cx, cy, s, rot, sx, sy, ramp, shine) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(s * 1.45) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (s * sx);
        const v = -(-dx * sa + dy * ca) / (s * sy) + 0.1;
        // Classic plump heart implicit equation
        const a = u * u + v * v - 1;
        const fval = a * a * a - u * u * v * v * v;
        if (fval <= 0) {
          const lum = 0.55 - 0.35 * u + 0.38 * v - fval * 0.25 + shine;
          // Crisp glossy highlight pill top-left lobe
          if (Math.hypot(u + 0.48, v - 0.46) < 0.22) { put(x, y, C.W); continue; }
          if (Math.hypot(u + 0.35, v - 0.24) < 0.12) { put(x, y, C.W); continue; }
          if (lum > 0.94) put(x, y, ramp[4]);
          else if (lum > 0.72) put(x, y, ramp[3]);
          else if (lum > 0.44) put(x, y, ramp[2]);
          else if (lum > 0.2) put(x, y, ramp[1]);
          else put(x, y, ramp[0]);
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? C.W : C.Y3);
      put(cx, cy + i, i === 0 ? C.W : C.Y3);
    }
  }

  function render(f) {
    const t = f / 36;
    const cx = 34, cy = 34;
    const haloPulse = Math.sin(t * Math.PI * 2) * 1.1;
    const rOut = 25.0 + haloPulse;
    const rIn = 20.8 + haloPulse * 0.6;

    // Warm golden circular halo ring surrounding both hearts
    layer(() => {
      for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
        for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d < rIn || d > rOut) continue;
          const ang = Math.atan2(dy, dx) + t * Math.PI * 2;
          const segGlow = Math.sin(ang * 4) * 0.25;
          const band = (d - rIn) / (rOut - rIn) + segGlow;
          if (band > 0.72) put(x, y, C.Y3);
          else if (band > 0.36) put(x, y, C.Y2);
          else if (band > 0.08) put(x, y, C.Y1);
          else put(x, y, C.Y0);
        }
      }
      // Small gleaming golden pearl nodes orbiting around halo
      for (let k = 0; k < 4; k++) {
        const a = t * Math.PI * 2 + k * Math.PI / 2;
        const nx = cx + Math.cos(a) * ((rIn + rOut) * 0.5);
        const ny = cy + Math.sin(a) * ((rIn + rOut) * 0.5);
        put(nx, ny, C.W);
        put(nx - 1, ny, C.Y3); put(nx + 1, ny, C.Y3);
        put(nx, ny - 1, C.Y3); put(nx, ny + 1, C.Y3);
      }
    }, C.K, 1);

    // Alternating bouncy hops for left smaller pink-red heart and right larger crimson heart
    const bL = Math.max(0, Math.sin(t * Math.PI * 2));
    const bR = Math.max(0, Math.sin((t + 0.5) * Math.PI * 2));

    const liftL = Math.round(bL * 4.2);
    const sxL = bL < 0.15 ? 1.07 : bL > 0.75 ? 0.96 : 1.0;
    const syL = bL < 0.15 ? 0.93 : bL > 0.75 ? 1.06 : 1.0;

    const liftR = Math.round(bR * 4.2);
    const sxR = bR < 0.15 ? 1.07 : bR > 0.75 ? 0.96 : 1.0;
    const syR = bR < 0.15 ? 0.93 : bR > 0.75 ? 1.06 : 1.0;

    // Back nestled smaller heart (left, tilted gently left)
    layer(() => {
      drawHeart(23, 39 - liftL, 10.6, -0.22, sxL, syL,
        [C.P0, C.P1, C.P2, C.P3, C.P4], bL * 0.25);
    }, C.K, 2);

    // Front nestled larger crimson heart (right, tilted gently right)
    layer(() => {
      drawHeart(41, 33 - liftR, 12.8, 0.18, sxR, syR,
        [C.R0, C.R1, C.R2, C.R3, C.R4], bR * 0.25);
    }, C.K, 2);

    // Twinkling golden sparkles popping above the bouncing hearts
    if (bL > 0.45) spark(15, 22 - liftL, bL > 0.8 ? 3 : 2);
    if (bR > 0.45) spark(53, 16 - liftR, bR > 0.8 ? 4 : 2);
    if (f % 18 < 7) spark(34, 54, [0, 1, 2, 2, 1, 1, 0][f % 18]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_friend_heart_16bit;
},
function(){
const gui_craft_hammer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    Y0: pack("#754414"), Y1: pack("#b3741e"), Y2: pack("#e0a630"),
    Y3: pack("#f9d458"), Y4: pack("#fff3b0"),
    D0: pack("#1f2638"), D1: pack("#303b54"), D2: pack("#465578"),
    S0: pack("#46536e"), S1: pack("#7384a3"), S2: pack("#a8b9d4"),
    S3: pack("#dce6f5"), W: pack("#ffffff"),
    H0: pack("#4f2715"), H1: pack("#824422"), H2: pack("#b56934"), H3: pack("#e09b5e"),
    I0: pack("#3a4257"), I1: pack("#5e6a85"), I2: pack("#8e9cb8"), I3: pack("#c8d5eb")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(ax, ay, bx, by, r, fn) {
    const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / len2));
        const ex = x - (ax + t * vx), ey = y - (ay + t * vy);
        if (ex * ex + ey * ey <= (r + 0.35) * (r + 0.35)) {
          put(x, y, typeof fn === "function" ? fn(x, y, ex, ey, t) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glint(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : C.Y4);
      put(cx, cy + k, k === 0 ? C.W : C.Y4);
    }
  }

  function render(f) {
    const t = f / 48;
    const cx = 34, cy = 34;
    // Rotate exactly 2 tooth pitches (60deg) over 48 frames for silky seamless rotation
    const rot = t * (Math.PI / 3);
    const sweep = ((f * 2.2) % 80) - 18;
    const isSheen = (x, y) => Math.abs((x + y * 0.7) - (sweep + 26)) < 2.2;

    // Rotating 12-tooth brass cogwheel frame with recessed slate interior
    layer(() => {
      for (let y = cy - 28; y <= cy + 28; y++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d < 16.5) {
            // Recessed dark slate cavity
            put(x, y, d < 10 ? C.D2 : d < 14 ? C.D1 : C.D0);
            continue;
          }
          const a = Math.atan2(dy, dx) - rot;
          const tooth = Math.cos(a * 12);
          const outerR = tooth > 0.35 ? 25.8 : tooth > 0.12 ? 23.2 : 21.2;
          if (d > outerR) continue;
          const nx = dx / d, ny = dy / d;
          const rim = -0.55 * nx - 0.65 * ny + (d < 18.2 ? 0.25 : d > 21.0 ? -0.15 : 0);
          if (d < 17.6) put(x, y, rim > 0 ? C.Y4 : C.Y0);
          else if (rim > 0.5) put(x, y, C.Y4);
          else if (rim > 0.14) put(x, y, C.Y3);
          else if (rim > -0.22) put(x, y, C.Y2);
          else if (rim > -0.5) put(x, y, C.Y1);
          else put(x, y, C.Y0);
        }
      }
    }, C.K, 2);

    // Crossed open-end steel wrench spanner (bottom-right to top-left)
    layer(() => {
      // Shaft
      cap(47, 47, 21, 21, 3.0, (x, y, ex, ey) => {
        if (isSheen(x, y)) return C.W;
        const l = (-ex + ey) / 3.0;
        return l > 0.45 ? C.S3 : l > 0 ? C.S2 : l > -0.45 ? C.S1 : C.S0;
      });
      // Center grip recessed slot
      cap(42, 42, 26, 26, 1.0, C.S0);
      // Lower-right rounded collar jaw head
      for (let y = 41; y <= 56; y++) {
        for (let x = 41; x <= 56; x++) {
          const dx = x - 48.5, dy = y - 48.5;
          const d = Math.hypot(dx, dy);
          if (d > 6.2) continue;
          const u = (dx + dy) * 0.707, v = (-dx + dy) * 0.707;
          if (u > 1.2 && Math.abs(v) < 2.8) continue; // U-notch cutout
          if (isSheen(x, y)) put(x, y, C.W);
          else put(x, y, v > 1 ? C.S3 : u > 0 ? C.S2 : C.S0);
        }
      }
      // Upper-left open jaw head
      for (let y = 12; y <= 27; y++) {
        for (let x = 12; x <= 27; x++) {
          const dx = x - 19.5, dy = y - 19.5;
          const d = Math.hypot(dx, dy);
          if (d > 6.4) continue;
          const u = (dx + dy) * 0.707, v = (-dx + dy) * 0.707;
          if (u < -1.0 && Math.abs(v) < 2.9) continue; // U-notch cutout
          if (isSheen(x, y)) put(x, y, C.W);
          else put(x, y, v < -0.5 ? C.S3 : u < 0 ? C.S2 : C.S0);
        }
      }
    }, C.K, 2);

    // Crossed wooden-handled iron hammer (bottom-left to top-right)
    layer(() => {
      // Sturdy oak handle
      cap(18, 50, 44, 24, 3.1, (x, y, ex, ey, s) => {
        const rib = s < 0.35 && (Math.floor(s * 24) % 2 === 0) ? -0.2 : 0;
        const l = (-ex - ey) / 3.0 + rib;
        if (l > 0.52) return C.H3;
        if (l > 0.08) return C.H2;
        if (l > -0.38) return C.H1;
        return C.H0;
      });
      // Sculpted iron hammer head at upper-right
      poly([
        [37, 15], [44, 15], [53, 24], [52, 29],
        [47, 31], [41, 27], [34, 20]
      ], (x, y) => {
        if (isSheen(x, y)) return C.W;
        const u = (x - 43) + (y - 22);
        if (u < -5) return C.I3;
        if (u < 1) return C.I2;
        if (u < 6) return C.I1;
        return C.I0;
      });
      // Flat forged steel striking face bevel highlight
      poly([[46, 17], [52, 23], [51, 25], [45, 19]], (x, y) => (isSheen(x, y) ? C.W : C.I3));
      // Small brass pin collar where head joins wood shaft
      put(42, 23, C.Y3); put(43, 22, C.Y2);
    }, C.K, 2);

    // Bright glint sparks on hammer head and wrench jaw
    if (f >= 10 && f <= 20) glint(50, 17, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 10]);
    if (f >= 30 && f <= 40) glint(16, 16, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 30]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_craft_hammer_16bit;
},
function(){
const gui_sound_bgm_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    B0: pack("#182042"), B1: pack("#243366"), B2: pack("#344c91"),
    B3: pack("#4e74bd"), B4: pack("#82abed"),
    M0: pack("#3d4d73"), M1: pack("#6981ad"), M2: pack("#a4bae0"), M3: pack("#e0ecfa"),
    A0: pack("#146287"), A1: pack("#1f9bd1"), A2: pack("#47cbf2"),
    A3: pack("#8ce8ff"), A4: pack("#d4f7ff"), W: pack("#ffffff"),
    G0: pack("#ffeb85")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.22;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) put(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function rotEll(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1.04) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function waveArc(cx, cy, r, a0, a1, col) {
    for (let a = a0; a <= a1; a += 0.08) {
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      put(x, y, col);
      put(x + Math.cos(a), y + Math.sin(a), col === C.W ? C.A3 : col);
    }
  }

  function render(f) {
    const t = f / 36;
    const cx = 34, cy = 34;
    const beat = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = Math.round(beat * 3.0);
    const tilt = Math.sin(t * Math.PI * 2) * 0.14;
    const pulseR = beat * 0.9;

    // Glossy circular button badge
    layer(() => {
      disc(cx, cy, 25.0 + pulseR * 0.5, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        // Inner twilight blue recessed button face
        if (d < 20.6) {
          const lum = 0.55 - dy * 0.025 - dx * 0.015 + (d > 17.6 ? -0.18 : 0) + dither(x, y);
          // Glossy top crescent reflection
          if (dy < -7 && d < 18.2 && d > 12.2 && Math.abs(dx) < 13) return C.B3;
          return lum > 0.65 ? C.B2 : lum > 0.34 ? C.B1 : C.B0;
        }
        // Metallic silver-blue beveled outer ring
        const nx = dx / d, ny = dy / d;
        const rim = -0.55 * nx - 0.65 * ny + (d > 23.6 ? -0.25 : 0.08);
        if (d < 21.4) return rim > 0 ? C.M3 : C.B0;
        return rim > 0.48 ? C.M3 : rim > 0.08 ? C.M2 : rim > -0.32 ? C.M1 : C.M0;
      });
      // Glossy outer top-left button rim arc
      for (let a = 3.55; a <= 4.35; a += 0.07) {
        put(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23, C.W);
      }
    }, C.K, 2);

    // Pulsing sound waves rippling inside the button on left and right sides
    const w1 = (f % 18) / 18;
    const w2 = ((f + 9) % 18) / 18;
    for (const [wt, side] of [[w1, 1], [w2, -1]]) {
      const wr = 11 + wt * 7.5;
      const col = wt < 0.4 ? C.W : wt < 0.72 ? C.A3 : C.A1;
      if (side > 0) waveArc(cx + 1, cy - 1, wr, -0.45, 0.45, col);
      else waveArc(cx - 1, cy - 1, wr, Math.PI - 0.45, Math.PI + 0.45, col);
    }

    // Beamed eighth note bouncing joyfully inside button
    const nx = cx + Math.round(Math.sin(t * Math.PI * 2) * 1.2);
    const ny = cy + 1 - lift;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rx = (lx, ly) => nx + lx * ca - ly * sa;
    const ry = (lx, ly) => ny + lx * sa + ly * ca;
    const noteShade = (x, y) => {
      const rel = (y - (ny - 15)) / 28;
      if (rel < 0.22) return C.A4;
      if (rel < 0.48) return C.A3;
      if (rel < 0.76) return C.A2;
      return C.A1;
    };

    layer(() => {
      // Left stem
      poly([
        [rx(-5, 9), ry(-5, 9)], [rx(-1.5, 9), ry(-1.5, 9)],
        [rx(-1.5, -10), ry(-1.5, -10)], [rx(-5, -10), ry(-5, -10)]
      ], noteShade);
      // Right stem
      poly([
        [rx(9, 5), ry(9, 5)], [rx(12.5, 5), ry(12.5, 5)],
        [rx(12.5, -14), ry(12.5, -14)], [rx(9, -14), ry(9, -14)]
      ], noteShade);
      // Thick slanted top connecting beam crossbar
      poly([
        [rx(-5, -10), ry(-5, -10)], [rx(12.5, -15), ry(12.5, -15)],
        [rx(12.5, -9), ry(12.5, -9)], [rx(-5, -4), ry(-5, -4)]
      ], (x, y) => (y < ny - 10 ? C.W : y < ny - 8 ? C.A4 : C.A2));
      // Subtle beam highlight stripe
      poly([
        [rx(-4, -9), ry(-4, -9)], [rx(11, -13.5), ry(11, -13.5)],
        [rx(11, -11.5), ry(11, -11.5)], [rx(-4, -7), ry(-4, -7)]
      ], C.W);

      // Left plump tilted oval notehead
      rotEll(rx(-7.5, 10), ry(-7.5, 10), 6.2, 4.7, -0.35 + tilt, (x, y, u, v) => {
        if (Math.hypot(u + 0.35, v + 0.35) < 0.32) return C.W;
        const l = 0.52 - 0.38 * u - 0.45 * v;
        return l > 0.78 ? C.A4 : l > 0.5 ? C.A3 : l > 0.22 ? C.A2 : C.A0;
      });
      // Right plump tilted oval notehead
      rotEll(rx(6.5, 6), ry(6.5, 6), 6.2, 4.7, -0.35 + tilt, (x, y, u, v) => {
        if (Math.hypot(u + 0.35, v + 0.35) < 0.32) return C.W;
        const l = 0.52 - 0.38 * u - 0.45 * v;
        return l > 0.78 ? C.A4 : l > 0.5 ? C.A3 : l > 0.22 ? C.A2 : C.A0;
      });
    }, C.K, 2);

    // Tiny golden sparkle dot bouncing off beam corner on beat peak
    if (beat > 0.65) {
      const sx = nx + 14, sy = ny - 14;
      put(sx, sy, C.W);
      put(sx - 1, sy, C.G0); put(sx + 1, sy, C.G0);
      put(sx, sy - 1, C.G0); put(sx, sy + 1, C.G0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_sound_bgm_16bit;
},
function(){
const fx_water_splash_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#1c2440"),
    W0: pack("#16508c"), W1: pack("#2478bf"), W2: pack("#3aa8e8"),
    W3: pack("#75d4fc"), W4: pack("#c4f0ff"), W: pack("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.04) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function drop(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const pinch = v < 0 ? 1 + v * 0.55 : 1;
        if (pinch > 0.08 && (u / pinch) * (u / pinch) + v * v <= 1.0) {
          put(x, y, v < -0.22 ? C.W : u < -0.15 ? C.W4 : v > 0.45 ? C.W1 : C.W3);
        }
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glint(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, C.W);
      put(cx, cy + k, C.W);
    }
  }

  function render(f) {
    const t = f / 36;
    const cx = 34, by = 45;
    const wave = Math.sin(t * Math.PI * 2) * 2.0;
    const ringExp = 1.0 + Math.sin(t * Math.PI * 2) * 0.06;

    // Back crown splash wall + organic curling liquid plumes
    layer(() => {
      // Recessed ripple ring pool
      ell(cx, by, 18.5 * ringExp, 7.6 * ringExp, (x, y, u, v, d) => {
        if (d > 0.72) return C.W3;
        if (d > 0.42) return v < 0 ? C.W0 : C.W1;
        return C.W2;
      });
      ell(cx, by, 12.2 * ringExp, 4.6 * ringExp, (x, y, u, v, d) => {
        return d > 0.65 && d < 0.92 ? C.W4 : 0;
      });

      const plumes = [
        [-17, 16 + wave, -22, 11],
        [-10, 22 - wave, -13, 10],
        [-2, 19 + wave * 0.6, -2, 10],
        [7, 23 - wave * 0.7, 9, 10],
        [15, 19 + wave, 19, 11]
      ];
      for (const [bxOff, h, tipX, w] of plumes) {
        const bx = cx + bxOff * ringExp;
        const hCur = h * (0.94 + Math.sin(t * Math.PI * 2 + bxOff * 0.3) * 0.12);
        const tx = cx + tipX;
        const ty = Math.max(15, by - hCur);
        // Slightly plumper curved silhouette
        poly([
          [bx - w * 0.54, by + 2],
          [bx - w * 0.34, by - hCur * 0.52],
          [tx - 2.6, ty + 2],
          [tx, ty],
          [tx + 2.8, ty + 2.5],
          [bx + w * 0.34, by - hCur * 0.55],
          [bx + w * 0.54, by + 2]
        ], (x, y) => {
          const ry = (by - y) / (hCur + 1);
          if (ry > 0.8) return C.W;
          if (ry > 0.56) return x < tx ? C.W4 : C.W3;
          if (ry > 0.28) return C.W2;
          return C.W1;
        });
        ell(tx, ty + 1.2, 3.0, 2.3, C.W);
      }

      // Front curling lower splash skirt framing the vortex ring
      ell(cx, by + 3.0, 20.0 * ringExp, 6.8 * ringExp, (x, y, u, v, d) => {
        if (v < -0.15) return 0;
        if (v > 0.66) return C.W0;
        if (d > 0.72) return C.W4;
        return Math.sin(u * 9 + f * 0.3) > 0.35 ? C.W3 : C.W2;
      });
      for (let i = -3; i <= 3; i++) {
        const fx = cx + i * 5.0 * ringExp;
        const fy = by + 3.5 + (1 - Math.abs(i) / 4) * 3.0 - Math.abs(Math.sin(t * Math.PI * 2 + i)) * 2.5;
        ell(fx, fy, 2.8, 2.2, (x, y, u, v) => (v < 0.2 ? C.W : C.W4));
      }
      for (const ox of [-9, 4]) {
        put(cx + ox, by + 5, C.W4); put(cx + ox + 1, by + 5, C.W);
      }
    }, C.K, 2);

    // Flying water droplets kept well inside [8..60]
    const drops = [
      [-1.0, -0.78, 0.0, 2.6, 3.6],
      [-0.68, -1.0, 0.16, 2.3, 3.2],
      [-0.18, -1.05, 0.34, 2.1, 3.0],
      [0.34, -1.02, 0.5, 2.4, 3.4],
      [0.78, -0.92, 0.66, 2.5, 3.5],
      [1.02, -0.60, 0.82, 2.3, 3.2],
      [-1.02, -0.35, 0.44, 2.1, 2.8],
      [1.04, -0.26, 0.24, 2.1, 2.8]
    ];
    for (let i = 0; i < drops.length; i++) {
      const [vx, vy, ph, rx, ry] = drops[i];
      const u = (t + ph) % 1;
      const dx = cx + vx * (10 + u * 12.5);
      const dy = (by - 12) + vy * (4 + u * 16.5) + u * u * 10;
      const sc = u < 0.2 ? 0.6 + u * 2 : u > 0.78 ? (1 - u) / 0.22 : 1.0;
      if (sc < 0.35 || dx < 10 || dx > 58 || dy < 10 || dy > 58) continue;
      const ang = Math.atan2(vy + u * 1.1, vx) + Math.PI / 2;
      layer(() => drop(dx, dy, rx * sc, ry * sc, ang), C.K, 1);
    }

    if (f % 18 < 9) glint(18, 20, [0, 1, 2, 3, 2, 2, 1, 0, 0][f % 18]);
    if ((f + 9) % 18 < 9) glint(50, 22, [0, 1, 2, 3, 2, 2, 1, 0, 0][(f + 9) % 18]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_water_splash_16bit;
},
function(){
const fx_leaf_burst_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#1d2b22"),
    G0: pack("#1a4d2c"), G1: pack("#287a3d"), G2: pack("#4cb848"),
    G3: pack("#8ee04f"), G4: pack("#d0f788"),
    L0: pack("#316b3b"), L1: pack("#55ad58"), L2: pack("#94e070"), L3: pack("#e8ffb0"),
    W0: pack("#94dba6"), W1: pack("#d6fce0"), W: pack("#ffffff"),
    Y0: pack("#f7e86d")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawLeaf(cx, cy, len, wid, ang, lightSide) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(len, wid)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / len;
        const v = (-dx * sa + dy * ca) / wid;
        if (Math.abs(u) > 1.0) continue;
        // Pointed botanical leaf profile
        const halfW = Math.sin((u + 1) * Math.PI * 0.5) * (1 - Math.abs(u) * 0.12);
        if (Math.abs(v) > halfW) continue;
        // Center midrib vein
        if (Math.abs(v) < 0.18 && u > -0.85 && u < 0.85) {
          put(x, y, lightSide ? C.L3 : C.G4);
          continue;
        }
        // Subtle lateral diagonal vein accents
        if (Math.abs(u - Math.abs(v) * 0.55) < 0.12 && u > -0.2 && u < 0.6) {
          put(x, y, lightSide ? C.L2 : C.G3);
          continue;
        }
        if (lightSide) {
          put(x, y, v < -0.1 ? (u < 0 ? C.L3 : C.L2) : (u > 0.35 ? C.L0 : C.L1));
        } else {
          put(x, y, v < -0.1 ? (u < 0.2 ? C.G3 : C.G2) : (u > 0.45 ? C.G0 : C.G1));
        }
      }
    }
    // Tiny stem petiole
    put(cx - ca * (len + 1), cy - sa * (len + 1), C.G0);
  }

  function render(f) {
    const t = f / 48;
    const cx = 34, cy = 34;

    // Swirling wind vortex ribbons trailing behind the dancing leaves
    for (let arm = 0; arm < 2; arm++) {
      const aBase = arm * Math.PI + t * Math.PI * 2;
      for (let i = 0; i < 28; i++) {
        const u = i / 27;
        const ang = aBase + u * 2.9;
        const rad = 4.5 + u * 16.5;
        const wx = cx + Math.cos(ang) * rad;
        const wy = cy + Math.sin(ang) * rad * 0.92;
        const col = u > 0.25 && u < 0.78 ? C.W : u > 0.1 ? C.W1 : C.W0;
        put(wx, wy, col);
        put(wx + Math.cos(ang), wy + Math.sin(ang), u > 0.3 && u < 0.72 ? C.W1 : C.W0);
        if (u > 0.28 && u < 0.72) put(wx - Math.cos(ang), wy - Math.sin(ang), C.W0);
      }
    }

    // 9 lush leaves orbiting on staggered spiral vortex tracks, visibly tumbling
    const leaves = [
      [0.00, 19.5, 7.4, 4.0, 0],
      [0.14, 14.0, 6.2, 3.4, 1],
      [0.27, 20.5, 7.0, 3.8, 0],
      [0.40, 11.5, 5.6, 3.2, 1],
      [0.52, 18.5, 7.2, 3.9, 0],
      [0.64, 15.0, 6.4, 3.5, 1],
      [0.75, 21.0, 6.6, 3.4, 0],
      [0.86, 10.5, 5.2, 3.0, 1],
      [0.94, 16.5, 6.0, 3.3, 0]
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [ph, maxR, len, wid, tone] = leaves[i];
      const ang = (t + ph) * Math.PI * 2;
      const rad = maxR + Math.sin(ang * 2 + i) * 3.0;
      const lx = cx + Math.cos(ang) * rad;
      const ly = cy + Math.sin(ang) * rad * 0.92;
      const spin = ang * 1.0 + i * 0.9 + Math.sin(t * Math.PI * 4 + i) * 0.5;
      // Flip width slightly as leaf tumbles through air
      const flip = 0.55 + 0.45 * Math.abs(Math.cos(t * Math.PI * 2 + i * 1.1));
      layer(() => {
        drawLeaf(lx, ly, len, Math.max(2.0, wid * flip), spin, tone === 1);
      }, C.K, 1);
    }

    // Center bright nature burst star / swirling emerald core
    const coreR = 5.0 + Math.sin(t * Math.PI * 4) * 1.4;
    layer(() => {
      drawLeaf(cx - 2, cy - 1, coreR + 1.2, 3.0, t * Math.PI * 2, true);
      drawLeaf(cx + 2, cy + 1, coreR, 2.8, t * Math.PI * 2 + Math.PI, false);
    }, C.K, 1);

    // Tiny floating yellow-green pollen motes sparkling around vortex
    for (let i = 0; i < 6; i++) {
      const a = t * Math.PI * 2 + i * 1.05;
      const r = 10 + (i % 3) * 7 + Math.sin(t * Math.PI * 4 + i) * 2;
      const mx = cx + Math.cos(a) * r;
      const my = cy + Math.sin(a) * r;
      if ((f + i * 5) % 12 < 8) {
        put(mx, my, i % 2 ? C.Y0 : C.W);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_leaf_burst_16bit;
},
function(){
const fx_heart_pop_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    R0: pack("#691026"), R1: pack("#ad1c38"), R2: pack("#e6324f"),
    R3: pack("#ff6680"), R4: pack("#ffadbe"),
    P0: pack("#8c1a40"), P1: pack("#d43266"), P2: pack("#ff6290"),
    P3: pack("#ff9cb8"), P4: pack("#ffd6e2"),
    W: pack("#ffffff"), Y0: pack("#fff0a8")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawHeart(cx, cy, s, rot, ramp) {
    if (s < 1.8) return;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(s * 1.45) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / s;
        const v = -(-dx * sa + dy * ca) / s + 0.1;
        const a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v <= 0) {
          if (s >= 4.0 && Math.hypot(u + 0.48, v - 0.44) < 0.24) { put(x, y, C.W); continue; }
          if (s >= 7.0 && Math.hypot(u + 0.34, v - 0.20) < 0.13) { put(x, y, C.W); continue; }
          const lum = 0.56 - 0.34 * u + 0.36 * v;
          if (lum > 0.9) put(x, y, ramp[4]);
          else if (lum > 0.68) put(x, y, ramp[3]);
          else if (lum > 0.42) put(x, y, ramp[2]);
          else if (lum > 0.2) put(x, y, ramp[1]);
          else put(x, y, ramp[0]);
        }
      }
    }
  }
  function spark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : col);
      put(cx, cy + k, k === 0 ? C.W : col);
    }
  }

  function render(f) {
    const t = f / 36;
    const cx = 34, cy = 34;
    const red = [C.R0, C.R1, C.R2, C.R3, C.R4];
    const pink = [C.P0, C.P1, C.P2, C.P3, C.P4];

    // Radial crisp pop burst rays behind hearts
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.2;
      const ph = ((t * 2 + k * 0.13) % 1);
      const r0 = 13 + ph * 8;
      const r1 = r0 + 4.5 - ph * 1.5;
      seg(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
          cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
          ph < 0.45 ? C.W : C.P3);
    }

    // Surrounding medium & small hearts bursting radially outward in bouncy cycle
    const sat = [
      [-0.78, -0.62, 6.2, -0.35, 0.0, red],
      [0.80, -0.58, 5.8, 0.32, 0.25, pink],
      [-0.95, 0.15, 5.0, -0.5, 0.5, pink],
      [0.92, 0.24, 5.4, 0.45, 0.12, red],
      [-0.55, 0.80, 5.2, -0.2, 0.72, red],
      [0.52, 0.82, 4.8, 0.28, 0.38, pink],
      [0.02, -0.96, 4.8, 0.05, 0.62, pink],
      [-0.08, 0.94, 4.0, -0.1, 0.88, pink]
    ];
    for (let i = 0; i < sat.length; i++) {
      const [dx, dy, maxS, rot, ph, ramp] = sat[i];
      const u = (t + ph) % 1;
      const dist = 15.5 + Math.sin(u * Math.PI) * 6.2;
      const hx = cx + dx * dist;
      const hy = cy + dy * dist - Math.sin(u * Math.PI) * 1.1;
      const sc = 0.68 + Math.sin(u * Math.PI) * 0.36;
      const wobble = rot + Math.sin(u * Math.PI * 2) * 0.12;
      layer(() => drawHeart(hx, hy, maxS * sc, wobble, ramp), C.K, 1);
    }

    // Big plump hero crimson heart pulsing right in the center
    const pulse = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 1.5);
    const heroS = 11.4 + pulse * 2.1;
    layer(() => {
      drawHeart(cx, cy - Math.round(pulse * 1.0), heroS, Math.sin(t * Math.PI * 2) * 0.06, red);
    }, C.K, 2);

    // Sparkling white-gold motes around the burst
    const sp = f % 12;
    if (sp < 7) {
      const r = [0, 1, 2, 3, 2, 1, 0][sp];
      spark(cx - 11, cy - 12, r, C.Y0);
      spark(cx + 12, cy + 10, Math.max(0, r - 1), C.P4);
    }
    if ((f + 6) % 12 < 7) {
      const r = [0, 1, 2, 3, 2, 1, 0][(f + 6) % 12];
      spark(cx + 13, cy - 11, r, C.P4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heart_pop_16bit;
},
function(){
const fx_anger_mark_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    R0: pack("#690f24"), R1: pack("#ad1c2c"), R2: pack("#e82e36"),
    R3: pack("#ff5b4f"), R4: pack("#ff9d8f"), W: pack("#ffffff"),
    Y0: pack("#ffcb47"), Y1: pack("#fff3a3")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len2));
    const qx = ax + t * vx, qy = ay + t * vy;
    return [Math.hypot(px - qx, py - qy), px - qx, py - qy];
  }

  function render(f) {
    const pulseTable = [
      0.92, 0.94, 0.97, 1.05, 1.03, 0.96, 0.93, 0.92,
      0.92, 0.95, 1.07, 1.09, 1.04, 0.97, 0.93, 0.92,
      0.92, 0.92, 0.92, 0.92, 0.94, 1.02, 1.00, 0.94,
      0.92, 0.92, 0.92, 0.95, 1.06, 1.10, 1.06, 0.98,
      0.94, 0.92, 0.92, 0.92
    ];
    const sc = pulseTable[f];
    const hot = sc >= 1.06;
    const cx = 34, cy = 34;
    const jx = sc >= 1.08 ? (f & 1 ? 1 : -1) : 0;
    const jy = sc >= 1.08 ? (f & 2 ? -1 : 0) : 0;
    const ox = cx + jx, oy = cy + jy;

    // Seamless SDF-shaded pillowy comic anger vein brackets (zero internal seams!)
    layer(() => {
      const rThick = 4.1 * sc;
      const inGap = 5.0 * sc;
      const armEnd = 18.6 * sc;
      const curve = 7.7 * sc;
      const signs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

      for (const [sx, sy] of signs) {
        const pts = [
          [ox + sx * armEnd, oy + sy * inGap],
          [ox + sx * (inGap + 5.6 * sc), oy + sy * (inGap + 0.7 * sc)],
          [ox + sx * curve, oy + sy * curve],
          [ox + sx * (inGap + 0.7 * sc), oy + sy * (inGap + 5.6 * sc)],
          [ox + sx * inGap, oy + sy * armEnd]
        ];
        // Bounding box for this quadrant prong
        const bx0 = Math.floor(Math.min(ox + sx * armEnd, ox + sx * inGap) - rThick - 1);
        const bx1 = Math.ceil(Math.max(ox + sx * armEnd, ox + sx * inGap) + rThick + 1);
        const by0 = Math.floor(Math.min(oy + sy * armEnd, oy + sy * inGap) - rThick - 1);
        const by1 = Math.ceil(Math.max(oy + sy * armEnd, oy + sy * inGap) + rThick + 1);
        for (let y = by0; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) {
            let bestD = 999, bestEx = 0, bestEy = 0;
            for (let i = 0; i < pts.length - 1; i++) {
              const [d, ex, ey] = distSeg(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
              if (d < bestD) { bestD = d; bestEx = ex; bestEy = ey; }
            }
            if (bestD > rThick) continue;
            const u = bestD / rThick;
            const nx = bestEx / rThick, ny = bestEy / rThick;
            const z = Math.sqrt(Math.max(0, 1 - u * u));
            const lit = 0.44 - 0.34 * nx - 0.44 * ny + 0.52 * z + (hot ? 0.14 : 0);
            if (lit > 1.06) put(x, y, C.W);
            else if (lit > 0.88) put(x, y, C.R4);
            else if (lit > 0.62) put(x, y, C.R3);
            else if (lit > 0.36) put(x, y, C.R2);
            else if (lit > 0.14) put(x, y, C.R1);
            else put(x, y, C.R0);
          }
        }
        // Crisp glossy highlight pill near each elbow curve
        put(ox + sx * curve - 1, oy + sy * curve - 1, C.W);
        put(ox + sx * curve, oy + sy * curve - 1, C.R4);
      }
    }, C.K, 2);

    // Subtle fiery comic stress ticks snapping outward on peak throbs
    if (sc >= 1.02) {
      const d0 = Math.round(19.5 * sc);
      const d1 = d0 + (hot ? 3 : 2);
      const col = hot ? C.Y0 : C.R3;
      const hi = hot ? C.Y1 : C.R4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        seg(ox + sx * d0 * 0.72, oy + sy * d0 * 0.72,
            ox + sx * d1 * 0.74, oy + sy * d1 * 0.74, col);
        put(ox + sx * d1 * 0.74, oy + sy * d1 * 0.74, hi);
      }
    }
    if (hot) {
      for (const [dx, dy] of [[0, -12], [0, 12], [-12, 0], [12, 0]]) {
        put(ox + dx, oy + dy, C.Y1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_anger_mark_16bit;
}
]);

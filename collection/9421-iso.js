window.pixelBatch("9421-iso",[
function(){
const drink_berry_lassi_iso = (() => {
  // いちごラッシー　12fps・48コマ（2:1アイソメ立体グラス）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728", D: "#45334a",
    G0: "#637294", G1: "#8ea6c9", G2: "#bed7f0", G3: "#e4f2ff", W: "#fffefd",
    Y0: "#bfb6cc", Y1: "#ded8e8", Y2: "#f1edf7", Y3: "#fbf9fe",
    M0: "#d66082", M1: "#f090aa", M2: "#ffbfd0",
    R0: "#7a1433", R1: "#ab1d47", R2: "#d6305c", R3: "#f55a7e", R4: "#ff8fa6",
    S0: "#85122d", S1: "#c71f46", S2: "#f2486c", S3: "#ff8599", SD: "#ffe39c",
    L0: "#174224", L1: "#286b32", L2: "#479c42", L3: "#76cf59", L4: "#aef084",
    P0: "#9e2c52", P1: "#e0537d", P2: "#ff8fad", P3: "#ffd1df",
    C0: "#fff6a8", C1: "#a8e8ff"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }
  function spark(cx, cy, r, k) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) return;
    dot("W", cx, cy);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? k : "W";
      dot(c, cx - i, cy); dot(c, cx + i, cy); dot(c, cx, cy - i); dot(c, cx, cy + i);
    }
  }

  // True 2:1 isometric wide parfait glass coordinates
  const CX = 40, TOP_Y = 26, BOT_Y = 64, TOP_RX = 19.5, BOT_RX = 13.5, ASP = 0.48;
  function rxAt(y) {
    const q = Math.max(0, Math.min(1, (y - TOP_Y) / (BOT_Y - TOP_Y)));
    return TOP_RX + (BOT_RX - TOP_RX) * Math.pow(q, 0.85);
  }

  // Striped pink straw angled up-right from liquid opening
  function drawStraw(y0, y1, inside, ph) {
    const hw = 3.0;
    for (let y = y0; y <= y1; y++) {
      const q = (31 - y) / 21;
      const sx = 45.5 + q * 11.0;
      for (let x = Math.floor(sx - hw - 1); x <= Math.ceil(sx + hw + 1); x++) {
        const u = (x - sx) / hw;
        if (Math.abs(u) > 1.02) continue;
        if (Math.abs(u) > 0.78) {
          dot(inside ? "M0" : "K", x, y);
        } else {
          const stripe = ((y * 0.9 + (x - sx) * 0.85 + 40) % 6.2) < 2.9;
          if (inside) {
            dot(stripe ? (u < 0 ? "M2" : "M1") : "Y2", x, y);
          } else if (stripe) {
            dot(u < -0.35 ? "P3" : u < 0.15 ? "P2" : u < 0.58 ? "P1" : "P0", x, y);
          } else {
            dot(u < -0.25 ? "W" : u < 0.35 ? "Y3" : "Y1", x, y);
          }
        }
      }
    }
    if (!inside) {
      const tx = 45.5 + ((31 - y0) / 21) * 11.0;
      oval("K", tx, y0, 3.5, 1.8);
      oval("P0", tx, y0, 2.5, 1.2);
      dot("P3", tx - 2, y0);
      void ph;
    }
  }

  // 3D mint leaf tilted in isometric space
  function drawLeaf(bx, by, ang, len, wid, curl) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const steps = 28;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid * (1 + 0.14 * Math.sin(u * 18));
      const d = u * len;
      const arch = Math.sin(u * Math.PI) * curl;
      for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) {
        const px = bx + ca * d - sa * j;
        const py = by + sa * d + ca * j - arch;
        const edge = Math.abs(j) / Math.max(0.6, w);
        let col = "L2";
        if (edge > 0.86) col = "K";
        else if (Math.abs(j) < 0.65 && u > 0.08 && u < 0.88) col = u < 0.55 ? "L4" : "L3";
        else if (j < 0) col = u < 0.6 ? "L3" : "L2";
        else col = u > 0.7 ? "L0" : "L1";
        pts.push([px, py, col]);
      }
    }
    for (const [px, py, col] of pts) dot(col, px, py);
  }

  // 3D plump strawberry garnish resting cleanly on rim
  function drawStrawberry(cx, cy, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let v = -8; v <= 8; v++) {
      const q = (v + 8) / 16;
      const rw = Math.sin(Math.pow(1 - q, 0.58) * Math.PI * 0.9) * 6.5 + (1 - q) * 1.1;
      for (let u = -Math.ceil(rw); u <= Math.ceil(rw); u++) {
        const e = Math.abs(u) / Math.max(0.6, rw);
        if (e > 1.05) continue;
        const x = cx + u * ct - v * st;
        const y = cy + u * st + v * ct;
        const n = u / Math.max(1, rw);
        let col = n < -0.45 ? "S3" : n < 0.15 ? "S2" : n < 0.62 ? "S1" : "S0";
        if (v < -3 && n < 0.1) col = n < -0.2 ? "S3" : "S2";
        if (v > 3 && n > 0.15) col = "S0";
        dot(col, x, y);
      }
    }
    // Crisp golden seeds
    const seeds = [[-2, -3], [2, -3], [0, -1], [-3, 2], [2, 1], [0, 4]];
    for (const [su, sv] of seeds) {
      dot("SD", cx + su * ct - sv * st, cy + su * st + sv * ct);
    }
    dot("W", cx - 2.5 * ct + 4.5 * st, cy - 2.5 * st - 4.5 * ct);
    // Clean green leafy calyx cap
    const kx = cx + 7.5 * st, ky = cy - 7.5 * ct;
    for (let i = -4; i <= 4; i++) {
      dot(i < -1 ? "L3" : i < 2 ? "L2" : "L0", kx + i, ky);
      if (Math.abs(i) < 3) dot(i < 1 ? "L3" : "L1", kx + i, ky + 1);
    }
    dot("L3", kx, ky - 1);
    dot("L1", kx - 1, ky - 1);
  }

  // Droplets positioned on outer curved glass wall
  const drops = [
    [-0.58, 0.22, 0.0], [0.48, 0.34, 0.33], [-0.28, 0.56, 0.58], [0.62, 0.62, 0.8], [-0.66, 0.68, 0.18]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    buf.fill("");
    out.fill(0);

    // 1. Thick clear isometric pedestal base foot
    for (let y = BOT_Y + 4; y >= BOT_Y - 1; y--) {
      const r = BOT_RX + (y >= BOT_Y + 2 ? 0.4 : 0);
      oval(y >= BOT_Y + 3 ? "G0" : y >= BOT_Y + 1 ? "G1" : "G2", CX, y, r, r * ASP);
    }

    // 2. Back interior translucent glass wall
    for (let y = TOP_Y; y <= 34; y++) {
      const r = rxAt(y);
      oval(y < TOP_Y + 2 ? "G3" : "G2", CX, y, r, r * ASP);
    }
    for (let y = TOP_Y; y <= 33; y++) {
      const r = rxAt(y) - 1.7;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        dot(u < -0.55 ? "G3" : u < 0.2 ? "G2" : u < 0.7 ? "G1" : "G0", x, y);
      }
    }

    // 3. Layered strawberry puree + marbling swirl + creamy white yogurt body
    const surfBaseY = 31.5;
    for (let y = surfBaseY - 2; y <= BOT_Y + 2; y++) {
      const r = rxAt(y);
      const rIn = r - 1.9;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        const surfY = surfBaseY + u * sway;
        const botCurve = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (r * ASP) - 1.2;
        if (y < surfY - 0.5 || y > botCurve + 1.8) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.82 ? "G3" : u > 0.8 ? "G0" : u < 0 ? "G2" : "G1", x, y);
          continue;
        }
        if (y > botCurve - 1.1) {
          dot(y > botCurve ? "G0" : "G1", x, y);
          continue;
        }
        const depth = (y - surfY) / Math.max(1, botCurve - surfY);
        const wave1 = Math.sin(u * 4.2 + ph) * 0.08 + Math.cos(u * 2.1 - ph) * 0.04;
        const layer = depth + wave1;
        const seedHash = ((x * 7 + y * 13) & 15) === 0;
        if (layer > 0.62) {
          // Deep ruby strawberry puree layer
          if (u < -0.45) dot(layer > 0.82 ? "R2" : "R3", x, y);
          else if (u < 0.15) dot(layer > 0.84 ? "R1" : "R2", x, y);
          else if (u < 0.62) dot(layer > 0.78 ? "R0" : "R1", x, y);
          else dot("R0", x, y);
          if (seedHash && layer > 0.68 && layer < 0.94 && u < 0.45) dot(u < -0.1 ? "R4" : "R0", x, y);
        } else if (layer > 0.48) {
          // Creamy marbled pink swirl transition
          const shimmer = Math.sin(u * 5.0 - ph * 2) > 0.35;
          if (u < -0.42) dot(shimmer ? "M2" : "M1", x, y);
          else if (u < 0.25) dot(layer > 0.56 ? "R3" : (shimmer ? "M2" : "M1"), x, y);
          else dot(layer > 0.56 ? "R1" : "M0", x, y);
        } else {
          // Creamy yogurt drink upper layer
          const swirlStrip = Math.abs(layer - 0.32 - Math.sin(u * 3.5 + ph) * 0.05) < 0.045;
          if (swirlStrip && u > -0.65 && u < 0.55) dot(u < 0.1 ? "M2" : "M1", x, y);
          else if (u < -0.45) dot(depth < 0.22 ? "W" : "Y3", x, y);
          else if (u < 0.15) dot(depth < 0.35 ? "Y3" : "Y2", x, y);
          else if (u < 0.62) dot(depth < 0.3 ? "Y2" : "Y1", x, y);
          else dot("Y0", x, y);
        }
      }
    }

    // 4. Refracted straw tip faintly visible in upper yogurt layer
    drawStraw(31, 43, true, ph);

    // 5. Swaying isometric top yogurt meniscus with strawberry swirl ripple
    const sr = rxAt(surfBaseY) - 1.8, sry = sr * ASP;
    for (let y = Math.floor(surfBaseY - sry - 3); y <= Math.ceil(surfBaseY + sry + 3); y++) {
      for (let x = Math.ceil(CX - sr); x <= Math.floor(CX + sr); x++) {
        const u = (x - CX) / sr;
        const v = (y - (surfBaseY + u * sway)) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        const spiral = Math.sin(Math.atan2(v, u) * 2 + Math.sqrt(rr) * 5.0 - ph);
        if (rr > 0.80) dot(v < 0 ? "Y1" : "W", x, y);
        else if (rr < 0.36 && spiral > 0.15) dot("M1", x, y);
        else if (rr < 0.52 && spiral > 0.45) dot("M2", x, y);
        else if (u < -0.25 && v > -0.15) dot("W", x, y);
        else dot(u < 0.25 ? "Y3" : "Y2", x, y);
      }
    }

    // 6. Thick curved glass bottom specular arc
    for (let x = Math.ceil(CX - BOT_RX); x <= Math.floor(CX + BOT_RX); x++) {
      const u = (x - CX) / BOT_RX;
      if (Math.abs(u) > 0.98) continue;
      const arcY = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (BOT_RX * ASP) + 1.0;
      dot(u < 0.15 ? "G3" : "G2", x, arcY);
      dot(u < -0.05 ? "W" : "G1", x, arcY + 1);
      dot("G0", x, arcY + 2);
    }

    // 7. Crisp isometric curved glass rim lip
    const rimRx = TOP_RX + 0.9, rimRy = rimRx * ASP;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const x = CX + Math.cos(a) * rimRx;
      const y = TOP_Y + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "G3" : "G2", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "G2") : "G3", x, y);
      dot(front ? "G1" : "G0", x, y + 1);
      if (front) dot("G0", x, y + 2);
    }

    // 8. Garnishes rising above rim with clean separation: mint leaves, straw right, strawberry left-front
    drawStraw(10, 31, false, ph);
    drawLeaf(36, 26, -2.0 + Math.sin(ph) * 0.04, 14, 4.5, 2.8);
    drawLeaf(41, 25, -1.35 + Math.sin(ph + 1.2) * 0.04, 13, 4.2, 2.5);
    drawStrawberry(28, 22, -0.32 + Math.sin(ph) * 0.03);

    // 9. Vertical glass specular highlight & animated cold condensation droplets
    for (let y = 36; y <= 60; y++) {
      const r = rxAt(y);
      const lx = Math.round(CX - r * 0.66);
      const rx = Math.round(CX + r * 0.72);
      if (y < 54) { dot("W", lx, y); dot("G3", lx + 1, y); }
      else dot("G3", lx, y);
      if (y < 52 && (y % 2 === 0 || y < 44)) dot("G2", rx, y);
    }
    for (const [du, dv, off] of drops) {
      const prog = ((t / N) + off) % 1;
      const slide = Math.pow(prog, 2.2) * 5.0;
      const dy = 34 + dv * 28 + slide;
      if (dy > 62) continue;
      const dx = CX + du * (rxAt(dy) - 0.5);
      dot("G0", dx, dy + 1);
      dot("G3", dx, dy);
      if (prog < 0.85) dot("W", dx - 1, dy);
    }

    // 10. Crisp 1px plum silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const k = buf[i] ||
          ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
           (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
        if (k) out[i] = C[k];
      }
    }

    // 11. Twinkling sparkle stars around glass layers
    const st1 = [0, 1, 2, 3, 2, 1, 0][(Math.floor(t / 3)) % 16] || 0;
    const st2 = [0, 1, 2, 3, 2, 1, 0][(Math.floor((t + 22) / 3)) % 16] || 0;
    const st3 = [0, 1, 2, 1, 0][(Math.floor((t + 11) / 3)) % 16] || 0;
    if (st1) spark(20, 46, st1, "C1");
    if (st2) spark(61, 41, st2, "C0");
    if (st3) spark(27, 20, st3, "P3");

    // Re-apply star pixels into Uint32Array directly
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i] && !out[i]) out[i] = C[buf[i]];
        else if (buf[i] === "W" || buf[i] === "C0" || buf[i] === "C1" || buf[i] === "P3") out[i] = C[buf[i]];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_berry_lassi_iso;
},
function(){
const drink_spinach_smoothie_iso = (() => {
  // ほうれん草スムージー　12fps・48コマ（2:1アイソメ立体グラス）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728",
    G0: "#5d6f90", G1: "#8ba4c7", G2: "#bcd6ef", G3: "#e4f2ff", W: "#fffefd",
    V0: "#123820", V1: "#1c542b", V2: "#2c7a37", V3: "#48a143", V4: "#72c95b", V5: "#a8e685",
    F0: "#c7f29d",
    I0: "#7eaec9", I1: "#b2def2", I2: "#dff6ff", I3: "#f5fcff",
    KW0: "#4a301e", KW1: "#754c2e", KW2: "#3b8022", KW3: "#6ebf36", KW4: "#a8eb5e", KW5: "#edf5bc",
    S0: "#164f25", S1: "#2d8f3b", S2: "#62cf55", S3: "#b2f587",
    Y0: "#ffe99e", Y1: "#9fe8ff"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }
  function poly(k, pts) {
    let lo = 1e9, hi = -1e9;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(k, x, y);
      }
    }
  }
  function spark(cx, cy, r, k) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    dot("W", cx, cy);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? k : "W";
      dot(c, cx - i, cy); dot(c, cx + i, cy); dot(c, cx, cy - i); dot(c, cx, cy + i);
    }
  }

  // 2:1 isometric cube (ice cube floating at angle)
  function isoIce(cx, cy, s, yaw) {
    const c = Math.cos(yaw), si = Math.sin(yaw);
    const prj = (x, y, z) => {
      const rx = x * c - y * si, ry = x * si + y * c;
      return [cx + (rx - ry), cy + (rx + ry) * 0.5 - z];
    };
    const h = s;
    const p000 = prj(-h, -h, -h), p100 = prj(h, -h, -h), p110 = prj(h, h, -h), p010 = prj(-h, h, -h);
    const p001 = prj(-h, -h, h), p101 = prj(h, -h, h), p111 = prj(h, h, h), p011 = prj(-h, h, h);
    const faces = [
      { pts: [p010, p110, p111, p011], k: "I1", z: prj(0, h, 0)[1], d: -c + si },
      { pts: [p100, p110, p111, p101], k: "I0", z: prj(h, 0, 0)[1], d: c + si },
      { pts: [p000, p010, p011, p001], k: "I2", z: prj(-h, 0, 0)[1], d: -c - si },
      { pts: [p000, p100, p101, p001], k: "I0", z: prj(0, -h, 0)[1], d: c - si }
    ].sort((a, b) => a.z - b.z);
    for (const f of faces.slice(2)) {
      poly(f.k, f.pts);
    }
    poly("I3", [p001, p101, p111, p011]);
    // Crisp specular diagonal on top ice face
    const mid = prj(-h * 0.35, 0, h);
    dot("W", mid[0], mid[1]); dot("W", mid[0] + 1, mid[1]); dot("W", mid[0], mid[1] + 1);
    const rim = [p001, p101, p111, p011];
    for (let i = 0; i < 4; i++) {
      const a = rim[i], b = rim[(i + 1) % 4];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let j = 0; j <= n; j++) dot("I0", a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n);
    }
    dot("W", p111[0], p111[1]);
  }

  // 3D tilted kiwi slice perched on left rim
  function drawKiwi(cx, cy, r) {
    const tilt = -0.35;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    // Fuzzy brown rim back thickness (3D depth)
    for (let d = 3; d >= 0; d--) {
      for (let y = -r - 2; y <= r + 2; y++) {
        for (let x = -r - 2; x <= r + 2; x++) {
          const rx = x / (r * 0.92), ry = y / (r * 1.02);
          const dd = Math.hypot(rx, ry);
          if (dd > 1.06) continue;
          const sx = cx + x * ct - y * st - d * 0.9;
          const sy = cy + x * st + y * ct + d * 0.45;
          if (d > 0) {
            dot(y > 0 || x > 0 ? "KW0" : "KW1", sx, sy);
          } else {
            if (dd > 0.89) dot(rx < -0.2 ? "KW1" : "KW0", sx, sy);
            else if (dd > 0.72) dot(rx + ry < -0.2 ? "KW4" : "KW2", sx, sy);
            else if (dd > 0.30) {
              const ang = Math.atan2(ry, rx);
              const ray = Math.sin(ang * 12) > 0.45;
              dot(ray ? "KW4" : (rx + ry < -0.15 ? "KW3" : "KW2"), sx, sy);
            } else {
              dot(dd < 0.16 ? "W" : "KW5", sx, sy);
            }
          }
        }
      }
    }
    // Radiating dark kiwi seeds around core
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.1;
      const u = Math.cos(a) * r * 0.43;
      const v = Math.sin(a) * r * 0.47;
      dot("K", cx + u * ct - v * st, cy + u * st + v * ct);
    }
  }

  function drawStraw(y0, y1, inside) {
    const hw = 3.0;
    for (let y = y0; y <= y1; y++) {
      const q = (32 - y) / 22;
      const sx = 43.0 + q * 11.5;
      for (let x = Math.floor(sx - hw - 1); x <= Math.ceil(sx + hw + 1); x++) {
        const u = (x - sx) / hw;
        if (Math.abs(u) > 1.02) continue;
        if (Math.abs(u) > 0.78) {
          dot(inside ? "V1" : "K", x, y);
        } else {
          const stripe = ((y * 0.9 + (x - sx) * 0.9 + 40) % 6.0) < 2.9;
          if (inside) dot(stripe ? "V4" : "V3", x, y);
          else if (stripe) dot(u < -0.35 ? "S3" : u < 0.18 ? "S2" : u < 0.58 ? "S1" : "S0", x, y);
          else dot(u < -0.25 ? "W" : u < 0.35 ? "G3" : "G1", x, y);
        }
      }
    }
    if (!inside) {
      const tx = 43.0 + ((32 - y0) / 22) * 11.5;
      oval("K", tx, y0, 3.5, 1.8);
      oval("S0", tx, y0, 2.4, 1.1);
      dot("S3", tx - 2, y0);
    }
  }

  const CX = 41, TOP_Y = 27, BOT_Y = 65, TOP_RX = 18.5, BOT_RX = 15.2, ASP = 0.46;
  function rxAt(y) {
    const q = Math.max(0, Math.min(1, (y - TOP_Y) / (BOT_Y - TOP_Y)));
    return TOP_RX + (BOT_RX - TOP_RX) * q;
  }

  const drops = [
    [-0.55, 0.25, 0.1], [0.56, 0.28, 0.55], [-0.35, 0.62, 0.78], [0.38, 0.72, 0.28], [0.68, 0.52, 0.9]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    buf.fill("");
    out.fill(0);

    // 1. Thick clear glass base
    for (let y = BOT_Y + 4; y >= BOT_Y - 1; y--) {
      const r = BOT_RX + (y >= BOT_Y + 2 ? 0.35 : 0);
      oval(y >= BOT_Y + 3 ? "G0" : y >= BOT_Y + 1 ? "G1" : "G2", CX, y, r, r * ASP);
    }

    // 2. Back glass rim interior
    for (let y = TOP_Y; y <= 34; y++) {
      const r = rxAt(y);
      oval(y < TOP_Y + 2 ? "G3" : "G2", CX, y, r, r * ASP);
    }
    for (let y = TOP_Y; y <= 33; y++) {
      const r = rxAt(y) - 1.7;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        dot(u < -0.5 ? "G3" : u < 0.2 ? "G2" : u < 0.7 ? "G1" : "G0", x, y);
      }
    }

    // 3. Rich velvet spinach smoothie volume
    const surfBaseY = 32;
    for (let y = surfBaseY - 2; y <= BOT_Y + 2; y++) {
      const r = rxAt(y), rIn = r - 1.9;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        const surfY = surfBaseY + u * sway;
        const botCurve = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (r * ASP) - 1.2;
        if (y < surfY - 0.5 || y > botCurve + 1.8) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.82 ? "G3" : u > 0.8 ? "G0" : u < 0 ? "G2" : "G1", x, y);
          continue;
        }
        if (y > botCurve - 1.1) { dot(y > botCurve ? "G0" : "G1", x, y); continue; }
        const depth = (y - surfY) / Math.max(1, botCurve - surfY);
        const fleck = ((x * 11 + y * 17) % 19) === 0;
        if (fleck) dot(u < 0 ? "V4" : "V0", x, y);
        else if (depth < 0.14 && Math.sin(u * 6 + ph) > -0.2) dot(u < 0 ? "V5" : "V4", x, y);
        else if (depth > 0.82) dot(u < -0.3 ? "V1" : "V0", x, y);
        else if (u < -0.45) dot(depth < 0.45 ? "V4" : "V3", x, y);
        else if (u < 0.18) dot(depth < 0.5 ? "V3" : "V2", x, y);
        else if (u < 0.65) dot(depth < 0.4 ? "V2" : "V1", x, y);
        else dot("V0", x, y);
      }
    }

    drawStraw(31, 44, true);

    // 4. Frothy green meniscus top ellipse
    const sr = rxAt(surfBaseY) - 1.8, sry = sr * ASP;
    for (let y = Math.floor(surfBaseY - sry - 3); y <= Math.ceil(surfBaseY + sry + 3); y++) {
      for (let x = Math.ceil(CX - sr); x <= Math.floor(CX + sr); x++) {
        const u = (x - CX) / sr;
        const v = (y - (surfBaseY + u * sway)) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.80) dot(v < 0 ? "V2" : "F0", x, y);
        else if (Math.sin(u * 5 + v * 4 + ph) > 0.6 && rr < 0.6) dot("F0", x, y);
        else if (u < -0.25 && v > -0.15) dot("V5", x, y);
        else dot(u < 0.35 ? "V4" : "V3", x, y);
      }
    }

    // 5. Two bobbing 3D isometric ice cubes partially emerging from meniscus
    const b1 = Math.sin(ph) * 1.4;
    const b2 = Math.sin(ph + 2.2) * 1.3;
    isoIce(37.5, 31.2 + b1, 4.1, 0.28 + Math.sin(ph) * 0.08);
    isoIce(47.2, 33.4 + b2, 3.8, -0.45 + Math.cos(ph) * 0.07);

    // 6. Thick curved glass bottom specular arc
    for (let x = Math.ceil(CX - BOT_RX); x <= Math.floor(CX + BOT_RX); x++) {
      const u = (x - CX) / BOT_RX;
      if (Math.abs(u) > 0.98) continue;
      const arcY = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (BOT_RX * ASP) + 1.0;
      dot(u < 0.15 ? "G3" : "G2", x, arcY);
      dot(u < -0.05 ? "W" : "G1", x, arcY + 1);
      dot("G0", x, arcY + 2);
    }

    // 7. Curved front/back rim lip
    const rimRx = TOP_RX + 0.9, rimRy = rimRx * ASP;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const x = CX + Math.cos(a) * rimRx;
      const y = TOP_Y + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "G3" : "G2", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "G2") : "G3", x, y);
      dot(front ? "G1" : "G0", x, y + 1);
      if (front) dot("G0", x, y + 2);
    }

    // 8. Upper striped straw & kiwi slice perched on left rim
    drawStraw(10, 31, false);
    drawKiwi(26.5, 24.5 + Math.sin(ph) * 0.4, 9.2);

    // 9. Glass vertical specular streaks & animated droplets
    for (let y = 37; y <= 61; y++) {
      const r = rxAt(y);
      const lx = Math.round(CX - r * 0.66), rx = Math.round(CX + r * 0.72);
      if (y < 55) { dot("W", lx, y); dot("G3", lx + 1, y); }
      else dot("G3", lx, y);
      if (y < 53) dot("G2", rx, y);
    }
    for (const [du, dv, off] of drops) {
      const prog = ((t / N) + off) % 1;
      const dy = 35 + dv * 28 + Math.pow(prog, 2.0) * 4.5;
      if (dy > 62) continue;
      const dx = CX + du * (rxAt(dy) - 0.5);
      dot("G0", dx, dy + 1);
      dot("G3", dx, dy);
      if (prog < 0.85) dot("W", dx - 1, dy);
    }

    // 10. Crisp 1px outer silhouette contour
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const k = buf[i] ||
          ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
           (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
        if (k) out[i] = C[k];
      }
    }

    // 11. Subtle fresh sparkles
    const st1 = [0, 1, 2, 3, 2, 1, 0][Math.floor(t / 3) % 16] || 0;
    const st2 = [0, 1, 2, 1, 0][Math.floor((t + 20) / 3) % 16] || 0;
    if (st1) spark(63, 44, st1, "Y1");
    if (st2) spark(18, 49, st2, "Y0");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i] && !out[i]) out[i] = C[buf[i]];
        else if (buf[i] === "Y0" || buf[i] === "Y1") out[i] = C[buf[i]];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_spinach_smoothie_iso;
},
function(){
const drink_veggie_juice_iso = (() => {
  // 野菜ミックスジュース　12fps・48コマ（2:1アイソメ立体グラス）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728",
    G0: "#5d6f90", G1: "#8ba4c7", G2: "#bcd6ef", G3: "#e4f2ff", W: "#fffefd",
    O0: "#85260b", O1: "#bf4210", O2: "#eb6819", O3: "#ff952b", O4: "#ffc559", O5: "#ffe8a3",
    C0: "#8a2909", C1: "#cf4812", C2: "#f57822", C3: "#ffab4d",
    L0: "#194a21", L1: "#2d7d2e", L2: "#56b53f", L3: "#94e362",
    T0: "#9e2912", T1: "#e05024", T2: "#ff8c52", T3: "#ffd1b3",
    Y0: "#fff3a6", Y1: "#a6eaff"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }
  function spark(cx, cy, r, k) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    dot("W", cx, cy);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? k : "W";
      dot(c, cx - i, cy); dot(c, cx + i, cy); dot(c, cx, cy - i); dot(c, cx, cy + i);
    }
  }

  // Bent orange-and-white straw emerging diagonally right
  function drawStraw(inside) {
    const hw = 2.9;
    if (inside) {
      for (let y = 32; y <= 50; y++) {
        const q = (32 - y) / 18;
        const sx = 41.5 + q * 4.5;
        for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
          const u = (x - sx) / hw;
          if (Math.abs(u) > 0.95) continue;
          const stripe = ((y + Math.round(x)) & 3) < 2;
          dot(Math.abs(u) > 0.72 ? "O1" : stripe ? "O3" : "O4", x, y);
        }
      }
      return;
    }
    // Lower vertical rising segment
    for (let y = 17; y <= 32; y++) {
      const q = (32 - y) / 15;
      const sx = 41.5 + q * 6.0;
      for (let x = Math.floor(sx - hw - 1); x <= Math.ceil(sx + hw + 1); x++) {
        const u = (x - sx) / hw;
        if (Math.abs(u) > 1.02) continue;
        if (Math.abs(u) > 0.78) { dot("K", x, y); continue; }
        const stripe = ((y * 0.9 + (x - sx) * 0.8 + 40) % 5.6) < 2.7;
        dot(stripe ? (u < -0.3 ? "T3" : u < 0.2 ? "T2" : u < 0.6 ? "T1" : "T0") : (u < -0.2 ? "W" : u < 0.35 ? "G3" : "G1"), x, y);
      }
    }
    // Pleated elbow bend curving right (solid smooth join)
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const ang = -1.35 + u * 1.55;
      const cx = 46.8 + u * 11.7;
      const cy = 17.5 - Math.sin(u * Math.PI * 0.72) * 2.4 - (1 - u) * 0.8 + u * 0.5;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const ridge = (s % 3 === 0) ? 0.3 : 0;
      for (let j = -3.4; j <= 3.4; j += 0.45) {
        const rj = j / (hw + ridge);
        if (Math.abs(rj) > 1.0) continue;
        const k = Math.abs(rj) > 0.74 ? "K" : (ridge > 0 ? "T1" : (rj < -0.25 ? "W" : rj < 0.25 ? "T2" : "T0"));
        dot(k, cx + nx * j, cy + ny * j);
      }
    }
    // Straw mouth ellipse facing right
    oval("K", 59.0, 16.0, 2.0, 3.2);
    oval("O0", 59.4, 16.0, 1.0, 2.0);
  }

  // Cute 3D mini carrot resting diagonally on left glass rim
  function drawCarrot(tOff) {
    const bx = 28.5, by = 30.5 + tOff;
    const dx = -0.68, dy = -0.73; // unit vector toward leafy crown (up-left)
    const nx = -dy, ny = dx;
    for (let s = -4; s <= 16; s += 0.5) {
      const q = (s + 4) / 20; // 0 = pointed tip inside glass, 1 = broad top crown
      const r = Math.pow(q, 0.72) * 5.2;
      const cx = bx + dx * s, cy = by + dy * s;
      const groove = (Math.floor(s) % 5 === 0) && q > 0.2 && q < 0.9;
      for (let j = -Math.ceil(r + 1); j <= Math.ceil(r + 1); j += 0.5) {
        const e = Math.abs(j) / Math.max(0.6, r);
        if (e > 1.15) continue;
        const px = cx + nx * j, py = cy + ny * j;
        if (e > 0.88) { dot("K", px, py); continue; }
        const u = j / Math.max(0.8, r);
        if (groove && u > -0.4 && u < 0.55) { dot("C0", px, py); continue; }
        dot(u < -0.4 ? "C3" : u < 0.15 ? "C2" : u < 0.62 ? "C1" : "C0", px, py);
      }
    }
    // Rounded carrot crown cap
    oval("C1", bx + dx * 15.8, by + dy * 15.8, 4.4, 3.0);
    // Fluffy 3-frond leafy green top
    const lx = bx + dx * 17.5, ly = by + dy * 17.5;
    const fronds = [[-1.05, 11, 2.7], [-0.4, 13, 2.9], [0.3, 10, 2.5]];
    for (const [fa, fl, fw] of fronds) {
      const fdx = Math.cos(fa - 1.9), fdy = Math.sin(fa - 1.9);
      const fnx = -fdy, fny = fdx;
      for (let s = 0; s <= fl; s += 0.5) {
        const q = s / fl;
        const r = Math.sin(Math.pow(q, 0.7) * Math.PI) * fw;
        for (let j = -r; j <= r; j += 0.5) {
          dot(j < -0.4 ? "L3" : j < 0.6 ? "L2" : "L0", lx + fdx * s + fnx * j, ly + fdy * s + fny * j);
        }
      }
    }
  }

  const CX = 41, TOP_Y = 27, BOT_Y = 65, TOP_RX = 18.2, BOT_RX = 14.5, ASP = 0.46;
  function rxAt(y) {
    const q = Math.max(0, Math.min(1, (y - TOP_Y) / (BOT_Y - TOP_Y)));
    return TOP_RX + (BOT_RX - TOP_RX) * q;
  }

  const drops = [
    [-0.58, 0.24, 0.05], [0.55, 0.36, 0.48], [-0.28, 0.58, 0.72], [0.42, 0.66, 0.22], [0.64, 0.54, 0.85]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.3;
    buf.fill("");
    out.fill(0);

    // 1. Thick clear glass foot
    for (let y = BOT_Y + 4; y >= BOT_Y - 1; y--) {
      const r = BOT_RX + (y >= BOT_Y + 2 ? 0.35 : 0);
      oval(y >= BOT_Y + 3 ? "G0" : y >= BOT_Y + 1 ? "G1" : "G2", CX, y, r, r * ASP);
    }

    // 2. Back interior glass wall
    for (let y = TOP_Y; y <= 34; y++) {
      const r = rxAt(y);
      oval(y < TOP_Y + 2 ? "G3" : "G2", CX, y, r, r * ASP);
    }
    for (let y = TOP_Y; y <= 33; y++) {
      const r = rxAt(y) - 1.7;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        dot(u < -0.5 ? "G3" : u < 0.2 ? "G2" : u < 0.7 ? "G1" : "G0", x, y);
      }
    }

    // 3. Vibrant carrot-orange veggie juice volume
    const surfBaseY = 32;
    for (let y = surfBaseY - 2; y <= BOT_Y + 2; y++) {
      const r = rxAt(y), rIn = r - 1.9;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        const surfY = surfBaseY + u * sway;
        const botCurve = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (r * ASP) - 1.2;
        if (y < surfY - 0.5 || y > botCurve + 1.8) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.82 ? "G3" : u > 0.8 ? "G0" : u < 0 ? "G2" : "G1", x, y);
          continue;
        }
        if (y > botCurve - 1.1) { dot(y > botCurve ? "G0" : "G1", x, y); continue; }
        const depth = (y - surfY) / Math.max(1, botCurve - surfY);
        const wave = Math.sin(u * 3.8 + ph) * 0.06;
        const pulp = ((x * 9 + y * 15) % 23) === 0;
        if (pulp && depth > 0.1) dot(u < 0.1 ? "O5" : "O1", x, y);
        else if (depth + wave > 0.84) dot(u < -0.25 ? "O1" : "O0", x, y);
        else if (u < -0.45) dot(depth < 0.42 ? "O4" : "O3", x, y);
        else if (u < 0.18) dot(depth < 0.48 ? "O3" : "O2", x, y);
        else if (u < 0.62) dot(depth < 0.4 ? "O2" : "O1", x, y);
        else dot("O0", x, y);
      }
    }

    drawStraw(true);

    // 4. Swaying top glossy orange meniscus ellipse
    const sr = rxAt(surfBaseY) - 1.8, sry = sr * ASP;
    for (let y = Math.floor(surfBaseY - sry - 3); y <= Math.ceil(surfBaseY + sry + 3); y++) {
      for (let x = Math.ceil(CX - sr); x <= Math.floor(CX + sr); x++) {
        const u = (x - CX) / sr;
        const v = (y - (surfBaseY + u * sway)) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.80) dot(v < 0 ? "O1" : "O5", x, y);
        else if (Math.sin(u * 4.5 + ph) > 0.62 && rr < 0.68) dot("O5", x, y);
        else if (u < -0.25 && v > -0.1) dot("O5", x, y);
        else dot(u < 0.25 ? "O4" : "O3", x, y);
      }
    }

    // 5. Curved bottom glass highlight
    for (let x = Math.ceil(CX - BOT_RX); x <= Math.floor(CX + BOT_RX); x++) {
      const u = (x - CX) / BOT_RX;
      if (Math.abs(u) > 0.98) continue;
      const arcY = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (BOT_RX * ASP) + 1.0;
      dot(u < 0.15 ? "G3" : "G2", x, arcY);
      dot(u < -0.05 ? "W" : "G1", x, arcY + 1);
      dot("G0", x, arcY + 2);
    }

    // 6. Isometric rim lip
    const rimRx = TOP_RX + 0.9, rimRy = rimRx * ASP;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const x = CX + Math.cos(a) * rimRx;
      const y = TOP_Y + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "G3" : "G2", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "G2") : "G3", x, y);
      dot(front ? "G1" : "G0", x, y + 1);
      if (front) dot("G0", x, y + 2);
    }

    // 7. Garnishes: mini carrot on left rim + bent straw on right
    drawCarrot(Math.sin(ph) * 0.35);
    drawStraw(false);

    // 8. Specular glass bands & shimmering cold water droplets
    for (let y = 37; y <= 61; y++) {
      const r = rxAt(y);
      const lx = Math.round(CX - r * 0.66), rx = Math.round(CX + r * 0.72);
      if (y < 55) { dot("W", lx, y); dot("G3", lx + 1, y); }
      else dot("G3", lx, y);
      if (y < 53) dot("G2", rx, y);
    }
    for (const [du, dv, off] of drops) {
      const prog = ((t / N) + off) % 1;
      const dy = 35 + dv * 28 + Math.pow(prog, 2.0) * 4.5;
      if (dy > 62) continue;
      const dx = CX + du * (rxAt(dy) - 0.5);
      dot("G0", dx, dy + 1);
      dot("G3", dx, dy);
      if (prog < 0.85) dot("W", dx - 1, dy);
    }

    // 9. Crisp 1px plum silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const k = buf[i] ||
          ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
           (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
        if (k) out[i] = C[k];
      }
    }

    // 10. Sparkles
    const st1 = [0, 1, 2, 3, 2, 1, 0][Math.floor(t / 3) % 16] || 0;
    const st2 = [0, 1, 2, 1, 0][Math.floor((t + 24) / 3) % 16] || 0;
    if (st1) spark(63, 45, st1, "Y0");
    if (st2) spark(20, 48, st2, "Y1");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i] && !out[i]) out[i] = C[buf[i]];
        else if (buf[i] === "Y0" || buf[i] === "Y1") out[i] = C[buf[i]];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_veggie_juice_iso;
},
function(){
const drink_sparkling_water_iso = (() => {
  // 強炭酸水ボトル　12fps・48コマ（2:1アイソメ立体ボトル）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728",
    B0: "#1e4b7a", B1: "#3072ad", B2: "#4f9fd6", B3: "#82c8f2", B4: "#bee7ff", B5: "#e6f7ff", W: "#fffefd",
    C0: "#16355c", C1: "#25578f", C2: "#3b82c4", C3: "#72b8ed", C4: "#bfe5ff",
    R0: "#397bb0", R1: "#68b4e3",
    Y0: "#fff6bd", Y1: "#a6eaff"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }
  function ring(k, cx, cy, r) {
    const r2 = r * r;
    for (let dy = -Math.ceil(r + 0.6); dy <= Math.ceil(r + 0.6); dy++) {
      for (let dx = -Math.ceil(r + 0.6); dx <= Math.ceil(r + 0.6); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2 + 0.5 && d2 >= (r - 1.1) * (r - 1.1)) dot(k, cx + dx, cy + dy);
      }
    }
  }
  function spark(cx, cy, r, k) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    dot("W", cx, cy);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? k : "W";
      dot(c, cx - i, cy); dot(c, cx + i, cy); dot(c, cx, cy - i); dot(c, cx, cy + i);
    }
  }

  const CX = 40, ASP = 0.45;
  // Sculpted sparkling water bottle radius profile from cap neck (y=16) down to base (y=67)
  function bottleRx(y) {
    if (y < 21) return 6.2;
    if (y < 22) return 7.4; // neck collar ring
    if (y < 23) return 6.6;
    if (y < 33) {
      const q = (y - 23) / 10;
      return 6.6 + Math.sin(q * Math.PI * 0.5) * 9.8; // smooth domed shoulder
    }
    if (y < 41) return 16.4;
    if (y < 46) {
      const q = (y - 41) / 5;
      return 16.4 - Math.sin(q * Math.PI) * 1.6; // sleek pinch waist
    }
    if (y < 64) {
      // Subtle horizontal molded grip ribs
      const rib = (y === 49 || y === 54 || y === 59) ? -0.7 : 0;
      return 16.4 + rib;
    }
    const q = Math.min(1, (y - 64) / 4);
    return 16.4 - q * 2.2;
  }

  // Deterministic rising bubble streams inside the clear bottle
  const bubbles = [];
  for (let i = 0; i < 20; i++) {
    bubbles.push({
      u: ((i * 37) % 19 - 9) / 11.2,
      off: (i * 19) % N,
      spd: 1 + (i % 3) * 0.35,
      r: (i % 4 === 0) ? 2.1 : (i % 2 === 0 ? 1.5 : 1.0),
      wob: (i * 1.3) % 6.28
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 0.8;
    buf.fill("");
    out.fill(0);

    // 1. Molded clear bottle body (back/outer translucent glass shell)
    const surfYBase = 28.5;
    for (let y = 67; y >= 17; y--) {
      const r = bottleRx(y);
      const isRib = (y === 49 || y === 54 || y === 59 || y === 36 || y === 63);
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        const surfY = surfYBase + u * sway;
        const botCurve = 65.5 + Math.sqrt(Math.max(0, 1 - u * u)) * (14.2 * ASP);
        if (y > botCurve + 1.4) continue;
        // Air gap above water meniscus
        if (y < surfY - 0.5) {
          if (Math.abs(u) > 0.82) dot(u < 0 ? "B5" : "B2", x, y);
          else if (u < -0.45) dot("W", x, y);
          else if (u < 0.25) dot("B5", x, y);
          else dot(u < 0.65 ? "B4" : "B3", x, y);
          continue;
        }
        // Submerged icy sparkling water body
        if (isRib) {
          dot(u < -0.35 ? "B5" : u < 0.25 ? "B3" : "B1", x, y);
        } else if (y > 63.0) {
          // Thick glass base petaloid shade
          const petal = Math.sin(u * 9.5) > 0.35;
          dot(petal ? "B4" : (u < 0.1 ? "B2" : "B0"), x, y);
        } else if (y >= 41 && y <= 46) {
          // Sleek sculpted waist band highlight
          dot(u < -0.45 ? "W" : u < 0.05 ? "B4" : u < 0.5 ? "B2" : "B0", x, y);
        } else if (u < -0.58) {
          dot(u < -0.78 ? "B5" : "B4", x, y);
        } else if (u < -0.05) {
          dot(y < 40 ? "B4" : "B3", x, y);
        } else if (u < 0.45) {
          dot(y < 38 ? "B3" : "B2", x, y);
        } else if (u < 0.78) {
          dot("B1", x, y);
        } else {
          dot("B0", x, y);
        }
      }
    }

    // 2. Curved molded waist & base isometric arc bands (give crisp 3D roundness)
    for (const bandY of [36, 44, 51, 56, 61, 65]) {
      const r = bottleRx(bandY) - 0.3, ry = r * ASP;
      for (let a = 0.08; a < Math.PI - 0.08; a += 0.03) {
        const x = CX + Math.cos(a) * r;
        const y = bandY + Math.sin(a) * ry;
        const k = bandY === 65 ? (Math.cos(a) < 0.1 ? "B5" : "B2") : (Math.cos(a) < -0.2 ? "B5" : Math.cos(a) < 0.35 ? "B4" : "R0");
        dot(k, x, y);
      }
    }

    // 3. Curved isometric water meniscus ellipse inside shoulder
    const sr = bottleRx(surfYBase) - 1.2, sry = sr * ASP;
    for (let y = Math.floor(surfYBase - sry - 2); y <= Math.ceil(surfYBase + sry + 2); y++) {
      for (let x = Math.ceil(CX - sr); x <= Math.floor(CX + sr); x++) {
        const u = (x - CX) / sr;
        const v = (y - (surfYBase + u * sway)) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.78) dot(v < 0 ? "B3" : "W", x, y);
        else if (Math.sin(u * 6 + ph * 3) > 0.55) dot("W", x, y);
        else dot(u < 0 ? "B5" : "B4", x, y);
      }
    }

    // 4. Vigorous rising carbonation bubbles racing upward
    for (const b of bubbles) {
      const p = ((t * b.spd + b.off) % N) / N;
      const by = 64.5 - p * 35.5;
      const br = bottleRx(by) - 3.0;
      const bx = CX + b.u * br + Math.sin(ph * 3 + b.wob + p * 8) * 1.1;
      if (by < surfYBase + 1.0) continue;
      if (b.r >= 2.0) {
        dot("B5", bx, by - 1); dot("B5", bx - 1, by); dot("W", bx - 1, by - 1);
        dot("B4", bx, by); dot("B3", bx + 1, by); dot("B2", bx, by + 1);
      } else if (b.r >= 1.4) {
        dot("W", bx, by);
        dot("B5", bx + 1, by);
      } else {
        dot(p > 0.5 ? "W" : "B5", bx, by);
      }
    }

    // 5. Popping micro-fizz dots right along meniscus
    for (let i = 0; i < 6; i++) {
      const p = (t + i * 8) % 24;
      if (p < 8) {
        const fx = CX + Math.sin(i * 2.1 + Math.floor(t / 12)) * 9.5;
        const fy = surfYBase - 1 - p * 0.45;
        dot(p < 4 ? "W" : "B4", fx, fy);
      }
    }

    // 6. Neck collar flange ring (clear isometric ellipse)
    for (let a = 0; a < Math.PI; a += 0.04) {
      const x = CX + Math.cos(a) * 8.1;
      const y = 21.5 + Math.sin(a) * 3.1;
      dot(Math.cos(a) < 0 ? "W" : "B3", x, y);
      dot("B1", x, y + 1);
    }

    // 7. Ribbed 2:1 isometric blue bottle cap (showing top circular face)
    const capY = 16.5, capRx = 7.4, capRy = capRx * ASP;
    for (let y = capY; y >= capY - 6; y--) {
      for (let x = Math.ceil(CX - capRx); x <= Math.floor(CX + capRx); x++) {
        const u = (x - CX) / capRx;
        const cy = y + Math.sqrt(Math.max(0, 1 - u * u)) * capRy;
        const rib = (Math.round(x) % 2 === 0);
        dot(u < -0.35 ? (rib ? "C4" : "C3") : u < 0.25 ? (rib ? "C3" : "C2") : (rib ? "C1" : "C0"), x, cy);
      }
    }
    oval("C2", CX, capY - 5.5, capRx, capRy);
    oval("C3", CX - 0.5, capY - 5.8, capRx - 1.4, capRy - 0.7);
    oval("C4", CX - 1.6, capY - 6.1, 3.0, 1.3);

    // 8. Bright crisp vertical glass specular streaks
    for (let y = 31; y <= 63; y++) {
      const r = bottleRx(y);
      const lx = Math.round(CX - r * 0.62);
      const rx = Math.round(CX + r * 0.72);
      if (y < 41 || (y > 47 && y < 60)) {
        dot("W", lx, y);
        dot("B5", lx + 1, y);
      } else {
        dot("B5", lx, y);
      }
      if (y > 33 && y < 56) dot("B4", rx, y);
    }

    // 9. Crisp 1px plum silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const k = buf[i] ||
          ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
           (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
        if (k) out[i] = C[k];
      }
    }

    // 10. Crisp sparkling soda stars outside bottle
    const st1 = [0, 1, 2, 3, 2, 1, 0][Math.floor(t / 3) % 16] || 0;
    const st2 = [0, 1, 2, 3, 2, 1, 0][Math.floor((t + 20) / 3) % 16] || 0;
    const st3 = [0, 1, 2, 1, 0][Math.floor((t + 9) / 3) % 16] || 0;
    if (st1) spark(19, 36, st1, "Y1");
    if (st2) spark(61, 47, st2, "Y0");
    if (st3) spark(55, 22, st3, "Y1");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i] && !out[i]) out[i] = C[buf[i]];
        else if (buf[i] === "Y0" || buf[i] === "Y1") out[i] = C[buf[i]];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_sparkling_water_iso;
},
function(){
const drink_apple_cider_iso = (() => {
  // アップルサイダー　12fps・48コマ（2:1アイソメ立体グラス）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728",
    G0: "#637294", G1: "#8ea6c9", G2: "#bed7f0", G3: "#e4f2ff", W: "#fffefd",
    A0: "#6b290a", A1: "#a34610", A2: "#d66f18", A3: "#f59d2a", A4: "#ffce61", A5: "#fff0b0",
    I0: "#99c0d6", I1: "#cbe6f2", I2: "#eaf8ff", I3: "#fff3c7",
    AP0: "#851228", AP1: "#c71f3a", AP2: "#f2485c", AP3: "#ff8c96",
    FL0: "#d6ba78", FL1: "#f5e1a8", FL2: "#fff6d6",
    Y0: "#fff6a8", Y1: "#a8e8ff"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }
  function poly(k, pts) {
    let lo = 1e9, hi = -1e9;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(k, x, y);
      }
    }
  }
  function spark(cx, cy, r, k) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    dot("W", cx, cy);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? k : "W";
      dot(c, cx - i, cy); dot(c, cx + i, cy); dot(c, cx, cy - i); dot(c, cx, cy + i);
    }
  }

  // 2:1 isometric floating ice cube with golden warm refraction
  function isoIce(cx, cy, h, yaw) {
    const c = Math.cos(yaw), si = Math.sin(yaw);
    const prj = (x, y, z) => {
      const rx = x * c - y * si, ry = x * si + y * c;
      return [cx + (rx - ry), cy + (rx + ry) * 0.5 - z];
    };
    const p000 = prj(-h, -h, -h), p100 = prj(h, -h, -h), p110 = prj(h, h, -h), p010 = prj(-h, h, -h);
    const p001 = prj(-h, -h, h), p101 = prj(h, -h, h), p111 = prj(h, h, h), p011 = prj(-h, h, h);
    const faces = [
      { pts: [p010, p110, p111, p011], k: "I1", z: prj(0, h, 0)[1] },
      { pts: [p100, p110, p111, p101], k: "I0", z: prj(h, 0, 0)[1] },
      { pts: [p000, p010, p011, p001], k: "I3", z: prj(-h, 0, 0)[1] },
      { pts: [p000, p100, p101, p001], k: "I0", z: prj(0, -h, 0)[1] }
    ].sort((a, b) => a.z - b.z);
    for (const f of faces.slice(2)) poly(f.k, f.pts);
    poly("I2", [p001, p101, p111, p011]);
    const gl = prj(-h * 0.3, 0, h);
    dot("W", gl[0], gl[1]); dot("W", gl[0] + 1, gl[1]); dot("W", gl[0], gl[1] + 1);
    const rim = [p001, p101, p111, p011];
    for (let i = 0; i < 4; i++) {
      const a = rim[i], b = rim[(i + 1) % 4];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let j = 0; j <= n; j++) dot("A4", a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n);
    }
    dot("W", p111[0], p111[1]);
  }

  // Crisp red-rimmed crescent apple slice in 3D angled fan
  function drawAppleSlice(cx, cy, r, ang) {
    const ct = Math.cos(ang), st = Math.sin(ang);
    for (let d = 2; d >= 0; d--) {
      for (let y = -r - 2; y <= 2; y++) {
        for (let x = -r - 2; x <= r + 2; x++) {
          const dd = Math.hypot(x, y * 1.08);
          if (dd > r + 0.6 || y > 1.5) continue;
          const sx = cx + x * ct - y * st + d * 0.6;
          const sy = cy + x * st + y * ct + d * 0.4;
          if (d > 0) {
            dot(x < 0 ? "AP2" : "AP0", sx, sy);
          } else if (dd > r - 2.3) {
            dot(x < -2 ? "AP3" : x < 4 ? "AP2" : "AP1", sx, sy);
          } else {
            dot(y < -r * 0.45 ? "FL2" : (x < 0 ? "FL1" : "FL0"), sx, sy);
          }
        }
      }
    }
    // Two tiny dark apple seeds near core
    dot("K", cx - 2 * ct + 2.5 * st, cy - 2 * st - 2.5 * ct);
    dot("K", cx + 2 * ct + 2.5 * st, cy + 2 * st - 2.5 * ct);
  }

  const CX = 40, TOP_Y = 27, BOT_Y = 65, TOP_RX = 20.0, BOT_RX = 16.5, ASP = 0.47;
  function rxAt(y) {
    const q = Math.max(0, Math.min(1, (y - TOP_Y) / (BOT_Y - TOP_Y)));
    return TOP_RX + (BOT_RX - TOP_RX) * q;
  }

  const bubbles = [];
  for (let i = 0; i < 16; i++) {
    bubbles.push({
      u: ((i * 29) % 17 - 8) / 10.5,
      off: (i * 15) % N,
      spd: 1 + (i % 3) * 0.35,
      r: (i % 5 === 0) ? 1.8 : 1.0,
      wob: i * 1.1
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.0;
    buf.fill("");
    out.fill(0);

    // 1. Thick clear rocks glass base
    for (let y = BOT_Y + 4; y >= BOT_Y - 1; y--) {
      const r = BOT_RX + (y >= BOT_Y + 2 ? 0.35 : 0);
      oval(y >= BOT_Y + 3 ? "G0" : y >= BOT_Y + 1 ? "G1" : "G2", CX, y, r, r * ASP);
    }

    // 2. Back interior glass wall
    for (let y = TOP_Y; y <= 34; y++) {
      const r = rxAt(y);
      oval(y < TOP_Y + 2 ? "G3" : "G2", CX, y, r, r * ASP);
    }
    for (let y = TOP_Y; y <= 33; y++) {
      const r = rxAt(y) - 1.7;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        dot(u < -0.5 ? "G3" : u < 0.2 ? "G2" : u < 0.7 ? "G1" : "G0", x, y);
      }
    }

    // 3. Back apple slice peeking high behind rim
    drawAppleSlice(49, 23 + Math.sin(ph) * 0.35, 11.8, 0.3);

    // 4. Glowing amber apple cider volume
    const surfBaseY = 32;
    for (let y = surfBaseY - 2; y <= BOT_Y + 2; y++) {
      const r = rxAt(y), rIn = r - 1.9;
      for (let x = Math.ceil(CX - r); x <= Math.floor(CX + r); x++) {
        const u = (x - CX) / r;
        const surfY = surfBaseY + u * sway;
        const botCurve = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (r * ASP) - 1.2;
        if (y < surfY - 0.5 || y > botCurve + 1.8) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.82 ? "G3" : u > 0.8 ? "G0" : u < 0 ? "G2" : "G1", x, y);
          continue;
        }
        if (y > botCurve - 1.1) { dot(y > botCurve ? "G0" : "G1", x, y); continue; }
        const depth = (y - surfY) / Math.max(1, botCurve - surfY);
        if (depth > 0.82) dot(u < -0.3 ? "A1" : "A0", x, y);
        else if (u < -0.45) dot(depth < 0.45 ? "A4" : "A3", x, y);
        else if (u < 0.18) dot(depth < 0.5 ? "A3" : "A2", x, y);
        else if (u < 0.65) dot(depth < 0.45 ? "A2" : "A1", x, y);
        else dot("A0", x, y);
      }
    }

    // 5. Energetic amber carbonation bubbles rising from bottom
    for (const b of bubbles) {
      const p = ((t * b.spd + b.off) % N) / N;
      const by = 64 - p * 31;
      const br = rxAt(by) - 3.6;
      const bx = CX + b.u * br + Math.sin(ph * 3 + b.wob + p * 7) * 0.9;
      if (by < surfBaseY + 1.0) continue;
      if (b.r > 1.5) {
        oval("A4", bx, by, 1.6, 1.6);
        dot("W", bx - 1, by - 1);
      } else {
        dot(p > 0.45 ? "A5" : "A4", bx, by);
      }
    }

    // 6. Fizzy golden meniscus ellipse
    const sr = rxAt(surfBaseY) - 1.8, sry = sr * ASP;
    for (let y = Math.floor(surfBaseY - sry - 3); y <= Math.ceil(surfBaseY + sry + 3); y++) {
      for (let x = Math.ceil(CX - sr); x <= Math.floor(CX + sr); x++) {
        const u = (x - CX) / sr;
        const v = (y - (surfBaseY + u * sway)) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.80) dot(v < 0 ? "A2" : "A5", x, y);
        else if (Math.sin(u * 5.5 + v * 3 + ph * 2) > 0.48) dot("W", x, y);
        else if (u < -0.25 && v > -0.1) dot("A5", x, y);
        else dot(u < 0.3 ? "A4" : "A3", x, y);
      }
    }

    // 7. Two gently bobbing 3D ice cubes + front red apple slice resting high on left rim
    drawAppleSlice(30, 22.5 + Math.sin(ph + 1.0) * 0.35, 11.8, -0.38);
    isoIce(39.0, 32.0 + Math.sin(ph) * 1.1, 4.1, 0.35 + Math.sin(ph) * 0.08);
    isoIce(49.0, 34.0 + Math.sin(ph + 2.3) * 1.0, 3.8, -0.4 + Math.cos(ph) * 0.08);

    // 8. Curved bottom glass highlight
    for (let x = Math.ceil(CX - BOT_RX); x <= Math.floor(CX + BOT_RX); x++) {
      const u = (x - CX) / BOT_RX;
      if (Math.abs(u) > 0.98) continue;
      const arcY = BOT_Y + Math.sqrt(Math.max(0, 1 - u * u)) * (BOT_RX * ASP) + 1.0;
      dot(u < 0.15 ? "G3" : "G2", x, arcY);
      dot(u < -0.05 ? "W" : "G1", x, arcY + 1);
      dot("G0", x, arcY + 2);
    }

    // 9. Curved glass rim lip
    const rimRx = TOP_RX + 0.9, rimRy = rimRx * ASP;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const x = CX + Math.cos(a) * rimRx;
      const y = TOP_Y + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "G3" : "G2", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "G2") : "G3", x, y);
      dot(front ? "G1" : "G0", x, y + 1);
      if (front) dot("G0", x, y + 2);
    }

    // 10. Glass vertical specular streaks
    for (let y = 37; y <= 61; y++) {
      const r = rxAt(y);
      const lx = Math.round(CX - r * 0.66), rx = Math.round(CX + r * 0.72);
      if (y < 55) { dot("W", lx, y); dot("G3", lx + 1, y); }
      else dot("G3", lx, y);
      if (y < 53) dot("G2", rx, y);
    }

    // 11. Crisp 1px plum outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const k = buf[i] ||
          ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
           (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
        if (k) out[i] = C[k];
      }
    }

    // 12. Crisp rising fizz stars
    const st1 = [0, 1, 2, 3, 2, 1, 0][Math.floor(t / 3) % 16] || 0;
    const st2 = [0, 1, 2, 1, 0][Math.floor((t + 22) / 3) % 16] || 0;
    if (st1) spark(64, 46, st1, "Y0");
    if (st2) spark(15, 43, st2, "Y1");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i] && !out[i]) out[i] = C[buf[i]];
        else if (buf[i] === "Y0" || buf[i] === "Y1") out[i] = C[buf[i]];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_apple_cider_iso;
},
function(){
const ani_beagle_dog_iso = (() => {
  // ビーグル犬　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 22, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const furW = ramp("#f5f0e8", 0.36), furT = ramp("#cf7836", 0.52), furD = ramp("#3b3547", 0.58);
  const earT = ramp("#a85826", 0.56), collar = ramp("#d93644", 0.5), gold = ramp("#f5c842", 0.45);
  const noseC = ramp("#2e2433", 0.5), tongue = ramp("#ff85a0", 0.38);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p, v) {
      const d = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + d[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + d[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + d[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.1, Math.min(r0, r1) * 0.72)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.55;
    const sniff = Math.sin(ph * 3) * 0.7;
    const tailWag = Math.sin(ph * 4) * 0.34;
    const blink = t >= 34 && t <= 36;

    // Facing down-left (+y forward, -y back/tail)
    // Back hind haunches & saddle
    G.ell(3, -8, 9.5, 9.5, 10.5, 9.2, furD, (x, y, z) => z < 5.5 || (x > 7.5 && z < 8.5) ? furW : (y > -3.5 ? furT : furD));
    // Rounded seated torso with classic tricolor beagle saddle pattern
    G.ell(0, 0, 12.5 + breath * 0.3, 9.2, 11.2, 10.2, furT, (x, y, z) => {
      if (y > 6.0 && Math.abs(x) < 6.0 && z < 16.5) return furW; // white chest
      if (z > 10.5 && y < 3.5 && Math.abs(x) < 9.5) return furD; // black saddle
      if (z < 6.5) return furW;
      return furT;
    });
    // Fluffy white chest ruff
    G.ell(-1.0, 9.5, 11.0 + breath * 0.3, 6.4, 5.2, 7.2, furW);

    // Front legs & chunky white beagle paws
    for (const sx of [-5.2, 4.6]) {
      G.grp(() => {
        G.cyl(sx, 8.8, 0.5, 11.0, 3.0, 3.3, furW, (x, y, z) => z > 6.5 ? furT : furW);
        G.ell(sx - 0.5, 11.2, 1.8, 3.2, 4.1, 2.2, furW);
      }, true);
    }
    // Hind tucked paws
    for (const sx of [-7.0, 7.5]) {
      G.ell(sx, -1.8, 2.3, 3.4, 4.8, 2.4, furW);
    }

    // Happy upright white-tipped beagle tail wagging briskly
    G.rot(Rz(tailWag), [2.5, -15.5, 13.5]);
    G.chain([[2.5, -15.5, 13.5], [5.5, -20.5, 20.5], [7.8, -22.5, 27.5]], 3.3, 2.1, (u) => u > 0.52 ? furW : furD);
    G.end();

    // Classic red collar + dangling gold tag
    G.cyl(-0.5, 5.5, 18.0, 20.8, 7.6, 7.2, collar);
    G.ell(-2.5, 12.6, 17.5, 2.1, 1.3, 2.2, gold);

    // Expressive head tilting softly with eager sniffing bob
    G.rot(Rx(sniff * 0.04), [-0.5, 6.5, 22.0], [0, 0, breath * 0.4 + sniff * 0.3]);
    // Cranium: warm tan with white center blaze stripe
    G.ell(-0.5, 8.2, 26.5, 8.8, 9.2, 8.2, furT, (x, y, z) => {
      if (y > 11.8 && Math.abs(x + 0.5) < 2.2 && z < 32.0) return furW;
      if (y > 12.0 && z < 26.0) return furW;
      if (z > 31.8 && Math.abs(x + 0.5) > 2.2) return furT;
      return furT;
    });
    // Rounded white sniffing muzzle
    G.ell(-0.5, 16.5, 23.0 + sniff * 0.45, 5.2, 5.8, 4.2, furW);
    // Cute black glossy nose button + little pink tongue peeking
    G.ell(-0.5, 21.8, 24.4 + sniff * 0.55, 2.4, 1.9, 1.8, noseC);
    G.ell(-0.5, 19.6, 19.6 + sniff * 0.25, 1.9, 1.9, 1.4, tongue);

    // Long velvety floppy brown beagle ears framing both sides of the face
    G.grp(() => {
      G.ell(-9.5, 6.2, 23.2, 3.3, 5.2, 8.8, earT);
      G.ell(-10.2, 7.6, 16.5, 2.8, 4.2, 4.6, earT);
    }, true);
    G.grp(() => {
      G.ell(8.5, 6.0, 23.0, 3.2, 5.0, 8.6, earT);
      G.ell(9.2, 7.4, 16.3, 2.7, 4.0, 4.4, earT);
    }, true);

    // Eye & brow stamps on lit face
    const eyeRows = blink ? ["KKKKK"] : [".KKK.", "KWKKK", "KWWKK", "KKKKK", ".KKK."];
    const ep = { K: hx("#251728"), W: WHITE };
    G.stamp([-4.6, 15.8, 27.2], eyeRows, ep, 6);
    G.stamp([3.8, 15.2, 27.0], blink ? ["KKKK"] : [".KKK", "KWKK", "KKKK", ".KK."], ep, 6);
    G.stamp([-1.5, 22.8, 25.4], ["W"], { W: WHITE }, 8);
    G.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_beagle_dog_iso;
},
function(){
const ani_american_shorthair_iso = (() => {
  // アメショ猫　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 26, 54], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const sil = ramp("#a8b2bf", 0.48), silL = ramp("#e8edf5", 0.35), stripe = ramp("#2e303e", 0.58);
  const pink = ramp("#f5a6b8", 0.38), nose = hx("#eb8098"), green = hx("#56db64"), greenD = hx("#2b8f42");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.72)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.5;
    const breath = Math.sin(ph * 2) * 0.45;
    const earTwitch = (t >= 8 && t <= 12) ? Math.sin(((t - 8) / 4) * Math.PI) * 1.1 : 0;
    const blink = t >= 28 && t <= 31;

    // Seated body with classic American Shorthair bull's-eye swirl stripes on side!
    G.ell(2, -4, 12.2 + breath * 0.3, 10.6, 11.4, 11.2, sil, (x, y, z) => {
      if (y > 4.2 && Math.abs(x - 1) < 5.2 && z < 18.0) return silL; // white chest
      // Classic bold bull's-eye tabby swirl on right flank (+x) and left flank (-x)
      const dy = y + 5.0, dz = z - 12.0;
      const d = Math.hypot(dy, dz);
      if (Math.abs(x - 2) > 4.5 && (Math.abs(d - 4.0) < 1.2 || Math.abs(d - 8.2) < 1.3 || d < 1.9)) return stripe;
      if (z > 18.5 && Math.abs(x - 2) < 4.5 && Math.abs(y % 4.5) < 1.5) return stripe;
      return sil;
    });
    // Crisp white chest bib
    G.ell(-0.8, 5.2, 13.5 + breath * 0.3, 5.8, 4.4, 7.6, silL);

    // Front seated silver-striped legs + cute white paws
    for (const sx of [-4.8, 4.2]) {
      G.grp(() => {
        G.cyl(sx, 7.6, 0.5, 11.8, 3.2, 3.4, sil, (x, y, z) => z > 3.5 && (Math.round(z) % 4 === 0) ? stripe : (z < 3.4 ? silL : sil));
        G.ell(sx - 0.5, 9.8, 1.8, 3.2, 3.9, 2.2, silL);
      }, true);
    }
    // Tucked hind paws
    G.ell(-7.2, -3.5, 2.6, 3.6, 5.0, 2.6, silL);
    G.ell(10.0, -3.5, 2.6, 3.5, 4.8, 2.6, silL);

    // Long curved ringed tabby tail swaying gently on right side
    G.chain([
      [9.5, -10.5, 6.0],
      [14.5 + sway * 0.25, -14.5, 11.5],
      [15.8 + sway * 0.6, -15.5, 20.0],
      [13.5 + sway * 0.9, -14.5, 28.5]
    ], 3.1, 2.4, (u) => ((Math.floor(u * 9) % 2) === 0 ? stripe : sil));

    // Rounded silver-tabby head facing front-left
    const hz = 27.0 + breath * 0.45;
    G.ell(-0.5, 4.8, hz, 10.6, 9.8, 9.0, sil, (x, y, z) => {
      // Forehead classic M-stripes
      if (y > 9.0 && z > hz + 1.5 && z < hz + 7.5 && (Math.abs(x + 0.5) < 0.9 || Math.abs(Math.abs(x + 0.5) - 3.6) < 0.9)) return stripe;
      // Cheek tabby stripes (kept cleanly outside eye area)
      if (Math.abs(x + 0.5) > 7.2 && z > hz - 4.0 && z < hz + 0.8 && (Math.abs(z - (hz - 2.0)) < 0.8 || Math.abs(z - (hz + 0.2)) < 0.8)) return stripe;
      // Back/top crown stripes
      if (z > hz + 5.5 && Math.abs((y - 2) % 4.2) < 1.3) return stripe;
      // White muzzle cushion
      if (y > 10.5 && z < hz - 1.0 && Math.abs(x + 0.5) < 5.0) return silL;
      return sil;
    });

    // Pointed triangular ears with soft pink interiors
    G.grp(() => {
      G.cyl(-6.8, 3.2, hz + 5.5, hz + 13.5 + earTwitch, 4.0, 0.9, sil, (x, y, z) => y > 4.2 && z < hz + 11.2 && Math.abs(x + 6.8) < 1.7 ? pink : (z > hz + 11.5 ? stripe : sil));
    }, true);
    G.grp(() => {
      G.cyl(6.2, 2.8, hz + 5.5, hz + 13.2, 4.0, 0.9, sil, (x, y, z) => y > 3.8 && z < hz + 10.9 && Math.abs(x - 6.2) < 1.7 ? pink : (z > hz + 11.2 ? stripe : sil));
    }, true);

    // Sparkling big emerald green eyes, pink triangle nose & tiny mouth
    const ep = { K: hx("#251728"), G: green, D: greenD, W: WHITE, P: nose };
    const eL = blink ? [".....", "KKKKK"] : [".KKK.", "KWGKK", "KGKKK", "KDGKK", ".KKK."];
    const eR = blink ? ["....", "KKKK"] : [".KK.", "KWKK", "KGKK", "KDGK", ".KK."];
    G.stamp([-4.2, 13.6, hz + 0.6], eL, ep, 8);
    G.stamp([3.8, 13.0, hz + 0.4], eR, ep, 8);
    G.stamp([0.2, 14.8, hz - 2.6], ["PP", ".K"], ep, 8);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_american_shorthair_iso;
},
function(){
const ani_munchkin_cat_iso = (() => {
  // マンチカン猫　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 59, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [58, 30, 50], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const cream = ramp("#f5dfc0", 0.42), fawn = ramp("#cf9e74", 0.50), belly = ramp("#fff5e6", 0.30);
  const pink = ramp("#f5a6b8", 0.36), earD = ramp("#8f6246", 0.56);

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.72)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph * 2)) * 2.5;
    const pL = Math.sin(ph * 4) * 2.8;
    const pR = Math.sin(ph * 4 + Math.PI) * 2.8;
    const wag = Math.sin(ph * 2) * 5.0;
    const blink = t >= 30 && t <= 32;

    // Adorable plump standing Munchkin body (meerkat pose!)
    G.ell(0, 0, 14.5 + hop, 8.8, 8.4, 11.4, cream, (x, y, z) => {
      if (y > 3.2 && Math.abs(x) < 5.6 && z < 23.0 + hop) return belly;
      if (z < 12.0 + hop && y < 0) return fawn;
      if (y < -5.2) return fawn;
      return cream;
    });
    // Stubby tiny cute hind feet grounded cleanly
    G.ell(-4.8, 1.5, 2.4 + hop * 0.4, 3.2, 3.8, 2.4, belly);
    G.ell(4.6, 1.2, 2.4 + hop * 0.4, 3.2, 3.8, 2.4, belly);

    // Super short stubby adorable raised front paws bobbing playfully
    G.grp(() => {
      G.ell(-5.8, 7.6, 16.5 + hop + pL, 2.9, 3.8, 2.8, belly);
      G.ell(-5.8, 9.6, 15.8 + hop + pL, 2.2, 1.6, 1.6, pink);
    }, true);
    G.grp(() => {
      G.ell(5.6, 7.4, 16.5 + hop + pR, 2.9, 3.8, 2.8, belly);
      G.ell(5.6, 9.4, 15.8 + hop + pR, 2.2, 1.6, 1.6, pink);
    }, true);

    // Fluffy curving fawn-and-cream tail swinging cheerfully
    G.chain([
      [6.5, -7.2, 7.5 + hop],
      [12.0 + wag * 0.3, -11.5, 13.5 + hop],
      [13.8 + wag * 0.7, -12.5, 21.5 + hop],
      [12.2 + wag, -11.0, 27.5 + hop]
    ], 3.3, 2.8, (u) => u > 0.65 ? belly : fawn);

    // Large fluffy round kitten head
    const hz = 30.2 + hop;
    G.ell(0, 2.4, hz, 10.6, 9.6, 9.2, cream, (x, y, z) => {
      if (z > hz + 3.5 && Math.abs(x) < 7.5 && y < 7.5) return fawn;
      if (y > 7.8 && z < hz - 0.5 && Math.abs(x) < 6.4) return belly;
      if (Math.abs(x) > 6.5 && z > hz - 1.5 && z < hz + 3.5) return fawn;
      return cream;
    });
    // Fluffy side cheek puffs
    G.ell(-8.8, 3.5, hz - 2.6, 3.4, 3.8, 3.5, belly);
    G.ell(8.6, 3.2, hz - 2.6, 3.4, 3.8, 3.5, belly);

    // Pointed cream-fawn kitten ears with rosy pink interior
    G.grp(() => G.cyl(-6.6, 1.6, hz + 5.8, hz + 13.8, 4.1, 1.0, fawn, (x, y, z) => y > 2.5 && z < hz + 11.4 && Math.abs(x + 6.6) < 1.8 ? pink : (z > hz + 11.8 ? earD : fawn)), true);
    G.grp(() => G.cyl(6.6, 1.6, hz + 5.8, hz + 13.8, 4.1, 1.0, fawn, (x, y, z) => y > 2.5 && z < hz + 11.4 && Math.abs(x - 6.6) < 1.8 ? pink : (z > hz + 11.8 ? earD : fawn)), true);

    // Sparkling huge cute eyes, rosy cheek blush & tiny pink nose
    const ep = { K: hx("#251728"), A: hx("#c97e38"), W: WHITE, P: hx("#ff8ca8"), B: hx("#ffb5c4") };
    const eL = blink ? [".....", "KKKKK"] : [".KKK.", "KWKKK", "KAKKK", "KAAKK", ".KKK."];
    const eR = blink ? ["....", "KKKK"] : [".KK.", "KWKK", "KAKK", "KAAK", ".KK."];
    G.stamp([-4.2, 11.0, hz + 0.5], eL, ep, 8);
    G.stamp([4.0, 10.6, hz + 0.3], eR, ep, 8);
    G.stamp([0.0, 12.0, hz - 2.6], ["PP", ".K"], ep, 8);
    G.stamp([-6.8, 10.6, hz - 2.0], ["BB"], ep, 8);
    G.stamp([6.6, 10.2, hz - 2.2], ["BB"], ep, 8);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_munchkin_cat_iso;
},
function(){
const ani_golden_hamster_iso = (() => {
  // ゴールデンハムスター　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 1.22;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [56, 28, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const gold = ramp("#e89a38", 0.52), cream = ramp("#fff3e0", 0.30), pink = ramp("#f59cb0", 0.38);
  const earD = ramp("#c26e28", 0.55), seedD = ramp("#403e4d", 0.55), seedW = ramp("#d9d6e0", 0.35);

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); }

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const chew = Math.sin(ph * 6) * 0.85;
    const breath = Math.sin(ph * 2) * 0.65;
    const noseBob = Math.sin(ph * 4) * 0.45;
    const blink = t >= 36 && t <= 38;

    // Super round plump golden-and-cream hamster body
    G.ell(0, 0, 14.2, 13.8 + breath * 0.4, 13.0, 14.2, gold, (x, y, z) => {
      // Classic creamy white belly patch on front (+y)
      if (y > 4.2 && z < 23.0 && Math.abs(x) < 9.5) return cream;
      if (z < 7.5 && y > -1.0) return cream;
      return gold;
    });

    // Little fluffy white cotton-ball tail tucked behind
    G.ell(6.0, -12.5, 6.2, 3.6, 3.6, 3.4, cream);

    // Cute tiny rounded pink feet planted softly
    G.grp(() => G.ell(-6.8, 7.6, 2.2, 3.8, 4.2, 2.2, pink), true);
    G.grp(() => G.ell(6.6, 7.2, 2.2, 3.8, 4.2, 2.2, pink), true);

    // Plump stuffed rosy hamster cheeks wobbling as it nibbles!
    const chk = 0.5 + chew * 0.45;
    G.ell(-8.2, 6.8, 22.8 + noseBob * 0.3, 6.8 + chk * 0.5, 6.0, 5.5 + chk * 0.3, cream);
    G.ell(8.0, 6.6, 22.8 + noseBob * 0.3, 6.8 + chk * 0.5, 6.0, 5.5 + chk * 0.3, cream);

    // Rounded golden head cap seamlessly overlapping plump body
    G.ell(0, 1.8, 26.8 + breath * 0.25, 11.4, 10.6, 10.2, gold, (x, y, z) => {
      if (y > 7.5 && z < 26.0) return cream;
      return gold;
    });

    // Tiny round pink-lined ears
    G.grp(() => {
      G.ell(-8.4, 0.2, 35.8, 3.6, 2.2, 3.8, earD);
      G.ell(-8.4, 1.6, 35.6, 2.3, 1.4, 2.6, pink);
    }, true);
    G.grp(() => {
      G.ell(8.2, 0.0, 35.6, 3.6, 2.2, 3.8, earD);
      G.ell(8.2, 1.4, 35.4, 2.3, 1.4, 2.6, pink);
    }, true);

    // Striped sunflower seed held up between two tiny pink paws!
    G.grp(() => {
      G.ell(0.2, 14.5, 19.6 + chew * 0.5, 3.2, 2.5, 5.4, seedD, (x) => (Math.abs(x - 0.2) < 1.1 || Math.abs(Math.abs(x - 0.2) - 2.3) < 0.5) ? seedW : seedD);
    }, true);
    G.grp(() => G.ell(-3.4, 13.8, 19.2 + chew * 0.65, 2.6, 2.8, 2.4, pink), true);
    G.grp(() => G.ell(3.8, 13.4, 19.2 + chew * 0.65, 2.6, 2.8, 2.4, pink), true);

    // Glossy black bead eyes with big sparkling highlights, rosy cheeks & twitching pink nose
    const ep = { K: hx("#251728"), W: WHITE, P: hx("#ff80a0"), B: hx("#ffb5c4") };
    const eye = blink ? ["KKKK"] : [".KK.", "KWKK", "KKKK", ".KK."];
    stamp([-4.6, 11.2, 27.6 + noseBob * 0.3], eye, ep, 9);
    stamp([4.6, 10.6, 27.4 + noseBob * 0.3], eye, ep, 9);
    stamp([0.2, 12.6, 24.4 + noseBob * 0.8], ["PP", "PP"], ep, 9);
    stamp([-7.8, 11.4, 23.6], ["BB", "BB"], ep, 8);
    stamp([7.8, 10.8, 23.4], ["BB", "BB"], ep, 8);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_golden_hamster_iso;
},
function(){
const ani_netherland_dwarf_iso = (() => {
  // 白うさぎの子　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 58, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.36 : dk, D = [108, 102, 138], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), L].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), WHISKER = hx("#8f8aa8");
  const snow = ramp("#f4f3f9", 0.42), pink = ramp("#f5a6be", 0.34);

  let prims = [], stamps = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    line(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.12 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Playful short bunny hop around frames 6..24!
    let hop = 0;
    if (t >= 6 && t <= 22) hop = Math.sin(((t - 6) / 16) * Math.PI) * 6.5;
    else if (t >= 26 && t <= 36) hop = Math.sin(((t - 26) / 10) * Math.PI) * 3.0;
    const squash = hop > 0.5 ? 0.6 : -0.35 * Math.sin(ph * 2);
    const whisk = Math.sin(ph * 6) * 1.4;
    const blink = t >= 39 && t <= 41;

    // Fluffy round haunches & compact Netherland Dwarf bunny body facing down-left (+y)
    G.ell(1, -2.5, 10.2 + hop, 10.6 - squash * 0.4, 12.2, 10.0 + squash * 0.5, snow);
    // Big cute fluffy cotton-ball tail!
    G.grp(() => G.ell(3.0, -14.2, 8.2 + hop * 0.9, 5.2, 5.2, 5.0, snow), true);

    // Tucked cute hind foot & dainty tucked front paws
    G.grp(() => G.ell(-4.8, -1.5, 2.5 + hop * 1.05, 3.8, 5.8, 2.4, snow), true);
    G.grp(() => G.ell(5.8, -1.5, 2.5 + hop * 1.05, 3.6, 5.4, 2.4, snow), true);
    G.grp(() => G.ell(-3.0, 5.8, 2.6 + hop * 0.95, 2.8, 3.8, 2.3, snow), true);
    G.grp(() => G.ell(3.6, 5.4, 2.6 + hop * 0.95, 2.8, 3.8, 2.3, snow), true);

    // Rounded baby bunny head (big iconic cute dome!)
    const hz = 23.2 + hop * 1.05;
    G.ell(-0.8, 6.2, hz, 10.4, 10.4, 9.5 + squash * 0.3, snow);
    // Plump cheeks
    G.ell(-5.5, 10.5, hz - 3.2, 4.5, 4.5, 4.2, snow);
    G.ell(4.5, 10.2, hz - 3.2, 4.5, 4.5, 4.2, snow);

    // Iconic short upright rounded Netherland Dwarf ears with soft blush pink inner ear!
    G.grp(() => {
      G.ell(-5.5, 3.5, hz + 10.2, 3.1, 2.6, 7.6, snow, (x, y, z) => y > 4.2 && z < hz + 14.5 && Math.abs(x + 5.5) < 1.6 ? pink : snow);
    }, true);
    G.grp(() => {
      G.ell(4.2, 3.2, hz + 10.2, 3.1, 2.6, 7.6, snow, (x, y, z) => y > 3.9 && z < hz + 14.5 && Math.abs(x - 4.2) < 1.6 ? pink : snow);
    }, true);

    // Bright jewel ruby-red bead eyes + crisp tiny pink nose
    const ep = { K: hx("#7a1530"), R: hx("#e82e52"), B: hx("#ff7d96"), W: WHITE, P: hx("#ff8cab") };
    const eye = blink ? ["KKKK"] : [".KK.", "KWKR", "KRBR", ".KK."];
    G.stamp([-4.2, 15.2, hz + 0.5], eye, ep, 9);
    G.stamp([4.6, 14.6, hz + 0.3], blink ? ["KKK"] : [".K.", "KWR", "KBR", ".K."], ep, 9);
    G.stamp([0.6, 16.4, hz - 2.6], ["PP", ".K"], ep, 9);

    // Long twitching whiskers clearly visible on both sides of nose!
    G.line([-4.0, 15.6, hz - 2.4], [-11.5, 17.5, hz - 1.2 + whisk], WHISKER);
    G.line([-4.0, 15.6, hz - 3.6], [-11.2, 17.2, hz - 4.6 + whisk * 0.7], WHISKER);
    G.line([4.8, 15.0, hz - 2.4], [11.8, 16.5, hz - 1.2 - whisk], WHISKER);
    G.line([4.8, 15.0, hz - 3.6], [11.6, 16.2, hz - 4.6 - whisk * 0.7], WHISKER);
  }

  function render(t) {
    prims = []; stamps = []; lines = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const [a, b, c] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_netherland_dwarf_iso;
}
]);

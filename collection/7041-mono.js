window.pixelBatch("7041-mono",[
function(){
const striped_tiger_tail_mono = (() => {
  // 力強く揺れるトラの尻尾　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Bold encircling tiger stripe positions [center s, half-width, partialWrap?]
  const stripes = [
    [0.18, 0.048, false],
    [0.32, 0.052, true],
    [0.46, 0.054, false],
    [0.60, 0.052, true],
    [0.74, 0.052, false]
  ];

  // Preallocated scratch arrays for fast zero-GC rendering (<0.8ms per frame!)
  const M = 40;
  const sx = new Float32Array(M);
  const sy = new Float32Array(M);
  const sr = new Float32Array(M);
  const nx = new Float32Array(M);
  const ny = new Float32Array(M);
  const bestDist = new Float32Array(N * N);
  const bestS = new Float32Array(N * N);
  const bestU = new Float32Array(N * N);
  const bestR = new Float32Array(N * N);
  let prevX0 = 0, prevY0 = 0, prevX1 = N - 1, prevY1 = N - 1;

  function renderTail(ph) {
    // Clear previous bbox in distance buffer & output image
    out.fill(0);
    for (let y = prevY0; y <= prevY1; y++) {
      bestDist.fill(999, y * N + prevX0, y * N + prevX1 + 1);
    }

    const sway = Math.sin(ph);
    const sway2 = Math.cos(ph);

    // Bold feline S-curve tail matching vibrant upright sweep!
    // Base thick rounded tuft sits bottom-right-center (80, 128), arcs wide LEFT, sweeps cleanly UP & RIGHT at tip
    for (let i = 0; i < M; i++) {
      const s = i / (M - 1);
      // Graceful S-curve amplitude shifting dramatically with phase
      const swing = sway * (s * s * 20 + Math.sin(s * Math.PI) * 5);
      const wave2 = sway2 * Math.sin(s * Math.PI * 2) * (s * 4.0);
      const x = 76 + Math.sin(s * 5.0 - 0.15) * (20 - s * 5) - (1 - s) * 2 + s * 10 + swing + wave2;
      const y = 128 - s * 102 + Math.sin(s * Math.PI * 1.4) * 3;
      sx[i] = clamp(x, 26, 130);
      sy[i] = clamp(y, 20, 134);

      // Thick plush cylindrical tail tapering smoothly toward a rounded sturdy black tip
      let rad = 18.2 - s * 6.8;
      if (s < 0.12) rad = 15.8 + Math.sin(s / 0.12 * Math.PI * 0.5) * 2.4;
      if (s > 0.88) rad *= Math.sqrt(Math.max(0.14, 1 - Math.pow((s - 0.88) / 0.12, 2)));
      sr[i] = rad;
    }

    for (let i = 0; i < M; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(M - 1, i + 1);
      const dx = sx[i1] - sx[i0], dy = sy[i1] - sy[i0];
      const len = Math.max(0.01, Math.hypot(dx, dy));
      nx[i] = -dy / len;
      ny[i] = dx / len;
    }

    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let i = 0; i < M; i++) {
      const cx = sx[i], cy = sy[i], rad = sr[i];
      const s = i / (M - 1);
      const pad = rad + 4.2;
      const x0 = Math.max(4, Math.floor(cx - pad));
      const x1 = Math.min(N - 5, Math.ceil(cx + pad));
      const y0 = Math.max(4, Math.floor(cy - pad));
      const y1 = Math.min(N - 5, Math.ceil(cy + pad));
      if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
      if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1;
      const npx = nx[i], npy = ny[i];
      const pad2 = pad * pad;

      for (let y = y0; y <= y1; y++) {
        const dy = y - cy;
        const dy2 = dy * dy;
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const d2 = dx * dx + dy2;
          if (d2 > pad2) continue;
          const idx = row + x;
          if (d2 < bestDist[idx]) {
            bestDist[idx] = d2;
            bestS[idx] = s;
            bestU[idx] = (dx * npx + dy * npy) / rad;
            bestR[idx] = rad;
          }
        }
      }
    }
    prevX0 = bx0; prevY0 = by0; prevX1 = bx1; prevY1 = by1;

    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const idx = row + x;
        const d2 = bestDist[idx];
        if (d2 > 600) continue;
        const d = Math.sqrt(d2);
        const s = bestS[idx];
        const u = bestU[idx];
        const rad = bestR[idx];

        // Gentle organic plush fur contour (smooth tiger tail, not spiky!)
        const tuft = Math.sin(s * 34 + (u > 0 ? 0.8 : 2.9)) * 0.7;
        const effR = rad + tuft * (s > 0.1 && s < 0.92 ? 1.0 : 0.3);
        if (d > effR + 2.5) continue;

        // Crisp bold black ink outer contour
        if (d > effR - 0.15) {
          out[idx] = K;
          continue;
        }

        const cyl = clamp(u, -1, 1);

        // Bold dynamic wrapping black tiger stripes + plush black tail tip!
        let inStripe = false;
        const jag = Math.sin(u * 5.2 + s * 16) * 0.014;
        const sWrap = s + (1 - u * u) * 0.025 + jag;
        if (s > 0.85) {
          inStripe = true;
        } else {
          for (let k = 0; k < stripes.length; k++) {
            const sc = stripes[k][0], sw = stripes[k][1], partial = stripes[k][2];
            const widthMod = partial ? (u < 0.25 ? 1.0 : 0.52) : 1.0;
            if (Math.abs(sWrap - sc) < sw * widthMod) {
              inStripe = true;
              break;
            }
          }
        }

        // Warm plush creamy-white underside belly tuft near tail base!
        const inBelly = (s < 0.20 && cyl > 0.05) || (s < 0.09);

        if (inStripe) {
          let dens = 0.92 + cyl * 0.08;
          // Crisp fur sheen slash across sunlit flank of each black stripe
          if (cyl < -0.45 && Math.abs(Math.sin(s * 50)) > 0.55) dens = 0.20;
          out[idx] = bayer(x, y) < dens ? K : W;
        } else if (inBelly) {
          let dens = 0.04 + Math.max(0, cyl - 0.35) * 0.28;
          if (d > effR - 2.4 && cyl > 0.35) dens += 0.26;
          out[idx] = bayer(x, y) < dens ? K : W;
        } else {
          // Crisp bright orange tiger fur value with strong sunlit left highlight
          let dens = 0.26 + cyl * 0.28;
          if (cyl < -0.50) dens = 0.0; // luminous crisp sunlit fur rim!
          else if (cyl > 0.55) dens += 0.24; // woodcut lower curve shadow
          // Subtle soft lengthwise fur flow marks
          if (Math.abs(Math.sin(u * 12 + s * 24)) > 0.94 && cyl > -0.35 && cyl < 0.65) dens += 0.25;
          out[idx] = bayer(x, y) < clamp(dens, 0, 0.94) ? K : W;
        }
      }
    }

    // Ground contact shadow beneath rounded base
    const b0x = sx[0];
    for (let y = 132; y <= 141; y++) {
      for (let x = Math.round(b0x - 24); x <= Math.round(b0x + 24); x++) {
        const dx = (x - b0x) / 24, dy = (y - 136.5) / 4.2;
        const dd = dx * dx + dy * dy;
        if (dd < 1 && x > 3 && x < N - 4 && out[y * N + x] === 0 && bayer(x, y) < (1 - dd) * 0.58) {
          out[y * N + x] = K;
        }
      }
    }

    // Subtle expressive motion lines near the whipping tip at peak swing speed
    const speed = Math.abs(Math.cos(ph));
    if (speed > 0.58) {
      const dir = sway2 > 0 ? -1 : 1;
      const tx = sx[M - 1], ty = sy[M - 1];
      for (let k = 0; k < 2; k++) {
        const ax = tx + dir * (16 + k * 7);
        const ay = ty + 8 + k * 10;
        for (let i = 0; i < 11; i++) {
          const px = Math.round(ax + Math.sin(i * 0.28) * 2.5 * dir);
          const py = Math.round(ay + i);
          if (px > 4 && px < N - 5 && py > 4 && py < N - 5 && out[py * N + px] === 0) {
            out[py * N + px] = K;
          }
        }
      }
    }
  }

  bestDist.fill(999);
  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    renderTail((t / FRAMES) * Math.PI * 2);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_tiger_tail_mono;
},
function(){
const electric_pepper_grinder_mono = (() => {
  // 片手で挽く電動ペッパーミル　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x;
    if (y < t1) t1 = y;
    if (x > t2) t2 = x;
    if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  const CX = 78;

  // Brushed metallic silver cylinder shading
  function metalShade(x, y, hw) {
    const u = (x - CX) / hw; // -1..1
    let dens = 0.24 + (u > 0 ? u * 0.62 : Math.abs(u) * 0.15);
    // Sharp crisp vertical brushed-steel specular ribbon left-of-center
    if (u > -0.58 && u < -0.22) dens = 0.0;
    else if (u > -0.18 && u < -0.02) dens += 0.35; // secondary dark chrome reflection bar
    if (u > 0.72) dens = 0.90;
    // Fine horizontal lathe brushing lines
    if (y % 4 === 0 && dens > 0.05 && dens < 0.85) dens += 0.12;
    return bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1;
  }

  // Pre-seed plump peppercorns packed tightly inside the acrylic chamber pane
  const corns = [];
  for (let row = 0; row < 8; row++) {
    const cy = 67 + row * 4.7;
    const cols = 7;
    for (let col = 0; col < cols; col++) {
      const ox = (row & 1) ? 3.2 : 0;
      const cx = 56 + col * 6.8 + ox + (hash2(col, row) - 0.5) * 2.4;
      if (cx < 55 || cx > 101) continue;
      const r = 3.0 + hash2(row, col + 9) * 1.1;
      const tone = hash2(col + 3, row + 17); // dark, mid, pale white peppercorns!
      corns.push([cx, cy + (hash2(col + 1, row) - 0.5) * 1.5, r, tone]);
    }
  }

  // 1) Top domed power button (bright glossy cap with curved specular slash!)
  for (let y = 14; y <= 31; y++) {
    const v = (y - 26) / 12;
    const hw = Math.sqrt(Math.max(0, 1 - v * v * 0.72)) * 18.5;
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      const u = (x - CX) / Math.max(1, hw);
      const d = Math.hypot(u * 0.9 + 0.3, (y - 20) / 8);
      let col = 2;
      if (d < 0.42) col = 1; // bright crisp glossy highlight crescent
      else if (d < 0.72 && u < 0.1) col = bayer(x, y) < 0.48 ? 2 : 1;
      else col = bayer(x, y) < (0.82 + u * 0.14) ? 2 : 1;
      setTmp(x, y, col);
    }
  }
  commit(2, 2);

  // 2) Upper brushed steel dome rim & collar bevel
  for (let y = 27; y <= 39; y++) {
    const uY = (y - 27) / 12;
    const hw = 25 + uY * 2.2;
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      const col = (y === 27 || y === 38) ? 2 : (y === 28 ? 1 : metalShade(x, y, hw));
      setTmp(x, y, col);
    }
  }
  commit(2, 2);

  // 3) Upper matte-black ergonomic grip housing (knurled ribbed woodcut texture)
  for (let y = 39; y <= 60; y++) {
    const hw = 27;
    for (let x = CX - hw; x <= CX + hw; x++) {
      const u = (x - CX) / hw;
      let dens = 0.76 + (u > 0 ? u * 0.22 : -0.10);
      if (u > -0.62 && u < -0.35) dens = 0.28; // satin reflection stripe
      if (y === 40 || y === 59) dens = 0.96;
      // Subtle engraved vertical grip flutes
      if (y > 42 && y < 57 && ((x - CX) % 5 === 0)) dens = (u < -0.2 ? 0.12 : 0.98);
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }
  commit(2, 2);

  // 4) Metallic trim ring above chamber
  for (let y = 60; y <= 63; y++) {
    for (let x = CX - 26; x <= CX + 26; x++) {
      setTmp(x, y, y === 60 ? 2 : (y === 61 ? 1 : metalShade(x, y, 26)));
    }
  }
  commit(2, 1);

  // 5) Transparent acrylic spice chamber brimming with textured peppercorns!
  for (let y = 63; y <= 104; y++) {
    for (let x = CX - 25; x <= CX + 25; x++) {
      const u = (x - CX) / 25;
      // Dark interior background behind peppercorns
      setTmp(x, y, Math.abs(u) > 0.88 ? 2 : 2);
    }
  }
  for (const [cx, cy, r, tone] of corns) {
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (py < 64 || py > 103 || px < CX - 23 || px > CX + 23) continue;
        const light = (-dx * 0.5 - dy * 0.6) / r;
        let dens = (tone > 0.66 ? 0.35 : tone > 0.3 ? 0.68 : 0.88) - light * 0.42;
        if (d > r - 0.9) dens = 0.98;
        else if (dx < -0.5 && dy < -0.5 && d < r * 0.5) dens = 0.0; // crisp specular seed glint
        setTmp(px, py, bayer(px, py) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }
  // Crisp glass reflection ribbons slashing across front of acrylic chamber
  for (let y = 64; y <= 103; y++) {
    const xRef1 = CX - 13;
    const xRef2 = CX - 8;
    for (let x = xRef1; x <= xRef1 + 2; x++) {
      if ((y + x) % 5 !== 0) setTmp(x, y, 1);
    }
    if (y > 67 && y < 100 && y % 2 === 0) setTmp(xRef2, y, 1);
    // Right subtle curved glass rim
    if (y % 3 !== 0) setTmp(CX + 18, y, 1);
    setTmp(CX - 23, y, 2); setTmp(CX + 23, y, 2);
    setTmp(CX - 24, y, 2); setTmp(CX + 24, y, 2);
  }
  commit(2, 2);

  // 6) Lower motor collar (matte black band with central front indicator lamp lens)
  for (let y = 104; y <= 118; y++) {
    const hw = 27;
    for (let x = CX - hw; x <= CX + hw; x++) {
      const u = (x - CX) / hw;
      let dens = 0.80 + (u > 0 ? u * 0.16 : -0.14);
      if (u > -0.60 && u < -0.34) dens = 0.24;
      if (y === 104 || y === 117) dens = 0.98;
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }
  commit(2, 2);

  // 7) Brushed steel lower base rim & grinder burr snout
  for (let y = 117; y <= 125; y++) {
    const hw = 26 - (y - 117) * 0.8;
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      setTmp(x, y, (y === 124 || y === 125) ? 2 : (y === 118 ? 1 : metalShade(x, y, hw)));
    }
  }
  commit(2, 2);
  // Bottom grinding exit chute ellipse
  for (let y = 123; y <= 129; y++) {
    for (let x = CX - 18; x <= CX + 18; x++) {
      const d = Math.hypot((x - CX) / 18, (y - 125) / 3.8);
      if (d <= 1.0) setTmp(x, y, (Math.abs(x - CX) % 4 === 0 && d < 0.7) ? 1 : 2);
    }
  }
  commit(2, 1);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  // Peppercorn dust / cracked grains falling cleanly below the mill exit!
  const drops = [
    [66, -12, 1.8, 0],
    [74, -4, 1.4, 8],
    [82, -10, 1.9, 16],
    [90, -2, 1.3, 24],
    [70, -7, 1.5, 32],
    [86, -14, 1.6, 40],
    [78, 0, 2.0, 4],
    [63, -5, 1.2, 20],
    [93, -8, 1.3, 36]
  ];

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Subtle press-pulse glint on the top dome button as it grinds
    const pulse = 0.5 + 0.5 * Math.sin((t / FRAMES) * Math.PI * 4);
    if (pulse > 0.65) {
      star(CX - 9, 18, 2 + Math.round((pulse - 0.65) * 9));
    }

    // Front lower collar indicator lamp glowing brightly with pulsing light halo!
    const LY = 111;
    const lampR = 2.6 + pulse * 1.4;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= lampR) plot(CX + dx, LY + dy, W);
        else if (d <= lampR + 1.5) plot(CX + dx, LY + dy, K);
      }
    }
    if (pulse > 0.4) {
      const ray = Math.round(3 + pulse * 4);
      for (let i = -ray; i <= ray; i++) {
        if (Math.abs(i) > 2) {
          plot(CX + i, LY, W);
          plot(CX, LY + i, W);
        }
      }
    }

    // Cracked black peppercorns cascading playfully down from bottom exit burr
    for (const [bx, dx, rad, lag] of drops) {
      const age = ((t - lag) % FRAMES + FRAMES) % FRAMES;
      const u = age / 24;
      if (u >= 1) continue;
      const x = bx + (bx - CX) * u * 0.45 + Math.sin(u * 6 + lag) * 1.5;
      const y = 127 + u * u * 19;
      if (y > 145) continue;
      const ir = Math.ceil(rad + 1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx2 = -ir; dx2 <= ir; dx2++) {
          const d = Math.hypot(dx2, dy);
          if (d <= rad - 0.5) plot(x + dx2, y + dy, dx2 < 0 && dy < 0 ? W : K);
          else if (d <= rad + 0.4) plot(x + dx2, y + dy, K);
        }
      }
    }

    // Soft ambient bottom shadow halo on ground plane under falling pepper
    for (let y = 139; y <= 143; y++) {
      for (let x = 58; x <= 98; x++) {
        const d = Math.hypot((x - CX) / 20, (y - 141) / 2.2);
        if (d < 1 && out[y * N + x] === 0 && bayer(x, y) < (1 - d) * 0.35) plot(x, y, K);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_pepper_grinder_mono;
},
function(){
const cranberry_rosemary_fizz_mono = (() => {
  // 赤い実とハーブのクランベリー炭酸　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x;
    if (y < t1) t1 = y;
    if (x > t2) t2 = x;
    if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  // Ground cast shadow under tall highball glass
  for (let y = 136; y <= 143; y++) {
    for (let x = 44; x <= 112; x++) {
      const d = Math.hypot((x - 76) / 34, (y - 139.5) / 3.5);
      if (d < 1 && bayer(x, y) < (1 - d) * 0.56) base[y * N + x] = 2;
    }
  }

  // 1) Fresh rosemary sprig rising diagonally out of top-right glass rim!
  const stemPts = [];
  for (let i = 0; i <= 32; i++) {
    const u = i / 32;
    stemPts.push([84 + u * 26, 52 - u * 35 + Math.sin(u * 2.5) * 2]);
  }
  for (let i = 0; i < stemPts.length; i++) {
    const [sx, sy] = stemPts[i];
    // Stem spine
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        setTmp(Math.round(sx + dx), Math.round(sy + dy), 2);
      }
    }
    // Delicate needle leaves fanning left and right along sprig with crisp lit spines!
    if (i >= 3 && i % 2 === 0) {
      for (const side of [-1, 1]) {
        const ang = -2.2 + side * (0.72 + (i % 4) * 0.08);
        const len = 10 + (1 - i / stemPts.length) * 5;
        for (let k = 0; k <= len; k++) {
          const lx = sx + Math.cos(ang) * k;
          const ly = sy + Math.sin(ang) * k;
          setTmp(Math.round(lx), Math.round(ly), k < len * 0.85 ? 1 : 2);
          if (k % 2 === 0) setTmp(Math.round(lx + 1), Math.round(ly - 1), side === -1 ? 1 : 2);
        }
      }
    }
  }
  commit(2, 2);

  // 2) Tall tapered clear highball glass silhouette (width slightly narrower at bottom)
  function glassHW(y) { return 30 - (y - 34) * 0.045; }
  const CX = 76;

  // Back glass inner rim ellipse
  for (let y = 30; y <= 46; y++) {
    for (let x = CX - 32; x <= CX + 32; x++) {
      const d = Math.hypot((x - CX) / 30, (y - 38) / 7.5);
      if (d <= 1.0 && d >= 0.86) setTmp(x, y, y < 38 ? 2 : 1);
      else if (d < 0.86) setTmp(x, y, bayer(x, y) < 0.08 ? 2 : 1);
    }
  }
  commit(2, 1);

  // Deep ruby cranberry liquid interior (y=50..124) with crisp dark hatching so ice & bubbles shine!
  for (let y = 50; y <= 125; y++) {
    const hw = glassHW(y) - 3.5;
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      const u = (x - CX) / hw;
      const v = (y - 50) / 75;
      let dens = 0.72 + v * 0.16 + Math.abs(u) * 0.14;
      // Woodcut cross-hatch shading inside deep ruby juice
      if ((x + y) % 5 === 0) dens += 0.12;
      if (y < 55) dens = 0.16; // frothy white fizz meniscus rim!
      else if (y < 58 && bayer(x, y) < 0.45) dens = 0.10;
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1);
    }
  }
  commit(2, 1);

  // Upper clear empty glass wall above liquid (y=38..52)
  for (let y = 38; y <= 51; y++) {
    const hw = glassHW(y) - 2.0;
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      const u = (x - CX) / hw;
      if (Math.abs(u) > 0.84) setTmp(x, y, 2);
      else if (u > -0.78 && u < -0.58) setTmp(x, y, 1);
      else if (base[y * N + x] === 0 && bayer(x, y) < 0.06) setTmp(x, y, 2);
    }
  }
  commit(0, 0);

  // 3) Crisp faceted floating translucent white ice cubes!
  function drawIce(pts, shadeShift) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (!inPoly(x, y, pts)) continue;
        const u = (x - minX) / Math.max(1, maxX - minX);
        const v = (y - minY) / Math.max(1, maxY - minY);
        let dens = 0.05 + u * 0.24 + v * 0.26 + shadeShift;
        if (u < 0.25 && v < 0.35) dens = 0.0; // icy crisp white top face
        setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.82) ? 2 : 1);
      }
    }
    commit(2, 2);
  }
  drawIce([[54, 52], [75, 49], [80, 69], [58, 72]], 0.0);
  drawIce([[72, 66], [94, 62], [99, 84], [76, 87]], 0.08);
  drawIce([[53, 86], [74, 83], [78, 105], [56, 107]], 0.14);
  drawIce([[74, 100], [96, 98], [97, 118], [76, 120]], 0.18);

  // 4) Plump glossy cranberries bobbing inside the ruby fizz!
  const berries = [
    [62, 62, 6.2],
    [88, 56, 6.0],
    [66, 81, 6.4],
    [91, 92, 6.2],
    [64, 112, 6.5],
    [85, 116, 5.8]
  ];
  for (const [bx, by, r] of berries) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        // Crisp white specular dot + dark juicy skin + bright rim so each berry pops over ice & fizz
        let col = 2;
        if (d < r * 0.9 && dx >= -r * 0.6 && dx <= -r * 0.15 && dy >= -r * 0.6 && dy <= -r * 0.15) col = 1;
        else if (d > r - 1.1) col = 2;
        else if (bayer(Math.round(bx + dx), Math.round(by + dy)) < 0.72 + dy / r * 0.22) col = 2;
        else col = 1;
        setTmp(Math.round(bx + dx), Math.round(by + dy), col);
      }
    }
    commit(2, 1);
  }

  // 5) Thick refracted crystal glass base & vertical side wall outlines
  for (let y = 123; y <= 139; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
      const u = (x - CX) / hw;
      if (y === 138 || y === 139 || Math.abs(u) > 0.91) {
        setTmp(x, y, 2);
      } else if (y > 125 && y < 134 && u > -0.78 && u < 0.65) {
        // Thick glass refraction prism band glowing crisp white
        const d = (y > 130 ? 0.35 : 0.06) + Math.abs(u) * 0.25;
        setTmp(x, y, bayer(x, y) < d ? 2 : 1);
      } else {
        setTmp(x, y, bayer(x, y) < 0.55 ? 2 : 1);
      }
    }
  }
  commit(2, 2);

  // Outer crisp glass wall strokes & vertical specular glass reflection ribbon!
  for (let y = 36; y <= 138; y++) {
    const hw = glassHW(y);
    const lX = Math.round(CX - hw), rX = Math.round(CX + hw);
    for (let k = 0; k < 3; k++) {
      base[y * N + lX + k] = k === 2 ? 1 : 2;
      base[y * N + rX - k] = k === 2 ? 1 : 2;
    }
    // Signature crisp highball reflection streak down left wall
    if (y > 41 && y < 126) {
      base[y * N + lX + 5] = 1;
      base[y * N + lX + 6] = 1;
      if (y % 3 !== 0) base[y * N + lX + 7] = 1;
      // Thin secondary reflection streak right side
      if (y > 46 && y < 122 && y % 2 === 0) base[y * N + rX - 6] = 1;
    }
  }

  // Front lip curve ellipse closing top of glass
  for (let x = CX - 31; x <= CX + 31; x++) {
    const u = (x - CX) / 30;
    if (Math.abs(u) > 1) continue;
    const yf = Math.round(38 + Math.sqrt(1 - u * u) * 7.5);
    base[yf * N + x] = 2;
    base[(yf + 1) * N + x] = 2;
    if (yf > 39) base[(yf - 1) * N + x] = 1;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  // Energetic white effervescent bubbles rising continuously from bottom through ruby fizz!
  const bubbles = [];
  for (let i = 0; i < 18; i++) {
    bubbles.push({
      x: 54 + (i * 19) % 44,
      lag: (i * 11) % FRAMES,
      spd: 1.0 + (i % 3) * 0.25,
      r: (i % 4 === 0) ? 2.5 : (i % 3 === 0 ? 1.8 : 1.1)
    });
  }

  function drawBubble(cx, cy, r) {
    if (cy < 49 || cy > 122) return;
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (r >= 2.2) {
          if (d <= r - 0.8) plot(cx + dx, cy + dy, W);
          else if (d <= r + 0.3) plot(cx + dx, cy + dy, K);
        } else {
          if (d <= r) plot(cx + dx, cy + dy, W);
          else if (d <= r + 0.9) plot(cx + dx, cy + dy, K);
        }
      }
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Energetic fizz streams shooting cleanly up to meniscus foam!
    for (const b of bubbles) {
      const age = ((t - b.lag) % FRAMES + FRAMES) % FRAMES;
      const u = (age * b.spd) / FRAMES;
      const y = 122 - ((u * 76) % 73);
      const x = b.x + Math.sin(u * Math.PI * 4 + b.lag) * 2.2;
      drawBubble(x, y, b.r);
    }

    // Subtle tiny jumping fizz droplet popping just above rim
    const pop = t % 16;
    if (pop < 9) {
      const py = 46 - pop * 1.4 + pop * pop * 0.14;
      plot(70 + pop * 0.6, py, K);
      plot(70 + pop * 0.6 + 1, py, W);
    }

    // Crisp sparkles on glass ice and rim meniscus
    const s1 = Math.sin((t / FRAMES) * Math.PI * 2);
    if (s1 > 0.35) star(56, 61, 2 + Math.round(4 * s1));
    const s2 = Math.sin((t / FRAMES) * Math.PI * 2 + 2.4);
    if (s2 > 0.35) star(95, 42, 2 + Math.round(3.5 * s2));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cranberry_rosemary_fizz_mono;
},
function(){
const blue_agapanthus_globe_mono = (() => {
  // 水色の小花が球状に咲くアガパンサス　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Precompute floret positions on a lush botanical spherical umbel (relative to globe center)
  // Ordered back-to-front so rear shaded florets sit naturally behind sunlit front star-trumpets!
  const florets = [];
  const RINGS = [
    [12, 29, 0.30], // outer starburst halo ring (facing radially outward!)
    [10, 20, 0.14], // mid ring
    [6, 11, 0.02],  // inner face florets
    [1, 0, 0.0]     // center front star
  ];
  for (let ri = 0; ri < RINGS.length; ri++) {
    const [cnt, dist, tilt] = RINGS[ri];
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + ri * 0.42;
      const fx = Math.cos(a) * dist;
      const fy = Math.sin(a) * dist * 0.94;
      const light = clamp(0.55 - (fx * 0.55 + fy * 0.65) / 48, 0.05, 1.0);
      florets.push({ fx, fy, a, dist, light, outer: ri === 0 });
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) out[yi * N + xi] = col;
  }

  // Ground shadow base
  function drawShadow() {
    for (let y = 136; y <= 143; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 34, (y - 139.5) / 3.5);
        if (d < 1 && bayer(x, y) < (1 - d) * 0.52) plot(x, y, K);
      }
    }
  }

  // Arching thick basal strap leaves sweeping symmetrically from crown (78, 134)
  function drawLeaf(x0, y0, cx, cy, x1, y1, wBase, shade) {
    const steps = 28;
    // Ink outline pass
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const hw = wBase * Math.sin(t * Math.PI * 0.85 + 0.15) * (1 - t * 0.68);
      const ir = Math.ceil(hw + 1.8);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= hw + 1.6) plot(px + dx, py + dy, K);
        }
      }
    }
    // Shaded veined blade interior
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const hw = wBase * Math.sin(t * Math.PI * 0.85 + 0.15) * (1 - t * 0.68);
      const ir = Math.ceil(hw);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= hw - 0.1) {
            const dens = shade + (dx > 0 ? 0.22 : -0.14) + (dy > 0 ? 0.14 : -0.06);
            plot(px + dx, py + dy, bayer(px + dx, py + dy) < clamp(dens, 0, 0.92) ? K : W);
          }
        }
      }
      // Crisp bright central leaf midrib vein
      if (i > 2 && i < steps - 4) plot(px - 0.6, py - 0.6, W);
    }
  }

  // Draw one crisp 6-petal lily-star agapanthus floret at (cx, cy)
  function drawFloret(cx, cy, ang, light, outer) {
    const pLen = outer ? 8.2 : 7.0;
    const pWid = outer ? 2.4 : 2.3;
    // Ink halo / back silhouette of 6 star petals
    for (let p = 0; p < 6; p++) {
      const pa = ang + (p / 6) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      for (let s = 0; s <= pLen; s += 0.8) {
        const w = pWid * Math.sin((s / pLen) * Math.PI) + 0.4;
        const px = cx + ca * s, py = cy + sa * s;
        const ir = Math.ceil(w + 1.2);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (Math.hypot(dx, dy) <= w + 1.0) plot(px + dx, py + dy, K);
          }
        }
      }
    }
    // Crisp white/pale-Bayer petal faces so flower globe reads luminous & botanical!
    for (let p = 0; p < 6; p++) {
      const pa = ang + (p / 6) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const dens = clamp(0.62 - light * 0.56 + (Math.sin(pa) > 0.3 ? 0.14 : -0.06), 0.0, 0.72);
      for (let s = 0.5; s <= pLen - 0.6; s += 0.75) {
        const w = pWid * Math.sin((s / pLen) * Math.PI) * 0.82;
        const px = cx + ca * s, py = cy + sa * s;
        const ir = Math.ceil(w);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (Math.hypot(dx, dy) <= w) {
              plot(px + dx, py + dy, bayer(px + dx, py + dy) < dens ? K : W);
            }
          }
        }
      }
    }
    // Deep ink throat dot + delicate bright white pollen dot center
    plot(cx, cy, K);
    plot(cx + 1, cy, K); plot(cx - 1, cy, K);
    plot(cx, cy + 1, K); plot(cx, cy - 1, K);
    plot(cx, cy, W);
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  // Pre-render the botanical spherical flower umbel (pedicels + backing + 29 star florets) once
  // into a compact sprite buffer so each animated frame simply blits it in <0.4ms!
  const GW = 86, GH = 86, GCX = 43, GCY = 43;
  const globeBuf = new Uint8Array(GW * GH);
  function gPlot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && yi >= 0 && xi < GW && yi < GH) globeBuf[yi * GW + xi] = col;
  }
  function gFloret(cx, cy, ang, light, outer) {
    const pLen = outer ? 8.2 : 7.0;
    const pWid = outer ? 2.4 : 2.3;
    for (let p = 0; p < 6; p++) {
      const pa = ang + (p / 6) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      for (let s = 0; s <= pLen; s += 0.8) {
        const w = pWid * Math.sin((s / pLen) * Math.PI) + 0.4;
        const px = cx + ca * s, py = cy + sa * s;
        const ir = Math.ceil(w + 1.2);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (Math.hypot(dx, dy) <= w + 1.0) gPlot(px + dx, py + dy, 2);
          }
        }
      }
    }
    for (let p = 0; p < 6; p++) {
      const pa = ang + (p / 6) * Math.PI * 2;
      const ca = Math.cos(pa), sa = Math.sin(pa);
      const dens = clamp(0.62 - light * 0.56 + (Math.sin(pa) > 0.3 ? 0.14 : -0.06), 0.0, 0.72);
      for (let s = 0.5; s <= pLen - 0.6; s += 0.75) {
        const w = pWid * Math.sin((s / pLen) * Math.PI) * 0.82;
        const px = cx + ca * s, py = cy + sa * s;
        const ir = Math.ceil(w);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (Math.hypot(dx, dy) <= w) {
              gPlot(px + dx, py + dy, bayer(Math.round(px + dx), Math.round(py + dy)) < dens ? 2 : 1);
            }
          }
        }
      }
    }
    gPlot(cx, cy, 2);
    gPlot(cx + 1, cy, 2); gPlot(cx - 1, cy, 2);
    gPlot(cx, cy + 1, 2); gPlot(cx, cy - 1, 2);
    gPlot(cx, cy, 1);
  }
  // Radiating firework pedicel stems behind the florets
  for (const f of florets) {
    if (f.dist < 6) continue;
    const fx = GCX + f.fx * 0.96, fy = GCY + f.fy * 0.96;
    for (let k = 0; k <= 14; k++) {
      const px = GCX + (fx - GCX) * k / 14;
      const py = GCY + (fy - GCY) * k / 14;
      gPlot(px, py, 2); gPlot(px + 1, py, 2);
    }
  }
  // Rich dark inner sphere backing behind florets for airy botanical depth
  for (let dy = -26; dy <= 26; dy++) {
    for (let dx = -26; dx <= 26; dx++) {
      if (dx * dx + dy * dy <= 625 && bayer(GCX + dx, GCY + dy) < 0.72 + dy / 50) {
        gPlot(GCX + dx, GCY + dy, 2);
      }
    }
  }
  for (const f of florets) gFloret(GCX + f.fx, GCY + f.fy, f.a, f.light, f.outer);

  // Precompute static shadow & rear basal leaves buffer
  const base = new Uint8Array(N * N);
  out.fill(0);
  drawShadow();
  drawLeaf(74, 134, 52, 108, 36, 128, 6.2, 0.56);
  drawLeaf(82, 134, 104, 108, 120, 128, 6.2, 0.64);
  drawLeaf(76, 135, 62, 102, 52, 136, 5.2, 0.34);
  drawLeaf(80, 135, 95, 101, 104, 136, 5.2, 0.44);
  for (let i = 0; i < N * N; i++) {
    if (out[i] === K) base[i] = 2;
    else if (out[i] === W) base[i] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const sway = Math.sin(ph) * 6.5;
    const bob = Math.abs(Math.sin(ph)) * 1.4;

    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Flexing sturdy upright flower stalk pivoting from base (78, 134)
    const gx = 78 + sway;
    const gy = 54 + bob;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = 78 + sway * (u * u);
      const sy = 134 + (gy - 134) * u;
      const hw = 4.6 - u * 0.9;
      const ir = Math.ceil(hw + 1.5);
      for (let dx = -ir; dx <= ir; dx++) {
        const px = Math.round(sx + dx), py = Math.round(sy);
        if (Math.abs(dx) > hw - 0.1) plot(px, py, K);
        else {
          const dens = 0.28 + (dx / hw) * 0.42;
          plot(px, py, bayer(px, py) < clamp(dens, 0, 0.88) ? K : W);
        }
      }
      if (i % 2 === 0) plot(sx - 1.5, sy, W);
    }

    // Small foreground central leaf blade swaying subtly
    drawLeaf(78, 135, 76 + sway * 0.1, 108, 69 + sway * 0.15, 118, 4.4, 0.22);

    // Fast blit of precomputed botanical flower globe!
    const ox = Math.round(gx) - GCX;
    const oy = Math.round(gy) - GCY;
    for (let y = 0; y < GH; y++) {
      const dstY = oy + y;
      if (dstY < 3 || dstY > N - 4) continue;
      const sRow = y * GW, dRow = dstY * N;
      for (let x = 0; x < GW; x++) {
        const v = globeBuf[sRow + x];
        if (!v) continue;
        const dstX = ox + x;
        if (dstX >= 3 && dstX <= N - 4) out[dRow + dstX] = v === 2 ? K : W;
      }
    }

    // Subtle summer breeze glint & drifting pollen sparkle
    const sp = Math.sin(ph - 0.5);
    if (sp > 0.35) star(gx - 22, gy - 20, 2 + Math.round(4 * sp));
    const px = 38 + ((t * 1.9) % 82);
    const py = 30 + Math.sin(ph * 2 + px * 0.08) * 14;
    if (t % 24 < 18 && py > 12) { plot(px, py, K); plot(px + 1, py, W); }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_agapanthus_globe_mono;
},
function(){
const focus_zen_halo_ui_mono = (() => {
  // 集中モードを示す静かな同心円UI　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const CX = 78, CY = 78;
  const R_MAX = 63; // diameter 126px -> 80.8% occupancy!

  // Precompute rich woodcut engraved radial disc (deep teal ink tone via ordered Bayer + guilloché)
  const base = new Uint8Array(N * N);
  const radMap = new Float32Array(N * N);
  const angMap = new Float32Array(N * N);

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = x - CX, dy = y - CY;
      const r = Math.hypot(dx, dy);
      const idx = y * N + x;
      radMap[idx] = r;
      angMap[idx] = Math.atan2(dy, dx);
      if (r > R_MAX) continue;

      if (r > R_MAX - 2.6) {
        base[idx] = 2; // bold black outer bezel ring
      } else if (r > R_MAX - 5.2) {
        // Crisp bright top-left specular inner rim bevel
        const light = (-dx * 0.6 - dy * 0.7) / r;
        base[idx] = light > -0.15 ? 1 : (bayer(x, y) < 0.45 ? 2 : 1);
      } else {
        // Serene stepped concentric deep-ink zen disc texture (NO text!)
        const norm = r / R_MAX;
        const ripple = Math.sin(r * 0.44) * 0.12;
        const rays = Math.abs(Math.sin(angMap[idx] * 24)) > 0.92 && r > 28 && r < 57 ? 0.08 : 0.0;
        let dens = 0.76 + (norm * 0.14) - ripple + rays;
        // Subtle directional ambient sheen curving around the disc
        const topLight = (-dx * 0.45 - dy * 0.55) / Math.max(1, r);
        dens -= topLight * 0.12;
        base[idx] = bayer(x, y) < clamp(dens, 0.25, 0.94) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    // Calm rhythmic breathing motion for the two crisp white concentric rings
    const breathe1 = Math.sin(ph) * 4.5;
    const breathe2 = Math.sin(ph - 1.1) * 3.8;
    const corePulse = Math.sin(ph) * 1.6;

    const ringOuterR = 49 + breathe1;
    const ringInnerR = 32 + breathe2;
    const coreR = 16.5 + corePulse;

    for (let y = 0; y < N; y++) {
      const row = y * N;
      const dy = y - CY;
      for (let x = 0; x < N; x++) {
        const idx = row + x;
        const bv = base[idx];
        if (bv === 0) { out[idx] = 0; continue; }

        const r = radMap[idx];
        const dx = x - CX;

        // Luminous sculpted central orb core with glossy spherical highlight
        if (r <= coreR + 2.5) {
          if (r > coreR + 0.5) {
            out[idx] = K;
          } else if (r > coreR - 1.4) {
            out[idx] = W; // crisp luminous halo trim around core orb
          } else {
            const u = dx / Math.max(1, coreR), v = dy / Math.max(1, coreR);
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const lit = clamp(-0.45 * u - 0.55 * v + 0.65 * z, 0, 1);
            // Glossy bright upper-left highlight arc
            if (Math.hypot(u + 0.34, v + 0.36) < 0.30) {
              out[idx] = W;
            } else {
              const dens = 0.68 - lit * 0.68;
              out[idx] = bayer(x, y) < dens ? K : W;
            }
          }
          continue;
        }

        // Two serene crisp white breathing concentric halo rings
        const dRing1 = Math.abs(r - ringOuterR);
        const dRing2 = Math.abs(r - ringInnerR);
        if (dRing1 < 1.9 || dRing2 < 2.2) {
          out[idx] = W;
        } else if (dRing1 < 3.4 || dRing2 < 3.6) {
          out[idx] = K; // clean ink trough so white rings read razor sharp!
        } else {
          out[idx] = bv === 2 ? K : W;
        }
      }
    }

    // Subtle delicate 4-point breathing shimmer tick marks orbiting outer halo ring
    const tickR = ringOuterR + 5.5;
    if (tickR < R_MAX - 6) {
      for (let k = 0; k < 4; k++) {
        const a = ph * 0.5 + k * (Math.PI / 2);
        const tx = Math.round(CX + Math.cos(a) * tickR);
        const ty = Math.round(CY + Math.sin(a) * tickR);
        out[ty * N + tx] = W;
        out[ty * N + tx + 1] = W;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return focus_zen_halo_ui_mono;
},
function(){
const autumn_vineyard_arch_mono = (() => {
  // 黄金のぶどう棚が続く秋の道　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Vignette rounded-rectangle frame: x,y in [14..142] (128px square = 82.1% occupancy, 14px transparent margin!)
  const F0 = 14, F1 = 142, RAD = 16;
  function frameSDF(x, y) {
    const cx = clamp(x, F0 + RAD, F1 - RAD);
    const cy = clamp(y, F0 + RAD, F1 - RAD);
    return Math.hypot(x - cx, y - cy) - RAD;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);

  // Scalloped leaf cluster generator for lush framing archway foliage!
  const leaves = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 1.15 - 0.08 * Math.PI; // upper arch band
    const dist = 34 + hash2(i, 7) * 26;
    const lx = 78 - Math.cos(a) * dist * 1.18;
    const ly = 72 - Math.sin(a) * dist * 0.98;
    if (lx < F0 + 2 || lx > F1 - 2 || ly < F0 + 2 || ly > 106) continue;
    leaves.push({
      x: lx, y: ly,
      r: 7.5 + hash2(i, 13) * 5.0,
      tone: hash2(i, 29), // light golden / mid amber / deep crimson autumn leaf tones!
      ang: hash2(i, 37) * Math.PI * 2
    });
  }
  // Extra corner & side vine drapes filling upper arch richly as a continuous bower!
  for (const [cx, cy] of [
    [24, 26], [38, 22], [54, 21], [66, 28], [78, 20], [90, 28], [102, 21], [118, 22], [132, 26],
    [78, 34], [62, 36], [94, 36], [48, 32], [108, 32],
    [22, 46], [134, 46], [21, 66], [135, 66], [24, 86], [132, 86], [25, 102], [131, 102]
  ]) {
    leaves.push({ x: cx, y: cy, r: 9.8 + hash2(cx, cy) * 3.8, tone: hash2(cy, cx), ang: hash2(cx + 3, cy) * 3.14 });
  }

  // Hanging plump grape clusters suspended inside both sides of the arbor arch!
  const grapeClusters = [
    { cx: 52, cy: 52, rows: [3, 4, 3, 2, 1] },
    { cx: 104, cy: 51, rows: [3, 4, 3, 2, 1] },
    { cx: 34, cy: 74, rows: [3, 3, 2, 1] },
    { cx: 122, cy: 75, rows: [3, 3, 2, 1] }
  ];

  // Build base background scene inside the rounded-rect vignette
  for (let y = F0; y <= F1; y++) {
    for (let x = F0; x <= F1; x++) {
      const sd = frameSDF(x, y);
      if (sd > 0) continue;
      const idx = y * N + x;

      // Sky & glowing autumn horizon vanishing straight through the arch opening!
      if (y < 82) {
        // Radiant low golden sun glowing behind distant rolling vineyard hills
        const sunD = Math.hypot(x - 78, y - 76);
        const ray = Math.sin(Math.atan2(y - 76, x - 78) * 14);
        let dens = 0.0;
        if (sunD < 20) dens = 0.0;
        else if (y < 60) dens = ray > 0.65 ? 0.14 : 0.03;
        else dens = 0.06;
        // Distant gently rolling vineyard ridge silhouettes
        const hillY = 76 - Math.sin((x - 14) * 0.06) * 6 - Math.cos(x * 0.11) * 3;
        if (y >= hillY) {
          dens = 0.24 + (y - hillY) * 0.02;
          if (Math.sin((x - 78) * 0.35) > 0.5 && y > hillY + 2) dens += 0.20;
        }
        base[idx] = bayer(x, y) < dens ? 2 : 1;
      } else {
        // Winding sunlit dirt path converging straight toward horizon (78, 82)
        const v = (y - 82) / 60; // 0 horizon -> 1 foreground
        const pathCX = 78 + Math.sin(v * 2.8) * 6 * v;
        const pathHW = 5 + v * 28;
        const dx = Math.abs(x - pathCX);
        if (dx < pathHW) {
          // Perspective flagstone/wheel-rut texture lines on sunlit bright path!
          const rut = Math.abs(dx - pathHW * 0.45) < 2.2 + v * 2.0 ? 0.18 : 0.0;
          const pebble = hash2(x >> 1, y >> 1) > 0.87 ? 0.28 : 0.0;
          let dens = 0.06 + rut + (dx / pathHW) * 0.18 + pebble * (0.4 + v * 0.6);
          if (dx > pathHW - 2.5) dens = 0.85; // crisp edge tufts framing path
          base[idx] = bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1;
        } else {
          // Lush terraced vineyard grass embankments & autumn soil rows flanking path!
          const side = x < pathCX ? -1 : 1;
          const rowLine = Math.abs(Math.sin((dx - pathHW) * 0.28 + v * 4.5)) > 0.85;
          let dens = 0.46 + (dx - pathHW) * 0.008 + v * 0.18;
          if (rowLine) dens += 0.24;
          if (((x + y * side) % 6 === 0) && v > 0.2) dens += 0.12;
          base[idx] = bayer(x, y) < clamp(dens, 0.25, 0.94) ? 2 : 1;
        }
      }

      // Vertical wooden gnarled arbor fence posts flanking the archway!
      for (const [px, pw] of [[37, 6], [119, 6]]) {
        if (Math.abs(x - px) <= pw && y >= 62 && y <= 134) {
          const u = (x - px) / pw;
          let dens = 0.64 + u * 0.28;
          if (u < -0.45) dens = 0.14; // bright vertical wood rim
          if ((y % 9 === 0) || Math.abs(u) > 0.82) dens = 0.96;
          base[idx] = bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1;
        }
      }
      // Curved rustic stone edge tufts framing path recession gently (no harsh sticks)
      const pathV = (y - 82) / 60;
      if (y > 88 && pathV > 0.1 && Math.abs(Math.abs(x - 78) - (10 + pathV * 28)) < 2.2) {
        if ((x + y) % 5 === 0) base[idx] = 2;
      }
    }
  }

  // Draw dense scalloped autumn foliage framing the rounded-rect arch
  for (const lf of leaves) {
    const ir = Math.ceil(lf.r + 1.5);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const px = Math.round(lf.x + dx), py = Math.round(lf.y + dy);
        if (px < F0 || px > F1 || py < F0 || py > F1 || frameSDF(px, py) > 0) continue;
        // Classic 5-lobed grapevine leaf scallop shape!
        const a = Math.atan2(dy, dx) + lf.ang;
        const lobe = 1.0 + Math.sin(a * 5) * 0.18;
        const d = Math.hypot(dx, dy) / lobe;
        if (d > lf.r + 1.2) continue;
        const idx = py * N + px;
        if (d > lf.r - 0.1) {
          base[idx] = 2;
        } else {
          // Vary golden white, hatched amber mid, and deep crimson ink leaves!
          let dens = lf.tone > 0.66 ? 0.14 : lf.tone > 0.32 ? 0.44 : 0.74;
          if (dx > 0 && dy > 0) dens += 0.14;
          // Crisp tiny leaf vein crosshair
          if (Math.abs(dx * Math.cos(lf.ang) + dy * Math.sin(lf.ang)) < 0.6 && d < lf.r * 0.7) {
            dens = lf.tone > 0.5 ? 0.90 : 0.08;
          }
          base[idx] = bayer(px, py) < clamp(dens, 0, 0.96) ? 2 : 1;
        }
      }
    }
  }

  // Draw plump hanging purple-ink grape bunches hanging over the bright sunlit sky arch!
  for (const gc of grapeClusters) {
    for (let r = 0; r < gc.rows.length; r++) {
      const cnt = gc.rows[r];
      const gy = gc.cy + r * 5.2;
      for (let c = 0; c < cnt; c++) {
        const gx = gc.cx + (c - (cnt - 1) / 2) * 5.5;
        const rad = 3.6;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            const px = Math.round(gx + dx), py = Math.round(gy + dy);
            if (px < F0 || px > F1 || py < F0 || py > F1) continue;
            if (d <= rad - 0.6) {
              // Glossy dark grape berry with crisp snowy highlight dot!
              if (dx >= -2 && dx <= -1 && dy >= -2 && dy <= -1) base[py * N + px] = 1;
              else base[py * N + px] = bayer(px, py) < (0.82 + dy * 0.05) ? 2 : 1;
            } else if (d <= rad + 0.7) {
              base[py * N + px] = 2;
            }
          }
        }
      }
    }
  }

  // Subtle fallen autumn leaf stipples resting on the foreground path
  const fallen = [[63, 118], [86, 112], [72, 128], [94, 130], [56, 133]];
  for (const [fx, fy] of fallen) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        base[(fy + dy) * N + (fx + dx)] = (Math.abs(dx) === 2 || Math.abs(dy) === 1) ? 2 : 1;
      }
    }
  }

  // Crisp woodcut double border around the rounded-rectangle vignette (3px black outer + 1px white mat!)
  for (let y = F0; y <= F1; y++) {
    for (let x = F0; x <= F1; x++) {
      const sd = frameSDF(x, y);
      if (sd > 0) continue;
      if (sd > -3.0) base[y * N + x] = 2;
      else if (sd > -4.2) base[y * N + x] = 1;
      else if (sd > -5.2) base[y * N + x] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < F0 + 3 || yi < F0 + 3 || xi > F1 - 3 || yi > F1 - 3) return;
    if (frameSDF(xi, yi) < -4.5) out[yi * N + xi] = col;
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Dappled shimmering autumn sunbeam sparkles floating gently through vine arch!
    const motes = [
      [78 + Math.sin(ph) * 6, 68 + Math.cos(ph) * 3, 0],
      [63 + Math.cos(ph) * 5, 92 + Math.sin(ph * 2) * 3, 12],
      [94 + Math.sin(ph) * 5, 102 + Math.cos(ph) * 4, 24],
      [73 + Math.cos(ph * 2) * 4, 118, 36]
    ];
    for (const [mx, my, lag] of motes) {
      const w = 0.5 + 0.5 * Math.sin(((t - lag) / FRAMES) * Math.PI * 4);
      if (w > 0.45) star(mx, my, 2 + Math.round((w - 0.45) * 6));
    }

    // Two tiny autumn leaves drifting lazily downward inside the arch opening!
    for (let k = 0; k < 2; k++) {
      const u = ((t / FRAMES) + k * 0.5) % 1;
      const lx = 70 + k * 17 + Math.sin(u * Math.PI * 4 + k) * 9;
      const ly = 58 + u * 66;
      plot(lx - 1, ly, K); plot(lx + 1, ly, K); plot(lx, ly - 1, K); plot(lx, ly + 1, K);
      plot(lx, ly, W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_vineyard_arch_mono;
},
function(){
const leather_stitching_pony_mono = (() => {
  // 革を挟んで縫う木製レーシングポニー　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x; if (y < t1) t1 = y;
    if (x > t2) t2 = x; if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }
  function fillPoly(pts, shadeFn, thick) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        if (inPoly(x, y, pts)) setTmp(x, y, shadeFn(x, y));
      }
    }
    commit(2, thick);
  }

  // Wood grain shading helper
  function woodShade(x, y, baseD, isVert) {
    const wave = isVert
      ? Math.sin(x * 0.48 + Math.sin(y * 0.08) * 1.4)
      : Math.sin(y * 0.55 + Math.sin(x * 0.07) * 1.6);
    let d = baseD + (wave > 0.72 ? 0.24 : wave < -0.5 ? -0.10 : 0.0);
    return bayer(x, y) < clamp(d, 0.0, 0.96) ? 2 : 1;
  }

  // Ground cast shadow under wooden bench base
  for (let y = 136; y <= 143; y++) {
    for (let x = 20; x <= 136; x++) {
      const d = Math.hypot((x - 78) / 58, (y - 139.5) / 3.8);
      if (d < 1 && bayer(x, y) < (1 - d) * 0.58) base[y * N + x] = 2;
    }
  }

  // 1) Heavy beveled horizontal wooden base bench plank
  const baseTop = [[24, 120], [130, 120], [136, 127], [18, 127]];
  const baseFront = [[18, 127], [136, 127], [136, 138], [18, 138]];
  fillPoly(baseTop, (x, y) => woodShade(x, y, 0.14 + (y - 120) * 0.02, false), 2);
  fillPoly(baseFront, (x, y) => {
    if (y === 128) return 1; // crisp sunlit bevel ridge
    if (y >= 136) return 2;
    return woodShade(x, y, 0.52 + (x > 90 ? 0.16 : 0), false);
  }, 2);
  // Subtle brass wood screw caps on bench corners
  for (const sx of [27, 127]) {
    base[123 * N + sx] = 2; base[123 * N + sx + 1] = 2;
    base[124 * N + sx] = 1; base[124 * N + sx + 1] = 2;
  }

  // 2) Two thick angled wooden upright clamping jaws pinching inward toward top!
  // Left jaw (slightly brighter front-left plane)
  const jawL = [[50, 124], [61, 44], [76, 44], [73, 124]];
  const jawLside = [[73, 124], [76, 44], [79, 46], [76, 124]];
  fillPoly(jawL, (x, y) => woodShade(x, y, 0.28 + (x - 50) * 0.008, true), 2);
  fillPoly(jawLside, (x, y) => woodShade(x, y, 0.72, true), 1);

  // Right jaw (richly shaded slightly darker right plane)
  const jawR = [[83, 124], [80, 44], [95, 44], [105, 124]];
  const jawRside = [[95, 44], [105, 124], [109, 121], [99, 47]];
  fillPoly(jawR, (x, y) => woodShade(x, y, 0.44 + (x - 80) * 0.008, true), 2);
  fillPoly(jawRside, (x, y) => woodShade(x, y, 0.74, true), 1);

  // Shadow wedge tucked between lower jaw gap!
  fillPoly([[73, 123], [77, 84], [82, 123]], (x, y) => bayer(x, y) < 0.85 ? 2 : 1, 1);

  // 3) Clamped dark leather workpiece standing prominently at the top of the jaws!
  const leather = [[63, 22], [93, 22], [92, 46], [64, 46]];
  fillPoly(leather, (x, y) => {
    let dens = 0.68 + (x - 63) * 0.007;
    if ((x + y) % 5 === 0) dens += 0.14; // fine leather cross-grain
    if (y === 23) return 1; // crisp cut leather top highlight
    if (x >= 65 && x <= 68 && y > 24 && y < 44) dens = 0.25;
    // Crisp white dashed saddle-stitch holes marching across seam!
    if (y >= 29 && y <= 31 && ((x - 66) % 5 === 0) && x > 64 && x < 91) return 1;
    return bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1;
  }, 2);
  // Leather jaw bevel pinch shadow
  for (let x = 62; x <= 94; x++) { base[44 * N + x] = 2; base[45 * N + x] = 2; }

  // 4) Horizontal steel threaded tightening bolt spanning BOTH jaws!
  for (let y = 78; y <= 88; y++) {
    for (let x = 44; x <= 114; x++) {
      const u = (y - 78) / 10;
      const thread = ((x + Math.round(u * 2)) % 4 === 0);
      if (y === 78 || y === 88) setTmp(x, y, 2);
      else if (thread) setTmp(x, y, y < 81 ? 1 : 2);
      else setTmp(x, y, u < 0.35 ? 1 : (bayer(x, y) < 0.45 + u * 0.4 ? 2 : 1));
    }
  }
  commit(2, 2);

  // Left bolt round washer & hex head cap
  for (let y = 73; y <= 93; y++) {
    for (let x = 36; x <= 44; x++) {
      const u = (y - 83) / 10;
      setTmp(x, y, Math.abs(u) > 0.86 || x === 36 || x === 44 ? 2 : (u < -0.25 ? 1 : (bayer(x, y) < 0.48 ? 2 : 1)));
    }
  }
  commit(2, 2);

  // Right chunky sculpted red-ink tightening wing knob (dark stippled ribbed handle!)
  for (let y = 69; y <= 97; y++) {
    for (let x = 110; x <= 128; x++) {
      const d = Math.hypot((x - 117) / 10.5, (y - 83) / 13.5);
      if (d > 1.0) continue;
      // Scalloped ergonomic grip lobe silhouette
      const ang = Math.atan2(y - 83, x - 117);
      const lobe = 0.86 + Math.sin(ang * 4) * 0.14;
      if (d > lobe) continue;
      const light = (- (x - 117) * 0.4 - (y - 83) * 0.6) / 13;
      let dens = 0.62 - light * 0.48;
      if (d < 0.45 && x < 116 && y < 81) dens = 0.0; // crisp specular highlight
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1);
    }
  }
  commit(2, 2);
  // Central brass knob nut cap
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 2.2) base[(83 + dy) * N + (119 + dx)] = (dx < 0 && dy < 0) ? 1 : 2;
      else if (d <= 3.2) base[(83 + dy) * N + (119 + dx)] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  function drawNeedle(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    // Black ink halo outline so gleaming silver needle pops unmistakably
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) plot(x + dx, y + dy, K);
        }
      }
    }
    // Crisp razor white needle shaft
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      plot(x, y, W);
      if (i < n * 0.65) plot(x, y - 1, W);
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Smooth stitching cycle: silver needle pulls diagonally out up-right & retreats into leather!
    const pull = 0.5 - 0.5 * Math.cos(ph); // 0 tucked -> 1 pulled out
    const nx0 = 76 + pull * 10;
    const ny0 = 31 - pull * 4;
    const nx1 = nx0 + 25;
    const ny1 = ny0 - 11;

    // Fine trailing white waxed linen thread curving from leather seam to needle eye
    const eyeX = nx0, eyeY = ny0;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const tx = 89 + (eyeX - 89) * u;
      const ty = 30 + (eyeY - 30) * u - Math.sin(u * Math.PI) * (3 + pull * 5);
      plot(tx, ty + 1, K);
      plot(tx, ty, W);
    }

    drawNeedle(nx0, ny0, nx1, ny1);

    // Crisp gleam twinkle at the tip of the needle when it emerges!
    if (pull > 0.35) {
      star(nx1, ny1, 2 + Math.round((pull - 0.35) * 9));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_stitching_pony_mono;
},
function(){
const wooden_spice_mill_duo_mono = (() => {
  // 丸頭の白木と茶木の塩胡椒挽き　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Graceful classic lathe-turned hourglass spice mill profile (y in 47..136)
  function bodyHalfWidth(y) {
    const u = (y - 47) / 89; // 0 neck seam -> 1 base bottom
    if (u < 0.08) return 15.5 + u * 20;
    if (u < 0.24) return 17.1 - Math.sin((u - 0.08) / 0.16 * Math.PI) * 3.8; // pinched upper collar
    if (u < 0.50) return 16.5 - Math.sin((u - 0.24) / 0.26 * Math.PI) * 5.2; // sculpted waist!
    if (u < 0.88) return 14.5 + Math.pow((u - 0.50) / 0.38, 0.85) * 9.5; // swelling skirt
    if (u < 0.96) return 24.0 + Math.sin((u - 0.88) / 0.08 * Math.PI) * 1.4; // bottom flared molding bead
    return 23.0;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x; if (y < t1) t1 = y;
    if (x > t2) t2 = x; if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  // Draw static turned body of one mill: pale beech (left) vs deep dark walnut (right)!
  function drawMillBody(cx, isWalnut) {
    // Grounded elliptical cast shadow
    for (let y = 134; y <= 142; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const d = Math.hypot((x - cx) / 25, (y - 138) / 4.2);
        if (d < 1 && bayer(x, y) < (1 - d) * 0.56) base[y * N + x] = 2;
      }
    }

    for (let y = 48; y <= 136; y++) {
      const hw = bodyHalfWidth(y);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw); // -1 left .. +1 right
        // Curving lathe woodgrain lines flowing smoothly along vertical hourglass form!
        const grain = Math.sin((u * 5.2 + Math.sin(y * 0.085) * 0.7) * Math.PI);
        const seam = (y === 48 || y === 49 || y === 58 || y === 126 || y === 135);
        if (seam) {
          setTmp(x, y, y === 127 ? 1 : 2);
          continue;
        }
        if (isWalnut) {
          // Deep dark walnut: rich ink woodcut tone with crisp glowing white vertical specular ribbon!
          let dens = 0.68 + u * 0.28;
          if (u > -0.68 && u < -0.34) dens = 0.08; // crisp glossy turned wood highlight!
          else if (u > -0.34 && u < -0.18) dens = 0.42;
          if (grain > 0.75 && u > -0.3) dens += 0.22;
          else if (grain < -0.82 && u > -0.2 && u < 0.5) dens -= 0.24; // warm pale walnut grain streak
          setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1);
        } else {
          // Bright pale birch/beech: airy snowy white with delicate right-side Bayer shade & fine pale grain!
          let dens = 0.04 + Math.max(0, u + 0.1) * 0.34;
          if (u > 0.56) dens += 0.26; // soft crisp woodcut shadow edge
          if (u < -0.35) dens = 0.0;
          if (grain > 0.84 && u > -0.3) dens += 0.22;
          setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.88) ? 2 : 1);
        }
      }
    }
    commit(2, 2);
  }

  // Left pale salt mill (cx=49) & Right dark walnut pepper mill (cx=107)
  drawMillBody(49, false);
  drawMillBody(107, true);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  // Animated rounded rotating wooden top cap & metallic finial knob!
  function drawRotatingHead(cx, isWalnut, ph) {
    const CY = 35;
    const RX = 17.5, RY = 14.5;
    // Ink outline pass
    for (let dy = -17; dy <= 15; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx / RX, dy / RY);
        if (d <= 1.15) plot(cx + dx, CY + dy, K);
      }
    }
    // Rotating sphere grain texture sliding smoothly across domed cap!
    for (let dy = -14; dy <= 13; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const u = dx / RX, v = dy / RY;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        // Spherical longitude angle twisted continuously by animation phase!
        const lon = Math.atan2(u, z) + ph;
        const ringGrain = Math.sin(lon * 4.5 + v * 1.4);
        const lit = clamp(-0.48 * u - 0.52 * v + 0.65 * z, 0, 1);

        if (isWalnut) {
          let dens = 0.86 - lit * 0.58;
          if (Math.hypot(u + 0.38, v + 0.38) < 0.30) dens = 0.0; // crisp polished specular sheen!
          if (ringGrain > 0.72) dens += 0.24;
          else if (ringGrain < -0.78 && lit > 0.35) dens -= 0.22;
          plot(cx + dx, CY + dy, bayer(cx + dx, CY + dy) < clamp(dens, 0, 0.96) ? K : W);
        } else {
          let dens = 0.38 - lit * 0.42;
          if (Math.hypot(u + 0.34, v + 0.34) < 0.35) dens = 0.0;
          if (ringGrain > 0.78 && u > -0.25) dens += 0.26;
          plot(cx + dx, CY + dy, bayer(cx + dx, CY + dy) < clamp(dens, 0, 0.88) ? K : W);
        }
      }
    }
    // Rotating vertical fluted notch mark around bottom rim seam
    const notchX = cx + Math.sin(ph) * 14;
    if (Math.cos(ph) > -0.1) {
      plot(notchX, 45, isWalnut ? W : K);
      plot(notchX, 46, isWalnut ? W : K);
    }

    // Little polished brass finial screw knob sitting on crown apex!
    for (let dy = -6; dy <= 1; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.2, (dy + 2.5) / 3.6);
        if (d <= 1.0) {
          plot(cx + dx, 19 + dy, dx < 0 && dy < -2 ? W : (bayer(cx + dx, 19 + dy) < 0.58 ? K : W));
        } else if (d <= 1.45) {
          plot(cx + dx, 19 + dy, K);
        }
      }
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Both rounded heads gently twist & spin continuously (opposite twist feel!)
    drawRotatingHead(49, false, ph);
    drawRotatingHead(107, true, -ph);

    // Crisp glossy woodgrain & finial sparkles!
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.35) star(41, 27, 2 + Math.round(4 * s1));
    const s2 = Math.sin(ph * 2 + 2.5);
    if (s2 > 0.35) star(98, 28, 2 + Math.round(4 * s2));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spice_mill_duo_mono;
},
function(){
const rotary_dial_encoder_mono = (() => {
  // 大きな銀ノブの映像編集ダイヤル　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);

  // Heavy rounded-bevel matte-black video shuttle console housing (3/4 view)
  function consoleSDF(x, y, cyShift, rxScale, ryScale) {
    const cx = 78, cy = 80 + cyShift;
    const hw = 44 * rxScale, hh = 34 * ryScale;
    const qx = clamp(x, cx - hw, cx + hw);
    const qy = clamp(y, cy - hh, cy + hh);
    return Math.hypot(x - qx, y - qy) - 18;
  }

  // Ground drop shadow
  for (let y = 132; y <= 143; y++) {
    for (let x = 22; x <= 134; x++) {
      const d = Math.hypot((x - 78) / 56, (y - 137) / 5.5);
      if (d < 1 && bayer(x, y) < (1 - d) * 0.62) base[y * N + x] = 2;
    }
  }

  // Thick matte-black bottom skirt rim (y shifted down 11px for chunky 3D console slab!)
  for (let y = 26; y <= 141; y++) {
    for (let x = 14; x <= 142; x++) {
      const sd = consoleSDF(x, y, 10, 1.0, 1.0);
      if (sd > 0) continue;
      if (sd > -2.5) base[y * N + x] = 2;
      else {
        const u = (x - 78) / 62;
        let dens = 0.88 + (u > 0 ? u * 0.1 : -0.14);
        if (x < 34 && y > 96) dens = 0.62;
        if (y % 4 === 0 && y > 110) dens += 0.08;
        base[y * N + x] = bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1;
      }
    }
  }

  // Console top matte-black brushed deck face with crisp white chamfer rim!
  for (let y = 22; y <= 128; y++) {
    for (let x = 14; x <= 142; x++) {
      const sd = consoleSDF(x, y, -2, 1.0, 1.0);
      if (sd > 0) continue;
      if (sd > -2.6) {
        base[y * N + x] = 2; // bold black outer lip
      } else if (sd > -5.2) {
        // Crisp bright white top-left chamfer rim highlight!
        const lit = (-(x - 78) * 0.55 - (y - 78) * 0.65) / 65;
        base[y * N + x] = lit > -0.1 ? 1 : (bayer(x, y) < 0.52 ? 2 : 1);
      } else {
        // Dark matte anodized deck surface with subtle stippling & molded seam
        const u = (x - 78) / 60, v = (y - 76) / 50;
        let dens = 0.78 + u * 0.12 + v * 0.08;
        if (Math.hypot(x - 78, y - 66) < 42) dens = 0.94; // dial recessed well shadow!
        // Recessed mode contour groove along lower front face
        if (y >= 114 && y <= 116 && Math.abs(x - 78) < 28) dens = 0.98;
        else if (y === 117 && Math.abs(x - 78) < 24) dens = 0.35;
        base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.98) ? 2 : 1;
      }
    }
  }

  // Four corner recessed hex machine screws on console deck
  for (const [sx, sy] of [[38, 40], [118, 40], [38, 114], [118, 114]]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < 1.3) base[(sy + dy) * N + (sx + dx)] = 1;
        else if (d < 3.0) base[(sy + dy) * N + (sx + dx)] = 2;
      }
    }
  }

  // Five square LED indicator pip positions curving smoothly along left side of dial
  const leds = [
    [35, 96],
    [29, 83],
    [28, 69],
    [31, 55],
    [39, 43]
  ];

  // Dial center & radii (huge prominent machined brushed-silver jog wheel!)
  const DX = 78, DY = 63;
  const KR = 37;

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  function drawKnob(ang) {
    // Vertical knurled fluted cylindrical lower skirt of jog wheel (extending down 18px)
    for (let y = DY; y <= DY + 36; y++) {
      const skirtBot = DY + 19 + Math.sqrt(Math.max(0, 1 - Math.pow(0, 2))) * 0;
      for (let x = DX - KR - 2; x <= DX + KR + 2; x++) {
        const dx = x - DX;
        if (Math.abs(dx) > KR + 1.5) continue;
        const rel = dx / KR;
        const botY = DY + 17 + Math.sqrt(Math.max(0, 1 - rel * rel)) * (KR * 0.72);
        const topY = DY + Math.sqrt(Math.max(0, 1 - rel * rel)) * (KR * 0.72);
        if (y < topY - 1 || y > botY + 1.8) continue;

        if (y > botY - 0.5 || Math.abs(dx) > KR - 1.5) {
          plot(x, y, K);
          continue;
        }
        // Rotating machined vertical knurling ridges!
        const lon = Math.asin(clamp(rel, -1, 1)) + ang;
        const flute = Math.sin(lon * 22);
        let dens = 0.28 + (rel > 0 ? rel * 0.52 : Math.abs(rel) * 0.14);
        if (rel > -0.62 && rel < -0.22) dens = 0.0; // crisp vertical mirror steel highlight!
        if (flute > 0.38) dens += 0.34;
        else if (flute < -0.55) dens -= 0.18;
        if (y > botY - 3) dens = 0.94;
        plot(x, y, bayer(x, y) < clamp(dens, 0, 1) ? K : W);
      }
    }

    // Flat top machined brushed-aluminum wheel face (elliptical 3/4 view!)
    const RY = KR * 0.72;
    // Outer rotating index finger dimple coordinates!
    const dimpX = DX + Math.sin(ang) * 20;
    const dimpY = DY - Math.cos(ang) * 14.5;

    for (let dy = -Math.ceil(RY + 3); dy <= Math.ceil(RY + 3); dy++) {
      for (let dx = -KR - 3; dx <= KR + 3; dx++) {
        const u = dx / KR, v = dy / RY;
        const r = Math.hypot(u, v);
        if (r > 1.05) continue;
        const x = DX + dx, y = DY + dy;

        if (r > 0.94) {
          plot(x, y, K);
        } else if (r > 0.85) {
          // Machined beveled top rim edge
          const light = (-u * 0.5 - v * 0.65);
          plot(x, y, light > -0.15 ? W : (bayer(x, y) < 0.62 ? K : W));
        } else {
          // Radial brushed silver sheen rotating gently with dial angle!
          const a = Math.atan2(v, u) - ang;
          const sheen = Math.pow(Math.cos(a * 2 - 0.85), 2);
          let dens = 0.04 + (1 - sheen) * 0.34;
          // Fine concentric machined lathe grooves
          if (Math.round(r * 22) % 3 === 0) dens += 0.10;

          // Deep sculpted circular recessed finger-spin dimple near edge!
          const dd = Math.hypot((x - dimpX) / 8.8, (y - dimpY) / 6.5);
          if (dd <= 1.0) {
            if (dd > 0.78) {
              plot(x, y, K);
            } else {
              // Concave recessed shadow flips (dark top-left wall, bright bottom-right rim!)
              const lIn = ((x - dimpX) * 0.55 + (y - dimpY) * 0.65) / 8;
              const dIn = 0.52 - lIn * 0.52;
              plot(x, y, bayer(x, y) < clamp(dIn, 0, 0.94) ? K : W);
            }
            continue;
          }
          // Subtle indicator notch tick near outer rim aligned with knob angle
          const tickA = ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          if (r > 0.62 && r < 0.84 && Math.abs(tickA + Math.PI * 0.5) < 0.09) {
            plot(x, y, K);
            continue;
          }

          plot(x, y, bayer(x, y) < clamp(dens, 0, 0.85) ? K : W);
        }
      }
    }
  }

  function drawLED(lx, ly, lit) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 || Math.abs(dy) === 4) {
          plot(lx + dx, ly + dy, K);
        } else if (lit) {
          plot(lx + dx, ly + dy, W);
        } else {
          // Dark unlit recessed LED lens square
          plot(lx + dx, ly + dy, (dx + dy === -2) ? W : (bayer(lx + dx, ly + dy) < 0.82 ? K : W));
        }
      }
    }
    if (lit) {
      // Crisp radial glow ticks around active pip
      plot(lx - 5, ly, W); plot(lx + 5, ly, W);
      plot(lx, ly - 5, W); plot(lx, ly + 5, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Smooth reciprocating jog wheel rotation sweeping left <-> right!
    const sweep = Math.sin(ph); // -1..+1
    const knobAng = sweep * 1.15;
    drawKnob(knobAng);

    // Track active LED index cleanly following the knob's rotation arc!
    const active = (sweep + 1) * 2.0; // 0..4
    for (let i = 0; i < leds.length; i++) {
      const [lx, ly] = leds[i];
      const lit = Math.abs(i - active) < 0.85 || i <= Math.floor(active - 0.15);
      drawLED(lx, ly, lit);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotary_dial_encoder_mono;
},
function(){
const coral_branch_ring_holder_mono = (() => {
  // 赤い珊瑚枝の指輪ディスプレイ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x; if (y < t1) t1 = y;
    if (x > t2) t2 = x; if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  // 1) Glossy white porcelain round trinket saucer dish (3/4 view)
  for (let y = 96; y <= 143; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 53, dy = (y - 117) / 19;
      const r = Math.hypot(dx, dy);
      const dxB = (x - 78) / 50, dyB = (y - 122) / 19;
      const rB = Math.hypot(dxB, dyB);
      if (r <= 1.0) {
        if (r > 0.87) {
          // Raised glossy porcelain lip rim
          const lit = (-dx * 0.45 - dy * 0.7);
          setTmp(x, y, lit > -0.15 ? 1 : (bayer(x, y) < 0.35 ? 2 : 1));
        } else {
          // Bright snowy porcelain inner dish well with subtle curved cast coral shadow!
          const sh = Math.hypot((x - 84) / 30, (y - 118) / 9);
          let dens = sh < 1.0 ? 0.24 + (1 - sh) * 0.24 : 0.02;
          if (r > 0.75 && dy < 0) dens += 0.14;
          if (r < 0.74 && dy > 0.1) dens = 0.0;
          setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
        }
      } else if (rB <= 1.0 && y > 118) {
        // Curved underside glazed saucer wall with fine hatched shadow
        let dens = 0.38 + (y - 118) * 0.032 + dx * 0.16;
        if (y > 136) dens = 0.94;
        if (dx < -0.5) dens -= 0.18;
        setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1);
      }
    }
  }
  commit(2, 2);
  // Crisp inner glaze ring line tracing saucer well
  for (let y = 96; y <= 138; y++) {
    for (let x = 22; x <= 134; x++) {
      const r = Math.hypot((x - 78) / 53, (y - 117) / 19);
      if (Math.abs(r - 0.87) < 0.026 && base[y * N + x] === 1) base[y * N + x] = 2;
    }
  }

  // 2) Sculpted asymmetric branching red coral tree rising naturally from saucer center!
  const branches = [
    // [x0, y0, r0, x1, y1, r1, cx, cy]
    [76, 118, 9.2, 74, 88, 6.8, 72, 102],    // sturdy root trunk
    [74, 88, 6.8, 56, 63, 4.4, 61, 78],      // main left arm (holds ring!)
    [56, 63, 4.4, 42, 46, 3.0, 48, 56],      // upper-left fork
    [42, 46, 3.0, 34, 34, 2.3, 37, 40],      // far-left rounded tip
    [56, 63, 3.8, 60, 42, 2.7, 57, 51],      // left-center upright prong
    [60, 42, 2.5, 58, 25, 2.1, 61, 33],      // tall left spire
    [74, 88, 6.5, 92, 62, 4.6, 86, 76],      // main right sweeping limb
    [92, 62, 4.6, 112, 45, 3.2, 104, 56],    // upper-right fork
    [112, 45, 3.0, 120, 31, 2.2, 118, 38],   // far-right tall tip
    [92, 62, 4.2, 92, 36, 2.8, 95, 48],      // center-right tall prong
    [92, 36, 2.6, 85, 21, 2.1, 88, 28],      // highest crown tip
    [92, 62, 3.4, 116, 72, 2.6, 105, 65],    // lower-right jutting branch
    [74, 96, 4.6, 44, 82, 3.2, 57, 90],      // horizontal lower-left ring hook!
    [44, 82, 3.2, 32, 73, 2.4, 37, 79],      // upturned hook tip catching ring
    [78, 100, 4.4, 98, 92, 2.8, 90, 96]      // small low-right root prong
  ];

  // Rasterize organic bumpy coral tree in tmp buffer with nearest-normal shading & polyp dimples!
  const bestD = new Float32Array(N * N);
  bestD.fill(999);
  const bestLit = new Float32Array(N * N);

  for (const [x0, y0, r0, x1, y1, r1, cx, cy] of branches) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const bump = Math.sin(t * 14 + x0) * 0.5;
      const rad = r0 + (r1 - r0) * t + bump;
      const ir = Math.ceil(rad + 2);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) continue;
          const dNorm = Math.hypot(dx, dy) / Math.max(0.5, rad);
          const idx = yi * N + xi;
          if (dNorm < bestD[idx]) {
            bestD[idx] = dNorm;
            bestLit[idx] = (-dx * 0.52 - dy * 0.62) / Math.max(0.5, rad);
          }
        }
      }
    }
  }

  for (let y = 14; y <= 122; y++) {
    for (let x = 24; x <= 130; x++) {
      const idx = y * N + x;
      const dn = bestD[idx];
      if (dn > 1.0) continue;
      // Rich organic porous red coral shading: bold bright sunlit ridge, stippled midtone, crisp shadow!
      const lit = bestLit[idx];
      const pore = hash2(x >> 1, y >> 1) > 0.88 ? 0.22 : 0.0;
      let dens = 0.48 - lit * 0.62 + pore;
      if (lit > 0.26 && dn > 0.28) dens = 0.02; // generous luminous sunlit coral crest
      if (lit < -0.30) dens += 0.26; // crisp woodcut underside branch shadow
      if (dn > 0.82) dens += 0.22;
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 0.94) ? 2 : 1);
    }
  }
  commit(2, 2);

  // 3) Gold ring hooked loosely over the lower-left coral branch (around x=43, y=82)!
  const RX = 44, RY = 86;
  // Back half of gold band (behind branch is occluded cleanly by coral already drawn; draw ring loop)
  for (let dy = -12; dy <= 14; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 8.5, dy / 10.5);
      // Skip tiny upper segment passing behind coral branch core so it genuinely hooks OVER!
      if (dy < -5 && Math.abs(dx) < 5) continue;
      if (d >= 0.62 && d <= 1.15) {
        const px = RX + dx, py = RY + dy;
        if (d < 0.72 || d > 1.02) base[py * N + px] = 2;
        else base[py * N + px] = (dx < 0 || dy < 0) ? 1 : (bayer(px, py) < 0.45 ? 2 : 1);
      }
    }
  }

  // Prominent faceted gemstone bezel dangling straight beneath ring band!
  const GX = 44, GY = 98;
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const man = Math.abs(dx) + Math.abs(dy);
      if (man <= 6.2) {
        const px = GX + dx, py = GY + dy;
        if (man >= 4.7) base[py * N + px] = 2; // prong setting outline
        else if (dx <= 0 && dy <= 0) base[py * N + px] = 1; // crisp diamond crown facet!
        else if (man <= 2.2) base[py * N + px] = 1;
        else base[py * N + px] = bayer(px, py) < 0.48 ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx + i, cy + j, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }
  function pulse(t, s, p, rel, e) {
    const d = ((t - s) % FRAMES + FRAMES) % FRAMES;
    if (d > e - s) return 0;
    const u = d + s;
    return clamp(Math.min((u - s) / Math.max(0.01, p - s), (e - u) / Math.max(0.01, e - rel)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Dazzling gemstone sparkle twinkling vividly on the hanging gold ring!
    const wGem = pulse(t, 2, 7, 11, 19);
    if (wGem > 0.1) star(GX - 2, GY - 2, 2 + Math.round(6.5 * wGem));
    const wGem2 = pulse(t, 26, 30, 34, 41);
    if (wGem2 > 0.1) star(GX + 3, GY + 1, 2 + Math.round(4.5 * wGem2));

    // Tiny traveling glossy shimmer gliding along the white porcelain dish rim!
    const ang = (t / FRAMES) * Math.PI * 2;
    const sx = 78 + Math.cos(ang) * 49;
    const sy = 117 + Math.sin(ang) * 17.5;
    if (Math.sin(ang) > 0.15) {
      plot(sx, sy, W); plot(sx + 1, sy, W); plot(sx, sy - 1, W);
    }

    // Small crisp glint on upper coral tip
    const wCoral = pulse(t, 15, 19, 23, 30);
    if (wCoral > 0.1) star(85, 22, 2 + Math.round(3.8 * wCoral));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_branch_ring_holder_mono;
}
]);

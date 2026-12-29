window.pixelBatch("7311-mono",[
function(){
const portable_leather_amp_mono = (() => {
  // 革張りのレトロな小型箱型アンプ　12fps・38コマ (16bit f19 x 2)
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Top arched leather carrying handle & brass anchor clips
    part(() => {
      for (let x = 49; x <= 107; x++) {
        const u = (x - 78) / 29;
        const yTop = 27 + u * u * 11;
        for (let y = Math.round(yTop); y <= Math.round(yTop + 8); y++) {
          const v = y - yTop;
          if (v < 2.2) px(x, y, PAPER);
          else if (v > 6.2) px(x, y, INK);
          else px(x, y, bayer(x, y) < 0.62 ? INK : PAPER);
        }
      }
      // Left & right metal handle brackets
      for (const bx of [49, 102]) {
        rect(bx, 35, 7, 10, (x, y) => x < bx + 3 ? PAPER : (bayer(x, y) < 0.48 ? INK : PAPER));
        px(bx + 3, 39, INK);
      }
    }, INK, 2);

    // Sturdy rubber feet at bottom
    part(() => {
      for (const fx of [31, 113]) {
        rect(fx, 126, 13, 8, (x, y) => y < 129 ? (bayer(x, y) < 0.65 ? INK : PAPER) : INK);
      }
    }, INK, 2);

    // Main leather-wrapped cabinet body with pebbled woodcut grain & brass corner caps
    part(() => {
      for (let y = 42; y <= 128; y++) {
        for (let x = 20; x <= 136; x++) {
          // Slight chamfered corners
          const dx = Math.max(0, 26 - x, x - 130);
          const dy = Math.max(0, 48 - y, y - 122);
          if (dx + dy > 8) continue;

          const b = bayer(x, y);
          const peb = grain(Math.floor(x / 2), Math.floor(y / 2));

          // Brass corner leather protectors
          const inCorner = (x < 33 || x > 123) && (y < 54 || y > 115);
          if (inCorner) {
            px(x, y, (x < 33 && y < 54) ? PAPER : (b < 0.78 ? INK : PAPER));
            continue;
          }

          // Top bright bevel edge of cabinet
          if (y < 47) {
            px(x, y, y < 44 ? PAPER : (b < 0.35 ? INK : PAPER));
            continue;
          }
          // Bottom bevel edge
          if (y > 123) {
            px(x, y, INK);
            continue;
          }
          // Left & right rich pebbled dark leather frame
          const dens = 0.62 + (x > 90 ? 0.14 : 0) + (peb > 0.72 ? 0.22 : (peb < 0.18 ? -0.18 : 0));
          px(x, y, b < dens ? INK : PAPER);
        }
      }
      // Corner rivets
      for (const [rx, ry] of [[26, 48], [130, 48], [26, 121], [130, 121]]) {
        oval(rx, ry, 1.8, 1.8, PAPER);
      }
    }, INK, 3);

    // Top recessed brass control panel strip (y: 49..67)
    part(() => {
      rect(27, 49, 102, 19, (x, y) => {
        const b = bayer(x, y);
        if (y < 52) return PAPER; // bright top lip
        if (y > 65) return INK;
        const brush = (y & 1) === 0 ? 0.08 : -0.05;
        return b < (0.28 + (x - 27) * 0.002 + brush) ? INK : PAPER;
      });
      // Control panel center divider hairline
      line(108, 52, 108, 65, INK, 1);

      // 3 crisp beveled rotary knobs (VOLUME, TONE, GAIN)
      for (const [kx, tickAng] of [[49, -2.1], [72, -1.2], [95, -0.5]]) {
        oval(kx, 58, 6.2, 6.2, (x, y) => {
          const u = (x - kx) / 6.2, v = (y - 58) / 6.2;
          if (u + v < -0.25) return PAPER;
          if (u + v > 0.55) return INK;
          return bayer(x, y) < 0.55 ? INK : PAPER;
        });
        line(kx, 58, kx + Math.cos(tickAng) * 5, 58 + Math.sin(tickAng) * 5, PAPER, 1);
      }
      // Tiny toggle switch + jewel power light
      rect(113, 55, 3, 7, INK);
      px(114, 56, PAPER);
      oval(122, 58, 2.8, 2.8, PAPER);
    }, INK, 2);

    // Bright white inner piping trim framing the speaker grille cavity
    rect(26, 70, 104, 51, PAPER);
    rect(29, 73, 98, 45, INK);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 38) + 38) % 38;
    const beat = ((t % 19) / 19) * Math.PI * 2;
    const fullPh = (t / 38) * Math.PI * 2;
    const pump = 0.5 + 0.5 * Math.sin(beat);
    main.set(baseBuf);

    // Animated circular speaker cone pulsing behind crisp diamond cross-hatch wire mesh
    const scx = 78, scy = 95.5;
    const coneR = 19.5 + pump * 3.8;
    const domeR = 7.5 + pump * 2.0;

    for (let y = 73; y < 118; y++) {
      for (let x = 29; x < 127; x++) {
        const d = Math.hypot(x - scx, y - scy);

        // Layer 1: background speaker cone silhouette behind mesh
        let behind = PAPER;
        if (d < domeR) {
          behind = (x - scx < -1.5 && y - scy < -1.5) ? PAPER : INK;
        } else if (d < coneR) {
          const ring = Math.round(d) % 4 === 0;
          behind = ring ? INK : (bayer(x, y) < 0.72 ? INK : PAPER);
        } else if (d < coneR + 2.5) {
          behind = PAPER; // bright inner ring separating cone
        } else {
          behind = bayer(x, y) < 0.76 ? INK : PAPER;
        }

        // Layer 2: razor-sharp diamond cross-hatch grille mesh woven across front!
        const mA = ((x + y) % 6 === 0);
        const mB = ((x - y + 200) % 6 === 0);
        const mAHi = ((x + y) % 6 === 1);
        const mBHi = ((x - y + 200) % 6 === 1);

        if (mA || mB) {
          // Bright metallic diamond mesh crossing wires!
          px(x, y, (mA && mB) ? PAPER : (behind === INK ? PAPER : PAPER));
        } else if (mAHi || mBHi) {
          // Crisp ink shadow line right beside every wire so the diamond weave pops razor-sharp
          px(x, y, INK);
        } else {
          px(x, y, behind);
        }
      }
    }

    // Tiny glowing brass nameplate badge at lower-right corner of grille
    part(() => {
      rect(103, 109, 20, 6, PAPER);
      line(106, 112, 119, 112, INK, 1);
    }, INK, 1);

    // Subtle pulsing jewel pilot lamp glow
    if (pump > 0.35) {
      for (const [dx, dy] of [[0, -5], [0, 5], [-5, 0], [5, 0]]) {
        px(122 + dx, 58 + dy, INK);
      }
    }

    // Bouncing retro musical eighth-note floating top-left (sways smoothly over full 38f)
    const ny = 30 - pump * 6;
    const nx = 29 + Math.sin(fullPh) * 2.5;
    part(() => {
      oval(nx, ny + 12, 4.5, 3.4, INK);
      line(nx + 3.5, ny + 11, nx + 3.5, ny - 2, INK, 2);
      line(nx + 3.5, ny - 2, nx + 11, ny + 2, INK, 2);
      px(nx - 1.5, ny + 10.5, PAPER);
    }, PAPER, 1);

    // Small popping sound wave bead on top-right
    const py = 25 - Math.cos(fullPh) * 4;
    part(() => {
      oval(122, py, 3.4 + pump * 1.4, 3.4 + pump * 1.4, PAPER);
      px(121, py - 1, PAPER);
    }, INK, 2);

    // Compact acoustic side-pulse ticks flanking cabinet on heavy beat (keeps occ <= 85%!)
    if (pump > 0.65) {
      line(15, 86, 12, 83, INK, 2);
      line(15, 96, 12, 96, INK, 2);
      line(141, 86, 144, 83, INK, 2);
      line(141, 96, 144, 96, INK, 2);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_leather_amp_mono;
},
function(){
const ink_swatch_brush_card_mono = (() => {
  // インクの色見本を描く塗り札　12fps・30コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  // Gently tilted swatch card matching 16bit orientation (~-10 deg)
  const CX = 78, CY = 78;
  const ANG = -0.17;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  function toLocal(x, y) {
    const dx = x - CX, dy = y - CY;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }
  function toWorld(u, v) {
    return [CX + u * CA - v * SA, CY + u * SA + v * CA];
  }

  // Evaluate swatch brush mask in card-local coordinates
  function inkSample(u, v) {
    // Upper teal/blue-green expressive brush smear (bolder & richer across center of card)
    const tCurve = -12 + Math.sin(u * 0.08) * 6 - u * 0.14;
    const tTop = tCurve - 16 - Math.sin((u + 30) * 0.19) * 2.8 - Math.cos(u * 0.42) * 1.4;
    const tBot = tCurve + 12 + Math.cos(u * 0.25) * 2.4;
    const uMinT = -33 + Math.sin(v * 0.45) * 4.5;
    const uMaxT = 32 + Math.cos(v * 0.65) * 5.0;
    const inTeal = u >= uMinT && u <= uMaxT && v >= tTop && v <= tBot &&
      Math.hypot((u - 1) / 35, (v - tCurve) / 16.5) < 1.08;

    // Lower golden ochre brush smear sweeping diagonally beneath
    const gCurve = 10 - Math.sin((u - 5) * 0.09) * 5 - u * 0.12;
    const gTop = gCurve - 12 + Math.sin(u * 0.35) * 1.8;
    const gBot = gCurve + 15 + Math.sin((u + 15) * 0.22) * 2.6;
    const uMinG = -30 + Math.cos(v * 0.42) * 4.0;
    const uMaxG = 28 + Math.sin(v * 0.52) * 5.0;
    const inGold = u >= uMinG && u <= uMaxG && v >= gTop && v <= gBot &&
      Math.hypot((u + 1) / 32, (v - gCurve) / 16.5) < 1.06;

    return { inTeal, inGold, tCurve, gCurve };
  }

  const baseBuf = new Uint32Array(N * N);
  const inkMask = new Uint8Array(N * N); // 0=none, 1=teal, 2=gold

  function buildBase() {
    main.fill(0);
    inkMask.fill(0);

    // Thick cardstock drop-thickness edge (behind main face)
    part(() => {
      for (let y = 10; y <= 146; y++) {
        for (let x = 16; x <= 140; x++) {
          const [u, v] = toLocal(x - 4, y - 4);
          if (Math.abs(u) <= 44 && Math.abs(v) <= 58) {
            const dx = Math.max(0, Math.abs(u) - 36);
            const dy = Math.max(0, Math.abs(v) - 50);
            if (Math.hypot(dx, dy) <= 8) {
              px(x, y, (x + y) % 3 === 0 ? PAPER : INK);
            }
          }
        }
      }
    }, INK, 2);

    // Front heavyweight rounded swatch card
    part(() => {
      for (let y = 10; y <= 146; y++) {
        for (let x = 16; x <= 140; x++) {
          const [u, v] = toLocal(x, y);
          if (Math.abs(u) > 43 || Math.abs(v) > 57) continue;
          const dx = Math.max(0, Math.abs(u) - 35);
          const dy = Math.max(0, Math.abs(v) - 49);
          if (Math.hypot(dx, dy) > 8) continue;

          // Punched top eyelet hanging hole
          const hd = Math.hypot(u, v + 45);
          if (hd < 4.5) continue;
          if (hd < 6.4) {
            px(x, y, hd < 5.3 ? INK : (bayer(x, y) < 0.4 ? INK : PAPER));
            continue;
          }

          const b = bayer(x, y);
          // Delicate cotton rag paper edge shading on lower-right margin
          if (u > 35 || v > 49) {
            px(x, y, b < 0.14 ? INK : PAPER);
            continue;
          }
          // Fine printed specimen lines along bottom edge of card
          if (v > 32 && v < 34.5 && u > -31 && u < 20) {
            px(x, y, b < 0.65 ? INK : PAPER);
            continue;
          }
          if (v > 39 && v < 41.2 && u > -31 && u < 3) {
            px(x, y, b < 0.50 ? INK : PAPER);
            continue;
          }
          // Small dark teal swatch bar caption tick on bottom-right
          if (v > 38.5 && v < 42.0 && u > 13 && u < 30) {
            px(x, y, INK);
            continue;
          }
          // Subtle inner border frame corner hairline
          if ((Math.abs(Math.abs(u) - 38) < 0.7 && Math.abs(v) < 51) ||
              (Math.abs(Math.abs(v) - 51) < 0.7 && Math.abs(u) < 38)) {
            px(x, y, b < 0.25 ? INK : PAPER);
            continue;
          }

          // Expressive layered ink brush swatch in center
          const { inTeal, inGold, tCurve, gCurve } = inkSample(u, v);
          if (inTeal) {
            inkMask[y * N + x] = 1;
            const bristle = Math.sin((v - tCurve) * 1.45 + u * 0.08);
            let dens = 0.68 + (v - tCurve) * 0.015;
            if (bristle > 0.72) dens += 0.24;
            if (bristle < -0.78) dens -= 0.22;
            if (v - tCurve > 7.5) dens += 0.22;
            px(x, y, b < dens ? INK : PAPER);
            continue;
          }
          if (inGold) {
            inkMask[y * N + x] = 2;
            const bristle = Math.cos((v - gCurve) * 1.35 + u * 0.06);
            let dens = 0.22 + (v - gCurve) * 0.010;
            if (bristle > 0.70) dens += 0.14;
            const rim = inkSample(u + 1.5, v).inGold && inkSample(u - 1.5, v).inGold &&
                        inkSample(u, v + 1.5).inGold && inkSample(u, v - 1.5).inGold;
            px(x, y, (!rim && b < 0.75) ? INK : (b < dens ? INK : PAPER));
            continue;
          }

          // Tiny dry-brush splatter droplets near edges of swatch
          if ((Math.hypot(u - 30, v + 22) < 2.2) || (Math.hypot(u + 31, v - 4) < 1.8)) {
            px(x, y, INK);
            continue;
          }

          px(x, y, PAPER);
        }
      }
    }, INK, 3);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 30) + 30) % 30;
    const sweep = -46 + (t / 30) * 96;
    main.set(baseBuf);

    // Sweeping glossy diagonal wet-ink sheen ribbon moving across both brush smears
    for (let y = 26; y <= 128; y++) {
      const row = y * N;
      for (let x = 28; x <= 128; x++) {
        const m = inkMask[row + x];
        if (!m) continue;
        const [u, v] = toLocal(x, y);
        const diag = u + v * 0.62;
        const dMain = Math.abs(diag - sweep);
        const dThin = Math.abs(diag - (sweep - 11));
        if (dMain < 4.5 || dThin < 1.6) {
          main[row + x] = PAPER;
        }
      }
    }

    // Crisp glints popping on card surface as the sheen passes the swatch edges
    const [s1x, s1y] = toWorld(-16, -18);
    const [s2x, s2y] = toWorld(18, 12);
    star(s1x, s1y, Math.round(7 * Math.max(0, 1 - Math.abs(t - 10) / 6)));
    star(s2x, s2y, Math.round(7 * Math.max(0, 1 - Math.abs(t - 21) / 6)));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_swatch_brush_card_mono;
},
function(){
const beach_flag_warning_pole_mono = (() => {
  // 海辺の遊泳注意を知らせる旗柱　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Tall white flagpole with cylindrical roll highlight and mounting collar bands
    part(() => {
      for (let y = 26; y <= 122; y++) {
        for (let x = 42; x <= 50; x++) {
          const u = (x - 42) / 8;
          // Mounting rings for top & bottom of warning pennant
          if ((y >= 34 && y <= 37) || (y >= 74 && y <= 77)) {
            px(x, y, u < 0.35 ? PAPER : INK);
            continue;
          }
          // Cylindrical sunlit white pole
          if (u < 0.5) px(x, y, PAPER);
          else if (u < 0.78) px(x, y, bayer(x, y) < 0.32 ? INK : PAPER);
          else px(x, y, bayer(x, y) < 0.65 ? INK : PAPER);
        }
      }
      // Decorative rounded finial ball at pole top
      oval(46, 22, 6.5, 6.5, (x, y) => {
        const u = (x - 46) / 6.5, v = (y - 22) / 6.5;
        if (u + v < -0.35) return PAPER;
        if (u > 0.3 || v > 0.35) return INK;
        return bayer(x, y) < 0.42 ? INK : PAPER;
      });
      rect(40, 27, 12, 3, INK);
    }, INK, 3);

    // Stippled sandy beach mound anchoring the pole
    part(() => {
      for (let y = 111; y <= 136; y++) {
        for (let x = 16; x <= 90; x++) {
          const nx = (x - 53) / 37;
          const domeY = 112 + nx * nx * 24;
          if (y < domeY || y > 136) continue;
          const b = bayer(x, y);
          const g = grain(x, y);
          const depth = (y - domeY) / Math.max(1, 136 - domeY);

          // Cast shadow right around the pole base
          if (y < 126 && Math.abs(x - 47) < 10 && y > 118) {
            px(x, y, b < 0.72 ? INK : PAPER);
            continue;
          }
          // Sunlit sandy top dome tapering into heavier stippled base
          let dens = 0.14 + depth * 0.44 + (nx > 0.25 ? 0.18 : 0);
          if (y > 132) dens = 0.78;
          if (g > 0.90 && y < 130) px(x, y, INK);
          else if (g < 0.08 && y < 128) px(x, y, PAPER);
          else px(x, y, b < dens ? INK : PAPER);
        }
      }
      // Cute tiny white shell & dark pebble nested on the sand
      oval(70, 127, 4.2, 3.0, PAPER);
      px(70, 126, INK);
      oval(30, 129, 3.2, 2.2, (x, y) => bayer(x, y) < 0.65 ? INK : PAPER);
    }, INK, 3);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    main.set(baseBuf);

    // Lively waving two-tone triangular beach warning pennant (red top / yellow bottom)
    part(() => {
      for (let x = 50; x <= 138; x++) {
        const u = (x - 50) / 88; // 0 at pole .. 1 at tip
        // Traveling breeze wave whose amplitude grows organically toward the fluttering tip
        const amp = Math.pow(u, 0.85) * 6.5;
        const wave = Math.sin(u * 4.8 - ph * 2) * amp;
        const slope = Math.cos(u * 4.8 - ph * 2); // light vs shadow side of fabric fold!

        // Triangular pennant narrowing smoothly toward the right fluttering point
        const yTop = 31 + u * 18 + wave;
        const yBot = 78 - u * 27 + wave;
        const yMid = (yTop + yBot) * 0.5;

        for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
          const b = bayer(x, y);
          // Crisp hem edge seam along horizontal red/yellow split
          if (Math.abs(y - yMid) < 1.2) {
            px(x, y, INK);
            continue;
          }
          // Subtle stitched border lines near top & bottom edges
          if (y - yTop < 1.6 || yBot - y < 1.6) {
            px(x, y, (x & 3) === 0 ? PAPER : INK);
            continue;
          }
          // Pole-edge reinforced white luff sleeve seam
          if (x < 55) {
            px(x, y, x === 54 ? INK : PAPER);
            continue;
          }

          if (y < yMid) {
            // Top RED warning band: rich dark woodcut engraving with sunlit cloth fold crests
            const cross = ((x + y) % 5 === 0) || ((x - y + 200) % 6 === 0);
            let dens = 0.66 - slope * 0.19;
            if (y < yTop + 4) dens -= 0.16; // top edge glint
            px(x, y, (cross && slope < 0.25) || b < dens ? INK : PAPER);
          } else {
            // Bottom YELLOW caution band: bright airy paper with crisp subtle fold shadows
            let dens = 0.08 - slope * 0.16;
            if (y > yBot - 4 && slope < 0) dens += 0.14;
            px(x, y, b < dens ? INK : PAPER);
          }
        }
      }
    }, INK, 2);

    // Delicate curved breeze wisps tucked near the fluttering pennant tip
    for (let i = 0; i < 2; i++) {
      const wf = ((t / 48 + i * 0.5) % 1);
      if (wf > 0.12 && wf < 0.88) {
        const wx = 104 + wf * 20;
        const wy = (i === 0 ? 25 : 70) - Math.sin(wf * Math.PI) * 3;
        const len = Math.sin(wf * Math.PI) * 7;
        for (let k = 0; k < len; k++) px(wx + k, wy + Math.sin(k * 0.55) * 1.1, INK);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_flag_warning_pole_mono;
},
function(){
const calzone_folded_pizza_mono = (() => {
  // こんがり半月型のカルツォーネ　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Subtle crisp dark drop shadow underneath the half-moon calzone
    oval(78, 124, 57, 6, (x, y) => bayer(x, y) < 0.72 ? INK : 0);

    // Sculpted braided rope crust knots arching around the entire upper perimeter
    const cx = 78, cy = 117;
    const rxOuter = 51, ryOuter = 49;
    const knotCount = 13;
    part(() => {
      for (let i = 0; i < knotCount; i++) {
        const u = i / (knotCount - 1);
        const ang = Math.PI + u * Math.PI;
        const kx = cx + Math.cos(ang) * rxOuter;
        const ky = cy + Math.sin(ang) * ryOuter;
        // Diagonal twisted dough lobe aligned tangent+tilt to the arch
        const twist = ang + Math.PI * 0.25;
        const ca = Math.cos(twist), sa = Math.sin(twist);

        for (let dy = -12; dy <= 12; dy++) {
          for (let dx = -12; dx <= 12; dx++) {
            const lu = dx * ca + dy * sa;
            const lv = -dx * sa + dy * ca;
            if ((lu * lu) / 60 + (lv * lv) / 112 > 1.0) continue;
            const wx = Math.round(kx + dx), wy = Math.round(ky + dy);
            const b = bayer(wx, wy);
            // Crisp dark fold crease separating each overlapping braided twist
            const edgeCrease = (lu * lu) / 60 + (lv * lv) / 112 > 0.76 && lv > 0;
            if (edgeCrease) {
              px(wx, wy, INK);
              continue;
            }
            // Bright toasted golden ridge top + engraved brown crust stipple underside
            const lit = (-dx * 0.35 - dy * 0.85) / 10;
            const g = grain(wx, wy);
            if (lit > 0.25) px(wx, wy, (g > 0.90) ? INK : PAPER);
            else if (lit > -0.25) px(wx, wy, b < 0.28 ? INK : PAPER);
            else px(wx, wy, b < 0.65 ? INK : PAPER);
          }
        }
      }
    }, INK, 3);

    // Plump oven-baked golden dome belly in front of the rope crust
    part(() => {
      for (let y = 66; y <= 124; y++) {
        for (let x = 26; x <= 130; x++) {
          const nx = (x - 78) / 51;
          const ny = (y - 118) / 51;
          if (nx * nx + ny * ny > 1.0) continue;
          // Gently curved resting bottom edge
          const botLimit = 123 - nx * nx * 5;
          if (y > botLimit) continue;

          const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const l = -0.32 * nx - 0.62 * ny + 0.72 * z;
          const b = bayer(x, y);
          const g = grain(x, y);

          // Crisp white rim separating dome from braided crust crevices
          if (nx * nx + ny * ny > 0.88 && ny < -0.15) {
            px(x, y, PAPER);
            continue;
          }
          // Heavy oven-browning shade curving beneath lower front lip
          if (y > botLimit - 5.5) {
            px(x, y, b < 0.72 ? INK : PAPER);
            continue;
          }
          // Signature woodcut baked blister stipple speckles!
          let dens = Math.max(0.03, 0.56 - l * 0.54);
          if (y > 106) dens += (y - 106) * 0.025;
          // Distinct toasted brown blister clusters & oregano specks
          const blister = grain(Math.floor(x / 3), Math.floor(y / 3));
          if (blister > 0.88 && y < 114) {
            px(x, y, b < 0.85 ? INK : PAPER);
            continue;
          }
          if (g > 0.94 && y < 114) {
            px(x, y, INK);
            continue;
          }
          // Crisp highlight dome glow patch on upper-left crest
          if (Math.hypot(nx + 0.25, ny + 0.62) < 0.24 && g < 0.88) {
            px(x, y, PAPER);
            continue;
          }
          px(x, y, b < dens ? INK : PAPER);
        }
      }
      // Subtle roasted crease smile curve near lower front edge
      for (let x = 44; x <= 112; x++) {
        const u = (x - 78) / 34;
        const sy = 112 - (1 - u * u) * 3.2;
        if ((x % 3) !== 0) px(x, sy, (vx, vy) => bayer(vx, vy) < 0.7 ? INK : PAPER);
      }
    }, INK, 3);

    baseBuf.set(main);
  }

  function drawSteamBead(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.88, (x, y) => {
        const v = (y - cy) / Math.max(0.5, r);
        return v > 0.4 ? (bayer(x, y) < 0.32 ? INK : PAPER) : PAPER;
      });
    }, INK, 2);
  }

  buildBase();

  const vents = [
    [57, 96, -0.22],
    [78, 90, 0.05],
    [99, 96, 0.24]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    main.set(baseBuf);

    // 3 dark almond-shaped steam vent slits peeking warm bubbling cheese & tomato inside
    for (let i = 0; i < vents.length; i++) {
      const [vx, vy, ang] = vents[i];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const bubble = Math.sin(ph * 2 + i * 2.1);
      part(() => {
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -8; dx <= 8; dx++) {
            const u = dx * ca + dy * sa;
            const v = -dx * sa + dy * ca;
            if ((u * u) / 40 + (v * v) / 14 > 1.0) continue;
            const wx = vx + dx, wy = vy + dy;
            // Bright molten cheese dot shimmering inside dark vent cavity
            if (Math.hypot(u - bubble * 1.4, v) < 2.2) px(wx, wy, PAPER);
            else px(wx, wy, INK);
          }
        }
      }, PAPER, 1);
    }

    // 3 graceful curling ink-outlined white steam ribbons rising from the vent holes
    for (let i = 0; i < 3; i++) {
      const baseX = vents[i][0];
      const baseY = vents[i][1] - 9;
      part(() => {
        for (let s = 0; s <= 24; s++) {
          const u = s / 24;
          const drift = Math.sin(u * Math.PI * 2.3 + ph + i * 1.9) * (3.5 + u * 4.5);
          const sx = baseX + drift;
          const sy = baseY - u * (46 + (i === 1 ? 10 : 0));
          const r = Math.sin(u * Math.PI) * (3.6 + (i === 1 ? 0.9 : 0.4));
          if (r >= 0.9 && sy >= 15) {
            oval(sx, sy, r, r * 1.15, (x, y) => {
              return (x - sx) > r * 0.35 ? (bayer(x, y) < 0.25 ? INK : PAPER) : PAPER;
            });
          }
        }
      }, INK, 2);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calzone_folded_pizza_mono;
},
function(){
const rooftop_pigeon_loft_wood_mono = (() => {
  // 格子窓が並ぶ木造の屋上鳩舎　12fps・43コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Rooftop mounting plinth & sturdy corner stilts
    part(() => {
      rect(34, 128, 92, 9, (x, y) => y < 131 ? (bayer(x, y) < 0.35 ? INK : PAPER) : INK);
      for (const sx of [40, 84, 112]) {
        rect(sx, 112, 9, 17, (x, y) => x < sx + 3 ? PAPER : (bayer(x, y) < 0.65 ? INK : PAPER));
      }
    }, INK, 2);

    // Right shaded side wall in 3/4 view (vertical clapboard siding)
    part(() => {
      poly([[90, 50], [122, 46], [122, 114], [90, 118]], (x, y) => {
        const b = bayer(x, y);
        const plank = ((x - 90) % 6) === 0;
        if (plank) return INK;
        // Shadow under roof eave
        const under = y < 58 ? 0.25 : 0;
        return b < (0.48 + under) ? INK : PAPER;
      });
      // Small side ventilation lattice slit
      rect(103, 72, 10, 14, INK);
      line(108, 72, 108, 86, PAPER, 1);
      line(103, 79, 113, 79, PAPER, 1);
    }, INK, 2);

    // Front main wooden wall & triangular attic gable (painted airy white-blue)
    part(() => {
      poly([[36, 52], [63, 24], [91, 52], [91, 118], [36, 118]], (x, y) => {
        const b = bayer(x, y);
        // Subtle horizontal white clapboard lines
        const clap = ((y - 52) % 8) === 0;
        if (y < 52) {
          return b < (clap ? 0.45 : 0.08) ? INK : PAPER;
        }
        return b < (clap ? 0.55 : 0.14) ? INK : PAPER;
      });
      // Corner vertical trim boards
      rect(36, 52, 4, 66, PAPER);
      rect(87, 52, 4, 66, (x, y) => bayer(x, y) < 0.25 ? INK : PAPER);
      // Small round dark attic loft entrance hole in the gable
      oval(63.5, 42, 6.2, 6.2, INK);
      // Tiny white perch knob below round gable hole
      rect(60, 49, 7, 3, PAPER);
      line(60, 52, 67, 52, INK, 1);
    }, INK, 2);

    // Two neat tiers of gridded lattice bays / pigeon-loft arches + landing ledges
    for (const wy of [58, 87]) {
      for (const wx of [43, 66]) {
        // Dark interior loft opening
        rect(wx, wy, 17, 19, INK);
        // Crisp white wooden lattice grid bars inside opening
        line(wx + 5, wy, wx + 5, wy + 19, PAPER, 1);
        line(wx + 11, wy, wx + 11, wy + 19, PAPER, 1);
        line(wx, wy + 6, wx + 17, wy + 6, PAPER, 1);
        line(wx, wy + 12, wx + 17, wy + 12, PAPER, 1);
        // Frame border highlight
        line(wx - 1, wy - 1, wx + 18, wy - 1, PAPER, 1);
        line(wx - 1, wy - 1, wx - 1, wy + 19, PAPER, 1);
        line(wx + 18, wy - 1, wx + 18, wy + 19, INK, 1);
      }
      // Horizontal protruding wooden landing ledge spanning each tier
      part(() => {
        rect(33, wy + 20, 62, 5, (x, y) => y < wy + 22 ? PAPER : (bayer(x, y) < 0.65 ? INK : PAPER));
      }, INK, 2);
    }

    // Steeply pitched overhanging gable roof with layered shingle engraving
    part(() => {
      // Shaded right roof slope
      poly([[63, 17], [97, 53], [129, 49], [95, 19]], (x, y) => {
        const b = bayer(x, y);
        const course = ((y - 17) % 6) === 0;
        const seam = ((x + Math.floor(y / 6) * 5) % 10) === 0;
        if (course || seam) return INK;
        return b < 0.56 ? INK : PAPER;
      });
      // Sunlit front gable bargeboard V-roof trim
      poly([[29, 53], [63, 16], [68, 22], [35, 57]], PAPER);
      poly([[63, 16], [98, 53], [92, 57], [60, 22]], (x, y) => bayer(x, y) < 0.25 ? INK : PAPER);
      // Small ridge cap finial knob
      oval(63.5, 16, 3.0, 2.5, PAPER);
    }, INK, 3);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 43) + 43) % 43;
    const ph = t / 43 * Math.PI * 2;
    main.set(baseBuf);

    // Subtle floating white pigeon feather swaying gently down across the loft ledges
    const u = t / 43;
    const fx = 66 + Math.sin(ph * 2) * 14 - u * 4;
    const fy = 46 + u * 64;
    const tilt = Math.cos(ph * 2) * 0.65;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    if (fy < 114) {
      part(() => {
        for (let lv = -6; lv <= 6; lv += 0.6) {
          const hw = 4.2 * Math.sqrt(Math.max(0, 1 - (lv / 6.2) * (lv / 6.2)));
          for (let lu = -hw; lu <= hw; lu += 0.6) {
            const wx = fx + lu * ca - lv * sa;
            const wy = fy + lu * sa + lv * ca;
            if (Math.abs(lu) < 0.55) px(wx, wy, INK); // delicate quill shaft
            else px(wx, wy, PAPER);
          }
        }
      }, INK, 2);
    }

    // Tiny soft dust glint motes drifting near upper round gable hole
    const m1 = Math.sin(ph);
    if (m1 > 0.35) px(56, 41 - m1 * 3, PAPER);
    if (m1 < -0.35) px(72, 43 + m1 * 3, PAPER);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooftop_pigeon_loft_wood_mono;
},
function(){
const museum_fossil_preparator_mono = (() => {
  // 小さな筆で化石を払う古生物学者　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Subtle ground contact shadow beneath kneeling preparator and rock slab
    oval(78, 128, 60, 5, (x, y) => bayer(x, y) < 0.72 ? INK : 0);

    // Chunky sedimentary rock matrix block on the right
    part(() => {
      poly([
        [72, 124], [70, 92], [82, 68], [108, 60],
        [131, 70], [139, 98], [135, 124]
      ], (x, y) => {
        const b = bayer(x, y);
        // Fractured sunlit upper-left rock bevel
        if (y < 76) return b < 0.25 ? INK : PAPER;
        // Shaded lower-right rocky cliff flank
        if (x > 125 || y > 116) return INK;
        // Sedimentary horizontal cleavage hatching
        const bed = (y % 6) === 0;
        return b < (bed ? 0.80 : 0.56) ? INK : PAPER;
      });
      // Bold rock chip facet highlight lines
      line(83, 69, 108, 61, PAPER, 1);
      line(108, 61, 128, 72, PAPER, 1);
    }, INK, 3);

    // Signature crisp coiled ammonite spiral fossil carved into the rock face!
    const acx = 104, acy = 97, maxR = 25.5;
    part(() => {
      // Smooth carved fossil disc recessed cleanly inside the stone matrix
      oval(acx, acy, maxR + 1.5, maxR, INK);
      oval(acx, acy, maxR - 0.5, maxR - 1.5, (x, y) => {
        const dx = x - acx, dy = y - acy;
        const r = Math.hypot(dx, dy);
        let a = Math.atan2(dy, dx);
        if (a < 0) a += Math.PI * 2;
        // Logarithmic-like coiled spiral bands (2.6 turns clearly readable!)
        const turns = (r - 2.0) / 7.8;
        const coilPos = (((turns - a / (Math.PI * 2)) % 1) + 1) % 1;
        // Razor-sharp black spiral suture wall separating bright white shell chambers
        if (coilPos < 0.28 || r < 2.8) return INK;
        // Crisp radial ribbed chamber ridges along the fossil coil
        const ribPhase = Math.sin(a * 18 + r * 0.15);
        if (r > 6 && coilPos > 0.34 && coilPos < 0.90) {
          if (ribPhase > 0.72) return INK; // bold rib line
          if (dx + dy > 16 && bayer(x, y) < 0.32) return INK; // lower-right shading
          return PAPER;
        }
        return PAPER;
      });
      // Crisp outer spiral rim white highlight on upper-left crest
      for (let i = 180; i <= 290; i += 3) {
        const rad = i * Math.PI / 180;
        px(acx + Math.cos(rad) * (maxR - 2.5), acy + Math.sin(rad) * (maxR - 3.0), PAPER);
      }
    }, INK, 1);

    // Kneeling chibi paleontologist facing right on the left side
    // Back leg / dark trousers & sturdy field boots
    part(() => {
      poly([[22, 114], [48, 108], [52, 126], [20, 126]], (x, y) => {
        const b = bayer(x, y);
        return b < (y > 120 ? 0.85 : 0.62) ? INK : PAPER;
      });
      // Boot heel & sole
      rect(18, 118, 13, 9, INK);
      line(19, 119, 28, 119, PAPER, 1);
      // Kneeling front leg thigh
      poly([[34, 96], [56, 98], [58, 124], [38, 124]], (x, y) => {
        if (x > 52) return PAPER; // bright knee rim highlight
        return bayer(x, y) < 0.68 ? INK : PAPER;
      });
    }, INK, 2);

    // Khaki/beige explorer vest over rolled white sleeve
    part(() => {
      poly([[32, 68], [57, 68], [60, 101], [31, 101]], (x, y) => {
        const b = bayer(x, y);
        // Subtle crisp utility vest fabric stipple (light airy tone)
        if (y > 95) return INK; // belt edge
        if (x < 37) return PAPER; // sunlit back edge
        return b < (x > 51 ? 0.42 : 0.20) ? INK : PAPER;
      });
      // Vest front utility pocket flap & buttons
      rect(44, 80, 11, 10, (x, y) => y < 83 ? (bayer(x, y) < 0.45 ? INK : PAPER) : PAPER);
      line(44, 80, 55, 80, INK, 1);
      line(44, 84, 55, 84, INK, 1);
      line(44, 90, 55, 90, INK, 1);
      line(44, 80, 44, 90, INK, 1);
      line(55, 80, 55, 90, INK, 1);
      // Rolled white shirt shoulder collar
      oval(42, 74, 8, 7, PAPER);
    }, INK, 2);

    // Chibi head facing right, hair tuft, round glasses & focused gentle smile
    part(() => {
      // Hair back tuft behind ear
      oval(32, 54, 10, 12, (x, y) => bayer(x, y) < 0.72 ? INK : PAPER);
      // Smooth face profile
      oval(45, 53, 15, 14.5, (x, y) => {
        const b = bayer(x, y);
        if (y > 62) return b < 0.16 ? INK : PAPER;
        return PAPER;
      });
      // Cute dark bangs peeking under explorer hat brim
      poly([[29, 44], [54, 42], [44, 49], [31, 52]], (x, y) => bayer(x, y) < 0.80 ? INK : PAPER);
      // Bold round scholar glasses frame + lens glare
      oval(52, 53, 5.5, 5.5, INK);
      oval(52, 53, 3.8, 3.8, PAPER);
      // Focused attentive eye looking down-right toward the ammonite
      oval(53.2, 53.5, 1.8, 2.2, INK);
      px(52.5, 52.5, PAPER);
      // Glasses temple arm back to ear
      line(38, 52, 47, 52, INK, 2);
      // Tiny smile
      line(53, 61, 57, 60, INK, 1);
      // Rosy stipple cheek
      px(45, 58, INK);
      px(47, 59, INK);
    }, INK, 2);

    // Wide-brimmed khaki explorer pith/field hat
    part(() => {
      // Rounded dome crown
      oval(43, 36, 17, 11.5, (x, y) => {
        const b = bayer(x, y);
        if (y < 30 && x < 45) return PAPER;
        return b < (x > 49 ? 0.36 : 0.14) ? INK : PAPER;
      });
      // Dark woven hatband ribbon
      rect(27, 37, 32, 4, (x, y) => (x & 3) === 0 ? PAPER : INK);
      // Crisp wide curved brim tilted gently forward
      oval(43, 42, 25, 5.5, (x, y) => {
        if (y < 41) return PAPER;
        return bayer(x, y) < 0.55 ? INK : PAPER;
      });
    }, INK, 3);

    baseBuf.set(main);
  }

  function drawDustPuff(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.85, (x, y) => {
        return (y - cy) / Math.max(0.5, r) > 0.38 ? (bayer(x, y) < 0.35 ? INK : PAPER) : PAPER;
      });
    }, INK, 1);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sweep = Math.sin(ph * 2) * 5.5;
    main.set(baseBuf);

    // Right arm & hand sweeping slender fine wooden preparation brush across ammonite fossil
    const hx = 74 + sweep * 0.5;
    const hy = 79 + Math.cos(ph * 2) * 2.5;
    const tipX = 99 + sweep;
    const tipY = 89 + Math.sin(ph * 2) * 3.0;

    part(() => {
      // Forearm reaching right
      line(45, 76, hx, hy, PAPER, 8);
      // Hand grasping brush
      oval(hx + 2, hy, 5.0, 4.4, PAPER);
    }, INK, 2);

    // Slender wooden brush shaft + metal ferrule + bristled tip
    part(() => {
      line(hx - 1, hy - 1, tipX - 5, tipY - 2, PAPER, 3);
      line(tipX - 6, tipY - 2, tipX - 2, tipY - 1, INK, 4);
      // Fine tapered bristles brushing the fossil coil
      line(tipX - 2, tipY - 1, tipX + 4, tipY + 2, PAPER, 4);
      line(tipX + 1, tipY + 1, tipX + 5, tipY + 2, INK, 1);
    }, INK, 1);

    // Crisp outlined floating dust puffs & sand specks rising from the swept ammonite
    for (let i = 0; i < 4; i++) {
      const life = ((t / 48 + i * 0.25) % 1);
      const dx = tipX + 4 + life * 16 + Math.sin(life * 8 + i) * 3;
      const dy = tipY - 4 - life * 34;
      const r = Math.sin(life * Math.PI) * (4.2 + (i & 1) * 1.1);
      if (r >= 1.6) drawDustPuff(dx, dy, r);
      if (life > 0.15 && life < 0.8) {
        px(dx + 5, dy + 4, INK);
        px(dx - 4, dy + 2, INK);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return museum_fossil_preparator_mono;
},
function(){
const deer_cloven_hoof_mono = (() => {
  // 力強く踏み締めるシカの蹄　12fps・31コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  const groundBuf = new Uint32Array(N * N);

  function buildGround() {
    main.fill(0);
    // Earthy moss turf mound with woodcut soil cross-hatching
    part(() => {
      for (let y = 115; y <= 135; y++) {
        for (let x = 22; x <= 134; x++) {
          const nx = (x - 78) / 56;
          const top = 116 + nx * nx * 12;
          if (y < top || y > 134 - nx * nx * 4) continue;
          const b = bayer(x, y);
          if (y < top + 4) px(x, y, b < 0.25 ? INK : PAPER); // bright grass rim
          else if (y > 128) px(x, y, INK);
          else px(x, y, b < 0.58 ? INK : PAPER);
        }
      }
    }, INK, 3);

    // Individual sharp curving blades of grass framing the hoof landing patch
    const blades = [
      [30, 121, 22, 107], [38, 118, 33, 103], [44, 118, 46, 107],
      [96, 118, 93, 107], [107, 119, 115, 104], [116, 121, 126, 109]
    ];
    part(() => {
      for (const [x0, y0, x1, y1] of blades) {
        line(x0, y0, x1, y1, PAPER, 3);
        line(x0 + 1, y0, x1 + 1, y1 + 1, INK, 1);
      }
    }, INK, 2);

    groundBuf.set(main);
  }

  buildGround();

  return function(frame = 0) {
    const t = ((frame % 31) + 31) % 31;
    // Two smart lively taps ("kotsun, kotsun") on the ground
    let lift = 0, tapGlow = 0;
    if (t >= 3 && t < 11) {
      const f = (t - 3) / 8;
      lift = Math.sin(f * Math.PI) * 11;
    } else if (t >= 11 && t < 15) {
      tapGlow = 1 - (t - 11) / 4;
    } else if (t >= 16 && t < 23) {
      const f = (t - 16) / 7;
      lift = Math.sin(f * Math.PI) * 9;
    } else if (t >= 23 && t < 28) {
      tapGlow = 1 - (t - 23) / 5;
    }

    main.set(groundBuf);

    // Dynamic hoof shadow underneath tightening on ground impact
    const shR = 26 - lift * 0.6;
    oval(69, 121, shR, 4.2, INK);

    // Slender deer lower leg descending from top-right down to fetlock & hoof
    const dy = -lift;
    part(() => {
      // Main diagonal shin polygon (top-right x:94..122, y:20 down to fetlock x:60..92, y:92)
      for (let y = Math.round(20 + dy); y <= Math.round(98 + dy); y++) {
        const u = (y - (20 + dy)) / 78;
        const cx = 109 - u * 33;
        // Graceful anatomical swell at upper shin, slim ankle, flared fetlock
        let hw = 14.5 - u * 3.0 + Math.pow(Math.max(0, u - 0.65) * 2.5, 1.5) * 5.2;
        if (y < 27 + dy) hw *= 0.96;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nu = (x - cx) / hw; // -1 left sunlit edge .. +1 right shaded side
          const b = bayer(x, y);
          // Flat cut cross-section edge cap at top end of leg
          if (y < 26 + dy) {
            px(x, y, y < 22 + dy ? PAPER : (b < 0.35 ? INK : PAPER));
            continue;
          }
          // Bright sunlit fur rim highlight along the left edge
          if (nu < -0.58) {
            px(x, y, PAPER);
            continue;
          }
          // Delicate directional woodcut deer-fur hair strokes running along leg axis
          const fur = Math.sin((x + y * 0.42) * 0.85);
          let dens = 0.22 + (nu + 0.5) * 0.32 + (y > 76 + dy ? 0.14 : 0);
          if (fur > 0.62 && nu > -0.35) dens += 0.18;
          px(x, y, b < dens ? INK : PAPER);
        }
      }

      // Small rear dewclaw spur jutting sharply out on the right side of the ankle
      poly([
        [89, 76 + dy], [99, 80 + dy], [97, 88 + dy], [87, 85 + dy]
      ], (x, y) => y < 80 + dy ? PAPER : INK);
      line(90, 77 + dy, 98, 81 + dy, PAPER, 1);
    }, INK, 3);

    // Bold glossy dark cloven hoof clearly divided into TWO sleek pointed forward-angled toes!
    part(() => {
      // Left front pointed toe (sweeping gracefully forward-left)
      poly([
        [52, 92 + dy], [67, 92 + dy], [63, 121 + dy], [42, 118 + dy], [46, 102 + dy]
      ], (x, y) => {
        const b = bayer(x, y);
        if (x >= 49 && x <= 54 && y > 96 + dy && y < 113 + dy) return PAPER;
        if (x < 48 && y > 103 + dy && y < 116 + dy) return PAPER;
        return b < 0.88 ? INK : PAPER;
      });
      // Right rear pointed toe (slightly behind, clearly split by deep white V-notch!)
      poly([
        [71, 92 + dy], [87, 91 + dy], [85, 118 + dy], [70, 121 + dy]
      ], (x, y) => {
        const b = bayer(x, y);
        if (x >= 73 && x <= 77 && y > 96 + dy && y < 111 + dy) return PAPER;
        return b < 0.90 ? INK : PAPER;
      });
      // Crisp bright white vertical V-cleft separating the two cloven toes cleanly!
      poly([[66, 94 + dy], [71, 94 + dy], [70, 121 + dy], [62, 121 + dy]], PAPER);
      line(68, 95 + dy, 66, 121 + dy, INK, 1);
      // Dark coronet fur fringe rim separating leg fur from glossy hoof keratin
      line(49, 92 + dy, 88, 91 + dy, INK, 2);
    }, INK, 3);

    // Tiny impact burst ticks & 1-bit light grain sparkles jumping out on each crisp tap
    if (tapGlow > 0.15) {
      for (const [tx, ty, dx, dy2] of [
        [42, 115, -9, -5],
        [45, 108, -7, -8],
        [92, 115, 9, -5],
        [90, 107, 7, -8]
      ]) {
        line(tx, ty, tx + dx * tapGlow, ty + dy2 * tapGlow, INK, 2);
      }
      star(37, 105, Math.round(6 * tapGlow));
      star(98, 106, Math.round(6 * tapGlow));
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deer_cloven_hoof_mono;
},
function(){
const smart_plant_grow_lamp_mono = (() => {
  // 輪っか灯の卓上植物育成ライト　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Subtle ground contact shadow beneath terracotta pot
    oval(73, 134, 28, 4.5, INK);

    // Metallic telescoping vertical grow-lamp pole mounted on the right side
    part(() => {
      // Lower thicker tube anchored inside right soil edge
      rect(101, 66, 7, 36, (x, y) => x < 104 ? PAPER : (bayer(x, y) < 0.55 ? INK : PAPER));
      // Telescopic collar ring joint
      rect(99, 63, 11, 5, (x, y) => y < 65 ? PAPER : INK);
      // Upper slim gleaming inner rod reaching LED halo mount
      rect(102, 28, 5, 36, (x, y) => x < 105 ? PAPER : (bayer(x, y) < 0.45 ? INK : PAPER));
      // Tiny mount knuckle joining rod to halo ring rim
      oval(105, 29, 5.5, 4.5, PAPER);
    }, INK, 2);

    // Round terracotta ceramic pot with flared rim collar & stippled dark soil
    part(() => {
      // Tapered lower clay body
      for (let y = 104; y <= 133; y++) {
        const u = (y - 104) / 29;
        const hw = 24 - u * 6.5;
        for (let x = Math.floor(73 - hw); x <= Math.ceil(73 + hw); x++) {
          const nu = (x - 73) / hw;
          const b = bayer(x, y);
          // Cast shadow right below flared lip
          if (y < 108) {
            px(x, y, b < 0.72 ? INK : PAPER);
            continue;
          }
          // Bright terracotta specular stripe on left cheek
          if (nu < -0.45 && nu > -0.72) {
            px(x, y, PAPER);
            continue;
          }
          let dens = 0.24 + (nu + 0.6) * 0.28 + u * 0.14;
          if (y > 130) dens = 0.78;
          px(x, y, b < dens ? INK : PAPER);
        }
      }
      // Flared upper rim collar band
      for (let y = 93; y <= 105; y++) {
        for (let x = 44; x <= 102; x++) {
          const nu = (x - 73) / 29;
          const b = bayer(x, y);
          if (y < 96) px(x, y, PAPER);
          else if (nu < -0.48 && nu > -0.74) px(x, y, PAPER);
          else px(x, y, b < (0.30 + (nu + 0.5) * 0.26) ? INK : PAPER);
        }
      }
      // Top oval rim edge & dark rich potting soil mound
      oval(73, 93, 29, 7.5, PAPER);
      oval(73, 93, 24, 5.2, (x, y) => bayer(x, y) < 0.80 ? INK : PAPER);
    }, INK, 3);

    // Circular tilted white LED grow-light halo ring floating overhead
    part(() => {
      for (let y = 14; y <= 46; y++) {
        for (let x = 32; x <= 116; x++) {
          const dx = (x - 74) / 38;
          const dy = (y - 30) / 13.5;
          const r = Math.hypot(dx, dy);
          if (r > 1.0 || r < 0.60) continue;
          // Crisp gleaming white underside LED diffuser ring with thin dark top shell edge
          if (dy < -0.15 && r > 0.82) px(x, y, bayer(x, y) < 0.35 ? INK : PAPER);
          else if (r < 0.66) px(x, y, bayer(x, y) < 0.28 ? INK : PAPER);
          else px(x, y, PAPER);
        }
      }
      // Small bright outer bezel accent rim
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2;
        if (Math.sin(a) > 0.2) {
          px(74 + Math.cos(a) * 35, 30 + Math.sin(a) * 12, PAPER);
        }
      }
    }, INK, 3);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.6;
    main.set(baseBuf);

    // Delicate airy halftone light shafts showering down from the halo ring onto the sprout
    for (let y = 41; y <= 88; y++) {
      const u = (y - 41) / 47;
      const hw = 25 + u * 8;
      for (let x = Math.round(74 - hw); x <= Math.round(74 + hw); x++) {
        const dx = (x - 74) / hw;
        const ray = Math.sin(dx * 11 + ph * 0.5) * 0.5 + 0.5;
        // Very sparse clean diagonal stipple shafts so light feels soft & luminous
        if (ray > 0.72 && ((x + y + (t >> 1)) % 5 === 0) && main[y * N + x] === 0) {
          main[y * N + x] = (bayer(x, y) < 0.55) ? PAPER : INK;
        }
      }
    }

    // Tender young two-leaf sprout swaying cheerfully beneath the grow lamp
    const sx = 73 + sway * 0.6;
    part(() => {
      // Curved slender stem
      line(73, 93, sx, 76, PAPER, 4);
      line(73, 93, sx, 76, INK, 1);

      // Left plump rounded leaf
      for (let dy = -12; dy <= 10; dy++) {
        for (let dx = -19; dx <= 2; dx++) {
          const u = (dx + 9.5) / 10.5;
          const v = (dy + 2 - dx * 0.25) / 6.8;
          if (u * u + v * v > 1.0) continue;
          const wx = sx + dx, wy = 75 + dy;
          if (Math.abs(v) < 0.14) px(wx, wy, INK); // midrib vein
          else if (v < -0.25) px(wx, wy, PAPER); // bright lit top surface
          else px(wx, wy, bayer(Math.round(wx), Math.round(wy)) < 0.22 ? INK : PAPER);
        }
      }
      // Right plump rounded leaf
      for (let dy = -12; dy <= 10; dy++) {
        for (let dx = -2; dx <= 19; dx++) {
          const u = (dx - 9.5) / 10.5;
          const v = (dy + 2 + dx * 0.25) / 6.8;
          if (u * u + v * v > 1.0) continue;
          const wx = sx + dx, wy = 75 + dy;
          if (Math.abs(v) < 0.14) px(wx, wy, INK);
          else if (v < -0.25) px(wx, wy, PAPER);
          else px(wx, wy, bayer(Math.round(wx), Math.round(wy)) < 0.28 ? INK : PAPER);
        }
      }
    }, INK, 2);

    // Floating sparkling light motes gently descending inside the halo beam
    for (let i = 0; i < 3; i++) {
      const f = ((t / 48 + i * 0.33) % 1);
      const mx = 56 + i * 17 + Math.sin(f * Math.PI * 2 + i) * 4;
      const my = 44 + f * 38;
      if (f > 0.1 && f < 0.88) {
        star(mx, my, Math.round(4.5 * Math.sin(f * Math.PI)));
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_grow_lamp_mono;
},
function(){
const hot_chestnut_latte_cup_mono = (() => {
  // 栗クリーム絞りのマロンラテ　12fps・40コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Subtle ground shadow beneath mug
    oval(70, 136, 36, 5, INK);

    // Thick cozy rounded ceramic handle on the right
    part(() => {
      for (let y = 80; y <= 128; y++) {
        for (let x = 94; x <= 132; x++) {
          const dx = (x - 101) / 26;
          const dy = (y - 104) / 21;
          const d = Math.hypot(dx, dy);
          if (d >= 0.56 && d <= 1.0 && x > 95) {
            const b = bayer(x, y);
            if (d > 0.84 && y < 102) px(x, y, PAPER);
            else if (d < 0.68 || y > 112) px(x, y, INK);
            else px(x, y, b < 0.66 ? INK : PAPER);
          }
        }
      }
    }, INK, 3);

    // Wide-bellied warm brown ceramic latte mug
    part(() => {
      for (let y = 76; y <= 136; y++) {
        const u = (y - 76) / 60;
        const hw = 37 - Math.pow(u, 2.2) * 9.5;
        for (let x = Math.floor(69 - hw); x <= Math.ceil(69 + hw); x++) {
          const nu = (x - 69) / hw; // -1 left .. +1 right
          const b = bayer(x, y);
          // Ceramic rim thickness edge
          if (y < 80) {
            px(x, y, nu < 0.35 ? PAPER : (b < 0.38 ? INK : PAPER));
            continue;
          }
          // Bright pale decorative belly band across center of mug
          if (y >= 103 && y <= 109) {
            px(x, y, (y === 103 || y === 109) ? INK : (nu < 0.35 ? PAPER : (b < 0.25 ? INK : PAPER)));
            continue;
          }
          // Tall glossy ceramic highlight reflection stripe on left cheek
          if (nu > -0.74 && nu < -0.50 && y > 84 && y < 126) {
            px(x, y, PAPER);
            continue;
          }
          // Thin reflected highlight rim on far right edge
          if (nu > 0.84 && nu < 0.92 && y > 84 && y < 128) {
            px(x, y, PAPER);
            continue;
          }
          // Deep warm brown stoneware woodcut engraving tone
          let dens = 0.56 + (nu + 0.4) * 0.24 + (u > 0.78 ? (u - 0.78) * 1.1 : 0);
          // Cast overhang shadow tucked under rim/cream mound
          if (y < 85) dens += 0.22;
          // Subtle curved potter's turning lines
          if ((y % 5) === 0 && nu > -0.45 && nu < 0.78) dens += 0.14;
          px(x, y, b < dens ? INK : PAPER);
        }
      }
    }, INK, 3);

    // Signature Mont Blanc chestnut cream swirl mound with dramatic curved spiral contour hatching!
    const tiers = [
      { cx: 69, cy: 74, rx: 35.5, ry: 11.5 },
      { cx: 69, cy: 61, rx: 28.5, ry: 10.5 },
      { cx: 69, cy: 49, rx: 20.5, ry: 9.2 },
      { cx: 69, cy: 38, rx: 11.5, ry: 8.5 }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      part(() => {
        for (let y = Math.floor(tr.cy - tr.ry); y <= Math.ceil(tr.cy + tr.ry); y++) {
          for (let x = Math.floor(tr.cx - tr.rx); x <= Math.ceil(tr.cx + tr.rx); x++) {
            const nu = (x - tr.cx) / tr.rx;
            const nv = (y - tr.cy) / tr.ry;
            if (nu * nu + nv * nv > 1.0) continue;
            // Curved spiral twist contour coordinate wrapping seamlessly across each tier
            const spiral = nv + nu * 0.34;
            const contourRib = Math.sin(spiral * 13.0);
            const b = bayer(x, y);

            // Bright crisp top crest ridge
            if (spiral < -0.35 && nu < 0.45) {
              px(x, y, PAPER);
              continue;
            }
            // Curved contour-following woodcut hatch strokes sculpting the Mont Blanc piping!
            if (contourRib > 0.62 && spiral > -0.20) {
              px(x, y, INK);
              continue;
            }
            // Deep shaded crease tucked under the swirl lobe
            if (spiral > 0.56) {
              px(x, y, b < 0.72 ? INK : PAPER);
              continue;
            }
            const dens = Math.max(0.06, 0.22 + (spiral + 0.3) * 0.32 + nu * 0.14);
            px(x, y, b < dens ? INK : PAPER);
          }
        }
        // Subtle curled swirl peak tip on the very top tier
        if (ti === 3) {
          for (let k = 0; k < 8; k++) {
            oval(69 + k * 0.55, 31 - k * 0.65, 4.5 - k * 0.48, 3.2 - k * 0.3, PAPER);
          }
        }
      }, INK, 2);
    }

    // Chunky glossy candied chestnut crumb pieces perched across the cream swirl
    const chestnuts = [
      [50, 69, 4.6, 3.6],
      [81, 66, 4.8, 3.8],
      [63, 56, 4.2, 3.3],
      [78, 52, 4.0, 3.2],
      [65, 42, 3.8, 3.0],
      [91, 71, 3.6, 2.8]
    ];
    for (const [cx, cy, rx, ry] of chestnuts) {
      part(() => {
        oval(cx, cy, rx, ry, (x, y) => {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u + v < -0.2) return PAPER;
          return bayer(x, y) < 0.72 ? INK : PAPER;
        });
      }, INK, 2);
    }

    baseBuf.set(main);
  }

  function drawSteamBead(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.9, (x, y) => {
        return (y - cy) / Math.max(0.5, r) > 0.4 ? (bayer(x, y) < 0.28 ? INK : PAPER) : PAPER;
      });
    }, INK, 2);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    main.set(baseBuf);

    // Slender curling ink-outlined white steam ribbon rising warmly off the chestnut peak
    part(() => {
      for (let s = 0; s <= 22; s++) {
        const u = s / 22;
        const sx = 72 + Math.sin(u * Math.PI * 2.4 + ph) * (3.2 + u * 3.0);
        const sy = 27 - u * 16;
        const r = Math.sin(u * Math.PI) * 2.9;
        if (r >= 0.8 && sy >= 13) oval(sx, sy, r, r * 1.15, PAPER);
      }
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const sx = 86 + Math.cos(u * Math.PI * 2.0 + ph) * 3.0;
        const sy = 38 - u * 20;
        const r = Math.sin(u * Math.PI) * 2.2;
        if (r >= 0.8 && sy >= 15) oval(sx, sy, r, r * 1.15, PAPER);
      }
    }, INK, 2);

    // Tiny cozy sparkles on mug rim and chestnut swirl peak
    star(44, 88, Math.round(6 * Math.max(0, Math.sin(ph))));
    star(88, 42, Math.round(5.5 * Math.max(0, Math.sin(ph + 2.4))));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_chestnut_latte_cup_mono;
},
function(){
const purple_allium_sphere_mono = (() => {
  // 紫のまんまる花火花アリウム　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  // Generate lush Fibonacci golden-angle spherical coordinates for 46 dense starburst florets!
  const florets = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const COUNT = 46;
  for (let i = 0; i < COUNT; i++) {
    const z = 1 - (i / (COUNT - 1)) * 1.92;
    const rad = Math.sqrt(Math.max(0, 1 - z * z));
    const th = goldenAngle * i;
    const nx = Math.cos(th) * rad;
    const ny = Math.sin(th) * rad;
    const nz = z;
    // Keep front-hemisphere and slightly wrapping silhouette florets
    if (nz < -0.25) continue;
    florets.push({
      dx: nx * 31.5,
      dy: ny * 31.5,
      nz,
      rot: i * 0.72,
      petals: (i & 1) ? 6 : 5,
      light: Math.max(0, Math.min(1, -nx * 0.48 - ny * 0.52 + nz * 0.65))
    });
  }
  florets.sort((a, b) => a.nz - b.nz);

  // Draw one sharp radial starburst allium floret in crisp black & white
  function drawFloret(cx, cy, r, rot, petals, light) {
    // Subtle crisp ink backing ring separates adjacent starburst blooms cleanly
    const petalCol = light > 0.34 ? PAPER : (light > 0.16 ? PAPER : INK);
    const edgeCol = light > 0.34 ? INK : (light > 0.16 ? INK : PAPER);

    for (let p = 0; p < petals; p++) {
      const a = rot + p * (Math.PI * 2 / petals);
      const tx = cx + Math.cos(a) * r;
      const ty = cy + Math.sin(a) * r;
      // Thin dark ink outline under bright petals, or bright tip glint on dark shaded florets
      if (light > 0.16) {
        line(cx, cy, tx, ty, INK, 3);
        line(cx, cy, tx, ty, petalCol, 1.5);
      } else {
        line(cx, cy, tx, ty, INK, 3);
        px(tx, ty, PAPER);
        px(cx + Math.cos(a) * (r * 0.7), cy + Math.sin(a) * (r * 0.7), PAPER);
      }
    }
    // Crisp contrasting stamen dot center!
    oval(cx, cy, 1.6, 1.6, edgeCol);
    if (light > 0.58) px(cx, cy, INK);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 7.5;
    main.fill(0);

    const hcx = 78 + sway;
    const hcy = 50 + Math.abs(sway) * 0.25;

    // Grounded arched basal leaves flanking bottom stem base (anchored firmly)
    part(() => {
      // Left curving leaf blade
      for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const lx = 75 - u * 42;
        const ly = 132 - Math.sin(u * Math.PI) * 20 + u * 2;
        const w = 6.2 * Math.sin(u * Math.PI * 0.85) + 1.0;
        for (let dy = -w; dy <= w; dy++) {
          const v = dy / Math.max(0.5, w);
          if (v < -0.25) px(lx, ly + dy, PAPER);
          else if (Math.abs(v) < 0.14) px(lx, ly + dy, INK);
          else px(lx, ly + dy, bayer(Math.round(lx), Math.round(ly + dy)) < 0.42 ? INK : PAPER);
        }
      }
      // Right curving leaf blade
      for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const rx = 81 + u * 42;
        const ry = 132 - Math.sin(u * Math.PI) * 19 + u * 2;
        const w = 6.0 * Math.sin(u * Math.PI * 0.85) + 1.0;
        for (let dy = -w; dy <= w; dy++) {
          const v = dy / Math.max(0.5, w);
          if (v < -0.28) px(rx, ry + dy, PAPER);
          else if (Math.abs(v) < 0.14) px(rx, ry + dy, INK);
          else px(rx, ry + dy, bayer(Math.round(rx), Math.round(ry + dy)) < 0.56 ? INK : PAPER);
        }
      }
    }, INK, 2);

    // Gracefully flexing slender stem connecting anchored base to swaying flower globe
    part(() => {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const sx = 78 + sway * u * u;
        const sy = 134 - u * (134 - (hcy + 26));
        const hw = 4.2 - u * 0.7;
        for (let dx = -hw; dx <= hw; dx++) {
          if (dx < -0.5) px(sx + dx, sy, PAPER);
          else px(sx + dx, sy, bayer(Math.round(sx + dx), Math.round(sy)) < 0.45 ? INK : PAPER);
        }
      }
    }, INK, 2);

    // Spherical dark-cored umbel base giving fireworks florets rich 3D volume
    part(() => {
      oval(hcx, hcy, 33.5, 33.5, (x, y) => {
        const u = (x - hcx) / 33.5, v = (y - hcy) / 33.5;
        const l = -0.55 * u - 0.60 * v + 0.35;
        if (l > 0.65) return bayer(x, y) < 0.25 ? INK : PAPER;
        return bayer(x, y) < (0.94 - Math.max(0, l) * 0.50) ? INK : PAPER;
      });
    }, INK, 2);

    // Outer spiky starburst petal corona ringing the silhouette cleanly!
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2 + sway * 0.015;
      const sx = hcx + Math.cos(a) * 32.5;
      const sy = hcy + Math.sin(a) * 32.5;
      const topSide = -Math.cos(a) * 0.4 - Math.sin(a) * 0.6;
      drawFloret(sx, sy, 5.2, a, 5, topSide > -0.1 ? 0.65 : 0.25);
    }

    // Dense Fibonacci-packed starburst florets sculpted across the entire 3D sphere
    for (const fl of florets) {
      drawFloret(hcx + fl.dx, hcy + fl.dy, 5.6 + fl.nz * 1.4, fl.rot, fl.petals, fl.light);
    }

    // Crisp floating pollen sparkles dancing gently around the swaying fireworks flower
    star(hcx - 40, hcy - 22, Math.round(6.5 * Math.max(0, Math.sin(ph))));
    star(hcx + 41, hcy - 18, Math.round(6.0 * Math.max(0, Math.sin(ph + 2.3))));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return purple_allium_sphere_mono;
}
]);

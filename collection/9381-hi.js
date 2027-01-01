window.pixelBatch("9381-hi",[
function(){
const play_hanafuda_card_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const spLayer = new Uint32Array(N * N);

  const CW = 88, CH = 122;
  const staticCard = new Uint32Array(CW * CH);
  const cardBuf = new Uint32Array(CW * CH);
  const sunMask = new Uint8Array(CW * CH);
  const innerMask = new Uint8Array(CW * CH);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#1a1020"),
    BK0: hex("#100b14"), BK1: hex("#1e1726"), BK2: hex("#31273d"), BK3: hex("#4d405c"), BK4: hex("#726282"),
    ED0: hex("#6e5d52"), ED1: hex("#9e8a78"), ED2: hex("#cbb89e"), ED3: hex("#efe1c8"), ED4: hex("#faf2e0"),
    SKY0: hex("#dfd0b2"), SKY1: hex("#ede0c2"), SKY2: hex("#f7edd4"), SKY3: hex("#fcf6e6"), SKY4: hex("#fffdf6"),
    HAL0: hex("#efb088"), HAL1: hex("#f6c9a2"), HAL2: hex("#fbe1c2"),
    SUN0: hex("#7c0d20"), SUN1: hex("#aa1526"), SUN2: hex("#d92732"), SUN3: hex("#f5463a"), SUN4: hex("#ff774e"), SUN5: hex("#ffba78"), SUN6: hex("#ffe6b0"),
    TRK0: hex("#261214"), TRK1: hex("#422119"), TRK2: hex("#693723"), TRK3: hex("#945432"), TRK4: hex("#bd7949"), TRK5: hex("#dda26f"),
    MOSS0: hex("#1a3b20"), MOSS1: hex("#34632c"),
    PN0: hex("#0c241d"), PN1: hex("#143f2a"), PN2: hex("#1f6038"), PN3: hex("#358943"), PN4: hex("#5db54e"), PN5: hex("#96d462"), PN6: hex("#cce889"),
    CRW0: hex("#a5b2c9"), CRW1: hex("#c9d4e6"), CRW2: hex("#e8eff7"), CRW3: hex("#ffffff"),
    CRB0: hex("#14111f"), CRB1: hex("#29253b"), CRB2: hex("#47425e"), CRB3: hex("#6d6887"),
    BK_T0: hex("#965f19"), BK_T1: hex("#cc8d29"), BK_T2: hex("#f2c249"), BK_T3: hex("#ffe896"),
    GLD0: hex("#d99a26"), GLD1: hex("#ffe066"), GLD2: hex("#fff7cc"), WHT: hex("#ffffff")
  };

  function cpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < CW && y < CH) staticCard[y * CW + x] = col;
  }
  function cline(x0, y0, x1, y1, col, r = 0.5) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.6) cpx(x, y, col);
      else {
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) cpx(x + dx, y + dy, col);
        }
      }
    }
  }
  function ccap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        if (x < 0 || y < 0 || x >= CW || y >= CH) continue;
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          cpx(x, y, fn(x, y, ex / w, ey / w, s));
        }
      }
    }
  }
  function cpoly(pts, fn) {
    let lo = CH, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(0, Math.floor(lo)); y <= Math.min(CH - 1, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.floor(xs[i])); x <= Math.min(CW - 1, Math.ceil(xs[i + 1])); x++) {
          const col = fn(x, y);
          if (col) staticCard[y * CW + x] = col;
        }
      }
    }
  }

  function pineFan(cx, cy, r, a0, a1, nSpikes) {
    // Rich dark needle fan silhouette bed
    for (let i = 0; i < nSpikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, nSpikes - 1));
      const rr = r * (0.9 + hash2(Math.round(cx) + i, Math.round(cy)) * 0.22);
      const ex = cx + Math.cos(a) * rr, ey = cy + Math.sin(a) * rr;
      cline(cx, cy + 1.5, ex, ey + 1.5, C.PN0, 1.3);
    }
    // Mid emerald needles
    for (let i = 0; i < nSpikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, nSpikes - 1));
      const rr = r * (0.88 + hash2(Math.round(cx) + i * 3, Math.round(cy) + 7) * 0.22);
      const ex = cx + Math.cos(a) * rr, ey = cy + Math.sin(a) * rr;
      const baseCol = Math.sin(a) < -0.5 ? C.PN3 : Math.sin(a) < 0 ? C.PN2 : C.PN1;
      cline(cx, cy, ex, ey, baseCol, 0.7);
      // Warm sunlit mid-tip highlight along upper arc
      const mx0 = cx + Math.cos(a) * (rr * 0.35), my0 = cy + Math.sin(a) * (rr * 0.35);
      const mx1 = cx + Math.cos(a) * (rr * 0.85), my1 = cy + Math.sin(a) * (rr * 0.85);
      const up = Math.sin(a) < -0.25 && Math.cos(a) < 0.65;
      cline(mx0, my0, mx1, my1, up ? C.PN4 : C.PN3, 0.5);
      if (up && (i % 2 === 0)) {
        cline(mx1, my1, ex, ey, Math.sin(a) < -0.68 ? C.PN6 : C.PN5, 0.5);
      } else if (i % 3 === 1) {
        cpx(ex, ey, C.PN4);
      }
    }
    // Woody needle collar sheath
    ccap(cx, cy + 1.2, cx, cy - 0.5, 2.8, 2.2, (x, y, u, v) => v < 0 ? C.TRK3 : C.TRK1);
  }

  function drawBarkLine(x0, y0, x1, y1, r0, r1) {
    ccap(x0, y0, x1, y1, r0, r1, (x, y, u, v, s) => {
      const n = snoise(x * 0.45, y * 0.32);
      const d = bayer(x, y);
      const l = -0.45 * u - 0.72 * v + (n - 0.5) * 0.65 + (d - 0.5) * 0.14;
      if (l > 0.62) return C.TRK5;
      if (l > 0.35) return C.TRK4;
      if (l > 0.08) return C.TRK3;
      if (l > -0.22) return C.TRK2;
      if (l > -0.52) return C.TRK1;
      return C.TRK0;
    });
  }

  function drawCrane() {
    // Soaring red-crowned crane (tsuru) flying gracefully toward the upper-left red sun
    const ox = 25, oy = 33;

    // Far sweeping upper wing (raised high)
    const backWing = [[ox + 23, oy + 18], [ox + 27, oy + 9], [ox + 33, oy + 2], [ox + 42, oy + 0], [ox + 48, oy + 4], [ox + 43, oy + 12], [ox + 33, oy + 19]];
    cpoly(backWing, (x, y) => {
      const dx = x - (ox + 23), dy = y - (oy + 18);
      // Black primary feather tips along trailing right/top edge
      if (x > ox + 40 || (x > ox + 35 && y < oy + 6)) {
        const rib = ((x + y * 2) % 4 === 0);
        return rib ? C.CRB2 : x > ox + 44 ? C.CRB0 : C.CRB1;
      }
      const f = ((x - y * 0.5) % 4 + 4) % 4;
      if (f < 0.7 && dx > 6) return C.CRW0;
      return dy < -10 ? C.CRW3 : dy < -4 ? C.CRW2 : C.CRW1;
    });
    // Crisp dark feather outline around far wing
    for (let i = 0; i < backWing.length; i++) {
      const a = backWing[i], b = backWing[(i + 1) % backWing.length];
      cline(a[0], a[1], b[0], b[1], i >= 2 && i <= 4 ? C.CRB0 : C.CRB2, 0.55);
    }

    // Trailing slender black crane legs extending back-right
    cline(ox + 34, oy + 27, ox + 51, oy + 36, C.CRB0, 0.9);
    cline(ox + 34, oy + 26.5, ox + 51, oy + 35.5, C.CRB2, 0.45);
    cline(ox + 32, oy + 29, ox + 48, oy + 39, C.CRB0, 0.9);
    cline(ox + 32, oy + 28.5, ox + 48, oy + 38.5, C.CRB1, 0.45);

    // Sleek outstretched S-curve neck & plump oval body
    ccap(ox + 33, oy + 24, ox + 17, oy + 20, 5.5, 6.2, (x, y, u, v) => {
      const l = -0.3 * u - 0.85 * v + 0.25;
      const tex = hash2(x, y) * 0.08;
      return l + tex > 0.62 ? C.CRW3 : l + tex > 0.25 ? C.CRW2 : l > -0.15 ? C.CRW1 : C.CRW0;
    });
    // Neck arching gracefully forward left
    ccap(ox + 17, oy + 20, ox + 6, oy + 17, 3.2, 2.5, (x, y, u, v) => v < -0.15 ? C.CRW3 : v < 0.35 ? C.CRW2 : C.CRW0);
    // Crisp dark crane throat stripe on lower neck
    ccap(ox + 16, oy + 21, ox + 7, oy + 18.5, 1.5, 1.3, (x, y, u, v) => v < 0 ? C.CRB2 : C.CRB0);
    // Graceful pointed head
    ccap(ox + 6, oy + 16.5, ox + 3.5, oy + 16.2, 2.7, 2.3, (x, y, u, v) => v < 0 ? C.CRW3 : C.CRW1);
    // Signature red crown cap
    ccap(ox + 4.8, oy + 14.5, ox + 6.8, oy + 14.8, 1.3, 1.2, () => C.SUN3);
    cpx(ox + 5.2, oy + 14.2, C.SUN4);
    // Tiny dark glossy eye + white speck
    cpx(ox + 4, oy + 16, C.CRB0);
    // Slender warm-gold crane beak pointing toward the red sun
    cline(ox + 1.5, oy + 16.4, ox - 5.2, oy + 17.6, C.BK_T1, 0.7);
    cline(ox + 1.5, oy + 15.9, ox - 4.8, oy + 17.1, C.BK_T3, 0.45);
    cpx(ox - 5, oy + 17.4, C.BK_T0);

    // Classic black tail bustle plumes
    const tailPts = [[ox + 30, oy + 22], [ox + 39, oy + 24], [ox + 42, oy + 29], [ox + 35, oy + 30], [ox + 29, oy + 27]];
    cpoly(tailPts, (x, y) => ((x - y) % 3 === 0) ? C.CRB2 : y > oy + 26 ? C.CRB0 : C.CRB1);

    // Foreground wide arched wing sweeping up-left-center (rich layered plumage!)
    const fWing = [[ox + 15, oy + 21], [ox + 8, oy + 13], [ox + 0, oy + 8], [ox - 4, oy + 9], [ox + 1, oy + 16], [ox + 8, oy + 21], [ox + 18, oy + 24]];
    const fWingUp = [[ox + 22, oy + 19], [ox + 24, oy + 11], [ox + 16, oy + 4], [ox + 6, oy + 3], [ox + 2, oy + 7], [ox + 8, oy + 14], [ox + 16, oy + 21]];
    cpoly(fWingUp, (x, y) => {
      if (x < ox + 8 && y < oy + 10) return ((x + y) % 3 === 0) ? C.CRB2 : C.CRB0;
      const band = Math.floor((oy + 22 - y) / 3.5);
      if (band >= 3) return x < ox + 11 ? C.CRB1 : C.CRW2;
      return ((x - y * 0.6) % 4 + 4) % 4 < 0.7 ? C.CRW0 : y < oy + 12 ? C.CRW3 : C.CRW2;
    });
    // Crisp sculpted foreground lower wing curve hugging body
    const wingLow = [[ox + 13, oy + 19], [ox + 24, oy + 16], [ox + 34, oy + 19], [ox + 36, oy + 25], [ox + 26, oy + 27], [ox + 14, oy + 25]];
    cpoly(wingLow, (x, y) => {
      const feather = Math.sin((x - ox) * 0.9 + (y - oy) * 0.4);
      if (x > ox + 30) return feather > 0 ? C.CRB2 : C.CRB0;
      if (y < oy + 20) return C.CRW3;
      if (y > oy + 24) return C.CRW0;
      return feather > 0.35 ? C.CRW3 : feather > -0.35 ? C.CRW2 : C.CRW1;
    });
    // Subtle dark outer ink line separating white wings cleanly from cream sky
    for (let i = 0; i < wingLow.length; i++) {
      const a = wingLow[i], b = wingLow[(i + 1) % wingLow.length];
      cline(a[0], a[1], b[0], b[1], i >= 3 ? C.CRB1 : C.CRB3, 0.5);
    }
    for (let i = 0; i < fWingUp.length; i++) {
      const a = fWingUp[i], b = fWingUp[(i + 1) % fWingUp.length];
      cline(a[0], a[1], b[0], b[1], C.CRB1, 0.5);
    }
    // Delicate black feather tips radiating at wing apex
    cline(ox + 6, oy + 4, ox + 0, oy + 4, C.CRB0, 0.7);
    cline(ox + 5, oy + 6, ox - 1, oy + 7, C.CRB0, 0.7);
    cline(ox + 4, oy + 8, ox + 0, oy + 10, C.CRB1, 0.6);
    void fWing;
  }

  function bakeStaticCard() {
    const sunX = 29, sunY = 30, sunR = 17.5;
    // 1. Cream washi paper background with fine horizontal fibers & subtle warm aging
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const inner = x >= 6 && x < CW - 6 && y >= 6 && y < CH - 6;
        if (!inner) continue;
        innerMask[y * CW + x] = 1;
        const grad = (y / CH) * 0.62 + (x / CW) * 0.38;
        const fiber = snoise(x * 0.14, y * 0.78) * 0.12 + snoise(x * 0.6, y * 0.18) * 0.06;
        const speck = hash2(x, y) > 0.992 ? -0.14 : 0;
        const v = grad + fiber + speck + (bayer(x, y) - 0.5) * 0.16;
        let col = v < 0.25 ? C.SKY4 : v < 0.54 ? C.SKY3 : v < 0.78 ? C.SKY2 : v < 0.94 ? C.SKY1 : C.SKY0;

        // Warm soft halo ring behind red sun
        const d = Math.hypot(x - sunX, y - sunY);
        if (d < 29 && d >= sunR) {
          const ht = (d - sunR) / (29 - sunR);
          if (ht + bayer(x, y) * 0.34 < 0.64) {
            col = ht < 0.32 ? C.HAL0 : ht < 0.65 ? C.HAL1 : C.HAL2;
          }
        }
        staticCard[y * CW + x] = col;
      }
    }

    // 2. Radiant red sun disc (woodblock vermilion with curved warmth)
    for (let y = 6; y < CH - 6; y++) {
      for (let x = 6; x < CW - 6; x++) {
        const dx = x - sunX, dy = y - sunY;
        const d2 = dx * dx + dy * dy;
        if (d2 <= sunR * sunR) {
          sunMask[y * CW + x] = 1;
          const d = Math.sqrt(d2) / sunR;
          const nx = dx / sunR, ny = dy / sunR;
          const nz = Math.sqrt(Math.max(0, 1 - d * d));
          const lit = -0.45 * nx - 0.55 * ny + 0.68 * nz + (snoise(x * 0.22, y * 0.22) - 0.5) * 0.10;
          const v = lit + (bayer(x, y) - 0.5) * 0.12;
          let col = C.SUN2;
          if (v > 0.92) col = C.SUN6;
          else if (v > 0.78) col = C.SUN5;
          else if (v > 0.60) col = C.SUN4;
          else if (v > 0.38) col = C.SUN3;
          else if (v > 0.16) col = C.SUN2;
          else if (v > -0.04) col = C.SUN1;
          else col = C.SUN0;
          if (d > 0.93 && nx > -0.1 && ny > -0.1) col = C.SUN1;
          staticCard[y * CW + x] = col;
        }
      }
    }

    // 3. Rolling dark-earth hanafuda hillside along bottom with textured moss tufts
    for (let y = 88; y < CH - 6; y++) {
      for (let x = 6; x < CW - 6; x++) {
        const edge = 98 - Math.round(7.5 * Math.sin((x - 4) * 0.055) + 4.8 * Math.cos((x - 22) * 0.075));
        if (y >= edge) {
          const dy = y - edge;
          const n = snoise(x * 0.35, y * 0.35);
          if (dy === 0) staticCard[y * CW + x] = n > 0.45 ? C.MOSS1 : C.PN2;
          else if (dy < 3) staticCard[y * CW + x] = n > 0.52 ? C.MOSS0 : C.PN1;
          else if (dy < 7) staticCard[y * CW + x] = bayer(x, y) > 0.5 ? C.PN0 : C.MOSS0;
          else staticCard[y * CW + x] = bayer(x, y) > 0.35 ? C.BK0 : C.PN0;
        }
      }
    }

    // 4. Gnarled pine trunk & sweeping horizontal boughs
    drawBarkLine(13, 114, 21, 93, 9.5, 7.6);
    drawBarkLine(20, 95, 38, 82, 7.0, 5.4);
    drawBarkLine(37, 82, 62, 75, 5.0, 3.6);
    drawBarkLine(61, 75, 77, 70, 3.4, 2.2);
    drawBarkLine(22, 99, 44, 96, 6.2, 4.6);
    drawBarkLine(43, 96, 69, 91, 4.4, 2.8);
    drawBarkLine(19, 108, 30, 105, 5.0, 3.2);
    // Warm mossy root knots & bark crevices
    cline(16, 106, 22, 96, C.TRK5, 0.7);
    cline(24, 92, 36, 83, C.TRK5, 0.6);
    cline(18, 101, 20, 97, C.TRK0, 1.0);
    cline(31, 86, 33, 84, C.TRK0, 1.0);
    cline(48, 79, 50, 77, C.TRK0, 0.9);
    cline(36, 97, 39, 97, C.MOSS1, 0.9);
    cline(54, 93, 56, 92, C.TRK5, 0.5);

    // 5. Layered radiating green pine needle fans (matsu!)
    pineFan(18, 85, 16.5, Math.PI * 0.96, Math.PI * 2.02, 19);
    pineFan(39, 73, 18.0, Math.PI * 0.95, Math.PI * 2.05, 21);
    pineFan(66, 69, 15.5, Math.PI * 0.98, Math.PI * 2.08, 18);
    pineFan(35, 97, 15.0, Math.PI * 1.00, Math.PI * 2.00, 17);
    pineFan(60, 92, 17.5, Math.PI * 0.98, Math.PI * 2.02, 20);
    pineFan(75, 84, 13.5, Math.PI * 1.06, Math.PI * 1.78, 14);
    pineFan(14, 101, 12.5, Math.PI * 1.24, Math.PI * 2.00, 13);
    pineFan(48, 83, 12.5, Math.PI * 1.04, Math.PI * 1.98, 14);

    // 6. Soaring red-crowned crane silhouette with crisp layered feathers
    drawCrane();

    // 7. Re-stamp thick lacquered black hanafuda outer folded border with bevels
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const corner = (x < 2 && y < 2) || (x >= CW - 2 && y < 2) || (x < 2 && y >= CH - 2) || (x >= CW - 2 && y >= CH - 2);
        if (corner && ((x === 0 || x === CW - 1) && (y === 0 || y === CH - 1))) { staticCard[y * CW + x] = 0; continue; }
        const border = x < 6 || x >= CW - 6 || y < 6 || y >= CH - 6;
        if (border) {
          let col = C.BK2;
          if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) col = C.BK0;
          else if (y === 1 && x < CW - 3) col = C.BK4;
          else if (y === 2 && x > 1 && x < CW - 3) col = C.BK3;
          else if (x === 1 && y < CH - 3) col = C.BK4;
          else if (x === 2 && y > 1 && y < CH - 3) col = C.BK3;
          else if (x === CW - 2 || y === CH - 2) col = C.BK0;
          else if (x === CW - 3 || y === CH - 3) col = C.BK1;
          else if (x === 5 || y === 5 || x === CW - 6 || y === CH - 6) col = C.BK0;
          staticCard[y * CW + x] = col;
        }
      }
    }
    // Crisp inner gold-aged recessed crease along the border lip
    for (let x = 6; x < CW - 6; x++) {
      if (staticCard[6 * CW + x] === C.SKY4 || staticCard[6 * CW + x] === C.SKY3) staticCard[6 * CW + x] = C.SKY0;
      if (staticCard[7 * CW + x] === C.SKY4) staticCard[7 * CW + x] = C.SKY2;
    }
    for (let y = 6; y < CH - 6; y++) {
      if (staticCard[y * CW + 6] === C.SKY4 || staticCard[y * CW + 6] === C.SKY3) staticCard[y * CW + 6] = C.SKY0;
    }
  }
  bakeStaticCard();

  const sunBright = mix(C.SUN3, C.SUN6, 0.35);
  const skyGlint = mix(C.SKY3, C.WHT, 0.85);
  const sunGlint = mix(C.SUN4, C.WHT, 0.5);
  const pnGlint = mix(C.PN3, C.PN6, 0.45);

  function buildDynamicCard(pulse, shinePos) {
    cardBuf.set(staticCard);
    // Warm sunlit breathing inside red sun + subtle glowing rim
    const sunX = 29, sunY = 30;
    if (pulse > 0.15) {
      const lim = Math.floor(sunY + 19);
      for (let y = 11; y < lim; y++) {
        for (let x = 10; x < 48; x++) {
          const i = y * CW + x;
          if (!sunMask[i]) continue;
          const d = Math.hypot(x - sunX + 5, y - sunY + 5);
          if (d < 8 + pulse * 3 && bayer(x, y) < pulse * 0.55) {
            cardBuf[i] = d < 4.5 ? C.SUN6 : sunBright;
          }
        }
      }
    }
    // Crisp diagonal gloss sheen gliding across card lacquer
    if (shinePos > -26 && shinePos < 142) {
      for (let y = 6; y < CH - 6; y++) {
        for (let x = 6; x < CW - 6; x++) {
          const d = Math.abs((x + y * 0.56) - shinePos);
          if (d < 5.2) {
            const i = y * CW + x;
            const cur = cardBuf[i];
            if (sunMask[i] && d < 3.0) cardBuf[i] = sunGlint;
            else if (cur === C.SKY1 || cur === C.SKY2 || cur === C.SKY3 || cur === C.HAL2) cardBuf[i] = d < 2.8 ? C.SKY4 : skyGlint;
            else if ((cur === C.PN2 || cur === C.PN3) && d < 2.2) cardBuf[i] = pnGlint;
          }
        }
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GLD0 : Math.abs(i) > r * 0.55 ? C.GLD1 : C.GLD2;
      if (cx + i >= 4 && cx + i < N - 4) spLayer[cy * N + (cx + i)] = col;
      if (cy + i >= 4 && cy + i < N - 4) spLayer[(cy + i) * N + cx] = col;
    }
    if (r >= 4) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) spLayer[(cy + dy) * N + (cx + dx)] = C.GLD1;
    }
    if (r >= 7) {
      for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) spLayer[(cy + dy) * N + (cx + dx)] = C.GLD0;
    }
    spLayer[cy * N + cx] = C.WHT;
  }

  function outlineMerge(src, dst, edgeCol) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edgeCol;
      }
    }
  }

  function renderCard(t) {
    main.fill(0);
    layer.fill(0);
    spLayer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const angle = Math.sin(ph) * 0.085 - 0.035;
    const bobY = Math.round(Math.sin(ph * 2) * 2.5);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const shinePos = ((t % 48) / 48) * 196 - 32;

    buildDynamicCard(pulse, shinePos);

    const cx = 79, cy = 81 + bobY;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const x0 = 18, x1 = 148, y0 = 10, y1 = 154;

    // 3D stacked laminated card thickness (back black fold, cream washi core, bevel lip)
    const layers = [
      { ox: 7, oy: 6, col: C.BK0 },
      { ox: 6, oy: 5, col: C.ED1 },
      { ox: 5, oy: 4, col: C.ED2 },
      { ox: 4, oy: 3, col: C.ED3 },
      { ox: 3, oy: 2, col: C.ED4 },
      { ox: 2, oy: 1, col: C.BK1 }
    ];
    for (let L = 0; L < layers.length; L++) {
      const { ox, oy, col } = layers[L];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - ox) - cx, dy = (y - oy) - cy;
          const u = Math.round(dx * ca + dy * sa + CW * 0.5);
          const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
          if (u >= 0 && u < CW && v >= 0 && v < CH && staticCard[v * CW + u]) {
            layer[y * N + x] = (L >= 1 && L <= 4 && y > cy + 28) ? C.ED1 : col;
          }
        }
      }
    }
    // Front rotated hanafuda face
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH) {
          const c = cardBuf[v * CW + u];
          if (c) layer[y * N + x] = c;
        }
      }
    }
    // Firm 2px shadow outline bottom-right, 1px crisp dark chromatic outline top-left
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = C.K;
        else if (layer[i - 2] || layer[i - N * 2] || layer[i - N - 1]) main[i] = C.K;
      }
    }

    // Floating warm golden sparkle stars around upper corners
    const r1 = [0, 2, 4, 6, 8, 5, 2, 0][Math.floor(((t + 4) % 48) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 26) % 48) / 6)];
    if (r1 > 0) star(27, 29 + bobY, r1);
    if (r2 > 0) star(136, 41 - bobY, r2);
    outlineMerge(spLayer, main, C.K);
  }

  return function(frame = 0) {
    renderCard(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_hanafuda_card_hi;
},
function(){
const play_karuta_cards_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const spLayer = new Uint32Array(N * N);

  const CW = 74, CH = 102;
  const cardBack = new Uint32Array(CW * CH);
  const cardFront = new Uint32Array(CW * CH);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#1a1724"),
    GR0: hex("#0e2b20"), GR1: hex("#174732"), GR2: hex("#246e46"), GR3: hex("#3b9659"), GR4: hex("#66c473"), GR5: hex("#a3e39d"),
    P0: hex("#c4cfc8"), P1: hex("#dce4dc"), P2: hex("#eef2ea"), P3: hex("#f7f9f2"), P4: hex("#fffdf8"),
    SH0: hex("#85998c"), SH1: hex("#a3b5a9"),
    ED0: hex("#88998f"), ED1: hex("#b3c2b8"), ED2: hex("#d9e3db"), ED3: hex("#eef2ec"),
    GLD_L: hex("#d4bc85"), GLD_D: hex("#b0945d"),
    PCH0: hex("#942449"), PCH1: hex("#c73c61"), PCH2: hex("#e86684"), PCH3: hex("#ff96ab"), PCH4: hex("#ffc4cd"), PCH5: hex("#ffece8"), PCH6: hex("#fff8f5"),
    LF0: hex("#143f27"), LF1: hex("#266b3a"), LF2: hex("#499e4e"), LF3: hex("#7ec964"), LF4: hex("#bce88e"),
    TW0: hex("#331814"), TW1: hex("#572c20"), TW2: hex("#824932"), TW3: hex("#b06e4d"),
    BR0: hex("#2c401a"), BR1: hex("#4a6b28"), BR2: hex("#70993a"), BR3: hex("#9ec752"), BR4: hex("#cce67e"),
    BL0: hex("#dfd8bd"), BL1: hex("#f2edd5"), BL2: hex("#fffce8"),
    BK0: hex("#8f5414"), BK1: hex("#c98824"), BK2: hex("#f0be4a"), BK3: hex("#ffe68a"),
    BM0: hex("#bd3d6d"), BM1: hex("#eb6e98"), BM2: hex("#ffa6c4"), BM3: hex("#ffdae6"),
    GLD0: hex("#d9961e"), GLD1: hex("#ffe05c"), GLD2: hex("#fff7cc"), WHT: hex("#ffffff")
  };

  function pxTo(buf, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < CW && y < CH) buf[y * CW + x] = col;
  }
  function discTo(buf, cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) pxTo(buf, x, y, c);
        }
      }
    }
  }
  function capTo(buf, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) pxTo(buf, x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), s));
      }
    }
  }
  function lineTo(buf, x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) pxTo(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function addStickerEdge(buf, y0, y1, x0, x1, pred, edgeCol) {
    const snap = buf.slice();
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * CW + x;
        if (pred(snap[i])) continue;
        if (pred(snap[i - 1]) || pred(snap[i + 1]) || pred(snap[i - CW]) || pred(snap[i + CW])) {
          buf[i] = edgeCol;
        }
      }
    }
  }

  function initFrame(buf) {
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const outerCorner = (x === 0 || x === CW - 1) && (y === 0 || y === CH - 1);
        if (outerCorner) { buf[y * CW + x] = 0; continue; }
        const border = x < 6 || x >= CW - 6 || y < 6 || y >= CH - 6;
        if (border) {
          let col = C.GR2;
          const weave = ((x + y) % 3 === 0) ? 0.08 : 0;
          if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) col = C.GR0;
          else if (y === 1 && x < CW - 2) col = C.GR5;
          else if (y === 2 && x > 1 && x < CW - 3) col = C.GR4;
          else if (x === 1 && y < CH - 2) col = C.GR4;
          else if (x === 2 && y > 1 && y < CH - 3) col = C.GR3;
          else if (x >= CW - 2 || y >= CH - 2) col = C.GR0;
          else if (x === CW - 3 || y === CH - 3) col = C.GR1;
          else if (x === 5 || y === 5 || x === CW - 6 || y === CH - 6) col = C.GR0;
          else col = (weave > 0 && x < CW - 12 && y < CH - 12) ? C.GR3 : C.GR2;
          // Crisp corner fold miters
          const miter = (x === y || x + y === CW - 1 || (CH - 1 - y) === x || (CH - 1 - y) === (CW - 1 - x));
          if (miter && x >= 1 && x <= 5) col = C.GR0;
          if (miter && x >= CW - 6 && x <= CW - 2) col = C.GR0;
          buf[y * CW + x] = col;
        } else {
          // Cream Japanese washi karuta face with delicate paper fiber texture
          const g = (x / CW) * 0.35 + (y / CH) * 0.65;
          const f = snoise(x * 0.3, y * 0.7) * 0.14 + (hash2(x, y) - 0.5) * 0.06;
          const v = g + f + (bayer(x, y) - 0.5) * 0.12;
          let col = v < 0.28 ? C.P4 : v < 0.60 ? C.P3 : v < 0.85 ? C.P2 : C.P1;
          if (x === 6 || y === 6) col = C.P0;
          if (x === 7 && y > 6 && y < CH - 7) col = C.P4;
          buf[y * CW + x] = col;
        }
      }
    }
    // Delicate antique-gold double hairline inner rectangle
    for (let x = 10; x < CW - 10; x++) {
      buf[10 * CW + x] = (x % 2 === 0) ? C.GLD_L : C.GLD_D;
      buf[(CH - 11) * CW + x] = (x % 2 === 0) ? C.GLD_L : C.GLD_D;
    }
    for (let y = 10; y < CH - 10; y++) {
      buf[y * CW + 10] = (y % 2 === 0) ? C.GLD_L : C.GLD_D;
      buf[y * CW + (CW - 11)] = (y % 2 === 0) ? C.GLD_L : C.GLD_D;
    }
    // Corner knot accents on gold frame
    for (const [kx, ky] of [[10, 10], [CW - 11, 10], [10, CH - 11], [CW - 11, CH - 11]]) {
      pxTo(buf, kx, ky, C.GR2);
      pxTo(buf, kx + (kx < 20 ? 2 : -2), ky + (ky < 20 ? 2 : -2), C.GLD_D);
    }
  }

  function bakePeachCard() {
    initFrame(cardBack);
    // Soft pastel decorative cloud streaks (no text!)
    capTo(cardBack, 16, 22, 34, 22, 2.2, 2.0, () => C.PCH5);
    capTo(cardBack, 42, 79, 57, 79, 2.2, 1.8, () => C.PCH5);
    // Twin fresh green peach leaves with veins
    discTo(cardBack, 27, 36, 11.5, 5.2, (x, y, u, v) => {
      if (Math.abs(v) < 0.14) return C.LF0;
      const vein = Math.abs((u * 3 - Math.abs(v)) % 1) < 0.18;
      return v < -0.15 ? (vein ? C.LF4 : C.LF3) : (vein ? C.LF2 : C.LF1);
    }, -0.35);
    discTo(cardBack, 47, 34, 12.0, 5.4, (x, y, u, v) => {
      if (Math.abs(v) < 0.14) return C.LF0;
      const vein = Math.abs((u * 3 - Math.abs(v)) % 1) < 0.18;
      return v < -0.15 ? (vein ? C.LF4 : C.LF3) : (vein ? C.LF2 : C.LF1);
    }, 0.30);
    // Little woody stem
    capTo(cardBack, 37, 29, 37, 39, 1.5, 1.7, (x, y, u) => u < 0 ? C.TW3 : C.TW1);
    // Plump peach body with sculpted cleft & soft rosy fuzz dithering
    const peachCols = new Set([C.PCH0, C.PCH1, C.PCH2, C.PCH3, C.PCH4, C.PCH5, C.PCH6]);
    for (let y = 34; y <= 71; y++) {
      for (let x = 16; x <= 58; x++) {
        const dx = x - 37, dy = y - 53;
        // Cute heart-plump peach tip at top center
        const tipLift = Math.exp(-Math.pow(dx / 6.5, 2)) * 4.5;
        const u = dx / 18.2;
        const v = (dy + (dy < 0 ? tipLift * (1 - Math.abs(u)) : 0)) / 16.5;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const fuzz = (bayer(x, y) - 0.5) * 0.12 + (snoise(x * 0.55, y * 0.55) - 0.5) * 0.08;
        const l = -0.45 * u - 0.55 * v + 0.72 * z + fuzz;
        // Subtle peach cheek cleft groove running softly downward
        const cleft = Math.abs(dx + 3 * Math.sin((dy + 12) * 0.09)) < 1.3 && dy > -10 && dy < 12;
        let col;
        if (cleft && dy > -6) col = dy > 2 ? C.PCH1 : C.PCH2;
        else if (l > 0.94) col = C.PCH6;
        else if (l > 0.76) col = C.PCH5;
        else if (l > 0.56) col = C.PCH4;
        else if (l > 0.34) col = C.PCH3;
        else if (l > 0.12) col = C.PCH2;
        else if (l > -0.10) col = C.PCH1;
        else col = C.PCH0;
        // Dewy top-left sheen crescent
        if (Math.hypot(u + 0.36, v + 0.30) < 0.18 && l > 0.6) col = C.WHT;
        pxTo(cardBack, x, y, col);
      }
    }
    addStickerEdge(cardBack, 32, 73, 14, 60, c => peachCols.has(c), C.PCH0);
    // Thin dark rim around leaves too
    const leafCols = new Set([C.LF1, C.LF2, C.LF3, C.LF4]);
    addStickerEdge(cardBack, 27, 45, 13, 62, c => leafCols.has(c), C.LF0);
  }

  function bakeBirdCard() {
    initFrame(cardFront);
    // Soft decorative ink bars (no text!)
    capTo(cardFront, 15, 24, 38, 24, 1.5, 1.5, () => C.P0);
    capTo(cardFront, 42, 24, 56, 24, 1.5, 1.5, () => C.GR5);

    // Gnarled plum twig curving diagonally
    capTo(cardFront, 13, 74, 36, 68, 2.3, 2.1, (x, y, u, v) => v < -0.25 ? C.TW3 : v < 0.3 ? C.TW1 : C.TW0);
    capTo(cardFront, 36, 68, 59, 59, 2.1, 1.6, (x, y, u, v) => v < -0.25 ? C.TW3 : v < 0.3 ? C.TW1 : C.TW0);
    // Tiny pink blossom bud on left
    discTo(cardFront, 18, 66, 2.8, 3.2, (x, y, u, v) => v < 0 ? C.BM2 : C.BM0);
    // Cute 5-petal plum blossom (ume) on right end
    const bx = 50, by = 57;
    for (let k = 0; k < 5; k++) {
      const a = k * (Math.PI * 2 / 5) - Math.PI * 0.5;
      discTo(cardFront, bx + Math.cos(a) * 5.2, by + Math.sin(a) * 5.2, 3.6, 3.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        return d < 0.4 ? C.BM3 : d < 0.78 ? C.BM2 : C.BM1;
      });
    }
    discTo(cardFront, bx, by, 2.2, 2.2, () => C.BK2);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      pxTo(cardFront, bx + Math.cos(a) * 2.8, by + Math.sin(a) * 2.8, C.BK3);
    }

    // Little songbird tail pointing left-down
    capTo(cardFront, 18, 58, 29, 52, 2.2, 3.8, (x, y, u, v) => v < -0.2 ? C.BR3 : v < 0.35 ? C.BR1 : C.BR0);
    // Tiny perched golden bird feet gripping twig
    lineTo(cardFront, 32, 65, 32, 69, C.BK0); lineTo(cardFront, 33, 65, 33, 69, C.BK2);
    lineTo(cardFront, 39, 63, 39, 67, C.BK0); lineTo(cardFront, 40, 63, 40, 67, C.BK2);

    // Cute chubby olive-green Japanese bush warbler (uguisu)
    const birdCols = new Set([C.BR0, C.BR1, C.BR2, C.BR3, C.BR4, C.BL0, C.BL1, C.BL2, C.BK1, C.BK2, C.BK3]);
    discTo(cardFront, 35, 52, 12.2, 10.6, (x, y, u, v) => {
      if (v > 0.12 && u > -0.25) {
        const fluff = (bayer(x, y) - 0.5) * 0.18;
        return v + fluff > 0.66 ? C.BL0 : v + fluff > 0.34 ? C.BL1 : C.BL2;
      }
      const d = Math.hypot(u, v);
      const l = -0.4 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d * d)) + (bayer(x, y) - 0.5) * 0.12;
      return l > 0.8 ? C.BR4 : l > 0.5 ? C.BR3 : l > 0.22 ? C.BR2 : l > -0.05 ? C.BR1 : C.BR0;
    });
    // Round head up-right
    discTo(cardFront, 42, 40, 9.2, 8.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const l = -0.42 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - d * d));
      return l > 0.8 ? C.BR4 : l > 0.5 ? C.BR3 : l > 0.22 ? C.BR2 : l > -0.05 ? C.BR1 : C.BR0;
    });
    // Layered olive wing with scalloped feather curves
    discTo(cardFront, 31, 52, 7.6, 4.4, (x, y, u, v) => {
      const sc = Math.sin(u * 6 + v * 3);
      return v < -0.2 ? C.BR3 : sc > 0.3 ? C.BR2 : C.BR0;
    }, -0.2);
    // Cute golden triangular beak pointing right
    for (let dx = 0; dx <= 6; dx++) {
      const half = Math.max(0.5, 2.2 - dx * 0.35);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        pxTo(cardFront, 50 + dx, 39 + dy, dy < 0 ? C.BK3 : dy === 0 ? C.BK2 : C.BK0);
      }
    }
    // Crisp cream cheek patch, rosy blush, glossy eye + twin catchlights
    discTo(cardFront, 44, 42, 4.5, 3.0, () => C.BL2);
    discTo(cardFront, 43, 44, 2.4, 1.5, () => C.PCH3);
    discTo(cardFront, 44.5, 38.5, 2.3, 2.3, () => C.K);
    pxTo(cardFront, 43.8, 37.5, C.WHT);
    pxTo(cardFront, 45.2, 39.2, C.BL1);
    addStickerEdge(cardFront, 29, 66, 14, 59, c => birdCols.has(c), C.BR0);
    // Little twinkling musical note spark near beak
    for (let i = -2; i <= 2; i++) {
      pxTo(cardFront, 59 + i, 30, i === 0 ? C.WHT : C.GLD1);
      pxTo(cardFront, 59, 30 + i, i === 0 ? C.WHT : C.GLD1);
    }
  }

  bakePeachCard();
  bakeBirdCard();

  function blitCard(buf, cx, cy, angle, castShadow) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pad = 68;
    const x0 = Math.max(4, Math.floor(cx - pad)), x1 = Math.min(N - 5, Math.ceil(cx + pad));
    const y0 = Math.max(4, Math.floor(cy - pad)), y1 = Math.min(N - 5, Math.ceil(cy + pad));

    if (castShadow) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - castShadow.ox) - cx, dy = (y - castShadow.oy) - cy;
          const u = Math.round(dx * ca + dy * sa + CW * 0.5);
          const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
          if (u >= 0 && u < CW && v >= 0 && v < CH && buf[v * CW + u]) {
            const i = y * N + x;
            const c = main[i];
            if (!c) continue;
            if (c === C.P4 || c === C.P3 || c === C.P2 || c === C.P1) main[i] = C.SH1;
            else if (c === C.GR2 || c === C.GR3 || c === C.GR4 || c === C.GR5) main[i] = C.GR0;
            else if (c === C.PCH4 || c === C.PCH5) main[i] = C.PCH2;
          }
        }
      }
    }

    layer.fill(0);
    // Chunky 3D cardboard depth thickness
    const depthSteps = [
      { ox: 6, oy: 5, col: C.ED0 },
      { ox: 5, oy: 4, col: C.ED1 },
      { ox: 4, oy: 3, col: C.ED2 },
      { ox: 3, oy: 2, col: C.ED3 },
      { ox: 2, oy: 1, col: C.GR0 }
    ];
    for (const d of depthSteps) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - d.ox) - cx, dy = (y - d.oy) - cy;
          const u = Math.round(dx * ca + dy * sa + CW * 0.5);
          const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
          if (u >= 0 && u < CW && v >= 0 && v < CH && buf[v * CW + u]) layer[y * N + x] = d.col;
        }
      }
    }
    // Front card face
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH) {
          const col = buf[v * CW + u];
          if (col) layer[y * N + x] = col;
        }
      }
    }
    // Crisp 2px outer chromatic outline
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = C.K;
        else if (layer[i - 2] || layer[i - N * 2] || layer[i - N - 1]) main[i] = C.K;
      }
    }
  }

  function accentLine(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        if (x + dx >= 4 && x + dx < N - 4 && y + dy >= 4 && y + dy < N - 4) spLayer[(y + dy) * N + (x + dx)] = col;
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GLD0 : Math.abs(i) > r * 0.5 ? C.GLD1 : C.GLD2;
      spLayer[cy * N + (cx + i)] = col;
      spLayer[(cy + i) * N + cx] = col;
    }
    spLayer[cy * N + cx] = C.WHT;
  }

  function draw(t) {
    main.fill(0);
    spLayer.fill(0);

    // Back card (peach) steady with gentle sympathetic tilt
    const backTilt = -0.15 + Math.sin((t / FRAMES) * Math.PI * 2) * 0.018;
    blitCard(cardBack, 58, 74, backTilt, null);

    // Front card (songbird) snaps & hops energetically upward!
    let hop = 0, tiltAdd = 0, popAccent = 0;
    if (t >= 8 && t < 24) {
      const u = (t - 8) / 16;
      if (u < 0.16) {
        hop = (u / 0.16) * 4.2;
        tiltAdd = -0.04;
      } else if (u < 0.52) {
        const s = (u - 0.16) / 0.36;
        hop = 4.2 - Math.sin(s * Math.PI * 0.5) * 18.0;
        tiltAdd = 0.08 * Math.sin(s * Math.PI);
        popAccent = s > 0.18 && s < 0.85 ? 1 : 0;
      } else {
        const s = (u - 0.52) / 0.48;
        hop = -13.8 + s * 13.8 - Math.sin(s * Math.PI * 2) * 2.8 * (1 - s);
        tiltAdd = 0.03 * (1 - s);
      }
    } else if (t >= 30 && t < 40) {
      const u = (t - 30) / 10;
      hop = -Math.sin(u * Math.PI) * 6.0;
      tiltAdd = Math.sin(u * Math.PI) * 0.028;
    }

    const shOff = Math.max(2, Math.round(7 - hop * 0.42));
    blitCard(cardFront, 100, 88 + hop, 0.13 + tiltAdd, { ox: shOff, oy: shOff + 4 });

    if (popAccent) {
      accentLine(132, 29, 141, 21, C.GLD1, 2);
      accentLine(137, 42, 146, 39, C.WHT, 2);
      accentLine(120, 23, 123, 15, C.GLD1, 2);
      star(76, 26, 6);
      for (let y = 10; y < 56; y++) {
        for (let x = 66; x < 154; x++) {
          const i = y * N + x;
          if (spLayer[i]) { main[i] = spLayer[i]; continue; }
          if (spLayer[i - 1] || spLayer[i + 1] || spLayer[i - N] || spLayer[i + N]) main[i] = C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_karuta_cards_hi;
},
function(){
const play_claw_machine_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#1b1628"),
    ST0: hex("#232d45"), ST1: hex("#3d4d6e"), ST2: hex("#63799e"), ST3: hex("#94abc9"), ST4: hex("#c6d8ec"), ST5: hex("#ebf4ff"),
    DK0: hex("#181b29"), DK1: hex("#2b3045"), DK2: hex("#454c66"), DK3: hex("#6c7694"),
    BR0: hex("#5e3f14"), BR1: hex("#9e7023"), BR2: hex("#d9a944"),
    RB0: hex("#1e1324"), RB1: hex("#3b233b"), RB2: hex("#663b54"), RB3: hex("#8f5972"),
    LD0: hex("#943c0c"), LD1: hex("#e07c18"), LD2: hex("#ffbd3d"), LD3: hex("#fff2a3"),
    PK0: hex("#5c1338"), PK1: hex("#942259"), PK2: hex("#c73a7a"), PK3: hex("#eb62a0"), PK4: hex("#ff96c4"), PK5: hex("#ffcfe3"), PK6: hex("#fff0f6"),
    CL0: hex("#7ea1c4"), CL1: hex("#aecce6"), CL2: hex("#d6ebfa"), CL3: hex("#eff8ff"),
    TY0: hex("#cc8d1d"), TY1: hex("#f5c23b"), TY2: hex("#ffe68a"), TY3: hex("#fff8d1"),
    SM0: hex("#d1ced9"), SM1: hex("#f0edf5"),
    STR: hex("#ffe46b"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, slot) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        const d = Math.sqrt(ex * ex + ey * ey);
        if (d <= w) {
          // Machined steel lightening slot cutout along middle of strut
          if (slot && s > 0.25 && s < 0.75 && d < w * 0.34 && len > 18) continue;
          const nrm = d / w;
          const l = (-0.52 * ex - 0.68 * ey) / Math.max(0.5, w) + (1 - nrm) * 0.25 + (bayer(x, y) - 0.5) * 0.14;
          let idx = Math.floor((l + 0.85) * 0.55 * ramp.length);
          if (slot && d < w * 0.48 && s > 0.22 && s < 0.78) idx = 0;
          px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, idx))]);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 88 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.STR : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.STR); px(cx + 1, cy - 1, C.STR); px(cx - 1, cy + 1, C.STR); px(cx + 1, cy + 1, C.STR); }
    px(cx, cy, C.WHT);
  }

  function drawProng(ox, oy, side, spread, grip) {
    const ramp = [C.ST0, C.ST1, C.ST2, C.ST3, C.ST4, C.ST5];
    const ex = ox + side * (28 + spread * 12);
    const ey = oy + 24 - spread * 5;
    const kx = ox + side * (36 + spread * 10);
    const ky = oy + 49 + grip * 3.5;
    const tx = ox + side * (18 + spread * 9);
    const ty = oy + 66 + grip * 2.5;

    cap(ox, oy, ex, ey, 6.2, 5.6, ramp, true);
    cap(ex, ey, kx, ky, 5.6, 5.0, ramp, true);
    cap(kx, ky, tx, ty, 5.0, 4.4, ramp, false);

    // Hinged joint hubs & brass center rivets
    ell(ex, ey, 5.4, 5.4, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.DK0 : v < -0.2 ? C.DK3 : C.DK1);
    ell(ex, ey, 2.2, 2.2, (x, y, u, v) => -u - v > 0 ? C.BR2 : C.BR0);
    px(ex - 1, ey - 1, C.ST5);
    ell(kx, ky, 4.8, 4.8, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.DK0 : v < -0.2 ? C.DK3 : C.DK1);
    ell(kx, ky, 1.9, 1.9, (x, y, u, v) => -u - v > 0 ? C.BR2 : C.BR0);

    // Textured ribbed dark rubber grip pad hugging the capsule
    ell(tx, ty, 5.8, 4.6, (x, y, u, v) => {
      const rib = (Math.floor(x + y) % 3 === 0);
      if (v > 0.4) return C.RB0;
      return rib ? (v < 0 ? C.RB3 : C.RB2) : C.RB1;
    });
  }

  function drawCapsule(cx, cy, sqX, sqY, glintShift) {
    const rx = 27.2 * sqX, ry = 25.8 * sqY;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const d = Math.sqrt(d2);
        const l = -0.45 * u - 0.55 * v + 0.72 * z;
        const dz = (bayer(x, y) - 0.5) * 0.1;

        if (v < 0.03) {
          // Crystal clear acrylic upper dome revealing golden plush/star prize inside!
          let col = l + dz > 0.85 ? C.CL3 : l + dz > 0.52 ? C.CL2 : l + dz > 0.22 ? C.CL1 : C.CL0;
          // Subtle inner prize silhouette (cute golden star charm ball!)
          const ip = Math.hypot((u - 0.06) / 0.44, (v + 0.22) / 0.36);
          if (ip < 1.0) {
            const il = -0.4 * u - 0.5 * (v + 0.2) + 0.5;
            col = il > 0.68 ? C.TY3 : il > 0.42 ? C.TY2 : il > 0.18 ? C.TY1 : C.TY0;
            if (ip > 0.84) col = C.CL1;
          }
          // Soft pink bounce glow rising from lower shell onto inside dome base
          if (v > -0.15 && d < 0.9 && l < 0.7) col = bayer(x, y) > 0.45 ? C.PK5 : C.PK4;
          // Curved crisp acrylic dome reflection streaks
          if (Math.abs(d - 0.76) < 0.08 && u < -0.15 && v < -0.15) col = C.WHT;
          if (Math.hypot(u + 0.34 - glintShift * 0.07, v + 0.44) < 0.18 && u < 0.06) col = C.WHT;
          if (d > 0.93) col = u < 0 ? C.CL3 : C.CL0;
          px(x, y, col);
        } else if (v >= 0.03 && v < 0.16) {
          // Opaque white locking equator seam ring with tiny snap notch
          let col = l > 0.55 ? C.WHT : l > 0.18 ? C.SM1 : C.SM0;
          if (Math.abs(v - 0.15) < 0.025) col = C.PK1;
          if (Math.abs(u + 0.02) < 0.08 && v > 0.07 && v < 0.13) col = C.SM0;
          px(x, y, col);
        } else {
          // Glossy vibrant magenta-pink bottom shell with soft internal caustic glow
          const vLit = l + dz;
          let col = C.PK1;
          if (vLit > 0.88) col = C.PK6;
          else if (vLit > 0.68) col = C.PK5;
          else if (vLit > 0.44) col = C.PK4;
          else if (vLit > 0.20) col = C.PK3;
          else if (vLit > 0.02) col = C.PK2;
          else if (vLit > -0.16) col = C.PK1;
          else col = C.PK0;
          // Soft bottom bounce rim light
          if (d > 0.80 && v > 0.45 && u > -0.2 && u < 0.6) col = C.PK4;
          // Crisp lower gloss specular droplet
          if (Math.hypot(u + 0.44, v - 0.44) < 0.12) col = C.PK6;
          px(x, y, col);
        }
      }
    }
    // Pinpoint crisp specular sparkles on lower shell
    px(cx - 12, cy + 12, C.WHT); px(cx - 11, cy + 12, C.WHT); px(cx - 12, cy + 13, C.PK6);
    px(cx + 14, cy + 6, C.PK5);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const bob = Math.sin(ph) * 8.2;
    const swing = Math.sin(ph + 0.8) * 5.2;
    const cx = 82 + swing;
    const hubY = 56 + bob;
    const squeeze = 0.5 + 0.5 * Math.sin(ph - 0.7);
    const spread = (1 - squeeze) * 0.26;
    const capY = hubY + 56.5 - squeeze * 2.0;
    const sqX = 1 + squeeze * 0.032;
    const sqY = 1 - squeeze * 0.032;

    // 1. Rear middle prong behind capsule (unmistakable 3-prong depth!)
    cap(cx, hubY + 6, cx - 2.5, hubY + 31, 4.4, 4.0, [C.ST0, C.ST1, C.ST2, C.ST3], false);
    ell(cx - 2.5, hubY + 31, 4.2, 4.2, C.DK0);
    cap(cx - 2.5, hubY + 31, cx - 1, hubY + 50, 3.9, 3.5, [C.ST0, C.ST1, C.ST2], false);
    flush(C.K);

    // 2. Top pulley anchor mount (safely below y=0!) & braided steel hoist cable
    rect(72, 11, 21, 9, (x, y, i, j) => {
      if (j === 0 || j === 8) return C.DK0;
      if (i < 4) return C.DK3;
      if (i < 9) return C.ST4;
      if (i < 15) return C.DK1;
      return C.DK0;
    });
    rect(74, 14, 17, 2, C.ST4);
    const cableEnd = Math.round(hubY - 22);
    for (let ky = 20; ky <= cableEnd; ky++) {
      const u = (ky - 20) / Math.max(1, cableEnd - 20);
      const kx = Math.round(82 + swing * (u * u));
      const twist = ((ky >> 1) % 3);
      px(kx - 2, ky, C.ST0);
      px(kx - 1, ky, twist === 0 ? C.ST5 : C.ST3);
      px(kx, ky, twist === 1 ? C.ST4 : C.ST2);
      px(kx + 1, ky, twist === 2 ? C.ST3 : C.ST1);
      px(kx + 2, ky, C.ST0);
    }
    flush(C.K);

    // 3. Glossy pink gachapon prize capsule held snugly
    drawCapsule(cx, capY, sqX, sqY, Math.sin(ph));
    flush(C.K);

    // 4. Left & right gleaming chrome front claws gripping capsule sides
    drawProng(cx - 12, hubY + 12, -1, spread, 0);
    drawProng(cx + 12, hubY + 12, 1, spread, 0);
    flush(C.K);

    // 5. Machined cylindrical chrome crane motor hub & pulsing amber LED
    // Upper telescoping chrome collar
    rect(cx - 12, hubY - 22, 24, 14, (x, y, i) => {
      if (i < 3) return C.ST1;
      if (i < 6) return C.ST4;
      if (i < 9) return C.ST5;
      if (i < 14) return C.ST4;
      if (i < 19) return C.ST2;
      if (i < 22) return C.ST1;
      return C.ST0;
    });
    // Knurled dark mounting neck ring
    rect(cx - 17, hubY - 8, 34, 5, (x, y, i, j) => {
      if (j === 4) return C.DK0;
      const k = (i % 3 === 0);
      return i < 9 ? (k ? C.DK3 : C.DK2) : i > 26 ? C.DK0 : (k ? C.DK2 : C.DK1);
    });
    // Main round bevelled chrome drum housing
    rect(cx - 22, hubY - 3, 44, 22, (x, y, i, j) => {
      if ((i < 2 || i > 41) && (j < 2 || j > 19)) return 0;
      if (j === 0 || j === 21) return C.ST0;
      if (j === 1 && i > 4 && i < 36) return C.ST5;
      if (i < 4) return C.ST1;
      if (i < 8) return C.ST4;
      if (i < 14) return C.ST5;
      if (i < 24) return C.ST4;
      if (i < 32) return C.ST3;
      if (i < 37) return C.ST2;
      if (i < 40) return C.ST1;
      return C.ST0;
    });
    // Horizontal recessed cooling vent slits
    for (const vy of [hubY + 13, hubY + 16]) {
      rect(cx - 8, vy, 16, 1, C.ST0);
    }
    // Left & right bolted claw pivot bosses
    for (const sx of [-13, 13]) {
      ell(cx + sx, hubY + 8, 4.6, 4.6, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.DK0 : v < -0.2 ? C.DK3 : C.DK1);
      ell(cx + sx, hubY + 8, 2.1, 2.1, (x, y, u, v) => -u - v > 0 ? C.ST4 : C.ST1);
    }
    // Glowing amber status LED indicator center
    const ledOn = Math.sin(ph * 2) > 0;
    ell(cx, hubY + 6, 4.8, 4.8, C.DK0);
    ell(cx, hubY + 6, 3.6, 3.6, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (ledOn) return d < 0.35 ? C.WHT : d < 0.7 ? C.LD3 : C.LD2;
      return d < 0.4 ? C.LD2 : d < 0.75 ? C.LD1 : C.LD0;
    });
    flush(C.K);

    // 6. Crisp grip sparkle stars when claws squeeze snug!
    const sp = Math.max(0, Math.round(squeeze * 6.5 - 0.5));
    if (sp >= 2) {
      star(cx + 37, capY - 17, sp);
      if (sp >= 4) star(cx - 39, capY - 7, sp - 2);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_claw_machine_hi;
},
function(){
const play_arcade_button_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#171221"),
    CV: hex("#100a17"),
    BZ0: hex("#181829"), BZ1: hex("#262940"), BZ2: hex("#3b3f5e"), BZ3: hex("#575f85"), BZ4: hex("#7c87ad"), BZ5: hex("#a8b4d6"),
    TH0: hex("#1f1826"), TH1: hex("#382b3b"), TH2: hex("#574557"), TH3: hex("#7c6878"),
    BR0: hex("#6e4612"), BR1: hex("#a87220"), BR2: hex("#e0ab3c"), BR3: hex("#ffe48a"),
    RD0: hex("#4d0719"), RD1: hex("#7a0d22"), RD2: hex("#ab1628"), RD3: hex("#d92732"), RD4: hex("#f5463a"), RD5: hex("#ff7757"), RD6: hex("#ffb085"), RD7: hex("#ffebd4"),
    GL0: hex("#ff7b33"), GL1: hex("#ffb84d"), GL2: hex("#ffe885"), GL3: hex("#fff8cc"),
    WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 86 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GL1 : C.GL3;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.GL2); px(cx + 1, cy - 1, C.GL2); px(cx - 1, cy + 1, C.GL2); px(cx + 1, cy + 1, C.GL2); }
    px(cx, cy, C.WHT);
  }
  function arcTick(cx, cy, rx, ry, ang, len, col) {
    for (let k = 0; k < len; k++) {
      const x = Math.round(cx + Math.cos(ang) * (rx + k));
      const y = Math.round(cy + Math.sin(ang) * (ry + k * 0.72));
      px(x, y, k === len - 1 ? C.GL0 : col);
      px(x + 1, y, k === len - 1 ? C.GL0 : col);
    }
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Classic snappy Sanwa arcade press curve
    let press = 0, glow = 0;
    if (t >= 12 && t < 18) {
      const u = (t - 12) / 6;
      press = u * u;
      glow = u;
    } else if (t >= 18 && t < 28) {
      press = 1.0;
      glow = 0.8 + 0.2 * Math.sin((t - 18) * 1.1);
    } else if (t >= 28 && t < 38) {
      const u = (t - 28) / 10;
      press = (1 - u) * Math.cos(u * Math.PI * 1.3);
      if (press < -0.16) press = -0.16;
      glow = Math.max(0, 1 - u * 1.3);
    } else {
      glow = 0.08 + 0.08 * Math.sin((t / FRAMES) * Math.PI * 2);
    }

    const cx = 82, baseY = 104;

    // 1. Underside threaded mounting barrel collar + gleaming brass switch lugs
    for (let y = baseY + 6; y <= baseY + 34; y++) {
      const prog = (y - (baseY + 6)) / 28;
      const rx = 50 - prog * 4.5;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx;
        const bot = (y - (baseY + 14)) / 20;
        if (Math.abs(u) <= 1 && (y < baseY + 16 || Math.hypot(u, bot) <= 1.02)) {
          // Machined horizontal screw thread grooves
          const thread = ((y - baseY) % 6);
          let col = thread === 0 ? C.TH0 : thread === 2 ? C.TH2 : C.TH1;
          if (u < -0.62) col = thread === 0 ? C.TH1 : C.TH3;
          else if (u < -0.25) col = thread === 0 ? C.TH1 : C.TH2;
          else if (u > 0.56) col = C.TH0;
          // Crisp twin locking tabs left & right
          if (y >= baseY + 8 && y <= baseY + 16 && Math.abs(u) > 0.88) col = u < 0 ? C.BZ3 : C.BZ0;
          px(x, y, col);
        }
      }
    }
    // Protruding brass electrical terminal lugs peeking out bottom
    for (const lx of [-13, 13]) {
      for (let y = baseY + 26; y <= baseY + 38; y++) {
        for (let x = cx + lx - 4; x <= cx + lx + 4; x++) {
          const u = (x - (cx + lx)) / 4;
          if (y > baseY + 35 && Math.abs(u) > 0.65) continue;
          let col = u < -0.3 ? C.BR3 : u < 0.2 ? C.BR2 : u < 0.6 ? C.BR1 : C.BR0;
          if (y === baseY + 31 && Math.abs(x - (cx + lx)) <= 1) col = C.K; // lug eyelet hole!
          px(x, y, col);
        }
      }
    }
    flush(C.K);

    // 2. Chunky glossy black outer snap-in bezel collar (63px radius -> 126px wide!)
    for (let y = baseY - 28; y <= baseY + 22; y++) {
      for (let x = cx - 64; x <= cx + 64; x++) {
        const u = (x - cx) / 64;
        const vLow = (y - baseY) / 35;
        if (y >= baseY - 12 && u * u + vLow * vLow <= 1) {
          const d = Math.hypot(u, vLow);
          let col = C.BZ1;
          if (d > 0.90) col = C.BZ0;
          else if (u < -0.68) col = C.BZ3;
          else if (u < -0.34) col = C.BZ4;
          else if (u < -0.05) col = C.BZ2;
          else if (u > 0.56) col = C.BZ0;
          // Crisp lower rim lip catchlight
          if (y >= baseY + 11 && y <= baseY + 14 && u < 0.1 && u > -0.75) col = C.BZ3;
          px(x, y, col);
        }
      }
    }
    // Flat molded top rim lip of bezel ring
    ell(cx, baseY - 14, 64, 34.5, (x, y, u, v, d2) => {
      if (d2 > 0.92) return C.BZ0;
      const l = -0.52 * u - 0.68 * v + (bayer(x, y) - 0.5) * 0.08;
      // Molded inner rim bevel reflects glowing red button light!
      if (glow > 0.35 && d2 > 0.50 && d2 < 0.65) {
        return glow > 0.72 ? C.RD5 : glow > 0.5 ? C.RD4 : C.RD2;
      }
      if (d2 > 0.80 && d2 < 0.86 && l > 0.15) return C.BZ5;
      if (l > 0.52) return C.BZ5;
      if (l > 0.25) return C.BZ4;
      if (l > -0.05) return C.BZ3;
      if (l > -0.38) return C.BZ2;
      return C.BZ1;
    });
    // Deep recessed socket cavity inside bezel
    ell(cx, baseY - 12.5, 48.2, 26.2, (x, y, u, v) => v < -0.05 ? C.CV : C.BZ0);
    flush(C.K);

    // 3. Domed crimson-red translucent plunger cylinder!
    const btnY = baseY - 34 + Math.round(press * 17.0);
    const botY = baseY - 11;

    // Glowing amber ring around base of socket seam when pressed
    if (glow > 0.38) {
      ell(cx, baseY - 12, 46.8, 25.0, (x, y, u, v, d2) => {
        if (d2 > 0.80 && d2 < 0.98) return glow > 0.72 ? C.GL2 : C.RD5;
        return 0;
      });
    }

    // Side wall of red plunger cylinder
    for (let y = btnY; y <= botY + 8; y++) {
      for (let x = cx - 44; x <= cx + 44; x++) {
        const u = (x - cx) / 44;
        const vBot = (y - botY) / 22.8;
        if (y >= btnY && (y <= botY || u * u + vBot * vBot <= 1)) {
          const d = (bayer(x, y) - 0.5) * 0.1;
          let col = C.RD3;
          if (u < -0.74) col = C.RD1;
          else if (u < -0.45) col = C.RD5;
          else if (u < -0.10) col = C.RD4;
          else if (u < 0.36 + d) col = C.RD3;
          else if (u < 0.70) col = C.RD2;
          else col = C.RD0;
          if (glow > 0.45) {
            if (col === C.RD4) col = C.RD5;
            else if (col === C.RD3) col = C.RD4;
            else if (col === C.RD2) col = C.RD3;
          }
          // Vertical crisp molded plastic specular ribbon left side
          if (u > -0.58 && u < -0.42) col = glow > 0.55 ? C.GL3 : C.RD6;
          if (u > 0.22 && u < 0.28) col = C.RD4;
          if (y >= botY + 1 && Math.abs(u) < 0.96) col = glow > 0.55 ? C.GL0 : C.RD1;
          px(x, y, col);
        }
      }
    }

    // Convex glossy red top dome cap with classic Sanwa concave finger dish!
    ell(cx, btnY, 44.5, 24.0, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const dz = (bayer(x, y) - 0.5) * 0.08;
      // Subtle translucent internal LED core glow warming the center!
      const coreGlow = glow * (0.36 + 0.28 * Math.exp(-d2 * 3.0));
      const l = -0.42 * u - 0.52 * v + 0.74 * z + coreGlow + dz;
      let col = C.RD1;
      if (l > 1.15) col = C.GL3;
      else if (l > 0.96) col = C.RD7;
      else if (l > 0.78) col = C.RD6;
      else if (l > 0.58) col = C.RD5;
      else if (l > 0.36) col = C.RD4;
      else if (l > 0.16) col = C.RD3;
      else if (l > -0.02) col = C.RD2;
      // Classic concave finger rim groove ring
      if (d2 > 0.66 && d2 < 0.76) {
        col = l > 0.62 ? C.RD4 : C.RD1;
      }
      // Curved mirror gloss crescent upper-left
      const arcDist = Math.abs(Math.hypot(u * 0.95, v * 1.08) - 0.56);
      if (arcDist < 0.095 && u < 0.08 && v < 0.02) {
        col = glow > 0.45 ? C.WHT : C.RD7;
      } else if (arcDist < 0.13 && u < 0.0 && v < -0.1) {
        col = C.RD6;
      }
      // Outer sharp chamfer lip
      if (d2 > 0.93) col = u < 0 && v < 0 ? C.RD6 : C.RD0;
      return col;
    });
    // Crisp specular ping dots
    ell(cx - 19, btnY - 9, 3.0, 1.8, C.WHT);
    px(cx - 14, btnY - 12, C.RD7);
    flush(C.K);

    // 4. Crisp radiant pop rays & sparkles when arcade button is smashed!
    if (glow > 0.42) {
      const len = glow > 0.78 ? 13 : 8;
      const col = glow > 0.78 ? C.GL3 : C.GL2;
      arcTick(cx, btnY - 3, 52, 28, -Math.PI * 0.80, len, col);
      arcTick(cx, btnY - 3, 52, 28, -Math.PI * 0.50, len + 2, col);
      arcTick(cx, btnY - 3, 52, 28, -Math.PI * 0.20, len, col);
      arcTick(cx, btnY + 3, 56, 30, -Math.PI * 0.92, len - 2, C.GL1);
      arcTick(cx, btnY + 3, 56, 30, -Math.PI * 0.08, len - 2, C.GL1);
      drawStar(cx + 49, btnY - 24, glow > 0.75 ? 7 : 5);
      drawStar(cx - 52, btnY - 21, glow > 0.75 ? 5 : 3);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_arcade_button_hi;
},
function(){
const med_medical_chart_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const bgStatic = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#141828"),
    BL0: hex("#0b2045"), BL1: hex("#143873"), BL2: hex("#1f57a8"), BL3: hex("#3278cf"), BL4: hex("#63a7ed"), BL5: hex("#a6d6fa"),
    ST0: hex("#2d394f"), ST1: hex("#526585"), ST2: hex("#8197ba"), ST3: hex("#b5c7e0"), ST4: hex("#e1ecfa"),
    PP0: hex("#9fb0c4"), PP1: hex("#c5d2e3"), PP2: hex("#e1e8f2"), PP3: hex("#f2f6fa"), PP4: hex("#fafcff"),
    LN0: hex("#6f87a6"), LN1: hex("#9eb2c9"), GRD: hex("#e2ecf5"), ECG: hex("#2378b8"), ECG2: hex("#4fa8e6"),
    RD0: hex("#590b1b"), RD1: hex("#8f132a"), RD2: hex("#c41d32"), RD3: hex("#eb3844"), RD4: hex("#ff736e"), RD5: hex("#ffc7bf"),
    GR0: hex("#0c2e22"), GR1: hex("#155238"), GR2: hex("#237d4f"), GR3: hex("#3eab66"), GR4: hex("#76d98c"), GR5: hex("#bdf5c4"),
    GLD0: hex("#d99a26"), GLD1: hex("#ffe066"), GLD2: hex("#fff8cc"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) {
          const c = typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, col);
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GLD0 : Math.abs(i) > r * 0.5 ? C.GLD1 : C.GLD2;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.GLD1); px(cx + 1, cy - 1, C.GLD1); px(cx - 1, cy + 1, C.GLD1); px(cx + 1, cy + 1, C.GLD1); }
    px(cx, cy, C.WHT);
  }

  // Bake static clipboard backing, stacked under-sheet, and chrome clip? No, pen overlays board right edge so bake clipboard + under-sheet first!
  function bakeClipboard() {
    main.fill(0);
    layer.fill(0);
    // 3D beveled blue matte plastic backing board (pebble texture!)
    rrect(31, 29, 92, 118, 10, (x, y, i, j) => (i > 84 || j > 110) ? C.BL0 : C.BL1);
    rrect(26, 24, 92, 118, 10, (x, y, i, j) => {
      if (i <= 1 || j <= 1) return C.BL5;
      if (i <= 3 || j <= 3) return C.BL4;
      if (i >= 88 || j >= 114) return C.BL0;
      const g = (i / 92) * 0.35 + (j / 118) * 0.65;
      const pebble = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
      const v = g + pebble + (bayer(x, y) - 0.5) * 0.08;
      return v < 0.25 ? C.BL4 : v < 0.58 ? C.BL3 : v < 0.85 ? C.BL2 : C.BL1;
    });
    // Recessed contact shadow under clipped paper stack
    rrect(39, 36, 76, 101, 2, C.BL0);
    flush(C.K);
    // Slightly offset lower sheet edge for authentic stacked paper depth
    rrect(34, 36, 72, 97, 1, (x, y, i, j) => {
      if (j >= 91 || i >= 66) return C.PP0;
      return C.PP1;
    });
    flush(C.K);
    bgStatic.set(main);
  }
  bakeClipboard();

  function draw(t) {
    main.set(bgStatic);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const curl = 5.0 + Math.sin(ph) * 6.0;
    const shine = ((t % 48) / 48) * 84 - 26;

    // 1. Top white medical chart sheet with animated curled bottom-right corner!
    const px0 = 36, py0 = 33, pw = 72, phh = 97;
    const curlSz = Math.round(11 + curl * 2.1);
    for (let y = py0; y < py0 + phh; y++) {
      for (let x = px0; x < px0 + pw; x++) {
        const i = x - px0, j = y - py0;
        const fromBR = (pw - 1 - i) + (phh - 1 - j);
        if (fromBR < curlSz) continue;
        const g = (i / pw) * 0.3 + (j / phh) * 0.7;
        const tex = (hash2(x, y) - 0.5) * 0.06;
        let col = (g + tex) < 0.38 ? C.WHT : (g + tex) < 0.8 ? C.PP4 : C.PP3;
        if (j < 6) col = j < 2 ? C.PP0 : C.PP1; // soft shadow cast by spring clip
        if (i === 0) col = C.WHT;
        if (i === pw - 1 || j === phh - 1) col = C.PP1;
        if (fromBR < curlSz + 5) col = C.PP0;
        else if (fromBR < curlSz + 9) col = C.PP1;
        px(x, y, col);
      }
    }
    // Folded-up curved paper corner flap
    const bx = px0 + pw - 1, by = py0 + phh - 1;
    for (let dy = 0; dy <= curlSz; dy++) {
      for (let dx = 0; dx <= curlSz; dx++) {
        if (dx + dy <= curlSz) {
          const fx = bx - curlSz + dx, fy = by - curlSz + dy;
          const tDiag = (dx + dy) / Math.max(1, curlSz);
          if (dx + dy === curlSz) px(fx, fy, C.PP0);
          else px(fx, fy, tDiag < 0.25 ? C.WHT : tDiag < 0.6 ? C.PP3 : tDiag < 0.88 ? C.PP2 : C.PP1);
        }
      }
    }
    px(bx - curlSz + 2, by - 2, C.WHT);

    // 2. Crisp raised glossy RED CROSS emblem (centered upper-mid) with sweeping shine
    const cx = 72, cy = 58;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        if (Math.abs(dx) <= 5 || Math.abs(dy) <= 5) {
          const diag = dx + dy;
          let col = C.RD2;
          if (dx < -1 && dy < -1) col = C.RD3;
          if (Math.abs(dx) === 13 || Math.abs(dy) === 13 || (Math.abs(dx) === 5 && Math.abs(dy) >= 5) || (Math.abs(dy) === 5 && Math.abs(dx) >= 5)) {
            col = (dx > 0 || dy > 0) ? C.RD0 : C.RD1;
          } else if (dx + dy > 9) col = C.RD1;
          if (dx === -4 && dy > -12 && dy < 11) col = C.RD4;
          if (dy === -4 && dx > -12 && dx < 11) col = C.RD4;
          if (Math.abs(diag - shine * 0.45) < 4.0) col = C.RD5;
          else if (Math.abs(diag - shine * 0.45) < 6.5) col = C.RD4;
          px(cx + dx, cy + dy, col);
        }
      }
    }
    // Crisp soft recess outline under cross
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const inside = Math.abs(dx) <= 5 || Math.abs(dy) <= 5;
        if (inside && (Math.abs(dx) === 14 || Math.abs(dy) === 14)) px(cx + dx, cy + dy, C.RD0);
      }
    }

    // 3. Clean medical ECG monitor grid & heartbeat trace (NO text!)
    rrect(44, 78, 56, 15, 1, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 55 || j === 14) return C.PP1;
      return (i % 7 === 0 || j % 7 === 0) ? C.GRD : C.WHT;
    });
    seg(44, 86, 54, 86, C.ECG, 2);
    seg(54, 86, 59, 79, C.ECG, 2);
    seg(59, 79, 64, 91, C.ECG, 2);
    seg(64, 91, 69, 82, C.ECG, 2);
    seg(69, 82, 73, 86, C.ECG, 2);
    seg(73, 86, 99, 86, C.ECG, 2);
    px(59, 80, C.ECG2); px(64, 90, C.ECG2);

    // 4. Clean check-boxes & non-text data bars
    const rows = [100, 110, 120];
    rows.forEach((ry, idx) => {
      // Rounded checkbox frame
      rrect(44, ry, 7, 7, 1, (x, y, i, j) => (i === 0 || i === 6 || j === 0 || j === 6) ? C.LN0 : C.WHT);
      if (idx === 0) {
        seg(46, ry + 3, 47, ry + 5, C.GR2, 2);
        seg(47, ry + 5, 51, ry + 1, C.GR3, 2);
      } else if (idx === 1) {
        seg(46, ry + 3, 47, ry + 5, C.GR2, 2);
        seg(47, ry + 5, 50, ry + 2, C.GR3, 2);
      }
      // Data bar lines
      const wEnd = idx === 2 ? 78 : 99;
      for (let x = 56; x <= wEnd; x++) {
        px(x, ry + 2, idx === 0 && x < 79 ? C.LN0 : C.LN1);
        px(x, ry + 3, C.PP1);
      }
    });
    flush(C.K);

    // 5. Gleaming brushed-chrome spring clip at top center
    // Wire loop arch handle
    rrect(58, 12, 28, 14, 7, (x, y, i, j) => j < 3 ? C.ST4 : j < 7 ? C.ST3 : j < 11 ? C.ST2 : C.ST0);
    rrect(64, 17, 16, 5, 2, C.K);
    // Broad polished steel clamping plate
    rrect(45, 22, 54, 19, 4, (x, y, i, j) => {
      if (j <= 1) return C.WHT;
      if (j <= 4) return C.ST4;
      if (j <= 8) return C.ST3;
      if (j <= 12) return C.ST2;
      if (j <= 15) return C.ST1;
      if (j <= 17) return C.ST0;
      return C.ST0;
    });
    // Vertical brushed metal micro-sheen reflection
    rrect(53, 24, 9, 13, 1, (x, y, i, j) => j < 6 ? C.WHT : C.ST4);
    // Left & right domed steel rivets
    for (const rx of [52, 92]) {
      rrect(rx - 3, 29, 6, 6, 3, (x, y, i, j) => (i < 3 && j < 3) ? C.WHT : (i > 3 || j > 3) ? C.ST0 : C.ST2);
    }
    flush(C.K);

    // 6. Sleek emerald-green lacquer medical pen clipped along right edge
    const penX = 117;
    const gleamY = Math.round(((t % 48) / 48) * 76) + 42;
    // Chrome clicker plunger button
    rrect(penX + 2, 38, 12, 9, 3, (x, y, i) => i < 4 ? C.ST4 : i < 8 ? C.ST3 : i < 10 ? C.ST1 : C.ST0);
    // Glossy green pen barrel
    for (let y = 47; y <= 111; y++) {
      for (let i = 0; i < 15; i++) {
        let col = i < 2 ? C.GR3 : i < 5 ? C.GR4 : i < 8 ? C.GR3 : i < 11 ? C.GR2 : i < 13 ? C.GR1 : C.GR0;
        if (i >= 3 && i <= 5) col = C.GR5;
        if (Math.abs(y - gleamY) <= 3 && i <= 7) col = C.WHT;
        // Twin crisp white grip accent rings near lower tip
        if ((y >= 98 && y <= 101) || (y >= 104 && y <= 106)) col = i < 6 ? C.WHT : i < 11 ? C.PP2 : C.PP0;
        px(penX + i, y, col);
      }
    }
    // Chrome pocket clip overlapping pen & blue board edge
    rrect(penX - 7, 50, 7, 34, 2, (x, y, i) => i < 2 ? C.ST4 : i < 4 ? C.ST3 : C.ST0);
    rrect(penX - 9, 82, 6, 4, 2, (x, y, i, j) => j < 2 ? C.ST4 : C.ST1);
    // Tapered metallic nose cone & dark ink tip
    for (let dy = 0; dy <= 10; dy++) {
      const hw = Math.max(1.5, 7.0 - dy * 0.55);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / hw;
        px(penX + 7 + dx, 112 + dy, dy >= 9 ? C.GR0 : u < -0.3 ? C.ST4 : u < 0.25 ? C.ST2 : C.ST0);
      }
    }
    flush(C.K);

    // 7. Clean sparkling healing star glint beside red cross
    const spR = [0, 2, 4, 6, 5, 3, 1, 0][Math.floor(((t + 6) % 48) / 6)];
    if (spR > 0) {
      drawStar(88, 43, spR);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_chart_hi;
},
function(){
const med_eye_drops_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const capStatic = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#131f33"),
    GL0: hex("#2d5e91"), GL1: hex("#5296cf"), GL2: hex("#85c7ed"), GL3: hex("#bce8fc"), GL4: hex("#e3f7ff"),
    LQ0: hex("#0e447d"), LQ1: hex("#1a6eb8"), LQ2: hex("#329ee0"), LQ3: hex("#66cff7"), LQ4: hex("#abedff"), LQ5: hex("#e6fbff"),
    CP0: hex("#0d2c59"), CP1: hex("#184e94"), CP2: hex("#2875cc"), CP3: hex("#4fa3ed"), CP4: hex("#94ccff"), CP5: hex("#d1ebff"),
    NZ0: hex("#4d6e94"), NZ1: hex("#7fa2c9"), NZ2: hex("#b8d4ed"), NZ3: hex("#e8f4ff"),
    LB0: hex("#b8cce0"), LB1: hex("#d9e6f2"), LB2: hex("#f2f7fc"),
    CR0: hex("#1a65b8"), CR1: hex("#3d95e8"), CR2: hex("#85ccff"),
    SPK: hex("#fff5b8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GL3 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.SPK); px(cx + 1, cy - 1, C.SPK); px(cx - 1, cy + 1, C.SPK); px(cx + 1, cy + 1, C.SPK); }
    px(cx, cy, C.WHT);
  }

  // Pre-bake detached translucent ribbed blue screw cap sitting lower-left
  function bakeCap() {
    main.fill(0);
    layer.fill(0);
    const cx = 39, cy = 128;
    // Lower flare grip skirt
    ell(cx, cy + 12, 18.8, 7.6, (x, y, u, v) => v > 0.3 ? C.CP0 : u < -0.3 ? C.CP3 : C.CP1);
    // Ribbed cylindrical body
    for (let y = cy - 14; y <= cy + 12; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        const u = (x - cx) / 17;
        const rib = ((x - cx + 20) % 5);
        const isRidge = rib === 0 || rib === 1;
        let col = C.CP2;
        if (u < -0.68) col = isRidge ? C.CP2 : C.CP1;
        else if (u < -0.20) col = isRidge ? C.CP5 : C.CP3;
        else if (u < 0.28) col = isRidge ? C.CP4 : C.CP2;
        else if (u < 0.65) col = isRidge ? C.CP2 : C.CP1;
        else col = isRidge ? C.CP1 : C.CP0;
        if (y >= cy + 9) col = C.CP0;
        if (y === cy + 8 && u < 0.2) col = C.CP4;
        px(x, y, col);
      }
    }
    // Hollow recessed top opening (proving bottle is uncapped!)
    ell(cx, cy - 14, 17.0, 6.8, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.68) {
        if (v < -0.15) return C.K;
        // Internal screw threads glimpsed inside hollow cap!
        return (Math.floor((y - (cy - 14)) * 0.9) % 2 === 0) ? C.CP1 : C.CP0;
      }
      return -0.5 * u - 0.55 * v > 0.22 ? C.CP5 : -0.3 * u - 0.3 * v > 0 ? C.CP3 : C.CP1;
    });
    flush(C.K);
    capStatic.set(main);
  }
  bakeCap();

  function drawBottle(cx, cy, ang, wavePh) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const x0 = Math.max(6, Math.floor(cx - 58)), x1 = Math.min(N - 7, Math.ceil(cx + 62));
    const y0 = Math.max(6, Math.floor(cy - 58)), y1 = Math.min(N - 7, Math.ceil(cy + 62));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        // Main rounded square bottle body: u in [-41..22], v in [-30.5..30.5]
        let inBody = false, edgeDist = 0;
        if (u >= -41 && u <= 22 && Math.abs(v) <= 30.8) {
          const rx = Math.max(0, Math.abs(u + 9.5) - 19.8);
          const ry = Math.max(0, Math.abs(v) - 19.0);
          edgeDist = Math.hypot(rx, ry);
          if (edgeDist <= 11.8) inBody = true;
        }
        const inNeck = u >= 21.8 && u <= 32.5 && Math.abs(v) <= 13.6;
        const nzHalf = 10.2 - ((u - 32.5) / 19.5) * 5.8;
        const inNozzle = u > 32.5 && u <= 52.0 && Math.abs(v) <= nzHalf;

        if (inBody) {
          const border = edgeDist > 7.8;
          const liqLevel = (y - cy) + Math.sin((x - cx) * 0.11 + wavePh) * 2.0 + 3.5;
          const isLiquid = liqLevel > -6.0 && (u < 16 || v > -7);
          const isMeniscus = Math.abs(liqLevel + 6.0) < 2.6;
          const onLabel = u > -24 && u < 4 && v < 4.0 && v > -21.0;

          let col;
          if (border) {
            if (edgeDist > 10.2 && u < -24) col = C.GL0;
            else if (v < -10 && u > -29) col = C.WHT;
            else if (v < 0) col = C.GL4;
            else if (u < -19 || v > 15) col = C.GL0;
            else col = C.GL1;
          } else if (onLabel && Math.abs(u + 10) < 11.8 && v < 3.6) {
            // Clean white blank label band with crisp blue teardrop emblem (NO text!)
            const lu = u + 10, lv = v + 8.5;
            const inDrop = (lv >= -4 && lv < 6.0 && Math.hypot(lu / 4.8, (lv - 1.4) / 4.6) < 1.0);
            const inTip = (lv < -0.5 && lv > -7.2 && Math.abs(lu) < (lv + 7.2) * 0.62);
            if (inDrop || inTip) {
              col = (lu < -1 && lv < 0) ? C.CR2 : (lv < -1 || lu < 0.5) ? C.CR1 : C.CR0;
            } else if (u < -20 || u > 0 || v > 2.4 || v < -19.6) {
              col = C.GL2;
            } else {
              col = (u < -17 || v > 0.6) ? C.LB0 : (u < -10 ? C.WHT : C.LB2);
            }
          } else if (isMeniscus && u < 16) {
            col = Math.abs(liqLevel + 6.0) < 1.3 ? C.WHT : C.LQ5;
          } else if (isLiquid) {
            const depth = Math.max(0, Math.min(1, (liqLevel + 6.0) / 38));
            const dz = (bayer(x, y) - 0.5) * 0.1;
            col = depth + dz < 0.2 ? C.LQ4 : depth + dz < 0.48 ? C.LQ3 : depth + dz < 0.78 ? C.LQ2 : depth + dz < 0.94 ? C.LQ1 : C.LQ0;
            // Subtle refractive caustic shimmer at bottom corner & crisp floating bubbles
            if (u < -28 && v > 4) col = bayer(x, y) > 0.5 ? C.LQ4 : C.LQ2;
            const b1 = Math.hypot(u + 5, v - 12);
            if (b1 < 3.8) col = b1 > 2.5 ? C.LQ4 : C.LQ3;
            if (Math.hypot(u + 6.2, v - 10.6) < 1.6) col = C.WHT;
            const b2 = Math.hypot(u + 18, v - 15);
            if (b2 < 2.2) col = b2 > 1.4 ? C.LQ4 : C.WHT;
          } else {
            col = v < -8 ? C.GL4 : v < 0 ? C.GL3 : C.GL2;
          }
          // Wide glossy curved plastic wall specular band upper-left
          if (v < -17.5 && v > -25.2 && u > -31 && u < 12) col = C.WHT;
          else if (v < -14.2 && v > -17.5 && u > -29 && u < 10 && !onLabel) col = C.GL4;
          // Crisp cool internal thickness rim lower-left
          if (u < -33.5 && v > -12 && v < 19) col = C.GL0;
          px(x, y, col);
        } else if (inNeck) {
          const groove = Math.abs(u - 25.5) < 1.5 || Math.abs(u - 29.2) < 1.3;
          let col = groove ? C.NZ0 : (v < -5 ? C.NZ3 : v < 4 ? C.NZ2 : C.NZ0);
          if (v < -8.2 && !groove) col = C.WHT;
          px(x, y, col);
        } else if (inNozzle) {
          let col = v < -1.5 ? C.NZ3 : v < 2.0 ? C.NZ2 : C.NZ0;
          if (u > 47.0) col = C.LQ4;
          if (v < -nzHalf + 2.4 && u < 45) col = C.WHT;
          px(x, y, col);
        }
      }
    }
    flush(C.K);
  }

  function drawDrop(cx, cy, stretch) {
    const ry = 11.2 * stretch;
    const rx = 8.4 / Math.sqrt(stretch);
    for (let y = Math.floor(cy - ry * 1.38); y <= Math.ceil(cy + ry); y++) {
      const v = (y - cy) / ry;
      let halfW = 0;
      if (v >= 0 && v <= 1) halfW = rx * Math.sqrt(Math.max(0, 1 - v * v));
      else if (v < 0 && v >= -1.38) halfW = rx * Math.pow(1 + v / 1.38, 0.85);
      else continue;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = halfW > 0.2 ? (x - cx) / halfW : 0;
        const l = -0.45 * u - 0.35 * v + 0.56 + (bayer(x, y) - 0.5) * 0.08;
        let col = C.LQ1;
        if (l > 0.94) col = C.WHT;
        else if (l > 0.72) col = C.LQ5;
        else if (l > 0.48) col = C.LQ4;
        else if (l > 0.24) col = C.LQ3;
        else if (l > 0.04) col = C.LQ2;
        else col = C.LQ0;
        // Bright caustic refraction glow at lower right belly
        if (v > 0.5 && u > 0.05 && u < 0.7) col = C.LQ5;
        px(x, y, col);
      }
    }
    ell(cx - 2.6, cy + 0.5, 1.8, 2.8, C.WHT);
    flush(C.K);
  }

  function draw(t) {
    main.set(capStatic);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const tilt = 0.74 + Math.sin(ph) * 0.04;
    const bobY = Math.sin(ph) * 2.6;
    const bx = 70, by = 60 + bobY;

    drawBottle(bx, by, tilt, ph * 2);

    // Crystal clear eye drop forming & falling cleanly from nozzle tip!
    const nzX = bx + Math.cos(tilt) * 52.0;
    const nzY = by + Math.sin(tilt) * 52.0;
    const cycle = t % 24;

    if (cycle < 10) {
      const g = cycle / 10;
      const r = 3.8 + g * 5.2;
      ell(nzX + 1, nzY + r * 0.9, r * 0.85, r * 1.05, (x, y, u, v) => {
        const l = -0.45 * u - 0.45 * v + 0.52;
        return l > 0.78 ? C.WHT : l > 0.48 ? C.LQ5 : l > 0.2 ? C.LQ3 : C.LQ1;
      });
      flush(C.K);
    } else if (cycle < 20) {
      const u = (cycle - 10) / 10;
      const dy = u * u * 38;
      const stretch = 1.0 + Math.sin(u * Math.PI) * 0.36;
      drawDrop(nzX + 1, nzY + 9 + dy, stretch);
      if (cycle > 13) {
        ell(nzX + 1, nzY + 3, 3.0, 3.0, C.LQ4);
        px(nzX, nzY + 2, C.WHT);
        flush(C.K);
      }
    } else {
      const u = (cycle - 20) / 4;
      const ringR = 5 + u * 14;
      const iy = nzY + 45;
      for (const side of [-1, 1]) {
        ell(nzX + side * ringR, iy, 2.2, 1.4, u < 0.5 ? C.WHT : C.LQ4);
        ell(nzX + side * (ringR - 4.5), iy - (1 - u) * 7.5, 1.6, 1.6, C.LQ5);
      }
      if (u < 0.55) drawStar(nzX + 1, iy - 2, 5);
      flush(C.K);
    }

    const sp1 = [0, 2, 4, 6, 5, 3, 1, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 26) % 48) / 6)];
    if (sp1 > 0) { drawStar(36, 39, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(135, 87, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_eye_drops_hi;
},
function(){
const med_cotton_swab_jar_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const backStatic = new Uint32Array(N * N);
  const frontStatic = new Uint32Array(N * N);
  const frontMask = new Uint8Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#1a2436"),
    GL0: hex("#4d7294"), GL1: hex("#76a0c2"), GL2: hex("#a5cae6"), GL3: hex("#d1ebfa"), GL4: hex("#ebf7ff"),
    CW0: hex("#aebcc9"), CW1: hex("#cdd8e3"), CW2: hex("#e6edf2"), CW3: hex("#f5f8fb"), CW4: hex("#ffffff"),
    ST0: hex("#a69a87"), ST1: hex("#c9beab"), ST2: hex("#e3dbc9"), ST3: hex("#f5efe3"),
    AQ0: hex("#2e7f9e"), AQ1: hex("#52b0cc"), AQ2: hex("#8ad8eb"), AQ3: hex("#ccf4fc"),
    SP0: hex("#ffe066"), SP1: hex("#fff7c2"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        if (ex * ex + ey * ey <= r * r) {
          const l = (-0.6 * ex - 0.6 * ey) / Math.max(0.5, r);
          const idx = l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0;
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.SP0 : Math.abs(i) > r * 0.5 ? C.SP1 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.SP1); px(cx + 1, cy - 1, C.SP1); px(cx - 1, cy + 1, C.SP1); px(cx + 1, cy + 1, C.SP1); }
    px(cx, cy, C.WHT);
  }

  function drawSwabHead(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          // Soft fluffy cotton fiber stipple + warm spherical light
          const fluff = (hash2(x, y) - 0.5) * 0.14 + (bayer(x, y) - 0.5) * 0.10;
          const l = -0.45 * (dx / R) - 0.55 * (dy / R) + 0.68 * z + fluff;
          px(x, y, l > 0.82 ? C.CW4 : l > 0.56 ? C.CW3 : l > 0.30 ? C.CW2 : l > 0.08 ? C.CW1 : C.CW0);
        }
      }
    }
  }
  function drawCottonSwab(x0, y0, x1, y1) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    seg(x0, y0, x1, y1, 2.3, [C.ST0, C.ST1, C.ST2, C.ST3]);
    drawSwabHead(x1, y1, 7.2, 5.1, ang);
  }

  const cx = 82, jarTop = 66, jarBot = 136, rx = 44.5, ry = 14.8;
  const packedTips = [
    [-31, -2], [-22, -4], [-13, -5], [-4, -6], [5, -5.5], [14, -4.5], [23, -3.5], [31, -1.5],
    [-27, 4], [-18, 3], [-9, 2], [0, 1.5], [9, 2], [18, 3], [27, 4],
    [-32, 9], [-23, 9.5], [-14, 10], [-5, 10], [4, 10], [13, 10], [22, 9.5], [31, 9]
  ];

  function bakeStaticParts() {
    // 1. Back rim + three rear hero peeking swabs
    main.fill(0); layer.fill(0);
    ell(cx, jarTop, rx, ry, (x, y, u, v) => v < 0 ? C.GL1 : C.GL2);
    ell(cx, jarTop + 1, rx - 3.6, ry - 3.2, (x, y, u, v) => v < 0 ? C.GL0 : C.GL1);
    flush(C.K);

    drawCottonSwab(cx - 20, jarTop + 24, cx - 29, 36); flush(C.K);
    drawCottonSwab(cx + 15, jarTop + 24, cx + 24, 33); flush(C.K);
    drawCottonSwab(cx - 5, jarTop + 26, cx - 8, 29); flush(C.K);
    backStatic.set(main);

    // 2. Front packed cotton dome, vertical stems & transparent acrylic cylinder wall!
    main.fill(0); layer.fill(0);
    for (const [ox, oy] of packedTips) {
      drawSwabHead(cx + ox, jarTop + oy, 6.2, 4.9, -Math.PI * 0.5);
    }
    flush(C.K);

    // Tightly packed vertical paper stems visible through clear jar
    for (let y = jarTop + 7; y <= jarBot; y++) {
      const botCurv = Math.max(0, y - (jarBot - 12));
      for (let x = cx - 41; x <= cx + 41; x++) {
        const u = (x - cx) / 42;
        if (Math.abs(u) > 1) continue;
        const baseCheck = (y - jarBot) / ry;
        if (y > jarBot - 2 && u * u + baseCheck * baseCheck > 1) continue;
        const stemPhase = ((x - cx + 48) % 6);
        let col = stemPhase <= 1 ? C.ST3 : stemPhase <= 3 ? C.ST2 : stemPhase === 4 ? C.ST1 : C.ST0;
        // Cool refraction near curved left & right walls
        if (u < -0.74 || u > 0.68) col = stemPhase <= 2 ? C.CW2 : C.GL1;
        // Bottom row of fluffy white cotton tips glimpsed at bottom of jar
        if (y > jarBot - 14 + botCurv * 0.08 && Math.abs(u) < 0.95) {
          const tip = ((x - cx + 48) % 9);
          const puff = (bayer(x, y) - 0.5) * 0.16;
          col = tip <= 2 ? C.CW4 : tip <= 6 ? (puff > 0 ? C.CW3 : C.CW2) : C.CW0;
          if (y > jarBot - 2) col = C.CW0;
        }
        px(x, y, col);
      }
    }

    // Clear curved acrylic outer jar wall overlays, wide glossy sheen & aqua band
    for (let y = jarTop; y <= jarBot + 10; y++) {
      for (let x = cx - 46; x <= cx + 46; x++) {
        const u = (x - cx) / 45.2;
        if (Math.abs(u) > 1.02) continue;
        const topRim = (y - jarTop) / ry;
        const botRim = (y - jarBot) / ry;
        const inFrontWall = (y >= jarTop && y <= jarBot) || (y > jarBot && u * u + botRim * botRim <= 1.0);
        if (!inFrontWall) continue;
        const hTop = Math.hypot(u, topRim), hBot = Math.hypot(u, botRim);
        if (topRim >= 0 && topRim <= 1.05 && hTop >= 0.85 && hTop <= 1.03) {
          px(x, y, u < -0.2 ? C.WHT : u < 0.45 ? C.AQ3 : C.AQ1);
        } else if (y >= jarBot - 4 && u * u + botRim * botRim <= 1.02 && hBot >= 0.72) {
          px(x, y, botRim > 0.45 ? C.GL0 : u < -0.15 ? C.GL4 : C.GL1);
        } else if (Math.abs(u) > 0.87) {
          px(x, y, u < 0 ? C.GL4 : C.GL0);
        } else if (u > -0.68 && u < -0.46 && y > jarTop + 9 && y < jarBot - 5) {
          px(x, y, u < -0.58 ? C.WHT : C.GL4);
        } else if (u > -0.42 && u < -0.37 && y > jarTop + 14 && y < jarBot - 8) {
          px(x, y, C.GL3);
        } else if (u > 0.42 && u < 0.50 && y > jarTop + 14 && y < jarBot - 10) {
          px(x, y, C.GL3);
        } else if (y > jarBot - 9 && y < jarBot + 5 && Math.abs(u) < 0.83 && hBot < 0.74) {
          px(x, y, u < 0 ? C.AQ3 : C.AQ1);
        }
      }
    }

    // Crisp front acrylic lip catchlight curve under mouth
    for (let x = cx - 41; x <= cx + 41; x++) {
      const u = (x - cx) / 44.5;
      const yLip = Math.round(jarTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
      px(x, yLip - 2, u < 0.25 ? C.WHT : C.AQ3);
      px(x, yLip - 1, u < 0.15 ? C.AQ3 : C.AQ2);
      px(x, yLip, C.AQ0);
    }

    // Clean hygienic pale-aqua decorative waist ribbon around cylinder
    for (let x = cx - 42; x <= cx + 42; x++) {
      const u = (x - cx) / 44.5;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      px(x, 100 + dy, u < -0.2 ? C.AQ3 : u < 0.4 ? C.AQ2 : C.AQ0);
      px(x, 101 + dy, u < -0.15 ? C.WHT : C.AQ2);
      px(x, 102 + dy, u < -0.15 ? C.WHT : C.AQ1);
      px(x, 103 + dy, u < 0.35 ? C.AQ1 : C.AQ0);
    }
    flush(C.K);
    frontStatic.set(main);
    for (let i = 0; i < N * N; i++) if (frontStatic[i]) frontMask[i] = 1;
  }
  bakeStaticParts();

  function draw(t) {
    main.set(backStatic);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.2;
    const lift = Math.sin(ph * 2) * 2.2;

    // Animated hero top cotton swab gently swaying & gleaming!
    drawCottonSwab(cx + 5, jarTop + 26, cx + 12 + sway, 21 + lift);
    flush(C.K);

    // Composite front jar wall over lower stem
    for (let i = 0; i < N * N; i++) {
      if (frontMask[i]) main[i] = frontStatic[i];
    }

    const sp1 = [0, 2, 4, 6, 5, 3, 1, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 2, 4, 5, 3, 1, 0][Math.floor(((t + 24) % 48) / 6)];
    if (sp1 > 0) { drawStar(cx + 28 + sway * 0.5, 22 + lift, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(35, 51, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cotton_swab_jar_hi;
},
function(){
const med_hand_sanitizer_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const collarStatic = new Uint32Array(N * N);
  const collarMask = new Uint8Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#132030"),
    GL0: hex("#2b6685"), GL1: hex("#529ec2"), GL2: hex("#8bcde8"), GL3: hex("#c4ebfa"), GL4: hex("#e8f8ff"),
    JQ0: hex("#15627d"), JQ1: hex("#2592b0"), JQ2: hex("#4ec0d9"), JQ3: hex("#8be3f2"), JQ4: hex("#ccf8ff"),
    PM0: hex("#728ca3"), PM1: hex("#a3b9cc"), PM2: hex("#cfe0ed"), PM3: hex("#edf5fa"),
    CL0: hex("#144c63"), CL1: hex("#226f8a"), CL2: hex("#46a2bd"), CL3: hex("#8fd8e8"),
    LB0: hex("#b8cddb"), LB1: hex("#dbe7f0"), LB2: hex("#f2f8fc"),
    CR0: hex("#157065"), CR1: hex("#2aa690"), CR2: hex("#66d9ba"),
    SPK: hex("#fff5b8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) {
          const c = typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.SPK : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.SPK); px(cx + 1, cy - 1, C.SPK); px(cx - 1, cy + 1, C.SPK); px(cx + 1, cy + 1, C.SPK); }
    px(cx, cy, C.WHT);
  }

  const bx = 31, bw = 72, cx = bx + bw * 0.5;
  function bakeCollar() {
    main.fill(0); layer.fill(0);
    // Ribbed teal screw collar neck
    rrect(cx - 15, 43, 30, 17, 2, (x, y, i, j) => {
      if (j >= 14) return C.CL0;
      const rib = ((i % 4) <= 1);
      if (i < 8) return rib ? C.WHT : C.CL3;
      if (i < 16) return rib ? C.CL3 : C.CL2;
      if (i < 23) return rib ? C.CL2 : C.CL1;
      return C.CL0;
    });
    // Translucent refractive shoulder ring flange
    rrect(cx - 19, 53, 38, 7, 2, (x, y, i) => i < 10 ? C.GL4 : i < 24 ? C.GL2 : C.GL0);
    flush(C.K);
    collarStatic.set(main);
    for (let i = 0; i < N * N; i++) if (collarStatic[i]) collarMask[i] = 1;
  }
  bakeCollar();

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    let press = 0;
    if (t >= 8 && t < 15) {
      const u = (t - 8) / 7;
      press = u * u * 8.5;
    } else if (t >= 15 && t < 24) {
      press = 8.5;
    } else if (t >= 24 && t < 34) {
      const u = (t - 24) / 10;
      press = 8.5 * (1 - u);
    }
    const pOff = Math.round(press);

    // 1. Translucent rounded aqua bottle body + gel fill + dip tube + blank shield label
    rrect(bx, 58, bw, 87, 17, (x, y, i, j) => {
      const u = (i - bw * 0.5) / (bw * 0.5);
      const waveY = 75 + Math.sin(u * 3.0 + ph * 2) * 2.0 + (press > 2 ? 1.2 : 0);
      const wall = i < 5 || i >= bw - 5 || j < 4 || j >= 82;
      if (wall) {
        if (i < 5) return j < 56 ? C.GL4 : C.GL2;
        if (i >= bw - 5) return C.GL0;
        if (j >= 82) return u < -0.1 ? C.GL3 : C.GL0;
        return C.GL4;
      }

      const onTube = Math.abs(x - cx) <= 2.6 && y >= 62 && y <= 138;
      // Clean blank white label band with teal medical cross shield (NO text!)
      const onLabel = y >= 90 && y <= 123 && i >= 7 && i <= bw - 8;
      if (onLabel) {
        const lx = x - cx, ly = y - 106.5;
        if ((Math.abs(lx) <= 3 && Math.abs(ly) <= 10) || (Math.abs(ly) <= 3 && Math.abs(lx) <= 10)) {
          return (lx < -1 && ly < -1) ? C.CR2 : (lx < 2 && ly < 2) ? C.CR1 : C.CR0;
        }
        if (Math.abs(lx) <= 13 && Math.abs(ly) <= 13 && Math.abs(lx) + Math.abs(ly) <= 18) {
          return (lx + ly < 0) ? C.GL4 : C.GL3;
        }
        if (y === 90 || y === 123) return C.GL2;
        return i < 20 ? C.WHT : i > bw - 22 ? C.LB0 : C.LB2;
      }

      // Upper frosted air dome
      if (y < waveY) {
        if (i >= 10 && i <= 15) return i <= 12 ? C.WHT : C.GL4;
        return u < 0 ? C.GL4 : C.GL2;
      }
      if (Math.abs(y - waveY) < 2.6) return Math.abs(y - waveY) < 1.3 ? C.WHT : C.JQ4;

      // Aqua sanitizer gel interior with gentle ordered dithering
      const dz = (bayer(x, y) - 0.5) * 0.1;
      let col = u + dz < -0.35 ? C.JQ3 : u + dz < 0.08 ? C.JQ2 : u + dz < 0.52 ? C.JQ1 : C.JQ0;
      if (onTube) col = x < cx ? C.WHT : C.GL3;
      // Floating gel air bubbles
      for (const [ox, oy, rr] of [[-17, 130, 3.6], [19, 85, 3.0], [-14, 86, 2.0]]) {
        const bd = Math.hypot(x - (cx + ox), y - oy);
        if (bd < rr) col = bd > rr * 0.65 ? C.JQ4 : C.JQ3;
        if (Math.hypot(x - (cx + ox - rr * 0.3), y - (oy - rr * 0.3)) < rr * 0.38) col = C.WHT;
      }
      // Crisp vertical specular reflection ribbon
      if (i >= 10 && i <= 15) col = i <= 12 ? C.WHT : C.GL4;
      if (i >= bw - 11 && i <= bw - 8 && y > 78 && y < 134) col = C.JQ3;
      return col;
    });
    // Thick refractive bottom glass lip sheen
    for (let x = bx + 14; x <= bx + bw - 15; x++) {
      px(x, 139, x < cx ? C.GL4 : C.GL2);
      px(x, 140, x < cx ? C.WHT : C.GL1);
    }
    flush(C.K);

    // 2. Collar neck (pre-baked static!)
    for (let i = 0; i < N * N; i++) {
      if (collarMask[i]) main[i] = collarStatic[i];
    }

    // 3. Sliding white pump shaft + curved dispensing spout nozzle arm pointing right
    rrect(cx - 6, 26 + pOff, 12, Math.max(4, 22 - pOff), 0, (x, y, i) => i < 4 ? C.PM3 : i < 8 ? C.PM2 : C.PM0);
    rrect(cx - 12, 16 + pOff, 26, 13, 5, (x, y, i, j) => j <= 1 ? C.WHT : j <= 6 ? C.PM3 : j <= 9 ? C.PM1 : C.PM0);
    // Horizontal spout sweeping right & curving cleanly down at tip
    for (let x = cx + 10; x <= 120; x++) {
      const droop = x > 103 ? Math.round((x - 103) * 0.56) : 0;
      const yTop = 18 + pOff + droop;
      px(x, yTop, C.WHT);
      px(x, yTop + 1, C.WHT);
      px(x, yTop + 2, C.PM3);
      px(x, yTop + 3, C.PM3);
      px(x, yTop + 4, C.PM2);
      px(x, yTop + 5, C.PM2);
      px(x, yTop + 6, C.PM1);
      px(x, yTop + 7, x > 110 ? C.PM0 : C.PM1);
      px(x, yTop + 8, C.PM0);
    }
    ell(118.5, 34 + pOff, 3.0, 1.5, C.PM0);
    flush(C.K);

    // 4. Sparkling crystal sanitizer droplet emerging & falling!
    const tipX = 117.5, tipY = 38 + pOff;
    if (t >= 12 && t < 38) {
      if (t < 20) {
        const g = (t - 12) / 8;
        ell(tipX, tipY + 2 + g * 5, 3.4 + g * 3.4, 4.0 + g * 4.2, (x, y, u, v) => -u - v > 0.25 ? C.WHT : C.JQ4);
      } else {
        const u = (t - 20) / 18;
        const dy = 7 + u * u * 56;
        const rx = 6.2, ry = 7.8 + Math.sin(u * Math.PI) * 2.0;
        ell(tipX, tipY + dy, rx, ry, (x, y, ux, vy) => {
          const l = -0.45 * ux - 0.52 * vy + 0.52;
          return l > 0.78 ? C.WHT : l > 0.45 ? C.JQ4 : l > 0.16 ? C.JQ3 : C.JQ1;
        });
        ell(tipX - 1.8, tipY + dy - 1.8, 1.6, 2.2, C.WHT);
      }
      flush(C.K);
    }

    // 5. Hygienic clean sparkles near nozzle & falling drop
    const sp1 = [0, 2, 4, 6, 5, 3, 1, 0][Math.floor(((t + 36) % 48) / 6)];
    const sp2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 20) % 48) / 6)];
    if (sp1 > 0) { drawStar(133, 50, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(111, 86, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_hand_sanitizer_hi;
},
function(){
const med_ointment_tube_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const capStatic = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#12211b"),
    WH0: hex("#9fb0b5"), WH1: hex("#c4d4d6"), WH2: hex("#e1eded"), WH3: hex("#f2f8f7"),
    GR0: hex("#0c3324"), GR1: hex("#15543a"), GR2: hex("#228050"), GR3: hex("#3eb06b"), GR4: hex("#72db90"), GR5: hex("#bdf5c6"),
    MT0: hex("#506073"), MT1: hex("#7c8fa6"), MT2: hex("#adc0d4"), MT3: hex("#d9e6f2"), MT4: hex("#f2f8fc"),
    CR0: hex("#b8c8cf"), CR1: hex("#d5e1e6"), CR2: hex("#ebf2f5"), CR3: hex("#f7fbfc"),
    SPK: hex("#fff4b3"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.SPK : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.SPK); px(cx + 1, cy - 1, C.SPK); px(cx - 1, cy + 1, C.SPK); px(cx + 1, cy + 1, C.SPK); }
    px(cx, cy, C.WHT);
  }

  // Pre-bake detached ribbed white screw cap sitting bottom-left
  function bakeCap() {
    main.fill(0); layer.fill(0);
    const cx = 39, cy = 123;
    for (let y = cy - 10; y <= cy + 15; y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        const u = (x - cx) / 15;
        const rib = ((x - cx + 20) % 4) <= 1;
        let col = u < -0.58 ? C.WH1 : u < -0.05 ? (rib ? C.WHT : C.WH3) : u < 0.45 ? (rib ? C.WH3 : C.WH2) : u < 0.78 ? (rib ? C.WH2 : C.WH1) : C.WH0;
        if (y >= cy + 12) col = C.WH0;
        px(x, y, col);
      }
    }
    ell(cx, cy - 10, 15.2, 5.8, (x, y, u, v) => Math.hypot(u, v) < 0.66 ? (v < -0.1 ? C.K : C.WH0) : (v < 0 ? C.WHT : C.WH1));
    ell(cx, cy + 15, 15.6, 5.2, (x, y, u, v) => v > 0.25 ? C.WH0 : u < 0 ? C.WH3 : C.WH1);
    flush(C.K);
    capStatic.set(main);
  }
  bakeCap();

  function drawTube(cx, cy, ang, shine, squeeze) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 10; y <= 148; y++) {
      for (let x = 10; x <= 148; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const pinch = Math.exp(-Math.pow((u + 14.5) / 14.5, 2)) * squeeze * 2.8;

        let halfW = 0, zone = 0;
        if (u >= -58 && u < -47) { halfW = 27.6; zone = 1; }
        else if (u >= -47 && u <= 28) {
          halfW = 27.0 - ((u + 47) / 75.0) * 5.8 - pinch;
          zone = 2;
        } else if (u > 28 && u <= 38.5) {
          halfW = 20.4 - ((u - 28) / 10.5) * 12.0;
          zone = 3;
        } else if (u > 38.5 && u <= 49.5) {
          halfW = 7.8;
          zone = 4;
        }
        if (!zone || Math.abs(v) > halfW) continue;
        const vn = v / Math.max(1, halfW);
        const dz = (bayer(x, y) - 0.5) * 0.08;

        if (zone === 1) {
          // Flat brushed crimped aluminum foil seal with embossed ridges
          const ridge = (Math.floor((v + 30) * 0.42) % 2 === 0);
          let col = vn < -0.45 ? C.MT4 : vn < 0.05 ? C.MT3 : vn < 0.55 ? C.MT2 : C.MT1;
          if (ridge) col = vn < -0.15 ? C.WHT : C.MT0;
          if (u < -54.5) col = C.MT0;
          px(x, y, col);
        } else if (zone === 2) {
          // Main satin laminate white & emerald-green ointment tube (NO text!)
          const isGreenBand = (u > -44.5 && u < -32.0) || (u > 16.5 && u < 25.5);
          const isThinStripe = Math.abs(u + 28.5) < 1.7 || Math.abs(u - 12.6) < 1.7;
          const cu = u + 7.8, cv = v;
          const isCross = (Math.abs(cu) <= 4.1 && Math.abs(cv) <= 11.2) || (Math.abs(cv) <= 4.1 && Math.abs(cu) <= 11.2);

          let col;
          if (isCross) {
            col = vn + dz < -0.42 ? C.GR4 : vn + dz < 0.0 ? C.GR3 : vn + dz < 0.45 ? C.GR2 : C.GR1;
            if (Math.abs((cu + cv) - shine) < 4.2) col = C.GR5;
          } else if (isGreenBand || isThinStripe) {
            col = vn + dz < -0.62 ? C.GR4 : vn + dz < -0.25 ? C.GR3 : vn + dz < 0.25 ? C.GR2 : vn + dz < 0.65 ? C.GR1 : C.GR0;
            if (vn > -0.68 && vn < -0.44) col = C.GR5;
          } else {
            col = vn + dz < -0.68 ? C.WH2 : vn + dz < -0.26 ? C.WHT : vn + dz < 0.22 ? C.WH3 : vn + dz < 0.58 ? C.WH2 : vn + dz < 0.82 ? C.WH1 : C.WH0;
            if (vn > -0.60 && vn < -0.38) col = C.WHT;
          }
          // Foil transition shadow crease
          if (u > -47 && u < -44.5) col = vn < 0 ? C.GR1 : C.GR0;
          px(x, y, col);
        } else if (zone === 3) {
          let col = vn < -0.48 ? C.MT4 : vn < -0.05 ? C.MT3 : vn < 0.45 ? C.MT2 : vn < 0.78 ? C.MT1 : C.MT0;
          if (vn > -0.6 && vn < -0.3) col = C.WHT;
          px(x, y, col);
        } else {
          // Machined threaded silver nozzle neck
          const thread = (Math.floor(u * 0.65) % 2 === 0);
          px(x, y, thread ? C.MT0 : (vn < -0.25 ? C.MT4 : vn < 0.3 ? C.MT2 : C.MT1));
        }
      }
    }
    flush(C.K);
  }

  function drawCreamSwirl(cx, cy, swell) {
    const s = 1 + swell * 0.16;
    ell(cx + 3.6, cy + 2.4, 10.6 * s, 8.8 * s, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.62 + (bayer(x, y) - 0.5) * 0.08;
      return l > 0.76 ? C.WHT : l > 0.48 ? C.CR3 : l > 0.2 ? C.CR2 : l > 0.0 ? C.CR1 : C.CR0;
    });
    ell(cx + 11.4 * s, cy + 6.0 * s, 7.2 * s, 6.0 * s, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.62;
      return l > 0.74 ? C.WHT : l > 0.44 ? C.CR3 : l > 0.12 ? C.CR2 : C.CR0;
    });
    ell(cx + 18.0 * s, cy + 8.6 * s, 3.6 * s, 2.5 * s, (x, y, u, v) => v < 0 ? C.WHT : C.CR1);
    // Soft sculpted cream swirl fold crease
    ell(cx + 6.2, cy + 3.6, 4.0, 1.5, C.CR0);
    ell(cx + 5.6, cy + 2.4, 3.4, 1.2, C.WHT);
    flush(C.K);
  }

  function draw(t) {
    main.set(capStatic);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const squeeze = 0.5 + 0.5 * Math.sin(ph);
    const tilt = 0.68 + Math.sin(ph) * 0.04;
    const shine = ((t % 48) / 48) * 38 - 19;

    const cx = 72, cy = 67;
    drawTube(cx, cy, tilt, shine, squeeze);

    const tipX = cx + Math.cos(tilt) * 50.6;
    const tipY = cy + Math.sin(tilt) * 50.6;
    drawCreamSwirl(tipX, tipY, squeeze);

    const sp1 = [0, 2, 4, 6, 5, 3, 1, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 0, 2, 4, 5, 3, 1, 0][Math.floor(((t + 26) % 48) / 6)];
    if (sp1 > 0) { drawStar(99, 43, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(135, 95, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_ointment_tube_hi;
},
function(){
const med_wheelchair_blue_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#141928"),
    BL0: hex("#0b244d"), BL1: hex("#153d7a"), BL2: hex("#225dad"), BL3: hex("#3885db"), BL4: hex("#6eb4f5"), BL5: hex("#b3deff"),
    ST0: hex("#2d394f"), ST1: hex("#546885"), ST2: hex("#869cb8"), ST3: hex("#b9cde3"), ST4: hex("#e4effa"),
    TR0: hex("#151621"), TR1: hex("#26293b"), TR2: hex("#3c4159"), TR3: hex("#58607d"),
    DK0: hex("#1b1b29"), DK1: hex("#2f3145"), DK2: hex("#494d66"), DK3: hex("#6f7594"),
    WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        if (ex * ex + ey * ey <= r * r) {
          const l = (-0.5 * ex - 0.7 * ey) / Math.max(0.5, r) + (bayer(x, y) - 0.5) * 0.1;
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function segLine(x0, y0, x1, y1, col, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, col);
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }

  function drawWheel(cx, cy, R, rimR, angle, glintAng, nSpokes, thick, isBig) {
    // Rotating metallic spokes behind outer tire & push rim
    for (let s = 0; s < nSpokes; s++) {
      const a = angle + (s / nSpokes) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (rimR - 2);
      const sy = cy + Math.sin(a) * (rimR - 2);
      const isLit = Math.sin(a - glintAng) > 0.35;
      segLine(cx, cy, sx, sy, isLit ? C.ST4 : C.ST2, isBig ? 2 : 1);
      // Small brass/chrome spoke nipple near inner rim
      if (isBig) {
        px(cx + Math.cos(a) * (rimR - 4), cy + Math.sin(a) * (rimR - 4), C.ST4);
      }
    }
    // Outer chunky rubber tire with subtle tread ticks + gleaming concentric chrome handrim!
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const a = Math.atan2(dy, dx);
        if (d >= R - thick) {
          const l = -0.45 * (dx / R) - 0.55 * (dy / R);
          const tread = isBig && d > R - 2.3 && (Math.floor(((a - angle) / (Math.PI * 2) + 2) * 32) % 2 === 0);
          let col = l > 0.35 ? C.TR3 : l > 0.05 ? C.TR2 : l > -0.3 ? C.TR1 : C.TR0;
          if (tread) col = l > 0.2 ? C.TR1 : C.TR0;
          if (d < R - thick + 1.5 && l > 0) col = C.TR3;
          px(x, y, col);
        } else if (d >= rimR - 2.8 && d < rimR + 2.4) {
          // Concentric brushed chrome push handrim with sweeping metallic specular glint
          const gDiff = Math.abs(Math.sin((a - glintAng) * 0.5));
          let col = gDiff < 0.20 ? C.WHT : gDiff < 0.44 ? C.ST4 : gDiff < 0.72 ? (-dy > 0 ? C.ST3 : C.ST2) : C.ST0;
          px(x, y, col);
        }
      }
    }
    // Center chrome axle hubcap with bolt detail
    const hubR = isBig ? 7.8 : 5.0;
    ell(cx, cy, hubR, hubR, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.ST0 : -u - v > 0.22 ? C.ST4 : C.ST2);
    ell(cx, cy, hubR * 0.48, hubR * 0.48, (x, y, u, v) => -u - v > 0 ? C.WHT : C.ST1);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const rot = ph;
    const fy = Math.round(Math.sin(ph * 2) * 1.2);

    const ST = [C.ST0, C.ST1, C.ST2, C.ST3, C.ST4];
    const DK = [C.DK0, C.DK1, C.DK2, C.DK3];

    // 1. Far-side rear push handle & lower cross-brace peeking behind for 3D depth
    capsule(34, 36 + fy, 48, 36 + fy, 3.6, DK);
    capsule(48, 36 + fy, 60, 87 + fy, 3.0, [C.ST0, C.ST1, C.ST2]);
    capsule(68, 94 + fy, 102, 116 + fy, 3.0, [C.ST0, C.ST1, C.ST2]);
    flush(C.K);

    // 2. Royal-blue woven padded vinyl backrest & seat sling with stitched creases!
    poly([
      [44, 39 + fy],
      [65, 39 + fy],
      [72, 85 + fy],
      [49, 85 + fy]
    ], (x, y) => {
      const f = y - (39 + fy);
      const weave = ((x & 1) !== (y & 1)) ? 0.08 : 0;
      if (x < 49) return C.BL5;
      if (x < 55) return weave > 0 ? C.BL4 : C.BL3;
      if (f === 14 || f === 29) return C.BL0;
      if (f === 12 || f === 13 || f === 27 || f === 28) return C.BL4;
      if (x > 66) return C.BL0;
      return f < 22 ? (weave > 0 ? C.BL3 : C.BL2) : (weave > 0 ? C.BL2 : C.BL1);
    });
    // Seat cushion with rounded bolster & stitched border
    poly([
      [51, 77 + fy],
      [106, 77 + fy],
      [111, 94 + fy],
      [56, 94 + fy]
    ], (x, y) => {
      const ly = y - (77 + fy);
      const weave = ((x + y) % 3 === 0) ? 1 : 0;
      if (ly <= 1) return C.BL5;
      if (ly <= 5) return weave ? C.BL4 : C.BL3;
      if (ly === 12 && (x % 6) < 4) return C.BL4; // subtle stitch line!
      if (ly >= 13) return C.BL0;
      return x < 88 ? C.BL2 : C.BL1;
    });
    // Hanging front blue calf strap panel
    poly([[97, 92 + fy], [111, 92 + fy], [116, 114 + fy], [102, 114 + fy]], (x, y) => {
      if (x === 104 || x === 110) return C.BL0;
      return x < 106 ? C.BL3 : C.BL1;
    });
    flush(C.K);

    // 3. Tubular brushed-chrome main frame, grip handle, padded armrest & footrest plate
    capsule(44, 29 + fy, 58, 102 + fy, 4.0, ST);
    capsule(24, 29 + fy, 44, 29 + fy, 4.5, DK);
    // Subtle ribbed rubber handle grip detail
    for (let gx = 28; gx <= 40; gx += 4) px(gx, 26 + fy, C.DK3);
    capsule(58, 92 + fy, 104, 92 + fy, 3.8, ST);
    capsule(58, 116 + fy, 114, 116 + fy, 3.6, ST);
    capsule(101, 92 + fy, 121, 126 + fy, 3.6, ST);
    // Flat non-slip footrest plate pointing forward right
    capsule(119, 128 + fy, 141, 128 + fy, 4.0, DK);
    for (let fx = 123; fx <= 137; fx += 4) px(fx, 125 + fy, C.ST4);
    // Diagonal folding strut
    capsule(60, 116 + fy, 99, 94 + fy, 3.3, ST);
    // Armrest upright post & padded vinyl armrest bar
    capsule(94, 72 + fy, 94, 92 + fy, 3.4, ST);
    capsule(56, 70 + fy, 97, 70 + fy, 4.8, DK);
    // Front caster fork arm
    capsule(111, 114 + fy, 119, 130 + fy, 3.3, ST);
    flush(C.K);

    // 4. Small front spinning caster wheel
    drawWheel(119, 130, 14.8, 9.6, rot * 2.2, ph, 5, 4.4, false);
    flush(C.K);

    // 5. Iconic LARGE rear spoked wheel with sweeping metallic handrim glint!
    drawWheel(58, 106, 38.0, 27.6, rot, ph, 8, 7.2, true);
    flush(C.K);

    // Crisp traveling metallic spark on chrome handrim
    const gx = Math.round(58 + Math.cos(ph - 0.8) * 26.8);
    const gy = Math.round(106 + Math.sin(ph - 0.8) * 26.8);
    ell(gx, gy, 2.2, 2.2, C.WHT);
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_wheelchair_blue_hi;
}
]);

window.pixelBatch("6871-iso",[
function(){
const wooden_balance_tower_iso = (() => {
  // 抜き取る木製バランス積み木塔　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#fff4b8"), DUST = hx("#e8cb99");
  const SEAM_COL = hx("#5c3620");

  const woodMain = ramp("#d9ac72", 0.52);
  const woodDark = ramp("#b8864c", 0.54);
  const woodLight = ramp("#ebca96", 0.46);
  const woodActive = ramp("#f0c884", 0.48);
  const woodEnd = ramp("#be8c54", 0.55);
  const woodEndDk = ramp("#9a6a3c", 0.56);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], nid = 0;
  function addBox(cx, cy, cz, a, b, c, mat, pat, strong) {
    prims.push({
      cx, cy, cz, a, b, c,
      x0: cx - a, x1: cx + a, y0: cy - b, y1: cy + b, z0: cz - c, z1: cz + c,
      r: Math.hypot(a, b, c), mat, pat, id: ++nid, s: strong ? 1 : 0
    });
  }

  function hitBox(p, ox, oy) {
    let lo = -1e9, hi = 1e9, face = 0;
    let ta = p.x0 - ox, tb = p.x1 - ox;
    if (ta > lo) lo = ta;
    if (tb < hi) { hi = tb; face = 1; }
    ta = p.y0 - oy; tb = p.y1 - oy;
    if (ta > lo) lo = ta;
    if (tb < hi) { hi = tb; face = 2; }
    ta = p.z0; tb = p.z1;
    if (ta > lo) lo = ta;
    if (tb < hi) { hi = tb; face = 3; }
    if (hi < lo) return -1e9;
    return hi * 10 + face;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(sx, sy, r, c) {
    put(sx, sy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
  }

  function h2(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  const TIERS = 9;
  const BL = 21.0;   // block length
  const BW = 7.0;    // single block width (3 * 7 = 21)
  const BH = 4.35;   // tier height (9 * 4.35 = 39.15)
  const GAP = 0.14;  // crisp tiny air gap between blocks so every brick separates cleanly

  function render(t) {
    prims = []; sparks = []; nid = 0;
    const ph = (t / N + 0.42) % 1;
    let pull = 0;
    if (ph < 0.35) {
      const s = ph / 0.35;
      pull = s * s * (3 - 2 * s);
    } else if (ph < 0.55) {
      pull = 1;
    } else if (ph < 0.90) {
      const s = (ph - 0.55) / 0.35;
      pull = 1 - s * s * (3 - 2 * s);
    }
    const slide = pull * 10.6;
    const wobble = Math.sin(ph * Math.PI * 6) * pull * 0.95;

    for (let tier = 0; tier < TIERS; tier++) {
      const orient = tier & 1; // 0: blocks run along x (front-right end), 1: blocks run along y (front-left end)
      const z0 = tier * BH;
      const cz = z0 + (BH - 0.12) * 0.5;
      const hc = (BH - 0.12) * 0.5;
      const shiftX = tier > 4 ? wobble * ((tier - 4) / 4) : (tier === 4 ? wobble * 0.12 : 0);
      const shiftY = tier > 4 ? -wobble * 0.25 * ((tier - 4) / 4) : 0;

      for (let idx = 0; idx < 3; idx++) {
        const isPull = (tier === 4 && idx === 1);
        const seed = tier * 19 + idx * 37;
        const baseRamp = isPull ? woodActive : ((tier + idx) % 3 === 0 ? woodLight : (tier + idx) % 3 === 1 ? woodMain : woodDark);

        const pat = (x, y, z, face) => {
          const isEnd = (orient === 0 && face === 1) || (orient === 1 && face === 2);
          if (isEnd) {
            const u = orient === 0 ? (y - cy) : (x - cx);
            const v = z - cz;
            const ring = Math.hypot(u * 0.8, v * 1.1);
            if (ring < 0.95) return woodEndDk;
            if (Math.abs(ring - 2.1) < 0.35) return woodEndDk;
            return woodEnd;
          }
          const along = orient === 0 ? x : y;
          const across = orient === 0 ? y : x;
          const g = Math.sin((across + z * 0.8) * 1.6 + Math.sin(along * 0.28 + seed) * 0.8);
          if (g > 0.80) return woodDark;
          if (g < -0.78) return woodLight;
          if ((h2(Math.round(along * 2 + seed), Math.round(across * 2 + z * 3)) & 63) === 0) return woodDark;
          return baseRamp;
        };

        let cx, cy, ha, hb;
        if (orient === 0) {
          cx = shiftX + (isPull ? slide : 0);
          cy = -BL * 0.5 + (idx + 0.5) * BW + shiftY;
          ha = BL * 0.5 - 0.1;
          hb = BW * 0.5 - GAP;
        } else {
          cx = -BL * 0.5 + (idx + 0.5) * BW + shiftX;
          cy = shiftY;
          ha = BW * 0.5 - GAP;
          hb = BL * 0.5 - 0.1;
        }
        addBox(cx, cy, cz, ha, hb, hc, baseRamp, pat, true);
      }
    }

    if (pull > 0.52) {
      const mx = Math.round(OX + BL * 0.5 + slide + 3.5);
      const my = Math.round(OY + (BL * 0.5 + slide) * 0.5 - 4.5 * BH - 3);
      sparks.push([mx, my, pull > 0.8 ? 2 : 1, SPARK]);
      sparks.push([mx + 3, my + 4, 0, DUST]);
    }
    if (Math.abs(wobble) > 0.55) {
      const side = wobble > 0 ? 1 : -1;
      sparks.push([OX + side * 16, Math.round(OY - TIERS * BH - 11), 0, SPARK]);
      sparks.push([OX + side * 18, Math.round(OY - TIERS * BH - 9), 0, DUST]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const sTop = shade(LZ / LL), sLeft = shade(LY / LL), sRight = shade(LX / LL);

    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.415 + 1.5, ry = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const res = hitBox(p, X0, Y0);
          if (res < -1e8) continue;
          const face = Math.round(res - Math.floor(res / 10) * 10);
          const hs = (res - face) * 0.1;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lx = X0 + hs, ly = Y0 + hs, lz = hs;
          const r = p.pat(lx, ly, lz, face);
          const sh = face === 3 ? sTop : face === 2 ? sLeft : sRight;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[sh];
          lin[i] = SEAM_COL;
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < sparks.length; k++) {
      const sp = sparks[k];
      if (sp[2] === 0) put(sp[0], sp[1], sp[3]);
      else star(sp[0], sp[1], sp[2], sp[3]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_balance_tower_iso;
},
function(){
const colored_wax_crayon_box_iso = (() => {
  // 六色のクレヨンが並ぶ小さな紙箱　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#fff5b8");

  const boxYel = ramp("#f0bf35", 0.50);
  const boxIn = ramp("#7d521a", 0.58);
  const grnBand = ramp("#329c5a", 0.52);
  const cream = ramp("#fff3d4", 0.30);
  const bandInk = ramp("#2c2222", 0.50);
  const waxRamps = [
    ramp("#e03636", 0.52),
    ramp("#ed7a24", 0.50),
    ramp("#f2c82e", 0.46),
    ramp("#34ab53", 0.52),
    ramp("#2e7be0", 0.52),
    ramp("#8648c4", 0.52)
  ];

  // Crisp 5x7 digit "6" bitmap for box badge
  const DIG6 = [
    ".##.",
    "#...",
    "###.",
    "#..#",
    ".##."
  ];

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function box(cx, cy, cz, a, b, c, mat, pat, strong) {
    prims.push({ k: 0, cx, cy, cz, a, b, c, r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong ? 1 : 0 });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat, strong) {
    prims.push({ k: 1, cx, cy, cz: (z0 + z1) * 0.5, z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: strong ? 1 : 0 });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(sx, sy, r, c) {
    put(sx, sy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, f = 0;
      let ta = p.cx - p.a - ox, tb = p.cx + p.a - ox;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 1; }
      ta = p.cy - p.b - oy; tb = p.cy + p.b - oy;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 2; }
      ta = p.cz - p.c; tb = p.cz + p.c;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 3; }
      if (hi < lo) return false;
      hs = hi;
      hnx = f === 1 ? 1 : 0; hny = f === 2 ? 1 : 0; hnz = f === 3 ? 1 : 0;
      return true;
    }
    const ux = ox - p.cx, uy = oy - p.cy, kk = p.kk, w0 = p.r0 - kk * p.z0;
    const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = sa > p.z0 ? sa : p.z0;
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      hs = p.z1; hnx = 0; hny = 0; hnz = 1;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0);
    const ll = Math.hypot(xx, yy, kk * rr) || 1;
    hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    // Box oriented so wide front (+y) faces left-front and short side (+x) faces right-front
    const hxLen = 20.5, hyWid = 7.4, boxH = 22.5;

    // Back cardboard flap leaning straight up behind the crayons
    const flapPat = (x, y, z) => {
      if (z > boxH + 12.2) return boxYel;
      if (y > -hyWid + 0.8 && z < boxH + 11.2) return boxIn;
      return boxYel;
    };
    box(0, -hyWid + 1.1, boxH + 6.8, hxLen - 0.6, 1.1, 6.8, boxYel, flapPat, true);
    // Cute rounded flap side tabs
    box(-hxLen + 2.4, -hyWid + 1.1, boxH + 14.2, 2.0, 1.0, 1.1, boxYel, null, false);
    box(hxLen - 2.4, -hyWid + 1.1, boxH + 14.2, 2.0, 1.0, 1.1, boxYel, null, false);
    box(0, -hyWid + 1.1, boxH + 14.5, hxLen - 4.4, 1.0, 1.4, boxYel, null, false);

    // Side & back walls forming true hollow open-top box
    box(0, -hyWid + 1.0, boxH * 0.5, hxLen, 1.0, boxH * 0.5, boxIn, null, true);
    box(-hxLen + 1.1, 0, boxH * 0.5, 1.1, hyWid, boxH * 0.5, boxYel, (x, y, z) => {
      const wave = Math.sin((y + hyWid) / (hyWid * 2) * Math.PI) * 1.4;
      if (z > 4.2 + wave && z < 9.5 + wave) return grnBand;
      return boxYel;
    }, true);
    box(hxLen - 1.1, 0, boxH * 0.5, 1.1, hyWid, boxH * 0.5, boxYel, (x, y, z) => {
      const wave = Math.sin((y + hyWid) / (hyWid * 2) * Math.PI) * 1.4;
      if (z > 4.2 + wave && z < 9.5 + wave) return grnBand;
      return boxYel;
    }, true);
    // Box floor
    box(0, 0, 1.2, hxLen - 1.0, hyWid - 1.0, 1.2, boxIn, null, false);

    // 6 cylindrical rainbow crayons with cone tips bouncing in staggered wave!
    for (let i = 0; i < 6; i++) {
      const local = (t - i * 6 + N) % N;
      const lift = local < 12 ? Math.sin((local / 12) * Math.PI) * 6.4 : 0;
      const cx = -15.3 + i * 6.12;
      const cy = -0.2;
      const zBase = 16.6 + lift;
      const wr = waxRamps[i];
      grp(() => {
        // Paper wrapper cylinder
        cyl(cx, cy, 4.0 + lift, zBase + 9.2, 2.75, 2.75, wr, (x, y, z) => {
          const lz = z - (zBase + 9.2);
          if (lz > -3.2 && lz < -1.8) return bandInk;
          if (lz > -0.6) return wr;
          return wr;
        }, true);
        // Tapered conical wax tip
        cyl(cx, cy, zBase + 9.2, zBase + 16.2, 2.7, 0.55, wr, null, true);
      });
      if (lift > 5.0) {
        const sx = Math.round(OX + (cx - cy) + 2);
        const sy = Math.round(OY + (cx + cy) * 0.5 - (zBase + 18.2));
        sparks.push([sx, sy, 1, SPARK]);
      }
    }

    // Front yellow box wall with curved green decorative band & "6" badge
    const frontPat = (x, y, z) => {
      if (y < hyWid - 0.6) return boxYel;
      // Front badge centered at x = 0, z = 10.6..19.2
      if (Math.abs(x) <= 6.8 && z >= 10.4 && z <= 19.0) {
        if (Math.abs(x) > 6.0 || z < 11.2 || z > 18.2) return boxYel;
        // Rainbow dot row at bottom of badge
        if (z >= 11.4 && z <= 12.6) {
          const di = Math.floor((x + 5.1) / 1.75);
          if (di >= 0 && di < 6 && Math.abs(((x + 5.1) % 1.75) - 0.85) < 0.6) return waxRamps[di];
        }
        // Crisp digit "6"
        const gx = Math.floor((x + 2.4) / 1.25);
        const gy = Math.floor((17.8 - z) / 0.98);
        if (gx >= 0 && gx < 4 && gy >= 0 && gy < 5 && DIG6[gy][gx] === "#") return bandInk;
        return cream;
      }
      const wave = Math.sin((x + hxLen) / (hxLen * 2) * Math.PI * 2) * 1.4;
      if (z >= 2.2 + wave && z <= 7.8 + wave) return grnBand;
      return boxYel;
    };
    // Lower front wall + side shoulders creating a cute U-shaped rim dip revealing crayon labels
    box(0, hyWid - 1.0, 9.6, hxLen, 1.0, 9.6, boxYel, frontPat, true);
    box(-hxLen + 4.4, hyWid - 1.0, 20.8, 4.4, 1.0, 1.7, boxYel, null, false);
    box(hxLen - 4.4, hyWid - 1.0, 20.8, 4.4, 1.0, 1.7, boxYel, null, false);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.415 + 1.5, ry = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lx = X0 + hs, ly = Y0 + hs, lz = hs;
          const r = p.pat ? p.pat(lx, ly, lz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < sparks.length; k++) star(sparks[k][0], sparks[k][1], sparks[k][2], sparks[k][3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return colored_wax_crayon_box_iso;
},
function(){
const wooden_bedside_caddy_iso = (() => {
  // 小物が収まる木製サイドテーブル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  const oakTop = ramp("#deb276", 0.48);
  const oakSide = ramp("#b4824b", 0.54);
  const oakDark = ramp("#875930", 0.56);
  const brass = ramp("#e8bf54", 0.46);
  const bookRed = ramp("#be3842", 0.52);
  const bookDark = ramp("#8f242c", 0.54);
  const pages = ramp("#f0e6d2", 0.32);
  const ribbon = ramp("#f2ca4d", 0.42);
  const mug = ramp("#7eb8b2", 0.50);
  const coffee = ramp("#4a2614", 0.45);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], mist = [], nid = 0, gid = 0, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function endRot() { curM = null; curT = null; }
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat, strong) {
    add({ k: 0, c: [cx, cy, cz], a, b, cc: c, r: Math.hypot(a, b, c), mat, pat, s: strong ? 1 : 0 });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat, strong) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, s: strong ? 1 : 0 });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, strong) {
    add({ k: 3, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), w, zf, r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, s: strong ? 1 : 0 });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat, pat, strong) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    add({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, pat, s: strong ? 1 : 0
    });
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function steam(x, y, z, h, f, seed) {
    const s = scr(x, y, z);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 7 + N) % 10 >= 6) continue;
      const px0 = Math.round(s[0] + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.6);
      mist.push([px0, s[1] - k]);
      if (k < h - 4) mist.push([px0 + 1, s[1] - k]);
    }
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const c = p.c;
      let lo = -1e9, hi = 1e9, fnx = 0, fny = 0, fnz = 0;
      const check = (o, d, minV, maxV, ax) => {
        if (Math.abs(d) < 1e-8) return o >= minV && o <= maxV;
        let t1 = (minV - o) / d, t2 = (maxV - o) / d, sgn = -1;
        if (t1 > t2) { const w = t1; t1 = t2; t2 = w; sgn = 1; }
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; fnx = ax === 0 ? sgn : 0; fny = ax === 1 ? sgn : 0; fnz = ax === 2 ? sgn : 0; }
        return lo <= hi;
      };
      if (!check(ox, dx, c[0] - p.a, c[0] + p.a, 0) || !check(oy, dy, c[1] - p.b, c[1] + p.b, 1) || !check(oz, dz, c[2] - p.cc, c[2] + p.cc, 2)) return false;
      hs = hi; hnx = fnx; hny = fny; hnz = fnz; return true;
    }
    if (p.k === 1 || p.k === 3) {
      const c = p.c, ux = ox - c[0], uy = oy - c[1], kk = p.kk, w0 = p.r0 + kk * (oz - p.z0);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (p.z0 - oz) / dz, zb = (p.z1 - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const xx = ux + hs * dx, yy = uy + hs * dy, ri = p.r0 + kk * (p.z1 - p.z0) - p.w;
          if (xx * xx + yy * yy < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (p.zf - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, ll = Math.hypot(wx, wy) || 1; hnx = -wx / ll; hny = -wy / ll; hnz = 0.15; }
          }
        }
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs * dx, yy = uy + hs * dy, rr = p.r0 + kk * (oz + hs * dz - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    // k === 4: oriented capped cylinder along (ux,uy,uz)
    const vx = ox - p.ax, vy = oy - p.ay, vz = oz - p.az;
    const dDotU = dx * p.ux + dy * p.uy + dz * p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = dx - dDotU * p.ux, dpy = dy - dDotU * p.uy, dpz = dz - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0 * dx, ry0 = vy + s0 * dy, rz0 = vz + s0 * dz;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 * dx - p.ux * p.l, ry1 = vy + s1 * dy - p.uy * p.l, rz1 = vz + s1 * dz - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; curM = null; curT = null;
    const ph = t / N;
    const sheen = -24 + ph * 48;

    // 3 splayed tapered white-oak legs with brass ferrules
    const legAngles = [Math.PI * 0.18, Math.PI * 0.82, Math.PI * 1.48];
    for (let i = 0; i < 3; i++) {
      const a = legAngles[i];
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = ca * 11.5, ty = sa * 11.5, tz = 24.5;
      const bx = ca * 18.0, by = sa * 18.0, bz = 0.0;
      const mx = tx + (bx - tx) * 0.82, my = ty + (by - ty) * 0.82, mz = tz + (bz - tz) * 0.82;
      grp(() => {
        seg(tx, ty, tz, mx, my, mz, 2.05, oakSide, null, true);
        seg(mx, my, mz, bx, by, bz, 1.65, brass, null, false);
      });
    }

    // Recessed under-table apron ring
    cyl(0, 0, 22.8, 25.5, 16.5, 17.5, oakDark, null, true);

    // Thick beveled white-oak round tabletop with flowing wood grain & sweeping sheen
    const topPat = (x, y, z, inn, nz) => {
      if (nz < 0.5) return oakSide;
      if (Math.abs((x - y) * 0.7 - sheen) < 2.2) return oakTop;
      const g = Math.sin(y * 0.52 + Math.sin(x * 0.18) * 1.2);
      if (g > 0.65) return oakSide;
      return oakTop;
    };
    cyl(0, 0, 25.2, 29.6, 22.4, 23.0, oakTop, topPat, true);

    // Tilted crimson hardcover book resting neatly on the left-front side of tabletop
    rot(Rz(0.30), [-4.5, 3.2, 29.6]);
    grp(() => {
      box(-4.5, 3.2, 30.2, 8.0, 10.2, 0.7, bookDark, null, true);
      box(-4.0, 3.3, 31.5, 7.4, 9.4, 0.9, pages, (x, y, z) => {
        if (x < -10.9) return bookDark;
        if (Math.abs(x + 2.0) < 0.9 && y > 10.5 && z < 32.1) return ribbon;
        return pages;
      }, false);
      box(-4.5, 3.2, 32.9, 8.0, 10.2, 0.75, bookRed, (x, y, z, inn, nz) => {
        if (nz > 0.5 && Math.hypot(x + 4.5, y - 3.2) < 1.8) return brass;
        return bookRed;
      }, true);
    });
    // Tiny hanging gold bookmark ribbon peeking off book edge
    box(-1.8, 12.9, 30.5, 0.85, 0.85, 1.35, ribbon, null, false);
    endRot();

    // Cozy mint-ceramic coffee mug on right side with dark coffee & curved D-handle
    const mx = 9.0, my = -4.5, mz = 29.6;
    grp(() => {
      tube(mx, my, mz, mz + 10.4, 5.2, 5.6, 1.15, mz + 8.6, mug, (x, y, z, inn, nz) => (inn && nz > 0.5) ? coffee : mug, true);
      // Curved handle pointing outward right (+x, -y)
      const hPts = [];
      for (let k = 0; k <= 6; k++) {
        const a = -Math.PI * 0.42 + (k / 6) * Math.PI * 0.84;
        hPts.push([mx + 5.1 + Math.cos(a) * 3.8, my - 1.2 - Math.cos(a) * 1.4, mz + 5.2 + Math.sin(a) * 3.6]);
      }
      for (let k = 0; k < hPts.length - 1; k++) {
        seg(hPts[k][0], hPts[k][1], hPts[k][2], hPts[k + 1][0], hPts[k + 1][1], hPts[k + 1][2], 1.1, mug, null, false);
      }
    });

    steam(mx - 1, my, mz + 12, 13, t, 0);
    steam(mx + 2, my - 1, mz + 13, 10, t, 2);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1.5, ry = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let lx = X0 + hs, ly = Y0 + hs, lz = hs;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            const tt = p.t, ax = lx - tt[0], ay = ly - tt[1], az = lz - tt[2];
            lx = M[0] * ax + M[3] * ay + M[6] * az; ly = M[1] * ax + M[4] * ay + M[7] * az; lz = M[2] * ax + M[5] * ay + M[8] * az;
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(lx, ly, lz, hin, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s;
          let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
          if (p.k === 1 && nz > 0.5 && Math.abs((lx - ly) * 0.7 - sheen) < 2.2) sh = 4;
          col[i] = r[sh];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < mist.length; k++) {
      const m = mist[k];
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx0 = m[0] + d[0], my0 = m[1] + d[1];
        if (mx0 >= 2 && my0 >= 2 && mx0 < size - 2 && my0 < size - 2 && !buf[my0 * size + mx0]) buf[my0 * size + mx0] = MISTL;
      }
    }
    for (let k = 0; k < mist.length; k++) put(mist[k][0], mist[k][1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_bedside_caddy_iso;
},
function(){
const glass_liebig_condenser_iso = (() => {
  // 螺旋管を青い液が流れる冷却器　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 32, 62], L = [245, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#1c2238"), WHITE = hx("#ffffff"), SPARK = hx("#9cf0ff");
  const GLASS_HI = hx("#e8fbff"), GLASS_MID = hx("#a8dcf2"), GLASS_RIM = hx("#69a6cc"), GLASS_DK = hx("#4b7fa3");
  const GLASS_IN = hx("#79b8d9");

  const coilGlass = ramp("#dff6ff", 0.56);
  const liqFlow = ramp("#1d88ed", 0.50);
  const liqHead = ramp("#72dcff", 0.32);
  const stopper = ramp("#516d88", 0.55);
  const nozzle = ramp("#94cde8", 0.45);
  const glassBack = ramp("#8cc6e3", 0.42);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), w, zf, r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: gid || ++nid });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, id: gid || ++nid
    });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(sx, sy, r, c) {
    put(sx, sy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const ux = ox - p.c[0], uy = oy - p.c[1], kk = p.kk, w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > p.z0 ? sa : p.z0;
      if (sb >= p.z1) {
        if (p.z1 < lo) return false;
        hs = p.z1; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const xx = ux + hs, yy = uy + hs, ri = p.r0 + kk * (p.z1 - p.z0) - p.w;
          if (xx * xx + yy * yy < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) { hs = p.zf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs, wy = uy + hs, ll = Math.hypot(wx, wy) || 1; hnx = -wx / ll; hny = -wy / ll; hnz = 0.15; }
          }
        }
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = -c[2] / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    const ph = t / N;

    // Lower glass drip nozzle + falling animated blue droplet
    cyl(0, 0, 8.2, 12.6, 2.0, 5.2, nozzle, null);
    if (ph < 0.42) {
      const r = 1.5 + (ph / 0.42) * 1.3;
      ell(0, 0, 7.0 - (ph / 0.42) * 1.2, r, r, r * 1.15, liqFlow);
    } else if (ph < 0.88) {
      const fd = (ph - 0.42) / 0.46;
      ell(0, 0, 5.6 - fd * 8.2, 2.0, 2.0, 2.7, liqHead);
    } else {
      const sd = (ph - 0.88) / 0.12;
      ell(-2 - sd * 2, 1 + sd, -2.8, 0.9, 0.9, 0.9, liqHead);
      ell(2 + sd * 2, -1 - sd, -2.8, 0.9, 0.9, 0.9, liqHead);
    }

    // Two glass side nozzles (lower-left inlet along +y, upper-right outlet along -y)
    seg(0, 11.2, 16.5, 0, 20.8, 16.5, 2.8, nozzle);
    seg(0, -11.2, 35.5, 0, -20.8, 35.5, 2.8, nozzle);

    // Rubber stopper + flared glass funnel mouth holding blue liquid inside
    cyl(0, 0, 40.5, 45.2, 8.4, 7.5, stopper, null);
    tube(0, 0, 45.2, 50.8, 5.6, 8.1, 1.35, 48.6, nozzle, (x, y, z, inn, nz) => (inn && nz > 0.5) ? liqFlow : nozzle);

    // 3D helical inner glass coil (3.0 clean bold loops) with two blue liquid pulses descending!
    const segs = 48;
    const zTop = 38.8, zBot = 14.2, R = 8.4, loops = 3.0;
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2 * loops;
      const pt = [Math.cos(a) * R, Math.sin(a) * R, zTop - u * (zTop - zBot)];
      if (prev) {
        const d1 = (u - ph + 1) % 1;
        const d2 = (u - (ph + 0.5) + 1) % 1;
        const flow = (d1 < 0.30 || d2 < 0.24);
        const head = (d1 < 0.08 || d2 < 0.07);
        const m = flow ? (head ? liqHead : liqFlow) : coilGlass;
        seg(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 2.4, m);
      }
      prev = pt;
    }

    // Sparkles blinking around the glass condenser
    if (t < 12 || (t >= 18 && t < 28)) star(19, 25, (t % 12 < 5) ? 2 : 1, SPARK);
    if (t >= 10 && t < 26) star(61, 41, (t >= 15 && t < 21) ? 2 : 1, SPARK);
    if (t >= 26 || t < 6) star(54, 15, 1, SPARK);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    // Faint back glass cylinder shell behind coil (so object reads as enclosed glass tube!)
    const J_Z0 = 12.2, J_Z1 = 40.8, J_R = 12.8;
    for (let y = 2; y < size - 2; y++) {
      const sy = y + 0.5 - OY;
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - J_R * J_R;
        const D = B * B - 2 * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
        const lo = Math.max(sa, J_Z0), hi = Math.min(sb, J_Z1);
        if (hi < lo) continue;
        // Back wall tint (behind coil)
        const i = row + x;
        const wx = X0 + sa, wy = Y0 + sa;
        if (sa >= J_Z0 && sa <= J_Z1) {
          col[i] = ((x + y) & 1) ? GLASS_IN : glassBack[2];
          dep[i] = X0 + Y0 + 3 * sa;
          oid[i] = 900;
        } else if (lo <= J_Z0 + 0.5 && sb >= J_Z0) {
          col[i] = GLASS_IN;
          dep[i] = X0 + Y0 + 3 * lo;
          oid[i] = 900;
        }
      }
    }

    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.415 + 1.5, ry = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lx = X0 + hs, ly = Y0 + hs, lz = hs;
          const r = p.pat ? p.pat(lx, ly, lz, hin, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    // Transparent front outer glass cylinder overlay (rims, end rings, crisp specular bars!)
    for (let y = 2; y < size - 2; y++) {
      const sy = y + 0.5 - OY;
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - J_R * J_R;
        const D = B * B - 2 * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
        const lo = Math.max(sa, J_Z0), hi = Math.min(sb, J_Z1);
        if (hi < lo) continue;
        const i = row + x;
        const wx = X0 + hi, wy = Y0 + hi;
        if (sb >= J_Z1 && J_Z1 >= lo) {
          // Top rim of outer glass jacket
          const rr = Math.hypot(wx, wy);
          if (rr > J_R - 1.9) { col[i] = wx < wy ? GLASS_HI : GLASS_MID; oid[i] = 901; }
          else if (!col[i]) { col[i] = GLASS_IN; oid[i] = 901; }
        } else if (hi > J_Z0 && hi < J_Z1) {
          const nd = (wx + wy) / (J_R * 1.4142);
          const sideU = (wx - wy) / (J_R * 1.4142);
          if (nd < 0.25) {
            col[i] = sideU < 0 ? GLASS_MID : GLASS_DK;
            oid[i] = 901;
          } else if (Math.abs(hi - J_Z0) < 1.1 || Math.abs(hi - J_Z1) < 1.1) {
            col[i] = sideU < 0.1 ? GLASS_HI : GLASS_RIM;
            oid[i] = 901;
          } else if (sideU > -0.78 && sideU < -0.66 && hi > J_Z0 + 2.5 && hi < J_Z1 - 2.5 && !col[i]) {
            col[i] = WHITE;
          } else if (sideU > -0.76 && sideU < -0.68 && hi > J_Z0 + 3.0 && hi < J_Z1 - 3.0 && ((x + y) & 1) === 0) {
            col[i] = GLASS_HI;
          } else if (sideU > 0.66 && sideU < 0.76 && hi > J_Z0 + 3 && hi < J_Z1 - 3 && !col[i]) {
            col[i] = GLASS_RIM;
          }
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 900 && oid[i] !== 901) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] < 900 && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < sparks.length; k++) star(sparks[k][0], sparks[k][1], sparks[k][2], sparks[k][3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glass_liebig_condenser_iso;
},
function(){
const pocket_gps_tracker_tag_iso = (() => {
  // 青い波を放つ丸い紛失防止タグ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 44, 72], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#222a40"), WAVE_OUT = hx("#4aa2de");
  const silv = ramp("#aebccc", 0.50);
  const shell = ramp("#e8eff7", 0.30);
  const cyanOn = ramp("#2ca0f5", 0.42);
  const cyanOff = ramp("#1b6bc2", 0.48);
  const pulseCols = [hx("#4fc2ff"), hx("#8ee0ff"), hx("#d4f4ff")];
  const WHITE = hx("#ffffff");

  // Rotate around screen-horizontal axis (1, -1, 0)/sqrt(2) TOWARD viewer so domed pearl face & blue pin show clearly!
  const tilt = -0.58;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ux = 0.70710678, uy = -0.70710678;
  // Rodrigues matrix for axis (ux, uy, 0)
  const R = [
    ct + ux * ux * (1 - ct), ux * uy * (1 - ct), uy * st,
    ux * uy * (1 - ct), ct + uy * uy * (1 - ct), -ux * st,
    -uy * st, ux * st, ct
  ];

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], waves = [], nid = 0;
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: ++nid });
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) return;
    const i = y * size + x;
    if (!col[i]) { buf[i] = c; }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const ox = R[0] * X0 + R[3] * Y0, oy = R[1] * X0 + R[4] * Y0, oz = R[2] * X0 + R[5] * Y0;
    const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
    if (p.k === 1) {
      const c = p.c, ux0 = ox - c[0], uy0 = oy - c[1], kk = p.kk, w0 = p.r0 + kk * (oz - p.z0);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux0 * dx + uy0 * dy - kk * dz * w0, C = ux0 * ux0 + uy0 * uy0 - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (p.z0 - oz) / dz, zb = (p.z1 - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux0 + hs * dx, yy = uy0 + hs * dy, rr = p.r0 + kk * (oz + hs * dz - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = (oz - c[2]) / p.rz;
    const ex = dx / p.rx, ey = dy / p.ry, ez = dz / p.rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
    return true;
  }

  function render(t) {
    prims = []; waves = []; nid = 0;
    const ph = t / N;
    const glow = Math.sin(ph * Math.PI * 2);
    const bright = glow > -0.1;
    const pinRing = glow > 0.45;
    const pinMat = bright ? cyanOn : cyanOff;

    // Keyring eyelet loop extending from top-back (-x, -y) of chrome rim
    cyl(-10.8, -10.8, -1.6, 2.0, 3.8, 3.8, silv, (x, y) => {
      if (Math.hypot(x + 10.8, y + 10.8) < 1.65) return null;
      return silv;
    });

    // Brushed chrome rounded puck rim
    cyl(0, 0, -4.6, 2.6, 15.2, 15.2, silv, null);
    // Slight beveled chrome bottom curve
    ell(0, 0, -4.0, 15.0, 15.0, 2.5, silv, null);

    // Domed pearl-white ceramic face with glowing blue locator pin mapped in 3D!
    const facePat = (x, y, z) => {
      const u = (x - y) * 0.7071;
      const v = -(x + y) * 0.7071;
      const d = Math.hypot(u, v);
      if (pinRing && Math.abs(d - 8.2) < 0.95) return pinMat;
      // Pin head circle
      const hd = Math.hypot(u, v - 2.0);
      if (hd < 4.2) {
        if (hd < 1.5) return shell;
        return pinMat;
      }
      // Pin pointed teardrop tail seamlessly joined to pin head
      if (v <= 2.2 && v >= -6.4) {
        const hw = Math.max(0, 3.8 * (v + 6.4) / 8.6);
        if (Math.abs(u) <= hw) return pinMat;
      }
      // Small status LED dot beneath pin
      if (Math.hypot(u, v + 8.6) < 0.95) return bright ? pinMat : silv;
      return shell;
    };
    ell(0, 0, 1.6, 12.6, 12.6, 4.6, shell, facePat);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const wx = R[0] * p.c[0] + R[1] * p.c[1] + R[2] * p.c[2];
      const wy = R[3] * p.c[0] + R[4] * p.c[1] + R[5] * p.c[2];
      const wz = R[6] * p.c[0] + R[7] * p.c[1] + R[8] * p.c[2];
      const bx = OX + (wx - wy), by = OY + (wx + wy) * 0.5 - wz;
      const rx = p.r * 1.42 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = wx + wy + wz + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const ox = R[0] * X0 + R[3] * Y0, oy = R[1] * X0 + R[4] * Y0, oz = R[2] * X0 + R[5] * Y0;
          const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
          const lx = ox + hs * dx, ly = oy + hs * dy, lz = oz + hs * dz;
          const r = p.pat ? p.pat(lx, ly, lz) : p.mat;
          if (!r) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = R[0] * hnx + R[1] * hny + R[2] * hnz;
          const ny = R[3] * hnx + R[4] * hny + R[5] * hnz;
          const nz = R[6] * hnx + R[7] * hny + R[8] * hnz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Two expanding 3D tilted blue ripple rings radiating around the smart tag!
    const waveBuf = new Uint32Array(len);
    for (let k = 0; k < 2; k++) {
      const rp = (ph + k * 0.5) % 1;
      const rr = 16.4 + rp * 6.0;
      const wc = rp < 0.35 ? pulseCols[0] : rp < 0.72 ? pulseCols[1] : pulseCols[2];
      const gap = 0.28 + rp * 0.14;
      const quads = [
        [-Math.PI * 0.25 + gap, Math.PI * 0.25 - gap],
        [Math.PI * 0.25 + gap, Math.PI * 0.75 - gap],
        [Math.PI * 0.75 + gap, Math.PI * 1.25 - gap],
        [-Math.PI * 0.75 + gap, -Math.PI * 0.25 - gap]
      ];
      for (let q = 0; q < 4; q++) {
        const a0 = quads[q][0], a1 = quads[q][1];
        for (let s = 0; s <= 24; s++) {
          const a = a0 + (a1 - a0) * (s / 24);
          const lx = Math.cos(a) * rr, ly = Math.sin(a) * rr, lz = 1.6;
          const wx = R[0] * lx + R[1] * ly + R[2] * lz;
          const wy = R[3] * lx + R[4] * ly + R[5] * lz;
          const wz = R[6] * lx + R[7] * ly + R[8] * lz;
          const sx = Math.round(OX + (wx - wy));
          const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
          if (sx >= 3 && sy >= 3 && sx < size - 3 && sy < size - 3 && !buf[sy * size + sx]) {
            waveBuf[sy * size + sx] = wc;
            if (rp < 0.5 && !buf[sy * size + sx + 1]) waveBuf[sy * size + sx + 1] = wc;
          }
        }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (waveBuf[i]) buf[i] = waveBuf[i];
        else if (!buf[i] && (waveBuf[i - 1] || waveBuf[i + 1] || waveBuf[i - size] || waveBuf[i + size])) buf[i] = WAVE_OUT;
      }
    }

    // Crisp glossy arc glint pixel on upper-left of tag dome
    const gx = Math.round(OX - 6), gy = Math.round(OY - 6);
    if (buf[gy * size + gx]) buf[gy * size + gx] = WHITE;

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pocket_gps_tracker_tag_iso;
},
function(){
const ornate_iron_bollard_iso = (() => {
  // 鎖で繋がる街角の装飾車止め柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 59;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 20, 32], L = [235, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#141c1a"), WHITE = hx("#eef7ff"), SPARK = hx("#8ac9a1");

  const iron = ramp("#2e6149", 0.58);
  const ironDk = ramp("#1e4030", 0.56);
  const brass = ramp("#d9a93c", 0.48);
  const chainMat = ramp("#566375", 0.58);
  const chainHi = ramp("#a8bad1", 0.40);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function polyPrism(z0, z1, pts, mat) {
    const pls = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const ll = Math.hypot(ex, ey); ex /= ll; ey /= ll;
      const a = ey, b = -ex;
      pls.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    pls.push([0, 0, 1, z1], [0, 0, -1, -z0]);
    let cx = 0, cy = 0, mr = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= pts.length; cy /= pts.length;
    for (const p of pts) mr = Math.max(mr, Math.hypot(p[0] - cx, p[1] - cy));
    prims.push({ k: 0, c: [cx, cy, (z0 + z1) * 0.5], pl: pls.flat(), r: Math.hypot(mr, (z1 - z0) * 0.5), mat, id: gid || ++nid });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: gid || ++nid });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, id: gid || ++nid
    });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(sx, sy, r, c) {
    put(sx, sy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const ll = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / ll; hny = P[bi + 1] / ll; hnz = P[bi + 2] / ll;
      return true;
    }
    if (p.k === 1) {
      const ux = ox - p.c[0], uy = oy - p.c[1], kk = p.kk, w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > p.z0 ? sa : p.z0;
      if (sb >= p.z1) {
        if (p.z1 < lo) return false;
        hs = p.z1; hnx = 0; hny = 0; hnz = 1;
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = -c[2] / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function addBollard(bx, by, sc, glintZ) {
    grp(() => {
      // Octagonal plinth base
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) * Math.PI / 4;
        pts.push([bx + Math.cos(a) * 8.0 * sc, by + Math.sin(a) * 8.0 * sc]);
      }
      polyPrism(0, 4.4 * sc, pts, ironDk);
      // Bell flare molding
      cyl(bx, by, 4.2 * sc, 11.4 * sc, 6.9 * sc, 4.0 * sc, iron, null);
      // Fluted tapered cast-iron shaft
      cyl(bx, by, 11.2 * sc, 33.4 * sc, 4.3 * sc, 3.2 * sc, iron, (x, y, z) => {
        if (Math.abs(z - glintZ) < 1.8 && (x - bx) < (y - by)) return brass;
        const a = Math.atan2(y - by, x - bx);
        return Math.cos(a * 6) < -0.5 ? ironDk : iron;
      });
      // Raised collar rings + aged brass medallion band
      cyl(bx, by, 11.8 * sc, 13.6 * sc, 4.9 * sc, 4.9 * sc, iron, null);
      cyl(bx, by, 26.2 * sc, 28.0 * sc, 4.5 * sc, 4.5 * sc, iron, null);
      cyl(bx, by, 28.2 * sc, 30.2 * sc, 4.1 * sc, 4.1 * sc, brass, null);
      cyl(bx, by, 31.8 * sc, 33.4 * sc, 4.8 * sc, 4.8 * sc, iron, null);
      // Giboshi lotus finial orb + pointed tip
      ell(bx, by, 38.0 * sc, 5.1 * sc, 5.1 * sc, 5.6 * sc, iron);
      cyl(bx, by, 42.6 * sc, 46.8 * sc, 2.2 * sc, 0.45 * sc, iron, null);
    });
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const sag = 13.0 + Math.sin(ph) * 2.4;
    const sway = Math.sin(ph + 0.6) * 2.0;
    const glintZ = 6 + (t / N) * 34;

    const lx = -10.2, ly = 10.2;
    const rx = 11.2, ry = -11.2;
    addBollard(lx, ly, 0.94, glintZ);
    addBollard(rx, ry, 0.90, glintZ + 4);

    // Forged chain attachment lugs facing each other
    ell(lx + 3.0, ly - 3.0, 26.0, 2.2, 2.2, 2.2, chainMat);
    ell(rx - 2.8, ry + 2.8, 25.0, 2.1, 2.1, 2.1, chainMat);

    // Draped 3D catenary iron chain with alternating horizontal/vertical oval links!
    const links = 11;
    const ax = lx + 3.4, ay = ly - 3.4, az = 26.0;
    const bx = rx - 3.2, by = ry + 3.2, bz = 25.0;
    for (let k = 0; k <= links; k++) {
      const u = k / links;
      const arch = 4 * u * (1 - u);
      const px0 = ax + (bx - ax) * u + sway * arch * 0.65;
      const py0 = ay + (by - ay) * u + sway * arch * 0.65;
      const pz0 = az + (bz - az) * u - sag * arch;
      const gl = Math.abs(u - (t / N)) < 0.14;
      const cm = gl ? chainHi : chainMat;
      if ((k & 1) === 0) {
        ell(px0, py0, pz0, 2.2, 2.2, 1.5, cm);
      } else {
        ell(px0, py0, pz0, 1.4, 1.4, 2.3, cm);
      }
    }

    if (t >= 4 && t <= 16) star(19, 19, (t >= 8 && t <= 12) ? 2 : 1, SPARK);
    if (t >= 26 && t <= 38) star(60, 20, (t >= 30 && t <= 34) ? 2 : 1, SPARK);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const scx = OX + (p.c[0] - p.c[1]), scy = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rxx = p.r * 1.415 + 1.5, ryy = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(scx - rxx)), xb = Math.min(size - 3, Math.ceil(scx + rxx));
      const ya = Math.max(2, Math.floor(scy - ryy)), yb = Math.min(size - 3, Math.ceil(scy + ryy));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lpx = X0 + hs, lpy = Y0 + hs, lpz = hs;
          const r = p.pat ? p.pat(lpx, lpy, lpz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < sparks.length; k++) star(sparks[k][0], sparks[k][1], sparks[k][2], sparks[k][3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ornate_iron_bollard_iso;
},
function(){
const starry_alpine_lake_iso = (() => {
  // 星空を映す静かな高山湖風景　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 57;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#0e1326");
  const ROCK_L = [hx("#283654"), hx("#3b4f75"), hx("#506891")];
  const ROCK_R = [hx("#131c33"), hx("#1d2b4a"), hx("#283a61")];
  const EARTH_L = hx("#232c45"), EARTH_R = hx("#141b2e");
  const SNOW_T = hx("#eaf5ff"), SNOW_L = hx("#b6d4f2"), SNOW_R = hx("#7597c7");
  const MTN_L = hx("#395891"), MTN_R = hx("#1d325c");
  const WATER_TOP = [hx("#12264d"), hx("#1d3b70"), hx("#2c5494")];
  const WATER_L = [hx("#142f5c"), hx("#1d417a"), hx("#3c73bd")];
  const WATER_R = [hx("#0d1f40"), hx("#132b57"), hx("#254a82")];
  const RIP_LT = hx("#cbe8ff"), RIP_MD = hx("#6da8e0");
  const REF_SNOW = hx("#6b93c9");
  const PINE_L = hx("#1d3d4a"), PINE_R = hx("#0d1e2b");
  const STAR_W = hx("#ffffff"), STAR_B = hx("#b8e6ff"), STAR_G = hx("#ffe9a6");
  const MILKY = hx("#3c5fa3");
  const SHORE_L = hx("#4c6487"), SHORE_R = hx("#293852");

  // Precomputed alpine mountain heightfield over cube [-15..15, -15..15]
  const H = 15;
  const GRID = 31;
  const hMap = new Float32Array(GRID * GRID);
  const lakeZ = 12.0;

  function peak(x, y, cx, cy, h, rx, ry) {
    const dx = Math.abs(x - cx) / rx;
    const dy = Math.abs(y - cy) / ry;
    const d = Math.hypot(dx, dy);
    return Math.max(0, h * (1 - d));
  }

  for (let iy = 0; iy < GRID; iy++) {
    const y = iy - H;
    for (let ix = 0; ix < GRID; ix++) {
      const x = ix - H;
      // Back corner (-x, -y) holds dramatic snow-capped alpine peaks!
      const p1 = peak(x, y, -8, -8, 29.0, 9.5, 9.5);
      const p2 = peak(x, y, -11, 2, 22.0, 8.0, 8.0);
      const p3 = peak(x, y, 2, -10, 24.0, 8.5, 8.5);
      const p4 = peak(x, y, -1, -2, 14.0, 7.5, 7.5);
      const m = Math.max(p1, p2, p3, p4);
      // Natural shoreline curving diagonally across front-right quadrant
      const shoreCurve = x + y + Math.sin(x * 0.35 - y * 0.25) * 2.2;
      let z;
      if (shoreCurve < -2.5) {
        z = Math.max(12.6, 12.0 + m);
      } else if (shoreCurve < 1.2) {
        const u = (1.2 - shoreCurve) / 3.7;
        z = lakeZ - 0.6 + u * 2.2 + m * 0.4;
      } else {
        z = lakeZ - 2.6 - Math.min(2.0, (shoreCurve - 1.2) * 0.12);
      }
      // Slight rocky corner ledge at front-left & front-right edges
      if (x > 10 && y > 10) z = Math.max(z, 12.6);
      if (y > 11 && x < -4) z = Math.max(z, 12.8);
      hMap[iy * GRID + ix] = z;
    }
  }

  function heightAt(x, y) {
    const gx = Math.max(0, Math.min(GRID - 1, Math.round(x + H)));
    const gy = Math.max(0, Math.min(GRID - 1, Math.round(y + H)));
    return hMap[gy * GRID + gx];
  }

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) col[y * size + x] = c;
  }

  // Tiny alpine pine trees along rocky shoreline
  const PINES = [
    [-12, 7, 6], [-9, 9, 5], [-6, 4, 6], [-2, 1, 5],
    [4, -3, 6], [8, -7, 5], [10, -11, 5], [-12, 12, 4]
  ];
  const STARS = [
    [16, 12, 0], [22, 8, 1], [31, 6, 2], [45, 7, 0], [54, 11, 1],
    [60, 17, 2], [13, 19, 1], [63, 25, 0], [25, 16, 0], [49, 15, 2],
    [19, 25, 0], [57, 21, 1], [35, 11, 0], [66, 18, 0]
  ];

  // Isometric helper
  function iso(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const zBuf = new Float32Array(len);
    zBuf.fill(-1e9);

    function plot(sx, sy, depth, c) {
      if (sx < 3 || sy < 3 || sx >= size - 3 || sy >= size - 3) return;
      const i = sy * size + sx;
      if (depth >= zBuf[i]) { zBuf[i] = depth; col[i] = c; }
    }

    // 1. Cutaway rocky strata base & translucent-looking deep water cross-section walls!
    // Front-left face (y = +H, x = -H..H)
    for (let x = -H; x <= H; x += 0.5) {
      const topZ = Math.max(lakeZ, heightAt(x, H));
      const rockZ = Math.min(topZ, heightAt(x, H));
      for (let z = 0; z <= topZ; z += 0.5) {
        const p = iso(x, H, z);
        const depth = x + H + z;
        let c;
        if (z > rockZ) {
          c = z > lakeZ - 1.1 ? WATER_L[2] : (z > lakeZ - 4.2 ? WATER_L[1] : WATER_L[0]);
        } else if (z > lakeZ - 0.5) {
          c = SHORE_L;
        } else if (z > 6.5) {
          c = ((Math.round(x * 2 + z) % 7) === 0) ? ROCK_L[2] : ROCK_L[1];
        } else if (z > 3.0) {
          c = EARTH_L;
        } else {
          c = ROCK_L[0];
        }
        plot(p[0], p[1], depth, c);
      }
    }
    // Front-right face (x = +H, y = -H..H)
    for (let y = -H; y <= H; y += 0.5) {
      const topZ = Math.max(lakeZ, heightAt(H, y));
      const rockZ = Math.min(topZ, heightAt(H, y));
      for (let z = 0; z <= topZ; z += 0.5) {
        const p = iso(H, y, z);
        const depth = H + y + z;
        let c;
        if (z > rockZ) {
          c = z > lakeZ - 1.1 ? WATER_R[2] : (z > lakeZ - 4.2 ? WATER_R[1] : WATER_R[0]);
        } else if (z > lakeZ - 0.5) {
          c = SHORE_R;
        } else if (z > 6.5) {
          c = ((Math.round(y * 2 + z) % 7) === 0) ? ROCK_R[2] : ROCK_R[1];
        } else if (z > 3.0) {
          c = EARTH_R;
        } else {
          c = ROCK_R[0];
        }
        plot(p[0], p[1], depth, c);
      }
    }

    // 2. Top alpine terrain, jagged snow-capped peaks & mirror starry lake surface!
    for (let y = -H; y <= H; y += 0.5) {
      for (let x = -H; x <= H; x += 0.5) {
        const z = heightAt(x, y);
        const isWater = z < lakeZ;
        const surfZ = isWater ? lakeZ : z;
        const p = iso(x, y, surfZ);
        const depth = x + y + surfZ;
        let c;
        if (isWater) {
          // Starry mirror lake reflecting the peaks + twinkling horizontal star ripples!
          const distEdge = Math.max(0, (x + y + 1.5) * 0.14);
          c = distEdge > 2.2 ? WATER_TOP[0] : distEdge > 0.8 ? WATER_TOP[1] : WATER_TOP[2];
          // Reflected snow peaks glimmering in lake water
          const rx = -x * 0.7 - 3.5, ry = -y * 0.7 - 3.5;
          const rh = heightAt(rx, ry);
          if (rh > 20.5 && Math.abs(Math.sin(y * 1.4 - ph)) > 0.15) {
            c = REF_SNOW;
          }
          // Subtle animated horizontal ripples & twinkling reflected star dots
          const rip = Math.sin(x * 0.65 - y * 0.65 + ph * 2) * Math.sin(x * 0.25 + y * 0.75 - ph);
          if (rip > 0.72) c = ((Math.round(x + y) & 1) === 0) ? RIP_LT : RIP_MD;
          else if (rip < -0.78 && Math.sin(ph + x * 0.4) > 0.1) c = STAR_B;
          if (Math.hypot(x - 6, y - 7) < 0.7 && Math.sin(ph * 2) > 0) c = STAR_W;
          if (Math.hypot(x - 2, y - 10) < 0.7 && Math.sin(ph * 2 + 2.0) > 0) c = STAR_G;
          // Crisp water shoreline rim along edges
          if (x > H - 0.6 || y > H - 0.6) c = RIP_MD;
        } else {
          // Determine sunlit west vs shadowed east slope via finite difference
          const hx1 = heightAt(x + 1, y) - heightAt(x - 1, y);
          const hy1 = heightAt(x, y + 1) - heightAt(x, y - 1);
          const lit = (-hx1 * 0.5 + hy1 * 0.9) > 0;
          const snowLine = 22.0 + Math.sin(x * 0.9 + y * 0.7) * 1.8 + (lit ? -1.5 : 1.5);
          if (z > snowLine) {
            c = (Math.abs(hx1) + Math.abs(hy1) < 1.2) ? SNOW_T : (lit ? SNOW_L : SNOW_R);
          } else if (z > 13.6) {
            c = lit ? MTN_L : MTN_R;
          } else {
            c = lit ? SHORE_L : SHORE_R;
          }
        }
        // Fill small vertical riser gaps under steep mountain faces
        const pDown = iso(x, y, surfZ - 1.0);
        for (let sy = p[1]; sy <= Math.min(pDown[1] + 2, size - 4); sy++) {
          plot(p[0], sy, depth - (sy - p[1]) * 0.1, c);
        }
      }
    }

    // 3. Cute tiny alpine pines hugging the shoreline
    for (let i = 0; i < PINES.length; i++) {
      const [px0, py0, h] = PINES[i];
      const baseZ = Math.max(lakeZ + 0.5, heightAt(px0, py0));
      for (let dz = 0; dz < h; dz++) {
        const w = Math.floor((h - dz) * 0.45);
        const pp = iso(px0, py0, baseZ + dz);
        const d = px0 + py0 + baseZ + dz + 2;
        for (let dx = -w; dx <= w; dx++) {
          plot(pp[0] + dx, pp[1], d, dx < 0 ? PINE_L : PINE_R);
        }
      }
    }

    // 4. Twinkling stars & crescent moon floating delicately above the peaks!
    const mx = 61, my = 12;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d1 = Math.hypot(dx, dy);
        const d2 = Math.hypot(dx - 1.7, dy - 0.7);
        if (d1 <= 3.1 && d2 >= 2.5 && !col[(my + dy) * size + (mx + dx)]) {
          put(mx + dx, my + dy, d1 < 2 ? STAR_W : STAR_G);
        }
      }
    }
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, kind] = STARS[i];
      if (col[sy * size + sx]) continue;
      const tw = Math.sin(ph * (1 + (i % 2)) + i * 1.9);
      const baseC = kind === 2 ? STAR_G : kind === 1 ? STAR_B : STAR_W;
      if (tw > 0.65 && i % 3 === 0) {
        put(sx, sy, STAR_W);
        put(sx - 1, sy, STAR_B); put(sx + 1, sy, STAR_B);
        put(sx, sy - 1, STAR_B); put(sx, sy + 1, STAR_B);
      } else if (tw > -0.25) {
        put(sx, sy, baseC);
      }
    }
    // Fleeting shooting star
    if (t >= 8 && t <= 16) {
      const sp = (t - 8) / 8;
      const sx = Math.round(14 + sp * 14);
      const sy = Math.round(11 + sp * 5);
      if (!col[sy * size + sx]) put(sx, sy, STAR_W);
      if (!col[(sy - 1) * size + (sx - 2)]) put(sx - 2, sy - 1, STAR_B);
      if (!col[(sy - 2) * size + (sx - 4)]) put(sx - 4, sy - 2, MILKY);
    }

    // Exterior outline
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return starry_alpine_lake_iso;
},
function(){
const red_brick_corner_step_iso = (() => {
  // 蔦が這う赤レンガの段差足場　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 20, 32], L = [255, 240, 212];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#2d1816"), POLLEN = hx("#fff4a8");

  const brickA = ramp("#be4d32", 0.52);
  const brickB = ramp("#d46846", 0.50);
  const brickC = ramp("#9c3723", 0.54);
  const mortar = ramp("#d9c2a6", 0.36);
  const leafLt = ramp("#6eb84b", 0.46);
  const leafDk = ramp("#3b7a35", 0.52);
  const vineMat = ramp("#2e572b", 0.50);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function h2(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  let prims = [], dots = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], a, b, cc: c, r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: gid || ++nid });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, id: gid || ++nid
    });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 0) {
      const c = p.c;
      let lo = -1e9, hi = 1e9, f = 0;
      let ta = c[0] - p.a - ox, tb = c[0] + p.a - ox;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 1; }
      ta = c[1] - p.b - oy; tb = c[1] + p.b - oy;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 2; }
      ta = c[2] - p.cc; tb = c[2] + p.cc;
      if (ta > lo) lo = ta;
      if (tb < hi) { hi = tb; f = 3; }
      if (hi < lo) return false;
      hs = hi; hnx = f === 1 ? 1 : 0; hny = f === 2 ? 1 : 0; hnz = f === 3 ? 1 : 0;
      return true;
    }
    if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = -c[2] / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function brickPat(x, y, z, f) {
    if (f === 3) {
      // Top running-bond pavers
      const row = Math.floor((y + 40) / 5.4);
      const ry = ((y + 40) % 5.4);
      if (ry < 0.78) return mortar;
      const u = x + 40 + (row & 1) * 4.8;
      if ((u % 9.6) < 0.78) return mortar;
      const n = h2(Math.floor(u / 9.6), row);
      return n > 180 ? brickB : n < 68 ? brickC : brickA;
    }
    // Side vertical walls (f=1 right-front, f=2 left-front)
    const row = Math.floor(z / 4.2);
    const rz = z - row * 4.2;
    if (rz < 0.68) return mortar;
    const coord = f === 1 ? y : x;
    const u = coord + 40 + (row & 1) * 4.6;
    if ((u % 9.2) < 0.75) return mortar;
    const n = h2(Math.floor(u / 9.2) + f * 17, row);
    return n > 175 ? brickB : n < 70 ? brickC : brickA;
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const sway = Math.sin(ph) * 1.9;

    // Two-tier interlocking red brick corner step
    box(0, 0, 5.5, 16.0, 16.0, 5.5, brickA, brickPat);
    box(-7.5, 0, 16.5, 8.5, 16.0, 5.5, brickA, brickPat);

    // Moss cushions tucked in step riser crevice & base corner
    grp(() => {
      ell(1.4, -2.2, 11.8, 3.0, 2.2, 1.5, leafDk);
      ell(0.6, -2.8, 12.6, 2.0, 1.6, 1.3, leafLt);
      ell(1.5, 8.2, 11.5, 2.2, 1.8, 1.2, leafDk);
      ell(2.8, 16.2, 1.8, 2.6, 1.8, 1.5, leafDk);
      ell(2.0, 16.0, 2.6, 1.6, 1.2, 1.1, leafLt);
    });

    // Hanging swaying 3D ivy tendrils tightly hugging brick wall with flat leaf blades!
    grp(() => {
      // Crown leaf cluster on upper step corner
      ell(0.8, -12.6, 22.5, 2.8, 2.0, 1.0, leafLt);
      ell(1.4, -9.2, 22.1, 2.4, 1.9, 0.9, leafDk);
      ell(0.8, -6.2, 22.2, 2.0, 1.8, 0.9, leafLt);

      // Vine 1: drapes from upper right edge down onto lower landing
      let prev = [1.1, -10.5, 22.0];
      for (let s = 1; s <= 7; s++) {
        const u = s / 7;
        const pt = [1.1 + u * 1.1, -10.5 + Math.sin(u * 4.2) * 1.1 + sway * u * 0.45, 22.0 - u * 10.6];
        seg(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 1.0, vineMat);
        if (s >= 1 && s < 7) ell(pt[0] + 0.6, pt[1] + (s & 1 ? 1.5 : -1.5), pt[2], 1.1, 1.9, 1.3, s & 1 ? leafLt : leafDk);
        prev = pt;
      }

      // Vine 2: long cascading sprig swaying over front-right lower corner!
      prev = [16.2, -5.0, 11.4];
      for (let s = 1; s <= 7; s++) {
        const u = s / 7;
        const pt = [16.5 + sway * u * 0.25, -5.0 + Math.sin(u * 4.2 + 0.7) * 1.2 + sway * u * 0.55, 11.4 - u * 9.8];
        seg(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 1.0, vineMat);
        if (s < 7) ell(pt[0] + 0.7, pt[1] + (s & 1 ? -1.6 : 1.6), pt[2], 1.1, 1.9, 1.3, s & 1 ? leafDk : leafLt);
        prev = pt;
      }
      // Small trailing sprig off left-front upper step edge
      prev = [-6.2, 16.2, 21.8];
      for (let s = 1; s <= 6; s++) {
        const u = s / 6;
        const pt = [-6.2 + sway * u * 0.35, 16.5 + sway * u * 0.2, 21.8 - u * 9.6];
        seg(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 0.95, vineMat);
        if (s < 6) ell(pt[0] + (s & 1 ? 1.4 : -1.4), pt[1] + 0.6, pt[2], 1.7, 1.0, 1.2, s & 1 ? leafLt : leafDk);
        prev = pt;
      }
    });

    // Sunlit pollen mote drifting near leaves
    const px0 = Math.round(54 + Math.sin(ph) * 4);
    const py0 = Math.round(25 + (t / N) * 18);
    if (py0 < 48) dots.push([px0, py0, POLLEN]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const scx = OX + (p.c[0] - p.c[1]), scy = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rxx = p.r * 1.415 + 1.5, ryy = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(scx - rxx)), xb = Math.min(size - 3, Math.ceil(scx + rxx));
      const ya = Math.max(2, Math.floor(scy - ryy)), yb = Math.min(size - 3, Math.ceil(scy + ryy));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lpx = X0 + hs, lpy = Y0 + hs, lpz = hs;
          const face = hnz > 0.5 ? 3 : hny > 0.5 ? 2 : 1;
          const r = p.pat ? p.pat(lpx, lpy, lpz, face) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < dots.length; k++) put(dots[k][0], dots[k][1], dots[k][2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return red_brick_corner_step_iso;
},
function(){
const embroidered_apron_pocket_iso = (() => {
  // 小花刺繍入りの赤いカフェエプロン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const zBuf = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 12, 26], L = [255, 240, 234];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#38111b"), CREASE = hx("#5c1422");
  const red = ramp("#c93645", 0.54);
  const cream = ramp("#eef2f7", 0.36);
  const stitch = hx("#b83546");
  const gold = hx("#f5cf64"), brass = hx("#ab7a2b");
  const pink = hx("#f792b2"), petal = hx("#ffffff");
  const leaf = hx("#4e9e54"), leafB = hx("#82d175");

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Rotate apron ~30 deg so it drapes at a rich 3/4 isometric angle showing real thickness & curved wrap
  const SC = 0.88;
  const ang = -0.45, ca = Math.cos(ang), sa = Math.sin(ang);
  function plot3(lx, ly, lz, c, nx, ny, nz, id) {
    const wx = (lx * ca - ly * sa) * SC;
    const wy = (lx * sa + ly * ca) * SC;
    const sx = Math.round(OX + (wx - wy));
    const sy = Math.round(OY + (wx + wy) * 0.5 - lz * SC);
    if (sx < 3 || sy < 3 || sx >= size - 3 || sy >= size - 3) return;
    const d = wx + wy + lz * SC;
    const i = sy * size + sx;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      oid[i] = id;
      col[i] = c;
    }
  }
  function plotShaded(lx, ly, lz, mat, nx, ny, nz, id) {
    const wnx = nx * ca - ny * sa, wny = nx * sa + ny * ca;
    const ll = Math.hypot(wnx, wny, nz) || 1;
    const dot = (wnx * LX + wny * LY + nz * LZ) / ll;
    plot3(lx, ly, lz, mat[shade(dot)], wnx, wny, nz, id);
  }
  function tube(ax, ay, az, bx, by, bz, r, mat, id) {
    const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) * 2.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u, cy = ay + (by - ay) * u, cz = az + (bz - az) * u;
      for (let dz = -r; dz <= r; dz += 0.65) {
        for (let dy = -r; dy <= r; dy += 0.65) {
          for (let dx = -r; dx <= r; dx += 0.65) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              plotShaded(cx + dx, cy + dy, cz + dz, mat, dx, dy, dz, id);
            }
          }
        }
      }
    }
  }

  function flowerColor(px, pz) {
    // Embroidered stems & leaves on cream pocket coords (px in [-9..9], pz in [-6..6])
    const ix = Math.round(px), iz = Math.round(pz);
    const drawFl = (fx, fz, pc, cc) => {
      if (ix === fx && iz === fz) return cc;
      if ((Math.abs(ix - fx) === 1 && iz === fz) || (ix === fx && Math.abs(iz - fz) === 1)) return pc;
      return 0;
    };
    const f1 = drawFl(0, 1, petal, gold);
    if (f1) return f1;
    const f2 = drawFl(-5, 0, pink, gold);
    if (f2) return f2;
    const f3 = drawFl(5, 0, pink, red[2]);
    if (f3) return f3;
    if ((ix === -2 || ix === 2) && iz === 3) return gold;
    if ((ix === -2 || ix === 2) && iz === 1) return red[3];
    if (ix === 0 && iz <= -1 && iz >= -4) return leaf;
    if ((ix === -1 || ix === 1) && iz === -2) return leafB;
    if ((ix === -5 && iz === -3) || (ix === -4 && iz === -2)) return leaf;
    if (ix === -3 && iz === -4) return leafB;
    if ((ix === 4 && iz === -3) || (ix === 5 && iz === -2)) return leaf;
    if (ix === 3 && iz === -4) return leafB;
    return 0;
  }

  function render(t) {
    col.fill(0); zBuf.fill(-1e9); oid.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const billow = Math.cos(ph) * 1.1;

    // 1. Curved 3D neck strap arching cleanly overhead (back + front loop volume)
    let prev = null;
    for (let s = 0; s <= 20; s++) {
      const a = Math.PI * (s / 20);
      const lx = Math.cos(a) * 8.2;
      const ly = -Math.sin(a) * 5.2 + 2.0;
      const lz = 25.0 + Math.sin(a) * 13.0;
      const pt = [lx, ly, lz];
      if (prev) tube(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 1.15, red, 1);
      prev = pt;
    }

    // 2. Fluttering 3D waist-tie ribbon tails curving outward/back from waistband
    for (const side of [-1, 1]) {
      let rp = null;
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const fl = Math.sin(ph - u * 2.4 + (side > 0 ? 0.9 : 0)) * u * 2.1;
        const lx = side * (11.5 + u * 8.8) + fl * 0.55;
        const ly = 0.5 - u * 6.5 + fl * 0.5;
        const lz = 11.2 - u * 10.5;
        const pt = [lx, ly, lz];
        if (rp) tube(rp[0], rp[1], rp[2], pt[0], pt[1], pt[2], 1.35 - u * 0.25, red, 2 + (side > 0 ? 1 : 0));
        rp = pt;
      }
    }

    // 3. Sculpted curved red linen bib panel (thickness = 2.6, curving around torso)
    for (let z = 11.5; z <= 25.2; z += 0.65) {
      const u = (z - 11.5) / 13.7;
      const hw = 10.5 - u * 2.3;
      for (let lx = -hw; lx <= hw; lx += 0.65) {
        const nu = lx / Math.max(1, hw);
        const curveY = 5.4 * (1 - nu * nu * 0.65);
        for (let ty = -2.0; ty <= 0.4; ty += 0.8) {
          const weave = ((Math.round(lx + z) & 3) === 0) ? 0.14 : 0;
          const isEdge = ty > 0.0 || z > 24.5 || Math.abs(lx) > hw - 0.7;
          const nx = nu * 0.55, ny = 0.85, nz = (z > 24.5 ? 0.5 : 0.08 + weave);
          if (isEdge) plotShaded(lx, curveY + ty, z, red, nx, ny, nz, 4);
          else if (ty <= -1.4) plotShaded(lx, curveY + ty, z, red, nx, -0.7, nz, 4);
        }
      }
    }
    // Cute brass buttons anchoring neck strap to top corners of bib
    for (const side of [-1, 1]) {
      tube(side * 7.6, 3.6, 23.8, side * 7.6, 4.4, 23.8, 1.35, [brass, brass, gold, gold, petal], 5);
    }

    // 4. Thick wrapped 3D waistband belt
    for (let z = 9.5; z <= 12.6; z += 0.45) {
      for (let a = -0.95; a <= 0.95; a += 0.04) {
        const lx = Math.sin(a) * 13.4;
        const ly = Math.cos(a) * 6.2 + 0.5;
        for (let thick = 0; thick <= 1.8; thick += 0.6) {
          plotShaded(lx, ly + thick * 0.5, z, red, Math.sin(a), Math.cos(a), z > 12.1 ? 0.6 : 0, 6);
        }
      }
    }

    // 5. Gently swaying flared pleated 3D red linen skirt!
    for (let z = -17.0; z <= 9.8; z += 0.65) {
      const v = (9.8 - z) / 26.8; // 0 at waist, 1 at hem
      const shX = sway * v * v;
      const hw = 11.8 + v * 9.2 + billow * v * 0.4;
      for (let s = -1; s <= 1; s += 0.032) {
        const hemWave = Math.sin(s * Math.PI * 3.5 + ph * 0.8) * 1.4 * v;
        if (z < -15.6 + hemWave) continue;
        const lx = s * hw + shX;
        const pleat = Math.sin(s * Math.PI * 3.0) * 1.85 * (0.2 + v * 0.8);
        const ly = 6.2 * (1 - s * s * 0.68) + pleat + v * 2.2;
        const dPleat = Math.cos(s * Math.PI * 3.0) * 0.6;
        for (let th = -1.8; th <= 0.2; th += 0.9) {
          const weave = ((Math.round(lx + z) & 3) === 0) ? 0.1 : 0;
          plotShaded(lx, ly + th, z, red, s * 0.45 - dPleat, 0.88, 0.08 + weave, 7);
        }
      }
    }

    // 6. Curved cream-white embroidered pocket sewn onto front center skirt!
    const pkShift = sway * 0.28;
    for (let pz = -6.5; pz <= 6.2; pz += 0.55) {
      const v = (6.2 - pz) / 12.7;
      const cut = v > 0.72 ? (v - 0.72) * 11.5 : 0;
      const maxX = 9.4 - cut;
      const z = -1.0 + pz;
      for (let px0 = -maxX; px0 <= maxX; px0 += 0.55) {
        const s = px0 / 15.0;
        const lx = px0 + pkShift;
        const ly = 6.2 * (1 - s * s * 0.68) + Math.sin(s * Math.PI * 3.0) * 0.9 + 2.5;
        let c = 0;
        if (pz > 4.4 && pz < 5.3 && (Math.round(px0 + 10) % 2 === 0)) c = stitch;
        else {
          const fc = flowerColor(px0 * 0.95, pz);
          if (fc) c = fc;
        }
        if (c) {
          plot3(lx, ly + 0.6, z, c, 0, 1, 0, 8);
        } else {
          const isRim = pz > 5.7 || pz < -6.0 || Math.abs(px0) > maxX - 0.5;
          plotShaded(lx, ly + (isRim ? 0.2 : 0.45), z, cream, s * 0.45, 0.9, pz > 5.7 ? 0.7 : 0.12, 8);
        }
      }
    }

    // Crease line separating pocket/belt/bib/pleats + outer dark ink silhouette
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && zBuf[j] > zBuf[i] + 1.8) { c = CREASE; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return embroidered_apron_pocket_iso;
},
function(){
const cinnamon_apple_cider_iso = (() => {
  // シナモン棒添えの温かアップルサイダー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 36, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 22, 20], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#331c17"), WHITE = hx("#ffffff"), MIST = hx("#fffaf2"), MISTL = hx("#b8a89c");
  const GLASS_HI = hx("#e8f6ff"), GLASS_MID = hx("#b6d7eb"), GLASS_RIM = hx("#7da2ba");

  const glassBase = ramp("#b4d3e6", 0.48);
  const cider = ramp("#d9741a", 0.50);
  const ciderGlow = ramp("#f5a933", 0.42);
  const ciderTop = ramp("#e88c24", 0.40);
  const cinn = ramp("#8f4b22", 0.55);
  const cinnHole = ramp("#3b1a0c", 0.40);
  const peel = ramp("#c42d33", 0.46);
  const flesh = ramp("#f5e3be", 0.30);
  const seed = ramp("#47200f", 0.35);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], mist = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat, pat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, pat, id: gid || ++nid
    });
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function steam(x, y, z, h, f, seed0) {
    const s = scr(x, y, z);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed0 * 6 + N) % 11 >= 6) continue;
      const px0 = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed0) * 1.8);
      mist.push([px0, s[1] - k]);
      if (k < h - 4) mist.push([px0 + 1, s[1] - k]);
    }
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 1) {
      const ux = ox - p.c[0], uy = oy - p.c[1], kk = p.kk, w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > p.z0 ? sa : p.z0;
      if (sb >= p.z1) {
        if (p.z1 < lo) return false;
        hs = p.z1; hnx = 0; hny = 0; hnz = 1;
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;

    // 1. Thick curved clear glass D-handle extending right-up-front
    grp(() => {
      let prev = null;
      for (let k = 0; k <= 8; k++) {
        const a = -Math.PI * 0.44 + (k / 8) * Math.PI * 0.88;
        const pt = [14.5 + Math.cos(a) * 8.6, -5.2 - Math.cos(a) * 4.8, 18.0 + Math.sin(a) * 9.2];
        if (prev) seg(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2], 2.4, glassBase, null);
        prev = pt;
      }
    });

    // 2. Heavy glass base foot
    cyl(0, 0, 0.0, 4.6, 13.8, 14.8, glassBase, null);

    // 3. Warm glowing amber spiced apple cider cylinder inside glass mug
    const ciderPat = (x, y, z) => {
      if (z > 30.8) return ciderTop;
      const swirl = Math.sin((x - y) * 0.25 + z * 0.35 - ph) * 0.6;
      if (((Math.round(x * 7 + y * 13 + z * 19)) & 31) === 0 && z < 18) return cinn;
      if (z + swirl * 3.5 > 19.5 && (x - y) < 4) return ciderGlow;
      return cider;
    };
    cyl(0, 0, 4.4, 31.4, 13.4, 14.5, cider, ciderPat);

    // 4. Floating apple wheel slice bobbing on warm cider surface!
    const ax0 = -4.0, ay0 = 3.4, az0 = 31.2 + bob;
    cyl(ax0, ay0, az0, az0 + 1.9, 8.2, 8.2, flesh, (x, y) => {
      const dx = x - ax0, dy = y - ay0;
      const r = Math.hypot(dx, dy);
      if (r > 6.5) return peel;
      if (r < 1.9 && (Math.abs(dx) > 0.65 && Math.abs(dy) > 0.65)) return seed;
      return flesh;
    });

    // 5. Two rolled cinnamon sticks leaning diagonally out upper-right
    seg(3.5, -2.5, 27.5, 13.6, -12.4, 44.5, 2.75, cinn, (x, y, z) => {
      if (z > 43.2 && Math.hypot(x - 13.6, y + 12.4) < 1.35) return cinnHole;
      return cinn;
    });
    seg(1.0, -4.0, 27.5, 6.8, -10.4, 42.4, 2.4, cinn, (x, y, z) => {
      if (z > 41.2 && Math.hypot(x - 6.8, y + 10.4) < 1.15) return cinnHole;
      return cinn;
    });

    // 6. Fragrant wavy steam ribbons rising smoothly above hot cider
    steam(-5, 3, 36, 17, t, 0);
    steam(-1, -1, 37, 16, t, 2);
    steam(4, -5, 37, 14, t, 4);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const scx = OX + (p.c[0] - p.c[1]), scy = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rxx = p.r * 1.415 + 1.5, ryy = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(scx - rxx)), xb = Math.min(size - 3, Math.ceil(scx + rxx));
      const ya = Math.max(2, Math.floor(scy - ryy)), yb = Math.min(size - 3, Math.ceil(scy + ryy));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lpx = X0 + hs, lpy = Y0 + hs, lpz = hs;
          const r = p.pat ? p.pat(lpx, lpy, lpz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    // Transparent front clear glass mug wall & rim lip overlay!
    const M_Z0 = 4.4, M_Z1 = 34.4, M_R = 15.6;
    for (let y = 2; y < size - 2; y++) {
      const sy = y + 0.5 - OY;
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - M_R * M_R;
        const D = B * B - 2 * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
        const lo = Math.max(sa, M_Z0), hi = Math.min(sb, M_Z1);
        if (hi < lo) continue;
        const i = row + x;
        const wx = X0 + hi, wy = Y0 + hi;
        const sideU = (wx - wy) / (M_R * 1.4142);
        if (sb >= M_Z1 && M_Z1 >= lo) {
          const rr = Math.hypot(wx, wy);
          if (rr > M_R - 1.6) {
            col[i] = sideU < 0.2 ? GLASS_HI : GLASS_MID;
            oid[i] = 901;
          }
        } else if (hi > M_Z0 && hi < M_Z1) {
          const nd = (wx + wy) / (M_R * 1.4142);
          if (nd < 0.28) {
            col[i] = sideU < 0 ? GLASS_MID : GLASS_RIM;
            oid[i] = 901;
          } else if (sideU > -0.74 && sideU < -0.58 && hi > M_Z0 + 2.0 && hi < M_Z1 - 2.0) {
            col[i] = WHITE;
          }
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] < 900) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] < 900 && dep[j] > dep[i] + 2.6) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (let k = 0; k < mist.length; k++) {
      const m = mist[k];
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx0 = m[0] + d[0], my0 = m[1] + d[1];
        if (mx0 >= 2 && my0 >= 2 && mx0 < size - 2 && my0 < size - 2 && !buf[my0 * size + mx0]) buf[my0 * size + mx0] = MISTL;
      }
    }
    for (let k = 0; k < mist.length; k++) put(mist[k][0], mist[k][1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cinnamon_apple_cider_iso;
}
]);

window.pixelBatch("6851-iso",[
function(){
const wooden_train_whistle_iso = (() => {
  // 四音鳴る木製の汽車笛おもちゃ　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 42, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#36201a"), STEAM_OUT = hx("#8fa3b5"), NOTE_OUT = hx("#4d1c22");
  const STEAM_LO = hx("#cfe0eb"), STEAM_MID = hx("#ebf4fa"), STEAM_HI = hx("#ffffff");
  const wood = [hx("#785030"), hx("#9c6d45"), hx("#c49668"), hx("#e3bc8e"), hx("#f7dec0")];
  const red = [hx("#6e1422"), hx("#a62032"), hx("#d63342"), hx("#f05a62"), hx("#ff9999")];
  const hole = [hx("#160c0a"), hx("#241411"), hx("#38221e"), hx("#4a2d28"), hx("#5c3a33")];
  const noteA = [hx("#e03843"), hx("#ff9e9e")];
  const noteB = [hx("#d98d1c"), hx("#ffe47a")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], mist = [], nid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) { o.k = k; o.id = ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    puff(x, y, r) {
      const ri = Math.round(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= r * r) mist.push([x + i, y + j, j < -0.2 ? STEAM_HI : j < r * 0.45 ? STEAM_MID : STEAM_LO]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function drawNote(x0, y0, c, hi, dbl) {
    const x = Math.round(x0), y = Math.round(y0);
    const pts = [];
    const addN = (dx, dy, cc) => pts.push([x + dx, y + dy, cc]);
    addN(0, 0, c); addN(1, 0, hi); addN(0, 1, c); addN(1, 1, c);
    for (let k = 0; k < 5; k++) addN(2, -k, c);
    if (dbl) {
      addN(4, -1, c); addN(5, -1, hi); addN(4, 0, c); addN(5, 0, c);
      for (let k = 0; k < 5; k++) addN(6, -1 - k, c);
      for (let k = 2; k <= 6; k++) { addN(k, -4 - Math.floor((k - 2) / 3), c); addN(k, -3 - Math.floor((k - 2) / 3), hi); }
    } else {
      addN(3, -4, c); addN(4, -3, c); addN(4, -2, hi);
    }
    for (const [nx, ny] of pts) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = nx + ox, yy = ny + oy;
        if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, NOTE_OUT);
      }
    }
    for (const [nx, ny, cc] of pts) put(nx, ny, cc);
  }

  // 4 windway slots along X: 2 before red band, 2 after red band
  const slotXs = [-12.2, -6.2, 6.2, 12.2];

  function render(t) {
    prims = []; mist = []; nid = 0;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.45 ? 1.2 : 0;

    // 1. Main birch square-prism train whistle body lying along X (-17..19)
    S.box(1.0, 0, 5.8 + bob, 18.0, 7.6, 5.8, wood, (x, y, z, _i, nz) => {
      // Bold painted crimson waist band around center!
      if (x > -2.8 && x < 2.8) return red;
      if (nz > 0.5) {
        // Four crisp recessed dark windway sound holes (the 4 whistle tones!)
        for (const sx of slotXs) {
          if (Math.abs(x - sx) < 1.55 && Math.abs(y) < 4.5) return hole;
        }
        return Math.sin(y * 1.1 + x * 0.14) > 0.48 ? [wood[3], wood[3], wood[4], wood[4], wood[4]] : wood;
      }
      // Subtle nail dots on blocked right end-cap (+x)
      if (x > 18.2 && ((Math.hypot(y - 3.2, z - (5.8 + bob)) < 1.1) || (Math.hypot(y + 3.2, z - (5.8 + bob)) < 1.1))) return hole;
      // Wood grain lines along length
      return Math.sin(z * 1.2 + x * 0.18) > 0.52 ? [wood[1], wood[2], wood[3], wood[3], wood[4]] : wood;
    });

    // 2. Beveled wooden mouthpiece wedge jutting out at -x (upper-left!)
    S.pl([
      [1, 0, 0, -16.8], [-1, 0, 0, 26.5],
      [0, 1, 0, 6.2], [0, -1, 0, 6.2],
      [0, 0, -1, -(0.8 + bob)],
      [0.45, 0, 0.89, 0.45 * -16.8 + 0.89 * (10.8 + bob)]
    ], [-21.5, 0, 5.2 + bob], 8.0, wood, (x, y, z) => {
      if (x < -25.6 && Math.abs(y) < 3.6 && z > 2.8 + bob && z < 4.8 + bob) return hole;
      return wood;
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // White train steam clouds puffing upward-left ("po-ppo!")
    for (let k = 0; k < 2; k++) {
      const sp = (t / N + k * 0.5) % 1;
      const sc = scr(-13.0 - sp * 4.0 + k * 5.0, Math.sin(sp * Math.PI * 2 + k) * 2.0, 15.0 + sp * 17.5);
      const sr = sp < 0.3 ? 2.2 + sp * 7.0 : sp < 0.75 ? 4.3 + (sp - 0.3) * 1.4 : Math.max(1.2, 5.0 - (sp - 0.75) * 14.0);
      if (sr >= 1.2) {
        S.puff(sc[0], sc[1], sr);
        if (sr > 2.8) {
          S.puff(sc[0] + Math.round(sr * 0.5), sc[1] + 1, sr * 0.6);
          S.puff(sc[0] - Math.round(sr * 0.45), sc[1] + 1, sr * 0.55);
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx < 3 || my < 3 || mx >= size - 3 || my >= size - 3) continue;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = mx + ox, yy = my + oy;
        if (!buf[yy * size + xx]) put(xx, yy, STEAM_OUT);
      }
    }
    for (const [mx, my, mc] of mist) {
      if (mx >= 3 && my >= 3 && mx < size - 3 && my < size - 3) put(mx, my, mc);
    }

    // Two bouncy colorful musical notes popping joyfully from the whistle holes!
    const np1 = (t / N) % 1;
    if (np1 < 0.9) {
      const n1 = scr(-4.0 + np1 * 4.0, Math.sin(np1 * Math.PI * 2) * 2.0, 16.0 + np1 * 18.0);
      drawNote(n1[0], n1[1], noteA[0], noteA[1], false);
    }
    const np2 = (t / N + 0.45) % 1;
    if (np2 < 0.88) {
      const n2 = scr(10.0 + np2 * 3.0, -Math.cos(np2 * Math.PI * 2) * 2.0, 15.0 + np2 * 20.0);
      drawNote(n2[0], n2[1], noteB[0], noteB[1], true);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_train_whistle_iso;
},
function(){
const brass_wall_sun_crest_iso = (() => {
  // 太陽顔のアンティーク真鍮レリーフ　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#38210f"), SPARK_OUT = hx("#a67119"), WHITE = hx("#fffbe0");
  const BRASS = [
    hx("#5c3510"),
    hx("#8f5818"),
    hx("#bd7e20"),
    hx("#e3ab3b"),
    hx("#f7d565"),
    hx("#fff7c2")
  ];
  const CARVE = hx("#4f2b0d");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Sun crest tilted proudly TOWARD (1,1,1) camera showing thick beveled rim, 16 sculpted 3D rays & face!
  const M = mul(Rz(-0.18), mul(Ry(0.28), Rx(-0.28)));
  const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const BACK_Z = -2.8;

  // Heightfield of 16 alternating sculpted 3D rays (8 straight + 8 wavy) & central domed sun face!
  function crestHeight(u, v) {
    const r = Math.hypot(u, v);
    if (r > 23.6) return -1;
    // Central domed medallion (R = 11.4)
    if (r <= 11.4) {
      const q = r / 11.4;
      let h = 2.4 + Math.sqrt(Math.max(0, 1 - q * q)) * 3.4;
      if (q > 0.87) h = 3.9;
      else if (q > 0.77) {
        const ang = Math.atan2(v, u);
        h = 3.0 + (((Math.round(ang * 6)) & 1) === 0 ? 1.0 : -0.2);
      }
      // Sculpted classical relief face on top dome!
      const cL = Math.hypot(u + 4.3, v + 1.6), cR = Math.hypot(u - 4.3, v + 1.6);
      if (cL < 2.8) h += (1 - cL / 2.8) * 1.0;
      if (cR < 2.8) h += (1 - cR / 2.8) * 1.0;
      if (Math.abs(u) < 1.55 && v > -2.1 && v < 3.0) h += (1 - Math.abs(u) / 1.55) * 1.7 * (1 - Math.max(0, v - 1.2) / 2.2);
      const bL = Math.abs((v - 3.2) + ((u + 4.0) * (u + 4.0)) * 0.16);
      const bR = Math.abs((v - 3.2) + ((u - 4.0) * (u - 4.0)) * 0.16);
      if ((Math.abs(u + 4.0) < 2.5 && bL < 0.7) || (Math.abs(u - 4.0) < 2.5 && bR < 0.7)) h -= 0.7;
      const eL = Math.abs((v - 0.9) - Math.abs(u + 4.0) * 0.25);
      const eR = Math.abs((v - 0.9) - Math.abs(u - 4.0) * 0.25);
      if ((Math.abs(u + 4.0) < 1.9 && eL < 0.6) || (Math.abs(u - 4.0) < 1.9 && eR < 0.6)) h -= 0.8;
      const mY = Math.abs((v + 4.9) - (u * u) * 0.15);
      if (Math.abs(u) < 2.7 && mY < 0.6) h -= 0.85;
      return h;
    }

    // 16 alternating sculpted rays extending from r=10.2 to r=23.2
    const ang0 = Math.atan2(v, u);
    const sector = Math.PI / 8;
    const rawIdx = Math.round(ang0 / sector);
    const rIdx = ((rawIdx % 16) + 16) % 16;
    const baseAng = rIdx * sector;
    const isStraight = (rIdx & 1) === 0;
    const maxLen = isStraight ? 23.2 : 21.8;
    if (r > maxLen) return -1;
    const p = Math.max(0, (r - 10.2) / (maxLen - 10.2));
    const wave = isStraight ? 0 : Math.sin(p * Math.PI * 2.5) * 0.13 * (1 - p * 0.45);
    let dAng = ang0 - (baseAng + wave);
    while (dAng > Math.PI) dAng -= Math.PI * 2;
    while (dAng < -Math.PI) dAng += Math.PI * 2;
    const halfAng = ((1 - p) * (isStraight ? 3.2 : 2.9) + 0.45) / Math.max(9, r);
    const rel = Math.abs(dAng) / halfAng;
    if (rel > 1.0) return -1;
    return (1 - rel) * (3.0 - p * 1.4) + 0.4;
  }

  function scrPt(x, y, z) {
    const wx = M[0] * x + M[1] * y + M[2] * z;
    const wy = M[3] * x + M[4] * y + M[5] * z;
    const wz = M[6] * x + M[7] * y + M[8] * z;
    return [Math.round(OX + (wx - wy)), Math.round(OY + (wx + wy) * 0.5 - wz)];
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(cx, cy, r) {
    for (let d = -r; d <= r; d++) { put(cx + d, cy, BRASS[5]); put(cx, cy + d, BRASS[5]); }
    put(cx, cy, WHITE);
  }

  // Precompute static 3D ray-marched brass sun relief once at init so each frame gleams in <0.2ms!
  const baseBuf = new Uint32Array(len);
  const rayPx = [];
  for (let y = 7; y < size - 7; y++) {
    for (let x = 7; x < size - 7; x++) {
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const ox = M[0] * X0 + M[3] * Y0;
      const oy = M[1] * X0 + M[4] * Y0;
      const oz = M[2] * X0 + M[5] * Y0;

      const sMid = (1.5 - oz) / dz;
      const mu = ox + sMid * dx, mv = oy + sMid * dy;
      if (mu * mu + mv * mv > 640) continue;

      const sTop = (6.8 - oz) / dz;
      const sBot = (BACK_Z - oz) / dz;
      const sHi = Math.max(sTop, sBot), sLo = Math.min(sTop, sBot);
      let hitZ = -99, hitU = 0, hitV = 0, sideHit = false;
      const steps = 9;
      for (let k = 0; k <= steps; k++) {
        const sc = sHi - (sHi - sLo) * (k / steps);
        const u = ox + sc * dx, v = oy + sc * dy, z = oz + sc * dz;
        const h = crestHeight(u, v);
        if (h >= 0 && z <= h) {
          hitZ = h; hitU = u; hitV = v;
          sideHit = (z < h - 1.1);
          break;
        }
      }
      if (hitZ < -50) continue;

      let nx = 0, ny = 0, nz = 1;
      if (!sideHit) {
        const eps = 0.65;
        const hx1 = crestHeight(hitU + eps, hitV);
        const hx0 = crestHeight(hitU - eps, hitV);
        const hy1 = crestHeight(hitU, hitV + eps);
        const hy0 = crestHeight(hitU, hitV - eps);
        const gx = ((hx1 < 0 ? 0 : hx1) - (hx0 < 0 ? 0 : hx0)) / (2 * eps);
        const gy = ((hy1 < 0 ? 0 : hy1) - (hy0 < 0 ? 0 : hy0)) / (2 * eps);
        const nl = Math.hypot(-gx, -gy, 1.0);
        nx = -gx / nl; ny = -gy / nl; nz = 1.0 / nl;
      } else {
        const r = Math.hypot(hitU, hitV) || 1;
        nx = hitU / r; ny = hitV / r; nz = 0;
      }

      const wnx = M[0] * nx + M[1] * ny + M[2] * nz;
      const wny = M[3] * nx + M[4] * ny + M[5] * nz;
      const wnz = M[6] * nx + M[7] * ny + M[8] * nz;
      const l = (wnx * LX + wny * LY + wnz * LZ) / LL;
      const r = Math.hypot(hitU, hitV);
      const idx = y * size + x;
      col[idx] = 1;

      if (r > 13.0 && !sideHit) {
        rayPx.push([idx, Math.atan2(hitV, hitU), l]);
        continue;
      }

      let c = 0;
      if (r < 10.2 && !sideHit && hitZ < 5.0) {
        const bL = Math.abs((hitV - 3.2) + ((hitU + 4.0) * (hitU + 4.0)) * 0.16);
        const bR = Math.abs((hitV - 3.2) + ((hitU - 4.0) * (hitU - 4.0)) * 0.16);
        const eL = Math.abs((hitV - 0.9) - Math.abs(hitU + 4.0) * 0.25);
        const eR = Math.abs((hitV - 0.9) - Math.abs(hitU - 4.0) * 0.25);
        const mY = Math.abs((hitV + 4.9) - (hitU * hitU) * 0.15);
        if ((Math.abs(hitU + 4.0) < 2.3 && bL < 0.7) || (Math.abs(hitU - 4.0) < 2.3 && bR < 0.7) ||
            (Math.abs(hitU + 4.0) < 1.8 && eL < 0.6) || (Math.abs(hitU - 4.0) < 1.8 && eR < 0.6) ||
            (Math.abs(hitU) < 2.6 && mY < 0.6)) c = CARVE;
      }
      if (!c) {
        if (sideHit) c = l > 0.15 ? BRASS[1] : BRASS[0];
        else if (l > 0.88) c = BRASS[5];
        else if (l > 0.60) c = BRASS[4];
        else if (l > 0.30) c = BRASS[3];
        else if (l > 0.0) c = BRASS[2];
        else if (l > -0.35) c = BRASS[1];
        else c = BRASS[0];
      }
      baseBuf[idx] = c;
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) baseBuf[i] = OUT;
    }
  }

  function render(t) {
    const gleamAng = t / N * Math.PI * 2;
    buf.set(baseBuf);
    for (let i = 0; i < rayPx.length; i++) {
      const p = rayPx[i];
      let l = p[2];
      const wave = Math.cos(p[1] - gleamAng);
      if (wave > 0.65) l += 0.34;
      else if (wave > 0.15) l += 0.16;
      buf[p[0]] = l > 0.88 ? BRASS[5] : l > 0.60 ? BRASS[4] : l > 0.30 ? BRASS[3] : l > 0.0 ? BRASS[2] : l > -0.35 ? BRASS[1] : BRASS[0];
    }

    const sparkA = Math.floor(t / 5) % 8;
    const sp1 = scrPt(Math.cos(sparkA * Math.PI / 4) * 21.5, Math.sin(sparkA * Math.PI / 4) * 21.5, 2.8);
    const sparkB = (sparkA + 4) % 8;
    const sp2 = scrPt(Math.cos(sparkB * Math.PI / 4 + Math.PI / 8) * 20.0, Math.sin(sparkB * Math.PI / 4 + Math.PI / 8) * 20.0, 2.8);
    for (const [sx, sy, sr] of [[sp1[0], sp1[1], (t % 5 < 3) ? 2 : 1], [sp2[0], sp2[1], ((t + 2) % 5 < 3) ? 2 : 1]]) {
      for (let dy = -sr - 1; dy <= sr + 1; dy++) for (let dx2 = -sr - 1; dx2 <= sr + 1; dx2++) {
        if (Math.abs(dx2) + Math.abs(dy) === sr + 1) {
          const xx = sx + dx2, yy = sy + dy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, SPARK_OUT);
        }
      }
      star(sx, sy, sr);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_wall_sun_crest_iso;
},
function(){
const wooden_bongo_drum_pair_iso = (() => {
  // 大小二連の温かな木製ボンゴ　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#301d15"), POP_OUT = hx("#7a2d12");
  const wood = [hx("#592e16"), hx("#8c4f26"), hx("#bd753a"), hx("#e09e5a"), hx("#f5ce93")];
  const head = [hx("#b8a88d"), hx("#d6c8ad"), hx("#ede2cd"), hx("#f7f0e1"), hx("#ffffff")];
  const metal = [hx("#48505e"), hx("#768191"), hx("#a5b1c2"), hx("#cfdbe8"), hx("#ffffff")];
  const pop = [hx("#d9531e"), hx("#ff862e"), hx("#ffd166")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], pops = [], nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function addDrum(cx, cy, rBot, rTop, h, hitAmt) {
    const sq = hitAmt * 1.4;
    const zTop = h - sq * 0.5;
    S.grp(() => {
      // Tapered honey-oak wooden drum shell with stave seams & lower steel tension band!
      S.cyl(cx, cy, 0, zTop, rBot, rTop, wood, (x, y, z) => {
        const ang = Math.atan2(y - cy, x - cx);
        if (z > 3.6 && z < 5.6) return metal;
        if (Math.abs(Math.sin(ang * 4.5)) < 0.08 && z > 1.0 && z < zTop - 1.5) return [wood[0], wood[0], wood[0], wood[1], wood[1]];
        return wood;
      });
      // Vertical chrome tuning lug rods & bottom hex nuts around drum exterior
      for (let i = 0; i < 4; i++) {
        const a = 0.2 + i * Math.PI * 0.5;
        const lx = cx + Math.cos(a) * (rBot + 0.9);
        const ly = cy + Math.sin(a) * (rBot + 0.9);
        S.cyl(lx, ly, 4.0, zTop - 0.5, 0.85, 0.85, metal);
        S.ell(lx, ly, 4.0, 1.35, 1.35, 1.15, metal);
      }
      // Gleaming rounded chrome counter-hoop rim!
      S.cyl(cx, cy, zTop - 2.2, zTop + 0.9, rTop + 1.0, rTop + 1.2, metal);
      // Taut ivory-white rawhide drumhead bouncing inward when struck!
      const hitRing = hitAmt > 0.15;
      S.cyl(cx, cy, zTop + 0.1 - sq * 0.4, zTop + 1.2 - sq * 0.4, rTop - 1.0, rTop - 1.0, head, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / (rTop - 1.0);
        if (hitRing && d > 0.42 && d < 0.72) return [pop[2], pop[2], pop[2], pop[2], pop[2]];
        if (d > 0.84) return [head[0], head[1], head[1], head[2], head[2]];
        return head;
      });
    });
  }

  function render(t) {
    prims = []; pops = []; nid = 0; gid = 0;
    const leftHit = t < 8 ? Math.sin(t / 8 * Math.PI) : 0;
    const rightHit = (t >= 16 && t < 24) ? Math.sin((t - 16) / 8 * Math.PI) : 0;

    // 1. Central carved wooden connecting bridge block + chrome bolt
    S.grp(() => {
      S.box(0, 0, 11.2, 6.2, 3.6, 4.6, wood);
      S.ell(0, 3.8, 11.2, 1.5, 1.0, 1.5, metal);
    });

    // 2. Right drum (larger hembra, +x, -y) & Left drum (smaller macho, -x, +y)
    addDrum(10.0, -5.2, 8.8, 10.8, 21.5, rightHit);
    addDrum(-9.6, 5.2, 6.8, 8.8, 19.5, leftHit);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Lively warm orange sound pips ("pon! pon!") bursting above each struck drum!
    const drawBurst = (sc, p) => {
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = 6.0 + p * 11.5;
        const bx = Math.round(sc[0] + Math.cos(ang) * rad);
        const by = Math.round(sc[1] + Math.sin(ang) * rad);
        const cc = k === 0 ? pop[2] : pop[1];
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = bx + ox, yy = by + oy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, POP_OUT);
        }
        put(bx, by, cc);
        if (p < 0.55) { put(bx + 1, by, cc); put(bx, by + 1, cc); }
      }
    };
    if (t < 13) drawBurst(scr(-9.6, 5.2, 21.5), t / 12);
    if (t >= 16 && t < 29) drawBurst(scr(10.0, -5.2, 23.5), (t - 16) / 12);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_bongo_drum_pair_iso;
},
function(){
const woven_reed_mat_roll_iso = (() => {
  // い草香る丸めたゴザ素材　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#182e29"), SPARK_OUT = hx("#458c78");
  const reed = [hx("#164a41"), hx("#257061"), hx("#3d9980"), hx("#66c2a2"), hx("#9ee6cb"), hx("#e3fff2")];
  const core = [hx("#786342"), hx("#a89268"), hx("#cfc098"), hx("#e8d9b5")];
  const heri = [hx("#5e101f"), hx("#941d2e"), hx("#c93644"), hx("#eb6a70"), hx("#ff999c")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    // Cylinder along Y axis (+y points down-left, showing concentric spiral end cap!)
    ycyl(cx, y0, y1, cz, rad, mat, pat) {
      add(7, { c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, rad], r: Math.hypot((y1 - y0) / 2, rad), mat, pat });
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], rad = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - rad * rad;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const px0 = ux + s * dx, pz0 = uz + s * dz, l = Math.hypot(px0, pz0) || 1;
        hnx = px0 / l; hny = 0; hnz = pz0 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(cx, cy, r) {
    for (let d = -r; d <= r; d++) { put(cx + d, cy, reed[4]); put(cx, cy + d, reed[4]); }
    put(cx, cy, reed[5]);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const sheenPos = -24 + (t / (N - 1)) * 48;
    const bounce = Math.sin(ph * 2) * 1.1;

    // 1. Short loosely unfurled flat mat flap extending along +x with crimson heri border & springy tip!
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const x0 = 1.5 + i * 1.95, x1 = x0 + 2.05;
      const p = i / (segs - 1);
      const lift = p * p * bounce;
      S.box((x0 + x1) * 0.5, 3.6, 0.85 + Math.max(0, lift), 1.05, 12.2, 0.85, reed, (x, y, _z, _i, nz) => {
        if (Math.abs(y) > 9.8 || x > 19.6) return heri;
        if (x < 5.0 && nz > 0.5) return [reed[0], reed[0], reed[1], reed[1], reed[2]];
        if (nz > 0.5 && Math.abs((x + y * 0.4) - sheenPos) < 3.4) return [reed[3], reed[4], reed[4], reed[5], reed[5]];
        const weave = ((Math.round(x * 1.2) + Math.round(y * 1.4)) & 1) === 0;
        return weave ? reed : [reed[0], reed[1], reed[1], reed[2], reed[3]];
      });
    }

    // 2. Rolled woven igusa rush cylinder running along Y (-17.0..17.0 -> upper-right to lower-left!)
    S.ycyl(-4.8, -17.0, 17.0, 9.8, 10.0, reed, (x, y, z) => {
      // Front-left (+y) concentric spiral cross-section end face!
      if (y > 16.7) {
        const u = (x + 4.8) / 10.0, v = (z - 9.8) / 10.0;
        const r = Math.hypot(u, v);
        if (r > 0.85) return heri;
        if (r < 0.22) return [OUT, OUT, core[0], core[0], core[1]];
        const sp = ((r * 4.4 + Math.atan2(v, u) / (Math.PI * 2)) % 1 + 1) % 1;
        if (sp < 0.26) return [reed[0], reed[0], reed[0], reed[1], reed[1]];
        if (sp < 0.56) return [core[0], core[1], core[2], core[2], core[3]];
        return [core[1], core[2], core[3], core[3], core[3]];
      }
      // Bold crimson red heri cloth bands around BOTH ends of the rolled cylinder!
      if (y < -12.0 || y > 12.0) return heri;
      // Diagonal fresh igusa rush luster sheen wave sweeping smoothly along the cylinder!
      if (Math.abs(y - sheenPos) < 2.2) return [reed[3], reed[4], reed[5], reed[5], reed[5]];
      if (Math.abs(y - sheenPos) < 5.0) return [reed[2], reed[3], reed[4], reed[4], reed[5]];
      const rib = Math.sin(Math.atan2(z - 9.8, x + 4.8) * 14.0);
      return rib > 0 ? reed : [reed[0], reed[1], reed[1], reed[2], reed[3]];
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[Math.min(r.length - 1, shade((hnx * LX + hny * LY + hnz * LZ) / LL))];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp fresh rush sheen sparkles near upper-right & upper-left edges!
    const drawSpark = (sx, sy, r) => {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx2 = -r - 1; dx2 <= r + 1; dx2++) {
        if (Math.abs(dx2) + Math.abs(dy) === r + 1) {
          const xx = sx + dx2, yy = sy + dy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, SPARK_OUT);
        }
      }
      star(sx, sy, r);
    };
    if (t >= 18 && t <= 30) {
      const sp = scr(-5.0, -16.0, 27.0);
      drawSpark(sp[0], sp[1], (t >= 22 && t <= 26) ? 3 : 2);
    }
    if (t >= 6 && t <= 16) {
      const sp = scr(-9.0, 10.0, 25.0);
      drawSpark(sp[0], sp[1], 2);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return woven_reed_mat_roll_iso;
},
function(){
const wooden_shoe_brush_tin_iso = (() => {
  // 靴磨きブラシと丸い黒ワックス缶　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#261c1d"), SPARK_OUT = hx("#596880");
  const wood = [hx("#5c331a"), hx("#8c532b"), hx("#bf7b42"), hx("#e3a86b"), hx("#f7d5a8")];
  const hair = [hx("#1c1415"), hx("#2e2121"), hx("#473432"), hx("#634c47"), hx("#82675d")];
  const tin = [hx("#5c4e33"), hx("#8f7844"), hx("#c4a358"), hx("#e8cf84"), hx("#fff5d4")];
  const navy = [hx("#18253d"), hx("#26395c"), hx("#385280"), hx("#5270a6"), hx("#7694cc")];
  const red = [hx("#821c25"), hx("#ad2834"), hx("#d63d48"), hx("#f06c73"), hx("#ffa8ad")];
  const wax = [hx("#0b0b12"), hx("#161824"), hx("#2a2e42"), hx("#6c7c99"), hx("#e8f0fc")];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(cx, cy, r) {
    for (let d = -r; d <= r; d++) { put(cx + d, cy, wax[3]); put(cx, cy + d, wax[3]); }
    put(cx, cy, wax[4]);
  }

  const lidTilt = mul(Rz(-0.45), Rx(-1.12));

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const glide = Math.sin(ph) * 4.5;
    const lift = Math.abs(Math.cos(ph)) * 1.2;
    const glintPos = -11.0 + (t / (N - 1)) * 22.0;

    // 1. Propped-open round brass & navy shoe polish tin lid resting clearly left-back!
    S.rot(lidTilt, [-15.8, 3.2, 11.2]);
    S.grp(() => {
      S.cyl(-15.8, 3.2, 9.6, 12.6, 11.4, 11.4, tin, (x, y, _z, _i, nz) => {
        if (nz < 0.5) return tin;
        const dx = x + 15.8, dy = y - 3.2, d = Math.hypot(dx, dy);
        if (d > 9.4) return tin;
        if (Math.abs(dy) < 2.2) return red;
        if (Math.abs(dy - 0.1) < 0.65 && Math.abs(dx) < 6.0) return [tin[3], tin[4], tin[4], tin[4], tin[4]];
        return navy;
      });
    });
    S.end();

    // 2. Round shallow open brass polish tin filled with mirror-glossy black wax!
    const tcx = 6.2, tcy = 2.0;
    S.grp(() => {
      S.tube(tcx, tcy, 0, 7.6, 13.8, 14.0, 2.0, 6.2, tin, (x, y, _z, inside, nz) => {
        if (inside && nz > 0.5) {
          const dx = x - tcx, dy = y - tcy;
          const ds = Math.abs((dx * 0.8 + dy * 0.6) - glintPos);
          if (ds < 1.8) return [wax[3], wax[4], wax[4], wax[4], wax[4]];
          if (ds < 3.6) return [wax[2], wax[3], wax[3], wax[3], wax[4]];
          return [wax[0], wax[1], wax[1], wax[2], wax[2]];
        }
        return tin;
      });
    });

    // 3. Ergonomic sculpted wooden horsehair shoe brush gliding clearly above open tin!
    S.line_(() => {
      S.grp(() => {
        const bx = 3.8 + glide, by = -0.8, bz = 29.8 + lift;
        // Dense combed dark horsehair bristle tufts underneath handle
        S.box(bx, by, bz - 6.8, 12.8, 5.2, 4.4, hair, (x, y, z) => {
          const stripe = (Math.round(x * 1.4) + Math.round(y * 1.4)) & 1;
          if (z > bz - 3.6) return [hair[0], hair[0], hair[0], hair[1], hair[1]];
          return stripe ? hair : [hair[0], hair[1], hair[1], hair[2], hair[3]];
        });
        // Contoured rounded beechwood brush back with waisted finger-grip side groove!
        S.box(bx, by, bz + 1.2, 14.2, 6.2, 3.8, wood, (x, y, z, _i, nz) => {
          if (nz < 0.5 && Math.abs(z - (bz - 0.5)) < 1.1) return [wood[0], wood[0], wood[1], wood[1], wood[2]];
          return Math.sin(x * 0.3 + y * 0.8) > 0.5 ? [wood[2], wood[3], wood[3], wood[4], wood[4]] : wood;
        });
        S.ell(bx - 13.8, by, bz + 1.2, 2.2, 5.8, 3.6, wood);
        S.ell(bx + 13.8, by, bz + 1.2, 2.2, 5.8, 3.6, wood);
      });
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin, hnz);
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp sparkles flashing on mirror-black wax surface + subtle polish sweep ticks
    const drawSpark = (sc, r) => {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx2 = -r - 1; dx2 <= r + 1; dx2++) {
        if (Math.abs(dx2) + Math.abs(dy) === r + 1) {
          const xx = sc[0] + dx2, yy = sc[1] + dy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, SPARK_OUT);
        }
      }
      star(sc[0], sc[1], r);
    };
    if (t >= 12 && t <= 24) drawSpark(scr(tcx + 3.5, tcy - 1.0, 6.8), (t >= 16 && t <= 20) ? 2 : 1);
    if (t >= 26 && t <= 34) drawSpark(scr(tcx - 4.0, tcy + 2.0, 6.8), 1);

    const dir = Math.cos(ph) >= 0 ? -1 : 1;
    const sw = scr(3.8 + glide + dir * 16.5, -0.8, 24.3 + lift);
    put(sw[0], sw[1], tin[4]);
    put(sw[0] + dir * 2, sw[1] - 1, tin[3]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_shoe_brush_tin_iso;
},
function(){
const emerald_wind_dash_fx_iso = (() => {
  // 翡翠色の風加速ライン　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [16, 44, 54], L = [235, 255, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#f5fffb");
  const R_DEEP = ramp("#0f7a6c", 0.52);
  const R_JADE = ramp("#1ca889", 0.46);
  const R_MINT = ramp("#52e3b4", 0.38);
  const R_GLOW = [hx("#27a68d"), hx("#5ce6be"), hx("#a4fce0"), hx("#dcfff3"), hx("#f7fffc")];
  const R_CREST = [hx("#1c9180"), hx("#52e3ba"), hx("#b0fce3"), hx("#eafff7"), hx("#ffffff")];

  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);

  let prims = [], sparks = [], nid = 0;
  function makeBasis(a, b) {
    let wx = b[0] - a[0], wy = b[1] - a[1], wz = b[2] - a[2];
    const wl = Math.hypot(wx, wy, wz) || 1;
    wx /= wl; wy /= wl; wz /= wl;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(wz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let sx = uy * wz - uz * wy, sy = uz * wx - ux * wz, sz = ux * wy - uy * wx;
    const sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    const vx = wy * sz - wz * sy, vy = wz * sx - wx * sz, vz = wx * sy - wy * sx;
    return [sx, vx, wx, sy, vy, wy, sz, vz, wz];
  }
  function bez(p, u) {
    const m = 1 - u;
    return [
      m * m * m * p[0][0] + 3 * m * m * u * p[1][0] + 3 * m * u * u * p[2][0] + u * u * u * p[3][0],
      m * m * m * p[0][1] + 3 * m * m * u * p[1][1] + 3 * m * u * u * p[2][1] + u * u * u * p[3][1],
      m * m * m * p[0][2] + 3 * m * m * u * p[1][2] + 3 * m * u * u * p[2][2] + u * u * u * p[3][2]
    ];
  }
  function addRibbon(pts, wFn, hFn, steps, ph, shift, isHero) {
    const id = ++nid;
    let prev = bez(pts, 0);
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const cur = bez(pts, u);
      const mid = [(prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5, (prev[2] + cur[2]) * 0.5];
      const segL = Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
      const hw = wFn(u), hh = hFn(u);
      if (hw > 0.35 && hh > 0.3) {
        const M = makeBasis(prev, cur);
        prims.push({ k: 2, c: mid, e: [Math.max(0.7, hh), hw, Math.max(1.2, segL * 0.95)], M, r: Math.max(hw, hh, segL * 0.95), ph, shift, isHero, id });
      }
      prev = cur;
    }
  }
  function addDart(p0, p1, w, h, mat) {
    const id = ++nid;
    const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
    const hl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 0.5;
    const M = makeBasis(p0, p1);
    prims.push({ k: 0, c: mid, hb: [h, w, hl], M, r: Math.hypot(h, w, hl), mat, id });
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function spark3(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, M = p.M;
    const ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az;
    const oy = M[1] * ax + M[4] * ay + M[7] * az;
    const oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];
    if (p.k === 2) {
      const e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = ox / rx, y = oy / ry, z = oz / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return true;
    }
    const hb = p.hb, oA = [ox, oy, oz], dA = [dx, dy, dz];
    let lo = -1e9, hi = 1e9, bi = -1, bs = 0;
    for (let k = 0; k < 3; k++) {
      const d = dA[k], h = hb[k];
      if (Math.abs(d) < 1e-9) { if (Math.abs(oA[k]) > h) return false; continue; }
      let t1 = (-h - oA[k]) / d, t2 = (h - oA[k]) / d, sg = 1;
      if (t1 > t2) { const w = t1; t1 = t2; t2 = w; sg = -1; }
      if (t1 > lo) lo = t1;
      if (t2 < hi) { hi = t2; bi = k; bs = sg; }
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    hnx = bi === 0 ? bs : 0; hny = bi === 1 ? bs : 0; hnz = bi === 2 ? bs : 0;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(f) {
    prims = []; sparks = []; nid = 0;
    const t = f / N, ph = t * Math.PI * 2;
    const b1 = Math.sin(ph) * 2.0;
    const b2 = Math.sin(ph + 2.1) * 1.6;
    const b3 = Math.sin(ph + 4.1) * 1.4;
    const surge = Math.sin(ph) * 1.4;

    // 4 smooth 3D curved wind ribbons sized neatly for ~82% occupancy along iso axis!
    addRibbon(
      [[-13, 14, 15 + b2 * 0.5], [-3, 5, 24 + b1 * 0.6], [7, -5, 21 + b3 * 0.5], [16 + surge * 0.3, -12, 20 + b2 * 0.4]],
      u => Math.sin(Math.pow(u, 0.78) * Math.PI) * 2.8 + 0.45,
      u => Math.sin(Math.pow(u, 0.78) * Math.PI) * 1.8 + 0.4,
      26, ph, 0.5, false
    );
    addRibbon(
      [[-16, 11, 2 + b1 * 0.6], [-5, 3, 12 + b2 * 0.5], [6, -4, 5 - b1 * 0.5], [18 + surge * 0.3, -10, 14 + b2 * 0.4]],
      u => Math.sin(Math.pow(u, 0.72) * Math.PI) * 4.4 + 0.65,
      u => Math.sin(Math.pow(u, 0.72) * Math.PI) * 2.4 + 0.45,
      28, ph, 0.0, true
    );
    addRibbon(
      [[-14, 12, -8 + b3 * 0.5], [-3, 7, -10 + b2 * 0.5], [8, -2, -1 + b1 * 0.5], [17 - surge * 0.2, -9, 2 + b3 * 0.4]],
      u => Math.sin(Math.pow(u, 0.80) * Math.PI) * 3.1 + 0.45,
      u => Math.sin(Math.pow(u, 0.80) * Math.PI) * 1.8 + 0.4,
      26, ph, 1.9, false
    );
    addRibbon(
      [[-8, 5, -2 + b2 * 0.4], [0, 0, 7 + b3 * 0.4], [8, -5, 16 - b1 * 0.4], [15, -11, 22 + b2 * 0.3]],
      u => Math.sin(u * Math.PI) * 2.2 + 0.4,
      u => Math.sin(u * Math.PI) * 1.4 + 0.4,
      20, ph, 2.7, true
    );

    // Parallel 3D acceleration darts racing along wind axis
    const darts = [
      { y: 10, z: 21, l: 6.5, spd: 1, off: 0.0, mat: R_MINT },
      { y: 3, z: 15, l: 8.0, spd: 2, off: 0.34, mat: R_GLOW },
      { y: -3, z: 7, l: 8.5, spd: 1, off: 0.62, mat: R_CREST },
      { y: 5, z: -2, l: 7.0, spd: 2, off: 0.18, mat: R_MINT },
      { y: -2, z: -9, l: 6.5, spd: 1, off: 0.78, mat: R_JADE }
    ];
    for (const d of darts) {
      const p = (t * d.spd + d.off) % 1;
      const u = -0.82 + p * 1.56;
      const bx = u * 14, by = -u * 10 + d.y * 0.35;
      const bz = d.z + u * 2.2 + Math.sin(ph + d.off * 6.28) * 1.0;
      addDart([bx, by, bz], [bx + d.l * 0.78, by - d.l * 0.56, bz + d.l * 0.16], 0.9, 0.8, d.mat);
    }

    const spList = [
      { off: 0.08, y: 7, z: 24, r: 2 },
      { off: 0.46, y: -3, z: 17, r: 1 },
      { off: 0.25, y: 6, z: -9, r: 2 },
      { off: 0.72, y: -5, z: -5, r: 1 }
    ];
    for (let i = 0; i < spList.length; i++) {
      const sp = spList[i], p = (t + sp.off) % 1;
      if (p > 0.1 && p < 0.9) {
        const u = -0.78 + p * 1.56;
        spark3([u * 15, -u * 11 + sp.y * 0.35, sp.z + Math.sin(ph * 2 + i) * 1.2], Math.sin(p * Math.PI) > 0.65 ? sp.r : 1, R_GLOW[3]);
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          let mat = p.mat;
          if (!mat) {
            // Smooth continuous gradient flowing along world wind axis (no stepped bead banding!)
            const uFlow = Math.max(0, Math.min(1, ((X0 + hs) - (Y0 + hs) + 27) / 54));
            const wave = 0.5 + 0.5 * Math.sin(uFlow * 6.2 - p.ph + p.shift);
            const e = uFlow * 0.65 + wave * 0.35;
            mat = e > 0.78 ? R_GLOW : e > 0.45 ? R_MINT : p.isHero ? R_JADE : R_DEEP;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return emerald_wind_dash_fx_iso;
},
function(){
const mini_map_radar_frame_iso = (() => {
  // 丸いレーダーUI　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const scrMask = new Uint8Array(len);
  const scrU = new Float32Array(len), scrV = new Float32Array(len);
  const scrR = new Float32Array(len), scrA = new Float32Array(len);
  const baseBuf = new Uint32Array(len);

  const OX = 40, OY = 43;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 24, 52], L = [242, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }
  const OUT = hx("#251728");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const silver = ramp("#8b99b5", 0.58);
  const darkMet = ramp("#515c75", 0.55);
  const G_BG = [hx("#061710"), hx("#092419"), hx("#0e3424")];
  const G_GRID = hx("#1c5e3c");
  const G_SWEEP = [hx("#164d31"), hx("#227545"), hx("#3ab05f"), hx("#78ed95"), hx("#d8ffe0")];
  const G_BLIP = [hx("#248a4b"), hx("#5de888"), hx("#d9ffe1")];
  const R_BLIP = [hx("#7a1b24"), hx("#c72636"), hx("#ff5952"), hx("#ffcec7")];
  const LENS = hx("#a8f0e8");
  const SCR_ID = 99;

  // Tilt radar toward viewer in iso space so both cylindrical brushed body & dial read crisply
  function rotAxis(ax, ay, az, ang) {
    const l = Math.hypot(ax, ay, az);
    const x = ax / l, y = ay / l, z = az / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [
      x * x * k + c, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, y * y * k + c, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, z * z * k + c
    ];
  }
  // Axis (-1, 1, 0) corresponds to horizontal screen-right -> negative angle tilts top back toward camera!
  const TILT = rotAxis(-1, -1, 0, 0);
  // Rotate around screen horizontal axis (1, -1, 0) so +z tips toward viewer (+1,+1,0)
  const M_DIAL = rotAxis(1, -1, 0, -0.52);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0;
  function add(k, o) {
    o.k = k; o.M = o.M || M_DIAL; o.t = o.t || [0, 0, 0]; o.id = o.id || ++nid; o.s = true;
    const m = o.M, t = o.t, c = o.c;
    o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, id });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, id) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, id });
  }
  function ball(cx, cy, cz, r, mat, id) {
    add(2, { c: [cx, cy, cz], e: [r, r, r], r, mat, id });
  }
  function box(cx, cy, cz, a, b, c, mat, id) {
    add(0, { c: [cx, cy, cz], hb: [a, b, c], r: Math.hypot(a, b, c), mat, id });
  }
  function sideCyl(cx, cy, cz, len, r, mat, axis) {
    // Axis 0: along x, Axis 1: along y
    const R = axis === 0 ? [0, 0, 1, 0, 1, 0, -1, 0, 0] : [1, 0, 0, 0, 0, 1, 0, -1, 0];
    // Combine M_DIAL * R
    const M = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
      M.push(M_DIAL[i * 3] * R[j] + M_DIAL[i * 3 + 1] * R[3 + j] + M_DIAL[i * 3 + 2] * R[6 + j]);
    const t0 = [
      M_DIAL[0] * cx + M_DIAL[1] * cy + M_DIAL[2] * cz,
      M_DIAL[3] * cx + M_DIAL[4] * cy + M_DIAL[5] * cz,
      M_DIAL[6] * cx + M_DIAL[7] * cy + M_DIAL[8] * cz
    ];
    add(1, { c: [0, 0, 0], q: [0, 0, -len, len, r, 0], M, t: t0, r: Math.hypot(r, len), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const M = p.M, t = p.t;
    const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    hin = false;
    if (p.k === 0) {
      const c = p.c, hb = p.hb;
      const oA = [ox - c[0], oy - c[1], oz - c[2]], dA = [dx, dy, dz];
      let lo = -1e9, hi = 1e9, bi = -1, bs = 0;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dA[k]) < 1e-9) { if (Math.abs(oA[k]) > hb[k]) return false; continue; }
        let t1 = (-hb[k] - oA[k]) / dA[k], t2 = (hb[k] - oA[k]) / dA[k], sg = 1;
        if (t1 > t2) { const w = t1; t1 = t2; t2 = w; sg = -1; }
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; bi = k; bs = sg; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = bi === 0 ? bs : 0; hny = bi === 1 ? bs : 0; hnz = bi === 2 ? bs : 0;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, r = p.e[0];
      const x = (ox - c[0]) / r, y = (oy - c[1]) / r, z = (oz - c[2]) / r;
      const ex = dx / r, ey = dy / r, ez = dz / r;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = x + hs * ex, ny = y + hs * ey, nz = z + hs * ez, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  // Build static 3D cylindrical radar casing once during init
  const rOut = 23.2, rIn = 18.0;
  // Back kickstand cradle plate resting behind radar so it reads as solid desktop/field hardware
  cyl(0, 0, -9.5, -5.2, 22.8, 23.4, darkMet);
  // Stepped cylindrical brushed silver bezel & deep recessed radar well
  tube(0, 0, -5.4, 5.2, rOut, rOut - 0.8, rOut - 0.8 - rIn, 2.2, silver, (x, y, z, i, nz) => {
    if (i && nz > 0.6) return null; // leave inner floor to dedicated screen pass!
    if (!i && z < 4.5 && z > 3.6 && Math.hypot(x, y) > rOut - 1.2) return darkMet;
    return silver;
  });
  // Dedicated recessed circular screen floor so we can animate phosphor pixels cleanly
  cyl(0, 0, 1.8, 2.25, rIn + 0.1, rIn + 0.1, darkMet, null, SCR_ID);

  // 4 cardinal machined bezel rivets around the silver rim (in rotated frame along screen axes)
  const midR = (rOut - 0.6 + rIn) * 0.5;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5 + Math.PI * 0.25;
    ball(Math.cos(a) * midR, Math.sin(a) * midR, 5.3, 1.65, silver);
  }
  // Top sensor lug / strap loop projecting from upper back edge (-x, -y)
  const lup = -1 / Math.SQRT2;
  box(lup * 24.5, lup * 24.5, 0.2, 3.2, 3.2, 4.6, silver);
  cyl(lup * 26.2, lup * 26.2, -1.6, 2.4, 4.5, 4.5, darkMet);
  // Chunky knurled side tuning knobs along left-front & right-front edges
  sideCyl(23.5, 0, -0.5, 3.0, 3.4, silver, 0);
  sideCyl(0, 23.5, -0.5, 3.0, 3.4, silver, 1);
  // Small lower front indicator bezel stud
  sideCyl(-23.0, 0, -0.5, 2.2, 2.6, darkMet, 0);
  sideCyl(0, -23.0, -0.5, 2.2, 2.6, darkMet, 1);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); baseBuf.fill(0);
  for (const p of prims) {
    const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
    const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        if (p.id === SCR_ID && hnz > 0.5) {
          // Project local (hlx, hly) into screen-aligned coordinates so north points UP
          const u = (hlx - hly) / Math.SQRT2;
          const v = (hlx + hly) / Math.SQRT2;
          const r = Math.hypot(u, v);
          scrMask[i] = 1;
          scrU[i] = u; scrV[i] = v; scrR[i] = r;
          let a = Math.atan2(v, u); if (a < 0) a += Math.PI * 2;
          scrA[i] = a;
          dep[i] = dv; oid[i] = SCR_ID; hard[i] = 1;
          col[i] = G_BG[0]; lin[i] = OUT;
          continue;
        }
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
        const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
        const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        let mat = p.mat;
        if (p.pat) { mat = p.pat(hlx, hly, hlz, hin, hnz); if (!mat) continue; }
        scrMask[i] = 0;
        dep[i] = dv; oid[i] = p.id; hard[i] = 1;
        col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = mat[0];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
      }
      baseBuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
    }
  }

  function normDiff(sw, a) {
    let d = sw - a;
    while (d < 0) d += Math.PI * 2;
    while (d >= Math.PI * 2) d -= Math.PI * 2;
    return d;
  }

  const gBlips = [{ u: -7.5, v: 6.2 }, { u: 8.4, v: 5.5 }];
  const rTarget = { u: 6.8, v: -6.2 };
  const heroAng = (() => { let a = Math.atan2(rTarget.v, rTarget.u); if (a < 0) a += Math.PI * 2; return a; })();
  const scrPts = [];
  for (let i = 0; i < len; i++) if (scrMask[i]) scrPts.push(i);

  function render(f) {
    buf.set(baseBuf);
    const sweep = (f / N) * Math.PI * 2 - Math.PI * 0.5;
    const tailLen = Math.PI * 0.68;
    const tDiff = normDiff(sweep, heroAng) / (Math.PI * 2);
    const ping = tDiff < 0.42 ? 1 - tDiff / 0.42 : 0;
    const pingR = 1.6 + (1 - ping) * 4.8;

    for (let k = 0; k < scrPts.length; k++) {
      const i = scrPts[k];
      const u = scrU[i], v = scrV[i], r = scrR[i], a = scrA[i];
      const x = i % size, y = (i / size) | 0;
      const thr = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

      let c = r > 14.5 ? G_BG[0] : r > 7.5 ? G_BG[1] : G_BG[2];
      // Range rings & crosshairs in dial space
      if (Math.abs(r - 6.0) < 0.55 || Math.abs(r - 12.2) < 0.55 || Math.abs(u) < 0.52 || Math.abs(v) < 0.52) c = G_GRID;
      if (r > 15.2 && Math.abs(Math.abs(u) - Math.abs(v)) < 0.65) c = G_GRID;
      // Rotating phosphor sweep sector
      const dAng = normDiff(sweep, a);
      if (dAng < tailLen && r < rIn - 0.5) {
        const w = 1 - dAng / tailLen;
        if (dAng < 0.08) c = r < 16.0 ? G_SWEEP[4] : G_SWEEP[3];
        else if (dAng < 0.18) c = G_SWEEP[3];
        else if (w * 1.15 > thr + 0.05) c = w > 0.68 ? G_SWEEP[2] : w > 0.38 ? G_SWEEP[1] : G_SWEEP[0];
      }
      // Center radar dot
      if (r < 1.8) c = r < 0.9 ? G_SWEEP[4] : G_SWEEP[2];
      // Friendly green blips
      for (const b of gBlips) {
        const d = Math.hypot(u - b.u, v - b.v);
        if (d < 1.7) {
          let ba = Math.atan2(b.v, b.u); if (ba < 0) ba += Math.PI * 2;
          const hot = Math.max(0, 1 - normDiff(sweep, ba) / 1.4);
          c = d < 0.9 && hot > 0.5 ? G_BLIP[2] : hot > 0.2 ? G_BLIP[1] : G_BLIP[0];
        }
      }
      // Pulsing red target ping + expanding alert wave
      const rd = Math.hypot(u - rTarget.u, v - rTarget.v);
      if (ping > 0.08 && Math.abs(rd - pingR) < 0.72 && (ping > 0.35 || ((x + y + f) & 1) === 0)) {
        c = ping > 0.62 ? R_BLIP[2] : R_BLIP[1];
      }
      if (rd < 2.2) {
        c = rd < 1.0 ? (ping > 0.5 ? R_BLIP[3] : R_BLIP[2]) : (ping > 0.35 ? R_BLIP[2] : R_BLIP[1]);
      }
      // Curved glass dome reflection glint
      if (r > 12.2 && r < 16.5 && u < -2 && v < -3 && ((x + y) & 1) === 0 && Math.abs(r - 14.8) < 0.9) c = LENS;
      buf[i] = c;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mini_map_radar_frame_iso;
},
function(){
const wooden_tandem_bicycle_iso = (() => {
  // 二人乗りの赤いレトロ自転車　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len);
  const baseDep = new Float32Array(len), baseOid = new Int16Array(len);
  const OX = 40, OY = 54, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 18, 42], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728");
  const red = ramp("#d12832", 0.56);
  const tire = ramp("#302e3e", 0.48);
  const wall = ramp("#dfd2b6", 0.35);
  const steel = ramp("#95a2ba", 0.52);
  const leather = ramp("#8c4d28", 0.55);
  const wood = ramp("#a86a3a", 0.50);
  const brass = ramp("#dfb03e", 0.48);
  const lampA = [hx("#ffe169"), hx("#fff09c"), hx("#fff9c9"), hx("#ffffff"), hx("#ffffff")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  const A = -0.32, CA = Math.cos(A), SA = Math.sin(A);
  const M_BIKE = [CA, -SA, 0, SA, CA, 0, 0, 0, 1];
  function bToW(p) { return [CA * p[0] - SA * p[1], SA * p[0] + CA * p[1], p[2]]; }

  function makeSegM(a, b) {
    let wx = b[0] - a[0], wy = b[1] - a[1], wz = b[2] - a[2];
    const wl = Math.hypot(wx, wy, wz) || 1;
    wx /= wl; wy /= wl; wz /= wl;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(wz) > 0.92) { ux = 1; uy = 0; uz = 0; }
    let sx = uy * wz - uz * wy, sy = uz * wx - ux * wz, sz = ux * wy - uy * wx;
    const sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    const vx = wy * sz - wz * sy, vy = wz * sx - wx * sz, vz = wx * sy - wy * sx;
    return [sx, vx, wx, sy, vy, wy, sz, vz, wz];
  }

  const R_WY = [1, 0, 0, 0, 0, 1, 0, -1, 0];
  const M_WHEEL = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
    M_WHEEL.push(M_BIKE[i * 3] * R_WY[j] + M_BIKE[i * 3 + 1] * R_WY[3 + j] + M_BIKE[i * 3 + 2] * R_WY[6 + j]);

  let prims = [], nid = 0;
  function tube(a, b, r, mat, id) {
    const wa = bToW(a), wb = bToW(b);
    const hl = Math.hypot(wb[0] - wa[0], wb[1] - wa[1], wb[2] - wa[2]) * 0.5;
    if (hl < 0.05) return;
    const mid = [(wa[0] + wb[0]) * 0.5, (wa[1] + wb[1]) * 0.5, (wa[2] + wb[2]) * 0.5];
    prims.push({ k: 1, c: [0, 0, 0], q: [0, 0, -hl, hl, r, 0], M: makeSegM(wa, wb), t: mid, bc: mid, r: Math.hypot(r, hl), mat, id: id || ++nid });
  }
  function ell(p, rx, ry, rz, mat, id) {
    const wp = bToW(p);
    prims.push({ k: 2, c: [0, 0, 0], e: [rx, ry, rz], M: M_BIKE, t: wp, bc: wp, r: Math.max(rx, ry, rz), mat, id: id || ++nid });
  }
  function box(p, a, b, c, mat, id) {
    const wp = bToW(p);
    prims.push({ k: 0, c: [0, 0, 0], hb: [a, b, c], M: M_BIKE, t: wp, bc: wp, r: Math.hypot(a, b, c), mat, id: id || ++nid });
  }
  function ring(cx, cy, cz, rOut, rIn, halfT, mat, pat, id) {
    const wp = bToW([cx, cy, cz]);
    prims.push({ k: 4, q: [rOut, rIn, halfT], M: M_WHEEL, t: wp, bc: wp, r: Math.hypot(rOut, halfT), mat, pat, id: id || ++nid });
  }
  function fender(wx, wz, a0, a1, rIn, rOut, halfT) {
    const wp = bToW([wx, 0, wz]);
    prims.push({ k: 5, q: [rOut, rIn, halfT, a0, a1], M: M_WHEEL, t: wp, bc: wp, r: Math.hypot(rOut, halfT), mat: red, id: ++nid });
  }
  function addSaddle(sx, sz) {
    const id = ++nid;
    ell([sx, 0, sz], 4.2, 2.6, 1.35, leather, id);
    ell([sx + 2.2, 0, sz], 2.2, 1.4, 1.1, leather, id);
    ell([sx - 3.6, -1.0, sz - 0.1], 0.65, 0.65, 0.65, brass, id);
    ell([sx - 3.6, 1.0, sz - 0.1], 0.65, 0.65, 0.65, brass, id);
  }
  function addHandlebar(hx, hz) {
    const id = ++nid;
    tube([hx, 0, hz], [hx, 0, hz + 5.0], 0.85, steel, id);
    tube([hx, -6.2, hz + 5.2], [hx, 6.2, hz + 5.2], 0.85, steel, id);
    tube([hx, -6.2, hz + 5.2], [hx - 3.2, -6.8, hz + 4.4], 1.05, leather, id);
    tube([hx, 6.2, hz + 5.2], [hx - 3.2, 6.8, hz + 4.4], 1.05, leather, id);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0;
  function hit(p, X0, Y0) {
    const M = p.M, t = p.t;
    const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      const hb = p.hb, oA = [ox, oy, oz], dA = [dx, dy, dz];
      let lo = -1e9, hi = 1e9, bi = -1, bs = 0;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dA[k]) < 1e-9) { if (Math.abs(oA[k]) > hb[k]) return false; continue; }
        let t1 = (-hb[k] - oA[k]) / dA[k], t2 = (hb[k] - oA[k]) / dA[k], sg = 1;
        if (t1 > t2) { const w = t1; t1 = t2; t2 = w; sg = -1; }
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; bi = k; bs = sg; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = bi === 0 ? bs : 0; hny = bi === 1 ? bs : 0; hnz = bi === 2 ? bs : 0;
    } else if (p.k === 1) {
      const q = p.q, r = q[4];
      const A = dx * dx + dy * dy, B = ox * dx + oy * dy, C = ox * ox + oy * oy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ox + hs * dx, y = oy + hs * dy, l = Math.hypot(x, y) || 1; hnx = x / l; hny = y / l; hnz = 0; }
    } else if (p.k === 2) {
      const e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = ox / rx, y = oy / ry, z = oz / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, rO = q[0], rI = q[1], hT = q[2];
      const isArc = p.k === 5, a0 = isArc ? q[3] : 0, a1 = isArc ? q[4] : 0;
      const inArc = (x, y) => { if (!isArc) return true; let a = Math.atan2(y, x); if (a < 0) a += Math.PI * 2; return a >= a0 && a <= a1; };
      const A = dx * dx + dy * dy, B = ox * dx + oy * dy, C0 = ox * ox + oy * oy;
      let bestS = -1e9, bn = [0, 0, 0], ok = false;
      const test = (s, nx, ny, nz, chkR) => {
        if (s <= bestS) return;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        if (Math.abs(z) > hT + 0.02) return;
        if (chkR) { const r2 = x * x + y * y; if (r2 > rO * rO + 0.01 || r2 < rI * rI - 0.01) return; }
        if (!inArc(x, y)) return;
        bestS = s; bn = [nx, ny, nz]; ok = true;
      };
      if (Math.abs(dz) > 1e-9) {
        test((hT - oz) / dz, 0, 0, dz > 0 ? 1 : -1, true);
        test((-hT - oz) / dz, 0, 0, dz > 0 ? -1 : 1, true);
      }
      if (A > 1e-9) {
        const Do = B * B - A * (C0 - rO * rO);
        if (Do >= 0) {
          const sq = Math.sqrt(Do);
          for (const s of [(-B + sq) / A, (-B - sq) / A]) { const x = ox + s * dx, y = oy + s * dy, l = Math.hypot(x, y) || 1; test(s, x / l, y / l, 0, false); }
        }
        const Di = B * B - A * (C0 - rI * rI);
        if (Di >= 0) {
          const sq = Math.sqrt(Di);
          for (const s of [(-B - sq) / A, (-B + sq) / A]) { const x = ox + s * dx, y = oy + s * dy, l = Math.hypot(x, y) || 1; test(s, -x / l, -y / l, 0, false); }
        }
      }
      if (!ok) return false;
      hs = bestS; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    }
    hlx = ox + hs * dx; hly = oy + hs * dy;
    return true;
  }

  function rasterPrims(list) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          let mat = p.mat;
          if (p.pat) mat = p.pat(hlx, hly);
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = mat[0];
        }
      }
    }
  }

  // Pre-render static wheels/tires, fenders, frame, saddles, handlebars, rack & headlamp once during init!
  const rWx = -18.5, fWx = 18.5, wz = 10.2;
  const rBB = -7.0, fBB = 6.5, bbz = 11.2;
  const rTop = -9.5, fTop = 4.0, topz = 25.0;
  const headX = 14.5, headBz = 20.5, headTz = 27.5;

  for (const wx of [rWx, fWx]) {
    ring(wx, 0, wz, 10.2, 6.2, 1.55, tire, (x, y) => {
      const r = Math.hypot(x, y);
      return r > 8.6 ? tire : r > 7.2 ? wall : steel;
    });
    tube([wx, -2.0, wz], [wx, 2.0, wz], 1.9, steel);
  }
  fender(rWx, wz, Math.PI * 0.12, Math.PI * 0.88, 11.0, 12.2, 2.0);
  fender(fWx, wz, Math.PI * 0.12, Math.PI * 0.85, 11.0, 12.2, 2.0);

  const rkId = ++nid;
  for (const sy of [-2.4, 0, 2.4]) box([rWx - 1.5, sy, 23.0], 5.6, 0.85, 0.55, wood, rkId);
  tube([rWx - 6.0, -2.5, 22.8], [rWx, -2.2, wz], 0.6, steel, rkId);
  tube([rWx - 6.0, 2.5, 22.8], [rWx, 2.2, wz], 0.6, steel, rkId);
  ell([rWx - 7.0, 0, 21.8], 1.2, 1.4, 1.4, red);

  const frId = ++nid;
  for (const s of [-1, 1]) {
    tube([rWx, s * 2.0, wz], [rTop, s * 0.8, topz], 0.85, red, frId);
    tube([rWx, s * 2.0, wz], [rBB, s * 0.8, bbz], 0.85, red, frId);
  }
  tube([rBB, 0, bbz], [rTop, 0, topz], 1.25, red, frId);
  tube([fBB, 0, bbz], [fTop, 0, topz], 1.25, red, frId);
  tube([rTop, 0, topz], [fTop, 0, topz], 1.25, red, frId);
  tube([rTop, 0, topz - 0.8], [fBB, 0, bbz], 1.15, red, frId);
  tube([rBB, 0, bbz], [fBB, 0, bbz], 1.25, red, frId);
  tube([fTop, 0, topz], [headX, 0, headTz - 0.8], 1.25, red, frId);
  tube([fBB, 0, bbz], [headX + 0.8, 0, headBz], 1.25, red, frId);
  tube([headX, 0, headTz], [headX + 0.9, 0, headBz], 1.5, red, frId);
  for (const s of [-1, 1]) tube([headX + 0.9, s * 1.4, headBz], [fWx, s * 2.0, wz], 0.95, red, frId);
  const chId = ++nid;
  tube([rWx, 2.0, wz + 1.4], [fBB, 2.1, bbz + 2.5], 0.45, tire, chId);
  tube([rWx, 2.0, wz - 1.4], [fBB, 2.1, bbz - 2.5], 0.45, tire, chId);

  tube([rTop, 0, topz], [rTop - 1.0, 0, topz + 5.0], 0.9, steel);
  tube([fTop, 0, topz], [fTop - 1.0, 0, topz + 5.0], 0.9, steel);
  addSaddle(rTop - 1.2, topz + 5.4);
  addSaddle(fTop - 1.2, topz + 5.4);
  addHandlebar(fTop + 1.2, topz + 0.4);
  addHandlebar(headX - 0.4, headTz + 0.2);
  ell([headX + 0.8, 2.2, headTz + 5.8], 1.35, 1.35, 1.15, brass);
  tube([headX + 0.6, 0, headTz - 2.6], [headX + 3.4, 0, headTz - 2.4], 1.4, brass);
  ell([headX + 4.3, 0, headTz - 2.4], 1.6, 2.0, 2.0, lampA);
  for (const cx of [rBB, fBB]) {
    const wp = bToW([cx, 2.1, bbz]);
    prims.push({ k: 4, q: [3.2, 0.4, 0.55], M: M_WHEEL, t: wp, bc: wp, r: 3.3, mat: steel, id: ++nid });
  }

  col.fill(0); dep.fill(-1e9); oid.fill(0);
  rasterPrims(prims);
  baseCol.set(col); baseLin.set(lin); baseDep.set(dep); baseOid.set(oid);
  const staticNid = nid;

  const lwp = bToW([headX + 7.2, 0, headTz - 2.4]);
  const lSx = Math.round(OX + K * (lwp[0] - lwp[1])), lSy = Math.round(OY + K * ((lwp[0] + lwp[1]) * 0.5 - lwp[2]));

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(f) {
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); buf.fill(0);
    prims = []; nid = staticNid;
    const ang = (f / N) * Math.PI * 2;

    // Only raycast rotating spokes, brass rim reflectors & dual synchronized cranks/pedals per frame!
    for (const wx of [rWx, fWx]) {
      const sid = ++nid;
      for (let k = 0; k < 6; k++) {
        const a = ang + (k * Math.PI) / 3;
        tube([wx, (k & 1) ? 0.45 : -0.45, wz], [wx + Math.cos(a) * 6.4, 0, wz + Math.sin(a) * 6.4], 0.5, steel, sid);
      }
      ell([wx + Math.cos(ang) * 6.8, 0.9, wz + Math.sin(ang) * 6.8], 1.1, 0.9, 1.1, brass);
    }
    for (const cx of [rBB, fBB]) {
      const cid = ++nid;
      for (const s of [-1, 1]) {
        const a = s === 1 ? ang : ang + Math.PI;
        const px = cx + Math.cos(a) * 4.5, pz = bbz + Math.sin(a) * 4.5;
        tube([cx, s * 2.3, bbz], [px, s * 2.3, pz], 0.72, steel, cid);
        box([px, s * 3.8, pz], 1.7, 1.4, 0.65, s === 1 ? tire : leather);
      }
    }
    rasterPrims(prims);

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const rSp = (f % 12) < 6 ? 2 : 1;
    put(lSx, lSy, hx("#ffffff"));
    for (let k = 1; k <= rSp; k++) {
      const c = k === rSp ? hx("#ffe169") : hx("#fff9c9");
      put(lSx - k, lSy, c); put(lSx + k, lSy, c); put(lSx, lSy - k, c); put(lSx, lSy + k, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_tandem_bicycle_iso;
},
function(){
const stone_lighthouse_cottage_iso = (() => {
  // 赤白縞の小さな灯台と番人小屋　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const baseBuf = new Uint32Array(len), baseDep = new Float32Array(len);
  const OX = 40, OY = 54, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 22, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728");
  const rock = ramp("#646f87", 0.56);
  const grass = ramp("#56b35b", 0.50);
  const wall = ramp("#dfd7c6", 0.44);
  const red = ramp("#d6363c", 0.55);
  const blue = ramp("#2f6db5", 0.55);
  const wood = ramp("#7d4a2b", 0.52);
  const iron = ramp("#4a5369", 0.52);
  const brass = ramp("#ebb942", 0.45);
  const winLit = [hx("#d99829"), hx("#ffdb66"), hx("#ffea99"), hx("#fff9cc"), hx("#ffffff")];
  const BEAM = [hx("#cfa028"), hx("#f0cf4a"), hx("#fff087"), hx("#ffffdb")];
  const SMOKE = hx("#ebf0fa"), SMOKEL = hx("#9aa4b8");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0, gid = 0;
  function add(k, o) { o.k = k; o.id = o.id || gid || ++nid; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat, id) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id });
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat, id) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const ps = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of ps) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat, id });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, id });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, id) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, id });
  }

  // Static rocky cliff island + grassy top slab + blue-roofed cottage + red-white lighthouse
  // Tapered multi-faceted granite island mound
  prism(0, -10, 0, [[-21, -8], [-11, -20], [11, -21], [21, -9], [20, 10], [8, 21], [-12, 20], [-21, 9]], rock, (x, y, z) => {
    const h = ((Math.floor(x * 1.5) * 13 + Math.floor(y * 1.5) * 29 + Math.floor(z * 2) * 7) & 15);
    return h < 3 ? rock : (z < -7.5 ? iron : rock);
  });
  // Lush grassy cliff cap overhanging rock
  prism(0, -2.5, 1.5, [[-19, -7], [-10, -18.5], [10, -19.5], [19.5, -8], [18.5, 9], [7, 19.5], [-11, 18.5], [-19.5, 8]], grass, (x, y, z, nz) => {
    if (nz > 0.5) return grass;
    return z < -0.8 ? rock : grass;
  });
  // Stepping path stones toward cottage
  box(-6, 13, 1.7, 2.2, 1.8, 0.4, wall);
  box(-3, 15.5, 1.7, 2.0, 1.6, 0.4, wall);

  // Stone keeper cottage (left-front quadrant)
  const cotX = -7.5, cotY = 4.0;
  box(cotX, cotY, 7.0, 7.5, 6.2, 5.5, wall, (x, y, z) => {
    // Wooden door on +y face (facing left-front)
    if (y > cotY + 5.9 && Math.abs(x - (cotX + 2.2)) < 2.2 && z < 8.4) return wood;
    // Glowing cozy cottage casement on +y face
    if (y > cotY + 5.9 && Math.abs(x - (cotX - 3.2)) < 2.1 && z > 4.6 && z < 9.2) {
      return (Math.abs(x - (cotX - 3.2)) > 1.5 || z < 5.3 || z > 8.5) ? wood : winLit;
    }
    // Side casement opening on +x face
    if (x > cotX + 7.2 && Math.abs(y - cotY) < 2.0 && z > 4.8 && z < 9.0) {
      return (Math.abs(y - cotY) > 1.4 || z < 5.4 || z > 8.4) ? wood : winLit;
    }
    if (z < 2.6) return rock;
    return wall;
  });
  // Pitched blue tiled prism roof (CCW winding in y-z plane so normals face outward!)
  prism(2, cotX - 8.5, cotX + 8.5, [[cotY + 7.4, 12.0], [cotY, 19.8], [cotY - 7.4, 12.0]], blue, (x, y, z) => {
    const tile = ((Math.floor(x * 0.8) + Math.floor(z * 0.8)) & 3) === 0;
    return tile ? iron : blue;
  });
  // Stone chimney rising through back roof slope
  box(cotX - 4.5, cotY - 4.2, 19.2, 1.8, 1.8, 4.4, wall);
  box(cotX - 4.5, cotY - 4.2, 23.8, 2.3, 2.3, 0.9, rock);

  // Red & white striped lighthouse tower (right-back quadrant)
  const lhX = 7.5, lhY = -6.0;
  cyl(lhX, lhY, 1.2, 28.0, 7.6, 5.2, wall, (x, y, z) => {
    // Little wooden doorway facing +y
    if (z < 7.2 && y > lhY + 5.6 && Math.abs(x - lhX) < 1.8) return wood;
    // Tiny lit porthole slits
    if ((z > 13.0 && z < 15.6 || z > 21.0 && z < 23.5) && y > lhY + 4.4 && Math.abs(x - lhX) < 1.0) return winLit;
    const band = Math.floor((z - 1.2) / 5.3);
    return (band & 1) === 1 ? red : wall;
  });
  // Iron gallery deck & vertical safety railing posts
  cyl(lhX, lhY, 27.6, 29.5, 7.6, 7.6, iron);
  cyl(lhX, lhY, 29.5, 30.2, 7.4, 7.4, iron, (x, y) => Math.hypot(x - lhX, y - lhY) > 6.2 ? iron : wall);
  const railId = ++nid;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI * 0.25;
    cyl(lhX + Math.cos(a) * 6.9, lhY + Math.sin(a) * 6.9, 29.6, 32.8, 0.55, 0.55, iron, null, railId);
  }
  // Glowing lantern room glass cylinder & thin dark frame bars
  cyl(lhX, lhY, 29.8, 36.2, 4.3, 4.3, winLit, (x, y) => {
    const a = Math.atan2(y - lhY, x - lhX);
    return Math.abs(Math.sin(a * 3)) < 0.14 ? iron : winLit;
  });
  // Red dome roof & golden brass finial
  cyl(lhX, lhY, 36.0, 38.0, 5.2, 4.5, red);
  ell(lhX, lhY, 37.8, 4.4, 4.4, 3.6, red);
  cyl(lhX, lhY, 41.2, 43.2, 0.9, 0.35, brass);
  ell(lhX, lhY, 43.4, 1.0, 1.0, 1.0, brass);

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  col.fill(0); dep.fill(-1e9); oid.fill(0); baseBuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let mat = p.mat;
        if (p.pat) mat = p.pat(hlx, hly, hlz, hnz);
        dep[i] = dv; oid[i] = p.id;
        col[i] = mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = mat[0];
      }
    }
  }
  baseDep.set(dep);
  const near = [-1, 1, -size, size];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
      }
      baseBuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
    }
  }

  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const lPos = scr(lhX, lhY, 33.2);
  const chim = scr(cotX - 4.5, cotY - 4.2, 25.0);

  function render(f) {
    buf.set(baseBuf);
    const t = f / N, ang = t * Math.PI * 2;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    // Rotating golden beam projecting along 3D horizontal angle in iso space
    const bScrX = dx - dy, bScrY = (dx + dy) * 0.5;
    const bLen = Math.hypot(bScrX, bScrY) || 1;
    const inFront = (dx + dy) > -0.15;
    const lenMax = 10 + bLen * 11;
    const ux = bScrX / bLen, uy = bScrY / bLen;
    const nx = -uy, ny = ux;
    for (let s = 4; s <= lenMax; s += 0.85) {
      const u = s / lenMax;
      const hw = 1.3 + s * 0.24;
      const wx = lhX + dx * (s * 0.85), wy = lhY + dy * (s * 0.85), dp = wx + wy + 33.2;
      for (let o = -Math.ceil(hw); o <= Math.ceil(hw); o += 0.75) {
        const v = Math.abs(o) / hw;
        if (v > 1) continue;
        const xi = Math.round(lPos[0] + ux * s + nx * o);
        const yi = Math.round(lPos[1] + uy * s + ny * o);
        if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) continue;
        const i = yi * size + xi;
        if (!inFront && baseDep[i] > dp) continue;
        const str = (1 - u * 0.7) * (1 - v * 0.65);
        if (str < 0.24) continue;
        put(xi, yi, str > 0.72 ? BEAM[3] : str > 0.48 ? BEAM[2] : str > 0.30 ? BEAM[1] : BEAM[0]);
      }
    }
    // Bright lens flare cross when facing viewer
    if (dx + dy > 0.9) {
      const rx = dx + dy > 1.25 ? 4 : 2;
      for (let d = -rx; d <= rx; d++) {
        const c = Math.abs(d) <= 1 ? BEAM[3] : BEAM[2];
        put(lPos[0] + d, lPos[1], c);
        put(lPos[0], lPos[1] + d, c);
      }
    }
    // Soft curling chimney smoke puffs rising in iso wind
    const puffs = [];
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const sx = Math.round(chim[0] - p * 6 + Math.sin(p * 6.28) * 1.4);
      const sy = Math.round(chim[1] - p * 12);
      const r = p < 0.65 ? 2 : 1;
      for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= r) puffs.push([sx + ox, sy + oy]);
      }
    }
    for (const q of puffs) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = q[0] + a, y = q[1] + b;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, SMOKEL);
      }
    }
    for (const q of puffs) put(q[0], q[1], SMOKE);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stone_lighthouse_cottage_iso;
},
function(){
const opal_tear_pendant_eq_iso = (() => {
  // 遊色輝くオパールの雫ペンダント　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const baseBuf = new Uint32Array(len);
  const opMask = new Uint8Array(len);
  const opU = new Float32Array(len), opV = new Float32Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 26, 56], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const silver = ramp("#95a2bd", 0.56);
  const OPAL = [hx("#aab8d4"), hx("#cedaf0"), hx("#ecf2fc"), hx("#ffffff")];
  const BLUE = [hx("#298de0"), hx("#70dbff")];
  const PINK = [hx("#d959a0"), hx("#ffa3d7")];
  const GREEN = [hx("#2bbf88"), hx("#87f7c2")];
  const GOLD = hx("#ffe099");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Symmetrical teardrop profile half-width in (u, w) centered around w = -1
  function tearHW(w, bot, top) {
    if (w < bot || w > top) return -1;
    const t = (top - w) / (top - bot);
    return Math.pow(t, 0.84) * Math.sqrt(Math.max(0, 1 - t)) * 27.0;
  }

  // Pre-render static 3D silver bail, scroll filigree, thick teardrop bezel, prongs & domed opal mask ONCE!
  const M = mul(Rz(-0.52), Rx(0.18));
  const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];

  col.fill(0); dep.fill(-1e9); oid.fill(0); baseBuf.fill(0);
  const prims = [];
  const addBall = (u, v, w, r, id, mat) => prims.push({ c: [u, v, w], e: [r, r, r], r, id, mat: mat || silver });
  const addEll = (u, v, w, ru, rv, rw, id, mat) => prims.push({ c: [u, v, w], e: [ru, rv, rw], r: Math.max(ru, rv, rw), id, mat: mat || silver });

  // Top chain loop curving up from bail
  for (let s = 0; s <= 12; s++) {
    const t = s / 12, spread = Math.sin(t * Math.PI) * 4.8 + 1.8, wz = 20.5 + t * 8.2;
    addBall(-spread, 0, wz, 1.4, 2);
    addBall(spread, 0, wz, 1.4, 2);
  }
  addEll(0, 0.4, 19.6, 3.8, 3.4, 4.2, 3);
  addBall(0, 3.1, 19.6, 1.65, 4, [hx("#298de0"), hx("#70dbff"), hx("#bdf2ff"), hx("#ffffff"), hx("#ffffff")]);

  // Ornate curved silver scroll wings cradling both sides symmetrically
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 14; s++) {
      const t = s / 14;
      const u = sgn * (6.8 + Math.sin(t * Math.PI * 1.1) * 10.2);
      const w = 14.8 - t * 13.5 + Math.cos(t * Math.PI * 1.4) * 1.1;
      addBall(u, 0.5, w, 1.75 - t * 0.3, 5);
    }
    addBall(sgn * 15.2, 1.1, 4.4, 2.25, 6);
  }
  // 4 raised silver claw prongs gripping opal dome edge
  for (const [pu, pw] of [[-11.0, 1.2], [11.0, 1.2], [-11.2, -10.0], [11.2, -10.0]]) {
    addEll(pu, 3.5, pw, 1.9, 3.0, 1.9, 7);
  }
  // Bottom droplet charm bead
  addBall(0, 0.2, -21.2, 2.6, 8);

  for (const p of prims) {
    const c = p.c;
    const wc = [M[0] * c[0] + M[1] * c[1] + M[2] * c[2], M[3] * c[0] + M[4] * c[1] + M[5] * c[2], M[6] * c[0] + M[7] * c[1] + M[8] * c[2]];
    const bx = OX + (wc[0] - wc[1]), by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
    const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
    const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
        const rx0 = (ox - c[0]) / p.e[0], ry0 = (oy - c[1]) / p.e[1], rz0 = (oz - c[2]) / p.e[2];
        const ex = dx / p.e[0], ey = dy / p.e[1], ez = dz / p.e[2];
        const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const hs = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * hs;
        const i = y * size + x;
        if (dv <= dep[i]) continue;
        const lnx = (rx0 + hs * ex) / p.e[0], lny = (ry0 + hs * ey) / p.e[1], lnz = (rz0 + hs * ez) / p.e[2];
        const l = Math.hypot(lnx, lny, lnz) || 1;
        const nx = (M[0] * lnx + M[1] * lny + M[2] * lnz) / l;
        const ny = (M[3] * lnx + M[4] * lny + M[5] * lnz) / l;
        const nz = (M[6] * lnx + M[7] * lny + M[8] * lnz) / l;
        dep[i] = dv; oid[i] = p.id;
        col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = p.mat[0];
      }
    }
  }

  // Thick silver teardrop bezel + symmetrical domed milk opal cabochon
  for (let y = 10; y <= 70; y++) {
    for (let x = 15; x <= 65; x++) {
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
      const tMid = -oy / (dy || 1);
      let hitKind = 0, bestS = -1e9, hitU = 0, hitV = 0, hitW = 0;
      for (let ds = 12.0; ds >= -11.0; ds -= 0.42) {
        const s = tMid + ds;
        const u = ox + s * dx, v = oy + s * dy, w = oz + s * dz;
        const hwOut = tearHW(w, -19.2, 17.6) + 2.8;
        if (hwOut <= 0 || Math.abs(u) > hwOut) continue;
        const hwIn = tearHW(w, -16.0, 14.8);
        if (hwIn > 0 && Math.abs(u) <= hwIn && v >= 0.0) {
          const rn2 = Math.pow(u / Math.max(0.5, hwIn), 2) + Math.pow((w + 0.6) / 15.8, 2) * 0.68;
          if (rn2 <= 1.0) {
            const domeV = 0.8 + Math.sqrt(Math.max(0, 1 - rn2)) * 6.8;
            if (v <= domeV) {
              hitKind = 2; bestS = s; hitU = u / hwIn; hitV = -(w + 0.6) / 15.4; hitW = v;
              break;
            }
          }
        }
        if (v >= -4.8 && v <= 2.9 && Math.abs(u) <= hwOut) {
          hitKind = 1; bestS = s; hitU = u / Math.max(1, hwOut); hitV = v; hitW = w;
          break;
        }
      }
      if (!hitKind) continue;
      const dv = X0 + Y0 + 3 * bestS;
      const i = y * size + x;
      if (dv <= dep[i]) continue;
      if (hitKind === 1) {
        const l = hitV > 2.0 ? 0.72 : (hitU * -0.45 + (hitW / 20) * 0.45);
        dep[i] = dv; oid[i] = 10; opMask[i] = 0;
        col[i] = silver[shade(l)]; lin[i] = silver[0];
      } else {
        dep[i] = dv; oid[i] = 11; opMask[i] = 1;
        opU[i] = hitU; opV[i] = hitV;
        col[i] = OPAL[2]; lin[i] = silver[0];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
      }
      baseBuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
    }
  }

  const opPts = [];
  for (let i = 0; i < len; i++) if (opMask[i]) opPts.push(i);

  function render(f) {
    buf.set(baseBuf);
    const ph = (f / N) * Math.PI * 2;
    for (let k = 0; k < opPts.length; k++) {
      const i = opPts[k];
      const u = opU[i], v = opV[i], r2 = u * u + v * v * 0.72;
      const x = i % size, y = (i / size) | 0;
      const thr = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
      const lit = -0.35 * u - 0.52 * v - r2 * 0.42 + 0.62;
      let oc = lit > 0.74 ? OPAL[3] : lit > 0.44 ? OPAL[2] : lit > 0.14 ? OPAL[1] : OPAL[0];
      const wBlue = Math.sin(u * 3.1 + v * 2.2 - ph) * Math.cos(v * 2.8 + u * 1.4 + ph * 0.5);
      const wPink = Math.sin(u * 2.7 - v * 2.9 + ph + 1.8) * Math.cos(u * 1.8 + v * 2.1);
      const wGreen = Math.sin(u * 2.4 + v * 3.4 + ph + 3.9) * Math.cos(v * 1.6 - u * 2.3 - ph * 0.5);
      const wGold = Math.sin(u * 4.5 - v * 3.8 - ph * 2 + 0.7);
      const ef = Math.max(0, 1 - r2 * 0.65);
      if (wBlue * ef > 0.24 + thr * 0.15) oc = wBlue * ef > 0.48 ? BLUE[1] : BLUE[0];
      else if (wPink * ef > 0.23 + thr * 0.15) oc = wPink * ef > 0.46 ? PINK[1] : PINK[0];
      else if (wGreen * ef > 0.25 + thr * 0.15) oc = wGreen * ef > 0.48 ? GREEN[1] : GREEN[0];
      else if (wGold > 0.78 && r2 < 0.68) oc = GOLD;
      if (u > -0.68 && u < -0.14 && v > -0.62 && v < 0.18 && Math.abs(Math.hypot(u + 0.05, v * 0.85 + 0.08) - 0.50) < 0.13) oc = WHITE;
      buf[i] = oc;
    }

    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const star = (cx, cy, r, c) => {
      put(cx, cy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(cx - k, cy, cc); put(cx + k, cy, cc); put(cx, cy - k, cc); put(cx, cy + k, cc);
      }
    };
    const sp1 = Math.sin(ph), sp2 = Math.sin(ph + 2.2), sp3 = Math.sin(ph + 4.4);
    if (sp1 > 0.3) star(19, 25, sp1 > 0.78 ? 3 : 2, BLUE[1]);
    if (sp2 > 0.3) star(58, 42, sp2 > 0.78 ? 3 : 2, PINK[1]);
    if (sp3 > 0.35) star(34, 34, sp3 > 0.8 ? 2 : 1, GREEN[1]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return opal_tear_pendant_eq_iso;
}
]);

window.pixelBatch("6861-iso",[
function(){
const blue_morning_glory_vine_iso = (() => {
  // 朝日に開く青い朝顔のつる花　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 54], L = [245, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const stem = ramp("#3b8c4b", 0.52);
  const leaf = ramp("#4bb359", 0.52);
  const leafVein = ramp("#9ce072", 0.30);
  const petal = ramp("#2c74eb", 0.54);
  const starR = [hx("#bddfff"), hx("#dceeff"), hx("#eef7ff"), hx("#f7fbff"), hx("#ffffff")];
  const throat = [hx("#9e701e"), hx("#d6a52c"), hx("#f2cb4d"), hx("#ffea88"), hx("#fff9c9")];
  const dew = [hx("#2aa2eb"), hx("#6fd0ff"), hx("#bdf0ff"), hx("#ebfbff"), hx("#ffffff")];
  const potWood = ramp("#9c6639", 0.52);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], nid = 0;
  function addBall(c, r, mat, id) {
    prims.push({ k: 2, c, e: [r, r, r], r, mat, id: id || ++nid });
  }
  function addChain(pts, r0, r1, mat, id) {
    const cid = id || ++nid;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const st = Math.max(1, Math.ceil(l / 1.1));
      for (let k = 0; k <= st; k++) {
        const t = k / st, u = (i + t) / (pts.length - 1);
        const r = r0 + (r1 - r0) * u;
        addBall([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], r, mat, cid);
      }
    }
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }

  // Raycast 3D trumpet corolla & curved 3D heart leaf directly via bounded box sampling
  function renderTrumpet(cx, cy, cz, R, depthL, M, ripple, id) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rad = R * 1.18 + 3;
    const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(size - 4, Math.ceil(bx + rad));
    const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(size - 4, Math.ceil(by + rad));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];

    // Sample trumpet surface parametrically? No, analytical ray-surface search along ray!
    // Local axis w: 0 = deep throat tip, depthL = ruffled flared mouth facing +w
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ax = X0 - cx, ay = Y0 - cy, az = -cz;
        const ox = M[0] * ax + M[3] * ay + M[6] * az;
        const oy = M[1] * ax + M[4] * ay + M[7] * az;
        const oz = M[2] * ax + M[5] * ay + M[8] * az;
        // Quick sphere reject
        const bdot = ox * dx + oy * dy + oz * dz;
        const c2 = ox * ox + oy * oy + oz * oz;
        const d2 = c2 - bdot * bdot / 3;
        if (d2 > (R + 3) * (R + 3)) continue;
        // March front-to-back around ray center
        const sMid = -bdot / 3;
        const span = R + depthL * 0.6 + 2;
        for (let s = sMid + span; s >= sMid - span; s -= 0.72) {
          const u = ox + s * dx, v = oy + s * dy, w = oz + s * dz;
          if (w < -depthL * 0.55 || w > depthL * 0.52) continue;
          const wt = (w + depthL * 0.55) / (depthL * 1.07); // 0 throat -> 1 rim
          const a = Math.atan2(v, u);
          const lobe = Math.cos(a * 5);
          const targetR = (1.6 + Math.pow(wt, 2.3) * (R - 1.6)) * (0.92 + 0.08 * lobe + 0.02 * Math.sin(a * 5 + ripple));
          const r = Math.hypot(u, v);
          if (Math.abs(r - targetR) <= 1.75 || (wt < 0.25 && r <= targetR)) {
            const dv = X0 + Y0 + 3 * s;
            const i = y * size + x;
            if (dv <= dep[i]) break;
            const rn = r / Math.max(0.5, targetR);
            const ray = Math.pow(Math.max(0, lobe * 0.5 + 0.5), 5.0);
            const inStar = wt < 0.34 || (ray > 0.38 && wt < 0.86);
            const rib = Math.abs(Math.sin(a * 2.5)) < 0.14 && wt < 0.84;
            let mat = petal;
            if (wt < 0.19) mat = throat;
            else if (inStar || rib) mat = starR;
            // Normal roughly points along flare cone
            const nx0 = u / (r || 1), ny0 = v / (r || 1), nz0 = 0.55;
            const l = Math.hypot(nx0, ny0, nz0);
            const inside = (ox + (s - 0.5) * dx) * 0 + (dx * nx0 + dy * ny0 + dz * nz0) < 0;
            const sgn = inside ? -1 : 1;
            const nx = (M[0] * nx0 + M[1] * ny0 + M[2] * nz0) * sgn / l;
            const ny = (M[3] * nx0 + M[4] * ny0 + M[5] * nz0) * sgn / l;
            const nz = (M[6] * nx0 + M[7] * ny0 + M[8] * nz0) * sgn / l;
            dep[i] = dv; oid[i] = id;
            col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL + (wt > 0.9 ? 0.22 : 0))];
            lin[i] = petal[0];
            break;
          }
        }
      }
    }
  }

  function renderHeartLeaf(cx, cy, cz, scale, M, id) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rad = 14 * scale;
    const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(size - 4, Math.ceil(bx + rad));
    const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(size - 4, Math.ceil(by + rad));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (Math.abs(dz) < 0.08) return;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ax = X0 - cx, ay = Y0 - cy, az = -cz;
        const ox = M[0] * ax + M[3] * ay + M[6] * az;
        const oy = M[1] * ax + M[4] * ay + M[7] * az;
        const oz = M[2] * ax + M[5] * ay + M[8] * az;
        const s = -oz / dz;
        const u = (ox + s * dx) / scale, v = (oy + s * dy) / scale;
        const vn = (v + 3.5) / 13.0;
        if (vn < -0.22 || vn > 1.04) continue;
        const halfW = vn < 0.15
          ? 7.8 * Math.sqrt(Math.max(0, 1 - Math.pow((vn - 0.15) / 0.42, 2)))
          : 8.6 * Math.pow(Math.max(0, 1 - (vn - 0.15) / 0.9), 0.72);
        const notch = vn < 0.08 ? Math.max(0, (0.08 - vn) * 20) : 0;
        if (Math.abs(u) <= halfW && Math.abs(u) >= notch * 0.42) {
          // Slight 3D arched leaf camber!
          const arch = Math.cos((u / Math.max(1, halfW)) * 1.1) * 1.2 - vn * 1.4;
          const dv = X0 + Y0 + 3 * (s + arch * 0.2);
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const vein = Math.abs(u) < 0.75 || (Math.abs(Math.abs(u) - (vn - 0.05) * 6.5) < 0.65 && vn > 0.15 && vn < 0.72);
          const sgn = dz > 0 ? 1 : -1;
          const lnx = -u * 0.05, lny = 0.08, lnz = sgn;
          const ll = Math.hypot(lnx, lny, lnz);
          const nx = (M[0] * lnx + M[1] * lny + M[2] * lnz) / ll;
          const ny = (M[3] * lnx + M[4] * lny + M[5] * lnz) / ll;
          const nz = (M[6] * lnx + M[7] * lny + M[8] * lnz) / ll;
          const mat = vein ? leafVein : leaf;
          dep[i] = dv; oid[i] = id;
          col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = leaf[0];
        }
      }
    }
  }

  function render(f) {
    prims = []; sparks = []; nid = 0;
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    const sway2 = Math.sin(ph - 0.8) * 1.6;

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Subtle slender wooden bamboo trellis stake behind vine for grounded iso structure
    const poleId = ++nid;
    addChain([[-10, 12, -16], [10, -10, 22]], 1.25, 0.95, potWood, poleId);

    // Coiled climbing green morning-glory vine spiraling around the bamboo stake
    const vinePts = [];
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      const a = t * Math.PI * 2.8;
      vinePts.push([
        -10 + t * 20 + Math.cos(a) * 5.2 + sway * t * 0.7,
        12 - t * 22 + Math.sin(a) * 5.2 + sway2 * t * 0.3,
        -15 + t * 38
      ]);
    }
    addChain(vinePts, 1.55, 0.95, stem, ++nid);

    // Curly vine tendril swirling playfully at top-right
    const tendPts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10, a = t * Math.PI * 2.7, rad = 4.6 * (1 - t * 0.68);
      tendPts.push([12 + sway + Math.cos(a) * rad, -10 + sway2 * 0.4 + Math.sin(a) * rad, 24 + t * 2.5]);
    }
    addChain(tendPts, 0.8, 0.55, stem, ++nid);

    // Unopened spiral blue-purple bud tucked near lower-left
    const budId = ++nid;
    const budPts = [[-13 + sway * 0.4, 10, -4], [-15 + sway * 0.5, 11, 2], [-16 + sway * 0.6, 11, 6.5]];
    addChain(budPts, 1.3, 2.7, petal, budId);
    addBall([-16.2 + sway * 0.6, 11, 7.6], 1.7, starR, budId);

    // Glistening morning dewdrops
    addBall([10 + sway * 0.4, 11, -3.5], 1.85, dew, ++nid);
    addBall([-4 + sway * 0.8, 6, 4.5], 1.5, dew, ++nid);

    // Raycast stem, pole, tendril, bud & dewdrops
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const rx0 = (X0 - p.c[0]) / p.e[0], ry0 = (Y0 - p.c[1]) / p.e[1], rz0 = -p.c[2] / p.e[2];
          const ex = 1 / p.e[0], ey = 1 / p.e[1], ez = 1 / p.e[2];
          const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const hs = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * hs;
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const nx = (rx0 + hs * ex) / p.e[0], ny = (ry0 + hs * ey) / p.e[1], nz = (rz0 + hs * ez) / p.e[2];
          const l = Math.hypot(nx, ny, nz) || 1;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))];
          lin[i] = p.mat[0];
        }
      }
    }

    // 3D arched heart-shaped morning glory leaves
    renderHeartLeaf(-11 + sway * 0.3, 12, -5.5, 1.18, mul(Rz(0.75), Rx(0.32)), ++nid);
    renderHeartLeaf(11 + sway * 0.4, 7, -3.5, 1.14, mul(Rz(-1.15), Rx(0.42)), ++nid);
    renderHeartLeaf(-10 + sway * 0.6, -4, 15, 0.96, mul(Rz(0.35), Rx(0.38)), ++nid);

    // Hero foreground & companion 3D trumpet blossoms oriented toward viewer camera (1,1,1)
    const M_HERO = mul(Rz(-0.72 + sway * 0.04), Rx(-0.92));
    const M_SIDE = mul(Rz(-1.12 + sway * 0.05), Rx(-0.85));
    renderTrumpet(8 + sway * 0.7, -4, 12 + sway2 * 0.3, 9.8, 10.5, M_SIDE, ph + 1.2, ++nid);
    renderTrumpet(-2 + sway * 0.9, 5, 10 + sway2 * 0.3, 14.5, 13.0, M_HERO, ph, ++nid);

    // Crease shading between petals, stem & leaves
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const star = (p, r) => {
      const s = scr(p[0], p[1], p[2]);
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? dew[1] : WHITE;
        put(s[0] - k, s[1], cc); put(s[0] + k, s[1], cc); put(s[0], s[1] - k, cc); put(s[0], s[1] + k, cc);
      }
    };
    const gl1 = Math.sin(ph), gl2 = Math.sin(ph + 2.8);
    if (gl1 > 0.45) star([10 + sway * 0.4, 11, -2.5], gl1 > 0.85 ? 2 : 1);
    if (gl2 > 0.45) star([-4 + sway * 0.8, 6, 5.5], gl2 > 0.85 ? 2 : 1);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blue_morning_glory_vine_iso;
},
function(){
const wooden_carpenter_mallet_iso = (() => {
  // 堅木で作られた大工の木槌道具　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 42, OY = 47, K = 0.74;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 22, 34], L = [255, 240, 210];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const headW = ramp("#a86030", 0.56);
  const headDark = ramp("#7a3e1d", 0.55);
  const endGrain = ramp("#c98648", 0.48);
  const handleW = ramp("#cf995e", 0.50);
  const wedgeW = ramp("#4a291a", 0.55);
  const sparkC = hx("#ffd870");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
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

  // Chamfered octagon cross-section for chunky hardwood carpenter's mallet head along local x!
  const hw = 7.4, hh = 8.4, ch = 2.4;
  const octYZ = [
    [-(hw - ch), -hh], [(hw - ch), -hh],
    [hw, -(hh - ch)], [hw, (hh - ch)],
    [(hw - ch), hh], [-(hw - ch), hh],
    [-hw, (hh - ch)], [-hw, -(hh - ch)]
  ];
  // Slight angled striking faces at ±18.5
  const headPlanes = polyPlanes(octYZ, 2).concat([
    [1, 0, -0.14, 17.5],
    [-1, 0, -0.14, 17.5]
  ]).flat();

  let prims = [], nid = 0;
  function hit(p, X0, Y0, M, pivot) {
    const ax = X0 - pivot[0], ay = Y0 - pivot[1], az = -pivot[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return null;
        if (hi < lo) return null;
      }
      if (bi < 0) return null;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      return [hi, P[bi] / l, P[bi + 1] / l, P[bi + 2] / l, ox + hi * dx, oy + hi * dy, oz + hi * dz];
    }
    // Tapered vertical cylinder handle (k=1)
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return null;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let hs, hnx, hny, hnz;
    if (sb >= zb) { if (zb < lo) return null; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
    else {
      if (sb < lo) return null;
      hs = sb;
      const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
      hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    return [hs, hnx, hny, hnz, ox + hs * dx, oy + hs * dy, oz + hs * dz];
  }

  function render(f) {
    // Classic crisp carpenter tap cycle
    let angDeg;
    if (f < 6) angDeg = 20 + Math.sin((f / 6) * Math.PI * 0.5) * 18;
    else if (f < 11) { const t = (f - 6) / 5; angDeg = 38 - t * t * 52; }
    else if (f < 14) { const t = (f - 11) / 3; angDeg = -14 + Math.sin(t * Math.PI) * 5; }
    else { const t = (f - 14) / 10; angDeg = -14 + (1 - Math.pow(1 - t, 2)) * 34; }
    const swing = (angDeg * Math.PI) / 180;
    const M = mul(Rz(-0.42), Ry(-swing));
    const pivot = [0, 0, -5];
    const sheenPos = -18 + (f / N) * 38;

    const primList = [
      // Chamfered hardwood mallet head centered at local z = +24
      {
        k: 0, pl: headPlanes.map((v, idx) => idx % 4 === 3 ? (idx >= 32 ? v : v + (Math.floor(idx / 4) === 0 || Math.floor(idx / 4) === 1 || Math.floor(idx / 4) === 7 ? -24 : Math.floor(idx / 4) === 3 || Math.floor(idx / 4) === 4 || Math.floor(idx / 4) === 5 ? 24 : 0)) : v),
        c: [0, 0, 24], r: 22, id: 1
      },
      // Turned pale-ash handle rising from grip (-16) cleanly through head (+33.6)
      { k: 1, q: [0, 0, -16, 33.4, 4.3, -0.02], c: [0, 0, 8.7], r: 26, id: 2 },
      // Rounded ergonomic grip pommel collar
      { k: 1, q: [0, 0, -18, -13, 3.6, 0.22], c: [0, 0, -15.5], r: 5.5, id: 3 }
    ];
    // Correctly translate head planes along local +z by 24
    const hPl = [];
    for (let i = 0; i < headPlanes.length; i += 4) {
      const a = headPlanes[i], b = headPlanes[i + 1], c = headPlanes[i + 2], d = headPlanes[i + 3];
      hPl.push(a, b, c, d + c * 24);
    }
    primList[0].pl = hPl;

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of primList) {
      const wc = [M[0] * p.c[0] + M[1] * p.c[1] + M[2] * p.c[2] + pivot[0], M[3] * p.c[0] + M[4] * p.c[1] + M[5] * p.c[2] + pivot[1], M[6] * p.c[0] + M[7] * p.c[1] + M[8] * p.c[2] + pivot[2]];
      const bx = OX + K * (wc[0] - wc[1]), by = OY + K * ((wc[0] + wc[1]) * 0.5 - wc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const res = hit(p, X0, Y0, M, pivot);
          if (!res) continue;
          const dv = X0 + Y0 + 3 * res[0];
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const nx = M[0] * res[1] + M[1] * res[2] + M[2] * res[3];
          const ny = M[3] * res[1] + M[4] * res[2] + M[5] * res[3];
          const nz = M[6] * res[1] + M[7] * res[2] + M[8] * res[3];
          const lx = res[4], ly = res[5], lz = res[6];
          let mat = headW;
          let bonus = 0;
          if (p.id === 1) {
            if (Math.abs(lx) > 14.5) {
              // Concentric growth rings on both angled striking faces
              const er = Math.hypot(ly, lz - 24);
              mat = (Math.round(er * 0.85) & 1) ? endGrain : headDark;
            } else {
              // Flowing horizontal wood grain bands + sliding swing gloss
              const grain = Math.sin((lz - 24) * 0.9 + Math.sin(lx * 0.2) * 1.3);
              mat = grain < -0.5 ? headDark : headW;
              if (Math.abs(lx - sheenPos) < 2.5 && nz > 0.2) bonus = 0.28;
            }
          } else {
            // Mortise wedge on top of exposed handle tenon!
            if (lz > 32.8 && Math.abs(ly) < 1.2) mat = wedgeW;
            else if (lz > 13.0 && lz < 16.0) mat = headDark; // neck shadow under head
            else mat = handleW;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL + bonus)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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

    // Impact sparks popping cleanly near striking face on tap!
    if (f >= 11 && f <= 15) {
      const k = f - 11;
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
      const ix = 16 - k * 2, iy = 28 + k;
      put(ix, iy, WHITE);
      for (let d = 1; d <= (k <= 2 ? 2 : 1); d++) {
        put(ix - d, iy, sparkC); put(ix + d, iy, sparkC);
        put(ix, iy - d, sparkC); put(ix, iy + d, sparkC);
      }
      put(ix - 3, iy + 5, sparkC);
      put(ix + 1, iy - 5, WHITE);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_carpenter_mallet_iso;
},
function(){
const acorn_lantern_wisp_iso = (() => {
  // どんぐり灯籠を提げる森火魔物　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 50], L = [240, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const wisp = ramp("#4ea8f5", 0.48);
  const wispGlow = [hx("#2d78d6"), hx("#57b8ff"), hx("#9ee0ff"), hx("#dff6ff"), hx("#ffffff")];
  const shell = ramp("#9c5a33", 0.56);
  const cap = ramp("#6b402f", 0.55);
  const fire = [hx("#1f74db"), hx("#47c6ff"), hx("#aaf5ff"), hx("#e8fbff"), hx("#ffffff")];
  const EYE = hx("#171f3b"), CHEEK = hx("#6ed4ff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], stamps = [], nid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat, id) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: id || ++nid });
  }
  function addCyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.max(r0, r1) + (z1 - z0) * 0.5, mat, pat, id: id || ++nid });
  }
  function addChain(pts, r0, r1, mat, id) {
    const cid = id || ++nid;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const st = Math.max(1, Math.ceil(l / 1.1));
      for (let k = 0; k <= st; k++) {
        const t = k / st, u = (i + t) / (pts.length - 1), r = r0 + (r1 - r0) * u;
        addEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, mat, null, cid);
      }
    }
  }

  function render(f) {
    prims = []; stamps = []; nid = 0;
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.6;
    const flk = Math.sin(ph * 3) * 0.8 + Math.cos(ph * 2) * 0.4;

    const wz = 14 + bob;
    // Wavy 3D spirit flame tail curling upward from head!
    const tailPts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      tailPts.push([
        -t * 4.2 + Math.sin(t * 5.0 - ph * 2) * (1.1 + t * 1.8),
        -t * 2.2 + Math.cos(t * 4.2 - ph * 2) * (0.7 + t * 1.2),
        wz + 5.5 + t * 10.5
      ]);
    }
    addChain(tailPts, 7.6, 1.3, wispGlow, 1);

    // Chubby adorable 3D blue hitodama spirit body
    addEll(0, 0, wz, 11.4, 11.2, 10.6, wisp, (x, y, z) => z < wz - 3.8 ? wispGlow : wisp, 2);
    // Cute side wispy flame tufts
    addEll(-8.5, 7.5, wz + 2.2, 3.2, 3.0, 3.6, wispGlow, null, 2);
    addEll(8.5, -7.5, wz + 2.2, 3.2, 3.0, 3.6, wispGlow, null, 2);

    // Sculpted 3D chestnut acorn lantern held snugly in front/below spirit
    const lz = -8.0 + bob * 0.9;
    // Tapered rounded acorn lower shell with glowing carved cyan core chamber & side slits!
    addCyl(1.5, 1.5, lz - 10.0, lz + 2.8, 4.8, 10.8, shell, (x, y, z) => {
      const dx = x - 1.5, dy = y - 1.5;
      // Front carved opening facing (+1, +1) viewer!
      const along = (dx - dy) / Math.SQRT2;
      const depth = (dx + dy) / Math.SQRT2;
      if (depth > 1.8 && z > lz - 7.8 && z < lz + 1.4 && Math.abs(along) < 5.8) {
        if (Math.abs(along) < 0.7) return shell; // delicate center wooden lattice bar
        return fire;
      }
      // Side glowing lantern slits
      if (depth > -1.5 && depth < 4.5 && Math.abs(along) > 6.0 && z > lz - 6.0 && z < lz + 0.6) return fire;
      return shell;
    }, 3);
    // Rounded acorn tip at bottom
    addEll(1.5, 1.5, lz - 10.0, 5.0, 5.0, 3.0, shell, null, 3);
    // Textured cross-hatched 3D acorn cap dome perched higher so carved glowing lantern shows clearly!
    addEll(1.5, 1.5, lz + 5.8, 11.8, 11.8, 4.4, cap, null, 4);
    // Curved acorn stem handle arch rising toward spirit hands
    addCyl(1.5, 1.5, lz + 9.4, lz + 12.2, 1.3, 1.0, cap, null, 5);

    // Cute tiny blue spirit hands hugging the acorn cap sides!
    addEll(-7.8, 9.8, lz + 5.2, 3.3, 3.1, 3.1, wispGlow, null, 6);
    addEll(10.8, -6.8, lz + 5.2, 3.3, 3.1, 3.1, wispGlow, null, 6);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          let hs, hnx, hny, hnz;
          if (p.k === 2) {
            const c = p.c, e = p.e;
            const rx0 = (X0 - c[0]) / e[0], ry0 = (Y0 - c[1]) / e[1], rz0 = -c[2] / e[2];
            const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
            const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
            const D = B * B - A * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / A;
            const nx = (rx0 + hs * ex) / e[0], ny = (ry0 + hs * ey) / e[1], nz = (rz0 + hs * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
            hnx = nx / l; hny = ny / l; hnz = nz / l;
          } else {
            const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
            const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            const lo = sa > q[2] ? sa : q[2];
            if (sb >= q[3]) { if (q[3] < lo) continue; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
            else {
              if (sb < lo) continue;
              hs = sb;
              const wx = ux + hs, wy = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(wx, wy, kk * r) || 1;
              hnx = wx / l; hny = wy / l; hnz = -kk * r / l;
            }
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const hx3 = X0 + hs, hy3 = Y0 + hs, hz3 = hs;
          let mat = p.mat;
          if (p.pat) mat = p.pat(hx3, hy3, hz3);
          let sh = shade((hnx * LX + hny * LY + hnz * LZ) / LL);
          // Cross-hatch shading texture on acorn cap dome
          if (p.id === 4) {
            const h1 = ((Math.round((hx3 + hy3) * 0.7 + hz3) & 3) === 0);
            const h2 = ((Math.round((hx3 - hy3) * 0.7 - hz3) & 3) === 0);
            if (h1 || h2) sh = Math.max(0, sh - 1);
          }
          // Glowing cyan core brightness override inside lantern opening
          if (mat === fire) {
            const along = ((hx3 - 1.5) - (hy3 - 1.5)) / Math.SQRT2;
            const dCore = Math.hypot(along + flk * 0.4, (hz3 - (lz - 3.2)) * 0.85);
            sh = dCore < 2.4 ? 4 : dCore < 3.8 ? 3 : dCore < 5.2 ? 2 : 1;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[sh];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.6) { c = lin[j]; break; }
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

    // Stamp cute blinking face onto spirit front (+1,+1) face
    const fc = scr(7.5, 7.5, wz - 0.5);
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const blink = (f >= 32 && f <= 34);
    for (const sgn of [-1, 1]) {
      const ex = fc[0] + sgn * 4, ey = fc[1];
      if (blink) { put(ex - 1, ey, EYE); put(ex, ey, EYE); put(ex + 1, ey, EYE); }
      else {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (Math.abs(dx) + Math.abs(dy) <= 1) put(ex + dx, ey + dy, EYE);
        put(ex, ey - 1, WHITE);
      }
      put(ex + sgn * 2, ey + 2, CHEEK); put(ex + sgn * 3, ey + 2, CHEEK);
    }
    put(fc[0] - 1, fc[1] + 3, EYE); put(fc[0], fc[1] + 4, EYE); put(fc[0] + 1, fc[1] + 3, EYE);

    // Floating cyan ember motes drifting upward around lantern spirit
    const motes = [{ x: 18, off: 0.0 }, { x: 60, off: 0.33 }, { x: 24, off: 0.67 }, { x: 56, off: 0.82 }];
    for (let i = 0; i < motes.length; i++) {
      const p = ((f / N) + motes[i].off) % 1;
      if (p > 0.1 && p < 0.9) {
        const mx = Math.round(motes[i].x + Math.sin(p * Math.PI * 2 + i) * 2.2);
        const my = Math.round(62 - p * 46);
        put(mx, my, p < 0.45 ? fire[2] : p < 0.72 ? fire[1] : fire[0]);
        if (p > 0.25 && p < 0.6) put(mx, my - 1, WHITE);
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
return acorn_lantern_wisp_iso;
},
function(){
const barista_latte_pourer_iso = (() => {
  // ラテアートを描く笑顔のバリスタ　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 55, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 22, 38], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const skin = ramp("#f0b592", 0.46);
  const hair = ramp("#4a2b20", 0.56);
  const shirt = ramp("#e8dfd2", 0.40);
  const apron = ramp("#7d4830", 0.55);
  const counterW = ramp("#b87c4b", 0.52);
  const counterTop = ramp("#e3b178", 0.36);
  const steel = ramp("#95a3ba", 0.54);
  const mug = ramp("#dde5f0", 0.44);
  const coffee = ramp("#57311d", 0.50);
  const milk = [hx("#d9e4f0"), hx("#eef4fc"), hx("#f7faff"), hx("#ffffff"), hx("#ffffff")];
  const CHEEK = hx("#f08a80"), EYE = hx("#291714");
  const MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0;
  function addBox(cx, cy, cz, a, b, c, mat, pat, id) {
    prims.push({ k: 0, c: [cx, cy, cz], hb: [a, b, c], r: Math.hypot(a, b, c), mat, pat, id: id || ++nid });
  }
  function addCyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.max(r0, r1) + (z1 - z0) * 0.5, mat, pat, id: id || ++nid });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat, id) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: id || ++nid });
  }
  function seg(a, b, r, mat, id) {
    const cid = id || ++nid, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const st = Math.max(1, Math.ceil(l / 1.4));
    for (let k = 0; k <= st; k++) {
      const t = k / st;
      addEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, mat, null, cid);
    }
  }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }

  function render(f) {
    prims = []; nid = 0;
    const t = f / N, ph = t * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;
    const pulse = 0.72 + 0.28 * Math.sin(ph);

    // 1. Cozy isometric wooden cafe counter corner (front-right slab)
    addBox(9, 10, 6.5, 11.5, 10.5, 7.5, counterW, (x, y, z) => z < 1.2 ? apron : counterW, 1);
    addBox(9, 10, 14.5, 12.6, 11.5, 1.3, counterTop, null, 2);

    // 2. Standing smiling chibi barista behind-left of counter
    const bx = -7, by = -4, bz = bob;
    // Cream shirt torso + dark brown canvas apron front
    addCyl(bx, by, bz + 2, bz + 19, 8.6, 7.8, shirt, (x, y, z) => {
      if (y > by + 2.8 && z < bz + 15.8) return apron;
      if (x > bx + 2.5 && y > by - 1.5 && z < bz + 15.8) return apron;
      return shirt;
    }, 3);
    // Apron neck straps & waist cloth detail
    addBox(bx + 2, by + 6.2, bz + 16.5, 1.2, 1.0, 2.2, apron, null, 4);
    addBox(bx + 5.8, by + 2.0, bz + 16.5, 1.0, 1.2, 2.2, apron, null, 4);
    // Tiny white cafe towel tucked at side
    addBox(bx - 7.8, by + 3.0, bz + 8.5, 1.6, 1.6, 3.8, shirt, null, 5);

    // Round smiling head + espresso hair + brown cafe cap visor pointing toward mug!
    const hz = bz + 28.5;
    addEll(bx, by, hz, 10.2, 9.8, 9.5, skin, (x, y, z) => {
      if (x < bx - 3.6 && y < by + 0.2) return hair;
      if (z > hz + 6.2) return hair;
      return skin;
    }, 6);
    // Cute brown cafe cap dome & visor perched cleanly above smiling forehead
    addEll(bx, by, hz + 8.0, 9.8, 9.6, 4.0, apron, null, 7);
    addBox(bx + 4.2, by + 3.6, hz + 6.8, 3.8, 3.4, 0.8, apron, null, 7);

    // Left arm reaching to support ceramic mug on counter
    seg([bx + 5, by + 5, bz + 16], [2, 8, bz + 18.5], 2.9, shirt, 8);
    addEll(4.5, 9.5, bz + 19.2, 2.6, 2.6, 2.4, skin, null, 9);

    // Right arm raised holding silver milk frothing pitcher above mug!
    seg([bx + 7, by - 2, bz + 18], [5, -1, bz + 26], 2.9, shirt, 10);
    seg([5, -1, bz + 26], [10, 1, bz + 28.5], 2.3, skin, 11);

    // 3. Chunky WHITE ceramic mug + saucer on oak counter top (z = 15.8)
    const mx = 11.5, my = 9.5, mz = 15.8;
    addCyl(mx, my, mz, mz + 1.2, 7.2, 7.8, mug, null, 12);
    addCyl(mx, my, mz + 1.0, mz + 9.2, 5.2, 5.6, mug, (x, y, z) => {
      if (z > mz + 8.6 && Math.hypot(x - mx, y - my) < 4.5) {
        // Blooming white latte-art heart inside dark espresso!
        const dx = (x - mx) / pulse, dy = (y - my) / pulse;
        if (Math.hypot(dx - 0.9, dy - 0.6) < 1.35 || Math.hypot(dx + 0.9, dy - 0.6) < 1.35 || (Math.abs(dx) < 1.6 && dy < 0.6 && dy > -1.8 + Math.abs(dx) * 0.9)) return milk;
        return coffee;
      }
      return mug;
    }, 13);
    // Mug loop handle
    addEll(mx + 6.2, my - 2.0, mz + 5.2, 2.1, 1.4, 3.0, mug, null, 14);

    // 4. Shiny SILVER milk pitcher tilted above mug + pouring white stream!
    const ptx = 12.2, pty = 4.0, ptz = 31.0 + bob * 0.6;
    addCyl(ptx, pty, ptz - 4.0, ptz + 4.5, 4.4, 3.8, steel, null, 15);
    addEll(ptx - 0.6, pty + 4.0, ptz - 2.2, 2.0, 2.2, 1.6, steel, null, 15); // pouring spout lip
    addEll(ptx + 2.8, pty - 3.6, ptz + 0.4, 2.2, 1.6, 3.2, steel, null, 15); // loop handle
    // Continuous glossy milk stream pouring right into mug coffee!
    const stId = ++nid;
    seg([ptx - 0.5, pty + 5.2, ptz - 2.6], [mx, my, mz + 9.0], 1.15, milk, stId);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bcx = p.c[0], bcy = p.c[1], bcz = p.c[2];
      const bx0 = OX + K * (bcx - bcy), by0 = OY + K * ((bcx + bcy) * 0.5 - bcz);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx0 - rx)), xb = Math.min(size - 3, Math.ceil(bx0 + rx));
      const ya = Math.max(2, Math.floor(by0 - ry)), yb = Math.min(size - 3, Math.ceil(by0 + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          let hs, hnx, hny, hnz;
          if (p.k === 0) {
            const c = p.c, hb = p.hb;
            const oA = [X0 - c[0], Y0 - c[1], -c[2]];
            let lo = -1e9, hi = 1e9, bi = -1, bs = 0;
            for (let k = 0; k < 3; k++) {
              let t1 = -hb[k] - oA[k], t2 = hb[k] - oA[k], sg = 1;
              if (t1 > t2) { const w = t1; t1 = t2; t2 = w; sg = -1; }
              if (t1 > lo) lo = t1;
              if (t2 < hi) { hi = t2; bi = k; bs = sg; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = bi === 0 ? bs : 0; hny = bi === 1 ? bs : 0; hnz = bi === 2 ? bs : 0;
          } else if (p.k === 1) {
            const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
            const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            const lo = sa > q[2] ? sa : q[2];
            if (sb >= q[3]) { if (q[3] < lo) continue; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
            else {
              if (sb < lo) continue;
              hs = sb;
              const wx = ux + hs, wy = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(wx, wy, kk * r) || 1;
              hnx = wx / l; hny = wy / l; hnz = -kk * r / l;
            }
          } else {
            const c = p.c, e = p.e;
            const rx0 = (X0 - c[0]) / e[0], ry0 = (Y0 - c[1]) / e[1], rz0 = -c[2] / e[2];
            const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
            const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
            const D = B * B - A * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / A;
            const nx = (rx0 + hs * ex) / e[0], ny = (ry0 + hs * ey) / e[1], nz = (rz0 + hs * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
            hnx = nx / l; hny = ny / l; hnz = nz / l;
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let mat = p.mat;
          if (p.pat) mat = p.pat(X0 + hs, Y0 + hs, hs);
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Happy smiling barista face stamped clearly onto warm peach face below cap visor!
    const fc = scr(bx + 6.8, by + 6.8, hz - 3.2);
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    // Crescent happy eyes
    put(fc[0] - 4, fc[1], EYE); put(fc[0] - 3, fc[1] - 1, EYE); put(fc[0] - 2, fc[1], EYE);
    put(fc[0] + 2, fc[1], EYE); put(fc[0] + 3, fc[1] - 1, EYE); put(fc[0] + 4, fc[1], EYE);
    // Rosy cheeks & big smile
    put(fc[0] - 5, fc[1] + 2, CHEEK); put(fc[0] + 5, fc[1] + 2, CHEEK);
    put(fc[0] - 1, fc[1] + 3, EYE); put(fc[0], fc[1] + 4, EYE); put(fc[0] + 1, fc[1] + 3, EYE);

    // Aromatic curling white steam wisps drifting above hot latte mug
    const sp = scr(mx + 1, my - 2, mz + 10.5);
    const mist = [];
    for (let k = 0; k < 15; k++) {
      if ((k - Math.floor(f / 2) + 36) % 10 >= 6) continue;
      const sx = Math.round(sp[0] + Math.sin(k * 0.5 - ph) * 2.0);
      mist.push([sx, sp[1] - k]);
      if (k < 10) mist.push([sx + 1, sp[1] - k]);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return barista_latte_pourer_iso;
},
function(){
const chat_bubble_typing_ui_iso = (() => {
  // 三点が弾む入力中チャット吹き出し　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [26, 32, 74], L = [232, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const sky = ramp("#4ab2f5", 0.56);
  const dotR = [hx("#9ec8ed"), hx("#c8e5fc"), hx("#e8f7ff"), hx("#f7fcff"), hx("#ffffff")];
  const shadowC = hx("#226cb5");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Rotate rounded pill speech bubble to classic crisp 3/4 isometric presentation
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const M = mul(Rz(-0.48), Rx(0.16));
  const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];

  // Signed distance function for chunky 3D rounded pill speech bubble + curved bottom-left tail
  function bubbleSDF(u, v, w) {
    // Rounded pill body centered at (0, 0, 3), half-width u=24, half-height w=15.5, corner r=11, half-depth v=5.2
    const bw = 13.0, bh = 4.6, cr = 10.6;
    const qu = Math.max(Math.abs(u) - bw, 0);
    const qw = Math.max(Math.abs(w - 3.0) - bh, 0);
    const d2d = Math.hypot(qu, qw) - cr;
    // Beveled extruded depth slab (rounded bevel edges!)
    const dv = Math.abs(v) - 4.4;
    const dPill = Math.hypot(Math.max(d2d, 0), Math.max(dv, 0)) + Math.min(Math.max(d2d, dv), 0) - 1.2;

    // Curved 3D extruded speech tail sweeping from lower-left (-11, -10) down to (-18, -22)
    let dTail = 1e9;
    if (w < -6.5 && w > -23.5 && u < -2.0 && u > -21.0) {
      const t = (-6.5 - w) / 15.5;
      const cx = -9.5 - t * 8.2 + t * t * 1.4;
      const hw = 6.2 * (1 - t * 0.85);
      const du = Math.abs(u - cx) - hw;
      const dv2 = Math.abs(v) - 3.4 * (1 - t * 0.25);
      dTail = Math.hypot(Math.max(du, 0), Math.max(dv2, 0)) + Math.min(Math.max(du, dv2), 0) - 0.9;
    }
    return Math.min(dPill, dTail);
  }

  function render(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const breathe = Math.sin(ph) * 0.9;
    const glU = -14 + ((t * 1.4) % 1) * 30;

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Chunky 3D beveled pill speech bubble raycast via sphere-tracing (fast ~0.4ms!)
    for (let y = 10; y <= 70; y++) {
      for (let x = 8; x <= 72; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY - breathe;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
        const sStart = (10.5 - oy) / (dy || 1);
        const sEnd = (-9.0 - oy) / (dy || 1);
        const stepDir = sEnd > sStart ? 1 : -1;
        let s = sStart;
        const sLimit = Math.abs(sEnd - sStart) + 4;
        let distTr = 0, hitOk = false;
        // Ray starts near front v=+10.5 and marches toward back v=-9
        for (let iter = 0; iter < 18 && distTr < sLimit; iter++) {
          const u = ox + s * dx, v = oy + s * dy, w = oz + s * dz;
          const d = bubbleSDF(u, v, w);
          if (d < 0.25) { hitOk = true; break; }
          const step = Math.max(0.55, d * 0.9);
          s += stepDir * step * (1 / 1.732);
          distTr += step;
        }
        if (!hitOk) continue;
        const u = ox + s * dx, v = oy + s * dy, w = oz + s * dz;
        // Estimate gradient normal
        const e = 0.35;
        const gu = bubbleSDF(u + e, v, w) - bubbleSDF(u - e, v, w);
        const gv = bubbleSDF(u, v + e, w) - bubbleSDF(u, v - e, w);
        const gw = bubbleSDF(u, v, w + e) - bubbleSDF(u, v, w - e);
        const gl = Math.hypot(gu, gv, gw) || 1;
        const nx = (M[0] * gu + M[1] * gv + M[2] * gw) / gl;
        const ny = (M[3] * gu + M[4] * gv + M[5] * gw) / gl;
        const nz = (M[6] * gu + M[7] * gv + M[8] * gw) / gl;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        // Glossy top-left sheen strip + sweeping glint
        if (v > 4.2 && w > 9.0 && w < 13.8 && u > -18 && u < 4) sh = Math.min(4, sh + 1);
        if (v > 4.4 && w > 12.2 && Math.abs(u - glU) < 2.4) sh = 4;

        // Grounded shadow ovals beneath the 3 bouncing white typing dots
        let c = sky[sh];
        if (v > 4.3) {
          for (let k = 0; k < 3; k++) {
            const local = ((f - k * 11 + 36) % 36) / 14;
            const jump = (local >= 0 && local <= 1) ? Math.sin(local * Math.PI) * 6.8 : 0;
            const dU = -12.0 + k * 12.0;
            const rSh = Math.max(1.8, 3.8 - jump * 0.25);
            if (Math.hypot((u - dU) / rSh, (w - (-3.5)) / 1.6) < 1.0) c = shadowC;
          }
        }
        const i = y * size + x;
        dep[i] = X0 + Y0 + 3 * s; oid[i] = 1;
        col[i] = c; lin[i] = sky[0];
      }
    }

    // 2. Three lively bouncing white 3D spherical typing dots protruding off the bubble face!
    for (let k = 0; k < 3; k++) {
      const local = ((f - k * 11 + 36) % 36) / 14;
      let jump = 0, sq = 0;
      if (local >= 0 && local <= 1) {
        jump = Math.sin(local * Math.PI) * 7.2;
        if (local < 0.14 || local > 0.86) sq = 0.65;
        else sq = -0.45 * Math.sin(local * Math.PI);
      }
      const cu = -12.0 + k * 12.0, cv = 7.4, cw = 1.6 + jump;
      const ru = 4.3 + sq, rv = 3.9, rw = 4.3 - sq;
      // Rotate center into world
      const wc = [M[0] * cu + M[1] * cv + M[2] * cw, M[3] * cu + M[4] * cv + M[5] * cw, M[6] * cu + M[7] * cv + M[8] * cw];
      const bx = OX + (wc[0] - wc[1]), by = OY + breathe + (wc[0] + wc[1]) * 0.5 - wc[2];
      const rad = Math.max(ru, rv, rw) * 1.45 + 1;
      const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(size - 4, Math.ceil(bx + rad));
      const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(size - 4, Math.ceil(by + rad));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY - breathe;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
          const rx0 = (ox - cu) / ru, ry0 = (oy - cv) / rv, rz0 = (oz - cw) / rw;
          const ex = dx / ru, ey = dy / rv, ez = dz / rw;
          const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const hs = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * hs;
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const lnx = (rx0 + hs * ex) / ru, lny = (ry0 + hs * ey) / rv, lnz = (rz0 + hs * ez) / rw;
          const l = Math.hypot(lnx, lny, lnz) || 1;
          const nx = (M[0] * lnx + M[1] * lny + M[2] * lnz) / l;
          const ny = (M[3] * lnx + M[4] * lny + M[5] * lnz) / l;
          const nz = (M[6] * lnx + M[7] * lny + M[8] * lnz) / l;
          dep[i] = dv; oid[i] = 2 + k;
          col[i] = dotR[shade((nx * LX + ny * LY + nz * LZ) / LL + 0.15)];
          lin[i] = sky[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chat_bubble_typing_ui_iso;
},
function(){
const chinchilla_dust_roll_iso = (() => {
  // もふもふ灰色の丸いチンチラ　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 34, 58], L = [248, 246, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const fur = ramp("#a5a2b8", 0.52);
  const belly = ramp("#e8e5eb", 0.34);
  const pink = ramp("#e395a8", 0.44);
  const EYE = hx("#181524"), SPARK = hx("#ffd97d");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat, id) {
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: id || ++nid });
  }
  function addChain(pts, rFn, mat, id) {
    const cid = id || ++nid;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const st = Math.max(1, Math.ceil(l / 1.4));
      for (let k = 0; k <= st; k++) {
        const t = k / st, u = (i + t) / (pts.length - 1), r = rFn(u);
        addEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, mat, null, cid);
      }
    }
  }

  function render(f) {
    prims = []; nid = 0;
    const ph = (f / N) * Math.PI * 2;
    const wiggle = Math.sin(ph * 4) * 0.8 + Math.sin(ph) * 0.6;
    const bounce = Math.abs(Math.sin(ph * 2)) * 1.3;
    const tailSwish = Math.sin(ph * 2) * 2.4;
    const earTwitch = Math.sin(ph * 2 + 0.6) * 1.0;
    const pawBob = Math.sin(ph * 4) * 0.9;

    const cx = -2.0 + wiggle * 0.6, cy = -wiggle * 0.6, cz = bounce;

    // 1. Big curled fluffy plumed tail rising behind right side (+x, -y)
    const tPts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      tPts.push([
        cx + 10 + t * 11.5 + Math.sin(t * 2.2) * 1.8 + tailSwish * t * 0.7,
        cy - 8 - t * 8.0 - tailSwish * t * 0.7,
        cz + 4.5 + t * 23.0 + Math.sin(t * 1.8) * 3.0
      ]);
    }
    addChain(tPts, u => 4.2 + Math.sin(u * Math.PI) * 3.4 - (u > 0.72 ? 1.5 * (u - 0.72) / 0.28 : 0), fur, 1);

    // 2. Little pink hind feet resting at bottom front
    addEll(cx - 2.0, cy + 12.2, 2.2, 4.4, 3.0, 2.4, pink, null, 2);
    addEll(cx + 11.0, cy - 0.6, 2.2, 3.0, 4.4, 2.4, pink, null, 2);

    // 3. Chubby plump pear-shaped silky gray body + creamy belly oval facing (+1,+1)
    addEll(cx, cy, cz + 12.8, 13.6, 13.6, 12.6, fur, (x, y, z) => {
      const dx = x - cx, dy = y - cy;
      if (dx + dy > 8.6 && z < cz + 19.2 && z > cz + 3.2 && Math.abs(dx - dy) < 9.5) return belly;
      return fur;
    }, 3);

    // 4. Fluffy round head + forehead tuft
    const hz = cz + 25.8;
    addEll(cx + 1.0, cy + 1.0, hz, 12.8, 12.6, 11.2, fur, (x, y, z) => {
      const dx = x - (cx + 1.0), dy = y - (cy + 1.0);
      // Soft pale muzzle cheeks on front (+1,+1)
      if (dx + dy > 11.0 && z < hz - 0.5 && z > hz - 6.8 && Math.abs(dx - dy) < 10.5) return belly;
      return fur;
    }, 4);
    addEll(cx + 0.5, cy + 0.5, hz + 10.6, 3.4, 3.0, 2.2, fur, null, 4);

    // 5. Big velvety round ears behind head with soft pink inner hollows!
    for (const sgn of [-1, 1]) {
      const ex = cx + (sgn === -1 ? -8.5 : 8.5);
      const ey = cy + (sgn === -1 ? 8.5 : -8.5);
      const ez = hz + 11.2 + (sgn === -1 ? earTwitch : -earTwitch * 0.6);
      addEll(ex, ey, ez, 6.2, 6.2, 8.6, fur, (x, y, z) => {
        const dx = x - ex, dy = y - ey;
        // Front (+1,+1) concave pink inner ear pad
        if (dx + dy > 1.8 && Math.hypot((dx - dy) * 0.72, z - (ez - 0.4)) < 5.0) return pink;
        return fur;
      }, 5 + (sgn === 1 ? 1 : 0));
    }

    // 6. Tiny fluffy arms & pink hands pressed together happily in front!
    const az = cz + 14.2 + pawBob;
    addEll(cx + 6.5, cy + 11.5, az + 0.8, 3.8, 3.2, 2.6, fur, null, 7);
    addEll(cx + 11.5, cy + 6.5, az + 0.8, 3.2, 3.8, 2.6, fur, null, 7);
    addEll(cx + 9.4, cy + 11.8, az, 2.1, 2.1, 2.0, pink, null, 8);
    addEll(cx + 11.8, cy + 9.4, az, 2.1, 2.1, 2.0, pink, null, 8);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const c = p.c, e = p.e;
          const rx0 = (X0 - c[0]) / e[0], ry0 = (Y0 - c[1]) / e[1], rz0 = -c[2] / e[2];
          const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
          const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const hs = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * hs;
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const nx = (rx0 + hs * ex) / e[0], ny = (ry0 + hs * ey) / e[1], nz = (rz0 + hs * ez) / e[2];
          const l = Math.hypot(nx, ny, nz) || 1;
          const hx3 = X0 + hs, hy3 = Y0 + hs, hz3 = hs;
          let mat = p.mat;
          if (p.pat) mat = p.pat(hx3, hy3, hz3);
          let sh = shade((nx * LX + ny * LY + nz * LZ) / (l * LL));
          // Subtle silky fur streak on tail
          if (p.id === 1 && (((Math.round((hx3 + hy3) * 0.4 + hz3 * 0.5)) & 1) === 0)) sh = Math.min(4, sh + 1);
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[sh];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.5) { c = lin[j]; break; }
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

    // Stamp big glossy chinchilla eyes, button pink nose, rosy blush, w-mouth & fluttering whiskers!
    const fc = scr(cx + 9.2, cy + 9.2, hz - 0.5);
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    for (const sgn of [-1, 1]) {
      const ex = fc[0] + sgn * 6, ey = fc[1] - 1;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5.2) put(ex + dx, ey + dy, EYE);
      put(ex - 1, ey - 1, WHITE); put(ex, ey - 1, WHITE); put(ex + 1, ey + 1, belly[2]);
      put(ex + sgn * 3, ey + 3, pink[3]); put(ex + sgn * 2, ey + 3, pink[3]);
    }
    // Pink button nose & w-mouth
    put(fc[0], fc[1] + 2, pink[3]); put(fc[0] - 1, fc[1] + 2, pink[2]); put(fc[0] + 1, fc[1] + 2, pink[2]);
    put(fc[0], fc[1] + 3, pink[1]);
    put(fc[0] - 1, fc[1] + 4, fur[0]); put(fc[0] + 1, fc[1] + 4, fur[0]);
    // Whiskers
    const wk = Math.round(Math.sin(ph * 4) * 0.6);
    for (let k = 0; k < 4; k++) {
      put(fc[0] - 11 - k, fc[1] + 1 + (k > 1 ? 1 : 0) + wk, fur[0]);
      put(fc[0] - 11 - k, fc[1] + 3 + (k > 1 ? 1 : 0) - wk, fur[0]);
      put(fc[0] + 11 + k, fc[1] + 1 + (k > 1 ? 1 : 0) + wk, fur[0]);
      put(fc[0] + 11 + k, fc[1] + 3 + (k > 1 ? 1 : 0) - wk, fur[0]);
    }
    // Joyful wiggle motion ticks
    if ((f % 6) < 3) {
      put(18, 22, SPARK); put(17, 23, WHITE);
      put(58, 16, SPARK); put(59, 17, WHITE);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chinchilla_dust_roll_iso;
},
function(){
const glazed_mitarashi_bowl_iso = (() => {
  // とろり餡かけの焼きみたらし団子　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 50, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 42], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const bowl = ramp("#384b7a", 0.58);
  const rim = ramp("#9ab2de", 0.36);
  const dango = ramp("#f0dcb8", 0.42);
  const charM = ramp("#663218", 0.54);
  const glaze = [hx("#591f07"), hx("#993a0c"), hx("#d66a14"), hx("#ffad38"), hx("#fff0b5")];
  const stick = ramp("#cfa263", 0.48);
  const MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function addTube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, id) {
    prims.push({ k: 3, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.max(r0, r1) + (z1 - z0) * 0.5, mat, pat, id: id || ++nid });
  }
  function addCyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.max(r0, r1) + (z1 - z0) * 0.5, mat, pat, id: id || ++nid });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat, id) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: id || ++nid });
  }
  function seg(a, b, r, mat, id) {
    const cid = id || ++nid, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const st = Math.max(1, Math.ceil(l / 1.2));
    for (let k = 0; k <= st; k++) {
      const t = k / st;
      addEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, mat, null, cid);
    }
  }
  function addDango(cx, cy, cz, r, ph, bias, id) {
    addEll(cx, cy, cz, r, r, r * 0.94, dango, (x, y, z) => {
      const lx = x - cx, ly = y - cy, lz = z - cz;
      // Drip line wavy amber glaze coating top half of dango ball
      const drip = Math.sin((lx - ly) * 0.55 + bias * 4.0) * 1.1;
      if (lz > -0.6 + drip) {
        // Animated wet specular glint band sliding across glossy glaze!
        const sh = Math.sin(ph) * 2.2;
        if (Math.hypot((lx - ly) * 0.55 + 2.2 - sh, lz - r * 0.55) < 1.55) return [WHITE, WHITE, WHITE, WHITE, WHITE];
        return glaze;
      }
      // Subtle savory grill char kiss-marks near shoulder
      if (Math.hypot(lx - bias * r * 0.5, ly + bias * r * 0.3, lz + 1.2) < r * 0.42) return charM;
      return dango;
    }, id || ++nid);
  }

  function render(f) {
    prims = []; nid = 0;
    const t = f / N, ph = t * Math.PI * 2;

    // 1. Indigo stoneware ceramic bowl foot ring + hollowed vessel filled with amber mitarashi glaze!
    addCyl(0, 0, -6.5, -2.5, 11.2, 13.5, bowl, null, 1);
    addTube(0, 0, -2.8, 12.2, 13.5, 22.8, 2.3, 8.6, bowl, (x, y, z, hin, nz) => {
      if (nz > 0.65) {
        if (hin) return glaze; // pooled rich amber sauce inside bowl!
        return rim; // crisp light stoneware rim lip!
      }
      if (hin) return bowl;
      // Wheel-thrown subtle ridges & speckled stoneware dots
      if (Math.abs(z - 1.5) < 0.7 || Math.abs(z - 6.5) < 0.7) return rim;
      return bowl;
    }, 2);

    // 2. Plump grilled dango nestled inside sauce pool
    addDango(-7.5, 5.0, 10.6, 6.6, ph, -0.45, 3);
    addDango(7.0, -4.5, 10.6, 6.5, ph + 1.1, 0.42, 4);
    addDango(1.5, 5.8, 11.4, 6.9, ph + 2.2, 0.15, 5);

    // 3. Diagonal bamboo skewer resting across bowl rim with 3 hero glossy glazed dango!
    seg([-19.5, 16.5, 15.0], [18.5, -14.5, 28.5], 1.15, stick, 6);
    addDango(-7.0, 6.5, 19.8, 6.7, ph, 0.25, 7);
    addDango(2.2, -1.0, 22.8, 6.6, ph + 0.6, -0.32, 8);
    addDango(11.0, -8.2, 25.8, 6.3, ph + 1.2, 0.18, 9);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          let hs, hnx, hny, hnz, hin = false;
          if (p.k === 1 || p.k === 3) {
            const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
            const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            const lo = sa > q[2] ? sa : q[2];
            if (sb >= q[3]) {
              if (q[3] < lo) continue;
              hs = q[3]; hnx = 0; hny = 0; hnz = 1;
              if (p.k === 3) {
                const wx = ux + hs, wy = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
                if (wx * wx + wy * wy < ri * ri) {
                  hin = true;
                  const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
                  const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
                  if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
                  else { hs = wall; const wx2 = ux + hs, wy2 = uy + hs, l = Math.hypot(wx2, wy2) || 1; hnx = -wx2 / l; hny = -wy2 / l; hnz = 0.2; }
                }
              }
            } else {
              if (sb < lo) continue;
              hs = sb;
              const wx = ux + hs, wy = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(wx, wy, kk * r) || 1;
              hnx = wx / l; hny = wy / l; hnz = -kk * r / l;
            }
          } else {
            const c = p.c, e = p.e;
            const rx0 = (X0 - c[0]) / e[0], ry0 = (Y0 - c[1]) / e[1], rz0 = -c[2] / e[2];
            const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
            const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
            const D = B * B - A * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / A;
            const nx = (rx0 + hs * ex) / e[0], ny = (ry0 + hs * ey) / e[1], nz = (rz0 + hs * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
            hnx = nx / l; hny = ny / l; hnz = nz / l;
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const hx3 = X0 + hs, hy3 = Y0 + hs, hz3 = hs;
          let mat = p.mat;
          if (p.pat) mat = p.pat(hx3, hy3, hz3, hin, hnz);
          let sh = shade((hnx * LX + hny * LY + hnz * LZ) / LL);
          // Rippling sheen on pooled sauce inside bowl
          if (p.id === 2 && hin && hnz > 0.65) {
            const wv = Math.sin(hx3 * 0.35 + ph) + Math.cos(hy3 * 0.35 - ph);
            sh = wv > 0.9 ? 4 : wv > 0.15 ? 3 : wv > -0.6 ? 2 : 1;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = mat[sh];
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Soft curling white steam wisps rising lazily above hot skewered dango!
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const mist = [];
    const stems = [scr(-7, 6.5, 28), scr(2.5, -1, 31), scr(11, -8, 33)];
    for (let si = 0; si < stems.length; si++) {
      const sp = stems[si];
      for (let k = 0; k < 12; k++) {
        if ((k - Math.floor(f / 2) + si * 4 + 36) % 10 >= 6) continue;
        const x = Math.round(sp[0] + Math.sin(k * 0.55 - ph + si) * 1.8);
        const y = sp[1] - k;
        if (y >= 4) { mist.push([x, y]); if (k < 8) mist.push([x + 1, y]); }
      }
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glazed_mitarashi_bowl_iso;
},
function(){
const peace_sign_v_hand_iso = (() => {
  // 元気いっぱいのピースサイン手元　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 22, 42], L = [255, 245, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const skin = ramp("#f0b592", 0.48);
  const nail = ramp("#f7c2bb", 0.28);
  const cuff = ramp("#2e85b0", 0.52);
  const cuffStripe = ramp("#94ddf5", 0.30);
  const STAR_Y = [hx("#f0a828"), hx("#ffe575")];
  const STAR_P = [hx("#e05a9a"), hx("#ffa6cf")];
  const STAR_C = [hx("#2da3e0"), hx("#8ce4ff")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], nid = 0;
  function addEll(c, e, mat, id) { prims.push({ c, e, r: Math.max(e[0], e[1], e[2]), mat, id: id || ++nid }); }
  function addCap(a, b, r0, r1, mat, id, addNail) {
    const cid = id || ++nid;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const st = Math.max(1, Math.ceil(l / 1.8));
    for (let k = 0; k <= st; k++) {
      const t = k / st, r = r0 + (r1 - r0) * t;
      const m = (addNail && t > 0.86) ? nail : mat;
      addEll([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], [r, r, r], m, cid);
    }
  }

  function render(f) {
    prims = []; nid = 0;
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.14;
    const bounce = Math.abs(Math.sin(ph)) * 1.4;
    // Rotate hand upright at 3/4 isometric angle facing viewer (+v -> (1,1,1))
    const M = mul(Rz(-0.54), Ry(tilt));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];

    // 1. Sporty light-blue striped cylindrical wrist cuff grounding hand!
    const cuffId = 1;
    prims.push({ k: 1, c: [0, 0, -2.5], q: [0, 0, -7.5, 2.5, 8.8, 0], M, r: 10.5, id: cuffId, mat: cuff });
    // Wrist entering cuff
    addCap([0, 0, 2.0], [0, 0, 12.0], 7.4, 7.6, skin, 2);

    // 2. Plump friendly palm cushion (u = left-right, v = front-back depth, w = bottom-top)
    addEll([0, 0.2, 16.5], [10.6, 6.2, 9.6], skin, 3);

    // 3. Tall raised index & middle fingers spreading in a crisp 3D V-sign!
    addCap([-4.8, 0.0, 23.0], [-12.2, 1.5, 42.2], 4.2, 3.6, skin, 4, true);
    addCap([3.6, -0.5, 23.5], [9.4, 0.8, 43.2], 4.2, 3.6, skin, 5, true);

    // 4. Ring & pinky fingers curled cleanly forward onto right side of palm
    addCap([7.6, 2.6, 21.0], [5.4, 6.2, 13.5], 3.5, 3.2, skin, 6);
    addCap([11.0, 1.8, 18.2], [9.4, 5.4, 11.4], 3.1, 2.9, skin, 7);

    // 5. Thumb tucked diagonally across palm & curled ring finger!
    addCap([-9.4, 3.2, 13.2], [2.4, 7.4, 18.2], 4.0, 3.5, skin, 8);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const c = p.c;
      const wc = [M[0] * c[0] + M[1] * c[1] + M[2] * c[2], M[3] * c[0] + M[4] * c[1] + M[5] * c[2], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + bounce];
      const bx = OX + (wc[0] - wc[1]), by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY - bounce;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
          let hs, lnx, lny, lnz;
          if (p.k === 1) {
            const q = p.q, r = q[4];
            const A = dx * dx + dy * dy, B = ox * dx + oy * dy, C = ox * ox + oy * oy - r * r;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
            if (za > zb) { const w = za; za = zb; zb = w; }
            const lo = sa > za ? sa : za;
            if (sb >= zb) { if (zb < lo) continue; hs = zb; lnx = 0; lny = 0; lnz = dz > 0 ? 1 : -1; }
            else { if (sb < lo) continue; hs = sb; const ux = ox + hs * dx, uy = oy + hs * dy, l = Math.hypot(ux, uy) || 1; lnx = ux / l; lny = uy / l; lnz = 0; }
          } else {
            const e = p.e;
            const rx0 = (ox - c[0]) / e[0], ry0 = (oy - c[1]) / e[1], rz0 = (oz - c[2]) / e[2];
            const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
            const A = ex * ex + ey * ey + ez * ez, B = rx0 * ex + ry0 * ey + rz0 * ez, C = rx0 * rx0 + ry0 * ry0 + rz0 * rz0 - 1;
            const D = B * B - A * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / A;
            const gx = (rx0 + hs * ex) / e[0], gy = (ry0 + hs * ey) / e[1], gz = (rz0 + hs * ez) / e[2], l = Math.hypot(gx, gy, gz) || 1;
            lnx = gx / l; lny = gy / l; lnz = gz / l;
          }
          const dv = X0 + Y0 + 3 * hs;
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const nx = M[0] * lnx + M[1] * lny + M[2] * lnz;
          const ny = M[3] * lnx + M[4] * lny + M[5] * lnz;
          const nz = M[6] * lnx + M[7] * lny + M[8] * lnz;
          let mat = p.mat;
          if (p.id === 1) {
            const wz = oz + hs * dz;
            if (wz > -3.6 && wz < -1.0) mat = cuffStripe;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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

    // Popping cheerful star sparkles around V hand!
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const bursts = [
      { x: 14, y: 20, off: 0, pal: STAR_Y },
      { x: 64, y: 18, off: 8, pal: STAR_P },
      { x: 37, y: 13, off: 16, pal: STAR_C },
      { x: 65, y: 38, off: 4, pal: STAR_Y },
      { x: 13, y: 38, off: 12, pal: STAR_C }
    ];
    for (const sp of bursts) {
      const age = (f - sp.off + 24) % 24;
      if (age < 10) {
        const y0 = Math.round(sp.y - age * 0.5), r = age < 3 ? 1 : age < 6 ? 2 : 1;
        put(sp.x, y0, WHITE);
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? sp.pal[0] : sp.pal[1];
          put(sp.x - k, y0, cc); put(sp.x + k, y0, cc);
          put(sp.x, y0 - k, cc); put(sp.x, y0 + k, cc);
        }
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
return peace_sign_v_hand_iso;
},
function(){
const glass_eye_wash_cup_iso = (() => {
  // 澄んだ水色のガラス洗眼カップ　12fps・36コマ（2:1アイソメ立体）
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
  // Precomputed per-pixel tags for ultra-fast animation (~0.15ms/frame!)
  const pKind = new Uint8Array(len); // 1=inside cavity (water/back-wall), 2=front translucent refraction band
  const pU = new Float32Array(len), pZ = new Float32Array(len), pR = new Float32Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const COB = [hx("#0d2a70"), hx("#194cb5"), hx("#3685eb"), hx("#7ac5ff"), hx("#dff5ff")];
  const WAT = [hx("#288fd1"), hx("#4fc0f2"), hx("#8ee3ff"), hx("#ccf5ff"), hx("#f7fdff")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.44 ? 3 : l > 0.08 ? 2 : l > -0.40 ? 1 : 0; }

  function outerRadius(z) {
    if (z < -16.5) return 15.8 - (-16.5 - z) * 1.4;
    if (z < -10.0) { const t = (z + 16.5) / 6.5; return 15.8 - Math.pow(t, 0.72) * 10.6; }
    if (z < 2.0) {
      const ring = Math.exp(-Math.pow((z + 4.0) / 1.5, 2)) * 2.1;
      return 4.5 + Math.pow(Math.abs((z + 4.0) / 6.0), 1.6) * 1.6 + ring;
    }
    const t = Math.min(1, (z - 2.0) / 22.0);
    return 6.2 + Math.pow(Math.sin(t * Math.PI * 0.58), 0.85) * 14.2;
  }

  function rimHeight(x, y) {
    const a = Math.atan2(y, x) + 0.785;
    return 20.6 + Math.cos(a * 2) * 6.0;
  }

  // Pre-render static lathe-revolved translucent cobalt glass cup once during init!
  col.fill(0); dep.fill(-1e9); oid.fill(0); baseBuf.fill(0);
  const backWallCol = new Uint32Array(len);
  const frontGlassCol = new Uint32Array(len);

  for (let y = 6; y <= 74; y++) {
    for (let x = 14; x <= 66; x++) {
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const sCenter = -(X0 + Y0) * 0.5;
      const dx0 = X0 + sCenter, dy0 = Y0 + sCenter;
      if (dx0 * dx0 + dy0 * dy0 > 24 * 24) continue;

      let hitWall = false, inCav = false, cavU = 0, cavZ = 0, cavR = 0, hs = -1e9, hx3 = 0, hy3 = 0, hz3 = 0;
      for (let z = 27.5; z >= -19.5; z -= 0.45) {
        const rx = X0 + z, ry = Y0 + z;
        const r = Math.hypot(rx, ry);
        const ro = outerRadius(z);
        if (r > ro + 0.5) continue;
        if (z > rimHeight(rx, ry)) continue;
        const ri = z > 6.5 ? ro - 2.2 : -1;
        if (ri > 0 && r < ri) {
          if (!inCav && z <= 21.5) {
            inCav = true; cavU = (rx - ry) / Math.SQRT2; cavZ = z; cavR = r;
          }
          continue; // keep marching to find inner back cobalt wall!
        }
        hitWall = true; hs = z; hx3 = rx; hy3 = ry; hz3 = z;
        break;
      }
      if (!hitWall && !inCav) continue;
      const i = y * size + x;
      const r = Math.hypot(hx3, hy3) || 1;
      const ro = outerRadius(hz3);
      const u = (hx3 - hy3) / Math.SQRT2;
      const nx = hx3 / r, ny = hy3 / r;
      const nz = hz3 > rimHeight(hx3, hy3) - 1.3 ? 0.85 : (hz3 < -10 ? 0.45 : 0.12);
      const nl = Math.hypot(nx, ny, nz);
      let sh = shade((nx * LX + ny * LY + nz * LZ) / (nl * LL));

      if (hz3 < 2.0) {
        if ((Math.round(Math.atan2(hy3, hx3) * 5.0) & 1) === 0) sh = Math.min(4, sh + 1);
      }
      if (u < -ro * 0.42 && u > -ro * 0.66 && hx3 + hy3 > 0 && hz3 > 3.0) sh = 4;
      if (u > ro * 0.56 && u < ro * 0.72 && hx3 + hy3 > 0) sh = Math.max(sh, 3);
      if (hz3 > rimHeight(hx3, hy3) - 1.4) sh = u < 4 ? 4 : 3;

      dep[i] = X0 + Y0 + 3 * hs; oid[i] = inCav ? 2 : 1;
      // Brighter cobalt inner wall behind clear water meniscus
      const wallC = inCav ? COB[Math.max(1, Math.min(3, sh))] : COB[sh];
      col[i] = wallC; lin[i] = COB[0];
      if (inCav) {
        pKind[i] = 1; pU[i] = cavU; pZ[i] = cavZ; pR[i] = cavR;
        backWallCol[i] = wallC;
      } else if (hz3 > 7.5 && hz3 < 16.5 && Math.abs(u) < ro * 0.72 && hx3 + hy3 > 0) {
        pKind[i] = 2; pU[i] = u; pZ[i] = hz3; pR[i] = r;
        frontGlassCol[i] = wallC;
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
      if (pKind[i] === 1) backWallCol[i] = c;
      else if (pKind[i] === 2) frontGlassCol[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
    }
  }

  const animPts = [];
  for (let i = 0; i < len; i++) if (pKind[i]) animPts.push(i);

  function render(f) {
    buf.set(baseBuf);
    const ph = (f / N) * Math.PI * 2;
    const slosh = Math.sin(ph) * 2.2;
    const ripple = Math.cos(ph * 2) * 0.5;

    for (let k = 0; k < animPts.length; k++) {
      const i = animPts[k];
      const u = pU[i], z = pZ[i];
      if (pKind[i] === 1) {
        // Clear cyan sloshing water meniscus contrasting crisply against deep cobalt inner rim wall!
        const wZ = 17.6 + (u / 18.0) * slosh + Math.sin(u * 0.35 + ph) * 0.65 + ripple;
        if (z <= wZ) {
          const depth = wZ - z;
          if (depth < 0.95) buf[i] = WAT[4]; // crisp 1px white wave crest
          else if (depth < 2.2) buf[i] = WAT[3];
          else if (pR[i] > outerRadius(z) - 3.8) buf[i] = WAT[0];
          else if (u < -2.0) buf[i] = WAT[2];
          else buf[i] = WAT[1];
        } else {
          buf[i] = backWallCol[i];
        }
      } else {
        // Subtle water line shimmer visible right through front translucent cobalt glass!
        const wWave = 13.8 + (u / 18.0) * slosh + Math.sin(u * 0.3 + ph) * 0.5;
        buf[i] = Math.abs(z - wWave) < 0.85 ? WAT[3] : frontGlassCol[i];
      }
    }

    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const star = (cx, cy, r, c) => {
      put(cx, cy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(cx - k, cy, cc); put(cx + k, cy, cc); put(cx, cy - k, cc); put(cx, cy + k, cc);
      }
    };
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 2.3);
    if (s1 > 0.4) star(21, 18, s1 > 0.8 ? 3 : 2, COB[3]);
    if (s2 > 0.4) star(52, 26, s2 > 0.8 ? 2 : 1, WAT[2]);
    if (Math.sin(ph + 4.4) > 0.65) star(33, 38, 1, COB[4]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glass_eye_wash_cup_iso;
},
function(){
const mini_air_purifier_cyl_iso = (() => {
  // きれいな風を送る小型空気清浄機　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const baseBuf = new Uint32Array(len), baseLed = new Uint8Array(len);
  const OX = 40, OY = 57;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 52, 74], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.78)].map(pack);
  }
  const OUT = hx("#251728");
  const AIR_OUT = hx("#2f7ba8");
  const body = ramp("#dbe4f0", 0.46);
  const vent = ramp("#3a4863", 0.55);
  const rubber = ramp("#454e63", 0.50);
  const AIR = [hx("#1f74b8"), hx("#42a9eb"), hx("#7ed8ff"), hx("#c9f4ff"), hx("#f2fdff")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Raycast static cylindrical white purifier body once during init!
  const prims = [];
  let nid = 0;
  function addCyl(cx, cy, z0, z1, r0, r1, mat, pat, id) {
    prims.push({ c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.max(r0, r1) + (z1 - z0) * 0.5, mat, pat, id: id || ++nid });
  }
  // 4 tiny dark rubber feet underneath
  for (const [fx, fy] of [[-9, 9], [9, -9], [9, 9], [-9, -9]]) {
    addCyl(fx, fy, -1.6, 0.6, 2.3, 2.3, rubber, null, 1);
  }
  // Matte-white cylindrical appliance housing with 360-deg lower intake perforations & top LED ring!
  const R = 16.5, H = 29.0;
  addCyl(0, 0, 0.4, H, R, R, body, null, 2);

  col.fill(0); dep.fill(-1e9); oid.fill(0); baseBuf.fill(0);
  for (const p of prims) {
    const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
    const rx = p.r * 1.42 + 1, ry = p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], r = q[4];
        const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > q[2] ? sa : q[2];
        let hs, hnx, hny, hnz;
        if (sb >= q[3]) { if (q[3] < lo) continue; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
        else { if (sb < lo) continue; hs = sb; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = wx / l; hny = wy / l; hnz = 0; }
        const dv = X0 + Y0 + 3 * hs;
        const i = y * size + x;
        if (dv <= dep[i]) continue;
        const hx3 = X0 + hs, hy3 = Y0 + hs, hz3 = hs;
        let mat = p.mat, sh = shade((hnx * LX + hny * LY + hnz * LZ) / LL);
        baseLed[i] = 0;
        if (p.id === 2) {
          if (hnz > 0.5) {
            const dr = Math.hypot(hx3, hy3);
            if (dr > R - 1.9) {
              mat = body; sh = hy3 > 0 ? 4 : 3; // crisp white outer bevel lip
            } else if (dr > R - 5.2) {
              baseLed[i] = 1; // glowing cyan top LED ring!
              mat = AIR; sh = 3;
            } else {
              // Dark recessed inner exhaust grille concentric rings & ribs
              const ring = Math.abs(dr - 5.8) < 0.7 || Math.abs(dr - 9.2) < 0.6 || Math.abs(hx3) < 0.65 || Math.abs(hy3) < 0.65;
              mat = vent; sh = ring ? 3 : 0;
            }
          } else {
            const ang = Math.atan2(hy3, hx3);
            // Subtle recessed horizontal seam line separating upper housing & filter base
            if (Math.abs(hz3 - 17.5) < 0.75) { mat = vent; sh = 1; }
            // 360° circular-dot lower air-intake perforation grille!
            else if (hz3 > 2.2 && hz3 < 16.0) {
              const aGrid = Math.abs(((ang * 14 / Math.PI + 28) % 1) - 0.5);
              const zGrid = Math.abs(((hz3 - 2.2) / 2.8) % 1 - 0.5);
              if (aGrid < 0.23 && zGrid < 0.23) { mat = vent; sh = 0; }
            }
            // Modern glowing power LED dot on upper front (+1,+1) face
            const front = (hx3 + hy3) / Math.SQRT2;
            const u = (hx3 - hy3) / Math.SQRT2;
            if (front > R * 0.85 && Math.abs(u) < 1.8 && Math.abs(hz3 - 22.5) < 1.8) {
              baseLed[i] = 2; mat = AIR; sh = 2;
            }
          }
        }
        dep[i] = dv; oid[i] = p.id;
        col[i] = mat[sh]; lin[i] = mat[0];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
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

  const ledPts = [];
  for (let i = 0; i < len; i++) if (baseLed[i]) ledPts.push(i);
  const topScr = [OX, OY - H];

  function render(f) {
    buf.set(baseBuf);
    const t = f / N, ph = t * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Breathing pale-cyan LED ring & power button pulse!
    const ledC = glow > 0.62 ? AIR[4] : glow > 0.25 ? AIR[3] : AIR[2];
    const pwrC = glow > 0.5 ? AIR[2] : AIR[1];
    for (let k = 0; k < ledPts.length; k++) {
      const i = ledPts[k];
      buf[i] = baseLed[i] === 1 ? ledC : pwrC;
    }

    const put = (x, y, c) => { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; };
    const airDots = [];

    // Subtle inward cool-air intake ticks drifting into lower grille
    for (const sgn of [-1, 1]) {
      const p = (t * 2 + (sgn === 1 ? 0.5 : 0)) % 1;
      if (p > 0.1 && p < 0.9) {
        const bx = Math.round(OX + sgn * (25 - p * 6));
        const by = Math.round(52 + Math.sin(ph + sgn) * 2.0);
        airDots.push([bx, by, AIR[2]]);
        airDots.push([bx + sgn, by, AIR[3]]);
      }
    }

    // 3 refreshing pale-cyan purified air streams curling gently upward from top exhaust!
    const streams = [
      { ox: -7.5, off: 0.0, amp: 2.8 },
      { ox: 0.0, off: 0.33, amp: -3.0 },
      { ox: 7.5, off: 0.66, amp: 2.5 }
    ];
    for (let si = 0; si < streams.length; si++) {
      const st = streams[si];
      for (let s = 0; s < 15; s++) {
        const seg = s / 14;
        const p = (t + st.off + seg * 0.55) % 1;
        const ay = Math.round(topScr[1] - 2 - seg * 18);
        const ax = Math.round(topScr[0] + st.ox * (0.7 + seg * 0.65) + Math.sin(seg * Math.PI * 2.2 - ph + si * 1.6) * st.amp);
        if (ay < 6) continue;
        const r = Math.sin(seg * Math.PI) * 1.4 + 0.5;
        const c = p > 0.65 || seg < 0.25 ? AIR[4] : seg < 0.55 ? AIR[3] : seg < 0.8 ? AIR[2] : AIR[1];
        for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) airDots.push([ax + ox, ay + oy, c]);
        }
      }
    }

    // Tiny fresh clean-air sparkle motes rising above streams
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 0.33) % 1;
      if (p > 0.12 && p < 0.88) {
        const mx = Math.round(27 + i * 13 + Math.sin(p * Math.PI * 2 + i) * 2.2);
        const my = Math.round(22 - p * 14);
        const c = p < 0.5 ? AIR[4] : AIR[2];
        airDots.push([mx, my, c]);
        if (p > 0.3 && p < 0.62) {
          airDots.push([mx - 1, my, AIR[3]]); airDots.push([mx + 1, my, AIR[3]]);
          airDots.push([mx, my - 1, AIR[3]]); airDots.push([mx, my + 1, AIR[3]]);
        }
      }
    }

    // Crisp sky-blue tinted soft outline around air ribbons (zero dark soot!)
    for (const d of airDots) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = d[0] + a, y = d[1] + b;
      if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3 && !buf[y * size + x]) put(x, y, AIR_OUT);
    }
    for (const d of airDots) put(d[0], d[1], d[2]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mini_air_purifier_cyl_iso;
}
]);

window.pixelBatch("9111-iso",[
function(){
const food_old_fashioned_donut_iso = (() => {
  // オールドファッション 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 20, 44], L = [255, 246, 220];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6");
  const cake = ramp("#e09438", 0.52), cakeHi = ramp("#f6c56a", 0.36), crack = ramp("#8f4a1c", 0.55);
  const choco = ramp("#4a2622", 0.56), chocoHi = [hx("#9c6a5c"), hx("#b88476"), hx("#d6a89a"), hx("#fff4ee"), hx("#fff4ee")];

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const rock = Math.sin(phase) * 0.1;
    const lift = Math.sin(phase * 2) * 0.7;
    const sh = ((t % 24) / 24) * 26 - 13;

    // 軽やかに傾けて穴とチョコ掛けが両方よく見える立体姿勢
    rot(mul(Rx(-0.36 + rock * 0.5), Ry(rock)), [0, 0, 7.5], [0, 0, lift]);

    const cakePat = (x, y, z) => {
      const a = Math.atan2(y, x);
      const flute = Math.cos(a * 7);
      if (z > 9.4 && flute > 0.62) return crack;
      if (z < 2.2) return crack;
      if (flute < -0.5 && z > 6.0) return cakeHi;
      return cake;
    };
    const chocoPat = (x, y, z) => {
      const d = x + y * 0.5 - sh;
      if (d > -0.9 && d < 0.8 && z > 7.5) return chocoHi;
      return choco;
    };

    const segs = 28, R = 14.0;
    // サクサク割れ目のある黄金色ドーナツ生地
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a = i / segs * Math.PI * 2;
        const bump = 0.85 * Math.cos(a * 7);
        const cx = Math.cos(a) * R, cy = Math.sin(a) * R;
        ell(cx, cy, 6.2 + bump * 0.35, 7.6 + bump * 0.35, 7.6 + bump * 0.35, 6.4, cake, cakePat);
      }
    });

    // 右半分（波打つ境目）を包む艶やかなチョコレート掛け
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a = i / segs * Math.PI * 2;
        // 画面右半分（x - y > -1.5 の領域）をチョコ掛け
        const cx = Math.cos(a) * R, cy = Math.sin(a) * R;
        const side = cx - cy + Math.sin(a * 3) * 2.2;
        if (side < -1.0) continue;
        ell(cx, cy, 7.6, 7.7, 7.7, 6.0, choco, chocoPat);
      }
    }, true);

    tw(t, 8, [12.0, -7.2, 13.8], WHITE);
    tw(t, 30, [7.6, -12.6, 13.2], WHITE);
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return food_old_fashioned_donut_iso;
},
function(){
const food_apple_danish_iso = (() => {
  // アップルデニッシュ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 22, 46], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6");
  const pastry = ramp("#e29c3e", 0.48), pastryDark = ramp("#9a501e", 0.55), pastryTop = ramp("#f6c86e", 0.36);
  const custard = ramp("#fff09c", 0.32);
  const apple = ramp("#f4ca78", 0.34), appleSkin = ramp("#cc3434", 0.48);
  const glaze = [hx("#ffe6a8"), hx("#fff0c0"), hx("#fff9e0"), hx("#ffffff"), hx("#ffffff")];

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const lift = Math.sin(phase * 2) * 0.5;
    const sh = ((t % 24) / 24) * 22 - 11;
    const H = 16.5;

    const layerPat = (x, y, z, i, nz) => {
      if (nz > 0.6) return Math.abs(Math.abs(x) - Math.abs(y)) < 1.2 ? pastryDark : pastryTop;
      const ly = ((z + lift + 10) % 2.4);
      if (ly < 0.72) return pastryDark;
      return pastry;
    };

    // 幾重にも重なったサクサクの四角いデニッシュ土台
    box(0, 0, 2.2 + lift, H, H, 6.2, pastry, layerPat);

    // 周囲の少し膨らんだパイ縁（中央にくぼみ）
    grp(() => {
      const edgePat = (x, y, z, i, nz) => nz > 0.6 ? pastryTop : layerPat(x, y, z, i, nz);
      for (const s of [-1, 1]) {
        box(s * (H - 2.1), 0, 9.2 + lift, 2.1, H, 1.4, pastryTop, edgePat);
        box(0, s * (H - 2.1), 9.2 + lift, H, 2.1, 1.4, pastryTop, edgePat);
      }
    });

    // 中央に満たしたとろりカスタードクリーム
    box(0, 0, 8.2 + lift, H - 3.6, H - 3.6, 1.2, custard);

    // 扇状に重ねて並べた艶やかな煮りんごのスライス
    const slicePat = (x, y, z) => {
      const d = x + y * 0.6 - sh;
      if (d > -0.9 && d < 0.8 && z > 12.0) return glaze;
      if (z > 13.8 + lift) return appleSkin;
      return apple;
    };
    const slices = [-8.6, -4.3, 0.0, 4.3, 8.6];
    for (let i = 0; i < slices.length; i++) {
      const sx = slices[i];
      grp(() => {
        rot(Ry(-0.28), [sx, 0, 10.6 + lift]);
        ell(sx, 0, 11.6 + lift + (2 - Math.abs(i - 2)) * 0.7, 2.9, 10.6 - Math.abs(i - 2) * 1.1, 5.2 - Math.abs(i - 2) * 0.35, apple, (x, y, z) => {
          const arc = Math.hypot((y) / 9.8, (z - 10.4 - lift) / 4.8);
          if (arc > 0.76 && z > 10.6 + lift) return appleSkin;
          return slicePat(x, y, z);
        });
        curM = null; curT = null;
      }, true);
    }

    tw(t, 8, [-3.6, 2.2, 16.0], WHITE);
    tw(t, 28, [3.6, -2.2, 15.6], WHITE);
    tw(t, 40, [0, 0, 16.4], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return food_apple_danish_iso;
},
function(){
const food_teriyaki_burger_iso = (() => {
  // てりやきバーガー 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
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
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6");
  const bun = ramp("#de923e", 0.5), bunTop = ramp("#f4bf64", 0.36), bunBase = ramp("#a45822", 0.52);
  const sesame = ramp("#fff3d4", 0.24);
  const patty = ramp("#5c281c", 0.55), sauce = ramp("#7a2c16", 0.5);
  const sauceHi = [hx("#d07a4c"), hx("#e4986c"), hx("#ffd4b4"), hx("#fff9f2"), hx("#fff9f2")];
  const lettuce = ramp("#58c62c", 0.5), lettuceHi = ramp("#a8ee5c", 0.35);
  const mayo = ramp("#fff9ea", 0.26);

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const seeds = [
    [-7.4, 3.6, 26.8], [-1.0, 9.2, 24.8], [6.6, 5.2, 25.4],
    [-9.6, -5.2, 25.2], [-2.2, -1.2, 28.8], [5.8, -4.6, 27.6],
    [0.8, -9.8, 25.0], [10.8, -1.4, 24.0], [-4.8, 8.8, 24.0]
  ];

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const bounce = Math.sin(phase * 2) * 0.85;
    const squish = bounce * 0.35;
    const sh = ((t % 24) / 24) * 26 - 13;

    // こんがり焼けた下バンズ
    cyl(0, 0, -2.2, 4.4, 15.8, 17.6, bun, (x, y, z) => z < 0.2 ? bunBase : bun);
    ell(0, 0, 4.0, 17.6, 17.6, 2.2, bun);

    // 照り焼きソースが艶めく肉厚パティ
    const pZ = 6.8 + squish * 0.4;
    const saucePat = (x, y, z) => {
      const d = x + y * 0.6 - sh;
      if (d > -0.9 && d < 0.8) return sauceHi;
      return sauce;
    };
    grp(() => {
      cyl(0, 0, pZ - 2.6, pZ + 3.4, 18.2, 18.4, patty, (x, y, z) => z > pZ + 1.4 ? saucePat(x, y, z) : patty);
      ell(0, 0, pZ + 2.8, 18.4, 18.4, 2.0, sauce, saucePat);
      // 垂れる照り焼きダレ
      for (const [dx, dy, h] of [[3.2, 17.4, 3.6], [12.8, 12.2, 3.0], [17.4, 2.8, 3.4], [-5.2, 17.2, 2.8]]) {
        ell(dx, dy, pZ + 0.6, 2.5, 2.5, h, sauce, saucePat);
      }
    }, true);

    // シャキシャキ波打つレタスの葉
    const lZ = 12.2 + squish * 0.8;
    grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        const r = 15.8 + (i % 2 ? 2.4 : 0.8);
        ell(Math.cos(a) * r, Math.sin(a) * r, lZ + (i % 2 ? 0.5 : -0.4), 4.6, 4.4, 1.8, i % 2 ? lettuceHi : lettuce);
      }
    }, true);

    // とろっと白いマヨネーズ
    const mZ = 14.6 + squish * 1.1;
    grp(() => {
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9 + 0.3;
        const r = 14.2 + (i % 2 ? 1.8 : 0.2);
        ell(Math.cos(a) * r, Math.sin(a) * r, mZ, 3.8, 3.6, 2.0, mayo);
      }
      ell(0, 0, mZ + 0.4, 14.8, 14.8, 1.8, mayo);
    }, true);

    // ふっくら丸いごま付き上バンズ
    const bZ = 16.8 + bounce;
    grp(() => {
      ell(0, 0, bZ, 18.0, 18.0, 11.4, bun, (x, y, z) => {
        if (z < bZ - 0.5) return bunBase;
        if (z > bZ + 6.4) return bunTop;
        return bun;
      });
    }, true);

    // 白ごまトッピング（バンズ表面に沿ってくっきり配置）
    const seedDirs = [
      [-0.44, 0.36], [0.02, 0.56], [0.46, 0.32],
      [-0.58, -0.18], [-0.10, -0.06], [0.38, -0.22],
      [-0.24, -0.52], [0.22, -0.50], [0.64, -0.04],
      [-0.24, 0.72], [0.34, 0.66]
    ];
    grp(() => {
      for (const [u, v] of seedDirs) {
        const w = Math.sqrt(Math.max(0.1, 1 - u * u - v * v));
        ell(u * 18.0 * 1.01, v * 18.0 * 1.01, bZ + w * 11.4 * 1.01, 1.5, 1.05, 0.85, sesame);
      }
    }, true);

    tw(t, 10, [12.8, 12.2, pZ + 1.0], WHITE);
    tw(t, 32, [-2.0, 4.0, bZ + 9.2], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return food_teriyaki_burger_iso;
},
function(){
const food_oyakodon_egg_iso = (() => {
  // とろとろ親子煮 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [36, 20, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const pan = ramp("#3b374e", 0.52), panRim = ramp("#6e6888", 0.44);
  const egg = ramp("#f6c43a", 0.34), eggWhite = ramp("#fff3c2", 0.28), dashi = ramp("#c67824", 0.46);
  const eggHi = [hx("#ffe682"), hx("#fff0a8"), hx("#fff8d4"), hx("#ffffff"), hx("#ffffff")];
  const chicken = ramp("#a46438", 0.5), onion = ramp("#f0dcb2", 0.36);
  const leaf = ramp("#36a846", 0.52), leafHi = ramp("#8ee062", 0.36);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.8, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.8, mat, pat);
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.55;
    const sway = Math.sin(phase) * 0.14;
    const rip = ((t % 24) / 24) * 14;

    // 鉄製の小さな親子鍋
    cyl(0, 0, -2.4, 0.2, 13.0, 15.6, pan);
    tube(0, 0, 0.1, 11.4, 15.6, 18.8, 2.2, 8.8, pan, (x, y, z, inside, nz) => {
      if (nz > 0.6 && !inside) return panRim;
      if (z > 10.0) return panRim;
      return pan;
    });

    // 右上にぐっと伸びる親子鍋の持ち手
    chain([[13.2, -13.2, 10.2], [17.4, -17.4, 15.2], [20.6, -20.6, 22.8]], 2.1, 1.8, panRim, null, 1.0);

    // とろとろ黄金色の半熟卵（ぷるんと波紋）
    cyl(0, 0, 7.6, 9.6 + jiggle * 0.35, 16.4, 16.4, egg, (x, y, z, inside, nz) => {
      if (nz < 0.5) return egg;
      const r = Math.hypot(x, y);
      if (r > 14.8) return dashi;
      if (Math.abs(r - rip) < 1.1) return eggHi;
      if (Math.sin(x * 0.45 + y * 0.35 + phase) > 0.55) return eggWhite;
      return egg;
    });

    // 玉ねぎのスライスと鶏肉
    grp(() => {
      ell(-7.6, 4.4, 10.0 + jiggle * 0.3, 4.2, 2.2, 1.8, onion);
      ell(7.8, -3.2, 9.9 - jiggle * 0.3, 3.8, 2.0, 1.6, onion);
      ell(-4.2, -7.2, 10.0 + jiggle * 0.3, 3.6, 2.0, 1.6, onion);
    });
    grp(() => {
      ell(-5.0, 1.2, 10.6 + jiggle * 0.5, 4.2, 3.4, 2.8, chicken);
      ell(4.6, 4.2, 10.4 - jiggle * 0.4, 4.0, 3.2, 2.6, chicken);
      ell(1.4, -5.8, 10.2 + jiggle * 0.3, 3.8, 3.0, 2.4, chicken);
    }, true);

    // 頂上で揺れる三つ葉
    grp(() => {
      rot(Rz(sway), [0.4, 0.2, 11.4 + jiggle * 0.6]);
      ell(-2.2, -1.6, 12.6 + jiggle * 0.6, 3.4, 1.4, 2.0, leaf, (x, y, z) => z > 13.6 ? leafHi : leaf);
      ell(2.8, -0.8, 12.4 + jiggle * 0.6, 3.2, 1.4, 1.9, leaf);
      ell(0.2, 2.6, 12.4 + jiggle * 0.6, 1.5, 3.2, 1.9, leaf);
      curM = null; curT = null;
    }, true);

    steam([-7, -3, 16], 14, t, 0);
    steam([0, -9, 17], 15, t, 1);
    steam([6, -2, 15], 12, t, 2);
    tw(t, 10, [-3, 6, 11.6], WHITE);
    tw(t, 32, [6, -1, 11.6], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return food_oyakodon_egg_iso;
},
function(){
const food_wakame_soup_iso = (() => {
  // わかめスープ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [38, 18, 44], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const lac = ramp("#3b2236", 0.56), verm = ramp("#be2c34", 0.48);
  const broth = ramp("#c89e46", 0.42), brothHi = [hx("#ecd078"), hx("#f5df96"), hx("#fff4c4"), hx("#ffffff"), hx("#ffffff")];
  const wakame = ramp("#206e44", 0.52), wakameLt = ramp("#3aa862", 0.42);
  const negi = ramp("#64cc48", 0.42), sesame = ramp("#fff3d4", 0.24);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const drift = Math.sin(phase) * 1.1;
    const rip = ((t % 24) / 24) * 15;

    // 朱塗りの高台と黒い漆器のお椀
    cyl(0, 0, -4.4, -0.4, 10.6, 11.4, verm);
    tube(0, 0, -0.5, 13.4, 11.8, 21.4, 2.2, 10.2, lac, (x, y, z, inside, nz) => {
      if (inside) return z > 10.4 ? verm : broth;
      if (nz > 0.6 && Math.hypot(x, y) < 20.6) return verm;
      if (z > 12.2 && Math.hypot(x, y) > 20.2) return verm;
      return lac;
    });

    // 澄んだ琥珀色のスープ面
    cyl(0, 0, 9.4, 11.0, 17.8, 17.8, broth, (x, y, z, inside, nz) => {
      if (nz < 0.5) return broth;
      const r = Math.hypot(x, y);
      if (Math.abs(r - rip) < 1.0) return brothHi;
      return broth;
    });

    // ゆらゆら漂うわかめ
    grp(() => {
      ell(-4.8 + drift * 0.6, 1.8 + Math.cos(phase) * 0.5, 11.2, 5.2, 2.8, 0.9, wakame);
      ell(3.8 - drift * 0.5, -2.6 + Math.sin(phase) * 0.5, 11.2, 4.8, 3.0, 0.9, wakameLt);
      ell(-0.6 + drift * 0.4, -6.4, 11.2, 4.2, 2.6, 0.9, wakame);
      ell(5.6 - drift * 0.3, 5.2, 11.2, 4.0, 2.4, 0.9, wakameLt);
      ell(-7.6, -4.8, 11.2, 3.4, 2.2, 0.9, wakameLt);
    }, true);

    // 刻みねぎと白いりごま
    grp(() => {
      for (const [nx, ny] of [[-1.2, 3.8], [3.0, 0.8], [-5.2, -1.6], [0.4, -3.2], [7.2, -0.6]]) {
        cyl(nx + drift * 0.25, ny, 10.9, 11.9, 1.5, 1.5, negi);
      }
      for (const [sx, sy] of [[-3.4, 6.2], [1.8, 6.8], [7.8, 2.6], [-8.4, 2.8], [2.4, -7.2], [-2.8, -8.8], [5.8, -5.8]]) {
        ell(sx + drift * 0.2, sy, 11.4, 0.85, 0.65, 0.5, sesame);
      }
    });

    steam([-7, -3, 18], 14, t, 0);
    steam([0, -9, 19], 16, t, 1);
    steam([7, -3, 17], 12, t, 2);
    tw(t, 12, [-5, 4, 12.2], WHITE);
    tw(t, 34, [6, -2, 12.0], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return food_wakame_soup_iso;
},
function(){
const drink_barley_tea_iso = (() => {
  // 冷たい麦茶 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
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
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [40, 26, 56], L = [245, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefb"), CYAN = hx("#d8f2ff"), GLO = hx("#9ec2e6");
  const glass = ramp("#b4d2ec", 0.48), glassRim = ramp("#e6f6ff", 0.34);
  const teaDeep = ramp("#8b481c", 0.5), teaMid = ramp("#be6e28", 0.4), teaTop = ramp("#e69c3c", 0.32);
  const teaSheen = [hx("#ffd884"), hx("#ffe4a0"), hx("#fff4cc"), hx("#ffffff"), hx("#ffffff")];
  const ice = ramp("#c6ecff", 0.32), iceEdge = ramp("#f4fcff", 0.2);

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const bob = Math.sin(phase) * 0.75;
    const sway = Math.sin(phase) * 0.12;
    const sh = ((t % 24) / 24) * 24 - 12;

    // 厚い透明ガラスの底足
    cyl(0, 0, -4.0, 1.0, 11.4, 12.6, glass, (x, y, z) => z < -1.8 ? glass : glassRim);

    // 琥珀色の麦茶本体（外側ガラス縁を透過風に表現）
    cyl(0, 0, 1.0, 31.4, 12.6, 15.6, teaMid, (x, y, z, inside, nz) => {
      if (nz > 0.5) {
        const d = x + y * 0.6 - sh;
        if (d > -0.9 && d < 0.7) return teaSheen;
        return teaTop;
      }
      const rAt = 12.6 + (z - 1.0) / 30.4 * 3.0;
      const edgeA = (x - y) / (rAt * 1.414);
      if (Math.abs(edgeA) > 0.85) return edgeA < 0 ? glassRim : glass;
      // ガラスの細い縦ハイライト（左側）
      if (edgeA > -0.56 && edgeA < -0.49 && z > 4.5 && z < 28.5) return glassRim;
      if (z < 9.5) return teaDeep;
      if (z > 25.0) return teaTop;
      // 麦茶の中に沈んだ氷2個（角のあるシルエット）
      const sub1 = Math.abs(x - y + 4.5) < 4.6 && Math.abs(z - 16.5) < 3.4;
      const sub2 = Math.abs(x - y - 4.8) < 4.2 && Math.abs(z - 10.5) < 3.2;
      if (sub1 || sub2) return ice;
      return teaMid;
    });

    // 上部クリアガラス口縁（液面を隠さない位置に底を設定）
    tube(0, 0, 30.4, 36.4, 15.6, 16.4, 1.7, 27.6, glassRim, (x, y, z, inside, nz) => {
      if (nz > 0.5 && !inside) return glassRim;
      if (inside && nz > 0.5) return teaTop;
      return inside ? glass : glassRim;
    });

    // 表面にぷかぷか浮かぶ角氷
    const icePat = (x, y, z) => z > 32.0 ? iceEdge : ice;
    grp(() => {
      rot(mul(Rz(0.4 + sway), Rx(0.22)), [-4.2, 2.2, 31.2], [0, 0, bob]);
      box(-4.2, 2.2, 31.2, 4.4, 4.4, 3.8, ice, icePat);
      curM = null; curT = null;
    }, true);
    grp(() => {
      rot(mul(Rz(-0.5 - sway), Rx(-0.18)), [4.6, -2.0, 31.6], [0, 0, -bob * 0.8]);
      box(4.6, -2.0, 31.6, 4.2, 4.0, 3.5, ice, icePat);
      curM = null; curT = null;
    }, true);
    grp(() => {
      rot(Rz(0.9 + sway * 0.5), [0.4, -5.8, 30.4], [0, 0, bob * 0.5]);
      box(0.4, -5.8, 30.4, 3.8, 3.6, 3.2, ice, icePat);
      curM = null; curT = null;
    }, true);

    // ガラス側面の冷たい結露水滴
    const drops = [[-3.2, 13.6, 18.0], [4.6, 12.6, 12.4], [10.4, 8.8, 22.0], [13.2, 2.4, 15.0], [-9.2, 10.6, 26.2], [1.4, 14.4, 24.4]];
    grp(() => {
      for (const [dx, dy, dz] of drops) {
        ell(dx, dy, dz, 1.15, 1.0, 1.35, glassRim);
      }
    });

    tw(t, 6, [-5.0, 4.0, 34.8], WHITE);
    tw(t, 24, [10.4, 8.8, 22.4], CYAN);
    tw(t, 38, [4.8, -1.8, 34.6], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    // 水滴のきらめきアクセント
    const s1 = scr(-3.2, 13.6, 18.4);
    put(s1[0], s1[1], WHITE);
    const s2 = scr(10.4, 8.8, 22.4);
    put(s2[0], s2[1], t % 24 < 12 ? WHITE : GLO);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return drink_barley_tea_iso;
},
function(){
const drink_roasted_tea_cup_iso = (() => {
  // 熱いほうじ茶 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 22, 46], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const clay = ramp("#c69c72", 0.5), clayDark = ramp("#7d5236", 0.54), speck = ramp("#523628", 0.55);
  const tea = ramp("#8d4f22", 0.46), teaHi = [hx("#dca264"), hx("#e8ba82"), hx("#fae0b8"), hx("#fff9ea"), hx("#fff9ea")];

  function hash(x, y, z) {
    const n = Math.sin(x * 19.3 + y * 57.1 + z * 31.3) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
    if (sb >= zb) {
      if (zb < lo) return false;
      s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      if (p.k === 3) {
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
        }
      }
    } else {
      if (sb < lo) return false;
      s = sb;
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const rip = ((t % 24) / 24) * 14;
    // 土の質感と鉄粉斑のある陶器湯呑み
    cyl(0, 0, -2.8, 0.8, 12.0, 13.0, clayDark);
    tube(0, 0, 0.7, 25.0, 13.2, 17.6, 2.3, 20.6, clay, (x, y, z, inside, nz) => {
      if (inside) return z > 22.0 ? clayDark : tea;
      if (nz > 0.6) return clayDark;
      if (z > 22.8) return clayDark;
      const h = hash(Math.floor(x * 1.3), Math.floor(y * 1.3), Math.floor(z * 1.1));
      if (h > 0.86) return speck;
      if (z < 5.5) return clayDark;
      return clay;
    });

    // 香ばしい茶色のほうじ茶（ほのかに揺れる波紋）
    cyl(0, 0, 19.6, 22.6, 15.2, 15.2, tea, (x, y, z, inside, nz) => {
      if (nz < 0.5) return tea;
      const r = Math.hypot(x, y);
      if (Math.abs(r - rip) < 1.15) return teaHi;
      return tea;
    });

    steam([-6, -3, 27], 18, t, 0);
    steam([1, -7, 29], 20, t, 1);
    steam([6, -2, 26], 16, t, 2);
    tw(t, 12, [-4, 4, 23.0], WHITE);
    tw(t, 36, [4, -4, 23.0], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return drink_roasted_tea_cup_iso;
},
function(){
const drink_genmaicha_cup_iso = (() => {
  // 玄米茶の湯呑み 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [42, 26, 60], L = [255, 252, 236];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const porc = ramp("#edf2fa", 0.42), porcBlue = ramp("#4672c2", 0.5);
  const tea = ramp("#a4c84c", 0.36), teaHi = [hx("#d8ee88"), hx("#e8f7ac"), hx("#f7ffe0"), hx("#ffffff"), hx("#ffffff")];
  const grain = ramp("#d49642", 0.44), puffRice = ramp("#fff6e0", 0.26);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const drift = Math.sin(phase) * 0.9;
    const rip = ((t % 24) / 24) * 14;

    // 藍の帯模様が入った白い磁器湯呑み
    cyl(0, 0, -2.8, 0.8, 12.0, 12.8, porc);
    tube(0, 0, 0.7, 25.0, 13.0, 17.4, 2.2, 21.6, porc, (x, y, z, inside, nz) => {
      if (inside) return z > 21.8 ? porc : tea;
      if (nz > 0.6) return porc;
      const ang = Math.atan2(y, x);
      const dash = Math.floor((ang + Math.PI) * 12 / Math.PI) % 2;
      if (z > 14.2 && z < 16.0) return porcBlue;
      if (z > 10.2 && z < 12.8 && dash === 0) return porcBlue;
      if (z > 7.4 && z < 9.0) return porcBlue;
      return porc;
    });

    // 淡い黄緑色の玄米茶表面
    cyl(0, 0, 19.6, 22.2, 14.6, 14.6, tea, (x, y, z, inside, nz) => {
      if (nz < 0.5) return tea;
      const r = Math.hypot(x, y);
      if (Math.abs(r - rip) < 1.1) return teaHi;
      return tea;
    });

    // 香ばしい玄米の粒と弾けた白い花米
    grp(() => {
      ell(-3.4 + drift * 0.5, 2.8, 22.4, 1.5, 1.1, 0.8, grain);
      ell(4.0 - drift * 0.4, -1.6, 22.4, 1.5, 1.0, 0.8, grain);
      ell(-0.8 + drift * 0.3, -4.6, 22.4, 1.4, 1.0, 0.8, grain);
      ell(5.2 - drift * 0.3, 4.4, 22.4, 1.3, 1.0, 0.8, grain);
      ell(0.6 + drift * 0.4, 1.4, 22.6, 1.7, 1.5, 1.2, puffRice);
      ell(-5.4 + drift * 0.2, -1.2, 22.6, 1.5, 1.4, 1.1, puffRice);
    });

    steam([-6, -3, 27], 18, t, 0);
    steam([1, -7, 29], 20, t, 1);
    steam([6, -2, 26], 16, t, 2);
    tw(t, 10, [0.6, 1.4, 23.6], WHITE);
    tw(t, 34, [-3.6, 2.8, 23.2], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return drink_genmaicha_cup_iso;
},
function(){
const drink_jasmine_tea_pot_iso = (() => {
  // ジャスミン茶 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 35, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [40, 26, 56], L = [252, 254, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const glass = ramp("#b4d2ec", 0.46), glassRim = ramp("#e8f7ff", 0.32);
  const teaDeep = ramp("#c6861c", 0.46), teaMid = ramp("#e8b22e", 0.38), teaTop = ramp("#ffd85c", 0.28);
  const teaSheen = [hx("#ffea98"), hx("#fff2ba"), hx("#fff9dc"), hx("#ffffff"), hx("#ffffff")];
  const petal = ramp("#fffbf0", 0.28), core = ramp("#ffca3a", 0.34);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.8, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.7);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function jasmine(cx, cy, z, rotA) {
    grp(() => {
      for (let i = 0; i < 5; i++) {
        const a = rotA + i * Math.PI * 2 / 5;
        ell(cx + Math.cos(a) * 2.5, cy + Math.sin(a) * 2.5, z, 1.9, 1.6, 0.85, petal);
      }
      ell(cx, cy, z + 0.6, 1.45, 1.45, 0.8, core);
    }, true);
  }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const sh = ((t % 24) / 24) * 26 - 13;

    // 透明ガラスの台座
    cyl(0, 0, -2.6, 1.4, 10.6, 12.6, glass, (x, y, z) => z < -0.5 ? glass : glassRim);

    // 透き通る黄金色のジャスミン茶（ガラス側面ハイライト表現）
    cyl(0, 0, 1.4, 20.6, 12.6, 17.6, teaMid, (x, y, z, inside, nz) => {
      if (nz > 0.5) {
        const d = x + y * 0.6 - sh;
        if (d > -0.9 && d < 0.7) return teaSheen;
        return teaTop;
      }
      const rAt = 12.6 + (z - 1.4) / 19.2 * 5.0;
      const edgeA = (x - y) / (rAt * 1.414);
      if (Math.abs(edgeA) > 0.85) return edgeA < 0 ? glassRim : glass;
      if (edgeA > -0.56 && edgeA < -0.49 && z > 3.5 && z < 19.0) return glassRim;
      if (z < 6.4) return teaDeep;
      if (z > 15.8) return teaTop;
      return teaMid;
    });

    // 上部クリアガラスの飲み口リム（液面を塞がない位置に底を設定）
    tube(0, 0, 19.4, 23.8, 17.5, 18.6, 1.7, 17.6, glassRim, (x, y, z, inside, nz) => {
      if (nz > 0.5 && !inside) return glassRim;
      if (inside && nz > 0.5) return teaTop;
      return inside ? glass : glassRim;
    });

    // 右側に優美にカーブするガラスの持ち手
    const dx = Math.SQRT1_2, dy = -Math.SQRT1_2;
    const hPts = [
      [dx * 16.8, dy * 16.8, 17.2],
      [dx * 22.8, dy * 22.8, 16.4],
      [dx * 25.0, dy * 25.0, 11.4],
      [dx * 22.0, dy * 22.0, 6.2],
      [dx * 14.2, dy * 14.2, 5.2]
    ];
    chain(hPts, 1.85, 1.7, glassRim, null, 0.9);

    // 水面でくるりと揺れる白いジャスミンの花2輪
    jasmine(-4.8 + Math.cos(phase) * 0.6, 2.2 + Math.sin(phase) * 0.6, 21.0, phase * 0.5);
    jasmine(4.8 - Math.sin(phase) * 0.5, -2.8 + Math.cos(phase) * 0.5, 21.0, -phase * 0.5 + 0.6);

    steam([-6, -3, 25], 16, t, 0);
    steam([1, -7, 27], 18, t, 1);
    steam([6, -2, 24], 14, t, 2);
    tw(t, 8, [-4.8, 2.2, 22.4], WHITE);
    tw(t, 30, [4.8, -2.8, 22.4], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return drink_jasmine_tea_pot_iso;
},
function(){
const drink_rooibos_tea_iso = (() => {
  // ルイボスティー 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 35, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [44, 22, 52], L = [255, 248, 250];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const glass = ramp("#b4d2ec", 0.46), glassRim = ramp("#e8f7ff", 0.32);
  const rubyDeep = ramp("#8c162e", 0.48), rubyMid = ramp("#c82644", 0.4), rubyTop = ramp("#ec4e62", 0.3);
  const rubySheen = [hx("#ff9eb0"), hx("#ffb4c2"), hx("#ffdbe2"), hx("#ffffff"), hx("#ffffff")];

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.8, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.7);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const sh = ((t % 24) / 24) * 26 - 13;

    // しっかりした透明ガラスマグの底足
    cyl(0, 0, -2.6, 1.8, 13.6, 14.8, glass, (x, y, z) => z < -0.5 ? glass : glassRim);

    // 鮮やかなルビーレッドのルイボスティー（ガラス側面透過光沢）
    cyl(0, 0, 1.8, 23.6, 14.8, 15.6, rubyMid, (x, y, z, inside, nz) => {
      if (nz > 0.5) {
        const d = x + y * 0.6 - sh;
        if (d > -0.9 && d < 0.7) return rubySheen;
        return rubyTop;
      }
      const rAt = 14.8 + (z - 1.8) / 21.8 * 0.8;
      const edgeA = (x - y) / (rAt * 1.414);
      if (Math.abs(edgeA) > 0.85) return edgeA < 0 ? glassRim : glass;
      if (edgeA > -0.56 && edgeA < -0.49 && z > 4.0 && z < 21.8) return glassRim;
      if (z < 7.6) return rubyDeep;
      if (z > 18.2) return rubyTop;
      return rubyMid;
    });

    // 上部クリアガラス飲み口リム（液面を隠さない位置に底を設定）
    tube(0, 0, 22.4, 26.8, 15.6, 16.0, 1.8, 20.0, glassRim, (x, y, z, inside, nz) => {
      if (nz > 0.5 && !inside) return glassRim;
      if (inside && nz > 0.5) return rubyTop;
      return inside ? glass : glassRim;
    });

    // 頑丈なC字型ガラスマグのハンドル（右側）
    const dx = Math.SQRT1_2, dy = -Math.SQRT1_2;
    const hPts = [
      [dx * 14.8, dy * 14.8, 21.4],
      [dx * 22.6, dy * 22.6, 20.6],
      [dx * 24.4, dy * 24.4, 13.6],
      [dx * 22.4, dy * 22.4, 6.4],
      [dx * 14.6, dy * 14.6, 5.4]
    ];
    chain(hPts, 2.2, 2.2, glassRim, null, 1.0);

    steam([-6, -3, 28], 16, t, 0);
    steam([1, -7, 30], 18, t, 1);
    steam([6, -2, 27], 14, t, 2);
    tw(t, 10, [-5, 4, 23.6], WHITE);
    tw(t, 34, [4, -4, 23.6], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return drink_rooibos_tea_iso;
}
]);

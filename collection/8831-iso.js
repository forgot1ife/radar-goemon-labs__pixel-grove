window.pixelBatch("8831-iso",[
function(){
const ani_toy_poodle_iso = (() => {
  // もこもこアプリコット色のトイプードル　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.95, OX = 42, OY = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [86, 36, 48], hi = [255, 240, 214]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.44), abgr(b), mix(hi, 0.28), mix(hi, 0.58)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2d1a22"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const fur = ramp("#efa062", 0.42);
  const puff = ramp("#f7ba82", 0.36);
  const darkCurl = ramp("#d98248", 0.46);
  const eye = flat("#221626");
  const nose = flat("#302030");
  const blush = flat("#ffabaa");
  const BASE = Rz(-Math.PI / 4 + 0.28);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.16;
    const wag = Math.sin(ph * 4) * 4.2;
    const breath = Math.sin(ph * 2) * 0.65;

    S.rot(BASE, [0, 0, 0]);

    // 1. Fluffy cloud-like body made of overlapping soft apricot curls
    const curl = (x, y, z) => (Math.sin(x * 0.8) * Math.cos(y * 0.8 + z * 0.7) > 0.45 ? puff : fur);
    S.grp(() => {
      S.ell(0, -4, 15.5, 11.4, 12.2, 11.2 + breath * 0.4, fur, curl);
      S.ball([-7, -6, 17], 7.0, fur, curl);
      S.ball([7, -6, 17], 7.0, fur, curl);
      S.ball([0, -10, 18], 7.2, fur, curl);
      S.ball([0, 4, 23 + breath * 0.3], 9.8, puff, curl);
      S.ball([-6.5, 3, 22 + breath * 0.3], 6.4, puff);
      S.ball([6.5, 3, 22 + breath * 0.3], 6.4, puff);
    });

    // 2. Cute cuffed poodle legs & pom-pom paws
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.ell(s * 5.0, 6.8, 12.0, 3.6, 3.6, 5.2, darkCurl);
        S.ball([s * 5.0, 8.2, 4.8], 4.8, puff);
        S.ball([s * 9.8, -6.5, 6.0], 5.2, fur);
      }
    });

    // 3. Cute happily wagging pom-pom tail peeking outward on back-left
    S.ln(() => {
      S.ball([-14.5 + wag * 0.55, -14.5, 22.0 + Math.abs(wag) * 0.3], 6.4, puff, curl);
    });

    // 4. Gently tilting fluffy head with cloud crown & puffy floppy ears
    const hz = 38.0 + breath * 0.75;
    const HM = mul(BASE, Ry(tilt));
    S.rot(HM, [0, 2.0, hz - 7]);
    S.ln(() => {
      S.ell(0, 2.0, hz, 12.8, 11.8, 11.2, fur, curl);
      // Curly crown pom-poms on top of head
      S.ball([0, 1.5, hz + 9.2], 6.8, puff);
      S.ball([-6.2, 2.5, hz + 7.2], 5.4, puff);
      S.ball([6.2, 2.5, hz + 7.2], 5.4, puff);
      S.ball([-3.5, 5.2, hz + 7.6], 4.6, puff);
      S.ball([3.5, 5.2, hz + 7.6], 4.6, puff);

      // Puffy rounded floppy ears framing the face
      for (const s of [-1, 1]) {
        S.ball([s * 12.8, 2.5, hz + 1.5], 6.2, darkCurl, curl);
        S.ball([s * 14.2, 3.0, hz - 4.2], 5.8, puff, curl);
        S.ball([s * 13.4, 3.2, hz - 9.0], 4.8, darkCurl);
      }

      // Soft round muzzle puff
      S.ell(0, 11.8, hz - 3.6, 6.2, 5.0, 4.6, puff);
      S.ell(0, 16.0, hz - 2.4, 2.2, 1.7, 1.6, nose);

      // Sparkling black button eyes & soft blush
      for (const s of [-1, 1]) {
        S.ell(s * 5.2, 12.8, hz + 0.6, 2.5, 1.8, 2.7, eye);
        S.glint([s * 5.2 - 0.8, 14.2, hz + 1.7], WHITE, 18);
        S.ell(s * 7.8, 11.4, hz - 3.2, 2.0, 1.0, 1.3, blush);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_toy_poodle_iso;
},
function(){
const ani_golden_retriever_iso = (() => {
  // 微笑む黄金色のゴールデンレトリバー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.90, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [86, 40, 42], hi = [255, 250, 214]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#281920"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const gold = ramp("#efc054", 0.44);
  const creamGold = ramp("#fce298", 0.34);
  const earGold = ramp("#d89c36", 0.46);
  const eye = flat("#241824");
  const nose = flat("#2c202c");
  const tongue = ramp("#f67492", 0.34);
  const BASE = Rz(-Math.PI / 4 + 0.3);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 7.8;
    const earSwing = Math.sin(ph) * 0.14;
    const breath = Math.sin(ph * 2) * 0.7;

    S.rot(BASE, [0, 0, 0]);

    // 1. Sturdy warm golden seated body + feathered golden-cream chest mane
    S.grp(() => {
      S.ell(0, -4.5, 16.0, 12.6, 13.6, 14.0 + breath * 0.4, gold);
      S.ell(0, 1.8, 22.8 + breath * 0.3, 11.4, 10.6, 11.0, gold);
      S.ell(0, 9.6, 25.0 + breath * 0.4, 9.0, 5.2, 6.8, creamGold);
      S.ell(-10.2, -5.5, 10.2, 5.6, 7.8, 8.2, gold);
      S.ell(10.2, -5.5, 10.2, 5.6, 7.8, 8.2, gold);
    });

    // 2. Strong friendly front paws
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.cyl(s * 5.2, 8.2, 1.5, 18.5, 3.9, 4.4, gold);
        S.ell(s * 5.2, 9.4, 2.2, 4.5, 5.0, 2.5, creamGold);
      }
    });

    // 3. Big feathered golden tail sweeping low left-right behind hip
    S.ln(() => {
      S.chain([
        [-8.0, -10.5, 5.5],
        [-17.5, -2.5, 6.0],
        [-22.5 + sway * 0.35, 6.0, 7.5],
        [-25.0 + sway * 0.7, 9.5, 12.5],
        [-24.5 + sway * 0.9, 10.5, 17.5]
      ], 4.6, 5.0, creamGold);
    });

    // 4. Kind smiling head, drooping soft ears & happy panting pink tongue
    const hz = 38.2 + breath * 0.7;
    S.ln(() => {
      S.ell(0, 2.5, hz, 13.8, 12.6, 12.0, gold);
      // Warm friendly muzzle
      S.ell(0, 12.8, hz - 3.6, 6.8, 6.2, 4.8, creamGold);
      S.ell(0, 18.2, hz - 2.2, 2.5, 2.0, 1.8, nose);
      // Happy pink tongue bobbing slightly
      S.ell(0.6, 16.5, hz - 7.4 - Math.sin(ph * 2) * 0.5, 2.8, 2.2, 3.4, tongue);

      // Gentle long floppy ears swaying subtly
      for (const s of [-1, 1]) {
        const er = mul(BASE, mul(Rz(s * 0.15), Ry(s * (0.28 + earSwing))));
        S.rot(er, [s * 11.2, 1.0, hz + 5.5]);
        S.ell(s * 12.4, 2.0, hz - 2.5, 4.2, 6.4, 9.6, earGold);
        S.rot(BASE, [0, 0, 0]);
      }

      // Gentle round eyes with bright highlights
      for (const s of [-1, 1]) {
        S.ell(s * 5.6, 13.0, hz + 1.0, 2.4, 1.7, 2.5, eye);
        S.glint([s * 5.6 - 0.8, 14.3, hz + 2.0], WHITE, 18);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_retriever_iso;
},
function(){
const ani_chihuahua_dog_iso = (() => {
  // 大きな立ち耳とくりくり瞳の小さなチワワ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.96, OX = 44, OY = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.38, sh = [108, 68, 72], hi = [255, 252, 244]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.62)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2e1c24"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.85, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const cream = ramp("#f6e6ce", 0.36);
  const fawn = ramp("#e0be96", 0.4);
  const earIn = ramp("#f4a6b0", 0.34);
  const eye = flat("#241524");
  const nose = flat("#30202c");
  const blush = flat("#ffbac2");
  const BASE = Rz(-Math.PI / 4 + 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rapidWag = Math.sin(ph * 2) * 5.6 + Math.sin(ph * 6) * 1.6;
    const breath = Math.sin(ph) * 0.65;
    const twL = (t >= 8 && t <= 14) ? Math.sin(((t - 8) / 6) * Math.PI) * 0.34 : 0;
    const twR = (t >= 26 && t <= 33) ? Math.sin(((t - 26) / 7) * Math.PI) * 0.36 : 0;

    S.rot(BASE, [0, 0, 0]);

    // 1. Petite dainty cream chihuahua torso
    S.grp(() => {
      S.ell(0, -3.5, 13.8, 9.6, 10.6, 11.4 + breath * 0.35, cream, (x, y, z) => (Math.abs(x) > 5.5 && z < 16 ? fawn : cream));
      S.ell(0, 1.5, 20.0 + breath * 0.3, 8.8, 8.4, 8.8, cream);
      S.ell(-7.6, -4.8, 8.6, 4.4, 6.2, 6.8, fawn);
      S.ell(7.6, -4.8, 8.6, 4.4, 6.2, 6.8, fawn);
    });

    // 2. Slim delicate cream front paws
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.cyl(s * 3.8, 6.6, 1.5, 16.5, 2.7, 3.1, cream);
        S.ell(s * 3.8, 7.6, 2.0, 3.2, 3.8, 2.1, cream);
      }
    });

    // 3. Cute thin curved tail wagging rapidly low outward-left
    S.ln(() => {
      S.chain([
        [-6.0, -9.5, 5.5],
        [-14.5, -2.5, 6.2],
        [-19.0 + rapidWag * 0.35, 5.5, 8.2],
        [-21.2 + rapidWag * 0.75, 9.0, 14.0]
      ], 2.9, 2.3, cream);
    });

    // 4. Big apple-head chihuahua skull, oversized bat ears & huge shiny eyes
    const hz = 34.5 + breath * 0.7;
    S.ln(() => {
      S.ell(0, 2.2, hz, 14.5, 12.6, 12.6, cream, (x, y, z) => (z > hz + 8.5 && Math.abs(x) > 4 ? fawn : cream));
      S.ell(0, 12.8, hz - 4.0, 5.2, 3.8, 3.6, cream);
      S.ell(0, 16.0, hz - 2.9, 1.8, 1.4, 1.3, nose);

      // Oversized upright triangular ears that twitch sharply
      for (const s of [-1, 1]) {
        const tw = s === -1 ? -twL : twR;
        const er = mul(BASE, mul(Rz(s * 0.16), Ry(s * 0.56 + tw)));
        S.rot(er, [s * 9.5, 0.0, hz + 5.5]);
        S.cyl(s * 9.5, 0.0, hz + 2.5, hz + 21.8, 8.2, 1.5, fawn, (x, y, z) => {
          const d = Math.abs(x - s * 9.5);
          return y > 1.8 && d < 4.6 && z > hz + 5.2 && z < hz + 18.8 ? earIn : fawn;
        });
        S.rot(BASE, [0, 0, 0]);
      }

      // Huge glistening dark round eyes + rosy cheeks
      for (const s of [-1, 1]) {
        S.ell(s * 5.8, 13.4, hz - 0.2, 4.1, 2.2, 4.3, eye);
        S.glint([s * 5.8 - 1.3, 15.2, hz + 1.4], WHITE, 18);
        S.glint([s * 5.8 + 1.1, 15.2, hz - 1.4], hex("#d8e6f8"), 18);
        S.ell(s * 8.4, 11.4, hz - 4.4, 2.1, 1.0, 1.3, blush);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chihuahua_dog_iso;
},
function(){
const ani_dachshund_dog_iso = (() => {
  // 胴長短足の黒茶ダックスフンド　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.86, OX = 39, OY = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.48, sh = [32, 20, 48], hi = [174, 166, 206]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.6)];
  }
  const tanRamp = (h, d = 0.42) => ramp(h, d, [72, 28, 38], [255, 224, 178]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#1f1628"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const blk = ramp("#423c52", 0.5);
  const tan = tanRamp("#dc7d38", 0.4);
  const eye = flat("#1e1326");
  const nose = flat("#24182a");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bob = Math.abs(step) * 1.6 + Math.sin(ph) * 0.4;
    const wag = Math.sin(ph * 2) * 7.5;
    const TURN = Rz(-0.22);

    S.rot(TURN, [0, 0, 0]);

    // 1. Cute short tan legs doing lively alternating "tokotoko" stepping
    S.ln(() => {
      const legs = [
        [-14, -5.5, Math.max(0, step) * 3.6, step * 2.2],
        [-14, 5.5, Math.max(0, -step) * 3.6, -step * 2.2],
        [10, -5.5, Math.max(0, -step) * 3.6, -step * 2.2],
        [10, 5.5, Math.max(0, step) * 3.6, step * 2.2]
      ];
      for (const [lx, ly, lz, dx] of legs) {
        S.cyl(lx + dx, ly, lz, lz + 9.2, 2.8, 3.2, tan);
        S.ell(lx + dx + 1.2, ly, lz + 1.5, 3.4, 2.9, 1.8, tan);
      }
    });

    // 2. Classic elongated glossy black sausage torso with warm tan chest & belly trim
    S.grp(() => {
      S.ell(-2, 0, 12.6 + bob, 21.8, 8.6, 7.6, blk, (x, y, z) => {
        if (x > 13 && z < 16) return tan;
        if (z < 8.2) return tan;
        if (x < -19 && z < 12) return tan;
        return blk;
      });
      S.ell(16.0, 0, 14.5 + bob, 5.6, 6.6, 5.8, blk, (x, y, z) => (x > 17 ? tan : blk));
    });

    // 3. Long sleek happily wagging black tail angled up-left
    S.ln(() => {
      S.chain([
        [-21.5, 0, 15.0 + bob],
        [-26.5, wag * 0.4, 20.5 + bob],
        [-29.5, wag, 26.5 + bob]
      ], 2.5, 1.9, blk);
    });

    // 4. Expressive black & tan dachshund head with long snout & sleek drooping ears
    const HM = mul(TURN, Rz(0.28));
    S.rot(HM, [15.0, 0, 22.8 + bob]);
    S.ln(() => {
      S.ell(15.0, 0, 22.8 + bob, 9.2, 8.4, 7.8, blk, (x, y, z) => {
        // Cute little tan eyebrow spots
        if (x > 19.5 && z > 25.0 && z < 27.6 && Math.abs(Math.abs(y) - 3.8) < 1.8) return tan;
        if (z < 19.0 && x > 14) return tan;
        return blk;
      });
      // Long sleek dachshund snout with tan underside
      S.ell(25.0, 0, 20.4 + bob, 7.2, 4.4, 3.6, blk, (x, y, z) => (z < 19.6 ? tan : blk));
      S.ell(31.8, 0, 21.2 + bob, 1.9, 1.9, 1.7, nose);

      // Long smooth floppy ears flanking head
      for (const s of [-1, 1]) {
        const er = mul(HM, Rx(s * 0.22));
        S.rot(er, [11.5, s * 6.8, 25.5 + bob]);
        S.ell(11.8, s * 7.8, 18.8 + bob, 4.8, 2.4, 8.2, blk);
        S.rot(HM, [15.0, 0, 22.8 + bob]);
      }

      // Friendly glossy eyes
      for (const s of [-1, 1]) {
        S.ell(21.2, s * 4.8, 23.6 + bob, 1.9, 2.0, 2.1, eye);
        S.glint([22.5, s * 4.8 + 0.5, 24.6 + bob], WHITE, 18);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dachshund_dog_iso;
},
function(){
const ani_husky_dog_iso = (() => {
  // 灰白の毛並みと白い息のシベリアンハスキー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.89, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [50, 56, 86], hi = [242, 248, 255]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.6)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#222034"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat ? () => pat(j / n) : null);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    },
    puff(p, r) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= (r + 0.9) * (r + 0.9) && d > r * r) {
              if (!buf[(y + j) * size + (x + i)]) put(x + i, y + j, hex("#8ca2c4"));
            }
          }
        }
        for (let j = -r; j <= r; j++) {
          for (let i = -r; i <= r; i++) {
            if (i * i + j * j <= r * r) put(x + i, y + j, hex("#f4f8ff"));
          }
        }
      });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const grey = ramp("#8b98ae", 0.44);
  const slate = ramp("#4f5a70", 0.48);
  const snow = ramp("#f4f7fc", 0.32, [118, 128, 168], [255, 255, 255]);
  const iceEye = flat("#4ec2fa");
  const pupil = flat("#1e2038");
  const nose = flat("#2a2232");
  const BASE = Rz(-Math.PI / 4 + 0.28);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.65;
    const sway = Math.sin(ph) * 2.8;
    const tw = (t >= 20 && t <= 24) ? Math.sin(((t - 20) / 4) * Math.PI) * 0.26 : 0;

    S.rot(BASE, [0, 0, 0]);

    // 1. Regal sitting grey & white husky torso with snowy chest ruff
    const coat = (x, y, z) => (y > 6.0 && Math.abs(x) < 7.8 ? snow : (z > 22 && y < 2 ? slate : grey));
    S.grp(() => {
      S.ell(0, -4.5, 16.0, 12.2, 13.0, 14.0 + breath * 0.4, grey, coat);
      S.ell(0, 1.5, 22.8 + breath * 0.3, 11.2, 10.6, 11.2, grey, coat);
      S.ell(0, 9.2, 24.5 + breath * 0.4, 8.8, 5.2, 7.0, snow);
      S.ell(-9.8, -5.5, 10.0, 5.4, 7.6, 8.2, grey);
      S.ell(9.8, -5.5, 10.0, 5.4, 7.6, 8.2, grey);
    });

    // 2. Proud white front paws
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.cyl(s * 5.0, 8.0, 1.5, 18.5, 3.8, 4.2, snow);
        S.ell(s * 5.0, 9.2, 2.2, 4.2, 4.8, 2.4, snow);
      }
    });

    // 3. Thick curled fluffy plume tail wrapping low around the left hip
    S.ln(() => {
      S.chain([
        [-8.0, -10.5, 5.5],
        [-18.0, -2.5, 6.5],
        [-22.5 + sway * 0.4, 7.0, 8.5],
        [-23.5 + sway * 0.7, 12.0, 14.0],
        [-20.5 + sway * 0.9, 13.0, 19.5]
      ], 4.8, 5.2, grey, u => (u > 0.62 ? snow : grey));
    });

    // 4. Sharp grey-and-white masked head, icy blue eyes & sharp twitching ears
    const hz = 38.8 + breath * 0.7;
    S.ln(() => {
      const mask = (x, y, z) => {
        // White lower cheeks + dramatic V-brow flare
        if (y > 4.5) {
          if (z < hz - 0.8) return snow;
          if (Math.abs(x) < 1.8 && z < hz + 5.5) return snow;
          if (Math.abs(Math.abs(x) - 5.2) < 2.2 && z > hz + 3.0 && z < hz + 6.0) return snow;
        }
        return z > hz + 3.5 ? slate : grey;
      };
      S.ell(0, 2.5, hz, 13.6, 12.2, 11.8, grey, mask);
      // Clean snowy muzzle
      S.ell(0, 12.8, hz - 3.6, 6.0, 6.2, 4.4, snow);
      S.ell(0, 18.2, hz - 2.4, 2.2, 1.8, 1.6, nose);

      // Sharp upright pointed ears with gentle twitch on right ear
      for (const s of [-1, 1]) {
        const er = mul(BASE, mul(Rz(s * 0.14), Ry(s * (0.22 + (s === 1 ? tw : 0)))));
        S.rot(er, [s * 8.6, 0.2, hz + 8.5]);
        S.cyl(s * 8.6, 0.2, hz + 5.0, hz + 19.8, 5.6, 1.3, slate, (x, y, z) => {
          return y > 2.2 && Math.abs(x - s * 8.6) < 2.9 && z > hz + 7.5 && z < hz + 16.5 ? snow : slate;
        });
        S.rot(BASE, [0, 0, 0]);
      }

      // Piercing icy blue eyes with crisp dark outline ring
      for (const s of [-1, 1]) {
        S.ell(s * 5.2, 13.0, hz + 0.8, 3.0, 1.8, 2.8, pupil);
        S.ell(s * 5.2, 13.6, hz + 0.8, 2.2, 1.4, 2.2, iceEye);
        S.ell(s * 5.2, 14.2, hz + 0.8, 1.0, 0.9, 1.3, pupil);
        S.glint([s * 5.2 - 0.8, 14.6, hz + 1.6], WHITE, 18);
      }

      // Drifting frosty white breath puffs exhaled from muzzle
      const bu = (t % 24) / 24;
      if (bu > 0.08 && bu < 0.85) {
        const k = (bu - 0.08) / 0.77;
        S.puff([1.5 + k * 7.5, 20.5 + k * 6.5, hz - 3.6 + k * 3.0], k < 0.35 ? 1 : (k < 0.7 ? 2 : 1));
      }
      const bu2 = ((t + 8) % 24) / 24;
      if (bu2 > 0.2 && bu2 < 0.78) {
        const k = (bu2 - 0.2) / 0.58;
        S.puff([3.0 + k * 6.0, 21.8 + k * 5.0, hz - 2.2 + k * 4.5], k < 0.5 ? 1 : 0);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_husky_dog_iso;
},
function(){
const ani_cockatiel_bird_iso = (() => {
  // 黄色い冠羽とオレンジ頬のオカメインコ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.96, OX = 40, OY = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [74, 38, 52], hi = [255, 250, 224]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.6)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#261c26"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.85, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const cream = ramp("#f5efd9", 0.34);
  const greyWing = ramp("#a29c92", 0.44);
  const whitePatch = ramp("#fbf9f0", 0.25);
  const yellow = ramp("#ffe258", 0.34, [132, 82, 24], [255, 254, 198]);
  const crest = ramp("#ffd938", 0.32, [138, 86, 20], [255, 252, 186]);
  const cheek = flat("#f67038");
  const beak = ramp("#726c76", 0.45);
  const foot = ramp("#d99c8e", 0.38);
  const wood = ramp("#8b5a34", 0.5);
  const eye = flat("#1f1622");
  const BASE = Rz(-Math.PI / 4 + 0.3);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const headBob = Math.sin(ph * 2) * 3.0;
    const crestPop = (Math.sin(ph) * 0.5 + 0.5) * 3.8;
    const tailSway = Math.sin(ph) * 2.4;

    S.rot(BASE, [0, 0, 0]);

    // 1. Rustic wooden isometric perch branch running diagonally under bird's feet
    S.ln(() => {
      S.chain([[-20, 1.5, 13.5], [0, 1.5, 13.5], [20, 1.5, 13.5]], 3.2, 2.8, wood);
      // Cute pink-tan bird toes gripping branch
      for (const s of [-1, 1]) {
        S.ball([s * 4.5, 3.8, 15.6], 2.0, foot);
        S.ball([s * 3.0, 3.8, 15.8], 1.7, foot);
      }
    });

    // 2. Sleek tapered long tail feathers sloping behind-left under branch
    S.ln(() => {
      S.chain([
        [-4.0, -7.0, 18.0],
        [-9.0, -14.0 + tailSway * 0.4, 10.5],
        [-13.5, -20.5 + tailSway, 2.5]
      ], 4.2, 1.8, greyWing);
    });

    // 3. Plump cream torso with dove-grey wings & signature white shoulder stripe
    S.grp(() => {
      S.rot(mul(BASE, Ry(-0.22)), [0, 0, 27]);
      S.ell(0, -1.5, 27.5, 10.2, 11.4, 14.5, cream);
      // Folded dove-grey wings with bright white outer band
      for (const s of [-1, 1]) {
        S.ell(s * 8.6, -2.5, 27.5, 4.0, 7.6, 12.6, greyWing, (x, y, z) => {
          return y > 0.2 && Math.abs(z - 28.5) < 5.2 && Math.abs(x) > 9.5 ? whitePatch : greyWing;
        });
      }
      S.rot(BASE, [0, 0, 0]);
    });

    // 4. Bobbing sunny yellow head, round coral-orange cheeks, curved beak & perky yellow crest
    const hz = 43.0 + headBob;
    const HM = mul(BASE, Ry(Math.sin(ph * 4) * 0.08));
    S.rot(HM, [2.0, 1.5, hz - 5]);
    S.ln(() => {
      S.ell(2.0, 1.5, hz, 8.8, 8.6, 8.8, yellow);
      // Iconic bright coral-orange round cheek patches
      for (const s of [-1, 1]) {
        S.ell(2.0 + s * 6.8, 5.8, hz - 1.2, 2.2, 3.0, 2.8, cheek);
        // Sparkling dark eyes
        S.ell(2.0 + s * 5.2, 8.4, hz + 1.8, 1.6, 1.6, 1.8, eye);
        S.glint([2.0 + s * 5.2 - 0.5, 9.6, hz + 2.5], WHITE, 18);
      }

      // Cute tiny curved hooked beak
      S.ell(2.0, 10.6, hz - 0.8, 2.2, 3.2, 2.4, beak);
      S.ell(2.0, 12.8, hz - 2.4, 1.3, 1.6, 1.8, beak);

      // Perky yellow crest feathers popping upright rhythmically!
      S.chain([
        [2.0, 3.2, hz + 7.2],
        [2.0, -0.5, hz + 13.5 + crestPop],
        [2.0, -5.8, hz + 17.5 + crestPop * 1.1]
      ], 2.2, 1.0, crest);
      S.chain([
        [2.0, 1.0, hz + 7.5],
        [2.0, -4.2, hz + 12.0 + crestPop * 0.7],
        [2.0, -9.2, hz + 14.0 + crestPop * 0.7]
      ], 1.8, 0.9, crest);
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cockatiel_bird_iso;
},
function(){
const ani_chipmunk_cute_iso = (() => {
  // 縞模様の背中とどんぐりを抱えるシマリス　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.98, OX = 45, OY = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.46, sh = [62, 24, 38], hi = [255, 242, 210]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.26), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#26151e"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat ? () => pat(j / n) : null);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const brown = ramp("#c07038", 0.46);
  const darkStripe = ramp("#3b221e", 0.52);
  const creamStripe = ramp("#f7ecda", 0.3);
  const belly = ramp("#f2dec0", 0.32);
  const nut = ramp("#c68038", 0.42);
  const cap = ramp("#6e4226", 0.48);
  const earIn = ramp("#f09ea0", 0.34);
  const eye = flat("#201420");
  const nose = flat("#4a2626");
  const BASE = Rz(-Math.PI / 4 + 0.35);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const chew = Math.sin(ph * 3);
    const puff = 1 + Math.max(0, chew) * 0.1;
    const tailSway = Math.sin(ph) * 6.5;
    const nibbleZ = Math.sin(ph * 3) * 1.8 + Math.sin(ph) * 0.5;

    S.rot(BASE, [0, 0, 0]);

    // 1. Big bushy curved brown tail swaying outward behind-left
    S.ln(() => {
      S.chain([
        [-5.0, -11.0, 7.5],
        [-17.0, -11.5, 11.5],
        [-25.0 + tailSway * 0.45, -7.5, 20.5],
        [-25.8 + tailSway, -4.0, 31.5],
        [-22.0 + tailSway * 1.15, -1.5, 38.0]
      ], 5.6, 6.2, brown, u => (u > 0.3 && u < 0.7 ? darkStripe : brown));
    });

    // 2. Plump body with iconic crisp dark-and-white dorsal chipmunk stripes
    S.grp(() => {
      const backStripe = (x, y, z) => {
        if (y > 6.0 && Math.abs(x) < 7.2) return belly;
        if (y < 3.5) {
          const ax = Math.abs(x);
          if (ax < 1.8) return darkStripe;
          if (ax < 4.5) return creamStripe;
          if (ax < 7.2) return darkStripe;
        }
        return brown;
      };
      S.ell(0, -2.5, 16.0, 11.4, 11.8, 13.0, brown, backStripe);
      S.ell(0, 1.5, 22.0, 9.8, 9.6, 10.0, brown, backStripe);
      // Seated cute feet
      for (const s of [-1, 1]) {
        S.ell(s * 6.5, 4.5, 3.2, 4.2, 6.0, 2.8, brown);
      }
    });

    // 3. Cute nibbling paws holding a glossy acorn in front!
    S.ln(() => {
      const az = 21.5 + nibbleZ;
      S.ell(0, 13.0, az, 4.6, 4.2, 5.2, nut, (x, y, z) => (z > az + 1.5 ? cap : nut));
      for (const s of [-1, 1]) {
        S.ball([s * 4.5, 11.8, az + 0.2], 3.0, belly);
      }
    });

    // 4. Adorable round head with chubby stuffed cheeks ("mogumogu") & striped face
    const hz = 35.8 + chew * 0.35;
    S.ln(() => {
      const facePat = (x, y, z) => {
        if (y > 5.0 && Math.abs(x) < 1.8 && z > hz + 3.5) return darkStripe;
        if (y > 6.5 && Math.abs(x) > 5.5 && Math.abs(z - hz) < 1.5) return darkStripe;
        return brown;
      };
      S.ell(0, 2.0, hz, 11.8, 10.8, 10.2, brown, facePat);
      // Chubby puffed cream cheek pouches!
      for (const s of [-1, 1]) {
        S.ell(s * 8.2, 6.5, hz - 3.6, 5.6 * puff, 5.0 * puff, 4.6, belly);
      }
      S.ell(0, 12.2, hz - 2.6, 2.0, 1.8, 1.5, nose);

      // Cute small rounded ears
      for (const s of [-1, 1]) {
        S.ell(s * 8.0, 0.2, hz + 9.2, 3.6, 2.8, 4.6, brown, (x, y, z) => (y > 1.2 && Math.abs(x - s * 8.0) < 2.0 ? earIn : brown));
      }

      // Bright dark bead eyes
      for (const s of [-1, 1]) {
        S.ell(s * 5.2, 11.0, hz + 1.2, 2.3, 1.7, 2.4, eye);
        S.glint([s * 5.2 - 0.7, 12.4, hz + 2.2], WHITE, 18);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chipmunk_cute_iso;
},
function(){
const ani_arctic_fox_iso = (() => {
  // 雪のように白いふわふわのホッキョクギツネ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.96, OX = 42, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.36, sh = [104, 118, 168], hi = [255, 255, 255]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.35), mix(hi, 0.72)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#32324c"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
    },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    },
    star(p, r, c = hex("#bfe6ff")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const snow = ramp("#f4f7fc", 0.36);
  const fluff = ramp("#fbfdff", 0.28);
  const earBack = ramp("#e8edf8", 0.4);
  const eye = flat("#24243c");
  const nose = flat("#262034");
  const BASE = Rz(-Math.PI / 4 + 0.35);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph * 2) * 0.65;
    const sway = Math.sin(ph) * 2.8;

    S.rot(BASE, [0, 0, 0]);

    // 1. Cozy curled-up snowy winter body
    S.grp(() => {
      S.ell(0, -3.5, 13.5, 13.5, 14.0, 11.2 + breath * 0.4, snow);
      S.ell(0, 2.5, 20.5 + breath * 0.3, 11.0, 10.6, 10.0, fluff);
    });

    // 2. Huge luxuriously fluffy white tail wrapping gracefully around front!
    S.ln(() => {
      S.chain([
        [-7.5, -12.0, 9.0],
        [-19.5 + sway * 0.4, -7.0, 13.0],
        [-17.5 + sway * 0.7, 6.0, 10.5],
        [-4.5 + sway, 14.5, 9.0],
        [8.5 + sway * 1.1, 13.5, 9.5 + Math.sin(ph) * 1.4],
        [15.5 + sway, 8.5, 12.5 + Math.sin(ph) * 2.0]
      ], 7.4, 5.2, fluff);
    });

    // 3. Cute snowy head with small rounded arctic ears & serene dark eyes
    const hz = 32.5 + breath * 0.8;
    S.ln(() => {
      S.ell(0, 3.0, hz, 13.2, 12.0, 10.6, snow);
      S.ell(-9.5, 4.5, hz - 2.6, 5.0, 4.8, 4.8, fluff);
      S.ell(9.5, 4.5, hz - 2.6, 5.0, 4.8, 4.8, fluff);
      // Cute tapered fox snout
      S.ell(0, 13.0, hz - 3.2, 5.4, 5.8, 4.2, fluff);
      S.ell(0, 18.2, hz - 2.2, 2.0, 1.7, 1.5, nose);

      // Iconic small rounded arctic fox ears with crisp shaded backs
      for (const s of [-1, 1]) {
        S.ell(s * 8.6, 1.0, hz + 9.2, 4.3, 3.2, 5.2, earBack);
        S.ell(s * 8.6, 2.3, hz + 9.0, 2.4, 1.6, 3.2, snow);
      }

      // Gentle sparkling dark eyes
      for (const s of [-1, 1]) {
        S.ell(s * 5.2, 13.0, hz + 0.6, 2.5, 1.8, 2.6, eye);
        S.glint([s * 5.2 - 0.8, 14.3, hz + 1.6], WHITE, 18);
      }
    });

    S.end();
    S.tw(t, 8, [16, 10, 42], hex("#bfe6ff"));
    S.tw(t, 30, [-18, -2, 34], hex("#dff4ff"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_arctic_fox_iso;
},
function(){
const ani_snow_crab_iso = (() => {
  // 朱色の甲羅と長い脚のズワイガニ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.73, OX = 40, OY = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.48, sh = [74, 16, 36], hi = [255, 224, 178]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2c131d"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.95, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const shell = ramp("#f05432", 0.44);
  const bright = ramp("#ff864c", 0.36);
  const legMat = ramp("#e84c2c", 0.46);
  const belly = ramp("#ffe8cc", 0.3);
  const eye = flat("#1e121a");
  const BASE = Rz(-Math.PI / 4);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const snip = (Math.sin(ph * 2) * 0.5 + 0.5) * 3.0;

    S.rot(BASE, [0, 0, 0]);

    // 1. Four pairs of long slender arched snow-crab walking legs rippling rhythmically
    S.ln(() => {
      for (const s of [-1, 1]) {
        const defs = [
          [5.0, 17.5, 16.5, 27.5, 3.5, 0.0],
          [0.0, 19.5, 17.5, 30.5, -3.5, 1.1],
          [-4.5, 18.0, 16.5, 28.0, -10.5, 2.2],
          [-8.0, 14.5, 14.5, 22.0, -16.5, 3.3]
        ];
        for (const [y0, kx, kz, fx, fy, offset] of defs) {
          const w = Math.sin(ph + offset) * 1.8;
          S.chain([
            [s * 9.0, y0, 10.0 + bob],
            [s * kx, y0 - 1.5, kz + bob + w * 0.6],
            [s * fx, fy, 1.0 + Math.max(0, w)]
          ], 2.0, 1.15, legMat);
        }
      }
    });

    // 2. Domed bright vermilion carapace shell with subtle shell grooves
    S.grp(() => {
      S.ell(0, 0, 11.5 + bob, 13.0, 10.4, 7.2, shell, (x, y, z) => {
        if (z < 9.0 + bob) return belly;
        if (Math.abs(x) < 2.0 && Math.abs(y) < 5.0 && z > 16.0 + bob) return bright;
        if (Math.abs(Math.abs(x) - 5.5) < 1.1 && Math.abs(y) < 4.5 && z > 14.5 + bob) return bright;
        return shell;
      });
    });

    // 3. Cute protruding dark eyestalks at front of shell
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.chain([[s * 3.8, 8.8, 15.0 + bob], [s * 4.5, 11.2, 19.2 + bob]], 1.2, 1.1, shell);
        S.ball([s * 4.5, 11.5, 20.2 + bob], 1.8, eye);
        S.glint([s * 4.5 - 0.5, 12.8, 21.0 + bob], WHITE, 18);
      }
    });

    // 4. Two proud raised articulated pincer claws snipping ("chokichoki")!
    S.ln(() => {
      for (const s of [-1, 1]) {
        const up = s === -1 ? Math.sin(ph) * 2.2 : -Math.sin(ph) * 2.2;
        S.chain([
          [s * 9.5, 6.2, 11.5 + bob],
          [s * 18.2, 7.5, 19.5 + bob + up * 0.5],
          [s * 17.0, 8.5, 28.0 + bob + up]
        ], 2.4, 2.7, shell);
        // Chunky pincer palm held high
        S.ell(s * 15.4, 8.5, 31.0 + bob + up, 4.6, 3.6, 4.2, bright);
        // Upper fixed claw finger + animated lower jaw snipping
        S.chain([
          [s * 13.8, 8.5, 34.4 + bob + up],
          [s * (10.5 - snip * 0.35), 8.5, 39.2 + bob + up + snip * 0.8]
        ], 2.1, 1.1, shell);
        S.chain([
          [s * 11.8, 8.5, 29.8 + bob + up],
          [s * (8.0 + snip * 0.35), 8.5, 32.0 + bob + up - snip * 0.9]
        ], 1.9, 1.0, belly);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_snow_crab_iso;
},
function(){
const ani_swallowtail_butterfly_iso = (() => {
  // 黒筋と青赤の紋を持つアゲハチョウ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.67, OX = 40, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.42, sh = [56, 36, 56], hi = [255, 252, 224]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.42), abgr(b), mix(hi, 0.28), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#221b28"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.85, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    line(p, q, c, tol = 22) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (free(x, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x, y, c);
        }
      });
    },
    star(p, r, c = hex("#fff2a8")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const wingCream = ramp("#f5ea98", 0.34);
  const vein = flat("#2c2432");
  const blueSpot = flat("#48a0f0");
  const redSpot = flat("#ea3e4c");
  const body = ramp("#3c3542", 0.5);
  const TILT = mul(Rz(-Math.PI / 4), Rx(-0.46));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 0.62 + 0.16; // graceful opening & closing wing angle
    const hoverZ = Math.sin(ph - 0.7) * 4.2;

    S.rot(TILT, [0, 0, hoverZ]);

    // 1. Segmented dark thorax, head (upper, -Y) & abdomen (lower, +Y) + delicate curved antennae
    S.ln(() => {
      S.chain([[0, 13.5, hoverZ], [0, 0.0, hoverZ], [0, -10.5, hoverZ]], 2.5, 2.9, body);
      S.ball([0, -12.8, hoverZ + 0.6], 3.1, body);
      S.line([-1.2, -15.0, hoverZ + 1.4], [-7.5, -23.5, hoverZ + 5.8], INK, 30);
      S.line([1.2, -15.0, hoverZ + 1.4], [7.5, -23.5, hoverZ + 5.8], INK, 30);
    });

    // 2. Hinged 3D flapping forewings (upper, -Y) & hindwings (lower, +Y) with black veins, blue crescents & red eyespots
    for (const s of [-1, 1]) {
      const WM = mul(TILT, Ry(s * -flap));
      S.rot(WM, [0, 0, hoverZ]);

      S.ln(() => {
        // Upper sweeping cream forewing with crisp radial black veins & border band
        S.ell(s * 17.5, -8.5, hoverZ + 0.2, 17.6, 11.2, 1.35, wingCream, (x, y) => {
          const ax = Math.abs(x);
          const dy = y + 8.5;
          const r = Math.hypot((ax - 17.5) / 17.6, dy / 11.2);
          if (r > 0.85) return vein;
          if (ax < 6.8) return vein;
          const a = Math.atan2(dy, ax - 2.0);
          if (Math.abs(Math.sin(a * 6.5)) < 0.14) return vein;
          return wingCream;
        });

        // Lower scalloped hindwing with sapphire blue crescents & ruby red eyespots
        S.ell(s * 12.2, 9.2, hoverZ, 12.8, 12.0, 1.3, wingCream, (x, y) => {
          const ax = Math.abs(x);
          const dy = y - 9.2;
          const r = Math.hypot((ax - 12.2) / 12.8, dy / 12.0);
          // Signature red eyespot near inner lower edge
          if (Math.hypot(ax - 7.8, y - 16.8) < 3.0) return redSpot;
          // Sapphire-blue crescent band along trailing outer edge
          if (r > 0.6 && r < 0.85 && y > 10.5) return blueSpot;
          if (r > 0.85) return vein;
          const a = Math.atan2(dy, ax - 2.0);
          if (Math.abs(Math.sin(a * 5.0)) < 0.14) return vein;
          return wingCream;
        });

        // Iconic slender swallowtail streamer tip trailing downward
        S.chain([
          [s * 10.2, 19.5, hoverZ],
          [s * 12.8, 26.8, hoverZ]
        ], 1.7, 1.0, body);
      });
    }

    S.end();
    S.tw(t, 6, [25, -14, hoverZ + 12], hex("#fff2a0"));
    S.tw(t, 28, [-24, 6, hoverZ + 10], hex("#bfe8ff"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_swallowtail_butterfly_iso;
}
]);

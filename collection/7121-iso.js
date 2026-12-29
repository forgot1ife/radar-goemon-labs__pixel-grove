window.pixelBatch("7121-iso",[
function(){
const finger_cot_protector_iso = (() => {
  // 指先を守る白い医療用指サック　12fps・36コマ（アイソメトリック立体）
  // くるりと縁が巻かれた乳白色ゴム指サックに白い光沢が曲線に沿ってきらめき、軽く弾む。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [70, 74, 108], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.45), mix(b, L, 0.85)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#cbf5ff")]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const latex = ramp("#edf0f7", 0.34), latexRim = ramp("#e1e6f2", 0.42), innerDk = ramp("#a5acc2", 0.5);
  const shineW = flat("#ffffff"), shineC = flat("#e0f7ff");

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const bob = Math.abs(Math.sin(a)) * 4.5;
    const sweep = -6 + ((t % N) / N) * 34;
    const tilt = Math.sin(a) * 0.08;
    const M = mul(Rz(-0.785), Ry(0.32 + tilt));

    const bodyPat = (x, y, z) => {
      if (x - y < -2.6 && x - y > -7.2 && Math.abs(z - sweep) < 3.4) return shineW;
      if (x - y < -3.0 && x - y > -6.4 && z > -2 && z < 23) return shineC;
      return latex;
    };

    S.line_(() => {
      S.rot(M, [0, 0, 8], [0, 0, bob]);
      // 下端のくるりと巻かれた厚いゴムの縁（トーラス輪）
      S.grp(() => {
        for (let i = 0; i < 16; i++) {
          const th = i * Math.PI / 8;
          S.ell(Math.cos(th) * 11.2, Math.sin(th) * 11.2, -2.0, 3.6, 3.6, 3.2, latexRim);
        }
        S.cyl(0, 0, -4.2, -1.5, 9.2, 8.8, innerDk);
      });
      // 滑らかに細まる乳白色ゴムの指筒と丸い指先ドーム
      S.grp(() => {
        S.cyl(0, 0, -1.0, 17.5, 11.2, 9.4, latex, bodyPat);
        S.ell(0, 0, 17.5, 9.4, 9.4, 10.6, latex, bodyPat);
      });
      S.end();
    });

    S.rot(M, [0, 0, 8], [0, 0, bob]);
    if (t >= 14 && t <= 22) S.star([-5, 6, 17.5], 3);
    if (t >= 26 && t <= 33) S.star([-8, 5, 2.0], 2);
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return finger_cot_protector_iso;
},
function(){
const convection_tank_loop_iso = (() => {
  // 赤青の水が巡る対流実験水槽　12fps・36コマ（アイソメトリック立体）
  // 透明水槽の左下から赤い温水が上昇し、右下の青い冷水が沈み込む循環渦が滑らかに回り続ける。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 52], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const baseG = ramp("#4d5368", 0.52), frameS = ramp("#8b9cb5", 0.48), glassGlare = flat("#e8fbff");
  const waterTint = ramp("#b4e3ff", 0.3);
  const hotR = ramp("#f03e3e", 0.38), warmO = ramp("#f78b36", 0.36), midP = ramp("#9d62e8", 0.38), coldB = ramp("#2b82f2", 0.44);
  const heatGlow = flat("#ff6b4a"), iceCol = ramp("#8ce0ff", 0.32);

  function loopPoint(u) {
    // 左下で赤が上昇→上面を右へ→右下で青が沈み込み→底を左へ戻る滑らかな循環軌道
    const ang = u * Math.PI * 2;
    const s = -Math.sin(ang); // 画面左から上へ時計回り
    const c = -Math.cos(ang);
    return [s * 9.8, -s * 4.2, 11.2 + c * 8.2];
  }

  function loopMat(u) {
    if (u < 0.28 || u > 0.88) return hotR;
    if (u < 0.42) return warmO;
    if (u < 0.52) return midP;
    return coldB;
  }

  function build(t, S) {
    const phase = t / N;

    // 実験台ベースと左右の加熱源・冷却源
    S.box(0, 0, -2.5, 16.4, 9.8, 2.2, baseG);
    S.box(-8.8, 0, 0.2, 5.2, 7.6, 0.85, hotR, () => heatGlow);
    S.box(8.8, 0, 0.2, 5.2, 7.6, 0.85, iceCol);

    // 水槽内の赤い温水＆青い冷水循環ループ（ガラスの中を鮮やかに巡る！）
    const nDrops = 16;
    for (let i = 0; i < nDrops; i++) {
      const u = (phase + i / nDrops) % 1;
      const [px, py, pz] = loopPoint(u);
      const rad = 2.65 + Math.sin(u * Math.PI * 4) * 0.35;
      S.ell(px, py, pz, rad, rad * 0.9, rad, loopMat(u));
    }
    // 渦の中心を補う淡い対流コア
    for (let i = 0; i < 8; i++) {
      const u = (phase + i / 8 + 0.06) % 1;
      const [px, py, pz] = loopPoint(u);
      S.ell(px * 0.55, py * 0.55 + 1.8, 11.2 + (pz - 11.2) * 0.55, 2.1, 1.8, 2.1, loopMat(u));
    }

    // 透明な四角いガラス水槽フレームと斜め反射線（中身は null で透過表示）
    S.line_(() => {
      const W = 15.2, D = 8.4, Z0 = 0.8, Z1 = 21.8;
      // 四隅の銀枠支柱
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        S.box(sx * W, sy * D, (Z0 + Z1) / 2, 0.92, 0.92, (Z1 - Z0) / 2, frameS);
      }
      // 上縁・底縁の枠
      for (const z of [Z0, Z1]) {
        S.box(0, D, z, W + 0.2, 0.9, 0.85, frameS);
        S.box(0, -D, z, W + 0.2, 0.9, 0.85, frameS);
        S.box(W, 0, z, 0.9, D + 0.2, 0.85, frameS);
        S.box(-W, 0, z, 0.9, D + 0.2, 0.85, frameS);
      }
      // 水面ラインとガラスの斜めハイライト筋
      S.box(0, 0, 11.4, W - 0.8, D - 0.8, 10.2, waterTint, (x, y, z, _i, nz) => {
        if (nz > 0.5 && (Math.abs(x) > W - 2.2 || Math.abs(y) > D - 2.0)) return waterTint;
        if (y > D - 1.1 && Math.abs(x + z * 0.65 - 6.0) < 1.2) return glassGlare;
        if (y > D - 1.1 && Math.abs(x + z * 0.65 + 7.5) < 0.8) return glassGlare;
        if (x > W - 1.1 && Math.abs(y + z * 0.6 - 7.5) < 0.9) return glassGlare;
        return null;
      });
    });
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
return convection_tank_loop_iso;
},
function(){
const bicycle_courier_youth_iso = (() => {
  // 赤い配達鞄の自転車メッセンジャー　12fps・36コマ（アイソメトリック立体）
  // 黄色いヘルメットと斜め掛けの赤い防水バッグの青年が、帽子つばをきゅっと直して元気よく弾む。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  const helmY = ramp("#f7c832", 0.44), helmSlot = ramp("#3b3545", 0.4);
  const bagR = ramp("#df3333", 0.5), bagStrap = ramp("#3b3442", 0.48), buckle = ramp("#e8eaef", 0.3);
  const shirt = ramp("#35a8a0", 0.46), shorts = ramp("#3d4b69", 0.5), skin = ramp("#f4c49c", 0.38);
  const hair = ramp("#5b3a2c", 0.48), shoe = ramp("#f0f2f7", 0.36), eye = ramp("#251728", 0.2), cheek = ramp("#f28b93", 0.3);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    // 元気よく小さく2回弾む
    const hop = Math.abs(Math.sin(a * 2)) * 2.8;
    // 右手で帽子つばをきゅっと直すモーション
    const raise = (t >= 6 && t <= 22) ? Math.sin(((t - 6) / 16) * Math.PI) : 0;
    const brimTip = raise > 0.45 ? 0.08 : 0;

    S.line_(() => {
      // 両足とスニーカー
      for (const sx of [-1, 1]) {
        S.box(sx * 3.4, sx * 0.6, -2.2 + hop * 0.3, 2.4, 3.6, 2.1, shoe);
        S.cyl(sx * 3.4, 0, -0.5 + hop * 0.3, 9.2 + hop * 0.8, 2.5, 2.9, shorts);
      }

      // 上半身ジャケット＆斜め掛けストラップ
      S.grp(() => {
        S.ell(0, 0, 14.8 + hop, 7.6, 6.2, 8.2, shirt, (x, y, z) => {
          if (y > 2.2 && Math.abs((x * 0.9 + (z - 14.8 - hop))) < 2.1) return bagStrap;
          return shirt;
        });
      });

      // 赤い防水メッセンジャーバッグ（背中〜右脇に大きく存在感たっぷり）
      S.grp(() => {
        S.rot(Rz(-0.22), [-7, -3.5, 14 + hop]);
        S.box(-7.5, -2.8, 14.2 + hop, 5.2, 6.8, 7.4, bagR, (_x, y, z) => {
          if (z > 14.8 + hop && z < 16.0 + hop && y > -4 && y < 4) return bagStrap;
          if (z > 14.5 + hop && z < 16.3 + hop && Math.abs(y) < 1.2) return buckle;
          return bagR;
        });
        S.end();
      });

      // 左腕（元気に振る）
      S.rot(Rx(0.25 - Math.sin(a * 2) * 0.25), [-8.4, 0, 18.8 + hop]);
      S.cyl(-8.4, 0, 10.5 + hop, 19.2 + hop, 2.1, 2.3, shirt);
      S.ell(-8.4, 0.5, 9.6 + hop, 2.1, 2.1, 2.0, skin);
      S.end();

      // 右腕（帽子つばをきゅっと直す！）
      S.rot(mul(Rx(0.45 + raise * 1.45), Ry(-raise * 0.35)), [8.2, 0.5, 19.2 + hop]);
      S.cyl(8.2, 0.5, 11.2 + hop, 19.8 + hop, 2.1, 2.3, shirt);
      S.ell(8.2, 0.5, 10.2 + hop, 2.2, 2.2, 2.1, skin);
      S.end();

      // 頭と顔・髪
      S.grp(() => {
        S.ell(0, 0, 27.6 + hop, 7.6, 7.4, 7.2, skin);
        S.ell(0, -1.8, 28.6 + hop, 7.9, 6.8, 6.6, hair);
        // 瞳と頬
        S.ell(-2.4, 7.0, 26.8 + hop, 1.0, 0.9, 1.4, eye);
        S.ell(2.6, 7.0, 26.8 + hop, 1.0, 0.9, 1.4, eye);
        S.ell(-4.2, 6.4, 24.8 + hop, 1.4, 0.9, 0.9, cheek);
        S.ell(4.4, 6.4, 24.8 + hop, 1.4, 0.9, 0.9, cheek);
      });

      // 黄色い自転車ヘルメットとつば（きゅっと角度が動く）
      S.grp(() => {
        S.rot(Rx(brimTip), [0, 0, 31 + hop]);
        S.ell(0, -0.4, 32.0 + hop, 8.8, 8.8, 6.2, helmY, (x, _y, z) => (z > 32.5 + hop && Math.abs(Math.abs(x) - 3.6) < 0.85 ? helmSlot : helmY));
        S.ell(0, 7.6, 30.2 + hop, 7.2, 4.2, 1.35, helmY);
        S.end();
      });
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
return bicycle_courier_youth_iso;
},
function(){
const cotton_grass_tuffets_iso = (() => {
  // 白い綿毛が揺れるワタスゲの穂　12fps・36コマ（アイソメトリック立体）
  // 細い緑の茎の先で三つの真っ白なふわふわ綿玉が涼風に吹かれて揃って大きくたなびく。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 57, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 38, 66], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.42), mix(b, L, 0.85)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.2, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const peat = ramp("#5f4c3c", 0.52), moss = ramp("#4a8c4e", 0.48);
  const stem = ramp("#58b55c", 0.46), leaf = ramp("#72cc62", 0.42);
  const fluff = ramp("#f7f9ff", 0.28), fluffDk = ramp("#dde3f2", 0.34), calyx = ramp("#5e483c", 0.46);

  function drawHead(cx, cy, cz, windX, windY) {
    S.grp(() => {
      // 小さながく片（綿毛の付け根）
      S.ell(cx, cy, cz - 2.6, 2.2, 2.2, 1.8, calyx);
      // ふわふわ重なり合う白い綿毛玉
      S.ell(cx, cy, cz + 0.8, 5.2, 4.8, 4.6, fluff);
      S.ell(cx - 2.8 + windX * 0.5, cy + 1.8 + windY * 0.5, cz + 1.4, 3.6, 3.4, 3.4, fluffDk);
      S.ell(cx + 3.0 + windX, cy - 1.5 + windY, cz + 0.9, 4.2, 3.6, 3.3, fluff);
      S.ell(cx + 1.2 + windX * 1.4, cy + 2.2 + windY, cz + 3.2, 3.4, 3.1, 3.1, fluff);
      S.ell(cx + 4.4 + windX * 1.8, cy - 0.8 + windY, cz + 1.8, 2.5, 2.3, 2.2, fluff);
    });
  }

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const gust = 0.5 + 0.5 * Math.sin(a); // 大きく涼風になびくサイクル
    const wx = 3.2 + gust * 7.2;
    const wy = -gust * 2.2;

    S.line_(() => {
      // 根元の小さな湿原の苔株
      S.ell(0, 0, -1.2, 11.2, 9.8, 3.2, peat);
      S.ell(-2, 1, 0.8, 8.6, 7.6, 2.2, moss);

      // 周囲に広がる細い葉
      for (const [rz, ry, ln] of [[0.4, 0.72, 10], [-1.3, 0.85, 11], [2.4, 0.76, 9.5], [-2.5, 0.8, 10.5]]) {
        S.rot(mul(Rz(rz), Ry(ry + gust * 0.14)), [0, 0, 1.5]);
        S.ell(ln * 0.5, 0, 1.5, ln * 0.65, 1.4, 0.65, leaf);
        S.end();
      }

      // 3本の細い緑の茎と真っ白なふわふわ綿玉（揃って大きくたなびく）
      const stalks = [
        [-6.2, 3.5, 26.5, 0.92],
        [-1.0, -1.5, 34.5, 1.08],
        [5.8, -3.5, 24.5, 0.88]
      ];
      for (const [bx, by, h, sc] of stalks) {
        const tx = bx + wx * sc;
        const ty = by + wy * sc;
        const mx = bx + wx * sc * 0.32;
        const my = by + wy * sc * 0.32;
        S.chain([[bx, by, 1.0], [mx, my, h * 0.55], [tx, ty, h]], 1.25, 0.95, stem, null, 1.6);
        drawHead(tx, ty, h, wx * 0.25, wy * 0.2);
      }
    });

    // 風に乗って宙へ舞う小さな綿毛の粒
    const u = (t % 18) / 18;
    S.ell(8 + u * 13, -4 - u * 6, 28 + Math.sin(u * Math.PI * 2) * 3, 1.45, 1.45, 1.3, fluff);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
return cotton_grass_tuffets_iso;
},
function(){
const patch_bay_modular_synth_iso = (() => {
  // 色ケーブルが交差するモジュラー盤　12fps・32コマ（アイソメトリック立体）
  // 黒いパネルに銀ジャックと赤青黄のパッチケーブルが弧を描き、LEDがリズムよく交互点滅する。
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 51, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 18, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.2, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  const walnut = ramp("#8c5230", 0.52), panelB = ramp("#2c2d3a", 0.45), panelLine = ramp("#565c72", 0.4);
  const silver = ramp("#cfd7e4", 0.46), knobDk = ramp("#4a5064", 0.48), knobCap = ramp("#dce2ec", 0.3);
  const cabR = ramp("#eb403c", 0.42), cabB = ramp("#2e8bf0", 0.44), cabY = ramp("#f5c636", 0.38);
  const ledOff = ramp("#3b3f4f", 0.4);
  const ledOn = [flat("#ff5a5f"), flat("#5ef29a"), flat("#ffd84a"), flat("#5cd8ff")];

  function quadArc(p0, p1, popY, dipZ) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, m = 1 - u;
      pts.push([
        m * p0[0] + u * p1[0],
        m * p0[1] + u * p1[1] + Math.sin(u * Math.PI) * popY,
        m * p0[2] + u * p1[2] - Math.sin(u * Math.PI) * dipZ
      ]);
    }
    return pts;
  }

  function build(t, S) {
    const step = Math.floor(t / 4) % 4;
    const alt = (t >> 2) % 2;

    S.line_(() => {
      // 木製サイドパネル付きの黒い立体モジュラー筐体
      S.box(0, -1.0, 11.2, 16.5, 6.2, 12.6, panelB, (x, y, z) => {
        if (Math.abs(x) > 14.5) return walnut;
        if (y > 4.6 && (Math.abs(x + 5.0) < 0.45 || Math.abs(x - 5.0) < 0.45 || Math.abs(z - 12.6) < 0.45)) return panelLine;
        return panelB;
      });
      // 上段のツマミ群
      for (const kx of [-10.0, 0.0, 10.0]) {
        S.rot(Rx(Math.PI / 2), [kx, 6.2, 18.6]);
        S.cyl(kx, 6.2, 17.5, 20.6, 2.25, 2.0, knobDk);
        S.end();
        S.ell(kx, 7.9, 18.6, 1.35, 0.9, 1.35, knobCap);
      }
      // 中下段の多数の銀ジャック（2行×5列）
      const jacks = [];
      for (const gz of [13.2, 7.8, 3.0]) {
        for (const gx of [-10.6, -5.3, 0, 5.3, 10.6]) {
          jacks.push([gx, 5.4, gz]);
          S.ell(gx, 5.5, gz, 1.45, 0.85, 1.45, silver);
        }
      }

      // リズムよく交互に点滅するLED群
      const leds = [[-10.6, 15.6], [-5.3, 15.6], [0, 15.6], [5.3, 15.6], [10.6, 15.6], [-2.5, 10.5], [2.5, 10.5]];
      for (let i = 0; i < leds.length; i++) {
        const active = (i < 5) ? ((i % 4 === step) || (i === 4 && step === 0)) : ((i % 2) === alt);
        S.ell(leds[i][0], 5.6, leds[i][1], 1.15, 0.85, 1.15, active ? ledOn[i % 4] : ledOff);
      }

      // 赤・青・黄の3本が立体的に交差する弓なりパッチケーブル
      const sway = Math.sin(t * Math.PI * 2 / N) * 0.8;
      const cRed = quadArc([-10.6, 6.2, 13.2], [5.3, 6.2, 3.0], 10.2 + sway, 4.2);
      const cBlue = quadArc([-5.3, 6.2, 3.0], [10.6, 6.2, 13.2], 8.6 - sway, 2.2);
      const cYel = quadArc([0, 6.2, 7.8], [10.6, 6.2, 3.0], 6.4, 5.4);
      const cRed2 = quadArc([-10.6, 6.2, 7.8], [-5.3, 6.2, 13.2], 5.8, 1.5);

      S.chain(cBlue, 1.15, 1.15, cabB, null, 1.35);
      S.chain(cRed, 1.25, 1.25, cabR, null, 1.35);
      S.chain(cYel, 1.15, 1.15, cabY, null, 1.35);
      S.chain(cRed2, 1.0, 1.0, cabR, null, 1.35);
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
return patch_bay_modular_synth_iso;
},
function(){
const iced_jasmine_flower_tea_iso = (() => {
  // 白い花が浮かぶ冷たいジャスミン茶　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 28, 62], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, v) {
      const mv = v || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + mv[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + mv[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + mv[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#d8f6ff")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c); } },
    dot(p, c, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 4 : tol), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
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
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.5)) { c = lin[j]; break; }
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
    for (const d of stamps) {
      const i = d[1] * size + d[0];
      if (!col[i] || dep[i] <= d[2]) put(d[0], d[1], d[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#72b3d4", 0.48), glassLit = ramp("#9cd2ec", 0.36), glassHi = flat("#dcf4ff");
  const glassW = flat("#ffffff"), glassRim = ramp("#5f9ec0", 0.44);
  const tea = ramp("#e6a832", 0.44), teaDeep = ramp("#b86e18", 0.48), teaTop = ramp("#f5ca5a", 0.25);
  const teaBrite = flat("#fff4c4"), leaf = ramp("#537632", 0.45);
  const ice = ramp("#bce9f8", 0.38), petal = ramp("#dde8f2", 0.34), pollen = ramp("#f5c62a", 0.28);
  const dropC = flat("#e0f6ff"), dropS = flat("#5e95b5"), spkC = hx("#c4f0ff"), goldC = hx("#ffe885");

  function drawFlower(fx, fy, fz, ang, sc) {
    S.grp(() => {
      for (let i = 0; i < 5; i++) {
        const a = ang + i * (Math.PI * 2 / 5);
        const px0 = fx + Math.cos(a) * 3.1 * sc;
        const py0 = fy + Math.sin(a) * 3.1 * sc;
        S.ell(px0, py0, fz, 2.0 * sc, 2.0 * sc, 0.95 * sc, petal);
      }
      S.ell(fx, fy, fz + 0.65, 1.5 * sc, 1.5 * sc, 1.0 * sc, pollen);
    }, true);
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const ripple = Math.sin(ph * 2);

    // 1. ガラスのC字取っ手（右奥側 +x, -y）
    S.line_(() => {
      S.chain([
        [10.2, -10.2, 31.0], [15.8, -15.8, 29.8], [18.6, -18.6, 22.5],
        [17.4, -17.4, 14.0], [12.0, -12.0, 10.6]
      ], 2.4, 2.2, glass, 2.1);
      S.glint([15.2, -15.2, 31.4], glassW[0]);
      S.glint([17.6, -17.6, 26.8], glassW[0]);
    });

    // 2. 分厚い透明ガラス底台
    S.grp(() => {
      S.cyl(0, 0, 0, 3.6, 13.5, 14.8, glass, (x, y, z, i, nz) => {
        if (nz > 0.5) return glassLit;
        const ang = x - y;
        if (ang > -11 && ang < -6) return glassHi;
        if (ang > 9 && ang < 13) return glassRim;
        return z < 1.3 ? glassRim : glass;
      });
    });

    // 3. 淡い黄金色のジャスミン茶の胴体（透明ガラスの外縁と広い黄金色のお茶）
    const bubbles = [];
    for (let b = 0; b < 4; b++) {
      const bz = 7.0 + ((t * 0.6 + b * 5.8) % 21.0);
      const ba = 0.65 + b * 0.58;
      bubbles.push([Math.cos(ba) * 14.5, Math.sin(ba) * 14.5, bz]);
    }
    const teaPat = (x, y, z, i, nz) => {
      if (nz > 0.45) {
        const rr = Math.hypot(x, y);
        const w = Math.sin(rr * 0.65 - ph * 2);
        if (rr > 12.6) return glassLit;
        if (Math.abs(rr - (4.5 + (t % 24) * 0.35)) < 0.7) return teaBrite;
        return w > 0.48 ? teaBrite : teaTop;
      }
      const scrX = x - y;
      if (scrX > -12.6 && scrX < -10.8 && z > 8 && z < 28) return glassW;
      if (scrX > 10.8 && scrX < 12.2 && z > 10 && z < 26) return glassHi;
      const rr2 = x * x + y * y;
      if (scrX * scrX > rr2 * 1.54 && rr2 > 121) return scrX < 0 ? glassHi : glassLit;
      // 沈んだ茶葉
      if (z < 9.5 && z > 5.0 && ((x > -4 && x < 2 && y > 6 && y < 12) || (x > 6 && x < 12 && y > -2 && y < 4))) return leaf;
      // 昇る気泡
      for (let b = 0; b < 4; b++) {
        const bp = bubbles[b];
        if (Math.abs(z - bp[2]) < 0.85 && Math.abs(x - bp[0]) < 1.1 && Math.abs(y - bp[1]) < 1.1) return teaBrite;
      }
      // 結露の水滴
      if ((Math.abs(x - 10) < 0.8 && Math.abs(y - 9) < 0.8 && Math.abs(z - 17) < 0.9) ||
          (Math.abs(x - 5) < 0.8 && Math.abs(y - 14) < 0.8 && Math.abs(z - 12) < 0.9)) return dropC;
      return z < 11.2 ? teaDeep : tea;
    };
    // 2. 淡い黄金色のお茶と丸いピッチャー胴体（重複を省いて高速化）
    S.grp(() => {
      S.ell(0, 0, 15.8, 17.7, 17.7, 13.0, tea, teaPat);
      S.cyl(0, 0, 3.6, 11.0, 14.8, 17.0, tea, teaPat);
      S.cyl(0, 0, 21.5, 30.8, 15.8, 13.8, tea, teaPat);
    });

    // 4. 上部の透明ガラス筒・注ぎ口・リム縁
    const wallPat = (x, y, z, i, nz) => {
      const scrX = x - y;
      if (nz > 0.5) return glassLit;
      if (i) return (scrX < -4) ? glass : glassRim;
      if (scrX > -11.5 && scrX < -9.2) return glassW;
      if (scrX > 9.0 && scrX < 10.8) return glassHi;
      return glass;
    };
    S.grp(() => {
      S.tube(0, 0, 30.2, 39.2, 13.8, 14.2, 1.8, 29.8, glass, wallPat);
      // ガラスの厚い注ぎ口（左手前 -x, +y）
      S.rot(Rz(Math.PI * 0.75), [-10.0, 10.0, 37.8]);
      S.box(-11.4, 11.4, 37.8, 3.6, 2.7, 1.9, glassLit, (x, y, z, i, nz) => nz > 0.4 ? glassW : glassHi);
      S.end();
    });

    // 5. 水面でゆったり回転・揺れる氷2個と白いジャスミン小花2輪
    const bob1 = Math.sin(ph) * 0.7, bob2 = Math.cos(ph) * 0.7;
    const iceA1 = ph, iceR1 = 6.2;
    const ix1 = Math.cos(iceA1) * iceR1, iy1 = Math.sin(iceA1) * iceR1;
    S.line_(() => {
      S.rot(mul(Rz(ph * 0.5 + 0.4), Rx(0.28)), [ix1, iy1, 30.8 + bob1]);
      S.box(ix1, iy1, 30.8 + bob1, 3.2, 3.2, 2.7, ice, (x, y, z, i, nz) => nz > 0.65 ? glassW : ice);
      S.end();
    });

    const iceA2 = ph + Math.PI * 0.96, iceR2 = 6.6;
    const ix2 = Math.cos(iceA2) * iceR2, iy2 = Math.sin(iceA2) * iceR2;
    S.line_(() => {
      S.rot(mul(Rz(-ph * 0.5 + 1.1), Rx(-0.22)), [ix2, iy2, 30.5 + bob2]);
      S.box(ix2, iy2, 30.5 + bob2, 2.7, 2.7, 2.4, ice, (x, y, z, i, nz) => nz > 0.65 ? glassW : ice);
      S.end();
    });

    const flA1 = ph + Math.PI * 0.42, flR1 = 5.4;
    drawFlower(Math.cos(flA1) * flR1, Math.sin(flA1) * flR1, 31.3 + bob2 * 0.8, ph, 1.0);
    const flA2 = ph + Math.PI * 1.48, flR2 = 6.0;
    drawFlower(Math.cos(flA2) * flR2, Math.sin(flA2) * flR2, 31.0 - bob1 * 0.8, -ph + 0.8, 0.86);

    // 浮く小さな白い花びら
    const pa = ph + Math.PI * 1.85;
    S.ell(Math.cos(pa) * 8.6, Math.sin(pa) * 8.6, 30.9 + ripple * 0.3, 1.7, 1.1, 0.5, petal);

    // 6. 冷たい水滴の影ときらめき
    S.dot([10.5, 9.5, 16.0], dropS[0]);
    S.dot([5.5, 14.5, 11.0], dropS[0]);
    S.tw(t, 6, [-12.5, 8.5, 36.0], spkC);
    S.tw(t, 26, [13.5, 5.0, 21.0], goldC);
    // 漂う冷気の小粒
    for (let i = 0; i < 3; i++) {
      const cy = 43.0 + ((t * 0.35 + i * 3.0) % 7.0);
      const a = ph + i * 2.1;
      S.dot([Math.cos(a) * 6.5, Math.sin(a) * 6.5, cy], i === 1 ? WHITE : spkC, 20);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return iced_jasmine_flower_tea_iso;
},
function(){
const airport_baggage_tug_iso = (() => {
  // 荷台を連ねる小さな空港牽引車　12fps・48コマ（真の2:1アイソメ立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 54], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], stamps = [], puffs = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // x軸向き円柱（車輪用）
    wheel(cx, cy, cz, x0, x1, rad, mat, pat) {
      add(4, { c: [cx, cy, cz], q: [cy, cz, x0, x1, rad], r: Math.hypot(rad, (x1 - x0) * 0.5), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffcf56")]); },
    dot(p, c, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 4 : tol), c]); },
    puff(p, r, c) { const s = scr(p[0], p[1], p[2]); puffs.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, uy = oy - q[0], uz = -q[1], r = q[4];
      const A = 2, B = uy + uz, C = uy * uy + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const xa = q[2] - ox, xb = q[3] - ox;
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) { if (xb < lo) return false; s = xb; hnx = 1; hny = 0; hnz = 0; }
      else {
        if (sb < lo) return false; s = sb;
        const y = uy + s, z = uz + s, l = Math.hypot(y, z) || 1;
        hnx = 0; hny = y / l; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const pf of puffs) {
      const px0 = pf[0], py0 = pf[1], r = pf[2], c = pf[3];
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d2 = dx * dx + dy * dy;
        const x = px0 + dx, y = py0 + dy;
        if (d2 <= r * r) put(x, y, c);
        else if (d2 <= (r + 1) * (r + 1) && !buf[y * size + x]) put(x, y, hx("#7b869e"));
      }
    }
    for (const d of stamps) {
      const i = d[1] * size + d[0];
      if (!col[i] || dep[i] <= d[2]) put(d[0], d[1], d[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const yel = ramp("#f5be2c", 0.45), yelLit = ramp("#ffe064", 0.3), darkStripe = flat("#2c2536");
  const blu = ramp("#3070be", 0.48), bluBar = ramp("#5196e0", 0.35), gry = ramp("#6d778c", 0.48);
  const tire = ramp("#2c2938", 0.55), hub = flat("#dce6f5"), hubD = flat("#8592aa");
  const glass = ramp("#8fcdf0", 0.35), seat = ramp("#523a32", 0.5), driver = ramp("#3d76bd", 0.45);
  const bagR = ramp("#d63d44", 0.45), bagT = ramp("#2e9c92", 0.45), bagB = ramp("#9d5a30", 0.48);
  const strap = flat("#ffd97d"), headLight = flat("#fff4a0"), tailLight = flat("#ff4455");
  const beaconOn = flat("#fff09c"), beaconMid = flat("#ff9b2e"), beaconOff = ramp("#e0681e", 0.45);
  const whiteF = flat("#ffffff");

  function drawWheel(cy, r, ang) {
    const wPat = (x, y, z, nx) => {
      if (nx > 0.5) {
        const dy = y - cy, dz = z - r;
        const d = Math.hypot(dy, dz);
        if (d < 1.0) return hub;
        if (d < r * 0.58) {
          const a = Math.atan2(dz, dy) - ang;
          return Math.cos(a * 4) > 0.35 ? hub : hubD;
        }
        return tire;
      }
      return tire;
    };
    S.line_(() => {
      S.wheel(6.6, cy, r, 4.6, 8.6, r, tire, wPat);
      S.wheel(-6.6, cy, r, -8.6, -4.6, r, tire, wPat);
    });
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const bt = (t % 8 < 4) ? 0 : 0.7;
    const bc = ((t + 4) % 8 < 4) ? 0 : 0.7;
    const wAng = t / 12 * Math.PI * 2;

    // 1. 排気の白い小煙（牽引車とカートの間からふわり）
    for (let i = 0; i < 2; i++) {
      const p = ((t + i * 24) % 24) / 24;
      if (p < 0.78) {
        S.puff([6.0, -0.5 - p * 4, 3.0 + p * 8.0], p < 0.4 ? 1 : 2, hx(p < 0.45 ? "#f4f7ff" : "#cfd9ec"));
      }
    }

    // 2. 連結ドローバー
    S.line_(() => {
      S.box(0, -1.5, 4.8 + (bt + bc) * 0.5, 1.4, 3.8, 1.0, gry);
      S.dot([0, -1.5, 5.9 + (bt + bc) * 0.5], hx("#f5be2c"), 10);
    });

    // 3. 青い手荷物カート（右奥 y = -24..-4）
    S.grp(() => {
      // 台車荷台
      S.box(0, -14.0, 5.2 + bc, 7.6, 10.6, 1.8, blu, (x, y, z, nx) => {
        if (nx > 0.5 && z < 5.6 + bc && ((Math.round(y + 30) % 5) === 0)) return whiteF;
        return blu;
      });
      // 前後ブルーフレーム柵
      S.box(0, -24.0, 11.2 + bc, 7.6, 0.8, 5.0, bluBar);
      S.box(0, -4.0, 11.2 + bc, 7.6, 0.8, 5.0, bluBar);
      S.box(0, -14.0, 14.8 + bc, 7.6, 10.4, 0.7, bluBar);
      // コーナー支柱
      for (const sx of [-7.0, 7.0]) {
        for (const sy of [-23.8, -4.2]) {
          S.box(sx, sy, 11.0 + bc, 0.7, 0.7, 4.8, bluBar);
        }
      }
      // 積み上げたスーツケース（赤・ティール・茶革トランク）
      S.line_(() => {
        S.box(-1.2, -10.0, 9.8 + bc, 5.2, 4.4, 3.2, bagR, (x, y) => Math.abs(y + 10.0) > 1.8 && Math.abs(y + 10.0) < 2.8 ? strap : bagR);
        S.box(0.5, -18.5, 10.3 + bc, 5.2, 3.6, 3.7, bagT, (x, y) => Math.abs(y + 18.5) < 0.7 ? whiteF : bagT);
        S.box(0.0, -13.5, 15.8 + bc, 4.8, 4.6, 2.8, bagB, (x, y, z) => {
          if (Math.abs(y + 13.5) > 3.6 && z > 17.6 + bc) return strap;
          if (x > 4.4 && Math.abs(y + 13.5) < 1.8 && Math.abs(z - 15.8 - bc) < 1.2) return headLight;
          return bagB;
        });
      });
    });

    // 4. 黄色い牽引車（左手前 y = +2..+24）
    S.grp(() => {
      // フロント＆リアの黒バンパー
      S.box(0, 23.8, 5.6 + bt, 8.2, 1.3, 2.0, gry);
      S.box(0, 1.8, 5.4 + bt, 8.0, 1.1, 1.8, gry);
      // 下部シャシー＆ボンネット（黄）
      S.box(0, 13.0, 7.6 + bt, 7.8, 10.4, 4.0, yel, (x, y, z, nx, ny) => {
        if (ny > 0.5 && Math.abs(x) > 3.5 && Math.abs(z - 8.6 - bt) < 1.4) return headLight;
        if (ny < -0.5 && Math.abs(x) > 4.0 && Math.abs(z - 8.8 - bt) < 1.2) return tailLight;
        if (nx > 0.5 && z < 6.4 + bt && Math.floor(y + 30) % 4 < 2) return darkStripe;
        if (nx > 0.5 && y > 17 && z > 6.6 + bt && z < 9.5 + bt && Math.floor(z * 2) % 2 === 0) return darkStripe;
        return yel;
      });
      // 丸みある前方鼻先ボンネット上蓋
      S.box(0, 19.0, 11.4 + bt, 7.5, 4.3, 1.1, yelLit);
      // 運転席の内部・椅子・ハンドル・可愛い作業員
      S.box(0, 9.2, 12.6 + bt, 6.2, 5.6, 1.4, seat);
      S.box(0, 7.2, 14.8 + bt, 4.6, 1.4, 2.8, seat);
      S.line_(() => {
        S.box(0, 9.0, 15.6 + bt, 2.4, 2.0, 2.3, driver);
        S.ell(0, 9.0, 19.0 + bt, 2.1, 2.1, 2.1, yelLit); // 黄色いヘルメット
        // フロントガラス（青空反射）
        S.box(0, 14.6, 15.6 + bt, 6.6, 0.7, 4.2, glass, (x, y, z) => (x + z > 18) ? whiteF : glass);
      });
      // ルーフ支柱（4本）＆屋根
      for (const sx of [-6.6, 6.6]) {
        S.box(sx, 14.6, 16.0 + bt, 0.7, 0.8, 4.5, yel);
        S.box(sx, 4.0, 16.0 + bt, 0.7, 0.8, 4.5, yel);
      }
      S.box(0, 9.3, 21.0 + bt, 7.4, 6.2, 1.1, yelLit);
    });

    // 5. 上部の橙色回転灯ビーコン（ぴかぴか光る！）
    const fl = Math.sin(ph * 4);
    const bright = fl > 0.15;
    S.line_(() => {
      S.cyl(0, 9.3, 22.0 + bt, 23.2 + bt, 2.6, 2.6, gry);
      S.cyl(0, 9.3, 23.2 + bt, 26.2 + bt, 2.0, 1.8, bright ? beaconMid : beaconOff, (x, y, z) => bright && z > 24.4 + bt ? beaconOn : (bright ? beaconMid : beaconOff));
      S.ell(0, 9.3, 26.2 + bt, 1.8, 1.8, 1.0, bright ? beaconOn : beaconOff);
    });
    if (fl > 0.1) {
      S.spark([0, 9.3, 28.0 + bt], fl > 0.65 ? 4 : 2, hx("#ffaa33"));
    }

    // 6. 元気に回転する車輪（牽引車4輪・カート4輪）
    drawWheel(19.5, 4.0, wAng);
    drawWheel(6.5, 4.0, wAng);
    drawWheel(-8.0, 3.2, wAng * 1.25);
    drawWheel(-20.0, 3.2, wAng * 1.25);

    // ヘッドライト前のちいさな光粒
    if (t % 6 < 3) {
      S.dot([4.8, 25.8, 6.4 + bt], hx("#fff6a8"), 20);
      S.dot([-4.8, 25.8, 6.4 + bt], hx("#ffe064"), 20);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return airport_baggage_tug_iso;
},
function(){
const obsidian_feather_vortex_iso = (() => {
  // 漆黒の羽根が旋回する影の渦　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [20, 11, 32], L = [232, 200, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#140b1f"), WHITE = hx("#ffffff"), ZAP = hx("#d8a8ff"), ZAP2 = hx("#9d55f0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], bolts = [], sparks = [], dots = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.72, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    bolt(p, q, c) { bolts.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], s[2], c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; bolts = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) put(d[0], d[1], d[3]);
    for (const b of bolts) {
      const a = b[0], q = b[1], c = b[2];
      const n = Math.max(1, Math.abs(q[0] - a[0]), Math.abs(q[1] - a[1]));
      for (let k = 0; k <= n; k++) {
        put(Math.round(a[0] + (q[0] - a[0]) * k / n), Math.round(a[1] + (q[1] - a[1]) * k / n), c);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const windD = ramp("#4a2973", 0.55), windL = ramp("#8b57c7", 0.42), windHi = ramp("#c698f5", 0.3);
  const fea = ramp("#241438", 0.58), feaRim = ramp("#4d2f73", 0.42), quill = flat("#e6d2ff");
  const core = ramp("#3b1763", 0.58), coreGlow = flat("#d4a8ff");

  function drawFeather(cx, cy, cz, yaw, pitch, sc) {
    S.line_(() => {
      S.rot(mul(Rz(yaw), Rx(pitch)), [cx, cy, cz]);
      S.grp(() => {
        const pat = (x, y) => {
          const v = (x - cx) / sc;
          if (Math.abs(v) < 0.7) return quill;
          if (y - cy > 3.2 * sc) return feaRim;
          return fea;
        };
        S.ell(cx, cy - 0.5 * sc, cz, 3.6 * sc, 6.2 * sc, 0.9 * sc, fea, pat);
        S.ell(cx, cy + 4.8 * sc, cz + 0.35, 2.6 * sc, 4.4 * sc, 0.85 * sc, feaRim, pat);
        S.ell(cx, cy - 6.8 * sc, cz - 0.15, 0.85 * sc, 2.8 * sc, 0.75 * sc, quill);
      });
      S.end();
    });
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;

    // 1. 立体的に渦巻く4本の紫風リボン（コンパクトに収めて occ≈82%）
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const r = 17.5 - u * 13.0;
        const a = baseA + u * 2.3;
        const z = 7.5 * (1 - u * 1.4) - 1.5 + Math.sin(u * Math.PI + ph) * 1.0;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, z]);
      }
      S.chain(pts, 1.35, 0.7, (u) => (u > 0.25 && u < 0.78) ? windL : (u <= 0.25 ? windD : windHi), 1.8);
    }

    // 2. 下部の渦巻きリング層（漏斗状の奥行き）
    for (let arm = 0; arm < 3; arm++) {
      const baseA = arm * (Math.PI * 2 / 3) - ph + 0.5;
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const u = k / 7;
        const r = 11.5 - u * 6.8;
        const a = baseA + u * 1.7;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, -8.5 + u * 4.5]);
      }
      S.chain(pts, 1.05, 0.75, windD, 1.8);
    }

    // 3. 漆黒の羽根6枚が3D渦に沿って旋回・傾く（大きめで羽根らしくくっきり）
    const fs = [
      { off: 0.0, r: 13.5, z: 5.5, sc: 1.08, p: 0.35 },
      { off: 1.05, r: 11.6, z: -1.5, sc: 0.96, p: -0.3 },
      { off: 2.1, r: 14.2, z: 3.0, sc: 1.04, p: 0.42 },
      { off: 3.15, r: 11.0, z: 7.5, sc: 0.95, p: -0.38 },
      { off: 4.2, r: 13.8, z: -3.5, sc: 1.04, p: 0.3 },
      { off: 5.25, r: 11.8, z: 2.0, sc: 0.94, p: -0.25 }
    ];
    for (const fe of fs) {
      const a = fe.off - ph;
      const rr = fe.r + Math.sin(ph * 2 + fe.off) * 1.1;
      const zz = fe.z + Math.cos(ph * 2 + fe.off) * 1.2;
      drawFeather(Math.cos(a) * rr, Math.sin(a) * rr, zz, a + Math.PI * 0.5 + 0.3, fe.p, fe.sc);
    }

    // 4. 渦の中心に沈む影の芯（紫のエネルギー球）
    S.line_(() => {
      S.ell(0, 0, -0.5, 5.2, 5.2, 5.0, core, (x, y, z) => {
        const d = Math.hypot(x, y, z + 0.5);
        return d < 2.6 ? coreGlow : core;
      });
    });

    // 5. 吸い込まれる影の粒子
    for (let i = 0; i < 10; i++) {
      const u = (t / N + i / 10) % 1;
      const r = 17.5 * (1 - u * 0.78);
      const a = i * 1.7 + u * 3.8 - ph * 2;
      const z = (1 - u) * 8.5 - 2.5;
      S.dot([Math.cos(a) * r, Math.sin(a) * r, z], i % 2 === 0 ? hx("#eedbff") : hx("#a16ee0"));
    }

    // 6. 芯でぱちりと光る紫電（3方向に分岐するジグザグ放電）
    const sp = t % 12;
    const baseZ = Math.floor(t / 12) * 1.57;
    if (sp < 8) {
      const r = sp < 3 ? 6.5 : sp < 5 ? 8.8 : 5.5;
      for (let b = 0; b < 3; b++) {
        const ba = baseZ + b * 2.09 + (sp % 2) * 0.25;
        let p0 = [0, 0, 0];
        for (let k = 1; k <= 3; k++) {
          const jag = (k % 2 ? 1 : -1) * 1.9;
          const rad = k * r / 3;
          const p1 = [Math.cos(ba) * rad - Math.sin(ba) * jag, Math.sin(ba) * rad + Math.cos(ba) * jag, k * 0.8];
          S.bolt(p0, p1, k === 1 ? WHITE : ZAP);
          p0 = p1;
        }
      }
      S.spark([0, 0, 0.5], sp < 4 ? 2 : 1, ZAP2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return obsidian_feather_vortex_iso;
},
function(){
const floating_market_dawn_iso = (() => {
  // 朝霧に賑わう運河の水上市場　12fps・48コマ（断面付き真の2:1アイソメ立体ジオラマ）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 48], L = [255, 240, 210];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], puffs = [], dots = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    // x方向の切妻屋根（三角柱）
    roofX(x0, x1, cy, hw, z0, h, mat, pat) {
      const pl = [
        1, 0, 0, x1, -1, 0, 0, -x0,
        0, 0, -1, -z0,
        0, h, hw, h * cy + hw * (z0 + h),
        0, -h, hw, -h * cy + hw * (z0 + h)
      ];
      // normalize tilted planes
      const ln = Math.hypot(h, hw);
      pl[12] /= ln; pl[13] /= ln; pl[14] /= ln; pl[15] /= ln;
      pl[16] /= ln; pl[17] /= ln; pl[18] /= ln; pl[19] /= ln;
      const [c, r] = bounds([[x0, cy - hw, z0], [x1, cy + hw, z0 + h]]);
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    mist(p, r, c) { const s = scr(p[0], p[1], p[2]); puffs.push([s[0], s[1], r, c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], s[2], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; puffs = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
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
    for (const pf of puffs) {
      const cx0 = pf[0], cy0 = pf[1], r = pf[2], c = pf[3];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r + 1 && ((dx + dy + cx0) & 1) === 0) put(cx0 + dx, cy0 + dy, c);
      }
    }
    for (const d of dots) put(d[0], d[1], d[3]);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const river = ramp("#33947e", 0.48), riverD = ramp("#1f5956", 0.52), foam = flat("#b8ebd0");
  const sunRip = flat("#ffe8a0"), earth = ramp("#613b27", 0.52), grass = ramp("#4a8a4e", 0.46);
  const wood = ramp("#8a5233", 0.48), roof = ramp("#b04f32", 0.45), awn = ramp("#d96545", 0.4);
  const awnW = flat("#fff0d4"), winLit = flat("#ffd97d"), leaf = ramp("#3b7c4f", 0.48);
  const hat = ramp("#e0ba66", 0.35), coat = ramp("#486ca8", 0.45);
  const mango = ramp("#f7c736", 0.3), redF = ramp("#e04646", 0.4), lime = ramp("#6dc24a", 0.38);
  const dragon = ramp("#e84a7f", 0.38), melon = ramp("#3b8f42", 0.45), orange = ramp("#f08c32", 0.38);

  function drawBoat(cx, cy, bob, dir, mode) {
    const z0 = 0.8 + bob;
    S.line_(() => {
      // 湾曲した木造小舟（y軸向き）
      S.ell(cx, cy, z0, 3.0, 7.6 * (mode === 3 ? 0.72 : 1), 1.6, wood, (x, y, z) => z > z0 + 0.5 ? riverD : wood);
      S.ell(cx, cy, z0 + 1.0, 2.3, 6.4 * (mode === 3 ? 0.72 : 1), 0.7, wood);
      // 船頭の体と三角の麦わら笠
      const vy = cy - 3.6 * dir * (mode === 3 ? 0.65 : 1);
      S.cyl(cx, vy, z0 + 1.0, z0 + 3.4, 1.3, 1.0, coat);
      S.cyl(cx, vy, z0 + 3.4, z0 + 5.6, 2.8, 0.3, hat);
      // 色とりどりの果物山
      if (mode === 1) {
        S.ell(cx - 0.8, cy + 1.8 * dir, z0 + 2.1, 1.8, 1.8, 1.5, mango);
        S.ell(cx + 1.0, cy + 0.4 * dir, z0 + 1.9, 1.6, 1.6, 1.4, redF);
        S.ell(cx + 0.1, cy + 2.6 * dir, z0 + 2.4, 1.4, 1.4, 1.2, lime);
      } else if (mode === 2) {
        S.ell(cx - 0.7, cy + 1.6 * dir, z0 + 2.0, 1.6, 1.7, 1.4, dragon);
        S.ell(cx + 0.9, cy + 0.8 * dir, z0 + 2.0, 1.8, 1.6, 1.5, melon);
        S.ell(cx + 0.0, cy + 2.8 * dir, z0 + 2.4, 1.5, 1.2, 1.1, mango);
      } else {
        S.ell(cx, cy + 1.5 * dir, z0 + 1.8, 1.5, 1.5, 1.3, orange);
      }
    });
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;

    // 1. 断面付き運河の立体ジオラマ台（x:-16..+16, y:-16..+16）
    S.grp(() => {
      // 中央の緑の運河（底と水面断面）
      S.box(0, 0, -3.2, 9.6, 16.0, 3.2, river, (x, y, z, nz) => {
        if (nz > 0.5) {
          const rip = Math.sin(y * 0.7 - ph * 2 + x * 0.3);
          const sunX = Math.abs(x + Math.sin(ph * 2 + y * 0.4) * 1.4);
          if (sunX < 2.2 && rip > 0.35 && ((Math.round(x + y + t) & 1) === 0)) return sunRip;
          return rip > 0.72 ? foam : river;
        }
        return z > -1.0 ? foam : (z < -3.8 ? earth : riverD);
      });
      // 左奥の土岸（x:-16..-9.6）
      S.box(-12.8, 0, -2.5, 3.2, 16.0, 4.0, earth, (x, y, z, nz) => nz > 0.5 ? grass : (z < -3.2 ? earth : grass));
      // 右手前の土岸（x:9.6..16）
      S.box(12.8, 0, -2.5, 3.2, 16.0, 4.0, earth, (x, y, z, nz) => nz > 0.5 ? grass : (z < -3.2 ? earth : grass));
    });

    // 2. 左岸の高床木造家屋と緑の木々（x:-15..-9, y:-15..-3）
    S.line_(() => {
      // 高床の柱と板張りデッキ
      for (const py of [-13.5, -6.5]) S.box(-9.2, py, 1.5, 0.7, 0.7, 2.2, wood);
      S.box(-12.2, -9.8, 3.4, 3.6, 5.2, 0.6, wood);
      // 木造家屋の壁と暖かい朝の窓灯り
      S.box(-12.5, -10.2, 7.6, 3.1, 4.2, 3.6, wood, (x, y, z) => {
        if (x > -9.6 && Math.abs(y + 10.2) < 1.2 && z > 6.2 && z < 8.8) return winLit;
        return wood;
      });
      // 切妻の赤い瓦屋根
      S.roofX(-16.1, -8.5, -10.2, 5.2, 10.8, 4.8, roof);
      // 岸辺の丸い熱帯樹
      S.ell(-13.0, -1.5, 5.2, 3.0, 3.0, 3.2, leaf);
      S.ell(-12.2, 8.8, 3.6, 2.8, 2.8, 2.8, leaf);
    });

    // 3. 右岸の小さな市場オーニング屋台と緑（x:10..15.5, y:-15..-4）
    S.line_(() => {
      S.box(12.6, -10.2, 3.4, 2.8, 4.8, 2.0, wood);
      S.box(12.4, -10.2, 8.4, 2.9, 5.0, 0.8, awn, (x, y) => Math.floor(y + 20) % 2 === 0 ? awnW : awn);
      S.box(10.0, -14.2, 5.4, 0.5, 0.5, 2.8, wood);
      S.box(10.0, -6.2, 5.4, 0.5, 0.5, 2.8, wood);
      S.ell(13.0, 1.8, 4.4, 2.8, 2.8, 2.8, leaf);
    });

    // 4. 朝霧に集う3艘の木造小舟（果物いっぱい！）
    drawBoat(-3.5, 8.2, Math.sin(ph) * 0.55, 1, 1);
    drawBoat(4.2, -0.5, Math.sin(ph + 2.1) * 0.55, -1, 2);
    drawBoat(-2.2, -10.8, Math.sin(ph + 4.2) * 0.45, 1, 3);

    // 5. ゆっくり左から右へ流れる柔らかな朝霧（空側・岸辺をふんわり包む）
    const mw = (t / N) * 26.0 - 13.0;
    S.mist([-9 + mw * 0.55, -13, 13.0], 3, hx("#ffeedc"));
    S.mist([1.0 + mw * 0.65, -11, 7.5], 2, hx("#e4f5ed"));
    S.mist([-7 + mw * 0.45, -3, 7.2], 2, hx("#e6f5ed"));

    // 6. 水面の光る朝露スパーク
    const k = t % 24;
    if (k < 6) S.spark([0.5, 11.5, 0.5], k < 3 ? 2 : 1, hx("#fff2b0"));
    const k2 = (t + 12) % 24;
    if (k2 < 6) S.dot([-1.5, 1.5, 0.6], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return floating_market_dawn_iso;
},
function(){
const park_outdoor_chess_table_iso = (() => {
  // 石盤が埋め込まれた公園対局机　12fps・48コマ（真の2:1アイソメ立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 28, 52], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], dots = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) put(d[0], d[1], d[2]);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#838a9c", 0.5), stoneD = ramp("#5b6170", 0.52), moss = ramp("#5b8c42", 0.48);
  const sqW = ramp("#f7f2e4", 0.2), sqB = ramp("#303245", 0.5), border = ramp("#404456", 0.45);
  const wPc = ramp("#f5ead4", 0.34), bPc = ramp("#54301d", 0.55), shine = flat("#fffbe0"), shd = flat("#494d5e");

  function drawPiece(cx, cy, cz, mat) {
    S.line_(() => {
      S.grp(() => {
        S.cyl(cx, cy, cz, cz + 1.4, 3.0, 2.5, mat);
        S.cyl(cx, cy, cz + 1.4, cz + 6.4, 2.2, 1.3, mat);
        S.cyl(cx, cy, cz + 5.8, cz + 6.8, 2.3, 2.0, mat);
        S.ell(cx, cy, cz + 8.6, 2.0, 2.0, 2.1, mat);
        S.ell(cx, cy, cz + 11.0, 0.85, 0.85, 0.9, mat);
      });
    });
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const sw = Math.round(Math.sin(ph) * 1.0);

    // 1. 公園の丸脚・台座＋小さな苔と草葉
    S.grp(() => {
      S.cyl(0, 0, 0, 2.8, 12.6, 12.2, stone, (x, y, z) => (z < 2.5 && ((x > 7 && y > 3) || (x < -4 && y > 6))) ? moss : stone);
      S.cyl(0, 0, 2.8, 5.0, 10.6, 9.6, stone);
      S.cyl(0, 0, 5.0, 17.5, 6.8, 6.8, stone, (x, y, z) => ((Math.round(x * 7 + y * 5 + z * 11) % 19) === 0) ? stoneD : stone);
      S.cyl(0, 0, 17.5, 20.5, 6.8, 11.0, stone);
    });
    // 台座脇のそよぐ草
    S.ell(-11.5, 7.5 + sw * 0.4, 1.2, 1.6, 1.1, 1.5, moss);
    S.ell(11.5, -5.5 + sw * 0.4, 1.2, 1.5, 1.1, 1.4, moss);

    // 2. 厚みのある丸石天板＋埋め込みの白黒市松石盤（4x4）
    const gl = t >= 10 && t < 18 ? (t - 10) * 3.0 - 11.0 : -99;
    S.grp(() => {
      S.cyl(0, 0, 20.5, 25.4, 22.8, 22.8, stone, (x, y, z, nz) => {
        if (nz > 0.5) {
          const ax = Math.abs(x), ay = Math.abs(y);
          if (ax <= 12.8 && ay <= 12.8) {
            if (ax > 11.6 || ay > 11.6) return border;
            if (Math.abs(x + y - gl) < 1.2) return shine;
            const c = Math.floor((x + 11.6) / 5.8);
            const r = Math.floor((y + 11.6) / 5.8);
            return ((r + c) % 2 === 0) ? sqW : sqB;
          }
          if (((Math.round(x * 3 + y * 7) % 17) === 0)) return stoneD;
        }
        return z < 21.8 ? stoneD : stone;
      });
    });

    // 3. 固定の黒木駒（右奥マス）
    drawPiece(2.9, -2.9, 25.4, bPc);

    // 4. 白木駒がぴょんと一マス隣へ往復ジャンプ
    let mv = 0, arc = 0;
    if (t >= 10 && t < 22) {
      const p = (t - 10) / 12;
      mv = p; arc = Math.sin(p * Math.PI) * 9.5;
    } else if (t >= 22 && t < 34) {
      mv = 1;
    } else if (t >= 34 && t < 46) {
      const p = (t - 34) / 12;
      mv = 1 - p; arc = Math.sin(p * Math.PI) * 9.5;
    }
    const wx = -2.9 + mv * 5.8, wy = 2.9;
    // マス上の小さな影
    S.ell(wx, wy, 25.45, arc > 1 ? 2.2 : 3.2, arc > 1 ? 2.2 : 3.2, 0.25, shd);
    drawPiece(wx, wy, 25.5 + arc, wPc);

    // 光沢キラリ
    if (t >= 12 && t < 18) S.spark([-7.0 + (t - 12) * 1.4, -7.0 + (t - 12) * 1.4, 26.2], 1, hx("#fff9d0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return park_outdoor_chess_table_iso;
}
]);

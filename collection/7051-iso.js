window.pixelBatch("7051-iso",[
function(){
const rail_inspection_velocipede_iso = (() => {
  // 三輪のレトロな線路点検自転車　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 43, OY = 49, K = 0.95;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [50, 20, 56], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(4, { c: [cx, cy, cz], b: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    rod(a, b, r, mat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.01) return;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
      const yaw = Math.atan2(vy, vx), pit = Math.acos(Math.max(-1, Math.min(1, vz / L)));
      const prevM = curM, prevT = curT;
      const M = mul(Rz(yaw), Ry(pit));
      const pM = prevM ? mul(prevM, M) : M;
      curM = pM;
      curT = prevM
        ? [prevM[0] * mx + prevM[1] * my + prevM[2] * mz + prevT[0], prevM[3] * mx + prevM[4] * my + prevM[5] * mz + prevT[1], prevM[6] * mx + prevM[7] * my + prevM[8] * mz + prevT[2]]
        : [mx, my, mz];
      add(1, { c: [0, 0, 0], q: [0, 0, -L / 2, L / 2, r, 0], r: Math.hypot(r, L / 2), mat });
      curM = prevM; curT = prevT;
    },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
    if (p.k === 4) {
      const c = p.c, b = p.b;
      const txa = c[0] - b[0] - ox, txb = c[0] + b[0] - ox;
      const tya = c[1] - b[1] - oy, tyb = c[1] + b[1] - oy;
      const tza = c[2] - b[2] - oz, tzb = c[2] + b[2] - oz;
      const lo = txa > tya ? (txa > tza ? txa : tza) : (tya > tza ? tya : tza);
      const hi = txb < tyb ? (txb < tzb ? txb : tzb) : (tyb < tzb ? tyb : tzb);
      if (hi < lo) return false;
      s = hi;
      if (hi === txb) { hnx = 1; hny = 0; hnz = 0; }
      else if (hi === tyb) { hnx = 0; hny = 1; hnz = 0; }
      else { hnx = 0; hny = 0; hnz = 1; }
    } else if (p.k === 0) {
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
      if (A < 1e-9) return false;
      const D = B * B - A * C;
      if (D < 0) return false;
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
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (q[7] === null) {
              if (wall < za) return false;
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0;
            } else {
              const sf = (q[7] - oz) / dz;
              if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
              else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 1, ry = K * p.r * 1.15 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.5)) { c = lin[j]; break; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // パレット定義
  const wood = ramp("#7a5136", 0.55), woodDk = ramp("#5b3a24", 0.55);
  const railMat = ramp("#8b98a8", 0.5), railTop = ramp("#ced9e6", 0.35);
  const wheelIron = ramp("#5a6473", 0.52), flange = ramp("#93a1b2", 0.42);
  const redFrame = ramp("#d8382e", 0.5), brass = ramp("#e8b846", 0.45);
  const leather = ramp("#8a4b25", 0.55), grip = ramp("#3b3038", 0.5);
  const lampGlow = flat("#ffe98a");

  function drawWheel(cx, cy, cz, r, thick, ang, S) {
    S.grp(() => {
      S.rot(Rx(Math.PI / 2), [cx, cy, cz]);
      // 外側フランジ（レールに乗る縁）
      S.tube(cx, cy - thick * 0.45, cz - thick * 0.6, cz + thick * 0.6, r, r, 1.35, null, wheelIron);
      S.end();
      // スポーク（回転アニメ・3本交差で6本スポーク）
      for (let i = 0; i < 3; i++) {
        const a = ang + i * Math.PI / 3;
        const dx = Math.cos(a) * (r - 0.8), dz = Math.sin(a) * (r - 0.8);
        S.rod([cx - dx, cy, cz - dz], [cx + dx, cy, cz + dz], 0.55, flange);
      }
      // ハブ中心軸
      S.rot(Rx(Math.PI / 2), [cx, cy, cz]);
      S.cyl(cx, cy, cz - 1.3, cz + 1.3, 1.4, 1.4, brass);
      S.end();
    });
  }

  function build(t, S) {
    const ang = (t / N) * Math.PI * 2;
    const bob = Math.sin(ang * 2) * 0.35;
    const mainY = -8, sideY = 11;
    const tieShift = ((t / N) * 10) % 10;

    // 枕木（線路の下で後ろへ流れて転がり感を出す）
    for (let k = -1; k <= 3; k++) {
      const tx = -18 + k * 10 - tieShift;
      if (tx < -20 || tx > 20) continue;
      S.box(tx, 1.5, 0.8, 1.8, 14.5, 1.0, k % 2 === 0 ? wood : woodDk);
    }

    // 2本の鉄レール（走る向きに沿って艶が流れる）
    const railPat = (x, y, z, i, nz) => nz > 0.6 ? (((Math.floor(x + (t / N) * 20 + 60) % 10) < 2) ? railTop : flange) : railMat;
    for (const ry of [mainY, sideY]) {
      S.box(0, ry, 2.7, 21.5, 1.05, 1.0, railMat, railPat);
    }

    // 3つの鉄製車輪（前・後・補助輪）
    const wr = 6.2, sr = 4.6;
    S.line_(() => {
      drawWheel(-10.5, mainY, 3.6 + wr, wr, 1.8, ang, S);
      drawWheel(10.5, mainY, 3.6 + wr, wr, 1.8, ang, S);
      drawWheel(1.5, sideY, 3.6 + sr, sr, 1.6, ang * (wr / sr), S);
    });

    const zAx = 3.6 + wr + bob;
    const zBot = 3.6 + wr - 0.8 + bob;
    const zSeat = 19.5 + bob;
    const zHead = 21.2 + bob;

    // 赤い細パイプフレーム（点検自転車本体）
    S.line_(() => {
      S.grp(() => {
        S.rod([-10.5, mainY, zAx], [-1.0, mainY, zBot], 0.9, redFrame);
        S.rod([-10.5, mainY, zAx], [-4.5, mainY, zSeat - 1.5], 0.9, redFrame);
        S.rod([-1.0, mainY, zBot], [-4.5, mainY, zSeat + 1.0], 0.95, redFrame);
        S.rod([-4.5, mainY, zSeat - 1.5], [7.5, mainY, zHead - 2.0], 0.9, redFrame);
        S.rod([-1.0, mainY, zBot], [7.5, mainY, zHead - 2.0], 0.95, redFrame);
        S.rod([10.5, mainY, zAx], [7.0, mainY, zHead + 1.5], 0.95, redFrame);
      });
    });

    // 補助輪側への横アーム（3点トラス構造）
    S.grp(() => {
      S.rod([-1.0, mainY, zBot], [1.5, sideY, 3.6 + sr + bob], 0.8, redFrame);
      S.rod([7.5, mainY, zHead - 3.5], [1.5, sideY, 3.6 + sr + bob], 0.75, redFrame);
      S.rod([-10.5, mainY, zAx], [1.5, sideY - 1.5, 3.6 + sr + bob], 0.7, redFrame);
    });

    // 回転ペダルとクランク
    const px0 = -1.0, pz0 = zBot;
    const cr = 3.2;
    S.line_(() => {
      for (const sd of [-1, 1]) {
        const a = ang + (sd < 0 ? 0 : Math.PI);
        const ex = px0 + Math.cos(a) * cr, ez = pz0 + Math.sin(a) * cr;
        const ey = mainY + sd * 2.4;
        S.rod([px0, mainY + sd * 1.4, pz0], [ex, ey, ez], 0.5, flange);
        S.box(ex, ey + sd * 1.1, ez, 1.35, 1.1, 0.55, grip);
      }
    });

    // 革サドル
    S.ell(-5.2, mainY, zSeat + 1.6, 3.3, 1.9, 1.0, leather);
    S.cyl(-4.5, mainY, zSeat - 0.5, zSeat + 1.1, 0.75, 0.75, flange);

    // ハンドルバー & グリップ & 真鍮ランプ
    S.rod([6.8, mainY - 4.6, zHead + 2.0], [6.8, mainY + 4.6, zHead + 2.0], 0.75, flange);
    S.cyl(6.8, mainY - 5.2, zHead + 1.4, zHead + 2.6, 0.9, 0.9, grip);
    S.cyl(6.8, mainY + 5.2, zHead + 1.4, zHead + 2.6, 0.9, 0.9, grip);
    S.box(9.6, mainY, zHead - 0.6, 1.6, 1.7, 1.7, brass);
    S.ell(11.1, mainY, zHead - 0.6, 0.6, 1.25, 1.25, lampGlow);

    // ランプと車輪の小さな煌めき
    if (t % 12 < 5) {
      const lp = S.scr(12.2, mainY, zHead - 0.6);
      S.spark(lp[0] + 1, lp[1], (t % 12 < 3) ? 2 : 1, hx("#ffe88a"));
    }
    if ((t + 6) % 12 < 4) {
      const wp = S.scr(10.5, mainY, 3.6);
      S.spark(wp[0] + 2, wp[1] + 1, 1, hx("#c8e4ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rail_inspection_velocipede_iso;
},
function(){
const espadrille_rope_shoe_iso = (() => {
  // 麻紐ソールの夏色エスパドリーユ　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.38;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 24, 52], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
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
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(4, { c: [cx, cy, cz], b: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
    if (p.k === 4) {
      const c = p.c, b = p.b;
      const txa = (c[0] - b[0] - ox) / dx, txb = (c[0] + b[0] - ox) / dx;
      const tya = (c[1] - b[1] - oy) / dy, tyb = (c[1] + b[1] - oy) / dy;
      const tza = (c[2] - b[2] - oz) / dz, tzb = (c[2] + b[2] - oz) / dz;
      let ax0 = txa, ax1 = txb, nx0 = -1, nx1 = 1;
      if (dx < 0) { ax0 = txb; ax1 = txa; nx0 = 1; nx1 = -1; }
      let ay0 = tya, ay1 = tyb, ny0 = -1, ny1 = 1;
      if (dy < 0) { ay0 = tyb; ay1 = tya; ny0 = 1; ny1 = -1; }
      let az0 = tza, az1 = tzb, nz0 = -1, nz1 = 1;
      if (dz < 0) { az0 = tzb; az1 = tza; nz0 = 1; nz1 = -1; }
      const lo = Math.max(ax0, ay0, az0), hi = Math.min(ax1, ay1, az1);
      if (hi < lo) return false;
      s = hi;
      if (hi === ax1) { hnx = nx1; hny = 0; hnz = 0; }
      else if (hi === ay1) { hnx = 0; hny = ny1; hnz = 0; }
      else { hnx = 0; hny = 0; hnz = nz1; }
      void nx0; void ny0; void nz0;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl, plen = P.length;
      for (let i = 0; i < plen; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 1, ry = K * p.r * 0.92 + 3;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const outSole = ramp("#5c402c", 0.55);
  const ropeA = ramp("#dfba7a", 0.45), ropeB = ramp("#bf924c", 0.52);
  const canvasBlue = ramp("#2f7dc7", 0.45), canvasWhite = ramp("#f4f7fb", 0.25);
  const stitch = ramp("#e8d6b0", 0.35), insole = ramp("#eddcb7", 0.32), innerDark = ramp("#8d6f49", 0.52);
  const tagRed = ramp("#df4e4b", 0.45);

  // 靴の平面シルエット（凸10角形・ゴム底＋麻紐を1プリズムに統合して高速化）
  const solePts = [
    [-16.2, -3.6], [-10.0, -6.8], [4.5, -7.6], [14.2, -5.6], [17.6, -1.8],
    [17.6, 1.8], [14.2, 5.6], [4.5, 7.6], [-10.0, 6.8], [-16.2, 3.6]
  ];
  const soleAllPl = polyPlanes(solePts, 0).concat([[0, 0, 1, 4.15], [0, 0, -1, 0]]).flat();
  const soleAllCR = bounds(solePts.map(p => [p[0], p[1], 0]).concat(solePts.map(p => [p[0], p[1], 4.15])));

  const soleAndRopePat = (x, y, z, i, nz) => {
    if (z < 1.05) return outSole;
    if (nz > 0.65) return insole;
    const braid = Math.sin((x + y) * 1.15 + (z > 2.2 ? 1.8 : 0)) > 0;
    const seam = Math.abs(z - 2.35) < 0.35;
    if (seam) return ropeB;
    return braid ? ropeA : ropeB;
  };
  const ropePat = (x, y, z, i, nz) => {
    if (nz > 0.65) return insole;
    const braid = Math.sin((x + y) * 1.15 + (z > 2.2 ? 1.8 : 0)) > 0;
    const seam = Math.abs(z - 2.35) < 0.35;
    if (seam) return ropeB;
    return braid ? ropeA : ropeB;
  };
  const stripePat = (x, y, z) => {
    const k = Math.floor((x + 30) / 2.6) % 2;
    return k === 0 ? canvasBlue : canvasWhite;
  };

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // かかとが少し浮いて弾む軽快な歩行ループ
    const hop = Math.max(0, Math.sin(p));
    const liftZ = hop * 3.8 + Math.sin(p * 2) * 0.4;
    const tilt = -hop * 0.28; // つま先を軸にかかと側が持ち上がる

    S.rot(Ry(tilt), [11.5, 0, 1.0], [0, 0, liftZ]);

    // ゴム底＋編み込んだ麻紐ソール（1プリズムで高速描画）
    add(0, { pl: soleAllPl, c: soleAllCR[0], r: soleAllCR[1], mat: ropeA, pat: soleAndRopePat });

    // 帆布のつま先と甲（青白ストライプ）
    S.line_(() => {
      S.grp(() => {
        S.ell(8.6, 0, 6.1, 8.8, 7.0, 4.2, canvasWhite, (x, y, z) => {
          if (z < 3.6) return null;
          return stripePat(x, y, z);
        });
        // 甲のステッチ縁（麻糸ライン）
        S.ell(2.6, 0, 7.3, 4.6, 6.3, 2.7, canvasBlue, (x, y, z) => {
          if (z < 4.0) return null;
          if (x < 0.8 && z > 6.5) return innerDark;
          return Math.abs(x - 1.8) < 0.5 ? stitch : stripePat(x, y, z);
        });
      });
    });

    // かかと側の立ち上がり＆左右サイド壁（開口部を丸く残す）
    S.grp(() => {
      // かかと背面
      S.ell(-12.2, 0, 7.1, 4.4, 6.1, 4.0, canvasWhite, (x, y, z) => {
        if (z < 3.9 || x > -10.8) return null;
        return z > 9.4 ? canvasBlue : stripePat(x, y, z);
      });
      // 手前サイド壁
      S.box(-5.5, 5.4, 6.3, 8.0, 1.15, 2.35, canvasBlue, (x, y, z) => z > 8.1 ? stitch : stripePat(x, y, z));
      // 奥サイド壁
      S.box(-5.5, -5.4, 6.3, 8.0, 1.15, 2.35, canvasBlue, (x, y, z) => z > 8.1 ? stitch : stripePat(x, y, z));
    });

    // 履き口の奥に見えるインソール底
    S.box(-5.0, 0, 4.6, 7.5, 4.5, 0.7, insole, (x, y, z) => (x < -11.0 && Math.abs(y) < 3.2) ? canvasBlue : insole);

    // サイドの赤い小さな布タグ
    S.box(-4.2, 6.75, 5.8, 1.6, 0.35, 1.1, tagRed);
    // つま先の麻編み補強キャップ
    S.ell(15.2, 0, 5.0, 2.8, 4.6, 2.1, ropeA, (x, y, z) => z < 3.6 ? null : ropePat(x, y, z, false, 0));

    S.end();

    // 夏らしい軽やかなきらめき＆風粒
    const s1 = S.scr(-16, 4, 2 + liftZ * 0.4);
    if (hop > 0.35 && t % 6 < 4) S.spark(s1[0] - 2, s1[1] + 5, 1, hx("#9ce0ff"));
    if (t >= 4 && t < 11) {
      const s2 = S.scr(10, -7, 13);
      S.spark(s2[0] + 3, s2[1] - 3, (t < 8) ? 2 : 1, hx("#ffe885"));
    }
    if (t >= 14 && t < 21) {
      const s3 = S.scr(-11, 7, 11);
      S.spark(s3[0] - 3, s3[1] - 4, 1, hx("#aef0ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return espadrille_rope_shoe_iso;
},
function(){
const cold_spray_can_med_iso = (() => {
  // 患部を冷やす冷却スプレー缶　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 25, OY = 63, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [40, 26, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f8fcff"), MIST_C = hx("#b8e7ff"), MIST_E = hx("#71a9cf"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(x, y, r, ice) {
      const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= ri * ri + 0.5) mist.push([xi + i, yi + j, ice ? 1 : 0]);
      }
    },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); },
    scr
  };

  const LX = -0.3, LY = 0.55, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1;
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    // 冷気ミストの外縁を淡い水色ラインで引き締める
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = m[0] + dx, ny = m[1] + dy;
        if (nx >= 1 && ny >= 1 && nx < size - 1 && ny < size - 1 && !buf[ny * size + nx]) put(nx, ny, MIST_E);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] ? MIST_C : MIST);
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const canWhite = ramp("#eef5fb", 0.36);
  const skyBlue = ramp("#4ab0ee", 0.45), deepBlue = ramp("#206cb8", 0.52);
  const chrome = ramp("#c6d4e2", 0.44), nozzleBlue = ramp("#2680d4", 0.48), nozzleHole = ramp("#1d324c", 0.55);

  const bodyPat = (x, y, z) => {
    if (z < 6.0 || z > 27.5) return skyBlue;
    if ((z >= 6.0 && z < 8.2) || (z > 25.2 && z <= 27.5)) return deepBlue;
    // 前面の医療クロス＆結晶マーク
    if (x > 2.2 && y > 1.2) {
      const ang = Math.atan2(y, x) - Math.PI * 0.25;
      const du = ang * 10.5, dv = z - 17.5;
      if ((Math.abs(du) < 1.35 && Math.abs(dv) < 4.2) || (Math.abs(dv) < 1.35 && Math.abs(du) < 4.2)) return skyBlue;
      if (Math.abs(du) < 2.9 && Math.abs(dv) < 2.9 && Math.abs(Math.abs(du) - Math.abs(dv)) < 0.75) return deepBlue;
    }
    if (z > 10.2 && z < 11.4) return skyBlue;
    return canWhite;
  };

  function build(t, S) {
    // 缶の底の金属リム
    S.cyl(0, 0, 0, 2.1, 10.4, 10.6, chrome);
    // メインの白いアルミ缶
    S.cyl(0, 0, 2.0, 31.8, 10.2, 10.2, canWhite, bodyPat);
    // 上部の金属ドーム肩と首リム
    S.line_(() => {
      S.cyl(0, 0, 31.8, 35.8, 10.3, 6.2, chrome);
      S.cyl(0, 0, 35.6, 37.8, 6.5, 6.5, chrome);
    });

    // 青いプッシュノズル（吹き出し時にぐっと押し込まれる）
    const press = (t >= 1 && t <= 14) ? -1.4 * Math.sin(((t - 1) / 13) * Math.PI) : 0;
    const nz = 37.8 + press;
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, nz, nz + 5.8, 5.2, 5.0, nozzleBlue, (x, y, z, i, hz) => hz > 0.6 && x < 2 ? deepBlue : nozzleBlue);
        // 画面右へ向く吹き出し口
        S.cyl(4.0, -4.0, nz + 1.4, nz + 4.3, 1.8, 1.8, nozzleBlue);
        S.ell(5.3, -5.3, nz + 2.8, 1.0, 1.0, 1.1, nozzleHole);
      });
    });

    // 右方向（画面上は水平右）へ吹き出す冷気ミスト（24コマで発生→拡大→拡散消失）
    const np = S.scr(6.5, -6.5, nz + 2.8);
    if (t >= 2 && t <= 22) {
      const k = (t - 2) / 20;
      const puffs = [
        [0.0, 0.0, 1.6], [0.22, -1.2, 2.5], [0.46, 0.6, 3.2],
        [0.68, -2.0, 3.0], [0.90, 1.4, 2.4]
      ];
      for (let i = 0; i < puffs.length; i++) {
        const u = k * 1.45 - i * 0.14;
        if (u <= 0 || u >= 1.02) continue;
        const dist = 3 + u * 30;
        const spread = (i % 2 === 0 ? -1 : 1) * (u * 5.2) + puffs[i][1];
        const r = Math.max(1, Math.round((puffs[i][2] + u * 2.2) * Math.sin(Math.min(1, u) * Math.PI)));
        if (r > 0) S.puff(np[0] + dist, np[1] + spread - u * 1.5, r, i % 2 === 1 && u > 0.35);
      }
      // 氷の結晶きらめき
      if (t >= 5 && t <= 19) {
        const st = t - 5;
        S.spark(np[0] + 10 + st * 1.4, np[1] - 6 - (st % 3), (st % 5 < 3) ? 2 : 1, hx("#b8f0ff"));
        S.spark(np[0] + 16 + ((st * 1.2) % 14), np[1] + 5 + (st % 2), 1, hx("#ffffff"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cold_spray_can_med_iso;
},
function(){
const urban_vertical_planter_iso = (() => {
  // 街灯柱に巻かれた立体花壇タワー　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [48, 22, 54], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], petals = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    petal(x, y, c) { petals.push([Math.round(x), Math.round(y), c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1; hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; petals = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
    // 舞う花びら
    for (const pt of petals) {
      const [x, y, c] = pt;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 1 && ny >= 1 && nx < size - 1 && ny < size - 1 && !buf[ny * size + nx]) put(nx, ny, OUT);
      }
      put(x, y, c); put(x + 1, y, WHITE);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const pole = ramp("#404d56", 0.52), iron = ramp("#566672", 0.48);
  const pot = ramp("#b97652", 0.48), potRim = ramp("#d69168", 0.42), soil = ramp("#4a3324", 0.55);
  const leafA = ramp("#3f9c46", 0.48), leafB = ramp("#65c256", 0.42);
  const flMats = [ramp("#e53f48", 0.42), ramp("#f8cf46", 0.38), ramp("#f479ac", 0.42)];
  const flHex = [hx("#ff6b72"), hx("#ffe46b"), hx("#ffa6ca")];

  const tiers = [
    { z: 10.0, r0: 11.2, r1: 14.5, h: 6.4, cnt: 8, off: 0.2 },
    { z: 23.0, r0: 8.8, r1: 11.8, h: 5.8, cnt: 7, off: 1.0 },
    { z: 35.5, r0: 6.6, r1: 9.0, h: 5.2, cnt: 6, off: 0.6 }
  ];

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // 支柱台座と街灯ポール
    S.cyl(0, 0, 0, 2.5, 8.2, 6.6, iron);
    S.cyl(0, 0, 2.2, 5.2, 5.5, 3.6, pole);
    S.cyl(0, 0, 4.8, 50.0, 2.6, 2.3, pole);
    // 柱頂の装飾キャップ
    S.cyl(0, 0, 49.5, 51.8, 3.4, 2.4, iron);
    S.ell(0, 0, 52.8, 2.4, 2.4, 2.2, iron);

    // 3段の立体丸鉢と風で揺れる赤・黄・桃の花々
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      S.grp(() => {
        S.tube(0, 0, tr.z, tr.z + tr.h, tr.r0, tr.r1, 1.5, tr.z + tr.h - 1.1, pot, (x, y, z, inn) => {
          if (inn && z < tr.z + tr.h - 0.5) return soil;
          return z > tr.z + tr.h - 1.5 ? potRim : pot;
        });
      });
      const sway = Math.sin(p + ti * 1.1) * 1.05;
      S.line_(() => {
        for (let k = 0; k < tr.cnt; k++) {
          const a = tr.off + (k / tr.cnt) * Math.PI * 2;
          const lr = tr.r1 * 0.78;
          const lx = Math.cos(a) * lr + sway * 0.55;
          const ly = Math.sin(a) * lr + sway * 0.35;
          const lz = tr.z + tr.h + 1.0 + (k % 2) * 0.9;
          // 緑の葉
          S.ell(lx * 1.05, ly * 1.05, lz - 0.6, 3.4, 3.4, 2.1, (k + ti) % 2 === 0 ? leafA : leafB);
          // 赤・黄・桃の花房
          const fc = (k + ti * 2) % 3;
          const fx = Math.cos(a) * (lr - 0.6) + sway;
          const fy = Math.sin(a) * (lr - 0.6) + sway * 0.55;
          S.ell(fx, fy, lz + 1.9, 2.7, 2.7, 2.1, flMats[fc], (x, y, z, inn, nz) => nz > 0.72 && Math.hypot(x - fx, y - fy) < 1.1 ? flMats[1] : flMats[fc]);
        }
      });
    }

    // 風に乗ってふわりと舞う花びら2枚（36コマ完全ループ）
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 18) % N) / N;
      const sx = -14 + u * 28;
      const sy = 10 + j * 16 + Math.sin(u * Math.PI * 4 + j) * 4.5 + u * 16;
      const sc = S.scr(0, 0, 0);
      S.petal(sc[0] + sx, sc[1] - 46 + sy, flHex[(j * 2) % 3]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return urban_vertical_planter_iso;
},
function(){
const irish_uilleann_pipes_iso = (() => {
  // ふいごで吹く緑のイリアンパイプ　12fps・32コマ（2:1アイソメ立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), NOTE_A = hx("#ffe97a"), NOTE_B = hx("#7df0c4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], notes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.01) return;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
      const yaw = Math.atan2(vy, vx), pit = Math.acos(Math.max(-1, Math.min(1, vz / L)));
      const prevM = curM, prevT = curT;
      const M = mul(Rz(yaw), Ry(pit));
      curM = prevM ? mul(prevM, M) : M;
      curT = prevM
        ? [prevM[0] * mx + prevM[1] * my + prevM[2] * mz + prevT[0], prevM[3] * mx + prevM[4] * my + prevM[5] * mz + prevT[1], prevM[6] * mx + prevM[7] * my + prevM[8] * mz + prevT[2]]
        : [mx, my, mz];
      add(1, { c: [0, 0, 0], q: [0, 0, -L / 2, L / 2, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = prevM; curT = prevT;
    },
    note(x, y, c) { notes.push([Math.round(x), Math.round(y), c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; notes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    // 管先から舞い上がる八分音符（濃色縁付き）
    const glyph = [
      "...##",
      "...#.",
      "...#.",
      "..##.",
      ".###.",
      "..#.."
    ];
    for (const [nx, ny, c] of notes) {
      for (let j = 0; j < glyph.length; j++) for (let k = 0; k < 5; k++) {
        if (glyph[j][k] !== "#") continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ox = nx + k + dx, oy = ny + j + dy;
          if (ox >= 1 && oy >= 1 && ox < size - 1 && oy < size - 1 && !buf[oy * size + ox]) put(ox, oy, OUT);
        }
      }
      for (let j = 0; j < glyph.length; j++) for (let k = 0; k < 5; k++) {
        if (glyph[j][k] === "#") put(nx + k, ny + j, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const bagGreen = ramp("#1e7648", 0.52), bagTrim = ramp("#164c30", 0.55);
  const darkWood = ramp("#2c252d", 0.5), brass = ramp("#e8bc4a", 0.45);
  const bellowsWood = ramp("#7d4d2c", 0.48), pleat = ramp("#3a2a24", 0.55);

  const bagPat = (x, y, z) => {
    const seam = Math.abs(Math.sin(x * 0.5) * Math.sin(y * 0.5)) < 0.08;
    return seam ? bagTrim : bagGreen;
  };
  const dronePat = (x, y, z) => {
    if (Math.abs(z) > 10.2 || Math.abs(z + 2) < 1.3 || Math.abs(z - 5.2) < 1.2) return brass;
    return darkWood;
  };

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // ふっくら膨らむ緑の布袋と連動する手押しふいご
    const swell = 1 + Math.sin(p) * 0.11;
    const pump = Math.sin(p + Math.PI * 0.65) * 0.18;

    S.grp(() => {
      S.ell(-2.0, 2.0, 9.5, 11.2 * swell, 8.6 * swell, 7.6 * swell, bagGreen, bagPat);
      S.ell(-8.0, 6.2, 12.2, 6.2 * swell, 5.2 * swell, 5.8 * swell, bagGreen, bagPat);
    });

    // 真鍮ドローン管3本（奥上へ扇状に広がる）
    const bases = [
      [[-8.5, 4.5, 14.5], [-18.5, -2.5, 31.0], 1.5, 2.0],
      [[-5.5, 1.5, 14.0], [-11.5, -9.5, 33.5], 1.6, 2.1],
      [[-2.0, -1.0, 13.0], [-2.5, -13.5, 29.0], 1.45, 1.9]
    ];
    S.line_(() => {
      for (const [a, b, r0, r1] of bases) {
        S.rod(a, b, r0, r1, darkWood, dronePat);
      }
      // 装飾ドローン留め帯（金リング）
      S.rod([-15.5, -1.0, 25.5], [-4.0, -9.5, 24.5], 0.55, 0.55, brass);
    });

    // 前方に伸びる旋律管（チャンター）
    S.line_(() => {
      S.rod([5.5, 5.5, 7.5], [16.5, 13.5, 0.5], 1.35, 1.85, darkWood, (x, y, z) => {
        if (Math.abs(z) > 6.4 || Math.abs(z + 2) < 1.0) return brass;
        return darkWood;
      });
    });

    // 小さな手押しふいご（右奥でぱこぱこ開閉）
    S.grp(() => {
      S.rod([3.5, -3.5, 8.5], [10.5, -9.0, 10.0], 1.1, 1.1, brass);
      S.rot(Ry(-pump), [11.5, -9.5, 10.0]);
      S.box(15.5, -9.5, 12.2, 4.8, 3.6, 0.9, bellowsWood);
      S.end();
      S.box(15.5, -9.5, 8.8, 4.6, 3.4, 1.8 + Math.max(0, pump * 4), pleat);
      S.box(15.5, -9.5, 6.9, 4.8, 3.6, 0.9, bellowsWood);
    });

    // 管先から舞い上がる音符（32コマ完全ループ）
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 16) % N) / N;
      const tip = i === 0 ? S.scr(-11.5, -9.5, 32.0) : S.scr(-18.5, -2.5, 30.0);
      const ox = Math.sin(u * Math.PI * 2 + i) * 3.5 + (i === 0 ? 4 : -4);
      const oy = -u * 8;
      if (u > 0.08 && u < 0.92) S.note(tip[0] + ox - 2, tip[1] + oy - 1, i === 0 ? NOTE_A : NOTE_B);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return irish_uilleann_pipes_iso;
},
function(){
const mudskipper_fin_walk_iso = (() => {
  // 胸びれで歩く干潟のトビハゼ　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.38;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 24, 52], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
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
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const body = ramp("#807563", 0.52), belly = ramp("#d2cbb8", 0.35), spot = ramp("#70d6f2", 0.38);
  const finMem = ramp("#557f82", 0.45), finTip = ramp("#85ddf0", 0.32);
  const eyeWhite = ramp("#faf6ea", 0.28), pupil = flat("#1e1624"), shine = flat("#ffffff"), mouth = ramp("#4a3638", 0.55);

  const skinPat = (x, y, z) => {
    if (z < 5.0) return belly;
    const h = Math.sin(x * 1.4 + y * 0.9) * Math.cos(z * 1.5 - x * 0.7);
    if (h > 0.62) return spot;
    return body;
  };
  const finPat = (x, y, z) => {
    if (z > 16.5) return finTip;
    return (Math.floor((x + 20) * 0.9) % 2 === 0) ? finMem : body;
  };

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(p));
    const dz = hop * 4.4;
    const pitch = -hop * 0.16;
    const finSwing = Math.sin(p) * 0.48;
    const tailWag = Math.sin(p) * 0.28;
    const crestLift = 0.5 + hop * 0.5;

    S.rot(Ry(pitch), [0, 0, 6], [0, 0, dz]);

    // 流線型の灰褐色ボディ＋水色斑点
    S.grp(() => {
      S.ell(8.2, 0, 7.6, 7.8, 5.8, 5.4, body, (x, y, z) => {
        if (x > 13.5 && Math.abs(z - 5.2) < 0.75) return mouth;
        return skinPat(x, y, z);
      });
      S.ell(0.0, 0, 6.8, 7.8, 5.0, 4.6, body, skinPat);
      S.ell(-7.2, 0, 6.0, 6.2, 3.8, 3.5, body, skinPat);
    });

    // 頭頂に飛び出た大きな丸目2つ
    S.line_(() => {
      for (const sy of [-2.4, 2.4]) {
        S.ell(10.0, sy, 13.2, 2.55, 2.55, 2.85, eyeWhite, (x, y, z) => {
          if (x > 11.4 && z > 12.6 && Math.hypot(y - sy, z - 13.4) < 1.35) {
            return (y < sy + 0.2 && z > 13.8) ? shine : pupil;
          }
          return z < 11.5 ? body : eyeWhite;
        });
      }
    });

    // ひょこひょこ立つ大きな背びれ（ホップ時にピンと広がる）
    S.line_(() => {
      const ch = 12.0 + crestLift * 7.8;
      S.ypr(-0.6, 0.6, [[2.5, 9.5], [-4.5, 9.0], [-5.2, ch - 2.0], [1.2, ch]], finMem, finPat);
      S.ypr(-0.5, 0.5, [[-5.8, 8.2], [-11.5, 7.2], [-11.0, 12.2 + crestLift * 3.0], [-6.5, 13.5 + crestLift * 3.2]], finMem, (x, y, z) => z > 12.5 ? finTip : finMem);
    });

    // 左右へ揺れる尾びれ
    S.end();
    S.rot(Rz(tailWag), [-11, 0, 5.5 + dz * 0.5]);
    S.ell(-13.8, 0, 5.6 + dz * 0.4, 4.4, 2.2, 2.4, body, skinPat);
    S.ypr(-0.65, 0.65, [[-15.5, 3.8 + dz * 0.4], [-21.5, 2.6 + dz * 0.4], [-21.8, 8.8 + dz * 0.4], [-15.8, 7.5 + dz * 0.4]], finMem, (x, y, z) => x < -19.5 ? finTip : finMem);
    S.end();

    // 歩く二枚の胸びれ（前へ出し地面を蹴る動き）
    S.line_(() => {
      for (const sd of [-1, 1]) {
        const py = sd * 5.8;
        S.rot(Ry(finSwing * (sd > 0 ? 1 : 0.85)), [4.5, py, 5.2 + dz]);
        S.ell(4.8, py + sd * 1.8, 3.8 + dz * 0.45, 2.4, 1.5, 3.2, body, (x, y, z) => z < 2.4 ? spot : body);
        S.ell(6.2, py + sd * 3.4, 2.2 + dz * 0.25, 3.1, 2.3, 1.4, finMem, (x, y, z) => x > 7.5 ? spot : finMem);
        S.end();
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mudskipper_fin_walk_iso;
},
function(){
const obsidian_mirror_pool_iso = (() => {
  // 空を映す黒曜石の鏡面水盤　12fps・36コマ（2:1アイソメ立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 1.14;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [20, 12, 32], L = [220, 224, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1; hin = false;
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
    } else {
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const obDark = ramp("#282236", 0.52), obEdge = ramp("#4e466e", 0.42), obShine = flat("#9aa2d6");
  const waterDeep = ramp("#2a4270", 0.35), waterSky = ramp("#6fa8dc", 0.25), waterCloud = flat("#d9ecff");
  const rippleSil = flat("#eef5ff"), rippleSub = flat("#9cc4ea");

  const octPts = (r) => {
    const o = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      o.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return o;
  };
  const basePts = octPts(21.0);
  const topPts = octPts(18.6);

  function build(t, S) {
    const r1 = ((t / N) * 14.2) % 14.2;
    const r2 = (((t + N / 2) / N) * 14.2) % 14.2;

    // 漆黒の黒曜石の八角ベース（面取り二段）
    S.vpr(0, 4.4, basePts, obDark, (x, y, z) => z < 1.3 ? obDark : (x * y < -160 ? obEdge : obDark));
    S.vpr(4.2, 8.6, topPts, obDark, (x, y, z, inn, nz) => {
      if (nz > 0.7 && Math.abs(x + y - 14) < 1.6) return obShine;
      return nz > 0.7 ? obEdge : obDark;
    });

    // 中央の薄い鏡面水盤（空の映り込み＋広がる銀の波紋2重）
    S.cyl(0, 0, 7.6, 8.95, 14.6, 14.6, waterDeep, (x, y, z, inn, nz) => {
      if (nz < 0.7) return obDark;
      const d = Math.hypot(x, y);
      // 銀色の光の波紋（中心から外へ静かに広がる）
      if (Math.abs(d - r1) < 0.78 && r1 > 0.6 && r1 < 13.8) return r1 < 10.5 ? rippleSil : rippleSub;
      if (Math.abs(d - r2) < 0.72 && r2 > 0.6 && r2 < 13.8) return r2 < 10.5 ? rippleSil : rippleSub;
      // 鏡面に映る空と白い雲の斜め反射
      if (Math.abs(x * 0.75 + y * 0.45 + 3.5) < 2.2) return waterCloud;
      if (x * 0.7 + y * 0.6 < 3.0) return waterSky;
      return waterDeep;
    });

    // 黒曜石の尖った欠片（奥側に添えて立体と高さを演出）
    const shardA = [[-13, -10], [-8, -14], [-6, -9], [-11, -7]];
    const shardB = [[-4, -15], [3, -16], [4, -11], [-2, -10]];
    const shardC = [[9, -12], [14, -9], [11, -5], [7, -8]];
    S.vpr(7.2, 16.5, shardA, obEdge, (x, y, z) => z > 14.5 ? obShine : obEdge);
    S.vpr(7.5, 22.0, shardB, obDark, (x, y, z) => z > 19.5 ? obShine : (x > 0 ? obEdge : obDark));
    S.vpr(7.0, 14.0, shardC, obEdge);

    // 水面中央と黒曜石の煌めき
    if (t < 10) {
      const sp = S.scr(0, 0, 9.5);
      S.spark(sp[0], sp[1], t < 5 ? 2 : 1, hx("#d6ecff"));
    }
    if (t >= 16 && t < 25) {
      const sp2 = S.scr(-1, -13, 21.5);
      S.spark(sp2[0], sp2[1], t < 21 ? 2 : 1, hx("#c8c6ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return obsidian_mirror_pool_iso;
},
function(){
const tin_sparking_raygun_iso = (() => {
  // 火花が散るレトロなブリキ光線銃　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 49, K = 1.44;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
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
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const tinRed = ramp("#d93a32", 0.5), tinSilver = ramp("#c6d3e0", 0.44);
  const gold = ramp("#efb944", 0.44), darkWin = ramp("#2c2a3a", 0.45);
  const glassRim = ramp("#8bd4ef", 0.35), orangeSpark = flat("#ff8a24"), yellowSpark = flat("#ffe054");

  function build(t, S) {
    // 射撃反動のようなごく小さな弾み
    const recoil = (t % 6 === 1 || t % 6 === 2) ? -0.9 : 0;
    const trPull = (t % 6 < 3) ? -0.8 : 0;

    S.rot(Ry(-0.08), [0, 0, 9], [recoil, 0, 0]);

    // 後部グリップ（レトロな丸みのある赤ブリキハンドル）
    S.grp(() => {
      S.ypr(-2.6, 2.6, [
        [-14.5, 4.5], [-10.0, -5.8], [-4.5, -5.2], [-7.5, 5.2]
      ], tinRed, (x, y, z) => (Math.floor(z + 10) % 4 === 0) ? tinSilver : tinRed);
      S.box(-7.5, 0, -5.5, 3.0, 2.9, 1.0, tinSilver);
    });

    // トリガーガード＆銀トリガー
    S.box(-3.8 + trPull, 0, 1.8, 1.0, 0.9, 2.4, tinSilver);

    // メインの丸いSF風ブリキ胴体（赤）
    S.line_(() => {
      S.ell(-5.5, 0, 9.2, 10.6, 5.8, 6.2, tinRed, (x, y, z) => Math.abs(x + 9) < 0.7 ? tinSilver : tinRed);
    });

    // 上部の銀背びれ（レトロSFの象徴）
    S.ypr(-0.85, 0.85, [[-15.5, 13.5], [-12.0, 18.8], [-3.5, 17.5], [-0.5, 13.8]], tinSilver, (x, y, z) => z > 17.0 ? tinRed : tinSilver);

    // 側面の透明な火花窓（+y手前面）と中で弾ける橙色の火花
    S.line_(() => {
      S.box(-5.2, 5.4, 9.2, 4.5, 0.8, 2.8, glassRim);
      S.box(-5.2, 5.65, 9.2, 3.8, 0.75, 2.1, darkWin, (x, y, z) => {
        const s1 = Math.sin(t * 2.1) * 2.2;
        const s2 = Math.cos(t * 1.7) * 1.2;
        const d1 = Math.hypot(x + 5.2 - s1, z - 9.2 - s2);
        const d2 = Math.hypot(x + 5.2 + s1 * 0.7, z - 9.2 + s2 * 0.8);
        if (d1 < 0.95) return yellowSpark;
        if (d1 < 1.65 || d2 < 1.15) return orangeSpark;
        return darkWin;
      });
    });

    // テーパー銀バレル＆3段の冷却リング
    S.line_(() => {
      S.rot(Ry(Math.PI / 2), [0, 0, 9.2]);
      S.cyl(0, 0, 2.5, 17.5, 3.4, 1.8, tinSilver);
      S.cyl(0, 0, 4.8, 6.2, 4.9, 4.9, tinRed);
      S.cyl(0, 0, 9.0, 10.3, 4.2, 4.2, tinSilver);
      S.cyl(0, 0, 12.8, 14.0, 3.4, 3.4, tinRed);
      // 先端の金ノズル球
      S.end();
      S.rot(Ry(-0.08), [0, 0, 9], [recoil, 0, 0]);
      S.ell(18.5, 0, 9.2, 1.7, 2.2, 2.2, gold);
    });
    S.end();

    // 窓から飛び跳ねる火花 & 銃口のキラメキ
    const wp = S.scr(-5.2 + recoil, 6.6, 9.2);
    if (t % 3 === 0) S.spark(wp[0] + (t % 5) - 2, wp[1] - (t % 3), 2, hx("#ff7a1c"));
    else if (t % 3 === 1) S.spark(wp[0] - (t % 4) + 1, wp[1] + 1, 1, hx("#ffd84a"));
    if (t % 6 < 3) {
      const mp = S.scr(20.8 + recoil, 0, 9.2);
      S.spark(mp[0] + 1, mp[1], t % 6 === 0 ? 2 : 1, hx("#ffe45e"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_sparking_raygun_iso;
},
function(){
const baseball_pitching_rubber_iso = (() => {
  // 白線の張られた投手板と白球　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 46], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WIND = hx("#dff0ff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], arcs = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    dot(x, y, c) { arcs.push([Math.round(x), Math.round(y), c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; arcs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [x, y, c] of arcs) {
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#b46542", 0.5), clayDk = ramp("#964f32", 0.54), clayLine = ramp("#ebe5d8", 0.25);
  const rubber = ramp("#f4f6fa", 0.34), ballWhite = ramp("#f8f6f0", 0.30), seamRed = ramp("#d93232", 0.45);
  const grassEdge = ramp("#4d9948", 0.48);

  const moundPat = (x, y, z, i, nz) => {
    // 縁の芝と赤土の粒模様、中央を走る白線
    const d = Math.hypot(x, y);
    if (z < 1.2 && d > 19.2) return grassEdge;
    if (nz > 0.7 && Math.abs(y) < 1.0 && Math.abs(x) < 14.5) return clayLine;
    const h = Math.sin(x * 2.1 + y * 1.4) * Math.cos(y * 1.9 - x * 0.8);
    return h > 0.45 ? clayDk : clay;
  };

  function build(t, S) {
    const spin = (t / N) * Math.PI * 2;
    const bob = Math.sin(spin * 2) * 0.9;

    // 赤土の小さなマウンド
    S.cyl(0, 0, 0, 6.2, 21.5, 14.5, clay, moundPat);

    // 白い長方形の投手板（プレート）
    S.line_(() => {
      S.box(-3.2, 0, 6.6, 3.0, 9.6, 1.35, rubber, (x, y, z) => (Math.abs(x + 3.2) > 2.2 && z > 7.2) ? clayLine : rubber);
    });

    // 手前へ力強くスピンする白球（赤い立体縫い目が回転！）
    const bx = 5.5, by = 0, bz = 18.0 + bob;
    const R = 8.4;
    S.line_(() => {
      S.rot(Ry(spin), [bx, by, bz]);
      S.ell(bx, by, bz, R, R, R, ballWhite, (x, y, z) => {
        const u = (x - bx) / R, v = (y - by) / R, w = (z - bz) / R;
        // 野球ボールの8の字シーム曲線と小さな光沢マーク（24コマ非対称回転）
        const curve = Math.abs(u) - (0.38 + 0.34 * v * v - 0.14 * w * w);
        if (Math.abs(curve) < 0.125) return seamRed;
        if (u > 0.65 && Math.abs(v) < 0.22 && Math.abs(w) < 0.22) return rubber;
        return ballWhite;
      });
      S.end();
    });

    // スピンを表す爽やかな風筋アーク
    const bp = S.scr(bx, by, bz);
    for (let k = 0; k < 2; k++) {
      const baseA = k * Math.PI + spin * 0.5;
      for (let j = 0; j < 7; j++) {
        const a = baseA + j * 0.18;
        const ax = bp[0] + Math.cos(a) * 14.2;
        const ay = bp[1] + Math.sin(a) * 11.2;
        S.dot(ax, ay, j % 2 === 0 ? WHITE : WIND);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return baseball_pitching_rubber_iso;
},
function(){
const pressed_cork_tile_set_iso = (() => {
  // 粒模様が温かなコルク板二枚　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.98;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 22, 34], L = [255, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.22), mix(b, L, 0.5)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cA = ramp("#dab074", 0.44), cB = ramp("#c08b4c", 0.46), cC = ramp("#9a6532", 0.5), cD = ramp("#6e4320", 0.54);
  const corkPat = (seed) => (x, y, z) => {
    const u = Math.floor((x + 30) * 1.45), v = Math.floor((y + 30) * 1.45), w = Math.floor((z + 30) * 1.45);
    const h = ((u * 73856093) ^ (v * 19349663) ^ (w * 83492791) ^ seed) >>> 0;
    const m = h % 11;
    if (m <= 2) return cA;
    if (m <= 6) return cB;
    if (m <= 9) return cC;
    return cD;
  };
  const pat1 = corkPat(17), pat2 = corkPat(91);

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // 上の板が少し浮いて軽やかな弾力感を示す
    const lift = 6.2 + Math.sin(p) * 3.8;
    const wobble = Math.sin(p) * 0.08;

    // 下段のコルク板（どっしり安定）
    S.box(0, 0, 3.0, 14.8, 14.8, 3.0, cB, pat1);

    // 上段のコルク板（わずかに角度をずらして浮遊＆弾力揺れ）
    S.line_(() => {
      S.rot(mul(Rz(0.16), Rx(wobble)), [0, 0, 9.0], [0, 0, lift]);
      S.box(0, 0, 9.0, 14.8, 14.8, 3.0, cA, pat2);
      S.end();
    });

    // 浮いた瞬間の軽やかさを示す暖かな粒きらめき
    if (t >= 3 && t <= 11) {
      const sp = S.scr(12, 13, 6 + lift * 0.4);
      S.spark(sp[0], sp[1], t < 8 ? 2 : 1, hx("#ffe49a"));
    }
    if (t >= 13 && t <= 20) {
      const sp2 = S.scr(-13, 10, 14 + lift * 0.3);
      S.spark(sp2[0], sp2[1], 1, hx("#ffd285"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pressed_cork_tile_set_iso;
}
]);

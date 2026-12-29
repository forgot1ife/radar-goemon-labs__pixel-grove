window.pixelBatch("7201-iso",[
function(){
const puppet_shadow_performer_iso = (() => {
  // 影絵棒を操る黒衣の影絵師　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 62, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 52], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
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

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len3 = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / len3, uy = dy / len3, uz = dz / len3;
      const yaw = Math.atan2(uy, ux), horiz = Math.hypot(ux, uy);
      const pitch = Math.atan2(horiz, uz);
      const prevM = curM, prevT = curT;
      S.rot(mul(Rz(yaw), Ry(pitch)), a);
      S.cyl(a[0], a[1], a[2], a[2] + len3, r, r * 0.85, mat);
      curM = prevM; curT = prevT;
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 2, 3, 2, 1, 0][t], c); },
    scr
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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (x >= 4 && x < size - 4 && y >= 4 && y < size - 4 && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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

  // 落ち着いた墨色の黒衣・朱帯・竹棒・透け感のある赤い影絵鳥
  const cloth = ramp("#3c3554", 0.56);
  const clothDark = ramp("#28233a", 0.55);
  const skin = ramp("#dfa288", 0.42);
  const obi = ramp("#b82b3a", 0.48);
  const bamboo = ramp("#d2a248", 0.44);
  const birdRed = ramp("#d43838", 0.42);
  const birdGlow = ramp("#ef5e44", 0.35);
  const birdGold = flat("#ffe896");
  const shoe = ramp("#241c30", 0.5);
  const eyePal = { K: hx("#251728"), W: hx("#fff6e8") };

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const flap = Math.sin(a * 2);           // 2 smooth wing beats per loop
    const alt = Math.cos(a * 2);            // alternating bamboo rod pump
    const bob = Math.sin(a * 2 + 0.4) * 0.9;

    // 1. 演者（足元・袴・着物・頭巾・顔）
    S.grp(() => {
      S.ell(-2.5, 4.0, 2.0, 3.0, 2.2, 2.0, shoe);
      S.ell(3.5, -2.5, 2.0, 2.8, 2.2, 2.0, shoe);
    });
    // 袴・裾
    S.cyl(0, 0, 3.0, 14.5 + bob * 0.25, 8.6, 6.2, clothDark, (x, y, z) => {
      return (Math.abs(x - y) < 1.2 && z < 11) ? cloth : clothDark;
    });
    // 朱色の帯
    S.cyl(0, 0, 13.5 + bob * 0.3, 16.6 + bob * 0.3, 6.6, 6.4, obi);
    // 帯の後ろ結び
    S.box(-6.0, -2.5, 14.5 + bob * 0.3, 2.0, 2.2, 2.0, obi);
    // 上着の胴体
    S.cyl(0, 0, 16.2 + bob * 0.3, 25.5 + bob * 0.3, 6.0, 5.4, cloth);
    // 襟元
    S.rot(Ry(0.15), [2, 2, 24]);
    S.box(2.0, 2.0, 24.4 + bob * 0.3, 3.4, 3.4, 1.4, obi);
    S.end();

    // 頭と黒子頭巾
    const hz = 30.8 + bob * 0.5;
    S.ball([0, 0, hz], 6.4, cloth);
    // 頭巾の垂れ
    S.ell(-2.5, -2.5, hz - 3.6, 4.8, 4.8, 2.6, clothDark);
    // 顔（手前左側＋右側に見える丸い顔）
    S.ell(2.6, 3.4, hz - 0.5, 4.1, 4.0, 4.4, skin);
    S.stamp([4.6, 5.6, hz - 0.5], ["K..K", "K..K"], eyePal, 6, 0, 0);

    // 2. 両腕（交互に竹棒を持ち上げる）
    const lHand = [-3.0, 11.2, 25.5 + alt * 2.2 + bob];
    const rHand = [10.5, -0.5, 27.5 - alt * 2.2 + bob];
    S.line_(() => {
      S.rod([-1.5, 5.0, 22.8 + bob * 0.3], lHand, 2.5, cloth);
      S.ball(lHand, 2.1, skin);
      S.rod([5.0, -1.5, 23.0 + bob * 0.3], rHand, 2.5, cloth);
      S.ball(rHand, 2.1, skin);
    });

    // 3. 頭上の赤い影絵の鳥（竹棒の先に付いて軽やかに羽ばたく）
    const bx = 2.0 + Math.sin(a) * 1.4;
    const by = 4.0 - Math.sin(a) * 1.2;
    const bz = 50.0 + flap * 2.2;
    const birdTailTip = [bx - 4.0, by + 6.5, bz - 2.0 - alt * 1.2];
    const birdWingTip = [bx + 6.0, by - 4.0, bz + 1.5 + alt * 2.0];

    // 二本の細い竹棒
    S.line_(() => {
      S.rod(lHand, [bx - 2.0, by + 3.0, bz - 1.5], 0.9, bamboo);
      S.rod(rHand, [bx + 3.0, by - 2.0, bz - 0.8], 0.9, bamboo);
    });

    // 影絵鳥（薄い立体プレート＋透かし金模様＋羽ばたく両翼）
    const birdTilt = mul(Rz(-0.62), Rx(0.18 + Math.sin(a) * 0.08));
    S.line_(() => {
      S.rot(birdTilt, [bx, by, bz]);
      // 胴体（透かし切り抜き付き）
      S.ypr(by - 0.95, by + 0.95, [
        [bx - 7.0, bz - 2.2], [bx - 1.0, bz - 4.0], [bx + 5.8, bz - 1.2],
        [bx + 7.2, bz + 2.8], [bx + 2.5, bz + 4.0], [bx - 4.5, bz + 1.2]
      ], birdRed, (x, y, z) => {
        const d = Math.hypot(x - bx, z - bz);
        if (d > 1.8 && d < 3.0 && z < bz + 1.5) return birdGold;
        return birdRed;
      });
      // 優美な首と頭・冠羽・くちばし
      S.ypr(by - 0.9, by + 0.9, [
        [bx + 4.2, bz + 1.6], [bx + 8.6, bz + 4.8], [bx + 11.4, bz + 4.6],
        [bx + 14.0, bz + 3.6], [bx + 10.6, bz + 2.5], [bx + 7.6, bz + 0.5]
      ], birdGlow);
      // 冠羽飾り
      S.ypr(by - 0.7, by + 0.7, [
        [bx + 6.8, bz + 5.4], [bx + 5.0, bz + 8.8], [bx + 8.2, bz + 7.0]
      ], birdGlow);
      // 透かし目
      S.ball([bx + 9.8, by + 0.7, bz + 4.2], 0.85, birdGold);

      // 2本の長い吹き流し尾羽
      S.ypr(by - 0.75, by + 0.75, [
        [bx - 6.0, bz + 0.5], [bx - 15.5, bz + 2.6 + flap * 1.4],
        [bx - 16.5, bz + 0.2 + flap * 1.4], [bx - 6.2, bz - 2.0]
      ], birdRed);
      S.ypr(by - 0.75, by + 0.75, [
        [bx - 5.5, bz - 1.5], [bx - 14.2, bz - 4.8 - flap * 1.2],
        [bx - 12.0, bz - 6.6 - flap * 1.2], [bx - 4.5, bz - 3.2]
      ], birdGlow);

      // 奥の翼（上下に羽ばたく）
      S.rot(mul(birdTilt, Rx(-0.35 - flap * 0.62)), [bx - 1.0, by - 1.2, bz + 2.6]);
      S.ypr(by - 1.9, by - 0.3, [
        [bx - 3.8, bz + 2.2], [bx - 0.8, bz + 12.8], [bx + 5.0, bz + 10.6],
        [bx + 7.2, bz + 6.8], [bx + 2.6, bz + 2.4]
      ], birdRed, (x, y, z) => (Math.abs(x - bx - 1.5) < 1.1 && z > bz + 5.5 && z < bz + 8.8) ? birdGold : birdRed);

      // 手前の翼（反対側に大きく開く）
      S.rot(mul(birdTilt, Rx(0.32 + flap * 0.68)), [bx - 1.0, by + 1.2, bz + 2.6]);
      S.ypr(by + 0.3, by + 1.9, [
        [bx - 4.4, bz + 2.0], [bx - 1.8, bz + 13.4], [bx + 4.4, bz + 11.4],
        [bx + 7.4, bz + 6.8], [bx + 2.4, bz + 2.2]
      ], birdGlow, (x, y, z) => (Math.abs(x - bx - 1.0) < 1.15 && z > bz + 5.6 && z < bz + 9.0) ? birdGold : birdGlow);
      S.end();
    });

    // 淡い灯りのきらめき
    S.tw(t, 6, [bx + 10, by + 3, bz + 9], hx("#ffe896"));
    S.tw(t, 28, [bx - 11, by + 4, bz + 4], hx("#ffb878"));
    // keep references alive cleanly
    void birdTailTip; void birdWingTip;
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return puppet_shadow_performer_iso;
},
function(){
const pomegranate_blossom_bud_iso = (() => {
  // 朱色の花びらが開くザクロの花　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 48], L = [255, 248, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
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

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
      const pm = curM, pt = curT;
      S.rot(mul(Rz(yaw), Ry(pitch)), a);
      S.cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat);
      curM = pm; curT = pt;
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff0a8")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 3, 2, 1, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const branch = ramp("#6a3628", 0.55);
  const leaf = ramp("#428636", 0.52);
  const leafVein = ramp("#9ed462", 0.35);
  const calyx = ramp("#c23426", 0.5);
  const bud = ramp("#e85430", 0.45);
  const petal = ramp("#f25438", 0.42);
  const petalDark = ramp("#b42228", 0.48);
  const gold = ramp("#f4c438", 0.34);
  const goldHi = flat("#fff2a8");

  function drawLeaf(pos, yaw, pitch, sway, lenL, widL) {
    S.rot(mul(Rz(yaw + sway * 0.4), Ry(pitch + sway * 0.25)), pos);
    S.ell(pos[0] + lenL, pos[1], pos[2], lenL, widL, 1.05, leaf, (x, y) => {
      if (Math.abs(y - pos[1]) < 0.7 && x < pos[0] + lenL * 1.7) return leafVein;
      return leaf;
    });
    S.end();
  }

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 0.14;
    const open = 0.5 + 0.5 * Math.sin(a * 2 - 0.6);

    // 1. しなる木の枝（左奥下から中央・右上へ伸びる）
    S.grp(() => {
      S.rod([-16, 12, -11], [-2, 3, -1], 2.1, 1.7, branch);
      S.rod([-2, 3, -1], [8, -4, 7], 1.7, 1.3, branch);
      S.rod([-2, 3, -1], [-10, -2, 8], 1.5, 1.1, branch);
    });

    // 2. 細長い艶やかな緑の葉（そよ風で揺れる）
    drawLeaf([-12, 9, -7], 2.55, 0.25, sway, 9.5, 3.0);
    drawLeaf([-8, 5, -3], 1.15, -0.35, -sway * 0.8, 10.0, 3.2);
    drawLeaf([1, -1, 1], -0.45, 0.18, sway * 0.9, 10.2, 3.3);
    drawLeaf([4, -3, 3], 0.95, 0.42, sway * 1.1, 8.8, 2.9);
    drawLeaf([-6, 0, 2], -2.35, 0.22, -sway, 9.0, 3.0);
    drawLeaf([-1, 4, -2], 2.15, -0.18, sway * 0.7, 8.6, 2.8);

    // 3. 左上の艶やかな丸い朱色の蕾（厚肉萼と5枚冠）
    const budP = [-10, -2, 11.5];
    S.line_(() => {
      S.rot(mul(Ry(-0.35 + sway * 0.4), Rz(0.3)), budP);
      S.cyl(budP[0], budP[1], budP[2] - 4.0, budP[2] + 0.5, 2.4, 5.2, calyx);
      S.ell(budP[0], budP[1], budP[2] + 1.5, 6.2, 6.2, 6.6, bud, (x, y, z) => {
        if (Math.hypot(x - budP[0] + 1.8, y - budP[1] - 2.0, z - budP[2] - 3.6) < 2.2) return goldHi;
        return bud;
      });
      // 冠状の萼片
      for (let i = 0; i < 5; i++) {
        const ang = i * (Math.PI * 2 / 5) + 0.2;
        const dx = Math.cos(ang) * 4.1, dy = Math.sin(ang) * 4.1;
        S.ell(budP[0] + dx, budP[1] + dy, budP[2] + 7.2, 1.5, 1.5, 2.8, calyx);
      }
      S.end();
    });

    // 4. 右側中央の開花ザクロ花（厚肉萼・しわのある6枚赤花弁・黄金花芯）
    const fl = [8, 2, 11.0];
    const fTilt = mul(Rz(-0.2), mul(Rx(0.42), Ry(0.28 + sway * 0.25)));
    S.line_(() => {
      S.rot(fTilt, fl);
      // 萼筒（朱色のふっくらしたカップ）
      S.cyl(fl[0], fl[1], fl[2] - 5.2, fl[2] + 2.0, 2.8, 7.2, calyx);
      S.end();

      // 6枚のしわ模様花弁（放射線状にふわっと開く）
      for (let i = 0; i < 6; i++) {
        const ang = i * (Math.PI / 3) + 0.35;
        const pM = mul(fTilt, mul(Rz(ang), Ry(0.72 + open * 0.22 + (i % 2) * 0.12)));
        S.rot(pM, fl);
        S.ell(fl[0] + 9.2, fl[1], fl[2] + 5.2, 7.4, 5.4, 1.65, petal, (x, y) => {
          const v = Math.abs(Math.sin((y - fl[1]) * 1.15));
          return v < 0.28 ? petalDark : petal;
        });
      }
      S.end();

      // 黄金色に光る花芯と雄しべ粒
      S.rot(fTilt, fl);
      S.ell(fl[0], fl[1], fl[2] + 3.8, 4.5, 4.5, 2.6, gold);
      for (let i = 0; i < 7; i++) {
        const ang = i * (Math.PI * 2 / 7) + 0.1;
        const rr = i === 0 ? 0 : 2.9;
        S.ball([fl[0] + Math.cos(ang) * rr, fl[1] + Math.sin(ang) * rr, fl[2] + 6.2 + (i % 2) * 0.8], 1.15, i % 2 === 0 ? goldHi : gold);
      }
      S.end();
    });

    // きらめき
    S.tw(t, 8, [fl[0] - 1, fl[1] + 2, fl[2] + 10], hx("#fff2a8"));
    S.tw(t, 30, [budP[0] - 3, budP[1] + 4, budP[2] + 5], hx("#ffd898"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pomegranate_blossom_bud_iso;
},
function(){
const pelican_throat_pouch_iso = (() => {
  // ぷっくり膨らむ喉袋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 46, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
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

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
      const pm = curM, pt = curT;
      S.rot(mul(pm || [1, 0, 0, 0, 1, 0, 0, 0, 1], mul(Rz(yaw), Ry(pitch))), a);
      S.cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat);
      curM = pm; curT = pt;
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#b4e6ff")]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (x >= 4 && x < size - 4 && y >= 4 && y < size - 4 && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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

  const feather = ramp("#f0e8dc", 0.42);
  const bill = ramp("#f08832", 0.48);
  const hook = ramp("#c23430", 0.46);
  const pouch = ramp("#f4be9a", 0.42);
  const pouchRib = ramp("#dc9a7c", 0.44);
  const pouchWet = flat("#fff6e2");
  const water = ramp("#6dbce2", 0.35);
  const eyePal = { K: hx("#251728"), W: hx("#fffcf2") };

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    // 0 = しぼみ気味 -> 1 = 水を含んでぷっくり大膨張
    const swell = 0.5 - 0.5 * Math.cos(a);
    const jiggle = Math.sin(a * 3) * (0.4 + swell * 1.1);
    const headBob = (1 - swell) * 1.0 - swell * 1.2;

    // 全体をわずかに手前斜めに向け、長いクチバシを右下(+x)へ伸ばす
    const rootM = Rz(-0.18);
    S.rot(rootM, [0, 0, 0]);

    // 1. 首の羽毛（左奥から丸く立ち上がる）
    S.grp(() => {
      S.cyl(-15.5, 0, -14.0, 2.5, 7.6, 6.2, feather);
      S.ell(-14.5, 0, 4.5 + headBob * 0.5, 6.8, 6.6, 7.2, feather);
    });

    // 2. 頭と冠羽
    const hz = 12.2 + headBob;
    S.ell(-11.5, 0, hz, 7.4, 6.8, 7.0, feather);
    // 後ろの可愛らしい冠羽
    S.ell(-17.8, 0, hz + 2.6, 4.6, 2.6, 2.4, feather);
    S.ell(-16.5, 0, hz + 5.2, 3.2, 2.0, 2.0, feather);
    // 目のパッチと黒目
    S.stamp([-8.5, 6.4, hz + 1.4], ["KW", "KK"], eyePal, 10, 0, 0);

    // 3. ぷっくり膨らむ柔らかいクリーム色の喉袋
    const px0 = 2.0, pz0 = -1.2 - swell * 5.8 + jiggle * 0.6;
    const rxP = 11.5 + swell * 2.2;
    const ryP = 6.2 + swell * 3.8;
    const rzP = 6.0 + swell * 5.8;
    S.line_(() => {
      S.ell(px0, 0, pz0, rxP, ryP, rzP, pouch, (x, y, z) => {
        // しぼんだ時はひだ筋が濃く、膨らむと水を含んだ艶ハイライトが見える
        const rib = Math.sin((x - px0) * 0.85 - (z - pz0) * 0.15);
        if (swell < 0.72 && rib > 0.76) return pouchRib;
        if (swell > 0.4 && Math.hypot(x - px0 + 2.5, y - 3.6, z - pz0 - 1.2) < 2.2 + swell * 1.4) return pouchWet;
        return pouch;
      });
      // 下くちばしの長い橙色フレーム（袋の左右を包む）
      S.rod([-6.5, 3.8, hz - 3.6], [18.5, 1.5, hz - 5.8 - swell * 1.2], 1.7, 1.0, bill);
      S.rod([-6.5, -3.8, hz - 3.6], [18.5, -1.5, hz - 5.8 - swell * 1.2], 1.7, 1.0, bill);
    });

    // 4. 長い橙色の上くちばし＋赤いフック先端
    S.line_(() => {
      S.rot(mul(rootM, Ry(0.11 + swell * 0.04)), [-6.5, 0, hz - 1.0]);
      S.ypr(-4.8, 4.8, [
        [-6.5, hz - 3.0], [18.5, hz - 5.0], [20.5, hz - 2.6], [-5.2, hz + 2.4]
      ], bill);
      // 上の丸み稜線
      S.ell(6.0, 0, hz - 0.8, 13.5, 3.5, 2.2, bill);
      // 赤いフック先端
      S.ell(20.6, 0, hz - 4.2, 2.8, 2.4, 2.8, hook);
      S.end();
    });

    // 5. 水しぶき・しずく（膨らみが最大付近でぷるんと弾ける）
    if (swell > 0.55) {
      const u = (swell - 0.55) / 0.45;
      S.ball([px0 + 9.0 + u * 2.5, 7.2 + u * 2.0, pz0 + 4.0 + u * 2.0], 1.2 + (1 - u) * 0.6, water);
      S.ball([px0 - 2.5, 9.8 + u * 1.6, pz0 + 1.0 - u * 3.0], 1.1, water);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pelican_throat_pouch_iso;
},
function(){
const an_butter_brioche_iso = (() => {
  // 厚切りバターを挟むあんバターパン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 53, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 52], L = [255, 248, 218];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe678")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const invK = 1 / K, invLL = 1 / LL, ldx = LX * invLL, ldy = LY * invLL, ldz = LZ * invLL;
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const mat = p.mat, pat = p.pat, pid = p.id, ps = p.s ? 1 : 0;
      const dx = M ? M[0] + M[3] + M[6] : 1;
      const dy = M ? M[1] + M[4] + M[7] : 1;
      const dz = M ? M[2] + M[5] + M[8] : 1;
      const pk = p.k, P = p.pl, pq = p.q, pc = p.c, pe = p.e;
      const invEx = pe ? 1 / pe[0] : 0, invEy = pe ? 1 / pe[1] : 0, invEz = pe ? 1 / pe[2] : 0;
      const ex = dx * invEx, ey = dy * invEy, ez = dz * invEz;
      const eA = ex * ex + ey * ey + ez * ez, invA = eA ? 1 / eA : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * invK, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) * invK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0;
          if (M) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            ox = M[0] * ax + M[3] * ay + M[6] * az;
            oy = M[1] * ax + M[4] * ay + M[7] * az;
            oz = M[2] * ax + M[5] * ay + M[8] * az;
          }
          let s;
          if (pk === 2) {
            const xx = (ox - pc[0]) * invEx, yy = (oy - pc[1]) * invEy, zz = (oz - pc[2]) * invEz;
            const B = xx * ex + yy * ey + zz * ez, C = xx * xx + yy * yy + zz * zz - 1, D = B * B - eA * C;
            if (D < 0) continue;
            s = (-B + Math.sqrt(D)) * invA;
            const dv = X0 + Y0 + 3 * s;
            if (dv <= dep[i]) continue;
            const nx0 = (xx + s * ex) * invEx, ny0 = (yy + s * ey) * invEy, nz0 = (zz + s * ez) * invEz;
            const nl = 1 / (Math.hypot(nx0, ny0, nz0) || 1);
            hnx = nx0 * nl; hny = ny0 * nl; hnz = nz0 * nl;
            hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
          } else {
            if (!hit(p, X0, Y0)) continue;
            const dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
          }
          const dv = X0 + Y0 + 3 * hs;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = mat;
          if (pat) { r = pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade(nx * ldx + ny * ldy + nz * ldz)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const crust = ramp("#d8862c", 0.54);
  const crustHi = ramp("#f8be4c", 0.42);
  const crumb = ramp("#f0d8a8", 0.25);
  const azuki = ramp("#6e2a36", 0.52);
  const azukiSeed = ramp("#9a444a", 0.42);
  const azukiGlint = flat("#ec9c94");
  const butter = ramp("#f2c844", 0.36);
  const butterHi = flat("#fff6cc");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    // ぽよんと弾む動き
    const bounce = Math.abs(Math.sin(a * 2)) * 3.8;
    const sq = 1 + 0.05 * Math.cos(a * 4);
    const sh = ((t % 24) / 24) * 20 - 10;

    // 描画順を手前・上からにして奥のピクセル計算を早期スキップ（高速化）
    // 1. 開いた上半分のふっくら黄金ブリオッシュ蓋
    S.line_(() => {
      const capOpen = -0.48 - Math.sin(a * 2) * 0.05;
      S.rot(mul(Rz(0.08), Rx(capOpen)), [0, -13.5, 14.5 + bounce]);
      S.ell(0, -1.8, 26.2 + bounce, 7.2, 6.6, 3.4, crustHi);
      S.ell(0, -1.8, 17.0 + bounce, 18.6, 16.4, 9.8, crust, (x, y, z) => {
        if (z > 22.8 + bounce && (x + 4) * (x + 4) + (y - 2) * (y - 2) < 42) return crustHi;
        if (z > 24.4 + bounce && (x + 5) * (x + 5) + (y - 3) * (y - 3) < 10) return butterHi;
        return crust;
      });
      S.cyl(0, -1.5, 14.2 + bounce, 16.5 + bounce, 16.8, 17.6, crumb);
      S.end();
    });

    // 2. 厚切りで角が立った黄色い四角バター
    S.line_(() => {
      S.rot(mul(Rz(0.24), Rx(0.08 + bounce * 0.01)), [3.5, 9.2, 11.4 + bounce]);
      S.box(3.5, 9.2, 11.8 + bounce, 8.8, 5.8, 3.4, butter, (x, y, z) => {
        const d = (x + y * 0.6) - (sh + 6);
        if (Math.abs(d) < 1.3 && z > 12.8 + bounce) return butterHi;
        return butter;
      });
      S.end();
    });

    // 3. たっぷり溢れる艶やかな小豆餡
    S.line_(() => {
      S.grp(() => {
        S.ell(-8.5, 7.2, 8.2 + bounce, 7.6, 7.2, 3.9, azuki);
        S.ell(8.0, 7.8, 8.0 + bounce, 7.4, 6.8, 3.8, azuki);
        S.ell(0, 1.8, 8.6 + bounce, 17.5, 14.8, 4.4, azuki, (x, y, z) => {
          const h = (Math.round(x * 1.4) * 3 + Math.round(y * 1.7) * 5 + Math.round(z)) & 15;
          if (h === 0 && z > 8.8 + bounce) return azukiGlint;
          if (h < 4) return azukiSeed;
          return azuki;
        });
      });
    });

    // 4. 下半分のふっくら黄金ブリオッシュパン
    S.grp(() => {
      S.cyl(0, 0, 2.5 + bounce, 6.2 + bounce, 18.8 * sq, 17.6 * sq, crust, (x, y, z) => z > 5.0 + bounce ? crumb : crust);
      S.ell(0, 0, 1.5 + bounce, 19.5 * sq, 17.5 * sq, 7.2 / sq, crust);
    });

    // バターの角のきらめき
    S.tw(t, 6, [10, 14, 15 + bounce], hx("#fff6cc"));
    S.tw(t, 30, [-4, 13, 12 + bounce], hx("#ffe678"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return an_butter_brioche_iso;
},
function(){
const smart_door_peephole_cam_iso = (() => {
  // 玄関扉用の小型ドアモニター機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 54], L = [242, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#9ce6ff")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const silver = ramp("#a8b6cc", 0.5);
  const darkMetal = ramp("#4a5872", 0.56);
  const glass = ramp("#246094", 0.45);
  const glassHi = flat("#9ce6ff");
  const lcdBg = flat("#0e2240");
  const lcdGrid = flat("#163862");
  const scanMid = flat("#4aa0d8");
  const scanHi = flat("#c8f6ff");
  const ledDim = flat("#1d643c");
  const ledOn = flat("#48e482");
  const ledBright = flat("#caffda");
  const screw = ramp("#7c8ca8", 0.4);

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const scanY = -17.5 + ((t % 24) / 24) * 16.5; // 2 smooth sweeps per 48 frames
    const ledPulse = 0.5 + 0.5 * Math.sin(a * 2);

    // 1. 濃紺バックシェルと取付プレート（右側面+xに奥行きとスリット換気口）
    S.box(0, -1.8, 0, 12.2, 6.2, 24.5, darkMetal, (x, y, z) => {
      if (x > 11.4 && z < -6 && z > -18 && ((z + 40) % 2.8) < 1.1) return lcdBg;
      return darkMetal;
    });
    // 下部取付リップ台
    S.box(0, -2.6, -24.5, 13.6, 7.6, 1.8, darkMetal);

    // 2. 正面のヘアライン銀アルミ筐体（左前面+yが明るく映える）
    S.line_(() => {
      S.box(0, 4.4, 0, 11.4, 1.4, 23.2, silver, (x, y, z) => {
        if (Math.abs(x) > 8.6 && Math.abs(z) > 20.0 && Math.hypot(Math.abs(x) - 9.2, Math.abs(z) - 20.8) < 1.3) return screw;
        return silver;
      });
    });

    // 3. 上段：飛び出す銀色の丸いドアスコープカメラレンズ筒
    S.line_(() => {
      const lz = 11.2;
      S.rot(Rx(-Math.PI / 2), [0, 5.2, lz]);
      // 外側ベゼルリング
      S.cyl(0, 5.2, lz, lz + 4.8, 8.8, 8.2, silver);
      // 内側ガンメタル鏡筒
      S.cyl(0, 5.2, lz + 4.8, lz + 7.2, 7.2, 6.4, darkMetal);
      // 丸いカメラガラス球面
      S.ell(0, 5.2, lz + 6.9, 5.6, 5.6, 2.2, glass, (x, y) => {
        const d = Math.hypot(x + 2.0, y - 3.6);
        const sShift = Math.sin(a) * 1.4;
        if (d < 1.7) return glassHi;
        if (Math.abs(x + y - 5.2 - sShift) < 0.8) return scanMid;
        return glass;
      });
      S.end();
    });

    // 4. 中段：緑の待機灯LED & マイク穴
    const ledMat = ledPulse > 0.55 ? ledBright : ledPulse > 0.18 ? ledOn : ledDim;
    S.ball([-8.2, 6.2, 1.8], 1.85, ledMat);
    S.ball([6.8, 6.0, 1.6], 1.0, darkMetal);

    // 5. 下段：埋め込みの四角い防犯モニター画面（青い走査線が上から下へ流れる）
    S.line_(() => {
      S.box(0, 5.4, -10.5, 9.4, 1.0, 8.8, darkMetal);
      S.box(0, 5.9, -10.5, 7.8, 0.7, 7.2, lcdBg, (x, y, z) => {
        const ds = Math.abs(z - scanY);
        if (ds < 1.1) return scanHi;
        if (ds < 2.6) return scanMid;
        if (Math.abs(x) < 1.1 || Math.abs(z + 10.5) < 1.0) return lcdGrid;
        if (((Math.round(x + 30) % 4) === 0) && ((Math.round(z + 30) % 4) === 0)) return lcdGrid;
        return lcdBg;
      });
    });

    // レンズと待機灯の上品な光沢きらめき
    S.tw(t, 10, [-2.5, 11.5, 13.5], hx("#9ce6ff"));
    S.tw(t, 34, [-7.2, 7.5, 2.2], hx("#caffda"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_door_peephole_cam_iso;
},
function(){
const mountain_funicular_car_iso = (() => {
  // 斜めに傾いた赤い急坂ケーブル車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 1.09;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff4a8")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const invK = 1 / K, invLL = 1 / LL, ldx = LX * invLL, ldy = LY * invLL, ldz = LZ * invLL;
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const mat = p.mat, pat = p.pat, pid = p.id, ps = p.s ? 1 : 0, pk = p.k, P = p.pl;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const pden = pk === 0 ? [
        P[0] * dx + P[1] * dy + P[2] * dz, P[4] * dx + P[5] * dy + P[6] * dz,
        P[8] * dx + P[9] * dy + P[10] * dz, P[12] * dx + P[13] * dy + P[14] * dz,
        P[16] * dx + P[17] * dy + P[18] * dz, P[20] * dx + P[21] * dy + P[22] * dz
      ] : null;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * invK, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) * invK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let dv;
          if (pk === 0 && !M) {
            const tx1 = P[3] - X0, tx0 = -P[7] - X0;
            const ty1 = P[11] - Y0, ty0 = -P[15] - Y0;
            const tz1 = P[19], tz0 = -P[23];
            let lo = tx0 > ty0 ? tx0 : ty0;
            if (tz0 > lo) lo = tz0;
            let hi = tx1, bi = 0;
            if (ty1 < hi) { hi = ty1; bi = 8; }
            if (tz1 < hi) { hi = tz1; bi = 16; }
            if (hi < lo) continue;
            dv = X0 + Y0 + 3 * hi;
            if (dv <= dep[i]) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
            hlx = X0 + hi; hly = Y0 + hi; hlz = hi;
          } else if (pk === 0) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
            let lo = -1e9, hi = 1e9, bi = -1, miss = false;
            for (let k = 0; k < 6; k++) {
              const o4 = k * 4, den = pden[k], num = P[o4 + 3] - (P[o4] * ox + P[o4 + 1] * oy + P[o4 + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = o4; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { miss = true; break; }
              if (hi < lo) { miss = true; break; }
            }
            if (miss || bi < 0) continue;
            dv = X0 + Y0 + 3 * hi;
            if (dv <= dep[i]) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
            hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
          } else {
            if (!hit(p, X0, Y0)) continue;
            dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = mat;
          if (pat) { r = pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade(nx * ldx + ny * ldy + nz * ldz)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const red = ramp("#d23232", 0.5);
  const redHi = flat("#ff9a7e");
  const cream = ramp("#eae0d0", 0.36);
  const brass = ramp("#dfa42c", 0.45);
  const goldHi = flat("#fff4a8");
  const rail = ramp("#786e82", 0.55);
  const wood = ramp("#643a2a", 0.55);
  const cable = ramp("#a6a0b4", 0.45);
  const glass = ramp("#76b6dc", 0.4);
  const glassWarm = flat("#ffe8b0");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const slope = -0.46; // X方向(+x)に上る急斜面（下左→上右）
    const slide = Math.sin(a) * 5.2;
    const sheenX = ((t % 32) / 32) * 32 - 16;

    const cx = slide * Math.cos(slope);
    const cz = -slide * Math.sin(slope);

    // 手前の車体・屋根を先に描き、奥のレールや枕木の計算を早期スキップ
    const tiers = [
      { ox: 7.8,  oz: 5.8 },
      { ox: 0.0,  oz: 1.9 },
      { ox: -7.8, oz: -2.0 },
    ];
    S.line_(() => {
      for (let i = 0; i < 3; i++) {
        const px0 = cx + tiers[i].ox;
        const pz0 = cz + tiers[i].oz;
        S.grp(() => {
          S.box(px0, 0, pz0 + 8.1, 5.4, 8.2, 1.35, cream);
          S.box(px0, 7.65, pz0 + 2.4, 3.3, 0.45, 3.4, glass, (x, y, z) => {
            if (z < pz0 + 0.8 && Math.abs(x - px0) < 2.2) return glassWarm;
            if (Math.abs((x - px0) - (z - pz0 - 2.2) * 0.6) < 0.7) return cream;
            return glass;
          });
          S.box(px0, 0, pz0, 4.9, 7.6, 7.6, red, (x, y, z) => {
            if (Math.abs(z - (pz0 - 2.6)) < 1.1) return cream;
            const d = (x - px0) + (z - pz0) * 0.4 - sheenX * 0.25;
            if (Math.abs(d) < 0.7 && y > 7.2 && z < pz0 + 1.0) return redHi;
            return red;
          });
        });
      }
      S.box(cx - 13.0, 0, cz - 7.4, 1.0, 6.2, 1.0, brass);
      S.ball([cx - 12.9, 0, cz - 4.0], 1.6, goldHi);
      S.ball([cx + 12.9, 0, cz + 3.8], 1.6, goldHi);
    });

    // 台車・車輪
    S.grp(() => {
      S.rot(Ry(slope), [0, 0, -9.0], [cx, 0, cz]);
      S.ball([-7.6, 5.6, -7.8], 2.0, brass);
      S.ball([7.6, 5.6, -7.8], 2.0, brass);
      S.box(0, 0, -6.2, 12.2, 6.2, 2.2, rail);
      S.end();
    });

    // 急坂の鋼鉄レール・木製枕木
    S.grp(() => {
      S.rot(Ry(slope), [0, 0, -9.0]);
      S.box(0, 5.6, -9.2, 23.0, 0.9, 1.0, rail);
      S.box(0, -5.6, -9.2, 23.0, 0.9, 1.0, rail);
      S.box(0, 0, -12.6, 22.5, 3.6, 1.4, rail);
      for (let i = -18; i <= 18; i += 12) {
        S.box(i, 0, -10.8, 1.5, 8.2, 1.15, wood);
      }
      S.end();
    });

    // 小さな光沢きらめき
    S.tw(t, 12, [cx + 2, 8.5, cz + 9], hx("#fff4a8"));
    S.tw(t, 36, [cx - 8, 8.5, cz + 4], hx("#ffb894"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mountain_funicular_car_iso;
},
function(){
const airport_windsock_pole_iso = (() => {
  // 風向きを示す赤白縞の吹き流し柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 32, OY = 60, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 54], L = [250, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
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

  let prims = [], lines = [], curM = null, curT = null;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    seg(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
      const pm = curM, pt = curT;
      S.rot(mul(Rz(yaw), Ry(pitch)), a);
      S.cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat);
      curM = pm; curT = pt;
    },
    wind(x, y, c) { lines.push([Math.round(x), Math.round(y), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const l of lines) {
      if (!buf[l[1] * size + l[0]]) put(l[0], l[1], l[2]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const pole = ramp("#dbe3f0", 0.44);
  const concrete = ramp("#a09fb2", 0.5);
  const stripeR = ramp("#d83838", 0.48);
  const stripeW = ramp("#e6eaf6", 0.36);
  const beaconOff = ramp("#d45c20", 0.45);
  const beaconOn = flat("#fff2a4");
  const windCol = hx("#eef4fc");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const beaconGlow = 0.5 + 0.5 * Math.sin(a * 2);

    // 1. コンクリート土台（角ボルト付き）と白い細高いポール
    S.grp(() => {
      S.box(-10, 0, -4.0, 7.6, 7.6, 2.2, concrete);
      for (const bx of [-15, -5]) {
        for (const by of [-5, 5]) {
          S.ball([bx, by, -1.5], 0.9, concrete);
        }
      }
      S.cyl(-10, 0, -1.8, 3.0, 4.2, 2.2, pole);
    });
    // 白いポール（下部・中央に赤い航空標識リング）
    S.cyl(-10, 0, 3.0, 43.0, 1.9, 1.45, pole, (x, y, z) => {
      if ((z > 13 && z < 16.5) || (z > 27 && z < 30.5)) return stripeR;
      return pole;
    });
    // 上端の航空灯と回転アーム金具
    S.ball([-10, 0, 44.8], 2.1, beaconGlow > 0.65 ? beaconOn : beaconOff);
    S.seg([-10, 0, 38.2], [-3.5, 0, 37.8], 1.1, 0.9, pole);
    S.seg([-10, 0, 40.6], [-3.8, 0, 41.2], 0.8, 0.65, pole);

    // 2. 強い風を受けて大きく波打つ赤白五段縞の吹き流し円錐筒
    const nodes = [];
    const baseR = [6.6, 5.7, 4.8, 4.0, 3.2, 2.5];
    for (let i = 0; i <= 5; i++) {
      const waveZ = Math.sin(a * 2 - i * 0.85) * (0.6 + i * 0.95);
      const waveY = Math.cos(a * 2 - i * 0.72) * (0.3 + i * 0.45);
      nodes.push([-3.5 + i * 6.8, waveY, 37.6 - i * 0.6 + waveZ]);
    }
    S.line_(() => {
      for (let i = 0; i < 5; i++) {
        const p0 = nodes[i], p1 = nodes[i + 1];
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
        const l = Math.hypot(dx, dy, dz) || 1;
        const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
        S.rot(mul(Rz(yaw), Ry(pitch)), p0);
        const mat = i % 2 === 0 ? stripeR : stripeW;
        if (i === 4) {
          S.tube(p0[0], p0[1], p0[2], p0[2] + l, baseR[i], baseR[i + 1], 0.85, p0[2] + 0.5, mat);
        } else {
          S.cyl(p0[0], p0[1], p0[2], p0[2] + l + 0.6, baseR[i], baseR[i + 1], mat);
        }
        S.end();
      }
    });

    // 3. さわやかな風の線（流れに沿って右へすっと移動）
    const wShift1 = ((t % 24) / 24) * 20;
    const wShift2 = (((t + 12) % 24) / 24) * 20;
    for (let k = 0; k < 6; k++) {
      S.wind(38 + wShift1 + k, 15 + Math.round(Math.sin(a * 2 + k * 0.5)), windCol);
      S.wind(44 + wShift2 + k, 32 + Math.round(Math.cos(a * 2 + k * 0.5)), windCol);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return airport_windsock_pole_iso;
},
function(){
const kite_reel_spool_play_iso = (() => {
  // 糸を巻き取る木製凧糸巻き　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 43, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 48], L = [255, 248, 220];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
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

  let prims = [], lines = [], curM = null, curT = null;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const invK = 1 / K, invLL = 1 / LL, ldx = LX * invLL, ldy = LY * invLL, ldz = LZ * invLL;
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const mat = p.mat, pat = p.pat, pid = p.id, ps = p.s ? 1 : 0, pk = p.k, P = p.pl;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const pden = pk === 0 ? [
        P[0] * dx + P[1] * dy + P[2] * dz, P[4] * dx + P[5] * dy + P[6] * dz,
        P[8] * dx + P[9] * dy + P[10] * dz, P[12] * dx + P[13] * dy + P[14] * dz,
        P[16] * dx + P[17] * dy + P[18] * dz, P[20] * dx + P[21] * dy + P[22] * dz
      ] : null;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * invK, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) * invK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let dv;
          if (pk === 0) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
            let lo = -1e9, hi = 1e9, bi = -1, miss = false;
            for (let k = 0; k < 6; k++) {
              const o4 = k * 4, den = pden[k], num = P[o4 + 3] - (P[o4] * ox + P[o4 + 1] * oy + P[o4 + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = o4; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { miss = true; break; }
              if (hi < lo) { miss = true; break; }
            }
            if (miss || bi < 0) continue;
            dv = X0 + Y0 + 3 * hi;
            if (dv <= dep[i]) continue;
            hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
          } else {
            if (!hit(p, X0, Y0)) continue;
            dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
          }
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          let r = mat;
          if (pat) { r = pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade(nx * ldx + ny * ldy + nz * ldz)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 4 && x < size - 4 && y >= 4 && y < size - 4) {
          const c = s[2](k / n);
          put(x, y, c);
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b4743e", 0.52);
  const woodDark = ramp("#8a5226", 0.54);
  const redStr = ramp("#d63434", 0.48);
  const redDark = ramp("#9a1e2a", 0.48);
  const redHi = flat("#ff9a88");
  const brass = ramp("#e8be52", 0.42);
  const stringHi = hx("#fff0e4");
  const stringMain = hx("#ea4a42");

  // 六角形の木製フランジ枠（外枠6辺＋対角3本スポーク＋中央ハブ）
  function hexFlange(z0, mat, M, handleOn) {
    const R = 17.5;
    S.grp(() => {
      for (let i = 0; i < 6; i++) {
        const a0 = i * Math.PI / 3;
        const mRim = mul(M, Rz(a0 + Math.PI / 6));
        S.rot(mRim, [0, 0, 0]);
        // 六角辺の梁
        S.box(R * 0.866, 0, z0, 2.1, R * 0.54, 1.75, mat);
        // 対角スポーク（3本の長い梁で6本分を高速描画）
        if (i < 3) {
          const mSp = mul(M, Rz(a0));
          S.rot(mSp, [0, 0, 0]);
          S.box(0, 0, z0, R * 0.84, 1.6, 1.3, mat);
        }
      }
      S.rot(M, [0, 0, 0]);
      // 中央ハブ
      S.cyl(0, 0, z0 - 2.0, z0 + 2.0, 5.2, 5.2, woodDark);
      if (handleOn) {
        // くるくる回す木製クランク持ち手
        S.cyl(R * 0.68, 0, z0 + 1.8, z0 + 9.2, 2.2, 2.5, wood);
        S.ball([R * 0.68, 0, z0 + 9.4], 2.5, brass);
      }
      S.end();
    });
  }

  function build(t, S) {
    const spin = (t / N) * Math.PI * 2; // 48コマで1回転
    const glintPos = (t % 16) / 16;

    // 軸を左前面(+y)へ向けて傾け、六角形のスポークと糸ドラムの両方が立体に見える角度
    const tilt = mul(Rz(-0.22), Rx(-1.12));
    const spinM = mul(tilt, Rz(spin));

    // 手前フランジ → 赤い糸ドラム → 奥フランジの順で早期スキップ高速化
    S.line_(() => {
      hexFlange(8.8, wood, spinM, true);
    });

    S.line_(() => {
      S.rot(spinM, [0, 0, 0]);
      S.cyl(0, 0, -7.2, 7.2, 12.6, 12.6, redStr, (x, y, z) => {
        const q = Math.round(z * 1.4 + x * 0.25) & 3;
        if (q === 0) return redDark;
        if (q === 2 && z > -2 && z < 4) return redHi;
        return redStr;
      });
      S.cyl(0, 0, -13.2, 13.8, 2.4, 2.4, brass);
      S.end();
    });

    hexFlange(-8.8, woodDark, spinM, false);

    // 4. ぴんと張って右上へ伸びる赤い凧糸（わずかに振動して光沢点が走る）
    const vib = Math.sin(spin * 3) * 0.5;
    S.line([6, 4, 11], [23, -8, 22 + vib], (u) => {
      return Math.abs(u - glintPos) < 0.14 ? stringHi : stringMain;
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kite_reel_spool_play_iso;
},
function(){
const fig_milk_smoothie_jar_iso = (() => {
  // 果肉がマーブルのイチジクミルク　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.07;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 52], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffc4cc")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const glass = ramp("#b6d2e6", 0.36);
  const glassHi = flat("#ffffff");
  const milk = ramp("#f2ecea", 0.25);
  const figDeep = ramp("#8f2450", 0.45);
  const figPink = ramp("#d45074", 0.35);
  const figSkin = ramp("#563a5c", 0.5);
  const seed = flat("#ffd884");
  const straw = ramp("#e84644", 0.45);
  const strawHole = flat("#4a101c");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const ripple = Math.sin(a * 2) * 0.8;

    // 1. 厚いガラス底
    S.cyl(0, 0, 0.0, 3.0, 13.8, 15.6, glass);

    // 2. マーブル状のイチジクミルク本体（ガラスツヤ縦筋＋紫紅果肉＋種粒）
    S.line_(() => {
      S.cyl(0, 0, 3.0, 26.5 + ripple * 0.4, 15.8, 16.0, milk, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const d = Math.hypot(x, y);
          const sw = Math.sin(Math.atan2(y, x) * 3 + d * 0.4 + a * 2);
          if (sw > 0.52) return figPink;
          if (sw > 0.25 && Math.sin(d * 2.1 + x) > 0.65) return seed;
          return milk;
        }
        // 左前面ガラスの白い縦光沢ハイライト
        const ang = Math.atan2(y, x);
        if (ang > 1.85 && ang < 2.22 && z > 5.0 && z < 23.0) return glassHi;
        if (ang > 0.42 && ang < 0.56 && z > 6.0 && z < 20.0) return glass;
        // マーブル果肉の波層
        const mWave = Math.sin(ang * 2.5 + z * 0.34 + Math.sin(a) * 0.35);
        const lowLayer = z < 11.5 + mWave * 3.8;
        const midSwirl = Math.abs(z - 18.2 - mWave * 2.8) < 2.4;
        if (lowLayer || midSwirl) {
          if (Math.sin(x * 2.1 + y * 1.9 + z * 2.4) > 0.88) return seed;
          return z < 8.5 ? figDeep : figPink;
        }
        return milk;
      });
    });

    // 3. 瓶の肩・透明広口ネック（中身の上部＋赤いストローが少し覗く）
    S.line_(() => {
      S.tube(0, 0, 26.5, 31.5, 16.0, 12.6, 1.8, 25.5, glass);
      S.tube(0, 0, 31.5, 36.2, 13.8, 13.8, 1.9, 25.5, glass);
    });

    // 4. 瓶の口から斜め上へ元気に伸びる赤いストロー
    S.line_(() => {
      const sBase = [0.8, 1.2, 23.0];
      S.rot(mul(Ry(0.28), Rx(-0.18)), sBase);
      S.cyl(sBase[0], sBase[1], sBase[2], 47.0, 2.3, 2.3, straw, (x, y, z) => {
        return z > 46.5 && Math.hypot(x - sBase[0], y - sBase[1]) < 1.5 ? strawHole : straw;
      });
      S.end();
    });

    // 5. 縁に添えたフレッシュな半切りイチジクの飾り（ピンク果肉断面を左前面に向ける）
    const fg = [-12.0, 4.8, 34.0];
    S.line_(() => {
      S.rot(mul(Rz(-0.2), Rx(-0.98)), fg);
      S.cyl(fg[0], fg[1], fg[2] - 2.0, fg[2] + 2.0, 7.6, 7.6, figSkin, (x, y, z) => {
        const dr = Math.hypot(x - fg[0], y - fg[1]);
        if (dr < 6.4 && z > fg[2] - 0.5) {
          if (dr < 4.5 && ((Math.round(x * 2) + Math.round(y * 2)) % 5 === 0)) return seed;
          return dr < 4.8 ? figPink : figDeep;
        }
        return figSkin;
      });
      S.end();
    });

    // 果肉層のきらめき
    S.tw(t, 8, [-6, 15, 11], hx("#ffc4cc"));
    S.tw(t, 32, [6, 12, 20], hx("#ffffff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fig_milk_smoothie_jar_iso;
},
function(){
const lotus_pond_morning_mist_iso = (() => {
  // 朝霧の蓮池に咲く桃色の大輪　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 0.73;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 52], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#9ca2c6");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x + i), Math.round(y + j)]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff4d8")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 5 && y >= 5 && x < size - 5 && y < size - 5) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 5 && y >= 5 && x < size - 5 && y < size - 5 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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

  const earth = ramp("#30483e", 0.52);
  const moss = ramp("#4e7a52", 0.45);
  const water = ramp("#2c6482", 0.44);
  const rippleC = ramp("#88c2d4", 0.3);
  const pad = ramp("#3f8e46", 0.45);
  const padVein = ramp("#8cce64", 0.32);
  const petal = ramp("#eb769b", 0.38);
  const petalIn = ramp("#f7abc2", 0.3);
  const pod = ramp("#f2c844", 0.35);
  const dew = flat("#fff8ff");

  function lotusFlower(cx, cy, cz, sc, bob) {
    S.line_(() => {
      // 外側の6枚桃色花弁
      for (let i = 0; i < 6; i++) {
        const ang = i * (Math.PI / 3);
        S.rot(mul(Rz(ang), Ry(0.95)), [cx, cy, cz + bob]);
        S.ell(cx + 5.0 * sc, cy, cz + 1.8 * sc + bob, 4.4 * sc, 2.3 * sc, 1.1 * sc, petal);
      }
      // 内側の6枚淡桃色花弁
      for (let i = 0; i < 6; i++) {
        const ang = i * (Math.PI / 3) + Math.PI / 6;
        S.rot(mul(Rz(ang), Ry(0.58)), [cx, cy, cz + 0.8 * sc + bob]);
        S.ell(cx + 3.4 * sc, cy, cz + 2.6 * sc + bob, 3.6 * sc, 1.9 * sc, 1.1 * sc, petalIn);
      }
      S.end();
      // 黄金の花芯
      S.ell(cx, cy, cz + 2.2 * sc + bob, 2.4 * sc, 2.4 * sc, 1.9 * sc, pod);
    });
  }

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const bob = Math.sin(a * 2) * 0.45;
    const rip = ((t % 24) / 24) * 5.0;

    // 1. 立体ジオラマ型の蓮池ベース（厚みの苔むした岸枠＋深い朝の水面）
    S.grp(() => {
      S.box(0, 0, -6.2, 22.0, 22.0, 5.8, earth, (x, y, z) => z > -1.0 ? moss : earth);
      // 静かな水面の層（波紋がそっと広がる）
      S.box(0, 0, -0.3, 19.6, 19.6, 0.8, water, (x, y) => {
        const d1 = Math.hypot(x - 1, y - 2);
        const d2 = Math.hypot(x + 11, y - 8);
        if (Math.abs(d1 - (8 + rip)) < 0.7 || Math.abs(d2 - (5 + rip * 0.8)) < 0.65) return rippleC;
        return water;
      });
    });

    // 2. 水面を覆う大きな緑の蓮の丸葉（V字ノッチと葉脈付き）
    const pads = [
      [-9.5, -8.0, 9.0, 0.4],
      [9.5, -6.5, 8.2, 2.2],
      [-7.0, 9.5, 8.6, 4.4],
      [8.5, 8.5, 8.0, 1.2],
      [0.0, 0.0, 6.2, 3.0],
    ];
    for (let i = 0; i < pads.length; i++) {
      const [px0, py0, r, notch] = pads[i];
      const pz = 0.75 + (i % 2) * 0.25 + bob * 0.6;
      S.cyl(px0, py0, pz, pz + 0.85, r, r, pad, (x, y) => {
        const dx = x - px0, dy = y - py0;
        const ang = Math.atan2(dy, dx);
        const diff = Math.abs(Math.atan2(Math.sin(ang - notch), Math.cos(ang - notch)));
        if (diff < 0.34) return null; // V字の切り込み
        if (Math.abs(Math.sin(ang * 4)) < 0.08 && Math.hypot(dx, dy) < r - 0.8) return padVein;
        return pad;
      });
    }

    // 葉の上の朝の露
    S.ball([-11.0, 8.0, 2.1 + bob * 0.5], 1.15, dew);
    S.ball([11.0, -5.0, 2.0 + bob * 0.5], 1.0, dew);

    // 3. 中央に咲く桃色の大輪＋奥のつぼみ花
    lotusFlower(0.5, 0.5, 2.1, 1.28, bob);
    lotusFlower(-9.0, -7.2, 2.1, 0.76, -bob * 0.8);

    // 4. そっと漂う白い朝霧の帯
    const mx1 = 24 + Math.sin(a) * 5;
    const mx2 = 52 + Math.cos(a) * 4;
    S.puff(mx1, 28, 2); S.puff(mx1 + 4, 29, 2); S.puff(mx1 + 8, 28, 1);
    S.puff(mx2, 41, 2); S.puff(mx2 - 4, 42, 1);

    // 露のきらめき
    S.tw(t, 10, [-11.0, 8.0, 3.2], hx("#ffffff"));
    S.tw(t, 34, [11.0, -5.0, 3.2], hx("#fff2c8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lotus_pond_morning_mist_iso;
}
]);

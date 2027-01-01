window.pixelBatch("8851-iso",[
function(){
const char_astronaut_suit_iso = (() => {
  // 宇宙飛行士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.05;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const suit = rmp5("#505276", "#959ec2", "#cfd6ee", "#eef2ff", "#ffffff");
  const joint = rmp5("#262b46", "#3e4870", "#5d6a98", "#8090be", "#a8b6de");
  const visor = rmp5("#5e3616", "#a8621c", "#e69c2a", "#ffd452", "#fff6a8");
  const red = rmp5("#591828", "#a22634", "#e04044", "#ff726a", "#ffb0a6");
  const blue = rmp5("#1c3272", "#2c5cc4", "#4d8af0", "#84b8ff", "#c4e0ff");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const fl = 3.0 + Math.sin(ph) * 2.4;
    const wave = Math.sin(ph * 2) * 0.34;
    const tilt = Math.sin(ph) * 0.08;
    const tz = 9.0 + fl;
    const hz = 30.8 + fl;

    xf(rotY(tilt), [0, 0, tz + 10]);

    // 1. Round white space helmet + gleaming gold reflective visor + antenna
    grp(() => {
      ell(0, 0, hz, 12.2, 12.4, 11.4, suit);
      ell(6.2, 0, hz - 0.2, 7.6, 9.0, 7.4, visor, (x, y, z) => {
        if (y > 2.2 && z > hz + 1.8) return [visor[3], visor[4], WHITE, WHITE, WHITE];
        return visor;
      });
      // Neck collar ring
      cyl(0, 0, hz - 10.6, hz - 8.4, 9.2, 9.2, joint);
    }, true);

    // 2. Near arm (+y) floating gently down
    grp(() => {
      limb([0.5, 9.2, tz + 10.8], [5.8, 12.0, tz + 5.8], 3.4, 3.0, suit);
      ell(6.6, 12.6, tz + 5.0, 2.8, 2.8, 2.6, joint);
    }, true);

    // 3. Far arm (-y) happily waving in zero gravity!
    grp(() => {
      limb([1.0, -9.2, tz + 11.4], [6.0, -14.2, tz + 16.5 + wave * 3.0], 3.4, 3.0, suit);
      ell(6.4, -15.2, tz + 17.6 + wave * 3.6, 2.9, 2.8, 2.8, joint);
    }, true);

    // 4. Bulky white EVA torso + chest control module + red/blue stripes
    grp(() => {
      cyl(0, 0, tz, tz + 13.8, 8.6, 9.0, suit);
      box(8.6, 0, tz + 7.2, 2.2, 4.6, 3.8, suit);
      box(0, 9.2, tz + 12.4, 2.6, 1.4, 1.2, red);
      box(0, -9.2, tz + 12.4, 2.6, 1.4, 1.2, blue);
      // Red/blue stripe on waist
      cyl(0, 0, tz + 2.4, tz + 4.2, 8.9, 8.8, red);
    }, true);

    // 5. Floating bent legs & heavy moon boots
    grp(() => {
      limb([-1.4, 4.8, tz + 1.0], [-0.4, 5.4, tz - 5.4], 3.5, 3.2, suit);
      ell(2.0, 5.4, tz - 6.6, 4.2, 3.2, 2.6, joint);
    }, true);
    grp(() => {
      limb([1.8, -4.6, tz + 1.4], [3.6, -5.0, tz - 4.4], 3.5, 3.2, suit);
      ell(6.0, -5.0, tz - 5.6, 4.2, 3.2, 2.6, joint);
    }, true);

    // 6. Life-support backpack (-x) with antenna & red blinker
    grp(() => {
      box(-9.6, 0, tz + 8.6, 4.6, 8.6, 9.8, suit);
      cyl(-10.8, 5.2, tz + 17.8, tz + 30.8, 0.7, 0.6, joint);
      ell(-10.8, 5.2, tz + 31.4, 1.7, 1.7, 1.7, red);
    }, true);

    // Tiny colored control LEDs on chest panel & bright visor reflection
    dot([10.9, 2.2, tz + 8.2], hx("#ff5258"));
    dot([10.9, -0.2, tz + 8.2], hx("#4ad8ff"));
    dot([10.9, -2.6, tz + 8.2], hx("#5cf076"));
    dot([10.9, 1.0, tz + 5.8], hx("#ffd85c"));
    dot([12.2, 3.8, hz + 2.8], WHITE);
    dot([12.2, 3.8, hz + 2.8], WHITE, -1, 0);
    dot([12.2, 3.8, hz + 2.8], WHITE, 0, -1);

    endXf();

    // Gentle floating starlight twinkles around zero-G astronaut
    if ((t % 24) < 8) spark(66, 18, [0, 1, 2, 2, 1, 0, 0, 0][t % 24], hx("#fff3a0"));
    if (((t + 12) % 24) < 8) spark(14, 52, [0, 1, 2, 1, 1, 0, 0, 0][(t + 12) % 24], hx("#a8e4ff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_astronaut_suit_iso;
},
function(){
const char_soccer_player_iso = (() => {
  // サッカー選手　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 55, K = 1.12;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#a85c54", "#e39c82", "#ffc7a6", "#ffdcc2", "#fff0e2");
  const hair = rmp5("#1c1a30", "#302e52", "#4a4876", "#6a689c", "#8e8cc0");
  const blue = rmp5("#1a3276", "#2a5bc2", "#4486f0", "#7ab2ff", "#bcd8ff");
  const white = rmp5("#505274", "#989dc0", "#d0d6ee", "#f0f4ff", "#ffffff");
  const cleat = rmp5("#66201a", "#b83824", "#ec6032", "#ff965a", "#ffc892");
  const ballD = rmp5("#151420", "#222132", "#34344c", "#4d4c68", "#6b6a88");

  let prims = [], stamps = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    const o = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const jg = Math.abs(Math.sin(ph * 2));
    const bob = jg * 2.2;
    const kick = Math.sin(ph * 2) * 0.5 + 0.5;
    const tz = 8.4 + bob;
    const hz = 29.8 + bob;

    // 1. Energetic head, spiky navy hair & blue-white sport headband
    grp(() => {
      ell(0.6, 0, hz, 9.4, 9.8, 8.8, skin);
      ell(-2.4, 0, hz + 3.4, 9.4, 10.2, 7.6, hair);
      prm(1, -4, 5, [[-6.5, hz + 7.2], [-1.0, hz + 14.5], [4.5, hz + 8.0]], hair);
      prm(1, -7, 1, [[-4.5, hz + 6.5], [2.5, hz + 13.6], [6.5, hz + 7.5]], hair);
      ell(6.0, 0.8, hz + 6.0, 4.0, 8.2, 2.5, hair);
      cyl(0.2, 0, hz + 4.0, hz + 6.2, 10.3, 10.1, blue, (x, y, z) => Math.abs(z - (hz + 5.1)) < 0.55 ? white : blue);
      ell(0.2, 10.2, hz - 0.8, 2.1, 1.7, 2.4, skin);
    }, true);

    // 2. Arms raised happily for balance while juggling
    grp(() => {
      ell(0.2, 8.8, tz + 11.4, 3.3, 3.1, 3.0, blue);
      limb([1.0, 9.8, tz + 10.2], [3.5, 15.0, tz + 13.2 - bob * 0.8], 2.2, 2.0, skin);
    }, true);
    grp(() => {
      ell(0.8, -8.8, tz + 11.4, 3.3, 3.1, 3.0, blue);
      limb([1.6, -9.8, tz + 10.2], [4.8, -14.8, tz + 12.6 + bob * 0.5], 2.2, 2.0, skin);
    }, true);

    // 3. Striped blue-and-white soccer jersey & blue shorts
    grp(() => {
      cyl(0, 0, tz, tz + 4.2, 7.6, 7.2, blue);
      cyl(0, 0, tz + 4.0, tz + 13.6, 7.2, 7.8, blue, (x, y, z) => (Math.floor((y + 12) / 3.0) & 1) === 0 ? white : blue);
    }, true);

    // 4. Supporting leg (+y) planted & kicking leg (-y) juggling ball!
    grp(() => {
      cyl(-1.4, 4.4, 0.5, 8.8 + bob * 0.4, 2.8, 2.7, white);
      ell(1.4, 4.4, 1.8, 3.8, 2.8, 2.0, cleat);
    }, true);
    grp(() => {
      limb([1.8, -4.4, tz + 1.0], [5.8, -6.2, 4.2 + kick * 3.8], 2.8, 2.4, white);
      ell(8.4, -6.8, 3.2 + kick * 3.8, 3.8, 2.8, 2.0, cleat);
    }, true);

    // 5. Crisp black-and-white isometric soccer ball bouncing off cleat!
    const bx = 11.2, by = -11.4;
    const bz = 5.4 + Math.abs(Math.sin(ph * 2)) * 8.6;
    grp(() => {
      ell(bx, by, bz, 5.2, 5.2, 5.2, white, (x, y, z) => {
        const dx = x - bx, dy = y - by, dz = z - bz;
        if (Math.hypot(dx - 3.6, dy - 1.2, dz - 1.0) < 2.1) return ballD;
        if (Math.hypot(dx - 1.2, dy - 3.8, dz - 2.0) < 1.9) return ballD;
        if (Math.hypot(dx - 1.8, dy - 1.0, dz + 3.6) < 2.0) return ballD;
        if (Math.hypot(dx + 2.4, dy - 2.8, dz - 2.8) < 1.9) return ballD;
        return white;
      });
    }, true);

    // Joyful eyes, blush & open grin
    const ez = hz - 0.6;
    dot([10.2, 3.5, ez], WHITE, -1, -1); dot([10.2, 3.5, ez], OUT, 0, -1);
    dot([10.2, 3.5, ez], OUT, -1, 0); dot([10.2, 3.5, ez], OUT, 0, 0);
    dot([10.2, 3.5, ez], OUT, -1, 1); dot([10.2, 3.5, ez], OUT, 0, 1);
    dot([9.6, -2.1, ez], OUT, 0, -1); dot([9.6, -2.1, ez], OUT, 0, 0);
    dot([9.6, -2.1, ez], OUT, 0, 1); dot([9.6, -2.1, ez], WHITE, -1, -1);
    dot([9.8, 5.4, ez - 2.6], hx("#ff9490")); dot([9.2, -3.7, ez - 2.6], hx("#ff9490"));
    dot([10.0, 0.8, ez - 3.6], hx("#8a3238")); dot([10.0, 0.8, ez - 3.6], hx("#8a3238"), 1, 0);
    dot([10.0, 0.8, ez - 3.6], WHITE, 0, -1);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_soccer_player_iso;
},
function(){
const mon_green_slime_king_iso = (() => {
  // 森スライム　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.08;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#162c28"), WHITE = hx("#fffefd");
  const jelly = rmp5("#0e4a38", "#1c8c5c", "#3ad680", "#86f6a6", "#e6ffea");
  const leaf = rmp5("#1c4620", "#38882e", "#68c842", "#a2ec64", "#e0ffa8");
  const stem = rmp5("#1e4428", "#326d36", "#50a044", "#7ac860", "#aee888");
  const sheen = rmp5("#c8ffe2", "#dcffec", "#effff6", "#ffffff", "#ffffff");

  let prims = [], stamps = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 12, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.max(0, Math.sin(ph)) * 10.5;
    const sq = Math.sin(ph * 2);
    const rx = 18.2 - sq * 2.2;
    const ry = 18.2 - sq * 2.2;
    const rz = 13.8 + sq * 2.8;
    const bz = bounce + rz * 0.72;

    // 1. Translucent bouncy emerald slime body (teardrop dome!)
    grp(() => {
      ell(0, 0, bz, rx, ry, rz, jelly, (x, y, z) => {
        if (Math.hypot(x + 2.5, y - 9.2, z - (bz + 6.5)) < 4.5) return sheen;
        if (z < bz - rz * 0.45) return [jelly[0], jelly[0], jelly[1], jelly[2], jelly[2]];
        return jelly;
      });
      // Cute rounded teardrop peak at crown
      ell(0, 0, bz + rz * 0.74, rx * 0.52, ry * 0.52, rz * 0.52, jelly);
    }, true);

    // 2. Cute little sprout stem & twin fluttering green leaves on top!
    const sz = bz + rz * 1.15;
    const lv = Math.sin(ph * 2 - 0.5) * 2.0;
    grp(() => {
      cyl(0, 0, sz - 1.5, sz + 7.2, 1.8, 1.5, stem);
      prm(1, -1.6, 1.6, [
        [0, sz + 6.8], [5.8, sz + 11.4 + lv], [11.6, sz + 10.0 + lv], [6.4, sz + 6.2 + lv * 0.5]
      ], leaf);
      prm(1, -1.6, 1.6, [
        [0, sz + 6.8], [-5.8, sz + 12.2 - lv], [-11.8, sz + 10.8 - lv], [-6.2, sz + 6.6 - lv * 0.5]
      ], leaf);
    }, true);

    // Glossy inner bubbles & adorable slime eyes + rosy cheeks + cheerful smile!
    const ex = rx * 0.76, ez = bz + 5.8;
    dot([ex, 5.2, ez], WHITE, -1, -2); dot([ex, 5.2, ez], OUT, 0, -2);
    dot([ex, 5.2, ez], OUT, -1, -1); dot([ex, 5.2, ez], OUT, 0, -1);
    dot([ex, 5.2, ez], OUT, -1, 0); dot([ex, 5.2, ez], OUT, 0, 0);
    dot([ex, 5.2, ez], OUT, -1, 1); dot([ex, 5.2, ez], OUT, 0, 1);
    dot([ex, 5.2, ez], WHITE, -1, -1);
    dot([ex - 1.0, -4.6, ez], WHITE, -1, -2); dot([ex - 1.0, -4.6, ez], OUT, 0, -2);
    dot([ex - 1.0, -4.6, ez], OUT, 0, -1); dot([ex - 1.0, -4.6, ez], OUT, 0, 0);
    dot([ex - 1.0, -4.6, ez], OUT, 0, 1); dot([ex - 1.0, -4.6, ez], WHITE, -1, -1);
    dot([ex - 0.4, 8.6, ez - 3.4], hx("#ff8aa8"));
    dot([ex - 0.4, 8.6, ez - 3.4], hx("#ff8aa8"), 1, 0);
    dot([ex - 1.6, -7.8, ez - 3.4], hx("#ff8aa8"));
    dot([ex - 0.2, 0.4, ez - 2.6], hx("#164a36"));
    dot([ex - 0.2, 0.4, ez - 2.6], hx("#164a36"), 1, 1);
    dot([ex - 0.2, 0.4, ez - 2.6], hx("#164a36"), 2, 0);
    // Glossy translucent jelly highlight dots on upper-left dome
    dot([2.0, 13.8, bz + 7.2], WHITE);
    dot([2.0, 13.8, bz + 7.2], WHITE, 1, 0);
    dot([2.0, 13.8, bz + 7.2], WHITE, 0, -1);
    dot([-1.0, 15.2, bz + 3.2], hx("#d8ffea"));
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_green_slime_king_iso;
},
function(){
const mon_fire_imp_iso = (() => {
  // 炎の小鬼　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.24;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251320"), WHITE = hx("#fffefd");
  const red = rmp5("#4f1624", "#96242c", "#d83c34", "#f46e4c", "#ffa87a");
  const wing = rmp5("#26122c", "#461e44", "#6b2e5a", "#944678", "#bd6898");
  const horn = rmp5("#59341a", "#9c6428", "#d6a044", "#f4cc6c", "#fff0a8");
  const fire = rmp5("#c83018", "#f06820", "#ff9e24", "#ffe448", "#ffffc8");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hover = 4.0 + Math.sin(ph) * 2.8;
    const flap = Math.sin(ph * 2) * 0.42;
    const flick = Math.sin(ph * 4) * 1.4;
    const tz = 10.2 + hover;
    const hz = 26.8 + hover;

    // 1. Mischievous round red head + twin curved golden horns + pointed imp ears
    grp(() => {
      ell(0.6, 0, hz, 10.0, 10.4, 9.2, red);
      limb([1.5, 5.8, hz + 6.8], [-1.0, 8.6, hz + 14.5], 2.7, 1.0, horn);
      limb([2.0, -5.2, hz + 6.8], [-0.4, -8.2, hz + 14.2], 2.7, 1.0, horn);
      // Pointed ears
      prm(1, 9.2, 12.6, [[-2, hz + 1.0], [1, hz + 5.2], [2, hz - 1.4]], red);
      prm(1, -12.6, -9.2, [[-2, hz + 1.0], [1, hz + 5.2], [2, hz - 1.4]], red);
    }, true);

    // 2. Flapping jagged purple bat wings!
    grp(() => {
      xf(rotX(flap), [-4.5, 6.2, tz + 10.2]);
      prm(2, -6.2, -3.2, [
        [5.0, tz + 10.8], [16.5, tz + 21.8], [19.8, tz + 12.0], [11.5, tz + 6.4]
      ], wing);
      prm(2, -6.2, -3.2, [
        [10.0, tz + 14.0], [20.5, tz + 12.0], [15.5, tz + 5.5]
      ], wing);
      endXf();
    }, true);
    grp(() => {
      xf(rotX(-flap), [-4.5, -6.2, tz + 10.2]);
      prm(2, -6.2, -3.2, [
        [-5.0, tz + 10.8], [-16.5, tz + 21.8], [-19.8, tz + 12.0], [-11.5, tz + 6.4]
      ], wing);
      prm(2, -6.2, -3.2, [
        [-10.0, tz + 14.0], [-20.5, tz + 12.0], [-15.5, tz + 5.5]
      ], wing);
      endXf();
    }, true);

    // 3. Compact mischievous red body, arms & dangling legs
    grp(() => {
      cyl(0, 0, tz, tz + 11.8, 6.8, 6.2, red);
      limb([0.8, 6.6, tz + 9.2], [5.8, 10.2, tz + 5.2], 2.2, 1.9, red);
      limb([1.2, -6.6, tz + 9.2], [6.4, -10.0, tz + 6.2], 2.2, 1.9, red);
      limb([-1.2, 3.8, tz + 1.2], [-2.0, 4.8, tz - 5.2], 2.4, 2.0, red);
      limb([1.8, -3.6, tz + 1.4], [3.2, -4.6, tz - 4.4], 2.4, 2.0, red);
    }, true);

    // 4. Curved red tail extending back-left (-x) tipped with flickering orange-yellow flame!
    const fx = -19.2, fy = 2.0, fz = tz + 11.8;
    grp(() => {
      limb([-5.8, 1.0, tz + 2.0], [-14.2, 2.0, tz + 4.8], 1.7, 1.3, red);
      limb([-14.2, 2.0, tz + 4.8], [fx, fy, fz - 1.5], 1.3, 1.1, red);
    }, true);
    grp(() => {
      ell(fx, fy, fz + 2.4, 3.8, 3.6, 5.2 + flick * 0.4, fire, (x, y, z) => {
        if (z < fz + 2.4 && Math.hypot(x - fx, y - fy) < 2.2) return [fire[3], fire[3], fire[4], WHITE, WHITE];
        if (z > fz + 4.4) return [fire[0], fire[1], fire[1], fire[2], fire[3]];
        return fire;
      });
    }, true);

    // Glaring bright yellow eyes & mischievous fang grin
    const ez = hz + 1.2;
    dot([10.5, 3.6, ez], hx("#ffe63b"), -1, 0); dot([10.5, 3.6, ez], hx("#ffe63b"), 0, 0);
    dot([10.5, 3.6, ez], hx("#ffe63b"), -1, -1); dot([10.5, 3.6, ez], OUT, 0, -1);
    dot([10.5, 3.6, ez], OUT, 0, 0);
    dot([9.9, -2.2, ez], hx("#ffe63b"), 0, 0); dot([9.9, -2.2, ez], hx("#ffe63b"), -1, 0);
    dot([9.9, -2.2, ez], OUT, 0, 0); dot([9.9, -2.2, ez], hx("#ffe63b"), 0, -1);
    dot([10.2, 0.8, ez - 3.2], OUT); dot([10.2, 0.8, ez - 3.2], OUT, 1, 0);
    dot([10.2, 0.8, ez - 3.2], OUT, -1, 0); dot([10.2, 0.8, ez - 3.2], WHITE, -1, 1);
    dot([10.2, 0.8, ez - 3.2], WHITE, 1, 1);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_fire_imp_iso;
},
function(){
const mon_ice_golem_iso = (() => {
  // 氷のゴーレム　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.03;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1c2444"), WHITE = hx("#fffefd");
  const ice = rmp5("#264a86", "#4686cf", "#7ec4f4", "#bde8ff", "#f2ffff");
  const core = rmp5("#0e2c72", "#1e5ec4", "#3ca2ff", "#8cd8ff", "#ffffff");
  const darkIce = rmp5("#1c386c", "#3264a8", "#5a9cd8", "#92cef2", "#d4f2ff");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat }); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2], lz0 = c[2] - e[2];
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else {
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.sin(ph) * 1.6;
    const tz = 12.5 + heave * 0.6;
    const pulse = Math.sin(ph * 2) > 0.25;

    // 1. Massive faceted glacier torso with glowing blue diamond magic core crystal!
    grp(() => {
      box(0, 0, tz + 9.2, 8.8, 10.6, 8.6, ice, (x, y, z) => {
        if (x > 7.8 && Math.abs(y) + Math.abs(z - (tz + 9.6)) < 5.6) return core;
        if (z < tz + 2.8) return darkIce;
        return ice;
      });
      // Protruding faceted diamond crystal core
      prm(2, 7.6, 10.6, [
        [0, tz + 14.8], [4.4, tz + 9.6], [0, tz + 4.4], [-4.4, tz + 9.6]
      ], pulse ? [core[1], core[2], core[3], core[4], WHITE] : core);
    }, true);

    // 2. Angular blocky ice head helmet
    grp(() => {
      box(1.0, 0, tz + 22.8, 6.8, 6.8, 5.2, ice);
      box(1.0, 0, tz + 28.4, 5.4, 5.4, 1.4, ice);
    }, true);

    // 3. Heavy spiked glacier shoulder pauldrons & huge blocky forearms!
    grp(() => {
      box(0, 14.5, tz + 14.5 + heave * 0.5, 6.6, 6.0, 5.8, ice);
      prm(1, 11.5, 17.5, [[-3.5, tz + 19.8 + heave * 0.5], [2.5, tz + 26.8 + heave * 0.5], [4.2, tz + 19.8 + heave * 0.5]], ice);
      box(1.5, 15.8, tz + 3.2 + heave * 0.4, 5.8, 5.2, 6.4, ice);
    }, true);
    grp(() => {
      box(0, -14.5, tz + 14.5 + heave * 0.5, 6.6, 6.0, 5.8, ice);
      prm(1, -17.5, -11.5, [[-3.5, tz + 19.8 + heave * 0.5], [2.5, tz + 26.8 + heave * 0.5], [4.2, tz + 19.8 + heave * 0.5]], ice);
      box(1.5, -15.8, tz + 3.2 + heave * 0.4, 5.8, 5.2, 6.4, ice);
    }, true);

    // 4. Sturdy squared ice legs planted solidly
    grp(() => {
      box(-1.2, 6.4, 5.8, 5.4, 4.8, 5.8, darkIce);
    }, true);
    grp(() => {
      box(1.2, -6.4, 5.8, 5.4, 4.8, 5.8, darkIce);
    }, true);

    // Glowing dark-navy slit eyes & bright diamond core highlight
    const ez = tz + 23.2;
    dot([7.9, 3.0, ez], OUT, -1, 0); dot([7.9, 3.0, ez], hx("#1e4488"), 0, 0);
    dot([7.9, -2.2, ez], hx("#1e4488"), 0, 0); dot([7.9, -2.2, ez], OUT, 1, 0);
    dot([10.7, 0.8, tz + 10.6], WHITE);
    dot([10.7, 0.8, tz + 10.6], WHITE, -1, 0);

    // Orbiting cold frost crystal sparkles
    for (let i = 0; i < 3; i++) {
      const a = ph + (i * Math.PI * 2) / 3;
      const fx = 40 + Math.cos(a) * 28;
      const fy = 36 + Math.sin(a) * 14 + Math.sin(ph * 2 + i) * 4;
      if (fx >= 4 && fx <= S - 5 && fy >= 4 && fy <= S - 5) {
        spark(fx, fy, (i === 0 || pulse) ? 2 : 1, hx("#b8f0ff"));
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.24, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_ice_golem_iso;
},
function(){
const mon_shadow_bat_iso = (() => {
  // 影コウモリ　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#160e20"), WHITE = hx("#fffefd");
  const body = rmp5("#1c142c", "#32234a", "#4e386d", "#725696", "#9c7ec0");
  const mem = rmp5("#261634", "#442654", "#663a78", "#8e58a0", "#ba80c8");
  const earIn = rmp5("#3a1b34", "#642b4e", "#8f446b", "#ba668c", "#de8eb0");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(3, Math.min(9, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 2) * 0.45;
    const hover = Math.sin(ph * 2 - 0.6) * 4.2 + 8.0;

    // 1. Round fuzzy dark-purple bat body & big pointed ears!
    grp(() => {
      ell(0, 0, hover, 9.2, 9.8, 10.6, body);
      // Pointed ears angled up-side
      prm(2, -1.8, 1.8, [[4.5, hover + 6.5], [10.0, hover + 18.8], [1.2, hover + 12.0]], body);
      prm(2, 0.2, 2.2, [[4.8, hover + 8.2], [8.5, hover + 16.0], [2.8, hover + 11.2]], earIn);
      prm(2, -1.8, 1.8, [[-4.5, hover + 6.5], [-10.0, hover + 18.8], [-1.2, hover + 12.0]], body);
      prm(2, 0.2, 2.2, [[-4.8, hover + 8.2], [-8.5, hover + 16.0], [-2.8, hover + 11.2]], earIn);
      // Tiny dangling clawed feet
      ell(1.2, 3.8, hover - 10.8, 2.2, 2.0, 2.4, body);
      ell(1.8, -3.6, hover - 10.8, 2.2, 2.0, 2.4, body);
    }, true);

    // 2. Wide dramatic jagged flapping bat wings!
    grp(() => {
      xf(mm(rotX(flap), rotZ(0.28)), [-1.0, 7.6, hover + 3.0]);
      // Thick leading wing arm bone + scalloped membrane panels
      limb([-1.0, 7.6, hover + 3.0], [-3.0, 24.5, hover + 13.0], 2.0, 1.2, body);
      prm(2, -4.4, -1.2, [
        [6.8, hover + 3.8], [19.5, hover + 15.2], [25.5, hover + 6.5], [14.0, hover - 3.0]
      ], mem);
      prm(2, -4.4, -1.2, [
        [15.0, hover + 10.5], [27.5, hover + 11.2], [24.0, hover - 1.5], [17.0, hover + 1.5]
      ], mem);
      endXf();
    }, true);

    grp(() => {
      xf(mm(rotX(-flap), rotZ(-0.28)), [-1.0, -7.6, hover + 3.0]);
      limb([-1.0, -7.6, hover + 3.0], [-3.0, -24.5, hover + 13.0], 2.0, 1.2, body);
      prm(2, -4.4, -1.2, [
        [-6.8, hover + 3.8], [-19.5, hover + 15.2], [-25.5, hover + 6.5], [-14.0, hover - 3.0]
      ], mem);
      prm(2, -4.4, -1.2, [
        [-15.0, hover + 10.5], [-27.5, hover + 11.2], [-24.0, hover - 1.5], [-17.0, hover + 1.5]
      ], mem);
      endXf();
    }, true);

    // Glowing red cave-bat eyes & tiny white fangs!
    dot([9.4, 3.6, hover + 1.6], hx("#ff2a48"), -1, 0); dot([9.4, 3.6, hover + 1.6], hx("#ff2a48"), 0, 0);
    dot([9.4, 3.6, hover + 1.6], hx("#ff2a48"), -1, 1); dot([9.4, 3.6, hover + 1.6], hx("#ff2a48"), 0, 1);
    dot([9.4, 3.6, hover + 1.6], WHITE, -1, 0);
    dot([8.8, -2.4, hover + 1.6], hx("#ff2a48"), 0, 0); dot([8.8, -2.4, hover + 1.6], hx("#ff2a48"), 0, 1);
    dot([8.8, -2.4, hover + 1.6], WHITE, 0, 0);
    dot([9.2, 0.8, hover - 2.2], OUT); dot([9.2, 0.8, hover - 2.2], OUT, 1, 0);
    dot([9.2, 0.8, hover - 2.2], OUT, -1, 0); dot([9.2, 0.8, hover - 2.2], WHITE, -1, 1);
    dot([9.2, 0.8, hover - 2.2], WHITE, 1, 1);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_shadow_bat_iso;
},
function(){
const mon_mushroom_walker_iso = (() => {
  // 歩きキノコ　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#281622"), WHITE = hx("#fffefd");
  const cap = rmp5("#661a2c", "#b02636", "#e44242", "#ff7466", "#ffafa0");
  const spot = rmp5("#6b5c6e", "#b0a4ae", "#e0d8d8", "#f7f2ee", "#ffffff");
  const stalk = rmp5("#6a4e4e", "#b08c7e", "#e4cbb8", "#f7e6d6", "#fff8ee");
  const gill = rmp5("#593a3c", "#92685e", "#c49680", "#dfb89e", "#f0d4be");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(5, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bounce = Math.abs(step) * 2.2;
    const wobble = step * 0.13;
    const bz = 5.4 + bounce;

    // 1. Plump red mushroom cap with crisp round white spots & pleated cream gills!
    grp(() => {
      xf(rotY(wobble), [0, 0, bz + 14]);
      // Underside gill rim
      cyl(0, 0, bz + 14.0, bz + 16.5, 19.2, 19.8, gill, (x, y, z) => (Math.round(Math.atan2(y, x) * 9) & 1) === 0 ? stalk : gill);
      // Plump domed red cap hugging spots along 3D surface!
      ell(0, 0, bz + 20.5, 20.2, 20.4, 14.5, cap, (x, y, z) => {
        if (z < bz + 15.8) return gill;
        if (Math.hypot(x - 10.5, y - 9.0, z - (bz + 25.0)) < 5.0) return spot;
        if (Math.hypot(x - 12.2, y + 7.2, z - (bz + 24.0)) < 4.5) return spot;
        if (Math.hypot(x + 2.5, y - 2.0, z - (bz + 34.0)) < 5.4) return spot;
        if (Math.hypot(x + 11.5, y - 8.5, z - (bz + 24.0)) < 4.8) return spot;
        if (Math.hypot(x + 11.0, y + 9.0, z - (bz + 25.0)) < 4.2) return spot;
        return cap;
      });
      endXf();
    }, true);

    // 2. Stout cute ivory-cream stalk body with waving arms & trudging feet!
    grp(() => {
      cyl(0, 0, bz, bz + 15.5, 11.2, 9.6, stalk);
      ell(0, 0, bz + 3.0, 11.6, 11.6, 5.2, stalk);
    }, true);
    grp(() => {
      limb([1.5, 10.2, bz + 9.2], [5.8, 15.8, bz + 8.0 + step * 2.8], 3.0, 2.7, stalk);
    }, true);
    grp(() => {
      limb([2.0, -10.2, bz + 9.2], [6.4, -15.6, bz + 8.0 - step * 2.8], 3.0, 2.7, stalk);
    }, true);
    // Cute walking stubby feet
    grp(() => { ell(1.8 + step * 3.8, 5.8, 2.2 + Math.max(0, step) * 2.0, 4.4, 3.6, 2.6, gill); }, true);
    grp(() => { ell(2.8 - step * 3.8, -5.6, 2.2 + Math.max(0, -step) * 2.0, 4.4, 3.6, 2.6, gill); }, true);

    // Adorable glossy dark eyes, rosy cheeks & cheerful smile on stalk
    const ez = bz + 7.2;
    dot([11.2, 3.8, ez], WHITE, -1, -1); dot([11.2, 3.8, ez], OUT, 0, -1);
    dot([11.2, 3.8, ez], OUT, -1, 0); dot([11.2, 3.8, ez], OUT, 0, 0);
    dot([11.2, 3.8, ez], OUT, -1, 1); dot([11.2, 3.8, ez], OUT, 0, 1);
    dot([10.5, -2.2, ez], OUT, 0, -1); dot([10.5, -2.2, ez], OUT, 0, 0);
    dot([10.5, -2.2, ez], OUT, 0, 1); dot([10.5, -2.2, ez], WHITE, -1, -1);
    dot([10.8, 6.0, ez - 2.4], hx("#ff949c")); dot([10.8, 6.0, ez - 2.4], hx("#ff949c"), 1, 0);
    dot([10.0, -4.4, ez - 2.4], hx("#ff949c"));
    dot([11.0, 0.9, ez - 3.0], hx("#6e2e36")); dot([11.0, 0.9, ez - 3.0], hx("#6e2e36"), 1, 0);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_mushroom_walker_iso;
},
function(){
const mon_stone_gargoyle_mini_iso = (() => {
  // 石像ガーゴイル　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.05;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#201c28"), WHITE = hx("#fffefd");
  const stone = rmp5("#363544", "#5c5d70", "#86899e", "#b0b4c8", "#d8dcea");
  const ped = rmp5("#2c2d3a", "#4b4d5f", "#707386", "#989cb0", "#c2c6d8");
  const moss = rmp5("#203a24", "#366832", "#589c44", "#86c85e", "#b8e882");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(5, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const spread = 0.08 + Math.sin(ph) * 0.16;
    const glow = Math.sin(ph) > 0.2;

    // 1. Stepped isometric mossy stone pedestal
    grp(() => {
      box(0, 0, 2.2, 13.5, 13.5, 2.2, ped, (x, y, z) => (y > 9 && z > 2.4 && x > 4) ? moss : ped);
      box(0, 0, 6.2, 11.4, 11.4, 2.0, ped, (x, y, z) => (x > 6 && y < -4 && z > 6.8) ? moss : ped);
      box(0, 0, 9.6, 12.6, 12.6, 1.4, stone, (x, y, z) => (z > 10.2 && x > 4 && y > 4) ? moss : stone);
    }, true);

    // 2. Sculpted crouched stone gargoyle body & folded/crossed muscular arms!
    grp(() => {
      cyl(0, 0, 11.0, 25.4, 8.2, 7.6, stone);
      // Crouched stone legs
      ell(2.6, 6.6, 13.4, 3.8, 3.2, 3.4, stone);
      ell(3.8, -6.2, 13.4, 3.8, 3.2, 3.4, stone);
      // Muscular arms folded cleanly across chest
      limb([0.5, 8.6, 22.8], [7.8, 2.0, 19.8], 3.0, 2.6, stone);
      limb([1.2, -8.6, 22.8], [8.2, -2.0, 19.0], 3.0, 2.6, stone);
    }, true);

    // 3. Stone gargoyle head, curled horns & pointed ears
    const hz = 31.8;
    grp(() => {
      ell(1.0, 0, hz, 8.8, 9.0, 8.2, stone);
      ell(5.8, 0, hz - 2.6, 5.2, 4.6, 3.4, stone);
      limb([1.5, 5.2, hz + 5.8], [-1.5, 8.2, hz + 12.2], 2.4, 1.0, stone);
      limb([2.0, -5.0, hz + 5.8], [-1.0, -8.0, hz + 12.0], 2.4, 1.0, stone);
      prm(1, 7.8, 11.2, [[-2, hz + 1.0], [1, hz + 5.0], [2, hz - 1.2]], stone);
      prm(1, -11.2, -7.8, [[-2, hz + 1.0], [1, hz + 5.0], [2, hz - 1.2]], stone);
    }, true);

    // 4. Sculpted stone bat wings slightly spreading outward!
    grp(() => {
      xf(rotX(spread), [-4.5, 6.5, 22.5]);
      prm(2, -7.2, -4.2, [[5.5, 22.0], [16.5, 36.8], [19.2, 24.5], [10.0, 17.5]], stone);
      prm(2, -7.2, -4.2, [[10.5, 26.8], [20.0, 24.8], [14.5, 16.5]], stone);
      endXf();
    }, true);
    grp(() => {
      xf(rotX(-spread), [-4.5, -6.5, 22.5]);
      prm(2, -7.2, -4.2, [[-5.5, 22.0], [-16.5, 36.8], [-19.2, 24.5], [-10.0, 17.5]], stone);
      prm(2, -7.2, -4.2, [[-10.5, 26.8], [-20.0, 24.8], [-14.5, 16.5]], stone);
      endXf();
    }, true);

    // Glowing red piercing eyes that flare brighter mid-cycle!
    const eyeCol = glow ? hx("#ff3648") : hx("#cc2838");
    const e1 = scr(9.4, 3.0, hz + 0.6), e2 = scr(8.8, -2.2, hz + 0.6);
    dot([9.4, 3.0, hz + 0.6], eyeCol, -1, 0); dot([9.4, 3.0, hz + 0.6], eyeCol, 0, 0);
    dot([8.8, -2.2, hz + 0.6], eyeCol, 0, 0);
    if (glow) {
      spark(e1[0] - 1, e1[1], 1, hx("#ff6872"));
      spark(e2[0], e2[1], 1, hx("#ff6872"));
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_stone_gargoyle_mini_iso;
},
function(){
const mon_baby_dragon_red_iso = (() => {
  // 赤い子竜　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 53, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#281320"), WHITE = hx("#fffefd");
  const red = rmp5("#5c1824", "#aa2428", "#e24234", "#ff7252", "#ffa882");
  const belly = rmp5("#6a4a24", "#ba8836", "#efc258", "#ffe488", "#fff6c8");
  const wing = rmp5("#7a2c18", "#c85820", "#f4962c", "#ffd052", "#fff2a0");
  const horn = rmp5("#5a4430", "#9c7c52", "#d8be84", "#f4e6b4", "#fffce0");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(3, Math.min(8, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.85))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 2) * 0.36;
    const bob = Math.sin(ph * 2) * 0.85;
    const wag = Math.sin(ph) * 2.2;
    const tz = 6.2 + bob;
    const hz = 25.0 + bob;

    // 1. Chubby red scaly body with ribbed cream-yellow belly!
    grp(() => {
      ell(0, 0, tz + 6.4, 8.8, 9.0, 9.0, red, (x, y, z) => {
        if (x > 3.8 && Math.abs(y) < 5.6 && z > tz - 0.5 && z < tz + 13.0) {
          return (Math.round(z / 2.8) & 1) === 0 ? belly : [belly[0], belly[1], belly[2], belly[2], belly[3]];
        }
        return red;
      });
      // Cute sturdy little dragon legs & feet
      ell(2.6, 7.2, 3.0, 3.8, 3.2, 3.2, red);
      ell(3.8, -6.8, 3.0, 3.8, 3.2, 3.2, red);
      // Tiny stubby arms
      limb([3.0, 7.2, tz + 9.2], [7.2, 8.2, tz + 5.8], 2.2, 1.8, red);
      limb([3.5, -7.2, tz + 9.2], [7.8, -7.6, tz + 5.8], 2.2, 1.8, red);
    }, true);

    // 2. Cute big baby dragon head, rounded snout & tan-gold horns!
    grp(() => {
      ell(2.0, 0, hz, 9.4, 9.4, 8.4, red);
      ell(9.0, 0, hz - 2.0, 6.2, 6.0, 4.6, red);
      // Horns curving gently back
      limb([-1.5, 4.6, hz + 5.8], [-6.8, 6.8, hz + 13.0], 2.4, 1.0, horn);
      limb([-1.0, -4.6, hz + 5.8], [-6.2, -6.8, hz + 12.6], 2.4, 1.0, horn);
      // Dorsal tiny spikes
      ell(-5.5, 0, hz + 2.0, 2.2, 1.6, 2.6, belly);
      ell(-6.8, 0, tz + 10.5, 2.2, 1.6, 2.4, belly);
    }, true);

    // 3. Small flapping red-and-amber webbed dragon wings!
    grp(() => {
      xf(rotX(flap), [-4.5, 6.0, tz + 12.8]);
      limb([-4.5, 6.0, tz + 12.8], [-11.5, 16.5, tz + 24.5], 1.7, 1.0, red);
      prm(2, -7.8, -4.8, [[5.2, tz + 12.2], [16.8, tz + 24.5], [17.8, tz + 14.5], [9.5, tz + 9.5]], wing);
      endXf();
    }, true);
    grp(() => {
      xf(rotX(-flap), [-4.5, -6.0, tz + 12.8]);
      limb([-4.5, -6.0, tz + 12.8], [-11.5, -16.5, tz + 24.5], 1.7, 1.0, red);
      prm(2, -7.8, -4.8, [[-5.2, tz + 12.2], [-16.8, tz + 24.5], [-17.8, tz + 14.5], [-9.5, tz + 9.5]], wing);
      endXf();
    }, true);

    // 4. Curling wagging tail behind (-x)
    grp(() => {
      limb([-6.2, 0, tz + 3.0], [-14.2, 3.0 + wag * 0.6, tz + 1.8], 3.6, 2.2, red);
      limb([-14.2, 3.0 + wag * 0.6, tz + 1.8], [-21.0, 5.2 + wag, tz + 5.6], 2.2, 1.2, red);
      ell(-21.6, 5.4 + wag, tz + 6.4, 2.0, 1.6, 2.2, belly);
    }, true);

    // Big glossy round dragon eye & nostrils!
    dot([9.6, 5.6, hz + 0.6], WHITE, -1, -1); dot([9.6, 5.6, hz + 0.6], OUT, 0, -1);
    dot([9.6, 5.6, hz + 0.6], OUT, -1, 0); dot([9.6, 5.6, hz + 0.6], OUT, 0, 0);
    dot([9.6, 5.6, hz + 0.6], OUT, -1, 1); dot([9.6, 5.6, hz + 0.6], OUT, 0, 1);
    dot([9.6, 5.6, hz + 0.6], hx("#ffd84c"), -1, 1);
    dot([14.4, 1.8, hz - 0.6], OUT); dot([13.6, -1.6, hz - 0.6], OUT);

    // Puffing cute orange-yellow fire sparks from mouth!
    const mouth = scr(14.8, 0.2, hz - 3.6);
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 12) % N) / N;
      const sx = mouth[0] + u * 11;
      const sy = mouth[1] - u * 5 + Math.sin(u * Math.PI * 3) * 2.0;
      if (sx < S - 4 && sy > 4) spark(sx, sy, u < 0.4 ? 2 : 1, i === 0 ? hx("#ffe84c") : hx("#ff7828"));
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_baby_dragon_red_iso;
},
function(){
const mon_bone_warrior_iso = (() => {
  // 骸骨兵士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 56, K = 1.18;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#231826"), WHITE = hx("#fffefd");
  const bone = rmp5("#5c505a", "#9c9090", "#d4cbb8", "#efe8da", "#fffcf2");
  const core = rmp5("#16131f", "#242032", "#342f48", "#484260", "#5e5678");
  const rust = rmp5("#3b221e", "#6b3b2a", "#965836", "#b87a4e", "#d49e72");
  const iron = rmp5("#2c3044", "#505a74", "#7e8ba8", "#aeb9d2", "#dce4f4");
  const cloth = rmp5("#501824", "#8c2830", "#c44242", "#e47266", "#f8a698");
  const blade = rmp5("#3c445c", "#7482a2", "#b0bed8", "#dce6f8", "#ffffff");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg; o.bc = wld(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const clatter = Math.abs(Math.sin(ph * 6)) * 1.1;
    const swAng = -0.15 + 0.25 * Math.sin(ph * 2);
    const tz = 9.0;
    const hz = 30.8;

    // 1. Crisp ivory skull + animated chattering lower jaw!
    grp(() => {
      ell(0.4, 0, hz + 1.2, 9.6, 9.8, 9.0, bone);
      // Animated jaw clacking up/down
      box(4.8, 0, hz - 6.8 - clatter, 4.4, 5.2, 2.2, bone);
    }, true);

    // 2. Near bony arm (+y) & weathered rusted round shield!
    grp(() => {
      limb([0.5, 7.6, tz + 10.6], [6.2, 10.4, tz + 5.8], 1.7, 1.5, bone);
      xf(rotZ(-0.52), [7.6, 13.0, tz + 6.4]);
      ell(7.6, 13.0, tz + 6.4, 8.2, 2.0, 8.4, rust, (x, y, z) => {
        const dx = (x - 7.6) / 8.2, dz = (z - (tz + 6.4)) / 8.4;
        const r = Math.hypot(dx, dz);
        if (r > 0.72) return iron;
        if (Math.abs(dx) < 0.16 && Math.abs(dz) < 0.16) return iron;
        return rust;
      });
      ell(7.6, 14.8, tz + 6.4, 2.2, 1.1, 2.2, iron);
      endXf();
    }, true);

    // 3. Far bony arm (-y) & short gleaming dagger/sword!
    grp(() => {
      const piv = [0.5, -7.8, tz + 11.2];
      xf(rotY(swAng), piv);
      limb(piv, [7.2, -12.6, tz + 10.2], 1.7, 1.5, bone);
      cyl(7.6, -13.0, tz + 7.6, tz + 12.8, 1.2, 1.1, rust);
      box(7.6, -13.0, tz + 13.2, 1.5, 3.8, 1.1, iron);
      prm(1, -14.6, -11.4, [
        [6.3, tz + 14.0], [8.9, tz + 14.0], [8.4, tz + 26.2], [7.6, tz + 28.8], [6.8, tz + 26.2]
      ], blade);
      endXf();
    }, true);

    // 4. Exposed ribcage over dark spine core & tattered red loincloth!
    grp(() => {
      cyl(0, 0, tz + 3.0, tz + 12.6, 6.2, 6.8, core, (x, y, z) => {
        if (x > 2.2 && z > tz + 4.5 && (Math.round(z / 2.2) & 1) === 0) return bone;
        if (Math.abs(y) > 4.6 && z > tz + 4.5 && (Math.round(z / 2.2) & 1) === 0) return bone;
        return core;
      });
      // Pelvis & tattered crimson cloth waist wrap
      cyl(0, 0, tz - 0.8, tz + 3.6, 6.4, 6.0, cloth);
    }, true);

    // 5. Slim bony legs & feet
    grp(() => {
      cyl(-1.4, 4.4, 1.8, 9.2, 1.7, 1.6, bone);
      ell(1.4, 4.4, 1.8, 3.6, 2.5, 1.7, bone);
    }, true);
    grp(() => {
      cyl(1.6, -4.2, 1.8, 9.2, 1.7, 1.6, bone);
      ell(4.4, -4.2, 1.8, 3.6, 2.5, 1.7, bone);
    }, true);

    // Dark skull eye sockets, nasal triangle & teeth cracks!
    dot([10.0, 3.6, hz + 0.2], OUT, -1, -1); dot([10.0, 3.6, hz + 0.2], OUT, 0, -1);
    dot([10.0, 3.6, hz + 0.2], OUT, -1, 0); dot([10.0, 3.6, hz + 0.2], OUT, 0, 0);
    dot([10.0, 3.6, hz + 0.2], OUT, -1, 1); dot([10.0, 3.6, hz + 0.2], OUT, 0, 1);
    dot([9.4, -2.2, hz + 0.2], OUT, 0, -1); dot([9.4, -2.2, hz + 0.2], OUT, 0, 0);
    dot([9.4, -2.2, hz + 0.2], OUT, 0, 1);
    dot([9.7, 0.8, hz - 2.6], OUT);
    // Clattering teeth row
    dot([9.2, 2.2, hz - 5.2 - clatter * 0.5], OUT);
    dot([9.2, 0.4, hz - 5.2 - clatter * 0.5], OUT);
    dot([9.2, -1.4, hz - 5.2 - clatter * 0.5], OUT);

    const tp = t % 24;
    if (tp < 7) star([8.4, -14.2, tz + 28.0], [0, 1, 2, 1, 0, 0, 0][tp], hx("#fff3b0"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return mon_bone_warrior_iso;
}
]);

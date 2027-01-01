window.pixelBatch("9521-iso",[
function(){
const fx_level_up_pillar_iso = (() => {
  // 昇格の光柱　12fps・24コマ（アイソメトリック立体）
  const OX = 40, OY = 60, LOOP = 24;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const G = ["#6e3210", "#b8621a", "#ee9a20", "#ffcc30", "#ffea80", "#fffbe0", "#ffffff"].map(rgb);

  function still() {}
  function move() {}

  // 地面の輪：画面の点を地面(z=0)へ戻し、半径で帯を塗る
  function ground(r0, r1, front, color) {
    for (let y = Math.floor(OY - r1 * 0.72); y <= OY + r1 * 0.72; y++) {
      for (let x = Math.floor(OX - r1 * 1.42); x <= OX + r1 * 1.42; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X = sy + sx / 2, Y = sy - sx / 2, d = Math.hypot(X, Y);
        if (d >= r0 && d < r1 && (X + Y >= 0) === front) pset(x, y, color(d, Math.atan2(Y, X)));
      }
    }
  }
  function circleBand(f, front) {
    part(() => {
      ground(17.5, 22, front, (d, a) => {
        if (mod(a * 8 / TAU - f / 24, 1) < 0.18 && d > 18.6 && d < 21.4) return G[6];
        return d > 20.8 ? G[2] : d > 19.6 ? G[3] : d > 18.6 ? G[4] : G[2];
      });
    }, G[0]);
    part(() => ground(12.5, 14.3, front, (d, a) => mod(a * 6 / TAU + f / 12, 1) < 0.62 ? G[4] : 0), G[1]);
  }
  function cube(X, Y, z, s) {
    const q = (a, b, c) => at(X + a * s, Y + b * s, z + c * s);
    part(() => {
      poly([q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1)], G[3]);
      poly([q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1)], G[2]);
      poly([q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)], G[5]);
    }, G[0]);
  }
  function cubes(f, front) {
    for (let i = 0; i < 7; i++) {
      const t = mod(f / 24 + i * 3 / 7, 1), a = i * TAU / 7 + t * 2.2;
      const X = Math.cos(a) * 17, Y = Math.sin(a) * 17;
      if ((X + Y >= 0) !== front) continue;
      cube(X, Y, 3 + t * 36, 2.6 * Math.min(1, Math.min(t * 5, (1 - t) * 2.5)));
    }
  }

  function over(f) {
    circleBand(f, false);
    cubes(f, false);
    const w = 11.6 + Math.sin(f / 24 * TAU * 2) * 0.9;
    part(() => {
      for (let x = OX - 13; x <= OX + 13; x++) {
        const u = Math.abs(x - OX) / w;
        if (u > 1) continue;
        const top = Math.round(8 + 8 * u * u + 3.2 * Math.sin((x - OX) * 1.25 + f / 24 * TAU * 3) * (0.4 + u));
        const bottom = Math.round(OY + w * 0.5 * Math.sqrt(1 - u * u));
        for (let y = Math.max(8, top); y <= bottom; y++) {
          let v = u;
          const lane = mod(x - OX + 40, 5);
          if (mod(y + f * 4 + Math.floor((x - OX + 40) / 5) * 11, 24) < 9 && lane < 2) v -= 0.34;
          if (y < top + 4) v += 0.18;
          if (y > bottom - 3) v -= 0.3;
          pset(x, y, v < 0.26 ? G[6] : v < 0.5 ? G[5] : v < 0.7 ? G[4] : v < 0.88 ? G[3] : G[2]);
        }
      }
    }, G[1]);
    for (const [dx, off, len] of [[-18, 0, 9], [17, 8, 11], [-23, 15, 7], [23, 3, 7]]) {
      const t = mod(f + off, 24) / 24, y = OY - 2 - t * 42;
      part(() => { line(OX + dx, y, OX + dx, y + len * (1 - t * 0.6), G[5]); }, G[2]);
    }
    circleBand(f, true);
    cubes(f, true);
    for (const [dx, phase, r] of [[-21, 0, 4], [20, 0.3, 4], [-13, 0.55, 3], [15, 0.72, 3], [-26, 0.82, 2], [26, 0.6, 2], [0, 0.15, 3]]) {
      const t = mod(f / 24 + phase, 1);
      spark(OX + dx + Math.sin(t * TAU + phase * 8) * 2, OY - 1 - t * 47, Math.round(r * Math.min(1, Math.sin(t * Math.PI) * 1.5)), G[3], G[0]);
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_level_up_pillar_iso;
},
function(){
const fx_confetti_party_iso = (() => {
  // お祝い紙吹雪　12fps・36コマ（アイソメトリック立体）
  const OX = 40, OY = 59, LOOP = 36;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const TONES = [
    ["#8e1d3c", "#d42e48", "#ff4d5e", "#ff98a0"],
    ["#1f3c8c", "#2a68d0", "#3f90ff", "#98c8ff"],
    ["#9a6208", "#e0a012", "#ffd83d", "#fff29a"],
    ["#14623c", "#239a52", "#3fce6a", "#9cf0a8"],
    ["#90306c", "#d8509c", "#ff86c6", "#ffc4e2"]
  ].map(t => t.map(rgb));

  function still() {}
  function move() {}

  // 中心(X,Y,z)の紙片を、向き(yaw,pitch)の長方形として投影する
  function paper(X, Y, z, yaw, pitch, a, b, tone) {
    const u = [Math.cos(yaw) * Math.cos(pitch) * a, Math.sin(yaw) * Math.cos(pitch) * a, Math.sin(pitch) * a];
    const v = [-Math.sin(yaw) * b, Math.cos(yaw) * b, 0];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1, front = n[0] + n[1] + n[2] >= 0;
    n = n.map(c => (front ? c : -c) / len);
    const light = -0.2 * n[0] + 0.56 * n[1] + 0.8 * n[2];
    const k = Math.max(0, Math.min(3, (light > 0.75 ? 3 : light > 0.25 ? 2 : 1) - (front ? 0 : 1)));
    const q = (s, t) => at(X + u[0] * s + v[0] * t, Y + u[1] * s + v[1] * t, z + u[2] * s + v[2] * t);
    part(() => {
      poly([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], tone[k]);
      line(...q(-1, 0), ...q(1, 0), tone[k]);
      line(...q(-1, -0.55), ...q(1, -0.55), tone[Math.min(3, k + 1)]);
    });
  }
  function world(sx, depth) { return [(depth + sx) / 2, (depth - sx) / 2]; }

  function over(f) {
    const t0 = f / 36;
    for (let i = 0; i < 9; i++) {
      const [X, Y] = world(-25 + i * 6.3 + (i % 3), [-12, 8, -2, 16, -8, 12, 2, 18, -4][i]);
      paper(X, Y, 0, i * 1.7, 0, 3.4, 1.8, TONES[(i * 2) % 5]);
    }
    const list = [];
    for (let i = 0; i < 28; i++) {
      const col = i % 7, row = Math.floor(i / 7);
      const sx = (col - 3) * 9.2 + [0, 2.5, -2, 1, -2.5, 2, -1][(i * 3) % 7];
      const depth = [-14, 6, -4, 14, -10, 10, 0][(col * 3 + row * 2) % 7];
      const t = mod(t0 + row / 4 + [0, 0.13, 0.05, 0.19, 0.09, 0.02, 0.16][col], 1);
      list.push({ i, sx: sx + Math.sin(TAU * (t0 * 2 + i * 0.31)) * 2, depth, z: 40 * (1 - t), s: Math.min(1, 0.45 + Math.min(t, 1 - t) * 7) });
    }
    list.sort((p, q) => p.depth - q.depth);
    for (const p of list) {
      const [X, Y] = world(p.sx, p.depth);
      const yaw = p.i * 2.4 + TAU * t0 * (p.i % 2 ? 1 : -1);
      paper(X, Y, p.z, yaw, p.i * 1.3 + TAU * t0 * (1 + p.i % 2), 3.7 * p.s, 2.1 * p.s, TONES[(p.i * 2 + Math.floor(p.i / 7)) % 5]);
    }
    for (const [sx, depth, off, k] of [[-23, 4, 0, 4], [-5, -12, 0.55, 1], [13, 12, 0.3, 2], [23, -6, 0.78, 3]]) {
      const t = mod(t0 + off, 1), z = 40 - t * 26, tone = TONES[k];
      const grow = Math.min(1, 0.15 + Math.min(t, 1 - t) * 6);
      part(() => {
        for (let j = 0; j < 26 * grow; j++) {
          const s = j / 25, a = s * TAU * 1.7 + TAU * t0 * 2 + k;
          const [X, Y] = world(sx + Math.cos(a) * 3.6, depth + Math.sin(a) * 3.6);
          const [px0, py0] = at(X, Y, z - s * 14);
          const c = Math.sin(a) > 0 ? tone[2] : tone[1];
          pset(px0, py0, c); pset(px0 + 1, py0, c); pset(px0, py0 + 1, Math.sin(a) > 0 ? tone[3] : tone[0]);
        }
      });
    }
    for (const [x, y, at0, r] of [[16, 16, 0, 4], [63, 22, 9, 4], [30, 40, 18, 3], [52, 9, 27, 3], [68, 52, 4, 3], [11, 50, 22, 3]]) {
      const t = mod(f - at0, 36);
      if (t < 18) spark(x, y + t * 0.3, Math.round(r * Math.sin((t + 1) / 19 * Math.PI)), rgb("#ffd83d"), rgb("#9a5a10"));
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_confetti_party_iso;
},
function(){
const fx_dark_aura_iso = (() => {
  // 闇の揺らめき　12fps・32コマ（アイソメトリック立体）
  const OX = 40, OY = 60, LOOP = 32;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const V = ["#12061f", "#2a0f45", "#4b1c78", "#7a32b6", "#b462ec", "#eab4ff"].map(rgb);
  const RED = ["#4a0a18", "#c81e3c", "#ff4658", "#ffb4a4"].map(rgb);

  function still() {}
  function move() {}

  function ground(r0, r1, color) {
    for (let y = Math.floor(OY - r1 * 0.72); y <= OY + r1 * 0.72; y++) {
      for (let x = Math.floor(OX - r1 * 1.42); x <= OX + r1 * 1.42; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X = sy + sx / 2, Y = sy - sx / 2, d = Math.hypot(X, Y);
        if (d >= r0 && d < r1) pset(x, y, color(d, Math.atan2(Y, X)));
      }
    }
  }
  // 根元が丸く、先がうねりながら細くなる炎の舌
  function tongue(sx, depth, h, w, seed, f) {
    const ph = f / 32 * TAU, bx = OX + sx, by = Math.round(OY + depth / 2);
    const H = h * (1 + 0.08 * Math.sin(ph * 2 + seed * 3));
    part(() => {
      for (let k = -Math.floor(w * 0.5); k <= H; k++) {
        const t = Math.max(0, k / H);
        const half = k < 0 ? w * Math.sqrt(Math.max(0, 1 - (k / (w * 0.55)) ** 2)) : w * Math.pow(1 - t, 0.8) * (1 + 0.2 * Math.sin(t * 11 - ph * 3 + seed));
        const off = Math.sin(t * 5.5 - ph * 2 + seed) * 4 * t;
        for (let x = Math.ceil(bx + off - half); x <= bx + off + half; x++) {
          const u = (x - bx - off) / Math.max(1, half), au = Math.abs(u);
          let c = au > 0.7 || t > 0.82 ? 1 : au > 0.44 || t > 0.62 ? 2 : au > 0.2 || t > 0.4 ? 3 : 4;
          if (t < 0.17 && au < 0.3) c = 5;
          if (t > 0.12 && t < 0.75 && Math.abs(u - 0.38 * Math.sin(k * 0.34 - ph * 3 + seed)) < 0.13) c = 0;
          pset(x, by - k, V[c]);
        }
      }
    }, V[0]);
  }
  function shard(sx, depth, z, s) {
    const X = (depth + sx) / 2, Y = (depth - sx) / 2;
    const q = (a, b, c) => at(X + a * s, Y + b * s, z + c * s);
    part(() => {
      poly([q(-1, 1, 0), q(0, 0, -2), q(0, 0, 0)], V[2]);
      poly([q(-1, 1, 0), q(1, 1, 0), q(0, 0, -2)], V[2]);
      poly([q(1, -1, 0), q(1, 1, 0), q(0, 0, -2)], V[1]);
      poly([q(-1, 1, 0), q(1, 1, 0), q(0, 0, 2)], V[3]);
      poly([q(1, -1, 0), q(1, 1, 0), q(0, 0, 2)], V[2]);
      line(...q(1, 1, 0), ...q(0, 0, 2), V[4]);
    }, V[0]);
  }

  function over(f) {
    const ph = f / 32 * TAU;
    part(() => {
      ground(0, 18.5, (d, a) => mod(a * 3 / TAU + d / 9 - f / 32, 1) < 0.28 ? V[2] : d > 13 ? V[1] : V[0]);
      ground(18.5, 22.5, (d, a) => {
        if (mod(a * 10 / TAU + f / 32, 1) < 0.16 && d > 19.4 && d < 21.6) return RED[2];
        return d > 21.3 ? V[2] : d > 19.5 ? V[3] : V[2];
      });
    }, V[0]);
    tongue(-22, -4, 22, 5, 1.3, f);
    tongue(21, -5, 25, 5.5, 4.1, f);
    tongue(-11, -13, 37, 7, 2.6, f);
    tongue(11, -12, 33, 7, 5.3, f);
    tongue(0, -2, 48, 11.5, 0, f);
    tongue(-18, 6, 23, 6.5, 3.4, f);
    tongue(17, 7, 26, 6.5, 0.9, f);
    tongue(-5, 12, 14, 5, 5.8, f);
    tongue(8, 14, 11, 4, 2.0, f);
    for (let i = 0; i < 5; i++) {
      const t = mod(f / 32 + i / 5, 1);
      const x = OX + [-15, 13, -4, 20, 6][i] + Math.sin(t * 7 + i) * 2.4, y = OY - 20 - t * 32;
      const r = 3 * (1 - t);
      if (r > 0.7) part(() => { disc(x, y, r * 0.8, r, V[3]); pset(x, y - r - 1, V[3]); pset(x + 1, y - r - 2, V[2]); pset(x, y, V[4]); }, V[0]);
    }
    shard(-27, 2, 24 + Math.sin(ph) * 2.5, 2.8);
    shard(27, 0, 30 + Math.sin(ph + 2.4) * 2.5, 2.4);
    shard(21, 3, 46 + Math.sin(ph + 4.4) * 2, 1.8);
    for (let i = 0; i < 13; i++) {
      const t = mod(f / 32 * (1 + i % 2) + i * 0.618, 1);
      const x = Math.round(OX + mod(i * 19, 49) - 24 + Math.sin(t * 9 + i) * 2.5), y = Math.round(OY + 6 - t * (40 + i % 4 * 4));
      const big = i % 3 === 0 && t < 0.75;
      part(() => {
        pset(x, y, big ? RED[3] : RED[2]);
        if (t < 0.85) pset(x, y + 1, RED[2]);
        if (big) { pset(x + 1, y, RED[2]); pset(x + 1, y + 1, RED[1]); }
      }, RED[0]);
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_dark_aura_iso;
},
function(){
const fx_holy_ray_iso = (() => {
  // 聖なる祝福光　12fps・36コマ（アイソメトリック立体）
  const OX = 40, OY = 60, LOOP = 36;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const G = ["#8a5410", "#d8961e", "#f6c43c", "#ffe27a", "#fff3b8", "#ffffff"].map(rgb);
  const WING = [rgb("#ffffff"), rgb("#fff0c4"), rgb("#f0d48c"), rgb("#c89434")];

  function still() {}
  function move() {}

  function ground(r0, r1, front, color) {
    for (let y = Math.floor(OY - r1 * 0.72); y <= OY + r1 * 0.72; y++) {
      for (let x = Math.floor(OX - r1 * 1.42); x <= OX + r1 * 1.42; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X = sy + sx / 2, Y = sy - sx / 2, d = Math.hypot(X, Y);
        if (d >= r0 && d < r1 && (front === null || (X + Y >= 0) === front)) pset(x, y, color(d, Math.atan2(Y, X), x, y));
      }
    }
  }
  function ring(f, front) {
    part(() => ground(17.5, 21.5, front, (d, a) => {
      if (mod(a * 12 / TAU - f / 36 * 2, 1) < 0.2) return G[5];
      return d > 20.3 ? G[2] : d > 18.7 ? G[3] : G[2];
    }), G[0]);
  }
  // 天の光輪：高さzの水平な輪（2:1の楕円）
  function halo(z, front) {
    const cy = OY - z;
    part(() => {
      for (let y = cy - 8; y <= cy + 8; y++) {
        for (let x = OX - 15; x <= OX + 15; x++) {
          const u = x + 0.5 - OX, v = (y + 0.5 - cy) * 2;
          const d = Math.hypot(u, v);
          if (d < 9 || d > 13.6 || (v >= 0) !== front) continue;
          pset(x, y, d > 12.2 ? G[2] : d > 10.4 ? (front ? G[4] : G[3]) : G[2]);
        }
      }
    }, G[0]);
  }
  // 光の柱：芯は塗り、外側は市松で透けて見せる
  function beam(cx, y0, y1, w, core, f, seed) {
    for (let x = Math.floor(cx - w); x <= cx + w; x++) {
      const u = Math.abs(x - cx) / w;
      if (u > 1) continue;
      const bottom = Math.round(y1 + w * 0.5 * Math.sqrt(1 - u * u));
      for (let y = y0; y <= bottom; y++) {
        const flow = mod(y - f * 2 + seed + (x & 3) * 5, 18) < 6;
        if (u > 0.86) pset(x, y, G[1]);
        else if (u > core) { if ((x + y) & 1) pset(x, y, flow ? G[4] : G[3]); else if (flow) pset(x, y, G[2]); }
        else pset(x, y, u < 0.22 && flow ? G[5] : flow || u < 0.22 ? G[4] : G[3]);
      }
    }
  }
  // 弓なりの軸に、切れ込みのある羽枝と羽根元の軸先を付ける
  function feather(x, y, ang, len) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const q = (a, b) => [x + a * c - b * s, y + a * s + b * c];
    const bow = t => -Math.sin(Math.PI * t) * len * 0.1;
    part(() => {
      const top = [], bot = [], mid = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, a = (t - 0.42) * len * 0.92, w = Math.sin(Math.PI * Math.pow(t, 0.75)) * len * 0.21;
        const notch = i === 4 || i === 8 ? 0.45 : 1;
        mid.push(q(a, bow(t)));
        top.push(q(a, bow(t) - w * (i === 6 ? 0.55 : 1)));
        bot.push(q(a, bow(t) + w * notch));
      }
      poly(top.concat(mid.slice().reverse()), WING[0]);
      poly(mid.concat(bot.slice().reverse()), WING[1]);
      for (let i = 2; i <= 10; i += 3) {
        line(mid[i][0], mid[i][1], (mid[i + 2][0] + bot[i + 2][0]) / 2, (mid[i + 2][1] + bot[i + 2][1]) / 2, WING[2]);
      }
      for (let i = 1; i < 12; i++) line(mid[i - 1][0], mid[i - 1][1], mid[i][0], mid[i][1], WING[3]);
      line(...q(-len * 0.62, 1.2), mid[1][0], mid[1][1], WING[3]);
    }, G[0]);
  }

  function over(f) {
    const t0 = f / 36;
    ground(0, 16, null, (d, a, x, y) => (x + y) & 1 ? (d < 8 ? G[4] : G[3]) : d < 6 ? G[5] : 0);
    ring(f, false);
    part(() => ground(11.5, 13.2, null, (d, a) => mod(a * 6 / TAU + f / 36 * 2, 1) < 0.55 ? G[3] : 0), G[1]);
    halo(46, false);
    beam(OX - 16, 30, OY - 2, 2.4, 0.05, f, 7);
    beam(OX + 16, 26, OY + 2, 2.2, 0.05, f, 13);
    beam(OX, OY - 44, OY, 9, 0.42, f, 0);
    halo(46, true);
    ring(f, true);
    for (const [x0, phase, len, spin] of [[19, 0, 18, 1], [60, 0.2, 18, -1], [24, 0.52, 17, -1], [57, 0.7, 18, 1], [40, 0.36, 15, 1]]) {
      const t = mod(t0 + phase, 1), fade = Math.min(1, 0.5 + Math.min(t, 1 - t) * 6);
      const x = x0 + Math.sin(t * TAU * 2 + phase * 9) * 3, y = 15 + t * 47;
      feather(x, y, spin * (0.25 + 0.75 * Math.cos(t * TAU * 2 + phase * 9)) + (spin < 0 ? Math.PI : 0), len * fade);
    }
    const big = [6, 6, 5, 4, 4, 5][Math.floor(f / 3) % 6];
    spark(OX, OY - 46, big, G[2], G[0]);
    for (const [x, y, at0, r] of [[14, 20, 2, 5], [65, 27, 11, 5], [25, 56, 20, 4], [57, 52, 29, 4], [58, 10, 17, 3], [20, 9, 32, 3], [40, 38, 8, 3]]) {
      const t = mod(f - at0, 36);
      if (t < 16) spark(x, y, Math.round(r * Math.sin((t + 1) / 17 * Math.PI)), G[2], G[0]);
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_holy_ray_iso;
},
function(){
const fx_smoke_poof_iso = (() => {
  // 変身の煙玉　12fps・32コマ（アイソメトリック立体）
  const OX = 40, OY = 51, LOOP = 32;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const SM = [rgb("#8a80aa"), rgb("#b6b0d0"), rgb("#dcdaee"), rgb("#f4f3fd"), rgb("#ffffff")];
  const DUST = [rgb("#c4bfdc"), rgb("#9e98bc")];

  function still() {}
  // 開始コマが一番ふくらんだ瞬間になるよう周期をずらす
  function phase(f) { return mod(f / 32 + 0.42, 1); }
  function puff(X, Y, z, r) {
    if (r < 1.2) return;
    group(() => ell(X, Y, z, r, r, r * 1.14, SM), true);
  }

  function move(f) {
    const p = phase(f), e = 1 - (1 - p) * (1 - p), swell = Math.sin(Math.PI * p);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.3, R = 4 + 13 * e;
      puff(Math.cos(a) * R, Math.sin(a) * R, 3 + 5 * p, Math.pow(swell, 0.6) * (6.2 + (i * 3 % 4) * 0.55));
    }
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + 1.1, R = 3 + 7 * e;
      puff(Math.cos(a) * R, Math.sin(a) * R, 8 + 15 * e + (i % 2) * 3, Math.pow(swell, 0.7) * (6.4 - (i % 2)));
    }
    const core = p < 0.64 ? 11 * Math.sqrt(1 - p / 0.64) : p > 0.8 ? 11 * (p - 0.8) / 0.2 : 0;
    puff(0, 0, 10, core);
  }

  function over(f) {
    const p = phase(f), e = 1 - (1 - p) * (1 - p);
    const R = 8 + 14 * e;
    for (let y = Math.floor(OY - R * 0.75); y <= OY + R * 0.75; y++) {
      for (let x = Math.floor(OX - R * 1.45); x <= OX + R * 1.45; x++) {
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || buf[y * S + x]) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2, d = Math.hypot(X, Y);
        if (d > R - 2.2 && d < R && mod(Math.atan2(Y, X) * 9 / TAU, 1) < 0.75 * (1 - p)) buf[y * S + x] = d > R - 1.1 ? DUST[1] : DUST[0];
      }
    }
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 - 1.45, d = 11 + 17 * e + (i % 2) * 2;
      const x = OX + Math.cos(a) * d * 1.14, y = OY - 9 + Math.sin(a) * d * 0.95;
      const r = Math.round((i % 2 ? 3 : 4) * Math.min(1, Math.sin(Math.PI * p) * 1.4));
      spark(x, y, r, i % 3 === 2 ? rgb("#62c8ff") : rgb("#ffcc30"), i % 3 === 2 ? rgb("#1e5a9a") : rgb("#8c4a10"));
    }
    if (p < 0.62) {
      part(() => {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 + 0.2, d = 20 + 12 * e;
          line(OX + Math.cos(a) * d, OY - 9 + Math.sin(a) * d * 0.8, OX + Math.cos(a) * (d + 5 * (1 - p)), OY - 9 + Math.sin(a) * (d + 5 * (1 - p)) * 0.8, SM[3]);
        }
      }, SM[0]);
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_smoke_poof_iso;
},
function(){
const fx_speed_lines_iso = (() => {
  // 疾走の風筋　12fps・24コマ（アイソメトリック立体）
  const OX = 40, OY = 41, LOOP = 24;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const W = [rgb("#2c66a8"), rgb("#6cb8ee"), rgb("#a8defa"), rgb("#dcf4ff"), rgb("#ffffff")];

  function still() {}
  function move() {}

  // x軸方向に走る水平な帯。上面は白、手前の側面は水色
  function ribbon(y, z, len, thick, pale, t) {
    const head = y - 31 + t * (62 + len), tail = head - len;
    part(() => {
      for (let x = Math.ceil(Math.max(tail, y - 31)); x <= Math.min(head, y + 31); x++) {
        const s = (x - tail) / len;
        const h = Math.max(1, Math.round(thick * Math.pow(s, 0.8) * Math.min(1, Math.sqrt((1 - s) * 7))));
        const [px0, py0] = at(x, y, z + Math.sin(s * 4) * 1.2);
        const top = Math.round(py0 - h / 2);
        for (let j = 0; j < h; j++) pset(px0, top + j, pale ? (j === h - 1 && h > 1 ? W[1] : W[2]) : j < h - 2 || h < 3 && j === 0 ? W[4] : j < h - 1 ? W[3] : W[2]);
        if (h > 2) pset(px0, top + h, W[1]);
      }
    }, W[0]);
  }
  // 地面と平行な面で巻く風の渦
  function curl(y, z, t, size) {
    const x0 = y - 24 + t * 48, grow = Math.min(1, Math.sin(Math.PI * t) * 1.8);
    if (grow < 0.3) return;
    part(() => {
      let prev = at(x0 - 9, y + size * grow, z);
      for (let i = 0; i <= 30; i++) {
        const k = i / 30, a = Math.PI / 2 - k * TAU * 1.2, r = size * grow * (1 - k * 0.62);
        const q = at(x0 + Math.cos(a) * r, y + Math.sin(a) * r, z);
        line(prev[0], prev[1], q[0], q[1], W[4]);
        if (k < 0.55) line(prev[0], prev[1] + 1, q[0], q[1] + 1, W[2]);
        prev = q;
      }
    }, W[0]);
  }
  function grain(y, z, t) {
    const x = y - 29 + t * 58;
    const [px0, py0] = at(x, y, z);
    part(() => {
      pset(px0, py0, W[4]); pset(px0 + 1, py0, W[4]); pset(px0, py0 + 1, W[2]); pset(px0 + 1, py0 + 1, W[1]);
    }, W[0]);
  }

  function over(f) {
    const t = f / 24;
    const lane = (y, z, len, thick, pale, off) => ribbon(y, z, len, thick, pale, mod(t + off, 1));
    lane(-10, 3, 24, 4, true, 0.1);
    lane(-4, 9, 20, 3, true, 0.62);
    lane(-10, 0, 34, 5, false, 0.55);
    lane(3, 11, 38, 6, false, 0.3);
    curl(-2, 2, mod(t + 0.15, 1), 7);
    lane(5, 5, 42, 7, false, 0.76);
    lane(9, 13, 22, 3, true, 0.95);
    lane(8, 0, 30, 5, false, 0.02);
    curl(11, 6, mod(t + 0.66, 1), 6);
    lane(13, 1, 34, 5, false, 0.45);
    lane(13, 0, 18, 3, true, 0.82);
    for (const [y, z, off] of [[-6, 6, 0], [1, 2, 0.35], [11, 10, 0.55], [-2, 9, 0.8], [13, 2, 0.18]]) grain(y, z, mod(t + off, 1));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return fx_speed_lines_iso;
},
function(){
const bld_village_well_iso = (() => {
  // 村の石井戸　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 59, LOOP = 48;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const ST = ramp("#98939f", 0.5), RIM = ramp("#c3bfd0", 0.42), WD = ramp("#a86632", 0.55), WDD = ramp("#7a4426", 0.55);
  const RF = ramp("#c06a30", 0.5), GR = ramp("#6cb446", 0.45), DIRT = ramp("#c29a68", 0.4), IRON = ramp("#8f8da8", 0.5);
  const WTR = [rgb("#1b2c5c"), rgb("#2b56a0"), rgb("#4a92da"), rgb("#bfeaff")];

  function ground(x, y, z, a, b, c) {
    if (c < 0.9) return DIRT;
    const d = Math.hypot(x, y);
    if (d < 15.8) return DIRT;
    const h = hash(Math.floor(x), Math.floor(y));
    if (h % 23 === 0) return rgb("#fff1a0");
    return h % 7 === 0 ? GR[1] : h % 5 === 0 ? GR[3] : GR[2];
  }
  function masonry(x, y, z) {
    const u = Math.atan2(y, x) * 13.5, row = Math.floor(z / 4), v = mod(u + row * 3.5, 7);
    if (mod(z, 4) < 0.9 || v < 0.9) return ST.map((_, i) => ST[Math.max(0, i - 2)]);
    return hash(Math.floor((u + row * 3.5) / 7), row) % 3 === 0 ? RIM : ST;
  }
  function shingles(x, y, z, a, b, c) {
    if (a > 0.9) {
      const half = 11 * (43 - z) / 10;
      if (Math.abs(y) > half - 2.2 || z < 34) return WDD;
      return mod(y, 3.6) < 0.9 ? WD[0] : WD;
    }
    const k = b > 0.3 ? 2 : 1, row = Math.floor((z - 33) / 2.6), fv = mod(z - 33, 2.6), fu = mod(x + (row & 1) * 2.5, 5);
    if (fv < 0.9) return RF[k - 1];
    if (fu < 0.9) return RF[k - 1];
    return fv > 1.7 && fu < 3 ? RF[k + 2] : RF[k + 1];
  }

  function still() {
    cyl(0, 0, -2, 0, 19, ground, 28);
    for (const [x, y] of [[-6, 17], [-10, 15], [17, -4], [16, 7], [8, 17]]) {
      cone(x, y, 0, 4.5, 1.6, 0.1, GR, 8);
    }
    group(() => box(-16, -1.8, 0, -12.5, 1.8, 35, (x, y, z) => mod(z + x * 2, 9) < 1 ? WD[1] : WD), true);
    group(() => cyl(0, 0, 0, 11, 13.5, masonry, 28), true);
    group(() => box(-13, -1.3, 29, 13, 1.3, 31.5, WDD), true);
    group(() => prism(2, -1.6, 1.6, circle(0, 30.2, 2.8), IRON), true);
    group(() => box(12.5, -1.8, 0, 16, 1.8, 35, (x, y, z) => mod(z + y * 2, 9) < 1 ? WD[1] : WD), true);
    group(() => prism(2, -16, 16, [[-11, 33], [0, 43], [11, 33]], shingles), true);
    group(() => box(-17, -1.5, 41.5, 17, 1.5, 44, WDD), true);
  }

  function move(f) {
    group(() => cyl(0, 0, 11, 14.5, 15, (x, y, z, a, b, c) => {
      if (c < 0.9) return RIM;
      const d = Math.hypot(x, y);
      if (d > 11) return mod(Math.atan2(y, x) * 13 + 1, 8) < 1 ? RIM[1] : RIM[3];
      if (Math.hypot(x - 4.5, y - 4.5) > 11) return hash(Math.floor((x - y) / 4), 1) % 2 ? ST[0] : ST[1];
      const ripple = mod(d * 1.1 - f / 6, 4);
      return ripple < 0.9 ? WTR[2] : d > 8 ? WTR[0] : WTR[1];
    }, 28), true);
    const z0 = 14.5 + Math.round(2 * Math.sin(f / 48 * TAU));
    group(() => box(-0.8, -0.8, z0 + 9, 0.8, 0.8, 29, (x, y, z) => mod(z - f / 4, 2.4) < 1 ? rgb("#a87a3c") : rgb("#f0cf84")), true);
    group(() => cone(0, 0, z0, z0 + 8, 4.2, 5.6, (x, y, z, a, b, c) => {
      if (c > 0.9) return Math.hypot(x, y) < 4 ? (mod(x + y + f * 7 / 24, 7) < 2 ? WTR[3] : WTR[2]) : WD[4];
      if (mod(z - z0, 5.6) < 1.3 && z - z0 < 7) return IRON;
      return mod(Math.atan2(y, x) * 5, 2.4) < 0.5 ? WD[1] : WD;
    }), true);
    group(() => box(-0.8, -0.8, z0 + 10.5, 0.8, 0.8, z0 + 12.5, IRON), true);
  }

  function over(f) {
    const z0 = 14.5 + Math.round(2 * Math.sin(f / 48 * TAU));
    const [bx, by] = at(0, 0, z0);
    line(bx - 5, by - 7, bx, by - 11, rgb("#4a3d58"));
    line(bx + 5, by - 7, bx, by - 11, rgb("#4a3d58"));
    for (const [dx, off] of [[5, 0], [-3, 8]]) {
      const t = mod(f + off, 16);
      if (t < 11) {
        const y = by + 4 + Math.floor(t * t / 14);
        part(() => { pset(bx + dx, y, rgb("#e6fbff")); pset(bx + dx, y - 1, rgb("#8fd4ff")); }, rgb("#1c4a88"));
      }
    }
    twinkle(f, 2, bx - 9, at(0, 0, 14)[1] + 1, rgb("#8fd4ff"));
    twinkle(f, 20, bx + 8, at(0, 0, 14)[1] - 2, rgb("#8fd4ff"));
    twinkle(f, 34, bx - 2, at(0, 0, 14)[1] + 4, rgb("#8fd4ff"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_village_well_iso;
},
function(){
const bld_windmill_white_iso = (() => {
  // 白い風車小屋　12fps・24コマ（アイソメトリック立体）
  const OX = 37, OY = 60, LOOP = 24;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const WH = ramp("#ebe7ee", 0.4), RF = ramp("#d8413a", 0.52), ST = ramp("#a19cb0", 0.46), WD = ramp("#9a5c30", 0.55);
  const GR = ramp("#6cb446", 0.45), DIRT = ramp("#c29a68", 0.4), SACK = ramp("#e0c28c", 0.45);
  const CLOTH = rgb("#fbefcc"), CLOTHD = rgb("#e8d09a"), FRAME = rgb("#8a4c26"), FRAMED = rgb("#5e3220");
  const CX = 7, CY = -7, HZ = 33, HY = 9.5;

  function tower(x, y, z) {
    const a = Math.atan2(y - CY, x - CX), r = 14 - z / 9, door = (a - 0.45) * r;
    if (z < 3.6) return mod(a * r + (z > 1.8 ? 3 : 0), 6) < 0.9 || mod(z, 1.8) < 0.5 ? ST[1] : ST;
    if (Math.abs(door) < 4.6 && z < 14 - door * door / 9) {
      if (Math.abs(door) > 3.3 || z > 12.3 - door * door / 7) return FRAMED;
      if (door > 1.2 && door < 2.6 && z > 6 && z < 7.6) return rgb("#ffd35a");
      return mod(door, 2.2) < 0.7 ? WD[1] : WD;
    }
    for (const [wa, wz] of [[-0.1, 21], [1.5, 19]]) {
      const u = (a - wa) * r, v = z - wz;
      if (Math.abs(u) < 3.2 && v > -3.8 && v < 4.6 - u * u / 4) {
        if (Math.abs(u) > 2.1 || v < -2.6 || v > 3.2 - u * u / 3) return FRAME;
        if (Math.abs(u) < 0.55 || Math.abs(v) < 0.55) return FRAME;
        return v > 0 && u < 0 ? rgb("#d8f6ff") : rgb("#5aa8e0");
      }
    }
    return hash(Math.floor(a * r / 3), Math.floor(z / 3)) % 17 === 0 ? WH[1] : WH;
  }
  function roof(x, y, z, a, b, c) {
    const u = Math.atan2(y - CY, x - CX) * 9, row = Math.floor((z - 36) / 3.4), fv = mod(z - 36, 3.4);
    const l = -0.2 * a + 0.56 * b + 0.8 * c, k = l > 0.8 ? 3 : l > 0.45 ? 2 : 1;
    if (fv < 0.9) return RF[k - 1];
    if (mod(u + (row & 1) * 2, 4) < 0.8) return RF[k - 1];
    return fv > 2.2 ? RF[k + 1] : RF[k];
  }

  function still() {
    cyl(CX, CY, -2.5, 0, 17.5, (x, y, z, a, b, c) => {
      if (c < 0.9) return DIRT;
      const h = hash(Math.floor(x), Math.floor(y));
      return h % 29 === 0 ? rgb("#ffe86a") : h % 7 === 0 ? GR[1] : h % 5 === 0 ? GR[3] : GR[2];
    }, 28);
    group(() => cone(CX, CY, 0, 36, 14, 10, tower, 24), true);
    group(() => cyl(CX, CY, 34.5, 37, 12, WD, 24), true);
    group(() => cone(CX, CY, 37, 52, 12.8, 0.6, roof, 24), true);
    group(() => ell(CX, CY, 53, 1.9, 1.9, 1.9, ramp("#f0bc3c")), true);
    group(() => ell(16, 6, 2.6, 3.6, 3.6, 3.4, (x, y, z) => z > 4.4 ? SACK[1] : SACK), true);
    group(() => ell(20, 1, 2.2, 3, 3, 3, (x, y, z) => z > 3.6 ? SACK[1] : SACK), true);
    for (const [x, y] of [[-2, 7], [-6, 3], [10, 9]]) cone(x, y, 0, 4.2, 1.7, 0.1, GR, 8);
  }

  function blade(angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const pt = (r, w) => [CX + r * c - w * s, HZ + r * s + w * c];
    const sail = (x, y, z) => {
      const r = (x - CX) * c + (z - HZ) * s, w = -(x - CX) * s + (z - HZ) * c;
      if (w > 7.2 || r < 8.8 || r > 23.2) return FRAME;
      if (mod(r - 9, 5) < 0.85) return FRAMED;
      if (Math.abs(w - 4.2) < 0.55) return CLOTHD;
      return CLOTH;
    };
    group(() => prism(1, HY, HY + 1, [pt(8, 0.4), pt(24, 0.4), pt(24, 8.2), pt(8, 8.2)], sail), true);
    group(() => prism(1, HY, HY + 2, [pt(0, -1.2), pt(25, -1.2), pt(25, 0.8), pt(0, 0.8)], (x, y, z) => FRAMED), true);
  }

  function move(f) {
    const turn = f / 24 * TAU / 4 + 0.36;
    for (let i = 0; i < 4; i++) blade(turn + i * TAU / 4);
    group(() => box(CX - 1.4, 1, HZ - 1.4, CX + 1.4, HY + 1, HZ + 1.4, WD), true);
    group(() => prism(1, HY + 1, HY + 4.5, circle(CX, HZ, 3.4), (x, y, z) => Math.hypot(x - CX, z - HZ) < 1.4 ? rgb("#ffd35a") : RF[2]), true);
  }

  function over(f) {
    twinkle(f, 0, 66, 14, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 12, 12, 62, rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_windmill_white_iso;
},
function(){
const bld_wooden_barn_iso = (() => {
  // 赤い牧場小屋　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 54, LOOP = 48;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const RD = ramp("#c9342f", 0.5), RF = ramp("#77384a", 0.5), WD = ramp("#9a5c30", 0.55), HAY = ramp("#ecba42", 0.45);
  const GR = ramp("#6cb446", 0.45), DIRT = ramp("#c29a68", 0.4), TR = ramp("#f4ecdc", 0.32), IRON = ramp("#5a5474", 0.5);
  const BLACK = rgb("#3a1e2c");

  function trim(x, z, f) {
    const d = mod(x + z - f * 2, 96);
    return d < 6 ? rgb("#ffffff") : d < 9 ? rgb("#fff6b8") : rgb("#efe3d0");
  }
  function walls(f) {
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        const u = Math.abs(x);
        if (u < 10.5 && z < 16.2) {
          if (u > 8.9 || z > 14.4 || u < 0.8 || z < 1.3) return trim(x, z, f);
          const t = (u - 0.8) / 8.1, v = (z - 1.3) / 13.1;
          if (Math.abs(t - v) < 0.11 || Math.abs(t + v - 1) < 0.11) return trim(x, z, f);
          return mod(x, 2.8) < 0.8 ? RD[0] : RD[1];
        }
        if (u > 13) return trim(x, z, f);
        return mod(x, 3.4) < 0.8 ? RD[1] : RD[2];
      }
      if (a > 0.9) {
        for (const wy of [-7, 3]) {
          const u = y - wy;
          if (Math.abs(u) < 3.3 && z > 6 && z < 13.6) {
            if (Math.abs(u) > 2.1 || z < 7.3 || z > 12.3 || Math.abs(u) < 0.55) return rgb("#d9ccc4");
            return z > 10.4 ? rgb("#8fd0f6") : rgb("#3f7cc0");
          }
        }
        if (y > 7.6 || y < -11.6) return rgb("#c9bcbc");
        return mod(y, 3.4) < 0.8 ? RD[0] : RD[1];
      }
      return RD;
    };
  }
  function roofTop(y, z, k) {
    const row = Math.floor((z - 19) / 3), fv = mod(z - 19, 3), fu = mod(y + (row & 1) * 2.5, 5);
    if (fv < 0.8 || fu < 0.8) return RF[k - 1];
    return fv > 2 && fu < 3 ? RF[k + 1] : RF[k];
  }
  function gambrel(f) {
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        const u = Math.abs(x);
        const top = u < 12 ? 34 - u * 0.5 : 28 - (u - 12) * 2.25;
        const gap = Math.min(top - z, 16 - u + (28 - Math.max(z, 28)) * 0.1);
        if (gap < 1.7) return RF[1];
        if (gap < 3.5) return trim(x, z, f);
        if (Math.abs(x) < 6 && z > 19.6 && z < 29) {
          if (Math.abs(x) > 4.6 || z < 21 || z > 27.6) return trim(x, z, f);
          if (z < 24.5 + 1.2 * Math.sin(x * 1.7)) return mod(x * 2 + z, 2.6) < 0.9 ? HAY[1] : HAY[3];
          return BLACK;
        }
        if (z < 20.2) return trim(x, z, f);
        return mod(x, 3.4) < 0.8 ? RD[1] : RD[2];
      }
      return roofTop(y, z, a > 0.3 ? 1 : a < -0.2 ? 3 : 2);
    };
  }
  function bale(x, y, z) {
    if (Math.abs(x - 11.8) < 0.45 || Math.abs(x - 14.6) < 0.45) return WD[1];
    return mod(z * 2 + x + y, 3.4) < 0.9 ? HAY[1] : hash(Math.floor(x), Math.floor(y + z)) % 4 === 0 ? HAY[3] : HAY;
  }

  function still() {
    box(-18, -15, -2, 18, 16, 0, (x, y, z, a, b, c) => {
      if (c < 0.9) return DIRT;
      if (Math.abs(x) < 9 && y > 9) return hash(Math.floor(x), Math.floor(y)) % 6 === 0 ? DIRT[1] : DIRT[2];
      const h = hash(Math.floor(x), Math.floor(y));
      return h % 7 === 0 ? GR[1] : h % 5 === 0 ? GR[3] : GR[2];
    });
  }

  function move(f) {
    group(() => box(-14, -13, 0, 14, 9, 19, walls(f)), true);
    group(() => prism(1, -15, 11, [[-16, 19], [-12, 28], [0, 34], [12, 28], [16, 19]], gambrel(f)), true);
    group(() => box(-1.4, -16, 33, 1.4, 12, 35.5, TR), true);
    group(() => box(-0.8, -2.8, 35, 0.8, -1.2, 40, IRON), true);
    group(() => box(9.5, 10.5, 0, 17, 15, 6, bale), true);
    group(() => box(10.5, 11, 6, 15.5, 14.5, 10, bale), true);
    for (const x of [-17, -12]) group(() => box(x, 13, 0, x + 2, 15, 7, WD), true);
    group(() => box(-17, 13.5, 3.5, -10, 14.5, 5.2, WD), true);
  }

  function over(f) {
    const [x, y] = at(0, -2, 41);
    const s = Math.cos(f / 48 * TAU * 2);
    const w = s >= 0 ? Math.max(0.45, s) : Math.min(-0.45, s);
    part(() => {
      line(x - 6, y + 1, x + 6, y + 1, rgb("#8a86a8"));
      poly([[x - 4 * w, y - 2], [x - 6 * w, y - 6], [x - 2 * w, y - 3], [x + 1 * w, y - 3], [x + 2 * w, y - 7], [x + 4 * w, y - 7], [x + 6 * w, y - 5], [x + 4 * w, y - 4], [x + 3 * w, y - 1], [x - 2 * w, y]], rgb("#f4c23a"));
      pset(x + 3 * w, y - 8, rgb("#e0393f"));
      pset(x + 3 * w, y - 6, OUT);
    });
    twinkle(f, 4, at(-10, 9, 15)[0], at(-10, 9, 15)[1], rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 22, at(10, 9, 3)[0], at(10, 9, 3)[1] - 12, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 36, at(0, 11, 31)[0], at(0, 11, 31)[1], rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_wooden_barn_iso;
},
function(){
const bld_small_church_iso = (() => {
  // 村の小さな教会　12fps・48コマ（アイソメトリック立体）
  const OX = 36, OY = 55, LOOP = 48;
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)をたどり、立体に当たった面の向きで明暗を決める
  const S = 80, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N), lin = new Uint32Array(N), hil = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), flg = new Uint8Array(N);
  const buf = new Uint32Array(N), tmp = new Uint32Array(N);
  const layers = [col, lin, hil, dep, oid, flg];
  let baked = null, uid = 1, gid = 0, hard = 0, lift = 0, cur = buf;
  let hs = 0, nx = 0, ny = 0, nz = 0;

  function abgr(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return abgr(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => abgr(...b.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const D = [46, 18, 60], L = [255, 249, 224];
    return [mix(D, k), mix(D, k * 0.48), mix(D, 0), mix(L, 0.27), mix(L, 0.58)];
  }
  const OUT = rgb("#251728"), WHITE = rgb("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (a, b) => mod(Math.imul(a | 0, 73) ^ Math.imul(b | 0, 151) ^ Math.imul((a + b) | 0, 37), 97);
  const TAU = Math.PI * 2;

  function hit(o, X, Y) {
    if (o.p) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, best = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] + p[i + 1] + p[i + 2], num = p[i + 3] - p[i] * X - p[i + 1] * Y;
        if (den > 1e-6) { const v = num / den; if (v < hi) { hi = v; best = i; } }
        else if (den < -1e-6) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (best < 0) return false;
      hs = hi; nx = p[best]; ny = p[best + 1]; nz = p[best + 2];
      return true;
    }
    const ex = 1 / o.rx, ey = 1 / o.ry, ez = 1 / o.rz;
    const x = (X - o.cx) * ex, y = (Y - o.cy) * ey, z = -o.cz * ez;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) * ex, b = (y + hs * ey) * ey, c = (z + hs * ez) * ez, l = Math.hypot(a, b, c) || 1;
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }

  // mat は色の階段（陰影あり）、色の値（そのまま）、または面上の位置から選ぶ関数
  function raster(o, mat) {
    const ax = Math.max(2, Math.floor(OX + o.x0 - o.y1)), bx = Math.min(S - 3, Math.ceil(OX + o.x1 - o.y0));
    const ay = Math.max(2, Math.floor(OY - lift + (o.x0 + o.y0) / 2 - o.z1)), by = Math.min(S - 3, Math.ceil(OY - lift + (o.x1 + o.y1) / 2 - o.z0));
    const id = gid || ++uid;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY + lift;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (!hit(o, X, Y)) continue;
        const i = y * S + x, d = X + Y + 3 * hs + lift;
        if (d <= dep[i]) continue;
        let m = mat;
        if (typeof m === "function") m = m(X + hs, Y + hs, hs, nx, ny, nz);
        if (!m) continue;
        dep[i] = d; oid[i] = id;
        flg[i] = (nz > 0.9 ? 1 : ny > 0.9 ? 2 : nx > 0.9 ? 3 : 0) | hard;
        if (typeof m === "number") {
          col[i] = hil[i] = m;
          lin[i] = (((m & 0xfefefe) >>> 1) | 0xff000000) >>> 0;
        } else {
          const l = -0.2 * nx + 0.56 * ny + 0.8 * nz;
          const k = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
          col[i] = m[k]; lin[i] = m[0]; hil[i] = m[Math.min(4, k + 1)];
        }
      }
    }
  }

  function solid(p, x0, y0, z0, x1, y1, z1, mat) { raster({ p, x0, y0, z0, x1, y1, z1 }, mat); }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], x0, y0, z0, x1, y1, z1, mat);
  }
  // axis 0：底面(x,y)を高さ方向へ、1：側面(x,z)をyへ、2：側面(y,z)をxへ伸ばした凸柱
  function prism(axis, a, b, pts, mat) {
    let cu = 0, cv = 0;
    for (const q of pts) { cu += q[0] / pts.length; cv += q[1] / pts.length; }
    const to3 = (u, v, w) => axis === 0 ? [u, v, w] : axis === 1 ? [u, w, v] : [w, u, v];
    const pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      let eu = q[1] - p[1], ev = p[0] - q[0];
      const l = Math.hypot(eu, ev);
      if (l < 1e-6) continue;
      eu /= l; ev /= l;
      let d = eu * p[0] + ev * p[1];
      if (eu * cu + ev * cv > d) { eu = -eu; ev = -ev; d = -d; }
      pl.push(...to3(eu, ev, 0), d);
    }
    pl.push(...to3(0, 0, 1), b, ...to3(0, 0, -1), -a);
    solid(pl, ...to3(lo[0], lo[1], a), ...to3(hi[0], hi[1], b), mat);
  }
  function circle(u, v, r, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([u + Math.cos((i + 0.5) / n * TAU) * r, v + Math.sin((i + 0.5) / n * TAU) * r]);
    return p;
  }
  function cyl(cx, cy, z0, z1, r, mat, n) { prism(0, z0, z1, circle(cx, cy, r, n), mat); }
  function cone(cx, cy, z0, z1, r0, r1, mat, n = 20) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], h = z1 - z0, l = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, u = Math.cos(a), v = Math.sin(a);
      const ux = u * h / l, uy = v * h / l, uz = (r0 - r1) / l;
      pl.push(ux, uy, uz, ux * (cx + u * r0) + uy * (cy + v * r0) + uz * z0);
    }
    const r = Math.max(r0, r1);
    solid(pl, cx - r, cy - r, z0, cx + r, cy + r, z1, mat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    raster({ cx, cy, cz, rx, ry, rz, x0: cx - rx, y0: cy - ry, z0: cz - rz, x1: cx + rx, y1: cy + ry, z1: cz + rz }, mat);
  }
  // まとめて1部品にする。front は奥の部品との境目に線を入れる
  function group(draw, front) {
    const g = gid, h = hard;
    gid = g || ++uid;
    if (front) hard = 8;
    draw();
    gid = g; hard = h;
  }

  function compose() {
    const near = [-1, 1, -S, S];
    for (let i = 0; i < N; i++) {
      let c = col[i];
      if (c) {
        const f = flg[i] & 7, id = oid[i];
        if (f === 1 && oid[i + S] === id && (flg[i + S] & 7) >= 2) c = hil[i];
        else if (f === 2 && oid[i + 1] === id && (flg[i + 1] & 7) === 3) c = hil[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== id && dep[j] > dep[i] + (flg[j] & 8 ? 0.6 : 5)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) c = OUT;
      buf[i] = c;
    }
  }

  // ここから画面上の描き足し（光・粒・線）
  function at(x, y, z) { return [OX + x - y, OY - lift + (x + y) / 2 - z]; }
  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * S + x] = v;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) pset(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = OUT) {
    cur = tmp;
    tmp.fill(0);
    draw();
    cur = buf;
    for (let i = S; i < N - S; i++) {
      if (tmp[i]) buf[i] = tmp[i];
      else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
    }
  }
  function spark(x, y, r, tip, edge = 0) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tip : WHITE;
        pset(x - k, y, c); pset(x + k, y, c); pset(x, y - k, c); pset(x, y + k, c);
      }
      if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) pset(x + i, y + j, tip);
    }, edge);
  }
  // 周期の中で一瞬だけ光る
  function twinkle(f, start, x, y, tip, edge) {
    const t = mod(f - start, LOOP);
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], tip, edge);
  }
  // 何もない場所にだけ敷く影
  function shade(p, c) {
    const keep = cur;
    cur = tmp;
    tmp.fill(0);
    poly(p, c);
    cur = keep;
    for (let i = 0; i < N; i++) if (tmp[i] && !buf[i]) buf[i] = tmp[i];
  }

  function frameDraw(f) {
    if (!baked) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); flg.fill(0);
      uid = 1; lift = 0;
      still();
      baked = { data: layers.map(a => a.slice()), uid };
    }
    layers.forEach((a, i) => a.set(baked.data[i]));
    uid = baked.uid; lift = 0; cur = buf;
    move(f);
    compose();
    over(f);
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  const WH = ramp("#efe8e0", 0.4), RF = ramp("#d2463a", 0.52), WD = ramp("#9a5c30", 0.55), ST = ramp("#b4aebc", 0.42);
  const GR = ramp("#6cb446", 0.45), DIRT = ramp("#c29a68", 0.4), BUSH = ramp("#4f9e44", 0.5), GD = ramp("#f0bc3c", 0.45);
  const DARK = rgb("#3b2540"), FRAME = rgb("#7a4a5c");
  const PANES = ["#ff5a5a", "#ffc83c", "#58c870", "#4a9cf0", "#b46ce0", "#ff8ab0"].map(rgb);
  const LITE = ["#ff9c8c", "#ffea8a", "#a0f0a4", "#9cd4ff", "#dca8ff", "#ffc4da"].map(rgb);

  function glass(u, v, f, seed) {
    const k = mod(Math.floor((Math.atan2(v, u) + Math.PI) / TAU * 6) + seed, 6);
    return mod(k + Math.floor(f / 4), 6) < 2 ? LITE[k] : PANES[k];
  }
  function arched(u, z, z0, w, h) { return Math.abs(u) < w && z > z0 && z < z0 + h - u * u / w; }
  function nave(f) {
    return (x, y, z, a, b, c) => {
      if (z < 2.2) return ST;
      if (a > 0.9) {
        for (const wy of [-8, 0]) {
          const u = y - wy;
          if (arched(u, z, 4.5, 2.9, 10.5)) {
            if (!arched(u, z, 5.6, 1.9, 8.3) || Math.abs(u) < 0.45) return FRAME;
            return glass(u, z - 9, f, wy < -4 ? 2 : 5);
          }
        }
        if (y > 5.6 || y < -12.6) return WD;
      }
      if (b > 0.9 && arched(x - 9, z, 5, 2.4, 8)) return arched(x - 9, z, 6, 1.4, 6) ? rgb(mod(f, 16) < 8 ? "#ffd66a" : "#ffe89a") : FRAME;
      return WH;
    };
  }
  function tiles(u, z, z0, k) {
    const row = Math.floor((z - z0) / 3), fv = mod(z - z0, 3), fu = mod(u + (row & 1) * 2.2, 4.4);
    if (fv < 0.8 || fu < 0.8) return RF[k - 1];
    return fv > 2 && fu < 2.6 ? RF[k + 1] : RF[k];
  }
  function naveRoof(x, y, z, a, b, c) {
    if (b > 0.9) return 30 - Math.abs(x) * 14 / 15 - z < 2.6 || z < 17.6 ? WD[2] : WH[2];
    return tiles(y, z, 16, a > 0.3 ? 1 : 3);
  }
  function tower(f) {
    return (x, y, z, a, b, c) => {
      if (z < 2.2) return ST;
      if (z > 23.5 && arched(b > 0.9 ? x : y - 10.5, z, 23.5, 4.3, 9.5)) return DARK;
      if (b > 0.9) {
        if (arched(x, z, 0, 4.4, 13)) {
          if (!arched(x, z, 0, 3.2, 11.4)) return ST[3];
          if (x > 0.8 && x < 2.2 && z > 4.5 && z < 6) return GD[3];
          return Math.abs(x) < 0.5 ? WD[0] : mod(x, 2) < 0.6 ? WD[1] : WD[2];
        }
        const d = Math.hypot(x, z - 17);
        if (d < 5.2) {
          if (d > 3.9) return FRAME;
          if (d < 1.2) return rgb("#fff2a0");
          const t = mod(Math.atan2(z - 17, x), TAU / 6);
          return t < 0.28 ? FRAME : glass(x, z - 17, f, 0);
        }
        if (Math.abs(x) > 4.8) return WH[1];
      }
      if (z > 22 && z < 23.2) return ST;
      return WH;
    };
  }
  function spire(x, y, z, a, b) {
    return tiles(b > 0.3 ? x : y, z, 34, a > 0.3 ? 1 : 2);
  }
  function pyramid(x0, y0, x1, y1, z0, h, mat) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, wx = x1 - cx, wy = y1 - cy;
    const lx = Math.hypot(h, wx), ly = Math.hypot(h, wy);
    const p = [0, 0, -1, -z0];
    for (const s of [-1, 1]) {
      p.push(s * h / lx, 0, wx / lx, s * h / lx * (cx + s * wx) + wx / lx * z0);
      p.push(0, s * h / ly, wy / ly, s * h / ly * (cy + s * wy) + wy / ly * z0);
    }
    solid(p, x0, y0, z0, x1, y1, z0 + h, mat);
  }

  function still() {
    box(-15, -16, -2.5, 16, 18, 0, (x, y, z, a, b, c) => {
      if (c < 0.9) return DIRT;
      if (Math.abs(x) < 3.6 && y > 15) return mod(y, 2.6) < 0.7 || mod(x, 3.6) < 0.7 ? ST[1] : ST[3];
      const h = hash(Math.floor(x), Math.floor(y));
      return h % 31 === 0 ? rgb("#ffffff") : h % 7 === 0 ? GR[1] : h % 5 === 0 ? GR[3] : GR[2];
    });
  }

  function move(f) {
    group(() => box(-12, -14, 0, 12, 7, 17, nave(f)), true);
    group(() => prism(1, -15.5, 8, [[-15, 16], [0, 30], [15, 16]], naveRoof), true);
    group(() => box(-1.2, -16, 29, 1.2, 8.5, 31.5, WD), true);
    group(() => box(-6, 5, 0, 6, 16, 33, tower(f)), true);
    const swing = Math.sin(f / 48 * TAU * 2);
    for (const [bx, by] of [[swing * 1.4, 16.4], [6.4, 10.5 + swing * 1.4]]) {
      group(() => cone(bx, by, 25.5, 29.5, 2.1, 0.8, GD, 10), true);
      group(() => ell(bx + swing * 0.7, by, 24.8, 0.8, 0.8, 0.8, GD[1]), true);
    }
    group(() => box(-7, 4, 32, 7, 17, 34, WD), true);
    group(() => pyramid(-8.5, 2.5, 8.5, 18.5, 34, 12.5, spire), true);
    for (const [x, y, r] of [[-11, 13, 4], [-7.5, 16, 2.8], [11.5, 13, 4]]) {
      group(() => ell(x, y, r * 0.75, r, r, r, (px, py, pz) => hash(Math.floor(px * 1.3), Math.floor(py + pz * 1.7)) % 6 === 0 ? BUSH[3] : BUSH), true);
    }
  }

  function over(f) {
    const [x, y] = at(0, 10.5, 46);
    part(() => {
      for (let k = -8; k <= 0; k++) { pset(x - 1, y + k, GD[3]); pset(x, y + k, GD[2]); }
      for (let k = -4; k <= 3; k++) { pset(x + k, y - 6, GD[3]); pset(x + k, y - 5, GD[2]); }
    });
    twinkle(f, 0, x, y - 7, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 16, at(0, 16, 18)[0] - 3, at(0, 16, 18)[1] - 3, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 32, at(12, -8, 12)[0], at(12, -8, 12)[1], rgb("#8fd4ff"), rgb("#2c5a9a"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_small_church_iso;
}
]);

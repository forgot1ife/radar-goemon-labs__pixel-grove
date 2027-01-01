window.pixelBatch("9531-iso",[
function(){
const bld_wooden_inn_iso = (() => {
  // 冒険者の宿屋　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 55, LOOP = 48;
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


  const PL = ramp("#f0dcb4", 0.42), WD = ramp("#8a4e2a", 0.55), RF = ramp("#4a63a8", 0.55), ST = ramp("#a39cae", 0.46);
  const BR = ramp("#b8563c", 0.52), BED = ramp("#d8383c", 0.45), GD = ramp("#f0bc3c", 0.45), LEAF = ramp("#4f9e44", 0.5);
  const FR = rgb("#5a2e20");
  const SMOKE = [rgb("#8f88ac"), rgb("#b9b4d0"), rgb("#dcdaec"), rgb("#f4f3fb"), rgb("#ffffff")];

  function lit(u, v, f, seed) {
    const hot = mod(Math.floor(f / 4) + seed, 4) === 0;
    if (Math.abs(u) < 0.5 || Math.abs(v) < 0.5) return FR;
    return v > 0 ? rgb(hot ? "#fff6c0" : "#ffe27a") : rgb(hot ? "#ffd04a" : "#f7ac30");
  }
  function pane(u, v, w, h, f, seed) {
    if (Math.abs(u) > w + 1.2 || Math.abs(v) > h + 1.2) return 0;
    return Math.abs(u) > w || Math.abs(v) > h ? FR : lit(u, v, f, seed);
  }
  function lower(f) {
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        const du = x - 7;
        if (Math.abs(du) < 4.6 && z < 10.4 - du * du / 14) {
          if (Math.abs(du) > 3.4 || z > 8.9 - du * du / 11) return FR;
          if (du > 1.2 && du < 2.6 && z > 4 && z < 5.6) return GD[3];
          return mod(du, 2.3) < 0.7 ? WD[1] : WD[2];
        }
        const w = pane(x + 5, z - 6, 3.4, 2.7, f, 0);
        if (w) return w;
      }
      if (a > 0.9) {
        for (const wy of [-6, 3]) {
          const w = pane(y - wy, z - 6, 2.4, 2.7, f, wy);
          if (w) return w;
        }
      }
      if (z < 2.8 || Math.abs(x) > 13.4 && b > 0.9) return mod(x + y + (z > 1.4 ? 2 : 0), 4) < 0.8 ? ST[0] : ST;
      const k = Math.floor(z / 3), u = (a > 0.9 ? y : x) + k * 2.5;
      return mod(z, 3) < 0.7 || mod(u, 5) < 0.7 ? ST[1] : ST[3];
    };
  }
  function upper(f) {
    return (x, y, z, a, b, c) => {
      const front = b > 0.9, u = front ? x : y + 0.5, end = front ? 14.6 : 10.2;
      if (z > 22.2 || z < 14 || Math.abs(u) > end) return WD;
      for (const [wu, s] of front ? [[-7.5, 1], [7.5, 3]] : [[0, 2]]) {
        const w = pane(u - wu, z - 18, 2.8, 2.6, f, s);
        if (w) return w;
        if (Math.abs(u - wu) < 5 && Math.abs(u - wu) > 4) return WD;
      }
      if (front && Math.abs(u) < 0.8) return WD;
      const d = front ? Math.abs(Math.abs(u) - 2.5) : Math.abs(Math.abs(u) - 7);
      if (d < 2.2 && Math.abs((z - 18) * 0.55 - (u < 0 ? -1 : 1) * (Math.abs(u) - (front ? 2.5 : 7))) < 0.75) return WD;
      return PL;
    };
  }
  function roof(x, y, z, a, b, c) {
    if (a > 0.9) {
      const edge = 34 - z - Math.abs(y + 0.5) * 11.5 / 14.5;
      if (edge < 2.8 || z < 24) return WD;
      const d = Math.hypot(y + 0.5, z - 26.5);
      if (d < 3.6) return d > 2.4 ? FR : lit(y + 0.5, z - 26.5, 8, 0);
      if (Math.abs(y + 0.5) < 0.7 && z > 30) return WD;
      return PL;
    }
    const k = b > 0.3 ? 2 : 1, row = Math.floor((z - 22) / 3), fv = mod(z - 22, 3), fu = mod(x + (row & 1) * 2.5, 5);
    if (fv < 0.8 || fu < 0.8) return RF[k - 1];
    return fv > 2 && fu < 3 ? RF[k + 2] : RF[k + 1];
  }

  function still() {
    box(-18, -14, -2, 18, 16, 0, (x, y, z, a, b, c) => {
      if (c < 0.9) return ST;
      const row = Math.floor(y / 4);
      return mod(y, 4) < 0.8 || mod(x + row * 3, 6) < 0.8 ? ST[1] : hash(Math.floor((x + row * 3) / 6), row) % 3 === 0 ? ST[4] : ST[3];
    });
    group(() => box(-17, -13, 12, 17, 12, 13.8, WD), true);
  }

  function move(f) {
    group(() => box(-15, -11, 0, 15, 10, 12, lower(f)), true);
    group(() => box(-16, -12, 13.8, 16, 11, 23, upper(f)), true);
    group(() => prism(2, -18.5, 18.5, [[-15, 22.5], [-0.5, 34], [14, 22.5]], roof), true);
    group(() => box(-19, -1.8, 32.5, 19, 0.8, 35, WD), true);
    group(() => box(-10, -10.5, 26, -4, -5, 35, (x, y, z) => mod(z, 3) < 0.8 || mod(x + y + (mod(z, 6) < 3 ? 2 : 0), 4) < 0.8 ? BR[1] : BR[3]), true);
    group(() => box(-11, -11.5, 35, -3, -4, 37, ST), true);
    const sway = Math.sin(f / 48 * TAU * 2) * 1.2;
    group(() => box(-13.4, 10, 13.8, -11.6, 21, 15.2, WD), true);
    group(() => prism(2, -13.5, -11.7, [[11.5 + sway, 2.5], [21.5 + sway, 2.5], [21.5 + sway * 0.4, 11.5], [11.5 + sway * 0.4, 11.5]], (x, y, z, a) => {
      const u = y - 11.5 - sway * 0.7, v = z - 2.5;
      if (u < 1.2 || u > 8.8 || v < 1.2 || v > 7.8) return GD[a > 0.9 ? 2 : 1];
      if (u > 6.8 && v < 7) return FR;
      if (v < 2.4) return u < 2.4 || u > 6 ? FR : rgb("#fff3da");
      if (v < 4.6) return u > 5.2 ? rgb("#ffffff") : BED[2];
      if (u > 5.2 && v < 5.8) return rgb("#ffffff");
      return rgb("#fff3da");
    }), true);
    for (const y of [14, 19]) group(() => box(-12.9, y + sway * 0.4 - 0.5, 11.5, -12.1, y + sway * 0.4 + 0.5, 13.8, ST), true);
    group(() => cyl(14.5, 13, 0, 7.5, 3.2, (x, y, z, a, b, c) => c > 0.9 ? WD[3] : mod(z, 5) < 1.2 ? ST[2] : WD), true);
    group(() => box(-9, 10, 0, -1, 12.6, 2.4, BR), true);
    group(() => { for (const [x, c2] of [[-7.6, "#ff7090"], [-5, "#ffe45c"], [-2.4, "#ff7090"]]) { ell(x, 11.4, 3.2, 1.6, 1.6, 1.4, LEAF); ell(x + 0.3, 11.8, 4.4, 0.8, 0.8, 0.8, rgb(c2)); } }, true);
    for (let i = 0; i < 3; i++) {
      const t = mod(f / 24 + i / 3, 1);
      const r = 1.5 + Math.sin(t * Math.PI) * 1.4;
      group(() => ell(-7 + t * 5, -7.5 - t * 1.5, 38 + t * 5, r, r, r, SMOKE), true);
    }
  }

  function over(f) {
    twinkle(f, 6, at(7, 10, 10)[0], at(7, 10, 10)[1] - 3, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 26, at(16, -8, 20)[0] + 1, at(16, -8, 20)[1], rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_wooden_inn_iso;
},
function(){
const bld_item_shop_iso = (() => {
  // 街の道具屋　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 52, LOOP = 48;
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


  const PL = ramp("#f3dfb2", 0.42), WD = ramp("#9a5c30", 0.55), RF = ramp("#3fa556", 0.55), ST = ramp("#a39cae", 0.46);
  const GR = ramp("#6cb446", 0.45), GD = ramp("#f0bc3c", 0.45);
  const FR = rgb("#5a2e20"), DARK = rgb("#4a2c38");
  const JARS = ["#e8404e", "#4a9cf0", "#58c870", "#b46ce0", "#ffb02c"].map(rgb);

  function shop(f) {
    return (x, y, z, a, b, c) => {
      if (z < 2.6) return mod((b > 0.9 ? x : y) + (z > 1.3 ? 2 : 0), 4) < 0.8 ? ST[0] : ST;
      if (b > 0.9) {
        if (x > -11.4 && x < -3.6 && z < 14) {
          if (x < -10.3 || x > -4.7 || z > 12.8) return FR;
          if (x > -6.6 && x < -5.2 && z > 6.5 && z < 8) return GD[3];
          if (z > 9 && z < 11.6 && x > -9.3 && x < -5.7) return rgb("#8fd0f6");
          return mod(x, 2.2) < 0.7 ? WD[1] : WD[2];
        }
        if (x > -1.4 && x < 11 && z > 3.6 && z < 15) {
          if (x < -0.3 || x > 9.9 || z < 4.8 || z > 14) return FR;
          if (z > 8.8 && z < 10) return WD[3];
          const base = z < 8.8 ? 4.8 : 10, k = Math.floor((x + 0.3) / 2.6), v = mod(x + 0.3, 2.6);
          if (v > 0.4 && v < 2.2) {
            const jar = JARS[mod(k * 2 + (base > 5 ? 3 : 0), 5)];
            if (z < base + 2.3) return v < 1.2 && z > base + 1 ? rgb("#ffffff") : jar;
            if (z < base + 3.3 && v > 0.9 && v < 1.8) return WD[3];
          }
          return mod(x - z - f, 24) < 2 ? rgb("#fff6c8") : rgb(mod(f, 24) < 12 ? "#ffd878" : "#ffcf66");
        }
        if (Math.abs(x) > 11.4) return WD;
      }
      if (a > 0.9) {
        if (Math.abs(y + 2) < 5 && z > 6 && z < 14.6) {
          if (Math.abs(y + 2) > 3.8 || z < 7.2 || z > 13.4 || Math.abs(y + 2) < 0.55 || Math.abs(z - 10.3) < 0.55) return FR;
          return z > 10.3 ? rgb("#fff0a8") : rgb("#ffc24a");
        }
        if (y > 8 || y < -10 || z > 17.6) return WD;
      }
      return PL;
    };
  }
  function tiles(u, z, k) {
    const row = Math.floor((z - 19) / 3), fv = mod(z - 19, 3), fu = mod(u + (row & 1) * 2.2, 4.4);
    if (fv < 0.8 || fu < 0.8) return RF[k - 1];
    return fv > 2 && fu < 2.8 ? RF[k + 1] : RF[k];
  }
  function roof(f) {
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        const gap = 35 - Math.abs(x) * 16 / 17 - z;
        if (gap < 1.8) return RF[1];
        if (gap < 3.6) return WD[3];
        if (z < 20.4) return WD[1];
        const d = Math.hypot(x, z - 25);
        if (d < 4.6) {
          if (d > 3.2) return WD[2];
          if (Math.abs(x) < 0.5 || Math.abs(z - 25) < 0.5) return FR;
          return z > 25 && x < 0 ? rgb("#d8f6ff") : rgb("#5aa8e0");
        }
        return PL;
      }
      return tiles(y, z, a > 0.3 ? 1 : 3);
    };
  }

  function still() {
    box(-17, -15, -2, 17, 17, 0, (x, y, z, a, b, c) => {
      if (c < 0.9) return ST;
      if (x > -12 && x < -3 && y > 9) return mod(y, 3) < 0.8 || mod(x, 4.5) < 0.8 ? ST[1] : ST[4];
      const h = hash(Math.floor(x), Math.floor(y));
      return h % 7 === 0 ? GR[1] : h % 5 === 0 ? GR[3] : GR[2];
    });
  }

  function move(f) {
    group(() => box(-13, -12, 0, 13, 10, 20, shop(f)), true);
    group(() => prism(1, -15, 12.5, [[-17, 19], [0, 35], [17, 19]], roof(f)), true);
    group(() => box(-1.3, -16, 33.5, 1.3, 13.5, 36.5, WD), true);
    group(() => prism(2, -2, 12, [[10, 17.8], [14.5, 15], [14.5, 16.4], [10, 19.4]], (x, y, z) => mod(x + 2, 5) < 2.5 ? rgb("#f8f4ea") : RF[3]), true);
    group(() => box(9, 12.5, 0, 15, 16.5, 5, (x, y, z, a, b, c) => {
      if (c > 0.9) return WD[3];
      return z > 4 || z < 1 || mod(x + y, 5.5) < 1 ? WD[1] : WD;
    }), true);
    for (const [x, c2] of [[10.5, JARS[1]], [13.4, JARS[3]]]) {
      group(() => { ell(x, 14.5, 6.6, 1.5, 1.5, 1.8, c2); cyl(x, 14.5, 7.8, 9.4, 0.6, rgb("#d8a860"), 8); }, true);
    }
    group(() => cyl(16, 7, 0, 8, 2.8, (x, y, z, a, b, c) => c > 0.9 ? WD[3] : mod(z, 5.4) < 1.2 ? ST[2] : WD), true);

    group(() => box(-13.5, 10, 22, -11, 20.5, 24, WD), true);
  }

  function over(f) {
    const sway = Math.sin(f / 48 * TAU * 2) * 1.6;
    const [hx, hy] = at(-12.2, 18.5, 22);
    const BOTTLE = ["...ccc...", "...cCc...", "...ggg...", "...gwg...", "...gwg...", "..ggwgg..", ".gwwpppg.", "gwrrrrrrg", "gwrrrrrrg", "grrrrrrdg", ".grrrrdg.", "..ggggg.."];
    const TONE = { c: rgb("#b4743c"), C: rgb("#e0a860"), g: rgb("#a8c8ee"), w: WHITE, p: rgb("#dcecff"), r: rgb("#e8384c"), d: rgb("#a81e44") };
    const px0 = Math.round(hx + sway);
    line(hx, hy, px0, hy + 4, rgb("#4a3d58"));
    part(() => {
      BOTTLE.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") pset(px0 - 4 + i, Math.round(hy) + 4 + j, TONE[row[i]]);
      });
    });
    const py0 = Math.round(hy) + 11;
    twinkle(f, 4, px0 + 5, py0 - 6, rgb("#ff9ab0"), rgb("#a02848"));
    twinkle(f, 20, at(6, 10, 12)[0], at(6, 10, 12)[1], rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 34, at(0, 13, 29)[0] + 4, at(0, 13, 29)[1] - 2, rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_item_shop_iso;
},
function(){
const bld_weapon_smithy_iso = (() => {
  // 街の鍛冶屋　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 54, LOOP = 48;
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


  const ST = ramp("#8f8a9e", 0.5), STL = ramp("#b7b2c4", 0.45), RF = ramp("#55607e", 0.55), WD = ramp("#8a5028", 0.55);
  const BR = ramp("#8d6a68", 0.55), IRON = ramp("#6a6888", 0.55), SV = ramp("#c4cade", 0.45), GD = ramp("#f0bc3c", 0.45), DIRT = ramp("#b09070", 0.45);
  const SMOKE = [rgb("#6c6688"), rgb("#9691ae"), rgb("#bcb8d0"), rgb("#dcdaec"), rgb("#f2f1fa")];
  const FIRE = ["#3a1422", "#8c1f20", "#d8421c", "#ff8a20", "#ffc83c", "#fff2a0"].map(rgb);

  function blocks(x, y, z, a, b, c) {
    const k = Math.floor(z / 4), u = (a > 0.9 ? y : x) + k * 3.5;
    if (mod(z, 4) < 0.85 || mod(u, 7) < 0.85) return ST[0];
    const h = hash(Math.floor(u / 7), k) % 4;
    const r = h === 0 ? STL : ST;
    return b > 0.9 ? r[2] : a > 0.9 ? r[1] : r[3];
  }
  function walls(f) {
    const flame = (u, z) => {
      const h = 7.2 + 2.4 * Math.sin(u * 1.3 + f * TAU / 12) + 1.6 * Math.sin(u * 2.6 - f * TAU / 8) - u * u * 0.12;
      if (z < 2.2) return mod(u * 1.7 + z + Math.floor(f / 4), 3) < 1 ? FIRE[4] : FIRE[2];
      if (z < h * 0.38) return FIRE[5];
      if (z < h * 0.66) return FIRE[4];
      if (z < h * 0.86) return FIRE[3];
      if (z < h) return FIRE[2];
      return z < h + 3 ? FIRE[1] : FIRE[0];
    };
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        const u = x + 5;
        if (Math.abs(u) < 7.8 && z < 16 - u * u / 9) {
          if (Math.abs(u) < 5.6 && z < 13.4 - u * u / 8) return flame(u, z);
          return mod(Math.atan2(z - 6, u) * 4.2, 2) < 0.4 ? ST[1] : STL[3];
        }
      }
      if (a > 0.9 && Math.abs(y + 3) < 4.4 && z < 12) {
        if (Math.abs(y + 3) > 3.2 || z > 10.8) return WD[0];
        if (z > 8 && z < 9.4 || z > 2.6 && z < 4) return IRON[1];
        return mod(y, 2.4) < 0.7 ? WD[1] : WD[2];
      }
      return blocks(x, y, z, a, b, c);
    };
  }
  function roof(x, y, z, a, b, c) {
    if (a > 0.9) {
      const gap = Math.min(30 - z - Math.abs(y + 2) * 0.93, z - 18);
      if (gap < 2) return WD;
      if (Math.abs(y + 2) < 2.4 && z > 21 && z < 25) return Math.abs(y + 2) < 0.6 || Math.abs(z - 23) < 0.6 ? WD[0] : rgb("#ffb83c");
      return mod(y, 3.4) < 0.8 ? BR[1] : BR[2];
    }
    const k = b > 0.3 ? 2 : 1, row = Math.floor((z - 17) / 2.8), fv = mod(z - 17, 2.8), fu = mod(x + (row & 1) * 3, 6);
    if (fv < 0.8 || fu < 0.8) return RF[k - 1];
    return hash(Math.floor((x + (row & 1) * 3) / 6), row) % 4 === 0 ? RF[k + 1] : RF[k];
  }
  function sword(x, y, z) {
    const u = x - 21, v = z;
    if (Math.abs(u) > 3.8 || v > 14 || v < 2.8) return WD[3];
    if (Math.abs(u) < 1.4 && v > 7.4) return v > 12.2 && Math.abs(u) > 0.6 ? WD[0] : u < 0 ? SV[4] : SV[2];
    if (Math.abs(u) < 3.2 && v > 5.8 && v <= 7.4) return GD[2];
    if (Math.abs(u) < 0.9 && v > 3) return v < 4.2 ? GD[3] : FIRE[1];
    return WD[0];
  }

  function still() {
    box(-18, -14, -1.5, 17, 17, 0, (x, y, z, a, b, c) => {
      if (c < 0.9) return ST;
      const h = hash(Math.floor(x / 2), Math.floor(y / 2));
      return h % 6 === 0 ? DIRT[1] : h % 9 === 0 ? ST[3] : DIRT[2];
    });
    group(() => box(-12, -10, 17, -5, -3, 33, (x, y, z) => mod(z, 3) < 0.8 || mod(x + y + (mod(z, 6) < 3 ? 2 : 0), 4) < 0.8 ? ST[1] : STL[2]), true);
    group(() => box(-13, -11, 33, -4, -2, 35.5, STL), true);
  }

  function move(f) {
    group(() => box(-14, -12, 0, 14, 7, 18, walls(f)), true);
    group(() => prism(2, -16.5, 16.5, [[-14.5, 17], [-2.5, 30], [10.5, 17]], roof), true);
    group(() => box(-17, -3.8, 28.6, 17, -1.2, 31, ST), true);
    group(() => box(-12, -10, 27, -5, -3, 33, (x, y, z) => mod(z, 3) < 0.8 || mod(x + y + (mod(z, 6) < 3 ? 2 : 0), 4) < 0.8 ? ST[1] : STL[2]), true);
    group(() => box(-13, -11, 33, -4, -2, 35.5, STL), true);
    for (let i = 0; i < 3; i++) {
      const t = mod(f / 24 + i / 3, 1);
      const r = 1.8 + Math.sin(t * Math.PI) * 1.8;
      group(() => ell(-8.5 + t * 6, -6.5 - t, 37 + t * 5.5, r, r, r, SMOKE), true);
    }
    group(() => box(15.4, 8, 0, 17, 9.6, 17, WD), true);
    group(() => box(15.2, 8.2, 15.2, 25.5, 9.4, 16.8, WD), true);
    group(() => prism(1, 8.6, 9.8, [[16.6, 1.6], [25.4, 1.6], [25.4, 14.6], [16.6, 14.6]], sword), true);
    const AN = ramp("#45435f", 0.55);
    group(() => box(5, 10.5, 0, 13, 15, 2.6, AN), true);
    group(() => box(7.4, 11.4, 2.6, 10.8, 14, 5.6, AN), true);
    group(() => box(4, 10, 5.6, 13.6, 15.4, 9.4, (x, y, z, a, b, c) => c > 0.9 ? rgb("#c4c8e4") : b > 0.9 ? AN[3] : AN[1]), true);
    group(() => prism(1, 11.4, 13.8, [[13.4, 6.4], [18.5, 8.8], [13.4, 9.2]], AN), true);
    const glow = Math.floor(f / 4) % 3;
    group(() => box(6, 11.6, 9.4, 11.5, 13.8, 11, rgb(["#ff7a20", "#ffa030", "#ffc850"][glow])), true);
    group(() => cyl(-12, 13, 0, 7, 3, (x, y, z, a, b, c) => c > 0.9 ? rgb("#4a9cf0") : mod(z, 4.6) < 1.1 ? IRON[2] : WD), true);
  }

  function over(f) {
    const [ax, ay] = at(8.7, 12.7, 11.5);
    const t = mod(f, 16);
    if (t < 8) {
      part(() => {
        for (const [vx, vy] of [[-1.5, -1.3], [-0.5, -1.9], [0.8, -1.7], [1.7, -0.9]]) {
          const x = ax + vx * (t + 1), y = ay + vy * (t + 1) + t * t * 0.14;
          pset(x, y, t < 3 ? rgb("#fff2a0") : rgb("#ffb02c"));
          if (t < 5) pset(x - vx * 0.6, y - vy * 0.6, rgb("#ff7a20"));
        }
      }, rgb("#8c2a1c"));
    }
    for (let i = 0; i < 3; i++) {
      const u = mod(f / 24 + i / 3, 1);
      const [ex, ey] = at(-5 + i * 2 - 2, 9 + u * 2, 6 + u * 12);
      part(() => pset(ex + Math.sin(u * 9 + i) * 2, ey, rgb("#ffd04a")), rgb("#b8381c"));
    }
    twinkle(f, 8, at(21, 10, 13)[0], at(21, 10, 13)[1], rgb("#bfe8ff"), rgb("#3c5a9a"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_weapon_smithy_iso;
},
function(){
const bld_ramen_stall_iso = (() => {
  // 屋台のラーメン屋　12fps・48コマ（アイソメトリック立体）
  const OX = 42, OY = 58, LOOP = 48;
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


  const RD = ramp("#c8322c", 0.5), WD = ramp("#b4743c", 0.52), WDD = ramp("#7a4426", 0.55), RF = ramp("#7c3c3a", 0.55);
  const GD = ramp("#f0bc3c", 0.45), IRON = ramp("#7a7896", 0.55), SV = ramp("#c4cade", 0.45), CER = ramp("#e8ecf8", 0.4);
  const SHADOW = rgb("#77718f"), CREAM = rgb("#fff0d0");

  function still() {}

  function wheel(cx, y0, y1) {
    prism(1, y0, y1, circle(cx, 5.5, 5.5, 22), (x, y, z, a, b) => {
      if (b < 0.9) return WDD;
      const d = Math.hypot(x - cx, z - 5.5);
      if (d > 4.2) return WDD[1];
      if (d > 3.3) return WD[3];
      if (d < 1.5) return d < 0.8 ? GD[3] : IRON[1];
      return mod(Math.atan2(z - 5.5, x - cx), TAU / 6) < 0.34 ? WD[3] : WDD[0];
    });
  }
  function cart(x, y, z, a, b, c) {
    if (z > 13.4 || z < 4.4) return WDD;
    if (b > 0.9) {
      if (Math.abs(x) < 6.6 && z > 4.4 && z < 13.4) {
        if (Math.abs(x) > 5.4 || z > 12.4 || z < 5.4) return GD[2];
        const u = x / 4, v = z - 9;
        if (v < 0.6 && v > -3 && u * u + v * v / 9 < 1) return v > -0.6 ? GD[4] : GD[2];
        if (v > 0.6 && v < 2.8 && (Math.abs(x - Math.sin(v * 2.4) - 1.4) < 0.55 || Math.abs(x - Math.sin(v * 2.4) + 1.8) < 0.55)) return CREAM;
        return RD[1];
      }
      return mod(x, 4.6) < 0.8 ? RD[1] : RD[2];
    }
    if (a > 0.9) return Math.abs(y) > 8.4 ? GD[1] : mod(y, 4.6) < 0.8 ? RD[0] : RD[1];
    return RD;
  }
  function roof(x, y, z, a, b, c) {
    if (a > 0.9) return z < 40.2 ? WDD : mod(y, 3) < 0.8 ? WD[1] : WD[2];
    const k = b > 0.2 ? 2 : 1, fu = mod(x, 4.4);
    if (z < 40.4) return b > 0.2 ? RD[3] : RD[1];
    if (fu < 1) return RF[k - 1];
    return fu < 2.2 ? RF[k + 1] : RF[k];
  }
  function lantern(x, y, z, sway) {
    group(() => box(x + sway * 0.5 - 0.5, y - 0.5, z + 4, x + sway * 0.5 + 0.5, y + 0.5, 39, WDD), true);
    group(() => cyl(x + sway * 0.6, y, z + 3.6, z + 6, 2.4, IRON, 10), true);
    group(() => ell(x + sway, y, z, 3.8, 3.8, 4.8, (px, py, pz, a, b, c) => {
      const h = pz - z;
      if (mod(h, 2.4) < 0.7) return rgb("#c22a26");
      const d = Math.hypot(px - x - sway - 1, py - y - 1.6);
      return d < 2.4 && Math.abs(h) < 3 ? rgb("#ff9a50") : h > 1 ? rgb("#ff6a48") : rgb("#ec4434");
    }), true);
    group(() => cyl(x + sway * 1.2, y, z - 6, z - 4, 2.2, IRON, 10), true);
    group(() => box(x + sway * 1.3 - 0.5, y - 0.5, z - 9, x + sway * 1.3 + 0.5, y + 0.5, z - 6, GD[3]), true);
  }

  function move(f) {
    group(() => { wheel(-11, -12.5, -10); wheel(11, -12.5, -10); });
    group(() => box(15.5, 7, 0, 17.5, 9, 4, WDD), true);
    group(() => box(-17, -10, 3, 17, 10, 15, cart), true);
    group(() => box(-18.5, -11.5, 15, 18.5, 12, 17.4, (x, y, z, a, b, c) => c > 0.9 ? (mod(y, 4) < 0.7 ? WD[2] : WD[3]) : WD), true);
    group(() => box(-17, -10.6, 17.4, 17, -9, 39, (x, y, z) => z > 36 ? WDD : mod(x, 5) < 1 || Math.abs(z - 24) < 0.6 ? WDD[2] : WDD[0]), true);
    for (const [x, y] of [[-17, -10], [15.4, -10], [-17, 8.6], [15.4, 8.6]]) group(() => box(x, y, 17.4, x + 1.6, y + 1.6, 40, WD), true);
    group(() => cyl(-8, 3, 17.4, 23.6, 5, (x, y, z, a, b, c) => {
      if (c > 0.9) {
        const d = Math.hypot(x + 8, y - 3);
        if (d > 3.8) return SV[4];
        return mod(x * 1.3 + y - f * 5 / 24, 5) < 1.1 ? rgb("#ffe08a") : rgb("#e8a23c");
      }
      return mod(z, 5) < 1 ? IRON[2] : SV;
    }, 18), true);
    for (const [x, y] of [[4, 6], [11.5, 3]]) {
      group(() => cone(x, y, 17.4, 21, 2, 3.4, (px, py, pz, a, b, c) => {
        if (c > 0.9) {
          const d = Math.hypot(px - x, py - y);
          if (d > 2.6) return CER[3];
          if (Math.hypot(px - x + 0.8, py - y - 0.4) < 1) return rgb("#fff6e0");
          if (Math.hypot(px - x - 1, py - y + 0.6) < 0.9) return rgb("#4fa84a");
          return mod(px * 2 + py, 2.4) < 1 ? rgb("#ffd66a") : rgb("#c8783c");
        }
        return pz > 19.2 && pz < 20 ? RD[2] : CER;
      }, 14), true);
    }
    group(() => prism(2, -16, 16, [[-13, 39.5], [0, 43.8], [13.5, 39.5]], roof), true);
    group(() => box(-17, -1.4, 42.2, 17, 1.4, 44.4, RD), true);
    for (let i = 0; i < 5; i++) {
      const x0 = -15 + i * 6.1, wave = Math.sin(f / 24 * TAU - i * 1.1) * 1.4;
      group(() => prism(1, 11.8, 12.8, [[x0, 40], [x0 + 5, 40], [x0 + 5 + wave, 31.4], [x0 + wave, 31.4]], (x, y, z) => {
        const u = x - x0 - wave * (40 - z) / 8.6;
        if (z < 32.6) return GD[3];
        return Math.hypot(u - 2.5, z - 35.8) < 1.8 ? CREAM : u < 1.2 ? RD[3] : RD[2];
      }), true);
    }
    for (const y of [-6, 6]) {
      group(() => box(17, y - 0.8, 12, 23, y + 0.8, 13.8, WD), true);
    }
    group(() => box(22, -7, 12, 23.6, 7, 13.8, WDD), true);
    group(() => { wheel(-11, 10, 12.6); wheel(11, 10, 12.6); }, true);
    const sway = Math.sin(f / 48 * TAU * 2) * 0.9;
    lantern(-17, 14.5, 26, sway);
    lantern(21, -1, 27, -sway);
  }

  function over(f) {
    shade([at(-17, -9, 0), at(19, -9, 0), at(19, 12, 0), at(-17, 12, 0)], SHADOW);
    for (const [x, y, z, h, seed] of [[-10, 3, 24, 6, 0], [-6, 3, 24, 5, 6], [4, 6, 21.5, 5, 11], [11.5, 3, 21.5, 5, 17]]) {
      const [sx, sy] = at(x, y, z);
      part(() => {
        for (let k = 0; k < h; k++) {
          if (mod(k - Math.floor(f / 2) + seed, 12) >= 8) continue;
          const px0 = Math.round(sx + Math.sin(k * 0.7 - f / 24 * TAU + seed) * 1.4);
          pset(px0, sy - k, WHITE);
          if (k < h - 2) pset(px0 + 1, sy - k, rgb("#e4e6f6"));
        }
      }, rgb("#a7a2c2"));
    }
    twinkle(f, 10, at(3, 10, 12)[0], at(3, 10, 12)[1], rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 30, at(-17, 16, 30)[0] - 1, at(-17, 16, 30)[1], rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_ramen_stall_iso;
},
function(){
const bld_beach_hut_iso = (() => {
  // 海の家小屋　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 53, LOOP = 48;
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


  const WH = ramp("#eef2fa", 0.36), BL = ramp("#48b2e4", 0.46), WD = ramp("#c08a50", 0.45), SAND = ramp("#f0d494", 0.34);
  const RD = ramp("#e4444a", 0.45), YL = ramp("#ffcf34", 0.4), SEA = ["#2b86cc", "#48b2e4", "#86d8f4", "#e8fcff"].map(rgb);
  const FR = rgb("#3c6a9a"), DARK = rgb("#53354a"), DARK2 = rgb("#6a4458");

  function still() {}

  function ground(f) {
    return (x, y, z, a, b, c) => {
      if (c < 0.9) return x + y > 24 ? SEA[0] : SAND;
      const shore = x + y - 25 - Math.sin((x - y) * 0.3 + f / 48 * TAU * 2) * 2;
      if (shore > 0) {
        if (shore < 1.6) return SEA[3];
        const w = mod(x + y - f / 4, 6);
        return w < 1.2 ? SEA[2] : shore < 5 ? SEA[1] : SEA[0];
      }
      if (shore > -1.6) return SAND[1];
      const h = hash(Math.floor(x), Math.floor(y));
      return h % 9 === 0 ? SAND[1] : h % 13 === 0 ? SAND[4] : SAND[2];
    };
  }
  function walls(f) {
    return (x, y, z, a, b, c) => {
      if (b > 0.9 && x > -7.6 && x < 9.6 && z > 8 && z < 20.6) {
        if (x < -6.5 || x > 8.5 || z > 19.4) return BL[1];
        if (z > 14.4 && z < 15.5) return WD[3];
        const k = Math.floor((x + 6.5) / 3), v = mod(x + 6.5, 3);
        if (z >= 15.5 && z < 18.8 && v > 0.5 && v < 2.4) {
          if (z > 18) return v > 1 && v < 1.9 ? WH[3] : DARK;
          return v < 1.3 ? rgb("#ffffff") : rgb(["#ff5a6a", "#ffb02c", "#58c870", "#4ab0f0", "#ff8ac0"][mod(k, 5)]);
        }
        return z < 14.4 ? DARK2 : DARK;
      }
      if (a > 0.9 && y > -2 && y < 4 && z > 3 && z < 16) {
        if (y < -0.9 || y > 2.9 || z > 14.8) return BL[1];
        return y > 1.4 && z > 9 && z < 10.4 ? YL[2] : BL[2];
      }
      const stripe = mod(z - 3, 5) < 1.6;
      if (b > 0.9 && Math.abs(x) > 10.6 || a > 0.9 && (y > 3.6 || y < -9.6)) return BL[2];
      return stripe ? BL : WH;
    };
  }
  function hip(x, y, z, a, b, c) {
    if (z < 28.6) return WH;
    const u = a > 0.3 ? y : x, row = Math.floor((z - 27) / 2.8), fv = mod(z - 27, 2.8), fu = mod(u + (row & 1) * 2.2, 4.4);
    const k = a > 0.3 ? 1 : b > 0.3 ? 3 : 2;
    if (fv < 0.8 || fu < 0.8) return BL[k - 1];
    return fv > 1.8 && fu < 2.8 ? BL[Math.min(4, k + 1)] : BL[k];
  }
  function roofSolid() {
    const p = [0, 0, -1, -27];
    const plane = (nx0, ny0, nz0, px0, py0, pz0) => {
      const l = Math.hypot(nx0, ny0, nz0);
      p.push(nx0 / l, ny0 / l, nz0 / l, (nx0 * px0 + ny0 * py0 + nz0 * pz0) / l);
    };
    plane(10, 0, 8, 15, 0, 27);
    plane(-10, 0, 8, -15, 0, 27);
    plane(0, 10, 11, 0, 8, 27);
    plane(0, -10, 11, 0, -14, 27);
    solid(p, -15, -14, 27, 15, 8, 37, hip);
  }

  function move(f) {
    box(-18, -16, -2.5, 18, 17, 0, ground(f));
    group(() => box(-14, -12, 0, 14, 10, 3, (x, y, z, a, b, c) => {
      if (c > 0.9) return mod(y, 3.4) < 0.8 ? WD[1] : WD[3];
      return mod(a > 0.9 ? y : x, 7) < 1 ? WD[0] : WD;
    }), true);
    group(() => box(-12, -11, 3, 12, 5, 27.5, walls(f)), true);
    group(() => box(-8.5, 4.5, 8, 10.5, 7.5, 10.4, (x, y, z, a, b, c) => c > 0.9 ? WD[4] : WD), true);
    for (const [x, c2] of [[-4, "#ff8a3c"], [1.5, "#ff5a8a"]]) {
      group(() => cyl(x, 6, 10.4, 13.6, 1.3, rgb(c2), 10), true);
      group(() => box(x + 0.4, 5.6, 13.6, x + 1.2, 6.4, 16, rgb("#ffffff")), true);
    }
    group(() => roofSolid(), true);
    for (let i = 0; i < 6; i++) {
      const x0 = -12.6 + i * 4.3, wave = Math.sin(f / 24 * TAU - i * 0.95) * 0.9;
      const red = i % 2 === 0;
      group(() => prism(2, x0, x0 + 4.3, [[5, 25], [9.5, 22.2 + wave], [9.5, 23.8 + wave], [5, 26.6]], red ? RD : WH), true);
      group(() => prism(1, 9, 10, [[x0, 23.8 + wave], [x0 + 4.3, 23.8 + wave], [x0 + 4.3, 21.8 + wave], [x0 + 2.1, 20.8 + wave], [x0, 21.8 + wave]], red ? RD[3] : WH[3]), true);
    }
    group(() => box(-0.7, -3.7, 35.5, 0.7, -2.3, 45, WD), true);

    const cs = Math.cos(0.2), sn = Math.sin(0.2), pts = [];
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU, u = Math.cos(a) * 3.4, v = Math.sin(a) * 10.5;
      pts.push([-12.5 + u * cs + v * sn, 13 - u * sn + v * cs]);
    }
    group(() => prism(1, 11, 12.6, pts, (x, y, z, a, b) => {
      const u = (x + 12.5) * cs - (z - 13) * sn, v = (x + 12.5) * sn + (z - 13) * cs;
      if (b < 0.9) return YL;
      if (Math.abs(u) < 0.55) return rgb("#ffffff");
      if (v > 1 && v < 4) return RD[2];
      if (v > -2 && v < -0.4) return BL[2];
      return u < 0 ? YL[3] : YL[2];
    }), true);

    group(() => prism(2, 12, 14.2, circle(-6, 13, 5.6, 22), (x, y, z) => {
      const d = Math.hypot(y + 6, z - 13);
      if (d < 2.5) return 0;
      const red = mod(Math.atan2(z - 13, y + 6) + 0.4, TAU / 2) < TAU / 4;
      return red ? (x > 13.6 ? RD[2] : RD[1]) : x > 13.6 ? WH[3] : WH[1];
    }), true);
    for (const [x, y, r, c2] of [[9, 14, 2.8, RD], [-3, 15.5, 1.6, rgb("#fff0f0")]]) {
      group(() => ell(x, y, r * 0.7, r, r, r, c2), true);
    }
  }

  function over(f) {
    const [x, y] = at(0, -3, 45);
    const wave = k => Math.round(Math.sin(f / 24 * TAU - k * 1.4) * 1.3);
    part(() => {
      for (let k = 0; k < 10; k++) {
        const top = y + wave(k * 0.5) + Math.floor(k / 5), h = 6 - Math.floor(k / 3);
        for (let j = 0; j < h; j++) pset(x + 1 + k, top + j, j === Math.floor(h / 2) - 1 ? WH[3] : k % 5 === 4 ? RD[1] : RD[2]);
      }
    });
    twinkle(f, 0, at(17, 14, 0)[0], at(17, 14, 0)[1], rgb("#8fd8ff"), rgb("#1e6ab0"));
    twinkle(f, 16, at(6, 18, 0)[0] - 3, at(6, 18, 0)[1] - 2, rgb("#8fd8ff"), rgb("#1e6ab0"));
    twinkle(f, 32, at(-12, -10, 31)[0], at(-12, -10, 31)[1], rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_beach_hut_iso;
},
function(){
const bld_igloo_snow_iso = (() => {
  // 雪のかまくら小屋　12fps・48コマ（アイソメトリック立体）
  const OX = 43, OY = 49, LOOP = 48;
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


  const SN = [rgb("#7e86b8"), rgb("#aab9e0"), rgb("#d3e0f6"), rgb("#eef5ff"), rgb("#ffffff")];
  const SEAM = [rgb("#6a70a4"), rgb("#8494c4"), rgb("#a3b6e0"), rgb("#c2d2ee"), rgb("#e0e9fa")];
  const RD = ramp("#e0444a", 0.45), WD = ramp("#7a4426", 0.55);
  const GLOW = ["#5a2430", "#a8421c", "#e8721c", "#ffa62c", "#ffd45c", "#fff4b4"].map(rgb);

  function dome(x, y, z) {
    if (z < 0) return 0;
    const el = Math.asin(Math.min(1, z / 24)), row = Math.floor(el / 0.3);
    const az = Math.atan2(y, x), n = row < 2 ? 11 : row < 3 ? 9 : row < 4 ? 6 : 3;
    const u = mod(az / TAU * n + (row & 1) * 0.5, 1);
    if (mod(el, 0.3) < 0.055 || (row < 5 && u * 20 / n * TAU * Math.cos(el) < 1.15)) return SEAM;
    return SN;
  }
  function arch(f) {
    const flick = Math.sin(f / 48 * TAU * 6) * 0.5 + Math.sin(f / 48 * TAU * 4) * 0.4;
    return (x, y, z, a, b, c) => {
      if (b > 0.9) {
        if (Math.abs(x) < 6.6 && z < 5.6 + Math.sqrt(Math.max(0, 43.5 - x * x)) * 0.72) {
          if (Math.abs(x) > 5.6 || z > 4.8 + Math.sqrt(Math.max(0, 43.5 - x * x)) * 0.72) return GLOW[0];
          if (z < 2) return GLOW[1];
          const d = Math.hypot(x, (z - 4) * 0.85) - flick;
          return d < 2 ? GLOW[5] : d < 3.6 ? GLOW[4] : d < 5.6 ? GLOW[3] : GLOW[2];
        }
        return mod(Math.atan2(z - 3, x) * 3.6, 1.7) < 0.3 ? SEAM[3] : SN[3];
      }
      if (mod(y, 5) < 0.9 || mod(z + (mod(y, 10) < 5 ? 2.5 : 0), 5) < 0.9 && Math.abs(x) > 5) return SEAM;
      return SN;
    };
  }

  function still() {
    cyl(0, 0, -2.5, 0, 24, (x, y, z, a, b, c) => {
      if (c < 0.9) return SEAM[b > 0.4 ? 2 : 1];
      const h = hash(Math.floor(x / 2), Math.floor(y / 2));
      return h % 11 === 0 ? SN[2] : h % 17 === 0 ? SN[4] : SN[3];
    }, 32);
    group(() => ell(0, 0, 0, 19, 19, 24, dome), true);
    for (const [x, y, s] of [[-19, 6, 1], [-16, 13, 0.7]]) {
      group(() => ell(x, y, 1.5 * s, 3.6 * s, 3.6 * s, 3 * s, SN), true);
    }
  }

  function move(f) {
    group(() => prism(1, 8, 24, [[-9.5, 0], [-9.5, 6], [-7.5, 10], [-4, 12.8], [0, 13.8], [4, 12.8], [7.5, 10], [9.5, 6], [9.5, 0]], arch(f)), true);
    const bob = Math.round(Math.sin(f / 48 * TAU * 2) * 0.6);
    group(() => ell(19, 9, 4.2, 4.6, 4.6, 4.6, SN), true);
    group(() => ell(19, 9, 11.2 + bob, 3.6, 3.6, 3.8, SN), true);
    group(() => cyl(19, 9, 7.6 + bob, 9 + bob, 3.2, ramp("#2f9e70"), 14), true);
    group(() => cyl(19, 9, 14.4 + bob, 15.4 + bob, 2.3, RD, 14), true);
    group(() => cyl(19, 9, 15.4 + bob, 17.6 + bob, 1.4, RD, 12), true);
  }

  function over(f) {
    const bob = Math.round(Math.sin(f / 48 * TAU * 2) * 0.6);
    const [sx, sy] = at(19, 9, 11.2 + bob);
    pset(sx - 2, sy - 1, OUT); pset(sx + 1, sy - 1, OUT);
    pset(sx - 1, sy + 1, rgb("#ff8a2c")); pset(sx - 2, sy + 1, rgb("#ff8a2c")); pset(sx - 3, sy + 2, rgb("#e8621c"));
    const [bx, by] = at(19, 9, 5);
    pset(bx - 1, by - 1, OUT); pset(bx - 1, by + 1, OUT);
    const flakes = [[12, 4, 2, 1], [20, 30, 1, 1], [27, 10, 1, 2], [52, 6, 2, 1], [64, 20, 1, 2], [68, 40, 2, 1], [12, 46, 1, 1], [60, 2, 1, 1], [38, 1, 1, 2], [68, 8, 1, 1]];
    flakes.forEach(([x0, y0, r, speed], i) => {
      const t = mod(f / 48 * speed + y0 / 56, 1);
      const x = x0 + Math.sin(t * TAU * 2 + i) * 1.5, y = 5 + t * 56;
      part(() => {
        pset(x, y, WHITE);
        if (r > 1) { pset(x - 1, y, WHITE); pset(x + 1, y, WHITE); pset(x, y - 1, WHITE); pset(x, y + 1, WHITE); }
      }, rgb("#5a86c8"));
    });
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return bld_igloo_snow_iso;
},
function(){
const veh_ambulance_mini_iso = (() => {
  // 小さな救急車　12fps・24コマ（アイソメトリック立体）
  const OX = 40, OY = 54, LOOP = 24;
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


  const WH = ramp("#eceaf6", 0.42), RD = ramp("#dd343c"), DK = ramp("#514a6a"), TIRE = ramp("#3a3050", 0.5);
  const HUB = rgb("#eeedf8"), HUBD = rgb("#8a86a8"), SHADOW = rgb("#77718f");
  const GLS = [rgb("#2f5f9e"), rgb("#4f9ede"), rgb("#8fd0f6"), rgb("#e6f8ff")];

  function still() {}

  function wheel(cx, y0, y1, spin) {
    prism(1, y0, y1, circle(cx, 6.5, 6.5, 20), (x, y, z, a, b) => {
      if (b < 0.9) return TIRE;
      const d = Math.hypot(x - cx, z - 6.5);
      if (d > 4.3) return TIRE[1];
      if (d > 3.2) return HUBD;
      if (d < 1.1) return TIRE[0];
      return mod(Math.atan2(z - 6.5, x - cx) + spin, TAU / 3) < 0.9 ? HUB : HUBD;
    });
  }
  function cargo(x, y, z, a, b, c) {
    if (z > 11 && z < 14.5) return RD;
    if (b > 0.9) {
      const u = (x + 8) / 5.6, v = (z - 20.6) / 5.6, r = u * u + v * v - 1;
      if (r * r * r - u * u * v * v * v <= 0) return Math.hypot(u + 0.45, v - 0.45) < 0.22 ? RD[4] : RD[2];
      if (Math.abs(x + 17) < 0.6 || Math.abs(x - 2) < 0.6) return WH[1];
    }
    if (c > 0.9 && (Math.abs(x + 8) < 7 && Math.abs(y) < 6)) return Math.abs(x + 8) > 5.6 || Math.abs(y) > 4.6 ? WH[2] : WH[4];
    return WH;
  }
  function cab(x, y, z, a, b, c) {
    if (b > 0.9) {
      const edge = 17.2 - (z - 18) * 0.57;
      if (z > 16.8 && z < 23.4 && x > 7.2 && x < edge) return (x + z) % 9 < 2 ? GLS[3] : z > 20 ? GLS[2] : GLS[1];
      if (z > 15.6 && z < 24.6 && x > 6 && x < edge + 1.2) return DK[2];
      if (x > 6 && x < 7 && z < 16) return WH[0];
      if (x > 8 && x < 11 && z > 14.8 && z < 16) return DK[2];
    }
    if (a > 0.2 && c > 0.2 && z > 18.3 && z < 24.2 && Math.abs(y) < 8.8) return mod(y - z, 11) < 2.5 ? GLS[3] : y > 1 ? GLS[2] : GLS[1];
    if (a > 0.9) {
      if (z > 10 && z < 14 && Math.abs(Math.abs(y) - 7) < 1.7) return rgb("#fff0a8");
      if (z > 8 && z < 14 && Math.abs(y) < 4) return mod(z, 2) < 1 ? DK[1] : WH[1];
    }
    if (z > 11 && z < 14.5 && a < 0.9) return RD;
    return WH;
  }
  function lamp(y0, on) {
    box(7, y0, 26, 12, y0 + 5.5, 30.5, (x, y, z, a, b, c) =>
      on ? rgb(c > 0.9 ? "#ffd2b0" : b > 0.9 ? "#ff6048" : "#dc2c34") : rgb(c > 0.9 ? "#c2525c" : b > 0.9 ? "#96303e" : "#742434"));
  }

  function move(f) {
    const spin = f / 24 * TAU * 2;
    group(() => { wheel(-12, -11.5, -8, spin); wheel(13, -11.5, -8, spin); });
    lift = f % 8 < 3 ? 1 : 0;
    box(-20, -10, 5, 22, 10, 9, DK);
    group(() => box(-20, -10, 8, 5, 10, 28, cargo), true);
    group(() => prism(1, -10, 10, [[5, 8], [22, 8], [22, 16], [18, 18], [14, 25.5], [5, 25.5]], cab), true);
    box(6, -8.5, 25, 13, 8.5, 26.5, DK);
    const on = Math.floor(f / 4) % 2;
    group(() => lamp(-8, on === 1), true);
    group(() => lamp(2.5, on === 0), true);
    group(() => box(21, -10.5, 6, 23, 10.5, 9.5, ramp("#b9b7ce")), true);
    lift = 0;
    group(() => wheel(-12, 8.5, 12, spin), true);
    group(() => wheel(13, 8.5, 12, spin), true);
  }

  function over(f) {
    shade([at(-19, -9, 0), at(20, -9, 0), at(20, 11, 0), at(-19, 11, 0)], SHADOW);
    lift = f % 8 < 3 ? 1 : 0;
    const [x, y] = at(9.5, Math.floor(f / 4) % 2 === 0 ? 5 : -5, 31);
    const k = f % 4 < 2 ? 0 : 1;
    part(() => {
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1]]) {
        line(x + dx * (4 + k), y - 2 + dy * (3 + k), x + dx * (7 + k), y - 2 + dy * (6 + k), rgb("#ffd44a"));
      }
    }, rgb("#a8461c"));
    lift = 0;
    for (let i = 0; i < 2; i++) {
      const t = mod(f / 12 + i / 2, 1);
      const [px0, py0] = at(-20 - t * 3, 11, 2 + t * 5);
      if (t < 0.8) part(() => disc(px0 - 1, py0, 2.4 - t * 1.6, 2 - t * 1.3, rgb("#e6e2f0")), rgb("#8d87a8"));
    }
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return veh_ambulance_mini_iso;
},
function(){
const veh_fire_truck_mini_iso = (() => {
  // 小さな消防車　12fps・24コマ（アイソメトリック立体）
  const OX = 41, OY = 54, LOOP = 24;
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


  const RD = ramp("#d92f2c"), DK = ramp("#514a6a"), TIRE = ramp("#3a3050", 0.5), SV = ramp("#b4b9d0", 0.45), GD = ramp("#f0bc3c");
  const HUB = rgb("#eeedf8"), HUBD = rgb("#8a86a8"), SHADOW = rgb("#77718f");
  const GLS = [rgb("#2f5f9e"), rgb("#4f9ede"), rgb("#8fd0f6"), rgb("#e6f8ff")];

  function still() {}

  function wheel(cx, y0, y1, spin) {
    prism(1, y0, y1, circle(cx, 6, 6, 20), (x, y, z, a, b) => {
      if (b < 0.9) return TIRE;
      const d = Math.hypot(x - cx, z - 6);
      if (d > 3.9) return TIRE[1];
      if (d > 2.9) return HUBD;
      if (d < 1) return RD[2];
      return mod(Math.atan2(z - 6, x - cx) + spin, TAU / 3) < 0.9 ? HUB : HUBD;
    });
  }
  function deck(x, y, z, a, b, c) {
    if (z > 16.6 && c < 0.9) return SV;
    if (b > 0.9) {
      for (const x0 of [-21, -13]) {
        if (x > x0 && x < x0 + 7 && z > 9.5 && z < 15.6) {
          if (x < x0 + 0.9 || x > x0 + 6.1 || z > 14.7 || z < 10.3) return SV[1];
          if (Math.abs(x - x0 - 3.5) < 1 && z < 12.4 && z > 11.4) return DK[1];
          return mod(z, 2) < 1 ? SV[2] : SV[3];
        }
      }
    }
    if (c > 0.9) return mod(x, 4) < 1 ? RD[1] : RD[3];
    return RD;
  }
  function cab(x, y, z, a, b, c) {
    if (c > 0.9 && z > 26) return Math.abs(y) < 8.6 && x > 6 ? SV[3] : RD[3];
    if (b > 0.9) {
      if (z > 17.6 && z < 24.4 && x > 8 && x < 17.5) return (x + z) % 10 < 2 ? GLS[3] : z > 21 ? GLS[2] : GLS[1];
      if (z > 16.6 && z < 25.4 && x > 7 && x < 18.5) return SV[2];
      if (z > 11 && z < 13 && x > 8 && x < 11) return SV[4];
      if (x > 6 && x < 7) return RD[1];
      if (x > 14 && x < 19 && z > 11 && z < 15) return (x > 15.6 && x < 17.2) || (z > 12.3 && z < 13.7) ? rgb("#ffffff") : GD[2];
    }
    if (a > 0.5 && z > 18 && z < 25 && Math.abs(y) < 8.6) return mod(y - z, 11) < 2.5 ? GLS[3] : y > 1 ? GLS[2] : GLS[1];
    if (a > 0.9) {
      if (z > 10 && z < 14 && Math.abs(Math.abs(y) - 7) < 1.7) return rgb("#fff0a8");
      if (z > 8 && z < 14 && Math.abs(y) < 4) return mod(z, 2) < 1 ? DK[1] : SV[2];
    }
    if (z > 15 && z < 16.5) return SV;
    return RD;
  }
  const ladderZ = x => 25 + (x + 17) * 0.27;
  function ladder(x0, x1) {
    for (const y of [-7.5, 2.5]) {
      group(() => prism(1, y, y + 1.7, [[x0, ladderZ(x0)], [x1, ladderZ(x1)], [x1, ladderZ(x1) + 2.4], [x0, ladderZ(x0) + 2.4]], SV), true);
    }
    for (let x = x0 + 2.5; x < x1 - 1; x += 6) {
      const z = ladderZ(x);
      group(() => box(x, -5.8, z + 0.6, x + 1.7, 2.5, z + 1.8, SV[3]), true);
    }
  }

  function move(f) {
    const spin = f / 24 * TAU * 2;
    group(() => { for (const cx of [-15, -3, 14]) wheel(cx, -11, -8, spin); });
    lift = f % 8 < 3 ? 1 : 0;
    box(-22, -10, 5, 21, 10, 9, DK);
    group(() => box(-22, -10, 8, 5, 10, 18, deck), true);
    group(() => prism(1, -10, 10, [[5, 8], [21, 8], [21, 17], [19, 27.5], [5, 27.5]], cab), true);
    group(() => box(20, -10.5, 6, 22.5, 10.5, 9.5, SV), true);
    group(() => prism(1, 10, 11.6, circle(-4, 13, 4.2), (x, y, z, a, b) => {
      const d = Math.hypot(x + 4, z - 13);
      return b < 0.9 ? DK : d < 1.3 ? SV[3] : mod(d, 1.6) < 0.8 ? GD[1] : GD[3];
    }), true);
    group(() => cyl(-15, -2, 18, 24, 5.5, DK), true);
    group(() => box(-17, -5, 22, -13, 2, 26, RD), true);
    const ext = Math.round(3 - 3 * Math.cos(f / 24 * TAU));
    ladder(-21, 9 + ext);
    box(13, 3, 27, 19, 10, 28, DK);
    const on = Math.floor(f / 3) % 2;
    group(() => box(13.5, 4, 28, 18.5, 9, 32.5, (x, y, z, a, b, c) =>
      on ? rgb(c > 0.9 ? "#ffd2b0" : b > 0.9 ? "#ff6048" : "#dc2c34") : rgb(c > 0.9 ? "#ffa050" : b > 0.9 ? "#e0621e" : "#b04418")), true);
    lift = 0;
    for (const cx of [-15, -3, 14]) group(() => wheel(cx, 8.5, 12, spin), true);
  }

  function over(f) {
    shade([at(-21, -9, 0), at(19, -9, 0), at(19, 11, 0), at(-21, 11, 0)], SHADOW);
    lift = f % 8 < 3 ? 1 : 0;
    const [x, y] = at(16, 6.5, 32.5);
    const k = f % 6 < 3 ? 0 : 1;
    part(() => {
      line(x, y - 4 - k, x, y - 7 - k, rgb("#ffd44a"));
      line(x + 4 + k, y - 2 - k, x + 7 + k, y - 4 - k, rgb("#ffd44a"));
      line(x + 5 + k, y + 2, x + 8 + k, y + 2, rgb("#ffd44a"));
    }, rgb("#a8461c"));
    lift = 0;
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return veh_fire_truck_mini_iso;
},
function(){
const veh_police_car_mini_iso = (() => {
  // 小さなパトカー　12fps・24コマ（アイソメトリック立体）
  const OX = 40, OY = 52, LOOP = 24;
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


  const WH = ramp("#eceaf6", 0.42), BK = ramp("#3b3758", 0.55), DK = ramp("#4a4462"), TIRE = ramp("#332a44", 0.5), GD = ramp("#f4c23a");
  const HUB = rgb("#eeedf8"), HUBD = rgb("#8a86a8"), SHADOW = rgb("#77718f");
  const GLS = [rgb("#24487e"), rgb("#4284c8"), rgb("#86c6f0"), rgb("#e6f8ff")];
  const STAR = ["0001000", "0011100", "1111111", "0111110", "0011100", "0110110", "0100010"];

  function still() {}

  function wheel(cx, y0, y1, spin) {
    prism(1, y0, y1, circle(cx, 6.5, 6.5, 20), (x, y, z, a, b) => {
      if (b < 0.9) return TIRE;
      const d = Math.hypot(x - cx, z - 6.5);
      if (d > 4.3) return TIRE[1];
      if (d > 3.2) return HUBD;
      if (d < 1.1) return TIRE[0];
      return mod(Math.atan2(z - 6.5, x - cx) + spin, TAU / 4) < 0.7 ? HUB : HUBD;
    });
  }
  function body(x, y, z, a, b, c) {
    const door = x > -10 && x < 10;
    if (b > 0.9) {
      const i = Math.floor((x + 4.5) / 1.3), j = Math.floor((15.2 - z) / 1.2);
      if (STAR[j] && STAR[j][i] === "1") return j < 2 ? GD[3] : GD[2];
      if (Math.abs(x + 9.8) < 0.5 || Math.abs(x - 9.8) < 0.5 || Math.abs(x - 4.6) < 0.45) return WH[0];
      if (x > 6 && x < 8.6 && z > 12 && z < 13.2) return DK[1];
      return door ? WH : BK;
    }
    if (a > 0.9) {
      if (z > 10 && z < 14 && Math.abs(Math.abs(y) - 7.5) < 2) return rgb("#fff0a8");
      if (z > 7.5 && z < 13 && Math.abs(y) < 4.5) return mod(z, 2) < 1 ? DK[0] : WH[1];
    }
    return door ? WH : BK;
  }
  function cabin(x, y, z, a, b, c) {
    if (c > 0.9) return WH;
    if (b > 0.9) {
      const front = 12 - (z - 16) * 0.66, back = -13 + (z - 16) * 0.44;
      if (z > 16.4 && z < 22.4 && x > back + 1 && x < front - 0.4) {
        if (Math.abs(x + 1.5) < 0.8) return WH[1];
        return mod(x + z, 10) < 2 ? GLS[3] : z > 19 ? GLS[2] : GLS[1];
      }
      return WH;
    }
    if (a > 0.3 && z > 16.3 && z < 23 && Math.abs(y) < 8.6) return mod(y - z, 11) < 2.5 ? GLS[3] : y > 1 ? GLS[2] : GLS[1];
    return WH;
  }
  function beacon(y0, f, phase) {
    const sweep = mod(f / 12 + phase, 1);
    box(-4, y0, 25, 2, y0 + 6.5, 30, (x, y, z, a, b, c) => {
      const u = b > 0.9 ? (x + 4) / 6 : a > 0.9 ? 1 - (y - y0) / 6.5 : (x + 4) / 6;
      const near = Math.abs(u - sweep);
      if (near < 0.18) return rgb(c > 0.9 ? "#ffffff" : "#ffd8b8");
      if (near < 0.38) return rgb("#ff6a4a");
      return rgb(c > 0.9 ? "#e8464a" : b > 0.9 ? "#cc2a38" : "#962032");
    });
  }

  function move(f) {
    const spin = f / 24 * TAU * 2;
    group(() => { wheel(-13, -12, -9, spin); wheel(13, -12, -9, spin); });
    lift = f % 6 < 2 ? 1 : 0;
    box(-20, -10.5, 4.5, 20, 10.5, 8, DK);
    group(() => prism(1, -11, 11, [[-21, 7], [21, 7], [21, 13.5], [18, 15.5], [-19, 16], [-21, 14]], body), true);
    group(() => prism(1, -10, 10, [[-13.5, 15.5], [13, 15.5], [7, 24], [-9.5, 24]], cabin), true);
    box(-5, -9, 23.5, 3, 9, 25.5, DK);
    group(() => beacon(-8, f, 0.5), true);
    group(() => beacon(1.5, f, 0), true);
    group(() => box(20, -11.5, 6, 22, 11.5, 9, ramp("#b9b7ce")), true);
    group(() => box(10, 10, 16, 12.5, 13, 19, WH), true);
    lift = 0;
    group(() => wheel(-13, 9, 12.5, spin), true);
    group(() => wheel(13, 9, 12.5, spin), true);
  }

  function over(f) {
    shade([at(-19, -10, 0), at(19, -10, 0), at(19, 12, 0), at(-19, 12, 0)], SHADOW);
    lift = f % 6 < 2 ? 1 : 0;
    const [x, y] = at(-1, 0, 30);
    const a = f / 24 * TAU * 2;
    part(() => {
      for (let k = 0; k < 4; k++) {
        const u = a + k * TAU / 4;
        const dx = Math.cos(u) * 1.6, dy = Math.sin(u) * 0.8;
        if (dy > 0.35) continue;
        line(x + dx * 7, y - 3 + dy * 7, x + dx * 9.5, y - 3 + dy * 9.5, rgb("#ffd44a"));
      }
    }, rgb("#a8461c"));
    lift = 0;
    const s = mod(f, 8);
    part(() => {
      for (const [z, off] of [[13, 0], [8, 4]]) {
        const t = mod(s + off, 8) / 8;
        const [px0, py0] = at(-20 - t, 9, z);
        line(px0 - 1, py0 - 1, px0 - 4 + t * 2, py0 - 2.5 + t, rgb("#dbe8ff"));
      }
    }, rgb("#6a7ab0"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return veh_police_car_mini_iso;
},
function(){
const veh_yellow_school_bus_iso = (() => {
  // 黄色いスクールバス　12fps・24コマ（アイソメトリック立体）
  const OX = 40, OY = 54, LOOP = 24;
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


  const YL = ramp("#f6b91c", 0.42), DK = ramp("#4a4462"), TIRE = ramp("#3a3050", 0.5), SV = ramp("#b4b9d0", 0.45);
  const HUB = rgb("#eeedf8"), HUBD = rgb("#8a86a8"), SHADOW = rgb("#77718f"), BLK = rgb("#2e2440");
  const GLS = [rgb("#2f5f9e"), rgb("#58a6e4"), rgb("#9ad8fa"), rgb("#eafaff")];
  const SKIN = rgb("#ffd0ac"), HAIR = [rgb("#6a3b24"), rgb("#c2501f"), rgb("#2f2644"), rgb("#8a5a20"), rgb("#6a3b24")];

  function still() {}

  function wheel(cx, y0, y1, spin) {
    prism(1, y0, y1, circle(cx, 6.5, 6.5, 20), (x, y, z, a, b) => {
      if (b < 0.9) return TIRE;
      const d = Math.hypot(x - cx, z - 6.5);
      if (d > 4.3) return TIRE[1];
      if (d > 3.2) return HUBD;
      if (d < 1.1) return YL[2];
      return mod(Math.atan2(z - 6.5, x - cx) + spin, TAU / 3) < 0.9 ? HUB : HUBD;
    });
  }
  function body(f) {
    return (x, y, z, a, b, c) => {
      if (c > 0.9) return Math.abs(y) < 6 && mod(x + 2, 11) < 1.2 ? YL[2] : y > 4.5 ? YL[4] : YL[3];
      if (z > 13.2 && z < 15 || z > 9 && z < 10.3) return BLK;
      if (b > 0.9) {
        if (x > 8 && x < 14.5 && z < 24 && z > 7) {
          if (x < 9 || x > 13.6 || z > 23 || Math.abs(x - 11.3) < 0.6) return BLK;
          return z > 16 ? GLS[2] : GLS[1];
        }
        const u = x + 20, k = Math.floor(u / 5.6), v = mod(u, 5.6);
        if (k >= 0 && k < 5 && z > 15.8 && z < 23.6) {
          if (v < 1.1) return BLK;
          const bob = mod(Math.floor(f / 4) + k, 2) ? 0.8 : 0;
          if (k !== 2) {
            const d = Math.hypot(v - 3.3, z - 18.2 - bob);
            if (d < 2.5) return z - bob > 19 || (k % 2 && v < 2.6 && z - bob > 17.6) ? HAIR[k] : SKIN;
          }
          return mod(v + z, 8) < 1.6 ? GLS[3] : z > 19.5 ? GLS[2] : GLS[1];
        }
        if (x > -21 && x < 7.6 && z > 23.6 && z < 24.8) return YL[1];
      }
      if (a > 0.9) {
        if (z > 16 && z < 24.5 && Math.abs(y) < 8.5) return Math.abs(y) < 0.7 ? BLK : mod(y - z, 10) < 2 ? GLS[3] : y > 0 ? GLS[2] : GLS[1];
      }
      return YL;
    };
  }
  function hood(x, y, z, a, b, c) {
    if (a > 0.9) {
      if (z > 10 && z < 14 && Math.abs(Math.abs(y) - 6.5) < 1.8) return rgb("#fff6c0");
      if (z > 8 && z < 15 && Math.abs(y) < 4) return mod(y, 2) < 1 ? DK[0] : SV[2];
    }
    if (z > 9 && z < 10.3 && c < 0.9) return BLK;
    return YL;
  }

  function move(f) {
    const spin = f / 24 * TAU * 2;
    group(() => { wheel(-13, -11.5, -8, spin); wheel(15, -11.5, -8, spin); });
    lift = f % 8 < 2 ? 0 : f % 8 < 5 ? 1 : 0;
    box(-21, -10, 5, 23, 10, 8, DK);
    group(() => prism(2, -21, 16, [[-10, 7], [10, 7], [10, 25], [8, 28], [-8, 28], [-10, 25]], body(f)), true);
    group(() => box(16, -9, 7, 23, 9, 17, hood), true);
    group(() => box(22.5, -10, 5.5, 24.5, 10, 8.5, SV), true);
    group(() => box(-22, -10, 5.5, -20.5, 10, 8.5, SV), true);
    const on = Math.floor(f / 4) % 2;
    for (const [x, y, k] of [[13, 5.5, 0], [13, -8, 1], [-19, 5.5, 1]]) {
      group(() => box(x - 1.5, y, 27.5, x + 1.5, y + 2.8, 30, rgb(on === k % 2 ? "#ff5a3a" : "#b03a2c")), true);
    }
    group(() => box(16, 9, 17, 17.5, 12, 22, DK), true);
    lift = 0;
    group(() => wheel(-13, 8.5, 12, spin), true);
    group(() => wheel(15, 8.5, 12, spin), true);
  }

  function over(f) {
    shade([at(-20, -9, 0), at(21, -9, 0), at(21, 11, 0), at(-20, 11, 0)], SHADOW);
    const t = mod(f, 8) / 8;
    const [x, y] = at(-21 - t, 9, 4 + t * 4);
    part(() => disc(x - 1, y, 2.6 - t * 1.8, 2.1 - t * 1.4, rgb("#e6e2f0")), rgb("#8d87a8"));
    twinkle(f, 3, 63, 21, rgb("#ffd44a"), rgb("#a8621c"));
    twinkle(f, 15, 14, 25, rgb("#ffd44a"), rgb("#a8621c"));
  }

  return function(frame = 0) {
    frameDraw(mod(Math.floor(frame), LOOP));
    return canvas;
  };
})();
return veh_yellow_school_bus_iso;
}
]);

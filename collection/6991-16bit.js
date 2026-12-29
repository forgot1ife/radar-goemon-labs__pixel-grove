window.pixelBatch("6991-16bit",[
function(){
const amber_lantern_staff_16bit = (() => {
  // 琥珀の灯火が宿る旅人の長杖　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    const v = typeof c === "number" ? c : col(c);
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        if (typeof r === "function") px(x, y, r(x, y));
        else if (Array.isArray(r)) {
          const u = (x - cx) / a;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = Math.max(0, Math.min(0.999, 0.14 + 0.86 * (-0.48 * u - 0.56 * v + 0.67 * z)));
          px(x, y, r[Math.floor(l * r.length)]);
        } else px(x, y, r);
      }
    }
  }
  function poly(p, r) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof r === "function" ? r(x, y) : r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(x0, x1) - R), maxX = Math.ceil(Math.max(x0, x1) + R);
    const minY = Math.floor(Math.min(y0, y1) - R), maxY = Math.ceil(Math.max(y0, y1) + R);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(ramp)) {
          const l = Math.max(0, Math.min(0.999, 0.5 + (-0.52 * ex - 0.85 * ey) / (w * 1.9 + 0.2)));
          px(x, y, ramp[Math.floor(l * ramp.length)]);
        } else px(x, y, ramp);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = bx0 >= 0 ? y0 : 0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer, core = "#fffde0") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, core);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : core;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  const WOOD = ["#3d2218", "#5b3522", "#7c4a2e", "#9e633c", "#bd8152"];
  const GRIP = ["#59281f", "#7d3c2b", "#a8563a"];
  const BRASS = ["#5c3b14", "#946120", "#cc9130", "#f2c458", "#fff0a8"];
  const LEAF = ["#244a26", "#3d7a36", "#6ab348", "#a4de68"];
  const IRON = ["#2d2536", "#4c4257", "#736880", "#9e93ab"];
  const STAFF = [
    [13, 59, 2.3],
    [17, 49, 2.4],
    [22, 38, 2.6],
    [26, 27, 2.8],
    [30, 17, 2.8],
    [35, 11, 2.7],
    [42, 10, 2.4],
    [47, 14, 2.0],
    [49, 19, 1.5]
  ];

  function drawStaff() {
    // 杖本体（節のある濃い茶色の木杖）
    part(() => {
      for (let i = 0; i < STAFF.length - 1; i++) {
        const a = STAFF[i], b = STAFF[i + 1];
        cap(a[0], a[1], b[0], b[1], a[2], b[2], WOOD);
      }
      // 木の節
      ell(20, 44, 3.0, 2.1, WOOD);
      px(21, 44, "#301912");
      ell(27, 24, 3.1, 2.2, WOOD);
      px(28, 24, "#301912");
      // 曲がり先の小枝の突起
      cap(31, 14, 27, 11, 1.5, 0.9, WOOD);
      // 木目のハイライト
      line(14, 56, 28, 19, "#9e633c");
      line(31, 15, 36, 10, "#bd8152");
      line(37, 9, 43, 9, "#bd8152");
      // 底の真鍮石突き
      cap(12, 60, 14, 56, 2.4, 2.5, BRASS);
      px(13, 57, "#fff0a8");
      // 中央の革巻きグリップ
      for (let i = 0; i < 4; i++) {
        const y = 33 + i * 2.5;
        const x = 24 - i * 1.1;
        cap(x - 2.3, y - 0.8, x + 2.3, y + 0.8, 1.1, 1.1, GRIP);
      }
      // 留め金の真鍮バンド
      cap(27, 20, 32, 22, 1.3, 1.3, BRASS);
      px(29, 20, "#fff0a8");
      // 付け根の小さな苔の葉
      ell(25, 22, 2.5, 1.4, LEAF);
      ell(27, 19, 1.8, 1.1, LEAF);
      // 曲がり先端の真鍮リング
      ell(49, 20, 2.2, 2.2, BRASS);
      px(49, 20, K);
    });
  }

  function drawLantern(px0, py0, ang, pulse) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];
    const rpoly = (pts, c) => poly(pts.map(q => rot(q[0], q[1])), c);

    // 吊り鎖
    part(() => {
      const a = rot(0, 1), b = rot(0, 6);
      line(a[0], a[1], b[0], b[1], "#9e93ab");
      const r1 = rot(0, 3.5);
      ell(r1[0], r1[1], 1.6, 1.9, IRON);
      px(r1[0], r1[1], K);
    });

    // 琥珀ランタン本体
    part(() => {
      // 上の丸環
      const ring = rot(0, 7);
      ell(ring[0], ring[1], 2.1, 1.8, BRASS);
      // 笠（上の台形フード）
      rpoly([[-5, 8], [5, 8], [8, 12], [-8, 12]], (x, y) => {
        const l = x - (px0 + (y - py0) * -sa);
        return l < -2 ? "#f2c458" : l < 2 ? "#cc9130" : l < 5 ? "#946120" : "#5c3b14";
      });
      // 発光する琥珀ガラス部
      const amber = pulse > 0.65
        ? ["#f08c18", "#ffbf2e", "#ffe875", "#fffbe0"]
        : pulse > 0.3
        ? ["#d97014", "#f5a623", "#ffd954", "#fff4c2"]
        : ["#bf5b10", "#e68e1c", "#fcc33d", "#ffe999"];
      rpoly([[-6.5, 12], [6.5, 12], [5.5, 25], [-5.5, 25]], (x, y) => {
        const cx = px0 + (y - py0) * -sa;
        const cy = py0 + 18.5;
        const d = Math.hypot((x - cx) / 6.2, (y - cy) / 6.6);
        if (d < 0.36) return amber[3];
        if (d < 0.62) return amber[2];
        if (d < 0.85) return amber[1];
        return amber[0];
      });
      // ガラス内のひし形琥珀結晶コア
      const core = pulse > 0.5 ? "#fffde8" : "#ffef9e";
      rpoly([[0, 14.5], [2.8, 18.5], [0, 22.5], [-2.8, 18.5]], pulse > 0.5 ? "#ffdf59" : "#f5ba31");
      rpoly([[0, 16], [1.6, 18.5], [0, 21], [-1.6, 18.5]], core);
      // ガラスのハイライト線
      const h0 = rot(-4, 13.5), h1 = rot(-3.5, 22);
      line(h0[0], h0[1], h1[0], h1[1], "#fffde8");
      // 真鍮の縦枠
      for (const lx of [-5.8, -2.5, 2.5, 5.8]) {
        const a = rot(lx, 12), b = rot(lx * 0.88, 25);
        line(a[0], a[1], b[0], b[1], lx < 0 ? "#946120" : "#5c3b14");
      }
      // 笠のハイライト
      const t0 = rot(-4.5, 9), t1 = rot(-1, 9);
      line(t0[0], t0[1], t1[0], t1[1], "#fff0a8");
      // 下の台座
      rpoly([[-7, 25], [7, 25], [5.5, 28], [-5.5, 28]], "#946120");
      rpoly([[-5.5, 25], [1, 25], [0.5, 27], [-5, 27]], "#cc9130");
      // 底の飾り尖り
      rpoly([[-2.4, 28], [2.4, 28], [0, 31]], "#cc9130");
      const b0 = rot(-1, 28);
      px(b0[0], b0[1], "#f2c458");
    });

    // ランタン周囲の小さな光粒（不透明ピクセル）
    const p1 = rot(0, 19);
    if (pulse > 0.55) {
      spark(p1[0] - 9, p1[1] - 2, 1, "#ffd24d");
      spark(p1[0] + 9, p1[1] + 2, 1, "#ffae2b");
    }
  }

  function drawMotes(f, lx, ly) {
    // 温かな光粒がゆらゆら舞いこぼれる（全コマ余白内）
    const seeds = [
      { ph: 0, dx: -10, dy: 3, amp: 2.5, c: "#ffcf48" },
      { ph: 10, dx: 7, dy: 4, amp: 2.0, c: "#ffae36" },
      { ph: 20, dx: -4, dy: 6, amp: 3.0, c: "#ffe87a" },
      { ph: 30, dx: 6, dy: 2, amp: 2.2, c: "#ffd85c" },
      { ph: 38, dx: -13, dy: -2, amp: 1.8, c: "#fff2a8" }
    ];
    for (const s of seeds) {
      const t = ((f - s.ph) % 48 + 48) % 48;
      if (t >= 34) continue;
      const u = t / 34;
      const mx = Math.round(lx + s.dx + Math.sin(u * Math.PI * 2) * s.amp);
      const my = Math.round(ly + s.dy + (u < 0.45 ? u * 18 : 8.1 - (u - 0.45) * 14));
      if (mx < 5 || mx > S - 6 || my < 5 || my > S - 6) continue;
      const size = u < 0.15 ? 0 : u < 0.42 ? 1 : u < 0.72 ? 2 : 0;
      if (size === 2) {
        part(() => spark(mx, my, 2, s.c, "#fffde8"), "#693514");
      } else if (size === 1) {
        part(() => rect(mx, my, 2, 2, u < 0.28 ? "#fff8cc" : s.c), "#693514");
      } else {
        px(mx, my, s.c);
      }
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const ang = Math.sin(ph) * 0.145;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2 + 0.4);
    drawStaff();
    drawLantern(49, 20, ang, pulse);
    const lx = 49 - Math.sin(ang) * 18;
    const ly = 20 + Math.cos(ang) * 18;
    drawMotes(f, lx, ly);
    // 杖の真鍮にきらり
    const tw = (f + 12) % 48;
    if (tw < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][tw];
      spark(29, 20, r, "#ffe066");
    }
    const tw2 = (f + 34) % 48;
    if (tw2 < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw2];
      spark(48, 30, r, "#ffbe3b");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_lantern_staff_16bit;
},
function(){
const origami_lantern_string_16bit = (() => {
  // 和紙の四角提灯が連なる吊り飾り　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#fffbe0");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fffbe0";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // 和紙キューブの1面（内側から温かな橙の灯りが透ける）
  function drawFace(pts, cx, cy, shade, glow) {
    poly(pts, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      const r = d - glow * 1.4;
      if (shade === "top") {
        return r < 2.2 ? "#fff4cc" : r < 4.5 ? "#ffe3a8" : "#f5e3c2";
      }
      if (shade === "left") {
        return r < 2.0 ? "#fff7d1" : r < 4.2 ? "#ffc766" : r < 6.4 ? "#f0a054" : "#e3c5a2";
      }
      return r < 2.0 ? "#ffeaad" : r < 4.0 ? "#f29d49" : r < 6.0 ? "#d97d3f" : "#c7a480";
    });
  }

  function drawCube(ax, ay, len, sz, ang, glow) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (lx, ly) => [ax + lx * ca - ly * sa, ay + lx * sa + ly * ca];
    const hw = sz * 0.88, d = sz * 0.44, h = sz * 1.05;
    const ty = len;

    // 吊り紐と結び目
    part(() => {
      const s0 = P(0, 0), s1 = P(0, ty);
      line(s0[0], s0[1], s1[0], s1[1], "#c42c39");
      const k = P(0, ty - 1);
      ell(k[0], k[1], 1.5, 1.3, "#e84a48");
    });

    // 下の赤い房飾り
    part(() => {
      const t0 = P(0, ty + h + d * 0.8), t1 = P(Math.sin(ang * 2.2) * 1.6, ty + h + d * 0.8 + 5.5);
      line(t0[0], t0[1], t1[0], t1[1], "#e03e3e");
      const t2 = P(-1.2, ty + h + d * 0.8 + 5.2), t3 = P(1.2, ty + h + d * 0.8 + 5.2);
      poly([t0, t3, t2], "#b82534");
      line(t0[0], t0[1], P(0.6, ty + h + d * 0.8 + 5.0)[0], P(0.6, ty + h + d * 0.8 + 5.0)[1], "#ff6e66");
      const bead = P(0, ty + h + d * 0.8 + 1);
      ell(bead[0], bead[1], 1.6, 1.3, "#f2b844");
    });

    // 折り紙の四角提灯キューブ本体
    part(() => {
      const top = P(0, ty);
      const leftT = P(-hw, ty + d);
      const rightT = P(hw, ty + d);
      const midT = P(0, ty + d * 2);
      const leftB = P(-hw, ty + d + h);
      const rightB = P(hw, ty + d + h);
      const midB = P(0, ty + d * 2 + h);

      const topC = P(0, ty + d);
      const leftC = P(-hw * 0.5, ty + d * 1.5 + h * 0.52);
      const rightC = P(hw * 0.5, ty + d * 1.5 + h * 0.52);

      drawFace([top, rightT, midT, leftT], topC[0], topC[1], "top", glow);
      drawFace([leftT, midT, midB, leftB], leftC[0], leftC[1], "left", glow);
      drawFace([midT, rightT, rightB, midB], rightC[0], rightC[1], "right", glow);

      // 折り紙の折り目ライン（和紙らしい対角の折り筋）
      line(leftT[0], leftT[1], midB[0], midB[1], "#c78550");
      line(midT[0], midT[1], leftB[0], leftB[1], "#c78550");
      line(midT[0], midT[1], rightB[0], rightB[1], "#a86438");
      line(rightT[0], rightT[1], midB[0], midB[1], "#a86438");
      // 稜線ハイライト
      line(midT[0], midT[1], midB[0], midB[1], "#fff0bf");
      line(top[0], top[1], leftT[0], leftT[1], "#fff9e0");
      line(leftT[0], leftT[1], midT[0], midT[1], "#fff4cf");
      // 赤い上下の木口テープ縁取り
      const capR = P(0, ty + 1.2);
      ell(capR[0], capR[1], 2.5, 1.3, "#cf3438");
      px(capR[0] - 1, capR[1], "#ff7a70");
      const botR = P(0, ty + d * 2 + h);
      ell(botR[0], botR[1], 2.2, 1.1, "#9c222e");
    }, "#422126");
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 1.4;
    const sag = 10 + Math.cos(ph * 2) * 0.5;

    // 吊り紐の放物線座標
    const cordY = (x) => {
      const u = (x - 34) / 25;
      return 12 + sag * (1 - u * u);
    };

    // 左右の端の結び房飾り
    part(() => {
      for (const [ex, dir] of [[9, -1], [59, 1]]) {
        const ey = cordY(ex);
        line(ex, ey, ex + dir * 1, ey + 5, "#b82534");
        poly([[ex, ey + 4], [ex - 2, ey + 10], [ex + 2, ey + 10]], "#cf3438");
        ell(ex, ey, 2.2, 2.0, "#cf3438");
        px(ex - 1, ey - 1, "#ff7d75");
        ell(ex, ey + 3, 1.5, 1.3, "#f2b844");
      }
    });

    // 赤いメインの吊り紐
    part(() => {
      for (let x = 9; x <= 59; x++) {
        const y = cordY(x) + Math.sin((x - 9) / 50 * Math.PI) * (sway * 0.35);
        px(x, y, x % 4 < 2 ? "#e03e3e" : "#b82534");
        px(x, y + 1, x % 4 < 2 ? "#a31e2c" : "#cf3438");
      }
    });

    // 三つの和紙四角提灯（中央が大きめ）
    const lanterns = [
      { x: 19, len: 8, sz: 7.4, phOff: 0.0, gOff: 0.0 },
      { x: 34, len: 10, sz: 9.0, phOff: 0.9, gOff: 2.1 },
      { x: 49, len: 8, sz: 7.4, phOff: 1.8, gOff: 4.2 }
    ];
    for (const l of lanterns) {
      const ay = cordY(l.x) + Math.sin((l.x - 9) / 50 * Math.PI) * (sway * 0.35) + 1;
      const ang = Math.sin(ph + l.phOff) * 0.13 + sway * 0.02;
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 + l.gOff);
      drawCube(l.x + sway * 0.35, ay, l.len, l.sz, ang, glow);
    }

    // 提灯の灯りがふわりときらめく
    const tw1 = (f + 4) % 48;
    if (tw1 < 10) spark(27, 46, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw1], "#ffbe4f");
    const tw2 = (f + 26) % 48;
    if (tw2 < 10) spark(43, 31, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw2], "#ffd966");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_lantern_string_16bit;
},
function(){
const electric_noodle_boiler_16bit = (() => {
  // 網かご付き電気ラーメン鍋　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function steamPuff(f, seed, x0, y0, rise, drift) {
    const t = ((f + seed * 16) % 48) / 48;
    const y = y0 - t * rise;
    const x = x0 + Math.sin(t * Math.PI * 2 + seed) * drift;
    const r = t < 0.25 ? 2.1 + t * 5 : t < 0.72 ? 3.5 : 3.5 * (1 - (t - 0.72) / 0.28);
    if (r < 0.8) return;
    part(() => {
      ell(x, y, r, r * 0.9, (pxx, pyy) => {
        return pyy < y - 0.5 || pxx < x - 0.5 ? "#ffffff" : "#dde5f5";
      });
      if (r > 2.2) ell(x + r * 0.55, y + r * 0.2, r * 0.55, r * 0.5, "#eef3fc");
    }, "#7c89a8");
  }

  function drawPotBack(f) {
    const cx = 31;
    // 左側の黒い持ち手
    part(() => {
      cap(14, 38, 8, 37, 2.5, 2.5, (x, y) => y < 37 ? "#5c6478" : "#2f3442");
      cap(9, 37, 13, 44, 2.0, 2.0, "#3a4052");
      line(9, 35, 13, 35, "#7c869e");
    });

    // 鍋の中身（黄金のスープと麺・ねぎ）
    part(() => {
      ell(cx, 32, 16, 6.2, "#4c5c70");
      ell(cx, 33, 14.5, 5.1, (x, y) => {
        const d = Math.hypot((x - cx) / 14.5, (y - 33) / 5.1);
        return d < 0.45 ? "#f5be4c" : d < 0.78 ? "#d98223" : "#9c4e14";
      });
      const ripple = Math.sin(f * Math.PI * 2 / 24);
      // ゆれる麺のカーブ
      for (let i = -9; i <= 4; i += 4) {
        const yy = 32 + Math.sin((i + f * 0.4) * 0.6) * 1.1;
        line(cx + i, yy, cx + i + 3, yy + 1 + ripple * 0.4, "#ffe694");
      }
      // 浮いた青ねぎ
      rect(22, 32 + (ripple > 0 ? 0 : 1), 2, 2, "#4a9e3a");
      rect(27, 34, 2, 1, "#72c94f");
      rect(25, 31, 2, 1, "#5bb842");
    });
  }

  function drawStrainer(bob, tilt) {
    const bx = 37, by = 29 + bob;
    // 湯切り網かご（パンチング穴のあるステンレスざる）
    part(() => {
      // かごの奥の持ち手棒
      cap(bx + 7, by - 2, bx + 20, by - 11 + tilt, 1.5, 1.6, (x, y) => {
        return y < by - 6 ? "#cfdbe8" : "#6c7e94";
      });
      // 赤い耐熱グリップ
      cap(bx + 15, by - 8, bx + 22, by - 13 + tilt, 2.3, 2.1, (x, y) => {
        return y < by - 10 ? "#f26352" : "#b8282f";
      });
      // グリップ先端の穴
      px(bx + 21, by - 12 + tilt, K);
      // 網かご本体（丸底シリンダー）
      ell(bx, by, 7.6, 3.0, "#dce8f5");
      ell(bx, by + 0.6, 6.2, 2.0, "#6d7d91");
      poly([
        [bx - 7.5, by], [bx + 7.5, by],
        [bx + 6.4, by + 6.8], [bx + 3, by + 8.5],
        [bx - 3, by + 8.5], [bx - 6.4, by + 6.8]
      ], (x, y) => {
        const u = (x - bx) / 7.5;
        // パンチングの穴模様
        if ((Math.round(x - bx) & 1) === 0 && (Math.round(y - by) & 1) === 0 && y > by + 1 && y < by + 7) {
          return "#4a586b";
        }
        return u < -0.35 ? "#edf4fc" : u < 0.15 ? "#b5c6d9" : u < 0.55 ? "#8799ad" : "#5e6e82";
      });
      // かごの中に見えるゆで麺
      ell(bx, by + 0.3, 4.8, 1.6, "#ffda6b");
      px(bx - 2, by, "#fff4c2");
      px(bx + 1, by + 1, "#d99829");
      px(bx + 3, by, "#ffe88a");
    });
  }

  function drawPotFront(f) {
    const cx = 31;
    // 鍋の前面ステンレス胴体
    part(() => {
      // 鍋本体
      poly([
        [cx - 17, 32], [cx - 16, 47], [cx - 12, 50],
        [cx + 12, 50], [cx + 16, 47], [cx + 17, 32]
      ], (x, y) => {
        const u = (x - cx) / 17;
        // 左寄りに太い光沢帯
        if (u > -0.62 && u < -0.44) return "#ffffff";
        if (u > -0.44 && u < -0.26) return "#d8e6f5";
        if (u < -0.62) return "#8ea0b5";
        if (u < 0.15) return "#a9bbd0";
        if (u < 0.55) return "#7c8fa6";
        return "#56677c";
      });
      // 上縁の手前リップ（スープを見せるため中央を低くアーチ）
      for (let x = cx - 17; x <= cx + 17; x++) {
        const u = (x - cx) / 17;
        const y = 32 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.6;
        px(x, y, u < -0.2 ? "#edf5fc" : u < 0.4 ? "#b5c7db" : "#788a9e");
        px(x, y + 1, u < -0.1 ? "#ffffff" : "#8fa2b8");
        px(x, y + 2, "#4a5a6e");
      }
      // 下の電気ヒーター台座（丸いゴム足＋チャコール筐体）
      rect(cx - 13, 57, 5, 3, "#2a2d3a");
      rect(cx + 8, 57, 5, 3, "#2a2d3a");
      poly([
        [cx - 17, 48], [cx + 17, 48],
        [cx + 16, 57], [cx + 12, 58],
        [cx - 12, 58], [cx - 16, 57]
      ], (x, y) => {
        const u = (x - cx) / 17;
        if (y === 48 || y === 49) return u < 0 ? "#8e9eb5" : "#5e6e85";
        if (u < -0.4) return "#53627a";
        if (u < 0.25) return "#3d495e";
        return "#2b3445";
      });
      // 操作ダイヤルとパイロットランプ
      ell(cx + 3, 53, 3.2, 3.0, (x, y) => y < 52 ? "#d5e0ed" : "#7b8a9e");
      px(cx + 3, 51, "#e84a42");
      const glow = Math.sin(f * Math.PI * 2 / 24) > 0;
      ell(cx - 6, 53, 2.0, 2.0, glow ? "#ff5c4d" : "#c72d2d");
      if (glow) px(cx - 7, 52, "#ffd1cc");
      // 電源スイッチ横スリット
      rect(cx - 13, 52, 3, 1, "#222936");
      rect(cx - 13, 54, 3, 1, "#222936");
      // 胴体ハイライトライン
      line(cx - 9, 39, cx - 9, 47, "#ffffff");
      line(cx - 14, 48, cx + 14, 48, "#d5e3f2");
    });
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const tilt = Math.round(Math.cos(ph * 2) * 1.1);

    // 勢いよく立ち昇る湯気（鍋の後ろと手前）
    steamPuff(f, 0, 22, 27, 19, 3.2);
    steamPuff(f, 1, 31, 25, 20, -2.8);
    steamPuff(f, 2, 27, 26, 17, 2.0);
    steamPuff(f, 0.5, 38, 22, 16, 2.2);

    drawPotBack(f);
    drawStrainer(bob, tilt);
    drawPotFront(f);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_noodle_boiler_16bit;
},
function(){
const pleated_culotte_shorts_16bit = (() => {
  // 広がりの綺麗なキュロットスカート　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function breeze(x, y, len, ph, phaseOff, dir = 1) {
    const t = ((ph / (Math.PI * 2) + phaseOff) % 1 + 1) % 1;
    if (t > 0.72) return;
    const u = t / 0.72;
    const ox = x + dir * u * 3;
    const oy = y - Math.sin(u * Math.PI) * 1.6;
    part(() => {
      for (let i = 0; i < len; i++) {
        const xx = ox + dir * i;
        const yy = oy + Math.sin(i * 0.7) * 0.9;
        px(xx, yy, i === 0 || i === len - 1 ? "#b8dcf2" : "#f2fbff");
      }
    }, "#5e83a6");
  }

  function drawCulottes(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.4;
    const cx = 34;

    // 背面内側の暗い影
    part(() => {
      poly([[21, 13], [47, 13], [46, 17], [22, 17]], "#5e380d");
    });

    // キュロット本体の左右の裾（ひだが風に揺らめく）
    const drawLeg = (side) => {
      const nPleats = 3;
      const topInner = side < 0 ? 33.2 : 34.8;
      const topOuter = side < 0 ? 21 : 47;
      const yTop = 19;
      const yBot = 54;
      const botInner = (side < 0 ? 31.2 : 36.8) + sway * 0.55;
      const botOuter = (side < 0 ? 12 : 56) + sway;

      // 奥の裾裏影
      part(() => {
        const i0 = [topInner, yTop + 17];
        const i1 = [botInner + side * 2, yBot + 1.5];
        const i2 = [botOuter - side * 2, yBot + 2];
        const i3 = [topOuter, yTop + 17];
        poly([i0, i1, i2, i3], "#6e4210");
      });

      part(() => {
        for (let p = 0; p < nPleats; p++) {
          const u0 = p / nPleats;
          const u1 = (p + 1) / nPleats;
          const wave0 = Math.sin(ph + p * 0.8 + (side > 0 ? 0.5 : 0)) * 1.3;
          const wave1 = Math.sin(ph + (p + 1) * 0.8 + (side > 0 ? 0.5 : 0)) * 1.3;
          const tx0 = topOuter + (topInner - topOuter) * u0;
          const tx1 = topOuter + (topInner - topOuter) * u1;
          const bx0p = botOuter + (botInner - botOuter) * u0 + wave0;
          const bx1p = botOuter + (botInner - botOuter) * u1 + wave1;
          const yb0 = yBot + (p === 1 ? 1.8 : 0.4) + Math.cos(ph + p) * 0.8;
          const yb1 = yBot + (p === 0 ? 1.6 : 0.2) + Math.cos(ph + p + 1) * 0.8;

          const isLit = (side < 0 && p <= 1) || (side > 0 && p >= 1);
          poly([[tx0, yTop], [tx1, yTop], [bx1p, yb1], [bx0p, yb0]], (x, y) => {
            const v = (y - yTop) / (yBot - yTop);
            const lx0 = tx0 + (bx0p - tx0) * v;
            const lx1 = tx1 + (bx1p - tx1) * v;
            const w = Math.abs(lx1 - lx0) || 1;
            const s = (x - Math.min(lx0, lx1)) / w;
            // 裾ステッチ
            if (y >= Math.max(yb0, yb1) - 3 && y <= Math.max(yb0, yb1) - 2 && (x & 1) === 0) {
              return "#7d4f12";
            }
            if (s < 0.16) return "#8c5714";
            if (s < 0.34) return isLit ? "#c98b24" : "#b0761c";
            if (s < 0.68) return isLit ? "#f5c447" : "#deaa33";
            if (s < 0.85) return isLit ? "#ffe07a" : "#f0bf48";
            return "#bd8220";
          });
          // ひだの谷線
          line(tx1, yTop + 1, bx1p, yb1, "#704210");
          // ひだの明るい山筋
          line((tx0 + tx1) * 0.5, yTop + 3, (bx0p + bx1p) * 0.5, (yb0 + yb1) * 0.5 - 2, "#ffe68a");
        }
      });
    };

    // 左右両脚を描画（中央の股上がはっきり開く）
    drawLeg(-1);
    drawLeg(1);

    // 股上の合わせ影（キュロットらしさの強調）
    part(() => {
      poly([[33, 21], [35, 21], [35 + sway * 0.35, 36], [33 + sway * 0.35, 36]], "#8f5916");
      line(34, 21, 34 + sway * 0.25, 34, "#5c360c");
    }, null);

    // ウエストバンド
    part(() => {
      poly([[21, 13], [47, 13], [48, 21], [20, 21]], (x, y) => {
        const u = (x - cx) / 14;
        if (y === 14) return u < 0.2 ? "#ffe380" : "#e3ae34";
        if (y === 20) return "#996116";
        if (u < -0.2) return "#f5c447";
        if (u < 0.45) return "#e0aa31";
        return "#ba8020";
      });
      // ベルトループ4本
      for (const lx of [24, 30, 38, 44]) {
        rect(lx, 13, 2, 8, lx < 35 ? "#ffdf78" : "#c78b24");
        px(lx + 1, 19, "#7d4f12");
      }
      // 中央のべっ甲ボタン
      ell(34, 17, 2.2, 2.2, "#593012");
      px(33, 16, "#9e5c2c");
      px(34, 17, "#2e1608");
      // ステッチ点線
      for (let x = 22; x <= 46; x += 3) px(x, 15, "#a3691a");
    });

    // 裾の外側にそよぐ風の線（生地の上にかぶらない・余白内）
    breeze(51, 27, 4, ph, 0.0, 1);
    breeze(16, 30, 3, ph, 0.52, -1);
  }

  return function(frame = 0) {
    main.fill(0);
    drawCulottes(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_culotte_shorts_16bit;
},
function(){
const dungeon_floor_depth_ui_16bit = (() => {
  // 階層を示す地下階段メダルUI（文字なし）　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer, core = "#fffbe0") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, core);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : core;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawFrame() {
    // 地下階層を表す石枠の四角いバッジ（面取り八角シルエット）
    part(() => {
      poly([
        [15, 10], [53, 10], [58, 15], [58, 51],
        [53, 56], [15, 56], [10, 51], [10, 15]
      ], (x, y) => {
        // 石面の斜めベベル明暗
        const top = y < 14, bot = y > 52, left = x < 14, right = x > 54;
        if (top && left) return "#dce2f0";
        if (top) return "#b2b9cf";
        if (left) return "#9ca4bd";
        if (bot) return "#3d3f54";
        if (right) return "#4b4e66";
        return "#6b708a";
      });
      // 石のひび割れと苔のアクセント
      line(18, 10, 20, 13, "#43465c");
      line(50, 52, 52, 55, "#2b2c3d");
      rect(11, 47, 2, 3, "#4e8a4a");
      px(12, 46, "#78ba63");
      rect(52, 11, 3, 2, "#d8dfed");
      // 四隅の金属リベット
      for (const [rx, ry] of [[15, 15], [53, 15], [15, 51], [53, 51]]) {
        ell(rx, ry, 2.0, 2.0, "#3a3d52");
        px(rx - 1, ry - 1, "#d8dff0");
        px(rx, ry, "#7a819c");
      }
      // 下中央の小さな下向き石キーストーン（純粋な記号、文字なし）
      poly([[29, 55], [39, 55], [34, 60]], (x, y) => {
        return x < 34 ? "#8a92ad" : "#494d66";
      });
      line(31, 56, 34, 59, "#d2d8e8");
    });

    // 内側のくぼみ枠と深い闇の竪穴
    part(() => {
      rect(17, 17, 34, 32, (x, y) => {
        if (y === 17 || x === 17) return "#2f2c42";
        if (y === 48 || x === 50) return "#969cb5";
        return "#161224";
      });
      // 円形螺旋階段の暗闇
      ell(34, 33, 14.5, 13.5, (x, y) => {
        const d = Math.hypot((x - 34) / 14.5, (y - 33) / 13.5);
        if (d > 0.9) return "#535870";
        if (d > 0.72) return "#2e2845";
        return "#181326";
      });
    }, "#1e1a2e");
  }

  function drawSpiralStairs(pulse) {
    // らせん階段の各段（奥から手前・上から下へ続く）
    const steps = [
      // 上の左側から時計回りに下りて中央の闇へ
      { pts: [[21, 27], [30, 21], [34, 24], [26, 30]], top: "#b5b8cc", side: "#6a6e87" },
      { pts: [[20, 31], [27, 29], [31, 32], [22, 36]], top: "#9da2ba", side: "#5c6078" },
      { pts: [[22, 37], [31, 33], [33, 36], [26, 42]], top: "#8b8fa8", side: "#4c4f69" },
      { pts: [[27, 43], [33, 36], [37, 37], [34, 45]], top: "#737691", side: "#3e4059" },
      { pts: [[35, 45], [37, 37], [43, 36], [42, 43]], top: "#5e617a", side: "#32344a" },
      { pts: [[42, 42], [43, 35], [47, 31], [46, 37]], top: "#4a4d66", side: "#28293d" },
      { pts: [[36, 22], [45, 25], [47, 30], [41, 30]], top: "#6f748f", side: "#3f4259" }
    ];

    part(() => {
      for (const st of steps) {
        // 段の側面（段差の厚み）
        poly(st.pts.map(p => [p[0], p[1] + 2]), st.side);
        // 段の上面
        poly(st.pts, st.top);
        line(st.pts[0][0], st.pts[0][1], st.pts[1][0], st.pts[1][1], "#d5d9eb");
      }
      // 中央の石の芯柱
      ell(34, 32, 4.0, 3.8, (x, y) => {
        return x < 33 ? "#7b809c" : y < 32 ? "#595d78" : "#2f3147";
      });
      // 手前をかすめる微かな松明の暖色照り返し
      if (pulse > 0.5) {
        px(24, 26, "#f5be78");
        px(25, 25, "#ffdca8");
      }
    }, "#1e1a2e");
  }

  function drawBeacon(f) {
    // 光点が上の段から一段下へぴょこんと降りてきらめく
    // 位置A: (26, 30)  →  位置B: (32, 38)
    const A = [26, 28], B = [32, 38];
    let bx = A[0], by = A[1], sx = 3.0, sy = 3.0, flash = 0;

    if (f < 8) {
      // 待機（軽く呼吸）
      by += Math.sin(f / 8 * Math.PI) * -0.5;
    } else if (f < 12) {
      // ため（少し沈み込む）
      sx = 3.4; sy = 2.4; by += 1;
    } else if (f < 22) {
      // 一段下へ放物線ジャンプ！
      const u = (f - 12) / 10;
      bx = A[0] + (B[0] - A[0]) * u;
      by = A[1] + (B[1] - A[1]) * u - Math.sin(u * Math.PI) * 9.5;
      sx = 2.6; sy = 3.3;
    } else if (f < 26) {
      // 着地の弾み
      const u = (f - 22) / 4;
      bx = B[0]; by = B[1] + (1 - u) * 1.0;
      sx = 3.6 - u * 0.6; sy = 2.3 + u * 0.7;
      flash = 1;
    } else if (f < 38) {
      // 下の段できらめく
      bx = B[0]; by = B[1];
      flash = 0.8;
    } else if (f < 43) {
      // きらりと跳ねて上の段へ戻る演出
      const u = (f - 38) / 5;
      bx = B[0] + (A[0] - B[0]) * u;
      by = B[1] + (A[1] - B[1]) * u - Math.sin(u * Math.PI) * 5;
      sx = 2.0; sy = 2.0;
    } else {
      bx = A[0]; by = A[1];
      sx = 2.5 + (f - 43) * 0.1; sy = sx;
    }

    // 着地リング波紋
    if (f >= 22 && f < 34) {
      const r = 3.5 + (f - 22) * 0.48;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        px(B[0] + Math.cos(a) * r, B[1] + Math.sin(a) * r * 0.65, i % 2 ? "#ff6e82" : "#ffc4cb");
      }
    }

    // 赤い現在地光点本体
    part(() => {
      ell(bx, by, sx, sy, (x, y) => {
        const d = Math.hypot((x - bx) / sx, (y - by) / sy);
        if (d < 0.38) return "#ffffff";
        if (d < 0.7) return "#ff94a4";
        return "#eb2a4a";
      });
    }, "#520d1d");

    // 着地後のきらめき星
    if (flash > 0) {
      const t1 = (f - 22 + 48) % 48;
      const r1 = t1 < 6 ? [1, 2, 3, 2, 1, 0][t1] : 0;
      if (r1 > 0) spark(B[0] + 5, B[1] - 5, r1, "#ff6e82");
      const t2 = (f - 26 + 48) % 48;
      const r2 = t2 < 8 ? [0, 1, 2, 2, 1, 1, 0, 0][t2] : 0;
      if (r2 > 0) spark(B[0] - 5, B[1] - 4, r2, "#ffd95e");
    }
  }

  function scene(f) {
    const pulse = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 24);
    drawFrame();
    drawSpiralStairs(pulse);
    drawBeacon(f);
    // 枠の右上にさりげない光沢
    const tw = (f + 14) % 48;
    if (tw < 8) spark(51, 13, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#b8c7ff");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_floor_depth_ui_16bit;
},
function(){
const film_developing_tank_16bit = (() => {
  // 写真を現像する黒い現像タンク　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawTankBody(shimmer) {
    const cx = 34;
    part(() => {
      // 下部タンク円筒（マットブラック樹脂）
      poly([
        [18, 30], [50, 30], [50, 56], [47, 59], [21, 59], [18, 56]
      ], (x, y) => {
        const u = (x - cx) / 16;
        // 滑り止めの横溝リブ
        if (y >= 46 && y <= 53 && (y % 2 === 0)) {
          return u < -0.2 ? "#312f42" : "#1f1d2b";
        }
        if (u > -0.62 && u < -0.45) return "#7c7b9c";
        if (u > -0.45 && u < -0.3) return "#5b5978";
        if (u < -0.62) return "#36344a";
        if (u < 0.25) return "#3f3d54";
        if (u < 0.65) return "#2f2d40";
        return "#211f2e";
      });
      // 上の白い細い光沢反射
      const sx = 24 + Math.round(shimmer * 1.5);
      line(sx, 33, sx, 43, "#9ea1bd");
      // 底縁のリングハイライト
      line(19, 55, 49, 55, "#595775");
      line(21, 58, 47, 58, "#181624");
      // 側面ラベル風のフィルムコマ意匠（文字なし）
      rect(27, 36, 14, 7, "#272536");
      rect(28, 37, 12, 5, "#424059");
      for (let i = 0; i < 4; i++) {
        px(29 + i * 3, 37, "#cdd3e8");
        px(29 + i * 3, 41, "#cdd3e8");
      }
      rect(29, 39, 3, 1, "#d95b52");
      rect(34, 39, 4, 1, "#e8b44c");
    });

    // 上部スクリュー蓋・漏斗カラー
    part(() => {
      poly([
        [15, 25], [53, 25], [52, 32], [16, 32]
      ], (x, y) => {
        // 蓋側面の縦ギザギザグリップ
        if (Math.round(x) % 4 === 0) return "#222030";
        const u = (x - cx) / 19;
        if (u < -0.45) return "#706e8f";
        if (u < 0.1) return "#4a4863";
        if (u < 0.6) return "#36344a";
        return "#262436";
      });
      // 蓋の上楕円リム
      ell(cx, 25, 19, 6.2, (x, y) => {
        const u = (x - cx) / 19;
        return y < 23 ? (u < 0.2 ? "#8583a3" : "#5e5c7a") : "#3e3c54";
      });
      // 漏斗のくぼみ内側
      ell(cx, 25.5, 14, 4.4, (x, y) => {
        const d = Math.hypot((x - cx) / 14, (y - 25.5) / 4.4);
        if (d < 0.45) return "#100f1a";
        if (d < 0.78) return "#1f1d2e";
        return "#323045";
      });
      // 漏斗縁のツヤ
      for (let x = 18; x <= 34; x++) {
        const u = (x - cx) / 18;
        const yy = 25 - Math.sqrt(Math.max(0, 1 - u * u)) * 5.6;
        px(x, yy, "#b0b2cf");
      }
      // 蓋下の細い赤いパッキンライン
      line(18, 32, 50, 32, "#9c2630");
    });
  }

  function drawAgitatorRod(ang, speed) {
    const cx = 34;
    // 攪拌用の赤いT字回転棒（左右にくるくる交互に回る）
    part(() => {
      // 軸棒
      rect(cx - 2, 14, 4, 13, (x) => {
        return x === cx - 2 ? "#f26157" : x === cx - 1 ? "#d43339" : "#961b26";
      });
      // 軸の下の回転つば（漏斗の口の上）
      ell(cx, 24.5, 4.8, 1.8, (x, y) => y < 24.5 ? "#f0584e" : "#9e1c28");

      // 上の横長T字ハンドルバー（どの角度でもT字に読める幅を確保）
      const s = Math.cos(ang);
      const d = Math.sin(ang);
      const span = 6.5 + Math.abs(s) * 6.0;
      const hx = cx + (s >= 0 ? span : -span);
      const hy = 13 + d * 2.0;
      const hx2 = cx - (s >= 0 ? span : -span);
      const hy2 = 13 - d * 2.0;

      // 奥側のつまみ端
      ell(hx2, hy2, 2.3, 2.2, "#9e1c28");
      // T字バー本体
      cap(hx, hy, hx2, hy2, 2.4, 2.4, (x, y) => {
        return y < 12.6 ? "#ff8278" : y < 14 ? "#de373c" : "#a81f2a";
      });
      // 中央の円盤ジョイント
      ell(cx, 13, 3.6, 2.4, (x, y) => y < 12.5 ? "#ff998f" : "#cf2b34");
      // 手前側のつまみ端
      ell(hx, hy, 2.7, 2.5, (x, y) => y < hy ? "#ff766b" : "#c72630");
      px(hx - 1, hy - 1, "#ffe0db");
      // 中央頂点ハイライト
      px(cx - 1, 11.5, "#ffe5e0");
      // 側面の回転指標フィン（くるくる向きがはっきり分かる）
      const finX = cx + Math.sin(ang) * 2.6;
      rect(finX - 0.5, 18, 2, 4, "#ff998f");
    });

    // くるくる回転のモーションアーク（勢いよく回る瞬間のみ表示）
    if (Math.abs(speed) > 0.32) {
      const dir = speed > 0 ? 1 : -1;
      part(() => {
        const y = 13;
        for (let i = 0; i < 6; i++) {
          const a = -0.6 + i * 0.25;
          px(cx + Math.cos(a) * 15 * dir, y + Math.sin(a) * 4.2, i < 3 ? "#fff4e6" : "#ff9b8f");
        }
        px(cx + 15 * dir + dir, y - 2, "#ffffff");
        for (let i = 0; i < 4; i++) {
          const a = 0.15 + i * 0.28;
          px(cx - Math.cos(a) * 15 * dir, y - Math.sin(a) * 4.0, "#ffd0c7");
        }
      }, "#73202a");
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 左右へ交互にくるくる回る攪拌リズム（見栄えのよい角度を保つ）
    const ang = Math.sin(ph) * 1.15;
    const speed = Math.cos(ph);
    const shimmer = Math.sin(ph);

    drawTankBody(shimmer);
    drawAgitatorRod(ang, speed);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return film_developing_tank_16bit;
},
function(){
const french_braid_crown_16bit = (() => {
  // 編み込み冠ヘアスタイル　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#fffbe0");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fffbe0";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawBraidSegment(cx, cy, ang, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    // 編み目ひと山（ぷっくりとした菱形カード）
    part(() => {
      const pts = [P(-4.6, -1.2), P(0, -4.4), P(4.6, -1.2), P(3.2, 3.6), P(-3.2, 3.6)];
      poly(pts, (x, y) => {
        const dx = (x - cx) * ca + (y - cy) * sa;
        const dy = -(x - cx) * sa + (y - cy) * ca;
        if (sheen > 0.6 && dy < -0.5) return "#fff2bd";
        if (sheen > 0.3 && dy < 0.2) return "#ffdd7d";
        if (dy < -1.8) return "#f0b956";
        if (dy < 0.5) return dx < 0 ? "#d9923d" : "#c77d30";
        if (dy < 2.2) return "#995724";
        return "#6b3818";
      });
      // 髪の筋ハイライト線
      const h0 = P(-2.2, -1.8), h1 = P(1.8, -1.4);
      line(h0[0], h0[1], h1[0], h1[1], sheen > 0.45 ? "#fff9db" : "#f7cc6f");
    }, "#422112");
  }

  function drawHead(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 1.4;
    const cx = 34;

    // 後ろの金茶色ヘアボリューム
    part(() => {
      ell(cx, 33, 20, 19, (x, y) => {
        const u = (x - cx) / 20, v = (y - 33) / 19;
        if (v < -0.35) return u < 0 ? "#c78338" : "#ab6927";
        if (v < 0.3) return u < 0 ? "#9e5c24" : "#80451b";
        return "#5e3114";
      });
    });

    // 揺れる後れ毛（左と右・首後ろ）
    part(() => {
      // 左のこめかみ後れ毛
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const x = 16 + Math.sin(t * 2.8) * 1.8 + sway * t * 0.9;
        const y = 37 + i * 1.3;
        px(x, y, t < 0.5 ? "#c78338" : "#995a24");
        px(x + 1, y, t < 0.6 ? "#e09f48" : "#ad6b2c");
      }
      // 右の頬よこ後れ毛
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        const x = 51 - Math.sin(t * 2.6) * 2.1 + sway * t * 1.1;
        const y = 37 + i * 1.3;
        px(x, y, t < 0.5 ? "#ad6b2c" : "#854a1f");
        px(x + 1, y, "#6e3a18");
      }
      // 左下のカール毛束
      ell(20 + sway * 0.6, 48, 4.2, 5.2, (x, y) => y < 47 ? "#b8742f" : "#78421b");
      ell(48 + sway * 0.6, 48, 4.2, 5.2, (x, y) => y < 47 ? "#9e5c24" : "#663616");
    });

    // やわらかな中立シルエットの首と顔（髪型が主役）
    part(() => {
      // 首元とやさしい肩ライン
      poly([[29, 49], [39, 49], [41, 56], [46, 59], [22, 59], [27, 56]], (x, y) => {
        if (y < 52) return "#dba48a";
        if (y < 56) return x < 35 ? "#f5d0b8" : "#e3b39a";
        return x < 34 ? "#ffe0cc" : "#dba890";
      });
      // 顔輪郭
      ell(cx, 37, 15, 16, (x, y) => {
        const u = (x - cx) / 15, v = (y - 37) / 16;
        if (v < -0.55) return "#dba186";
        if (u * 0.4 + v * 0.6 < 0.1) return "#ffe4d1";
        if (u * 0.4 + v * 0.6 < 0.5) return "#f7d0b8";
        return "#e3b098";
      });
      // 左耳・右耳
      ell(18.5, 39, 2.5, 3.8, "#f0c2a8");
      ell(49.5, 39, 2.5, 3.8, "#e0ac92");
      // やさしい頬のほんのりピンク
      ell(25, 42, 3.2, 1.8, "#f7a8b0");
      ell(43, 42, 3.2, 1.8, "#f099a4");
      // 穏やかな伏し目（主張しすぎず可愛い）
      line(24, 39, 28, 40, "#694132");
      line(28, 40, 30, 39, "#694132");
      line(38, 39, 40, 40, "#694132");
      line(40, 40, 44, 39, "#694132");
      // ほのかな微笑み
      line(32, 46, 36, 46, "#b86b66");
    });

    // 前髪のソフトな流れ（冠の下にすっきり収まる）
    part(() => {
      ell(cx, 25, 16.5, 8.2, (x, y) => {
        if (y < 21) return "#e8a84a";
        if (x < 33) return "#cf8734";
        return "#ad6a28";
      });
      // 中央からの分け目と流れた前髪房
      poly([[19, 26], [33, 21], [31, 31], [23, 33], [17, 36]], (x, y) => {
        return y < 27 ? "#f0b454" : x < 24 ? "#bf7a2e" : "#d9923d";
      });
      poly([[49, 26], [35, 21], [37, 31], [45, 33], [51, 36]], (x, y) => {
        return y < 27 ? "#d9923d" : "#9c5c22";
      });
      // 額の細かな髪の筋
      line(24, 24, 21, 33, "#965622");
      line(44, 24, 47, 33, "#80451b");
      // 額の上のわずかな後れ毛
      px(33 + Math.round(sway * 0.4), 31, "#bf7a2e");
      px(34 + Math.round(sway * 0.4), 32, "#e09d44");
    }, "#422112");

    // 頭頂をぐるりと囲む主役の三つ編み冠（9つの山）
    const nSegs = 9;
    const sweep = (f / 48) * (nSegs + 2) - 1;
    let sparkPos = null;
    for (let i = 0; i < nSegs; i++) {
      const u = i / (nSegs - 1);
      const a = Math.PI * (0.94 - u * 0.88);
      const bx = cx - Math.cos(a) * 19.5;
      const by = 32 - Math.sin(a) * 18.0;
      const tang = Math.atan2(Math.cos(a) * -18.0, Math.sin(a) * 19.5) + Math.PI * 0.12;
      const dist = Math.abs(i - sweep);
      const sheen = Math.max(0, 1 - dist * 0.72);
      drawBraidSegment(bx, by, tang * 0.35, sheen);
      if (dist < 0.48) sparkPos = [bx, by - 3];
    }

    // 冠の上を順番に移動する艶やかなきらめき星
    if (sparkPos) {
      const r = Math.abs(Math.sin(f * Math.PI / 6)) > 0.4 ? 2 : 1;
      spark(sparkPos[0], sparkPos[1], r, "#ffd866");
    }
    const tw2 = (f + 24) % 48;
    if (tw2 < 8) {
      spark(22, 18, [0, 1, 2, 2, 1, 0, 0, 0][tw2], "#ffe48a");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawHead(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return french_braid_crown_16bit;
},
function(){
const domra_round_string_16bit = (() => {
  // 丸胴の三弦楽器ロシアのドムラ　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#fffbe0");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fffbe0";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawDomra(f) {
    // 左下の丸胴中心 (24, 44) から右上ヘッド (53, 15) への45度軸
    const ax = 0.7071, ay = -0.7071;
    const nx = -ay, ny = ax; // 左上向きの垂直ベクトル
    const G = (s, t) => [24 + ax * s + nx * t, 44 + ay * s + ny * t];

    // 撥弦と振動波のフェーズ
    const pluck = f % 24;
    const vib = pluck < 20
      ? Math.sin(pluck * 2.05) * (1 - pluck / 20) * 2.4
      : 0;

    // 糸巻き（3本、三弦楽器の特徴）
    part(() => {
      for (const [s, t] of [[38, 5.2], [43, 4.6], [39.5, -5.2]]) {
        const p0 = G(s, t * 0.45), p1 = G(s, t);
        line(p0[0], p0[1], p1[0], p1[1], "#c79e61");
        ell(p1[0], p1[1], 1.7, 1.7, "#ffe9b0");
      }
    });

    // 細長い棹（ネック）と丸いヘッドストック
    part(() => {
      poly([G(11, -2.1), G(36, -1.8), G(36, 1.8), G(11, 2.1)], (x, y) => {
        const d = (x - 24) * nx + (y - 44) * ny;
        return d < -0.2 ? "#69311e" : "#401b12";
      });
      // ヘッドストック（まるい飴色の葉型）
      const hc = G(41, 0);
      ell(hc[0], hc[1], 5.4, 5.4, (x, y) => {
        const u = (x - hc[0]) / 5.4, v = (y - hc[1]) / 5.4;
        return u + v < -0.2 ? "#a85224" : u + v < 0.4 ? "#733219" : "#421a10";
      });
      // ナット（白っぽい骨材）
      const n0 = G(35.5, -2.1), n1 = G(35.5, 2.1);
      line(n0[0], n0[1], n1[0], n1[1], "#fff0cc");
      // フレット
      for (let s = 15; s <= 33; s += 3.5) {
        const f0 = G(s, -1.7), f1 = G(s, 1.7);
        line(f0[0], f0[1], f1[0], f1[1], "#d9be82");
      }
    });

    // まんまるの飴色木胴ボディ
    part(() => {
      // 胴裏の厚み影（球形ボウル）
      ell(25, 45.5, 15.2, 14.8, "#522112");
      // 表板（スプルースの飴色グラデーション）
      ell(23.5, 43.8, 14.6, 14.2, (x, y) => {
        const u = (x - 23.5) / 14.6, v = (y - 43.8) / 14.2;
        const d = Math.hypot(u, v);
        // 縁のバインディング飾り
        if (d > 0.89) return "#6b2d15";
        if (d > 0.83) return "#f2d291";
        // 木目の縦斜め光沢
        const l = -0.45 * u - 0.55 * v + (Math.sin((x * nx + y * ny) * 0.9) * 0.08);
        if (l > 0.42) return "#ffdf8c";
        if (l > 0.16) return "#f5b74e";
        if (l > -0.14) return "#d9872b";
        if (l > -0.42) return "#ad5c1c";
        return "#7a3614";
      });
      // 下の金属テールピース（弦留め）
      const tp = G(-14, 0);
      ell(tp[0], tp[1], 2.5, 2.2, "#ffd97d");
      // べっ甲柄ピックガード（右下の守り板）
      poly([G(-4, -3), G(6, -3.5), G(8, -9), G(1, -10.5), G(-5, -7)], (x, y) => {
        return ((Math.round(x + y) % 4) === 0) ? "#6e2c1a" : "#3d1814";
      });
      // サウンドホール（ロゼット飾り付き）
      const sc = G(2.5, 0);
      ell(sc[0], sc[1], 5.6, 5.6, "#f5d796");
      ell(sc[0], sc[1], 4.8, 4.8, "#6e3216");
      ell(sc[0], sc[1], 3.8, 3.8, "#1c0e14");
      // 木製のブリッジ（駒）
      const b0 = G(-6.5, -4.5), b1 = G(-6.5, 4.5);
      cap(b0[0], b0[1], b1[0], b1[1], 1.1, 1.1, "#4f2110");
      line(b0[0], b0[1], b1[0], b1[1], "#ffe6a8");
      // 胴の上縁ツヤハイライト
      line(15, 36, 22, 32, "#fff5cc");
    });

    // 三本の弦（中央弦がぴんと弾かれて振動）
    part(() => {
      for (const idx of [-1, 0, 1]) {
        const t = idx * 1.4;
        const p0 = G(-12.5, t * 0.7);
        const p1 = G(36, t);
        if (idx === 0 && Math.abs(vib) > 0.25) {
          // 弾かれた中央弦のしなり振動
          const mid = G(6, vib);
          line(p0[0], p0[1], mid[0], mid[1], "#fffde8");
          line(mid[0], mid[1], p1[0], p1[1], "#fffde8");
          // 残像ライン
          const ghost = G(6, -vib * 0.65);
          line(G(-4, 0)[0], G(-4, 0)[1], ghost[0], ghost[1], "#ffd97d");
          line(ghost[0], ghost[1], G(18, 0)[0], G(18, 0)[1], "#ffd97d");
        } else {
          line(p0[0], p0[1], p1[0], p1[1], idx === -1 ? "#fff4d4" : "#e3d6c1");
        }
      }
      // ヘッド上のペグ巻き部
      for (const [s, t] of [[38, 1.3], [43, 0], [39.5, -1.3]]) {
        const p = G(s, t);
        ell(p[0], p[1], 1.1, 1.1, "#e6c380");
      }
    }, null);

    // 響き渡る振動波アーチ（弦を弾いた直後に広がる）
    if (pluck >= 1 && pluck < 16) {
      const r1 = 6 + pluck * 0.85;
      const sc = G(4, 2);
      part(() => {
        for (let i = 0; i < 9; i++) {
          const a = -2.45 + i * 0.16;
          px(sc[0] + Math.cos(a) * r1, sc[1] + Math.sin(a) * r1, i % 2 ? "#ffe26e" : "#fff9d1");
          if (pluck > 4 && r1 > 9) {
            px(sc[0] + Math.cos(a) * (r1 - 4.5), sc[1] + Math.sin(a) * (r1 - 4.5), "#ffd04d");
          }
        }
      }, "#733c18");
      // 下側にも対になる響き波
      const sc2 = G(0, -4);
      part(() => {
        for (let i = 0; i < 8; i++) {
          const a = 0.4 + i * 0.16;
          px(sc2[0] + Math.cos(a) * r1, sc2[1] + Math.sin(a) * r1, "#ffdb66");
        }
      }, "#733c18");
    }

    // 艶やかなきらめき星
    const tw = (f + 8) % 48;
    if (tw < 8) spark(18, 36, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#ffcf54");
  }

  return function(frame = 0) {
    main.fill(0);
    drawDomra(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domra_round_string_16bit;
},
function(){
const blue_tongued_skink_16bit = (() => {
  // 青い舌を出すアオジタトカゲ　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#ffffff";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // 茶色とクリームの縞模様（アオジタトカゲの鱗カラー）
  function skinkScale(x, y, cy, stripePhase) {
    const band = Math.floor((x + stripePhase) / 5.2);
    const isDark = (band & 1) === 0;
    const v = (y - cy) / 7.5;
    // お腹のクリーム色
    if (v > 0.52) return "#ead4ae";
    if (v > 0.25) return isDark ? "#6b4129" : "#d4ae79";
    if (v < -0.58) return isDark ? "#8c5938" : "#fff1cf";
    return isDark ? "#52301e" : "#dfc08b";
  }

  function drawSkink(f) {
    const ph = f * Math.PI * 2 / 48;
    const breathe = Math.sin(ph) * 0.7;
    const wag = Math.sin(ph) * 2.2;
    const blink = f >= 38 && f <= 41;

    // 舌の出入りアニメーション（元気よくぺろっと出し入れ、f=0でも少し覗く愛嬌）
    let tongueLen = 0;
    let tongueDip = 0;
    if (f < 9) {
      const u = f / 9;
      tongueLen = 3.2 + Math.sin(u * Math.PI * 0.5) * 6.8;
      tongueDip = 0.6;
    } else if (f < 28) {
      tongueLen = 10.0 + Math.sin((f - 9) * 0.85) * 1.0;
      tongueDip = 0.8 + Math.sin((f - 9) * 0.7) * 1.4;
    } else if (f < 36) {
      const u = (f - 28) / 8;
      tongueLen = 10.0 * (1 - u * u * (3 - 2 * u));
      tongueDip = 0.8 * (1 - u);
    } else if (f < 42) {
      tongueLen = 0;
    } else {
      const u = (f - 42) / 6;
      tongueLen = u * 3.2;
      tongueDip = 0.5 * u;
    }

    // 奥の短い足2本
    part(() => {
      cap(26, 42, 23, 47, 2.3, 1.9, "#4d2f1e");
      cap(41, 39, 44, 46, 2.3, 1.9, "#4d2f1e");
    });

    // まるい胴体としっぽ（全コマ幅50px以上を確保）
    part(() => {
      // 太めのしっぽが左へ伸びて少し上向きにカーブ
      const tail = [
        [25, 40], [18, 42], [12, 42 + wag * 0.5], [8, 39 + wag]
      ];
      for (let i = 0; i < tail.length - 1; i++) {
        const r0 = 5.4 - i * 1.35;
        const r1 = 4.05 - i * 1.2;
        cap(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], r0, r1, (x, y) => {
          return skinkScale(x, y, 40, 2);
        });
      }
      // ぷっくりした円筒胴体
      cap(23, 40 - breathe * 0.3, 40, 36 - breathe * 0.5, 6.2, 6.8, (x, y) => {
        return skinkScale(x, y, 38 - breathe * 0.4, 0);
      });
      // 背中のつやハイライト
      for (let x = 22; x <= 39; x += 2) {
        px(x, 32 + (39 - x) * 0.12 - breathe * 0.4, (Math.floor(x / 5) & 1) ? "#fff5db" : "#a8704a");
      }
    });

    // 手前の短いかわいい足と小さな指
    part(() => {
      // 後ろ足
      cap(28, 42, 26, 48, 2.8, 2.2, (x, y) => y < 45 ? "#7a4e32" : "#543320");
      line(24, 49, 26, 48, "#543320");
      line(26, 49, 28, 49, "#543320");
      // 前足
      cap(39, 39, 41, 47, 2.8, 2.2, (x, y) => y < 43 ? "#855636" : "#593722");
      line(41, 48, 43, 48, "#593722");
      line(43, 48, 45, 47, "#593722");
    });

    // 鮮やかなコバルトブルーの舌（口元からぺろっ）
    if (tongueLen > 0.6) {
      part(() => {
        const tx0 = 51, ty0 = 33.5;
        const tx1 = 51 + tongueLen, ty1 = 35.5 + tongueDip;
        cap(tx0, ty0, tx1, ty1, 2.3, 1.9, (x, y) => {
          const u = (x - tx0) / Math.max(1, tongueLen);
          if (y < ty0 + (ty1 - ty0) * u - 0.5) return "#70beff";
          if (u > 0.65) return "#1f75f5";
          return "#1451cc";
        });
        // 舌先のツヤハイライト
        if (tongueLen > 4) {
          px(tx1 - 1.5, ty1 - 1, "#bfe5ff");
        }
      }, "#0e2259");
    }

    // 特徴的な三角っぽいアオジタトカゲの頭
    part(() => {
      poly([
        [37, 30], [45, 28], [52, 31], [54, 34], [52, 36.5],
        [45, 39], [38, 39]
      ], (x, y) => {
        // 下顎のクリーム色
        if (y >= 35.5) return "#ebd6b0";
        // 頬〜頭頂の鱗グラデーション
        if (y < 30.5) return "#c79a66";
        if (x > 48) return "#8f5e39";
        if ((Math.round(x) % 5 === 0) && y < 34) return "#5e3822";
        return "#b38152";
      });
      // 目の上の濃いブラウンスケール帯
      line(39, 31, 49, 31, "#4f2d1c");
      // 開いた口元（舌が出ている時）
      if (tongueLen > 0.6) {
        line(49, 34.5, 53.5, 34, "#7a1f36");
      } else {
        line(48, 35, 53, 34.5, "#593324");
      }
      // 鼻孔
      px(52, 32, "#3b2217");
      // 耳孔
      px(39, 35, "#3d2418");
      // ぱっちり可愛い黒目とハイライト
      if (blink) {
        line(45, 32.5, 48, 32.5, K);
      } else {
        ell(46.5, 32.2, 2.0, 2.0, K);
        px(46, 31.5, "#ffffff");
        px(47.2, 32.8, "#d6b08a");
      }
      // ほっぺのつや
      line(42, 36, 46, 36, "#fff0cf");
    });

    // 舌先がきゅぴっときらめく瞬間
    if (f >= 15 && f < 24) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][f - 15];
      if (r > 0) spark(51 + tongueLen + 1, 31 + tongueDip, r, "#75caff");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawSkink(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_tongued_skink_16bit;
},
function(){
const mossy_fallen_log_bridge_16bit = (() => {
  // 苔に覆われた倒木の一本橋　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#ffffff";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawMushroom(mx, my, rx, ry) {
    part(() => {
      // 白い柄
      poly([[mx - 2, my], [mx + 2, my], [mx + 2.5, my + 5.5], [mx - 2.5, my + 5.5]], (x) => {
        return x < mx ? "#fff4db" : "#d9c29c";
      });
      // 赤いかさ
      ell(mx, my, rx, ry, (x, y) => {
        if (y > my + 0.5) return "#7a1626";
        if (x < mx - 1 && y < my - 1) return "#ff786b";
        return "#d63038";
      });
      // 白い水玉模様
      px(mx - 2, my - 2, "#fff8eb");
      px(mx + 2, my - 1, "#fff8eb");
      px(mx, my - 3, "#fff8eb");
    }, "#3b171f");
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 1.4;

    // 倒木の一本橋本体（左右にどっしり横たわる丸太）
    part(() => {
      // 奥側の折れ枝こぶ
      poly([[35, 44], [40, 44], [42, 50], [37, 50]], "#4d2c1c");
      // 丸太の長い樹皮ボディ（わずかに右下がりアーチ）
      poly([
        [10, 32], [22, 30], [38, 29], [52, 31],
        [52, 46], [38, 45], [22, 46], [10, 47]
      ], (x, y) => {
        const arch = Math.sin((x - 10) / 42 * Math.PI) * -1.2;
        const v = (y - (37.5 + arch)) / 8.0;
        // 樹皮の深い横筋
        const groove = Math.sin(y * 1.55 + Math.sin(x * 0.25) * 1.2);
        if (v > 0.58) return "#361e15";
        if (v > 0.25) return groove > 0.35 ? "#523020" : "#6b3e28";
        if (v > -0.25) return groove > 0.45 ? "#5e3622" : "#875234";
        return "#9c633e";
      });
      // 左側の暗い木口（少し奥向きに窪んだ丸太端）
      ell(10.5, 39.5, 4.2, 7.6, (x, y) => {
        const d = Math.hypot((x - 10.5) / 4.2, (y - 39.5) / 7.6);
        if (d > 0.8) return "#4a2a1a";
        if (d > 0.52) return "#2d1912";
        return "#1f1210";
      });
      // 右側の年輪が美しい切り口面
      ell(53, 38.5, 5.2, 7.8, (x, y) => {
        const d = Math.hypot((x - 53) / 5.2, (y - 38.5) / 7.8);
        if (d > 0.86) return "#633822";
        if (Math.abs(d - 0.62) < 0.1 || Math.abs(d - 0.34) < 0.1) return "#b37c4d";
        if (d < 0.15) return "#8f5932";
        return y < 38 ? "#f2cfa0" : "#d9ab75";
      });
    });

    // もこもこ覆う深い緑の苔（丸太の上から垂れ下がる）
    part(() => {
      const tufts = [
        [15, 31, 6.2, 4.0],
        [24, 29, 7.5, 4.2],
        [34, 28, 8.2, 4.4],
        [44, 29, 7.0, 4.0],
        [51, 31, 4.5, 3.2]
      ];
      for (const [cx, cy, rx, ry] of tufts) {
        ell(cx, cy, rx, ry, (x, y) => {
          const dy = y - cy;
          if (dy < -1.5) return "#9ee060";
          if (dy < 0.4) return "#63b844";
          if (dy < 2.2) return "#39823c";
          return "#23542d";
        });
      }
      // 垂れ下がる苔のしずく房
      for (const [dx, len] of [[18, 5], [27, 7], [36, 4], [43, 6]]) {
        poly([[dx - 2, 31], [dx + 2, 31], [dx + 1, 31 + len], [dx - 1, 31 + len - 1]], (x, y) => {
          return y < 33 ? "#5cb040" : "#2e6b34";
        });
      }
      // 苔の明るいハイライト点
      for (const [hx, hy] of [[14, 28], [22, 26], [31, 25], [35, 25], [43, 26], [50, 29]]) {
        px(hx, hy, "#d4f799");
        px(hx + 1, hy, "#9ee060");
      }
    }, "#1b3622");

    // そっと揺れる小さな草・若葉
    part(() => {
      // 右側の若葉2枚
      line(46, 28, 45 + sway * 0.6, 21, "#3d853a");
      ell(43 + sway * 0.7, 22, 3.2, 1.7, (x, y) => y < 22 ? "#b5ed72" : "#5eb342");
      ell(47 + sway * 0.8, 24, 2.8, 1.5, (x, y) => y < 24 ? "#9be05c" : "#44943a");
      // 左側のちいさな草芽
      line(28, 26, 27 - sway * 0.5, 22, "#4a993f");
      line(29, 26, 30 + sway * 0.4, 21, "#82d152");
    }, "#1b3622");

    // 苔から生える小さな赤いキノコ（大小ペア）
    drawMushroom(19, 23, 5.2, 3.5);
    drawMushroom(13, 27, 3.6, 2.6);

    // 丸太の上をきらりと転がる朝露（48コマ循環）
    const t = f / 48;
    if (t < 0.72) {
      const u = t / 0.72;
      const dx = 25 + u * 23;
      const dy = 24.5 - Math.sin(u * Math.PI) * 1.4;
      part(() => {
        ell(dx, dy, 2.5, 2.3, (x, y) => {
          const d = Math.hypot(x - dx, y - dy);
          if (x < dx && y < dy) return "#ffffff";
          if (d < 1.5) return "#a8e6ff";
          return "#4da6e8";
        });
      }, "#1f456e");
      // きらり光沢
      if (Math.floor(f / 6) % 2 === 0) {
        spark(dx - 1, dy - 2, 1, "#b8f2ff");
      }
    } else {
      // 橋端からぽたりと滴り落ちる朝露
      const u = (t - 0.72) / 0.28;
      const dx = 48.5;
      const dy = 26 + u * u * 18;
      part(() => {
        ell(dx, dy, 1.9, 2.4, (x, y) => y < dy ? "#e8f9ff" : "#5bb0ed");
      }, "#1f456e");
    }

    // 朝露のきらめきアクセント
    const tw = (f + 16) % 48;
    if (tw < 8) spark(35, 23, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#b8f2ff");
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_fallen_log_bridge_16bit;
}
]);

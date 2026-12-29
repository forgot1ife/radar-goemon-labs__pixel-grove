window.pixelBatch("7031-16bit",[
function(){
const woven_burlap_roll_16bit = (() => {
  // 素朴な茶色の麻布ロール素材 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const JUTE = ["#3d2715", "#5c3b20", "#805530", "#a67344", "#c7945c", "#e0b67e", "#f2d6a6"];

  // ざっくり格子織りの麻布シェーダー
  function weaveColor(x, y, baseLight) {
    const tx = Math.floor(x / 3);
    const ty = Math.floor(y / 3);
    const rx = x % 3;
    const ry = y % 3;
    // 縦糸と横糸が交互に重なる素朴な平織り
    let mod = 0;
    if ((tx + ty) % 2 === 0) {
      mod = ry === 1 ? 0.14 : -0.10;
    } else {
      mod = rx === 1 ? 0.14 : -0.10;
    }
    if (rx === 0 && ry === 0) mod -= 0.16; // 織り目の隙間
    const l = Math.max(0, Math.min(0.99, baseLight + mod));
    return JUTE[Math.floor(l * JUTE.length)];
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const flutter = Math.sin(ph) * 1.8;
    const sheenPos = ((f / 48) * 60) - 8;

    // 地面のソフトな影
    oval(34, 52, 24, 3, "#3c302e");

    // 巻き反の手前にひらりと伸びた麻布の端（風でわずかに揺れる）
    part(() => {
      const fLift = flutter;
      poly([
        [20, 41], [54, 41],
        [59, 49 + fLift * 0.6],
        [24, 50 + fLift * 0.35]
      ], (x, y) => {
        const t = (y - 41) / 10;
        return weaveColor(x, y, 0.72 - t * 0.22);
      });
      // 手前端のほつれた麻糸のフリンジ（長さの変化を付けて自然に揺らす）
      for (let i = 0, x = 25; x <= 57; i++, x += 3) {
        const fy0 = 50 + fLift * 0.35 + (x - 24) * 0.02;
        const sw = Math.sin(ph + x * 0.45) * 1.1;
        const flen = 2 + (i * 3) % 3;
        seg(x, fy0, x + sw, fy0 + flen, "#e3b982");
        px(x + sw, fy0 + flen, "#8a5c32");
      }
      // 布端の素朴なステッチライン
      for (let x = 24; x <= 55; x += 4) {
        px(x, 47 + fLift * 0.4, "#4a2f18");
        px(x + 1, 47 + fLift * 0.4, "#f0cfa0");
      }
    });

    // 麻布ロールの円筒胴体（豊かな格子織りと丸い陰影）
    part(() => {
      poly([[18, 17], [51, 17], [56, 44], [18, 44]], (x, y) => {
        const u = (y - 17) / 27; // 0(上) 〜 1(下)
        // 右端の丸みキャップは後で別レイヤ
        const cyl = Math.cos((u - 0.32) * 2.2) * 0.48 + 0.36;
        // ゆっくり滑る温かな織りツヤ
        const diag = (x - sheenPos) - (y - 17) * 0.45;
        const sheen = Math.abs(diag) < 2.2 ? 0.14 : 0;
        return weaveColor(x, y, cyl + sheen);
      });
      // 右側の丸い端（厚い布の重なりシルエット）
      oval(52, 30.5, 6.5, 13.5, (x, y) => {
        const d = Math.hypot((x - 52) / 6.5, (y - 30.5) / 13.5);
        const u = (y - 17) / 27;
        if (d > 0.78) return u < 0.5 ? "#c7945c" : "#5c3b20";
        return u < 0.5 ? "#96663b" : "#3d2715";
      });
      // 端面のほつれた繊維ピクセル
      for (const [fx, fy] of [[57, 23], [58, 28], [58, 35], [56, 40]]) {
        px(fx, fy, "#d9ae76");
      }
    });

    // 左端のぐるぐる渦巻き断面（幾重にも巻かれた麻布の層！）
    part(() => {
      const cx = 18, cy = 30.5;
      oval(cx, cy, 9.5, 13.8, (x, y) => {
        const u = (x - cx) / 9.5, v = (y - cy) / 13.8;
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        // 中心の濃い空洞芯
        if (r < 0.25) return "#26160c";
        // 螺旋状の布の重なり模様
        const sp = Math.sin(r * 19 + ang) * 0.5 + 0.5;
        if (sp > 0.62) return v < 0.2 ? "#e3bc84" : "#b88249";
        if (sp > 0.30) return v < 0.2 ? "#a87544" : "#704929";
        return "#472c16";
      });
      // 渦巻き断面の左上ハイライト弧
      seg(12, 22, 16, 18, "#f5dab0");
    });

    // ロール中央をふんわり束ねる細い麻ひも（格子織りの主役を邪魔しない繊細さ）
    part(() => {
      poly([[36, 16], [38, 16], [41, 44], [39, 44]], (x, y) => {
        const u = (y - 16) / 28;
        if (u < 0.3) return "#f7e6c4";
        if (u < 0.65) return "#d4b078";
        return "#8a673b";
      });
      const knotX = 39, knotY = 29;
      oval(knotX, knotY, 2.3, 2.0, "#edd29a");
      const sw = Math.sin(ph - 0.8) * 1.3;
      seg(knotX - 1, knotY + 2, knotX - 3 + sw * 0.5, knotY + 6, "#d4b078");
      seg(knotX + 1, knotY + 2, knotX + 3 + sw, knotY + 5, "#edd29a");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_burlap_roll_16bit;
},
function(){
const frost_feather_quiver_16bit = (() => {
  // 雪羽根の矢が収まる青い矢筒 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  // 矢1本（真っ白な雪羽根付き）を描く
  function drawArrow(bx, by, tx, ty, dy) {
    const ang = Math.atan2(ty - by, tx - bx);
    const len = Math.hypot(tx - bx, ty - by);
    const rp = (u, v) => [
      bx + Math.cos(ang) * u - Math.sin(ang) * v,
      by + dy + Math.sin(ang) * u + Math.cos(ang) * v
    ];
    part(() => {
      // 矢柄（細い木製シャフト）
      const s0 = rp(0, 0), s1 = rp(len, 0);
      const s2 = rp(0, 1), s3 = rp(len, 1);
      seg(s0[0], s0[1], s1[0], s1[1], "#a37043");
      seg(s2[0], s2[1], s3[0], s3[1], "#59371e");
      // 真っ白な二枚羽根（ふわり雪の質感・明るい背景でもくっきり映える青灰シャドウ付き）
      poly([rp(len - 15, -1), rp(len - 6, -6.2), rp(len - 1, -3.4), rp(len - 3, -0.5)], (x, y) => {
        return (x + y) % 2 === 0 ? "#ffffff" : "#cfe6fc";
      });
      poly([rp(len - 15, 1.5), rp(len - 6, 6.2), rp(len - 1, 3.4), rp(len - 3, 1)], (x, y) => {
        return (x + y) % 2 === 0 ? "#b2d3f2" : "#7ca8d6";
      });
      // 水色の糸巻き帯＆はず（ノック）
      const b0 = rp(len - 15, -1.5), b1 = rp(len - 15, 2);
      seg(b0[0], b0[1], b1[0], b1[1], "#2e7fd6");
      const n0 = rp(len, -1), n1 = rp(len + 1, 1);
      px(n0[0], n0[1], "#c7eaff");
      px(n1[0], n1[1], "#7bbef7");
    }, K);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 1.2);

    // 4本の真っ白な雪羽根の矢（矢筒から扇状にのぞく！）
    drawArrow(30, 30, 40, 10, dy);
    drawArrow(33, 30, 48, 13, dy);
    drawArrow(36, 32, 54, 19, dy);
    drawArrow(39, 34, 57, 26, dy);

    // 斜めの青い革矢筒本体（右下→左上じゃなくて左下→右上へ凛と傾く）
    const cx = 29, cy = 41 + dy;
    const ang = 0.72; // 右上向き
    const qp = (u, v) => rotPt(cx + u, cy + v, cx, cy, ang);
    const qpoly = (pts) => pts.map(([u, v]) => qp(u, v));

    // 肩掛けの革ストラップ（矢筒の奥から斜めに回る）
    part(() => {
      poly(qpoly([[-12, -11], [-7, -14], [10, -14], [10, -10]]), "#1d325c");
      poly(qpoly([[-12, 11], [-7, 13], [8, 13], [8, 9]]), "#1d325c");
    });

    part(() => {
      // 矢筒の筒体（下が細く口が広い）
      poly(qpoly([
        [-7, -18], [7, -18], [10, 18], [-10, 18]
      ]), (x, y) => {
        const l = rotPt(x, y, cx, cy, -ang);
        const u = l[0] - cx; // -10..10
        const v = l[1] - cy; // -18..18
        if (v < -13) return u < 0 ? "#f0f7ff" : "#9db3cc"; // 銀の底キャップ
        if (v > 12) return u < -2 ? "#ffffff" : u < 4 ? "#d4e6f7" : "#8fb0cf"; // 銀の口金
        // 氷色の革本体
        if (u < -4) return "#9cd4ff";
        if (u < 0) return "#64a8eb";
        if (u < 4) return "#3973bd";
        return "#214682";
      });
      // 革のステッチと巻きベルト
      poly(qpoly([[-9, 2], [9, 2], [9.5, 5], [-9.5, 5]]), "#1f3e75");
      const st1 = qp(-8, 3.5), st2 = qp(8, 3.5);
      seg(st1[0], st1[1], st2[0], st2[1], "#c7e6ff");
      // 銀の口金の縁取りと雪のファー
      poly(qpoly([[-11, 14], [11, 14], [11, 19], [-11, 19]]), (x, y) => {
        const l = rotPt(x, y, cx, cy, -ang);
        return l[0] < cx ? "#eef7ff" : "#a8c6e0";
      });
      // 筒口の暗い内壁
      poly(qpoly([[-8, -15], [8, -15], [7, -11], [-7, -11]]), "#1b2b4a");

      // 矢筒側面に輝く銀の雪紋（スノーフレーク金具！）
      const sc = qp(0, -4);
      const sx = Math.round(sc[0]), sy = Math.round(sc[1]);
      for (let i = -4; i <= 4; i++) {
        px(sx + i, sy, i === 0 ? "#ffffff" : "#dceeff");
        px(sx, sy + i, i === 0 ? "#ffffff" : "#dceeff");
      }
      for (let i = -3; i <= 3; i++) {
        px(sx + i, sy + i, "#b8dcff");
        px(sx + i, sy - i, "#b8dcff");
      }
      // 雪紋の輝点
      const flash = Math.sin(ph * 2) > 0.65;
      px(sx, sy, flash ? "#ffffff" : "#d9f3ff");
      px(sx - 1, sy - 1, "#ffffff");
    }, K);

    // 矢羽根の周囲にふわり舞う細かな水色の冷気粒＆雪結晶
    const motes = [
      { bx: 48, by: 31, off: 0,  dx: 5,  rise: 18 },
      { bx: 35, by: 24, off: 10, dx: -6, rise: 16 },
      { bx: 55, by: 33, off: 22, dx: -4, rise: 20 },
      { bx: 44, by: 19, off: 32, dx: 4,  rise: 12 },
      { bx: 57, by: 22, off: 40, dx: -5, rise: 13 },
      { bx: 28, by: 34, off: 15, dx: -7, rise: 16 },
    ];
    for (const m of motes) {
      const t = ((f + m.off) % 36) / 36;
      const mx = Math.round(m.bx + Math.sin(t * Math.PI * 2) * m.dx * 0.5);
      const my = Math.round(m.by - t * m.rise);
      if (mx > 4 && mx < 63 && my > 4 && my < 63) {
        if (t < 0.7) {
          px(mx, my, "#ffffff");
          if (t > 0.15 && t < 0.5) {
            px(mx - 1, my, "#87dcff"); px(mx + 1, my, "#87dcff");
            px(mx, my - 1, "#87dcff"); px(mx, my + 1, "#87dcff");
          }
        } else {
          px(mx, my, "#9ce6ff");
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_feather_quiver_16bit;
},
function(){
const origami_jumping_frog_16bit = (() => {
  // ぴょんと跳ねる折り紙カエル 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    // 0..9: 準備姿勢, 10..19: 後ろZ折りをぐっと圧縮！, 20..35: 宙へ元気にぴょん！, 36..47: 着地
    let yJump = 0, squash = 0, kick = 0, pitch = 0;
    if (f >= 10 && f < 20) {
      const t = (f - 10) / 10;
      squash = Math.sin(t * Math.PI * 0.5) * 6.0;
      pitch = 0.1 * t;
    } else if (f >= 20 && f < 36) {
      const t = (f - 20) / 16;
      yJump = Math.sin(t * Math.PI) * 16.5;
      kick = Math.sin(t * Math.PI);
      pitch = -0.25 * (1 - t * 2);
      squash = -1.5 * kick;
    } else if (f >= 36 && f < 42) {
      const t = (f - 36) / 6;
      squash = Math.sin(t * Math.PI) * 3.8;
    }

    const bx = 35;
    const by = 41 - yJump + squash * 0.65;
    const sq = squash;
    const legEx = kick * 8;

    // 地面影
    oval(34, 57, Math.max(8, Math.round(20 - yJump * 0.65)), 2.2, "#324231");

    // 跳躍モーション弧線
    if (yJump > 4) {
      seg(21, 53, 25, 47, "#d4ff9c");
      seg(46, 53, 42, 47, "#d4ff9c");
      if (yJump > 9) {
        seg(27, 55, 29, 49, "#ffffff");
        seg(40, 55, 38, 49, "#ffffff");
      }
    }

    // 奥の前足
    part(() => {
      poly([
        [bx + 9, by - 4 + sq * 0.3],
        [bx + 19, by - 7 + sq * 0.2 - pitch * 12],
        [bx + 22, by + 1 + sq * 0.2],
        [bx + 13, by + 2 + sq * 0.3]
      ], "#2d7d2e");
    });

    // 手前の蛇腹（Z字ばね折り）の後ろ脚 — 折り紙カエルの決定的な記号！
    part(() => {
      // 上段のZ折り返し（背中→後ろ膝）
      poly([
        [bx - 8, by + 1 + sq * 0.35],
        [bx - 22, by - 3 + sq * 0.2 + legEx * 0.25],
        [bx - 19, by + 4 + sq * 0.45 + legEx * 0.4],
        [bx - 8, by + 6 + sq * 0.4]
      ], "#359636");
      // 中段のZ折り返し（ぐっと縮むバネ！）
      poly([
        [bx - 22, by - 3 + sq * 0.2 + legEx * 0.25],
        [bx - 10, by + 9 + sq * 0.6 + legEx * 0.5],
        [bx - 24, by + 12 + sq * 0.55 + legEx * 0.85],
        [bx - 27, by + 7 + sq * 0.4 + legEx * 0.5]
      ], "#67cc3d");
      // 下のつま先折り
      poly([
        [bx - 24, by + 12 + sq * 0.55 + legEx * 0.85],
        [bx - 11, by + 12 + sq * 0.6 + legEx * 0.65],
        [bx - 14, by + 14 + sq * 0.55 + legEx * 0.75]
      ], "#a8eb5e");
      // 白い折り筋エッジ
      seg(bx - 22, by - 3 + sq * 0.2 + legEx * 0.25, bx - 10, by + 9 + sq * 0.6 + legEx * 0.5, "#d8ff9e");
      seg(bx - 24, by + 12 + sq * 0.55 + legEx * 0.85, bx - 10, by + 9 + sq * 0.6 + legEx * 0.5, "#236b28");
    });

    // 鋭い三角形を組み合わせた立体折り紙カエル本体！
    part(() => {
      // お腹下の折り返し底面
      poly([
        [bx - 14, by + 2 + sq * 0.35],
        [bx + 4, by + 9 + sq * 0.25],
        [bx + 18, by - 2 - pitch * 14],
        [bx + 4, by - 5]
      ], "#338c34");
      // 背中の鋭い左三角面（鮮やかな黄緑）
      poly([
        [bx - 15, by + 1 + sq * 0.35],
        [bx + 2, by - 14 + sq * 0.4 - pitch * 14],
        [bx + 6, by + 2 + sq * 0.25]
      ], "#8ce04c");
      // 頭（右上にピンと尖るダイアモンド折り面！）
      poly([
        [bx + 2, by - 14 + sq * 0.4 - pitch * 14],
        [bx + 22, by - 8 + sq * 0.1 - pitch * 18],
        [bx + 14, by + 1 - pitch * 14],
        [bx + 6, by + 2 + sq * 0.25]
      ], "#b8f772");
      // 首元の影折り返し三角
      poly([
        [bx + 2, by - 14 + sq * 0.4 - pitch * 14],
        [bx + 6, by + 2 + sq * 0.25],
        [bx - 3, by - 5 + sq * 0.35]
      ], "#64c738");
      // くっきりした白と濃緑の折り目ライン
      seg(bx - 15, by + 1 + sq * 0.35, bx + 2, by - 14 + sq * 0.4 - pitch * 14, "#e8ffc4");
      seg(bx + 2, by - 14 + sq * 0.4 - pitch * 14, bx + 22, by - 8 + sq * 0.1 - pitch * 18, "#f5ffd9");
      seg(bx + 2, by - 14 + sq * 0.4 - pitch * 14, bx + 6, by + 2 + sq * 0.25, "#338c34");
      seg(bx + 22, by - 8 + sq * 0.1 - pitch * 18, bx + 6, by + 2 + sq * 0.25, "#4da635");
      // 紙の白い端がチラリと見える小三角
      px(bx - 14, by + 1 + sq * 0.35, "#f5ffd9");
    });

    // 手前（右）の尖った前足
    part(() => {
      poly([
        [bx + 6, by + 1 + sq * 0.3],
        [bx + 16, by - 1 + sq * 0.2 - pitch * 10],
        [bx + 23, by + 10 + sq * 0.4 + legEx * 0.2],
        [bx + 16, by + 11 + sq * 0.4 + legEx * 0.2],
        [bx + 11, by + 4 + sq * 0.3]
      ], "#8ce04c");
      seg(bx + 6, by + 1 + sq * 0.3, bx + 16, by - 1 + sq * 0.2 - pitch * 10, "#f0ffd4");
    });

    // ちょこんと描かれたカエルの丸目
    const ex = bx + 13, ey = by - 7 + sq * 0.2 - pitch * 16;
    oval(ex, ey, 1.8, 1.8, K);
    px(ex - 1, ey - 1, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_jumping_frog_16bit;
},
function(){
const parry_timing_spark_ui_16bit = (() => {
  // ジャスト防御の交差盾剣UI（文字なし） 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  function scene(f) {
    const cycle = (f % 24) / 24;
    const flash = Math.pow(Math.max(0, 1 - cycle * 2.2), 1.4) + (cycle > 0.85 ? (cycle - 0.85) / 0.15 * 0.45 : 0);
    const recoil = cycle < 0.25 ? (1 - cycle / 0.25) * 1.8 : 0;

    // 盾（左側・堂々とした青いカイトシールド、全体サイズを83%前後に調整）
    const sx = 26 - recoil * 0.6, sy = 36 + recoil * 0.3;
    const sAng = -0.16 - recoil * 0.04;
    const sp = (u, v) => rotPt(sx + u, sy + v, sx, sy, sAng);
    const spoly = (pts) => pts.map(([u, v]) => sp(u, v));

    // パリィ成功の黄金衝撃リング（最大半径を24pxまでに収める）
    if (cycle < 0.55) {
      const r = 9 + cycle * 24;
      const steps = 28;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const rx = 34 + Math.cos(a) * r;
        const ry = 33 + Math.sin(a) * r;
        if (rx > 7 && rx < 60 && ry > 7 && ry < 60 && (i % 2 === 0 || cycle < 0.25)) {
          px(rx, ry, cycle < 0.2 ? "#fff4a8" : "#ffa826");
        }
      }
    }

    part(() => {
      // 盾の外縁（銀フレーム）
      poly(spoly([
        [-14, -13], [0, -16], [14, -13],
        [14, 2], [8, 12], [0, 19], [-8, 12], [-14, 2]
      ]), (x, y) => {
        const q = rotPt(x, y, sx, sy, -sAng);
        const u = q[0] - sx, v = q[1] - sy;
        if (u + v < -4) return "#f0f6ff";
        if (u < 2) return "#b8c7de";
        return "#6b7994";
      });
      // 内側の鮮やかな青い紋章面
      poly(spoly([
        [-10, -10], [0, -13], [10, -10],
        [10, 1], [6, 9], [0, 15], [-6, 9], [-10, 1]
      ]), (x, y) => {
        const q = rotPt(x, y, sx, sy, -sAng);
        const u = q[0] - sx, v = q[1] - sy;
        if (u < 0) return v < -2 ? "#68a8ff" : "#3a78de";
        return v < -2 ? "#2858b5" : "#18367a";
      });
      // 盾中央の小さな金の菱形エンブレム
      poly(spoly([[0, -7], [5, -1], [0, 6], [-5, -1]]), "#f5ca4c");
      poly(spoly([[0, -4], [2.5, -1], [0, 3], [-2.5, -1]]), "#fff4a8");
      const hi1 = sp(-9, -9), hi2 = sp(0, -12);
      seg(hi1[0], hi1[1], hi2[0], hi2[1], "#c7e6ff");
    }, K);

    // 剣（右上から斜め左下へ盾にぶつかる鋭い銀の剣）
    const wx = 41 + recoil * 0.7, wy = 34 - recoil * 0.3;
    const wAng = 0.72 + recoil * 0.04;
    const wp = (u, v) => rotPt(wx + u, wy + v, wx, wy, wAng);
    const wpoly = (pts) => pts.map(([u, v]) => wp(u, v));

    part(() => {
      poly(wpoly([
        [-3.8, -23], [0, -27], [3.8, -23],
        [4.2, 6], [-4.2, 6]
      ]), (x, y) => {
        const q = rotPt(x, y, wx, wy, -wAng);
        const u = q[0] - wx;
        if (u < -1.0) return "#ffffff";
        if (u < 0.4) return "#dce6f5";
        if (u < 2.2) return "#9aaac2";
        return "#62708a";
      });
      const b0 = wp(0, -24), b1 = wp(0, 5);
      seg(b0[0], b0[1], b1[0], b1[1], "#edf3ff");
      poly(wpoly([[-10, 5], [10, 5], [9, 10], [-9, 10]]), (x, y) => {
        const q = rotPt(x, y, wx, wy, -wAng);
        return q[1] - wy < 7 ? "#ffe782" : "#b87f1e";
      });
      poly(wpoly([[-2.8, 10], [2.8, 10], [2.8, 18], [-2.8, 18]]), (x, y) => {
        const q = rotPt(x, y, wx, wy, -wAng);
        return q[0] - wx < 0 ? "#cf3a40" : "#781822";
      });
      poly(wpoly([[-4.0, 18], [0, 22], [4.0, 18], [0, 16]]), "#f5ca4c");
      const pm = wp(-1, 18);
      px(pm[0], pm[1], "#fff8c7");
    }, K);

    // 交差点（34, 33）のシャープで力強い黄金の星火花バースト！
    const fx = 34, fy = 33;
    const rMain = Math.round(10 + flash * 6);
    const rDiag = Math.round(5 + flash * 4);

    // 外側の太いクロススター
    for (let i = -rMain; i <= rMain; i++) {
      const d = Math.abs(i) / (rMain || 1);
      const col = d < 0.35 ? "#ffffff" : d < 0.7 ? "#ffe85c" : "#ff8f1f";
      px(fx + i, fy, col);
      px(fx, fy + i, col);
      if (d < 0.55) {
        const c2 = d < 0.28 ? "#fff6b8" : "#ffc629";
        px(fx + i, fy - 1, c2); px(fx + i, fy + 1, c2);
        px(fx - 1, fy + i, c2); px(fx + 1, fy + i, c2);
      }
    }
    for (let i = -rDiag; i <= rDiag; i++) {
      const d = Math.abs(i) / (rDiag || 1);
      const col = d < 0.4 ? "#ffffff" : d < 0.78 ? "#ffd940" : "#ff7b1c";
      px(fx + i, fy + i, col);
      px(fx + i, fy - i, col);
    }
    poly([[fx, fy - 5], [fx + 5, fy], [fx, fy + 5], [fx - 5, fy]], "#ffcf33");
    poly([[fx, fy - 3], [fx + 3, fy], [fx, fy + 3], [fx - 3, fy]], "#fff5a8");
    poly([[fx, fy - 2], [fx + 2, fy], [fx, fy + 2], [fx - 2, fy]], "#ffffff");

    // 飛び散る火花粒（キャンバス中央75%〜85%の範囲にしっかり収める）
    const sparks = [
      { a: -2.4, len: 13, off: 0 },
      { a: -1.35, len: 14, off: 4 },
      { a: -0.45, len: 13, off: 8 },
      { a: 0.42, len: 12, off: 2 },
      { a: 1.95, len: 13, off: 6 },
      { a: 2.85, len: 12, off: 10 },
    ];
    for (const sk of sparks) {
      const t = ((f + sk.off) % 24) / 24;
      if (t < 0.72) {
        const d0 = 8 + t * sk.len;
        const d1 = d0 + (1 - t) * 4;
        const x0 = fx + Math.cos(sk.a) * d0;
        const y0 = fy + Math.sin(sk.a) * d0;
        const x1 = fx + Math.cos(sk.a) * d1;
        const y1 = fy + Math.sin(sk.a) * d1;
        if (x1 > 7 && x1 < 60 && y1 > 7 && y1 < 60) {
          seg(x0, y0, x1, y1, t < 0.35 ? "#ffffff" : "#ffe04a");
          px(x1, y1, "#ff8b1f");
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parry_timing_spark_ui_16bit;
},
function(){
const wax_seal_bead_jar_16bit = (() => {
  // 色とりどりの封蝋ワックス粒瓶 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  // 八角形のワックス粒パレット（赤・金・緑）
  const WAX = {
    R: ["#7d1424", "#cf2a3c", "#ff7d78"],
    G: ["#8a5912", "#e3aa29", "#ffe67a"],
    E: ["#165934", "#2aa35a", "#82eb9e"],
  };

  // 瓶の中にぎっしり詰まった色とりどりの八角ワックス粒リスト
  const BEADS = [
    [24, 52, "R"], [30, 53, "G"], [37, 53, "E"], [44, 52, "R"],
    [20, 47, "G"], [27, 48, "E"], [34, 48, "R"], [41, 48, "G"], [47, 46, "E"],
    [21, 42, "R"], [28, 42, "G"], [35, 43, "E"], [42, 42, "R"], [47, 41, "G"],
    [24, 37, "E"], [31, 37, "R"], [38, 37, "G"], [44, 37, "E"],
    [29, 32, "G"], [36, 33, "R"], [41, 32, "E"],
  ];

  function drawOctaBead(cx, cy, ramp, glint) {
    const r = 3.6;
    const pts = [
      [cx - 1.5, cy - r], [cx + 1.5, cy - r],
      [cx + r, cy - 1.5], [cx + r, cy + 1.5],
      [cx + 1.5, cy + r], [cx - 1.5, cy + r],
      [cx - r, cy + 1.5], [cx - r, cy - 1.5],
    ];
    poly(pts, (x, y) => {
      if (y < cy - 1 && x < cx + 1) return ramp[2];
      if (y > cy + 1 || x > cx + 2) return ramp[0];
      return ramp[1];
    });
    // 八角形のくっきりダーク縁取り（隣り合う粒がくっきり八角に見える！）
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      seg(a[0], a[1], b[0], b[1], "#2c1c28");
    }
    px(cx - 1, cy - 2, glint ? "#ffffff" : ramp[2]);
    if (glint) px(cx - 2, cy - 1, "#ffffff");
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // わずかに左右へ傾けてワックス粒がきらめく動き
    const ang = Math.sin(ph) * 0.11;
    const cx = 34, cy = 40;
    const rp = (x, y) => rotPt(x, y, cx, cy, ang);

    // 地面のソフト影
    oval(34, 59, 17, 2.5, "#382c3a");

    // 1. ガラスの丸瓶本体（不透明なアイスブルー＆白ツヤ表現で透明感を演出）
    part(() => {
      for (let y = 16; y <= 59; y++) {
        for (let x = 10; x <= 58; x++) {
          const l = rotPt(x, y, cx, cy, -ang);
          const lx = l[0], ly = l[1];
          let inside = false;
          // 首（y: 17..24）とふっくら丸瓶胴体（中心 34, 41, rx=19, ry=17）
          const inNeck = ly >= 17 && ly <= 25 && Math.abs(lx - 34) <= 9.5;
          const inLip = ly >= 16 && ly <= 19 && Math.abs(lx - 34) <= 12;
          const dBody = Math.hypot((lx - 34) / 19.5, (ly - 41.5) / 16.5);
          const inBody = dBody <= 1.0 && ly <= 57.5;
          inside = inNeck || inLip || inBody;
          if (!inside) continue;

          // ガラスの厚みあるリムと内側トーン
          if (inLip) {
            px(x, y, ly < 17.5 ? "#ffffff" : lx < 36 ? "#cfeaff" : "#8db4cf");
            continue;
          }
          if (inNeck && dBody > 0.96) {
            px(x, y, lx < 30 ? "#e8f6ff" : lx > 39 ? "#87adc7" : "#bcdbf0");
            continue;
          }
          // 胴体（底は少し厚くて青みがかる）
          if (ly > 54.5) {
            px(x, y, lx < 34 ? "#c2e3f7" : "#7fa4bf");
          } else if (dBody > 0.87) {
            px(x, y, lx < 34 ? "#eef9ff" : "#8eb3cc");
          } else {
            px(x, y, lx < 28 ? "#e4f5ff" : lx > 42 ? "#aecde0" : "#d0e8f5");
          }
        }
      }
    }, K);

    // 2. 瓶にぎっしり詰まった色とりどりの八角ワックス粒（粒ごとにわずかに煌めき！）
    for (let i = 0; i < BEADS.length; i++) {
      const [bx, by, colKey] = BEADS[i];
      const wobble = i >= 18 ? Math.sin(ph) * 0.6 : 0;
      const bp = rp(bx + wobble, by);
      const glint = ((f + i * 5) % 48) < 6;
      drawOctaBead(bp[0], bp[1], WAX[colKey], glint);
    }

    // 3. ガラス瓶の前面を走る不透明白ハイライトカーブ（傾きに合わせてきらり！）
    const glareShift = -Math.sin(ph) * 1.5;
    for (let a = 0; a < 18; a++) {
      const t = a / 17;
      const lx = 18.5 + glareShift + Math.sin(t * Math.PI) * -2.0;
      const ly = 29 + t * 20;
      const g = rp(lx, ly);
      px(g[0], g[1], "#ffffff");
      if (a > 2 && a < 14) px(g[0] + 1, g[1], "#eef9ff");
    }
    // 右肩のさりげない反射点
    const rDot = rp(47.5 + glareShift * 0.5, 31);
    px(rDot[0], rDot[1], "#ffffff");
    px(rDot[0] + 1, rDot[1] + 1, "#e8f7ff");

    // 4. 瓶口の温かいコルク栓（斑点テクスチャ付き）
    part(() => {
      const top = [rp(26, 9), rp(42, 9), rp(41, 18), rp(27, 18)];
      poly(top, (x, y) => {
        const l = rotPt(x, y, cx, cy, -ang);
        const grain = ((Math.round(l[0]) * 7 + Math.round(l[1]) * 11) % 9 === 0);
        if (grain) return "#6b3e1d";
        if (l[1] < 11) return "#f0c994";
        if (l[0] < 32) return "#dba46b";
        if (l[0] < 38) return "#b3763e";
        return "#824e23";
      });
      const ce1 = rp(27, 9), ce2 = rp(41, 9);
      seg(ce1[0], ce1[1], ce2[0], ce2[1], "#fce2bc");
    }, K);

    // 5. 瓶の首を飾る素朴な麻ひもリボン（おしゃれな文房具感！）
    part(() => {
      const l1 = rp(24, 21), l2 = rp(44, 21);
      const l3 = rp(24, 23), l4 = rp(44, 23);
      seg(l1[0], l1[1], l2[0], l2[1], "#e8cb92");
      seg(l3[0], l3[1], l4[0], l4[1], "#a67c44");
      // ちいさな結び目リボン
      const kn = rp(34, 22);
      oval(kn[0], kn[1], 2.2, 2.0, "#f2dca8");
      const r1 = rp(29, 25), r2 = rp(39, 25);
      seg(kn[0], kn[1], r1[0], r1[1], "#d9b475");
      seg(kn[0], kn[1], r2[0], r2[1], "#c79e5e");
    }, "#5c3b1a");

    // 6. 瓶の肩＆ワックス粒でキラッと光る星
    const spPhase = (f % 24);
    if (spPhase < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][spPhase];
      const sp = f < 24 ? rp(22, 31) : rp(39, 44);
      if (r > 0) {
        const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
        px(sx, sy, "#ffffff");
        for (let k = 1; k <= r; k++) {
          const c = k === r ? "#fff0a8" : "#ffffff";
          px(sx - k, sy, c); px(sx + k, sy, c); px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_seal_bead_jar_16bit;
},
function(){
const baker_wire_rack_shelf_16bit = (() => {
  // 鉄枠と木板のパン屋飾り棚　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    iron0: rgb("#1d1a26"),
    iron1: rgb("#322f40"),
    iron2: rgb("#4c4960"),
    iron3: rgb("#706e88"),
    ironH: rgb("#a6a8c4"),
    ironW: rgb("#eceeff"),
    wood0: rgb("#5c2e16"),
    wood1: rgb("#8a4a22"),
    wood2: rgb("#b86e35"),
    wood3: rgb("#da9452"),
    wood4: rgb("#f0bd7d"),
    woodH: rgb("#fae0b0"),
    brass0: rgb("#8a5c18"),
    brass1: rgb("#c9942c"),
    brass2: rgb("#f2cb58"),
    brassH: rgb("#fff4b8"),
    sparkW: rgb("#ffffff"),
    sparkY: rgb("#ffe885"),
    sparkB: rgb("#b8caff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function bez(p0, p1, p2, c, w = 1, steps = 20) {
    let qx = p0[0], qy = p0[1];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      line(qx, qy, nx, ny, c, w);
      qx = nx; qy = ny;
    }
  }
  function spiral(cx, cy, r0, r1, a0, a1, c, w = 1, steps = 18) {
    let qx = cx + Math.cos(a0) * r0, qy = cy + Math.sin(a0) * r0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const a = a0 + (a1 - a0) * t;
      const r = r0 + (r1 - r0) * t;
      const nx = cx + Math.cos(a) * r, ny = cy + Math.sin(a) * r;
      line(qx, qy, nx, ny, c, w);
      qx = nx; qy = ny;
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, edgeCol) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? edgeCol : C.sparkW;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) {
        px(x - 1, y - 1, C.sparkW); px(x + 1, y - 1, C.sparkW);
        px(x - 1, y + 1, C.sparkW); px(x + 1, y + 1, C.sparkW);
      }
    }, C.K, 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t < 9) star(x, y, [0, 1, 2, 3, 4, 3, 2, 1, 0][t], col);
  }

  function drawWoodShelf(yTop, xL, xR, shX) {
    // 3/4 view wooden board: top plank surface + front beveled face + underside shadow
    part(() => {
      // back top lip slightly narrower for depth
      const topPts = [[xL + 2, yTop - 3], [xR - 2, yTop - 3], [xR, yTop + 1], [xL, yTop + 1]];
      poly(topPts, C.wood3);
      for (let x = xL + 2; x <= xR - 2; x++) {
        px(x, yTop - 3, C.wood4);
        if ((x + yTop) % 9 < 5) px(x, yTop - 2, C.wood4);
        if ((x * 3 + yTop) % 13 === 0) px(x, yTop - 1, C.wood2);
        if ((x * 5 + yTop) % 17 === 0) px(x, yTop, C.wood2);
      }
      // glossy sheen sweeping softly along shelf top
      for (let dx = -3; dx <= 3; dx++) {
        const sx = Math.round(shX + dx);
        if (sx >= xL + 2 && sx <= xR - 2) {
          if (Math.abs(dx) <= 1) {
            px(sx, yTop - 2, C.woodH);
            px(sx, yTop - 1, C.wood4);
          } else {
            px(sx, yTop - 2, C.wood4);
          }
        }
      }
      // front thick plank face
      rect(xL, yTop + 1, xR - xL + 1, 5, C.wood2);
      rect(xL, yTop + 1, xR - xL + 1, 1, C.wood4);
      rect(xL, yTop + 5, xR - xL + 1, 1, C.wood0);
      // wood grain striations on front
      for (let x = xL + 2; x < xR - 1; x++) {
        if ((x + yTop * 2) % 11 < 6) px(x, yTop + 3, C.wood1);
        if ((x + yTop) % 7 === 0) px(x, yTop + 2, C.wood3);
        if ((x * 2 + yTop) % 15 === 0) px(x, yTop + 4, C.wood1);
      }
      // highlight sweeping front edge
      for (let dx = -2; dx <= 2; dx++) {
        const sx = Math.round(shX + dx - 2);
        if (sx >= xL + 1 && sx <= xR - 1) {
          px(sx, yTop + 1, C.woodH);
          if (dx === 0) px(sx, yTop + 2, C.wood4);
        }
      }
      // subtle brass end corner caps/rivets
      for (const rx of [xL + 2, xR - 2]) {
        px(rx, yTop + 3, C.brass2);
        px(rx, yTop + 2, C.brassH);
        px(rx, yTop + 4, C.brass0);
      }
    }, C.K, 1);
  }

  function art(f) {
    const shPos = ((f % 48) / 48) * 66 + 1;
    const ironSweep = (x, y) => {
      const d = Math.abs((x + y * 0.5) - shPos);
      if (d < 2.2) return C.ironW;
      if (d < 5.0) return C.ironH;
      return C.iron2;
    };

    // Rear recessed iron uprights & cross X-braces for 3D depth
    part(() => {
      line(18, 18, 18, 57, C.iron0, 2);
      line(49, 18, 49, 57, C.iron0, 2);
      // subtle back horizontal bars behind shelves
      line(18, 22, 50, 22, C.iron1, 1);
      line(18, 35, 50, 35, C.iron1, 1);
      line(18, 48, 50, 48, C.iron1, 1);
      // rear arch bar
      bez([18, 18], [34, 8], [50, 18], C.iron1, 1, 20);
    }, C.K, 1);

    // Decorative back scrollwork between top two shelves (subtle depth!)
    part(() => {
      bez([19, 22], [26, 26], [34, 21], C.iron1, 1, 14);
      bez([49, 22], [42, 26], [34, 21], C.iron1, 1, 14);
      // central small diamond behind shelf 1
      oval(34, 15, 2, 2, C.iron1);
    }, C.iron0, 0);

    // Three warm wooden shelves (top, middle, bottom)
    drawWoodShelf(25, 13, 55, shPos - 4);
    drawWoodShelf(38, 12, 56, shPos + 6);
    drawWoodShelf(51, 11, 57, shPos - 10);

    // Front wrought-iron decorative crest & arabesque scrollwork
    part(() => {
      // Main curved outer arch framing the top
      bez([13, 21], [15, 11], [34, 11], C.iron2, 2, 22);
      bez([55, 21], [53, 11], [34, 11], C.iron2, 2, 22);
      // highlight along top outer arch
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = 14 + t * 40;
        const u = (x - 34) / 20;
        const y = 11 + u * u * 10;
        px(x, y, ironSweep(x, y));
      }
      // Symmetrical airy arabesque curls (唐草) inside the arch with open light space
      spiral(23, 17, 4.4, 1.4, -2.5, 3.6, C.iron2, 1, 18);
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const a = -2.5 + 6.1 * t;
        const r = 4.4 - 3.0 * t;
        const lx = 23 + Math.cos(a) * r, ly = 17 + Math.sin(a) * r;
        const rx = 68 - lx, ry = ly;
        px(lx, ly, ironSweep(lx, ly));
        px(rx, ry, ironSweep(rx, ry));
      }
      // Delicate center heart/lyre S-curves framing brass diamond finial
      bez([34, 11], [30, 14], [30, 20], C.iron3, 1, 12);
      bez([34, 11], [38, 14], [38, 20], C.iron3, 1, 12);
      // Center ornate finial crown
      poly([[34, 7], [37, 11], [34, 15], [31, 11]], C.iron2);
      px(34, 8, C.ironW);
      px(33, 10, C.ironH);
      px(34, 11, C.brass2);
      px(34, 10, C.brassH);
      px(34, 12, C.brass0);
      // Little crown side buds
      oval(21, 13, 1.4, 1.4, C.iron3);
      px(21, 12, ironSweep(21, 12));
      oval(47, 13, 1.4, 1.4, C.iron3);
      px(47, 12, ironSweep(47, 12));
    }, C.K, 1);

    // Front wrought-iron curved side uprights, S-brackets & scroll feet
    part(() => {
      // Left front pillar curving gracefully out at the bottom
      bez([13, 21], [12, 39], [10, 58], C.iron2, 2, 22);
      bez([14, 21], [13, 39], [11, 58], C.iron3, 1, 22);
      // Right front pillar
      bez([55, 21], [56, 39], [58, 58], C.iron2, 2, 22);
      bez([54, 21], [55, 39], [57, 58], C.iron1, 1, 22);
      // Diagonal outer decorative iron swirls flanking each shelf
      for (const sy of [31, 44]) {
        spiral(15, sy, 3.2, 1.0, 2.2, 7.6, C.iron2, 1, 12);
        for (let i = 0; i <= 12; i++) {
          const t = i / 12, a = 2.2 + 5.4 * t, r = 3.2 - 2.2 * t;
          const x = 15 + Math.cos(a) * r, y = sy + Math.sin(a) * r;
          px(68 - x, y, C.iron2);
        }
        px(13, sy - 1, ironSweep(13, sy - 1));
        px(55, sy - 1, ironSweep(55, sy - 1));
      }
      // Curved bottom iron stretcher bar connecting legs under bottom shelf
      bez([11, 58], [34, 55], [57, 58], C.iron1, 1, 22);
      spiral(23, 58, 2.5, 0.9, -2.8, 3.0, C.iron2, 1, 10);
      spiral(45, 58, 2.5, 0.9, 0.1, 5.9, C.iron2, 1, 10);
      // Rounded scroll feet
      oval(10, 59, 2.2, 1.6, C.iron2);
      px(9, 58, C.ironH);
      oval(58, 59, 2.2, 1.6, C.iron2);
      px(57, 58, C.ironH);
      // Brass decorative rivets where shelves join front iron uprights
      for (const [ry, rxL, rxR] of [[28, 13, 55], [41, 12, 56], [54, 11, 57]]) {
        px(rxL, ry, C.brass2); px(rxL, ry - 1, C.brassH);
        px(rxR, ry, C.brass2); px(rxR, ry - 1, C.brassH);
      }
    }, C.K, 1);

    // Subtle glints & sparkles on top arabesque crest
    twinkle(f, 6, 34, 8, C.sparkY);
    twinkle(f, 22, 23, 14, C.sparkB);
    twinkle(f, 36, 46, 13, C.sparkB);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baker_wire_rack_shelf_16bit;
},
function(){
const singapore_kaya_toast_16bit = (() => {
  // 緑のジャムとバターのカヤトースト　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = [];
  const post = [];
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    plate0: rgb("#8998ac"),
    plate1: rgb("#b8c6d8"),
    plate2: rgb("#dfe7f0"),
    plate3: rgb("#f6f9fd"),
    plateW: rgb("#ffffff"),
    rimG: rgb("#2d7a58"),
    rimG2: rgb("#4ea878"),
    crust0: rgb("#5c2812"),
    crust1: rgb("#8a4218"),
    crust2: rgb("#b56224"),
    crust3: rgb("#d88636"),
    toast0: rgb("#9e5a20"),
    toast1: rgb("#c98236"),
    toast2: rgb("#e6a952"),
    toast3: rgb("#f6cb76"),
    toastH: rgb("#fde4a2"),
    crumb0: rgb("#d8b982"),
    crumb1: rgb("#efdaab"),
    crumb2: rgb("#fbf0cc"),
    kaya0: rgb("#164a30"),
    kaya1: rgb("#247448"),
    kaya2: rgb("#3ca462"),
    kaya3: rgb("#6cd080"),
    kayaH: rgb("#baf2b8"),
    but0: rgb("#b88828"),
    but1: rgb("#e0b844"),
    but2: rgb("#f5db76"),
    but3: rgb("#fdf0a8"),
    butW: rgb("#fffbe0"),
    mistEdge: rgb("#b8adbe"),
    mistFill: rgb("#fffdf7"),
    sparkY: rgb("#ffe875"),
    sparkW: rgb("#ffffff"),
    shad: rgb("#846e78"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 14 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed) * 1.4);
      const sy = Math.round(y - k);
      mist.push([sx, sy]);
      mist.push([sx + 1, sy]);
    }
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    if (r < 1) return;
    post.push([x, y, C.sparkW]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.sparkW;
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawToastHalf(ox, oy, f, sheenShift) {
    // Back sandwich slice triangle
    part(() => {
      // Bottom crust underside
      poly([[ox, oy + 17], [ox + 34, oy + 10], [ox + 34, oy + 15], [ox, oy + 22]], C.crust1);
      line(ox + 1, oy + 20, ox + 33, oy + 13, C.crust0, 1);
      // Lower crumb edge cut face
      poly([[ox, oy + 14], [ox + 34, oy + 7], [ox + 34, oy + 12], [ox, oy + 19]], C.crumb1);
      for (let x = ox + 2; x < ox + 33; x += 4) px(x, oy + 15 - Math.floor((x - ox) * 7 / 34), C.crumb0);
      // Side crust vertical left/right
      line(ox, oy + 14, ox, oy + 21, C.crust1, 1);
    }, C.K, 1);

    // Vivid jade-green kaya jam layer oozing in wavy ribbon
    part(() => {
      poly([[ox - 1, oy + 12], [ox + 35, oy + 5], [ox + 35, oy + 10], [ox - 1, oy + 17]], C.kaya1);
      // oozing drips along cut edge
      for (let i = 0; i < 6; i++) {
        const dx = ox + 4 + i * 5;
        const dy = oy + 16 - Math.floor(i * 5 * 7 / 36);
        oval(dx, dy + 1, 2.2, 1.4, C.kaya2);
        px(dx - 1, dy, C.kaya3);
      }
      // top green highlight ridge
      line(ox, oy + 12, ox + 34, oy + 5, C.kaya3, 1);
      line(ox + 1, oy + 14, ox + 33, oy + 7, C.kaya2, 1);
      // dark jam shadow under top slice
      line(ox, oy + 11, ox + 34, oy + 4, C.kaya0, 1);
      // glistening specular dots on jade kaya jam
      px(ox + 8, oy + 13, C.kayaH);
      px(ox + 23, oy + 9, C.kayaH);
    }, C.K, 1);

    // Thick rich slab of salted butter poking out in front!
    part(() => {
      const bx = ox + 10, by = oy + 8;
      // Front side of thick butter slab
      poly([[bx, by + 3], [bx + 15, by], [bx + 15, by + 5], [bx, by + 8]], C.but1);
      // Right darker face
      poly([[bx + 15, by], [bx + 19, by - 3], [bx + 19, by + 2], [bx + 15, by + 5]], C.but0);
      // Top glossy butter face
      poly([[bx, by + 3], [bx + 4, by - 1], [bx + 19, by - 3], [bx + 15, by]], C.but3);
      // subtle sheen glide across butter
      const gx = bx + ((f + sheenShift) % 24) * 0.9 - 2;
      for (let j = -1; j <= 5; j++) {
        const pxX = Math.round(gx - j * 0.6);
        const pxY = Math.round(by + j);
        if (pxX >= bx + 1 && pxX <= bx + 16 && pxY >= by - 1 && pxY <= by + 6) {
          px(pxX, pxY, C.butW);
        }
      }
      // top crisp white specular
      line(bx + 2, by + 1, bx + 9, by, C.butW, 1);
      px(bx + 1, by + 4, C.but2);
    }, C.K, 1);

    // Top toasted golden bread triangle
    part(() => {
      // Front toasted crumb face edge
      poly([[ox, oy + 9], [ox + 35, oy + 2], [ox + 35, oy + 6], [ox, oy + 13]], C.crumb2);
      for (let i = 0; i < 9; i++) {
        const cx = ox + 2 + i * 4;
        const cy = oy + 11 - Math.floor(i * 4 * 7 / 35);
        px(cx, cy, C.crumb0);
      }
      // Top golden-brown triangular face
      const apexX = ox + 9, apexY = oy - 8;
      poly([[ox, oy + 9], [apexX, apexY], [ox + 35, oy + 2]], (x, y) => {
        return C.toast2;
      });
      // Paint toasted surface gradient & blistered golden-brown grill texture
      for (let y = apexY; y <= oy + 9; y++) {
        for (let x = ox; x <= ox + 35; x++) {
          const i = y * N + x;
          if (!temp[i]) continue;
          // Exclude front crumb strip
          const edgeY = oy + 9 - (x - ox) * 7 / 35;
          if (y > edgeY) continue;
          const dLeft = (x - ox) * (apexY - (oy + 9)) - (y - (oy + 9)) * (apexX - ox);
          const dist = Math.abs(dLeft) / 18;
          let col = C.toast2;
          if (y < apexY + 4 || dist < 1.4 || x > ox + 31) col = C.toast1;
          else if ((x + y * 2) % 7 === 0) col = C.toast1;
          else if ((x * 3 + y) % 9 === 0) col = C.toast3;
          // crisp toast diagonal stripe marks
          const diag = (x + y * 1.4) % 9;
          if (diag >= 0 && diag < 1.5 && y > apexY + 2 && x > ox + 4 && x < ox + 30) col = C.toast0;
          if (y < apexY + 6 && x < apexX + 6 && x > ox + 3) col = C.toast3;
          temp[i] = col;
        }
      }
      // Toasted dark crust edges along the two outer triangle sides
      line(ox, oy + 9, apexX, apexY, C.crust1, 2);
      line(ox + 1, oy + 8, apexX + 1, apexY + 1, C.crust2, 1);
      line(apexX, apexY, ox + 35, oy + 2, C.crust1, 2);
      line(apexX + 1, apexY + 1, ox + 34, oy + 3, C.crust3, 1);
      // Warm corner highlight on toast top
      px(ox + 12, oy - 3, C.toastH);
      px(ox + 13, oy - 2, C.toastH);
      px(ox + 11, oy - 1, C.toast3);
    }, C.K, 1);
  }

  function art(f) {
    // Classic white porcelain cafe saucer plate with subtle jade rim stripe
    part(() => {
      oval(34, 49, 25, 10, C.plate1);
      oval(34, 47, 25, 9, C.plate2);
      oval(34, 47, 20, 6.5, C.plate1);
      oval(34, 46.5, 19, 5.5, C.plate3);
      // Subtle jade-green cafe border stripe echoing kaya jam
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const rx = 34 + Math.cos(a) * 22.8;
        const ry = 47 + Math.sin(a) * 7.6;
        if (Math.sin(a) > -0.2) px(rx, ry, C.rimG2);
        else px(rx, ry, C.rimG);
      }
      // Crisp specular shine along plate front lip
      line(16, 52, 26, 55, C.plateW, 1);
      line(45, 54, 52, 51, C.plateW, 1);
      // Soft shadow beneath toast
      oval(33, 47, 17, 5, C.plate0);
    }, C.K, 1);

    // Back kaya toast slice nestled higher behind
    drawToastHalf(20, 25, f, 12);
    // Front hero kaya toast slice overlapping proudly
    drawToastHalf(11, 32, f, 0);

    // Tiny golden toasted crumbs on the saucer
    for (const [cx, cy, c] of [[15, 51, C.crust2], [18, 53, C.toast2], [50, 50, C.crust2], [47, 52, C.toast3]]) {
      px(cx, cy, c);
    }

    // Warm animated opaque steam rising gently from the hot toast
    steam(21, 22, 14, f, 0);
    steam(33, 19, 15, f, 2);
    steam(46, 22, 12, f, 4);

    // Twinkles on the glossy butter slab & jade kaya jam
    twinkle(f, 8, 28, 40, C.sparkY);
    twinkle(f, 30, 38, 33, C.sparkY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    mist.length = 0;
    post.length = 0;
    art(f);
    // Composite mist with soft opaque warm border
    for (const [x, y] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 2 && ny >= 2 && nx < N - 2 && ny < N - 2 && !main[ny * N + nx]) {
          main[ny * N + nx] = C.mistEdge;
        }
      }
    }
    for (const [x, y] of mist) {
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) main[y * N + x] = C.mistFill;
    }
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) main[y * N + x] = c;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return singapore_kaya_toast_16bit;
},
function(){
const clockmaker_gable_shop_16bit = (() => {
  // 大きな歯車看板の時計修理店　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    roof0: rgb("#631620"),
    roof1: rgb("#96222c"),
    roof2: rgb("#c43638"),
    roof3: rgb("#e65848"),
    roofH: rgb("#ff8b73"),
    wall0: rgb("#b89e7c"),
    wall1: rgb("#d9c29e"),
    wall2: rgb("#f0dfb8"),
    wall3: rgb("#fbf2d6"),
    trim0: rgb("#3b2318"),
    trim1: rgb("#5c3622"),
    trim2: rgb("#804e32"),
    trim3: rgb("#a66e46"),
    stone0: rgb("#524c58"),
    stone1: rgb("#766f7c"),
    stone2: rgb("#9c95a2"),
    stone3: rgb("#c0b9c4"),
    door0: rgb("#422014"),
    door1: rgb("#6b361e"),
    door2: rgb("#914e2a"),
    door3: rgb("#b56c3c"),
    win0: rgb("#202e44"),
    win1: rgb("#345478"),
    win2: rgb("#f0aa42"),
    win3: rgb("#ffe078"),
    winW: rgb("#fff8d4"),
    gold0: rgb("#6e3e0c"),
    gold1: rgb("#a86a14"),
    gold2: rgb("#dca024"),
    gold3: rgb("#f6c848"),
    goldH: rgb("#fff19e"),
    goldW: rgb("#ffffff"),
    chim0: rgb("#6a2824"),
    chim1: rgb("#9a3e34"),
    chim2: rgb("#c45b48"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawGear(cx, cy, ang) {
    // Bold golden gear mounted on gable facade spinning steadily!
    part(() => {
      const teeth = 8;
      const rOut = 10.6, rMid = 7.9, rIn = 5.4, rHub = 2.4;
      for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
        for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r > rOut + 0.4) continue;
          const a = Math.atan2(dy, dx) - ang;
          // 8 crisp gear teeth
          const wave = Math.cos(a * teeth);
          const inTooth = r <= rOut && r >= rMid - 0.5 && wave > 0.25;
          const inRim = r <= rMid && r >= rIn;
          // 4 spinning spokes connecting rim to hub
          const spokeWave = Math.abs(Math.sin(a * 2));
          const inSpoke = r < rIn && r > rHub - 0.5 && spokeWave < 0.34;
          const inHub = r <= rHub + 0.4;
          if (!inTooth && !inRim && !inSpoke && !inHub) continue;
          // Upper-left metallic gold directional shading
          const l = (-0.58 * dx - 0.62 * dy) / rOut;
          let col = C.gold2;
          if (inHub && r <= 1.2) col = C.trim1;
          else if (l > 0.42) col = C.goldH;
          else if (l > 0.12) col = C.gold3;
          else if (l < -0.35) col = C.gold0;
          else if (l < -0.1) col = C.gold1;
          // Subtle inner rim groove
          if (Math.abs(r - rIn - 0.6) < 0.5 && l <= 0.35) col = C.gold1;
          // Bright specular dot gliding near upper-left tooth edge
          if (r >= rMid - 0.4 && r <= rOut - 0.5 && l > 0.55) col = C.goldW;
          px(x, y, col);
        }
      }
      // Subtle asymmetric rotating brass rivet pin so 360° spin reads clearly!
      const rx = cx + Math.cos(ang) * 6.5;
      const ry = cy + Math.sin(ang) * 6.5;
      px(rx, ry, C.goldW);
      px(rx, ry + 1, C.gold0);
    }, C.K, 1);
  }

  function art(f) {
    const ang = (f / 48) * Math.PI * 2;
    const warmPulse = (Math.sin(ang) + 1) * 0.5;

    // Small brick chimney on left roof slope
    part(() => {
      rect(14, 13, 8, 12, C.chim1);
      rect(14, 13, 3, 12, C.chim2);
      rect(19, 13, 3, 12, C.chim0);
      // Brick courses
      line(14, 16, 21, 16, C.chim0, 1);
      line(14, 19, 21, 19, C.chim0, 1);
      line(14, 22, 21, 22, C.chim0, 1);
      // Stone chimney cap
      rect(13, 11, 10, 3, C.stone2);
      rect(13, 11, 10, 1, C.stone3);
      rect(13, 13, 10, 1, C.stone0);
    }, C.K, 1);

    // Cream stucco cottage wall body & gable triangle
    part(() => {
      const wallPts = [[13, 31], [34, 10], [55, 31], [55, 58], [13, 58]];
      poly(wallPts, C.wall2);
      // Left upper sunlit cream highlight
      for (let y = 12; y <= 55; y++) {
        const halfW = y < 31 ? (y - 10) : 21;
        for (let x = 34 - halfW; x <= 34 - halfW + 5; x++) {
          if (x >= 14 && temp[y * N + x]) px(x, y, C.wall3);
        }
        // Subtle shadow on right wall edge
        for (let x = 34 + halfW - 4; x <= 34 + halfW; x++) {
          if (x <= 54 && temp[y * N + x]) px(x, y, C.wall1);
        }
      }
      // Cast shadow under eaves overhang
      line(14, 31, 34, 11, C.wall0, 2);
      line(54, 31, 34, 11, C.wall0, 2);
      line(14, 33, 54, 33, C.wall0, 1);
      // Gentle plaster texture flecks
      for (const [tx, ty] of [[18, 37], [48, 39], [23, 27], [44, 29], [16, 46], [51, 47]]) {
        px(tx, ty, C.wall1); px(tx + 1, ty, C.wall3);
      }
      // Cozy horizontal timber framing beam & corner posts
      rect(13, 36, 43, 3, C.trim1);
      rect(13, 36, 43, 1, C.trim3);
      rect(13, 36, 3, 22, C.trim1);
      rect(13, 36, 1, 22, C.trim2);
      rect(53, 36, 3, 22, C.trim1);
      rect(55, 36, 1, 22, C.trim0);
      // Base stone foundation row
      rect(12, 54, 45, 6, C.stone1);
      rect(12, 54, 45, 1, C.stone3);
      rect(12, 59, 45, 1, C.stone0);
      for (let x = 13; x < 55; x += 6) {
        oval(x + 2, 56.5, 2.4, 1.8, (x / 6) % 2 ? C.stone2 : C.stone1);
        px(x + 1, 55, C.stone3);
      }
    }, C.K, 1);

    // Steep red-tiled gable roof framing the cream wall
    part(() => {
      // Left thick bargeboard roof slope
      const roofL = [[34, 6], [8, 32], [13, 35], [34, 14]];
      const roofR = [[34, 6], [60, 32], [55, 35], [34, 14]];
      poly(roofL, C.roof2);
      poly(roofR, C.roof1);
      // Horizontal scalloped roof shingle rows across both slopes
      for (let row = 0; row < 5; row++) {
        const y = 10 + row * 5;
        const xOuterL = Math.max(9, 34 - row * 5 - 3);
        const xOuterR = Math.min(59, 34 + row * 5 + 3);
        for (let x = xOuterL; x <= 33; x++) {
          if (temp[y * N + x]) px(x, y, row === 0 ? C.roofH : C.roof3);
          if (temp[(y + 2) * N + x]) px(x, y + 2, C.roof0);
          if ((x - xOuterL) % 4 === 0 && temp[(y + 1) * N + x]) px(x, y + 1, C.roof1);
        }
        for (let x = 35; x <= xOuterR; x++) {
          if (temp[y * N + x]) px(x, y, C.roof2);
          if (temp[(y + 2) * N + x]) px(x, y + 2, C.roof0);
          if ((x - 35) % 4 === 0 && temp[(y + 1) * N + x]) px(x, y + 1, C.roof0);
        }
      }
      // Roof ridge peak cap
      rect(32, 6, 5, 5, C.roof3);
      px(34, 6, C.roofH);
      px(33, 7, C.roofH);
      // Crisp wooden fascia edge highlight under roof rim
      line(11, 33, 34, 10, C.trim2, 1);
      line(57, 33, 34, 10, C.trim1, 1);
    }, C.K, 1);

    // Cozy shop display bay on left + arched wooden door on right
    part(() => {
      // Glowing display paned glass on left lower wall
      rect(18, 41, 14, 12, C.trim1);
      rect(20, 43, 10, 8, warmPulse > 0.4 ? C.win3 : C.win2);
      // Subtle top glass shade
      rect(20, 43, 10, 2, C.win2);
      // Tiny pocket watch silhouette displayed inside shop!
      oval(25, 47, 2.5, 2.5, C.winW);
      px(25, 47, C.K); px(25, 46, C.K); px(26, 47, C.K);
      // Mullion crossbars
      rect(24, 43, 1, 8, C.trim0);
      rect(20, 47, 10, 1, C.trim0);
      // Sill ledge beneath shop bay
      rect(17, 52, 16, 2, C.stone3);
      rect(17, 53, 16, 1, C.stone0);
    }, C.K, 1);

    // Arched oak shop door on right lower wall
    part(() => {
      oval(43, 45, 5.5, 5.5, C.door1);
      rect(37, 45, 12, 11, C.door1);
      // Inner door planks & highlights
      rect(39, 43, 3, 13, C.door2);
      rect(43, 42, 3, 14, C.door1);
      line(42, 42, 42, 55, C.door0, 1);
      line(46, 43, 46, 55, C.door0, 1);
      // Tiny round door peep-glass
      oval(43, 46, 1.8, 1.8, C.win3);
      px(42, 45, C.winW);
      // Brass doorknob
      px(40, 50, C.goldH);
      px(40, 51, C.gold1);
      // Little wooden arch trim top
      px(40, 41, C.door3); px(42, 40, C.door3);
    }, C.K, 1);

    // Dark recessed mount plate behind golden gear sign
    part(() => {
      oval(34, 25, 4.5, 4.5, C.trim1);
      oval(34, 25, 3, 3, C.trim0);
    }, C.K, 1);

    // Small golden roof eaves hanging bracket dot
    part(() => {
      rect(33, 14, 3, 4, C.trim1);
      px(34, 15, C.gold2);
    }, C.K, 1);

    // Subtle brick chimney smoke puffs curling upward gently!
    for (let k = 0; k < 3; k++) {
      const p = ((f / 48) + k * 0.33) % 1;
      const sx = 18 + Math.sin(p * Math.PI * 2 + k) * 1.4 - p * 1.5;
      const sy = 10 - p * 6.5;
      if (sy >= 4 && sy <= 11) {
        oval(sx, sy, 1.3 + p * 0.6, 1.0 + p * 0.4, p > 0.6 ? C.wall3 : C.stone3);
      }
    }

    // HUGE HERO GOLDEN GEAR SIGN rotating smoothly at constant speed!
    drawGear(34, 25, ang);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_gable_shop_16bit;
},
function(){
const pendulum_lissajous_sand_16bit = (() => {
  // 八の字を描くリサージュ振り子　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    wood0: rgb("#422216"),
    wood1: rgb("#6b3822"),
    wood2: rgb("#965432"),
    wood3: rgb("#bd784a"),
    brass0: rgb("#784814"),
    brass1: rgb("#b87c24"),
    brass2: rgb("#e6b640"),
    brassH: rgb("#fff09c"),
    cord0: rgb("#8a7d72"),
    cord1: rgb("#c4b8a6"),
    cordH: rgb("#efe8d8"),
    tray0: rgb("#1d1a2c"),
    tray1: rgb("#2d2842"),
    tray2: rgb("#403a5c"),
    sandDim: rgb("#5b4f78"),
    trail0: rgb("#7a4a9e"),
    trail1: rgb("#d46a34"),
    trail2: rgb("#f5ae38"),
    trail3: rgb("#ffea82"),
    trailW: rgb("#ffffff"),
    red0: rgb("#681020"),
    red1: rgb("#a61c2e"),
    red2: rgb("#db3642"),
    red3: rgb("#ff6e6a"),
    redW: rgb("#ffe0dc"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function lissajous(t) {
    // Figure-8 infinity curve projected cleanly on the dark oval tray
    return [34 + Math.sin(t) * 16.5, 48 + Math.sin(t * 2) * 5.2];
  }

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const [tipX, tipY] = lissajous(phase);

    // Subtle back-frame wooden stand supports
    part(() => {
      rect(11, 10, 3, 40, C.wood1);
      rect(11, 10, 1, 40, C.wood2);
      rect(54, 10, 3, 40, C.wood0);
      rect(55, 10, 1, 40, C.wood1);
    }, C.K, 1);

    // Dark velvet/sand tray oval with rich wooden frame
    part(() => {
      // Lower wooden rim skirt
      oval(34, 51, 25, 9.5, C.wood0);
      oval(34, 49, 25, 9.5, C.wood1);
      oval(34, 48.5, 24.5, 9, C.wood2);
      // Dark indigo-slate sand bed inside
      oval(34, 48, 21.5, 7.2, C.tray1);
      oval(34, 48, 20.5, 6.4, C.tray0);
      // Subtle rim highlight along left/bottom edge
      for (let i = 0; i <= 32; i++) {
        const a = 0.25 + (i / 32) * 2.6;
        px(34 + Math.cos(a) * 24, 49 + Math.sin(a) * 9, C.wood3);
      }
      // Subtle brass corner corner-studs on front lip
      px(34, 57, C.brass2);
      px(33, 57, C.brass1);
      px(17, 54, C.brass2);
      px(51, 54, C.brass2);
    }, C.K, 1);

    // Complete recessed faint infinity groove + glowing luminous chasing sand trail
    const steps = 96;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const [x, y] = lissajous(t);
      px(x, y, C.sandDim);
    }
    // Luminous golden trail stretching smoothly behind the red bob tip
    const trailLen = 40;
    for (let i = trailLen; i >= 0; i--) {
      const t = phase - (i / steps) * Math.PI * 2 * 1.15;
      const [x, y] = lissajous(t);
      const frac = 1 - i / trailLen;
      let col = C.trail0;
      if (frac > 0.88) col = C.trailW;
      else if (frac > 0.62) col = C.trail3;
      else if (frac > 0.34) col = C.trail2;
      else if (frac > 0.14) col = C.trail1;
      px(x, y, col);
      if (frac > 0.45) {
        px(x + 1, y, frac > 0.82 ? C.trail3 : C.trail2);
        px(x, y + 1, C.trail1);
      }
    }
    // Tiny sparkle flecks trailing gently behind the stylus tip
    const [sp1x, sp1y] = lissajous(phase - 0.15);
    const [sp2x, sp2y] = lissajous(phase - 0.45);
    if (f % 4 < 2) px(sp1x, sp1y - 1, C.trailW);
    if (f % 6 < 3) px(sp2x - 1, sp2y - 1, C.trail3);

    // Top horizontal wooden crossbar beam with brass mount hooks
    part(() => {
      rect(8, 8, 52, 5, C.wood1);
      rect(8, 8, 52, 1, C.wood3);
      rect(8, 9, 52, 1, C.wood2);
      rect(8, 12, 52, 1, C.wood0);
      // Decorative brass end caps
      rect(8, 7, 4, 7, C.brass1);
      rect(8, 7, 2, 7, C.brass2);
      px(9, 8, C.brassH);
      rect(56, 7, 4, 7, C.brass1);
      rect(56, 7, 2, 7, C.brass2);
      px(57, 8, C.brassH);
      // Two top brass string anchor rings
      for (const hx of [20, 48]) {
        oval(hx, 14, 2, 2, C.brass1);
        px(hx - 1, 13, C.brassH);
      }
    }, C.K, 1);

    // Y-shaped suspension string flexing smoothly with the bob!
    const knotX = 34 + (tipX - 34) * 0.42;
    const knotY = 23 + Math.sin(phase * 2) * 1.2;
    const bobX = tipX;
    const bobY = tipY - 6;

    part(() => {
      line(20, 14, knotX, knotY, C.cord1, 1);
      line(48, 14, knotX, knotY, C.cord1, 1);
      line(knotX, knotY, bobX, bobY - 3, C.cordH, 1);
      // Small sliding brass knot adjuster ring at the Y junction
      oval(knotX, knotY, 2.2, 2.2, C.brass2);
      px(knotX - 1, knotY - 1, C.brassH);
      px(knotX + 1, knotY + 1, C.brass0);
    }, C.K, 1);

    // Small gleaming RED weighted pendulum bob swinging above the glowing sand!
    part(() => {
      // Brass cap ring at top of bob
      oval(bobX, bobY - 3.5, 2.2, 1.3, C.brass2);
      px(bobX - 1, bobY - 4, C.brassH);
      // Conical-round glossy red weight body
      oval(bobX, bobY, 4.2, 3.6, C.red2);
      // Rounded lower shading toward sharp writing tip
      line(bobX - 3, bobY + 2, bobX, tipY - 1, C.red0, 1);
      line(bobX + 3, bobY + 2, bobX, tipY - 1, C.red0, 1);
      line(bobX - 2, bobY + 1, bobX, tipY - 1, C.red1, 1);
      line(bobX + 1, bobY + 1, bobX, tipY - 1, C.red2, 1);
      // Upper-left specular gloss
      oval(bobX - 1.4, bobY - 1.2, 1.3, 1.1, C.red3);
      px(bobX - 2, bobY - 2, C.redW);
      // Fine glowing brass tip contacting the glowing infinity curve
      px(tipX, tipY - 1, C.brassH);
      px(tipX, tipY, C.trailW);
    }, C.K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pendulum_lissajous_sand_16bit;
},
function(){
const marionette_carver_elder_16bit = (() => {
  // 木偶の顔を彫る優しい人形職人　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    hair0: rgb("#9aa2b4"),
    hair1: rgb("#c4cad8"),
    hair2: rgb("#e6eaf2"),
    hairW: rgb("#ffffff"),
    skin0: rgb("#cc886a"),
    skin1: rgb("#eba888"),
    skin2: rgb("#fcc9ac"),
    skinH: rgb("#ffe4cf"),
    cheek: rgb("#f08882"),
    shirt0: rgb("#c4b299"),
    shirt1: rgb("#e2d4bc"),
    shirt2: rgb("#f5ecd8"),
    apron0: rgb("#422214"),
    apron1: rgb("#6b3820"),
    apron2: rgb("#91502e"),
    apron3: rgb("#b87042"),
    stitch: rgb("#e6c48a"),
    brass0: rgb("#8a5c14"),
    brass1: rgb("#e0ac34"),
    brassH: rgb("#fff2a6"),
    pants0: rgb("#2d3242"),
    pants1: rgb("#444c62"),
    boot0: rgb("#2e1810"),
    boot1: rgb("#522c1c"),
    boot2: rgb("#78442a"),
    wood0: rgb("#825026"),
    wood1: rgb("#b67a44"),
    wood2: rgb("#dca668"),
    woodH: rgb("#f5d49c"),
    pupRed: rgb("#c43640"),
    pupRedH: rgb("#ec6464"),
    steel0: rgb("#6c7a8e"),
    steel1: rgb("#a6b6cc"),
    steel2: rgb("#dde8f5"),
    steelW: rgb("#ffffff"),
    spec: rgb("#eef6ff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 0.8);
    const headBob = Math.round(Math.sin(t - 0.5) * 0.9);
    const blink = f >= 34 && f <= 37;
    const armAng = Math.sin(t * 2) * 0.65 - 0.25; // puppet arm waves up & down gently!
    const toolTilt = Math.sin(t * 2 + 0.6) * 1.6;
    const cx = 36;

    // Boots & legs
    part(() => {
      rect(cx - 8, 52, 6, 5, C.pants1);
      rect(cx + 2, 52, 6, 5, C.pants0);
      oval(cx - 6, 58, 4.5, 2.8, C.boot1);
      line(cx - 9, 57, cx - 5, 56, C.boot2, 1);
      oval(cx + 5, 58, 4.5, 2.8, C.boot1);
      line(cx + 3, 57, cx + 6, 56, C.boot2, 1);
    }, C.K, 1);

    // Cream shirt torso & brown leather craftsman apron
    part(() => {
      // Cream shirt shoulders & sleeves
      oval(cx, 41 + bob, 11.5, 9, C.shirt1);
      oval(cx - 2, 39 + bob, 8.5, 6, C.shirt2);
      // Brown leather apron bib & skirt
      poly([[cx - 7, 36 + bob], [cx + 7, 36 + bob], [cx + 10, 53 + bob], [cx - 10, 53 + bob]], C.apron1);
      rect(cx - 6, 37 + bob, 6, 15, C.apron2);
      line(cx - 6, 37 + bob, cx - 6, 51 + bob, C.apron3, 1);
      line(cx + 9, 39 + bob, cx + 9, 52 + bob, C.apron0, 1);
      // Shoulder straps & brass rivets
      line(cx - 6, 33 + bob, cx - 6, 38 + bob, C.apron2, 2);
      line(cx + 5, 33 + bob, cx + 5, 38 + bob, C.apron1, 2);
      px(cx - 6, 37 + bob, C.brassH);
      px(cx + 6, 37 + bob, C.brass1);
      // Apron front pocket with tiny chisel handle peeking out
      rect(cx - 5, 44 + bob, 9, 6, C.apron2);
      rect(cx - 5, 44 + bob, 9, 1, C.apron3);
      line(cx - 5, 49 + bob, cx + 4, 49 + bob, C.stitch, 1);
      // tiny wooden spare tool peeking from pocket
      rect(cx + 1, 41 + bob, 2, 3, C.wood1);
      px(cx + 1, 41 + bob, C.woodH);
    }, C.K, 1);

    // Warm craftsman head, white hair, mustache, spectacles & kind eyes
    part(() => {
      const hy = 21 + headBob;
      // Back white fluffy hair ears/sides
      oval(cx - 11, hy + 1, 4, 5, C.hair1);
      oval(cx + 11, hy + 1, 4, 5, C.hair0);
      // Face oval
      oval(cx, hy + 2, 10.8, 9.8, C.skin1);
      oval(cx - 1, hy + 1, 9.2, 8.2, C.skin2);
      // Rosy gentle cheeks
      oval(cx - 7, hy + 5, 2.5, 1.5, C.cheek);
      oval(cx + 6, hy + 5, 2.5, 1.5, C.cheek);
      // Warm friendly nose
      oval(cx - 0.5, hy + 4.5, 2, 1.6, C.skin0);
      px(cx - 1, hy + 3.5, C.skinH);
      // Soft silver-white hair crown rounded naturally like a cozy bob
      oval(cx, hy - 5.5, 10.6, 5.8, C.hair2);
      oval(cx - 4, hy - 6.5, 5.8, 3.8, C.hairW);
      oval(cx + 5, hy - 5.5, 5.2, 3.8, C.hair1);
      oval(cx - 9.5, hy - 2.5, 3.8, 3.8, C.hair2);
      oval(cx + 9.5, hy - 2.5, 3.8, 3.8, C.hair1);
      // Bushy cheerful white mustache
      oval(cx - 4, hy + 8, 4.5, 2.2, C.hair2);
      oval(cx + 3, hy + 8, 4.5, 2.2, C.hair1);
      px(cx - 5, hy + 7, C.hairW);
      px(cx + 1, hy + 7, C.hairW);
      // Kind curved smile peeking just under mustache
      line(cx - 2, hy + 10, cx + 1, hy + 10, C.skin0, 1);
      // Warm crinkled eyes & round brass spectacles
      if (blink) {
        line(cx - 7, hy + 2, cx - 3, hy + 2, C.K, 1);
        line(cx + 2, hy + 2, cx + 6, hy + 2, C.K, 1);
      } else {
        // Gentle upturned smiling eyes
        rect(cx - 6, hy + 1, 2, 2, C.K);
        px(cx - 6, hy + 1, C.spec);
        rect(cx + 3, hy + 1, 2, 2, C.K);
        px(cx + 3, hy + 1, C.spec);
      }
      // Round gold glasses frames
      line(cx - 8, hy, cx - 2, hy, C.brass1, 1);
      line(cx - 8, hy + 4, cx - 2, hy + 4, C.brass1, 1);
      line(cx - 8, hy, cx - 8, hy + 4, C.brass0, 1);
      line(cx - 2, hy, cx - 2, hy + 4, C.brass0, 1);
      line(cx + 1, hy, cx + 7, hy, C.brass1, 1);
      line(cx + 1, hy + 4, cx + 7, hy + 4, C.brass1, 1);
      line(cx + 1, hy, cx + 1, hy + 4, C.brass0, 1);
      line(cx + 7, hy, cx + 7, hy + 4, C.brass0, 1);
      line(cx - 2, hy + 2, cx + 1, hy + 2, C.brassH, 1);
      // White eyebrows
      line(cx - 8, hy - 2, cx - 3, hy - 3, C.hairW, 1);
      line(cx + 2, hy - 3, cx + 7, hy - 2, C.hair2, 1);
    }, C.K, 1);

    // Elder's right arm (viewer's right) holding gleaming carving chisel!
    part(() => {
      line(cx + 10, 38 + bob, cx + 15, 42 + bob, C.shirt1, 3);
      line(cx + 10, 38 + bob, cx + 15, 41 + bob, C.shirt2, 1);
      // Warm hand holding chisel
      oval(cx + 14, 43 + bob, 3, 2.5, C.skin2);
      px(cx + 13, 42 + bob, C.skinH);
      // Wooden carving chisel handle held clearly angled outward-upward!
      const hy0 = 42 + bob + Math.round(toolTilt * 0.6);
      line(cx + 13, hy0 + 3, cx + 19, hy0 - 3, C.wood1, 2);
      px(cx + 15, hy0 + 1, C.woodH);
      // Brass ferrule collar
      px(cx + 19, hy0 - 3, C.brass2);
      px(cx + 20, hy0 - 4, C.brassH);
      // Wide gleaming flat steel chisel blade angled unmistakably!
      line(cx + 20, hy0 - 4, cx + 24, hy0 - 9, C.steel1, 2);
      line(cx + 20, hy0 - 5, cx + 23, hy0 - 9, C.steel2, 1);
      px(cx + 24, hy0 - 9, C.steelW);
      px(cx + 23, hy0 - 10, f % 24 < 8 ? C.steelW : C.steel2);
    }, C.K, 1);

    // Elder's left arm (viewer's left) cradling the cute wooden puppet doll!
    part(() => {
      line(cx - 10, 38 + bob, cx - 17, 43 + bob, C.shirt1, 3);
      line(cx - 10, 38 + bob, cx - 16, 42 + bob, C.shirt2, 1);
      oval(cx - 17, 43 + bob, 3, 2.5, C.skin2);
      px(cx - 18, 42 + bob, C.skinH);
    }, C.K, 1);

    // Hero little wooden carved puppet doll held up on his palm!
    const px0 = 18, py0 = 33 + bob;
    part(() => {
      // Puppet legs dangling slightly
      line(px0 - 2, py0 + 8, px0 - 3, py0 + 13, C.wood1, 2);
      line(px0 + 2, py0 + 8, px0 + 3, py0 + 13, C.wood0, 2);
      // Tiny painted red tunic torso
      poly([[px0 - 3, py0 + 2], [px0 + 3, py0 + 2], [px0 + 5, py0 + 9], [px0 - 5, py0 + 9]], C.pupRed);
      line(px0 - 2, py0 + 3, px0 - 3, py0 + 8, C.pupRedH, 1);
      // Round carved wooden head with gentle rosy cheeks
      oval(px0, py0 - 2, 4.6, 4.5, C.wood1);
      oval(px0 - 0.8, py0 - 2.8, 3.6, 3.4, C.wood2);
      px(px0 - 2, py0 - 4.5, C.woodH);
      // Tiny cute painted button eyes & dot smile
      px(px0 - 2, py0 - 2, C.K);
      px(px0 + 1, py0 - 2, C.K);
      px(px0 - 2, py0, C.cheek);
      px(px0 + 1, py0, C.cheek);
      px(px0 - 1, py0, C.wood0);
      // Inner static puppet arm
      line(px0 + 3, py0 + 3, px0 + 6, py0 + 6, C.wood0, 1);
      // Articulated outer wooden puppet arm pivoting smoothly up & down!
      const ax = px0 - 3, ay = py0 + 3;
      const ex = ax - Math.cos(armAng) * 6.8;
      const ey = ay + Math.sin(armAng) * 6.8;
      line(ax, ay, ex, ey, C.wood2, 2);
      px(ax, ay, C.brassH); // tiny brass articulation joint pin!
      px(ex, ey, C.woodH);
    }, C.K, 1);

    // Subtle sparkle when chisel glints or puppet waves peak
    if (f % 24 >= 3 && f % 24 <= 7) {
      const sp = 4 - Math.abs((f % 24) - 5);
      const sx = px0 - 9, sy = py0 - 3;
      px(sx, sy, C.steelW);
      if (sp >= 2) {
        px(sx - 1, sy, C.brassH); px(sx + 1, sy, C.brassH);
        px(sx, sy - 1, C.brassH); px(sx, sy + 1, C.brassH);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marionette_carver_elder_16bit;
}
]);

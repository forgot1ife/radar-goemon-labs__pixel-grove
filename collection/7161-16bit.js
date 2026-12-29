window.pixelBatch("7161-16bit",[
function(){
const brass_soprano_sax_16bit = (() => {
  // 真っ直ぐ伸びる金のソプラノサックス 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const BRASS = [rgb("#593210"), rgb("#8c5616"), rgb("#c48622"), rgb("#eab842"), rgb("#ffe27a"), rgb("#fff8c8")];
  const BORE = [rgb("#1f0f10"), rgb("#3d1d14"), rgb("#633318")];
  const EBON = [rgb("#181624"), rgb("#2e2b42"), rgb("#524d6e")];
  const CORK = [rgb("#784824"), rgb("#a86a3a"), rgb("#d1905a")];
  const PEARL = [rgb("#a8b6cc"), rgb("#dce6f4"), rgb("#ffffff")];
  const NOTE = [rgb("#d99a14"), rgb("#ffdc3c"), rgb("#fff6a8")];
  const W = rgb("#fffef5");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawNote(x, y, kind, size) {
    part(() => {
      if (kind === 0) {
        // 丸い音粒（輝き付き）
        oval(x, y, size, size, (px0, py0, u, v) =>
          (u < -0.2 && v < -0.2) ? NOTE[2] : (v > 0.35 ? NOTE[0] : NOTE[1]));
      } else {
        // 小さな八分音符
        oval(x - 1, y + 2, 2.2, 1.7, (px0, py0, u, v) => v < 0 ? NOTE[2] : NOTE[1]);
        seg(x + 1, y + 2, x + 1, y - 4, NOTE[1]);
        seg(x + 1, y - 4, x + 4, y - 2, NOTE[2]);
        px(x + 3, y - 1, NOTE[1]);
      }
    }, K);
  }
  function star(cx, cy, r) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? NOTE[1] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a * 2) * 1.1;
    // 直管の向き：左下マウスピース -> 右上フレアベル（右上に音粒が弾ける空間を確保）
    const x0 = 10, y0 = 57 + bob;
    const x1 = 44, y1 = 23 + bob;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    // 上左法線
    const nx = -uy, ny = ux;
    const sheenT = (f % 24) / 24;

    // 管体の裏側にあるキーガード＆親指フック
    part(() => {
      const hx = x0 + ux * 29 - nx * 4.5;
      const hy = y0 + uy * 29 - ny * 4.5;
      seg(x0 + ux * 27 - nx * 2, y0 + uy * 27 - ny * 2, hx, hy, BRASS[1]);
      seg(hx, hy, hx + ux * 3 - nx * 1, hy + uy * 3 - ny * 1, BRASS[2]);
      // 右下側の長い連結ロッド
      seg(x0 + ux * 14 - nx * 4, y0 + uy * 14 - ny * 4, x0 + ux * 42 - nx * 5.2, y0 + uy * 42 - ny * 5.2, BRASS[2]);
      for (const s of [16, 23, 30, 37]) {
        seg(x0 + ux * s - nx * 2, y0 + uy * s - ny * 2, x0 + ux * s - nx * 4.6, y0 + uy * s - ny * 4.6, BRASS[1]);
      }
    }, K);

    // メインの直管ボディ＋コルク＋マウスピース＋フレアベル
    part(() => {
      for (let t = 0; t <= L; t += 0.45) {
        const u = t / L;
        const cx = x0 + ux * t, cy = y0 + uy * t;
        // 管の太さ：根元から緩やかに太くなり、最後で大きく朝顔状に広がる！
        let hw = 2.0 + u * 2.1;
        if (u > 0.72) {
          const b = (u - 0.72) / 0.28;
          hw += b * b * 6.8;
        }
        const isMouth = u < 0.14;
        const isCork = u >= 0.14 && u < 0.20;
        const isLig = u >= 0.11 && u < 0.14;
        const sheen = Math.exp(-Math.pow((u - sheenT) * 5.5, 2)) * 0.45;
        for (let w = -hw; w <= hw; w += 0.5) {
          const wn = w / (hw || 1);
          const px0 = cx + nx * w, py0 = cy + ny * w;
          if (isCork) {
            px(px0, py0, wn < -0.25 ? CORK[2] : (wn > 0.35 ? CORK[0] : CORK[1]));
          } else if (isLig) {
            px(px0, py0, wn < -0.2 ? BRASS[4] : (wn > 0.4 ? BRASS[1] : BRASS[2]));
          } else if (isMouth) {
            px(px0, py0, wn < -0.3 ? EBON[2] : (wn > 0.3 ? EBON[0] : EBON[1]));
          } else {
            // 円筒の艶やかな黄金グラデーション
            const spec = Math.exp(-Math.pow((wn + 0.45) * 2.6, 2)) * 0.6;
            const val = 0.28 - wn * 0.35 + spec + sheen;
            const idx = Math.max(0, Math.min(5, Math.floor(val * 6)));
            px(px0, py0, BRASS[idx]);
          }
        }
      }
      // ベル開口部の楕円（暗い内腔＋黄金の縁リング）
      const bx = x1 + ux * 0.5, by = y1 + uy * 0.5;
      for (let ly = -12; ly <= 12; ly++) {
        for (let lx = -12; lx <= 12; lx++) {
          const along = (lx * ux + ly * uy) / 4.2;
          const across = (lx * nx + ly * ny) / 9.8;
          const d = along * along + across * across;
          if (d <= 1.0) {
            if (d > 0.72) {
              px(bx + lx, by + ly, across < 0 ? BRASS[5] : BRASS[3]);
            } else {
              const bidx = d < 0.25 ? 0 : (across > 0 ? 1 : 2);
              px(bx + lx, by + ly, BORE[bidx]);
            }
          }
        }
      }
      // リガチャーのネジ
      const lx = x0 + ux * 6.5 + nx * 2.6;
      const ly = y0 + uy * 6.5 + ny * 2.6;
      px(lx, ly, BRASS[4]); px(lx + 1, ly, BRASS[2]);
    }, K);

    // 管上のキーボタン・真珠母インレイ・連動アーム（リズム良く押される！）
    part(() => {
      const keys = [0.28, 0.36, 0.44, 0.53, 0.61, 0.69];
      keys.forEach((u, i) => {
        const press = ((Math.floor(f / 6) + i) % 6 === 0) ? 1 : 0;
        const kx = x0 + ux * (L * u) + nx * (0.3 - press * 0.8);
        const ky = y0 + uy * (L * u) + ny * (0.3 - press * 0.8);
        // キーカップ
        oval(kx, ky, 2.0, 2.0, (px0, py0, uu, vv) => (uu < 0 && vv < 0) ? BRASS[4] : BRASS[1]);
        // 白い真珠ボタン（押下中はわずかに明るく光る）
        oval(kx, ky, 1.0, 1.0, press ? W : PEARL[1]);
        // 横のトーンホール小カップ
        const tx = kx + nx * 3.1, ty = ky + ny * 3.1;
        px(tx, ty, BRASS[3]);
        px(tx - nx * 0.8, ty - ny * 0.8, BRASS[0]);
      });
      // 上側のメインキートラックバー
      seg(x0 + ux * 15 + nx * 3.6, y0 + uy * 15 + ny * 3.6, x0 + ux * 37 + nx * 4.5, y0 + uy * 37 + ny * 4.5, BRASS[3]);
      // ベル側面の日向ハイライト線と小さな彫刻ドット
      px(x0 + ux * 42 + nx * 1.5, y0 + uy * 42 + ny * 1.5, BRASS[5]);
      px(x0 + ux * 45 + nx * 2.5, y0 + uy * 45 + ny * 2.5, BRASS[5]);
    }, K);

    // ベルから軽やかに飛び出す明るい黄色の音粒たち！
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % P;
      if (t >= 34) continue;
      const p = t / 34;
      const ex = 49 + p * 12 + Math.sin(p * Math.PI * 2 + i) * 1.4;
      const ey = 21 - p * 12 + Math.cos(p * Math.PI * 2 + i) * 1.6;
      if (ex >= 6 && ex <= N - 7 && ey >= 6 && ey <= N - 7) {
        if (i % 2 === 0) drawNote(ex, ey, 0, p < 0.25 ? 1.5 : (p < 0.7 ? 2.2 : 1.4));
        else drawNote(ex, ey, 1, 2);
      }
    }

    // 黄金の管体に光る星きらめき
    const tw = (f - 10 + P) % P;
    if (tw < 8) star(38, 22 + bob, [0, 1, 2, 3, 2, 1, 0, 0][tw]);
    const tw2 = (f - 32 + P) % P;
    if (tw2 < 8) star(25, 39 + bob, [0, 1, 2, 2, 1, 0, 0, 0][tw2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_soprano_sax_16bit;
},
function(){
const bushbaby_galago_leap_16bit = (() => {
  // まんまる瞳のショウガラゴ 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const FUR = [rgb("#5c5a6e"), rgb("#7e7b94"), rgb("#a6a3bd"), rgb("#cbc9de")];
  const CREAM = [rgb("#b8b0b6"), rgb("#dfd9db"), rgb("#fffbf7")];
  const EAR_IN = [rgb("#b87c88"), rgb("#e0a6b0"), rgb("#f7ccd2")];
  const AMBER = [rgb("#78360e"), rgb("#c26e18"), rgb("#f0a82e"), rgb("#ffe070")];
  const NOSE = [rgb("#7a3e48"), rgb("#b86874"), rgb("#e89aa4")];
  const PAW = [rgb("#6a5058"), rgb("#9a7680"), rgb("#c4a0a8")];
  const DUST = rgb("#eae6f0");
  const DUST_E = rgb("#9e99b0");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const l = (-0.5 * ex - 0.65 * ey) / (r || 1);
        const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.6) / 1.45 * ramp.length)));
        px(x, y, ramp[k]);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    // ぴょんと軽やかに弾むジャンプ周期（しゃがみ→ジャンプ→空中耳くるり→着地）
    let jump = 0, sq = 0;
    if (f < 8) {
      // しゃがみ込み
      const t = f / 8;
      sq = Math.sin(t * Math.PI) * 0.14;
      jump = -sq * 8;
    } else if (f < 32) {
      // 軽やかな放物線ジャンプ
      const t = (f - 8) / 24;
      jump = Math.sin(t * Math.PI) * 11;
      sq = Math.sin(t * Math.PI) * -0.09;
    } else if (f < 40) {
      // 着地クッション
      const t = (f - 32) / 8;
      sq = Math.sin(t * Math.PI) * 0.12;
      jump = -sq * 6;
    }
    const cx = 31;
    const cy = 40 - jump;
    const earSwL = Math.sin(a * 2 + 0.3) * 0.28;
    const earSwR = Math.sin(a * 2 + 1.8) * 0.28;
    const tailWag = Math.sin(a * 2 - 0.6) * 4.5;

    // 地面の小さな影・着地ふわっ
    const shW = Math.max(5, 13 - jump * 0.45);
    oval(cx + 1, 58, shW, 2.2, rgb("#8589a3"));
    if (f >= 31 && f < 40) {
      const dt = (f - 31) / 9;
      for (const s of [-1, 1]) {
        const dx = cx + s * (12 + dt * 7);
        const dy = 56 - Math.sin(dt * Math.PI) * 2.5;
        part(() => { px(dx, dy, DUST); if (dt < 0.7) px(dx + s, dy, DUST); }, DUST_E);
      }
    }

    // 長くふわふわした曲がる尻尾（体の背後へS字に美しくカーブ）
    part(() => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const tx = cx + 8 + Math.sin(t * 2.2) * 18 + (t > 0.65 ? -(t - 0.65) * 10 : 0);
        const ty = cy + 6 - Math.pow(t, 0.85) * 23 + Math.sin(t * 3.8 + a) * (1.2 + t * 2.2) + tailWag * t * 0.7;
        pts.push([tx, ty, 2.8 + Math.sin(t * Math.PI) * 1.9]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], FUR);
      }
      // 尻尾の先の濃いふわ色＋丸いクリームハイライト
      oval(pts[16][0], pts[16][1], 3.1, 3.1, (x, y, u, v) => v < -0.2 ? CREAM[1] : FUR[0]);
    }, K);

    // 後ろ足（ジャンプ中は後ろへ伸び、着地で丸く畳む）
    const stretch = Math.max(0, jump) * 0.45;
    part(() => {
      // 奥の後脚
      oval(cx + 8 + stretch * 0.4, cy + 9 + stretch * 0.5, 4.5, 6.2, (x, y, u, v) => FUR[v < 0 ? 1 : 0], -0.4);
      cap(cx + 7, cy + 12, cx + 10 + stretch * 0.5, cy + 17 + stretch * 0.4, 2.5, 1.8, FUR);
      oval(cx + 6 + stretch * 0.3, cy + 17 + stretch * 0.4, 3.8, 1.8, PAW[1]);
    }, K);

    // ふわふわ胴体＋クリーム色のお腹
    part(() => {
      oval(cx + 2, cy + 5, 10.5 + sq * 12, 10.5 - sq * 10, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return FUR[3];
        if (v > 0.45 || u > 0.55) return FUR[0];
        return FUR[1 + (u < 0.25 ? 1 : 0)];
      });
      oval(cx - 2.5, cy + 6.5, 5.5 + sq * 6, 7.2 - sq * 6, (x, y, u, v) =>
        v > 0.45 ? CREAM[0] : (u < 0 ? CREAM[2] : CREAM[1]));
    }, K);

    // 手前の後脚と可愛い前足（ぎゅっと握り手）
    part(() => {
      oval(cx - 4, cy + 9, 5.2, 5.8, (x, y, u, v) => (u < -0.1 && v < -0.1) ? FUR[3] : FUR[2], 0.25);
      oval(cx - 8, cy + 15 + stretch * 0.2, 3.8, 2.0, (x, y, u, v) => v < 0 ? PAW[2] : PAW[1]);
      // 前足（胸の前に可愛く添える）
      cap(cx - 5, cy + 2, cx - 10, cy + 6 - jump * 0.15, 2.8, 2.2, FUR);
      oval(cx - 11, cy + 7 - jump * 0.15, 2.3, 2.0, PAW[2]);
    }, K);

    // 大きな耳（奥の耳＋手前の耳：両方とも頭の上から愛らしく生える！）
    const hx = cx - 4, hy = cy - 8;
    part(() => {
      const ea = 0.42 + earSwR;
      const ex = hx + 7 + Math.sin(ea) * 2.5;
      const ey = hy - 11 + Math.cos(ea) * 1.2;
      oval(ex, ey, 4.8, 7.2, (x, y, u, v) => (v < 0 ? FUR[2] : FUR[1]), ea);
      oval(ex - 0.5, ey + 0.5, 2.8, 4.8, (x, y, u, v) => (v < -0.2 ? EAR_IN[2] : (u > 0.3 ? EAR_IN[0] : EAR_IN[1])), ea);
      px(ex, ey - 1, EAR_IN[0]); px(ex + 1, ey + 1, EAR_IN[0]);
    }, K);
    part(() => {
      const ea = -0.45 + earSwL;
      const ex = hx - 8 + Math.sin(ea) * 2.0;
      const ey = hy - 11 + Math.abs(Math.sin(ea)) * 1.2;
      oval(ex, ey, 5.0, 7.6, (x, y, u, v) => (v < 0 ? FUR[3] : FUR[1]), ea);
      oval(ex + 0.5, ey + 0.5, 3.0, 5.2, (x, y, u, v) => (v < -0.2 ? EAR_IN[2] : (u < -0.3 ? EAR_IN[0] : EAR_IN[1])), ea);
      px(ex - 0.5, ey - 1, EAR_IN[0]); px(ex + 0.5, ey + 1, EAR_IN[0]);
    }, K);

    // 丸くて大きな頭＋眉間の白筋
    part(() => {
      oval(hx, hy, 12.2 + sq * 8, 10.6 - sq * 7, (x, y, u, v) => {
        // 額の中央〜鼻先への明るいクリーム模様
        if (Math.abs(u + 0.18) < 0.2 && v > -0.55 && v < 0.35) return CREAM[2];
        // 頬のふわふわクリーム毛
        if (v > 0.18 && Math.abs(u + 0.25) < 0.65) return u < -0.35 ? CREAM[2] : CREAM[1];
        // 目の周りのやや濃いグレーリング
        if (Math.hypot(u + 0.48, v - 0.0) < 0.38 || Math.hypot(u - 0.18, v - 0.0) < 0.38) return FUR[0];
        if (u < -0.2 && v < -0.3) return FUR[3];
        if (u > 0.5 || v > 0.6) return FUR[0];
        return FUR[2];
      });
      // まんまる大きな琥珀色の瞳！（ショウガラゴ最大の特徴）
      for (const ex0 of [hx - 5.5, hx + 2.2]) {
        oval(ex0, hy + 0.5, 4.1, 4.1, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d < 0.52) return K;
          if (d > 0.85) return AMBER[0];
          return v > 0.2 ? AMBER[3] : (u < 0 ? AMBER[2] : AMBER[1]);
        });
        // きらきら大きな白いキャッチライト
        oval(ex0 - 1.3, hy - 1.0, 1.2, 1.2, W);
        px(ex0 + 1.3, hy + 1.8, W);
      }
      // 小さなピンクの鼻＆にっこり口元
      oval(hx - 2.0, hy + 4.3, 1.8, 1.2, (x, y, u, v) => v < 0 ? NOSE[2] : NOSE[1]);
      px(hx - 2.0, hy + 5.5, K);
      px(hx - 3.5, hy + 5.9, K);
      px(hx - 0.5, hy + 5.9, K);
    }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bushbaby_galago_leap_16bit;
},
function(){
const wooden_stamp_carousel_16bit = (() => {
  // 回転する木製ハンコ立てツリー 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const WOOD = [rgb("#452616"), rgb("#6e3f22"), rgb("#965b32"), rgb("#c2804a"), rgb("#e0a66c")];
  const BRASS = [rgb("#7d4f16"), rgb("#c28624"), rgb("#f0c04a"), rgb("#fff0a2")];
  const RUB = [rgb("#9c4448"), rgb("#cf6c6e"), rgb("#ed9896")];
  // 8個のスタンプのカラフルな柄トップ色
  const CAPS = [
    [rgb("#8c1e2e"), rgb("#d63a48"), rgb("#ff8588")],
    [rgb("#1c5b6e"), rgb("#2e9eb2"), rgb("#7ee0ec")],
    [rgb("#8f5e14"), rgb("#d69828"), rgb("#ffe070")],
    [rgb("#2a3a7d"), rgb("#4864c8"), rgb("#90acff")],
    [rgb("#266038"), rgb("#42a65a"), rgb("#8ce898")],
    [rgb("#8f3250"), rgb("#d8567e"), rgb("#ffa2ba")],
    [rgb("#522f78"), rgb("#8654ba"), rgb("#c496f5")],
    [rgb("#964218"), rgb("#df722e"), rgb("#ffba78")]
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawStamp(x, y, z, col, hx, hy) {
    // 角度による横幅の遠近表現
    const w = Math.max(2.0, 2.8 + (z + 1) * 0.9);
    const sy = y + 3;
    // 真鍮のフック棒
    part(() => {
      seg(hx, hy, x, sy - 1, BRASS[z > 0 ? 2 : 1]);
      px(x, sy - 1, BRASS[3]);
    }, K);
    // 小さな四角木製スタンプ＋色付き持ち手頭＋ピンクゴム印面
    part(() => {
      const iw = Math.round(w * 2);
      const sx = Math.round(x - iw / 2);
      // 色付きの丸ツマミ持ち手
      rect(sx + 1, sy, Math.max(2, iw - 2), 3, col[1]);
      px(sx + 1, sy, col[2]);
      if (iw > 4) px(sx + iw - 2, sy + 2, col[0]);
      // 木製の四角台座ブロック
      rect(sx, sy + 3, iw, 6, WOOD[2]);
      rect(sx, sy + 3, Math.max(1, iw >> 1), 5, WOOD[3]);
      rect(sx + iw - 1, sy + 3, 1, 6, WOOD[0]);
      // 印面の横ライン
      rect(sx, sy + 4, iw, 1, WOOD[4]);
      // 底のピンクのラバー印面パッド
      rect(sx, sy + 9, iw, 2, RUB[1]);
      px(sx, sy + 9, RUB[2]);
      px(sx + iw - 1, sy + 10, RUB[0]);
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 34;

    // 8個のスタンプ座標を計算
    const rx = 21, ry = 5.5, wy = 24;
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const ang = a + i * Math.PI / 4;
      const hx = cx + Math.cos(ang) * rx;
      const hy = wy + Math.sin(ang) * ry;
      const z = Math.sin(ang);
      const sway = Math.sin(a * 2 + i * 0.9) * 0.7;
      stamps.push({ hx, hy, x: hx + sway, y: hy + 1, z, col: CAPS[i], ang });
    }

    // 円形の木製ペデスタル台座
    part(() => {
      // 台座の厚み（円柱側壁）
      for (let dy = 5; dy >= 0; dy--) {
        oval(cx, 53 + dy, 19, 6.2, (x, y, u, v) => {
          const grain = ((Math.round(x + dy * 0.3) % 5) === 0) ? -0.35 : 0;
          const l = -0.35 * u + grain;
          return WOOD[l > 0.12 ? 2 : (l > -0.22 ? 1 : 0)];
        });
      }
      // 台座上面（年輪の艶）
      oval(cx, 52, 19, 6.0, (x, y, u, v) => {
        const ring = Math.sin(Math.hypot(u, v) * 14) > 0.5 ? 0.12 : 0;
        const l = -0.3 * u - 0.5 * v + ring;
        return WOOD[l > 0.28 ? 4 : (l > 0.05 ? 3 : (l > -0.2 ? 2 : 1))];
      });
      // 台座中央の真鍮リング座
      oval(cx, 51, 6.5, 2.3, (x, y, u, v) => BRASS[u < -0.1 ? 3 : (u > 0.35 ? 0 : 2)]);
    }, K);

    // 奧側半分（z < 0）のスタンプを描く
    const back = stamps.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawStamp(s.x, s.y, s.z, s.col, s.hx, s.hy);

    // 奥側スポークと輪の後ろ半分
    part(() => {
      // 後ろ半分の木製リング
      for (let i = 0; i <= 40; i++) {
        const ang = Math.PI + i * Math.PI / 40;
        const x = cx + Math.cos(ang) * rx;
        const y = wy + Math.sin(ang) * ry;
        rect(x - 1, y - 1, 2, 3, Math.cos(ang) < 0 ? WOOD[2] : WOOD[1]);
        px(x, y - 1, WOOD[3]);
      }
      // 回転スポーク（奥）
      for (const s of back) {
        seg(cx, wy, s.hx, s.hy, WOOD[1]);
      }
    }, K);

    // 中央のろくろ挽き木製支柱＋真鍮カラー＋どんぐりフィニアル
    part(() => {
      rect(cx - 2, 14, 5, 38, WOOD[2]);
      for (let y = 14; y <= 51; y++) {
        const bulge = (y >= 34 && y <= 40) ? 1 : 0;
        px(cx - 2 - bulge, y, WOOD[3]);
        px(cx - 1, y, WOOD[4]);
        px(cx, y, WOOD[3]);
        px(cx + 1, y, WOOD[2]);
        px(cx + 2 + bulge, y, WOOD[0]);
      }
      // 支柱の真鍮装飾リング（上下2本）
      for (const ry0 of [19, 27, 45]) {
        rect(cx - 3, ry0, 7, 2, BRASS[1]);
        px(cx - 2, ry0, BRASS[3]);
        px(cx - 1, ry0, BRASS[3]);
        px(cx + 2, ry0 + 1, BRASS[0]);
      }
      // 頂点のどんぐり型ノブ
      oval(cx, 11, 3.8, 3.8, (x, y, u, v) => {
        const l = -0.45 * u - 0.55 * v;
        return l > 0.25 ? BRASS[3] : (l > -0.15 ? BRASS[2] : BRASS[0]);
      });
      px(cx, 7, BRASS[2]);
    }, K);

    // 手前側スポークと輪の前半分（ツヤ光沢が回転！）
    const front = stamps.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    part(() => {
      for (const s of front) {
        seg(cx, wy, s.hx, s.hy, WOOD[3]);
      }
      for (let i = 0; i <= 44; i++) {
        const ang = i * Math.PI / 44;
        const x = cx + Math.cos(ang) * rx;
        const y = wy + Math.sin(ang) * ry;
        const glint = Math.abs(Math.sin(ang - a * 2)) < 0.14;
        rect(x - 1, y - 1, 2, 3, glint ? BRASS[3] : (Math.cos(ang) < 0 ? WOOD[3] : WOOD[2]));
        px(x, y - 1, glint ? BRASS[3] : WOOD[4]);
        px(x, y + 2, WOOD[0]);
      }
      // 真鍮ハブキャップ
      oval(cx, wy, 5.5, 2.2, (x, y, u, v) => BRASS[u < -0.15 ? 3 : (u > 0.35 ? 0 : 2)]);
    }, K);

    // 手前側スタンプ（奥の支柱や輪の前に立体的に重なる）
    for (const s of front) drawStamp(s.x, s.y, s.z, s.col, s.hx, s.hy);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stamp_carousel_16bit;
},
function(){
const frost_heave_soil_step_16bit = (() => {
  // 霜柱が土を持ち上げる冬の小段 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#211b2a");
  const SOIL = [rgb("#261c1b"), rgb("#3a2b26"), rgb("#523d32"), rgb("#6e5344")];
  const PEB = [rgb("#5c5a68"), rgb("#868496"), rgb("#b2b0c2")];
  const ICE = [rgb("#6aa2d4"), rgb("#9ad0f5"), rgb("#ccebff"), rgb("#eefaff"), rgb("#ffffff")];
  const DAWN = [rgb("#ffe2b8"), rgb("#fff4d8"), rgb("#ffffff")];
  const MOSS = [rgb("#4f462c"), rgb("#786a3e"), rgb("#9e8c54")];
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function soilTex(x, y, bias) {
    const h = (x * 73 + y * 131 + ((x ^ y) * 19)) & 15;
    const d = h < 3 ? -0.3 : (h > 13 ? 0.28 : (h === 7 ? 0.15 : 0));
    const v = Math.max(0, Math.min(0.99, bias + d));
    return SOIL[Math.floor(v * SOIL.length)];
  }
  function star(cx, cy, r) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? DAWN[0] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    // 霜柱がゆっくり押し上げて呼吸する高さ（最大 +3px）
    const heave = Math.round((0.5 - 0.5 * Math.cos(a)) * 3.0);
    const sweep = 6 + (f % 32) * 1.9;

    // 下層の濃い黒土ブロック（3/4 断面立体）
    part(() => {
      poly([[8, 43], [34, 49], [60, 41], [60, 50], [34, 59], [8, 51]], (x, y) => {
        const isRight = x > 34;
        const t = (y - 43) / 16;
        return soilTex(x, y, (isRight ? 0.34 : 0.58) - t * 0.25);
      });
      // 上面縁の濡れた黒土影
      poly([[8, 43], [34, 49], [60, 41], [34, 37]], (x, y) => soilTex(x, y, 0.22));
      // 断面に見える小石と細い枯れ根
      rect(14, 48, 3, 2, PEB[1]); px(14, 48, PEB[2]);
      rect(26, 52, 2, 2, PEB[0]);
      rect(45, 49, 3, 2, PEB[1]); px(46, 49, PEB[2]);
      px(20, 47, MOSS[1]); px(21, 48, MOSS[0]); px(21, 49, MOSS[0]);
      px(39, 51, MOSS[1]); px(40, 52, MOSS[0]);
    }, K);

    // ぎっしり並ぶ真っ白な氷の針束（霜柱！）
    part(() => {
      for (let x = 10; x <= 57; x++) {
        // 断面のリッジ位置（中央がやや手前）
        const edgeY = x <= 34 ? (43 + (x - 8) * 6 / 26) : (49 - (x - 34) * 8 / 26);
        const hBase = 17 + ((x * 7) % 4) + (x > 20 && x < 48 ? 2 : 0) + heave;
        const yBot = Math.round(edgeY) + 1;
        const yTop = Math.round(edgeY - hBase);
        const isRight = x > 34;
        // 繊維状の細かな縦縞と朝日スイープ光
        const stripe = ((x * 13) % 5);
        for (let y = yTop; y <= yBot; y++) {
          const v = (yBot - y) / (hBase || 1);
          const sh = Math.exp(-Math.pow((x - sweep - (y - yTop) * 0.25) * 0.22, 2));
          let idx = isRight ? 1 : 2;
          if (stripe === 0 || stripe === 3) idx += 1;
          else if (stripe === 2) idx -= 1;
          if (v > 0.72) idx += 1;
          if (v < 0.16) idx -= 1;
          if (sh > 0.55) {
            px(x, y, DAWN[sh > 0.8 ? 2 : 1]);
            continue;
          }
          // 針束の細かな横割れ質感
          if ((y * 3 + x * 5) % 19 === 0) idx -= 1;
          px(x, y, ICE[Math.max(0, Math.min(4, idx))]);
        }
      }
      // 針の間に覗く数本の極細暗隙で立体的な束感を強調
      for (const gx of [16, 23, 30, 34, 41, 49]) {
        const edgeY = gx <= 34 ? (43 + (gx - 8) * 6 / 26) : (49 - (gx - 34) * 8 / 26);
        for (let y = Math.round(edgeY - 12 - heave); y <= Math.round(edgeY - 1); y += 2) {
          px(gx, y, ICE[0]);
        }
      }
    }, K);

    // 押し上げられて割れた上の黒土の塊（霜キャップ）
    const dy = -heave;
    // 左塊
    part(() => {
      poly([[7, 23 + dy], [23, 18 + dy], [35, 22 + dy], [33, 30 + dy], [19, 32 + dy], [8, 28 + dy]], (x, y) => {
        if (y < 23 + dy + (x - 15) * 0.08) return (x + y) % 5 === 0 ? ICE[4] : soilTex(x, y, 0.72);
        return soilTex(x, y, 0.45);
      });
      // 上面にうっすら積もった朝霜・雪
      poly([[9, 22 + dy], [22, 17 + dy], [33, 21 + dy], [26, 24 + dy], [15, 24 + dy]], (x, y) =>
        (x + y) % 4 === 0 ? ICE[4] : ICE[3]);
      // 小さな枯れ草・苔の房
      px(14, 19 + dy, MOSS[2]); px(15, 18 + dy, MOSS[2]); px(16, 19 + dy, MOSS[1]);
      px(24, 17 + dy, MOSS[1]); px(25, 16 + dy, MOSS[2]);
    }, K);

    // 右塊（割れ目の奥でわずかに段差を付ける）
    part(() => {
      poly([[33, 20 + dy - 1], [47, 13 + dy - 1], [60, 19 + dy - 1], [59, 25 + dy - 1], [46, 29 + dy - 1], [34, 27 + dy - 1]], (x, y) => {
        const shade = x > 48 ? 0.35 : 0.65;
        return soilTex(x, y, shade);
      });
      // うっすら朝霜
      poly([[36, 19 + dy - 1], [47, 13 + dy - 1], [57, 18 + dy - 1], [49, 22 + dy - 1], [40, 21 + dy - 1]], (x, y) =>
        ((x * 3 + y) % 5 === 0) ? DAWN[2] : ICE[3]);
      // 右端の小さな岩欠片
      rect(52, 22 + dy - 1, 3, 2, PEB[1]); px(52, 22 + dy - 1, PEB[2]);
      px(41, 14 + dy - 1, MOSS[2]); px(42, 13 + dy - 1, MOSS[2]);
    }, K);

    // 割れ目の下にぶら下がる小さな黒土粒
    px(33, 31 + dy, SOIL[1]); px(34, 32 + dy, SOIL[2]); px(20, 33 + dy, SOIL[0]);

    // 朝日を受けてきらきら光る氷針の星きらめき
    const s1 = (f - 2 + P) % P;
    if (s1 < 10) star(18, 36 - heave * 0.5, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s1]);
    const s2 = (f - 18 + P) % P;
    if (s2 < 10) star(32, 38 - heave * 0.5, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s2]);
    const s3 = (f - 34 + P) % P;
    if (s3 < 10) star(48, 34 - heave * 0.5, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_heave_soil_step_16bit;
},
function(){
const frost_icicle_ring_fx_16bit = (() => {
  // 地面から突き立つ氷牙の輪陣 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#1c1c3d");
  const ICE = [rgb("#1f599e"), rgb("#3689d6"), rgb("#6ac2f5"), rgb("#a6e4ff"), rgb("#e0f8ff"), rgb("#ffffff")];
  const RUNE = [rgb("#266eb5"), rgb("#5cc0f5"), rgb("#c2f0ff")];
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawSpike(bx, by, h, w, lean, glint) {
    if (h < 3) return;
    const tx = bx + lean;
    const ty = by - h;
    const mx = bx + lean * 0.25;
    const my = by - h * 0.2;
    part(() => {
      // 左面の明るいファセット
      poly([[tx, ty], [bx - w, by], [mx, by + 2]], (x, y) => {
        const v = (by - y) / h;
        const g = glint && Math.abs(v - 0.55) < 0.14 ? 1 : 0;
        return ICE[Math.min(5, (v > 0.65 ? 4 : (v > 0.3 ? 3 : 2)) + g)];
      });
      // 右面の深いファセット（シャープな結晶面）
      poly([[tx, ty], [mx, by + 2], [bx + w, by]], (x, y) => {
        const v = (by - y) / h;
        return ICE[v > 0.72 ? 2 : (v > 0.35 ? 1 : 0)];
      });
      // 中央稜線の鋭い白ハイライト
      const n = Math.max(2, Math.ceil(h));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        px(tx + (mx - tx) * t, ty + (by + 1 - ty) * t, t < 0.6 ? ICE[5] : ICE[4]);
      }
      // 根元の小さな副氷片
      if (h > 14) {
        poly([[bx - w - 1, by - 6], [bx - w - 3, by + 1], [bx - w + 1, by + 1]], ICE[3]);
        poly([[bx + w + 1, by - 5], [bx + w - 1, by + 1], [bx + w + 3, by + 1]], ICE[1]);
      }
    }, K);
  }
  function shard(cx, cy, r) {
    if (r < 0.5) return;
    part(() => {
      const rr = Math.round(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= rr) px(cx + dx, cy + dy, dy < 0 ? W : ICE[3]);
        }
      }
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 34, cy = 44;

    // 地面の冷気ルーン輪陣（楕円リング＋内側の氷割れ紋様・明るい青縁で軽やかに！）
    part(() => {
      for (let i = 0; i < 64; i++) {
        const ang = i * Math.PI * 2 / 64;
        const x = cx + Math.cos(ang) * 19;
        const y = cy + Math.sin(ang) * 7.2;
        const pulse = Math.sin(ang * 4 - a * 2) > 0.2;
        px(x, y, pulse ? RUNE[2] : RUNE[1]);
        px(x, y + 1, RUNE[0]);
        if (i % 8 === 0) {
          px(cx + Math.cos(ang) * 13, cy + Math.sin(ang) * 4.8, RUNE[2]);
          px(cx + Math.cos(ang) * 8, cy + Math.sin(ang) * 3.0, RUNE[1]);
        }
      }
      // 中央の薄い霜星
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4 + a * 0.5;
        for (let r = 2; r <= 6; r += 2) {
          px(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.36, r < 4 ? RUNE[2] : RUNE[1]);
        }
      }
    }, RUNE[0]);

    // 8本の鋭い氷柱を円形に配置（順に下からシュッと突き上がる！）
    const spikes = [];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const sx = cx + Math.cos(ang) * 16.5;
      const sy = cy + Math.sin(ang) * 6.8;
      const z = Math.sin(ang);
      // 位相オフセットにより常に何本かは大きく突き立っている（f=0の見栄えも迫力抜群！）
      const phase = ((f + (7 - i) * 6) % P) / P;
      let growth = 0;
      if (phase < 0.14) {
        // シュッと鋭く飛び出す ease-out
        const t = phase / 0.14;
        growth = 1 - Math.pow(1 - t, 3);
      } else if (phase < 0.62) {
        growth = 1.0 - (phase - 0.14) * 0.08;
      } else if (phase < 0.86) {
        const t = (phase - 0.62) / 0.24;
        growth = 0.96 * (1 - t * t);
      } else {
        growth = 0.22; // 小さな氷芽は残して輪の連続感を保つ
      }
      const maxH = z > 0 ? 25 : 22;
      const h = Math.max(5, Math.round(maxH * growth));
      const w = Math.max(2.6, (z > 0 ? 4.3 : 3.8) * (0.65 + 0.35 * growth));
      const lean = Math.cos(ang) * 2.8;
      const burst = phase >= 0.04 && phase < 0.30;
      const burstT = burst ? (phase - 0.04) / 0.26 : -1;
      spikes.push({ sx, sy, z, h, w, lean, glint: phase >= 0.14 && phase < 0.36, burst, burstT, ang });
    }

    // 奥の氷柱
    const back = spikes.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);

    // 手前の氷柱
    const front = spikes.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    for (const s of front) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);

    // 冷気の白い粒と氷片が周囲に弾け散る！（余白内にしっかり収める）
    for (const s of spikes) {
      if (!s.burst) continue;
      const t = s.burstT;
      for (let k = -1; k <= 1; k += 2) {
        const px0 = s.sx + Math.cos(s.ang) * (t * 5.5) + k * (1.8 + t * 3.5);
        const py0 = s.sy - 8 - t * 11 + t * t * 10;
        if (px0 >= 8 && px0 <= N - 9 && py0 >= 8 && py0 <= N - 9) shard(px0, py0, t < 0.5 ? 1.5 : 1.0);
      }
      const ty = s.sy - s.h - 2 - t * 3.5;
      if (ty >= 8) px(s.sx + s.lean * 1.1, ty, W);
    }

    // 外周をふわふわ舞う冷気の細粒
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      const rx0 = 20 + Math.sin(a * 2 + i) * 2.0;
      const x = cx + Math.cos(ang) * rx0;
      const y = cy - 11 + Math.sin(ang) * 5 - (i % 2) * 4;
      if (x >= 8 && x <= N - 9 && y >= 8 && y <= N - 9) {
        part(() => px(x, y, i % 2 ? W : ICE[3]), RUNE[0]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_icicle_ring_fx_16bit;
},
function(){
const scarlet_chanterelle_duo_16bit = (() => {
  // ひだ模様が美しいアンズタケ 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#2b1718");
  const CAP = [rgb("#993810"), rgb("#cc5814"), rgb("#ef801a"), rgb("#fcae26"), rgb("#ffd44c"), rgb("#fff09c")];
  const STEM = [rgb("#8a3412"), rgb("#c45c18"), rgb("#eb942a"), rgb("#fccc58"), rgb("#ffe99a")];
  const GILL = rgb("#8c3010");
  const MOSS = [rgb("#264d24"), rgb("#3e7a30"), rgb("#62a840"), rgb("#9ad65a")];
  const DEW = [rgb("#2f8fd4"), rgb("#7ee0ff"), rgb("#e8fbff"), rgb("#ffffff")];
  const SPORE = rgb("#ffe878");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? DEW[1] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawMushroom(cx, baseY, h, capW, lean, sway, phase) {
    // 1. 漏斗形へと滑らかに広がる太い柄＋特徴的な二叉の垂生ひだ！
    part(() => {
      for (let y = baseY; y >= baseY - h; y--) {
        const t = (baseY - y) / h; // 0:根元 1:傘縁の下
        const curveX = cx + lean * t * t + sway * t * t;
        // アンズタケ独特のトランペット漏斗フレア
        const hw = 4.2 - Math.sin(t * 1.4) * 0.6 + Math.pow(Math.max(0, t - 0.35) / 0.65, 2.0) * (capW - 3.6);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / (hw || 1);
          // 縁から柄へ流れ込む美しい縦のひだ模様（二叉分岐風）
          const gillFreq = t > 0.32 ? (t > 0.72 ? 3.2 : 2.1) : 1.0;
          const gill = t > 0.25 ? Math.sin(u * Math.PI * gillFreq * 1.6 + phase) : 0;
          let idx = 2 - u * 1.5;
          if (t > 0.35) {
            if (gill < -0.58) { px(curveX + dx, y, GILL); continue; }
            if (gill > 0.45) idx += 0.85;
          }
          if (t < 0.2) idx -= 0.7;
          if (t > 0.8) idx -= 0.4;
          idx = Math.max(0, Math.min(STEM.length - 1, Math.round(idx)));
          px(curveX + dx, y, STEM[idx]);
        }
      }
    }, K);

    // 2. 波打つスカラップ縁の鮮やかな山吹色漏斗傘（凹んだ中央）
    const topX = cx + lean + sway;
    const topY = baseY - h;
    part(() => {
      const rx = capW + 2.2;
      const ry = Math.max(4.5, capW * 0.38);
      for (let ly = -Math.ceil(ry) - 3; ly <= Math.ceil(ry) + 3; ly++) {
        for (let lx = -Math.ceil(rx) - 3; lx <= Math.ceil(rx) + 3; lx++) {
          const ang = Math.atan2(ly / ry, lx / rx);
          // 波打つ花びらのような傘縁
          const wave = 1.0 + 0.14 * Math.sin(ang * 5 + phase) + 0.08 * Math.cos(ang * 3 - phase);
          const d = Math.hypot(lx / (rx * wave), ly / (ry * wave));
          if (d > 1.0) continue;
          // 漏斗の中心は暖かく窪んで影になり、外周の巻き縁は明るく光る！
          const rim = d > 0.72;
          const innerSink = d < 0.48;
          let idx;
          if (rim) idx = ly > 0 ? 4 : (lx < 0 ? 5 : 3);
          else if (innerSink) idx = (d < 0.22 ? 0 : 1) + (lx > 0 ? 0 : 1);
          else idx = 2 + (lx < 0 ? 1 : 0) + (ly < 0 ? 1 : 0);
          // 傘表面の放射状スジ
          if (!innerSink && Math.abs(Math.sin(ang * 9 + phase)) > 0.86) idx = Math.max(0, idx - 1);
          px(topX + lx, topY + ly, CAP[Math.max(0, Math.min(CAP.length - 1, idx))]);
        }
      }
      // 前面の波打ちリップに沿うハイライト
      for (let lx = -Math.floor(capW * 0.85); lx <= Math.floor(capW * 0.85); lx++) {
        const u = lx / capW;
        if (Math.abs(u) < 0.92 && Math.sin(lx * 0.6 + phase) > 0.25) {
          const ly = Math.round(Math.sqrt(1 - u * u) * ry * 0.95);
          px(topX + lx, topY + ly, CAP[5]);
        }
      }
    }, K);
    return [topX, topY, rxVal(capW), Math.max(4.5, capW * 0.38)];
  }
  function rxVal(capW) { return capW + 2.2; }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swBig = Math.sin(a) * 1.4;
    const swSmall = Math.sin(a + 1.2) * 1.2;

    // 地面の小さな森の苔・枯れ葉ベッド
    part(() => {
      oval(34, 57, 21, 4.8, (x, y, u, v) => {
        if (v > 0.45) return MOSS[0];
        const l = -0.3 * u - 0.65 * v + (((x * 11 + y * 7) % 5 === 0) ? 0.3 : 0);
        return MOSS[l > 0.28 ? 3 : (l > -0.1 ? 2 : 1)];
      });
      // 小さな松葉・草芽
      for (const gx of [17, 23, 46, 51]) {
        px(gx, 54, MOSS[2]); px(gx + (gx < 34 ? -1 : 1), 53, MOSS[3]);
      }
    }, K);

    // 小さな相棒キノコ（右・少し傾く）
    drawMushroom(42, 55, 19, 10.0, 4.0, swSmall, 1.4);

    // 主役の大きなアンズタケ（左中央）
    const [bx, by, brx, bry] = drawMushroom(28, 56, 33, 14.8, -2.0, swBig, 0.2);

    // 大きな傘の波打つ縁に輝く一粒の朝露！
    const dewX = Math.round(bx - 11);
    const dewY = Math.round(by + bry * 0.72 + Math.sin(a * 2) * 0.4);
    part(() => {
      oval(dewX, dewY + 1, 2.4, 2.8, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return DEW[3];
        if (v > 0.35) return DEW[2];
        return DEW[u > 0.3 ? 0 : 1];
      });
      px(dewX, dewY - 2, DEW[2]);
      px(dewX - 1, dewY, W);
    }, K);

    // 朝露の上できらりと光る星きらめき
    const t1 = (f - 6 + P) % P;
    if (t1 < 12) star(dewX - 1, dewY - 1, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][t1]);
    const t2 = (f - 30 + P) % P;
    if (t2 < 10) star(bx + 9, by - 2, [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][t2]);

    // そよ風に漂う黄金色の胞子粒2つ
    for (let i = 0; i < 2; i++) {
      const st = (f + i * 24) % P;
      const sx = 12 + i * 40 + Math.sin(a * 2 + i) * 3;
      const sy = 44 - (st / P) * 28;
      if (sy >= 12 && sy <= 50) part(() => px(sx, sy, SPORE), K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scarlet_chanterelle_duo_16bit;
},
function(){
const plush_penguin_egg_zip_16bit = (() => {
  // 卵から顔出すペンギンぬいぐるみ 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const EGG = [rgb("#b6bccf"), rgb("#d6dbed"), rgb("#eef1f8"), rgb("#ffffff")];
  const EGG_IN = [rgb("#949cb5"), rgb("#b8c0d8")];
  const ZIP = [rgb("#8a5c18"), rgb("#d49e2c"), rgb("#ffe06e")];
  const PENG = [rgb("#1f4d85"), rgb("#3576bd"), rgb("#64a6e8"), rgb("#9ed0ff")];
  const BELLY = [rgb("#c8d0df"), rgb("#eaedf5"), rgb("#ffffff")];
  const BEAK = [rgb("#b55e14"), rgb("#f09428"), rgb("#ffd45c")];
  const CHEEK = rgb("#ff9cb2");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    // 元気よくぴょこんと顔を出して翼をぱたぱた！
    const popRaw = 0.5 - 0.5 * Math.cos(a);
    const pop = Math.round((Math.pow(popRaw, 0.72) * 8) - 2);
    const flap = Math.sin(a * 4) * 0.55;
    const nod = Math.round(Math.sin(a) * 1.1);
    const blink = f >= 20 && f <= 23;
    const cx = 34;

    // 1. 後ろにパカッと開いた白い卵殻の上フタ（下側へ繋がるお椀型ハーフシェル＋金ファスナー縁）
    part(() => {
      oval(cx, 23 + nod, 17, 10.5, (x, y, u, v) => {
        if (v > 0.22) return EGG_IN[Math.abs(u) > 0.65 ? 0 : 1];
        const l = -0.35 * u - 0.55 * v;
        return EGG[l > 0.28 ? 3 : (l > -0.12 ? 2 : 1)];
      });
      // 上フタ手前縁に沿う控えめな金ファスナー歯（卵殻蓋の一体感を強調）
      for (let i = -14; i <= 14; i++) {
        const u = i / 16;
        const y = 26 + nod + Math.round((1 - u * u) * -1.2);
        if (Math.abs(i) > 10) px(cx + i, y, (i % 2 === 0) ? ZIP[2] : ZIP[1]);
      }
      // ふわふわ卵のトップ丸み縫い線
      for (let y = 13 + nod; y < 20 + nod; y += 2) px(cx, y, EGG[1]);
    }, K);

    // 2. 卵の中の内腔影（奥の暗い布）
    oval(cx, 37, 17, 6.5, EGG_IN[0]);

    // 3. ぱたぱた振る小さな青い翼（両脇）
    const py = 32 - pop;
    part(() => {
      for (const s of [-1, 1]) {
        const ang = s * (0.45 + flap);
        const wx = cx + s * 14.5;
        const wy = py + 2 + Math.abs(flap) * 1.5;
        oval(wx, wy, 5.2, 3.0, (x, y, u, v) => {
          if (v < -0.2) return PENG[2];
          if (v > 0.35) return PENG[0];
          return PENG[1];
        }, ang);
      }
    }, K);

    // 4. ひょっこり覗く青い子ペンギンぬいぐるみ本体
    part(() => {
      // ぽてっとした頭と肩
      oval(cx, py + 1, 12.2, 11.2, (x, y, u, v) => {
        if (u < -0.25 && v < -0.3) return PENG[3];
        if (u > 0.55 || v > 0.5) return PENG[0];
        return PENG[v < 0.1 ? 2 : 1];
      });
      // てっぺんの可愛いちょび毛（2本）
      oval(cx - 2, py - 10, 1.8, 2.5, PENG[2], -0.4);
      oval(cx + 2, py - 10, 1.8, 2.2, PENG[1], 0.4);
      // クリームホワイトのお腹＆ハート型の顔マスク
      oval(cx - 4.2, py + 1.5, 4.8, 5.4, (x, y, u, v) => v > 0.5 ? BELLY[0] : (u < 0 ? BELLY[2] : BELLY[1]));
      oval(cx + 4.2, py + 1.5, 4.8, 5.4, (x, y, u, v) => v > 0.5 ? BELLY[0] : (u < 0 ? BELLY[2] : BELLY[1]));
      oval(cx, py + 6.8, 8.2, 6.2, (x, y, u, v) => v > 0.45 ? BELLY[0] : (u < -0.2 ? BELLY[2] : BELLY[1]));
      // ぬいぐるみらしい目の上の小さな縫い目
      for (const s of [-1, 1]) {
        const ex = cx + s * 4.5, ey = py + 0.5;
        if (blink) {
          rect(ex - 2, ey + 1, 4, 1, K);
        } else {
          oval(ex, ey, 2.2, 2.5, K);
          px(ex - 1, ey - 1, W);
          px(ex, ey + 1, rgb("#6ec4ff"));
        }
      }
      // ぽっぺのチーク
      oval(cx - 7.5, py + 3.8, 2.0, 1.2, CHEEK);
      oval(cx + 7.5, py + 3.8, 2.0, 1.2, CHEEK);
      // 丸くて可愛いオレンジのくちばし
      oval(cx, py + 3.6, 3.0, 2.0, (x, y, u, v) => v < -0.15 ? BEAK[2] : (v > 0.35 ? BEAK[0] : BEAK[1]));
      px(cx - 1, py + 3, BEAK[2]);
    }, K);

    // 5. 手前の白い卵殻ポーチ（下半分＋ゴールドのファスナー帯＋揺れる引き手）
    part(() => {
      for (let y = 37; y <= 60; y++) {
        const v = (y - 40) / 20;
        const hw = Math.sqrt(Math.max(0, 1 - v * v * 0.96)) * 18.8;
        const curveY = Math.round(Math.sin((0) * 0.1));
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          // 縁を少し下げて丸いお椀のカーブにする
          const rimY = 39 + Math.round((1 - u * u) * 2.5);
          if (y < rimY) continue;
          const l = -0.35 * u - 0.5 * (v - 0.2);
          let c = EGG[l > 0.32 ? 3 : (l > -0.08 ? 2 : (l > -0.45 ? 1 : 0))];
          // ぬいぐるみのふわふわ縦ステッチ
          if (y >= 46 && y <= 57 && Math.abs(u) < 0.04 && (y % 2 === 0)) c = EGG[0];
          // 底の丸みアクセント影
          if (v > 0.78) c = EGG[0];
          px(x, y + curveY, c);
        }
      }
      // 縁に沿う黄金のファスナー噛み歯トラック
      for (let x = cx - 18; x <= cx + 18; x++) {
        const u = (x - cx) / 18;
        const zy = 39 + Math.round((1 - u * u) * 2.5);
        px(x, zy, (x % 2 === 0) ? ZIP[2] : ZIP[1]);
        px(x, zy + 1, (x % 2 === 0) ? ZIP[0] : ZIP[2]);
        px(x, zy + 2, ZIP[0]);
      }
    }, K);

    // 6. 右側でちりんちりんと揺れるファスナー引き手タグ
    const tabSw = Math.round(Math.sin(a * 2 + 0.5) * 1.4);
    part(() => {
      const tx = cx + 14;
      const ty = 40;
      rect(tx - 1, ty, 3, 3, ZIP[1]);
      px(tx - 1, ty, ZIP[2]);
      // ぶら下がるティアドロップ引き手
      rect(tx + tabSw, ty + 3, 3, 6, ZIP[2]);
      px(tx + tabSw + 1, ty + 5, K); // 引き手の小穴
      px(tx + tabSw + 2, ty + 8, ZIP[0]);
      px(tx + tabSw, ty + 3, W);
    }, K);

    // 元気なポップ瞬間の小さなキラキラ
    const tw = (f - 18 + P) % P;
    if (tw < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw];
      const sx = 16, sy = 19 - pop * 0.4;
      part(() => {
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) { px(sx - k, sy, ZIP[2]); px(sx + k, sy, ZIP[2]); px(sx, sy - k, ZIP[2]); px(sx, sy + k, ZIP[2]); }
      }, K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_penguin_egg_zip_16bit;
},
function(){
const heel_cushion_pad_16bit = (() => {
  // かかとを保護する青いジェルパッド 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#162847");
  const GEL = [rgb("#144c8c"), rgb("#1e76c4"), rgb("#36a6e8"), rgb("#6ed2f8"), rgb("#b2efff"), rgb("#e6fbff"), rgb("#ffffff")];
  const CUP = [rgb("#1c60a6"), rgb("#3092d8"), rgb("#5ec4f2"), rgb("#9ce8ff")];
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function insidePad(u, v) {
    // 馬蹄形インソールシルエット（上端が前方のカット、下が丸いかかと）
    const dBack = Math.hypot(u / 0.94, (v - 0.1) / 0.88);
    if (v >= 0.05) return dBack <= 1.0;
    // 前方へ向かって緩やかに狭まり先端が軽く窪むU字ウィング
    const tipY = -0.78 + Math.max(0, 0.32 - u * u) * 0.65;
    if (v < tipY) return false;
    const hw = 0.94 - Math.pow(Math.max(0, -v) / 0.82, 1.8) * 0.12;
    return Math.abs(u) <= hw;
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    // ぷにっと沈んで弾力よく戻る（押し込み→オーバーシュート反発）
    let press = 0;
    if (f < 16) {
      press = Math.sin((f / 16) * Math.PI * 0.5);
    } else if (f < 30) {
      press = Math.cos(((f - 16) / 14) * Math.PI * 0.5);
    } else if (f < 40) {
      press = -Math.sin(((f - 30) / 10) * Math.PI) * 0.25;
    }
    const sqX = 1.0 + press * 0.06;
    const sqY = 1.0 - press * 0.06;
    const thick = Math.max(6, Math.round(12 - press * 4.2));
    const cx = 34;
    const baseCy = 41;
    const rx = 24.5 * sqX;
    const ry = 17.5 * sqY;
    const sheenShift = Math.sin(a) * 0.28;

    // 地面の薄い水色反射影
    for (let y = baseCy + 2; y <= baseCy + 20; y++) {
      for (let x = 8; x <= 60; x++) {
        const u = (x - cx) / (rx + 1.5);
        const v = (y - (baseCy + 4)) / (ry + 0.5);
        if (v > 0 && insidePad(u, v)) px(x, y, rgb("#8fa5c7"));
      }
    }

    // ジェルパッド本体（側壁→上面→内側かかと衝撃吸収カップの多層構造・高速トップダウン描画）
    part(() => {
      const yMinTop = Math.floor(baseCy - thick - ry - 2);
      const yMaxTop = Math.ceil(baseCy - thick + ry + 2);
      const xMin = Math.floor(cx - rx - 2);
      const xMax = Math.ceil(cx + rx + 2);
      const topCy = baseCy - thick;

      // 1. 上面：馬蹄形の立体縁＋凹んだ中央かかとクッション井戸！
      for (let y = yMinTop; y <= yMaxTop; y++) {
        for (let x = xMin; x <= xMax; x++) {
          const u = (x - cx) / (rx * 0.94);
          const v = (y - topCy) / (ry * 0.94);
          if (!insidePad(u, v)) continue;
          const cu = u / 0.56;
          const cv = (v - 0.14) / 0.54;
          const cupD = Math.hypot(cu, cv);
          if (cupD < 1.0) {
            const pressRipple = press * 0.08 * Math.sin(cupD * 10);
            const ring = Math.sin(cupD * Math.PI * 3.0) > 0.35 ? 1 : 0;
            const dBias = press * 0.45 * (1 - cupD);
            let ci = 2 - (cv * 0.65) + (ring ? 0.65 : -0.45) - dBias + pressRipple;
            if (cupD < 0.62 && (Math.abs((x - cx) % 4) <= 1) && (Math.abs((y - topCy) % 4) <= 1)) ci -= 0.5;
            if (cupD < 0.28 && u < 0 && v < 0.2) ci += 0.8;
            px(x, y, CUP[Math.max(0, Math.min(3, Math.round(ci)))]);
          } else {
            const spec = Math.exp(-Math.pow((u * 0.65 + v * 0.75 + 0.55 - sheenShift) * 2.5, 2));
            const rimHi = (v < -0.58 || (u < -0.68 && v < 0.4)) ? 1 : 0;
            let gi = 3 - v * 0.75 - u * 0.45 + rimHi * 0.8 + spec * 1.9;
            if (cupD < 1.24 && Math.abs(Math.sin(Math.atan2(cv, cu) * 8)) > 0.88) gi -= 1.0;
            px(x, y, GEL[Math.max(1, Math.min(6, Math.round(gi)))]);
          }
        }
      }

      // 2. 側壁：まだ塗られていない手前側ピクセルのみ1回だけ判定（高効率！）
      const yMinSide = Math.floor(baseCy - ry - 2);
      const yMaxSide = Math.ceil(baseCy + ry + 2);
      for (let h = thick - 1; h >= 0; h--) {
        const cy = baseCy - h;
        const ht = h / (thick || 1);
        const bevel = ht > 0.8 ? 0.94 : (ht < 0.15 ? 0.97 : 1.0);
        const invRx = 1 / (rx * bevel);
        const invRy = 1 / (ry * bevel);
        for (let y = Math.max(yMinSide, Math.floor(cy - ry * 0.15)); y <= yMaxSide; y++) {
          const v = (y - cy) * invRy;
          const rowOff = y * N;
          for (let x = xMin; x <= xMax; x++) {
            if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || temp[rowOff + x]) continue;
            const u = (x - cx) * invRx;
            if (!insidePad(u, v)) continue;
            const honey = ((Math.round(x + h * 0.4) % 5) === 0 || (h % 4 === 0)) ? 1 : 0;
            let idx = (u < -0.25) ? 3 : (u > 0.4 ? 0 : 1);
            if (ht < 0.25) idx = Math.max(0, idx - 1);
            if (ht > 0.72) idx = Math.min(4, idx + 1);
            if (honey && idx > 0 && v > 0.15) idx += 1;
            px(x, y, GEL[Math.min(5, idx)]);
          }
        }
      }

      // 3. シリコーンらしいくっきり白いツヤ反射アーク（左上と右下縁）
      for (let i = -8; i <= 4; i++) {
        const ang = Math.PI * 0.82 + i * 0.08 + sheenShift * 0.3;
        px(cx + Math.cos(ang) * rx * 0.76, topCy + Math.sin(ang) * ry * 0.76, W);
        if (Math.abs(i + 2) < 4) px(cx + Math.cos(ang) * rx * 0.71, topCy + Math.sin(ang) * ry * 0.71, GEL[5]);
      }
      px(cx - 13, topCy - 9, W);
      px(cx - 12, topCy - 10, W);
      px(cx + 12, topCy - 7, GEL[5]);
      px(cx + 13, topCy - 6, GEL[4]);
    }, K);

    // 3. 押し込まれて弾ける瞬間の爽やかなぷにっ光ライン（濃い枠線なしですっきり！）
    if (press > 0.25) {
      const py = baseCy - thick - 11;
      px(cx - 7, py, GEL[4]); px(cx - 8, py - 1, W);
      px(cx, py - 2, W); px(cx, py - 1, GEL[3]);
      px(cx + 7, py, GEL[4]); px(cx + 8, py - 1, W);
    } else if (press < -0.08) {
      // 反発戻り瞬間のきらめき十字
      const sx = cx - 12, sy = baseCy - thick - 9;
      px(sx, sy, W); px(sx - 1, sy, GEL[4]); px(sx + 1, sy, GEL[4]); px(sx, sy - 1, GEL[4]); px(sx, sy + 1, GEL[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heel_cushion_pad_16bit;
},
function(){
const track_hurdle_relay_cone_16bit = (() => {
  // 俊敏さを鍛えるミニハードル 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const ORG = [rgb("#9c2e0e"), rgb("#d94c14"), rgb("#ff6f1c"), rgb("#ff9c3c"), rgb("#ffd47c")];
  const STRIPE = [rgb("#b6c0d4"), rgb("#e8eef8"), rgb("#ffffff")];
  const FOOT = [rgb("#1f1e2e"), rgb("#3a384f"), rgb("#595675")];
  const SPD = [rgb("#1a58b8"), rgb("#2e92f0"), rgb("#6ed8ff"), rgb("#dcfaff"), rgb("#ffffff")];
  const SHD = rgb("#9ba4bc");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            px(cx + dx, cy + dy, typeof fn === "function" ? fn(cx + dx, cy + dy, dx / (r || 1), dy / (r || 1), t) : fn);
          }
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawHurdle(xL, yL, xR, yR, h, wobble) {
    // 地面の薄い接地影
    seg(xL - 3, yL + 1, xL + 4, yL - 1, 1.1, SHD);
    seg(xR - 3, yR + 1, xR + 4, yR - 1, 1.1, SHD);

    const txL = xL + wobble * 0.5, tyL = yL - h;
    const txR = xR + wobble * 0.5, tyR = yR - h;
    part(() => {
      // 安定用の斜め底脚フレーム（黒ゴムキャップ付き）
      seg(xL - 2, yL + 2, xL + 5, yL - 2, 1.6, (px0, py0, u, v, t) =>
        (t < 0.2 || t > 0.8) ? FOOT[v < 0 ? 2 : 1] : ORG[v < 0 ? 2 : 0]);
      seg(xR - 2, yR + 2, xR + 5, yR - 2, 1.6, (px0, py0, u, v, t) =>
        (t < 0.2 || t > 0.8) ? FOOT[v < 0 ? 2 : 1] : ORG[v < 0 ? 2 : 0]);
      // 逆U字型の蛍光オレンジ管体（左柱→上バー→右柱）
      const pipe = (px0, py0, u, v) => {
        const l = -0.45 * u - 0.65 * v;
        return ORG[l > 0.35 ? 4 : (l > 0.05 ? 3 : (l > -0.25 ? 2 : 1))];
      };
      // 左支柱
      seg(xL + 1, yL, txL + 1, tyL + 2, 2.0, pipe);
      // 右支柱
      seg(xR + 1, yR, txR + 1, tyR + 2, 2.0, pipe);
      // 曲げコーナー丸み
      seg(txL + 1, tyL + 2, txL + 3, tyL, 2.0, pipe);
      seg(txR + 1, tyR + 2, txR - 1, tyR, 2.0, pipe);
      // 上の横バー（中央に視認用の白い反射バンド）
      seg(txL + 3, tyL, txR - 1, tyR, 2.1, (px0, py0, u, v, t) => {
        if ((t > 0.26 && t < 0.42) || (t > 0.58 && t < 0.74)) {
          return STRIPE[v < -0.2 ? 2 : (v > 0.35 ? 0 : 1)];
        }
        return pipe(px0, py0, u, v);
      });
    }, K);
  }

  function speedPoint(u) {
    // 0..1で左→第1ハードル跳躍→中央バウンド→第2ハードル跳躍→右着地（端点折り返しなし！）
    const x = 10 + u * 48;
    let y;
    if (u < 0.48) {
      const k = u / 0.48;
      y = 48 - Math.sin(k * Math.PI) * 26;
    } else {
      const k = (u - 0.48) / 0.52;
      y = 48 - Math.sin(k * Math.PI) * 29 - k * 5;
    }
    return [x, y];
  }

  function scene(f) {
    // f=0で第1ハードル上を跳ぶ華やかな瞬間からスタート
    const tHead = ((f / P) + 0.28) % 1;
    const wobBack = Math.abs(tHead - 0.74) < 0.08 ? Math.sin(f * 2.5) * 1.1 : 0;
    const wobFront = Math.abs(tHead - 0.25) < 0.08 ? Math.sin(f * 2.5) * 1.1 : 0;

    // 1. 奥側のミニハードル（右上）
    drawHurdle(32, 46, 54, 40, 16, wobBack);

    // 2. 手前側のミニハードル（左下）
    drawHurdle(12, 55, 35, 48, 17, wobFront);

    // 3. 青いスピードライン（2台のハードル上をぴょんぴょん軽快に飛び越える・端点分割なし！）
    part(() => {
      const tailLen = 0.26;
      const steps = 28;
      const tStart = Math.max(0, tHead - tailLen);
      const span = tHead - tStart;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const tp = tStart + s * span;
        if (tp < 0 || tp > 1) continue;
        const [x, y] = speedPoint(tp);
        const r = 0.65 + s * 1.85;
        const col = s > 0.85 ? SPD[4] : (s > 0.6 ? SPD[3] : (s > 0.3 ? SPD[2] : SPD[1]));
        seg(x, y, x, y, r, (px0, py0, u, v) => (v > 0.45 && s < 0.8) ? SPD[0] : col);
      }
      // 先端のシャープな光矢コア
      const [hx, hy] = speedPoint(tHead);
      seg(hx - 1, hy, hx + 1, hy, 1.7, SPD[4]);
      px(hx + 2, hy, SPD[2]);
    }, SPD[0]);

    // 4. 飛躍の勢いを強調する小さな青い風切り線（2つ）
    for (let i = 0; i < 2; i++) {
      const tp = tHead - 0.08 - i * 0.07;
      if (tp < 0.02 || tp > 0.96) continue;
      const [sx, sy] = speedPoint(tp);
      if (sy < 44) {
        px(sx - 2, sy - 4 + i * 7, SPD[2]);
        px(sx, sy - 4 + i * 7, SPD[3]);
      }
    }

    // 5. ハードル越え頂点付近のきらっ☆アクセント
    if (Math.abs(tHead - 0.24) < 0.08 || Math.abs(tHead - 0.74) < 0.08) {
      const [sx, sy] = speedPoint(tHead);
      px(sx, sy - 5, SPD[4]);
      px(sx - 1, sy - 4, SPD[2]);
      px(sx + 1, sy - 4, SPD[2]);
      px(sx, sy - 3, SPD[2]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return track_hurdle_relay_cone_16bit;
},
function(){
const wooden_coracle_boat_16bit = (() => {
  // 丸いお椀型の伝統的な革張り小舟 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const HIDE = [rgb("#2e1810"), rgb("#4a2718"), rgb("#6e3d24"), rgb("#915534")];
  const IN_HULL = [rgb("#1f110d"), rgb("#361d14"), rgb("#522f1e")];
  const RIM = [rgb("#6e431c"), rgb("#a3682e"), rgb("#d19248"), rgb("#ecc072")];
  const WOOD = [rgb("#593318"), rgb("#875228"), rgb("#b87a40"), rgb("#deb06a")];
  const ROPE = rgb("#e6c486");
  const WATER = [rgb("#1c60ad"), rgb("#3494e0"), rgb("#7cd2f8"), rgb("#e0f8ff"), rgb("#ffffff")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            px(cx + dx, cy + dy, typeof fn === "function" ? fn(cx + dx, cy + dy, dx / (r || 1), dy / (r || 1), t) : fn);
          }
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    // 舟はオールのストロークに合わせてコロンと優しく揺れる
    const bob = Math.sin(a) * 1.6;
    const rock = Math.sin(a - 0.4) * 1.2;
    const cx = 33;
    const cy = 28 + bob;

    // 1. 舟底を囲んで広がる青い小さな波紋リング（背景なし・水紋だけすっきり！）
    part(() => {
      const r1 = 20 + ((f % 24) / 24) * 4.5;
      const r2 = 20 + (((f + 12) % 24) / 24) * 4.5;
      for (const [rad, bright] of [[r2, 0], [r1, 1]]) {
        for (let i = 0; i < 64; i++) {
          const ang = i * Math.PI * 2 / 64;
          if (Math.sin(ang) < -0.22) continue; // 舟の奥側は隠れる
          const wx = cx + 2 + Math.cos(ang) * rad;
          const wy = 43 + Math.sin(ang) * (rad * 0.34);
          if (i % 7 === 0) continue; // 途切れさせて軽やかな水面らしさを演出
          const c = (bright && i % 2 === 0) ? WATER[2] : (bright ? WATER[1] : WATER[0]);
          px(wx, wy, c);
          if (bright && Math.sin(ang) > 0.5 && (i % 5 < 2)) px(wx, wy - 1, WATER[3]);
        }
      }
      // 舟の吃水線に沿った白いさざ波フォーム
      for (let x = 13; x <= 51; x++) {
        const u = (x - cx) / 19;
        if (Math.abs(u) <= 1) {
          const wy = 44 + Math.sqrt(1 - u * u) * 5.2 + Math.sin(x * 0.4 + a * 2) * 0.6;
          px(x, wy, Math.abs(Math.sin(x * 0.5 + a)) > 0.4 ? WATER[3] : WATER[2]);
        }
      }
    }, WATER[0]);

    // 2. お椀型の深い茶色革張り船体（下部）
    part(() => {
      for (let y = Math.round(cy); y <= Math.round(cy + 20); y++) {
        const v = (y - cy) / 20;
        const hw = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1))) * 20.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          // 革の縫い合わせリブ模様（放射状）
          const rib = Math.abs(Math.sin(u * Math.PI * 3.0)) > 0.92;
          const stitch = (y % 3 === 0) && Math.abs(Math.sin(u * Math.PI * 3.0)) > 0.85;
          let idx = (u < -0.25) ? 3 : (u > 0.45 ? 0 : (u > 0.1 ? 1 : 2));
          if (v > 0.72) idx = Math.max(0, idx - 1);
          if (rib) idx = Math.max(0, idx - 1);
          if (stitch) { px(x, y, ROPE); continue; }
          px(x, y, HIDE[idx]);
        }
      }
      // 左上側の丸み艶ハイライト
      for (let k = 0; k < 7; k++) px(cx - 14 + k, cy + 8 + k * 0.8, HIDE[3]);
    }, K);

    // 3. お椀の内腔（柳の骨組みリブと暗い底）
    part(() => {
      oval(cx, cy + rock * 0.2, 18.8, 10.6, (x, y, u, v) => {
        const lattice = (Math.abs((u * 5) % 1) < 0.12 || Math.abs((v * 3.5) % 1) < 0.14);
        if (v < -0.15) return lattice ? IN_HULL[2] : IN_HULL[0];
        return lattice ? IN_HULL[2] : IN_HULL[1];
      });
      // 横に渡された一本の木の腰掛け板（ベンチ）
      const by0 = Math.round(cy - 1 + rock * 0.3);
      for (let x = cx - 17; x <= cx + 17; x++) {
        for (let dy = -2; dy <= 2; dy++) {
          px(x, by0 + dy, dy === -2 ? WOOD[3] : (dy === 2 ? WOOD[0] : (Math.abs(x - cx) % 9 === 0 ? WOOD[1] : WOOD[2])));
        }
      }
      // ベンチ端のロープ留め
      for (const sx of [cx - 15, cx + 14]) {
        px(sx, by0 - 2, ROPE); px(sx, by0 + 2, ROPE);
        px(sx + 1, by0, ROPE);
      }
    }, K);

    // 4. 編んだ柳の丸い縁（ガンネルリム）
    part(() => {
      for (let i = 0; i < 80; i++) {
        const ang = i * Math.PI * 2 / 80;
        const x = cx + Math.cos(ang) * 19.6;
        const y = cy + Math.sin(ang) * 11.2 + rock * 0.2;
        const twist = (i % 4 < 2);
        const shade = Math.sin(ang) < 0 ? (twist ? 3 : 2) : (twist ? 2 : 1);
        seg(x, y, x, y, 1.5, (px0, py0, u, v) => v > 0.35 ? RIM[0] : RIM[shade]);
      }
    }, K);

    // 5. 手漕ぎの木製オール（水をかいて後ろへ引き、持ち上げて戻す！）
    // stroke: 0..0.55 水中をかく、0.55..1.0 空中を戻す
    const st = f / P;
    const inWater = st < 0.56;
    const oarSweep = inWater ? (st / 0.56) * 2 - 1 : 1 - ((st - 0.56) / 0.44) * 2;
    const lift = inWater ? 0 : Math.sin(((st - 0.56) / 0.44) * Math.PI) * 5.5;
    const pivotX = cx + 10, pivotY = cy + 6 + rock * 0.3;
    const tipX = cx + 22 - oarSweep * 7;
    const tipY = 48 - lift;
    const handleX = pivotX - (tipX - pivotX) * 0.45;
    const handleY = pivotY - (tipY - pivotY) * 0.45;

    part(() => {
      // オールの持ち手＋シャフト
      seg(handleX, handleY, tipX, tipY, 1.5, (px0, py0, u, v) =>
        u < -0.15 ? WOOD[3] : (v > 0.3 ? WOOD[0] : WOOD[2]));
      // 持ち手先端の革巻きグリップ
      seg(handleX, handleY, handleX + 3, handleY + 2, 1.7, HIDE[2]);
      // 幅広のしゃもじ型ブレード
      const bx = pivotX + (tipX - pivotX) * 0.78;
      const by = pivotY + (tipY - pivotY) * 0.78;
      oval(bx, by, 3.6, 5.2, (px0, py0, u, v) =>
        u < -0.25 ? WOOD[3] : (u > 0.4 ? WOOD[0] : WOOD[2]));
    }, K);

    // 6. オールが水をかく瞬間の小さな青い波紋＆白しぶき！
    if (inWater) {
      const p = st / 0.56;
      const rad = 3 + p * 7;
      for (let i = 0; i < 24; i++) {
        const ang = i * Math.PI * 2 / 24;
        const wx = tipX + Math.cos(ang) * rad;
        const wy = 49 + Math.sin(ang) * (rad * 0.38);
        if (i % 3 !== 0) px(wx, wy, p < 0.4 ? WATER[3] : WATER[2]);
      }
      // 白い水しぶき粒2〜3個
      if (p > 0.1 && p < 0.85) {
        part(() => {
          px(tipX + 4, 46 - Math.sin(p * Math.PI) * 5, WATER[4]);
          px(tipX - 3, 45 - Math.sin(p * Math.PI) * 4, WATER[3]);
          px(tipX + 1, 44 - Math.sin(p * Math.PI) * 6, WATER[4]);
        }, WATER[0]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_coracle_boat_16bit;
}
]);

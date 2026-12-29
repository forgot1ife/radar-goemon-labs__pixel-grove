window.pixelBatch("7111-hi",[
function(){
const bamboo_leaf_bo_staff_hi = (() => {
  // 若葉が結ばれた青竹の六尺棒　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const lOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.48) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  const bamboo = ["#13362f","#1b5245","#27735d","#3a9677","#54b891","#7cd4aa","#aeeac8","#ddf9e6"].map(hex);
  const leaf = ["#184523","#26692f","#3d8f3c","#5cb54c","#86d464","#baf08b","#e4fcc1"].map(hex);
  const brass = ["#462b0b","#784c12","#ad761d","#d9a734","#f4d263","#fff2b2"].map(hex);
  const rope = ["#4a2a14","#734420","#9d6431","#c4894c","#e2b475"].map(hex);
  const OUT_B = hex("#0f2621"), OUT_M = hex("#362009"), OUT_L = hex("#133018");
  const GLINT = hex("#ffffff");

  // 六尺棒の斜め座標（左下→右上）
  const x0 = 24, y0 = 140, x1 = 140, y1 = 24;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux; // 左上方向が負

  // 静的マップ（光沢スイープ用の軸座標を保持）
  const axisMap = new Float32Array(N * N);
  const matMap = new Uint8Array(N * N); // 1=bamboo, 2=brass, 3=rope

  function putB(x, y, c, along, mat) {
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    base[i] = c; baseOcc[i] = 1; axisMap[i] = along; matMap[i] = mat;
  }

  const nodePositions = [32, 65, 98, 131];
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const px = x - x0, py = y - y0;
      const along = px * ux + py * uy;
      const perp = px * nx + py * ny;
      if (along < -9 || along > len + 9) continue;

      const isLeftCap = along < 12;
      const isRightCap = along > len - 12;
      let r = 8.4;
      let mat = 1;

      if (isLeftCap || isRightCap) {
        mat = 2;
        const dCap = isLeftCap ? (12 - along) : (along - (len - 12));
        if (dCap > 12) r = 9.0 - Math.pow((dCap - 12) / 9, 1.8) * 6.5;
        else if (dCap < 2.2) r = 10.2;
        else r = 9.2;
      } else {
        // 竹の節（4か所）
        for (const np of nodePositions) {
          const dn = Math.abs(along - np);
          if (dn < 3.6) r += (1 - dn / 3.6) * 2.1;
        }
      }

      if (Math.abs(perp) > r) continue;
      const u = perp / Math.max(1, r);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // 左上光
      let lum = clamp(0.16 + 0.76 * (-u * 0.62 + z * 0.62), 0, 1);

      if (mat === 2) {
        // 真鍮石突（リベット＆ベベル）
        const edge = Math.abs(along - 12) < 1.8 || Math.abs(along - (len - 12)) < 1.8;
        if (edge) lum += 0.16;
        const rivet = (Math.abs(along - 6) < 1.4 || Math.abs(along - (len - 6)) < 1.4) && Math.abs(perp) < 1.5;
        if (rivet) lum = 0.92;
        if (Math.abs(along - 2) < 1.2 || Math.abs(along - (len - 2)) < 1.2) lum -= 0.25;
        putB(x, y, pick(brass, lum, x, y, 0.35), along, 2);
      } else {
        // 青竹（繊維筋と節の明暗）
        let nodeShade = 0;
        for (const np of nodePositions) {
          const dn = along - np;
          if (Math.abs(dn) < 1.4) nodeShade = -0.34;
          else if (dn >= 1.4 && dn < 3.6) nodeShade = 0.22;
          else if (dn <= -1.4 && dn > -3.2) nodeShade = -0.14;
        }
        const fiber = Math.sin(u * 14 + hash2(x, y) * 0.3) * 0.045;
        putB(x, y, pick(bamboo, clamp(lum + nodeShade + fiber, 0, 1), x, y, 0.45), along, 1);
      }
    }
  }

  // 右上側（along 106..118）に若葉を結ぶ麻紐の十字巻き
  for (let y = 30; y < 86; y++) {
    for (let x = 76; x < 130; x++) {
      const px = x - x0, py = y - y0;
      const along = px * ux + py * uy;
      const perp = px * nx + py * ny;
      if (along < 103 || along > 119 || Math.abs(perp) > 10.6) continue;
      const band = Math.sin((along - 103) * 1.45) * 0.5;
      if (band < -0.22 && Math.abs(along - 111) > 2.2) continue;
      const u = perp / 10.5;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const lum = clamp(0.2 + 0.72 * (-u * 0.52 + z * 0.64) + band * 0.22, 0, 1);
      putB(x, y, pick(rope, lum, x, y, 0.45), along, 3);
    }
  }

  // 静的な輪郭
  const baseFinal = new Uint32Array(base);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (baseOcc[i]) continue;
      const m = matMap[i - 1] || matMap[i + 1] || matMap[i - N] || matMap[i + N];
      if (m) baseFinal[i] = m === 2 ? OUT_M : OUT_B;
    }
  }

  // 二枚の瑞々しい若葉（風でそよぐ）
  function drawLeaf(ox, oy, ang, llen, lwid, bend) {
    const steps = Math.ceil(llen * 2.5);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const a = ang + bend * t * t;
      const cx = ox + Math.cos(ang + bend * t * 0.4) * (t * llen);
      const cy = oy + Math.sin(ang + bend * t * 0.4) * (t * llen);
      const lx = -Math.sin(a), ly = Math.cos(a);
      const w = lwid * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let s = -w; s <= w; s += 0.45) {
        const x = Math.round(cx + lx * s);
        const y = Math.round(cy + ly * s);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const vein = Math.abs(s) < 0.65;
        const side = s < 0 ? 0.16 : -0.18;
        const v = clamp(0.45 + t * 0.22 + side + (vein ? 0.22 : 0), 0, 1);
        const i = y * N + x;
        layer[i] = pick(leaf, v, x, y, 0.4);
        lOcc[i] = 1;
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 8 && cx + i <= N - 9) out[cy * N + cx + i] = i === 0 ? GLINT : brass[5];
      if (cy + i >= 8 && cy + i <= N - 9) out[(cy + i) * N + cx] = i === 0 ? GLINT : brass[5];
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 2.4);
    const flutter = Math.sin(ph * 1.0) * 0.14 + Math.sin(ph * 2.0 + 0.5) * 0.04;
    // 光沢が左下端から右上端へ駆け抜ける位置
    const sheenPos = -30 + (t / 24) * (len + 60);

    out.fill(0);
    for (let y = 8; y < N - 8; y++) {
      const dy = y + bobY;
      if (dy < 8 || dy > N - 9) continue;
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        let c = baseFinal[i];
        if (!c) continue;
        const m = matMap[i];
        if (m === 1 || m === 2) {
          const dist = Math.abs(axisMap[i] - sheenPos);
          if (dist < 13) {
            const p = 1 - dist / 13;
            if (m === 2) c = p > 0.6 ? GLINT : brass[5];
            else c = p > 0.68 ? bamboo[7] : p > 0.35 ? bamboo[6] : c;
          }
        }
        out[dy * N + x] = c;
      }
    }

    // 若葉の揺れ（麻紐結び目から二枚）
    layer.fill(0); lOcc.fill(0);
    const knotX = x0 + ux * 111;
    const knotY = y0 + uy * 111 - bobY;
    drawLeaf(knotX + 4, knotY + 4, 0.72 + flutter, 38, 7.6, 0.32 + flutter * 0.4);
    drawLeaf(knotX + 2, knotY + 6, 1.56 - flutter * 0.8, 31, 6.2, -0.28 + flutter * 0.35);
    // 紐の垂れ端
    drawLeaf(knotX - 4, knotY + 6, 1.98 + flutter * 0.6, 14, 2.0, -0.2);

    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (lOcc[i]) out[i] = layer[i];
        else if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - N] || lOcc[i + N]) out[i] = OUT_L;
      }
    }

    // 両端石突のきらり光点
    if (t >= 0 && t <= 6) {
      drawSpark(22, 142 - bobY, Math.sin((t / 6) * Math.PI) * 9);
    }
    if (t >= 18 && t <= 25) {
      drawSpark(142, 22 - bobY, Math.sin(((t - 18) / 7) * Math.PI) * 11);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_bo_staff_hi;
},
function(){
const owl_ear_tufts_hi = (() => {
  // ぴんと立つミミズクの羽角　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.5) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // ミミズク羽毛（焦げ茶〜黄土〜クリーム白のまだら）
  const brown = ["#291512","#43221a","#603424","#804930","#a0633e","#bf8154","#daa370"].map(hex);
  const cream = ["#8f7058","#b59479","#d4b89c","#e8d4bc","#f5e8d6","#fffaf0"].map(hex);
  const OUT = hex("#22100d");
  const SPARK = hex("#fff6d4");

  // 羽毛1枚を丁寧に描く（羽軸＋細かな羽弁のギザギザ＋まだら縞）
  function drawFeather(bx, by, ang, flen, fwid, bend, paletteMode, sideSign) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const total = Math.ceil(flen);
    const invTotal = 1 / total;
    for (let k = 0; k <= total; k++) {
      const t = k * invTotal;
      const curve = bend * t * t;
      const cx = bx + ca * (t * flen) - sa * curve;
      const cy = by + sa * (t * flen) + ca * curve;
      const ta = ang + (2 * bend * t) / flen;
      const nx = -Math.sin(ta), ny = Math.cos(ta);
      const notch = (Math.sin(t * 26 + sideSign * 1.4) > 0.72 && t > 0.2 && t < 0.88) ? 0.82 : 1.0;
      const baseS = Math.sin(t * 2.89 + 0.08);
      const w = fwid * Math.sqrt(Math.max(0, baseS)) * notch;
      const iw = Math.ceil(w);
      const invW = 1 / Math.max(0.5, w);
      const barWave = Math.sin(t * 16);
      const b1 = t * 40;
      for (let s = -iw; s <= iw; s++) {
        const as = s < 0 ? -s : s;
        if (as > w) continue;
        const x = (cx + nx * s + 0.5) | 0;
        const y = (cy + ny * s + 0.5) | 0;
        if (x < 9 || y < 9 || x > N - 10 || y > N - 10) continue;
        const u = s * invW;
        const absU = u < 0 ? -u : u;
        const barb = Math.sin(b1 - absU * 5.0) * 0.08;
        const i = y * N + x;
        let col;
        if (absU < 0.12 && t < 0.9) {
          col = cream[clamp(((0.78 - t * 0.22) * 6) | 0, 0, 5)];
        } else if (paletteMode === 0) {
          const bar = (barWave * 0.7 + u * 0.3) > 0.44 && absU < 0.74;
          const m = ((k + s * 3 + sideSign) & 3) !== 0;
          if (bar && m) {
            col = cream[clamp(((0.62 + barb - absU * 0.25) * 6) | 0, 0, 5)];
          } else {
            const lit = clamp(0.45 + (1 - absU) * 0.26 - t * 0.26 + barb + (sideSign < 0 ? u * -0.14 : u * -0.06), 0, 1);
            col = pick(brown, lit, x, y, 0.5);
          }
        } else {
          if (t > 0.84 || (absU > 0.76 && ((k * 3 + s) & 1) === 0)) {
            col = brown[clamp(((0.32 + (1 - t) * 0.3 + barb) * 7) | 0, 0, 6)];
          } else {
            const lit = clamp(0.68 - absU * 0.24 - t * 0.12 + barb + (u < 0 ? 0.10 : -0.08), 0, 1);
            col = pick(cream, lit, x, y, 0.45);
          }
        }
        layer[i] = col;
        occ[i] = 1;
        if (x + 1 < N - 9 && !occ[i + 1]) { layer[i + 1] = col; occ[i + 1] = 1; }
      }
    }
  }

  // 片方の羽角（複数の重なった羽根束）を描画（画面中央へ収まる美しい占有率）
  function drawTuft(px, py, side, tiltAng) {
    drawFeather(px + side * 5, py + 4, -Math.PI / 2 + side * 0.44 + tiltAng, 78, 13.5, side * -14, 0, side);
    drawFeather(px + side * 10, py + 12, -Math.PI / 2 + side * 0.66 + tiltAng * 0.9, 66, 12.2, side * -10, 0, side);
    drawFeather(px + side * 2, py + 6, -Math.PI / 2 + side * 0.26 + tiltAng * 1.05, 70, 13.0, side * -12, 0, side);
    drawFeather(px + side * 8, py + 20, -Math.PI / 2 + side * 0.86 + tiltAng * 0.75, 50, 11.2, side * -7, 1, side);
    drawFeather(px - side * 2, py + 10, -Math.PI / 2 + side * 0.36 + tiltAng * 1.02, 58, 10.6, side * -10, 1, side);
    drawFeather(px + side * 3, py + 16, -Math.PI / 2 + side * 0.58 + tiltAng * 0.85, 46, 10.2, side * -7, 1, side);
    drawFeather(px - side * 5, py + 18, -Math.PI / 2 + side * 0.16 + tiltAng * 0.5, 34, 11.0, side * -4, 1, side);
  }

  // 額の羽アーチ（一対の羽角を自然に繋ぐ眉のふわふわ土台）
  function drawBrowBridge(leftTilt, rightTilt) {
    const cx = 82, baseY = 114;
    for (let k = -4; k <= 4; k++) {
      const f = k / 4;
      const fx = cx + f * 26;
      const fy = baseY + Math.abs(f) * 3;
      const tilt = f < 0 ? leftTilt * 0.25 : rightTilt * 0.25;
      const mode = Math.abs(f) > 0.6 ? 0 : 1;
      drawFeather(fx, fy + 6, -Math.PI / 2 + f * 0.52 + tilt, 24 + (1 - Math.abs(f)) * 10, 9.6, f * 4, mode, f < 0 ? -1 : 1);
    }
    for (const s of [-1, 1]) {
      drawFeather(cx + s * 4, baseY + 10, -Math.PI / 2 + s * 0.90, 28, 8.2, s * -5, 1, s);
      drawFeather(cx + s * 10, baseY + 12, -Math.PI / 2 + s * 1.15, 23, 7.0, s * -3, 0, s);
    }
  }

  function drawFluff(cx, cy, r) {
    if (r < 0.8) return;
    for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) {
      const x = Math.round(cx + i), y = Math.round(cy);
      if (x >= 8 && x <= N - 9 && y >= 8 && y <= N - 9) out[y * N + x] = SPARK;
      const x2 = Math.round(cx), y2 = Math.round(cy + i);
      if (x2 >= 8 && x2 <= N - 9 && y2 >= 8 && y2 <= N - 9) out[y2 * N + x2] = SPARK;
    }
  }

  function twitch(t, start, peak, end) {
    if (t < start || t > end) return 0;
    if (t < peak) return Math.sin(((t - start) / (peak - start)) * (Math.PI / 2));
    return Math.cos(((t - peak) / (end - peak)) * (Math.PI / 2));
  }

  return function(frame = 0) {
    out.fill(0); layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const breath = Math.sin((t / 36) * Math.PI * 2) * 0.03;

    // 左羽角がぴくっ→少し戻って→右羽角が興味津々にぴくぴく！
    const lTilt = -0.18 * twitch(t, 2, 6, 12) - 0.11 * twitch(t, 12, 15, 19) + breath;
    const rTilt = 0.20 * twitch(t, 18, 22, 27) + 0.13 * twitch(t, 27, 30, 34) - breath;

    drawTuft(60, 108, -1, lTilt);
    drawTuft(104, 108, 1, rTilt);
    drawBrowBridge(lTilt, rTilt);

    // 選択的ダークブラウン輪郭（ふわっとした羽先に1px）
    for (let y = 18; y < 142; y++) {
      const row = y * N;
      for (let x = 14; x < 150; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = layer[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = OUT;
      }
    }

    // ぴくっと動いた瞬間に羽先そばへ小さな白いひらめき記号
    if (t >= 5 && t <= 10) drawFluff(34, 34, Math.sin(((t - 5) / 5) * Math.PI) * 5);
    if (t >= 21 && t <= 26) drawFluff(130, 32, Math.sin(((t - 21) / 5) * Math.PI) * 5.5);
    if (t >= 29 && t <= 33) drawFluff(136, 42, Math.sin(((t - 29) / 4) * Math.PI) * 4);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owl_ear_tufts_hi;
},
function(){
const tennis_ball_hopper_wire_hi = (() => {
  // ボールが詰まったテニス球かご　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const backW = new Uint32Array(N * N);
  const backOcc = new Uint8Array(N * N);
  const frontW = new Uint32Array(N * N);
  const frontOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.5) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // テニスボール起毛フェルト・ゴムシーム・針金スチール
  const felt = ["#47590e","#637d15","#82a31c","#a3c724","#c2e330","#dcf558","#eefc92"].map(hex);
  const seam = ["#7a826a","#acb59c","#dce3cf","#f6faec"].map(hex);
  const wire = ["#27303d","#445266","#66768c","#92a3b8","#c3d0de","#ecf3fa"].map(hex);
  const OUT_W = hex("#1b222c"), OUT_B = hex("#2e3b08");
  const SHADOW = hex("#2a3220");

  // 球かごの角座標（正面少し上からの斜め見下ろし）
  // 背面開口: y=58..64, 前面底: y=138..146
  const BL = [34, 64], BR = [130, 64], BT = [46, 48], BRT = [118, 48];
  const FL = [38, 138], FR = [126, 138], BB = [48, 122], BRB = [116, 122];

  function drawWire(buf, occ, x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(8, Math.ceil(Math.hypot(dx, dy) * 1.8));
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + dx * f, cy = y0 + dy * f;
      for (let t = -r; t <= r; t += 0.5) {
        const x = Math.round(cx + nx * t), y = Math.round(cy + ny * t);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const u = t / Math.max(0.5, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const lit = clamp(0.18 + 0.78 * (-0.38 * nx * u - 0.56 * ny * u + 0.68 * z), 0, 1);
        const i = y * N + x;
        buf[i] = pick(wire, lit, x, y, 0.35);
        occ[i] = 1;
      }
    }
  }

  // 奥の針金かごフレームを事前焼き込み
  drawWire(backW, backOcc, BT[0], BT[1], BRT[0], BRT[1], 2.2);
  drawWire(backW, backOcc, BT[0], BT[1], BB[0], BB[1], 2.0);
  drawWire(backW, backOcc, BRT[0], BRT[1], BRB[0], BRB[1], 2.0);
  drawWire(backW, backOcc, BB[0], BB[1], BRB[0], BRB[1], 2.1);
  // 背面グリッド（縦横）
  for (let i = 1; i <= 3; i++) {
    const f = i / 4;
    drawWire(backW, backOcc, BT[0] + (BRT[0] - BT[0]) * f, BT[1], BB[0] + (BRB[0] - BB[0]) * f, BB[1], 1.2);
  }
  for (let i = 1; i <= 2; i++) {
    const f = i / 3;
    drawWire(backW, backOcc, BT[0], BT[1] + (BB[1] - BT[1]) * f, BRT[0], BRT[1] + (BRB[1] - BRT[1]) * f, 1.2);
  }
  // 側面奥→前
  drawWire(backW, backOcc, BT[0], BT[1], BL[0], BL[1], 2.2);
  drawWire(backW, backOcc, BRT[0], BRT[1], BR[0], BR[1], 2.2);
  drawWire(backW, backOcc, BB[0], BB[1], FL[0], FL[1], 2.0);
  drawWire(backW, backOcc, BRB[0], BRB[1], FR[0], FR[1], 2.0);
  // 持ち手（少し開いた針金アーチハンドル）
  drawWire(backW, backOcc, 26, 46, 36, 56, 2.0);
  drawWire(backW, backOcc, 26, 46, 40, 42, 2.1);
  drawWire(backW, backOcc, 40, 42, 49, 48, 2.0);
  drawWire(backW, backOcc, 138, 46, 128, 56, 2.0);
  drawWire(backW, backOcc, 138, 46, 124, 42, 2.1);
  drawWire(backW, backOcc, 124, 42, 115, 48, 2.0);

  // 前面の針金かごフレーム（ボールの上に重なる格子！）
  drawWire(frontW, frontOcc, BL[0], BL[1], BR[0], BR[1], 2.5);
  drawWire(frontW, frontOcc, BL[0], BL[1], FL[0], FL[1], 2.5);
  drawWire(frontW, frontOcc, BR[0], BR[1], FR[0], FR[1], 2.5);
  drawWire(frontW, frontOcc, FL[0], FL[1], FR[0], FR[1], 2.6);
  // 正面の縦針金 4本
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    drawWire(frontW, frontOcc, BL[0] + (BR[0] - BL[0]) * f, BL[1], FL[0] + (FR[0] - FL[0]) * f, FL[1], 1.45);
  }
  // 正面の横針金 3本
  for (let i = 1; i <= 3; i++) {
    const f = i / 4;
    drawWire(frontW, frontOcc, BL[0] + (FL[0] - BL[0]) * f, BL[1] + (FL[1] - BL[1]) * f, BR[0] + (FR[0] - BR[0]) * f, BR[1] + (FR[1] - BR[1]) * f, 1.45);
  }

  // 奥＆手前針金に輪郭付け
  function outlineWire(src, occ) {
    const res = new Uint32Array(src);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) res[i] = OUT_W;
      }
    }
    return res;
  }
  const backFinal = outlineWire(backW, backOcc);
  const frontFinal = outlineWire(frontW, frontOcc);

  // テニスボール描画（フェルト起毛ノイズ＋クリームゴム縫い目）
  function drawBall(cx, cy, rx, ry, rot, seed, dim = 0) {
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    const minX = Math.max(8, Math.floor(cx - pad)), maxX = Math.min(N - 9, Math.ceil(cx + pad));
    const minY = Math.max(8, Math.floor(cy - pad)), maxY = Math.min(N - 9, Math.ceil(cy + pad));
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r2 = u * u + v * v;
        const fuzz = (hash2(x + seed * 7, y + seed * 13) - 0.5) * 0.14;
        if (r2 > 1.18 + fuzz * 0.6) continue;
        const i = y * N + x;
        if (r2 > 1.0 + fuzz * 0.45) {
          // 起毛エッジ＋輪郭
          out[i] = (hash2(x, y) > 0.58 && u < 0.2 && v < 0.2) ? felt[5] : OUT_B;
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lit = clamp(0.18 + 0.80 * (-0.44 * u - 0.56 * v + 0.68 * z) - dim, 0, 1);
        const grain = (hash2(x * 2 + seed, y * 2) - 0.5) * 0.18;
        // 回転させたテニスボール特有のS字白シーム
        const ru = u * cr - v * sr;
        const rv = u * sr + v * cr;
        const seamD = Math.abs(Math.abs(ru) - (0.48 + 0.34 * rv * rv));
        if (seamD < 0.115) {
          out[i] = pick(seam, lit + 0.08, x, y, 0.35);
        } else {
          let fVal = lit + grain;
          if (seamD < 0.18) fVal -= 0.18; // 縫い目のくぼみ影
          out[i] = pick(felt, fVal, x, y, 0.52);
        }
      }
    }
  }

  // かご内のボール配置（奥→手前→上段）
  const balls = [
    // 下層・奥（かご底をぎっしり埋める）
    [54, 118, 13.5, 13.0, 0.3, 1, 0.24], [79, 120, 13.5, 13.0, -0.5, 2, 0.24], [105, 118, 13.5, 13.0, 0.9, 3, 0.26],
    // 中下層
    [53, 98, 13.5, 13.2, -0.2, 4, 0.18], [76, 100, 14.0, 13.2, 0.7, 5, 0.18], [99, 98, 13.5, 13.2, -0.8, 6, 0.20], [116, 108, 12.2, 12.2, 0.2, 7, 0.25],
    // 中上層
    [55, 78, 13.8, 13.5, 0.5, 8, 0.12], [81, 80, 14.0, 13.5, -0.4, 9, 0.11], [107, 79, 13.8, 13.5, 0.8, 10, 0.14],
    // 上層（縁から山盛りに顔を出す）
    [58, 63, 13.6, 13.2, -0.7, 11, 0.04], [84, 64, 14.0, 13.4, 0.2, 12, 0.03], [108, 64, 13.6, 13.2, 0.9, 13, 0.06],
    [70, 54, 13.5, 13.0, 0.4, 14, 0.0], [97, 55, 13.5, 13.0, -0.6, 15, 0.02]
  ];

  // 一番上のテニスボール（ぽよんと二度跳ねる主役！）
  function drawImpactLines(cx, cy, spread) {
    if (spread <= 0) return;
    for (const [dx, dy] of [[-1, -0.7], [1, -0.7], [0, -1]]) {
      for (let k = 0; k < 4; k++) {
        const x = Math.round(cx + dx * (15 + spread + k));
        const y = Math.round(cy + dy * (14 + spread + k));
        if (x >= 8 && x <= N - 9 && y >= 8 && y <= N - 9) out[y * N + x] = felt[6];
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;

    // 地面の薄い市松影
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -48; dx <= 48; dx++) {
        if ((dx * dx) / 2304 + (dy * dy) / 25 <= 1 && ((dx + dy) & 1) === 0) {
          out[(143 + dy) * N + (82 + dx)] = SHADOW;
        }
      }
    }

    // 奥の針金
    for (let i = 0; i < N * N; i++) if (backFinal[i]) out[i] = backFinal[i];

    // 詰まったボール群のじわっとした連動揺れ
    let heroY = 44, sx = 1, sy = 1, heroRot = -0.25, jostle = 0;
    if (t >= 2 && t <= 12) {
      const u = (t - 2) / 10;
      const arc = Math.sin(u * Math.PI);
      heroY = 44 - arc * 19;
      heroRot = -0.25 + u * 0.9;
      if (t === 2 || t === 12) { sx = 1.12; sy = 0.88; jostle = 1.5; }
      else if (t === 7) { sx = 0.97; sy = 1.04; }
    } else if (t >= 13 && t <= 15) {
      sx = 1.14; sy = 0.86; heroY = 46; jostle = 2;
    } else if (t >= 16 && t <= 28) {
      const u = (t - 16) / 12;
      const arc = Math.sin(u * Math.PI);
      heroY = 44 - arc * 23;
      heroRot = 0.65 - u * 0.9;
      if (t === 16 || t === 28) { sx = 1.10; sy = 0.90; jostle = 1.6; }
    } else if (t === 29 || t === 30) {
      sx = 1.08; sy = 0.92; heroY = 45; jostle = 1.2;
    }

    for (let k = 0; k < balls.length; k++) {
      const [bx, by, rx, ry, rot, seed, dim] = balls[k];
      const jy = k >= 10 ? Math.round(jostle) : 0;
      drawBall(bx, by + jy, rx, ry, rot, seed, dim);
    }

    // 正面・前方の針金格子を重ねる
    for (let i = 0; i < N * N; i++) if (frontFinal[i]) out[i] = frontFinal[i];

    // 主役の上乗せボールは前面針金より上へ大きく元気に二度跳ねる
    drawBall(82, heroY, 13.8 * sx, 13.4 * sy, heroRot, 21, -0.05);
    if (t >= 6 && t <= 8) drawImpactLines(82, heroY, (t - 5) * 1.4);
    if (t >= 21 && t <= 24) drawImpactLines(82, heroY, (t - 20) * 1.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tennis_ball_hopper_wire_hi;
},
function(){
const roll_sticky_memo_cube_hi = (() => {
  // 引き出して切るロール付箋箱　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const lOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 白いアクリルケース・黄色のロール付箋・金属カッター刃
  const box = ["#637085","#8292a8","#a6b5c8","#c7d3e0","#dee6ef","#eff4f9","#fbfdff"].map(hex);
  const yellow = ["#9e6c08","#c98f0e","#eab318","#fad02c","#ffe45c","#fff29e","#fffbd4"].map(hex);
  const steel = ["#2c3542","#4c596b","#738296","#a1b0c4","#d4e0ed","#f5faff"].map(hex);
  const innerD = hex("#323a48");
  const OUT_B = hex("#3c4657"), OUT_Y = hex("#6b4606"), SHADOW = hex("#2f3745");

  // アイソメトリック立方体ケースの射影
  const cx = 74, cy = 78;
  const axX = 36, axY = 18;   // 右手前軸
  const bxX = 36, bxY = -18;  // 右奥軸
  const hz = 34;              // 半高さ
  const det = axX * bxY - bxX * axY;

  function toUV(dx, dy, w) {
    const rhs = dy + w * hz;
    return [(dx * bxY - bxX * rhs) / det, (axX * rhs - dx * axY) / det];
  }
  function boxSDF(u, v, w) {
    const r = 0.14;
    const qx = Math.max(Math.abs(u) - (1 - r), 0);
    const qy = Math.max(Math.abs(v) - (1 - r), 0);
    const qz = Math.max(Math.abs(w) - (1 - r), 0);
    return Math.hypot(qx, qy, qz) + Math.min(Math.max(Math.abs(u) - (1 - r), Math.abs(v) - (1 - r), Math.abs(w) - (1 - r)), 0) - r;
  }

  // 3面直接解析の高速アイソメ立方体（初期化1ms未満！）
  for (let y = 20; y < 134; y++) {
    for (let x = 28; x < 126; x++) {
      const dx = x - cx, dy = y - cy;
      let hit = false, face = 0, tu = 0, tv = 0, tw = 0;

      // 1. 天面 (w = 1)
      const [uT, vT] = toUV(dx, dy, 1);
      if (Math.abs(uT) <= 1.0 && Math.abs(vT) <= 1.0) {
        hit = true; face = 1; tu = uT; tv = vT; tw = 1;
      }
      // 2. 左前面 (v = -1): dx = u*axX - bxX, dy = u*axY - bxY - w*hz
      if (!hit && dx <= 0) {
        const uL = (dx + bxX) / axX;
        if (Math.abs(uL) <= 1.0) {
          const wL = (uL * axY - bxY - dy) / hz;
          if (Math.abs(wL) <= 1.0) { hit = true; face = 2; tu = uL; tv = -1; tw = wL; }
        }
      }
      // 3. 右前面 (u = 1): dx = axX + v*bxX, dy = axY + v*bxY - w*hz
      if (!hit && dx >= 0) {
        const vR = (dx - axX) / bxX;
        if (Math.abs(vR) <= 1.0) {
          const wR = (axY + vR * bxY - dy) / hz;
          if (Math.abs(wR) <= 1.0) { hit = true; face = 3; tu = 1; tv = vR; tw = wR; }
        }
      }
      if (!hit) continue;

      const i = y * N + x;
      baseOcc[i] = 1;
      const micro = (hash2(x, y) - 0.5) * 0.035;

      // 右手前の窓：ロール付箋の黄色い丸巻きが覗く
      if (face === 3 && Math.abs(tv) < 0.72 && Math.abs(tw) < 0.62) {
        const distR = Math.hypot(tv * 0.9, tw * 1.05);
        if (distR < 0.64) {
          if (distR < 0.22) {
            base[i] = distR < 0.14 ? innerD : pick(box, 0.35 + tw * 0.25, x, y, 0.3);
          } else {
            const ring = Math.sin(distR * 44) * 0.07;
            const yv = clamp(0.45 + tw * 0.28 - tv * 0.18 + ring + micro, 0, 1);
            base[i] = pick(yellow, yv, x, y, 0.45);
          }
          continue;
        } else if (distR < 0.72) {
          base[i] = box[1];
          continue;
        }
      }

      // 左手前の上寄り：付箋の引き出しスリット＋ギザギザ金属カッター
      if (face === 2 && Math.abs(tu) < 0.76 && tw > 0.28 && tw < 0.62) {
        if (tw > 0.34 && tw < 0.48) {
          base[i] = tw > 0.42 ? pick(yellow, 0.55 - tu * 0.15, x, y, 0.35) : innerD;
          continue;
        }
        if (tw >= 0.48 && tw <= 0.58) {
          const tooth = Math.sin(tu * 28) > 0.15 ? 0.22 : -0.15;
          base[i] = pick(steel, clamp(0.62 - tu * 0.15 + tooth, 0, 1), x, y, 0.3);
          continue;
        }
      }

      let lum;
      if (face === 1) {
        lum = 0.80 - tu * 0.08 + tv * 0.10 + micro;
        if (Math.abs(tu) > 0.86 || Math.abs(tv) > 0.86) lum += 0.12;
        if (Math.abs(tu) < 0.58 && tv > -0.22 && tv < 0.22) lum -= 0.12;
      } else if (face === 2) {
        lum = 0.64 + tw * 0.14 - tu * 0.08 + micro;
        if (tu < -0.84 || tw > 0.84) lum += 0.12;
      } else {
        lum = 0.40 + tw * 0.16 - tv * 0.08 + micro;
        if (tw < -0.78) lum -= 0.10;
      }
      base[i] = pick(box, clamp(lum, 0, 1), x, y, 0.45);
    }
  }

  // ケース本体の輪郭
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (baseOcc[i]) continue;
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baseFinal[i] = OUT_B;
      }
    }
  }

  // スリットからふわりと引き出されて揺れる黄色のロール付箋シート
  function drawMemoStrip(pull, sway) {
    // 起点：左前面のスリット（u=-0.68..0.68, w=0.42）
    const p0x = cx - 26, p0y = cy + 6;
    const widthX = 50, widthY = 25;
    const totalLen = 28 + pull;
    const steps = Math.ceil(totalLen * 2.2);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps; // 0=スリット口, 1=先端
      const drop = t * totalLen * 0.92;
      const forwardX = -t * (20 + pull * 0.55) + Math.sin(t * Math.PI * 1.1) * sway * 5.2;
      const curveY = Math.sin(t * 2.6) * 2.4 + t * t * sway * 2.0;
      const perf = (Math.abs(t - 0.52) < 0.028);
      for (let s = 0; s <= 56; s++) {
        const u = s / 56;
        const x = Math.round(p0x + u * widthX + forwardX);
        const y = Math.round(p0y + u * widthY + drop + curveY);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        // ミシン目ドット
        if (perf && (s % 5 < 2)) continue;
        let lum = 0.58 + (1 - u) * 0.16 - t * 0.22 + Math.sin(t * 4.5 + sway) * 0.12;
        if (t < 0.12) lum -= 0.14; // スリットの落ち影
        if (t > 0.92) lum += 0.16; // 端の紙カールハイライト
        // 左端と右端の白い糊の微細なツヤ
        if (u > 0.05 && u < 0.10 && t > 0.15) lum += 0.10;
        const i = y * N + x;
        layer[i] = pick(yellow, clamp(lum, 0, 1), x, y, 0.4);
        lOcc[i] = 1;
        // 厚みの縁1px
        if (t > 0.96 && y + 1 < N - 8) {
          layer[(y + 1) * N + x] = yellow[1];
          lOcc[(y + 1) * N + x] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    const pull = (0.5 - 0.5 * Math.cos(ph)) * 13;
    const sway = Math.sin(ph) * 0.8 + Math.sin(ph * 2 + 0.5) * 0.25;

    out.fill(0);
    // 接地市松影
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -48; dx <= 48; dx++) {
        if ((dx * dx) / 2304 + (dy * dy) / 42 <= 1 && ((dx + dy) & 1) === 0) {
          const sx = 78 + dx, sy = 132 + dy;
          if (sx >= 8 && sx <= N - 9 && sy >= 8 && sy <= N - 9) out[sy * N + sx] = SHADOW;
        }
      }
    }

    // キューブケース本体
    for (let i = 0; i < N * N; i++) if (baseFinal[i]) out[i] = baseFinal[i];

    // 引き出されて揺れる黄色の付箋
    layer.fill(0); lOcc.fill(0);
    drawMemoStrip(pull, sway);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (lOcc[i]) out[i] = layer[i];
        else if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - N] || lOcc[i + N]) out[i] = OUT_Y;
      }
    }

    // 金属カッター刃のさりげない反射きらめき
    const sparkX = 48 + Math.round(((t / 32) * 38));
    if (t >= 4 && t <= 16) {
      const sy = Math.round(cy + 8 + (sparkX - 48) * 0.49);
      for (let k = -2; k <= 2; k++) {
        if (sparkX + k >= 8 && sparkX + k <= N - 9) out[sy * N + sparkX + k] = steel[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roll_sticky_memo_cube_hi;
},
function(){
const silver_wire_spool_hi = (() => {
  // 銀細工用の細銀線木製ボビン　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const wireMask = new Uint8Array(N * N); // 銀線上のピクセル記録（光沢スイープ用）
  const wirePos = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.48) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 白木（バーチ材）ボビン＆極細純銀ワイヤー
  const wood = ["#5c432d","#826245","#a88563","#c9a986","#e2c8aa","#f2e1c8","#fcf3e4"].map(hex);
  const silver = ["#293445","#44546b","#667994","#8ea1bd","#b8c9de","#dce7f2","#f5faff"].map(hex);
  const hole = hex("#261a14");
  const OUT_W = hex("#3d2a1b"), OUT_S = hex("#1f2836");
  const SHADOW = hex("#282936");
  const WHITE = hex("#ffffff");

  const CX = 72;
  const botFlangeY = 122, topFlangeY = 42;
  const flangeRX = 46, flangeRY = 17, flangeH = 12;
  const coreRX = 34, coreRY = 12.5;

  function drawFlange(cy, isTop) {
    // 側面厚み（円盤エッジ）
    for (let y = Math.round(cy); y <= Math.round(cy + flangeH + flangeRY); y++) {
      for (let x = Math.round(CX - flangeRX); x <= Math.round(CX + flangeRX); x++) {
        const dx = x - CX;
        const u = dx / flangeRX;
        if (Math.abs(u) > 1) continue;
        const rimBotY = cy + flangeH + flangeRY * Math.sqrt(Math.max(0, 1 - u * u));
        const rimTopY = cy + flangeRY * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < rimTopY - 0.3 || y > rimBotY) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const grain = Math.sin(y * 0.8 + u * 2.5) * 0.08 + (hash2(x, y) - 0.5) * 0.05;
        let lum = clamp(0.18 + 0.68 * (-u * 0.45 + z * 0.64) + grain, 0, 1);
        if (y - rimTopY < 1.8) lum += 0.14;
        if (rimBotY - y < 2.0) lum -= 0.18;
        const i = y * N + x;
        base[i] = pick(wood, lum, x, y, 0.45);
        occ[i] = 1;
      }
    }
    // 上面楕円（年輪・旋盤削り跡）
    for (let y = Math.round(cy - flangeRY); y <= Math.round(cy + flangeRY); y++) {
      for (let x = Math.round(CX - flangeRX); x <= Math.round(CX + flangeRX); x++) {
        const u = (x - CX) / flangeRX, v = (y - cy) / flangeRY;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        const i = y * N + x;
        // 中心の軸穴（上フランジのみ貫通表現）
        if (isTop && d < 0.28) {
          base[i] = d < 0.21 ? hole : pick(wood, 0.22 - v * 0.18, x, y, 0.3);
          occ[i] = 1;
          continue;
        }
        const lathe = Math.sin(d * 22) * 0.06 + (hash2(x, y) - 0.5) * 0.04;
        let lum = clamp(0.66 - u * 0.18 - v * 0.22 + lathe, 0, 1);
        if (isTop && d > 0.90) lum += 0.12;
        if (!isTop && d < 0.80) lum -= 0.22; // 銀線から落ちる影
        base[i] = pick(wood, lum, x, y, 0.42);
        occ[i] = 1;
      }
    }
  }

  // 下の木製フランジ → 中央の極細純銀ワイヤー巻き → 上の木製フランジ
  drawFlange(botFlangeY, false);

  // 極細銀線の巻胴（28段以上の整然とした銀線コイル！）
  for (let y = Math.round(topFlangeY + flangeH); y <= Math.round(botFlangeY + coreRY - 2); y++) {
    for (let x = Math.round(CX - coreRX); x <= Math.round(CX + coreRX); x++) {
      const u = (x - CX) / coreRX;
      if (Math.abs(u) > 1) continue;
      const archY = Math.sqrt(Math.max(0, 1 - u * u)) * coreRY;
      // 巻きの最下端は下フランジ上面にぴったり沿わせる
      if (y > botFlangeY + archY - 0.2 || y < topFlangeY + flangeH + archY * 0.65 - 4) continue;
      // 微細な斜め巻き角でコイル段差を作る
      const wireY = y + u * 2.1;
      const coil = (wireY / 2.65) - Math.floor(wireY / 2.65);
      const bump = Math.sin(coil * Math.PI); // 各1本ごとの丸み
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const cylLit = clamp(0.16 + 0.72 * (-u * 0.50 + z * 0.68), 0, 1);
      // 上下フランジの付け根の落ち影
      const topShadow = y < topFlangeY + flangeH + archY * 0.65 + 4 ? -0.22 : 0;
      const botShadow = y > botFlangeY + archY - 4 ? -0.14 : 0;
      // 銀特有のシャープな二重スペキュラー帯
      const spec1 = Math.exp(-Math.pow((u + 0.36) / 0.16, 2)) * 0.38;
      const spec2 = Math.exp(-Math.pow((u - 0.52) / 0.13, 2)) * 0.20;
      const shade = clamp(cylLit * (0.45 + 0.68 * bump) + spec1 + spec2 + topShadow + botShadow, 0, 1);
      const i = y * N + x;
      base[i] = pick(silver, shade, x, y, 0.35);
      occ[i] = 1;
      wireMask[i] = 1;
      wirePos[i] = (u + 1) * 0.5 + (y - 54) / 160;
    }
  }

  drawFlange(topFlangeY, true);

  // 静的なボビン輪郭付け
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const wHit = wireMask[i - 1] || wireMask[i + 1] || wireMask[i - N] || wireMask[i + N];
        baseFinal[i] = wHit ? OUT_S : OUT_W;
      }
    }
  }

  // 右側へくるりと弧を描いて伸びる純銀ワイヤー先端（ベジェ曲線サンプル）
  const tailPts = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    let px, py;
    if (t < 0.55) {
      const s = t / 0.55;
      // 巻胴から右下へ優雅にカーブ
      px = 104 + s * 36 + Math.sin(s * Math.PI) * 10;
      py = 102 + Math.sin(s * 2.2) * 14 + s * 16;
    } else {
      const s = (t - 0.55) / 0.45;
      // 先端でくるりと一回転の銀細工カール！
      const ang = -0.35 + s * Math.PI * 1.9;
      const rad = 11 - s * 3.5;
      px = 129 + Math.cos(ang) * rad;
      py = 126 + Math.sin(ang) * rad;
    }
    tailPts.push([px, py, t]);
  }

  function drawTail(shPos, tipSpark) {
    // 先に外枠
    for (const [px, py] of tailPts) {
      const bx = Math.round(px), by = Math.round(py);
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 5) {
          const x = bx + ox, y = by + oy;
          if (x >= 8 && y >= 8 && x <= N - 9 && y <= N - 9 && !occ[y * N + x]) out[y * N + x] = OUT_S;
        }
      }
    }
    // 銀線の立体芯線
    for (const [px, py, t] of tailPts) {
      const bx = Math.round(px), by = Math.round(py);
      const gl = Math.exp(-Math.pow((t - shPos) / 0.14, 2));
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (ox * ox + oy * oy > 2) continue;
        const x = bx + ox, y = by + oy;
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const lit = clamp(0.45 - oy * 0.25 - ox * 0.15 + gl * 0.65, 0, 1);
        out[y * N + x] = gl > 0.72 && oy <= 0 ? WHITE : pick(silver, lit, x, y, 0.25);
      }
    }
    if (tipSpark > 0.15) {
      const last = tailPts[tailPts.length - 1];
      const cx = Math.round(last[0]), cy = Math.round(last[1]);
      const r = Math.round(tipSpark * 8);
      for (let k = -r; k <= r; k++) {
        if (cx + k >= 8 && cx + k <= N - 9) out[cy * N + cx + k] = k === 0 ? WHITE : silver[5];
        if (cy + k >= 8 && cy + k <= N - 9) out[(cy + k) * N + cx] = k === 0 ? WHITE : silver[5];
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const sweep = -0.15 + (t / 30) * 1.45;
    out.fill(0);

    // 接地市松影
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -46; dx <= 46; dx++) {
        if ((dx * dx) / 2116 + (dy * dy) / 42 <= 1 && ((dx + dy) & 1) === 0) {
          out[(142 + dy) * N + (72 + dx)] = SHADOW;
        }
      }
    }

    // ボビン＋光沢の走る細銀線コイル
    for (let i = 0; i < N * N; i++) {
      const c = baseFinal[i];
      if (!c) continue;
      if (wireMask[i]) {
        const d = Math.abs(wirePos[i] - sweep);
        if (d < 0.085) {
          out[i] = d < 0.032 ? WHITE : silver[6];
          continue;
        }
      }
      out[i] = c;
    }

    // ワイヤー先端のきらり移動
    const tailSh = (t / 36) * 1.25 - 0.1;
    const spark = t >= 24 && t <= 34 ? Math.sin(((t - 24) / 10) * Math.PI) : 0;
    drawTail(tailSh, spark);

    // 巻胴上の小さなきらめき星
    if (t >= 8 && t <= 16) {
      const r = Math.round(Math.sin(((t - 8) / 8) * Math.PI) * 7);
      const sx = 56, sy = 78;
      for (let k = -r; k <= r; k++) {
        out[sy * N + sx + k] = k === 0 ? WHITE : silver[6];
        out[(sy + k) * N + sx] = k === 0 ? WHITE : silver[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silver_wire_spool_hi;
},
function(){
const faction_reputation_seal_hi = (() => {
  // 友好度を示す蝋印リボン勲章UI　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sealBuf = new Uint32Array(N * N);
  const sealOcc = new Uint8Array(N * N);
  const sealSpec = new Uint8Array(N * N); // 斜め光沢対象マスク
  const ribBuf = new Uint32Array(N * N);
  const ribOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 深紅の封蝋・黄金の握手紋・金縁リボン
  const wax = ["#2e040c","#4f0915","#73101e","#991826","#bd2430","#db3842","#f26063","#ff9c99"].map(hex);
  const rib = ["#33050e","#540b18","#7a1322","#a11e2d","#c42d3b","#df4952"].map(hex);
  const gold = ["#4a2505","#78400a","#ab6311","#d68e1c","#f2bc30","#ffe066","#fff6bd"].map(hex);
  const OUT_W = hex("#260309");
  const WHITE = hex("#fff4eb");

  // 蝋印（有機的に波打つ溶けた封蝋の縁＋盛り上がった厚肉リング＋窪み盤面）
  const CX = 82, CY = 68;
  for (let y = 16; y <= 120; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = x - CX, dy = y - CY;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // 溶けた蝋の有機的な波打ち輪郭（12箇所の不規則な溜まり）
      const waxEdge = 46.5 + Math.sin(ang * 7 + 0.4) * 2.8 + Math.cos(ang * 11 - 0.8) * 1.9 + Math.sin(ang * 3 + 1.2) * 1.6;
      if (r > waxEdge) continue;

      const i = y * N + x;
      sealOcc[i] = 1;
      sealSpec[i] = 1;

      const nx = dx / waxEdge, ny = dy / waxEdge;
      const micro = (hash2(x, y) - 0.5) * 0.04;
      let lum;

      if (r > 32.5) {
        // 盛り上がった外周ワックスリム（立体的な丸みと照り返し！）
        const t = clamp((r - 32.5) / (waxEdge - 32.5), 0, 1);
        const ridge = Math.sin(t * Math.PI); // 中央がぷっくり高い
        const slope = Math.cos(t * Math.PI);
        const lightDir = (-nx * 0.55 - ny * 0.65);
        lum = 0.24 + ridge * 0.36 + lightDir * (0.28 + 0.16 * slope) + micro;
        // 蝋のツヤ帯（左上リム＆右下反射）
        if (ridge > 0.62 && nx * -0.7 + ny * -0.7 > 0.35) lum += 0.28;
        if (t > 0.86) lum -= 0.18; // 外側落ち込み
        // 微細な気泡くぼみ表現
        if (hash2(x >> 1, y >> 1) > 0.985 && t > 0.3 && t < 0.75) lum -= 0.24;
      } else if (r > 29.5) {
        // 盤面外周の段差溝と金色の飾り細輪
        const gRing = Math.abs(r - 30.8) < 1.0;
        if (gRing) {
          sealBuf[i] = pick(gold, clamp(0.45 - nx * 0.28 - ny * 0.32, 0, 1), x, y, 0.3);
          continue;
        }
        lum = 0.18 + (-nx * 0.15 - ny * 0.15);
      } else {
        // 窪んだ中央印盤面
        lum = 0.36 - ny * 0.16 - nx * 0.14 + micro;
        if (Math.hypot(dx + 8, dy + 10) < 12) lum += 0.14;
      }
      sealBuf[i] = pick(wax, clamp(lum, 0, 1), x, y, 0.45);
    }
  }

  // 黄金の握手紋を立体エンボスで刻印
  function stampGold(x, y, hVal) {
    x = Math.round(x); y = Math.round(y);
    if (x < 30 || y < 20 || x > 134 || y > 116) return;
    const i = y * N + x;
    if (!sealOcc[i]) return;
    // 左上に明るい縁・右下に影の浮き彫り
    sealBuf[i] = pick(gold, clamp(hVal, 0, 1), x, y, 0.28);
    if (sealOcc[i + 1 + N] && hVal > 0.5 && sealBuf[i + 1 + N] !== gold[5]) {
      // 影はwaxの暗段へ
      if (sealBuf[i + 1 + N] !== gold[3] && sealBuf[i + 1 + N] !== gold[4] && sealBuf[i + 1 + N] !== gold[2]) {
        sealBuf[i + 1 + N] = wax[0];
      }
    }
  }
  function stampCapsule(x0, y0, x1, y1, r, extraL = 0) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / len2, 0, 1);
        const px = x0 + dx * t, py = y0 + dy * t;
        const d = Math.hypot(x - px, y - py);
        if (d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const nu = (x - px) / r, nv = (y - py) / r;
        const lit = clamp(0.28 + 0.68 * (-0.38 * nu - 0.56 * nv + 0.68 * nz) + extraL, 0, 1);
        stampGold(x, y, lit);
      }
    }
  }

  // 左袖口・左腕 → 中央の握り合う手 → 右腕・右袖口
  // 袖カフ
  stampCapsule(60, 62, 65, 76, 4.6, -0.04);
  stampCapsule(104, 62, 99, 76, 4.6, -0.04);
  // 腕・手のひら
  stampCapsule(64, 68, 79, 64, 5.2, 0.05);
  stampCapsule(100, 68, 85, 64, 5.2, 0.05);
  stampCapsule(74, 64, 86, 72, 6.2, 0.08);
  // 重なり合う親指と4本の指の彫刻
  stampCapsule(79, 59, 86, 61, 2.7, 0.14);
  stampCapsule(77, 67, 86, 71, 2.2, 0.06);
  stampCapsule(76, 71, 84, 75, 2.1, 0.04);
  stampCapsule(75, 75, 82, 78, 2.0, 0.0);
  // 上の小さな友好シンボル（星ダイヤ）
  for (let k = -4; k <= 4; k++) {
    stampGold(CX + k, 49, 0.85 - Math.abs(k) * 0.08);
    stampGold(CX, 49 + k, 0.85 - Math.abs(k) * 0.08);
  }
  // 蝋印の輪郭焼き込み
  const sealFinal = new Uint32Array(sealBuf);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (sealOcc[i]) continue;
      if (sealOcc[i - 1] || sealOcc[i + 1] || sealOcc[i - N] || sealOcc[i + N]) {
        sealFinal[i] = OUT_W;
      }
    }
  }

  // 下へ誇らしげに揺れる2本の金縁サテンリボン
  function drawRibbon(side, sway) {
    const startX = CX + side * 18;
    const startY = 98;
    const len = 51;
    for (let step = 0; step <= len; step++) {
      const t = step / len; // 0=封蝋裏, 1=燕尾先端
      const cx = startX + side * (t * 20) + Math.sin(t * 2.6 + side * 0.6) * (3 + sway * 5.2) + t * sway * 4;
      const cy = startY + step * 0.96;
      const hw = 10.5 + t * 2.2;
      for (let s = -hw; s <= hw; s += 0.5) {
        const u = Math.abs(s) / hw;
        // 燕尾カット（V字の切れ込み）
        if (t > 0.78 && (1 - u) * 0.22 > (1 - t)) continue;
        const x = Math.round(cx + s);
        const y = Math.round(cy);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const i = y * N + x;
        ribOcc[i] = 1;
        // 布のふわり波打ちと金縁ライン
        if (u > 0.80 && u < 0.94) {
          ribBuf[i] = pick(gold, clamp(0.42 + (1 - t) * 0.18 + Math.sin(t * 5 + side) * 0.18, 0, 1), x, y, 0.3);
        } else {
          const fold = Math.sin((s / hw) * 2.8 + t * 3.0 + sway) * 0.14;
          const underShadow = step < 12 ? -0.30 * (1 - step / 12) : 0;
          ribBuf[i] = pick(rib, clamp(0.50 + fold + underShadow - t * 0.12, 0, 1), x, y, 0.42);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const swayL = Math.sin(ph) * 0.9;
    const swayR = Math.sin(ph + 0.55) * 0.9;
    const shineLine = -55 + (t / 28) * 145; // 斜めに走る光沢座標

    out.fill(0);
    // 1. 揺れる二本のリボン（奥層）
    ribBuf.fill(0); ribOcc.fill(0);
    drawRibbon(-1, swayL);
    drawRibbon(1, swayR);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (ribOcc[i]) out[i] = ribBuf[i];
        else if (ribOcc[i - 1] || ribOcc[i + 1] || ribOcc[i - N] || ribOcc[i + N]) out[i] = OUT_W;
      }
    }

    // 2. 蝋印本体（前面＋斜め光沢スイープ）
    const bob = Math.round(Math.sin(ph) * 1.1);
    for (let y = 14; y <= 122; y++) {
      const dy = y + bob;
      if (dy < 8 || dy > N - 9) continue;
      for (let x = 24; x <= 140; x++) {
        const i = y * N + x;
        const c = sealFinal[i];
        if (!c) continue;
        if (sealSpec[i]) {
          const diag = (x - CX) * 0.8 + (y - CY) * 0.65;
          const dist = Math.abs(diag - shineLine);
          if (dist < 10) {
            if (dist < 3.6 && c !== gold[0] && c !== gold[1]) {
              out[dy * N + x] = (c === gold[4] || c === gold[5] || c === gold[6]) ? WHITE : wax[7];
              continue;
            }
            if (c === wax[2] || c === wax[3] || c === wax[4]) {
              out[dy * N + x] = wax[6];
              continue;
            }
          }
        }
        out[dy * N + x] = c;
      }
    }

    // 3. 蝋印左上の常時光点ときらめき星
    if (t >= 10 && t <= 19) {
      const r = Math.round(Math.sin(((t - 10) / 9) * Math.PI) * 8);
      const sx = 54, sy = 42 + bob;
      for (let k = -r; k <= r; k++) {
        out[sy * N + sx + k] = k === 0 ? WHITE : gold[6];
        out[(sy + k) * N + sx] = k === 0 ? WHITE : gold[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return faction_reputation_seal_hi;
},
function(){
const copper_measuring_spoons_hi = (() => {
  // 輪で束ねた四連の銅製計量スプーン　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.44) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 赤銅色マルチランプ＋金属リング用シルバー
  const copper = ["#3b160e","#632414","#8f381c","#b85026","#db6e35","#f29555","#ffc082","#ffe6c4"].map(hex);
  const steel = ["#2b323d","#525e70","#7e8da3","#aebcc9","#dce5ed","#ffffff"].map(hex);
  const OUT_C = hex("#2e110b"), OUT_S = hex("#1f2530");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    layer[i] = c; occ[i] = 1;
  }

  function flush(edge) {
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edge;
      }
    }
    layer.fill(0); occ.fill(0);
  }

  // スプーン1本（吊り穴付きの柄＋窪んだ丸い赤銅ボウル）
  function drawSpoon(pivX, pivY, ang, hLen, bRad, hw, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const bowlCx = pivX + ca * (hLen + bRad * 0.72);
    const bowlCy = pivY + sa * (hLen + bRad * 0.72);

    // 1. 平打ち銅の柄
    for (let s = 2; s <= hLen; s += 0.5) {
      const f = s / hLen;
      const w = hw * (0.95 - f * 0.25) + (f < 0.16 ? 1.8 * Math.sin((f / 0.16) * Math.PI) : 0);
      const px = pivX + ca * s, py = pivY + sa * s;
      for (let t = -w; t <= w; t += 0.5) {
        // 根元のリング穴
        if (s >= 6 && s <= 12 && Math.hypot(s - 9, t) < 2.2) continue;
        const u = t / Math.max(0.5, w);
        const micro = (hash2(Math.round(px + nx * t), Math.round(py + ny * t)) - 0.5) * 0.04;
        let lum = 0.52 - u * 0.28 + (1 - f) * 0.08 + micro;
        if (Math.abs(u) > 0.78) lum += u < 0 ? 0.18 : -0.22;
        if (Math.abs(f - sheen) < 0.11) lum += 0.34;
        // 刻印ライン装飾
        if (f > 0.42 && f < 0.62 && Math.abs(u) < 0.24) lum -= 0.20;
        setP(px + nx * t, py + ny * t, pick(copper, clamp(lum, 0, 1), Math.round(px + nx * t), Math.round(py + ny * t), 0.38));
      }
    }

    // 2. 窪みのある丸ボウル（外縁の巻きリム＋内側の深い赤銅反射！）
    const rr = Math.ceil(bRad) + 2;
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > bRad) continue;
        const u = dx / bRad, v = dy / bRad;
        const rn = d / bRad;
        let lum;
        if (rn > 0.80) {
          // 縁のリム（左上側が光り、右下側は引き締め）
          const rim = Math.sin(((rn - 0.80) / 0.20) * Math.PI);
          lum = 0.36 + rim * 0.28 + (-u * 0.34 - v * 0.38);
        } else {
          // 内側の凹面（右上奥は暗く、左下内壁に明るい反射光！）
          const inner = 1 - rn / 0.80;
          lum = 0.14 + (u * 0.38 + v * 0.44) + inner * 0.16;
          if (Math.hypot(u - 0.28, v - 0.24) < 0.28) lum += 0.32;
          if (Math.hypot(u + 0.30, v + 0.30) < 0.28) lum -= 0.12;
        }
        if (sheen > 0.65) {
          const sp = Math.exp(-Math.pow((u + v + (sheen - 0.9) * 2.5) / 0.28, 2));
          lum += sp * 0.46;
        }
        setP(bowlCx + dx, bowlCy + dy, pick(copper, clamp(lum, 0, 1), Math.round(bowlCx + dx), Math.round(bowlCy + dy), 0.38));
      }
    }
    flush(OUT_C);
  }

  function drawRing(cx, cy, rOuter, rInner) {
    for (let dy = -rOuter - 1; dy <= rOuter + 1; dy++) {
      for (let dx = -rOuter - 1; dx <= rOuter + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < rInner || d > rOuter) continue;
        const u = dx / rOuter, v = dy / rOuter;
        const mid = 1 - Math.abs(d - (rOuter + rInner) * 0.5) / ((rOuter - rInner) * 0.5);
        const lit = clamp(0.28 + mid * 0.42 - u * 0.24 - v * 0.26, 0, 1);
        setP(cx + dx, cy + dy, pick(steel, lit, Math.round(cx + dx), Math.round(cy + dy), 0.35));
      }
    }
    flush(OUT_S);
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let k = -r; k <= r; k++) {
      if (cx + k >= 8 && cx + k <= N - 9) out[cy * N + cx + k] = k === 0 ? steel[5] : copper[7];
      if (cy + k >= 8 && cy + k <= N - 9) out[(cy + k) * N + cx] = k === 0 ? steel[5] : copper[7];
    }
  }

  return function(frame = 0) {
    out.fill(0); layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    // 扇のように広がってから揃う動き
    const fan = 0.5 - 0.5 * Math.cos(ph);
    const spread = 0.26 + fan * 0.24;

    const ringX = 82, ringY = 26;
    // 後ろのリング半分
    drawRing(ringX, ringY, 12.5, 8.6);

    // 4本（大→中→小→極小）
    const specs = [
      { idx: 0, base: Math.PI / 2 - spread * 1.45, hLen: 72, r: 22.0, hw: 6.2 },
      { idx: 1, base: Math.PI / 2 - spread * 0.45, hLen: 68, r: 17.5, hw: 5.5 },
      { idx: 2, base: Math.PI / 2 + spread * 0.50, hLen: 64, r: 14.0, hw: 4.8 },
      { idx: 3, base: Math.PI / 2 + spread * 1.45, hLen: 60, r: 10.8, hw: 4.2 }
    ];

    for (const s of specs) {
      const shPhase = ((t - s.idx * 4) % 36 + 36) % 36;
      const sheen = shPhase < 18 ? shPhase / 12 : -1;
      const ang = s.base;
      const pivX = ringX + Math.cos(ang) * 7.5;
      const pivY = ringY + Math.sin(ang) * 7.5;
      drawSpoon(pivX, pivY, ang, s.hLen, s.r, s.hw, sheen);
    }

    // 手前のリング上弧を少し重ねて通している感を出す
    for (let a = 0.1; a < Math.PI - 0.1; a += 0.04) {
      for (let rad = 8.8; rad <= 12.2; rad += 0.7) {
        const x = Math.round(ringX + Math.cos(a) * rad);
        const y = Math.round(ringY + Math.sin(a) * rad);
        if (x >= 8 && y >= 8 && x <= N - 9 && y <= N - 9) out[y * N + x] = steel[Math.sin(a) > 0.7 ? 4 : 3];
      }
    }

    // 揃った後の4連きらめき
    if (t >= 26 && t <= 34) {
      const p = Math.sin(((t - 26) / 8) * Math.PI);
      drawSpark(54, 108, p * 7);
      drawSpark(74, 112, p * 6);
      drawSpark(95, 106, p * 5);
      drawSpark(113, 98, p * 4);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_measuring_spoons_hi;
},
function(){
const floating_hexagon_shelves_hi = (() => {
  // 蜂の巣状に組んだ六角壁棚　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const lOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 明るいオーク材・テラコッタ鉢・多肉と観葉の緑
  const wood = ["#4a2a14","#6b3e1f","#8f572b","#b3753d","#cf9454","#e5b473","#f5d49c"].map(hex);
  const potT = ["#521f16","#7d3120","#ab472c","#cf633e","#e8845a"].map(hex);
  const potW = ["#636c7a","#909bab","#bcc6d4","#dee6ed","#f7fbff"].map(hex);
  const leaf = ["#184023","#246331","#358a40","#4fb04e","#78d166","#abe88e"].map(hex);
  const soil = hex("#2f1c14");
  const OUT_W = hex("#361d0e"), OUT_L = hex("#132b19");
  const GLOW = hex("#ffefc2");

  // 多角形塗り潰し（六角棚の各木板用）
  function fillQuad(pts, shadeFn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(8, Math.floor(y0)); y1 = Math.min(N - 9, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(8, Math.round(xs[k])), xb = Math.min(N - 9, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          base[i] = shadeFn(x, y);
          occ[i] = 1;
        }
      }
    }
  }

  // フラットトップ六角形の木枠（奥行き側板＋正面縁）を描画
  function drawHexShelf(cx, cy, R, rIn) {
    const outer = [], inner = [], back = [];
    for (let k = 0; k < 6; k++) {
      const a = k * (Math.PI / 3);
      outer.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
      inner.push([cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn]);
      // 内側奥へ少し左上シフトした奥行き
      back.push([cx + Math.cos(a) * (rIn - 1.5) - 5, cy + Math.sin(a) * (rIn - 1.5) - 4]);
    }
    // 1. 奥側の内壁（上・右は暗め、下板は光を受ける棚面！）
    const innerLight = [0.22, 0.72, 0.62, 0.34, 0.20, 0.28];
    for (let k = 0; k < 6; k++) {
      const nk = (k + 1) % 6;
      const lit = innerLight[k];
      fillQuad([inner[k], inner[nk], back[nk], back[k]], (x, y) => {
        const gr = Math.sin((x + y * 0.6) * 0.7) * 0.05 + (hash2(x, y) - 0.5) * 0.04;
        return pick(wood, clamp(lit + gr, 0, 1), x, y, 0.45);
      });
    }
    // 2. 正面の六角木枠エッジ（上辺が最も明るい！）
    const faceLight = [0.58, 0.48, 0.62, 0.78, 0.88, 0.74];
    for (let k = 0; k < 6; k++) {
      const nk = (k + 1) % 6;
      const lit = faceLight[k];
      const ang = (k + 0.5) * (Math.PI / 3);
      fillQuad([outer[k], outer[nk], inner[nk], inner[k]], (x, y) => {
        const gr = Math.sin((x * Math.cos(ang) + y * Math.sin(ang)) * 0.9) * 0.06;
        const micro = (hash2(x, y) - 0.5) * 0.04;
        return pick(wood, clamp(lit + gr + micro, 0, 1), x, y, 0.42);
      });
    }
  }

  // 三つの蜂の巣六角棚（左上・右上・下中央）
  const shelves = [
    [54, 58, 36, 29],
    [110, 58, 36, 29],
    [82, 106, 36, 29]
  ];
  for (const [x, y, R, rI] of shelves) drawHexShelf(x, y, R, rI);

  // 棚枠の輪郭付け
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) baseFinal[i] = OUT_W;
    }
  }

  // 小さな鉢と揺れる葉（毎フレーム合成）
  function drawPot(cx, by, topW, botW, h, ramp) {
    for (let dy = 0; dy <= h; dy++) {
      const f = dy / h;
      const y = Math.round(by - h + dy);
      const hw = (topW + (botW - topW) * f) * 0.5;
      const rim = dy < 3.5 ? 1.5 : 0;
      for (let dx = -Math.ceil(hw + rim); dx <= Math.ceil(hw + rim); dx++) {
        const u = dx / Math.max(1, hw + rim);
        const lit = clamp(0.32 + 0.56 * (-u * 0.45 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.65) + (dy < 3.5 ? 0.14 : 0), 0, 1);
        const x = Math.round(cx + dx);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const i = y * N + x;
        layer[i] = pick(ramp, lit, x, y, 0.38);
        lOcc[i] = 1;
      }
    }
    // 鉢の土
    for (let dx = -Math.floor(topW * 0.4); dx <= Math.floor(topW * 0.4); dx++) {
      const x = Math.round(cx + dx), y = Math.round(by - h);
      layer[y * N + x] = soil; lOcc[y * N + x] = 1;
    }
  }

  function drawPlantLeaf(ox, oy, ang, len, wid, bend) {
    const steps = Math.ceil(len * 2.2);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const a = ang + bend * t * t;
      const cx = ox + Math.cos(ang + bend * t * 0.4) * (t * len);
      const cy = oy + Math.sin(ang + bend * t * 0.4) * (t * len);
      const lx = -Math.sin(a), ly = Math.cos(a);
      const w = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(cx + lx * s), y = Math.round(cy + ly * s);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const v = clamp(0.42 + t * 0.25 + (s < 0 ? 0.16 : -0.14) + (Math.abs(s) < 0.6 ? 0.18 : 0), 0, 1);
        const i = y * N + x;
        layer[i] = pick(leaf, v, x, y, 0.38);
        lOcc[i] = 1;
      }
    }
  }

  // 右上棚に置く小さな本2冊（静的アクセント）
  for (let y = 70; y <= 82; y++) {
    for (let x = 114; x <= 128; x++) {
      baseFinal[y * N + x] = y < 76 ? pick(potT, 0.5 + (x - 114) / 28, x, y, 0.3) : pick(potW, 0.5 + (x - 114) / 28, x, y, 0.3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.14;
    const sway2 = Math.sin(ph + 1.1) * 0.12;
    const warm = Math.sin(ph) * 0.5 + 0.5;

    out.fill(0);
    // 木枠＋温かな光沢呼吸
    for (let i = 0; i < N * N; i++) {
      let c = baseFinal[i];
      if (!c) continue;
      if (warm > 0.55 && c === wood[5] && ((i % N) < 96) && (Math.floor(i / N) < 90)) {
        c = wood[6];
      }
      out[i] = c;
    }

    // 鉢植え＆そよぐ緑の葉
    layer.fill(0); lOcc.fill(0);
    // 左上棚：テラコッタ鉢＋観葉植物
    drawPot(54, 83, 20, 14, 14, potT);
    drawPlantLeaf(54, 68, -1.6 + sway, 22, 4.8, 0.18 + sway * 0.4);
    drawPlantLeaf(51, 69, -2.3 + sway * 0.9, 19, 4.4, -0.25);
    drawPlantLeaf(57, 69, -0.82 + sway * 1.1, 20, 4.5, 0.25);
    drawPlantLeaf(48, 70, 2.3 + sway * 0.6, 15, 3.4, -0.22);

    // 右上棚：白い小鉢＋丸い多肉ロゼット
    drawPot(101, 83, 18, 13, 12, potW);
    drawPlantLeaf(101, 70, -1.55 + sway2 * 0.5, 13, 4.5, 0.05);
    drawPlantLeaf(100, 70, -2.35 + sway2 * 0.6, 12, 4.2, -0.15);
    drawPlantLeaf(102, 70, -0.78 + sway2 * 0.6, 12, 4.2, 0.15);

    // 下中央棚：背高の観葉鉢（中央で元気に揺れる）
    drawPot(82, 131, 21, 15, 15, potT);
    drawPlantLeaf(82, 115, -1.56 + sway2, 24, 5.2, 0.12 + sway2 * 0.5);
    drawPlantLeaf(79, 116, -2.25 + sway2 * 0.8, 21, 4.6, -0.28);
    drawPlantLeaf(85, 116, -0.88 + sway2 * 0.9, 21, 4.6, 0.28);

    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (lOcc[i]) out[i] = layer[i];
        else if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - N] || lOcc[i + N]) out[i] = OUT_L;
      }
    }

    // 温かい木枠コーナーの光粒
    if (warm > 0.72) {
      for (const [gx, gy] of [[54, 24], [110, 24], [82, 72]]) {
        out[gy * N + gx] = GLOW;
        out[gy * N + gx + 1] = GLOW;
        out[gy * N + gx - 1] = GLOW;
        out[(gy - 1) * N + gx] = GLOW;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_hexagon_shelves_hi;
},
function(){
const cordless_mini_mop_hi = (() => {
  // 二枚パッドの電動回転モップ　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 白い家電ボディ・青いマイクロファイバーパッド・銀パイプ
  const body = ["#616f85","#8292a8","#a6b5c8","#c8d4e3","#e0e8f2","#f2f6fb","#ffffff"].map(hex);
  const padB = ["#0d2e5c","#164a8a","#1f6ab5","#338fd6","#5bb4eb","#92d4f7","#d0efff"].map(hex);
  const dark = ["#1b222e","#2f394a","#485469","#6a778f"].map(hex);
  const led = ["#0f9ab5","#3de1ff","#c7f9ff"].map(hex);
  const OUT_W = hex("#364152"), OUT_B = hex("#0b2242");
  const SHADOW = hex("#263140");
  const SPARK = hex("#e8fcff");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(x, y, c) {
    x = (x + 0.5) | 0; y = (y + 0.5) | 0;
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    layer[i] = c; occ[i] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge) {
    if (bx1 < bx0) return;
    const yA = by0 - 1, yB = by1 + 1, xA = bx0 - 1, xB = bx1 + 1;
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) {
      const s = y * N + bx0, e = y * N + bx1 + 1;
      layer.fill(0, s, e); occ.fill(0, s, e);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 青い回転マイクロファイバーパッド（逆回転がはっきり見える放射ウェッジ＋もふもふ縁！）
  function drawPad(cx, cy, rx, ry, rotAng) {
    const px0 = Math.floor(cx - rx - 3), px1 = Math.ceil(cx + rx + 3);
    const py0 = Math.floor(cy - ry - 3), py1 = Math.ceil(cy + ry + 3);
    const invRX = 1 / rx, invRY = 1 / ry;
    // 側面の厚み
    for (let y = Math.floor(cy); y <= py1 + 8; y++) {
      const dyTop = y - cy;
      const dyBot = dyTop - 8;
      const vt2 = (dyTop * invRY) * (dyTop * invRY);
      const vb2 = (dyBot * invRY) * (dyBot * invRY);
      if (vb2 > 1.15) continue;
      for (let x = px0; x <= px1; x++) {
        const u = (x - cx) * invRX;
        const u2 = u * u;
        if (u2 + vb2 > 1.06 || u2 + vt2 < 0.85) continue;
        const fuzz = ((x * 7 + y * 13) & 3) * 0.03 - 0.045;
        const lit = clamp(0.20 + (1 - Math.abs(u)) * 0.35 + fuzz, 0, 1);
        setP(x, y, pick(padB, lit, x, y, 0.5));
      }
    }
    // パッド上面（放射状の繊維モップ筋が回転する！）
    for (let y = py0; y <= py1; y++) {
      const v = (y - cy) * invRY;
      const v2 = v * v;
      if (v2 > 1.14) continue;
      for (let x = px0; x <= px1; x++) {
        const u = (x - cx) * invRX;
        const r2 = u * u + v2;
        if (r2 > 1.14) continue;
        const ang = Math.atan2(v, u);
        const tuft = 1 + Math.sin(ang * 14 + rotAng * 2) * 0.055;
        if (r2 > tuft * tuft) continue;
        const r = Math.sqrt(r2);
        const sector = Math.sin((ang - rotAng) * 6);
        const swirl = Math.sin((ang - rotAng) * 3 + r * 3.5);
        const fuzz = ((((x * 374761393) ^ (y * 668265263)) >>> 24) / 255 - 0.5) * 0.14;
        let lit = 0.44 + sector * 0.18 + swirl * 0.08 - u * 0.18 - v * 0.18 + fuzz;
        if (r < 0.22) lit = 0.20;
        else if (r > 0.86) lit += 0.10;
        setP(x, y, pick(padB, clamp(lit, 0, 1), x, y, 0.48));
      }
    }
  }

  // 斜めの持ち手パイプ
  function drawPole(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 1.15);
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + dx * f, cy = y0 + dy * f;
      for (let t = -ir; t <= ir; t++) {
        if (Math.abs(t) > r) continue;
        const u = t / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const lit = clamp(0.22 + 0.72 * (-u * 0.52 + z * 0.65), 0, 1);
        const px = (cx + nx * t + 0.5) | 0, py = (cy + ny * t + 0.5) | 0;
        setP(px, py, pick(ramp, lit, px, py, 0.35));
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let k = -r; k <= r; k++) {
      if (cx + k >= 8 && cx + k <= N - 9) out[cy * N + cx + k] = SPARK;
      if (cy + k >= 8 && cy + k <= N - 9) out[(cy + k) * N + cx] = SPARK;
    }
  }

  return function(frame = 0) {
    out.fill(0); layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const vibY = Math.round(Math.sin(ph * 6) * 0.7);

    // 接地市松影
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -60; dx <= 60; dx++) {
        if ((dx * dx) / 3600 + (dy * dy) / 96 <= 1 && ((dx + dy) & 1) === 0) {
          out[(128 + dy) * N + (82 + dx)] = SHADOW;
        }
      }
    }

    // 1. 下の二枚の青い回転マイクロファイバーパッド（逆回転！）
    drawPad(53, 108 + vibY, 31, 16, ph * 2);
    drawPad(111, 108 + vibY, 31, 16, -ph * 2);
    flush(OUT_B);

    // 2. 白い丸型ヘッド（二連ドーム形・家電らしい清潔な光沢！）
    for (let y = 70; y <= 116; y++) {
      for (let x = 22; x <= 142; x++) {
        const dL = Math.hypot((x - 55) / 30, (y - 95) / 18);
        const dR = Math.hypot((x - 109) / 30, (y - 95) / 18);
        const inBridge = Math.abs(x - 82) <= 28 && y >= 78 && y <= 108;
        const d = Math.min(dL, dR);
        if (d > 1 && !inBridge) continue;
        // 側面の厚みと天面のツヤ
        let lum;
        if (y > 99) {
          lum = 0.36 - (y - 99) * 0.015 - Math.abs(x - 82) / 180;
        } else {
          const u = (x - 82) / 60, v = (y - 88) / 22;
          const z = Math.sqrt(Math.max(0, 1 - clamp(d * d, 0, 1)));
          lum = 0.56 + z * 0.30 - u * 0.14 - v * 0.16;
          if (Math.hypot((x - 52) / 18, (y - 84) / 7) < 0.7 || Math.hypot((x - 104) / 18, (y - 84) / 7) < 0.7) lum += 0.24;
        }
        // 中央のバンパー溝ライン
        if (y === 99 || y === 100) lum -= 0.20;
        setP(x, y + vibY, pick(body, clamp(lum, 0, 1), x, y, 0.38));
      }
    }
    // 稼働LEDインジケーター（水色に呼吸点灯）
    const ledIdx = Math.sin(ph * 2) > 0 ? 2 : 1;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx / 25 + dy * dy / 4 <= 1) setP(82 + dx, 95 + vibY + dy, led[Math.abs(dx) < 2 ? ledIdx : 0]);
    }
    flush(OUT_W);

    // 3. 首振りジョイント＋右上へ伸びるコードレス柄パイプ
    drawPole(82, 86 + vibY, 82, 72 + vibY, 8.2, dark);
    flush(OUT_W);
    drawPole(82, 74 + vibY, 132, 24, 5.2, body);
    // 上部のダークグレー握りグリップ端
    drawPole(120, 36, 136, 20, 6.2, dark);
    flush(OUT_W);

    // 4. 回転に合わせて弾む水色のきらめき光粒
    const sp1 = Math.sin((t / 12) * Math.PI * 2);
    const sp2 = Math.sin(((t + 4) / 12) * Math.PI * 2);
    if (sp1 > 0.2) drawSpark(26 + (t % 12) * 0.8, 122 - (t % 12) * 0.6, sp1 * 6.5);
    if (sp2 > 0.2) drawSpark(138 - ((t + 4) % 12) * 0.8, 122 - ((t + 4) % 12) * 0.5, sp2 * 6.5);
    if (t % 18 < 7) drawSpark(82, 124, Math.sin((t % 18) / 7 * Math.PI) * 5.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cordless_mini_mop_hi;
},
function(){
const covered_wooden_bridge_hi = (() => {
  // 赤い板壁と屋根の屋根付き木橋　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const winMask = new Uint8Array(N * N);
  const waterMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 赤い板壁・暗い切妻瓦屋根・石垣橋台・白枠・澄んだ青い川・温かな小窓
  const redWall = ["#400e14","#61171c","#852223","#ab312b","#cb4335","#e36149","#f58c6c"].map(hex);
  const roof = ["#171c26","#242b38","#333d4e","#465266","#5d6b82","#7988a1"].map(hex);
  const woodD = ["#291610","#452416","#63351f","#824a2b","#a3623a"].map(hex);
  const trimW = ["#828d9e","#a9b4c4","#cfd8e3","#edf2f7"].map(hex);
  const stone = ["#343640","#4e515e","#696c7a","#878a96","#a9abb5"].map(hex);
  const water = ["#0d3d6e","#145996","#1f7bbd","#389fd9","#6bc6f0","#a8e2fa","#ebf9ff"].map(hex);
  const amber = ["#964a0d","#d97f18","#ffbc36","#ffe885","#fff8c9"].map(hex);
  const OUT_R = hex("#26080c"), OUT_D = hex("#131821"), OUT_B = hex("#0a2747");

  function setP(x, y, c, maskType = 0) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    base[i] = c; occ[i] = 1;
    if (maskType === 1) winMask[i] = 1;
    if (maskType === 2) waterMask[i] = 1;
  }

  // 1. 橋の下を流れる澄んだ青い川（楕円ベースの川面帯）
  for (let y = 104; y <= 142; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 64, v = (y - 122) / 18;
      if (u * u + v * v > 1.0 + Math.sin(x * 0.16) * 0.08) continue;
      const depth = clamp(0.42 - Math.abs(v) * 0.18 + (u * -0.08), 0, 1);
      setP(x, y, pick(water, depth, x, y, 0.35), 2);
    }
  }

  // 2. 両岸の石垣橋台（左岸・右岸の重厚な石積み）
  function drawAbutment(x0, x1, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // 石積みの目地パターン
        const row = Math.floor((y - y0) / 6);
        const shift = (row & 1) ? 5 : 0;
        const col = Math.floor((x - x0 + shift) / 11);
        const mortar = ((y - y0) % 6 === 0) || ((x - x0 + shift) % 11 === 0);
        const stVar = (hash2(col + row * 7, row) - 0.5) * 0.24;
        const shade = mortar ? 0.10 : clamp(0.54 + stVar - (y - y0) / 48, 0, 1);
        if (x === x1 && y > y1 - 8 && (x + y) % 2 === 0) continue;
        setP(x, y, pick(stone, shade, x, y, 0.42));
      }
    }
  }
  drawAbutment(16, 46, 98, 128);
  drawAbutment(118, 148, 98, 128);

  // 橋の下の丸太床桁（水面に濃い影を落とす）
  for (let y = 97; y <= 106; y++) {
    for (let x = 22; x <= 142; x++) {
      const beam = ((x - 22) % 16 < 3) ? -0.18 : 0;
      const lum = clamp(0.42 - (y - 97) * 0.04 + beam, 0, 1);
      setP(x, y, pick(woodD, lum, x, y, 0.4));
    }
  }

  // 3. 赤い板張りの側壁（右側面・斜め3/4見え）
  // 橋の正面入口（左）：x=20..56, 側壁：x=56..142
  for (let y = 62; y <= 98; y++) {
    for (let x = 54; x <= 142; x++) {
      // 縦板張り（1枚ごとに色調差と溝！）
      const plankIdx = Math.floor((x - 54) / 6);
      const seam = (x - 54) % 6 === 0;
      const plankVar = (hash2(plankIdx, 3) - 0.5) * 0.14;
      const grain = Math.sin(y * 0.5 + plankIdx * 1.9) * 0.04;
      // 軒下の濃い影
      const eaveSh = y < 68 ? -0.26 * (1 - (y - 62) / 6) : 0;
      let lum = clamp(0.54 + plankVar + grain + eaveSh - (x - 54) / 280, 0, 1);
      if (seam) lum -= 0.24;
      // 左上・右上の白枠トリム
      if (x <= 57 || x >= 139 || y === 97) {
        setP(x, y, pick(trimW, 0.72 - (y - 62) / 110, x, y, 0.3));
      } else {
        setP(x, y, pick(redWall, lum, x, y, 0.48));
      }
    }
  }

  // 側壁に並ぶ三つの温かな光る小窓（白十字格子枠！）
  const winXs = [70, 96, 122];
  for (const wx of winXs) {
    for (let y = 73; y <= 88; y++) {
      for (let x = wx - 6; x <= wx + 6; x++) {
        if (x === wx - 6 || x === wx + 6 || y === 73 || y === 88 || x === wx || y === 80) {
          setP(x, y, pick(trimW, 0.78 - (y - 73) / 40, x, y, 0.2));
        } else {
          const glow = clamp(0.66 - Math.hypot(x - wx, y - 80) * 0.03, 0, 1);
          setP(x, y, pick(amber, glow, x, y, 0.3), 1);
        }
      }
    }
  }

  // 4. 正面の三角切妻壁とアーチ入口（左：x=20..56）
  for (let y = 32; y <= 98; y++) {
    const roofHalf = y < 62 ? Math.round(((y - 30) / 32) * 19) : 18;
    const cx = 38;
    for (let x = cx - roofHalf; x <= cx + roofHalf; x++) {
      if (y >= 64 && Math.abs(x - cx) <= 10) {
        // 暗いトンネル橋内部（奥に木の梁と小さな出口の明かり）
        const arch = y < 74 ? Math.hypot((x - cx) / 10, (y - 74) / 10) : 0;
        if (arch <= 1) {
          const depth = clamp((y - 64) / 34, 0, 1);
          const floor = y >= 90 ? pick(woodD, 0.38 + (98 - y) * 0.03, x, y, 0.35) : pick(woodD, 0.08 + depth * 0.14, x, y, 0.3);
          setP(x, y, floor);
          if (y === 82 && Math.abs(x - cx) < 3) setP(x, y, amber[1]);
          continue;
        }
      }
      // 正面の赤い縦板張り（軒の白縁取り）
      const plankIdx = Math.floor(x / 5);
      const seam = x % 5 === 0;
      const pv = (hash2(plankIdx, 7) - 0.5) * 0.14;
      let lum = clamp(0.64 + pv - (y < 38 ? 0.12 : 0), 0, 1);
      if (seam) lum -= 0.22;
      if (Math.abs(x - cx) >= roofHalf - 1 || (y >= 63 && y <= 65)) {
        setP(x, y, pick(trimW, 0.78, x, y, 0.25));
      } else {
        setP(x, y, pick(redWall, lum, x, y, 0.45));
      }
    }
  }
  // 入口の小看板（木製）
  for (let y = 55; y <= 61; y++) for (let x = 31; x <= 45; x++) {
    setP(x, y, (y === 55 || y === 61 || x === 31 || x === 45) ? trimW[2] : woodD[2]);
  }

  // 5. 重厚な暗い切妻瓦屋根（1枚ずつ段違いの瓦／シングル質感！）
  // 棟: (38, 28) → (138, 28)、手前軒: (54, 65) → (148, 65)、左奥軒: (16, 65)
  for (let y = 26; y <= 65; y++) {
    const f = (y - 26) / 39; // 0=棟, 1=軒
    const xStart = Math.round(38 - f * 21);
    const xEnd = Math.round(132 + f * 16);
    for (let x = xStart; x <= xEnd; x++) {
      // 左破風縁（斜め三角の上）
      const leftEdge = 38 - f * 21;
      const rightFront = 38 + f * 19;
      if (x < rightFront) {
        // 正面破風側の厚い屋根縁
        if (x < leftEdge + 3.2) setP(x, y, pick(roof, 0.76, x, y, 0.25));
        continue;
      }
      // 瓦（スレートシングル）の段重ねテクスチャ！
      const row = Math.floor((y - 26) / 4.2);
      const colShift = (row & 1) ? 4 : 0;
      const inRow = ((y - 26) % 4.2) / 4.2;
      const tileCol = Math.floor((x + colShift) / 8);
      const tileEdge = ((x + colShift) % 8 === 0);
      const tileVar = (hash2(tileCol, row) - 0.5) * 0.22;
      let lum = 0.52 + (1 - f) * 0.16 + tileVar;
      if (inRow > 0.76) lum -= 0.28; // 瓦の重なり段影！
      else if (inRow < 0.22) lum += 0.12; // 上端光
      if (tileEdge) lum -= 0.18;
      // 棟瓦キャップ
      if (y <= 30) lum = 0.72 - (y - 26) * 0.06;
      // 軒先の明るい破風トリム
      if (y >= 63) lum = 0.28;
      setP(x, y, pick(roof, clamp(lum, 0, 1), x, y, 0.45));
    }
  }
  // 破風板の白い斜めトリム
  for (let i = 0; i <= 38; i++) {
    const f = i / 38;
    const lx = 38 - f * 20, rx = 38 + f * 18, py = 28 + i;
    setP(lx, py, trimW[3]); setP(lx + 1, py, trimW[2]);
    setP(rx, py, trimW[3]); setP(rx - 1, py, trimW[2]);
  }
  // 棟端の小さな飾り（銅風見または棟キャップ）
  for (let x = 36; x <= 134; x++) {
    setP(x, 26, roof[5]);
    setP(x, 27, roof[4]);
  }

  // 静的ベースに色味変化アウトラインを付ける
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const isW = waterMask[i - 1] || waterMask[i + 1] || waterMask[i - N] || waterMask[i + N];
        baseFinal[i] = isW ? OUT_B : y < 66 ? OUT_D : OUT_R;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const winGlow = Math.sin(ph) * 0.5 + 0.5;
    out.set(baseFinal);

    // 流れる青い川面のさざ波と白い反射煌めき
    for (let y = 104; y <= 142; y++) {
      for (let x = 16; x <= 148; x++) {
        const i = y * N + x;
        if (!waterMask[i]) continue;
        // 左→右へさらさら流れる波紋位相
        const flow = (x - t * 2.2) * 0.22 + y * 0.35;
        const w1 = Math.sin(flow) + Math.sin((x - t * 1.4) * 0.42 - y * 0.25) * 0.6;
        // 橋の下の濃い映り込み影
        const under = y < 114 && x > 44 && x < 120 ? -0.22 : 0;
        let lum = 0.45 + w1 * 0.16 + under;
        if (w1 > 1.25 && (x + y) % 2 === 0) {
          out[i] = water[6]; // 白いきらめき泡
          continue;
        }
        // 石垣際の小さな白波
        if ((x < 50 || x > 114) && y > 118 && y < 130 && Math.sin(x * 0.6 - t * 0.4) > 0.5) {
          out[i] = water[5];
          continue;
        }
        out[i] = pick(water, clamp(lum, 0, 1), x, y, 0.35);
      }
    }

    // 小窓の温かな呼吸灯
    if (winGlow > 0.35) {
      for (let y = 73; y <= 88; y++) {
        for (let x = 62; x <= 130; x++) {
          const i = y * N + x;
          if (!winMask[i]) continue;
          const v = winGlow > 0.72 ? 4 : 3;
          if (out[i] === amber[2] || out[i] === amber[3]) out[i] = amber[v];
        }
      }
    }

    // 川面にこぼれる小さな金の窓映り
    if (winGlow > 0.4) {
      for (const wx of winXs) {
        const rx = wx + Math.round(Math.sin(ph + wx) * 2);
        const ry = 114 + ((t + wx) % 6);
        if (waterMask[ry * N + rx]) {
          out[ry * N + rx] = amber[3];
          if (waterMask[ry * N + rx + 1]) out[ry * N + rx + 1] = amber[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return covered_wooden_bridge_hi;
}
]);

window.pixelBatch("8881-16bit",[
function(){
const tool_silver_key_16bit = (() => {
  // 銀の鍵 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  const S0 = pack("#3a4663");
  const S1 = pack("#5c6d91");
  const S2 = pack("#889ec0");
  const S3 = pack("#b6c9e0");
  const S4 = pack("#e1eefc");
  const S5 = pack("#ffffff");
  const B1 = pack("#6c9ed1");
  const B2 = pack("#a3d0f5");
  const Y0 = pack("#fff3b0");
  const Y1 = pack("#7ee8ff");

  // 45度回転座標（左上→右下）に沿って銀の鍵を構築
  const ux = Math.SQRT1_2, uy = Math.SQRT1_2;
  const vx = -Math.SQRT1_2, vy = Math.SQRT1_2;
  const ox = 21, oy = 21; // 持ち手楕円の中心

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const metalColor = (n, u, sheenPos) => {
    // 左上光と滑らかに走るハイライト帯
    const dist = Math.abs(u - sheenPos);
    if (dist < 2.2) return S5;
    if (dist < 4.5 && n > 0.15) return S4;
    if (n > 0.78) return S4;
    if (n > 0.48) return S3;
    if (n > 0.18) return S2;
    if (n > -0.15) return (u > 12 && n > -0.05) ? B1 : S1;
    return S0;
  };

  function drawKey(sheenPos, bob) {
    buf.fill(0);
    mask.fill(0);
    const cy0 = oy + bob;

    // 1. 先端の三段の歯（シャフトの下側 +v 方向）
    // u: 25〜43 付近に三段の歯を配置
    const teeth = [
      { u0: 27.5, u1: 31.2, h: 10.5 }, // 一段目（長め）
      { u0: 32.8, u1: 36.2, h: 7.4 },  // 二段目（中）
      { u0: 37.8, u1: 42.2, h: 12.6 }  // 三段目（最長・先端側）
    ];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - ox;
        const dy = y - cy0;
        const u = dx * ux + dy * uy;
        const v = dx * vx + dy * vy;

        let col = 0;

        // 楕円の持ち手（外周 13.6 x 11.4、内側の透明穴 5.8 x 4.6）
        const bu = (u + 0.5) / 13.6;
        const bv = v / 11.4;
        const bd = bu * bu + bv * bv;
        const hu = (u + 1.2) / 5.7;
        const hv = v / 4.4;
        const hd = hu * hu + hv * hv;

        if (bd <= 1.0 && hd >= 1.0) {
          // 持ち手の立体的なベベル法線
          const r = Math.sqrt(bd);
          const mid = 0.72;
          const rimN = 1 - Math.abs(r - mid) / 0.36;
          const light = -0.52 * bu - 0.56 * bv + 0.62 * clamp(rimN, 0, 1);
          // 内側の縁は少し暗めに締める
          let n = hd < 1.38 ? light - 0.38 : light;
          // 持ち手の上端に小さな装飾くぼみ
          if (u < -9.5 && Math.abs(v) < 2.2) n -= 0.18;
          // 持ち手の左下に青い反射光
          col = metalColor(n, u, sheenPos);
          if (bv > 0.45 && bu < -0.1 && Math.abs(u - sheenPos) > 4.5 && n > -0.1 && n < 0.32) {
            col = B1;
          }
          if (bv < -0.5 && bu > -0.5 && bu < 0.3 && Math.abs(r - 0.68) < 0.16) {
            col = S4;
          }
        }

        // 持ち手と軸をつなぐ段付きリング（カラー）
        if (!col && u >= 10.6 && u <= 16.0 && Math.abs(v) <= 5.4) {
          const edge = u < 11.4 || u > 15.2 ? -0.3 : 0.15;
          const groove = Math.abs(u - 13.3) < 0.85 ? -0.35 : 0.12;
          const side = -v / 5.4;
          const n = 0.35 + side * 0.52 + edge + groove;
          col = metalColor(n, u, sheenPos);
        }

        // 装飾の小リング（持ち手先端側）
        if (!col && u >= -16.8 && u <= -12.8 && Math.abs(v) <= 3.2) {
          const du = (u + 14.5) / 2.6;
          const dv = v / 3.2;
          if (du * du + dv * dv <= 1.0) {
            const n = -0.5 * dv - 0.4 * du + 0.5;
            col = metalColor(n, u, sheenPos);
          }
        }

        // 鍵の軸（円柱状のシャフト）
        if (!col && u >= 15.5 && u <= 43.8 && Math.abs(v) <= 3.25) {
          const side = -v / 3.25;
          // シャフト中央の細い溝をさりげなく刻む
          const tipShade = u > 42.4 ? -0.3 : 0;
          const round = Math.sqrt(Math.max(0, 1 - side * side));
          let n = 0.22 + side * 0.58 + round * 0.22 + tipShade;
          col = metalColor(n, u, sheenPos);
          // 軸下端に澄んだ空色の照り返し
          if (v > 1.35 && v <= 2.35 && Math.abs(u - sheenPos) > 4.2) col = B1;
          if (v > 2.35 && Math.abs(u - sheenPos) > 4.2) col = S0;
        }

        // 先端の丸みキャップ
        if (!col && u > 43.5 && u <= 45.8 && Math.abs(v) <= 3.0) {
          const cu = (u - 43.5) / 2.3;
          const cv = v / 3.0;
          if (cu * cu + cv * cv <= 1.0) {
            const n = -0.45 * cv - 0.3 * cu + 0.42;
            col = metalColor(n, u, sheenPos);
          }
        }

        // 三段の歯
        if (!col) {
          for (let ti = 0; ti < teeth.length; ti++) {
            const t = teeth[ti];
            if (u >= t.u0 && u <= t.u1 && v >= 2.2 && v <= t.h) {
              const bevelU = (u - t.u0) / (t.u1 - t.u0);
              const tip = v > t.h - 1.5;
              let n = 0.52 - bevelU * 0.58 + (tip ? -0.25 : 0.08);
              if (ti === 2 && v > 8.6 && u > t.u0 + 2.2) n += 0.28; // 三段目の先端カット光沢
              // 歯の付け根に薄い暗線
              if (v < 3.4) n -= 0.28;
              col = metalColor(n, u, sheenPos);
              if (bevelU < 0.28 && v > 3.6 && v < t.h - 1.8 && Math.abs(u - sheenPos) > 4.5) {
                col = B2;
              }
              break;
            }
          }
          // 歯同士の連結ベース（一体感のある段付きプレート）
          if (!col && u >= 27.6 && u <= 42.1 && v >= 2.6 && v <= 5.2) {
            let n = 0.14 - (v - 2.6) * 0.1;
            if ((u > 31.1 && u < 32.9) || (u > 36.1 && u < 37.9)) {
              n -= 0.22;
            }
            col = metalColor(n, u, sheenPos);
          }
        }

        if (col) {
          const i = y * S + x;
          buf[i] = col;
          mask[i] = 1;
        }
      }
    }

    // 外輪郭 + 持ち手内穴の輪郭を 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 4芒星のきらめき
    function sparkle(cx, cy, r, tint) {
      cx = Math.round(cx);
      cy = Math.round(cy + bob);
      if (r <= 0) return;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      // 外周ドットは控えめな輪郭付きで見やすくする
      set(cx, cy, S5);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? tint : S5;
        set(cx - k, cy, c);
        set(cx + k, cy, c);
        set(cx, cy - k, c);
        set(cx, cy + k, c);
      }
      if (r >= 3) {
        set(cx - 1, cy - 1, tint);
        set(cx + 1, cy - 1, tint);
        set(cx - 1, cy + 1, tint);
        set(cx + 1, cy + 1, tint);
      }
    }

    // 光沢移動に同期したきらめき
    const tNorm = ((sheenPos + 20) / 76);
    if (tNorm > 0.14 && tNorm < 0.42) {
      const p = Math.sin(((tNorm - 0.14) / 0.28) * Math.PI);
      sparkle(13, 14, Math.round(p * 3.8), Y1);
    }
    if (tNorm > 0.48 && tNorm < 0.78) {
      const p = Math.sin(((tNorm - 0.48) / 0.30) * Math.PI);
      sparkle(36, 31, Math.round(p * 3.4), Y0);
    }
    if (tNorm > 0.66 && tNorm < 0.94) {
      const p = Math.sin(((tNorm - 0.66) / 0.28) * Math.PI);
      sparkle(50, 52, Math.round(p * 3.2), Y1);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const sheenPos = -22 + (f / 36) * 78;
    const bob = Math.round(Math.sin((f / 36) * Math.PI * 2) * 1.4);
    drawKey(sheenPos, bob);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_silver_key_16bit;
},
function(){
const tool_scroll_magic_16bit = (() => {
  // 魔法の巻物 12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = hex("#251728");
  // 羊皮紙
  const P0 = hex("#8a6642");
  const P1 = hex("#b88d5c");
  const P2 = hex("#dbba86");
  const P3 = hex("#f0d9ae");
  const P4 = hex("#fff4d9");
  // 木の軸
  const W0 = hex("#45251a");
  const W1 = hex("#6f3c25");
  const W2 = hex("#9d5c35");
  const W3 = hex("#c8844c");
  const W4 = hex("#e5ab70");
  // 真鍮の軸飾り
  const G0 = hex("#7a4b14");
  const G1 = hex("#b87c22");
  const G2 = hex("#ecc03f");
  const G3 = hex("#fff08a");
  // 魔法の青紋様
  const M0 = hex("#1d408c");
  const M1 = hex("#2c74d6");
  const M2 = hex("#55baff");
  const M3 = hex("#a6e6ff");
  const M4 = hex("#f0fcff");
  // ほどけた赤い紐
  const R0 = hex("#731d2f");
  const R1 = hex("#ba3445");
  const R2 = hex("#e8666a");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 1.1); // 軸の上下のわずかな呼吸
    const glow = 0.5 + 0.5 * Math.sin(ph * 2); // 紋様の発光強さ（2周期）
    const glowAlt = 0.5 + 0.5 * Math.cos(ph * 2);

    const topY = 14 - breath;
    const botY = 54 + breath;

    // 1. 羊皮紙本体（わずかにうねる左右の端）
    for (let y = topY + 2; y <= botY - 2; y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      const swayL = Math.round(Math.sin(t * Math.PI * 2.2 + ph) * 1.4);
      const swayR = Math.round(Math.sin(t * Math.PI * 2.2 + ph + 1.1) * 1.4);
      // 羊皮紙の小さな欠け（味のある古文書風）
      const notchL = (y > 28 && y < 31) ? 2 : (y === 41 ? 1 : 0);
      const notchR = (y > 39 && y < 42) ? 2 : (y === 24 ? 1 : 0);
      const xl = 16 + swayL + notchL;
      const xr = 52 + swayR - notchR;

      for (let x = xl; x <= xr; x++) {
        let c = P3;
        const edgeDist = Math.min(x - xl, xr - x);
        // 巻き棒の下の落ち影
        if (y <= topY + 7) c = y <= topY + 5 ? P0 : P1;
        else if (y >= botY - 6) c = y >= botY - 4 ? P1 : P2;
        // 端の経年ヤケとゆらぎ立体感
        else if (edgeDist === 0) c = P1;
        else if (edgeDist === 1) c = P2;
        else {
          const wave = Math.sin(t * Math.PI * 2.2 + ph);
          if (x < 23 && wave < 0) c = P2;
          else if (x < 29 && y < 29) c = P4;
          else if (x > 44) c = P2;
          else if ((x + y * 3) % 29 === 0) c = P2;
          else c = P3;
        }
        // 外縁から1px内側に細い縁線を入れて引き締める
        if (edgeDist === 0 && (y % 2 === 0 || notchL || notchR)) c = P0;
        setPx(x, y, c);
      }
    }

    // 2. 右端にさりげなく垂れた赤い結び紐
    for (let k = 0; k < 10; k++) {
      const rx = 52 + Math.round(k * 0.45 + Math.sin(ph + k * 0.35) * 1.2);
      const ry = 42 + k;
      if (ry < 55) {
        setPx(rx, ry, k < 3 ? R0 : (k % 2 ? R1 : R2));
        setPx(rx + 1, ry, k < 4 ? R0 : R1);
      }
    }

    // 3. 中央に浮かぶ青い魔法紋様
    const cx = 34;
    const cy = 34;
    const outerR = 11.2;
    const innerR = 7.4;
    for (let y = cy - 14; y <= cy + 14; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 13.5) continue;
        const ang = Math.atan2(dy, dx);
        let hit = 0; // 1=淡いハロー 2=主線 3=核の輝き

        // 外円リング
        if (Math.abs(r - outerR) < 0.72) hit = 2;
        else if (Math.abs(r - outerR) < 1.35) hit = Math.max(hit, 1);

        // 内円リング
        if (Math.abs(r - innerR) < 0.58) hit = Math.max(hit, 2);

        // 回転する六角形風ダイヤ・星紋様
        const rotA = ang - ph * 0.5;
        const diamond = Math.abs(Math.cos(rotA * 2)) * 0.42 + 0.58;
        if (Math.abs(r - 7.1 * diamond) < 0.6 && r > 2.2) hit = Math.max(hit, 2);

        // 4方向のルーンの点
        for (let q = 0; q < 4; q++) {
          const qa = q * Math.PI * 0.5 + ph * 0.25;
          const px = Math.cos(qa) * 9.3;
          const py = Math.sin(qa) * 9.3;
          if (Math.hypot(dx - px, dy - py) < 1.05) hit = 3;
        }

        // 中心のダイヤモンドコア
        if (Math.abs(dx) + Math.abs(dy) <= 2.3) hit = 3;
        else if (Math.abs(dx) + Math.abs(dy) <= 3.5 && hit < 2) hit = 1;

        if (hit === 3) {
          setPx(x, y, glow > 0.35 ? M4 : M3);
        } else if (hit === 2) {
          setPx(x, y, glow > 0.68 ? M3 : (glow > 0.25 ? M2 : M1));
        } else if (hit === 1 && glow > 0.22) {
          setPx(x, y, glow > 0.65 ? M2 : M1);
        }
      }
    }

    // 上下に添える古代文字風の記号ライン（文字ではない抽象ドット列）
    const lineColor = glowAlt > 0.45 ? M1 : M0;
    for (let i = -9; i <= 9; i++) {
      if (Math.abs(i) % 3 === 0) continue;
      if (topY + 9 < cy - 11) setPx(cx + i, topY + 9, i % 2 === 0 ? M2 : lineColor);
      if (botY - 8 > cy + 11) setPx(cx + i, botY - 8, i % 2 === 0 ? lineColor : M2);
    }

    // 4. 上下の巻いた羊皮紙ロール + 木の軸 + 真鍮キャップ
    function drawRoll(ry, isTop) {
      // 真鍮のキャップ（左右）
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? 7 : 54;
        const x1 = side < 0 ? 13 : 60;
        for (let y = ry - 3; y <= ry + 3; y++) {
          const dy = y - ry;
          for (let x = x0; x <= x1; x++) {
            const distEnd = side < 0 ? x - x0 : x1 - x;
            if (distEnd === 0 && Math.abs(dy) >= 3) continue;
            if (distEnd === 1 && Math.abs(dy) === 3) continue;
            let c = G1;
            if (dy <= -2) c = G3;
            else if (dy === -1) c = G2;
            else if (dy === 0) c = G2;
            else if (dy === 1) c = G1;
            else c = G0;
            if (distEnd === 3) c = G0;
            setPx(x, y, c);
          }
        }
      }

      // 巻いた紙本体（横長円柱）
      for (let y = ry - 4; y <= ry + 4; y++) {
        const dy = y - ry;
        const paperTone = dy <= -3 ? P4 : dy === -2 ? P4 : dy <= 0 ? P3 : dy <= 2 ? P2 : P1;
        for (let x = 13; x <= 55; x++) {
          let c = paperTone;
          // 紙の重なり段線
          if (isTop && dy === 2 && (x >= 16 && x <= 52)) c = P1;
          if (!isTop && dy === -2 && (x >= 16 && x <= 52)) c = P2;
          // 左上の光沢と木の軸がのぞく端面
          if (x <= 15 || x >= 53) {
            c = dy <= -2 ? W4 : dy <= 0 ? W3 : dy <= 2 ? W1 : W0;
            if ((x === 15 && Math.abs(dy) <= 3) || (x === 53 && Math.abs(dy) <= 3)) {
              c = dy <= 0 ? W2 : W0;
            }
          } else if (dy === -4 || dy === 4) {
            c = dy === -4 ? P2 : P0;
          }
          setPx(x, y, c);
        }
      }
      // 巻物の左端にぐるぐる渦巻き模様
      setPx(14, ry - 1, P0);
      setPx(14, ry, W2);
      setPx(14, ry + 1, W0);
      setPx(54, ry - 1, W2);
      setPx(54, ry, W0);
    }

    drawRoll(topY, true);
    drawRoll(botY, false);

    // 5. 輪郭アウトラインを全体に引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. 浮かび上がる青い魔法粒子（アウトラインの後に重ねる）
    const motes = [
      { bx: 24, phase: 0.0, spd: 1, r: 1 },
      { bx: 44, phase: 0.33, spd: 1, r: 1 },
      { bx: 35, phase: 0.62, spd: 1, r: 2 },
      { bx: 18, phase: 0.18, spd: 1, r: 0 },
      { bx: 49, phase: 0.78, spd: 1, r: 0 }
    ];
    for (const m of motes) {
      const life = ((f / 48) * m.spd + m.phase) % 1;
      const mx = Math.round(m.bx + Math.sin(life * Math.PI * 2 + m.phase * 9) * 2.2);
      const my = Math.round(40 - life * 32);
      if (my < 4 || my > 62) continue;
      const bright = life < 0.75 ? M4 : M3;
      const edge = life < 0.75 ? M2 : M1;
      if (m.r === 2 && life > 0.18 && life < 0.65) {
        setPx(mx, my, bright);
        setPx(mx - 1, my, edge);
        setPx(mx + 1, my, edge);
        setPx(mx, my - 1, edge);
        setPx(mx, my + 1, edge);
      } else {
        setPx(mx, my, life < 0.5 ? bright : edge);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_scroll_magic_16bit;
},
function(){
const tool_wooden_chest_16bit = (() => {
  // 木の宝箱 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 木材（温かいオーク）
  const O0 = c32("#421e14");
  const O1 = c32("#6b331c");
  const O2 = c32("#995029");
  const O3 = c32("#c47139");
  const O4 = c32("#e39b56");
  // 鉄の帯金具
  const I0 = c32("#252a3d");
  const I1 = c32("#454e6b");
  const I2 = c32("#6f7e9e");
  const I3 = c32("#a2b3cf");
  const I4 = c32("#dce8f7");
  // 錠前（真鍮・金）
  const G0 = c32("#784210");
  const G1 = c32("#b8751d");
  const G2 = c32("#f0be35");
  const G3 = c32("#fff28c");
  const G4 = c32("#ffffff");
  // 漏れ出す金色の光
  const L0 = c32("#ffab24");
  const L1 = c32("#ffe159");
  const L2 = c32("#fff9ba");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawChest(f) {
    buf.fill(0);
    mask.fill(0);

    // 蓋がカタカタ弾むリズム（待機→小刻み震え→ぱかっと開いて金光→閉じる）
    let lift = 0;
    let jx = 0;
    let bodySquash = 0;
    let beam = 0;
    if (f >= 6 && f <= 9) {
      jx = f % 2 === 0 ? -1 : 1;
      lift = 1;
      beam = 0.45;
    } else if (f >= 10 && f <= 13) {
      lift = 2 + (f === 12 || f === 13 ? 1 : 0);
      beam = 0.75;
    } else if (f >= 14 && f <= 21) {
      lift = 4;
      jx = (f === 15 || f === 18) ? 1 : (f === 16 ? -1 : 0);
      beam = 1.0;
    } else if (f >= 22 && f <= 25) {
      lift = 26 - f;
      beam = (lift / 4) * 0.8;
    } else if (f === 26 || f === 27) {
      bodySquash = 1;
      beam = 0;
    }

    const bx = 0;
    const by = bodySquash;

    // 1. 宝箱の下部（正面 + 少し見える右側面）
    for (let y = 34 + by; y <= 55; y++) {
      const t = (y - (34 + by)) / (55 - (34 + by));
      const xL = 10 + Math.round(t * 2);
      const xMid = 46 + Math.round(t * 1);
      const xR = 57 - Math.round(t * 2);
      for (let x = xL; x <= xR; x++) {
        let c = O2;
        if (x < xMid) {
          // 正面パネル：横板の継ぎ目と木目
          const plank = (y === 41 || y === 48) ? -1 : 0;
          if (y === 34 + by) c = beam > 0.3 ? L1 : O0;
          else if (plank < 0) c = O0;
          else if (y > 52) c = O0;
          else if (y < 38 + by) c = beam > 0.4 ? O4 : O3;
          else if (y < 46) c = ((x * 3 + y) % 19 === 0) ? O2 : O3;
          else c = ((x * 5 + y) % 17 === 0) ? O1 : O2;
          // 帯金具の縦ライン（左 x=15..19、右 x=39..43）
          if ((x >= 14 + Math.round(t) && x <= 19 + Math.round(t)) ||
              (x >= 38 && x <= 43)) {
            const localX = x < 28 ? x - (14 + Math.round(t)) : x - 38;
            if (localX === 0) c = I4;
            else if (localX === 1) c = I3;
            else if (localX === 2 || localX === 3) c = I2;
            else c = I1;
            if (y > 52) c = I0;
            // 金属のリベット鋲
            if (localX === 2 && (y === 38 + by || y === 45 || y === 51)) c = I4;
            if (localX === 3 && (y === 39 + by || y === 46 || y === 52)) c = I0;
          }
          // 側面コーナーの縦鉄フレーム
          if (x <= xL + 2) c = y < 44 ? I2 : I1;
          if (x === xMid - 1 || x === xMid - 2) c = y < 42 ? I2 : I1;
        } else {
          // 右側面（暗めで立体感を出す）
          if (y === 41 || y === 48 || y > 52) c = O0;
          else c = (x > xR - 2 || y > 47) ? O0 : O1;
          // 側面の鉄フレーム
          if (x === xMid || x >= xR - 2 || y >= 52 || y <= 36 + by) {
            c = y < 42 ? I1 : I0;
          }
        }
        put(x + bx, y, c);
      }
    }

    // 2. 蓋の隙間から漏れ出す金色の光帯（蓋が持ち上がったとき）
    if (lift > 0) {
      const gapTop = 34 - lift;
      const gapBot = 35 + by;
      for (let y = gapTop; y <= gapBot; y++) {
        for (let x = 11; x <= 55; x++) {
          const d = Math.abs(x - 31) / 22;
          let c = d < 0.45 ? G4 : d < 0.78 ? L2 : L1;
          if (x > 46) c = d < 0.9 ? L1 : L0;
          if (y === gapTop && lift >= 2) c = L1;
          put(x, y, c);
        }
      }
    }

    // 3. 丸蓋（バレル型のドーム蓋）
    const lidY0 = 15 - lift;
    const lidY1 = 34 - lift;
    for (let y = lidY0; y <= lidY1; y++) {
      const t = (y - lidY0) / (lidY1 - lidY0); // 0=頂点 1=フチ
      const arch = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
      const xL = Math.round(14 - arch * 5);
      const xMid = Math.round(43 + arch * 4);
      const xR = Math.round(52 + arch * 6);
      for (let x = xL; x <= xR; x++) {
        let c = O2;
        if (x < xMid) {
          // ドーム正面の木板（丸みに沿った明暗）
          const plankLine = (t > 0.28 && t < 0.33) || (t > 0.62 && t < 0.67);
          if (plankLine) c = O0;
          else if (t < 0.22) c = O4;
          else if (t < 0.56) c = O3;
          else if (t < 0.85) c = O2;
          else c = O1;
          // 木目のかすれ
          if (!plankLine && (x * 7 + y * 3) % 23 === 0) c = O1;

          // 左と右の鉄アーチ帯
          const leftBand = x >= 15 - Math.round(arch) && x <= 20 - Math.round(arch * 0.6);
          const rightBand = x >= 37 + Math.round(arch * 0.6) && x <= 42 + Math.round(arch * 0.8);
          if (leftBand || rightBand) {
            const loc = leftBand ? x - (15 - Math.round(arch)) : x - (37 + Math.round(arch * 0.6));
            if (t < 0.16) c = I4;
            else if (loc <= 1 && t < 0.72) c = I3;
            else if (loc <= 3) c = t < 0.48 ? I3 : I2;
            else c = t < 0.6 ? I1 : I0;
            // リベット鋲
            if (loc === 2 && (Math.abs(t - 0.35) < 0.05 || Math.abs(t - 0.78) < 0.05)) c = I4;
          }
          // 蓋の端の縁金具
          if (x <= xL + 2 || x >= xMid - 2) {
            c = t < 0.38 ? I3 : t < 0.75 ? I2 : I1;
          }
        } else {
          // ドーム右側面
          if (t < 0.25) c = O2;
          else if (t < 0.65) c = O1;
          else c = O0;
          // 側面の弧を描く鉄バンド
          if (x === xMid || x >= xR - 2 || t > 0.84) {
            c = t < 0.45 ? I2 : I1;
          }
          // 側面中央の補強金具
          if (t > 0.48 && t < 0.62 && x > xMid + 2 && x < xR - 2) c = I0;
        }
        // 下フチの締まり
        if (y === lidY1) c = I0;
        put(x + jx, y, c);
      }
    }

    // 4. 正面中央の大きな真鍮錠前（鍵穴つき）
    const lockY = 30 - Math.round(lift * 0.35) + by;
    const lockX = 25 + Math.round(jx * 0.5);
    for (let y = lockY; y <= lockY + 11; y++) {
      for (let x = lockX; x <= lockX + 9; x++) {
        const dx = x - lockX;
        const dy = y - lockY;
        if ((dx === 0 || dx === 9) && (dy === 0 || dy === 11)) continue;
        let c = G2;
        if (dx === 0 || dy === 0) c = G3;
        else if (dx === 9 || dy === 11) c = G0;
        else if (dx === 8 || dy === 10) c = G1;
        else if (dx <= 2 && dy <= 3) c = G3;
        // 中央の鍵穴
        if ((dx === 4 || dx === 5) && (dy >= 4 && dy <= 8)) c = K;
        if ((dx === 3 || dx === 6) && (dy === 4 || dy === 5)) c = K;
        put(x, y, c);
      }
    }
    // 錠前上部の鉄金具ストッパー
    for (let x = lockX + 2; x <= lockX + 7; x++) {
      put(x, lockY - 1, I2);
      put(x, lockY - 2, I3);
    }

    // 5. 輪郭アウトラインを全体に引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. 隙間から放射状に漏れる光の筋と舞う金粉
    if (beam > 0.25) {
      const rays = [
        { x0: 14, y0: 33 - lift, dx: -1, dy: -0.6, len: Math.round(5 * beam) },
        { x0: 21, y0: 31 - lift, dx: -0.5, dy: -1, len: Math.round(6 * beam) },
        { x0: 44, y0: 32 - lift, dx: 0.7, dy: -0.8, len: Math.round(6 * beam) },
        { x0: 54, y0: 34 - lift, dx: 1, dy: -0.45, len: Math.round(5 * beam) }
      ];
      for (const r of rays) {
        for (let k = 1; k <= r.len; k++) {
          const rx = Math.round(r.x0 + r.dx * k);
          const ry = Math.round(r.y0 + r.dy * k);
          if (rx >= 4 && ry >= 4 && rx < S - 4 && ry < S - 4) {
            put(rx, ry, k < 3 ? L2 : L1);
          }
        }
      }
      // 立ち上る金色のきらめき星
      const starPos = [
        [24, 12, 0.3],
        [49, 14, 0.7],
        [34, 9, 0.5]
      ];
      for (const [sx, sy, thr] of starPos) {
        if (beam > thr) {
          const rise = Math.round(((f - 10) * 0.45) % 4);
          const px = sx;
          const py = sy - rise;
          if (py >= 5) {
            put(px, py, G4);
            put(px - 1, py, L1);
            put(px + 1, py, L1);
            put(px, py - 1, L1);
            put(px, py + 1, L1);
          }
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawChest(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_chest_16bit;
},
function(){
const tool_iron_pickaxe_16bit = (() => {
  // 鉄のつるはし 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const p32 = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = p32("#251728");
  // 木の柄
  const W0 = p32("#452316");
  const W1 = p32("#6e3a20");
  const W2 = p32("#9d5a32");
  const W3 = p32("#c9824b");
  const W4 = p32("#e8ae74");
  // 革グリップ
  const L0 = p32("#301d26");
  const L1 = p32("#54333a");
  const L2 = p32("#7c4f4d");
  // 鋼鉄の頭
  const I0 = p32("#2b3347");
  const I1 = p32("#495675");
  const I2 = p32("#7386ab");
  const I3 = p32("#a8bdd9");
  const I4 = p32("#dce9fa");
  const I5 = p32("#ffffff");
  const GL = p32("#fff1a0");

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    // 振りかぶってから軽く振り下ろす滑らかなループ角度
    const ph = (f / 36) * Math.PI * 2;
    const swing =
      f < 12 ? -0.14 * Math.sin((f / 12) * Math.PI * 0.5)
      : f < 20 ? -0.14 + 0.34 * Math.sin(((f - 12) / 8) * Math.PI * 0.5)
      : 0.20 * Math.cos(((f - 20) / 16) * Math.PI * 0.5);

    // 基礎の対角線角度（左下→右上）に swing を加える
    const ang = -Math.PI * 0.25 + swing;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // 握り手の少し上を支点にする（端の余白を保って回転・占有率78%前後）
    const pivX = 29, pivY = 39;

    // 鋼鉄ヘッドの光沢スイープ位置
    const sheenU = -32 + ((f % 36) / 36) * 64;
    let tipX = 0, tipY = 0;

    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - pivX;
        const dy = y - pivY;
        // ツール空間: u=柄の長さ方向（+は先端側）, v=柄に直交（+は右下側）
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        let col = 0;

        // 1. 両側が尖った曲線状の鋼鉄ヘッド（柄の上部 u≈21.5 を中心に弧を描く）
        const duHead = u - 21.5;
        // 弧の中心線：v に応じて u が後方へ下がる放物線
        const curveU = -0.019 * v * v;
        const absV = Math.abs(v);
        // 中心は厚く、先端 (|v|≈29.5) へ向かって鋭く尖る
        const halfThick = absV < 6.4
          ? 5.5
          : Math.max(0, 5.2 * Math.pow(1 - (absV - 6.4) / 23.1, 0.86));
        if (absV <= 29.5 && Math.abs(duHead - curveU) <= halfThick) {
          const rel = (duHead - curveU) / Math.max(0.5, halfThick); // +1=前縁（上外）、-1=内縁
          const isBackEdge = rel < -0.58;
          const isFrontBevel = rel > 0.42;
          const isCenterCollar = absV < 5.6;
          const isShine = Math.abs(v - sheenU) < 2.6;

          if (isCenterCollar) {
            // ソケット部分の頑丈な四角ブロック感
            if (rel > 0.55) col = I4;
            else if (rel > 0.15) col = I3;
            else if (rel > -0.35) col = I2;
            else col = I1;
            if (absV > 4.2) col = rel > 0 ? I1 : I0;
            // 中央に差し込んだ木の柄の木口がわずかに覗く
            if (absV < 2.6 && duHead > 2.6) col = W2;
            if (absV < 1.8 && duHead > 3.6) col = W1;
          } else if (isShine && rel > -0.4) {
            col = I5;
          } else if (isFrontBevel) {
            // 外側の鋭い刃先
            col = absV > 20 ? I5 : I4;
          } else if (rel > -0.15) {
            col = absV > 22 ? I3 : I2;
          } else if (isBackEdge) {
            col = I0;
          } else {
            col = I1;
          }
          // 鍛造の稜線ハイライト
          if (!isCenterCollar && Math.abs(rel - 0.18) < 0.2 && absV < 22) {
            col = isShine ? I5 : I3;
          }
        }

        // 2. 鋼鉄のソケット留めリング（ヘッド直下）
        if (!col && u >= 13.8 && u <= 18.0 && Math.abs(v) <= 4.3) {
          const s = -v / 4.3;
          col = s > 0.5 ? I4 : s > 0.1 ? I3 : s > -0.35 ? I2 : I0;
          if (u < 14.8) col = I0;
        }

        // 3. 丈夫な木の柄
        if (!col && u >= -27.0 && u <= 18.5) {
          const taper = 3.1 + (u < -21.5 ? 0.75 : 0) + (u > 12 ? 0.4 : 0);
          if (Math.abs(v) <= taper) {
            // 持ち手下部の革巻きグリップ
            if (u >= -23.5 && u <= -11.0) {
              const wrap = Math.floor((u + 23.5) / 3.0) % 2;
              const s = -v / taper;
              col = s > 0.38 ? (wrap ? L2 : L1) : s > -0.25 ? L1 : L0;
              if (Math.abs(((u + 23.5) % 3.0) - 0.2) < 0.42) col = L0;
            } else {
              // 明るい木目柄
              const s = -v / taper;
              const grain = Math.sin(u * 0.58 + v * 1.0) > 0.62;
              if (s > 0.48) col = grain ? W3 : W4;
              else if (s > 0.05) col = grain ? W2 : W3;
              else if (s > -0.45) col = grain ? W1 : W2;
              else col = W0;
              // 柄尻の木口丸み
              if (u < -25.4) col = s > 0 ? W2 : W0;
            }
          }
        }

        if (col) {
          const i = y * S + x;
          buf[i] = col;
          mask[i] = 1;
        }
      }
    }

    // 振り下ろし側の先端座標を算出してきらめきを配置
    const tv = 29.0;
    const tu = 21.5 - 0.019 * tv * tv;
    tipX = Math.round(pivX + tu * ca - tv * sa);
    tipY = Math.round(pivY + tu * sa + tv * ca);

    // 輪郭アウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 打ち下ろし時のきらりスター
    const set = (x, y, c) => {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
    };
    const sparkPhase = f >= 18 && f <= 28 ? Math.sin(((f - 18) / 10) * Math.PI) : 0;
    const r = Math.round(sparkPhase * 4);
    if (r >= 1) {
      const sx = Math.min(S - 6, Math.max(5, tipX));
      const sy = Math.min(S - 6, Math.max(5, tipY));
      set(sx, sy, I5);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? GL : I5;
        set(sx - k, sy, c);
        set(sx + k, sy, c);
        set(sx, sy - k, c);
        set(sx, sy + k, c);
      }
    }
    // 反対側の刃先にも控えめなきらめき
    if (f >= 4 && f <= 12) {
      const p2 = Math.sin(((f - 4) / 8) * Math.PI);
      const r2 = Math.round(p2 * 2.5);
      if (r2 >= 1) {
        const tv2 = -27.5;
        const tu2 = 21.5 - 0.019 * tv2 * tv2;
        const lx = Math.min(S - 5, Math.max(4, Math.round(pivX + tu2 * ca - tv2 * sa)));
        const ly = Math.min(S - 5, Math.max(4, Math.round(pivY + tu2 * sa + tv2 * ca)));
        set(lx, ly, I5);
        for (let k = 1; k <= r2; k++) {
          set(lx - k, ly, I4);
          set(lx + k, ly, I4);
          set(lx, ly - k, I4);
          set(lx, ly + k, I4);
        }
      }
    }
    // 振り下ろしモーションのスピード弧線（わずかなアクセント）
    if (f >= 15 && f <= 19) {
      const sx = Math.min(S - 6, tipX + 3);
      const sy = Math.max(6, tipY - 6);
      set(sx, sy, I4);
      set(sx - 1, sy - 2, I3);
      set(sx - 2, sy - 4, I4);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_pickaxe_16bit;
},
function(){
const tool_wood_torch_16bit = (() => {
  // 木のたいまつ 12fps・32コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = rgb("#251728");
  // 太い木の柄
  const W0 = rgb("#3d1f14");
  const W1 = rgb("#66341f");
  const W2 = rgb("#944f2c");
  const W3 = rgb("#c2723c");
  const W4 = rgb("#e6a05a");
  // 焦げた布と鉄輪
  const C0 = rgb("#362622");
  const C1 = rgb("#5e4236");
  const C2 = rgb("#8c654d");
  const C3 = rgb("#bd926c");
  const I0 = rgb("#2b2d3f");
  const I1 = rgb("#525870");
  const I2 = rgb("#8a95ad");
  // 炎（赤橙〜黄〜白熱核）
  const F0 = rgb("#b82414");
  const F1 = rgb("#e84b18");
  const F2 = rgb("#ff8519");
  const F3 = rgb("#ffc429");
  const F4 = rgb("#fff073");
  const F5 = rgb("#fffbe6");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 32) * Math.PI * 2;
    const glowFlicker = 0.5 + 0.5 * Math.sin(ph * 3 + 0.4);

    // 1. やや傾けたたくましい木柄（左下→上中央）
    const ax = 28, ay = 58; // 柄尻
    const bx = 37, by = 33; // 頭部根元
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let y = 26; y <= 61; y++) {
      for (let x = 18; x <= 48; x++) {
        const rx = x - ax;
        const ry = y - ay;
        const t = rx * ux + ry * uy; // 0..len
        const s = rx * nx + ry * ny; // 左右幅
        if (t < -1 || t > len + 3) continue;
        // 上に向かって少しずつ太くなるシルエット
        const halfW = 3.1 + (t / len) * 2.5;
        if (Math.abs(s) > halfW) continue;

        const sn = s / halfW; // -1(左上側) .. +1(右下側)
        let c = W2;
        if (t < 1.2) {
          c = sn < 0 ? W1 : W0;
        } else if (t > len - 7.5 && t <= len - 4.2) {
          // 焦げ防止と布押さえの鉄バンド
          c = sn < -0.35 ? I2 : sn < 0.25 ? I1 : I0;
          if (Math.abs(s) < 0.9 && glowFlicker > 0.4) c = I2;
        } else if (t > len - 4.2) {
          // 巻き付けた布の根元（炎に近い側は温かい色）
          const fold = Math.sin(t * 1.45 + s * 0.8) > 0.2;
          c = sn < -0.3 ? (glowFlicker > 0.35 ? C3 : C2) : sn < 0.3 ? (fold ? C2 : C1) : C0;
        } else {
          // 木目と炎の照り返し
          const grain = Math.sin(s * 2.4 + Math.sin(t * 0.28) * 1.6) > 0.65;
          if (sn < -0.45) c = t > len - 14 ? (glowFlicker > 0.5 ? W4 : W3) : W3;
          else if (sn < 0.08) c = grain ? W1 : (t > len - 15 ? W3 : W2);
          else if (sn < 0.58) c = grain ? W0 : W1;
          else c = W0;
        }
        put(x, y, c);
      }
    }

    // 2. 先端にふんわり厚く巻かれた布（皿状の燃え台）
    const cx = 37, cy = 30;
    for (let y = 24; y <= 37; y++) {
      for (let x = 26; x <= 48; x++) {
        const ex = (x - cx) / 8.8;
        const ey = (y - cy) / 5.4;
        const d = ex * ex + ey * ey;
        if (d > 1.0) continue;
        // 交差する布の巻き線
        const wrap1 = Math.sin((x - y * 0.65) * 0.72);
        const wrap2 = Math.sin((x + y * 0.55) * 0.62);
        let c = C1;
        if (y <= 27) {
          // 炎が当たる上面は焦げ赤と橙の反射
          c = d < 0.5 ? F0 : (glowFlicker > 0.4 ? C3 : C2);
        } else if (wrap1 > 0.35 || wrap2 > 0.55) {
          c = x < cx ? C3 : C2;
        } else if (x > cx + 3.2 || y > 33) {
          c = C0;
        }
        // 布の小さな垂れ下がり端
        put(x, y, c);
      }
    }
    // 左横に垂れ下がった小さな布の端
    for (let k = 0; k < 5; k++) {
      const tx = 28 - Math.round(k * 0.4);
      const ty = 32 + k;
      put(tx, ty, k < 2 ? C2 : C1);
      put(tx + 1, ty, C0);
    }

    // 3. ゆらゆら大きく燃え上がる炎
    const flameH = 21 + Math.round(Math.sin(ph * 2) * 2.0 + Math.cos(ph * 3) * 1.1);
    const flameBaseY = 29;
    for (let j = 0; j < flameH; j++) {
      const bt = j / Math.max(1, flameH - 1); // 0=根元 1=炎の先端
      // 上に行くほど横幅が絞られ、S字に大きく揺れる
      const sway = Math.sin(ph * 2 - bt * 3.1) * (1.2 + bt * 3.4)
                 + Math.sin(ph * 3 - bt * 1.7) * (0.6 + bt * 1.4);
      // 炎の膨らみプロファイル
      const profile = bt < 0.25
        ? 0.72 + Math.sin((bt / 0.25) * Math.PI * 0.5) * 0.32
        : Math.pow(1 - (bt - 0.25) / 0.75, 0.72) * 1.04;
      const halfW = 9.2 * profile;
      const y = flameBaseY - j;
      if (y < 5) continue;

      for (let x = Math.floor(cx + sway - halfW - 1); x <= Math.ceil(cx + sway + halfW + 1); x++) {
        const dx = Math.abs(x - (cx + sway)) / Math.max(0.5, halfW);
        // 側面の小さなゆらめき舌
        const lick = Math.sin(ph * 4 + j * 0.8 + (x < cx ? 0 : 2.1)) * 0.16;
        const r = dx + lick;
        if (r > 1.0) continue;

        let c = F0;
        // 内側から外側へ白→黄→山吹→橙→赤
        if (bt < 0.32 && r < 0.32) c = F5;
        else if (bt < 0.52 && r < 0.50) c = F4;
        else if (bt < 0.72 && r < 0.66) c = F3;
        else if (bt < 0.88 && r < 0.82) c = F2;
        else if (r < 0.92 && bt < 0.92) c = F1;
        else c = F0;
        // 根元付近は特に白熱させる
        if (bt < 0.18 && r < 0.56) c = F4;
        if (bt < 0.14 && r < 0.36) c = F5;
        put(x, y, c);
      }
    }

    // 4. 左右からちょろっと跳ねる補助の炎舌
    const lTongue = Math.round(5 + Math.sin(ph * 2 + 1.2) * 2.5);
    for (let j = 0; j < lTongue; j++) {
      const tx = 30 - Math.round(Math.sin(j * 0.5 + ph) * 1.4);
      const ty = 25 - j;
      if (j < lTongue - 1) {
        put(tx, ty, j < 2 ? F2 : F1);
        put(tx + 1, ty, j < 2 ? F3 : F2);
      } else {
        put(tx, ty, F0);
      }
    }
    const rTongue = Math.round(6 + Math.cos(ph * 2 + 0.5) * 2.5);
    for (let j = 0; j < rTongue; j++) {
      const tx = 44 + Math.round(Math.cos(j * 0.5 + ph * 2) * 1.4);
      const ty = 25 - j;
      if (j < rTongue - 1) {
        put(tx, ty, j < 2 ? F2 : F1);
        put(tx - 1, ty, j < 2 ? F3 : F2);
      } else {
        put(tx, ty, F0);
      }
    }

    // 5. 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. 舞い上がる火の粉（アウトライン外に明るく浮かぶ）
    const sparks = [
      { bx: 31, off: 0.0, amp: 3.5, spd: 1 },
      { bx: 43, off: 0.27, amp: 3.2, spd: 1 },
      { bx: 36, off: 0.54, amp: 4.5, spd: 1 },
      { bx: 28, off: 0.72, amp: 2.5, spd: 1 },
      { bx: 46, off: 0.85, amp: 3.0, spd: 1 }
    ];
    for (const sp of sparks) {
      const life = ((f / 32) * sp.spd + sp.off) % 1;
      const sx = Math.round(sp.bx + Math.sin(life * Math.PI * 2 + sp.off * 8) * sp.amp);
      const sy = Math.round(24 - life * 19);
      if (sy < 4 || sx < 4 || sx >= S - 4) continue;
      const col = life < 0.35 ? F4 : life < 0.68 ? F2 : F1;
      put(sx, sy, col);
      if (life < 0.38) put(sx, sy - 1, F3);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wood_torch_16bit;
},
function(){
const tool_camp_lantern_16bit = (() => {
  // キャンプランタン 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const hex = (h) => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = hex("#251728");
  // 赤いホーローフレーム
  const R0 = hex("#59101a");
  const R1 = hex("#8f1c25");
  const R2 = hex("#c7302c");
  const R3 = hex("#eb5942");
  const R4 = hex("#ff9675");
  // ハンドル金属
  const M0 = hex("#2e3447");
  const M1 = hex("#596480");
  const M2 = hex("#94a4bf");
  const M3 = hex("#d6e3f5");
  // ガラスホヤ反射
  const G0 = hex("#657c9c");
  const G1 = hex("#a4c2de");
  const G2 = hex("#e1f2ff");
  const W = hex("#ffffff");
  // 温かな橙の灯り
  const F0 = hex("#632914");
  const F1 = hex("#a84316");
  const F2 = hex("#eb7c1c");
  const F3 = hex("#ffba30");
  const F4 = hex("#ffe875");
  const F5 = hex("#fffce6");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2); // 優しい脈動（2周期）
    const glow = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const handleSway = Math.sin(ph) * 2.4; // ハンドルの小さな左右揺れ
    const cx = 34;

    // 1. 背後の揺れるワイヤーハンドル（上部にアーチ状）
    const hSteps = 48;
    for (let k = 0; k <= hSteps; k++) {
      const a = Math.PI + (k / hSteps) * Math.PI;
      const swayAmt = -Math.sin(a); // 頂点ほど揺れる
      const hx = cx + Math.cos(a) * 14.2 + handleSway * swayAmt * 1.1;
      const hy = 22.5 + Math.sin(a) * 13.8;
      const col = Math.sin(a) < -0.7 ? M3 : Math.cos(a) < 0 ? M2 : M1;
      put(hx, hy, col);
      put(hx, hy + 1, Math.cos(a) < -0.2 ? M1 : M0);
    }

    // 2. 透明ガラスのホヤ（丸みのあるタル型）+ 内部の温かな灯り
    for (let y = 27; y <= 46; y++) {
      const ty = (y - 36.5) / 10.2;
      const bulge = Math.sqrt(Math.max(0.25, 1 - ty * ty * 0.62));
      const halfW = 11.4 * bulge;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const dx = x - cx;
        const r = Math.hypot(dx / (9.5 + pulse * 1.4), (y - 38.5) / (8.2 + pulse * 1.2));
        let c = F0;
        if (r < 0.24) c = F5;
        else if (r < 0.45) c = pulse > 0.35 ? F4 : F3;
        else if (r < 0.68) c = glow > 0.5 ? F3 : F2;
        else if (r < 0.90) c = F2;
        else if (r < 1.10) c = F1;
        else c = F0;

        // 中央芯と炎のしずく形状
        const flameTop = 32 - Math.round(pulse * 1.2);
        if (y >= flameTop && y <= 41) {
          const ft = (y - flameTop) / Math.max(1, 41 - flameTop);
          const fw = Math.sin(ft * Math.PI * 0.85) * (3.1 + pulse * 0.5);
          if (Math.abs(dx - Math.sin(ph * 3) * (1 - ft) * 0.8) <= fw) {
            c = ft > 0.45 && Math.abs(dx) < 1.5 ? F5 : (ft > 0.22 ? F4 : F3);
          }
        }
        // ランタンの芯台
        if (y >= 42 && Math.abs(dx) <= 3.2) {
          c = y === 42 ? M2 : M0;
        }
        // ガラス外縁のクールな映り込み
        const edge = halfW - Math.abs(dx);
        if (edge < 1.6) {
          c = dx < 0 ? (edge < 0.8 ? G2 : G1) : G0;
        }
        // ガラス面の斜めハイライト帯（左上）
        if (dx < -4.2 && dx > -7.8 && y >= 29 && y <= 38) {
          const diag = (x - (27.5 - (y - 29) * 0.18));
          if (Math.abs(diag) < 1.0) c = W;
          else if (Math.abs(diag) < 1.8) c = G2;
        }
        // 右側にも細い二次反射
        if (dx > 5.5 && dx < 7.6 && y >= 31 && y <= 39) {
          c = G2;
        }
        put(x, y, c);
      }
    }

    // 3. 左右の赤い空気パイプ（アウトドアランタンらしい太めフレーム）
    for (const side of [-1, 1]) {
      for (let y = 24; y <= 48; y++) {
        const t = (y - 24) / 24;
        const curve = Math.sin(t * Math.PI) * 3.8;
        const px = cx + side * (13.4 + curve);
        for (let dx = -2; dx <= 2; dx++) {
          const x = Math.round(px + dx);
          let c = R2;
          if (side < 0) {
            c = dx <= -1 ? R3 : dx === 0 ? R2 : (glow > 0.35 && y > 30 && y < 44 ? R4 : R1);
          } else {
            c = dx <= -1 ? (glow > 0.35 && y > 30 && y < 44 ? R3 : R2) : dx === 0 ? R1 : R0;
          }
          if (dx === -2 && side < 0 && t > 0.15 && t < 0.72) c = R4;
          put(x, y, c);
        }
      }
      // ガラスを囲む細い金属ワイヤーガード
      for (let y = 29; y <= 44; y++) {
        put(cx + side * 7, y, M1);
      }
      // ガードの取り付けリベット耳
      for (let dy = -1; dy <= 1; dy++) {
        put(cx + side * 15, 22 + dy, M2);
        put(cx + side * 16, 22 + dy, M1);
      }
    }
    // 水平の金属ガードリング（ガラス中央）
    for (let x = cx - 12; x <= cx + 12; x++) {
      if (Math.abs(x - cx) <= 10) put(x, 36, Math.abs(x - cx) > 6 ? M2 : M1);
      if (Math.abs(x - cx) <= 10) put(x, 37, M0);
    }

    // 4. 上部の赤いドーム笠（通気口つき）
    for (let y = 17; y <= 28; y++) {
      const t = (y - 17) / 11;
      let halfW;
      if (t < 0.35) halfW = 6.5 + (t / 0.35) * 3.5;
      else if (t < 0.78) halfW = 10 + ((t - 0.35) / 0.43) * 7.2;
      else halfW = 17.5 + ((t - 0.78) / 0.22) * 1.4;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        let c = R2;
        if (y === 28) c = R0;
        else if (u < -0.35) c = t < 0.65 ? R4 : R3;
        else if (u < 0.18) c = R3;
        else if (u < 0.62) c = R2;
        else c = R1;
        if (u > 0.75) c = R0;
        // 通気スリット模様
        if (y >= 20 && y <= 22 && (Math.abs(x - cx) === 2 || Math.abs(x - cx) === 5)) c = R0;
        // 笠のつば下面は灯りの照り返し
        if (y === 27 && Math.abs(u) < 0.58) c = glow > 0.4 ? R4 : R3;
        put(x, y, c);
      }
    }
    // 笠トップの小さな丸ノブ
    for (let x = cx - 3; x <= cx + 3; x++) {
      put(x, 15, x < cx ? M3 : M1);
      put(x, 16, x < cx ? M2 : M0);
    }

    // 5. 下部の赤い円筒タンクベース
    for (let y = 45; y <= 59; y++) {
      const t = (y - 45) / 14;
      const halfW = t < 0.2 ? 13.5 + t * 14 : t < 0.8 ? 16.5 : 18.2 - (t - 0.8) * 3;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        let c = R2;
        if (y === 45) {
          c = Math.abs(u) < 0.55 ? (glow > 0.4 ? R4 : R3) : R2;
        } else if (y === 46) {
          c = R0;
        } else if (y >= 57) {
          c = u < -0.2 ? R1 : R0;
        } else if (u < -0.42) c = y < 52 ? R4 : R3;
        else if (u < 0.15) c = R3;
        else if (u < 0.58) c = R2;
        else c = u > 0.8 ? R0 : R1;
        // タンク右側の燃料キャップ & 左側の調光ダイヤル
        if (y >= 49 && y <= 52 && x >= cx + 8 && x <= cx + 12) {
          c = y === 49 ? M3 : x < cx + 11 ? M2 : M0;
        }
        if (y >= 50 && y <= 53 && x >= cx - 12 && x <= cx - 9) {
          c = y === 50 ? M3 : M1;
        }
        // 中央の横帯ライン
        if (y === 55) c = R0;
        if (y === 54 && u < 0.45) c = R3;
        put(x, y, c);
      }
    }

    // 6. 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 7. 脈動に合わせてホヤ外にそっと灯る温かい光の粒
    if (pulse > 0.58) {
      const sOff = Math.round((pulse - 0.58) * 5);
      const pts = [[13, 33], [55, 36], [15, 42]];
      for (const [gx, gy] of pts) {
        if (sOff >= 1) {
          put(gx, gy, F4);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_camp_lantern_16bit;
},
function(){
const tool_coin_pouch_16bit = (() => {
  // 金貨の巾着 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 茶色の革巾着
  const L0 = c32("#401e16");
  const L1 = c32("#6b341f");
  const L2 = c32("#9c532e");
  const L3 = c32("#c97942");
  const L4 = c32("#e8a768");
  // 結び紐（生成り〜金茶）
  const S0 = c32("#7d5224");
  const S1 = c32("#bd8438");
  const S2 = c32("#ecc268");
  const S3 = c32("#fff0b3");
  // まぶしい金貨
  const G0 = c32("#78400c");
  const G1 = c32("#ba7214");
  const G2 = c32("#f0b526");
  const G3 = c32("#ffe359");
  const G4 = c32("#fff8b8");
  const W = c32("#ffffff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawCoin(cx, cy, rx, ry, shinePos) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        // コインの側面厚み（下に2px）
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const dySide = (y - (cy + 1.8)) / ry;
        if (dx * dx + dyTop * dyTop <= 1.0) {
          const r = Math.hypot(dx, dyTop);
          let c = G2;
          if (r > 0.78) {
            c = dx + dyTop < -0.25 ? G4 : dx + dyTop > 0.45 ? G0 : G1;
          } else {
            // 刻印のくぼみ表現
            c = Math.abs(dx) < 0.25 && Math.abs(dyTop) < 0.42 ? G3 : (dx + dyTop < 0 ? G3 : G2);
          }
          // 走るキラリ光沢帯
          const sweep = (x - cx) + (y - cy) * 0.7;
          if (Math.abs(sweep - shinePos) < 1.3) c = W;
          else if (Math.abs(sweep - shinePos) < 2.3) c = G4;
          put(x, y, c);
        } else if (dx * dx + dySide * dySide <= 1.0 && y > cy) {
          put(x, y, dx < 0 ? G1 : G0);
        }
      }
    }
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    // ぽんと弾む可愛いバウンスモーション
    let dy = 0, sx = 1.0, sy = 1.0, tieSwing = 0;
    if (f >= 4 && f <= 6) { dy = 1.5; sx = 1.07; sy = 0.93; tieSwing = -1.5; }
    else if (f >= 7 && f <= 11) {
      const p = Math.sin(((f - 7) / 4) * Math.PI);
      dy = -4.2 * p;
      sx = 0.95; sy = 1.05;
      tieSwing = 2.6 * p;
    } else if (f >= 12 && f <= 15) {
      const p = Math.sin(((f - 12) / 3) * Math.PI);
      dy = 1.2 * p;
      sx = 1.04; sy = 0.96;
      tieSwing = -1.2 * p;
    }

    const shine = -14 + ((f % 36) / 36) * 28;
    const cx = 31;
    const baseY = 56;

    // 1. 袋の口から奥に覗いている金貨たち
    drawCoin(cx - 5, 19 + dy * 1.18, 5.2, 4.2, shine);
    drawCoin(cx + 6, 17 + dy * 1.22, 5.4, 4.4, shine - 3);
    drawCoin(cx + 0, 14 + dy * 1.28, 5.6, 4.6, shine + 2);

    // 2. 巾着のふっくらした袋本体（首が絞れて腰が丸い）
    for (let y = 20; y <= 57; y++) {
      const ty = (y - 20) / 37; // 0=口 1=底
      let halfW;
      if (ty < 0.16) {
        // くしゅっと広がったフリル口
        halfW = 12.2 - (ty / 0.16) * 3.8;
      } else if (ty < 0.28) {
        // きゅっと絞った首部分
        halfW = 8.4 + ((ty - 0.16) / 0.12) * 1.2;
      } else {
        // 丸くたっぷり膨らんだお腹
        const bt = (ty - 0.28) / 0.72;
        halfW = 9.6 + Math.sin(Math.pow(bt, 0.72) * Math.PI * 0.88) * 10.6;
        if (bt > 0.82) halfW -= Math.pow((bt - 0.82) / 0.18, 2) * 4.5;
      }
      const wScaled = halfW * sx;
      const py = baseY + (y - baseY) * sy + dy;

      for (let x = Math.round(cx - wScaled); x <= Math.round(cx + wScaled); x++) {
        const u = (x - cx) / Math.max(1, wScaled);
        let c = L2;
        if (ty < 0.17) {
          // 巾着のひだ
          const fold = Math.sin(u * 9.5);
          c = fold > 0.35 ? L3 : fold > -0.25 ? L2 : L1;
          if (y === 20) c = u < 0.3 ? L3 : L1;
        } else if (ty < 0.29) {
          // 首回りのくしゃっとした陰影
          c = u < -0.25 ? L2 : u < 0.35 ? L1 : L0;
        } else {
          // お腹の立体丸み + 左上の革ハイライト + 下部のしわ
          const d = Math.hypot((u + 0.28) * 1.05, (ty - 0.56) * 1.9);
          if (d < 0.34) c = L4;
          else if (d < 0.62) c = L3;
          else if (d < 0.92) c = L2;
          else if (d < 1.2) c = L1;
          else c = L0;
          // 首からの放射状の革じわ
          if (ty < 0.44 && Math.abs(Math.sin(u * 7.2)) > 0.88) c = L1;
          // 右下・底の深い陰影
          if (ty > 0.86 || u > 0.72) c = c === L2 ? L1 : L0;
          // 手縫いのステッチ風アクセント
          if (Math.abs(u - 0.0) < 0.05 && ty > 0.38 && ty < 0.88 && (y % 3 !== 0)) c = L0;
        }
        put(x, py, c);
      }
    }

    // 3. 首元をきゅっと縛る紐と結び目・揺れる房
    const neckY = baseY + (28 - baseY) * sy + dy;
    for (let x = Math.round((cx - 10 * sx)); x <= Math.round((cx + 10 * sx)); x++) {
      const u = (x - cx) / 10;
      put(x, neckY - 1, u < 0.2 ? S3 : S2);
      put(x, neckY, u < -0.1 ? S2 : S1);
      put(x, neckY + 1, S0);
    }
    // 結び目の蝶々・玉
    for (let yy = -2; yy <= 2; yy++) {
      for (let xx = -3; xx <= 3; xx++) {
        if (Math.abs(xx) + Math.abs(yy) <= 3) {
          put(cx + 2 + xx, neckY + yy, yy < 0 ? S3 : xx < 0 ? S2 : S0);
        }
      }
    }
    // 垂れる2本の紐先
    for (let k = 1; k <= 10; k++) {
      const t = k / 10;
      const lx = cx + 1 - t * 3.5 + tieSwing * t;
      const ly = neckY + 1 + k;
      const rx = cx + 4 + t * 4.5 + tieSwing * t * 1.1;
      const ry = neckY + 1 + k * 0.92;
      put(lx, ly, k > 8 ? S3 : (k % 2 ? S2 : S1));
      put(rx, ry, k > 7 ? S2 : (k % 2 ? S1 : S0));
    }

    // 4. 巾着の右横にこぼれ落ちた金貨（弾むときは少し離れて跳ねる）
    const cBounce = Math.min(0, dy * 0.5);
    drawCoin(49, 44 + cBounce, 5.2, 3.8, shine - 4);
    drawCoin(46, 51, 5.6, 4.0, shine);
    drawCoin(53, 53, 5.0, 3.6, shine + 4);

    // 5. 輪郭アウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. きらりと光る金貨スター
    const set = (x, y, c) => {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
    };
    const drawStar = (x, y, r) => {
      if (r <= 0) return;
      x = Math.round(x); y = Math.round(y);
      set(x, y, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? G3 : W;
        set(x - k, y, c); set(x + k, y, c);
        set(x, y - k, c); set(x, y + k, c);
      }
    };
    if (f >= 7 && f <= 19) {
      drawStar(36, 11 + dy * 0.6, Math.round(Math.sin(((f - 7) / 12) * Math.PI) * 3.4));
    }
    if (f >= 21 && f <= 32) {
      drawStar(54, 48, Math.round(Math.sin(((f - 21) / 11) * Math.PI) * 3.0));
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_coin_pouch_16bit;
},
function(){
const tool_compass_classic_16bit = (() => {
  // 丸い方位磁針 12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  // 真鍮ケース
  const B0 = pack("#5e3610");
  const B1 = pack("#945e1a");
  const B2 = pack("#cc9028");
  const B3 = pack("#f5c749");
  const B4 = pack("#fff099");
  // 白い文字盤
  const D0 = pack("#a3afc7");
  const D1 = pack("#d4dceb");
  const D2 = pack("#f2f6fc");
  const W = pack("#ffffff");
  // 赤い北針
  const R0 = pack("#6e1420");
  const R1 = pack("#ba272c");
  const R2 = pack("#f04d46");
  const R3 = pack("#ff9080");
  // 銀白の南針
  const N0 = pack("#7886a3");
  const N1 = pack("#b3c0d9");
  const N2 = pack("#e6edf7");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const cx = 34, cy = 37;
    const ph = (f / 48) * Math.PI * 2;
    // 磁針が小刻みに揺れながら北（真上）を指し示す自然な減衰振動
    const needleAng =
      Math.sin(ph * 2) * 0.16 * (0.65 + 0.35 * Math.cos(ph))
      + Math.sin(ph * 5) * 0.055;
    const ca = Math.cos(needleAng), sa = Math.sin(needleAng);

    // 1. 上部の丸い吊りリング
    for (let y = 5; y <= 16; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const d = Math.hypot(x - cx, y - 10.5);
        if (d <= 5.8 && d >= 3.2) {
          const ang = Math.atan2(y - 10.5, x - cx);
          put(x, y, ang < -1.0 ? B4 : ang < 0.2 ? B3 : ang < 1.5 ? B2 : B1);
        }
      }
    }

    // 2. ギザギザの竜頭（つまみ柱）
    for (let y = 11; y <= 17; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const dx = x - cx;
        let c = B2;
        if (y <= 14) {
          c = (dx + 4) % 2 === 0 ? (dx < 0 ? B3 : B1) : (dx < 1 ? B2 : B0);
        } else {
          c = dx < -1 ? B3 : dx < 2 ? B2 : B0;
        }
        put(x, y, c);
      }
    }

    // 3. 真鍮ケースの立体外周（下部に厚みを持たせる）
    for (let y = cy - 23; y <= cy + 24; y++) {
      for (let x = cx - 23; x <= cx + 23; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        // 下面の厚みリム（3/4正面感）
        if (dy > 0) {
          const rBot = Math.hypot(dx, y - (cy + 2.4));
          if (rBot <= 22.8 && r > 21.5) {
            put(x, y, dx < -6 ? B1 : B0);
            continue;
          }
        }
        if (r > 22.8) continue;

        let c = B2;
        if (r > 17.5) {
          // 丸みを帯びた真鍮ベゼル
          const u = dx / 22.8, v = dy / 22.8;
          const rim = 1 - Math.abs(r - 20.1) / 3.0;
          const l = -0.5 * u - 0.55 * v + 0.65 * Math.max(0, rim);
          // ゆっくり走る金属光沢
          const sweep = (u * 0.7 - v * 0.7) - Math.sin(ph) * 0.9;
          if (Math.abs(sweep) < 0.14 && r > 18.2 && r < 21.8) c = B4;
          else if (l > 0.72) c = B4;
          else if (l > 0.42) c = B3;
          else if (l > 0.12) c = B2;
          else if (l > -0.22) c = B1;
          else c = B0;
          // 内側の段影
          if (r < 18.3) c = v < 0 ? B0 : B1;
        } else {
          // 白い文字盤
          c = D2;
          // 文字盤の外周に落ちるベゼルの影
          if (r > 15.6 && (dx * -0.5 + dy * -0.6 < -2.5 || y < cy - 11)) c = D0;
          else if (r > 15.2) c = D1;
          else if (dx + dy < -6) c = W;

          // 中央に薄く浮かぶコンパスローズの星模様（文字なし）
          const ax = Math.abs(dx), ay = Math.abs(dy);
          if (r < 11.5 && r > 2.2) {
            if (ax < 1.2 || ay < 1.2) c = D1;
            else if (Math.abs(ax - ay) < 1.2 && r < 8.2) c = D1;
          }

          // 12方向・東西南北の目盛り（文字は使わない）
          const ang = Math.atan2(dy, dx);
          // 北マーク：赤い三角形
          if (dy <= -11.5 && dy >= -16.8 && ax <= (dy + 17.2) * 0.56) {
            c = dx < 0 ? R2 : R1;
          } else {
            // 東・南・西：くっきり濃い目盛り
            if (dy >= 11.8 && dy <= 16.0 && ax <= 1.2) c = B0;
            if (dx >= 11.8 && dx <= 16.0 && ay <= 1.2) c = B0;
            if (dx <= -11.8 && dx >= -16.0 && ay <= 1.2) c = B0;
            // 斜めの細目盛り
            const nearTick = Math.abs(Math.sin(ang * 4)) < 0.08;
            if (nearTick && r >= 13.0 && r <= 15.8) c = D0;
          }
          // ガラス面のさりげない斜めハイライト
          if (r < 15.0 && dx < 2 && dy < 4 && Math.abs((dx + dy * 0.85) + 9.5) < 1.6) {
            c = W;
          }
        }
        put(x, y, c);
      }
    }

    // 4. 赤（北）と白（南）のダイヤ型磁針
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const dx = x - cx;
        const dy = y - cy;
        // u=針の長さ方向（-は北/上）、v=針の幅方向
        const u = dx * sa + dy * ca;
        const v = dx * ca - dy * sa;
        const absU = Math.abs(u);
        if (absU > 13.6) continue;
        const maxV = (1 - absU / 13.6) * 4.0;
        if (Math.abs(v) > maxV) continue;

        if (u <= 0) {
          // 北を指す赤い針（中央の稜線で明暗を分ける立体感）
          put(x, y, v < -0.2 ? R3 : v < 0.4 ? R2 : R1);
          if (Math.abs(v) > maxV - 0.85 && v > 0) put(x, y, R0);
        } else {
          // 南を指す白銀の針
          put(x, y, v < 0 ? N2 : v < 0.8 ? N1 : N0);
        }
      }
    }

    // 5. 針の中心の真鍮ピン留め
    for (let y = cy - 3; y <= cy + 3; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 2.9) {
          put(x, y, d < 1.2 ? B4 : (x < cx && y < cy ? B3 : (x > cx && y > cy ? B0 : B2)));
        }
      }
    }

    // 6. 全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_compass_classic_16bit;
},
function(){
const ui_mail_unread_16bit = (() => {
  // 未読メール 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const hex = (h) => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = hex("#251728");
  // 白い封筒（立体感ある青みグレー陰影）
  const E0 = hex("#7a8aa8");
  const E1 = hex("#aebcd4");
  const E2 = hex("#dbe5f5");
  const E3 = hex("#f2f7ff");
  const W = hex("#ffffff");
  // 赤い未読通知バッジ
  const R0 = hex("#6b0f1f");
  const R1 = hex("#b81c2e");
  const R2 = hex("#f03c3c");
  const R3 = hex("#ff7f70");
  const R4 = hex("#ffd4cf");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    // 封筒が小さく揺れてお知らせを促す動き
    const wiggle =
      f >= 6 && f <= 20
        ? Math.sin(((f - 6) / 14) * Math.PI * 4) * 0.065 * Math.sin(((f - 6) / 14) * Math.PI)
        : 0;
    const hop = f >= 6 && f <= 14 ? -Math.sin(((f - 6) / 8) * Math.PI) * 1.8 : 0;
    // 赤い通知丸が脈打つ
    const badgePulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeR = 8.4 + badgePulse * 1.5;

    const cx = 32, cy = 37 + hop;
    const ca = Math.cos(wiggle), sa = Math.sin(wiggle);
    const hw = 22.5, hh = 15.8;

    // 1. 封筒本体（丸角・立体ベベル・V字フラップ）
    for (let y = 12; y <= 60; y++) {
      for (let x = 5; x <= 60; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // 丸角長方形判定
        const qx = Math.max(0, Math.abs(lx) - (hw - 3.2));
        const qy = Math.max(0, Math.abs(ly) - (hh - 3.2));
        if (Math.hypot(qx, qy) > 3.2) continue;

        let c = E3;
        // 下部の立体フチ厚み
        if (ly > hh - 2.3) {
          c = lx < -6 ? E1 : E0;
        } else {
          // 左右から折られた下ポケットのV字ライン
          const flapY = -hh + 1.5 + (1 - Math.abs(lx) / hw) * 18.0;
          const distToFlap = ly - flapY;
          const botEdgeY = hh - 2.3 - (1 - Math.abs(lx) / hw) * 15.2;

          if (Math.abs(distToFlap) < 1.15) {
            c = E0; // 上フラップの濃い折り線
          } else if (distToFlap < 0) {
            // 上フラップの三角形面
            c = ly < -hh + 2.6 ? W : lx < -2 ? W : E3;
            if (Math.abs(distToFlap) < 2.2) c = E2;
          } else if (distToFlap < 2.8) {
            // フラップ直下の落ち影
            c = E1;
          } else if (Math.abs(ly - botEdgeY) < 0.95 && ly > 0) {
            // 下ポケットの斜め折り目
            c = E1;
          } else if (ly > botEdgeY && ly > 0) {
            c = ly < hh - 5 ? E2 : E1;
          } else {
            // 左右の三角形面
            c = lx < 0 ? E3 : E2;
            if (Math.abs(lx) > hw - 2.0) c = lx < 0 ? W : E1;
          }
          // 右上にある赤い丸がほんのり映り込む
          if (lx > 10 && ly < -6) c = E2;
        }
        put(x, y, c);
      }
    }

    // 2. 封筒全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 3. 右上に浮かぶ鮮やかな赤い未読丸バッジ（白い縁取り＋暗色アウトラインでくっきり際立たせる）
    const bx = 50, by = 20 + hop * 0.6;
    const bMask = new Uint8Array(S * S);
    for (let y = Math.floor(by - badgeR - 3); y <= Math.ceil(by + badgeR + 3); y++) {
      for (let x = Math.floor(bx - badgeR - 3); x <= Math.ceil(bx + badgeR + 3); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const d = Math.hypot(x - bx, y - by);
        if (d <= badgeR) {
          const ux = (x - bx) / badgeR;
          const uy = (y - by) / badgeR;
          let c = R2;
          // 球体ハイライトと脈動明るさ
          const hl = Math.hypot(ux + 0.34, uy + 0.36);
          if (hl < 0.24) c = W;
          else if (hl < 0.44) c = badgePulse > 0.5 ? R4 : R3;
          else if (ux + uy < 0.25) c = R3;
          else if (ux + uy < 0.72) c = R2;
          else if (d > badgeR - 1.5) c = R0;
          else c = R1;
          buf[y * S + x] = c;
          bMask[y * S + x] = 1;
        } else if (d <= badgeR + 1.2) {
          buf[y * S + x] = K;
        }
      }
    }

    // バッジの脈動に合わせて右上に小さな通知パルスきらめき
    if (badgePulse > 0.72) {
      const sx = bx + Math.round(badgeR) + 1;
      const sy = by - Math.round(badgeR) + 1;
      if (sx < S - 4 && sy > 4) {
        buf[sy * S + sx] = R4;
        buf[(sy - 1) * S + sx] = R3;
        buf[sy * S + (sx + 1)] = R3;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mail_unread_16bit;
},
function(){
const ui_mail_open_16bit = (() => {
  // 開封済みメール 12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  // 封筒の外装（清潔感ある白〜ブルーグレー）
  const E0 = pack("#7a8aa8");
  const E1 = pack("#aebcd4");
  const E2 = pack("#dbe5f5");
  const E3 = pack("#f2f7ff");
  const W = pack("#ffffff");
  // 封筒の内側ポケット（涼しげな青）
  const I0 = pack("#3a5a85");
  const I1 = pack("#5c85b8");
  const I2 = pack("#8cb4e0");
  // 便箋の青い線とアクセント
  const L0 = pack("#2966bf");
  const L1 = pack("#4895f0");
  const L2 = pack("#9ecaff");
  // 便箋の温かい白紙
  const P0 = pack("#c4d0e3");
  const P1 = pack("#edf2fa");
  const P2 = pack("#ffffff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 48) * Math.PI * 2;
    // 便箋がすっと上へスライドして顔を出し、ゆっくり戻る動き
    const slide = 0.5 - 0.5 * Math.cos(ph); // 0..1..0
    const paperLift = Math.round(slide * 10);
    const flapLift = Math.round(slide * 2);
    const shineX = 14 + ((f % 48) / 48) * 40;

    const cx = 34;
    const envTop = 27;
    const envBot = 58;
    const hw = 24;

    // 1. 後ろに開いた上フラップ（丸い頂点の三角形）
    const flapTipY = 12 - flapLift;
    for (let y = flapTipY; y <= envTop + 2; y++) {
      const t = (y - flapTipY) / Math.max(1, envTop + 2 - flapTipY);
      const half = Math.max(3, t * hw);
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const edge = Math.abs(x - cx) > half - 2.2;
        let c = y < flapTipY + 3 ? W : (x < cx ? E3 : E2);
        if (edge) c = x < cx ? E2 : E1;
        // 裏側（開いた内側面）にうっすら青い陰影
        if (y > flapTipY + 4 && Math.abs(x - cx) < half - 3.5) c = I2;
        if (y > flapTipY + 8 && Math.abs(x - cx) < half - 4.5) c = I1;
        put(x, y, c);
      }
    }

    // 2. 封筒の内側ポケットの青バック
    for (let y = envTop; y <= envBot - 4; y++) {
      for (let x = cx - hw + 1; x <= cx + hw - 1; x++) {
        put(x, y, y < envTop + 6 ? I1 : I0);
      }
    }

    // 3. すっと顔を覗かせる便箋（青い線入り・文字なし）
    const cardTop = 24 - paperLift;
    const cardBot = 49 - Math.round(paperLift * 0.25);
    const cardHW = 18;
    for (let y = cardTop; y <= cardBot; y++) {
      for (let x = cx - cardHW; x <= cx + cardHW; x++) {
        const dx = x - (cx - cardHW);
        const rightD = (cx + cardHW) - x;
        const dy = y - cardTop;
        // 上の左右の角だけ軽く丸める
        if ((dx === 0 || rightD === 0) && dy === 0) continue;

        let c = dy < 2 ? P2 : (dx < 2 ? P2 : rightD < 2 ? P0 : P1);
        // 左から右へ滑る爽やかな紙の光沢
        if (Math.abs(x - shineX + (y - cardTop) * 0.45) < 2.2 && dy >= 1) c = P2;
        // 外縁の引き締めライン
        if (dx === 0 || rightD === 0 || dy === 0) c = P0;
        put(x, y, c);
      }
    }
    // 便箋の青い横線とヘッダーバー（文字なし）
    const lines = [
      { dy: 4, x0: -12, x1: 2, h: 2, col: L1 },   // 見出し風バー
      { dy: 9, x0: -12, x1: 12, h: 2, col: L0 },
      { dy: 14, x0: -12, x1: 10, h: 2, col: L1 },
      { dy: 19, x0: -12, x1: 12, h: 2, col: L0 },
      { dy: 24, x0: -12, x1: 5, h: 2, col: L2 }
    ];
    for (const ln of lines) {
      const ly = cardTop + ln.dy;
      if (ly < cardBot - 2) {
        for (let yy = 0; yy < ln.h; yy++) {
          for (let x = cx + ln.x0; x <= cx + ln.x1; x++) {
            const isGlint = Math.abs(x - shineX + (ly - cardTop) * 0.45) < 2.2;
            put(x, ly + yy, isGlint ? L2 : ln.col);
          }
        }
      }
    }

    // 4. 封筒の前側ポケット（V字の切れ込みと下部の立体厚み）
    for (let y = envTop; y <= envBot; y++) {
      const t = (y - envTop) / (envBot - envTop);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const lx = x - cx;
        // 下角の丸め
        if (y > envBot - 3 && Math.abs(lx) > hw - (y - (envBot - 3))) continue;

        // 上に凹んだ浅いV字の差し込み口
        const vEdgeY = envTop + (1 - Math.abs(lx) / hw) * 14.5;
        if (y < vEdgeY) continue;

        // 下側三角形の折り目ライン
        const bFoldY = envBot - 2 - (1 - Math.abs(lx) / hw) * 17.5;
        let c = E3;
        if (y >= envBot - 2) {
          c = lx < -6 ? E1 : E0; // 底の厚み
        } else if (Math.abs(y - vEdgeY) < 1.1) {
          c = E0; // 口元のフチ線
        } else if (Math.abs(y - bFoldY) < 0.95 && y > envTop + 8) {
          c = E1; // 下三角の折り目
        } else if (y > bFoldY) {
          c = y < envBot - 6 ? E2 : E1;
        } else {
          // 左右サイド面
          c = lx < 0 ? (Math.abs(lx) > hw - 2.2 ? W : E3) : (Math.abs(lx) > hw - 2.2 ? E1 : E2);
        }
        put(x, y, c);
      }
    }

    // 5. 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. 便箋が開ききったときに浮かぶ小さなきらめき星
    if (slide > 0.72) {
      const p = (slide - 0.72) / 0.28;
      const sx = 54, sy = 15;
      const r = Math.round(p * 2.6);
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      if (r >= 1) {
        set(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? L2 : W;
          set(sx - k, sy, c); set(sx + k, sy, c);
          set(sx, sy - k, c); set(sx, sy + k, c);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mail_open_16bit;
}
]);

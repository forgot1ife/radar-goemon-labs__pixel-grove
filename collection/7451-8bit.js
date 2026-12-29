window.pixelBatch("7451-8bit",[
function(){
const bird_feather_quill_8bit = (() => {
  // 羽枝が整う鳥の風切り羽　12fps・48コマ
  const S = 24, P = 48;
  const K = "#16192e", Kn = "#233b73";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    n0: "#19264d", n1: "#233b73", n2: "#355ca3", n3: "#5b88cf", n4: "#9cc3f5",
    w0: "#a6b3c9", w1: "#d1dcf0", w2: "#ecf2fc", W: "#fffefd", sh: "#c2f0ff"
  };

  let buf, ebuf;
  function clear() {
    buf = new Array(S * S).fill("");
    ebuf = new Array(S * S).fill("");
  }
  function px(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    buf[i] = c;
    ebuf[i] = edge;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (out[i]) continue;
        const n = [i - 1, i + 1, i - S, i + S];
        let ek = "";
        for (let k = 0; k < 4; k++) {
          const e = ebuf[n[k]];
          if (e === K) { ek = K; break; }
          if (e && !ek) ek = e;
        }
        if (ek) out[i] = ek;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const flex = Math.sin(ph) * 0.7;
    const sheen = -0.15 + (t / P) * 1.35;

    const spine = (u) => {
      const bend = Math.sin(u * Math.PI) * 1.6;
      const af = u * u * flex;
      return [
        3.5 + u * 16.0 - bend * 0.5 + af * 0.6,
        20.0 - u * 16.2 - bend * 0.7 - af * 0.4
      ];
    };

    // 整然と並ぶ濃紺と白の羽弁（前縁は細め、後縁は広め）
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const u = 0.18 + (i / steps) * 0.82;
      const vu = (u - 0.18) / 0.82;
      const [sx, sy] = spine(u);
      const a = spine(Math.max(0, u - 0.02));
      const b = spine(Math.min(1, u + 0.02));
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1;
      const tx = dx / L, ty = dy / L;
      const nx = -ty, ny = tx;

      const leadW = Math.pow(Math.sin(vu * Math.PI), 0.8) * 2.4 * (1 - vu * 0.25);
      let trailW = Math.pow(Math.sin(vu * Math.PI), 0.7) * 5.0 * (0.95 - vu * 0.1);
      if (Math.abs(vu - 0.48) < 0.04) trailW *= 0.78;

      const side = (dir, maxW, isTrail) => {
        const cnt = Math.max(1, Math.ceil(maxW * 1.4));
        for (let j = 1; j <= cnt; j++) {
          const frac = j / cnt;
          const d = frac * maxW;
          const xx = sx + nx * dir * d + tx * d * 0.4;
          const yy = sy + ny * dir * d + ty * d * 0.4;

          const whiteBase = vu < 0.26 - frac * 0.08;
          const whiteBand = isTrail && ((vu > 0.62 && vu < 0.76 && frac > 0.42) || (frac > 0.8 && vu > 0.2 && vu < 0.85));
          const isWhite = whiteBase || whiteBand || (vu > 0.88 && frac > 0.5);
          const gd = Math.abs((vu - frac * 0.12) - sheen);
          const inSh = gd < 0.07;
          const inSoft = gd < 0.13;
          const groove = (i % 4 === 0);

          let col;
          if (isWhite) {
            col = inSh ? C.W : groove ? C.w0 : frac < 0.5 ? C.W : C.w2;
          } else {
            if (inSh) col = C.sh;
            else if (inSoft) col = C.n4;
            else if (groove) col = C.n0;
            else if (isTrail) col = frac < 0.3 ? C.n2 : frac < 0.7 ? C.n1 : C.n0;
            else col = frac < 0.5 ? C.n3 : C.n2;
          }
          px(xx, yy, col);
        }
      };
      side(1, leadW, false);
      side(-1, trailW, true);
    }

    // やわらかくしなる白い羽軸と根元の羽管
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const [sx, sy] = spine(u);
      px(sx, sy, u < 0.18 ? C.w2 : C.W);
      if (u < 0.2) px(sx + 0.5, sy + 0.5, C.w1);
    }

    // 羽先に走る淡い光沢の瞬き
    const sp = Math.sin(ph) * 0.5 + 0.5;
    if (sp > 0.55) {
      const [tx, ty] = spine(0.95);
      px(tx, ty - 1, C.W, Kn);
    }
    if (Math.sin(ph + 2.4) > 0.55) {
      const [mx, my] = spine(0.55);
      px(mx - 2, my - 2, C.sh, Kn);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return bird_feather_quill_8bit;
},
function(){
const dental_amalgam_lamp_8bit = (() => {
  // 歯の詰め物を固める青色照射器　12fps・48コマ
  const S = 24, P = 48;
  const K = "#1d243b", Kb = "#1342a8";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    w0: "#8998b0", w1: "#b8c6db", w2: "#dce5f2", w3: "#f5f8fc", W: "#fffefd",
    g0: "#424f69", g1: "#6a7996", g2: "#9caac4",
    gl0: "#3b649c", gl1: "#7cb5e8", gl2: "#c2eaff",
    b0: "#1342a8", b1: "#1d72eb", b2: "#3cb6ff", b3: "#8ce3ff", b4: "#d1f8ff",
    bt: "#2e7fd4", btH: "#7bc3ff", led: "#6bf0a4"
  };

  let buf, ebuf;
  function clear() {
    buf = new Array(S * S).fill("");
    ebuf = new Array(S * S).fill("");
  }
  function px(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    buf[i] = c;
    ebuf[i] = edge;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn, edge = K) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(t, ex / (r || 1), ey / (r || 1)), edge);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (out[i]) continue;
        const n = [i - 1, i + 1, i - S, i + S];
        let ek = "";
        for (let k = 0; k < 4; k++) {
          const e = ebuf[n[k]];
          if (e === K) { ek = K; break; }
          if (e && !ek) ek = e;
        }
        if (ek) out[i] = ek;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 先端から左下へ広がる鮮やかな青い光円錐
    const tipX = 10.0, tipY = 9.5;
    const len = 6.6 + pulse * 0.6;
    const dirX = -0.60, dirY = 0.80;
    const pxN = -dirY, pyN = dirX;
    for (let s = 0; s <= len; s += 0.5) {
      const u = s / len;
      const hw = 1.0 + u * (2.6 + pulse * 0.4);
      const cx = tipX + dirX * s, cy = tipY + dirY * s;
      for (let p = -Math.ceil(hw); p <= Math.ceil(hw); p += 0.6) {
        const v = Math.abs(p) / hw;
        if (v > 1.0) continue;
        const wave = Math.sin(u * 9 - ph * 4) * 0.16;
        const e = (1 - u * 0.65) * (1 - v * 0.75) + wave;
        let col = C.b1;
        if (e > 0.72) col = C.W;
        else if (e > 0.50) col = C.b4;
        else if (e > 0.30) col = C.b3;
        else if (e > 0.14) col = C.b2;
        px(cx + pxN * p, cy + pyN * p, col, Kb);
      }
    }
    // 光円錐の周りの青い瞬き粒
    if (pulse > 0.45) px(4, 13, C.W, Kb);
    if (pulse < 0.55) px(10, 17, C.b3, Kb);

    // 曲がった透明なガラス導光ロッド
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = (1 - u) * (1 - u) * 14.5 + 2 * (1 - u) * u * 12.2 + u * u * 10.0;
      const y = (1 - u) * (1 - u) * 8.5 + 2 * (1 - u) * u * 3.0 + u * u * 9.5;
      px(x, y, pulse > 0.45 ? C.b4 : C.b3);
      px(x - 0.6, y - 0.6, u < 0.45 ? C.W : C.gl2);
      px(x + 0.6, y + 0.6, C.gl0);
    }
    px(10, 9, C.W);
    px(11, 9, C.b4);

    // 金属の回転ジョイントカラー
    cap(14.5, 8.2, 15.3, 10.0, 1.4, 1.5, (u, ex, ey) => (ex + ey < 0 ? C.g2 : C.g0));

    // 白い細身の歯科用グリップ本体
    cap(15.3, 10.0, 18.4, 17.6, 1.5, 1.8, (u, ex, ey) => {
      const l = -0.65 * ex - 0.55 * ey;
      if (u > 0.55 && u < 0.82 && ex > 0.2 && Math.sin(u * 26) > 0.3) return C.g1;
      if (l > 0.45) return C.W;
      if (l > 0.1) return C.w3;
      if (l > -0.25) return C.w2;
      return C.w0;
    });
    // 後端の銀キャップ・操作ボタン・緑ランプ
    cap(18.2, 17.4, 18.7, 18.3, 1.5, 1.3, (u, ex, ey) => (ex + ey < 0 ? C.g2 : C.g0));
    px(16, 12, C.btH);
    px(17, 14, C.bt);
    px(15, 11, pulse > 0.3 ? C.led : C.g1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return dental_amalgam_lamp_8bit;
},
function(){
const go_stone_bowls_8bit = (() => {
  // 碁石が収まる木製の丸い碁笥一対　12fps・48コマ
  const S = 24, P = 48;
  const K = "#241418", Kw = "#632d18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    w0: "#381812", w1: "#632d18", w2: "#8f4722", w3: "#bf6a32", w4: "#e3954f", w5: "#f7c483",
    b0: "#161724", b1: "#2a2d42", b2: "#494f6e", b4: "#c2cdeb",
    p0: "#9fa9bf", p1: "#cbd4e6", p2: "#e6ecf5", p3: "#f7f9fc", W: "#fffefd",
    in0: "#2b120e", glint: "#fff4c9"
  };

  let buf, ebuf;
  function clear() {
    buf = new Array(S * S).fill("");
    ebuf = new Array(S * S).fill("");
  }
  function px(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    buf[i] = c;
    ebuf[i] = edge;
  }
  function bowl(cx, cy, rx, ry, isWhite, shimmerX) {
    // 艶やかな栗色の木製碁笥の丸い胴体
    for (let y = Math.floor(cy - 2); y <= Math.ceil(cy + ry); y++) {
      const v = (y - cy) / ry;
      const belly = Math.sqrt(Math.max(0.08, 1 - Math.pow((v - 0.1) / 0.94, 2)));
      const hw = rx * belly;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / (hw || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const l = -0.45 * u - 0.35 * v + 0.65 * z + Math.sin(v * 9) * 0.08;
        let col = C.w1;
        if (l > 0.72) col = C.w5;
        else if (l > 0.5) col = C.w4;
        else if (l > 0.28) col = C.w3;
        else if (l > 0.05) col = C.w2;
        else if (l < -0.15) col = C.w0;
        px(x, y, col);
      }
    }
    // 縁と開口部の暗い内側
    for (let y = Math.floor(cy - 4); y <= Math.ceil(cy); y++) {
      for (let x = Math.floor(cx - rx * 0.85); x <= Math.ceil(cx + rx * 0.85); x++) {
        const u = (x - cx) / (rx * 0.85), v = (y - (cy - 2)) / 2.2;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        px(x, y, d > 0.6 ? (u + v < 0 ? C.w4 : C.w1) : C.in0);
      }
    }
    // ぎっしり収まる丸い黒石・白石
    const pts = [
      [-2.2, -0.4], [0, -0.9], [2.2, -0.4],
      [-1.4, 0.5], [1.2, 0.5],
      [-1.2, -1.6], [1.2, -1.6]
    ];
    for (const [ox, oy] of pts) {
      const sx = Math.round(cx + ox * (rx / 4.2));
      const sy = Math.round(cy - 2 + oy);
      if (isWhite) {
        const gl = Math.abs(sx - shimmerX) < 1.2;
        px(sx, sy, gl ? C.W : C.p3);
        px(sx + 1, sy, gl ? C.W : C.p2);
        if (oy < 0) px(sx, sy + 1, C.p0);
      } else {
        px(sx, sy, C.b4);
        px(sx + 1, sy, C.b0);
      }
    }
  }
  function lid(cx, cy, rx, ry, tiltDeg) {
    const rad = tiltDeg * Math.PI / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    for (let ly = -Math.ceil(ry + 1); ly <= 2; ly++) {
      for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
        const u = lx / rx, v = ly / ry;
        const inD = u * u + v * v <= 1.0;
        const inS = Math.abs(u) <= 0.9 && ly >= 0 && ly <= 1.4;
        if (!inD && !inS) continue;
        const x = cx + lx * ca - ly * sa;
        const y = cy + lx * sa + ly * ca;
        if (!inD) { px(x, y, u < 0 ? C.w1 : C.w0); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        px(x, y, l > 0.68 ? C.w5 : l > 0.45 ? C.w4 : l > 0.2 ? C.w3 : C.w1);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (out[i]) continue;
        const n = [i - 1, i + 1, i - S, i + S];
        let ek = "";
        for (let k = 0; k < 4; k++) {
          const e = ebuf[n[k]];
          if (e === K) { ek = K; break; }
          if (e && !ek) ek = e;
        }
        if (ek) out[i] = ek;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const lift = 1.4 + Math.sin(ph) * 0.9;
    const tilt = -8 - Math.sin(ph) * 5;
    const shX = 11 + (t / P) * 9;

    // 左の黒石碁笥に立てかけた蓋
    for (let y = 9; y <= 13; y++) px(3, y, y < 11 ? C.w4 : C.w2);

    // 左の碁笥（黒石）
    bowl(8.0, 13.0, 4.4, 4.6, false, -99);

    // 右の碁笥（白石・手前）
    bowl(15.2, 14.8, 4.8, 4.6, true, shX);

    // わずかに浮き上がる右の蓋（白石との間に余白を空けて見せる）
    lid(15.6, 6.8 - lift * 0.7, 4.3, 2.0, tilt);

    // 白石の艶やかな瞬き
    if (Math.sin(ph * 2 + 0.5) > 0.25) px(14, 12, C.W, Kw);
    if (Math.sin(ph * 2 + 3.0) > 0.35) px(17, 13, C.glint, Kw);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return go_stone_bowls_8bit;
},
function(){
const capsule_coffee_pod_machine_8bit = (() => {
  // 小カプセルを落とす濃縮珈琲抽出機　12fps・48コマ
  const S = 24, P = 48;
  const K = "#24151e", Ks = "#8d869c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    r0: "#59101f", r1: "#941b2c", r2: "#cf2d38", r3: "#f25a52", r4: "#ff9c8a", r5: "#ffd1c7",
    d0: "#1d1e2b", d1: "#323447", d2: "#4c516b", d3: "#707794",
    m0: "#6d778f", m1: "#a4b0c7", m2: "#d8e2f0", m3: "#f5f9ff",
    c0: "#9ea8bd", c1: "#cad3e3", c2: "#ebf0f7", W: "#fffefd",
    cf0: "#2b140c", cf1: "#542814", cf2: "#8c4820", cf3: "#cc7d3d",
    pd1: "#b87228", pd2: "#ebad4b", pd3: "#ffe194",
    st1: "#e6e3f0", led: "#6ef0a4"
  };

  let buf, ebuf;
  function clear() {
    buf = new Array(S * S).fill("");
    ebuf = new Array(S * S).fill("");
  }
  function px(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    buf[i] = c;
    ebuf[i] = edge;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (out[i]) continue;
        const n = [i - 1, i + 1, i - S, i + S];
        let ek = "";
        for (let k = 0; k < 4; k++) {
          const e = ebuf[n[k]];
          if (e === K) { ek = K; break; }
          if (e && !ek) ek = e;
        }
        if (ek) out[i] = ek;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P;
    const wave = Math.sin(ph * Math.PI * 2);
    const dip = wave > 0.35 ? 1 : 0;

    // 背面の半透明スモーク水タンク
    for (let y = 6; y <= 17; y++) {
      for (let x = 15; x <= 18; x++) {
        px(x, y, y === 9 ? C.m1 : x === 15 ? C.d3 : x === 18 ? C.d0 : C.d1);
      }
    }

    // 下部の黒い水受け台座と銀スリット網
    for (let x = 3; x <= 18; x++) {
      px(x, 18, x <= 11 ? (x % 2 === 0 ? C.d0 : C.m2) : C.d2);
      px(x, 19, x < 15 ? C.d1 : C.d0);
    }

    // 艶やかな真っ赤な曲線C字型ボディ
    for (let y = 6; y <= 17; y++) {
      for (let x = 11; x <= 14; x++) {
        px(x, y, x === 11 ? C.r4 : x === 12 ? C.r3 : x === 14 ? C.r0 : C.r2);
      }
    }
    // 左へ張り出す丸い抽出ヘッド
    for (let y = 6; y <= 10; y++) {
      for (let x = 4; x <= 13; x++) {
        if ((x === 4 && (y === 6 || y === 10))) continue;
        if (y === 6) px(x, y, x < 10 ? C.r4 : C.r3);
        else if (y === 10) px(x, y, C.r0);
        else if (x === 4 || x === 5) px(x, y, y === 7 ? C.r5 : C.r4);
        else px(x, y, x < 10 ? C.r3 : C.r2);
      }
    }
    // 抽出ヘッドの緑LEDランプ
    px(12, 8, C.led);

    // 上面の開閉銀レバーと落ちる小カプセル
    const py = 4 + (wave > 0.2 ? 1 : 0);
    px(8, py, C.pd3); px(9, py, C.pd2); px(10, py, C.pd1);
    for (let x = 7; x <= 13; x++) {
      px(x, 3 + (x > 10 ? dip : 0), x < 11 ? C.m3 : C.m1);
    }

    // 黒い抽出口ノズルと細く注がれる濃い珈琲
    px(6, 11, C.m2); px(7, 11, C.d1); px(8, 11, C.d1);
    for (let y = 12; y <= 14; y++) {
      px(7, y, (y + Math.floor(t * 0.5)) % 2 === 0 ? C.cf3 : C.cf1);
    }

    // 下部の小さな白カップと取っ手
    for (let y = 14; y <= 17; y++) {
      for (let x = 5; x <= 9; x++) {
        if (y === 14) px(x, y, x >= 6 && x <= 8 ? C.cf1 : C.W);
        else px(x, y, x === 5 ? C.W : x === 9 ? C.c0 : C.c2);
      }
    }
    px(10, 15, C.c2); px(10, 16, C.c0);
    px(7, 14, C.cf3);

    // 右下に添えた予備の銅色カプセル
    for (let y = 17; y <= 19; y++) {
      px(17, y, y === 17 ? C.pd3 : C.pd2);
      px(18, y, y === 17 ? C.pd2 : C.pd1);
      px(19, y, C.pd1);
    }
    px(17, 20, C.m2); px(18, 20, C.m1); px(19, 20, C.m0);

    // カップから昇る温かな湯気
    const s1 = Math.floor(ph * 6) % 3;
    const s2 = (Math.floor(ph * 6) + 1) % 3;
    px(5, 13 - s1, C.W, Ks);
    px(9, 13 - s2, C.st1, Ks);
    if (s1 === 1) px(4, 12, C.st1, Ks);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return capsule_coffee_pod_machine_8bit;
},
function(){
const calligraphy_ruling_pen_8bit = (() => {
  // 線の太さをネジで調える烏口製図ペン　12fps・48コマ
  const S = 24, P = 48;
  const K = "#201724", Ki = "#133070";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    w0: "#401d16", w1: "#6e3623", w2: "#a15532", w3: "#cf7e4a", w4: "#f0b07a",
    m0: "#4b566e", m1: "#7d8ca8", m2: "#b8c6de", m3: "#e6effa", W: "#fffefd",
    b0: "#6b4412", b1: "#ab7622", b2: "#e0b243", b3: "#ffe185", b4: "#fff5c2",
    i0: "#133070", i1: "#2459bd", i2: "#4a95f5", i3: "#9cd6ff"
  };

  let buf, ebuf;
  function clear() {
    buf = new Array(S * S).fill("");
    ebuf = new Array(S * S).fill("");
  }
  function px(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    buf[i] = c;
    ebuf[i] = edge;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (out[i]) continue;
        const n = [i - 1, i + 1, i - S, i + S];
        let ek = "";
        for (let k = 0; k < 4; k++) {
          const e = ebuf[n[k]];
          if (e === K) { ek = K; break; }
          if (e && !ek) ek = e;
        }
        if (ek) out[i] = ek;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const spread = 0.65 + Math.sin(ph) * 0.45;
    const dx = -0.7071, dy = 0.7071;
    const nx = -dy, ny = dx;
    const at = (s, off = 0) => [19.5 + dx * s + nx * off, 4.0 + dy * s + ny * off];

    // 木製（ローズウッド）の細長い持ち手
    for (let s = 0; s <= 11; s += 0.5) {
      const [bx, by] = at(s, 0);
      const groove = s >= 8.5 && s <= 9.5;
      px(bx - nx * 0.55, by - ny * 0.55, groove ? C.w0 : C.w4);
      px(bx, by, groove ? C.w0 : C.w3);
      px(bx + nx * 0.55, by + ny * 0.55, groove ? C.w0 : C.w2);
      if (s > 4.5) px(bx + nx * 1.15, by + ny * 1.15, C.w0);
    }

    // 銀色の口金（フェルール）
    for (let s = 11; s <= 13.5; s += 0.5) {
      const [bx, by] = at(s, 0);
      px(bx - nx * 0.5, by - ny * 0.5, C.W);
      px(bx + nx * 0.5, by + ny * 0.5, C.m1);
      px(bx + nx * 1.1, by + ny * 1.1, C.m0);
    }

    // 二枚の銀ブレードを貫く真鍮の軸ネジ
    const [sx0, sy0] = at(15.2, -2.8 - spread * 0.4);
    const [sx1, sy1] = at(15.2, 2.3 + spread * 0.4);
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      px(sx0 + (sx1 - sx0) * u, sy0 + (sy1 - sy0) * u, (i + Math.floor(t / 4)) % 2 === 0 ? C.b3 : C.b1);
    }

    // 開閉する二枚の銀色スプリング鋼ブレード
    for (let s = 13.5; s <= 21.0; s += 0.45) {
      const u = (s - 13.5) / 7.5;
      const bulge = Math.sin(u * Math.PI) * 1.05;
      const gap = 0.55 + u * (spread * 0.7);
      const [ux, uy] = at(s, -(bulge + gap));
      const [lx, ly] = at(s, bulge + gap);
      px(ux, uy, u < 0.7 ? C.W : C.m3);
      px(lx, ly, u < 0.5 ? C.m2 : C.m0);
    }

    // 刃先の間にきらりと光る青いインク玉
    const [ix, iy] = at(20.6, 0);
    px(ix, iy, C.i2, Ki);
    px(ix - 0.8, iy - 0.5, C.W, Ki);
    px(ix + 0.6, iy + 0.5, C.i0, Ki);
    const [rx, ry] = at(18.6, 0);
    px(rx, ry, C.i1, Ki);

    // 左上側面の丸い真鍮ツマミネジ（刃先のインク玉から離して明快に）
    const [kx, ky] = at(15.2, -3.2 - spread * 0.4);
    const rot = Math.sin(ph * 4) > 0;
    px(kx, ky, rot ? C.b4 : C.b3);
    px(kx - 1, ky, C.b2); px(kx + 1, ky, C.b1);
    px(kx, ky - 1, C.b4); px(kx, ky + 1, C.b0);
    // 反対側の小さな留めナット
    const [ntx, nty] = at(15.2, 2.4 + spread * 0.4);
    px(ntx, nty, C.b3);

    // インク玉と真鍮ネジ付近の瞬き
    if (Math.sin(ph * 2) > 0.3) px(ix - 1.8, iy + 1.8, C.W, Ki);
    if (Math.sin(ph * 2 + 2.8) > 0.45) px(kx - 1.6, ky - 1.6, C.b4, Ki);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return calligraphy_ruling_pen_8bit;
},
function(){
const valet_suit_stand_8bit = (() => {
  // バレット台　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231420";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    m0: "#361312", m1: "#541e18", m2: "#762c20", m3: "#9c3e2a", m4: "#c25838", m5: "#de7e56", m6: "#f2a880",
    g0: "#5e3d10", g1: "#966518", g2: "#cc9428", g3: "#f2c648", g4: "#ffe780", g5: "#fff8d0",
    v0: "#16302a", v1: "#20493f", v2: "#2e6656",
    p0: "#1c2030", p1: "#2a3146", p2: "#3e4862", p3: "#576482", p4: "#7483a2",
    t0: "#5c1224", t1: "#8f1e36", t2: "#bd344c", t3: "#df5c6e",
    d1: "#eceaf2", W: "#fffdf6"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(x + i, y + j, map[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sh = 6 + 12 * (0.5 - 0.5 * Math.cos(ph));
    const sh2 = 7 + 10 * (0.5 + 0.5 * Math.sin(ph));

    // 中央マホガニー支柱と台座の脚
    rect(11, 7, 2, 12, P.m2);
    for (let y = 7; y <= 18; y++) {
      const gloss = Math.abs(y * 0.6 + 11 - sh2) < 1.6;
      px(11, y, gloss ? P.m6 : P.m4);
      px(12, y, gloss ? P.m4 : P.m1);
    }
    // 装飾の真鍮リング
    px(11, 8, P.g4); px(12, 8, P.g2);
    px(11, 17, P.g4); px(12, 17, P.g2);

    // アーチ脚と真鍮の脚キャップ
    art(6, 18, [
      "....1220....",
      "..32100120..",
      "431......010"
    ], { "0": P.m0, "1": P.m1, "2": P.m2, "3": P.m4, "4": P.m5 });
    px(6, 20, P.g3); px(7, 20, P.g2);
    px(16, 20, P.g2); px(17, 20, P.g3);

    // 下段ズボン掛けバー（真鍮の先端玉付き）
    rect(6, 13, 12, 1, P.m3);
    px(6, 13, P.g4); px(17, 13, P.g3);

    // ズボン（チャコールネイビーのセンタープレス入り）
    art(8, 12, [
      "4343433",
      "2320231",
      "2320231",
      "2320231",
      "121.120",
      "010.010"
    ], { "0": P.p0, "1": P.p1, "2": P.p2, "3": P.p4, "4": P.p3 });

    // 右端に掛けたワインレッドのシルクネクタイ
    px(15, 12, P.t3);
    px(15, 13, P.t2);
    px(15, 14, P.g3);
    px(15, 15, P.t1);
    px(15, 16, P.t0);

    // 中段アクセサリートレイ（緑ベルベット内張り）
    rect(7, 10, 10, 1, P.v1);
    px(8, 10, P.v2); px(10, 10, P.v0); px(13, 10, P.v2);
    rect(7, 11, 10, 1, P.m2);
    for (let x = 7; x <= 16; x++) {
      px(x, 11, Math.abs(x - sh) < 1.3 ? P.m6 : (x < 12 ? P.m4 : P.m1));
    }
    px(11, 12, P.m0); px(12, 12, P.m0);

    // トレイ上の懐中時計（金枠＋白い文字盤）とカフス
    px(9, 9, P.g4); px(10, 9, P.g2);
    px(8, 10, P.g3); px(9, 10, P.d1); px(10, 10, P.g2);
    px(9, 11, P.g3); px(8, 11, P.g4);
    px(14, 10, P.g4); px(15, 10, P.g2);
    // 垂れ下がる細い金チェーン
    dot(8, 12, P.g3);

    // 上段マホガニー肩掛けバー（艶やかな木枠）
    art(5, 4, [
      ".....5654.....",
      "..4543322321..",
      ".543210001231.",
      "3210......0120"
    ], { "0": P.m0, "1": P.m1, "2": P.m2, "3": P.m3, "4": P.m4, "5": P.m5, "6": P.m6 });

    // 肩掛けアーチを滑る柔らかな光沢ハイライト
    const gx = Math.round(6 + 11 * (0.5 - 0.5 * Math.cos(ph)));
    const gy = 4 + Math.min(2, Math.floor(Math.abs(gx - 11.5) / 2.2));
    if (g[gy * S + gx]) px(gx, gy, P.W);
    if (g[gy * S + gx + 1] && gx + 1 < 18) px(gx + 1, gy, P.m6);

    // 頂上の真鍮ノブ
    px(11, 3, P.g5); px(12, 3, P.g3);
    px(11, 4, P.g3); px(12, 4, P.g1);

    // 懐中時計と木枠のきらめき
    const tw1 = (f + 4) % 48;
    if (tw1 < 8) {
      px(9, 9, P.W);
      if (tw1 >= 2 && tw1 <= 5) dot(9, 8, P.g4);
    }
    const tw2 = (f + 28) % 48;
    if (tw2 < 8) {
      px(12, 3, P.W);
      if (tw2 >= 2 && tw2 <= 5) dot(13, 2, P.g4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return valet_suit_stand_8bit;
},
function(){
const photo_enlarger_darkroom_8bit = (() => {
  // 引き伸ばし機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    w0: "#3d2218", w1: "#633822", w2: "#8c5230", w3: "#b57242", w4: "#d49662",
    s0: "#1b1f2c", s1: "#2a3142", s2: "#404a62", s3: "#5c6882", s4: "#7e8ca6",
    c0: "#525d72", c1: "#8d9ab2", c2: "#c6d1e4", c3: "#f0f5ff",
    b0: "#14151e", b1: "#282938", b2: "#44465c",
    r0: "#681422", r1: "#a81e2c", r2: "#df3c3a", r3: "#ff7056", r4: "#ffb69c",
    e0: "#bfa05a", e1: "#e4c878", e2: "#ffea9e", e3: "#fff6cf", e4: "#ffffff",
    p0: "#686478", p1: "#b8a880", p2: "#efe6c4", p3: "#fffef0",
    pr0: "#7c4048", pr1: "#d97672", pr2: "#ffbfb2"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const wave = Math.sin((f / N) * Math.PI * 2);
    const white = f < 24;
    const str = Math.abs(wave);

    // 1. 木製のベース板
    for (let x = 4; x <= 19; x++) {
      px(x, 18, x % 5 === 0 ? P.w2 : P.w3);
      px(x, 19, x % 4 === 0 ? P.w0 : P.w1);
      px(x, 20, P.w0);
    }
    px(4, 18, P.w4); px(5, 18, P.w4);

    // 2. 印画紙とイーゼル枠（露光色に応じて温白/赤に変化）
    rect(5, 17, 9, 1, P.s1);
    for (let x = 6; x <= 12; x++) {
      const mnt = (x === 8 || x === 9 || x === 11);
      if (white) {
        px(x, 17, mnt ? (str > 0.45 ? P.p1 : P.p0) : (str > 0.35 ? P.p3 : P.p2));
      } else {
        px(x, 17, mnt ? P.pr0 : (str > 0.35 ? P.pr2 : P.pr1));
      }
    }
    px(5, 17, P.c2); px(13, 17, P.c1);

    // 3. 右側の斜め黒い金属支柱とマウント
    rect(15, 16, 4, 2, P.s1);
    px(16, 17, P.c2); px(18, 17, P.c1);
    for (let y = 3; y <= 16; y++) {
      const cx = y < 9 ? 17 : 16;
      px(cx, y, y % 2 === 0 ? P.c2 : P.s3);
      px(cx + 1, y, P.s1);
    }
    px(16, 3, P.s3); px(17, 3, P.s4); px(18, 3, P.s2);
    px(17, 16, white ? P.e3 : P.r3);

    // 4. アーム・高さ調整ノブ・フォーカスノブ
    rect(12, 7, 5, 2, P.s2);
    rect(12, 8, 5, 1, P.s0);
    px(19, 7, P.c3); px(19, 8, P.c1);
    px(13, 10, P.c2);

    // 5. 下へ落ちる温かな円錐光（黒穴を作らず滑らかな明暗グラデーション＋繊細な揺らぎ）
    for (let y = 12; y <= 16; y++) {
      const t = (y - 12) / 4;
      const hw = Math.round(1.1 + t * 2.9);
      for (let x = 9 - hw; x <= 10 + hw; x++) {
        const d = Math.abs(x - 9.5) / (hw + 0.5);
        const shimmer = ((x + y + (f >> 2)) & 1) === 0;
        if (white) {
          if (d < 0.34) px(x, y, str > 0.25 ? P.e4 : P.e3);
          else if (d < 0.68) px(x, y, str > 0.5 || shimmer ? P.e3 : P.e2);
          else px(x, y, str > 0.45 && shimmer ? P.e2 : P.e1);
        } else {
          if (d < 0.34) px(x, y, str > 0.25 ? P.r4 : P.r3);
          else if (d < 0.68) px(x, y, str > 0.5 || shimmer ? P.r3 : P.r2);
          else px(x, y, str > 0.45 && shimmer ? P.r2 : P.r1);
        }
      }
    }

    // 6. 引き伸ばしヘッド（丸頭ランプハウス・ネガ枠・蛇腹・レンズ）
    rect(8, 3, 4, 1, P.s3);
    px(8, 3, P.s4); px(11, 3, P.s1);
    rect(7, 4, 6, 3, P.s2);
    for (let y = 4; y <= 6; y++) {
      px(7, y, P.s3); px(12, y, P.s0);
      if (y === 5) {
        const slit = white ? (str > 0.4 ? P.e3 : P.e1) : (str > 0.4 ? P.r3 : P.r1);
        px(8, y, slit); px(9, y, slit); px(10, y, slit); px(11, y, slit);
      }
    }
    // ネガキャリア枠＋左端フィルム片
    rect(6, 7, 8, 1, P.c1);
    px(5, 7, P.w3);
    px(8, 7, white ? P.e4 : P.r3); px(9, 7, white ? P.e4 : P.r3); px(10, 7, white ? P.e4 : P.r3);
    // 蛇腹（アコーディオン襞）
    rect(8, 8, 4, 1, P.b2); px(8, 8, P.s3);
    rect(8, 9, 4, 1, P.b0);
    rect(8, 10, 4, 1, P.b2); px(8, 10, P.s3);
    // クロームレンズと光る底面
    px(9, 11, P.c3); px(10, 11, P.c1);
    if (white) {
      dot(9, 12, P.e4); dot(10, 12, P.e4);
      if (str > 0.6) dot(8, 3, P.e4);
      // 白露光フェーズでは赤フィルタが脇へ待避
      px(6, 10, P.r2); px(7, 10, P.r3); px(7, 11, P.c1);
    } else {
      // 赤フェーズでは安全赤フィルタがレンズ下にスイング
      dot(8, 12, P.r1); dot(9, 12, P.r4); dot(10, 12, P.r3); dot(11, 12, P.r1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return photo_enlarger_darkroom_8bit;
},
function(){
const doppler_wave_rings_8bit = (() => {
  // ドップラー模型　12fps・36コマ
  const S = 24, N = 36;
  const K = "#181a30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    b0: "#1c2b5c", b1: "#264ea0", b2: "#2e7ce0", b3: "#4ec4ff", b4: "#9ceeff", b5: "#dffcff",
    r0: "#661224", r1: "#a81e30", r2: "#dc383c", r3: "#ff745c", r4: "#ffbe9a",
    a0: "#6e1828", a1: "#e84848", a2: "#ffab8c",
    d0: "#3b528c", d1: "#6c8cd4",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ring(cx, cy, r, age) {
    // 隙間を保ったくっきり波紋（前側は密、後ろ側は広く展開）
    const steps = Math.max(36, Math.ceil(r * 10));
    const seen = new Set();
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = Math.round(cx + ca * r);
      const y = Math.round(cy + sa * r);
      const key = (y << 5) | x;
      if (seen.has(key)) continue;
      seen.add(key);
      if (age > 0.9 && (i & 3) === 0) continue;
      const front = ca * 0.5 + 0.5;
      let col = P.b2;
      if (age < 0.3) col = front > 0.45 ? P.b4 : P.b3;
      else if (age < 0.65) col = front > 0.55 ? P.b3 : P.b2;
      else col = front > 0.65 ? P.b2 : P.b1;
      if (front > 0.88 && age < 0.45) col = P.b5;
      dot(x, y, col);
    }
  }

  function scene(f) {
    const num = 3;
    const cyc = (f % N) / N;
    const srcX = 14, srcY = 11.5;

    // 1. 薄い背景リング（右で詰まり左で開く3重波紋・中は透明でくっきり分離！）
    for (let k = num - 1; k >= 0; k--) {
      const age = (k + (cyc * num) % 1) / num;
      const r = 2.6 + age * 5.8;
      const cx = srcX - age * 4.2;
      // 前側縁をわずかに内へ収め、右向き矢印のスペースを確保
      ring(cx, srcY, r, age);
    }
    // 最も外側の基準波紋を1本だけ暗青の極細縁なしで視認性確保
    const lead = 19;
    if ((f % 18) < 9) {
      dot(lead - 1, 9, P.b4);
      dot(lead - 1, 14, P.b4);
    }

    // 2. 過去の発生点を示す水平軸ドット
    for (let d = 1; d <= 3; d++) {
      const age = ((d - 1) + (cyc * num) % 1) / num;
      const tx = Math.round(srcX - age * 4.2);
      if (tx >= 4 && tx < srcX - 2) dot(tx, 11, d % 2 ? P.d1 : P.d0);
    }

    // 3. 進行方向（右）の赤い矢印（球に埋もれず明るい背景でもくっきり三角先端）
    const ab = Math.sin((f / N) * Math.PI * 2) > 0.25 ? 1 : 0;
    const ax = 18 + (ab ? 1 : 0);
    px(ax - 1, 11, P.a1);
    px(ax, 10, P.a2); px(ax, 11, P.r2); px(ax, 12, P.a1);
    px(ax + 1, 11, P.a1);

    // 4. 動く赤い音源球（濃い暗色輪郭でくっきり主役表示・脈動）
    const pulse = Math.sin((f / 18) * Math.PI * 2) > 0.3;
    const ball = [
      ".343.",
      "3W421",
      "43220",
      "22100",
      ".000."
    ];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const ch = ball[j][i];
        if (ch === ".") continue;
        let col = ch === "W" ? P.W : ch === "4" ? P.r4 : ch === "3" ? P.r3 : ch === "2" ? P.r2 : ch === "1" ? P.r1 : P.r0;
        if (pulse && ch === "3" && j === 1) col = P.r4;
        px(12 + i, 9 + j, col);
      }
    }
    // 波紋の上端・下端・左端が明るい背景でもくっきり見えるよう、濃い青ピクセルを最小限添える
    for (let k = num - 1; k >= 0; k--) {
      const age = (k + (cyc * num) % 1) / num;
      const r = 2.6 + age * 5.8;
      const cx = srcX - age * 4.2;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(a) * (r + 0.8));
        const y = Math.round(srcY + Math.sin(a) * (r + 0.8));
        if (x < 2 || y < 2 || x > 21 || y > 21) continue;
        if (age > 0.72) dot(x, y, P.b0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return doppler_wave_rings_8bit;
},
function(){
const subway_ventilation_grate_8bit = (() => {
  // 歩道の換気格子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#201c2a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], behind = [];

  const P = {
    st0: "#3f4254", st1: "#5b5f73", st2: "#7a8096", st3: "#9da4ba", st4: "#c2c9dc",
    ir0: "#1e2230", ir1: "#2f3548", ir2: "#454d64", ir3: "#626d88", ir4: "#8b97b4",
    ab0: "#0c0e18", ab1: "#161b2c", ab2: "#233048",
    gl0: "#3a5a78", gl1: "#5c85a6",
    wi0: "#6c90b2", wi1: "#9cd2f2", wi2: "#dff4ff",
    lf0: "#9096ad", lf1: "#c2c8da", lf2: "#e6eaf4", lf3: "#ffffff",
    ms0: "#365938", ms1: "#54854a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function bdot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    behind.push([x, y, c]);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (const [x, y, c] of behind) out[y * S + x] = c;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) {
          out[i] = g[i];
        } else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function wind(bx, sy, h, ph, amp) {
    // 軽やかな上昇風の筋（黒輪郭なし、淡青と水色で明るい背景でも視認可能）
    for (let k = 0; k < h; k++) {
      const t = k / h;
      const p = (t + ph) % 1;
      if (p < 0.14 || p > 0.72) continue;
      const x = Math.round(bx + Math.sin(k * 0.7 - ph * Math.PI * 2) * amp);
      const y = sy - k;
      if (y < 3) break;
      bdot(x, y, p > 0.25 && p < 0.56 ? P.wi1 : P.wi0);
    }
  }

  function scene(f) {
    const ph = f / N;
    const ang = ph * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);

    // 1. 石畳の歩道ブロック（パース台形）
    for (let y = 12; y <= 18; y++) {
      const v = (y - 12) / 6;
      const xl = Math.round(5 - v * 2);
      const xr = Math.round(18 + v * 2);
      for (let x = xl; x <= xr; x++) {
        const mh = (y === 14 || y === 16);
        const mv = ((x + (y & 1) * 2) % 4 === 0);
        if (y === 12) px(x, y, P.st4);
        else if (y === 18) px(x, y, P.st3);
        else if (mh || mv) px(x, y, P.st0);
        else px(x, y, (x + y) % 3 === 0 ? P.st1 : P.st2);
      }
    }
    for (let x = 3; x <= 20; x++) {
      px(x, 19, x % 5 === 0 ? P.st0 : P.st1);
      px(x, 20, P.ab1);
    }
    px(5, 18, P.ms1); px(18, 18, P.ms0);

    // 2. 鉄製換気グレーチング格子
    for (let y = 13; y <= 17; y++) {
      const v = (y - 13) / 4;
      const xl = Math.round(6 - v * 1.2);
      const xr = Math.round(17 + v * 1.2);
      for (let x = xl; x <= xr; x++) {
        const rim = (y === 13 || y === 17 || x === xl || x === xr);
        if (rim) {
          px(x, y, y === 13 ? P.ir4 : (y === 17 ? P.ir0 : P.ir2));
        } else if (y === 15) {
          px(x, y, P.ir3);
        } else if (x % 2 === 0) {
          px(x, y, P.ir2);
        } else {
          const glow = Math.abs(x - 11.5) < (pulse > 0.5 ? 4.5 : 2.5);
          px(x, y, glow ? ((x + f) % 3 === 0 ? P.gl1 : P.gl0) : P.ab0);
        }
      }
    }
    px(6, 13, P.ir4); px(17, 13, P.ir4);
    px(5, 17, P.ir3); px(18, 17, P.ir3);

    // 3. 吹き上がる上昇風の筋（繊細に背景レイヤーへ描画）
    wind(6, 11, 8, ph, 0.8);
    wind(12, 11, 6, (ph + 0.35) % 1, 0.7);
    wind(17, 11, 8, (ph + 0.68) % 1, 0.8);
    // 格子直上の気流光点
    const dotY = 10 - (f % 6);
    if (dotY >= 4) bdot(9 + Math.round(Math.sin(ang) * 1), dotY, P.wi1);

    // 4. 風に乗ってふわりと舞う一枚の白い落ち葉（単独のくっきり輪郭）
    const lx = Math.round(10 + Math.sin(ang) * 2.4);
    const ly = Math.round(4 + Math.cos(ang * 2) * 0.9);
    const tiltRight = Math.sin(ang) >= 0;
    const leafA = [
      "..33",
      ".321",
      "3011",
      "210.",
      "0..."
    ];
    const leafB = [
      "33..",
      "232.",
      "1021",
      ".10.",
      "..0."
    ];
    const sprite = tiltRight ? leafA : leafB;
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 4; i++) {
        const ch = sprite[j][i];
        if (ch === ".") continue;
        const col = ch === "3" ? P.lf3 : ch === "2" ? P.lf2 : ch === "1" ? P.lf1 : P.lf0;
        px(lx + i, ly + j, col);
      }
    }
    // 落ち葉の繊細な葉脈
    dot(lx + (tiltRight ? 1 : 1), ly + 2, P.lf0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    behind = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return subway_ventilation_grate_8bit;
},
function(){
const glacier_blue_serac_8bit = (() => {
  // 氷河のセラック氷塔　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18203c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    i0: "#19305e", i1: "#234a8a", i2: "#2e6eb8", i3: "#459ce0",
    i4: "#76c8f4", i5: "#b4ebff", i6: "#e4f9ff",
    s0: "#a8ccee", s1: "#d6efff", s2: "#f4fcff",
    cr: "#101e40", W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function spire(pxTop, pyTop, botY, hwL, hwR, sheen, bright) {
    const h = botY - pyTop;
    for (let y = pyTop; y <= botY; y++) {
      const t = (y - pyTop) / h;
      const xl = Math.round(pxTop - hwL * t);
      const xr = Math.round(pxTop + hwR * t);
      const mid = pxTop;
      for (let x = xl; x <= xr; x++) {
        const band = Math.abs(x + y * 0.9 - sheen);
        if (x <= mid) {
          if (band < 1.0) px(x, y, P.W);
          else if (band < 1.9) px(x, y, P.i6);
          else if (t < 0.3) px(x, y, bright ? P.i6 : P.i5);
          else if (t < 0.65) px(x, y, bright ? P.i5 : P.i4);
          else px(x, y, P.i3);
        } else {
          if (band < 0.8 && y < 14) px(x, y, P.i5);
          else if (t < 0.3) px(x, y, bright ? P.i4 : P.i3);
          else if (t < 0.65) px(x, y, P.i2);
          else px(x, y, P.i1);
        }
      }
      if (y >= pyTop && y <= botY - 1) px(mid, y, P.i6);
    }
  }

  function scene(f) {
    const ph = f / N;
    const sheen = 6 + ph * 34;
    const sheen2 = ((ph + 0.5) % 1) * 34 + 5;

    // 1. 奥の鋭い氷柱
    spire(7, 7, 16, 3, 3, sheen2, false);
    spire(17, 7, 16, 3, 3, sheen2 + 4, false);

    // 2. 中央の主役セラック氷塔
    spire(11, 3, 17, 5, 5, sheen, true);
    // 内部の亀裂ハイライト
    px(12, 10, P.cr); px(13, 11, P.cr); px(14, 12, P.i0);
    px(9, 12, P.i6); px(8, 13, P.i5);

    // 3. 左右の手前氷棘
    spire(5, 10, 17, 2.2, 2.8, sheen - 4, true);
    spire(16, 11, 17, 2.8, 3.0, sheen2, true);

    // 4. 割れ目のある氷河地形ベースブロック
    for (let x = 3; x <= 20; x++) {
      const top = x < 9 ? 16 : (x > 16 ? 16 : 16);
      px(x, top, x < 12 ? P.s2 : P.s1);
      px(x, top + 1, x < 12 ? P.s1 : P.s0);
    }
    for (let y = 18; y <= 20; y++) {
      const xL = 3 + (y === 20 ? 1 : 0);
      const xR = 20 - (y === 20 ? 1 : 0);
      for (let x = xL; x <= xR; x++) {
        if (x <= 12) {
          const band = Math.abs(x + y * 0.8 - sheen);
          px(x, y, band < 1.1 ? P.i5 : (y === 18 ? P.i4 : (y === 19 ? P.i3 : P.i2)));
        } else {
          px(x, y, y === 18 ? P.i2 : (y === 19 ? P.i1 : P.i0));
        }
      }
    }
    // 深い蒼いクレバス亀裂
    px(11, 16, P.cr); px(12, 17, P.cr); px(12, 18, P.cr); px(13, 19, P.cr); px(13, 20, P.cr);
    px(11, 17, P.i4); px(11, 18, P.i3);

    // 氷塔先端できらめく冷たい光の粒
    const s1 = (f + 2) % 48;
    if (s1 < 10) {
      px(11, 4, P.W);
      if (s1 >= 2 && s1 <= 6) { dot(11, 2, P.W); dot(10, 4, P.i5); dot(12, 4, P.i5); }
    }
    const s2 = (f + 24) % 48;
    if (s2 < 10) {
      px(16, 12, P.W);
      if (s2 >= 2 && s2 <= 6) dot(16, 10, P.i5);
    }
    // 舞い散るダイヤモンドダスト
    const dx = 4 + ((f * 3) % 15);
    const dy = 5 + (f % 10);
    if (!g[dy * S + dx]) dot(dx, dy, f % 2 ? P.i5 : P.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return glacier_blue_serac_8bit;
}
]);

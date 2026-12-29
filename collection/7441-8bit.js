window.pixelBatch("7441-8bit",[
function(){
const coral_bubble_heal_fx_8bit = (() => {
  // 珊瑚色の優しい泡が昇る回復光　12fps・48コマ
  const S = 24, P = 48;
  const K = "#381b2d", K2 = "#6e2e44";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    c0: "#b84b58", c1: "#dc6668", c2: "#f3897b", c3: "#ffafa0",
    c4: "#ffd1c2", c5: "#ffece4", W: "#fffefd",
    p0: "#e06c7a", p1: "#f8989b", p2: "#ffc4be", p3: "#ffe3dc",
    g1: "#ffc68f", g2: "#fff1c9"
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
  function disc(cx, cy, r, fn, edge = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) px(x, y, fn(dx, dy, Math.sqrt(d2)), edge);
      }
    }
  }
  function bubble(cx, cy, r, tint) {
    const rim = tint === 0 ? C.c1 : tint === 1 ? C.p0 : C.c2;
    const mid = tint === 0 ? C.c2 : tint === 1 ? C.p1 : C.c3;
    const pale = tint === 0 ? C.c4 : tint === 1 ? C.p3 : C.c5;
    const edge = tint === 0 ? K : K2;
    disc(cx, cy, r, (dx, dy, d) => {
      if (d > 0.72) return dx + dy > 0.4 ? rim : mid;
      if (dx < -0.15 && dy < -0.15) return C.W;
      if (dx + dy < 0.25) return pale;
      return mid;
    }, edge);
    px(cx - 0.5, cy - 0.5, C.W, edge);
  }
  function spark(x, y, big, col) {
    px(x, y, C.W, K2);
    if (big) {
      px(x - 1, y, col, K2); px(x + 1, y, col, K2);
      px(x, y - 1, col, K2); px(x, y + 1, col, K2);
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

  const BUBBLES = [
    { bx: 5.0, r: 1.7, off: 0.06, amp: 0.6, tint: 0 },
    { bx: 18.8, r: 1.7, off: 0.28, amp: -0.6, tint: 1 },
    { bx: 5.8, r: 1.3, off: 0.56, amp: 0.5, tint: 2 },
    { bx: 18.0, r: 1.3, off: 0.78, amp: -0.5, tint: 0 },
    { bx: 8.0, r: 1.2, off: 0.42, amp: 0.4, tint: 1 },
    { bx: 15.8, r: 1.2, off: 0.66, amp: -0.4, tint: 2 }
  ];

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 下部の穏やかな珊瑚色の波リボン
    for (let x = 5; x <= 18; x++) {
      const u = (x - 11.5) / 6.5;
      const arch = Math.pow(Math.max(0, 1 - u * u), 0.7);
      const y = 19 - Math.sin(u * 2.0 + ph) * 0.5 - arch * 1.1;
      px(x, y, Math.abs(u) < 0.6 ? C.c4 : C.c3, K);
      px(x, y + 1, Math.abs(u) < 0.5 ? C.c2 : C.c1, K);
    }

    // 奥側の泡
    for (let i = 0; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / P + b.off) % 1;
      const y = 17.5 - u * 13.0;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 8) * b.amp;
      const sc = u < 0.14 ? 0.8 + u / 0.14 * 0.2 : u > 0.86 ? 1 - (u - 0.86) / 0.14 * 0.2 : 1;
      bubble(x, y, Math.max(1.05, b.r * sc), b.tint);
    }

    // 中央の温かな十字光と柔らかい輪
    const cy = 11 + Math.round(Math.sin(ph * 2) * 0.55);
    disc(11.5, cy + 0.5, 3.6 + pulse * 0.5, (dx, dy, d) => {
      if (d < 0.45) return C.W;
      if (d < 0.78) return C.g2;
      return C.c4;
    }, K2);
    const arm = pulse > 0.55 ? 4 : 3;
    const hw = 1;
    for (let dy = -arm; dy <= arm; dy++) {
      for (let dx = -arm; dx <= arm; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax <= hw && ay <= arm) || (ay <= hw && ax <= arm)) {
          const d = Math.max(ax, ay);
          let col = C.W;
          if (d === arm) col = dx > 0 || dy > 0 ? C.c2 : C.c3;
          else if (d === arm - 1) col = C.g2;
          px(11.5 + dx, cy + 0.5 + dy, col, K);
        }
      }
    }
    px(11, cy, C.W, K);
    px(12, cy, C.W, K);

    // 手前側の泡
    for (let i = 1; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / P + b.off) % 1;
      const y = 17.5 - u * 13.0;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 8) * b.amp;
      const sc = u < 0.14 ? 0.8 + u / 0.14 * 0.2 : u > 0.86 ? 1 - (u - 0.86) / 0.14 * 0.2 : 1;
      bubble(x, y, Math.max(1.05, b.r * sc), b.tint);
    }

    // 周囲の繊細な瞬き
    const sp1 = Math.sin(ph * 2 + 0.4) > 0.25;
    const sp2 = Math.sin(ph * 2 + 3.0) > 0.25;
    spark(9, 4, sp1, C.g1);
    spark(15, 19, sp2, C.g2);
    if (Math.sin(ph * 2 + 1.8) > 0.35) spark(18, 6, false, C.c4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return coral_bubble_heal_fx_8bit;
},
function(){
const aurora_ice_halo_sun_8bit = (() => {
  // 光の輪と十字が輝く氷晶の太陽　12fps・48コマ
  const S = 24, P = 48;
  const K = "#28284a", Ki = "#404878";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    W: "#fffefd",
    sun0: "#d97b1e", sun1: "#f5a623", sun2: "#ffd14a", sun3: "#ffec87", sun4: "#fff9cc",
    ice0: "#6eb8e8", ice1: "#9ee0f7", ice2: "#d6f6ff",
    mint: "#a8f0d8", pink: "#ffb5c8", lav: "#cdb4f6", gold: "#ffe08a", peach: "#ffc79e", sky: "#89d0f5"
  };
  const RAINBOW = [C.peach, C.gold, C.mint, C.ice1, C.lav, C.pink];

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
  function diamond(cx, cy, r, main, hi) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r) px(cx + dx, cy + dy, d === 0 ? C.W : d === r ? main : hi, K);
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
    const cx = 11.5, cy = 11.5;
    const ph = t / P * Math.PI * 2;
    const pulse = Math.sin(ph * 2);

    // 淡い虹色の氷晶ハロー（暈）の輪
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r >= 5.7 && r <= 7.8) {
          const ang = Math.atan2(dy, dx);
          const hue = ((ang + Math.PI) / (Math.PI * 2) * 2 + ph / (Math.PI * 2)) % 1;
          const idx = Math.floor(hue * RAINBOW.length + RAINBOW.length) % RAINBOW.length;
          let col = RAINBOW[idx];
          if (r > 7.2) col = C.sky;
          else if (r > 6.3 && r < 7.0 && Math.sin(ang * 6 - ph * 2) > 0.25) col = C.W;
          else if (r < 6.1) col = C.gold;
          px(x, y, col, K);
        }
      }
    }

    // 上下左右の四点光柱と短い斜め光条
    const ext = 8.5 + (pulse > 0.35 ? 0 : -0.4);
    for (let k = -8; k <= 8; k++) {
      const ad = Math.abs(k);
      if (ad > ext) continue;
      const cMid = ad < 5 ? C.W : C.sun4;
      const cSide = ad < 6 ? C.ice2 : C.ice1;
      px(11, 11.5 + k, cMid, K);
      px(12, 11.5 + k, cMid, K);
      px(11.5 + k, 11, cMid, K);
      px(11.5 + k, 12, cMid, K);
      if (ad >= 4 && ad <= 6) {
        px(10, 11.5 + k, cSide, K);
        px(13, 11.5 + k, cSide, K);
        px(11.5 + k, 10, cSide, K);
        px(11.5 + k, 13, cSide, K);
      }
    }
    // 短い斜めの黄金フレア
    const dLen = pulse > 0 ? 4.5 : 3.5;
    for (let k = 2; k <= dLen; k++) {
      const col = k < 4 ? C.sun3 : C.ice2;
      px(cx + k, cy + k, col, Ki);
      px(cx - k, cy + k, col, Ki);
      px(cx + k, cy - k, col, Ki);
      px(cx - k, cy - k, col, Ki);
    }

    // 輪の上の四つの幻日ノード
    const pr = 6.5;
    diamond(11, 5, 1, C.ice0, C.ice2);
    diamond(12, 5, 1, C.ice0, C.ice2);
    diamond(11, 18, 1, C.ice0, C.ice2);
    diamond(12, 18, 1, C.ice0, C.ice2);
    diamond(5, 11, 1, C.pink, C.sun4);
    diamond(5, 12, 1, C.pink, C.sun4);
    diamond(18, 11, 1, C.gold, C.sun4);
    diamond(18, 12, 1, C.gold, C.sun4);

    // ゆっくり回る氷晶の瞬き
    for (let i = 0; i < 4; i++) {
      const a = ph + i * (Math.PI / 2) + Math.PI / 4;
      const ox = cx + Math.cos(a) * pr;
      const oy = cy + Math.sin(a) * pr;
      const bright = Math.sin(ph * 3 + i * 1.5) > -0.1;
      px(ox, oy, bright ? C.W : C.ice2, Ki);
    }

    // 中央の明るい黄金の太陽コア
    const sunR = 3.1 + (pulse > 0.4 ? 0.25 : 0);
    for (let y = 8; y <= 15; y++) {
      for (let x = 8; x <= 15; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / sunR;
        if (d > 1.0) continue;
        let col = C.W;
        if (d > 0.85) col = C.sun0;
        else if (d > 0.68) col = C.sun1;
        else if (d > 0.48) col = C.sun2;
        else if (d > 0.26) col = C.sun3;
        if (dx < -0.5 && dy < -0.5 && d > 0.4) col = C.sun4;
        px(x, y, col, K);
      }
    }
    px(11, 11, C.W, K);
    px(12, 11, C.W, K);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return aurora_ice_halo_sun_8bit;
},
function(){
const wooden_spring_caterpillar_8bit = (() => {
  // ばね胴体が揺れる木製いもむし　12fps・24コマ
  const S = 24, P = 24;
  const K = "#261724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    W: "#fffefd",
    r0: "#7d1f26", r1: "#b83333", r2: "#e65045", r3: "#ff7a66", r4: "#ffbfb0",
    y0: "#9e5d10", y1: "#d9921c", y2: "#ffc438", y3: "#ffe375",
    g0: "#1f5932", g1: "#37874b", g2: "#5cb85c", g3: "#97db7b",
    w0: "#54301f", w1: "#825034", w2: "#b87c52", w3: "#e0ae7c",
    m0: "#424b60", m1: "#728099", m2: "#b0bed4", m3: "#e6eef8",
    pk: "#ff9ea8", b1: "#528cd4", b2: "#94c5f7"
  };

  let buf;
  function clear() { buf = new Array(S * S).fill(""); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function ball(cx, cy, r, ramp) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.02) continue;
        const l = -0.5 * u - 0.5 * v + 0.5 * Math.sqrt(Math.max(0, 1 - d2));
        let col = ramp[1];
        if (l > 0.65) col = ramp[3];
        else if (l > 0.35) col = ramp[2];
        else if (l < 0.08) col = ramp[0];
        px(x, y, col);
      }
    }
    px(cx - r * 0.4, cy - r * 0.4, C.W);
  }
  function spring(x0, y0, x1, y1, ph) {
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const mx = x0 + (x1 - x0) * u;
      const my = y0 + (y1 - y0) * u;
      const zig = (i % 2 === 0 ? -1 : 1) * (1.0 + Math.sin(ph) * 0.25);
      px(mx, my + zig, i % 2 === 0 ? C.m3 : C.m2);
      px(mx, my + zig + 1, C.m0);
    }
  }
  function wheel(cx, cy) {
    px(cx, cy - 1, C.w1);
    px(cx - 1, cy, C.w2); px(cx, cy, C.w3); px(cx + 1, cy, C.w1);
    px(cx, cy + 1, C.w0);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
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
    const hy = 11 + Math.round(Math.sin(ph) * 1.6);
    const y1 = 12 + Math.round(Math.sin(ph - 1.2) * 1.8);
    const y2 = 11 + Math.round(Math.sin(ph - 2.3) * 1.8);
    const ty = 13 + Math.round(Math.sin(ph - 3.3) * 1.5);

    const hx = 5, x1 = 10, x2 = 14, tx = 18;

    // 跳ねる足元の控えめなバウンス線
    if (Math.sin(ph) < -0.35) {
      px(4, hy + 5, C.y3); px(5, hy + 5, C.y3);
    }
    if (Math.sin(ph - 2.3) < -0.35) {
      px(13, y2 + 4, C.g3); px(14, y2 + 4, C.g3);
    }

    // 触角と先端の黄色い丸玉
    const a1x = hx - 1 + (Math.sin(ph) > 0.3 ? -1 : 0);
    const a2x = hx + 1 + (Math.cos(ph) > 0.3 ? 1 : 0);
    px(hx - 1, hy - 3, C.w2); px(a1x, hy - 4, C.w2);
    px(a1x, hy - 5, C.y3);
    px(hx + 1, hy - 3, C.w2); px(a2x, hy - 4, C.w2);
    px(a2x, hy - 5, C.y3);

    // 青い尾先ビーズ
    px(tx + 2, ty, C.b2);

    // 金属コイルばね
    spring(hx + 2, hy, x1 - 1, y1, ph);
    spring(x1 + 1, y1, x2 - 1, y2, ph - 1.2);
    spring(x2 + 1, y2, tx - 1, ty, ph - 2.3);

    // 赤・黄・緑の木製丸玉ボディ（奥→手前）
    ball(tx, ty, 1.5, [C.r0, C.r1, C.r2, C.r3]);
    ball(x2, y2, 1.8, [C.g0, C.g1, C.g2, C.g3]);
    ball(x1, y1, 1.9, [C.y0, C.y1, C.y2, C.y3]);
    ball(hx, hy, 2.6, [C.r0, C.r1, C.r2, C.r3]);

    // 笑顔の顔パーツ（赤玉の頭）
    const blink = t === 11 || t === 12;
    if (blink) {
      px(hx - 1, hy - 1, K);
    } else {
      px(hx - 1, hy - 1, K);
      px(hx - 1, hy - 2, C.W);
    }
    px(hx, hy, C.pk);
    px(hx - 2, hy + 1, K);
    px(hx - 1, hy + 1, K);
    // 左端の小さな鼻ビーズ
    px(hx - 2, hy, C.r3);

    // 小さな木製車輪（支柱でしっかり接続）
    px(hx, hy + 2, C.w1);
    px(x1, y1 + 1, C.w1);
    px(tx, ty + 1, C.w1);
    wheel(hx, hy + 3);
    wheel(x1, y1 + 2);
    wheel(tx, ty + 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return wooden_spring_caterpillar_8bit;
},
function(){
const herb_poultice_cloth_8bit = (() => {
  // 薬草を包んだ温湿布ボール　12fps・48コマ
  const S = 24, P = 48;
  const K = "#2d2224", Kg = "#4d755a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    c0: "#8a735c", c1: "#b89e82", c2: "#d9c2a3", c3: "#efe0c6", c4: "#fcf2de",
    h0: "#5c7d50", h1: "#86ad6d", h2: "#b5d694",
    t0: "#59371e", t1: "#8c5c32", t2: "#bd8a4f", t3: "#e3be81",
    l0: "#295c32", l1: "#468a46", l2: "#78ba63", l3: "#b3e38d",
    s1: "#c9edd3", s2: "#edfbf0", W: "#fffefd"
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
  function steam(bx, by, h, ph, side) {
    for (let k = 0; k < h; k++) {
      const u = k / h;
      const cyc = (u - ph + 10) % 1;
      if (Math.sin(cyc * Math.PI * 2) < -0.1) continue;
      const sway = Math.sin(u * 5.0 - ph * Math.PI * 2) * 0.65 + side * (u * 1.4 - u * u * 1.1);
      px(bx + sway, by - k, u > 0.45 ? C.W : C.s1, Kg);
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
    const ph = t / P;
    const sway = Math.sin(ph * Math.PI * 2);

    // 左右から昇る優しい淡い緑と白の湯気
    steam(4.2, 18, 12, ph, -1);
    steam(19.2, 18, 12, (ph + 0.5) % 1, 1);

    // 結び目の上で広がる生成りの綿布のひだ
    const crown = [
      "..3..4..",
      ".324231.",
      ".302031.",
      "..2021.."
    ];
    const cp = { "0": C.c0, "1": C.c1, "2": C.c2, "3": C.c3, "4": C.c4 };
    crown.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(8 + i, 4 + j, cp[row[i]], K);
      }
    });

    // 結び口に差し込んだ薬草の葉
    const lOff = sway > 0.35 ? 0 : 0;
    px(7, 7 + lOff, C.l2, K); px(6, 6 + lOff, C.l3, K); px(5, 7, C.l1, K);
    px(16, 7 - lOff, C.l2, K); px(17, 6 - lOff, C.l3, K); px(18, 7, C.l0, K);

    // 綿布のふっくらした丸い本体（下部に淡い薬草の染み）
    const cx = 11.5, cy = 14.5, rx = 5.8, ry = 5.0;
    for (let y = 9; y <= 19; y++) {
      for (let x = 5; x <= 18; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const taper = v < 0 ? 1 + v * 0.14 : 1 - v * 0.04;
        const d2 = (u / taper) * (u / taper) + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const weave = (x + y) % 2 === 0 ? 0.04 : -0.02;
        const light = -0.45 * u - 0.5 * v + 0.65 * z + weave;
        if (v > 0.52) {
          px(x, y, light > 0.45 ? C.h2 : light > 0.18 ? C.h1 : C.h0, K);
        } else {
          px(x, y, light > 0.62 ? C.c4 : light > 0.38 ? C.c3 : light > 0.14 ? C.c2 : light > -0.08 ? C.c1 : C.c0, K);
        }
      }
    }

    // 首元の麻紐と垂れた結び端
    for (let x = 8; x <= 15; x++) {
      const col = x < 10 ? C.t3 : x < 13 ? C.t2 : x < 15 ? C.t1 : C.t0;
      px(x, 8, col, K);
      px(x, 9, x < 12 ? C.t1 : C.t0, K);
    }
    px(15, 9, C.t3, K);
    px(16, 10, C.t2, K);
    px(17, 11, C.t1, K);

    // 下部からぽかぽか立ちのぼる小さな白緑の湯気粒
    const o1 = Math.floor(ph * 6) % 4;
    const o2 = (Math.floor(ph * 6) + 2) % 4;
    px(7, 20 - o1 * 0.5, C.s2, Kg);
    px(16, 20 - o2 * 0.5, C.W, Kg);
    if (o1 < 2) px(10, 20, C.s1, Kg);
    if (o2 < 2) px(13, 20, C.s2, Kg);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return herb_poultice_cloth_8bit;
},
function(){
const pocket_star_tracker_8bit = (() => {
  // 星を追尾する小型赤道儀ユニット　12fps・48コマ
  const S = 24, P = 48;
  const K = "#1d1626", Kd = "#3e4661";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    r0: "#631122", r1: "#9e1c30", r2: "#cf2d3d", r3: "#ef5858", r4: "#ff9c90",
    d0: "#1c1f2e", d1: "#30354a", d2: "#484f69", d3: "#6b7491",
    s0: "#6b768f", s1: "#9ca7bf", s2: "#cfd8e8", s3: "#f0f5fc",
    w0: "#9ea9bf", w1: "#c9d2e3", w2: "#e6ecf5", W: "#fffefd",
    led0: "#2c8a56", led1: "#66e393", gold: "#ffe07d", sky: "#89d4ff"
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
  function ell(cx, cy, rx, ry, fn, edge = K) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v) : fn, edge);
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

    // 追尾先の夜空を思わせる小さな星
    const tw = Math.sin(ph * 2) > 0;
    px(4, 4, tw ? C.W : C.gold, Kd);
    if (tw) { px(4, 3, C.gold, Kd); px(3, 4, C.gold, Kd); px(5, 4, C.gold, Kd); px(4, 5, C.gold, Kd); }
    px(10, 4, tw ? C.sky : C.W, Kd);
    px(18, 5, tw ? C.gold : C.W, Kd);

    // 銀色の取り付け台座（アリガタ足）
    for (let x = 5; x <= 16; x++) {
      px(x, 18, x < 11 ? C.s3 : C.s2);
      px(x, 19, x === 10 || x === 11 ? C.d0 : C.s0);
    }

    // 赤と黒のコンパクトな四角い本体（斜め立体）
    for (let y = 8; y <= 17; y++) {
      for (let x = 4; x <= 15; x++) {
        if (y === 8) { px(x, y, x < 12 ? C.r4 : C.r3); continue; }
        if (x === 4) { px(x, y, C.r3); continue; }
        if (x === 15 || y === 17) { px(x, y, C.r0); continue; }
        if (y === 9) { px(x, y, C.r2); continue; }
        if (x >= 6 && x <= 13 && y >= 10 && y <= 16) {
          px(x, y, x < 10 ? C.d2 : C.d1);
        } else {
          px(x, y, C.r2);
        }
      }
    }
    // 緑の電源ランプと極軸のぞき窓
    px(6, 15, Math.sin(ph * 4) > -0.2 ? C.led1 : C.led0);
    px(6, 11, C.sky);
    px(13, 15, C.r3);

    // 右側面の丸い目盛り輪（黒外枠＋銀目盛り）
    ell(18, 13, 2.5, 3.6, (u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.72) {
        const ang = Math.atan2(v, u);
        return Math.abs(Math.sin(ang * 6)) > 0.78 ? C.W : C.d2;
      }
      if (r > 0.42) return C.s0;
      return u + v < 0 ? C.s3 : C.d1;
    });
    px(17, 9, C.r4);

    // 正面の銀ベースリング
    ell(10, 13, 3.4, 3.1, (u, v) => (v < 0 ? C.s2 : C.s0));

    // 一定速度で滑らかに回り続ける白い回転軸フランジ
    ell(10, 12.2, 2.9, 2.7, (u, v) => (u + v < -0.1 ? C.W : C.w2));
    for (let r = 0.5; r <= 2.6; r += 0.7) {
      px(10 + Math.cos(ph) * r, 12.2 + Math.sin(ph) * r * 0.9, C.r2);
    }
    px(10 + Math.cos(ph) * 2.1, 12.2 + Math.sin(ph) * 1.9, C.gold);
    px(10 + Math.cos(ph + Math.PI) * 2.1, 12.2 + Math.sin(ph + Math.PI) * 1.9, C.d1);

    // 中央から手前上へ突き出る白い軸ヘッド
    const tx = 10 + Math.cos(ph) * 0.4;
    const ty = 11.2 + Math.sin(ph) * 0.3;
    px(tx, ty, C.W);
    px(tx + 1, ty, C.w2);
    px(tx, ty + 1, C.w1);
    px(tx, ty, C.d1);
    px(tx + Math.cos(ph), ty + Math.sin(ph) * 0.8, C.r2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return pocket_star_tracker_8bit;
},
function(){
const table_tennis_score_flip_8bit = (() => {
  // めくる卓球の赤青得点フリップ（文字なし）　12fps・48コマ
  const S = 24, P = 48;
  const K = "#1a1524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    k0: "#202130", k1: "#323447", k2: "#4a4e66", k3: "#6a708c",
    m0: "#6c768f", m1: "#a4b0c7", m2: "#dbe4f2",
    r0: "#7d1828", r1: "#b82838", r2: "#e3424b", r3: "#ff7570",
    b0: "#18326b", b1: "#2656ad", b2: "#3b80e6", b3: "#78b4ff",
    p0: "#aeb8cc", p1: "#dce3f0", p2: "#f5f8fc",
    W: "#fffefd", fx: "#ffe375"
  };

  let buf;
  function clear() { buf = new Array(S * S).fill(""); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function card(x0, x1, y0, y1, ramp) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y === y1) { px(x, y, C.p1); continue; }
        const edge = (x === x0 || x === x1 || y === y0 || y === y1 - 1);
        const inner = (x === x0 + 1 || x === x1 - 1 || y === y0 + 1 || y === y1 - 2);
        if (edge) px(x, y, ramp[0]);
        else if (inner) px(x, y, C.p2);
        else px(x, y, (y < y0 + 4 && x < x0 + 4) ? ramp[3] : ramp[2]);
      }
    }
    px(x0 + 1, y0, C.k0);
    px(x1 - 1, y0, C.k0);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    let ang = 0, jolt = 0, snap = false;
    if (t >= 10 && t < 30) {
      const u = (t - 10) / 20;
      const e = u < 0.35 ? (u / 0.35) * (u / 0.35) * 0.28 : 0.28 + Math.pow((u - 0.35) / 0.65, 1.8) * 0.72;
      ang = e * Math.PI;
    } else if (t >= 30 && t < 35) {
      ang = Math.PI;
      jolt = t === 30 ? 1 : t === 32 ? -1 : 0;
      snap = t <= 33;
    }
    const oy = jolt;

    // 黒い卓上三角スタンド本体
    for (let y = 9 + oy; y <= 18 + oy; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y === 9 + oy) px(x, y, C.k3);
        else if (x === 3) px(x, y, C.k2);
        else px(x, y, y < 14 + oy ? C.k1 : C.k0);
      }
    }
    // 右奥へ開いた三角脚の支柱
    for (let y = 10 + oy; y <= 18 + oy; y++) {
      const x = 19 + (y > 14 + oy ? 1 : 0);
      px(x, y, y < 15 + oy ? C.k2 : C.k0);
    }
    // 下部フラット台座バー
    for (let x = 3; x <= 20; x++) px(x, 19 + oy, x < 18 ? C.k1 : C.k0);

    // 左の赤い得点カード束（文字なし・白枠のみ）
    card(4, 10, 10 + oy, 18 + oy, [C.r0, C.r1, C.r2, C.r3]);
    // 右の青い得点カード束（文字なし・白枠のみ）
    card(12, 18, 10 + oy, 18 + oy, [C.b0, C.b1, C.b2, C.b3]);

    // 上部の銀色綴じリング
    for (const rx of [6, 8, 14, 16]) {
      px(rx, 8 + oy, C.m2);
      px(rx, 9 + oy, C.m1);
    }

    // ぱたんと前へめくれる青いカード
    if (t >= 10 && t < 35) {
      const hy = 9 + oy;
      const c = Math.cos(ang);
      const h = Math.round(6.2 * Math.abs(c));
      if (h >= 1) {
        if (c > 0) {
          // 後ろへ持ち上がる白い裏面
          for (let y = hy - h; y <= hy - 1; y++) {
            for (let x = 12; x <= 18; x++) {
              const bd = x === 12 || x === 18 || y === hy - h;
              px(x, y, bd ? C.p0 : C.p2);
            }
          }
        } else {
          // 手前へ勢いよく倒れる青い表面
          for (let y = hy + 1; y <= hy + 1 + h; y++) {
            for (let x = 12; x <= 18; x++) {
              const bd = x === 12 || x === 18 || y === hy + 1 + h;
              const inner = x === 13 || x === 17 || y === hy + 2;
              px(x, y, y === hy + 1 + h ? C.p2 : bd ? C.b0 : inner ? C.W : C.b2);
            }
          }
        }
      } else {
        for (let x = 12; x <= 18; x++) px(x, hy, C.W);
      }
    }

    // カードが収まる瞬間の小さな勢い線
    if (snap) {
      px(20, 16, C.fx); px(20, 18, C.W);
      px(11, 16, C.fx);
    }
    // 穏やかな上部ハイライト瞬き
    const g = Math.sin(t / P * Math.PI * 2);
    if (g > 0.45 && t < 10 || t >= 35) {
      px(14, 7 + oy, C.W);
    }
    // 収束フレームでも占有率を安定させるため静かに光る上部の小キラめき
    if (t < 10 || t >= 35) {
      px(8, 6 + oy, g > 0 ? C.W : C.m2);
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
return table_tennis_score_flip_8bit;
},
function(){
const bamboo_outrigger_canoe_8bit = (() => {
  // 横木浮きが付いたアウトリガー舟　12fps・48コマ
  const S = 24, P = 48;
  const K = "#241724", Ka = "#164680";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    w0: "#422015", w1: "#6e3820", w2: "#9e5a33", w3: "#c9814c", w4: "#e6a873",
    b0: "#6e5620", b1: "#a68a38", b2: "#d6bd5c", b3: "#f2e391",
    cord: "#382112",
    s0: "#7d1820", s1: "#b8292e", s2: "#e6493e", s3: "#ff7961", s4: "#ffb59e",
    a0: "#164680", a1: "#2471b5", a2: "#49a3de", a3: "#89d1f5", W: "#fffefd"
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
    const by = Math.round(Math.sin(ph) * 0.65);
    const swell = 1.0 + Math.sin(ph * 2) * 0.6;

    // 後方の青い波
    for (let x = 4; x <= 19; x++) {
      const wy = 17 + Math.round(Math.sin(x * 0.6 + ph * 2) * 0.45);
      px(x, wy, C.a2, Ka);
    }

    // 細い木マストと揺れる赤い小旗
    for (let y = 4 + by; y <= 15 + by; y++) px(11, y, C.w3);
    px(10, 4 + by, C.s2);
    px(9, 4 + by + (Math.sin(ph * 3) > 0 ? 0 : 1), C.s3);
    px(8, 4 + by + (Math.sin(ph * 3 + 1.2) > 0 ? 0 : 1), C.s3);

    // 潮風を受けてふっくら膨らむ赤い三角帆（前縁はまっすぐ、後縁が右へ膨らむ）
    for (let y = 5 + by; y <= 13 + by; y++) {
      const v = (y - (5 + by)) / 8;
      const xL = 11;
      const xR = 11.4 + v * 7.2 + Math.sin(v * Math.PI) * (0.9 + swell * 0.9);
      for (let x = xL; x <= Math.floor(xR); x++) {
        const u = (x - xL) / ((xR - xL) || 1);
        let col = C.s2;
        if (y === 8 + by || y === 11 + by) col = C.s0;
        else if (u > 0.25 && u < 0.72 && v > 0.3 && v < 0.85) col = C.s4;
        else if (u < 0.25) col = C.s3;
        else if (u > 0.82) col = C.s1;
        px(x, y, col);
      }
    }
    // 帆の左縁を支える木マスト
    for (let y = 4 + by; y <= 15 + by; y++) px(10, y, C.w3);
    // 帆の下辺ブーム
    for (let x = 10; x <= 19; x++) px(x, 14 + by, C.b2);

    // 木彫りの細長い船体と反り上がった船首
    for (let x = 4; x <= 19; x++) {
      const top = x <= 5 ? 15 : 15;
      px(x, top + by, x < 12 ? C.w4 : C.w3);
      if (x >= 5 && x <= 18) px(x, 16 + by, (x === 9 || x === 14) ? C.w3 : C.w1);
      if (x >= 6 && x <= 17) px(x, 17 + by, x % 4 === 0 ? C.b3 : C.w0);
    }
    // 右端の反り上がった船首飾り
    px(20, 14 + by, C.w3);
    px(20, 13 + by, C.s2);
    px(19, 15 + by, C.b3);

    // 横へ張り出した二本の竹腕（アウトリガー）
    px(8, 16 + by, C.cord); px(7, 17 + by, C.b3); px(6, 18 + by, C.cord);
    px(14, 16 + by, C.cord); px(13, 17 + by, C.b3); px(12, 18 + by, C.cord);

    // 手前の竹の横木浮き
    for (let x = 4; x <= 14; x++) {
      px(x, 18 + by, x % 4 === 0 ? C.b0 : C.b3);
    }

    // 手前の青い波とうねり＋船首の水しぶき
    for (let x = 3; x <= 20; x++) {
      const wTop = 19 + (Math.sin(x * 0.75 + ph * 2) > 0.25 ? 0 : 1);
      px(x, wTop, (Math.sin(x * 0.9 + ph * 2) > 0.35) ? C.W : C.a3);
      px(x, 20, C.a1);
    }
    const sp = (t % 12) / 12;
    px(18 + sp * 2, 17 - Math.sin(sp * Math.PI) * 1.4, C.W, Ka);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return bamboo_outrigger_canoe_8bit;
},
function(){
const hex_honeycomb_aluminum_8bit = (() => {
  // 軽量な銀色のアルミハニカム材　12fps・48コマ
  const S = 24, P = 48;
  const K = "#1f2536";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    d0: "#2b3347", d1: "#3e4961", d2: "#586682",
    m0: "#6d7b99", m1: "#8998b5", m2: "#a8b7d1",
    s0: "#c2cfe3", s1: "#dce6f5", s2: "#f0f6ff",
    g0: "#b8e0ff", W: "#fffefd"
  };

  let buf;
  function clear() { buf = new Array(S * S).fill(""); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 7つの六角セルが噛み合う3Dハニカムパネル（横17px × 縦17px）
  const PANEL = [
    "......RRRRR......",
    ".....RdddddR.....",
    ".RRRRRdddddRRRRR.",
    "RddddRiiiiiRddddR",
    "RiiiiRRRRRRRiiiiR",
    "RiiiiRdddddRiiiiR",
    ".RRRRRdddddRRRRR.",
    "RddddRiiiiiRddddR",
    "RiiiiRRRRRRRiiiiR",
    "RiiiiRdddddRiiiiR",
    ".RRRRRdddddRRRRR.",
    ".MMMMRiiiiiRMMMM.",
    ".MMMMRRRRRRRMMMM.",
    ".mmmmMMMMMMMmmmm.",
    ".mmmmMMMMMMMmmmm.",
    "..mmmMMMMMMMmmm..",
    ".....mmmmmmm....."
  ];

  function scene(t) {
    const sweepPos = 4 + (t / P) * 42;
    const sw = (x, y, base) => {
      const d = Math.abs((x * 0.9 + y * 1.1) - sweepPos);
      if (d < 1.1) return C.W;
      if (d < 2.2) return C.s2;
      if (d < 3.4) return C.g0;
      return base;
    };

    const ox = 3, oy = 3;
    for (let j = 0; j < PANEL.length; j++) {
      const row = PANEL[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        let base = C.s1;
        if (ch === "R") {
          base = (j <= 2 || i <= 5) ? C.s2 : (j >= 10 ? C.s0 : C.s1);
        } else if (ch === "d") {
          base = (i === 1 || i === 6 || i === 11) ? C.d1 : C.d0;
        } else if (ch === "i") {
          base = (i === 1 || i === 6 || i === 11) ? C.m0 : C.d2;
        } else if (ch === "M") {
          base = i < 9 ? C.m2 : C.m1;
        } else if (ch === "m") {
          base = i < 5 ? C.m0 : C.d1;
        }
        px(x, y, sw(x, y, base));
      }
    }

    // 斜めの金属光沢に合わせて角でキラリと光るハイライト
    const spots = [
      [8, 5, 10],
      [13, 5, 16],
      [16, 8, 22],
      [8, 12, 28],
      [13, 14, 34]
    ];
    for (const [sx, sy, peak] of spots) {
      const dist = Math.min(Math.abs(t - peak), P - Math.abs(t - peak));
      if (dist <= 3) {
        px(sx, sy, C.W);
        if (dist <= 1) {
          px(sx - 1, sy, C.g0); px(sx + 1, sy, C.g0);
          px(sx, sy - 1, C.W); px(sx, sy + 1, C.g0);
        }
      }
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
return hex_honeycomb_aluminum_8bit;
},
function(){
const electric_bottle_sterilizer_8bit = (() => {
  // 哺乳瓶を蒸すドーム型除菌家電　12fps・48コマ
  const S = 24, P = 48;
  const K = "#20293d", Kb = "#3878a8";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    w0: "#9aa8bf", w1: "#c4d0e3", w2: "#e3ebf7", w3: "#f7faff", W: "#fffefd",
    b0: "#3878a8", b1: "#5fa5d6", b2: "#94cdf0", b3: "#c9ecfc",
    g0: "#7ca8c9", g1: "#b4daf2", g2: "#dcf4ff",
    bt0: "#94acc4", bt1: "#cfe0f0", bt2: "#eff6fc",
    np0: "#c48f60", np1: "#e6b685", np2: "#f7dbb7",
    cb: "#55a0d4", cbH: "#99d4f7", cp: "#e68599", cpH: "#ffc2cf",
    led0: "#288a68", led1: "#63e6b4", st1: "#e8f4fc"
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
  function bottle(x0, col, hi) {
    // 乳首・色リング・ガラス瓶
    px(x0 + 1, 7, C.np2); px(x0 + 2, 7, C.np1);
    px(x0, 8, hi); px(x0 + 1, 8, hi); px(x0 + 2, 8, col); px(x0 + 3, 8, col);
    for (let y = 9; y <= 13; y++) {
      px(x0, y, C.W);
      px(x0 + 1, y, y === 11 ? C.b1 : C.bt2);
      px(x0 + 2, y, y === 11 ? C.b1 : C.bt1);
      px(x0 + 3, y, C.bt0);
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
    const cx = 11.5, cy = 13.5, rx = 6.8, ry = 8.4;

    // 底のゴム脚
    px(6, 20, C.b0); px(7, 20, C.b0);
    px(16, 20, C.b0); px(17, 20, C.b0);

    // 透明ドーム内の淡い水色蒸気空間
    for (let y = 5; y <= 13; y++) {
      const v = (y - cy) / ry;
      if (v < -1 || v > 1) continue;
      const hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const edge = Math.abs(x - cx) > hw - 1.0 || y === 5;
        px(x, y, edge ? C.g1 : C.g2);
      }
    }

    // 哺乳瓶2本（左：青リング／右：ピンクリング）
    bottle(7, C.cb, C.cbH);
    bottle(13, C.cp, C.cpH);

    // ドーム底から立ち上る真っ白な高温蒸気
    const puffs = [
      [6, 0.05], [11.5, 0.25], [17, 0.48], [8, 0.68], [15, 0.85]
    ];
    for (const [bx, off] of puffs) {
      const u = ((t / P) + off) % 1;
      if (u > 0.85) continue;
      const sx = bx + Math.sin(u * Math.PI * 2 + off * 7) * 0.9;
      const sy = 13 - u * 6.5;
      const v = (sy - cy) / ry;
      const hw = rx * Math.sqrt(Math.max(0, 1 - v * v)) - 1.0;
      if (Math.abs(sx - cx) <= hw && sy >= 6 && sy <= 13) {
        px(sx, sy, u < 0.5 ? C.W : C.st1);
        if (u < 0.4 && Math.abs(sx + 1 - cx) <= hw) px(sx + 1, sy, C.W);
      }
    }

    // ドーム左側のガラス反射ハイライト
    const sh = Math.sin(ph) > 0.2 ? 0.4 : 0;
    for (let y = 7; y <= 12; y++) {
      const v = (y - cy) / ry;
      const hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
      px(cx - hw + 1.1 + sh, y, C.W);
    }

    // 上部の水色の丸いつまみ
    px(10, 4, C.b2); px(11, 4, C.b3); px(12, 4, C.b2); px(13, 4, C.b0);
    px(11, 3, C.b3); px(12, 3, C.b2);

    // 水色の襟ベルト（ドーム受け縁）
    for (let x = 4; x <= 19; x++) px(x, 14, x < 12 ? C.b3 : C.b1);

    // 白と水色の丸みを帯びた除菌機ベース
    for (let y = 15; y <= 19; y++) {
      const inset = y === 19 ? 1 : 0;
      for (let x = 4 + inset; x <= 19 - inset; x++) {
        if (y >= 16 && y <= 18 && x >= 8 && x <= 15) {
          px(x, y, y === 16 ? C.b3 : y === 18 ? C.b0 : C.b2);
        } else if (y === 15) {
          px(x, y, C.W);
        } else if (x <= 6) {
          px(x, y, C.W);
        } else if (x <= 10) {
          px(x, y, C.w3);
        } else if (x >= 17 || y === 19) {
          px(x, y, C.w0);
        } else {
          px(x, y, C.w2);
        }
      }
    }
    // 中央の白い電源ボタンと緑のLED
    px(11, 17, C.W); px(12, 17, C.w1);
    px(9, 17, Math.sin(ph * 2) > -0.2 ? C.led1 : C.led0);
    px(14, 17, C.b0);

    // 外側の清潔なきらめき
    const s1 = Math.sin(ph * 2) > 0.15;
    const s2 = Math.sin(ph * 2 + 2.5) > 0.15;
    px(3, 7, s1 ? C.W : C.b2, Kb);
    if (s1) { px(3, 6, C.b2, Kb); px(3, 8, C.b2, Kb); }
    px(20, 8, s2 ? C.W : C.b3, Kb);
    if (s2) { px(20, 7, C.b3, Kb); px(20, 9, C.b3, Kb); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    clear();
    scene(t);
    flush();
    return canvas;
  };
})();
return electric_bottle_sterilizer_8bit;
},
function(){
const plaza_drinking_spout_arc_8bit = (() => {
  // 放物線の水が跳ねる広場の水盤　12fps・48コマ
  const S = 24, P = 48;
  const K = "#232233", Ka = "#164b8a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const C = {
    s0: "#5c5d6e", s1: "#878594", s2: "#b5b0b8", s3: "#d9d3ce", s4: "#f2ece4",
    ms0: "#4b6e49", ms1: "#729963",
    br0: "#422e1d", br1: "#705130", br2: "#a67c46", br3: "#dbb26e",
    a0: "#164b8a", a1: "#2475c2", a2: "#4daae8", a3: "#93daf7", a4: "#d6f5ff", W: "#fffefd"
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

    // 石の台座と縦溝のある柱
    for (let x = 7; x <= 16; x++) px(x, 20, x < 11 ? C.s2 : x > 14 ? C.s0 : C.s1);
    for (let x = 8; x <= 15; x++) px(x, 19, x < 12 ? C.s4 : C.s1);
    for (let y = 16; y <= 18; y++) {
      for (let x = 9; x <= 14; x++) {
        px(x, y, x < 11 ? C.s3 : x % 2 === 0 ? C.s1 : C.s2);
      }
    }
    px(8, 19, C.ms1); px(15, 19, C.ms0);

    // 丸い石の受け鉢
    for (let y = 12; y <= 16; y++) {
      const v = (y - 12) / 4;
      const hw = 8.4 * Math.sqrt(Math.max(0.15, 1 - v * v * 0.72));
      for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) {
        const u = (x - 11.5) / hw;
        px(x, y, u < -0.3 ? C.s3 : u < 0.35 ? C.s2 : C.s0);
      }
    }
    px(5, 14, C.ms1);
    // 受け鉢の厚い縁と水盤の水面（波紋つき）
    for (let y = 10; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 11.5) / 8.5, v = (y - 11.5) / 2.2;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d < 0.62) {
          const rd = Math.hypot(x - 13, (y - 11.5) * 2.2);
          const rip = Math.sin(rd * 1.4 - ph * 4);
          px(x, y, rd < 1.3 ? C.W : rip > 0.45 ? C.a4 : rip > 0 ? C.a3 : C.a1);
        } else {
          px(x, y, v < 0 && u < 0.3 ? C.s4 : u > 0.5 ? C.s1 : C.s2);
        }
      }
    }

    // 左縁の石柱台と古銅の水口ノズル
    for (let y = 8; y <= 11; y++) {
      px(3, y, y === 8 ? C.s4 : C.s3);
      px(4, y, y === 8 ? C.s4 : C.s2);
      px(5, y, C.s1);
    }
    px(4, 7, C.s4);
    px(5, 8, C.br3); px(6, 7, C.br3); px(6, 8, C.br1); px(7, 7, C.br2);

    // 美しい放物線を描く一筋の水柱
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 7 + u * 6.5;
      const y = 7 + 4.5 * u - Math.sin(u * Math.PI) * 5.2;
      const pulse = Math.sin(u * 14 - ph * 5);
      px(x, y, pulse > 0.45 ? C.W : C.a4, Ka);
      if (u > 0.12 && u < 0.9) px(x, y + 1, pulse > 0 ? C.a3 : C.a2, Ka);
    }

    // 水盤中央で弾ける白い水しぶきと飛沫
    const fw = Math.sin(ph * 6) > 0 ? 1.5 : 1.0;
    px(13, 11, C.W, Ka);
    px(14, 11, C.a4, Ka);
    if (fw > 1.2) px(12, 11, C.a4, Ka);
    for (let k = 0; k < 4; k++) {
      const cyc = ((t / P) * 4 + k / 4) % 1;
      if (cyc > 0.85) continue;
      const ang = -Math.PI * 0.82 + (k / 3) * Math.PI * 0.64;
      const sx = 13.5 + Math.cos(ang) * cyc * 3.0;
      const sy = 10.5 + Math.sin(ang) * cyc * 2.5 + cyc * cyc * 2.8;
      px(sx, sy, cyc < 0.5 ? C.W : C.a4, Ka);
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
return plaza_drinking_spout_arc_8bit;
}
]);

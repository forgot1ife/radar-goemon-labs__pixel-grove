window.pixelBatch("8921-8bit",[
function(){
const fx_fire_ring_8bit = (() => {
  // 炎の輪　12fps・24コマ
  const S = 24, N = 24;
  const K = "#461010";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function spark(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const w1 = Math.sin(ang * 5 - ph);
        const w2 = Math.cos(ang * 3 + ph * 2);
        const outerR = 7.4 + w1 * 1.15 + w2 * 0.45;
        const innerR = 4.1 + Math.sin(ang * 4 - ph) * 0.45;
        if (dist >= innerR && dist <= outerR) {
          const mid = (dist - innerR) / (outerR - innerR);
          const swirl = Math.sin(ang * 6 - ph * 1 + mid * 2.2);
          let c = "#e63b1c";
          if (mid < 0.22 || (mid < 0.45 && swirl > 0.3)) c = "#fff8c8";
          else if (mid < 0.48 || (mid < 0.68 && swirl > 0.15)) c = "#ffd028";
          else if (mid < 0.78 || swirl > 0.25) c = "#ff7a18";
          else if (dist > outerR - 0.85 && swirl < -0.15) c = "#b82018";
          set(x, y, c);
        }
      }
    }

    // 回転する炎の舌（外向きにくるりと渦巻く先端）
    for (let i = 0; i < 6; i++) {
      const baseA = ph + (i * Math.PI * 2) / 6;
      const tipA = baseA + 0.36;
      const tx = cx + Math.cos(tipA) * 9.0;
      const ty = cy + Math.sin(tipA) * 9.0;
      const mx = cx + Math.cos(baseA + 0.18) * 7.8;
      const my = cy + Math.sin(baseA + 0.18) * 7.8;
      set(mx, my, i % 2 === 0 ? "#ff7a18" : "#ffd028");
      set(tx, ty, i % 2 === 0 ? "#e63b1c" : "#ff7a18");
    }

    // 飛び散る火の粉
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % N) / N;
      const a = -0.8 + i * 2.1 + p * 0.9;
      const r = 7.8 + p * 2.0;
      const ex = cx + Math.cos(a) * r;
      const ey = cy + Math.sin(a) * r;
      if (p < 0.85) {
        spark(ex, ey, p < 0.4 ? "#fff8c8" : "#ffd028");
        set(ex, ey, p < 0.4 ? "#ff7a18" : "#e63b1c");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_fire_ring_8bit;
},
function(){
const fx_ice_shards_8bit = (() => {
  // 氷の結晶片　12fps・24コマ
  const S = 24, N = 24;
  const K = "#17325e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const core = [
    "...L...",
    "..LWL..",
    ".LWwWC.",
    "LWWWWCC",
    ".CWWBB.",
    "..CBB..",
    "...B..."
  ];
  const coreAlt = [
    "...W...",
    "..CWL..",
    ".LWWWC.",
    "WWWWWCC",
    ".CWBBB.",
    "..LBC..",
    "...B..."
  ];
  const pal = { W: "#ffffff", w: "#d6f6ff", L: "#8ce0ff", C: "#46a6f0", B: "#2868b8" };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function shard(cx, cy, ang, phase) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const tip = phase > 0.5 ? "#ffffff" : "#9be8ff";
    const mid = phase > 0.25 ? "#8ce0ff" : "#46a6f0";
    px(cx - dx * 0.9, cy - dy * 0.9, "#2868b8");
    px(cx, cy, mid);
    px(cx + dx * 1.1, cy + dy * 1.1, tip);
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const pulse = (Math.sin(ph) + 1) * 0.5;

    // 周囲に放射状に舞う6枚の鋭い氷片
    for (let i = 0; i < 6; i++) {
      const a = ph * 0.5 + (i * Math.PI) / 3 - Math.PI / 2;
      const wave = (Math.sin(ph + i * 1.05) + 1) * 0.5;
      const r = 6.2 + wave * 1.1;
      shard(11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r, a, wave);
    }

    // 中央の六角氷結晶
    stamp(8, 8, Math.floor(f / 6) % 2 === 1 ? coreAlt : core);

    // 芯と周囲のきらめき
    if (pulse > 0.6) {
      px(11, 11, "#ffffff");
      px(10, 10, "#ffffff");
    }
    const sa = -ph + 0.5;
    px(11.5 + Math.cos(sa) * 5.2, 11.5 + Math.sin(sa) * 5.2, "#ffffff");
    px(11.5 + Math.cos(sa + Math.PI) * 5.2, 11.5 + Math.sin(sa + Math.PI) * 5.2, "#9be8ff");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_ice_shards_8bit;
},
function(){
const fx_thunder_bolt_8bit = (() => {
  // 落雷の一撃　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1b1e34";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const cloud = [
    "...HHHHH...",
    ".HHMMMMMD..",
    "HMMDDDDDDD.",
    "DMMMMMDDDDD",
    ".DDDDDDDDD."
  ];
  const pal = {
    H: "#8a98be", M: "#56648c", D: "#323c5c"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      px(x, y, c);
      if (w >= 2) px(x + 1, y, c);
      if (w >= 3) px(x - 1, y, c);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const alt = f % 4 < 2;
    const flash = f % 6 === 0 || f % 6 === 1 || f % 6 === 3;
    const cx = Math.round(Math.sin(ph) * 0.45);

    // 雷雲
    stamp(6 + cx, 3, cloud);

    // 激しく瞬くジグザグ稲妻
    const pts = alt
      ? [[12, 7], [9, 11], [13, 12], [10, 16], [12, 19]]
      : [[11, 7], [14, 10], [10, 12], [13, 16], [12, 19]];

    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      seg(x0, y0, x1, y1, flash ? "#ffe030" : "#ffaa22", 3);
      seg(x0, y0, x1, y1, "#fffff2", 1);
    }

    // 横へ走る水色の放電アーク
    if (f % 3 !== 2) {
      if (alt) {
        seg(10, 11, 6, 13, "#46c8ff", 1);
        seg(13, 12, 17, 14, "#46c8ff", 1);
        px(5, 14, "#9cf0ff");
      } else {
        seg(14, 10, 18, 12, "#46c8ff", 1);
        seg(10, 12, 6, 15, "#46c8ff", 1);
        px(18, 11, "#9cf0ff");
      }
    }

    // 着弾点の閃光と跳ねる火花
    const sp = (f % 8) / 8;
    const ox = Math.round(2 + sp * 3.5);
    const oy = Math.round(sp * 2.2);
    px(11, 19, "#ffe030"); px(12, 19, "#fffff2"); px(13, 19, "#ffe030");
    px(10, 20, "#ff8c1a"); px(11, 20, "#ffe030"); px(12, 20, "#fffff2"); px(13, 20, "#ffe030"); px(14, 20, "#ff8c1a");
    px(9, 20, "#ff8c1a"); px(15, 20, "#ff8c1a");
    px(11 - ox, 19 - oy, flash ? "#fffff2" : "#ff8c1a");
    px(13 + ox, 19 - oy, flash ? "#ffe030" : "#ff8c1a");
    if (f % 2 === 0) {
      px(10 - Math.round(sp * 2), 18 - Math.round(sp * 1.5), "#ffe030");
      px(14 + Math.round(sp * 2), 18 - Math.round(sp * 1.5), "#ffe030");
    }
    px(12, 20, "#fffff2");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_thunder_bolt_8bit;
},
function(){
const fx_wind_spiral_8bit = (() => {
  // 風の渦　12fps・24コマ
  const S = 24, N = 24;
  const K = "#143d34";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function leaf(x, y, flip) {
    px(x, y, "#80e63e");
    px(x + (flip ? -1 : 1), y, "#3ea62a");
    px(x, y + 1, "#3ea62a");
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.5;

    // 細く絞った下端から上へ広がる5段の滑らかな螺旋風帯
    for (let band = 0; band < 5; band++) {
      const yBase = 18.8 - band * 3.1;
      const wBase = 1.9 + band * 1.15;
      const shift = Math.sin(ph + band * 0.9) * 0.7;
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const a = u * Math.PI * 1.9 + ph + band * 1.15;
        const x = cx + shift + Math.cos(a) * wBase;
        const y = yBase + Math.sin(a) * 1.0 - (u - 0.5) * 0.6;
        if (Math.sin(a) >= -0.1) {
          const c = u > 0.65 && Math.sin(a) > 0.5 ? "#f0fff8" : Math.sin(a) > 0.25 ? "#76f2be" : "#2eb880";
          px(x, y, c);
          if (band >= 1) px(x, y + 1, "#1e8860");
        } else {
          px(x, y, "#1d7456");
        }
      }
    }

    // 上端をなびく白い風の尾
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = 6 + u * 11 + Math.sin(ph) * 0.65;
      const y = 4.3 + Math.sin(u * Math.PI * 2 - ph) * 0.9;
      px(x, y, u > 0.2 && u < 0.8 ? "#f2fffa" : "#7cf2c0");
    }

    // 下端のつむじ先
    px(11 + Math.round(Math.sin(ph) * 0.5), 20, "#2eb880");
    px(12 + Math.round(Math.sin(ph) * 0.5), 19, "#76f2be");

    // 舞い上がる2枚の小さな緑の葉
    const l1 = ((f / N) + 0.12) % 1;
    const lx1 = cx + Math.cos(l1 * Math.PI * 2) * (3.2 + l1 * 3.8);
    const ly1 = 18.5 - l1 * 12;
    leaf(lx1, ly1, Math.cos(l1 * Math.PI * 2) < 0);

    const l2 = ((f / N) + 0.62) % 1;
    const lx2 = cx + Math.cos(l2 * Math.PI * 2 + 1.1) * (3.2 + l2 * 3.8);
    const ly2 = 17.5 - l2 * 11;
    leaf(lx2, ly2, Math.cos(l2 * Math.PI * 2 + 1.1) < 0);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_wind_spiral_8bit;
},
function(){
const fx_dust_puff_8bit = (() => {
  // 煙ぼこり　12fps・24コマ
  const S = 24, N = 24;
  const K = "#3c435a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function puff(cx, cy, r) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          const light = -dx * 0.55 - dy * 0.7;
          let c = "#dfe5f2";
          if (light > r * 0.25) c = "#ffffff";
          else if (light < -r * 0.45) c = "#8c96b0";
          else if (light < -r * 0.1) c = "#bcc5da";
          px(x, y, c);
        }
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.5, cy = 12;

    // 奥の下影モクモク
    const b1 = Math.sin(ph) * 0.85;
    const b2 = Math.sin(ph + 1.5) * 0.85;
    const b3 = Math.sin(ph + 3.1) * 0.85;
    const b4 = Math.sin(ph + 4.6) * 0.85;

    puff(cx - 4.4 + b1 * 0.8, cy + 2.0 + b2 * 0.4, 3.6 + b1 * 0.35);
    puff(cx + 4.5 + b3 * 0.8, cy + 1.8 + b4 * 0.4, 3.5 + b3 * 0.35);
    puff(cx + b4 * 0.5, cy + 2.8 + b1 * 0.4, 3.8);
    // 手前と上側の白いモクモク玉
    puff(cx - 2.6 + b2 * 0.5, cy - 2.3 + b3 * 0.6, 3.7 + b2 * 0.35);
    puff(cx + 2.8 + b4 * 0.5, cy - 2.0 + b1 * 0.6, 3.4 + b4 * 0.35);
    puff(cx + b1 * 0.3, cy - 0.5 + b2 * 0.4, 4.1);

    // くるりと回る内側の渦ライン
    const sa = Math.floor(f / 4) % 6;
    const sx = cx + Math.round(Math.cos((sa * Math.PI) / 3) * 1.4);
    const sy = cy + Math.round(Math.sin((sa * Math.PI) / 3) * 1.0);
    px(sx, sy, "#8c96b0");
    px(sx + 1, sy, "#bcc5da");
    px(sx - 1, sy + 1, "#8c96b0");

    // ぽふっと外へ浮かぶ小玉
    const t1 = ((f / N) + 0.1) % 1;
    puff(17.5 + t1 * 1.6, 7.5 - t1 * 1.2, t1 < 0.75 ? 1.55 : 1.0);
    const t2 = ((f / N) + 0.6) % 1;
    puff(5.5 - t2 * 1.3, 8.2 - t2 * 1.2, t2 < 0.75 ? 1.35 : 0.9);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_dust_puff_8bit;
},
function(){
const fx_hit_star_8bit = (() => {
  // 打撃ヒット光　12fps・24コマ
  const S = 24, N = 24;
  const K = "#4a1612";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function ray(cx, cy, ang, len, baseCol, tipCol) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const nx = -dy, ny = dx;
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const d = u * len;
      const x = cx + dx * d, y = cy + dy * d;
      if (u < 0.35) {
        px(x, y, "#fffff4");
        px(x + nx * 0.85, y + ny * 0.85, "#ffd828");
        px(x - nx * 0.85, y - ny * 0.85, "#ffd828");
      } else if (u < 0.68) {
        px(x, y, baseCol);
        px(x + nx * 0.55, y + ny * 0.55, "#ff6d14");
      } else {
        px(x, y, tipCol);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;
    const cx = 11.5, cy = 11.5;

    // 8方向のトゲ状スパーク（主軸・副軸で交互に伸縮）
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + Math.sin(ph) * 0.14;
      const isMain = i % 2 === 0;
      const len = isMain ? 6.8 + pulse * 2.1 : 5.4 + (1 - pulse) * 2.3;
      ray(cx, cy, ang, len, isMain ? "#ffd828" : "#ff6d14", isMain ? "#ff6d14" : "#c92418");
    }

    // 中央の白い星型閃光
    const cr = 2.4 + pulse * 0.9;
    for (let y = Math.floor(cy - cr); y <= Math.ceil(cy + cr); y++) {
      for (let x = Math.floor(cx - cr); x <= Math.ceil(cx + cr); x++) {
        const man = Math.abs(x - cx) + Math.abs(y - cy);
        if (man <= cr + 0.35) px(x, y, man < cr * 0.65 ? "#fffff4" : "#ffe868");
      }
    }

    // 外へ飛び散る小さな火花
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 6) % N) / N;
      const a = 0.4 + i * 1.57 + (f % 24) * 0.04;
      const r = 6.2 + p * 3.0;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      px(sx, sy, p < 0.5 ? "#ffe868" : "#ff6d14");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_hit_star_8bit;
},
function(){
const bld_cottage_straw_8bit = (() => {
  // わらぶき小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#ffe47a", Y: "#f4bf36", y: "#d89020", B: "#a35b16",
    W: "#fff1d6", w: "#dfc096", T: "#7d4a26", D: "#965428",
    d: "#663416", C: "#8d96aa", c: "#5b6478", G: "#5cc448",
    g: "#2f8a36", b: "#4ea8ea", s: "#a8e6ff", E: "#ffe070"
  };

  const house = [
    "..Cc...LLLL.....",
    "..cc.LLYYYYLL...",
    "...LLYYYYYYyyL..",
    "..LYYYYYYYyyYyy.",
    ".LYYYYyYYYYyYYyB",
    "LYyYYyYEEYyYYyyB",
    "YYYYyYYyyYYYYyyB",
    "BByyBBBBBBBBByBB",
    ".TWwWWWTWWWWTWT.",
    ".TWwbbWTWDDdTWT.",
    ".TWbssWTWDDdTWT.",
    ".TWwbbWTWDDdTWT.",
    "gGWWwWWTWDYdTWGg",
    "ggTTTTTTDDDDTTgg"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 2 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function smoke(sx, sy, f, seed) {
    const p = ((f + seed * 16) % N) / N;
    const x = sx + Math.sin(p * Math.PI * 2 + seed) * 1.0 + p * 2.0;
    const y = sy - p * 3.2;
    px(x, y, p < 0.55 ? "#f4f7fc" : "#d6dfee");
    if (p < 0.65) px(x + 1, y, "#dce4f2");
  }

  function scene(f) {
    // 左上の石煙突からぽこぽこ昇る白煙（上端に十分な余白）
    smoke(6, 6, f, 0);
    smoke(6, 6, f, 1);
    smoke(6, 6, f, 2);

    stamp(4, 7, house);

    // 丸窓の小さな光きらめき
    if (f % 24 < 6) px(8, 17, "#ffffff");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_cottage_straw_8bit;
},
function(){
const bld_brick_house_8bit = (() => {
  // レンガの家　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    H: "#5a90e0", B: "#3162b4", b: "#1e3e7a",
    R: "#cf573a", r: "#963624", O: "#e2734d",
    Y: "#ffd858", y: "#fff5b4", D: "#804928", d: "#562d16",
    G: "#4ea844", P: "#ee4868", C: "#98a0b4", c: "#606a7e"
  };

  const house = [
    "....HHH....Cc...",
    "...HBBBb..HBc...",
    "..HBBBBBbHBBBb..",
    ".HBBBBBBHBBBBb..",
    "HBBBBBbBRBBBBBb.",
    "BBBBBbBBRrBBBBb.",
    ".rRROrROYrRrRRO.",
    ".ORrRrOOrORrRrO.",
    ".rRrRrRROrRrRrO.",
    ".ROYYRrDDDrYYrR.",
    ".rOyyRrDdDrYyrO.",
    ".rGPPGrDDdrPGGr.",
    ".ORrRrRDYdrrRrO.",
    ".rRRRRRDDDrrrrR."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 2 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function smoke(sx, sy, f, seed) {
    const p = ((f + seed * 16) % N) / N;
    const x = sx + Math.sin(p * Math.PI * 2 + seed) * 0.9 + p * 1.8;
    const y = sy - p * 3.2;
    px(x, y, p < 0.5 ? "#f5f8fc" : "#d4deee");
    if (p < 0.65) px(x + 1, y, "#dce4f4");
  }

  function scene(f) {
    smoke(15, 6, f, 0);
    smoke(15, 6, f, 1);
    smoke(15, 6, f, 2);

    stamp(4, 7, house);

    // 窓の温かな灯りのゆらめき
    const glow = Math.sin((f / N) * Math.PI * 4) > 0;
    px(7, 17, glow ? "#fff5b4" : "#ffd858");
    px(15, 17, glow ? "#ffd858" : "#fff5b4");
    px(12, 13, glow ? "#fff5b4" : "#ffd858");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_brick_house_8bit;
},
function(){
const bld_bakery_shop_8bit = (() => {
  // 街のパン屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    H: "#b86b44", B: "#8f4a2c", b: "#5d2d1b",
    R: "#dc3034", r: "#a81e24", W: "#fff8f0", C: "#fcead2", c: "#e2c8a8",
    G: "#9ad8fa", g: "#4890c2", O: "#eba234", o: "#b06218",
    D: "#7c4624", d: "#502a14", S: "#98a0b4", s: "#646c80",
    Y: "#ffe070"
  };

  const shop = [
    "...Ss...........",
    "...ss.HHHHHHHH..",
    "...HBBBBBBBBBB..",
    "..HBBBBbBBBBBBb.",
    "..RWRWRWRWRWRWR.",
    "..RWRWRWRWRWRWR.",
    "..rWrWrWrWrWrWr.",
    "..CCCCCCCCCcCCC.",
    "..CGGgggggCCDDd.",
    "..CGgOYOOgCCDDd.",
    "..CgOOYoOgCCDYd.",
    "..CgggggggCCDDd.",
    "..cccccccccDDDD.",
    "..ccccccccccccc."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 2 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function smoke(sx, sy, f, seed) {
    const p = ((f + seed * 16) % N) / N;
    const x = sx + Math.sin(p * Math.PI * 2 + seed) * 0.9 + p * 1.8;
    const y = sy - p * 3.3;
    px(x, y, p < 0.5 ? "#fffaf5" : "#dce2ec");
    if (p < 0.65) px(x + 1, y, "#e6ebf4");
  }

  function scene(f) {
    // 甘い湯気
    smoke(7, 6, f, 0);
    smoke(7, 6, f, 1);
    smoke(7, 6, f, 2);

    stamp(4, 7, shop);

    // 看板を支える金具と揺れるクロワッサン看板
    px(5, 13, "#4e4454");
    px(4, 13, "#4e4454");
    const sw = Math.round(Math.sin((f / N) * Math.PI * 4) * 0.7);
    px(4 + sw, 14, "#b06218");
    px(3 + sw, 15, "#eba234");
    px(4 + sw, 15, "#ffd05a");
    px(5 + sw, 15, "#b06218");
    px(4 + sw, 16, "#b06218");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_bakery_shop_8bit;
},
function(){
const bld_stone_arch_bridge_8bit = (() => {
  // 石のアーチ橋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#c8d0e0", M: "#98a2b8", D: "#6a738a", d: "#474e62",
    G: "#5cc448", g: "#2f8636",
    B: "#1e68b8", C: "#2e92ea", A: "#6ad2ff", W: "#f0fcff"
  };

  const bridge = [
    ".......LLLL.......",
    "...LLLLMMMMLLLL...",
    "LLMMMDMMMMMMDMMMLL",
    "MMMDdDMMMMMMDdDMMM",
    "MMMdMDLLMMLLDMdMMM",
    "MMMDMLLd..dLLMDDMM",
    "GDdMLd......dLMDdG",
    "gDMd..........dMDg",
    "dMd............dMd",
    "BBCCCCCCCCCCCCCCBB",
    "BCCCCCCCCCCCCCCCCB",
    "BBBCCCCCCCCCCCCBBB",
    ".BBBBBBBBBBBBBBBB."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    stamp(3, 6, bridge);

    // アーチ下の澄んだ川にさらさら流れる光る波紋
    const sh = Math.floor(f / 3);
    for (let i = 0; i < 12; i++) {
      const rx = 4 + ((i * 5 + sh) % 15);
      const ry = 15 + (i % 3);
      if (ry === 17 && (rx <= 4 || rx >= 19)) continue;
      if (i % 4 === 0) {
        px(rx, ry, "#f0fcff");
        if (rx + 1 <= 18) px(rx + 1, ry, "#6ad2ff");
      } else if (i % 2 === 0) {
        px(rx, ry, "#6ad2ff");
      }
    }
    // 橋のアーチ中央下できらりと光る水面
    if (f % 16 < 6) {
      px(10 + (f % 3), 15, "#f0fcff");
    }
    // 石橋のたもとの緑に少し動きを与える
    if (f % 24 < 12) px(3, 12, "#76db58");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_stone_arch_bridge_8bit;
}
]);

window.pixelBatch("6851-8bit",[
function(){
const wooden_train_whistle_8bit = (() => {
  // 四音鳴る木製の汽車笛おもちゃ　12fps・40コマ
  const S = 24, N = 40;
  const K = "#301c16";
  const STEAM_K = "#7d93a8";
  const NOTE_K = "#4d1c22";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function drawNote(x, y, c, hi, dbl) {
    // Crisp solid un-blobbed pixel musical note!
    dot(x, y, c); dot(x + 1, y, c);
    dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 1, y - 3, c);
    if (dbl) {
      dot(x + 3, y - 1, c); dot(x + 4, y - 1, c);
      dot(x + 4, y - 2, c); dot(x + 4, y - 3, c); dot(x + 4, y - 4, c);
      dot(x + 2, y - 3, hi); dot(x + 3, y - 4, hi);
    } else {
      dot(x + 2, y - 3, hi); dot(x + 3, y - 2, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) {
          out[i] = grp[ni] === 9 ? STEAM_K : grp[ni] === 8 ? NOTE_K : K;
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

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.5 ? -1 : 0;
    const oy = bob;

    // 1. Isometric square-prism birch train whistle body (upper-left to lower-right)
    // Mouthpiece tip upper-left
    px(3, 12 + oy, "#fff0d4"); px(4, 11 + oy, "#fff0d4"); px(5, 11 + oy, "#f2d5ae");
    px(3, 13 + oy, "#1f1210"); px(4, 13 + oy, "#ba8c61"); px(5, 12 + oy, "#deb485");
    px(4, 14 + oy, "#8f633e");

    // Main diagonal body running along s = 0..14 from (5,11) to (19,17)
    for (let s = 0; s <= 14; s++) {
      const bx = 5 + s;
      const byTop = Math.round(10 + s * 0.43) + oy;
      const isRed = s >= 6 && s <= 8;
      // Sunlit birch top face (width 3 rows diagonally tilted)
      px(bx + 1, byTop, isRed ? "#ff7d7d" : "#fff0d4");
      px(bx, byTop + 1, isRed ? "#e33b49" : (s % 3 === 0 ? "#fff0d4" : "#f2d5ae"));
      px(bx, byTop + 2, isRed ? "#e33b49" : "#deb485");
      // Front-left shaded wooden side face
      px(bx, byTop + 3, isRed ? "#b52438" : "#ba8c61");
      px(bx, byTop + 4, isRed ? "#781726" : "#8f633e");
    }
    // Right blocked end-cap face
    px(20, 17 + oy, "#deb485"); px(20, 18 + oy, "#ba8c61");
    px(20, 19 + oy, "#8f633e"); px(19, 20 + oy, "#8f633e");
    px(19, 19 + oy, "#ba8c61");

    // Four crisp carved rectangular windway sound holes (two before red band, two after!)
    const holeS = [2, 4, 10, 12];
    for (const s of holeS) {
      const hx = 5 + s;
      const hy = Math.round(10 + s * 0.43) + 1 + oy;
      px(hx, hy, "#1f1210");
      px(hx, hy + 1, "#38221e");
    }

    // 2. Cute train steam puffs rising smoothly upward-left (clean soft post cloud!)
    for (let k = 0; k < 2; k++) {
      const sp = (f / N + k * 0.5) % 1;
      const sx = 5 - Math.round(sp * 1.2) + k * 2;
      const sy = 8 - Math.round(sp * 4.5);
      if (sp < 0.85) {
        dot(sx, sy, "#8fa6ba");
        dot(sx + 1, sy, "#9bb0c4");
        if (sp > 0.15 && sp < 0.72) {
          dot(sx, sy - 1, "#b8cbe0");
          dot(sx + 1, sy + 1, "#7990a6");
        }
      }
    }

    // 3. Two bouncy colorful solid musical notes popping joyfully upward!
    const np1 = (f / N) % 1;
    if (np1 < 0.88) {
      drawNote(11 + Math.round(np1 * 2), 8 - Math.round(np1 * 3), "#c92a38", "#f26b6b", false);
    }
    const np2 = (f / N + 0.45) % 1;
    if (np2 < 0.88) {
      drawNote(15 + Math.round(np2 * 1.2), 10 - Math.round(np2 * 4), "#c77b12", "#f5be42", true);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_train_whistle_8bit;
},
function(){
const brass_wall_sun_crest_8bit = (() => {
  // 太陽顔のアンティーク真鍮レリーフ　12fps・40コマ
  const S = 24, N = 40;
  const K = "#331e0d";
  const SPARK_K = "#996518";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? SPARK_K : K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const BRASS = ["#5c3510", "#8f5818", "#bd7e20", "#e3ab3b", "#f7d565", "#fff7c2"];

  function scene(f) {
    const gleamAng = (f / N) * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // 1. Eight bold alternating brass rays (4 cardinal straight + 4 diagonal wavy flame rays!)
    for (let rIdx = 0; rIdx < 8; rIdx++) {
      const ang0 = rIdx * Math.PI / 4;
      const straight = (rIdx & 1) === 0;
      const rayLen = straight ? 9.0 : 8.8;
      const boost = Math.cos(ang0 - gleamAng) > 0.55 ? 2 : Math.cos(ang0 - gleamAng) > 0.1 ? 1 : 0;

      for (let s = 0; s <= 18; s++) {
        const p = s / 18;
        const rad = 4.2 + p * (rayLen - 4.2);
        const wave = straight ? 0 : Math.sin(p * Math.PI * 2) * 0.14;
        const a = ang0 + wave;
        const ca = Math.cos(a), sa = Math.sin(a);
        const tx = -sa, ty = ca;
        const hw = (1 - p) * 1.45;
        for (let w = -hw; w <= hw; w += 0.5) {
          const idx = Math.min(5, (w < 0 ? 3 : 1) + boost + (p > 0.78 && w <= 0 ? 1 : 0));
          px(cx + ca * rad + tx * w, cy + sa * rad + ty * w, BRASS[idx], 1);
        }
      }
    }

    // 2. Central domed antique brass sun face medallion
    const R = 5.4;
    for (let y = 6; y <= 17; y++) {
      for (let x = 6; x <= 17; x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const d = Math.sqrt(d2);
          const l = -0.45 * u - 0.52 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d2));
          let c = BRASS[2];
          if (d > 0.84) c = (u + v < 0) ? BRASS[4] : BRASS[0];
          else if (l > 0.74) c = BRASS[5];
          else if (l > 0.52) c = BRASS[4];
          else if (l > 0.28) c = BRASS[3];
          else if (l > 0.08) c = BRASS[2];
          else c = BRASS[1];
          px(x, y, c, 2);
        }
      }
    }

    // 3. Serene carved classical sun face relief
    // Arched brows
    px(8, 9, "#4f2b0d"); px(9, 9, "#4f2b0d");
    px(14, 9, "#4f2b0d"); px(15, 9, "#4f2b0d");
    // Calm half-closed eyes + warm cheek glints
    px(8, 11, "#4f2b0d"); px(9, 11, "#4f2b0d");
    px(14, 11, "#4f2b0d"); px(15, 11, "#4f2b0d");
    px(8, 12, BRASS[4]); px(15, 12, BRASS[4]);
    // Smooth classical nose bridge
    px(11, 10, BRASS[5]); px(11, 11, BRASS[5]); px(11, 12, BRASS[3]);
    px(12, 12, BRASS[1]);
    // Peaceful warm subtle smile
    px(10, 14, "#4f2b0d"); px(11, 14, "#4f2b0d"); px(12, 14, "#4f2b0d"); px(13, 14, "#4f2b0d");
    px(11, 15, BRASS[4]); px(12, 15, BRASS[4]);

    // 4. Twinkling brass sparkles hopping along outer ray tips
    const spA = Math.floor(f / 5) % 8;
    const aA = spA * Math.PI / 4;
    px(cx + Math.cos(aA) * 9.0, cy + Math.sin(aA) * 9.0, f % 5 < 3 ? "#fff7c2" : "#f7d565", 9);

    const spB = (spA + 4) % 8;
    const aB = spB * Math.PI / 4;
    px(cx + Math.cos(aB) * 8.6, cy + Math.sin(aB) * 8.6, (f + 2) % 5 < 3 ? "#fff7c2" : "#f7d565", 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_wall_sun_crest_8bit;
},
function(){
const wooden_bongo_drum_pair_8bit = (() => {
  // 大小二連の温かな木製ボンゴ　12fps・32コマ
  const S = 24, N = 32;
  const K = "#2b1912";
  const POP_K = "#822e10";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c, id = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, id);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? POP_K : K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drum(xL, xR, yTop, hit) {
    const sq = hit ? 1 : 0;
    const ty = yTop + sq;
    // Tapered honey-oak wooden stave body
    for (let y = ty + 3; y <= 19; y++) {
      const narrow = y >= 18 ? 1 : 0;
      for (let x = xL + narrow; x <= xR - narrow; x++) {
        const u = (x - (xL + xR) * 0.5) / ((xR - xL) * 0.5);
        let c = "#c77e40";
        if (u < -0.5) c = "#f5ce93";
        else if (u < -0.1) c = "#e6a763";
        else if (u > 0.55) c = "#66361b";
        else if (u > 0.2) c = "#99582c";
        if (y === 19) c = "#66361b";
        // Stave seams & metal tuning lugs
        if ((x === xL + 2 || x === xR - 2) && y >= ty + 4 && y <= 17) c = y === 17 ? "#cbd6e3" : "#8792a3";
        px(x, y, c);
      }
    }
    // Rounded chrome counter-hoop rim wrapping top
    rect(xL, ty + 2, xR - xL + 1, 1, "#8792a3");
    px(xL, ty + 2, "#cbd6e3"); px(xR, ty + 2, "#4d5563");
    rect(xL, ty + 1, xR - xL + 1, 1, "#cbd6e3");
    px(xL, ty + 1, "#ffffff"); px(xR, ty + 1, "#4d5563");
    // Rawhide drumhead oval (flashes warm gold on beat strike!)
    for (let x = xL + 1; x <= xR - 1; x++) {
      px(x, ty, hit && x > xL + 1 && x < xR - 1 ? "#ffd166" : "#f7f0e1");
      px(x, ty + 1, hit && x > xL + 1 && x < xR - 1 ? "#ffd166" : x < (xL + xR) / 2 ? "#ffffff" : "#e6dac2");
    }
    px(xL, ty, "#cbd6e3"); px(xR, ty, "#4d5563");
  }

  function scene(f) {
    const leftHit = f < 6;
    const rightHit = f >= 16 && f < 22;

    // Central wooden connecting bridge block & chrome bolt
    rect(10, 14, 3, 3, "#99582c");
    rect(10, 14, 3, 1, "#e6a763");
    rect(10, 16, 3, 1, "#66361b");
    px(11, 15, "#cbd6e3");

    // Larger right drum (hembra) slightly wider & taller rim
    drum(12, 20, 9, rightHit);
    // Smaller left drum (macho)
    drum(3, 9, 10, leftHit);

    // Lively orange-gold "pon! pon!" percussive beat pips bursting cleanly above drums!
    if (f < 12) {
      const p = f / 11;
      const dx = Math.round(p * 2.5);
      const dy = Math.round(p * 4.5);
      dot(6, Math.max(3, 8 - dy), p < 0.6 ? "#f29b22" : "#e05a1b");
      dot(Math.max(2, 4 - dx), Math.max(4, 8 - dy), "#e05a1b");
      dot(Math.min(10, 8 + dx), Math.max(4, 8 - dy), "#e05a1b");
    }
    if (f >= 16 && f < 28) {
      const p = (f - 16) / 11;
      const dx = Math.round(p * 3.0);
      const dy = Math.round(p * 4.5);
      dot(16, Math.max(2, 7 - dy), p < 0.6 ? "#f29b22" : "#e05a1b");
      dot(Math.max(12, 14 - dx), Math.max(3, 7 - dy), "#e05a1b");
      dot(Math.min(20, 18 + dx), Math.max(3, 7 - dy), "#e05a1b");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_bongo_drum_pair_8bit;
},
function(){
const woven_reed_mat_roll_8bit = (() => {
  // い草香る丸めたゴザ素材　12fps・36コマ
  const S = 24, N = 36;
  const K = "#162925";
  const SPARK_K = "#3e806d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? SPARK_K : K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const REED = ["#1c594e", "#2d8270", "#46a88c", "#70ccac", "#a8ebd0", "#e3fff2"];
  const HERI = ["#6e1424", "#a82234", "#d93c4a", "#ff7f82"];

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sheen = -2 + (f / (N - 1)) * 24;
    const bounce = Math.sin(ph * 2) > 0.55 ? 1 : 0;

    // 1. Short loosely unfurled woven mat flap at lower-right with crimson heri trim
    for (let u = 0; u <= 8; u++) {
      const fx = 11 + u;
      const fy = Math.round(17 + u * 0.14 + (u >= 6 ? bounce : 0));
      for (let v = 0; v <= 3; v++) {
        const pxX = fx + Math.round(v * 0.35);
        const pxY = fy - v;
        const border = v === 0 || u >= 7;
        let c;
        if (border) c = v === 0 ? HERI[3] : u === 8 ? HERI[0] : HERI[2];
        else c = ((u + v) & 1) === 0 ? REED[3] : REED[2];
        if (!border && Math.abs((u + v) - sheen * 0.45) < 1.2) c = REED[4];
        px(pxX, pxY, c, 1);
      }
      px(fx, fy + 1, u >= 7 ? HERI[0] : REED[0], 1);
    }

    // 2. Diagonal rolled woven igusa rush cylinder running lower-left to upper-right
    const ax = 6, ay = 15.2, bx = 17.6, by = 7.4;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const R = 4.2;

    for (let s = 0; s <= len; s += 0.45) {
      const p = s / len;
      const heri = p < 0.16 || p > 0.84;
      const inSheen = Math.abs(s - sheen * 0.7) < 1.6;
      for (let w = -R; w <= R; w += 0.45) {
        const nw = w / R;
        let c;
        if (heri) {
          c = nw < -0.45 ? HERI[3] : nw < 0.15 ? HERI[2] : nw < 0.6 ? HERI[1] : HERI[0];
        } else {
          const weave = ((Math.round(s * 1.1) + Math.round(w * 1.3)) & 1) === 0;
          let idx = nw < -0.5 ? 4 : nw < -0.1 ? (weave ? 3 : 2) : nw < 0.4 ? (weave ? 2 : 1) : 0;
          if (inSheen && nw < 0.25) idx = Math.min(5, idx + 2);
          c = REED[idx];
        }
        px(ax + ux * s + nx * w, ay + uy * s + ny * w, c, 2);
      }
    }

    // 3. Concentric spiral cross-section oval on front-left open roll end
    for (let j = -4; j <= 4; j++) {
      for (let i = -3; i <= 3; i++) {
        const u = i / 3.2, v = j / 4.2;
        const r = Math.hypot(u, v);
        if (r <= 1.0) {
          const ang = Math.atan2(v, u);
          const sp = ((r * 3.0 + ang / (Math.PI * 2)) % 1 + 1) % 1;
          let c;
          if (r > 0.82) c = v < 0 ? HERI[2] : HERI[1];
          else if (r < 0.26) c = "#162925";
          else if (sp < 0.36) c = "#2d8270";
          else c = v < 0 ? "#e8d9b5" : "#c7b286";
          px(6 + i, 15 + j, c, 3);
        }
      }
    }

    // Crisp fresh rush sparkles twinkling near upper-right & upper-left
    if (f >= 18 && f <= 30) {
      px(18, 4, "#e3fff2", 9);
      if (f >= 21 && f <= 26) { px(19, 4, "#a8ebd0", 9); px(18, 3, "#a8ebd0", 9); }
    }
    if (f >= 6 && f <= 16) {
      px(8, 7, "#e3fff2", 9);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    scene(f);
    flush();
    return canvas;
  };
})();
return woven_reed_mat_roll_8bit;
},
function(){
const wooden_shoe_brush_tin_8bit = (() => {
  // 靴磨きブラシと丸い黒ワックス缶　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241a1b";
  const SPARK_K = "#596880";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function ellipse(cx, cy, rx, ry, fn, id = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d) : fn, id);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? SPARK_K : K;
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
    const glide = Math.round(Math.sin(ph) * 2.0);
    const glint = -1.0 + (f / (N - 1)) * 2.2;

    // 1. Propped-open vintage round brass & navy polish tin lid behind-left
    ellipse(6.5, 14.5, 3.8, 3.6, (u, v, d) => {
      if (d > 0.76) return (u + v < 0) ? "#f2db94" : "#9c834c";
      if (Math.abs(v) < 0.25) return "#c73842";
      return u < 0 ? "#5674a8" : "#1f2e4a";
    }, 1);
    for (let x = 5; x <= 8; x++) px(x, 14, "#fff5d4");

    // 2. Round shallow brass shoe polish tin filled with mirror-glossy black wax (max y = 20 -> outline y = 21!)
    const tcx = 14.5, tcy = 16.5;
    for (let y = 16; y <= 18; y++) {
      ellipse(tcx, y, 5.2, 2.0, (u) => u < -0.35 ? "#f2db94" : u > 0.45 ? "#615338" : "#cfaf63", 2);
    }
    // Rolled brass rim lip
    ellipse(tcx, 15.8, 5.2, 2.2, (u, v) => v < 0 ? "#fff5d4" : (u < 0 ? "#f2db94" : "#9c834c"), 2);
    // Obsidian glossy black wax inside with sweeping specular highlight
    ellipse(tcx, 16.0, 4.1, 1.5, (u, v) => {
      const ds = Math.abs((u * 0.9 + v * 0.5) - glint);
      if (ds < 0.22) return "#e8f0fc";
      if (ds < 0.44) return "#808ea8";
      return (u < -0.2 && v < 0) ? "#363a4f" : "#0e0e14";
    }, 3);

    // 3. Ergonomic wooden horsehair shoe brush gliding rhythmically left & right
    const bx = 11 + glide;
    const by = 4 + (Math.abs(Math.cos(ph)) > 0.65 ? 1 : 0);

    // Combed dark horsehair bristle tufts sweeping beneath handle
    for (let i = -5; i <= 5; i++) {
      for (let k = 0; k < 3; k++) {
        const stripe = ((i & 1) === 0);
        let c = stripe ? "#5e4742" : "#3d2d2c";
        if (k === 0) c = "#241b1c";
        else if (k === 2) c = stripe ? "#82675d" : "#3d2d2c";
        px(bx + i, by + 4 + k, c, 4);
      }
    }
    // Contoured rounded beechwood brush back block with ergonomic groove
    for (let dy = 0; dy <= 3; dy++) {
      const hw = dy === 0 ? 5 : 6;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "#c78349";
        if (dy === 0) c = dx < 2 ? "#f7d5a8" : "#e8af72";
        else if (dy === 1) c = dx < -2 ? "#f7d5a8" : dx > 3 ? "#965b31" : "#e8af72";
        else if (dy === 2) c = "#965b31"; // finger grip groove
        else c = "#63391e";
        px(bx + dx, by + dy, c, 5);
      }
    }

    // 4. Crisp wax glint & polish sweep tick (clean post dots inside safe margin!)
    if (f >= 12 && f <= 24) {
      dot(17, 15, f >= 16 && f <= 20 ? "#ffffff" : "#9db1cf");
    }
    if (f >= 26 && f <= 34) {
      dot(12, 16, "#e8f0fc");
    }
    const dir = Math.cos(ph) >= 0 ? -1 : 1;
    dot(bx + dir * 7, by + 6, "#d9b45a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_shoe_brush_tin_8bit;
},
function(){
const emerald_wind_dash_fx_8bit = (() => {
  // 疾走する翡翠色の風加速ライン　12fps・24コマ
  const S = 24, N = 24;
  const K = "#0c2d33";
  const C0 = "#0e7568";
  const C1 = "#1db08b";
  const C2 = "#4ce3b3";
  const C3 = "#a8fce0";
  const C4 = "#f2fffb";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    // Crisp dark outline around the 3 separated sweeping blades
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ribbon(x0, x1, y0, arch, thk, ph, shift) {
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 - Math.sin(u * Math.PI) * arch + Math.sin(u * 4.2 - ph + shift) * 0.65 - u * 0.8;
      const wave = 0.5 + 0.5 * Math.sin(u * 5.0 - ph * 2 + shift);
      const e = u * 0.72 + wave * 0.25;
      const core = e > 0.72 ? C4 : e > 0.48 ? C3 : e > 0.26 ? C2 : C1;
      const tail = u > 0.62 ? C2 : u > 0.34 ? C1 : C0;
      const xi = Math.round(x), yi = Math.round(y);
      px(xi, yi, core);
      if (thk && u > 0.32 && u < 0.78) {
        px(xi, yi + 1, tail);
      }
    }
  }

  function scene(f) {
    const t = f / N;
    const ph = t * Math.PI * 2;
    const s1 = Math.sin(ph) * 0.5;
    const s2 = Math.sin(ph + 2.1) * 0.5;

    // 3 sleek, widely separated sweeping emerald dash blades curving upward-right!
    ribbon(5, 19 + s1, 7, 1.8, false, ph, 0.5);
    ribbon(3, 20, 13, 1.9, true, ph, 0.0);
    ribbon(6, 18 - s2, 18, 1.2, false, ph, 2.0);

    // Animated rushing shimmer dot streaking right along middle hero blade
    const rx = Math.round(5 + ((t * 2) % 1) * 13);
    if (rx >= 5 && rx <= 18) px(rx, 11, C4);

    // Crisp leading highlight tips
    px(20, 12, C4);
    px(Math.round(19 + s1), 6, C4);
    px(Math.round(18 - s2), 17, C3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return emerald_wind_dash_fx_8bit;
},
function(){
const mini_map_radar_frame_8bit = (() => {
  // 走査線が回る丸いレーダーUI　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1d1b2c";
  const S0 = "#434d63", S1 = "#73829c", S2 = "#aebcd4", S3 = "#edf3ff";
  const G0 = "#071d14", G1 = "#0e3324", G2 = "#1d633e";
  const W0 = "#268a4d", W1 = "#58e084", W2 = "#dcffe5";
  const R0 = "#9c1e2c", R1 = "#f54949", R2 = "#ffd0c9";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const cx = 11.5, cy = 12.0;
  const rOut = 8.4, rIn = 6.5;

  const base = new Array(S * S).fill("");
  const screenMask = new Uint8Array(S * S);
  const angArr = new Float32Array(S * S);
  const distArr = new Float32Array(S * S);

  function setBase(x, y, c) {
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) base[y * S + x] = c;
  }

  for (let y = 2; y <= S - 3; y++) {
    for (let x = 2; x <= S - 3; x++) {
      const i = y * S + x;
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      distArr[i] = r;
      let a = Math.atan2(dy, dx);
      if (a < 0) a += Math.PI * 2;
      angArr[i] = a;
      if (r <= rOut) {
        if (r > rIn) {
          const sun = -0.6 * (dx / r) - 0.65 * (dy / r);
          setBase(x, y, sun > 0.5 ? S3 : sun > 0.05 ? S2 : sun > -0.4 ? S1 : S0);
        } else {
          screenMask[i] = 1;
        }
      }
    }
  }
  // Top sensor lug & side compass knobs
  setBase(10, 3, S2); setBase(11, 3, S3); setBase(12, 3, S1); setBase(13, 3, S0);
  setBase(10, 4, S1); setBase(13, 4, S0);
  setBase(3, 11, S2); setBase(3, 12, S0);
  setBase(20, 11, S1); setBase(20, 12, S0);
  // Cardinal silver bolts
  setBase(11, 4, S3); setBase(12, 19, S0);

  function normDiff(sweep, ang) {
    let d = sweep - ang;
    while (d < 0) d += Math.PI * 2;
    while (d >= Math.PI * 2) d -= Math.PI * 2;
    return d;
  }

  const target = { x: 14, y: 9 };
  const targetAng = (() => {
    let a = Math.atan2(target.y + 0.5 - cy, target.x + 0.5 - cx);
    if (a < 0) a += Math.PI * 2;
    return a;
  })();
  const greenBlips = [{ x: 8, y: 14 }, { x: 14, y: 15 }];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sweep = (f / N) * Math.PI * 2 - Math.PI * 0.5;
    const g = base.slice();

    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const i = y * S + x;
        if (!screenMask[i]) continue;
        const r = distArr[i];
        const dAng = normDiff(sweep, angArr[i]);
        let col = r < 3.4 ? G1 : G0;
        if (x === 11 || x === 12 ? (y === 12 || Math.abs(x + 0.5 - cx) < 0.6) : false) col = G2;
        if (y === 12 || x === 11) col = G2;
        if (Math.abs(r - 3.9) < 0.45) col = G2;

        if (dAng < 0.22) col = W2;
        else if (dAng < 0.52) col = W1;
        else if (dAng < 1.25) col = W0;
        else if (dAng < 1.95 && ((x + y) & 1) === 0) col = G2;

        // Subtle glass lens sheen top-left
        if (x === 7 && y === 8) col = "#a6ebe3";
        g[i] = col;
      }
    }

    // Center dot
    g[12 * S + 11] = W2;

    // Green friend blips brighten as sweep passes
    for (const bl of greenBlips) {
      let ba = Math.atan2(bl.y + 0.5 - cy, bl.x + 0.5 - cx);
      if (ba < 0) ba += Math.PI * 2;
      const bd = normDiff(sweep, ba);
      g[bl.y * S + bl.x] = bd < 1.4 ? W2 : W1;
    }

    // Hero red target blip with pulsing ring when sweep hits
    const tDiff = normDiff(sweep, targetAng);
    const hot = tDiff < 2.2 ? 1 - tDiff / 2.2 : 0;
    if (hot > 0.35 && hot < 0.9) {
      g[(target.y - 1) * S + target.x] = R0;
      g[(target.y + 1) * S + target.x] = R0;
      g[target.y * S + (target.x - 1)] = R0;
      g[target.y * S + (target.x + 1)] = R0;
    }
    g[target.y * S + target.x] = hot > 0.55 ? R2 : hot > 0.15 ? R1 : R0;

    // Outline pass
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return mini_map_radar_frame_8bit;
},
function(){
const wooden_tandem_bicycle_8bit = (() => {
  // 二人乗りの赤いレトロ自転車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const R0 = "#8c1726", R1 = "#d62934", R2 = "#ff685c";
  const T0 = "#2b2a38", T1 = "#545369";
  const W0 = "#ebe1c7";
  const M0 = "#78859c", M1 = "#e3ecfc";
  const L0 = "#6e381e", L1 = "#c4743d";
  const Y0 = "#ffd95c", Y1 = "#fff8c4";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function wheel(cx, cy, f) {
    // Clean round vintage wheel with bright cream inner rim & spinning spoke glint!
    const ring = [
      [cx - 1, cy - 2], [cx, cy - 2], [cx + 1, cy - 2],
      [cx + 2, cy - 1], [cx + 2, cy], [cx + 2, cy + 1],
      [cx + 1, cy + 2], [cx, cy + 2], [cx - 1, cy + 2],
      [cx - 2, cy + 1], [cx - 2, cy], [cx - 2, cy - 1]
    ];
    for (let i = 0; i < ring.length; i++) {
      px(ring[i][0], ring[i][1], i < 4 ? T1 : T0);
    }
    // Crisp open-feeling wheel spokes inside (light cream/silver contrast!)
    px(cx - 1, cy - 1, W0); px(cx + 1, cy - 1, W0);
    px(cx - 1, cy + 1, W0); px(cx + 1, cy + 1, W0);
    const sp = Math.floor(f / 3) % 4;
    px(cx, cy - 1, sp === 0 ? M1 : M0);
    px(cx + 1, cy, sp === 1 ? M1 : M0);
    px(cx, cy + 1, sp === 2 ? M1 : M0);
    px(cx - 1, cy, sp === 3 ? M1 : M0);
    px(cx, cy, M1);
  }

  function exteriorOutline() {
    // Flood-fill from outside border so inner bicycle frame holes stay CLEAN & TRANSPARENT!
    const ext = new Uint8Array(S * S);
    const q = [0];
    ext[0] = 1;
    for (let qi = 0; qi < q.length; qi++) {
      const i = q[qi];
      const x = i % S, y = (i / S) | 0;
      const nb = [];
      if (x > 0) nb.push(i - 1);
      if (x < S - 1) nb.push(i + 1);
      if (y > 0) nb.push(i - S);
      if (y < S - 1) nb.push(i + S);
      for (const n of nb) {
        if (!ext[n] && !g[n]) {
          ext[n] = 1;
          q.push(n);
        }
      }
    }
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (ext[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const bob = (f % 12) < 6 ? 0 : 1;

    // Two distinct round vintage wheels (facing RIGHT)
    wheel(6, 16, f);
    wheel(18, 16, f);

    // Thin red rear rack + red reflector lamp
    px(3, 12, L1); px(4, 12, L1); px(5, 12, L0);
    px(3, 13, R2);

    // Classic curved red fenders
    px(5, 13, R1); px(6, 13, R2); px(7, 13, R1);
    px(17, 13, R1); px(18, 13, R2); px(19, 13, R1);

    // Sleek open-air red tandem frame! (transparent air inside triangles!)
    for (let x = 7; x <= 16; x++) px(x, 11, x < 14 ? R2 : R1); // long top crossbar
    for (let x = 9; x <= 15; x++) px(x, 15, R0);               // lower chain/boom bar
    px(8, 15, R1); px(7, 14, R1); px(8, 13, R1); px(8, 12, R1); // rear stay & seat tube
    px(12, 12, R1); px(12, 13, R1); px(12, 14, R0);             // middle seat tube
    px(9, 12, R0); px(10, 13, R0); px(11, 14, R0);              // diagonal stoker tube
    px(16, 12, R1); px(16, 13, R1); px(17, 14, R1); px(17, 15, R0); // front fork & head tube
    px(15, 12, R0); px(14, 13, R0); px(13, 14, R0);             // down tube

    // Seat posts & TWO clear brown vintage leather saddles
    px(8, 10, M1);
    px(6, 9, L1); px(7, 9, L1); px(8, 9, L0);
    px(12, 10, M1);
    px(11, 9, L1); px(12, 9, L1); px(13, 9, L0);

    // Rear stoker handlebar & Front steering handlebar + tiny bell
    px(12, 8, M1); px(11, 7, L1); px(10, 7, L0);
    px(16, 10, M1); px(16, 9, M1); px(15, 8, M1); px(14, 8, L1);
    px(17, 8, Y0);

    // Cute retro glowing headlamp right ahead of front stem
    px(18, 11, Y0);
    px(19, 11, bob ? Y1 : Y0);
    if (!bob) px(20, 11, Y1);

    // Synchronized spinning crank & pedal dots!
    const ang = (f / N) * Math.PI * 2;
    const ox = Math.round(Math.cos(ang) * 1.1);
    const oy = Math.round(Math.sin(ang) * 1.1);
    px(9 + ox, 15 + oy, M1);
    px(14 + ox, 15 + oy, M1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    exteriorOutline();
    return canvas;
  };
})();
return wooden_tandem_bicycle_8bit;
},
function(){
const stone_lighthouse_cottage_8bit = (() => {
  // 赤白縞の小さな灯台と番人小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261a29";
  const RK0 = "#3e4557", RK1 = "#626c85", RK2 = "#8d98b0";
  const GR0 = "#2d7546", GR1 = "#5ec261";
  const WL0 = "#bfb5a4", WL1 = "#f5efe2";
  const RD0 = "#a82431", RD1 = "#e34247";
  const BL0 = "#204982", BL1 = "#4689cc";
  const WD0 = "#5e361e", WD1 = "#9e6338";
  const IR0 = "#363e52", IR1 = "#73809c";
  const BM0 = "#e6b835", BM1 = "#fff08a", BM2 = "#ffffff";
  const K_BM = "#a87e1b";
  const SM0 = "#c9d2e3", SM1 = "#f0f4fa";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) {
      if (!out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const ang = t * Math.PI * 2;
    const dx = Math.cos(ang);
    const depth = Math.sin(ang);

    // Rugged granite rocky island & grassy turf cushion
    for (let x = 3; x <= 19; x++) {
      px(x, 18, x < 14 ? RK2 : RK1);
      px(x, 19, x < 11 ? RK1 : RK0);
      if (x >= 4 && x <= 18) px(x, 20, RK0);
      if (x >= 4 && x <= 18) px(x, 17, (x % 3 === 0) ? GR0 : GR1);
    }

    // Cottage chimney on left
    px(5, 11, WL0); px(5, 12, WL1); px(5, 13, WL0);
    // Cottage cream stone walls
    for (let y = 14; y <= 16; y++) {
      for (let x = 4; x <= 10; x++) px(x, y, x > 8 ? WL0 : WL1);
    }
    // Warm cottage casement & wooden door
    px(5, 15, BM1); px(6, 15, BM0);
    px(8, 15, WD1); px(8, 16, WD0); px(9, 15, WD0); px(9, 16, WD0);
    // Blue pitched cottage roof
    for (let x = 4; x <= 10; x++) px(x, 13, x > 8 ? BL0 : BL1);
    for (let x = 5; x <= 9; x++) px(x, 12, BL1);

    // Red & white striped lighthouse tower
    const rows = [
      [12, 16, RD1, RD0],
      [12, 16, WL1, WL0],
      [12, 16, RD1, RD0],
      [12, 16, WL1, WL0],
      [12, 16, RD1, RD0],
      [11, 17, WL1, WL0],
      [11, 17, RD1, RD0],
      [11, 17, WL1, WL0]
    ];
    for (let j = 0; j < rows.length; j++) {
      const y = 9 + j;
      const [x0, x1, cL, cR] = rows[j];
      for (let x = x0; x <= x1; x++) px(x, y, x >= x1 - 1 ? cR : cL);
    }
    px(14, 15, WD1); px(14, 16, WD0);
    px(14, 12, IR0); px(14, 13, BM1);

    // Iron gallery rail
    for (let x = 11; x <= 17; x++) px(x, 8, x === 11 || x === 17 ? IR0 : IR1);

    // Lantern room (y=6..7)
    for (let x = 12; x <= 16; x++) {
      px(x, 6, x === 12 || x === 16 ? IR0 : (depth > 0.2 ? BM2 : BM1));
      px(x, 7, x === 12 || x === 16 ? IR0 : BM0);
    }

    // Red dome roof & golden finial
    for (let x = 12; x <= 16; x++) px(x, 5, x > 14 ? RD0 : RD1);
    px(13, 4, RD1); px(14, 4, RD1); px(15, 4, RD0);
    px(14, 3, BM0);

    // Soft warm golden light beam (no harsh black box!)
    const absX = Math.abs(dx);
    if (absX > 0.22) {
      const dir = dx > 0 ? 1 : -1;
      const len = absX > 0.65 ? 4 : 2;
      for (let s = 1; s <= len; s++) {
        const bx = 14 + dir * (3 + s);
        dot(bx, 6, s <= 2 ? BM2 : BM1);
        dot(bx, 7, s <= 2 ? BM1 : BM0);
        if (s >= 2) dot(bx, 5, K_BM);
        if (s >= 3) dot(bx, 8, K_BM);
      }
    } else if (depth > 0.5) {
      dot(14, 5, BM2);
      dot(13, 6, BM1);
      dot(15, 6, BM1);
    }

    // Soft clean chimney smoke puff (no dark cross!)
    for (let s = 0; s < 2; s++) {
      const p = (t * 2 + s * 0.5) % 1;
      const sx = Math.round(5 - p * 1.6 + Math.sin(p * 6.28) * 0.4);
      const sy = Math.round(9 - p * 5);
      if (sy >= 3) {
        dot(sx, sy, p < 0.5 ? SM1 : SM0);
        if (p < 0.6) dot(sx - 1, sy, SM0);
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
return stone_lighthouse_cottage_8bit;
},
function(){
const opal_tear_pendant_eq_8bit = (() => {
  // 遊色輝くオパールの雫ペンダント　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241b30";
  const S0 = "#4a536e", S1 = "#8a98b5", S2 = "#cfd9ed", S3 = "#ffffff";
  const OP0 = "#c5d1e6", OP1 = "#eaf0fa", OP2 = "#fcfdff";
  const BL = "#42bdff", PK = "#ff80c8", GR = "#4fe8a4", GD = "#ffe17d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function exteriorOutline() {
    // Exterior-only outline keeps top chain loop cleanly open!
    const ext = new Uint8Array(S * S);
    const q = [0];
    ext[0] = 1;
    for (let qi = 0; qi < q.length; qi++) {
      const i = q[qi];
      const x = i % S, y = (i / S) | 0;
      const nb = [];
      if (x > 0) nb.push(i - 1);
      if (x < S - 1) nb.push(i + 1);
      if (y > 0) nb.push(i - S);
      if (y < S - 1) nb.push(i + S);
      for (const n of nb) {
        if (!ext[n] && !g[n]) {
          ext[n] = 1;
          q.push(n);
        }
      }
    }
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (ext[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.4);

    // Delicate open silver chain loop at top (y=3..6)
    px(10, 3, S2); px(11, 3, S3); px(12, 3, S2); px(13, 3, S1);
    px(9, 4, S3); px(14, 4, S1);
    px(10, 5, S2); px(13, 5, S0);
    // Silver bail collar
    px(11, 6, S3); px(12, 6, S1);

    // Smooth plump classic teardrop / pear bezel (rounded bottom, NO radish point!)
    const rows = [
      [11, 12],
      [10, 13],
      [9, 14],
      [8, 15],
      [7, 16],
      [6, 17],
      [6, 17],
      [6, 17],
      [6, 17],
      [7, 16],
      [8, 15],
      [9, 14],
      [10, 13]
    ];
    for (let j = 0; j < rows.length; j++) {
      const y = 7 + j + bob;
      const [x0, x1] = rows[j];
      for (let x = x0; x <= x1; x++) {
        const edge = (x === x0 || x === x1 || j === 0 || j === rows.length - 1);
        if (edge) {
          px(x, y, (x < 12 && j < 7) ? S3 : (x > 13 || j > 9) ? S0 : S1);
        } else {
          // Animated milky opal play-of-color fire patches!
          const u = (x - 11.5) / 4.5;
          const v = (j - 6.5) / 5.5;
          const wB = Math.sin(u * 2.4 + v * 2.0 - ph);
          const wP = Math.sin(u * 2.1 - v * 2.3 + ph + 2.1);
          const wG = Math.sin(u * 2.0 + v * 2.5 + ph + 4.1);
          let col = v < -0.25 ? OP2 : v > 0.35 ? OP0 : OP1;
          if (wB > 0.42) col = BL;
          else if (wP > 0.42) col = PK;
          else if (wG > 0.46) col = GR;
          else if (Math.sin(u * 3.6 - ph * 2) > 0.85) col = GD;
          px(x, y, col);
        }
      }
    }
    // Crisp curved glossy wet reflection arc inside upper-left opal
    px(10, 10 + bob, S3);
    px(9, 11 + bob, S3);
    px(8, 12 + bob, S3);
    px(8, 13 + bob, OP2);

    // Subtle side silver scroll beads gripping teardrop
    px(5, 13 + bob, S2); px(18, 13 + bob, S0);
    // Tiny cute bottom silver droplet bead
    px(11, 20 + bob, S2); px(12, 20 + bob, S0);

    // Twinkling gem sparkles
    if (Math.sin(ph) > 0.45) {
      px(6, 7, BL); px(5, 7, S3);
    }
    if (Math.sin(ph + 2.4) > 0.45) {
      px(17, 17, PK); px(18, 17, S3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    exteriorOutline();
    return canvas;
  };
})();
return opal_tear_pendant_eq_8bit;
}
]);

window.pixelBatch("8051-8bit",[
function(){
const fx_solar_corona_wave_8bit = (() => {
  // 黄金コロナの衝撃輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const a = f / N * Math.PI * 2, c = 11.5;
  part(() => {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const dx = x - c, dy = y - c, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const tongue = Math.pow(0.5 + 0.5 * Math.sin(6 * th - a * 4 + r * 0.55), 2);
      const top = 6.8 + 2.1 * tongue + 0.3 * wave(f, 12);
      const inn = 4.3 + 0.4 * Math.sin(4 * th + a * 3);
      if (r > top || r < inn) continue;
      const u = r - inn;
      px(x, y, u < 1 ? "#fff0a0" : u < 2.2 ? "#ffc421" : u < 3.7 ? "#ff7a14" : "#d8301c");
    }
  }, "#4a1020");
  // 中心の火球と衝撃の輪
  const k = f % 16;
  for (let i = 0; i < 20; i++) {
    const t = i / 20 * Math.PI * 2, rr = 1.4 + k * 0.16;
    if (k < 13) dot(c + Math.cos(t) * rr, c + Math.sin(t) * rr, k < 7 ? "#ffa51a" : "#e8561a");
  }
  part(() => {
    const r = 1.3 + 0.5 * wave(f, 16);
    oval(c, c, r, r, "#ffd23a");
    rect(11, 11, 2, 2, "#fffbe0");
  }, "#b8321a");
  // 火の粉の弧
  for (let i = 0; i < 4; i++) {
    const s = i * Math.PI / 2 + a + 0.4, rr = 9.1 + 0.2 * wave(f, 12, i);
    dot(c + Math.cos(s) * rr, c + Math.sin(s) * rr, "#ff8a14");
    dot(c + Math.cos(s + 0.17) * rr, c + Math.sin(s + 0.17) * rr, "#c8281c");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_solar_corona_wave_8bit;
},
function(){
const ui_dungeon_torch_meter_8bit = (() => {
  // 松明の光残量ゲージ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const flick = Math.floor(f / 4) % 4;
  // 黒石の枠と残量バー
  part(() => {
    rect(8, 9, 13, 9, "#56506a");
    rect(8, 9, 13, 1, "#8a84a0");
    rect(8, 17, 13, 1, "#343044");
    rect(10, 11, 10, 5, "#160e1e");
    px(9, 12, "#343044"); px(9, 15, "#8a84a0"); px(15, 10, "#343044"); px(13, 16, "#8a84a0"); px(20, 13, "#343044");
  });
  const level = 6 + Math.round(2 * wave(f, 48));
  const glow = f % 12 < 6;
  rect(10, 12, level, 3, glow ? "#ff8a14" : "#f26a10");
  rect(10, 12, level, 1, glow ? "#ffd84a" : "#ffb224");
  px(9 + level, 13, "#fff4b0");
  // 松明の柄
  part(() => {
    rect(4, 13, 3, 3, "#a8642c");
    rect(5, 16, 2, 5, "#7a4220");
    rect(4, 13, 1, 3, "#d89048");
  });
  part(() => {
    rect(3, 11, 5, 2, "#8a8498");
    rect(3, 11, 2, 1, "#d8d4e4");
  });
  // 炎
  const lean = [0, 1, 0, -1][flick];
  part(() => {
    oval(5, 8, 2.6, 2.2, "#e2401a");
    rect(4 + lean, 4, 2, 3, "#e2401a");
    px(5 + lean * 2, 3, "#e2401a");
    oval(5, 8.4, 1.5, 1.7, "#ff9a18");
    px(5 + lean, 6, "#ff9a18");
    rect(4, 8, 2, 2, "#ffe25a");
    px(5, 9, "#fffbe0");
  }, "#5a1420");
  const k = f % 16;
  if (k < 10) dot(8 + (k > 5 ? 1 : 0), 7 - Math.floor(k / 2), "#ff8a14");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ui_dungeon_torch_meter_8bit;
},
function(){
const timber_dugout_canoe_8bit = (() => {
  // 丸太の丸木舟　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const bob = wave(f, 48);
  // 櫂
  const oy = Math.round(wave(f, 24) * 0.6);
  part(() => {
    line(17, 3 + oy, 8, 13 + oy, "#d89a50");
    line(18, 3 + oy, 9, 13 + oy, "#a8682c");
  });
  part(() => {
    for (let x = 2; x <= 20; x++) {
      const lift = Math.round(bob * (x - 8) / 9);
      const e = Math.abs(x - 11);
      const top = e >= 9 ? 9 : e >= 8 ? 10 : 12;
      const bot = e >= 9 ? 11 : e >= 8 ? 13 : e >= 6 ? 15 : 16;
      for (let y = top; y <= bot; y++) {
        let c = y === top ? "#e8ae62" : y >= bot ? "#5a2c18" : "#94522a";
        if (y === 13 && e < 8) c = "#3c1c14";
        if (y === 14 && e < 7) c = "#c47c3c";
        if (y === 15 && x % 5 === 2) c = "#5a2c18";
        px(x, y - lift, c);
      }
      if (e >= 8) px(x, top + 1 - lift, "#f4cc84");
    }
    const bl = Math.round(bob * -5 / 9);
    px(3, 12 + bl, "#f4cc84"); px(19, 12 - Math.round(bob), "#f4cc84");
  });
  // 水しぶきと波
  part(() => {
    for (let x = 2; x <= 20; x++) {
      const h = Math.round(0.6 * Math.sin((x + f / 4) * Math.PI / 3));
      for (let y = 17 + h; y <= 19; y++) px(x, y, y === 17 + h ? "#8ee4ff" : y === 18 ? "#2c9ce0" : "#1a62b4");
    }
  }, "#14305c");
  for (let i = 0; i < 3; i++) {
    const k = (f + i * 8) % 24;
    if (k < 9) {
      const x = [3, 19, 5][i], h = Math.round(Math.sin(k / 8 * Math.PI) * 3);
      dot(x + (i === 1 ? 1 : -1) * Math.floor(k / 4), 15 - h, "#3cb4f0");
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return timber_dugout_canoe_8bit;
},
function(){
const alpine_bell_foundry_barn_8bit = (() => {
  // 鐘鋳造工房　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  // 煙突
  part(() => {
    rect(4, 7, 4, 8, "#b8482c");
    rect(3, 6, 6, 2, "#8a3020");
    for (let y = 9; y < 15; y += 2) { px(5 + (y % 4 === 1 ? 1 : 0), y, "#e8a078"); px(7, y, "#7a2a1c"); }
  });
  // 石壁
  part(() => {
    rect(4, 13, 13, 8, "#a8a4b0");
    for (let y = 14; y < 21; y += 2) for (let x = 4 + (y % 4 === 0 ? 0 : 2); x < 17; x += 4) px(x, y, "#6c687c");
    for (let x = 5; x < 16; x += 4) px(x, 15, "#d8d4e0");
  });
  // 炉の光る扉
  part(() => {
    rect(8, 16, 5, 5, "#3a1810");
    rect(9, 15, 3, 1, "#3a1810");
    rect(9, 18, 3, 3, f % 12 < 6 ? "#ff8a18" : "#f26a12");
    px(10, 19, "#ffe060"); px(10, 17 + (f % 8 < 4 ? 0 : 1), "#ffb428");
  });
  // 屋根
  part(() => {
    for (let j = 0; j < 6; j++) {
      const y = 8 + j;
      rect(12 - j - 2, y, 3 + j * 2 + 1, 1, j % 2 ? "#4a6a8c" : "#628aac");
    }
    line(12, 8, 6, 13, "#a0c4dc");
    rect(8, 13, 13, 1, "#32485c");
  });
  // 軒先の青銅鐘
  const sw = Math.round(wave(f, 24) * 1.2);
  line(18, 14, 18 + sw * 0.5, 15, "#3a2418");
  part(() => {
    const x = 18 + sw;
    px(x, 16, "#f4d070");
    rect(x - 1, 17, 3, 2, "#c8882c");
    rect(x - 1, 19, 3, 1, "#8a5418");
    px(x - 1, 17, "#f4d070");
  });
  // 白煙
  for (let i = 0; i < 3; i++) {
    const k = ((f + i * 16) % 48) / 48;
    const x = 5 + Math.round(k * 4 + Math.sin(k * 7)), y = 4 - Math.round(k * 2);
    part(() => {
      rect(x, y, 2, 2, "#ffffff");
      if (k > 0.3) px(x + 2, y + 1, "#d4d0e4");
      px(x + 1, y + 1, "#d4d0e4");
    }, "#8c84a8");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return alpine_bell_foundry_barn_8bit;
},
function(){
const clockwork_gear_buckler_8bit = (() => {
  // 三連歯車の真鍮盾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const c = 11.5;
  part(() => {
    oval(c, c, 9, 9, "#b87830");
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      const r = Math.hypot(x - c, y - c);
      if (r <= 9.3 && r > 8 && x + y < 20) px(x, y, "#f4c468");
      if (r <= 9.3 && r > 8 && x + y > 28) px(x, y, "#7a4a1c");
    }
    oval(c, c, 7.3, 7.3, "#3a2416");
    oval(c, c, 6.6, 6.6, "#5c3c22");
  });
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    px(c + Math.cos(a) * 8, c + Math.sin(a) * 8, "#ffeaa0");
  }
  const gear = (x, y, off) => {
    part(() => {
      rect(x - 1, y - 1, 3, 3, "#ffc830");
      if ((Math.floor(f / 4) + off) % 2) {
        for (const i of [-2, 2]) for (const j of [-2, 2]) px(x + i, y + j, "#ffc830");
      } else {
        px(x - 2, y, "#ffc830"); px(x + 2, y, "#ffc830"); px(x, y - 2, "#ffc830"); px(x, y + 2, "#ffc830");
      }
      px(x - 1, y - 1, "#fff4b0"); px(x + 1, y + 1, "#c8841c");
      px(x, y, "#2a1610");
    }, "#1c0e08");
  };
  // 大歯車ひとつと小歯車ふたつを噛み合わせる
  part(() => {
    const a = f / 48 * Math.PI * 2;
    for (let n = 0; n < 8; n++) {
      const t = a + n * Math.PI / 4;
      px(9 + Math.cos(t) * 3.6, 10 + Math.sin(t) * 3.6, "#ffc830");
    }
    oval(9, 10, 2.3, 2.3, "#ffc830");
    px(8, 8, "#fff4b0"); px(7, 9, "#fff4b0"); px(10, 12, "#c8841c"); px(11, 11, "#c8841c");
    rect(8, 9, 3, 3, "#c8841c");
    px(9, 10, "#2a1610");
  }, "#1c0e08");
  gear(15, 9, 1);
  gear(13, 15, 0);
  // 流れる反射光
  const s = f % 24 * 2;
  for (let i = 0; i < 4; i++) {
    const x = s - 16 + i + 8, y = 8 - i;
    if (Math.hypot(x - c, y - c) < 9) dot(x, y, "#fffdf0");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return clockwork_gear_buckler_8bit;
},
function(){
const floating_water_chestnut_8bit = (() => {
  // ヒシの葉ロゼット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const c = 11.5;
  part(() => {
    oval(c, 12, 9, 8.6, "#2a86c8");
    oval(c, 11.5, 8.4, 7.8, "#48aee4");
  }, "#163a64");
  // 広がる波紋
  const k = (f % 24) / 24;
  for (let i = 0; i < 40; i++) {
    const t = i / 40 * Math.PI * 2;
    if (i % 5 < 3) px(c + Math.cos(t) * (6 + k * 3), 12 + Math.sin(t) * (5.4 + k * 2.8), "#b4ecff");
  }
  const leaves = [[11.5, 7], [6.5, 9.5], [16.5, 9.5], [6.5, 14.5], [16.5, 14.5], [11.5, 17]];
  leaves.forEach(([lx, ly], i) => {
    const y = Math.round(ly) + Math.round(wave(f, 24, i * 1.1) * 0.6), x = Math.floor(lx);
    part(() => {
      rect(x, y - 2, 2, 5, "#2c9434");
      rect(x - 1, y - 1, 4, 3, "#40b43c");
      rect(x - 2, y, 6, 1, "#40b43c");
      rect(x, y, 2, 1, "#c4f468");
      px(x, y - 1, "#8cdc4c"); px(x + 1, y + 1, "#1c7038");
    }, "#0c3424");
  });
  const by = Math.round(wave(f, 24) * 0.6);
  part(() => {
    rect(11, 9 + by, 2, 6, "#ffffff");
    rect(9, 11 + by, 6, 2, "#ffffff");
    rect(11, 11 + by, 2, 2, "#ffd428");
  }, "#2c6438");
  if (f % 16 < 6) dot(5, 6, "#ffffff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return floating_water_chestnut_8bit;
},
function(){
const mon_matchstick_knight_8bit = (() => {
  // マッチ騎士　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const b = f % 24 < 12 ? 0 : 1;
  // 縫い針の槍
  part(() => {
    line(18, 5 + b, 18, 19 + b, "#c8d4e8");
    px(18, 4 + b, "#ffffff"); px(18, 17 + b, "#585068");
  });
  // 白木の胴と脚
  part(() => {
    rect(9, 12 + b, 5, 6 - b, "#f4d8a0");
    rect(12, 12 + b, 2, 6 - b, "#d0a060");
    rect(9, 18, 2, 3, "#d0a060");
    rect(12, 18, 2, 3, "#b88448");
  });
  // 赤い燐頭の兜
  part(() => {
    oval(11.5, 8 + b, 4.2, 4, "#e02828");
    rect(8, 10 + b, 8, 2, "#a81424");
    px(9, 6 + b, "#ff8a78"); px(10, 5 + b, "#ff8a78"); px(9, 7 + b, "#ff8a78");
    rect(9, 10 + b, 6, 3, "#f8dca8");
    rect(10, 10 + b, 1, 2, "#251728"); rect(13, 10 + b, 1, 2, "#251728");
    px(9, 12 + b, "#f08078"); px(14, 12 + b, "#f08078");
    if (f >= 40 && f < 43) { px(10, 10 + b, "#f8dca8"); px(13, 10 + b, "#f8dca8"); }
  });
  // 灯る炎
  const fl = [0, 1, 0, -1][Math.floor(f / 3) % 4];
  part(() => {
    rect(11, 3 + b, 2, 2, "#ff8a14");
    px(11 + Math.max(0, fl), 2 + b, "#ff8a14");
    if (fl === 0) px(12, 2 + b, "#ffb428");
    px(11 + (fl > 0 ? 1 : 0), 4 + b, "#ffe860");
  }, "#8a2414");
  // 腕と画びょう盾
  part(() => { rect(15, 13 + b, 3, 2, "#f4d8a0"); });
  part(() => {
    oval(6.5, 15 + b, 3, 3, "#98a4bc");
    oval(6, 14.5 + b, 2, 2, "#d4deee");
    rect(6, 14 + b, 2, 2, "#5c6880");
    px(6, 14 + b, "#ffffff");
  });
  if (f % 24 < 5) dot(20, 3 + b, "#ffd428");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mon_matchstick_knight_8bit;
},
function(){
const narwhal_spiral_tusk_8bit = (() => {
  // 螺旋の一本牙　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const ax = 4.5, ay = 18.5, bx = 20, by = 3;
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
  const shine = (f % 24) / 24 * 1.4 - 0.1;
  part(() => {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const t = ((x - ax) * dx + (y - ay) * dy) / (len * len);
      const d = ((x - ax) * -dy + (y - ay) * dx) / len;
      const w = 2.7 * (1 - t) + 0.55;
      if (t < 0 || t > 1 || Math.abs(d) > w) continue;
      let c = d < -w * 0.25 ? "#fff6d8" : d > w * 0.35 ? "#b89868" : "#ecd8a8";
      const groove = ((t * len - d * 0.9) % 3.4 + 3.4) % 3.4;
      if (groove < 1) c = d < -w * 0.25 ? "#c8a870" : "#8c6a48";
      if (Math.abs(t - shine) < 0.09) c = d < w * 0.2 ? "#ffffff" : "#b8e8ff";
      px(x, y, c);
    }
    px(20, 3, "#fff6d8");
  });
  // 根元の北極海の皮膚と氷
  part(() => {
    oval(5, 18.5, 3, 2.4, "#566a8c");
    oval(4.5, 18, 2, 1.4, "#8098bc");
    px(3, 17, "#c4d8f0"); px(6, 19, "#32425c"); px(4, 20, "#32425c");
  });
  const k = f % 24;
  if (k >= 16) {
    const r = k < 20 ? 2 : 1;
    for (let i = 1; i <= r; i++) { dot(19 - i, 3, "#3cb0f0"); dot(20, 3 + i, "#3cb0f0"); }
  }
  for (let i = 0; i < 3; i++) if ((f + i * 16) % 48 < 12) dot([6, 18, 13][i], [6, 13, 18][i], "#58c4f4");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return narwhal_spiral_tusk_8bit;
},
function(){
const char_origami_lamp_maker_8bit = (() => {
  // 星形和紙灯の提灯職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const b = f % 48 >= 24 ? 1 : 0;
  // 作務衣の体
  part(() => {
    rect(7, 11 + b, 10, 7 - b, "#2c4484");
    rect(6, 13 + b, 12, 4, "#2c4484");
    rect(8, 18, 3, 3, "#1e3060"); rect(13, 18, 3, 3, "#1e3060");
    line(9, 11 + b, 11, 14 + b, "#6c8cd0"); line(14, 11 + b, 12, 14 + b, "#6c8cd0");
  });
  // 顔と髪
  part(() => {
    rect(7, 4 + b, 10, 7, "#ffd8b4");
    rect(8, 11 + b, 8, 1, "#ffd8b4");
    rect(7, 3 + b, 10, 3, "#4a2c20");
    rect(8, 2 + b, 8, 1, "#4a2c20");
    rect(7, 6 + b, 1, 2, "#4a2c20"); rect(16, 6 + b, 1, 2, "#4a2c20");
    px(9, 6 + b, "#4a2c20"); px(13, 6 + b, "#4a2c20");
    px(9, 3 + b, "#8a5a38"); px(10, 3 + b, "#8a5a38");
    // にっこり目と口
    px(9, 8 + b, K); px(10, 7 + b, K); px(14, 8 + b, K); px(13, 7 + b, K);
    px(8, 9 + b, "#ff9a8c"); px(15, 9 + b, "#ff9a8c");
    rect(11, 10 + b, 2, 1, "#b83c48");
  });
  // 明滅する星の和紙灯
  const glow = wave(f, 24);
  const Y = glow > 0.4 ? "#ffe468" : glow > -0.4 ? "#ffc83c" : "#ffa428";
  part(() => {
    art(8, 12, [
      "...WW...",
      "..WYYW..",
      "WWYOOYWW",
      ".WYOOYW.",
      "..WYYW..",
      ".WYWWYW.",
      ".WW..WW."
    ], { W: "#fffaf0", Y: Y, O: glow > 0 ? "#fffbd8" : "#ff8a20" });
  }, "#8a3c14");
  // 両手
  part(() => { rect(6, 15 + b, 2, 2, "#ffd8b4"); });
  part(() => { rect(16, 15 + b, 2, 2, "#ffd8b4"); });
  if (glow > 0.3) { dot(4, 12, "#ff9c1c"); dot(19, 12, "#ff9c1c"); dot(3, 17, "#ffb830"); dot(20, 17, "#ffb830"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return char_origami_lamp_maker_8bit;
},
function(){
const leather_edge_beveler_8bit = (() => {
  // ヘリ落とし　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const s = Math.round(wave(f, 48) * 1.5);
  // 革の帯
  part(() => {
    rect(2, 17, 19, 4, "#b86c30");
    rect(2, 17, 19, 1, "#f0b468");
    rect(2, 20, 19, 1, "#70381c");
    for (let x = 3; x < 20; x += 2) px(x, 19, "#f4d8a4");
  });
  // 銀鋼の軸とV字刃
  part(() => {
    line(8 + s, 14, 14 + s, 8, "#c0cce0");
    line(9 + s, 14, 15 + s, 8, "#78849c");
    px(8 + s, 13, "#ffffff"); px(7 + s, 14, "#e8f0ff"); px(7 + s, 15, "#c0cce0"); px(6 + s, 16, "#e8f0ff");
    px(9 + s, 15, "#c0cce0"); px(9 + s, 16, "#78849c");
  });
  // 丸い木柄
  part(() => {
    oval(16 + s * 0.6, 6, 3.1, 3.1, "#9a5424");
    line(14 + s, 8, 15 + s, 7, "#9a5424");
    oval(15.3 + s * 0.6, 5.2, 1.8, 1.8, "#c87c38");
    px(15 + Math.round(s * 0.6), 4, "#ffd498");
    px(18 + Math.round(s * 0.6), 7, "#5c2c14"); px(17 + Math.round(s * 0.6), 8, "#5c2c14");
  });
  part(() => { line(13 + s, 8, 15 + s, 10, "#f0c450"); });
  // くるりと巻く削り屑
  const curl = Math.floor(f / 6) % 4;
  part(() => {
    const x = 3 + s, y = 12;
    const ring = [[2, 3], [1, 3], [0, 2], [0, 1], [1, 0], [2, 0], [3, 1], [2, 2]];
    for (let i = 0; i < 5 + curl; i++) if (ring[i]) px(x + ring[i][0], y + ring[i][1], i < 3 ? "#c8783c" : "#f4bc74");
  }, "#4a2010");
  if (f % 24 < 6) dot(11 + s, 9, "#3cb0f0");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return leather_edge_beveler_8bit;
}
]);

window.pixelBatch("9781-8bit",[
function(){
const tool_map_open_8bit = (() => {
  // 広げた世界地図　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { P: "#ffe7ae", p: "#c8944e", B: "#48aef2", G: "#62cc48" };
  const FOLD = { P: "#e8c584", p: "#a87636", B: "#2c86d0", G: "#3a9c3a" };
  const art = [
    ".PPPPPPPPPPPPPPPP.",
    "PBBBBBBBBBBBBBBBBp",
    "PBGGGBBBBBBGGGBBBp",
    "PGGGGGBBBBGGGGGGBp",
    "PBGGGGBBBBGGGGGBBp",
    "PBBBGBBBBBBGGBBBBp",
    "PBBBGGBBBBBGGGBBBp",
    "PBBBGGGBBBBBGBBBBp",
    "PBBBGGGBBBBBBBBBBp",
    "PBBBBGBBBBBBBBBBBp",
    "PBBBBGBBBBBBBBBBBp",
    "PBBBBBBBBBBBBBBBBp",
    ".pppppppppppppppp."
  ];
  const route = [[3, 3], [5, 5], [7, 7], [9, 6], [11, 5], [13, 3]];
  const compass = [[13, 7, "#e8323c"], [13, 8, "#fff6d8"], [12, 9, "#fff6d8"], [13, 9, "#ffc62e"], [14, 9, "#fff6d8"], [13, 10, "#fff6d8"], [13, 11, "#fff6d8"], [11, 9, "#fff6d8"], [15, 9, "#fff6d8"]];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const wl = Math.round(Math.sin(f * Math.PI / 12));
    const wr = Math.round(Math.sin(f * Math.PI / 12 + 2.2));
    const lift = x => x < 5 ? wl : x > 12 ? wr : 0;
    const L = [];
    const p = (x, y, c) => L.push([x + 3, y + 5 + lift(x), c]);
    art.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const k = row[x];
        if (k === ".") continue;
        p(x, y, x === 6 || x === 12 ? FOLD[k] : PAL[k]);
      }
    });
    compass.forEach(([x, y, c]) => p(x, y, c));
    const step = Math.floor(f / 4) % 8;
    route.forEach(([x, y], i) => p(x, y, i === step ? "#ffffff" : "#e8323c"));
    // 目的地の赤い印
    p(14, 3, "#e8323c"); p(13, 2, "#e8323c"); p(13, 4, "#e8323c");
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    return canvas;
  };
})();
return tool_map_open_8bit;
},
function(){
const tool_sleeping_bag_8bit = (() => {
  // 丸めた寝袋　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  // 左の断面（うず巻き）
  const cap = [
    "..ooo..",
    ".oOOOo.",
    "oOBBBOo",
    "OOOOOBO",
    "OBBBOBO",
    "OBOBOBO",
    "OBOBOBO",
    "OBOOOBO",
    "OBOOOBO",
    "oOBBBOo",
    ".oOOOo.",
    "..ooo.."
  ];
  const PAL = { O: "#ff9a22", o: "#d9621a", B: "#2f7fe6" };
  const rowColor = ["#ffd072", "#ffaa30", "#ff8a1a", "#ff8a1a", "#e0661a", "#56a8ff", "#2f7fe6", "#2f7fe6", "#2f7fe6", "#2467c8", "#1d4ea6", "#173c84"];
  const shine = { "#ffd072": "#fff3c8", "#ffaa30": "#ffe09a", "#ff8a1a": "#ffc870", "#e0661a": "#ffa050", "#56a8ff": "#c8e8ff", "#2f7fe6": "#8cc8ff", "#2467c8": "#6aaaf0", "#1d4ea6": "#4a86d4", "#173c84": "#3568b4" };

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 24;
    const hop = t >= 4 && t < 16 ? Math.round(Math.sin((t - 4) / 12 * Math.PI) * 2) : 0;
    const squash = t >= 16 && t < 19 ? 1 : 0;
    const top = 7 - hop;
    const Y = r => top + (squash && r <= 6 ? r + 1 : r);
    // 持ち手
    layer(p => {
      for (let x = 12; x <= 16; x++) p(x, Y(0) - 2, "#5c5478");
      p(12, Y(0) - 1, "#3a3350"); p(16, Y(0) - 1, "#3a3350");
    });
    const sweep = (f % 24) * 2 + 2;
    layer(p => {
      for (let r = 0; r < 12; r++) {
        for (let i = 0; i < 11; i++) {
          if (i === 10 && (r === 0 || r === 11)) continue;
          let c = rowColor[r];
          if (i + r === sweep || i + r === sweep + 1) c = shine[c];
          if (i === 10) c = r < 5 ? "#e0661a" : "#1d4ea6";
          // 黒いベルト2本
          if (i === 2 || i === 7) c = r < 2 ? "#8a83a8" : "#433b5c";
          if (i === 3 || i === 8) c = r < 2 ? "#5c5478" : "#2e2844";
          p(10 + i, Y(r), c);
        }
      }
      // 留め具
      p(12, Y(5), "#f4f6ff"); p(13, Y(5), "#c3c9de"); p(12, Y(6), "#c3c9de"); p(13, Y(6), "#8890ac");
      p(17, Y(5), "#f4f6ff"); p(18, Y(5), "#c3c9de"); p(17, Y(6), "#c3c9de"); p(18, Y(6), "#8890ac");
    });
    layer(p => {
      cap.forEach((row, r) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") p(2 + i, Y(r), PAL[row[i]]);
      });
    });
    if (f >= 18 && f < 30) {
      put(20, 4, "#ffffff");
      if (f >= 21 && f < 27) { put(19, 4, "#ffc62e"); put(21, 4, "#ffc62e"); put(20, 3, "#ffc62e"); put(20, 5, "#ffc62e"); }
    }
    return canvas;
  };
})();
return tool_sleeping_bag_8bit;
},
function(){
const tool_axe_woodcutter_8bit = (() => {
  // 薪割り斧　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { W: "#f0b45a", w: "#c57a2c", V: "#874818", h: "#9a96bc", D: "#565072", d: "#353050", S: "#e8eefc", s: "#a6b0d0", G: "#6a3624", g: "#a05a30" };
  const art = [
    "..........Ww......",
    ".......hhhWV...S..",
    "......hDDDWVh.sSS.",
    "......dDDDDDDDsSSS",
    ".......ddWwDDDsSSS",
    "........WwVdDDsSSS",
    ".......WwV...dsSSS",
    ".......WwV....sSS.",
    "......WwV......S..",
    "......WwV.........",
    ".....WwV..........",
    "....WwV...........",
    "....WwV...........",
    "...gGG............",
    "..gGG.............",
    ".WgGG.............",
    ".WwVV.............",
    "..VV.............."
  ];
  const edge = [[15, 1], [16, 2], [16, 3], [16, 4], [16, 5], [16, 6], [15, 7]];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bob = f >= 24 && f < 44 ? 1 : 0;
    const ox = 3, oy = 3 - bob;
    const L = [];
    art.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] !== ".") L.push([ox + x, oy + y, PAL[row[x]]]);
    });
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    // 刃先を走る反射
    const g = Math.floor((f - 6) / 3);
    if (g >= 0 && g < edge.length) {
      const [x, y] = edge[g];
      put(ox + x, oy + y, "#ffffff");
      put(ox + x - 1, oy + y, "#c8d0ee");
    }
    if (f >= 20 && f < 32) {
      const cx = ox + 16, cy = oy + 2, big = f >= 23 && f < 29;
      put(cx, cy, "#ffffff");
      put(cx - 1, cy, "#ffe27a"); put(cx + 1, cy, "#ffe27a"); put(cx, cy - 1, "#ffe27a"); put(cx, cy + 1, "#ffe27a");
      if (big) { put(cx, cy - 2, "#ffc62e"); put(cx + 2, cy, "#ffc62e"); }
    }
    return canvas;
  };
})();
return tool_axe_woodcutter_8bit;
},
function(){
const tool_handsaw_wood_8bit = (() => {
  // 大工ののこぎり　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#8a4a1c", h: "#c87c30", i: "#f2b05a", S: "#f6f9ff", s: "#bac6e0", m: "#8492b6", t: "#ced8ee", r: "#ffe27a" };
  const art = [
    ".............iii..",
    "...........iihhhi.",
    "..........ihhHHhhH",
    "........SShhH..HhH",
    "......SSsshhH..HhH",
    "....SSssssshrHHhhH",
    "..SSssssssshhhhhhH",
    "SSsssssssssshrhHH.",
    "sssssssssssshhHH..",
    "mmmmmmmmmmmm......",
    "ttt.ttt.ttt.......",
    ".t...t...t........"
  ];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const stroke = f % 16 < 8 ? 0 : 1;
    const glint = (f % 24) - 2;
    const L = [];
    art.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const k = row[x];
        if (k === ".") continue;
        let c = PAL[k];
        if (x < 12 && y >= 4 && "Ssmt".includes(k) && (x === glint || x === glint - 1)) c = "#ffffff";
        L.push([2 + stroke + x, 7 + y - Math.floor(x / 4), c]);
      }
    });
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    // 歯に沿って光る星
    if (glint >= 4 && glint <= 10) {
      const x = 2 + stroke + glint, y = 7 + 11 - Math.floor(glint / 4);
      put(x, y, "#ffffff"); put(x - 1, y, "#ffd23a"); put(x + 1, y, "#ffd23a"); put(x, y + 1, "#ffd23a");
    }
    // おがくず
    const d = f % 8;
    if (d < 5) put(11 + (stroke ? 2 : 0), 18 + Math.floor(d / 2), "#d89a50");
    const e = (f + 4) % 8;
    if (e < 5) put(15 - (stroke ? 1 : 0), 17 + Math.floor(e / 2), "#f0c078");
    return canvas;
  };
})();
return tool_handsaw_wood_8bit;
},
function(){
const tool_magnifying_blue_8bit = (() => {
  // 青い虫眼鏡　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bob = f >= 24 ? 1 : 0;
    // 首と白い持ち手
    layer(p => {
      for (let y = 12; y <= 19; y++) {
        for (let x = 12; x <= 19; x++) {
          const v = x - y, u = x + y;
          if (Math.abs(v) > 1 || u < 25 || (u > 37 && v !== 0)) continue;
          let c = v > 0 ? "#ffffff" : v === 0 ? "#e6eaf8" : "#a8b0d4";
          if (u < 30) c = v > 0 ? "#6e8cc8" : v === 0 ? "#4a66a4" : "#32467c";
          if (u >= 36) c = v > 0 ? "#58a8ff" : "#2064c8";
          p(x, y + bob, c);
        }
      }
    });
    // 青い枠とレンズ
    const sweep = f - 14;
    layer(p => {
      for (let y = 2; y <= 16; y++) {
        for (let x = 2; x <= 16; x++) {
          const dx = x - 9, dy = y - 9, d = Math.hypot(dx, dy);
          if (d > 7.3) continue;
          let c;
          if (d > 5.1) {
            c = dx + dy < -4 ? "#72c4ff" : dx + dy > 4 ? "#1a4cac" : "#2a80e6";
          } else {
            c = dx + dy > 2 && d > 3 ? "#98d4f4" : "#cdeeff";
            if ((dx === -3 && dy === -1) || (dx === -3 && dy === -2) || (dx === -2 && dy === -3) || (dx === -1 && dy === -3)) c = "#ffffff";
            if (dx + dy === sweep || dx + dy === sweep + 1) c = "#ffffff";
            else if (dx + dy === sweep + 3) c = "#ecfaff";
          }
          p(x, y + bob, c);
        }
      }
    });
    if (f >= 26 && f < 38) {
      put(18, 3, "#ffffff");
      if (f >= 29 && f < 35) { put(17, 3, "#58b4ff"); put(19, 3, "#58b4ff"); put(18, 2, "#58b4ff"); put(18, 4, "#58b4ff"); }
    }
    return canvas;
  };
})();
return tool_magnifying_blue_8bit;
},
function(){
const tool_brass_candlestick_8bit = (() => {
  // 真鍮の燭台灯り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { L: "#ffffff", W: "#fff4da", s: "#d6bc9c", E: "#fff09a", Y: "#ffc834", y: "#dc921c", b: "#985812", o: "#ff6a18", a: "#ffc62e", i: "#fff8cc" };
  const body = [
    "......LWWWs.......",
    "......LWWWs.......",
    "......LLWWs...EE..",
    "......LWWWs..E..Y.",
    "......LWLWs..Y...y",
    "..EEE.LWLWs.EY...y",
    ".EYYYYLWWWsYYYY.y.",
    "EYYyyyssssyyyyYYy.",
    "yYYYYEEEYYYYYYYy..",
    ".bbyyyyyyyyyybb...",
    "...bbbbbbbbbb....."
  ];
  const flames = [
    ["..o..", ".oo..", ".oao.", "oaiao", "oaiao", ".oao."],
    ["...o.", "..oo.", ".oao.", "oaaao", "oaiao", ".oao."],
    [".....", "..o..", ".oao.", "oaiao", "oiiao", ".aao."],
    [".o...", ".oo..", ".oao.", ".oiao", "oaiao", ".oao."]
  ];
  const order = [0, 1, 0, 2, 3, 0, 1, 2, 0, 3, 2, 0, 1, 0, 3, 2];
  const sparks = [[4, 4, 0], [16, 5, 5], [5, 9, 10], [15, 2, 13]];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(rows, ox, oy, edge) {
    const L = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] !== ".") L.push([ox + x, oy + y, PAL[row[x]]]);
    });
    for (const [x, y] of L) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    layer(body, 2, 9, K);
    put(10, 8, K); put(10, 9, "#8a6a58");
    layer(flames[order[Math.floor(f / 3)]], 8, 2, "#7a2410");
    // 炎の光の粒
    for (const [x, y, ph] of sparks) {
      const t = (f + ph) % 16;
      if (t < 6) put(x, y - (t > 2 ? 1 : 0), t < 3 ? "#ffd23a" : "#ff8a1c");
    }
    // 皿の照り返し
    const g = (f % 24) - 2;
    if (g >= 1 && g <= 12) { put(2 + g, 17, "#ffffff"); put(3 + g, 17, "#fff6b8"); }
    return canvas;
  };
})();
return tool_brass_candlestick_8bit;
},
function(){
const tool_stopwatch_red_8bit = (() => {
  // 赤いタイマー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const press = f % 24 >= 20 ? 1 : 0;
    // 上の押しボタンと横ボタン
    layer(p => {
      p(11, 4, "#c3c9de"); p(12, 4, "#8890ac");
      for (let x = 9; x <= 14; x++) {
        p(x, 2 + press, x < 11 ? "#ffa092" : "#ff5a50");
        if (!press) p(x, 3, x > 12 ? "#9e1228" : "#d42032");
      }
      p(17, 5, "#ff7a6a"); p(18, 5, "#e52836"); p(18, 6, "#9e1228"); p(17, 6, "#d42032");
    });
    layer(p => {
      for (let y = 4; y <= 21; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = x - 11.5, dy = y - 12.5, d = Math.hypot(dx, dy);
          if (d > 8.2) continue;
          let c = dx + dy < -5 ? "#ff7a6a" : dx + dy > 5 ? "#a41228" : "#e52836";
          if (d <= 6.3) c = "#8e0f24";
          if (d <= 5.8) c = dx + dy > 4 ? "#d6daee" : "#ffffff";
          p(x, y, c);
        }
      }
    });
    put(6, 9, "#ffd2c8"); put(7, 8, "#ffd2c8"); put(8, 7, "#ffd2c8");
    [[11, 8], [12, 8], [11, 17], [12, 17], [7, 12], [7, 13], [16, 12], [16, 13]].forEach(([x, y]) => put(x, y, "#70769a"));
    // 4コマごとに1目盛り進む針
    const a = -Math.PI / 2 + Math.floor(f / 4) * Math.PI / 6;
    for (let r = 0; r <= 4.6; r += 0.4) {
      put(Math.floor(12 + Math.cos(a) * r + 0.001), Math.floor(13 + Math.sin(a) * r + 0.001), K);
    }
    put(11, 12, "#e52836"); put(12, 12, "#e52836"); put(11, 13, "#a41228"); put(12, 13, "#e52836");
    if (press) { put(6, 2, "#ffb020"); put(7, 3, "#ffb020"); put(17, 2, "#ffb020"); put(16, 3, "#ffb020"); }
    return canvas;
  };
})();
return tool_stopwatch_red_8bit;
},
function(){
const tool_mail_letter_8bit = (() => {
  // 赤い封蝋の手紙　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw, edge) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    const sway = Math.cos(f * Math.PI / 24);
    const X = (x, y) => 3 + x + Math.round(sway * (6 - y) / 7);
    const Y = y => 5 + y + dy;
    layer(p => {
      for (let y = 0; y < 13; y++) {
        for (let x = 0; x < 17; x++) {
          const m = Math.min(x, 16 - x);
          const flap = Math.floor(m * 0.85);
          const fold = 12 - Math.floor(m * 0.7);
          let c = x < 8 ? "#ecca8c" : "#dfb676";
          if (y > fold) c = "#f7dca6";
          if (y === fold && y > flap) c = "#bc8c4e";
          if (y < flap) c = y === 0 ? "#ffffff" : "#fff5d4";
          if (y === flap) c = "#8a5a2c";
          if (y === 12) c = "#d4ac6c";
          p(X(x, y), Y(y), c);
        }
      }
    }, K);
    // 封蝋
    layer(p => {
      for (let j = -3; j <= 3; j++) {
        for (let i = -3; i <= 3; i++) {
          const d = Math.hypot(i, j);
          if (d > 3.2) continue;
          let c = d > 2.2 ? (i + j > 0 ? "#94101e" : "#d0202c") : "#e8323a";
          if ((Math.abs(i) === 1 && j === 1) || (i === 0 && j === 0)) c = "#b81824";
          if ((i === -2 && j === -1) || (i === -1 && j === -2)) c = "#ff9a8a";
          p(X(8 + i, 7 + j), Y(7 + j), c);
        }
      }
    }, "#5c0a1a");
    const g = Math.floor((f - 8) / 3);
    const path = [[-2, 0], [-2, -1], [-1, -2], [0, -2], [1, -2]];
    if (g >= 0 && g < path.length) {
      const [i, j] = path[g];
      put(X(8 + i, 7 + j), Y(7 + j), "#ffffff");
    }
    if (f >= 18 && f < 30) {
      const x = X(11, 4), y = Y(4);
      put(x, y, "#ffffff");
      if (f >= 21 && f < 27) { put(x - 1, y, "#ffc62e"); put(x + 1, y, "#ffc62e"); put(x, y - 1, "#ffc62e"); put(x, y + 1, "#ffc62e"); }
    }
    return canvas;
  };
})();
return tool_mail_letter_8bit;
},
function(){
const ui_search_blue_8bit = (() => {
  // 青い虫眼鏡検索　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const wx = f >= 12 && f < 36 ? 1 : 0;
    const wy = f >= 24 ? 1 : 0;
    // 太い青の持ち手
    layer(p => {
      for (let y = 11; y <= 19; y++) {
        for (let x = 11; x <= 19; x++) {
          const v = x - y, u = x + y;
          if (Math.abs(v) > 2 || u < 25 || (u > 36 && Math.abs(v) > 1)) continue;
          p(x + wx, y + wy, v > 0 ? "#6cbcff" : v === 0 || v === -1 ? "#2c82f4" : "#1844ac");
        }
      }
    });
    const beam = (f % 24) * 1.5 - 8;
    layer(p => {
      for (let y = 2; y <= 16; y++) {
        for (let x = 2; x <= 16; x++) {
          const dx = x - 9, dy = y - 9, d = Math.hypot(dx, dy);
          if (d > 7.3) continue;
          let c;
          if (d > 4.9) {
            c = dx + dy < -5 ? "#8ed2ff" : dx + dy > 4 ? "#1a52c0" : "#2c82f4";
          } else {
            c = dx + dy > 2 && d > 3 ? "#86c8f8" : "#b4e2ff";
            const b = Math.floor(beam);
            if (dx + dy === b || dx + dy === b + 1) c = "#ffffff";
            else if (dx + dy === b - 2) c = "#e4f6ff";
          }
          p(x + wx, y + wy, c);
        }
      }
    });
    put(5 + wx, 6 + wy, "#ffffff"); put(6 + wx, 5 + wy, "#ffffff");
    if (f >= 30 && f < 42) {
      put(19, 4, "#ffffff");
      if (f >= 33 && f < 39) { put(18, 4, "#ffc62e"); put(20, 4, "#ffc62e"); put(19, 3, "#ffc62e"); put(19, 5, "#ffc62e"); }
    }
    return canvas;
  };
})();
return ui_search_blue_8bit;
},
function(){
const ui_menu_hamburger_8bit = (() => {
  // 三本線メニュー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const normal = ["#8ad6ff", "#2f8cf0", "#2f8cf0", "#1a52b4"];
  const lit = ["#ffffff", "#8ed8ff", "#54b4ff", "#2674da"];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    [3, 10, 17].forEach((top, i) => {
      const t = (f - i * 8 + N) % N;
      const lift = t >= 1 && t < 6 ? 1 : 0;
      const wide = t >= 2 && t < 5 ? 1 : 0;
      const palette = t < 9 ? lit : normal;
      const x0 = 4 - wide, x1 = 19 + wide;
      const L = [];
      for (let r = 0; r < 4; r++) {
        for (let x = x0; x <= x1; x++) {
          if ((r === 0 || r === 3) && (x === x0 || x === x1)) continue;
          let c = palette[r];
          if (r === 1 && t < 9 && (x - x0 === t * 2 || x - x0 === t * 2 + 1)) c = "#ffffff";
          // 3本点灯後に流れる斜めの光
          const s = (f - 28) * 2 + 2;
          if (f >= 28 && f < 46 && (x + top + r === s || x + top + r === s + 1)) c = "#e4f6ff";
          L.push([x, top + r - lift, c]);
        }
      }
      for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
      for (const [x, y, c] of L) put(x, y, c);
      put(x0 + 2, top + 1 - lift, "#ffffff");
    });
    return canvas;
  };
})();
return ui_menu_hamburger_8bit;
}
]);

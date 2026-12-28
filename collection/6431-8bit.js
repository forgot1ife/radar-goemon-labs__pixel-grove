window.pixelBatch("6431-8bit",[
function(){
const glass_barometer_swan_8bit = (() => {
  // 白鳥形の晴雨計ガラス管  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#7da6cc","G":"#e6f7ff","b":"#1c66db","B":"#66c2ff","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const lvl = Math.round(Math.sin(t * Math.PI / 24) * 2);
    const swan = [
      "........GGG..",
      ".......gGGg..",
      ".........GG..",
      ".........BG..",
      ".........BG..",
      ".........BG..",
      ".........BG..",
      ".GG.....bGG..",
      "gGGGGGGGGGg..",
      "gGGGGGGGGGg..",
      ".gBBBBBBBg...",
      ".gBBBBBBBg...",
      "..bbbbbbb....",
      "..bbbbbbb...."
    ];
    paint(swan, 4, 3);
    dot(13, 7 - lvl, "B");
    dot(13, 6 - Math.max(0, lvl), "W");
    dot(6, 11, "W");

    return canvas;
  };
})();
return glass_barometer_swan_8bit;
},
function(){
const handheld_label_embosser_8bit = (() => {
  // カチッと打つ手動ラベル機  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#c42934","R":"#ff6961","d":"#232838","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const len = 1 + (Math.floor(t / 12) % 3);
    const body = [
      "..ddddddd..",
      ".dWWdWWdWd.",
      ".dddddddWd.",
      "RRRRRRRRRRR",
      "rrrrrrrrRrr",
      "..rrrrrr...",
      ".rrr..dd...",
      ".rr...dd..."
    ];
    paint(body, 2, 6);
    for (let i = 0; i < len + 1; i++) dot(13 + i, 9, i === 1 ? "d" : "W");

    return canvas;
  };
})();
return handheld_label_embosser_8bit;
},
function(){
const wooden_trail_signpost_8bit = (() => {
  // 山の分岐の道標ポール  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#8c5a32","W":"#d99e66","b":"#2b96ed","B":"#a6e4ff","g":"#429e40","y":"#ffd242"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const hop = t % 12 < 6 ? 0 : -1;
    const post = [
      ".....WW......",
      "wWWWWWWw.....",
      "WWWWWWWW.....",
      ".....WW......",
      ".....WWWWWWW.",
      ".....WWWWWWWw",
      ".....WW......",
      ".....WW......",
      "...gggggg...."
    ];
    paint(post, 4, 6);
    // Little blue songbird perched on right board!
    dot(14, 9 + hop, "y"); dot(15, 9 + hop, "B"); dot(16, 9 + hop, "b");
    dot(15, 10 + hop, "b"); dot(17, 8 + hop, "b");

    return canvas;
  };
})();
return wooden_trail_signpost_8bit;
},
function(){
const starry_lighthouse_cliff_8bit = (() => {
  // 星空と灯台の断崖夜景  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"n":"#14204a","N":"#263a73","r":"#cc3333","W":"#ffffff","y":"#ffe873","b":"#1e5294","c":"#2d2638"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const sw = Math.sin(t * Math.PI / 24) > 0;
    const sc = [
      "..nnnnnnnnnn..",
      ".nnWnnWnnnnnn.",
      ".nnrNNNNNNNNn.",
      "nnnyyyyyyyyNnn",
      "nnWNNNNNNNNnnn",
      "nnrNNNNNNNNnnn",
      "nnWNNNNNNNNnnn",
      "cccNbbbbbbbbnn",
      "ccccbbbbbbbbnn",
      "ccccbbbbbbbbnn",
      ".cccbbbbbbbb..",
      "..ccbbbbbb...."
    ];
    paint(sc, 3, 4);
    if (!sw) { dot(7, 7, "N"); dot(8, 7, "N"); dot(9, 7, "N"); }
    else { dot(13, 6, "y"); dot(14, 6, "W"); }

    return canvas;
  };
})();
return starry_lighthouse_cliff_8bit;
},
function(){
const glowing_mushroom_ledge_8bit = (() => {
  // 発光キノコの地下足場  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#293045","D":"#566182","b":"#1c7cd9","B":"#69dbff","W":"#ffffff","s":"#dce6f2"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (0), yi = Math.round(y) + (1);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const sh = [
      ".....BBBB.....",
      "...bBWWWWBb...",
      "..BBBssssBBB..",
      ".BBss.ss.ssBB.",
      "..ss..ss..ss..",
      "DDDDDDDDDDDDDD",
      ".dddddddddddd."
    ];
    paint(sh, 3, 9);
    const py = 7 - (t % 5);
    dot(8 + (t % 2), py, "W"); dot(13, py + 1, "B");

    return canvas;
  };
})();
return glowing_mushroom_ledge_8bit;
},
function(){
const knitted_pom_earflap_hat_8bit = (() => {
  // 耳当て付きぽんぽんニット帽  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#c42934","R":"#ff6961","w":"#d9d4cc","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const sw = Math.round(Math.sin(t * Math.PI / 18));
    const hat = [
      ".....WW.....",
      "....WWWW....",
      "...RRRRRR...",
      ".RWRRRRRRWR.",
      "RRWRRRRRRWRR",
      "RRRRRRRRRRRR",
      "WWWWWWWWWWWW",
      "wWWWWWWWWWWw",
      "RR........RR",
      "WW........WW",
      "ww........ww"
    ];
    paint(hat, 4, 3);
    dot(5 + sw, 14, "W"); dot(14 + sw, 14, "W");
    dot(5 + sw, 15, "R"); dot(14 + sw, 15, "R");
    dot(5 + sw, 16, "W"); dot(14 + sw, 16, "W");

    return canvas;
  };
})();
return knitted_pom_earflap_hat_8bit;
},
function(){
const salted_caramel_cocoa_8bit = (() => {
  // 塩キャラメル香るホットココア  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"m":"#8c5a3f","M":"#c99372","W":"#ffffff","k":"#e69422","K":"#ffd952","c":"#4a2418"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const mug = [
      "...WWW.....",
      "..WWKWKW...",
      ".WWkWWkWW..",
      ".cccccccc..",
      ".MMMMMMmmm.",
      ".MMMMMMmmMm",
      ".MMMMMMmm.m",
      ".MMMMMMmmm.",
      ".mmmmmmmmm.",
      "..mmmmmmm.."
    ];
    paint(mug, 4, 7);
    const sy = 5 - Math.floor((t % 24) / 8);
    dot(8, sy, "W"); dot(12, sy + 1, "W");

    return canvas;
  };
})();
return salted_caramel_cocoa_8bit;
},
function(){
const wooden_pecking_bird_8bit = (() => {
  // 首を振る木彫りキツツキ玩具  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#b8763a","W":"#f0c486","r":"#e0343a","d":"#232838","e":"#ffffff","m":"#9aa8bf"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const y = 5 + Math.floor((t % 18) / 3);
    paint(["r", "W", "W", "W", "W", "W", "W", "W", "W", "W", "W", "W", "w"], 8, 3);
    paint(["wwwww"], 6, 16);
    // Pecking woodpecker hopping down rod
    paint(["..r", "Wde", "..d"], 9, y);

    return canvas;
  };
})();
return wooden_pecking_bird_8bit;
},
function(){
const table_tennis_net_post_8bit = (() => {
  // 卓球台のピンと張るネット  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#23825c","G":"#4cc994","b":"#1f6ee0","w":"#d0d8e8","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const p = t / 36;
    const bx = Math.round(4 + (p < 0.5 ? p * 2 : (1 - p) * 2) * 12);
    const by = Math.round(10 - Math.abs(Math.sin(p * Math.PI)) * 6);
    paint([
      "bWWWWWWWWWWWWb",
      "b.w.w.w.w.w.wb",
      "bw.w.w.w.w.w.b",
      "b.w.w.w.w.w.wb",
      "GGGGGGGGGGGGGG",
      "gggggggggggggg"
    ], 3, 11);
    dot(bx, by, "W");

    return canvas;
  };
})();
return table_tennis_net_post_8bit;
},
function(){
const brass_star_mobile_8bit = (() => {
  // 真鍮の星が揺れる天井飾り  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#c48d29","G":"#ffe066","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const sw = Math.round(Math.sin(t * Math.PI / 24));
    dot(10, 3, "G"); dot(10, 4, "g");
    for (let x = 4; x <= 16; x++) dot(x, 5 + (x > 10 ? sw : -sw), "g");
    dot(4, 6 - sw, "g"); dot(4, 7 - sw, "G"); dot(4, 8 - sw, "W");
    dot(10, 9, "G"); dot(15, 10 + sw, "G"); dot(16, 12 + sw, "W");
    dot(7, 14 - sw, "G"); dot(12, 16 + sw, "G");

    return canvas;
  };
})();
return brass_star_mobile_8bit;
}
]);

window.pixelBatch("6401-8bit",[
function(){
const mini_thermal_camera_8bit = (() => {
  // 小型の赤外線サーモ機器  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"y":"#e0a21d","Y":"#ffd947","d":"#2c3245","l":"#647294","b":"#1d44a8","r":"#e03c28","o":"#ff8a1f","g":"#ffea54","W":"#ffffff"};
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
    const cam = [
      ".YYYYYYYYYYY...",
      "YbbbbbbbbbbYdd.",
      "YbbrooorbbbYdl.",
      "YbbrggorbbbYdW.",
      "YbbroorbbbbYdl.",
      "YbbbbbbbbbbYdd.",
      ".yyyyYYYYYYY...",
      "....ddddy......",
      "...dddd........",
      "...dddd........",
      "..yyyyy........"
    ];
    paint(cam, 3, 5);
    const hx = 7 + Math.round(Math.sin(t * Math.PI / 24));
    dot(hx, 8, "g"); dot(hx + 1, 8, "W"); dot(hx, 9, "o");

    return canvas;
  };
})();
return mini_thermal_camera_8bit;
},
function(){
const park_drinking_tap_8bit = (() => {
  // 公園の小さな手洗い蛇口柱  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#2d75bd","B":"#82d0ff","t":"#cfdceb","W":"#ffffff","m":"#e0a938","M":"#fff08a","w":"#3cb8ff","c":"#d9f8ff"};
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
    const tap = [
      "bBBBBBB........",
      "tWWWWWW........",
      "tWtWtWW..mM....",
      "tWWWWWmmMMMm...",
      "tWtWtW.....m...",
      "tWWWWWW........",
      "tWtWtWW........",
      "tWWWWWW........",
      "tWtWtWW........",
      "tWWWWWW........",
      "tWtWtWW........",
      "bBBBBBBBBBBBBBB",
      "tWtWtWtWtWtWtWt",
      "ttttttttttttttt"
    ];
    paint(tap, 3, 3);
    const ph = t % 4;
    for (let y = 8; y <= 14; y++) dot(14, y, (y + ph) % 2 === 0 ? "c" : "w");
    dot(13 + (ph % 2), 14, "W"); dot(15 - (ph % 2), 13, "c");

    return canvas;
  };
})();
return park_drinking_tap_8bit;
},
function(){
const sunlit_greenhouse_aisle_8bit = (() => {
  // 陽だまりの温室ガラス通路  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"s":"#b3e6f7","S":"#fffce0","i":"#3b5259","W":"#ffffff","g":"#2e7840","G":"#72d45e","p":"#c4633f","f":"#d9b589"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (-1);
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
    const room = [
      "....iiiiii....",
      "..iisSSiSSsii.",
      ".isSsSiSSSsSsi",
      ".iSsGiiSSiSsSi",
      "iSSsGgiSSisSSi",
      "iGSssssSSssSGi",
      "iGgssssSSssgGi",
      "ipGggffffggGpi",
      "iGpGffffffGpGi",
      ".ipGffffffGpi.",
      "..iiffffffii..",
      "....iiiiii...."
    ];
    paint(room, 4, 5);
    const dx = 8 + (t % 6);
    dot(dx, 9 + Math.floor((t % 12) / 4), "W");

    return canvas;
  };
})();
return sunlit_greenhouse_aisle_8bit;
},
function(){
const lava_stepping_stone_8bit = (() => {
  // 溶岩に浮かぶ黒曜の足場  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"o":"#29263d","O":"#5c5880","h":"#9e9ac2","l":"#c42b16","L":"#ff7d1c","y":"#ffe047"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (1);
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
    const bob = Math.round(Math.sin(t * Math.PI / 18));
    paint([
      "...hOOOOOOh...",
      ".OOOOOOOOOOOO.",
      ".oooooLoooooo.",
      "..oooLooooooo."
    ], 4, 9 + bob);
    paint([
      ".lLLLLyyLLLLl.",
      "llLLyyyyyyLLll",
      "..lllLLLLlll.."
    ], 4, 13);
    const sy = 8 - (t % 6);
    dot(6 + (t % 3), sy, "y"); dot(15 - (t % 2), 9 - ((t + 3) % 5), "L");

    return canvas;
  };
})();
return lava_stepping_stone_8bit;
},
function(){
const knit_cable_legwarmer_8bit = (() => {
  // 縄編み毛糸のレッグカバー  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#a68d70","m":"#d9c5a7","l":"#f7ebd4","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (-1);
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
    const b1 = t % 18 < 9 ? 0 : 1;
    const b2 = 1 - b1;
    const knit = [
      "lmlmlm",
      "mlWlmW",
      "dmlmld",
      "lWlmWl",
      "mldmlm",
      "WlmWlm",
      "dmlmld",
      "mlWlmW",
      "lmlmlm"
    ];
    paint(knit, 4, 6 + b1);
    paint(knit, 12, 7 + b2);

    return canvas;
  };
})();
return knit_cable_legwarmer_8bit;
},
function(){
const peach_oolong_iced_tea_8bit = (() => {
  // 白桃香る冷たい烏龍茶  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#89b4cc","G":"#e8faff","W":"#ffffff","t":"#a65018","T":"#f09e35","p":"#f5a6ad","P":"#ffe0e3"};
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

    const t = frame % 48;
    const bob = Math.round(Math.sin(t * Math.PI / 24));
    const glass = [
      ".P.........PPP.",
      ".ppgggggggPPPP.",
      ".gGWTTTTTTTpPg.",
      ".gGWTTTTTTTtpG.",
      ".gGWWTTTTTTTtG.",
      ".gGWTWTTTTTTtG.",
      ".gGWTPTWTTTTtG.",
      ".gGWTPTWTTTttG.",
      ".gGWtTTPtTTttG.",
      "..GTtTTPPttTG..",
      "..GTttttttttG..",
      "..GgGGGGGGGGg..",
      "...ggggggggg..."
    ];
    paint(glass, 3, 4);
    dot(8, 9 + bob, "W"); dot(11, 12 - bob, "P");
    if (t % 12 < 6) dot(17, 4, "W");

    return canvas;
  };
})();
return peach_oolong_iced_tea_8bit;
},
function(){
const tin_pop_boat_toy_8bit = (() => {
  // ろうそく走りのブリキ船  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#cc2c34","R":"#ff6961","w":"#f0f5fa","W":"#ffffff","b":"#2e8bc0","B":"#94dcff","m":"#e8b338"};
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

    const t = frame % 24;
    const bob = t % 6 < 3 ? 0 : 1;
    const boat = [
      "......m.......",
      "......R.......",
      "......r.......",
      "...wwbwwbw....",
      "...wwwwwww....",
      "mRRRRRRRRRRRR.",
      ".wwwwwwwwwww..",
      "..rrrrrrrrr..."
    ];
    paint(boat, 4, 6 + bob);
    for (let x = 3; x <= 18; x++) dot(x, 14, (x + t) % 3 === 0 ? "W" : "b");
    dot(3, 11 - (t % 4), "W"); dot(2, 9 - (t % 4), "B");

    return canvas;
  };
})();
return tin_pop_boat_toy_8bit;
},
function(){
const climbing_chalk_ball_8bit = (() => {
  // 白いチョーク玉と網袋  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#b8c0cf","l":"#dde3ed","W":"#ffffff","b":"#2b78cf","B":"#7ac8ff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 22 && yi >= 0 && yi < 22) {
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
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 36;
    const jmp = Math.round(Math.abs(Math.sin(t * Math.PI / 18)) * 2);
    const ball = [
      "...bBBBbb...",
      ".bbWllllWbb.",
      ".WlWWlWWlWW.",
      "WWlWWlWWlWWw",
      "WlWWlWWlWWww",
      "WWlWWlWWlWWw",
      "WlWWlWWlWWww",
      ".wWWlWWlWWW.",
      ".wwWWWWWWWw.",
      "..wwwwwwww.."
    ];
    paint(ball, 5, 7 - jmp);
    const pf = t % 6;
    dot(3 - (pf % 2), 11, "b"); dot(2, 9, "W");
    dot(18 + (pf % 2), 10, "W"); dot(19, 12, "b");

    return canvas;
  };
})();
return climbing_chalk_ball_8bit;
},
function(){
const porcelain_crane_rest_8bit = (() => {
  // 白磁の折り鶴かざり  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#b8c7db","l":"#e3ecf7","W":"#ffffff","b":"#75b8e3","B":"#2f6594"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (0), yi = Math.round(y) + (-1);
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
    const crane = [
      "...b........bW..",
      "...bl......Wbb..",
      "....bW....WWb...",
      "....bWW..WWl....",
      ".....WWbWWl.....",
      "..b..WWWWWl.....",
      ".bbWWWWWWWw.....",
      "bbllWWWWww......",
      "....wwwww......."
    ];
    paint(crane, 3, 7);
    if (t % 12 < 6) { dot(6, 7, "W"); dot(15, 7, "W"); }
    else { dot(10, 11, "b"); }

    return canvas;
  };
})();
return porcelain_crane_rest_8bit;
},
function(){
const bamboo_slit_drum_8bit = (() => {
  // 竹の切り込みスリット太鼓  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#2e6e36","B":"#66bf58","l":"#a8f078","k":"#1c291e","w":"#b8763a","W":"#ffe5a3","c":"#66ff94"};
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
    const hit = t < 6;
    const drum = [
      "..bllllllllBbb..",
      ".BllkllllkllBbb.",
      ".BllkkkkkkllBbb.",
      ".BbbbbbbbbbbBbb.",
      "..bbBBbbBBbbbb..",
      "...ww......ww..."
    ];
    paint(drum, 2, 10);
    // Tapping wooden mallet
    paint(["...w", "..w.", ".W.."], 12, hit ? 7 : 5);
    if (t < 16) { dot(7, 8, "c"); dot(10, 7, "c"); dot(13, 8, "l"); }

    return canvas;
  };
})();
return bamboo_slit_drum_8bit;
}
]);

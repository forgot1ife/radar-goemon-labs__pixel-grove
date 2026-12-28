window.pixelBatch("6441-8bit",[
function(){
const clay_water_whistle_8bit = (() => {
  // 水を入れて鳴らす陶器鳥笛  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#2e8c5b","G":"#6ed98a","t":"#bd6832","b":"#5ec9ff","W":"#ffffff"};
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

    const t = frame % 36;
    const bob = t % 12 < 6 ? 0 : 1;
    const bird = [
      "......GG...",
      ".....GGtW..",
      "...GGGGG...",
      "ttGGGGGG...",
      ".tttttgg..."
    ];
    paint(bird, 3, 9 + bob);
    const ny = 6 - Math.floor((t % 18) / 6);
    dot(15, ny, "b"); dot(16, ny - 1, "W");

    return canvas;
  };
})();
return clay_water_whistle_8bit;
},
function(){
const folded_gold_leaf_pack_8bit = (() => {
  // 和紙に挟む金箔の小束  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"p":"#5e3828","P":"#8a573d","g":"#e0a21c","G":"#ffdf52","W":"#ffffff"};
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
    const pack = [
      ".....GGgg.....",
      "....GGGGGGg...",
      "...GGGGGGGGg..",
      "..GGGGGGGGGGg.",
      ".pGGGGGGGGGGgg",
      "pPPGGGGGGGGgg.",
      "pPPGGGGGGGgg..",
      ".pPPGGGGGpp...",
      "..pPPpppPP....",
      "...pppppp....."
    ];
    paint(pack, 4, 5);
    dot(8 + (t % 5), 6 + (t % 4), "W");

    return canvas;
  };
})();
return folded_gold_leaf_pack_8bit;
},
function(){
const ceramic_garlic_grater_8bit = (() => {
  // 突起付きの陶器おろし小皿  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#1f52a3","B":"#75b5f0","w":"#d0dce8","W":"#ffffff","y":"#ffe680"};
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
    const dish = [
      "..bBBBBBBBBb..",
      ".BWWwWWwWWwWB.",
      "bWWwWyyyWwWWwb",
      "bWWWWyyyWWWWwb",
      ".BWWwWWwWWwWB.",
      "..bbBBBBBBbb.."
    ];
    paint(dish, 3, 8);
    if (t % 12 < 6) dot(8, 10, "W");
    else dot(14, 11, "W");

    return canvas;
  };
})();
return ceramic_garlic_grater_8bit;
},
function(){
const petal_wind_ribbon_8bit = (() => {
  // 花びらを纏う風の帯  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"e":"#36a882","E":"#8ef5c8","p":"#ff9eb8","W":"#ffffff"};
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
    const w = t % 6 < 3 ? 0 : 1;
    const pts = [[4,13],[6,11],[8,10],[10,9],[12,9],[14,10],[16,9],[18,8]];
    pts.forEach(([x, y], i) => {
      dot(x, y + (i % 2 === 0 ? w : -w), i % 3 === 0 ? "E" : "e");
    });
    dot(7 + (t % 6), 7, "p"); dot(12 + (t % 4), 13, "p"); dot(16, 11, "W");

    return canvas;
  };
})();
return petal_wind_ribbon_8bit;
},
function(){
const harbor_pilot_launch_8bit = (() => {
  // 港の水先案内ボート  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"o":"#d9531e","O":"#ff9e42","w":"#f0f6fc","b":"#2b82d9","B":"#a6e4ff","d":"#212636","W":"#ffffff"};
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

    const t = frame % 24;
    const bob = t % 6 < 3 ? 0 : 1;
    const boat = [
      "....d......",
      "...wOw.....",
      "..wwbbw....",
      "OOOOOOOOOO.",
      "dddddddddd.",
      ".oooooooo.."
    ];
    paint(boat, 5, 7 + bob);
    for (let x = 4; x <= 18; x++) dot(x, 14, (x + t) % 3 === 0 ? "W" : "b");
    dot(17, 12, "W"); dot(18, 13, "B");

    return canvas;
  };
})();
return harbor_pilot_launch_8bit;
},
function(){
const critical_hit_star_badge_8bit = (() => {
  // 会心の一撃の星バッジ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#cc242e","R":"#ff5247","g":"#ffd942","W":"#ffffff"};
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
    const big = t % 8 < 4;
    const star = [
      "....R....",
      ".r.RWR.r.",
      "..RgggR..",
      ".RgWWWgR.",
      "RWgWWWgWR",
      ".RgWWWgR.",
      "..RgggR..",
      ".r.RWR.r.",
      "....r...."
    ];
    paint(star, 6, 6);
    if (big) { dot(10, 3, "W"); dot(17, 10, "W"); dot(3, 10, "W"); dot(10, 17, "W"); }

    return canvas;
  };
})();
return critical_hit_star_badge_8bit;
},
function(){
const brick_kiln_pottery_8bit = (() => {
  // 煙突のあるレンガ陶芸窯  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#8c3b24","B":"#d46c44","d":"#2b2d3d","f":"#ff7018","F":"#ffe047","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (1);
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
    const flick = t % 6 < 3 ? "F" : "f";
    const kiln = [
      "...........BB..",
      "...........bb..",
      "...bBBBBbbbb...",
      "..bBBBBBBBBBB..",
      ".BBbddddbbbbb..",
      ".Bbbdffdbbbbb..",
      ".BbbdFFdbbbbb..",
      "dddddddddddddd."
    ];
    paint(kiln, 2, 8);
    dot(9, 13, flick);
    dot(13 + (t % 3), 5 - (t % 3), "W");

    return canvas;
  };
})();
return brick_kiln_pottery_8bit;
},
function(){
const jade_talisman_bell_8bit = (() => {
  // 翡翠と鈴の護身チャーム  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#cc2c34","R":"#ff6961","j":"#1e8c68","J":"#5cf2b8","g":"#ffd942","W":"#ffffff"};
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
    const sw = Math.round(Math.sin(t * Math.PI / 18));
    dot(10, 2, "R"); dot(8, 3, "R"); dot(9, 3, "r"); dot(11, 3, "r"); dot(12, 3, "R");
    dot(10, 4, "r");
    paint([
      "..JJWj..",
      ".JJJJJj.",
      "JJJJJJjj",
      ".jJJjjj.",
      "..jjjj.."
    ], 7 + sw, 6);
    paint([".g.", "gWg", ".g."], 13 + sw, 9);
    paint(["rrr", "RRR", "rRr", "r.r", "r.r"], 9 + sw, 11);

    return canvas;
  };
})();
return jade_talisman_bell_8bit;
},
function(){
const blue_morpho_chrysalis_8bit = (() => {
  // 宝石色の蝶のさなぎ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#6e4228","j":"#1e8c82","J":"#5cf2d6","g":"#ffd942","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (0), yi = Math.round(y) + (2);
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
    paint(["wwwwwwwwwwwwww"], 3, 4);
    dot(10, 5, "g"); dot(10, 6, "g");
    paint([
      "..JW..",
      ".gJJg.",
      "JJJJjj",
      ".JJjj.",
      "..jj..",
      "..j..."
    ], 8 + sw, 7);
    if (t % 12 < 6) dot(14 + sw, 10, "W");

    return canvas;
  };
})();
return blue_morpho_chrysalis_8bit;
},
function(){
const brass_plumb_bob_reel_8bit = (() => {
  // 真鍮の下げ振り糸巻き  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#c42934","R":"#ff6961","b":"#c48d29","B":"#ffe066","W":"#ffffff"};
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
    const sw = Math.round(Math.sin(t * Math.PI / 24) * 2);
    paint([
      "..RRR..",
      ".RRbRR.",
      "RRbBbRR",
      ".rrbrr."
    ], 7, 3);
    dot(10, 7, "W"); dot(10 + Math.round(sw * 0.5), 8, "W");
    dot(10 + sw, 9, "W"); dot(10 + sw, 10, "W");
    paint([
      ".BBBBb.",
      "BBBBbb.",
      ".BBbb..",
      ".BBb...",
      "..bb...",
      "..b...."
    ], 7 + sw, 11);

    return canvas;
  };
})();
return brass_plumb_bob_reel_8bit;
}
]);

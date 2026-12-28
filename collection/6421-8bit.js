window.pixelBatch("6421-8bit",[
function(){
const street_calligrapher_8bit = (() => {
  // 大筆を振るう路上の書家  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"h":"#231c2e","s":"#ebb08a","i":"#23468a","I":"#4a80db","W":"#ffffff","w":"#d9aa66","k":"#1c1824","g":"#ffe066"};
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
    const sw = Math.sin(t * Math.PI / 18) > 0 ? 1 : 0;
    const p = [
      "..hhhhh..",
      ".WWWWWWW.",
      ".sksssks.",
      "..sssss..",
      ".iiWiWii.",
      ".iIIWIIss",
      "..iiiii..",
      "..ii.ii.."
    ];
    paint(p, 3, 7);
    // Big swinging brush & golden light arc!
    dot(13, 9 - sw, "w"); dot(14, 11 - sw, "w"); dot(15, 13, "k");
    dot(16, 12, "g"); dot(17, 10, "W"); dot(17, 8, "g"); dot(16, 6, "W");

    return canvas;
  };
})();
return street_calligrapher_8bit;
},
function(){
const cloud_upload_arrow_8bit = (() => {
  // 雲へ昇る送信矢印ボタン  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"c":"#a8cbe3","W":"#ffffff","b":"#1f6ee0","B":"#66c2ff"};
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
    const ay = 12 - Math.floor((t / 36) * 5);
    const cloud = [
      ".....cWWWWc.....",
      "...ccWWWWWWcc...",
      "..cWWWWWWWWWWc..",
      ".cWWWWWWWWWWWWc.",
      "cWWWWWWWWWWWWWWc",
      "cWWWWWWWWWWWWWWc",
      ".cWWWWWWWWWWWWc.",
      "..cccccccccccc.."
    ];
    paint(cloud, 3, 5);
    paint([
      "..B..",
      ".BWW.",
      "BBbBB",
      ".bbb.",
      ".bbb.",
      ".bbb."
    ], 8, ay);
    if (t > 26) { dot(7, 4, "B"); dot(14, 4, "b"); }

    return canvas;
  };
})();
return cloud_upload_arrow_8bit;
},
function(){
const rolling_hedgehog_ball_8bit = (() => {
  // 丸まって覗くハリネズミ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"q":"#38241c","Q":"#855c44","h":"#e0c6a3","f":"#f2d8bc","k":"#1f1616","W":"#ffffff"};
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
    const tw = t % 6 < 3 ? 0 : 1;
    const hog = [
      "...h.q.h.q.h...",
      "..qQqqQqqQqQq..",
      ".hQqqQQQqqQhQ..",
      "hQQqqQQQQQqfff.",
      ".qQqqQQQQQffkff",
      ".hQqqQQQqqfffk.",
      "..qQqqqQQfffk..",
      "...h.q.h.ff...."
    ];
    paint(hog, 2, 6);
    dot(16, 11 + tw, "k");
    dot(14, 10, "W");

    return canvas;
  };
})();
return rolling_hedgehog_ball_8bit;
},
function(){
const baked_fig_tartlet_8bit = (() => {
  // 焼きいちじくの小さなタルト  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"t":"#b8722c","T":"#f5be60","f":"#4a183b","F":"#cc3d66","p":"#ff9ea8","g":"#49a64c","W":"#ffffff"};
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
    const tart = [
      "......fFFf......",
      "...fFfFppFfFf...",
      "..fFppFffFppFf..",
      ".fFFffFffFffFFf.",
      "..fFFfFFfFFfFF..",
      "TTTTTWWWWWWTggg.",
      "ttTtTtTtTtTtTtT.",
      ".ttttttttttttt.."
    ];
    paint(tart, 2, 6);
    dot(7 + (t % 8), 8, "W");

    return canvas;
  };
})();
return baked_fig_tartlet_8bit;
},
function(){
const cupped_listening_ear_8bit = (() => {
  // 音を聴く添え手と耳  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"h":"#2d2438","s":"#c98566","S":"#f5be9e","w":"#3cb8ff","W":"#e0f8ff"};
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
    const ear = [
      "hhSSSS....",
      "hSSsSSs...",
      "hSSsS.SS..",
      "hSSsS..S..",
      "hSSss..S..",
      ".SSSSSSS..",
      "..SSSSS..."
    ];
    paint(ear, 3, 7);
    const p = t % 12;
    if (p < 4) { dot(16, 8, "W"); dot(17, 10, "W"); dot(16, 12, "W"); }
    else if (p < 8) { dot(14, 9, "w"); dot(15, 10, "w"); dot(14, 11, "w"); }
    else { dot(13, 10, "W"); }

    return canvas;
  };
})();
return cupped_listening_ear_8bit;
},
function(){
const digital_pill_timer_8bit = (() => {
  // 飲み忘れ防止の電子薬箱  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#2e8bc0","B":"#8ad4ff","w":"#d0dce8","W":"#ffffff","r":"#eb5768","y":"#ffd242","g":"#3be875","d":"#18783e"};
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
    const on = t % 12 < 6;
    const box = [
      "....BBBBBB....",
      "..BBWWWWWWBB..",
      ".BWrWWyyWWgWB.",
      ".BWrrWyyWggWB.",
      "BWWWWdggdWWWWB",
      "BWWWWdggdWWWWB",
      "BWggWWWWWWrrWB",
      ".BWgWWyyWWrWB.",
      ".bBWyyyyyyWBb.",
      "..bBWWWWWWBb..",
      "...bbbbbbbb..."
    ];
    paint(box, 4, 5);
    if (on) { dot(10, 9, "W"); dot(11, 9, "g"); dot(10, 10, "g"); dot(11, 10, "W"); }

    return canvas;
  };
})();
return digital_pill_timer_8bit;
},
function(){
const mini_waffle_ball_maker_8bit = (() => {
  // 丸型ベビーカステラ焼き機  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#c42934","R":"#ff6961","d":"#363b4f","c":"#e8a238","C":"#ffe073","W":"#ffffff"};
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
    const open = t % 24 < 12 ? 0 : 1;
    paint([
      ".RRRRRRRRRRRR.",
      "rRRRRRRRRRRRRr"
    ], 3, 5 - open);
    paint([
      "dCCcCCcCCcCCcd",
      "rRRRRRdRRRRRRr",
      "rrrrrrrrrrrrrr"
    ], 3, 11);
    if (open) { dot(8, 3, "W"); dot(12, 2, "W"); }

    return canvas;
  };
})();
return mini_waffle_ball_maker_8bit;
},
function(){
const wooden_ring_hook_toss_8bit = (() => {
  // 輪を掛ける木製フック遊び  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#1f52a3","B":"#58a3eb","g":"#ffd242","r":"#e0343a","R":"#ff8a80","s":"#f5ebdc","W":"#ffffff"};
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

    const t = frame % 48;
    const sw = Math.round(Math.sin(t * Math.PI / 24) * 3);
    const board = [
      "BBBBBBBBBBBB",
      "BbbbbbbbbbbB",
      "BbbbggggbbbB",
      "BbbbggggbbbB",
      "BbbbbbbbbbbB",
      "BbbbbbbbbbbB",
      ".bbbbbbbbbb.",
      "..bbbbbbbb..",
      "...bbbbbb...",
      ".....bb....."
    ];
    paint(board, 5, 3);
    dot(10, 2, "s"); dot(11, 2, "s");
    // Swinging crimson tossing ring
    paint([".RRR.", "R...r", "R...r", ".rrr."], 8 + sw, 12);
    if (sw === 0) { dot(6, 7, "W"); dot(15, 7, "g"); }

    return canvas;
  };
})();
return wooden_ring_hook_toss_8bit;
},
function(){
const folding_brass_magnifier_8bit = (() => {
  // 折りたたみ真鍮の携帯ルーペ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#b88226","B":"#ffe073","g":"#6ec4ff","G":"#e6faff","W":"#ffffff"};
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
    const lup = [
      "........BBBBBB..",
      ".......BGWWWWGB.",
      "......BGWWggGGGB",
      "......BgggGGGGGB",
      "......BgggggggGB",
      ".......BggggggB.",
      "...BBBBBBBBBBB..",
      "..BBBBbbBBBbb...",
      ".BBBBbbBBB......",
      "BBBBbb..........",
      ".bbbb..........."
    ];
    paint(lup, 3, 5);
    if (t % 12 < 6) { dot(11, 7, "W"); dot(12, 6, "W"); }
    else { dot(13, 9, "W"); }

    return canvas;
  };
})();
return folding_brass_magnifier_8bit;
},
function(){
const woven_tatami_stool_8bit = (() => {
  // い草編みの丸座椅子スツール  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#5e8232","G":"#a6cc5e","l":"#e0f59e","n":"#1c3b75","W":"#fffce0"};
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
    const stool = [
      "..nnnnnnnnnnn..",
      ".nGGllGGllGGln.",
      "nGlGGllGGllGGln",
      ".nnnnnnnnnnnnn.",
      ".ggGGggGGggGGg.",
      ".nnnnnnnnnnnnn."
    ];
    paint(stool, 3, 8);
    dot(6 + (t % 8), 9, "W");

    return canvas;
  };
})();
return woven_tatami_stool_8bit;
}
]);

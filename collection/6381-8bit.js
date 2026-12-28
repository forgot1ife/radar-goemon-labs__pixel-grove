window.pixelBatch("6381-8bit",[
function(){
const enamel_coffee_pot_8bit = (() => {
  // 青いホーローの細口ポット  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"n":"#142a59","b":"#2352a6","B":"#4c94eb","c":"#b3dcff","m":"#94a6bf","W":"#ffffff","s":"#dceeff","k":"#1c202e"};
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
    const pot = [
      "........WW......",
      "........mm......",
      ".....kkBBBBkk...",
      "....kbbbbbbbbk..",
      "..bb.cBBBBbbb...",
      ".b...cBBBBbb..b.",
      ".b...cBBBbbb..b.",
      ".b...cBBBbbb.b..",
      ".b...cBBBbbb.b..",
      "..bb.cBBBbbbbb..",
      "....nBBBBbbnn...",
      "....nnnnnnnnn..."
    ];
    paint(pot, 2, 6);
    if (Math.sin(t * Math.PI / 12) > 0.35) { dot(10, 5, "W"); dot(11, 6, "c"); }
    const sy = 5 - Math.floor((t % 24) / 8);
    dot(16 + (t % 2), sy, "s");
    dot(17, sy - 2, "W");

    return canvas;
  };
})();
return enamel_coffee_pot_8bit;
},
function(){
const electric_spark_chain_8bit = (() => {
  // 連なる蒼い電撃の弧  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#1d44a8","b":"#2c8eff","c":"#8ce6ff","W":"#ffffff"};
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
    const ph = Math.floor(t / 3) % 4;
    // Two glowing energy node orbs (chunky 4x4)
    paint([".cc.", "cWWc", "bWWb", ".bb."], 2, 12);
    paint([".cc.", "cWWc", "bWWb", ".bb."], 15, 5);
    // Dynamic jagged lightning chain with thick cyan/blue glow
    const bolts = [
      [[5,12],[7,10],[8,11],[10,9],[11,10],[13,8],[15,7]],
      [[5,12],[7,13],[9,10],[11,8],[12,9],[14,7],[15,7]],
      [[5,11],[7,9],[9,12],[11,9],[13,10],[14,7],[15,7]],
      [[5,13],[7,11],[9,9],[10,11],[12,9],[14,8],[15,7]]
    ];
    bolts[ph].forEach(([x, y], i) => {
      dot(x, y, i % 2 === 0 ? "W" : "c");
      dot(x, y + 1, "b");
      dot(x, y - 1, "d");
    });
    dot(6 + ph, 5, "b"); dot(14 - ph, 15, "b");
    dot(10, 4 + (ph % 2), "d"); dot(11, 16 - (ph % 2), "c");

    return canvas;
  };
})();
return electric_spark_chain_8bit;
},
function(){
const wooden_ore_cart_lamp_8bit = (() => {
  // ランタン付き鉱山トロッコ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#8a4c28","W":"#c98249","d":"#4f2918","i":"#4a536e","I":"#94a2bf","g":"#f2b824","G":"#fff280","o":"#ff8a24","e":"#ffffff"};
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
    const b = (t % 6 < 3) ? 0 : 1;
    const cart = [
      ".....GggGG......",
      "...ggGGgGGgg....",
      ".iIIIIIIIIIIII..",
      "..iWWdWWdWWdi.i.",
      "..iWWdWWdWWdi..i",
      "..iwwdwwdwwdi...",
      "..iiiiiiiiiii..."
    ];
    paint(cart, 1, 7 + b);
    // Glowing hanging brass lantern at front right
    dot(17, 12 + b, t % 8 < 4 ? "e" : "G");
    dot(17, 13 + b, "o");
    dot(17, 11 + b, "g");
    // Two spinning iron wheels
    paint(["Ii", "iI"], 4, 14);
    paint(["Ii", "iI"], 10, 14);
    if (t % 12 < 6) { dot(4, 14, "I"); dot(11, 15, "I"); }
    else { dot(5, 14, "I"); dot(10, 15, "I"); }
    if (t % 16 < 8) dot(8, 5 + b, "e");

    return canvas;
  };
})();
return wooden_ore_cart_lamp_8bit;
},
function(){
const shield_charge_orb_8bit = (() => {
  // 青い盾エネルギー玉  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"s":"#6e7c99","S":"#dce6f5","d":"#0d1d42","b":"#1a5cd9","B":"#3cb8ff","c":"#a3ebff","W":"#ffffff"};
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
    const fill = 0.25 + 0.68 * (0.5 + 0.5 * Math.sin((t / 48) * Math.PI * 2 + 0.6));
    const bezel = [
      "....sSSSSs....",
      "..sSddddddSs..",
      ".sSddddddddSs.",
      ".sddddddddddS.",
      "sSddddddddddSs",
      "sSddddddddddSs",
      "sSddddddddddSs",
      "sSddddddddddSs",
      ".sddddddddddS.",
      ".sSddddddddSs.",
      "..sSddddddSs..",
      "....sSSSSs...."
    ];
    paint(bezel, 4, 5);
    const waterY = Math.round(16 - fill * 10);
    for (let y = waterY; y <= 15; y++) {
      for (let x = 6; x <= 15; x++) {
        if (Math.hypot(x - 10.5, y - 10.5) < 4.9) {
          dot(x, y, y === waterY ? "c" : y < 12 ? "B" : "b");
        }
      }
    }
    if (fill > 0.58) {
      paint(["WWW", "WBW", ".W."], 9, 9);
    }
    dot(7, 7, "W");

    return canvas;
  };
})();
return shield_charge_orb_8bit;
},
function(){
const brass_dome_observatory_8bit = (() => {
  // 真鍮ドームの小さな天文小屋  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"s":"#7a7582","S":"#c2bcc9","d":"#4a4654","b":"#a6823c","B":"#f0cc69","v":"#4c8f7a","w":"#6e3d21","y":"#ffe073","W":"#ffffff"};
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
    const pan = Math.round(Math.sin(t * Math.PI / 24));
    const base = [
      "....bBBBBb....",
      "..bBvvBBvBBb..",
      ".bBBBBBBBBBBb.",
      ".bBBBBBBBBBBb.",
      "bBBBBBBBBBBBBb",
      ".bBBBBBBBBBBb.",
      ".SSSSsSSSSsSS.",
      ".SssSSssSSssS.",
      ".SySsswwssSyS.",
      ".SSSsswwssSSS.",
      ".dddsswwssddd.",
      "dddddddddddddd"
    ];
    paint(base, 4, 6);
    // Dome slit & peeking brass telescope
    dot(12 + pan, 7, "d"); dot(12 + pan, 8, "d"); dot(12 + pan, 9, "d");
    dot(13 + pan, 6, "B"); dot(14 + pan, 5, "v");
    dot(10, 5, "B"); dot(10, 4, "W");
    if (t % 16 < 8) { dot(4, 4, "W"); dot(18, 6, "y"); }
    else { dot(5, 5, "y"); dot(17, 4, "W"); }

    return canvas;
  };
})();
return brass_dome_observatory_8bit;
},
function(){
const feather_throwing_dart_8bit = (() => {
  // 羽根飾りの軽量投げ矢  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"s":"#899bb8","S":"#dce8f7","W":"#ffffff","b":"#cfa042","r":"#bf2834","R":"#ff6961","c":"#c2f0ff"};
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

    const t = frame % 24;
    const shift = t % 4 < 2 ? 0 : 1;
    const dart = [
      "............rRr",
      "...........RRrr",
      "..........rrRb.",
      ".........rrbrR.",
      "........rbbRrr.",
      ".......bb..Rr..",
      "......bb.......",
      ".....Sb........",
      "....SS.........",
      "...WS..........",
      "..WS...........",
      ".WS............",
      ".W.............",
      "W.............."
    ];
    paint(dart, 2, 3);
    // Crisp spinning shimmer streaks
    dot(5 + shift, 3, "c"); dot(6 + shift, 2, "W");
    dot(15 - shift, 16, "c"); dot(16 - shift, 15, "W");

    return canvas;
  };
})();
return feather_throwing_dart_8bit;
},
function(){
const glowing_firefly_moss_8bit = (() => {
  // 夜に光る苔の丸い石  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#212536","s":"#424a69","S":"#6a759e","m":"#26783a","M":"#5ec94a","l":"#bdff6e","g":"#ffd242","W":"#fffee0"};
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
    const stone = [
      ".....MMlMM....",
      "...MMlMMlMMM..",
      "..MlMMMMMMlMm.",
      ".mMMmMMMMmMMm.",
      ".dmmmmmmmmmmS.",
      ".dSsssssssssd.",
      ".dssssssssssd.",
      "..dssssssssd..",
      "...dddddddd..."
    ];
    paint(stone, 4, 9);
    // Rising glowing golden firefly light motes
    const f1 = Math.floor(t / 8) % 6;
    dot(6 + (f1 % 3), 8 - f1, f1 % 2 === 0 ? "W" : "g");
    dot(14 - (f1 % 2), 9 - ((f1 + 3) % 6), "g");
    dot(11, 7 - ((f1 + 1) % 5), "l");

    return canvas;
  };
})();
return glowing_firefly_moss_8bit;
},
function(){
const brass_pipe_cutter_8bit = (() => {
  // 金属管を切る真鍮カッター  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#a67426","B":"#ebc24d","c":"#bd5a33","C":"#f29563","s":"#94a2bf","W":"#ffffff","r":"#cc2c36","R":"#ff6961"};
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
    const rk = Math.round(Math.sin(t * Math.PI / 18));
    const cutter = [
      ".....cC.......",
      ".....cC.......",
      ".....cC.......",
      ".BBBBBBBBBBBB.",
      ".BbbbccbbBBBB.",
      ".BB.s..sW..B..",
      ".BB.s..s...B..",
      ".BBBBBBBBBBBB.",
      ".BbbbbbbBBBBb.",
      ".......ss.....",
      ".......ss.....",
      ".......ss.....",
      "..rRRRRRRRRr..",
      "..rrrrrrrrrr.."
    ];
    paint(cutter, 3 + rk, 3);
    if (t % 12 < 6) { dot(11 + rk, 8, "W"); dot(12 + rk, 9, "B"); }
    else { dot(10 + rk, 10, "W"); }

    return canvas;
  };
})();
return brass_pipe_cutter_8bit;
},
function(){
const paper_lantern_fox_8bit = (() => {
  // 提灯をかぶる子狐妖怪  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#d9d3d9","W":"#ffffff","d":"#362e45","r":"#cc3b31","p":"#f5a6ab","l":"#ffd45e","L":"#fff6c2","c":"#72d8ff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (-2);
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
    const blink = t === 22 || t === 23;
    const fox = [
      "....dddd......",
      "...WLLLLW.....",
      "..WLLllLLW....",
      "...WLLLLW.....",
      ".W..dddd..W...",
      ".pWWWWWWWWp...",
      "..WdWWWWdW....",
      "..WpWddWpW....",
      "...rrrrrr.....",
      "..WWlWWWWW....",
      "..WWWWWWWWw...",
      "...ww..ww....."
    ];
    paint(fox, 5, 6);
    // Fluffy white tail with cyan-tipped glow waving left
    dot(4 + sw, 14, "W"); dot(3 + sw, 13, "W"); dot(3 + sw, 12, "c"); dot(4 + sw, 12, "W");
    dot(4 + sw, 15, "w");
    if (blink) { dot(8, 12, "W"); dot(13, 12, "W"); dot(9, 12, "d"); dot(12, 12, "d"); }

    return canvas;
  };
})();
return paper_lantern_fox_8bit;
},
function(){
const street_origami_artist_8bit = (() => {
  // 折り紙を折る街角の職人  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"h":"#2d243b","s":"#ebb08a","k":"#1c1824","i":"#23468a","I":"#467cd9","W":"#ffffff","r":"#d93838","R":"#ff8a7a"};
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
    const fl = Math.round(Math.sin(t * Math.PI / 12));
    const person = [
      "...hhhhhh...",
      "..WWWWWWWW..",
      "..ssskksss..",
      "..sWssssWs..",
      "...ssssss...",
      ".iiWWiiWWii.",
      ".iIIWrrWIIs.",
      ".iIIIIIIIIss",
      "..rrrrrrrr..",
      "..iii..iii.."
    ];
    paint(person, 3, 6);
    // Hovering red origami crane above extended hand!
    const cr = [
      "R...R",
      ".rrr.",
      "r.r.."
    ];
    paint(cr, 14, 7 + fl);
    if (t % 12 < 6) dot(18, 6 + fl, "W");

    return canvas;
  };
})();
return street_origami_artist_8bit;
}
]);

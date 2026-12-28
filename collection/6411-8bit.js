window.pixelBatch("6411-8bit",[
function(){
const crushed_lapis_pigment_8bit = (() => {
  // 瑠璃色のラピス顔料小鉢  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"l":"#142f8c","L":"#2e6be0","c":"#66b8ff","g":"#ffe866","d":"#8ca0bd","D":"#dce6f2","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (-1);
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
      ".......c........",
      "......cLg.......",
      ".....cLLLc......",
      "....cLgLLLc.....",
      "...cLLLLLLlc....",
      "..cLLLLLLLLlc...",
      ".WWcLLgLLlLWWW..",
      "DWWWWlLLLLWWWWd.",
      ".ddddDDDDDDddd.."
    ];
    paint(dish, 2, 7);
    if (t % 12 < 6) { dot(10, 8, "W"); dot(8, 12, "W"); }
    else { dot(12, 11, "W"); }

    return canvas;
  };
})();
return crushed_lapis_pigment_8bit;
},
function(){
const wooden_lint_brush_8bit = (() => {
  // 豚毛の小さな洋服ほこり取り  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#a86434","W":"#eba860","d":"#4f2c1c","b":"#825538","l":"#d1b58e","e":"#ffffff"};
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
    const sw = Math.round(Math.sin(t * Math.PI / 9) * 2);
    const brush = [
      ".WWWWWWWWWW.",
      "WwwwwwwwwwwW",
      "dbdbdbdbdbdb",
      "dbdbdbdbdbdb",
      "dbdbdbdbdbdb",
      "lbdlbdlbdlbd"
    ];
    paint(brush, 5 + sw, 8);
    dot(3, 13, "e"); dot(18, 12, "e");
    dot(4 + (t % 2), 11, "e");

    return canvas;
  };
})();
return wooden_lint_brush_8bit;
},
function(){
const golden_shield_pulse_8bit = (() => {
  // 黄金結界の波動リング  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"g":"#d99614","G":"#ffd23b","l":"#fff28c","W":"#ffffff"};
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
    const p = t % 18;
    const core = [
      "..GGGGG..",
      ".GllllGG.",
      "GlWWWWlGG",
      "GlWWWWlGG",
      "GlWWWWlGG",
      ".GllllGG.",
      "..ggGGg.."
    ];
    paint(core, 6, 7);
    if (p < 9) {
      dot(5, 6, "G"); dot(16, 6, "G"); dot(5, 15, "G"); dot(16, 15, "G");
      dot(10, 4, "W"); dot(11, 17, "W");
    } else {
      dot(3, 10, "l"); dot(18, 10, "l"); dot(10, 3, "G"); dot(11, 18, "G");
    }

    return canvas;
  };
})();
return golden_shield_pulse_8bit;
},
function(){
const alpine_rail_handcar_8bit = (() => {
  // てこ漕ぎの線路保線トロッコ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#cc2c34","R":"#ff6961","w":"#d99552","i":"#4a536e","I":"#c2d0e6"};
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

    const t = frame % 24;
    const sw = Math.sin(t * Math.PI / 12) > 0 ? 1 : -1;
    // Seesaw T-handle lever pumping up/down across full 15px width!
    for (let x = 2; x <= 16; x++) {
      const y = 6 + Math.round(((x - 9) / 7) * sw);
      dot(x, y, "I");
    }
    dot(2, 6 - sw, "R"); dot(16, 6 + sw, "R");
    paint([
      "...RR...",
      "...rr...",
      "..rRRr..",
      "wwwwwwww",
      "rRRRRRRr",
      ".iI..iI.",
      ".Ii..Ii."
    ], 6, 8);
    dot(7, 14, t % 8 < 4 ? "I" : "i");
    dot(11, 14, t % 8 < 4 ? "i" : "I");

    return canvas;
  };
})();
return alpine_rail_handcar_8bit;
},
function(){
const buff_timer_badge_8bit = (() => {
  // 強化効果の残り時間枠  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#10285e","b":"#1d52b8","B":"#4296f5","c":"#a6e4ff","g":"#ffd242","W":"#ffffff"};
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
    for (let y = 4; y <= 17; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((x === 4 || x === 17) && (y === 4 || y === 17)) continue;
        if (y === 4 || y === 17 || x === 4 || x === 17) dot(x, y, "d");
        else dot(x, y, y < 10 ? "B" : "b");
      }
    }
    // Upward gleaming sword emblem
    paint([
      "..W..",
      ".WcW.",
      ".WcW.",
      ".WcW.",
      "ggWgg",
      "..g..",
      "..g.."
    ], 8, 7);
    // Sweeping white border timer spark
    const prog = Math.floor((t / 48) * 44);
    const ringPts = [];
    for (let x = 5; x <= 16; x++) ringPts.push([x, 4]);
    for (let y = 5; y <= 16; y++) ringPts.push([17, y]);
    for (let x = 16; x >= 5; x--) ringPts.push([x, 17]);
    for (let y = 16; y >= 5; y--) ringPts.push([4, y]);
    for (let i = 0; i <= prog && i < ringPts.length; i++) dot(ringPts[i][0], ringPts[i][1], "c");
    const h = ringPts[prog % ringPts.length];
    dot(h[0], h[1], "W");

    return canvas;
  };
})();
return buff_timer_badge_8bit;
},
function(){
const timber_apiary_hut_8bit = (() => {
  // 巣箱の並ぶ養蜂の木の小屋  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#754632","R":"#b37552","w":"#9e663b","y":"#e6a825","Y":"#ffe366","g":"#429e40","d":"#261a18","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (0), yi = Math.round(y) + (1);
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
    const hut = [
      "......RR......",
      "....RRRRrr....",
      "..RRRRRRRRrr..",
      ".RRRRRRRRRRrr.",
      "rrwwwwwwwwwwrr",
      "..wYYwYYwYYw..",
      "..wyydyydyyw..",
      "..wyywyywyyw..",
      ".gggggggggggg."
    ];
    paint(hut, 4, 8);
    // Two buzzing honeybees above roof!
    const bx1 = 6 + Math.round(Math.cos(t * Math.PI / 9) * 4);
    const bx2 = 15 - Math.round(Math.cos(t * Math.PI / 9) * 3);
    dot(bx1, 6, "Y"); dot(bx1 + 1, 6, "d"); dot(bx1, 5, "W");
    dot(bx2, 5, "Y"); dot(bx2 + 1, 5, "d"); dot(bx2, 4, "W");

    return canvas;
  };
})();
return timber_apiary_hut_8bit;
},
function(){
const obsidian_dagger_sheath_8bit = (() => {
  // 黒曜石の短剣と革鞘  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"o":"#2b1947","O":"#7d52cc","e":"#d8c2ff","W":"#ffffff","l":"#7a4224","L":"#bd7246","g":"#f0c442"};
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
    const d = Math.round((0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2)) * 2);
    // Drawn blade + hilt riding out upper-right
    paint([
      ".......e.",
      "......g..",
      "....gOgg.",
      "...OOe...",
      "..OOo...."
    ], 9 + d, 5 - d);
    // Fixed ornate leather scabbard
    paint([
      "....gg.",
      "...LLl.",
      "..LLl..",
      ".LLl...",
      "gll....",
      "gg....."
    ], 4, 11);
    if (d > 0) dot(14 + d, 7 - d, "W");

    return canvas;
  };
})();
return obsidian_dagger_sheath_8bit;
},
function(){
const sprouting_acorn_root_8bit = (() => {
  // 芽と根が伸びるどんぐり  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"c":"#5e3820","C":"#8c5a36","n":"#a35622","N":"#ebb05c","g":"#3ca638","G":"#a6ff69","r":"#f5ebdc","W":"#ffffff"};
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
    const sw = Math.round(Math.sin(t * Math.PI / 9));
    // Twin green sprout leaves wiggling
    paint([
      "GGG...GGG",
      "ggGg.gGgg",
      "..gg.gg.."
    ], 6 + sw, 3);
    // Chunky acorn cap + glossy nut + root
    paint([
      "..CCCCCC...",
      ".CcCCCCcC..",
      "CCnnnnnnCC.",
      "CcnNNNWWcC.",
      "CcnNNNNncC.",
      "CCnNNNNnCC.",
      ".CnnnnnnC..",
      "..cnnnnc...",
      "...rrrr....",
      "...rr......",
      "....rr....."
    ], 5, 6);

    return canvas;
  };
})();
return sprouting_acorn_root_8bit;
},
function(){
const copper_watering_rose_8bit = (() => {
  // 真鍮の細口シャワー注ぎ口  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"c":"#a84223","C":"#eb8d54","h":"#ffcca3","d":"#361c18","w":"#3cb8ff","W":"#e6fcff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (-2);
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
    const rose = [
      "hhh....",
      ".cCCc..",
      "..cChC.",
      "...cCdC",
      "...cCdd",
      "....Cd."
    ];
    paint(rose, 4, 6);
    // Falling water droplet streams!
    const p = t % 4;
    [[11,9],[13,11],[15,13],[10,12],[12,14],[14,16],[16,15]].forEach(([x,y],i)=>{
      dot(x + (p % 2), y + ((i + p) % 2), i % 2 === 0 ? "W" : "w");
    });

    return canvas;
  };
})();
return copper_watering_rose_8bit;
},
function(){
const lantern_moth_spirit_8bit = (() => {
  // 灯り羽の大きな月蛾精霊  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"j":"#3fa888","J":"#8ef5c8","g":"#ffd942","c":"#ffffff","k":"#1c2426"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-1), yi = Math.round(y) + (-2);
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
    const fl = Math.abs(Math.sin(t * Math.PI / 18)) > 0.5 ? 1 : 0;
    const moth = [
      "....g.....g...",
      "gg..c.....c..g",
      "JJJgJ.ckc.JgJJ",
      ".JJJJ.ccc.JJJ.",
      "..jjj.ccc.jjj.",
      "..jgJ..c..Jgj.",
      "...JJ.....JJ..",
      "...j.......j.."
    ];
    paint(moth, 4 + fl, 6);
    if (fl) { dot(8, 16, "g"); dot(13, 15, "c"); }
    else { dot(10, 17, "g"); dot(15, 16, "c"); }

    return canvas;
  };
})();
return lantern_moth_spirit_8bit;
}
]);

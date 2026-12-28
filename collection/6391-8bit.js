window.pixelBatch("6391-8bit",[
function(){
const split_screen_toggle_8bit = (() => {
  // 画面分割の切替アイコン  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"f":"#313d5e","F":"#596e9e","b":"#1f5ec9","B":"#4792ff","c":"#1fb5d4","C":"#75ebff","W":"#ffffff"};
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
    const div = Math.round(11 + Math.sin(t * Math.PI / 24) * 3.5);
    for (let y = 5; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        if ((x === 3 || x === 18) && (y === 5 || y === 16)) continue;
        if (y === 5 || y === 16 || x === 3 || x === 18) dot(x, y, y < 10 ? "F" : "f");
        else if (x === div) dot(x, y, "W");
        else if (x < div) dot(x, y, y === 7 ? "B" : "b");
        else dot(x, y, y === 7 ? "C" : "c");
      }
    }
    dot(div - 1, 10, "W"); dot(div + 1, 10, "W");
    dot(div - 1, 11, "W"); dot(div + 1, 11, "W");

    return canvas;
  };
})();
return split_screen_toggle_8bit;
},
function(){
const jumping_jerboa_mouse_8bit = (() => {
  // 長い尾で跳ねるトビネズミ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"f":"#ad7a4a","F":"#ebc691","c":"#fff3de","p":"#f5a6ab","k":"#261e26","W":"#ffffff"};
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

    const t = frame % 36;
    const u = t / 36;
    const lift = Math.round(Math.max(0, Math.sin(u * Math.PI * 1.18)) * 4);
    const body = [
      "......pp.pp.",
      "......Fp.Fp.",
      ".....FFFFFk.",
      "....FFFFFFc.",
      "...FFFFFcc..",
      "..fFfffff...",
      ".f...F..F..."
    ];
    paint(body, 6, 9 - lift);
    // Long arched tail tipped with black/white tuft
    dot(6, 14 - lift, "f"); dot(5, 13 - lift, "f"); dot(4, 12 - lift, "f");
    dot(4, 11 - lift, "f"); dot(3, 10 - lift, "k"); dot(2, 9 - lift, "W");
    // Hind jumping foot
    dot(8, 16, "p"); dot(9, 16, "F");
    dot(15, 11 - lift, "W");

    return canvas;
  };
})();
return jumping_jerboa_mouse_8bit;
},
function(){
const glazed_sweet_potato_8bit = (() => {
  // 飴がけ大学芋の小皿  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#2e4a73","D":"#c5d7e8","W":"#ffffff","p":"#9e3e14","o":"#e8821e","y":"#ffd242","s":"#1c1824"};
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
    const dish = [
      "......oyy......",
      "....oyyyysyo...",
      "...opoyoyopyo..",
      "..osoyyyoyyoyo.",
      ".dDDoyopopyoDDd",
      ".ddDDDDDDDDDDdd",
      "..dddddddddddd."
    ];
    paint(dish, 3, 9);
    // Moving glaze highlight sheen + rising steam
    const sx = 7 + (t % 8);
    dot(sx, 11, "W");
    const st = 7 - Math.floor((t % 24) / 8);
    dot(9, st, "W"); dot(12, st + 1, "D");

    return canvas;
  };
})();
return glazed_sweet_potato_8bit;
},
function(){
const flexing_calf_muscle_8bit = (() => {
  // 力強く伸びるふくらはぎ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"s":"#c47e60","S":"#f2b89b","h":"#ffe0c7","k":"#4a699e","K":"#9ab7e6"};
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

    const t = frame % 36;
    const flex = 0.5 - 0.5 * Math.cos((t / 36) * Math.PI * 2);
    const lift = Math.round(flex * 2);
    paint(["kKKKk"], 8, 4);
    const leg = [
      ".sSSSh.",
      "sSSsSh.",
      "sSSsSh.",
      "sSSShh.",
      ".ssSS..",
      "..sSS..",
      "..sSS..",
      "..sSh..",
      "..sSS.."
    ];
    paint(leg, 7 - (flex > 0.5 ? 1 : 0), 5);
    // Foot lifting onto tiptoe
    paint(["sSS", "SSSSS"], 8, 16 - lift);
    paint(["SSh"], 12, 16);
    if (flex > 0.6) { dot(5, 7, "h"); dot(5, 9, "h"); }

    return canvas;
  };
})();
return flexing_calf_muscle_8bit;
},
function(){
const pediatric_ear_bulb_8bit = (() => {
  // 小児科の赤い丸耳鏡ライト  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"r":"#c42b35","R":"#ff706a","s":"#7f8fa8","S":"#dce6f5","d":"#2c3145","y":"#ffe066","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-2), yi = Math.round(y) + (0);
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
    const lit = Math.sin(t * Math.PI / 18) > -0.1;
    const oto = [
      "..rRRRrr......",
      ".rRRRRRRrddd..",
      ".rRRRRRRrddd..",
      "..rRRRrr......",
      "...SSs........",
      "...SSs........",
      "...SRs........",
      "...SSs........",
      "...SSs........",
      "...sss........"
    ];
    paint(oto, 4, 5);
    if (lit) {
      dot(17, 6, "W"); dot(17, 7, "y");
      dot(18, 5, "y"); dot(19, 6, "W"); dot(18, 8, "y");
    } else {
      dot(17, 6, "y"); dot(17, 7, "d");
    }

    return canvas;
  };
})();
return pediatric_ear_bulb_8bit;
},
function(){
const countertop_egg_boiler_8bit = (() => {
  // 丸ドームの電気ゆで卵器  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"c":"#d98470","C":"#ffbaa3","g":"#8dcce8","G":"#e0f8ff","w":"#d9d4cc","W":"#ffffff","r":"#ff5247","d":"#4f5a70"};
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
    const cooker = [
      ".....CC.....",
      "..ggGGGGgg..",
      ".gGWgWWgWGg.",
      ".gWWgWWgWWg.",
      ".gwwgwwgwwg.",
      "cCCCCrCCCCCc",
      "cccccccccccc",
      ".dd......dd."
    ];
    paint(cooker, 5, 9);
    // Energetic white steam venting from top dome hole!
    const sy = 7 - Math.floor((t % 18) / 6);
    dot(10 + (t % 2), sy, "W");
    dot(11, sy - 1, "G");
    dot(10, sy - 2, "W");

    return canvas;
  };
})();
return countertop_egg_boiler_8bit;
},
function(){
const cup_and_ball_bilboquet_8bit = (() => {
  // 紐つき木製玉受けカップ  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#9e5d2e","W":"#e8a864","d":"#63371b","r":"#c42934","R":"#ff6961","s":"#f5ebdc","e":"#ffffff"};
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
    const p = t / 48;
    let bx, by;
    if (p < 0.58) {
      const q = p / 0.58;
      bx = Math.round(3 + q * 8);
      by = Math.round(10 - Math.sin(q * Math.PI) * 7);
    } else { bx = 11; by = 7; }
    // Wooden bilboquet cup & handle
    paint([
      "dWWWWWWd",
      ".WWWWww.",
      "..wWWd..",
      "...WW...",
      "...dd...",
      "...WW...",
      "...WW...",
      "..wWWd.."
    ], 9, 10);
    // Flexible string curving cleanly from stem base to red ball
    const mx = Math.round((bx + 12) / 2), my = Math.max(15, by + 5);
    dot(mx - 1, my - 1, "s"); dot(mx, my, "s"); dot(mx + 1, my - 1, "s");
    dot(bx + 1, by + 4, "s"); dot(12, 16, "s");
    // Chunky glossy red ball
    paint([
      ".RR.",
      "ReRR",
      "RRrr",
      ".rr."
    ], bx, by);
    if (p >= 0.56 && p <= 0.72) { dot(9, 6, "e"); dot(16, 6, "W"); }

    return canvas;
  };
})();
return cup_and_ball_bilboquet_8bit;
},
function(){
const brass_pencil_extender_8bit = (() => {
  // 真鍮の鉛筆延長ホルダー  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"b":"#b88226","B":"#ffe073","s":"#9aa8bf","S":"#eef5fc","r":"#d9383a","R":"#ff7d75","w":"#f0c492","k":"#2d3142","W":"#ffffff"};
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

    const t = frame % 40;
    const sh = Math.round(Math.sin(t * Math.PI / 20));
    const pen = [
      "............BB",
      "...........BBB",
      "..........bBB.",
      ".........bBB..",
      "........bBB...",
      ".......bBB....",
      "......SSs.....",
      ".....SRs......",
      "....RRr.......",
      "...RRr........",
      "..wwr.........",
      ".kw..........."
    ];
    paint(pen, 4, 5 + (sh > 0 ? 0 : 1));
    if (t % 12 < 6) dot(4, 15, "W");
    else dot(16, 6, "W");

    return canvas;
  };
})();
return brass_pencil_extender_8bit;
},
function(){
const nordic_stool_bench_8bit = (() => {
  // 北欧風の丸脚ウッドスツール  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#a67242","W":"#e8bc82","h":"#fff0cc","d":"#6e4726"};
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

    const t = frame % 40;
    const sw = Math.round(Math.sin(t * Math.PI / 20));
    const seat = [
      "...hWWWWWWh...",
      ".WWWWWWWWWWWW.",
      ".dddddddddddd."
    ];
    paint(seat, 4 + (sw > 0 ? 1 : 0), 6);
    paint([
      ".W..w....w..W.",
      ".W..w....w..W.",
      "WW.dddddddd.WW",
      "Wd..w....w..dW",
      "Wd..w....w..dW",
      "W...d....d...W",
      "d............d"
    ], 4, 9);
    dot(6 + (t % 8), 6, "h");

    return canvas;
  };
})();
return nordic_stool_bench_8bit;
},
function(){
const magnetic_compass_coil_8bit = (() => {
  // 電流計のコイルと方位針  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"c":"#b54524","C":"#f28c4e","d":"#6e2814","b":"#e6b83e","w":"#f5f8fc","s":"#7d8ca8","r":"#e0343a","y":"#7df4ff"};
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
    const swing = Math.max(0, Math.min(1, (t - 6) / 6, (34 - t) / 10));
    const coil = [
      ".....cCCCCCCCc..",
      "...cCCCwwwwwCCCc",
      "..cCCwwwwwwwwwCC",
      ".cCwwwwwwwwwwwCC",
      ".cCwwwwwwwwwwwCC",
      ".cCwwwwwwwwwwwCC",
      ".cCwwwwwwwwwwwCC",
      ".cCwwwwwwwwwwwCC",
      "..cCCwwwwwwwwwCC",
      "...cCCCwwwwwCCCc",
      "....dccCCCCCccd.",
      "..b.bbbbbbbbbbb.",
      ".bbbbbbbbbbbbbbb",
      ".ddddddddddddddd"
    ];
    paint(coil, 2, 4);
    // Needle snaps 90 degrees when energized!
    if (swing < 0.5) {
      dot(10, 6, "r"); dot(10, 7, "r"); dot(10, 8, "r"); dot(10, 9, "b"); dot(10, 10, "s"); dot(10, 11, "s");
    } else {
      dot(10, 9, "b"); dot(11, 9, "r"); dot(12, 9, "r"); dot(13, 9, "r"); dot(9, 9, "s"); dot(8, 9, "s"); dot(7, 9, "s");
      dot(4, 14, "y"); dot(15, 14, "y");
    }

    return canvas;
  };
})();
return magnetic_compass_coil_8bit;
}
]);

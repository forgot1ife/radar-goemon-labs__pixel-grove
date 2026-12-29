window.pixelBatch("7481-8bit",[
function(){
const ui_web_before_after_slider_8bit = (() => {
  // 前後比較スライダーUI（左・淡灰色／右・鮮やかな青空／丸つまみ往復）12fps・48コマ
  const S = 24, N = 48;
  const K = "#202436";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const temp = new Array(S * S).fill("");
  let cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
  }
  function part(fn, edge = K) {
    temp.fill("");
    cur = temp;
    fn();
    cur = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = main[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  function sceneColor(x, y, after) {
    // 小さな雲・太陽・丘のシンプルな風景
    const cloud1 = (x >= 6 && x <= 8 && y === 8) || (x === 7 && y === 7);
    const cloud2 = (x >= 15 && x <= 17 && y === 8);
    const sun = x >= 16 && x <= 17 && y >= 9 && y <= 10;
    const hillBack = y >= 13 + (x > 12 ? 0 : 1);
    const hillFront = y >= 15 - (x < 9 ? 1 : 0);

    if (hillFront) return after ? (y === 15 ? "#7ce063" : "#3da158") : (y === 15 ? "#aeb6c4" : "#8891a1");
    if (hillBack) return after ? "#52bd6a" : "#bcc4d1";
    if (sun) return after ? "#ffd84d" : "#dfe3eb";
    if (cloud1 || cloud2) return after ? "#ffffff" : "#f0f2f6";
    if (y <= 8) return after ? "#2d7ee0" : "#cfd5df";
    if (y <= 11) return after ? "#53a7f5" : "#dce1e9";
    return after ? "#94d4ff" : "#eaedf2";
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const splitX = Math.round(11.5 + Math.sin((f / N) * Math.PI * 2) * 4.5); // 7..16

    // 角丸の画像枠（左は淡灰色、右は鮮やかな青空）
    part(() => {
      for (let y = 5; y <= 18; y++) {
        for (let x = 3; x <= 20; x++) {
          if (!inRR(x, y, 3, 5, 20, 18, 2)) continue;
          const inside = x >= 4 && x <= 19 && y >= 6 && y <= 17;
          if (!inside) {
            px(x, y, y <= 6 ? "#ffffff" : (y >= 17 ? "#9ea8bd" : "#dce3ee"));
          } else {
            px(x, y, sceneColor(x, y, x > splitX));
          }
        }
      }
      // 中央仕切り線
      for (let y = 5; y <= 18; y++) {
        px(splitX, y, "#ffffff");
        if (splitX - 1 >= 4) px(splitX - 1, y, "#4f5b78");
      }
    }, K);

    // 左右矢印つきの丸いつまみ
    const ky = 11;
    part(() => {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) {
            px(splitX + dx, ky + dy, dy > 2 ? "#c2cfe3" : "#ffffff");
          }
        }
      }
      // くっきりした左右矢印 < >
      px(splitX - 2, ky, "#2b5e9c");
      px(splitX - 1, ky - 1, "#3b78bd");
      px(splitX - 1, ky + 1, "#3b78bd");
      px(splitX + 2, ky, "#1f6bc4");
      px(splitX + 1, ky - 1, "#2f8ef0");
      px(splitX + 1, ky + 1, "#2f8ef0");
    }, K);

    flush();
    return canvas;
  };
})();
return ui_web_before_after_slider_8bit;
},
function(){
const elephant_trunk_curl_8bit = (() => {
  // くるんと巻くゾウの長い鼻（深い皺・牙の付け根・器用に開く二つの指状突起）12fps・48コマ
  const S = 24, N = 48;
  const K = "#251e2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const temp = new Array(S * S).fill("");
  let cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
  }
  function part(fn, edge = K) {
    temp.fill("");
    cur = temp;
    fn();
    cur = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = main[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const ph = (f / N) * Math.PI * 2;
    const curl = 0.5 + 0.5 * Math.cos(ph); // 1 くるんと巻き上がり .. 0 前下へ伸び
    const openAmt = 1.0 - curl;

    // 鼻の背骨の曲線座標
    const segs = 13;
    const pts = [];
    let cx = 8.4, cy = 8.2;
    let ang = 1.08 - curl * 0.14;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const r = 3.2 * (1 - t * 0.54);
      pts.push({ x: cx, y: cy, ang, r });
      const step = 1.24 - curl * 0.12;
      ang += -(0.04 + curl * 0.24) * Math.pow(t, 0.9) - curl * 0.19 * Math.pow(t, 2.0);
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
    }

    // 左上の額と優しい瞳
    part(() => {
      for (let y = 3; y <= 11; y++) {
        for (let x = 3; x <= 9; x++) {
          const u = (x - 6) / 3.3, v = (y - 7.0) / 3.8;
          if (u * u + v * v > 1) continue;
          px(x, y, u + v < -0.3 ? "#c7c3d6" : (u + v < 0.35 ? "#9591a8" : "#646078"));
        }
      }
      px(6, 6, "#251e2c");
      px(5, 6, "#fffef8");
    }, K);

    // 皺を刻んだ灰色の長い鼻と、先端の二つの指状突起
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const R = Math.ceil(p.r);
        const crease = i >= 2 && i <= segs - 2 && i % 3 === 0;
        const nx = -Math.sin(p.ang), ny = Math.cos(p.ang);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            if (dx * dx + dy * dy > p.r * p.r) continue;
            const cross = (dx * nx + dy * ny) / (p.r || 1);
            let c = "#8f8ba3";
            if (crease && cross < 0.45) c = "#4b475e";
            else if (cross < -0.35) c = "#c7c3d6";
            else if (cross > 0.45) c = "#5d5970";
            px(p.x + dx, p.y + dy, c);
          }
        }
      }
      const tip = pts[pts.length - 1];
      const spread = 0.45 + openAmt * 0.45;
      const f1 = tip.ang - spread, f2 = tip.ang + spread;
      // 鼻先のピンクの鼻孔
      px(tip.x + Math.cos(tip.ang) * 0.8, tip.y + Math.sin(tip.ang) * 0.8, "#9c6274");
      // 上下二つの指状突起
      px(tip.x + Math.cos(f1) * 2.0, tip.y + Math.sin(f1) * 2.0, "#d2cfe0");
      px(tip.x + Math.cos(f1) * 1.1, tip.y + Math.sin(f1) * 1.1, "#b4b0c7");
      px(tip.x + Math.cos(f2) * 1.7, tip.y + Math.sin(f2) * 1.7, "#827e96");
    }, K);

    // 付け根から伸びる象牙色の牙
    part(() => {
      px(4, 10, "#fffdf2"); px(5, 10, "#fffdf2");
      px(5, 11, "#f0e1c2"); px(6, 11, "#fffdf2"); px(7, 12, "#fffdf2");
      px(6, 12, "#d8c39d"); px(8, 12, "#f0e1c2");
    }, K);

    flush();
    return canvas;
  };
})();
return elephant_trunk_curl_8bit;
},
function(){
const apothecaries_pill_roller_8bit = (() => {
  // 木製丸薬板（等間隔の深い真鍮溝・ころころ往復する白い丸薬）12fps・36コマ
  const S = 24, N = 36;
  const K = "#26161d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const temp = new Array(S * S).fill("");
  let cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    temp.fill("");
    cur = temp;
    fn();
    cur = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = main[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const roll = Math.sin((f / N) * Math.PI * 2);

    // 温かな木製の台座（上面と前面の厚み・真鍮金具）
    part(() => {
      rect(3, 8, 18, 9, "#a85a2d");
      rect(3, 8, 18, 1, "#de9152");
      rect(3, 16, 18, 1, "#e39b5e");
      rect(3, 17, 18, 2, "#6d331a");
      rect(3, 18, 18, 1, "#4a2113");
      // 真鍮の隅金具
      rect(3, 17, 2, 2, "#c9922c"); px(3, 17, "#fff0a8");
      rect(19, 17, 2, 2, "#a6741f"); px(20, 17, "#f5d470");
    }, K);

    // 等間隔に深い溝を刻んだ真鍮板（5本のくっきりした溝）
    const grooves = [5, 8, 11, 14, 17];
    for (let y = 9; y <= 15; y++) {
      for (let x = 4; x <= 19; x++) {
        const slot = (x - 4) % 3;
        let c = "#704914";
        if (slot === 0) c = "#f5d066"; // 溝を区切る明るい山
        else if (slot === 1) c = "#664012"; // 深い凹み
        else c = "#a87420";
        if (y === 9 && slot !== 0) c = "#4a2f0e";
        px(x, y, c);
      }
    }

    // 溝の上を揃ってころころ往復する白い丸薬
    const py = Math.round(12 + roll * 2.0);
    for (let i = 0; i < grooves.length; i++) {
      const gx = grooves[i];
      px(gx, py + 1, "#4a2d10");
      px(gx, py - 1, "#eef2f8");
      px(gx, py, "#ffffff");
      px(gx + 1, py, "#d8e0ed");
    }

    // 上部で連動して転がす木製ローラー棒
    const barY = 5 + Math.round(roll * 0.6);
    part(() => {
      rect(4, barY, 16, 2, "#c46f38");
      rect(4, barY, 16, 1, "#f0aa6e");
      rect(4, barY + 2, 16, 1, "#e6b848");
      px(3, barY + 1, "#874320");
      px(20, barY + 1, "#874320");
    }, K);

    // 丸薬のつや光
    if (f % 18 < 5) {
      const gx = f < 18 ? grooves[1] : grooves[3];
      px(gx, py - 1, "#ffffff");
    }

    flush();
    return canvas;
  };
})();
return apothecaries_pill_roller_8bit;
},
function(){
const tarot_spread_cloth_8bit = (() => {
  // 紫のベルベット布に扇状に並ぶ三枚のタロット占い札（中央が返って黄金の太陽紋様が輝く）12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1026";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const temp = new Array(S * S).fill("");
  let cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    temp.fill("");
    cur = temp;
    fn();
    cur = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = main[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function drawSideCard(cx, cy, tilt) {
    part(() => {
      for (let dy = -4; dy <= 4; dy++) {
        const sx = Math.round(dy * tilt);
        for (let dx = -2; dx <= 2; dx++) {
          const edge = Math.abs(dx) === 2 || Math.abs(dy) === 4;
          px(cx + dx + sx, cy + dy, edge ? "#f0c850" : "#1d265e");
        }
      }
      // 星柄
      px(cx, cy, "#ffd966");
      px(cx, cy - 2, "#f0c850");
      px(cx, cy + 2, "#f0c850");
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");

    // 金縁の深い紫色のベルベット布と隅の房
    part(() => {
      for (let y = 8; y <= 18; y++) {
        const pad = Math.round((18 - y) * 0.25);
        for (let x = 3 + pad; x <= 20 - pad; x++) {
          const rim = y === 8 || y === 18 || x === 3 + pad || x === 20 - pad;
          let c = rim ? "#f0c850" : ((x + y) % 3 === 0 ? "#6a34a6" : "#441d75");
          px(x, y, c);
        }
      }
      // 下端の厚みと金の房
      rect(3, 19, 18, 1, "#35155e");
      px(3, 19, "#ffd966"); px(20, 19, "#ffd966");
    }, K);

    // 左右に扇状に並ぶ裏面タロット札
    drawSideCard(6, 13, 0.2);
    drawSideCard(17, 13, -0.2);

    // 中央の一枚がくるりと表へ返り黄金の太陽紋様が輝く
    const cFlip = Math.cos((f / N) * Math.PI * 2);
    const front = cFlip >= 0;
    const hw = Math.max(0, Math.round(Math.abs(cFlip) * 3));
    const lift = cFlip > 0.25 ? -1 : 0;
    const cy = 11 + lift;

    part(() => {
      if (hw === 0) {
        rect(11, cy - 5, 1, 11, "#fff3b0");
        return;
      }
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -hw; dx <= hw; dx++) {
          const border = Math.abs(dx) === hw || Math.abs(dy) === 5;
          if (border) {
            px(11 + dx, cy + dy, dx + dy < 0 ? "#fff6cc" : "#d99e2e");
          } else if (front) {
            // クリーム色の表面と黄金の太陽紋様（文字なし）
            const r = Math.hypot(dx / Math.max(0.5, Math.abs(cFlip)), dy + 0.5);
            let c = "#fff6db";
            if (r < 0.8) c = "#fff9cc";
            else if (r < 1.6) c = "#f5a61e";
            else if (r < 2.6 && (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) c = "#ffd447";
            px(11 + dx, cy + dy, c);
          } else {
            // 紺色の星柄裏面
            let c = "#1d265e";
            if (dx === 0 && (dy === 0 || Math.abs(dy) === 2)) c = "#ffd966";
            px(11 + dx, cy + dy, c);
          }
        }
      }
    }, K);

    // 太陽札が表のときの小さな黄金きらめき
    if (front && cFlip > 0.45 && f % 12 < 5) {
      px(f < 24 ? 7 : 16, 6, "#fff8d4");
    }

    flush();
    return canvas;
  };
})();
return tarot_spread_cloth_8bit;
},
function(){
const smart_thermostat_dial_8bit = (() => {
  // 壁掛けスマート温調ダイヤル（銀色リング・黒い円形画面・青から橙へ移り変わる光環）12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e2030";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const temp = new Array(S * S).fill("");
  let cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
  }
  function part(fn, edge = K) {
    temp.fill("");
    cur = temp;
    fn();
    cur = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
  }
  function lerpHex(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = main[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const CX = 11.5, CY = 11.0;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const warmth = 0.5 - 0.5 * Math.cos((f / N) * Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 6);
    const ringCol = lerpHex([56, 184, 255], [255, 134, 42], warmth);
    const ringHi = lerpHex([184, 240, 255], [255, 232, 148], warmth);
    const rimTint = lerpHex([100, 165, 220], [228, 138, 92], warmth);

    // 壁掛け本体下段の丸み厚み
    part(() => {
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          if (Math.hypot(x - CX, y - (CY + 0.8)) <= 8.5) px(x, y, "#42495e");
        }
      }
    }, K);

    // 銀色の金属リングと黒い円形画面
    const startAng = 2.35;
    const sweepMax = 3.5 + warmth * 1.2;
    const tipAng = startAng + sweepMax;

    part(() => {
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > 8.4) continue;
          if (r >= 6.5) {
            const lit = (-dx - dy) * 0.14;
            if (r < 7.0) px(x, y, rimTint);
            else if (lit > 0.72) px(x, y, "#eef4fc");
            else if (lit > 0.08) px(x, y, "#d4dceb");
            else if (lit > -0.5) px(x, y, "#9ea9bd");
            else px(x, y, "#647087");
          } else {
            let c = r < 4.2 ? "#141824" : "#0b0e17";
            // 外周の青い光環がくるりと温かな橙色へ移り変わり脈打つ
            if (r >= 4.7 && r <= 6.2) {
              let rel = Math.atan2(dy, dx) - startAng;
              while (rel < 0) rel += Math.PI * 2;
              while (rel >= Math.PI * 2) rel -= Math.PI * 2;
              if (rel <= 4.72) {
                if (rel <= sweepMax) {
                  c = (pulse > 0.55 || rel > sweepMax - 0.6) ? ringHi : ringCol;
                } else {
                  c = "#232a40";
                }
              }
            }
            px(x, y, c);
          }
        }
      }

      // 先端の白い目盛り点
      const tx = Math.round(CX + Math.cos(tipAng) * 5.4);
      const ty = Math.round(CY + Math.sin(tipAng) * 5.4);
      px(tx, ty, "#ffffff");

      // 中央のシンプルな記号（文字・数字なし：冷房の雪星／暖房の炎しずく）
      if (warmth < 0.5) {
        px(11, 11, "#ffffff"); px(12, 11, ringHi);
        px(11, 10, ringCol); px(12, 12, ringCol);
        px(10, 11, ringCol); px(13, 11, ringCol);
        px(11, 12, ringHi);
      } else {
        px(11, 10, ringHi);
        px(11, 11, "#fff9c8"); px(12, 11, ringCol);
        px(11, 12, ringCol); px(12, 12, ringCol);
        px(10, 12, ringCol);
      }
    }, K);

    flush();
    return canvas;
  };
})();
return smart_thermostat_dial_8bit;
},
function(){
const charcoal_stick_box_8bit = (() => {
  // デッサン用の黒い木炭棒が入った紙箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  const C = {
    p0: "#6e593d", p1: "#917755", p2: "#b89c72", p3: "#d4bd95", p4: "#e8d5b0", p5: "#f5ead0",
    in0: "#423426", in1: "#5e4b36",
    lb0: "#9e8f76", lb1: "#ebe1cc",
    c0: "#14111a", c1: "#272330", c2: "#464054", c3: "#6c647d", c4: "#948ca6", c5: "#bfb8cf",
    d0: "#221d2b", d1: "#463f54", d2: "#6b627a",
    tr: "#4f3e2c", tw: "#c7baa1"
  };

  function stick(idx, slide, hero) {
    const offX = (idx - 2) * 2.2;
    const offY = (idx - 2) * 0.45;
    const tx = 11.5 + offX - slide * 0.45;
    const ty = 7.4 + offY + slide * 0.78;
    const bx = 8.0 + offX - slide * 0.45;
    const by = 15.2 + offY + slide * 0.78;
    const steps = 12;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = Math.round(tx + (bx - tx) * u);
      const cy = Math.round(ty + (by - ty) * u);
      const knot = (idx % 2 === 0 && s === 4) || (idx % 2 === 1 && s === 8);
      if (hero) {
        px(cx - 1, cy, knot ? C.c5 : C.c4);
        px(cx, cy, knot ? C.c0 : C.c2);
        px(cx + 1, cy, C.c0);
      } else {
        // 各棒の明るい縁と暗い溝で5本がくっきり読めるようにする
        px(cx, cy, knot ? C.c4 : (idx % 2 === 0 ? C.c3 : C.c2));
        if (s > 1 && s < steps - 1) px(cx + 1, cy, C.c0);
      }
    }
    px(Math.round(bx), Math.round(by), C.c0);
    if (hero) px(Math.round(bx) - 1, Math.round(by), C.c4);
  }

  function scene(f) {
    let sNorm = 0;
    if (f >= 8 && f < 22) sNorm = ease((f - 8) / 14);
    else if (f >= 22 && f < 30) sNorm = 1;
    else if (f >= 30 && f < 44) sNorm = 1 - ease((f - 30) / 14);
    const slide = sNorm * 3.4;
    const lift = sNorm > 0.35 ? 1 : 0;

    // 少し開いた上蓋と紙ラベル帯（文字なし）
    poly([[6, 7 - lift], [9, 4 - lift], [19, 6 - lift], [16, 9 - lift]], (x, y) => {
      if (y <= 5 - lift) return C.p5;
      return x > 16 ? C.p2 : C.p4;
    });
    line(9, 5 - lift, 17, 6 - lift, C.lb1);
    line(10, 6 - lift, 16, 7 - lift, C.lb0);
    line(11, 6 - lift, 15, 7 - lift, C.p1);
    poly([[18, 6 - lift], [19, 9 - lift], [16, 9 - lift]], C.p2);

    // 箱の内側トレイ
    poly([[5, 8], [16, 9], [14, 16], [4, 15]], (x, y) => (y < 10 ? C.in0 : C.in1));
    line(5, 8, 4, 15, C.p2);
    line(16, 9, 14, 16, C.p1);

    // 奥と左右の4本の木炭棒
    stick(0, 0, false);
    stick(1, 0, false);
    stick(3, 0, false);
    stick(4, 0, false);

    // 箱の外壁と手前の指かけ欠き込み
    poly([[16, 9], [18, 11], [16, 18], [14, 16]], C.p2);
    line(17, 11, 15, 17, C.p0);
    poly([[4, 15], [14, 16], [15, 18], [5, 17]], C.p3);
    line(4, 15, 6, 15, C.p5);
    line(11, 16, 14, 16, C.p5);
    line(7, 16, 10, 16, C.in0);
    line(5, 16, 6, 16, C.tr);
    line(12, 17, 14, 17, C.tr);
    px(5, 17, C.tw);
    px(13, 17, C.tw);

    // 中央の一本がすっと前へ滑り出る
    stick(2, slide, true);

    // 細かな炭粉がふわりと舞う
    if (sNorm > 0.1) {
      const ph = (f % 24) / 24;
      const tipX = 8.0 - slide * 0.45;
      const tipY = 15.6 + slide * 0.78;
      const motes = [[-2, 0, 0.0], [-2.5, 1.5, 0.3], [1, 1, 0.55], [-0.5, 2, 0.78]];
      for (const [mx, my, o] of motes) {
        const u = (ph + o) % 1;
        if (u > 0.7) continue;
        const dx = tipX + mx * (0.5 + u * 0.7) - u * 0.9;
        const dy = tipY + my * (0.4 + u * 0.6) + u * 1.1;
        dot(dx, dy, u < 0.3 ? C.d0 : (u < 0.52 ? C.d1 : C.d2));
      }
      dot(7, 18, C.d1);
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
return charcoal_stick_box_8bit;
},
function(){
const library_step_chair_8bit = (() => {
  // 折りたたむと脚立に変身する図書椅子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261722";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  const C = {
    o0: "#4d2914", o1: "#6e3d1d", o2: "#945628", o3: "#ba7538", o4: "#db9a54", o5: "#f2c27e",
    b0: "#634514", b1: "#9c721f", b2: "#d4a434", b3: "#f7d863", b4: "#fff8c4",
    w: "#fffefd"
  };

  function stepBoard(x, y, w) {
    line(x, y, x + w, y - 0.8, C.o4);
    line(x + 1, y - 0.8, x + w, y - 0.8, C.o5);
    line(x, y + 1, x + w, y + 0.2, C.o0);
  }

  function scene(f) {
    let open = 0;
    if (f >= 4 && f < 20) open = ease((f - 4) / 16);
    else if (f >= 20 && f < 30) open = 1;
    else if (f >= 30 && f < 46) open = 1 - ease((f - 30) / 16);
    const tilt = open * 0.36;
    const pivX = 11.5, pivY = 12.5;
    const rp = (x, y) => rot(x, y, pivX, pivY, tilt);

    // 後脚と補強桟
    line(15.5, 12, 16.8, 19.2, C.o1);
    line(16.5, 12, 17.8, 19.2, C.o0);
    line(10, 16.8, 16, 16.8, C.o1);

    // 折りたたみ内部の三段ステップ（傾くとちらりと見える）
    const stT = rp(13.5, 6.8), stB = rp(16, 17.5);
    line(stT[0], stT[1], stB[0], stB[1], C.o1);
    const peek = open * 1.4;
    stepBoard(10 + peek, 8.8, 4.8);
    stepBoard(9.2 + peek * 0.9, 12.0, 5.2);
    stepBoard(8.5 + peek * 0.7, 15.2, 5.6);

    // 固定された前側座面と前脚
    line(7.2, 13, 6.8, 18.8, C.o1);
    line(6.8, 17.2, 11, 17.2, C.o2);
    poly([[5.2, 12], [11, 13], [16, 11], [10, 10]], C.o4);
    line(5.2, 12, 11, 13, C.o5);
    line(5.2, 13, 11, 14, C.o3);
    line(11, 13, 16, 11, C.o1);
    line(11, 14, 16, 12, C.o0);
    // 手前の前脚2本
    line(5.8, 13, 5.4, 19.4, C.o3);
    line(5.0, 13.5, 4.6, 19.4, C.o4);
    line(11, 14, 10.6, 19.4, C.o2);
    line(11.8, 14, 11.4, 19.4, C.o1);
    line(5.8, 17.6, 10.8, 17.8, C.o2);

    // 前へ傾くオーク材の背もたれ（縦格子3本付き）
    const brT = rp(15.2, 4.8), brB = rp(15.8, 11.8);
    line(brT[0], brT[1], brB[0], brB[1], C.o2);
    for (const sx of [10, 12, 13.8]) {
      const a = rp(sx, 5.4), b = rp(sx + 0.2, 10.5);
      line(a[0], a[1], b[0], b[1], C.o3);
    }
    poly([rp(7.2, 3.6), rp(16, 4.4), rp(16, 5.6), rp(7, 4.8)], C.o4);
    const c0 = rp(7.5, 3.6), c1 = rp(15.5, 4.4);
    line(c0[0], c0[1], c1[0], c1[1], C.o5);
    const l0 = rp(7.6, 10), l1 = rp(15.6, 10.8);
    line(l0[0], l0[1], l1[0], l1[1], C.o3);
    const f0 = rp(7.4, 4.0), f1 = rp(8.8, 12.2);
    line(f0[0], f0[1], f1[0], f1[1], C.o3);
    const fh0 = rp(6.8, 4.2), fh1 = rp(8.1, 11.8);
    line(fh0[0], fh0[1], fh1[0], fh1[1], C.o4);

    // 中央の真鍮蝶番
    px(11, 12, C.b4);
    px(12, 12, C.b1);
    px(11, 13, C.b2);
    px(12, 13, C.b0);
    px(16, 12, C.b2);

    // ステップが見える瞬間の小さなきらめき
    if (f >= 19 && f <= 26) {
      const sx = 14, sy = 9;
      dot(sx, sy, C.w);
      if (f >= 21 && f <= 24) {
        dot(sx - 1, sy, C.b3);
        dot(sx + 1, sy, C.b3);
        dot(sx, sy - 1, C.b3);
        dot(sx, sy + 1, C.b3);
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
return library_step_chair_8bit;
},
function(){
const film_splicer_cutter_8bit = (() => {
  // 映画フィルムを繋ぐ金属製のスプライサー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  const C = {
    s0: "#2d3445", s1: "#475269", s2: "#6c7a94", s3: "#94a4bd", s4: "#becbe0", s5: "#e6eef8",
    w: "#ffffff", b2: "#ebd062", b0: "#785514",
    r0: "#591220", r1: "#992131", r2: "#d43a44", r3: "#f77272",
    f0: "#2e150b", f1: "#592b16", f2: "#854524", f3: "#b56738", fa: "#d99a5b", ft: "#f2e4bd",
    rb: "#32293b"
  };

  function filmHalf(x0, x1) {
    for (let x = x0; x <= x1; x++) {
      const m = (x - x0) & 3;
      px(x, 13, m === 1 ? C.s3 : C.f0);
      px(x, 14, m === 0 ? C.f1 : C.f3);
      px(x, 15, m === 2 ? C.fa : C.f2);
      px(x, 16, m === 1 ? C.s3 : C.f0);
    }
  }

  function clampArm(hx, dir, open) {
    const a = open * 0.72 * dir;
    const cs = Math.cos(a), sn = Math.sin(a);
    const pt = (lx, ly) => [hx + lx * cs - ly * sn, 11.5 + lx * sn + ly * cs];
    const p0 = pt(0, 0), p1 = pt(-5.2 * dir, 0);
    line(p0[0], p0[1], p1[0], p1[1], C.s4);
    const q0 = pt(0, 1), q1 = pt(-5.2 * dir, 1);
    line(q0[0], q0[1], q1[0], q1[1], C.s2);
    const kn = pt(-3.4 * dir, -1.6);
    const kx = Math.round(kn[0]), ky = Math.round(kn[1]);
    px(kx, ky, C.r2);
    px(kx, ky - 1, C.r3);
    px(kx + 1, ky, C.r1);
    px(kx, ky + 1, C.r0);
    px(hx, 11, C.b2);
  }

  function scene(f) {
    let armOpen = 1, gap = 2, bladeY = 0;
    if (f < 8) { armOpen = 1; gap = 2; }
    else if (f < 17) {
      const t = ease((f - 8) / 9);
      gap = Math.round(2 * (1 - t));
      armOpen = 1;
    } else if (f < 25) {
      gap = 0; armOpen = 1 - ease((f - 17) / 8);
    } else if (f < 32) {
      gap = 0; armOpen = 0;
      bladeY = Math.sin((f - 25) / 7 * Math.PI) * 2.5;
    } else if (f < 39) {
      gap = 0; armOpen = 0;
    } else {
      const t = ease((f - 39) / 9);
      armOpen = t; gap = Math.round(2 * t);
    }

    // 金属製の頑丈な台座とゴム足
    rect(5, 19, 2, 1, C.rb);
    rect(17, 19, 2, 1, C.rb);
    rect(3, 11, 18, 6, C.s3);
    line(3, 11, 20, 11, C.s5);
    rect(3, 12, 18, 5, C.s2);
    rect(3, 17, 18, 2, C.s1);
    line(3, 18, 20, 18, C.s0);
    for (let tx = 5; tx <= 18; tx += 3) px(tx, 18, C.s4);

    // 中央の切断刃ガイドと動く銀色の刃
    rect(10, 5, 4, 7, C.s2);
    rect(10, 5, 1, 7, C.s4);
    rect(13, 5, 1, 7, C.s0);
    line(11, 5, 12, 5, C.s5);
    rect(11, 7, 2, 4, C.s0);
    const by = Math.round(8 + bladeY);
    rect(11, by, 2, 3, C.s4);
    line(11, by + 3, 12, by + 3, C.w);

    // 左右の茶色い映画フィルム
    filmHalf(3, 11 - gap);
    filmHalf(12 + gap, 20);

    // 真鍮の位置合わせピン
    px(5, 13, C.b2); px(18, 13, C.b2);
    px(5, 16, C.b0); px(18, 16, C.b0);

    // 左右の押さえ腕（ぱたんと降りる）
    clampArm(5, -1, armOpen);
    clampArm(18, 1, armOpen);

    // 繋ぎ目の光沢きらめき
    if (gap === 0 && f >= 25 && f <= 37) {
      for (let y = 13; y <= 16; y++) dot(11, y, f % 2 === 0 ? C.ft : C.fa);
      if (f >= 31 && f <= 35) {
        dot(11, 14, C.w);
        if (f >= 32 && f <= 34) {
          dot(10, 14, C.b2); dot(12, 14, C.b2);
          dot(11, 13, C.w); dot(11, 15, C.w);
        }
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
return film_splicer_cutter_8bit;
},
function(){
const venturi_tube_flow_8bit = (() => {
  // 細いくびれで水位が下がるベンチュリ管　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    g0: "#4d758f", g1: "#7faec9", g2: "#b8e0f5", g3: "#e6f7ff", w: "#ffffff",
    w0: "#10417a", w1: "#1c6ab8", w2: "#349be3", w3: "#6bc8fa", w4: "#b8ecff",
    m0: "#30384a", m1: "#53607a", m2: "#8293b0",
    b0: "#6e4e18", b1: "#b08124", b2: "#e6be4c"
  };

  function halfH(x) {
    const d = Math.abs(x - 11.5);
    if (d <= 2.2) return 1.3;
    if (d >= 5.5) return 3.3;
    const t = (d - 2.2) / 3.3;
    return 1.3 + 2.0 * t * t * (3 - 2 * t);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const cy = 16;

    // 左右の実験台スタンドと真鍮クランプ
    for (const sx of [5, 18]) {
      rect(sx, 19, 1, 2, C.m1);
      rect(sx - 1, 20, 3, 1, C.m0);
      px(sx - 1, 20, C.m2);
      rect(sx, 13, 1, 7, C.b1);
      px(sx, 13, C.b2);
    }

    // 三本の細い水位管（中央は明確に水位が低く、左右と明確な隙間を保つ）
    const pipes = [
      { x: 6, lvl: 5 - Math.round(pulse * 0.6) },
      { x: 11.5, lvl: 11 + Math.round(pulse * 1.3) },
      { x: 17, lvl: 6 - Math.round(pulse * 0.5) }
    ];
    for (const p of pipes) {
      const lx = Math.round(p.x - 0.5);
      const rx = lx + 1;
      const yBot = Math.round(cy - halfH(p.x));
      px(lx, 3, C.w); px(rx, 3, C.g2);
      for (let y = 4; y <= yBot; y++) {
        px(lx, y, y % 3 === 0 ? C.w : C.g3);
        px(rx, y, C.g1);
      }
      const bob = Math.round(Math.sin(ph * 2 + p.x) * 0.5);
      const ly = Math.max(4, Math.min(yBot - 1, p.lvl + bob));
      for (let y = ly; y <= yBot; y++) {
        px(lx, y, y === ly ? C.w : (y === ly + 1 ? C.w3 : C.w2));
        px(rx, y, y === ly ? C.w4 : C.w1);
      }
    }

    // 中央が細くくびれた水平透明ガラス管と青い水流
    rect(3, 12, 1, 9, C.g2); px(3, 13, C.w);
    rect(20, 12, 1, 9, C.g2); px(20, 13, C.w);
    for (let x = 4; x <= 19; x++) {
      const hh = halfH(x);
      const y0 = Math.round(cy - hh);
      const y1 = Math.round(cy + hh);
      px(x, y0, x % 3 === 0 ? C.w : C.g2);
      px(x, y1, C.g0);
      for (let y = y0 + 1; y <= y1 - 1; y++) {
        const u = (y - (y0 + 1)) / Math.max(1, y1 - y0 - 2);
        let wc = u < 0.35 ? C.w3 : (u > 0.78 ? C.w0 : C.w2);
        const spd = Math.abs(x - 11.5) < 4 ? 0.5 : 1;
        if (((Math.floor(x * spd - f * 0.7) + y) & 3) === 0 && u < 0.65) wc = C.w3;
        px(x, y, wc);
      }
    }

    // 管の接続部を開く
    for (const p of pipes) {
      const lx = Math.round(p.x - 0.5);
      const yJ = Math.round(cy - halfH(p.x));
      px(lx, yJ, C.w3);
      px(lx + 1, yJ, C.w2);
    }

    // くびれを加速して走る白い気泡
    const offs = [0, 16, 32];
    for (let i = 0; i < offs.length; i++) {
      const raw = ((f * 1.3 + offs[i]) % N) / N;
      const bx = Math.round(4 + raw * 15);
      const by = cy + (i === 1 && Math.abs(bx - 11.5) >= 3.5 ? 1 : 0);
      dot(bx, by, C.w);
      if (Math.abs(bx - 11.5) < 3.2 && bx < 19) dot(bx + 1, by, C.w4);
    }
    // 中央水位管内の小さな上昇気泡
    const mb = (f * 0.4) % 5;
    if (mb < 3) dot(11, Math.round(14 - mb), C.w4);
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
return venturi_tube_flow_8bit;
},
function(){
const public_book_drop_chute_8bit = (() => {
  // 図書館前の青い本の返却ポスト（文字なし）　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1526";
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  const C = {
    b0: "#0e1f3d", b1: "#183669", b2: "#245299", b3: "#3973bf", b4: "#619ee0", b5: "#9fd0fa",
    r0: "#591220", r1: "#8f1c2d", r2: "#c9303c", r3: "#eb5c58", r4: "#ff9e8c",
    s0: "#424b5c", s1: "#727f96", s2: "#a5b2c7", s3: "#dbe4f0", w: "#ffffff",
    cav: "#141221",
    k0: "#2466bf", k1: "#479be8", k2: "#99d8ff",
    pg: "#f2e7cc", pg0: "#c9bc9d", gd: "#e6bd4e"
  };

  function scene(f) {
    let flap = 0, bookU = -1;
    if (f < 22) {
      bookU = f / 22;
      if (f >= 4 && f < 11) flap = ease((f - 4) / 7);
      else if (f >= 11 && f < 19) flap = 1;
      else if (f >= 19) flap = 1 - ease((f - 19) / 3);
    } else if (f < 27) {
      flap = Math.sin((f - 22) / 5 * Math.PI) * 0.2;
    } else if (f >= 40) {
      bookU = -0.35 + (f - 40) / 8 * 0.35;
    }

    // 深い青色の金属製返却ボックス（丸みのある屋根）
    poly([[6, 20], [16, 21], [19, 19], [19, 20], [16, 21]], C.s0);
    line(6, 20, 16, 21, C.s1);
    line(16, 21, 19, 19, C.s0);
    // 右側面（影）
    poly([[16, 7], [19, 6], [19, 19], [16, 20]], C.b1);
    line(16, 8, 16, 20, C.b0);
    // 正面
    rect(7, 7, 9, 13, C.b2);
    rect(7, 7, 2, 13, C.b3);
    line(7, 7, 7, 19, C.b4);
    line(7, 19, 15, 19, C.b1);
    // 丸屋根ドーム
    poly([[7, 7], [9, 3], [16, 4], [19, 6], [16, 7]], C.b3);
    line(9, 3, 15, 4, C.b5);
    line(8, 5, 16, 5, C.b4);
    // 扉パネルと本アイコン（文字なし）
    rect(8, 14, 7, 5, C.b1);
    rect(9, 15, 5, 3, C.b2);
    px(10, 16, C.pg); px(11, 16, C.gd); px(12, 16, C.pg0);
    px(13, 16, C.s2);

    // 赤い投入フラップフード
    poly([[13, 7], [15, 6], [15, 12], [13, 12]], C.r1);
    poly([[5, 7], [8, 4], [15, 6], [13, 7]], C.r3);
    line(6, 5, 12, 6, C.r4);
    rect(5, 7, 8, 5, C.r2);
    line(5, 7, 12, 7, C.r4);
    line(5, 11, 12, 11, C.r0);
    // 暗い投入口
    rect(6, 8, 6, 3, C.cav);

    // 銀の投入口フラップ（開閉）
    const flapH = flap > 0.65 ? 1 : (flap > 0.25 ? 2 : 3);
    rect(6, 8, 6, flapH, C.s2);
    line(6, 8, 11, 8, C.s3);
    if (flapH >= 2) line(6, 8 + flapH - 1, 11, 8 + flapH - 1, C.s0);
    px(6, 8, C.gd); px(11, 8, C.gd);

    // 鮮やかな青い本がすっと吸い込まれる
    if (bookU >= -0.35 && bookU <= 0.85) {
      const bx = 2.5 + bookU * 6.5;
      const by = 11.5 - bookU * 2.2;
      const clipX = 10;
      for (let j = 0; j <= 3; j++) {
        for (let i = 0; i <= 4; i++) {
          const tx = Math.round(bx + i);
          const ty = Math.round(by + j - i * 0.4);
          if (tx > clipX) continue;
          if (j === 3 || i === 4) px(tx, ty, C.pg);
          else if (i === 0 && j === 1) px(tx, ty, C.k0);
          else px(tx, ty, j === 0 ? C.k2 : C.k1);
        }
      }
      if (Math.round(bx + 2) <= clipX) px(Math.round(bx + 2), Math.round(by + 1), C.gd);
    }

    // 屋根の金属光沢きらめき
    if (f >= 29 && f <= 34) {
      dot(11, 4, C.w);
      if (f >= 30 && f <= 33) {
        dot(10, 4, C.b5); dot(12, 4, C.b5);
        dot(11, 3, C.b5); dot(11, 5, C.b5);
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
return public_book_drop_chute_8bit;
}
]);

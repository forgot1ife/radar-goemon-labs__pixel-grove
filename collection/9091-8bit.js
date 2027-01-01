window.pixelBatch("9091-8bit",[
function(){
const body_open_hand_8bit = (() => {
  // 開いた手のひら　12fps・36コマ
  const S = 24, N = 36;
  const K = "#361d24";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const handCenter = [
    ".......HH......",
    "....HH.HM.HH...",
    "....HM.HM.HM...",
    "....HM.HM.HM.H.",
    "....HM.HM.HM.M.",
    "....HM.HM.HM.M.",
    ".H..HMMHM.HM.M.",
    "HM..MMMMMMMMMM.",
    "HMM.MMMMMMMMMs.",
    ".MMMMMMMMMMcss.",
    "..MMMMcMMcMMss.",
    "...MMMMccMMMss.",
    "...MMMMMMMMMss.",
    "....MMMMMMMss..",
    ".....MMMMMss...",
    ".....sMMMMs....",
    "......ssss....."
  ];

  const handLeft = [
    ".....HH........",
    "..HH.HM..HH....",
    "..HM.HM..HM....",
    "..HM.HM..HM.H..",
    "..HM.HM..HM.M..",
    "..HM.HM.HM..M..",
    "H.HM.HMMHM..M..",
    "HMM.MMMMMMMMM..",
    ".MMMMMMMMMMMs..",
    "..MMMMMMMMcss..",
    "...MMMcMMcMMs..",
    "...MMMMccMMMs..",
    "....MMMMMMMss..",
    "....MMMMMMss...",
    ".....MMMMMss...",
    ".....sMMMMs....",
    "......ssss....."
  ];

  const handRight = [
    "........HH.....",
    ".....HH.HM..HH.",
    ".....HM.HM..HM.",
    ".....HM.HM..HM.",
    ".....HM.HM.HM..",
    "..H..HM.HM.HM..",
    ".HM..HMMHM.HM..",
    ".HMM.MMMMMMMMM.",
    "..MMMMMMMMMMMs.",
    "...MMMMMMMMcss.",
    "...MMMMcMMcMMs.",
    "...MMMMccMMMss.",
    "....MMMMMMMMss.",
    "....MMMMMMMss..",
    ".....MMMMMss...",
    ".....sMMMMs....",
    "......ssss....."
  ];

  const pal = { H: "#ffe2cc", M: "#f5b895", c: "#c97a5e", s: "#d99270" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const sway = Math.sin((f / N) * Math.PI * 2);
    let rows = handCenter, ox = 4;
    if (sway < -0.4) { rows = handLeft; ox = 3; }
    else if (sway > 0.4) { rows = handRight; ox = 5; }

    paintMap(rows, ox, 4, pal);

    // 親指と人差し指の間の付け根ラインを柔らかく整える
    if (sway <= 0.4 && sway >= -0.4) {
      setPx(7, 11, "#d99270");
      setPx(7, 12, "#f5b895");
    }

    if (sway < -0.65) {
      addOver(2, 6, "#ffd6b0");
      addOver(2, 8, "#ffe8cc");
    } else if (sway > 0.65) {
      addOver(21, 5, "#ffd6b0");
      addOver(21, 7, "#ffe8cc");
    }

    flush();
    return canvas;
  };
})();
return body_open_hand_8bit;
},
function(){
const body_white_tooth_8bit = (() => {
  // ピカピカの歯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#242c44";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const toothRows = [
    "..WWWW....WWWW..",
    ".WWWWWW..WWWWWW.",
    "WWWWWWWWsWWWWWWs",
    "WWWWWwwwwWWWWWws",
    "WWWWWWWWWWWWWWws",
    "WWWWWWWWWWWWWWws",
    "WWWWWWWWWWWWwwss",
    ".WWWWWWWWWWWwss.",
    ".WWWWWWWWWWWwss.",
    ".WWWWWWWWWWWwss.",
    "..WWWWWwwWWWWss.",
    "..WWWWW..WWwws..",
    "..WWWWw..WWwws..",
    "..WWWws...Wwws..",
    "...Wws....Wws...",
    "...ss......ss..."
  ];
  const pal = { W: "#ffffff", w: "#d6e4f5", s: "#9fb6d8" };

  function star(x, y, stage) {
    if (stage <= 0) return;
    addOver(x, y, "#ffffff");
    if (stage >= 2) {
      addOver(x - 1, y, "#d9f4ff");
      addOver(x + 1, y, "#d9f4ff");
      addOver(x, y - 1, "#fff6ba");
      addOver(x, y + 1, "#d9f4ff");
    }
    if (stage >= 3) {
      addOver(x - 2, y, "#8fd6ff");
      addOver(x + 2, y, "#8fd6ff");
      addOver(x, y - 2, "#8fd6ff");
      addOver(x, y + 2, "#8fd6ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const bob = (f >= 18 && f <= 26) ? -1 : 0;
    paintMap(toothRows, 4, 4 + bob, pal);

    // 三つの白い星光が順番にきらめく
    const stars = [
      { x: 6, y: 6 + bob, start: 2 },
      { x: 17, y: 9 + bob, start: 18 },
      { x: 12, y: 12 + bob, start: 34 }
    ];
    for (const s of stars) {
      const dt = (f - s.start + N) % N;
      if (dt < 10) {
        const stage = dt < 2 ? 1 : dt < 5 ? 3 : dt < 8 ? 2 : 1;
        star(s.x, s.y, stage);
      }
    }

    flush();
    return canvas;
  };
})();
return body_white_tooth_8bit;
},
function(){
const body_brain_idea_8bit = (() => {
  // ひらめく脳　12fps・36コマ
  const S = 24, N = 36;
  const K = "#38182b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // もこもこ丸い左右の半球と小さな脳幹
  const brainRows = [
    "...HHH.g.HHH...",
    ".HHPPPgHgPPPHM.",
    "HPPggPgPgPggPPM",
    "HPgPPPgPgPPPgPM",
    "HPPPggPgPPggPPM",
    "MPggPPgPgPPgPMs",
    "MPPPggPgPPggPMs",
    ".MPgPPgPgPPgMs.",
    "..MMMMgPgMMMs..",
    "...MMssgPsMM...",
    "......sss......"
  ];
  const palBase = { H: "#ffc9db", P: "#f588ac", M: "#e0648f", g: "#b03d66", s: "#8c2c50" };
  const palGlow = { H: "#ffe0eb", P: "#ff9ebd", M: "#f076a0", g: "#bf4872", s: "#9c345b" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const pulse = (Math.sin((f / N) * Math.PI * 2) + 1) * 0.5;
    const hop = pulse > 0.72 ? -1 : 0;

    paintMap(brainRows, 4, 9 + hop, pulse > 0.5 ? palGlow : palBase);

    // 頭上に弾ける黄色いひらめきスター
    const burst = f % 18;
    const sx = 11, sy = 4;
    if (burst < 15) {
      addOver(sx, sy, "#fff8ba");
      addOver(sx + 1, sy, "#ffdd33");
      addOver(sx, sy - 1, "#ffdd33");
      addOver(sx, sy + 1, "#f2b018");
      addOver(sx - 1, sy, "#ffdd33");
      if (burst >= 3 && burst <= 10) {
        addOver(sx, sy - 2, "#fff8ba");
        addOver(sx, sy + 2, "#f2b018");
        addOver(sx - 2, sy, "#ffe866");
        addOver(sx + 2, sy, "#ffe866");
      }
      if (burst >= 5 && burst <= 9) {
        addOver(sx - 2, sy - 2, "#ffdd33");
        addOver(sx + 2, sy - 2, "#ffdd33");
      }
    } else {
      addOver(sx, sy, "#ffe866");
    }

    if (f >= 6 && f <= 16) addOver(3, 8, "#ffe866");
    if (f >= 18 && f <= 28) addOver(20, 8, "#fff29e");
    if (f >= 10 && f <= 19) addOver(19, 13, "#ffe866");
    if (f >= 24 && f <= 33) addOver(4, 14, "#fff29e");

    flush();
    return canvas;
  };
})();
return body_brain_idea_8bit;
},
function(){
const body_lungs_breath_8bit = (() => {
  // 深呼吸の肺　12fps・48コマ
  const S = 24, N = 48;
  const K = "#331724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // ゆっくり吸って吐く深呼吸
    const b = (Math.sin((f / N) * Math.PI * 2 - Math.PI / 2) + 1) * 0.5;
    const rx = 2.6 + b * 0.9;
    const ry = 5.4 + b * 0.8;
    const cxOff = 4.6 + b * 0.8;
    const cy = 14.0 + b * 0.4;

    // 左右のコーラルピンクの肺
    for (let y = 7; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dL = Math.hypot((x - (11.5 - cxOff)) / rx, (y - cy) / ry);
        const dR = Math.hypot((x - (11.5 + cxOff)) / rx, (y - cy) / ry);
        if (dL <= 1.0 || dR <= 1.0) {
          const isLeft = dL < dR;
          const dx = isLeft ? x - (11.5 - cxOff) : x - (11.5 + cxOff);
          const dy = y - cy;
          let col = b > 0.6 ? "#ff8890" : "#f47682";
          if (dy < -1.8 && dx < 0.8) col = "#ffc0be";
          else if (dy > 2.8 || (isLeft ? dx > 1.2 : dx < -1.2)) col = "#cc4a5e";
          setPx(x, y, col);
        }
      }
    }

    // 気管と左右に分かれる気管支
    for (let y = 3; y <= 10; y++) {
      const ring = y % 2 === 0;
      setPx(11, y, ring ? "#b8cee8" : "#dce9f8");
      setPx(12, y, ring ? "#8fa9cc" : "#b8cee8");
    }
    setPx(10, 10, "#b8cee8");
    setPx(9, 11, "#9ab3d4");
    setPx(13, 10, "#b8cee8");
    setPx(14, 11, "#9ab3d4");

    // 吸い込む空気の粒が気管を下る演出
    const ay = 3 + Math.floor(((f % 24) / 24) * 8);
    if (b > 0.15) addOver(11, Math.min(10, ay), "#ffffff");

    // 呼吸が満ちた時のやわらかな艶ドット
    if (b > 0.68) {
      addOver(6, 11, "#ffe6e8");
      addOver(16, 11, "#ffe6e8");
    }

    flush();
    return canvas;
  };
})();
return body_lungs_breath_8bit;
},
function(){
const body_footprint_pair_8bit = (() => {
  // 素足の足跡　12fps・36コマ
  const S = 24, N = 36;
  const K = "#381d1f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 左足のふっくら足裏
  const leftSole = [
    ".MMMM..",
    "MMMMMM.",
    "MMMMMs.",
    ".MMMMs.",
    "..MMMs.",
    "..MMs..",
    "...ss.."
  ];
  // 右足のふっくら足裏
  const rightSole = [
    "..MMMM.",
    ".MMMMMM",
    ".sMMMMM",
    ".sMMMM.",
    ".sMMM..",
    "..sMM..",
    "..ss..."
  ];

  const palNormal = { H: "#ffd0b0", M: "#f09c72", s: "#bf6849" };
  const palLit = { H: "#ffe8d6", M: "#ffad85", s: "#cc7454" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const leftStep = f >= 2 && f <= 14;
    const rightStep = f >= 20 && f <= 32;
    const lBob = (f >= 4 && f <= 10) ? -1 : 0;
    const rBob = (f >= 22 && f <= 28) ? -1 : 0;
    const lPal = leftStep ? palLit : palNormal;
    const rPal = rightStep ? palLit : palNormal;

    // 左足（親指〜小指の4〜5つの丸い指跡＋足裏、outline込み 20px 以内）
    paintMap(leftSole, 4, 8 + lBob, lPal);
    setPx(8, 4 + lBob, lPal.H); setPx(9, 4 + lBob, lPal.M);
    setPx(8, 5 + lBob, lPal.M); setPx(9, 5 + lBob, lPal.s);
    setPx(6, 4 + lBob, lPal.H);
    setPx(4, 5 + lBob, lPal.H);
    setPx(3, 7 + lBob, lPal.M);
    addOver(7, 7 + lBob, "#381d1f");

    // 右足（親指〜小指の4〜5つの丸い指跡＋足裏、outline込み 20px 以内）
    paintMap(rightSole, 13, 12 + rBob, rPal);
    setPx(14, 8 + rBob, rPal.H); setPx(15, 8 + rBob, rPal.M);
    setPx(14, 9 + rBob, rPal.M); setPx(15, 9 + rBob, rPal.s);
    setPx(17, 8 + rBob, rPal.H);
    setPx(19, 9 + rBob, rPal.H);
    setPx(20, 11 + rBob, rPal.M);
    addOver(16, 11 + rBob, "#381d1f");

    if (f >= 5 && f <= 9) {
      addOver(6, 2 + lBob, "#fff4b8");
      addOver(2, 9 + lBob, "#ffd8a8");
    }
    if (f >= 23 && f <= 27) {
      addOver(17, 6 + rBob, "#fff4b8");
      addOver(21, 13 + rBob, "#ffd8a8");
    }

    flush();
    return canvas;
  };
})();
return body_footprint_pair_8bit;
},
function(){
const sci_test_tube_rack_8bit = (() => {
  // 試験管立て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24171c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const tubes = [
    { x: 6, top: 11, cHi: "#ff7a8a", cMid: "#e62c44", cLo: "#a8182e" },
    { x: 10, top: 10, cHi: "#7dd4ff", cMid: "#2484eb", cLo: "#154ea3" },
    { x: 14, top: 12, cHi: "#7ee898", cMid: "#24b554", cLo: "#147539" }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 木製スタンド（横幅を19px以内に引き締め、左右対称）
    for (let y = 8; y <= 19; y++) {
      setPx(3, y, "#ba7843");
      setPx(4, y, "#7d4624");
      setPx(18, y, "#a66434");
      setPx(19, y, "#6b3b1e");
    }
    for (let x = 3; x <= 19; x++) {
      setPx(x, 19, "#ba7843");
      setPx(x, 20, "#6b3b1e");
    }

    // 3本の透明試験管（赤・青・緑）
    for (let idx = 0; idx < tubes.length; idx++) {
      const t = tubes[idx];
      // 上縁リム（1px暗線区切りで3本がはっきり分かる）
      setPx(t.x, 4, "#ffffff");
      setPx(t.x + 1, 4, "#d9f0ff");
      setPx(t.x + 2, 4, "#92b8de");
      for (let y = 5; y <= 18; y++) {
        for (let dx = 0; dx < 3; dx++) {
          let col;
          if (y >= t.top) {
            if (y === t.top) col = t.cHi;
            else if (dx === 2 || y === 18) col = t.cLo;
            else col = t.cMid;
          } else {
            col = dx === 0 ? "#e8f5ff" : dx === 1 ? "#c7e2f8" : "#9dc0e3";
          }
          setPx(t.x + dx, y, col);
        }
      }
      // ぽこぽこ昇る小さな泡
      const bCycle = (f + idx * 14) % 24;
      const by = 17 - Math.floor((bCycle / 24) * (18 - t.top + 3));
      const bx = t.x + (bCycle % 8 < 4 ? 1 : 0);
      if (by >= t.top - 2 && by <= 17) {
        addOver(bx, by, by >= t.top ? "#ffffff" : t.cHi);
      }
    }

    // 手前の木製横バー
    for (let x = 3; x <= 19; x++) {
      setPx(x, 8, "#d48d4c");
      setPx(x, 9, "#8c4e28");
    }

    flush();
    return canvas;
  };
})();
return sci_test_tube_rack_8bit;
},
function(){
const sci_glass_beaker_8bit = (() => {
  // 青いビーカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c233a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const ph = (f / N) * Math.PI * 2;

    // 透明ビーカーの注ぎ口と口縁リム
    setPx(4, 3, "#e8f6ff");
    setPx(5, 3, "#ffffff");
    for (let x = 6; x <= 18; x++) {
      setPx(x, 3, x <= 12 ? "#ffffff" : "#b8dcff");
      setPx(x, 4, x <= 10 ? "#c8e8ff" : "#8fbce6");
    }

    // ガラス胴体と青い実験液
    for (let y = 5; y <= 20; y++) {
      for (let x = 6; x <= 17; x++) {
        if (y === 20 && (x === 6 || x === 17)) continue;
        const surf = 10 + Math.round(Math.sin(ph + x * 0.65) * 0.75);
        let col;
        if (y < surf) {
          col = x <= 7 ? "#eef9ff" : x >= 16 ? "#a8ccf0" : "#d4ecff";
        } else if (y === surf) {
          col = x <= 12 ? "#8ee4ff" : "#5cc4ff";
        } else if (y >= 18) {
          col = "#1652b8";
        } else if (x >= 16) {
          col = "#1c66cf";
        } else {
          col = (x === 7 && y < 18) ? "#59bfff" : "#2684eb";
        }
        setPx(x, y, col);
      }
    }

    // 右側の白い目盛り線
    addOver(14, 7, "#ffffff");
    addOver(15, 7, "#ffffff");
    addOver(15, 9, "#e8f6ff");
    addOver(14, 12, "#ffffff");
    addOver(15, 12, "#ffffff");
    addOver(15, 15, "#e8f6ff");
    addOver(14, 17, "#ffffff");
    addOver(15, 17, "#ffffff");

    // 液面に向かって昇る小さな気泡
    const bubbles = [
      { bx: 9, off: 0, sp: 24 },
      { bx: 12, off: 11, sp: 24 },
      { bx: 10, off: 21, sp: 48 }
    ];
    for (const b of bubbles) {
      const k = (f + b.off) % b.sp;
      const by = 18 - Math.floor((k / b.sp) * 10);
      if (by >= 10) addOver(b.bx + (k % 6 < 3 ? 0 : 1), by, by <= 11 ? "#ffffff" : "#a8ecff");
    }

    // ガラス左の縦ハイライト
    addOver(7, 6, "#ffffff");
    addOver(7, 7, "#ffffff");
    addOver(7, 8, "#ffffff");

    flush();
    return canvas;
  };
})();
return sci_glass_beaker_8bit;
},
function(){
const sci_pipette_petri_8bit = (() => {
  // スポイトとシャーレ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d2238";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 浅く広い透明ガラスシャーレ（青い実験液入り）
    for (let y = 14; y <= 21; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - 11.5) / 8.2;
        const dy = (y - 16.8) / 2.6;
        if (dx * dx + dy * dy <= 1.0) {
          let col = "#2a8cf0";
          if (dx * dx + dy * dy > 0.78) col = y < 17 ? "#f0f9ff" : "#92c4ed";
          else if (y <= 15) col = "#7ad4ff";
          else if (y >= 18) col = "#195ec4";
          setPx(x, y, col);
        }
        // ガラスの低い側面壁
        const dy2 = (y - 18.2) / 2.5;
        if (y >= 17 && dx * dx + dy2 * dy2 <= 1.0 && dx * dx + dy * dy > 0.9) {
          setPx(x, y, y >= 20 ? "#184c9c" : "#8abbe6");
        }
      }
    }

    // 上のスポイト（赤いゴム球＋ガラス管）
    const squeeze = (f >= 6 && f <= 13) ? 1 : 0;
    const bulb = [
      ".HR.",
      "HRRr",
      "HRrr",
      ".rr."
    ];
    const bPal = { H: "#ffaab4", R: "#e6324b", r: "#a81c34" };
    for (let j = 0; j < bulb.length; j++) {
      const r = bulb[j];
      for (let i = 0; i < r.length; i++) {
        const c = bPal[r[i]];
        if (!c) continue;
        if (squeeze && (i === 0 || i === 3) && j === 1) continue;
        setPx(10 + i, 2 + j, c);
      }
    }
    for (let y = 6; y <= 10; y++) {
      setPx(11, y, y >= 8 ? "#6ecbff" : "#e8f6ff");
      setPx(12, y, y >= 8 ? "#247de0" : "#a8d2f2");
    }

    // ぽたりと落ちてシャーレに広がる波紋
    const cycle = f % 24;
    if (cycle >= 6 && cycle < 10) {
      setPx(11, 11, "#6ecbff");
      addOver(11, 11, "#b8efff");
    } else if (cycle >= 10 && cycle < 15) {
      const dy = 11 + Math.floor(((cycle - 10) / 5) * 5);
      addOver(11, dy, "#6ecbff");
      addOver(12, dy, "#2684eb");
    } else if (cycle >= 15) {
      const rr = (cycle - 14) * 0.72;
      for (let x = 4; x <= 19; x++) {
        for (let y = 15; y <= 19; y++) {
          const d = Math.hypot((x - 11.5) / 1.55, (y - 16.8) * 1.15);
          if (Math.abs(d - rr) < 0.45) {
            addOver(x, y, cycle < 19 ? "#ffffff" : "#a8ecff");
          }
        }
      }
    }

    // シャーレ縁のきらりハイライト
    addOver(5, 16, "#ffffff");
    addOver(6, 15, "#ffffff");

    flush();
    return canvas;
  };
})();
return sci_pipette_petri_8bit;
},
function(){
const sci_prism_rainbow_8bit = (() => {
  // 光のプリズム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2238";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rainbow = [
    "#ff334b", // 赤
    "#ff8c26", // 橙
    "#ffe033", // 黄
    "#32cf64", // 緑
    "#26c4f5", // 水
    "#3370f5", // 青
    "#9c4df5"  // 紫
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 右へ広がる7色の虹光帯（きらきら波打つ）
    for (let x = 10; x <= 21; x++) {
      const t = (x - 10) / 11;
      for (let cIdx = 0; cIdx < 7; cIdx++) {
        const wave = Math.round(Math.sin((f / N) * Math.PI * 4 - x * 0.5 + cIdx * 0.5) * 0.35);
        const y = Math.round(8.5 + (cIdx - 3) * (0.65 + t * 0.72) + t * 2.2) + wave;
        if (y < 2 || y >= S - 1) continue;
        let col = rainbow[cIdx];
        const sparkle = (x - Math.floor(f / 2) + cIdx + 48) % 9 === 0;
        if (sparkle) col = "#ffffff";
        addOver(x, y, col);
      }
    }

    // 中央の透明ガラス三角プリズム
    for (let y = 5; y <= 17; y++) {
      const half = Math.floor((y - 5) * 0.45);
      for (let x = 8 - half; x <= 8 + half; x++) {
        let col = "#bce8ff";
        if (y === 17) col = "#75a6d4";
        else if (x === 8 - half) col = "#ffffff";
        else if (x === 8 + half) col = "#94cbf0";
        else if (y <= 9) col = "#e6f7ff";
        else if (y >= 14) col = "#8ec2eb";
        setPx(x, y, col);
      }
    }

    // プリズム内部の屈折ハイライト
    addOver(7, 11, "#ffffff");
    addOver(8, 10, "#eef9ff");
    addOver(9, 10, "#d9f4ff");
    addOver(10, 10, "#fff8d6");

    // 左下から入る白い入射光（明るい背景でも読める青白縁）
    for (let i = 0; i < 6; i++) {
      const lx = 2 + i;
      const ly = 15 - Math.floor(i * 0.65);
      addOver(lx, ly, "#ffffff");
      addOver(lx, ly + 1, (lx + Math.floor(f / 3)) % 3 === 0 ? "#85c8ff" : "#b8e6ff");
    }

    flush();
    return canvas;
  };
})();
return sci_prism_rainbow_8bit;
},
function(){
const sci_dna_helix_8bit = (() => {
  // DNA二重らせん　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e182c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      setPx(x0 + (x1 - x0) * (i / steps), y0 + (y1 - y0) * (i / steps), c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const spin = (f / N) * Math.PI * 2;
    const steps = 16;
    const pts = [];

    // すっきり縦寄りの斜め二重らせん（outline 込み 20px 以内）
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = 11.5 + (u - 0.5) * 4.2;
      const cy = 19.2 - u * 14.8;
      const th = u * Math.PI * 2.2 + spin;
      const off = Math.sin(th) * 4.6;
      const z = Math.cos(th);
      pts.push({
        ax: cx + 0.96 * off, ay: cy + 0.28 * off, az: z,
        bx: cx - 0.96 * off, by: cy - 0.28 * off, bz: -z
      });
    }

    // 黄・緑の塩基対ラング（離れている段のみすっきり描画）
    for (let i = 1; i < steps; i += 3) {
      const p = pts[i];
      if (Math.hypot(p.ax - p.bx, p.ay - p.by) < 3.0) continue;
      const mx = (p.ax + p.bx) * 0.5;
      const my = (p.ay + p.by) * 0.5;
      const c1 = (i % 6 === 1) ? "#ffdb47" : "#40d46d";
      const c2 = (i % 6 === 1) ? "#40d46d" : "#ffdb47";
      line(p.ax, p.ay, mx, my, c1);
      line(mx, my, p.bx, p.by, c2);
    }

    // 奥の帯を先に描き、手前の帯を明るく重ねて立体回転を明確化
    for (const p of pts) {
      const aCol = p.az > 0.2 ? "#73ccff" : p.az < -0.2 ? "#144ba3" : "#2684eb";
      const bCol = p.bz > 0.2 ? "#ff7d8d" : p.bz < -0.2 ? "#9e1930" : "#e62c44";
      if (p.az <= p.bz) {
        setPx(p.ax, p.ay, aCol);
        setPx(p.bx, p.by, bCol);
      } else {
        setPx(p.bx, p.by, bCol);
        setPx(p.ax, p.ay, aCol);
      }
    }

    // 手前側に走るきらりハイライト
    const gi = Math.floor((f / N) * steps);
    const gp = pts[gi];
    if (gp.az >= 0) addOver(gp.ax, gp.ay, "#ffffff");
    else addOver(gp.bx, gp.by, "#fff2f5");

    flush();
    return canvas;
  };
})();
return sci_dna_helix_8bit;
}
]);

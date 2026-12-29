window.pixelBatch("7471-8bit",[
function(){
const ui_game_crafting_anvil_8bit = (() => {
  // 鍛冶製作ボタンUI（金枠・金床・ハンマー打撃・黄金火花）12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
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

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  function drawBadge(glow) {
    part(() => {
      // 角丸バッジ下段の厚み影
      for (let y = 4; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          if (inRR(x, y, 3, 4, 20, 20, 4)) px(x, y, "#5a2c0e");
        }
      }
      // 黄金ベゼル枠と奥の炉内背景
      for (let y = 3; y <= 19; y++) {
        for (let x = 3; x <= 20; x++) {
          if (!inRR(x, y, 3, 3, 20, 19, 4)) continue;
          const inside = inRR(x, y, 5, 5, 18, 17, 2);
          if (inside) {
            const dx = (x - 11.5) / 7, dy = (y - 12.5) / 6;
            const h = Math.max(0, 1 - (dx * dx + dy * dy) * 0.9) * (0.45 + 0.55 * glow);
            let c = "#261629";
            if (h > 0.72) c = "#a83820";
            else if (h > 0.45) c = "#782820";
            else if (h > 0.24) c = "#461e28";
            if (x === 5 || y === 5) c = "#1b1020";
            px(x, y, c);
          } else {
            const diag = (20 - x) + (19 - y);
            let c = "#c4781c";
            if (diag > 26) c = "#fff7c8";
            else if (diag > 20) c = "#ffe06e";
            else if (diag > 13) c = "#ebb432";
            else if (diag < 7) c = "#8e4a14";
            if (y === 19 || x === 20) c = "#8e4a14";
            px(x, y, c);
          }
        }
      }
      // 四隅の鋲
      px(4, 4, "#fff7c8"); px(19, 4, "#ffe06e");
      px(4, 18, "#ebb432"); px(19, 18, "#8e4a14");
    }, K);
  }

  function drawAnvil(glow) {
    // 濃い鉄の金床（左に角、上に平らな打面、くびれ腰と脚）
    const rows = [
      "..BBBBBBBBBB.",
      "bBbbbbbbbbb..",
      "...SSSSSSS...",
      "....sssss....",
      "...SSssSSs...",
      "..SSs...sSS.."
    ];
    const pal = {
      B: glow > 0.35 ? "#fff0ad" : "#e8f0ff",
      b: glow > 0.35 ? "#f5a84c" : "#93a5c4",
      S: glow > 0.4 ? "#8e5f56" : "#62708f",
      s: "#333b52"
    };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(5 + i, 12 + j, pal[ch]);
      }
    });
  }

  function drawHammer(f) {
    // 打撃(0) → ゆっくり振り上げ(1..18) → 素早く振り下ろし(19..23)
    let pose = 0; // 0:打撃 1:少し上 2:高く掲げる
    if (f <= 2) pose = 0;
    else if (f <= 5) pose = 1;
    else if (f <= 20) pose = 2;
    else if (f <= 22) pose = 1;
    else pose = 0;

    part(() => {
      if (pose === 0) {
        // 水平で金床へカンと着地
        rect(9, 8, 4, 4, "#7b8ba8");
        rect(9, 8, 3, 2, "#dbe5f6");
        rect(9, 11, 4, 1, "#3a4259");
        rect(13, 9, 4, 2, "#c98948");
        rect(16, 9, 2, 2, "#6b2824");
        px(12, 9, "#f0c14c");
      } else if (pose === 1) {
        // 斜め振り上げ途中
        rect(10, 6, 4, 3, "#7b8ba8");
        rect(10, 6, 3, 1, "#dbe5f6");
        px(13, 8, "#f0c14c");
        px(14, 9, "#c98948"); px(15, 9, "#9c5e2c");
        px(15, 10, "#c98948"); px(16, 10, "#6b2824");
        px(17, 11, "#4a191b");
      } else {
        // 高く振りかぶった待機姿勢
        const wobble = f >= 14 && f <= 18 ? -1 : 0;
        rect(12 + wobble, 5, 4, 3, "#8fa0be");
        rect(12 + wobble, 5, 3, 1, "#dbe5f6");
        px(14 + wobble, 7, "#3a4259");
        px(14 + wobble, 8, "#f0c14c");
        px(15, 9, "#c98948");
        px(16, 10, "#9c5e2c");
        px(17, 11, "#6b2824");
      }
    }, K);
  }

  function drawSparks(f) {
    if (f >= 11) return;
    // 打撃点の閃光
    if (f <= 3) {
      px(8, 12, "#fffef0");
      px(7, 12, "#ffcf48"); px(9, 12, "#ffcf48");
      px(8, 11, "#ffcf48"); px(8, 13, "#ff9c32");
      if (f <= 1) {
        px(6, 11, "#ff8e2b"); px(10, 10, "#ffcf48");
      }
    }
    // ぱっと弾け飛ぶ黄金火花粒
    const rays = [
      [-1.1, -1.1, 0], [-0.4, -1.3, 1], [0.8, -1.2, 0], [1.2, -0.5, 2], [-1.2, -0.3, 1]
    ];
    for (const [vx, vy, delay] of rays) {
      const u = (f - delay) / 8;
      if (u <= 0 || u >= 1) continue;
      const sx = Math.round(9 + vx * u * 6);
      const sy = Math.round(11 + vy * u * 5 + 3 * u * u);
      const c = u < 0.4 ? "#fff9c8" : (u < 0.7 ? "#ffcf48" : "#f26f24");
      px(sx, sy, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const glow = f < 10 ? Math.max(0, 1 - f / 9) : 0;
    drawBadge(glow);
    drawAnvil(glow);
    drawHammer(f);
    drawSparks(f);
    flush();
    return canvas;
  };
})();
return ui_game_crafting_anvil_8bit;
},
function(){
const venetian_vaporetto_ferry_8bit = (() => {
  // ベネチア風水上バス（白い航跡と青い運河波・上下揺れ）12fps・32コマ
  const S = 24, N = 32;
  const K = "#20182b";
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
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.9);
    const oy = 7 + bob;

    // マスト・灯火・なびく紅金の旗
    part(() => {
      rect(8, oy - 3, 1, 3, "#4c5c75");
      px(8, oy - 4, (f & 8) ? "#fff4a0" : "#ffd248");
      const wave = Math.sin((f / N) * Math.PI * 4) > 0 ? 0 : 1;
      px(9, oy - 3, "#c83236");
      px(10, oy - 3 + wave, "#ffd85e");
      px(11, oy - 3 + wave, "#c83236");
    }, K);

    // 後部デッキ（右側）と手すり・小さな乗客
    part(() => {
      rect(15, oy + 2, 4, 5, "#c4ccd8");
      rect(16, oy + 3, 2, 2, "#d8584e");
      px(16, oy + 2, "#f0b898");
      px(19, oy + 2, "#586882");
      rect(15, oy + 5, 4, 1, "#3d4c63");
    }, K);

    // 青いアーチ屋根
    part(() => {
      rect(5, oy, 14, 1, "#79c2f5");
      rect(6, oy, 7, 1, "#b6e3ff");
      rect(4, oy + 1, 15, 1, "#2760a6");
      px(18, oy + 1, "#193e75");
    }, K);

    // 白い客室と並ぶ青い窓（きらめきが横へ流れる）
    part(() => {
      rect(4, oy + 2, 11, 4, "#f4f7fb");
      rect(4, oy + 2, 11, 1, "#d8e1ee");
      const glint = Math.floor((f / 4) % 8);
      for (let i = 0; i < 3; i++) {
        const wx = 6 + i * 3;
        rect(wx, oy + 3, 2, 2, "#2f6aa6");
        px(wx, oy + 3, i === glint ? "#e8f9ff" : "#82ccf2");
      }
      // 操舵窓
      px(4, oy + 3, "#4689bd"); px(4, oy + 4, "#224a73");
    }, K);

    // 白と黄色の船体と喫水線・オレンジの浮き輪
    part(() => {
      rect(4, oy + 6, 15, 1, "#ffe066");
      rect(3, oy + 6, 1, 1, "#2f3646");
      rect(4, oy + 7, 15, 1, "#f0ad22");
      rect(5, oy + 8, 14, 1, "#e8edf5");
      rect(6, oy + 9, 12, 1, "#2a3b58");
      // 船首ランプ・浮き輪アクセント
      px(4, oy + 5, "#ff6854");
      px(14, oy + 7, "#e04838");
      px(15, oy + 7, "#fff5ea");
    }, K);

    // 運河の青い波と白い航跡
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const w = Math.sin((x - f * 0.5) * 0.9) > 0.35 ? 0 : 1;
        const y0 = 16 + w;
        px(x, y0, (x + Math.floor(f / 2)) % 4 === 0 ? "#f4fbff" : "#6bc4f2");
        px(x, 17, "#2874b3");
        if (x >= 4 && x <= 19) px(x, 18, "#1a4a82");
      }
      // 船首の水しぶき
      px(3, 15 - (f % 16 < 8 ? 1 : 0), "#ffffff");
      // 後方へ流れる白い航跡
      const wakeOff = (f >> 2) % 3;
      px(18 + (wakeOff === 2 ? 1 : 0), 16, "#ffffff");
      px(19, 17, "#bcebff");
    }, "#15325c");

    flush();
    return canvas;
  };
})();
return venetian_vaporetto_ferry_8bit;
},
function(){
const oast_house_hop_kiln_8bit = (() => {
  // 英国のホップ乾燥小屋（赤レンガ丸胴・白い円錐屋根・回転する換気フード）12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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

    // 草地の土台と石段
    part(() => {
      rect(5, 20, 14, 1, "#4f8536");
      rect(6, 20, 6, 1, "#76b04e");
      rect(10, 20, 4, 1, "#d8d4c8");
    }, K);

    // 赤レンガの丸い胴体・窓・木の扉・蔦
    part(() => {
      for (let y = 14; y <= 19; y++) {
        for (let x = 6; x <= 17; x++) {
          let c = "#b84a32";
          if (y === 14) c = "#5e2420";
          else if (x <= 8) c = (y + x) % 2 ? "#e07250" : "#ce5b3e";
          else if (x >= 15) c = (y + x) % 2 ? "#7a2c26" : "#5e2224";
          else if ((y % 2 === 0 && (x + y) % 3 === 0)) c = "#8f382a";
          if (y === 19) c = x < 12 ? "#9fa0a8" : "#6c6d7a";
          px(x, y, c);
        }
      }
      // 軒の白い縁
      rect(5, 13, 14, 1, "#e2e6ef");
      // 温かい灯りの左窓と右の暗窓
      rect(7, 15, 2, 2, (f % 48) < 24 ? "#ffd970" : "#ffca52");
      px(7, 15, "#fff2ad");
      rect(14, 15, 2, 2, "#3b4c68");
      px(14, 15, "#769ec4");
      // 中央の木製アーチ扉
      rect(10, 16, 3, 4, "#7a4a32");
      px(11, 16, "#a6704c");
      px(12, 18, "#f0c858");
      // 左端の緑の蔦
      px(6, 15, "#6eb84f"); px(6, 17, "#3c7a36"); px(7, 18, "#6eb84f");
    }, K);

    // 真っ白な大きな円錐屋根
    part(() => {
      const widths = [3, 5, 7, 9, 11, 13, 15];
      widths.forEach((w, j) => {
        const y = 7 + j;
        const x0 = Math.floor(12 - w / 2);
        for (let i = 0; i < w; i++) {
          const u = i / Math.max(1, w - 1);
          let c = "#ffffff";
          if (u > 0.72) c = "#9fb0c7";
          else if (u > 0.45) c = "#d4dfec";
          else if (j % 2 === 1 && u > 0.2) c = "#e8eff7";
          px(x0 + i, y, c);
        }
      });
      // 小さな屋根窓と首元の真鍮リング
      px(13, 11, "#6e4e3d");
      rect(10, 6, 4, 1, "#d9a438");
      px(10, 6, "#fff0a8");
    }, K);

    // 頂上で風向きに合わせてゆっくり回る白い換気フード
    const ang = (f / N) * Math.PI * 2;
    const dir = Math.cos(ang);
    const front = Math.sin(ang);

    // 排気口からふわりと昇る小さな蒸気粒
    if (front > -0.4) {
      const u = (f % 24) / 24;
      const sx = Math.round(12 + dir * (2.5 + u * 2.5));
      const sy = Math.round(3 - u * 1.5);
      if (u < 0.72 && sy >= 2) px(sx, sy, "#dce6f4");
    }

    part(() => {
      rect(10, 4, 3, 2, "#f2f6fb");
      rect(10, 3, 3, 1, "#ffffff");
      px(12, 4, "#c8d5e5"); px(12, 5, "#9cb0c7");
      // 排気口（左右・正面へと滑らかに回る）
      const mx = Math.round(11.5 + dir * 1.6);
      if (front > -0.35) {
        px(mx, 4, "#353b52");
        px(mx, 5, "#242736");
      }
      // 反対側へ伸びる風見の尾翼
      if (Math.abs(dir) > 0.25) {
        const s = dir > 0 ? -1 : 1;
        px(11 + s * 2, 3, "#ffffff");
        px(11 + s * 3, 3, "#e4ebf5");
        px(11 + s * 4, 3, "#c4d2e4");
        px(11 + s * 3, 4, "#a8b7cc");
      } else {
        px(11, 2, "#ffffff");
      }
    }, K);

    flush();
    return canvas;
  };
})();
return oast_house_hop_kiln_8bit;
},
function(){
const clockwork_astrolabe_shield_8bit = (() => {
  // 天球儀の円盾（逆回転する二つの黄金星盤リングと三日月針）12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1429";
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

  const CX = 11.5, CY = 11.5;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const a1 = (f / N) * Math.PI * 2;  // 外リング: 時計回り
    const a2 = -(f / N) * Math.PI * 2; // 内リング: 反時計回り

    // 深い紺色の円盾本体と黄金の外枠
    part(() => {
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > 8.6) continue;
          if (r >= 7.1) {
            const lit = (-dx - dy) * 0.14;
            let c = "#cc881e";
            if (lit > 0.7) c = "#fff3b0";
            else if (lit > 0.1) c = "#f0bf42";
            else if (lit < -0.6) c = "#8a4e14";
            px(x, y, c);
          } else {
            px(x, y, (dx + dy < -2) ? "#273f78" : (dx + dy < 3 ? "#17254f" : "#0e1633"));
          }
        }
      }
      // 東西南北の宝石鋲
      px(11, 3, "#8ce8ff"); px(12, 3, "#3aa6cc");
      px(11, 20, "#3aa6cc"); px(12, 20, "#8ce8ff");
      px(3, 11, "#8ce8ff"); px(3, 12, "#3aa6cc");
      px(20, 11, "#3aa6cc"); px(20, 12, "#8ce8ff");
    }, K);

    // 外側の黄金歯車リング（時計回り・切れ目のない輪に回転歯と宝石）
    for (let y = 5; y <= 18; y++) {
      for (let x = 5; x <= 18; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r >= 5.2 && r <= 6.3) {
          const ang = Math.atan2(dy, dx) - a1;
          const gem = Math.cos(ang * 4) > 0.9;
          const tooth = Math.cos(ang * 8) > 0.35;
          px(x, y, gem ? "#8ce8ff" : (tooth ? "#ffe685" : "#a86c18"));
        } else if (r >= 3.2 && r <= 4.1) {
          // 内側の黄金星盤リング（反時計回り）
          const ang = Math.atan2(dy, dx) - a2;
          const tooth = Math.cos(ang * 6) > 0.25;
          px(x, y, tooth ? "#fff6c8" : "#c7851e");
        }
      }
    }

    // 回転する三日月針と中央の輝く水色の星核
    const nx = Math.round(CX + Math.cos(a1) * 2.3);
    const ny = Math.round(CY + Math.sin(a1) * 2.3);
    px(nx, ny, "#ffe87a");
    const core = Math.sin(a1) > 0.2 ? "#d4faff" : "#78e3ff";
    px(11, 11, "#ffffff"); px(12, 11, core);
    px(11, 12, core); px(12, 12, "#2f94ba");

    // 周期的な小さな煌めき
    if (f % 24 < 6) {
      px(6, 5, "#ffffff");
      if (f % 24 >= 2 && f % 24 <= 3) {
        px(5, 5, "#8be8ff"); px(7, 5, "#8be8ff");
      }
    }

    flush();
    return canvas;
  };
})();
return clockwork_astrolabe_shield_8bit;
},
function(){
const sea_glass_pebbles_cluster_8bit = (() => {
  // 海色のシーグラス群（五粒の小石と優しい透過光のきらめき）12fps・48コマ
  const S = 24, N = 48;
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
  function part(fn, edge) {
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

  // 奥から手前の5粒（エメラルド・コバルト・水色・ミント緑・中央に乳白）
  const PEBBLES = [
    { cx: 7.2, cy: 7.8, rx: 3.9, ry: 3.0, phase: 0, edge: "#163b34", ramp: ["#1f6e56", "#3da882", "#88e3ba", "#e2fff0"] },
    { cx: 15.8, cy: 7.5, rx: 3.8, ry: 3.3, phase: 10, edge: "#18234a", ramp: ["#21408f", "#4375d4", "#88b8ff", "#dceeff"] },
    { cx: 6.5, cy: 15.8, rx: 4.0, ry: 3.0, phase: 30, edge: "#183e4d", ramp: ["#20748c", "#4ebbd1", "#9feef8", "#e8feff"] },
    { cx: 16.2, cy: 16.0, rx: 3.9, ry: 3.0, phase: 39, edge: "#1a3c3c", ramp: ["#247870", "#4bb8aa", "#9ce8dc", "#e2fff8"] },
    { cx: 11.6, cy: 11.8, rx: 3.3, ry: 2.7, phase: 20, edge: "#405066", ramp: ["#8b9eb2", "#c4d4e3", "#edf5fc", "#ffffff"] }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");

    for (const p of PEBBLES) {
      const dist = Math.min((f - p.phase + N) % N, (p.phase - f + N) % N);
      const glow = Math.max(0, 1 - dist / 9);
      part(() => {
        for (let y = Math.floor(p.cy - p.ry); y <= Math.ceil(p.cy + p.ry); y++) {
          for (let x = Math.floor(p.cx - p.rx); x <= Math.ceil(p.cx + p.rx); x++) {
            const u = (x - p.cx) / p.rx, v = (y - p.cy) / p.ry;
            if (u * u + v * v > 1.0) continue;
            const lit = -0.35 * u - 0.45 * v + glow * 0.65;
            let idx = 1;
            if (lit > 0.55) idx = 3;
            else if (lit > 0.15) idx = 2;
            else if (lit < -0.35) idx = 0;
            px(x, y, p.ramp[idx]);
          }
        }
        // 左上のすりガラス艶点
        px(Math.round(p.cx - 1), Math.round(p.cy - 1), dist <= 3 ? "#ffffff" : p.ramp[3]);
      }, p.edge);

      // 透過光がピークの粒に小さなきらり星
      if (dist <= 3) {
        const sx = Math.round(p.cx - 1), sy = Math.round(p.cy - 1);
        px(sx, sy, "#ffffff");
        if (dist <= 1) {
          px(sx - 1, sy, p.ramp[3]); px(sx + 1, sy, p.ramp[3]);
          px(sx, sy - 1, p.ramp[3]); px(sx, sy + 1, p.ramp[3]);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return sea_glass_pebbles_cluster_8bit;
},
function(){
const blacksmith_scroll_tongs_8bit = (() => {
  // 鍛冶職人の長い鉄やっとこ（赤熱の鉄片・脈動する熱・跳ねる火の粉）12fps・36コマ
  const S = 24, N = 36;
  const K = "#201726";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    const heat = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 2);

    // 奥側の黒鉄やっとこ柄と丸い掴み口
    part(() => {
      line(10, 10, 16, 20, "#3d4257");
      line(10, 9, 16, 19, "#5d657f");
      px(17, 20, "#75809e"); px(17, 21, "#3d4257");
      // 下顎（丸く曲がる掴み口）
      line(10, 10, 6, 10, "#484e66");
      px(5, 9, "#3d4257"); px(4, 8, "#484e66"); px(4, 7, "#6d7896");
    }, K);

    // 挟まれた赤熱の鉄片（脈動）
    part(() => {
      const cHot = heat > 0.65 ? "#fff6b8" : (heat > 0.35 ? "#ffd248" : "#ff962e");
      const cMid = heat > 0.5 ? "#ff8828" : "#e03e1c";
      px(6, 5, cMid); px(7, 5, cHot); px(8, 6, cMid);
      px(5, 6, "#d9321c"); px(6, 6, heat > 0.4 ? "#ffffff" : "#ffe066"); px(7, 6, cHot);
      px(6, 7, "#a61e1a"); px(7, 7, cMid);
    }, "#421016");

    // 手前側の黒鉄やっとこ柄と上顎
    part(() => {
      line(10, 10, 20, 15, "#5d657f");
      line(10, 11, 20, 16, "#34384c");
      px(21, 16, "#808ca8");
      // 上顎
      line(10, 10, 9, 4, "#6b7592");
      line(9, 4, 6, 4, heat > 0.5 ? "#d97a42" : "#6b7592");
      // 枢軸の鋲
      px(10, 10, "#b0bdd9"); px(11, 10, "#5d657f");
      px(10, 11, "#5d657f"); px(11, 11, "#282a3b");
    }, K);

    // ぱちんと跳ねる小さな火の粉粒
    const sparks = [
      { s: 0, vx: -4, vy: -3.5 },
      { s: 18, vx: -3, vy: -2.0 }
    ];
    for (const sp of sparks) {
      const age = (f - sp.s + N) % N;
      if (age >= 12) continue;
      const u = age / 11;
      const sx = Math.round(5 + sp.vx * u);
      const sy = Math.round(5 + sp.vy * u + 2.5 * u * u);
      const c = u < 0.35 ? "#fffbd1" : (u < 0.7 ? "#ffae36" : "#e84a1e");
      if (sx >= 2 && sy >= 2) px(sx, sy, c);
    }

    flush();
    return canvas;
  };
})();
return blacksmith_scroll_tongs_8bit;
},
function(){
const mon_accordion_mimic_imp_8bit = (() => {
  // アコーディオン妖精（蛇腹がびよーんと伸び縮みし陽気に弾む楽器魔物）12fps・32コマ
  const S = 24, N = 32;
  const K = "#251428";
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
    const ph = (f / N) * Math.PI * 2;
    const stretch = Math.sin(ph); // -1 縮み .. +1 びよーんと伸び
    const hop = Math.round(Math.abs(Math.sin(ph)) * 1.4);
    const gap = Math.round(4 + stretch * 1.5); // 3..6px
    const cy = 13 - hop;
    const topY = cy - 4;
    const botY = cy + 4;
    const lx1 = Math.floor(12 - gap / 2);
    const lx0 = lx1 - 4;
    const rx0 = lx1 + gap;
    const rx1 = rx0 + 4;

    // 地面の影
    const sh = 6 - Math.floor(hop * 0.5);
    rect(12 - sh, 20, sh * 2, 1, "#3b2a42");

    // 跳ねる小さな脚と赤い靴
    const kick = Math.sin(ph * 2) > 0 ? 1 : 0;
    part(() => {
      px(lx0 + 2, botY + 1, "#4c223c");
      rect(lx0 + 1, Math.min(20, botY + 2 + (kick ? 0 : 1)), 3, 1, "#c22b44");
      px(rx0 + 2, botY + 1, "#4c223c");
      rect(rx0 + 1, Math.min(20, botY + 2 + (kick ? 1 : 0)), 3, 1, "#c22b44");
    }, K);

    // 振る小さな手袋の手
    const armY = cy + (Math.cos(ph * 2) > 0 ? -1 : 1);
    part(() => {
      px(lx0 - 1, armY, "#5c2640");
      px(lx0 - 2, armY - 1, "#fffaf0");
      px(rx1 + 1, armY, "#5c2640");
      px(rx1 + 2, armY - 1, "#fffaf0");
    }, K);

    // 伸び縮みする蛇腹の胴体と陽気な歌う口
    part(() => {
      for (let y = topY + 1; y <= botY - 1; y++) {
        for (let x = lx1; x < rx0; x++) {
          const pleat = ((x - lx1) & 1) === 0;
          px(x, y, pleat ? "#fffdf7" : "#8c829c");
        }
      }
      // 笑う口と舌
      rect(11, cy + 1, gap > 4 ? 3 : 2, 2, "#4a1228");
      px(11, cy + 2, "#ff7890");
    }, K);

    // 小さな角
    part(() => {
      px(lx0 + 2, topY - 1, "#fff4d4"); px(lx0 + 1, topY - 2, "#d9b98b");
      px(rx0 + 2, topY - 1, "#fff4d4"); px(rx0 + 3, topY - 2, "#d9b98b");
    }, K);

    // 左の赤いケース（鍵盤と大きな丸い瞳・頬）
    part(() => {
      rect(lx0, topY, 4, 9, "#d92c42");
      rect(lx0, topY, 4, 1, "#ffd66b");
      rect(lx0, botY, 4, 1, "#a86c1c");
      px(lx0, topY + 3, "#fffdf5"); px(lx0, topY + 5, "#fffdf5"); px(lx0, topY + 7, "#fffdf5");
      // 瞳
      rect(lx0 + 2, topY + 2, 2, 3, "#fffef8");
      px(lx0 + 2, topY + 3, "#1f1429");
      px(lx0 + 2, topY + 5, "#ff8da8");
    }, K);

    // 右の赤いケース（丸ボタンと大きな丸い瞳・頬）
    part(() => {
      rect(rx0, topY, 4, 9, "#c7243a");
      rect(rx0, topY, 4, 1, "#ffd66b");
      rect(rx0, botY, 4, 1, "#a86c1c");
      px(rx1 - 1, topY + 3, "#fffdf5"); px(rx1 - 1, topY + 5, "#fffdf5"); px(rx1 - 1, topY + 7, "#fffdf5");
      // 瞳
      rect(rx0, topY + 2, 2, 3, "#fffef8");
      px(rx0 + 1, topY + 3, "#1f1429");
      px(rx0 + 1, topY + 5, "#ff8da8");
    }, K);

    // 浮き上がる小さな音符
    const n1 = Math.floor((f / 6) % 3);
    px(10, 4 - Math.min(1, n1), "#d9a218");
    px(11, 3 - Math.min(1, n1), "#ffe05e");
    px(11, 4 - Math.min(1, n1), "#ffe05e");
    const n2 = Math.floor(((f + 12) / 6) % 3);
    px(15, 4 - Math.min(1, n2), "#35a4c9");
    px(16, 3 - Math.min(1, n2), "#80e8ff");

    flush();
    return canvas;
  };
})();
return mon_accordion_mimic_imp_8bit;
},
function(){
const person_bell_founder_8bit = (() => {
  // 鐘鋳物師（溶けた青銅を鐘の鋳型へ注ぐ職人）12fps・36コマ
  const S = 24, N = 36;
  const K = "#241624";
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
    const shift = Math.sin((f / N) * Math.PI * 2) > 0.4 ? 1 : 0;
    const glow = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 4);

    // 鐘の鋳型（右側の台形粘土型と鉄の締め輪）
    part(() => {
      for (let y = 13; y <= 20; y++) {
        const w = 6 + Math.floor((y - 13) * 0.45);
        const x0 = Math.round(17 - w / 2);
        for (let i = 0; i < w; i++) {
          let c = i < w * 0.5 ? "#8f7568" : "#5e4a44";
          if (y === 16 || y === 19) c = i < w * 0.5 ? "#6a728a" : "#3a3e52";
          px(x0 + i, y, c);
        }
      }
      // 注ぎ口で赤熱する溶融青銅
      rect(15, 13, 4, 1, glow > 0.4 ? "#ffda54" : "#f28e2b");
      px(16, 13, "#fffbd4");
    }, K);

    // 革エプロンの職人（左）
    part(() => {
      // ブーツ
      rect(5, 19, 3, 2, "#4a2e26");
      rect(9, 19, 3, 2, "#4a2e26");
      // ズボンと革エプロン
      rect(5, 15, 6, 4, "#383548");
      rect(5, 11 + shift, 5, 6 - shift, "#824926");
      rect(5, 11 + shift, 2, 5 - shift, "#a86438");
      if (glow > 0.4) px(9, 12 + shift, "#d98b45");
      // シャツ肩とベルト
      rect(4, 10 + shift, 6, 2, "#f0e8d8");
      rect(5, 14 + shift, 5, 1, "#4a2819");
      px(8, 14 + shift, "#f0c14c");
      // 頭と布キャップ・火を浴びた頬
      rect(5, 5 + shift, 4, 4, "#f0b494");
      px(8, 7 + shift, glow > 0.4 ? "#ffd8aa" : "#f7bfa0");
      px(8, 6 + shift, "#241624");
      px(4, 6 + shift, "#4a2b24");
      rect(4, 4 + shift, 5, 2, "#7a5846");
      rect(4, 5 + shift, 5, 1, "#c2a288");
      // 伸ばした腕と手袋
      rect(9, 10 + shift, 3, 2, "#f0e8d8");
      rect(11, 11 + shift, 2, 2, "#543022");
    }, K);

    // 傾けたるつぼととろりと注がれる黄金の湯
    part(() => {
      rect(12, 9 + shift, 4, 3, "#5a4f54");
      rect(13, 9 + shift, 3, 1, "#ffbd38");
      px(15, 9 + shift, "#fffbd4");
    }, K);

    // 湯の流れ（揺らぎながら連続落下）
    const ripple = Math.floor(f / 3) % 3;
    for (let y = 10 + shift; y <= 13; y++) {
      const c = (y + ripple) % 2 === 0 ? "#ffffff" : "#ffd248";
      px(16, y, c);
      px(17, y, "#f07822");
    }

    // 温かな火花粒がふわりと昇る
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 12) % N) / N;
      const sx = Math.round(16 + (i - 1) * 1.5 + Math.sin(u * 6 + i) * 1.2);
      const sy = Math.round(12 - u * 8);
      if (sy >= 3) px(sx, sy, u < 0.4 ? "#fff8bd" : "#ffbd38");
    }

    flush();
    return canvas;
  };
})();
return person_bell_founder_8bit;
},
function(){
const animal_chevrotain_mouse_deer_8bit = (() => {
  // 森の小さなマメジカ（鉛筆のように細い脚・白い斑点列・潤んだ瞳）12fps・48コマ
  const S = 24, N = 48;
  const K = "#251624";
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
    const step = f >= 14 && f <= 30 ? Math.sin(((f - 14) / 16) * Math.PI) : 0;
    const twitch = f === 8 || f === 9 || f === 38 || f === 39 ? 1 : 0;
    const blink = f === 32 || f === 33;
    const wag = (f % 24) < 6 ? 1 : 0;
    const breath = (f % 24) >= 12 ? 1 : 0;

    // 苔の細い地面
    part(() => {
      rect(4, 20, 16, 1, "#4e803b");
      rect(5, 20, 4, 1, "#79b856");
      rect(14, 20, 5, 1, "#6da64c");
    }, K);

    // 奥の鉛筆のように細い脚
    part(() => {
      rect(10, 15, 1, 5, "#663020");
      rect(16, 15, 1, 5, "#663020");
    }, K);

    // 白い裏毛の短い尾
    part(() => {
      px(20, 11 - wag, "#fffbf0");
      px(19, 10 - wag, "#8a3e24");
    }, K);

    // 赤褐色で白い斑点列のあるふっくらした胴体
    part(() => {
      rect(9, 10, 10, 5, "#a84c28");
      rect(10, 9, 8, 1, "#d97542");
      rect(11, 10, 6, 1, "#c76032");
      rect(9, 14, 8, 1, "#f7efe0");
      rect(8, 11 + (breath ? 0 : 0), 2, 3, "#a84c28");
      px(8, 12, "#fffaf0"); px(8, 13, "#fffaf0");
      // 白い斑点列
      px(11, 11, "#fffaf0"); px(14, 11, "#fffaf0"); px(17, 11, "#fffaf0");
      px(10, 12, "#fffaf0"); px(13, 12, "#fffaf0"); px(16, 12, "#fffaf0");
      px(12, 13, "#f0dfc4"); px(15, 13, "#f0dfc4");
      // 首
      rect(7, 8, 2, 4, "#a84c28");
      px(7, 10, "#fff9ed");
    }, K);

    // 手前の細い後ろ脚
    part(() => {
      px(18, 14, "#9c4324");
      px(18, 15, "#a64a28");
      px(18, 16, "#8c3d22");
      px(18, 17, "#8c3d22");
      px(18, 18, "#8c3d22");
      px(18, 19, "#241624");
    }, K);

    // 手前の細い前脚（そっと持ち上げて踏み出す）
    part(() => {
      const lift = Math.round(step * 2);
      const fwd = Math.round(step * 2);
      px(8, 15, "#c76032");
      px(8 - Math.round(step), 16 - Math.round(step * 0.5), "#a84c28");
      px(8 - fwd, 17 - lift, "#a84c28");
      px(8 - fwd, 18 - lift, "#8c3d22");
      px(8 - fwd, 19 - lift, "#241624");
    }, K);

    // 小さな頭・尖った鼻先・大きな潤んだ瞳
    part(() => {
      rect(5, 6, 4, 4, "#c45f32");
      rect(5, 6, 3, 1, "#e88a4e");
      rect(6, 9, 2, 1, "#fff6e8");
      px(4, 8, "#c45f32"); px(3, 8, "#241624"); px(4, 9, "#f7e8d6");
      // 潤んだ瞳（まばたきあり）
      if (blink) {
        px(6, 7, "#241624"); px(7, 7, "#241624");
      } else {
        rect(6, 7, 2, 2, "#1d1322");
        px(6, 7, "#ffffff");
      }
      // ぴくりと動く小さな耳
      px(8 + twitch, 5, "#f2a094");
      px(8 + twitch, 4, "#d97542");
      px(9, 5, "#9c4324");
    }, K);

    flush();
    return canvas;
  };
})();
return animal_chevrotain_mouse_deer_8bit;
},
function(){
const food_paris_brest_ring_8bit = (() => {
  // パリブレスト（車輪型リングシュー・プラリネクリーム・アーモンド・粉砂糖）12fps・48コマ
  const S = 24, N = 48;
  const K = "#2d191c";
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

  const CX = 11.5;

  function drawRing(cy, rxOut, ryOut, rxIn, ryIn, isTop) {
    part(() => {
      for (let y = Math.floor(cy - ryOut - 1); y <= Math.ceil(cy + ryOut + 1); y++) {
        for (let x = Math.floor(CX - rxOut - 1); x <= Math.ceil(CX + rxOut + 1); x++) {
          const dx = x - CX, dy = y - cy;
          const rOut = Math.hypot(dx / rxOut, dy / ryOut);
          const rIn = Math.hypot(dx / rxIn, dy / ryIn);
          if (rOut > 1.0 || rIn < 1.0) continue;
          const lit = -0.35 * (dx / rxOut) - 0.55 * (dy / ryOut);
          let c;
          if (!isTop) {
            c = lit > 0.25 ? "#de943e" : (lit > -0.2 ? "#b86b24" : "#783d16");
          } else {
            c = lit > 0.35 ? "#f5c470" : (lit > -0.05 ? "#e09940" : (lit > -0.45 ? "#b86b26" : "#804018"));
          }
          px(x, y, c);
        }
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill("");
    const sweep = (f / N) * Math.PI * 2;

    // 下の焼きたてリングシュー土台
    drawRing(14.5, 8.6, 4.9, 3.6, 2.0, false);

    // 間に挟んだ波打つプラリネクリーム（光沢がリングを巡る）
    part(() => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cx = Math.round(CX + Math.cos(a) * 6.4);
        const cy = Math.round(12.2 + Math.sin(a) * 3.6);
        let dAng = Math.abs(a - (sweep - Math.PI));
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const shine = dAng < 0.7;
        px(cx, cy, shine ? "#ffffff" : "#fae0b0");
        px(cx, cy + 1, shine ? "#ffe6ba" : "#d99854");
        if (i % 2 === 0) px(cx + 1, cy, "#e6b06c");
      }
    }, "#4a2414");

    // 輪の中央の穴
    for (let y = 9; y <= 11; y++) {
      for (let x = 9; x <= 14; x++) {
        const u = (x - CX) / 2.8, v = (y - 10.2) / 1.4;
        if (u * u + v * v <= 1) px(x, y, y === 11 ? "#6e3c1f" : "#3a1b14");
      }
    }

    // 上のリングシュー冠
    drawRing(9.8, 8.4, 4.5, 3.5, 1.9, true);

    // 焼きアーモンド片と粉砂糖の点々
    const almonds = [[6, 8], [10, 6], [14, 6], [17, 8], [8, 12], [13, 13], [16, 11]];
    for (const [ax, ay] of almonds) {
      px(ax, ay, "#fff0cf");
      px(ax + 1, ay, "#c98544");
    }
    const sugar = [[7, 7], [9, 6], [12, 6], [15, 7], [6, 10], [18, 10], [10, 12], [15, 12]];
    for (const [sx, sy] of sugar) px(sx, sy, "#fffdf7");

    // 上品なきらめき
    const sp = f % 24;
    if (sp < 6) {
      const sx = f < 24 ? 7 : 15;
      const sy = f < 24 ? 6 : 7;
      px(sx, sy, "#ffffff");
      if (sp >= 2 && sp <= 3) {
        px(sx - 1, sy, "#ffe89e"); px(sx + 1, sy, "#ffe89e");
      }
    }

    flush();
    return canvas;
  };
})();
return food_paris_brest_ring_8bit;
}
]);

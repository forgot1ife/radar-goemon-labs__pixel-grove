window.pixelBatch("6951-8bit",[
function(){
const porcelain_bell_wisp_8bit = (() => {
  // 鈴を鳴らして浮く白磁の鈴おばけ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 0.9);
    const sway = Math.round(Math.cos(a * 2) * 0.7);
    const by = bob;

    // ゆらゆら揺れる白い布尾（奥）
    const tail = [
      [10 + sway, 16, "#d2e0f5"], [11 + sway, 16, "#f5f9ff"], [12 + sway, 16, "#d2e0f5"], [13 + sway, 16, "#9cb0d4"],
      [10 + sway, 17, "#d2e0f5"], [11 + sway, 17, "#fffef9"], [12 + sway, 17, "#9cb0d4"], [13, 17, "#6c7ca1"],
      [11 + sway, 18, "#d2e0f5"], [12 + sway, 18, "#9cb0d4"],
      [11 - sway, 19, "#9cb0d4"]
    ];
    for (const [tx, ty, tc] of tail) px(tx, ty + by, tc);

    // 上の金の吊り環
    px(11, 4 + by, "#ffe670"); px(12, 4 + by, "#edb434");
    px(10, 5 + by, "#edb434"); px(13, 5 + by, "#b5761c");
    px(11, 6 + by, "#fff7bd"); px(12, 6 + by, "#edb434");

    // 白磁の丸い鈴の本体
    const bellRows = [
      [10, 7, 4], [8, 8, 8], [7, 9, 10], [7, 10, 10],
      [6, 11, 12], [6, 12, 12], [5, 13, 14], [5, 14, 14]
    ];
    for (const [sx, sy, sw] of bellRows) {
      for (let i = 0; i < sw; i++) {
        const x = sx + i;
        let c = "#e6edf8";
        if (x <= 9 && sy <= 11) c = "#fffef9";
        if (x === 7 && sy === 10) c = "#fffef9";
        if (x >= sx + sw - 3) c = "#bfcce3";
        if (x === sx + sw - 1) c = "#8b99bd";
        px(x, sy + by, c);
      }
    }

    // 青い花模様
    px(8, 10 + by, "#3d78c9"); px(7, 11 + by, "#7cb2f2"); px(8, 11 + by, "#22488f");
    px(15, 10 + by, "#3d78c9"); px(16, 11 + by, "#7cb2f2"); px(15, 11 + by, "#22488f");
    px(11, 8 + by, "#7cb2f2"); px(12, 8 + by, "#3d78c9");

    // 可愛い瞳・頬・小さな笑顔
    px(10, 11 + by, "#251728"); px(10, 12 + by, "#251728");
    px(13, 11 + by, "#251728"); px(13, 12 + by, "#251728");
    px(10, 11 + by, "#fffef9"); px(13, 11 + by, "#fffef9");
    px(9, 13 + by, "#f7a4be"); px(14, 13 + by, "#f7a4be");
    px(11, 13 + by, "#251728"); px(12, 13 + by, "#251728");

    // 鈴の下端の金の縁取り
    for (let x = 5; x <= 18; x++) {
      px(x, 15 + by, x <= 8 ? "#ffe670" : (x >= 16 ? "#734510" : "#edb434"));
    }

    // チリンと弾ける小さな黄金の音粒
    const chimeL = (f % 24) / 24;
    const chimeR = ((f + 12) % 24) / 24;
    if (chimeL < 0.7) {
      const lx = Math.round(4 - chimeL * 2.2);
      const ly = Math.round(13 + by - chimeL * 5.0);
      dot(lx, ly, chimeL < 0.35 ? "#fff7bd" : "#ffe670");
      if (chimeL < 0.4) dot(lx + 1, ly + 1, "#edb434");
    }
    if (chimeR < 0.7) {
      const rx = Math.round(19 + chimeR * 2.2);
      const ry = Math.round(13 + by - chimeR * 5.0);
      dot(rx, ry, chimeR < 0.35 ? "#fff7bd" : "#ffe670");
      if (chimeR < 0.4) dot(rx - 1, ry + 1, "#edb434");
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
return porcelain_bell_wisp_8bit;
},
function(){
const fingernail_crescent_8bit = (() => {
  // 白い半月が光る指先　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 丸く整えられた親指の指先
    for (let y = 3; y <= 20; y++) {
      let half = 5.5;
      if (y === 3) half = 2.6;
      else if (y === 4) half = 4.1;
      else if (y === 5) half = 4.9;
      else if (y >= 18) half = 5.8;
      else if (y >= 13) half = 5.6;
      for (let x = Math.round(11.5 - half); x <= Math.round(11.5 + half); x++) {
        let c = "#de9880";
        if (x <= 8) c = "#f5bea5";
        if (x === 7 && y >= 6 && y <= 16) c = "#ffe2cf";
        if (x >= 14) c = "#ba705d";
        if (x >= 16) c = "#8a4a3e";
        if (y === 20) c = "#8a4a3e";
        px(x, y, c);
      }
    }

    // 指の関節のやわらかな陰影線
    for (let x = 8; x <= 14; x++) {
      px(x, 16, x % 3 === 0 ? "#ba705d" : "#8a4a3e");
      if (x >= 9 && x <= 13) px(x, 17, "#f5bea5");
    }

    // 清潔なピンクの爪と先端の白い縁、根元の白い半月模様
    const shineX = 6 + (f / N) * 14;
    for (let y = 4; y <= 13; y++) {
      let half = 3.8;
      if (y === 4) half = 2.1;
      else if (y === 5) half = 3.1;
      else if (y === 12) half = 3.5;
      else if (y === 13) half = 2.7;
      for (let x = Math.round(11.5 - half); x <= Math.round(11.5 + half); x++) {
        let c = "#f7b2c6";
        if (y === 4 || (y === 5 && (x === 8 || x === 15))) {
          c = x >= 13 ? "#d6cbb8" : "#fffaf0";
        } else {
      // 半月（ルヌラ：やさしい上向きアーチ）
          const dx = (x - 11.5) / 2.7;
          const dy = (y - 13.6) / 3.0;
          if (dx * dx + dy * dy <= 1.0 && y >= 11) {
            c = y >= 12 ? "#fffaf0" : (x >= 13 ? "#d6cbb8" : "#ede5d5");
          } else {
            if (x <= 9) c = "#ffd9e4";
            if (x >= 13) c = "#e386a2";
            if (x >= 14) c = "#bf5c7d";
            if (y === 13) c = "#913d5c";
          }
        }
        // 真っ直ぐ滑る白い光沢帯
        const diag = x + (y - 4) * 0.25;
        if (Math.abs(diag - shineX) < 0.85 && y >= 5 && y <= 12) {
          c = "#ffffff";
        } else if (Math.abs(diag - shineX) < 1.55 && y >= 5 && y <= 12 && c !== "#fffaf0") {
          c = "#f7f9ff";
        }
        px(x, y, c);
      }
    }

    // 光沢が中央を通るときの小さなキラリ
    if (f >= 18 && f <= 26) {
      dot(10, 6, "#ffffff");
      if (f >= 20 && f <= 24) {
        dot(9, 6, "#e3e9f5");
        dot(11, 6, "#e3e9f5");
        dot(10, 5, "#ffffff");
        dot(10, 7, "#e3e9f5");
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
return fingernail_crescent_8bit;
},
function(){
const clockwork_monocle_visor_8bit = (() => {
  // 二重レンズが回る歯車片眼鏡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function gear(cx, cy, coreR, ang, hi, mid, dark) {
    // 歯の隙間がくっきり見える歯車
    for (let y = cy - 3; y <= cy + 3; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= coreR && d >= 0.7) {
          px(x, y, dx + dy < 0 ? hi : (dx + dy > 1 ? dark : mid));
        }
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = ang + k * Math.PI / 3;
      const tx = Math.round(cx + Math.cos(a) * (coreR + 1.1));
      const ty = Math.round(cy + Math.sin(a) * (coreR + 1.1));
      px(tx, ty, (k < 2 || k === 5) ? hi : (k === 3 ? dark : mid));
    }
    px(cx, cy, "#251728");
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    // 右上の真鍮歯車と左下の銀歯車（互いに逆回転）
    gear(17, 6, 1.8, a * 2, "#fff09c", "#f2b844", "#8c541a");
    gear(5, 17, 1.4, -a * 2, "#edf3fa", "#aebbd4", "#3b4459");

    // 右下に垂れる細い真鍮チェーン
    const sway = Math.round(Math.sin(a * 2) * 0.6);
    const chain = [[16, 14], [17, 15], [18, 16], [18 + sway, 18], [17 + sway, 19], [16 + sway, 19]];
    for (let i = 0; i < chain.length; i++) {
      const [cx, cy] = chain[i];
      px(cx, cy, i % 2 === 0 ? "#f2b844" : "#c78328");
    }

    // 主レンズ（真鍮の細枠＋鮮やかな青ガラス）
    const mx = 10.5, my = 11.5;
    for (let y = 5; y <= 18; y++) {
      for (let x = 4; x <= 17; x++) {
        const d = Math.hypot(x - mx, y - my);
        if (d <= 5.8 && d >= 4.4) {
          px(x, y, (x + y < 20) ? "#f2b844" : ((x + y > 24) ? "#8c541a" : "#c78328"));
        } else if (d < 4.4) {
          let c = "#1f57a3";
          if (x + y < 19) c = "#4298e0";
          if (x + y < 17) c = "#8fd4ff";
          if (x + y > 24) c = "#0f2b59";
          px(x, y, c);
        }
      }
    }
    px(7, 7, "#fff09c"); px(8, 6, "#fff09c");

    // 二重レンズ（青レンズの中を巡る小さな拡大レンズ）
    const lx = Math.round(11.0 + Math.cos(a) * 1.4);
    const ly = Math.round(13.2 + Math.sin(a) * 1.0);
    for (let y = ly - 3; y <= ly + 3; y++) {
      for (let x = lx - 3; x <= lx + 3; x++) {
        const d = Math.hypot(x - lx, y - ly);
        if (d <= 2.8 && d >= 1.9) {
          px(x, y, (x <= lx && y <= ly) ? "#fff09c" : "#c78328");
        } else if (d < 1.9) {
          px(x, y, (x < lx && y < ly) ? "#e6f8ff" : "#8fd4ff");
        }
      }
    }

    // ルビー色の小鋲
    px(15, 11, (f % 24 < 12) ? "#ff809a" : "#c42b47");

    // 青レンズのきらり閃光
    const gl = f % 24;
    if (gl >= 4 && gl <= 10) {
      dot(9, 9, "#e6f8ff");
      if (gl >= 6 && gl <= 8) {
        dot(8, 9, "#8fd4ff"); dot(10, 9, "#8fd4ff");
        dot(9, 8, "#ffffff"); dot(9, 10, "#8fd4ff");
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
return clockwork_monocle_visor_8bit;
},
function(){
const mount_whistle_call_ui_8bit = (() => {
  // 乗り物を呼び出す角笛ボタンUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 文字なし：丸い緑の紋章ボタン＋斜めの黄金角笛
    const a = f / N * Math.PI * 2;
    const bounce = Math.sin(a * 2) > 0.55 ? -1 : 0;
    const cx = 11.5, cy = 12.0 + bounce;

    // 金縁と緑ボタン本体
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 7.8 && d >= 6.1) {
          let c = "#e6a828";
          if (x + y < 20) c = "#ffde66";
          if (x + y < 17) c = "#fff8ba";
          if (x + y > 25) c = "#a86c16";
          if (y > 17) c = "#693e0e";
          px(x, y, c);
        } else if (d < 6.1) {
          let c = "#2aa360";
          if (d > 5.0 && x + y > 23) c = "#0c4028";
          else if (x + y < 19) c = "#5cd483";
          else if (x + y > 25) c = "#186b42";
          px(x, y, c);
        }
      }
    }
    // 四方の金リベット
    px(11, 5 + bounce, "#fff8ba"); px(12, 5 + bounce, "#ffde66");
    px(11, 19 + bounce, "#693e0e");
    px(4, 12 + bounce, "#ffde66");
    px(19, 12 + bounce, "#a86c16");
    // 緑ボタン左上の艶ハイライト
    px(8, 8 + bounce, "#a8f2be"); px(7, 9 + bounce, "#a8f2be"); px(9, 7 + bounce, "#a8f2be");

    // 黄金の角笛（斜め右上向き）
    const horn = [
      [8, 15, "#a86c16"], [8, 14, "#e6a828"], [9, 14, "#ffde66"],
      [9, 13, "#e6a828"], [10, 13, "#ffde66"], [10, 12, "#fff8ba"],
      [11, 12, "#ffde66"], [12, 11, "#e6a828"], [12, 10, "#fff8ba"],
      [13, 11, "#ffde66"], [13, 10, "#e6a828"], [14, 10, "#a86c16"],
      [14, 9, "#ffde66"], [15, 9, "#fff8ba"], [15, 10, "#e6a828"],
      [14, 11, "#693e0e"]
    ];
    for (const [hx, hy, hc] of horn) px(hx, hy + bounce, hc);

    // 笛にぶら下がる赤い房
    px(12, 13 + bounce, "#f5697e");
    px(12, 14 + bounce, "#c42b47");
    px(12, 15 + bounce, "#731528");

    // 笛の先からぽわんと広がる青い音波
    const waves = [0, 24];
    for (const off of waves) {
      const p = ((f + off) % N) / N;
      if (p > 0.85) continue;
      const r = 1.6 + p * 4.4;
      const col = p < 0.35 ? "#1e5ca6" : (p < 0.7 ? "#3d95eb" : "#8fd4ff");
      for (let ang = -0.7; ang <= 0.7; ang += 0.35) {
        const wx = Math.round(15 + Math.cos(ang - 0.65) * r);
        const wy = Math.round(9 + bounce + Math.sin(ang - 0.65) * r);
        if (wx >= 14 && wx <= 21 && wy >= 2 && wy <= 10) {
          dot(wx, wy, col);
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
return mount_whistle_call_ui_8bit;
},
function(){
const sonic_boom_ring_burst_8bit = (() => {
  // 連続で広がる蒼白い衝撃音輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c204a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const phase = (f % 16) / 16;

    // 常に3層が押し出され続ける同心円リング
    const radii = [
      1.6 + phase * 2.3,
      4.0 + phase * 2.3,
      6.4 + phase * 1.9
    ];

    // 鋭い8方向の風線（衝撃の勢い）
    const spin = (f % 24) < 12 ? 0 : 0.08;
    for (let k = 0; k < 8; k++) {
      const ang = k * Math.PI / 4 + spin;
      const tip = (k % 2 === 0) ? 8.3 : 7.6;
      for (let r = 3.2; r <= tip; r += 0.65) {
        const wx = Math.round(cx + Math.cos(ang) * r);
        const wy = Math.round(cy + Math.sin(ang) * r);
        if (wx >= 3 && wx <= 20 && wy >= 3 && wy <= 20) {
          px(wx, wy, r > tip - 1.4 ? "#f0fbff" : (r > tip - 3.0 ? "#a8e6ff" : "#57b0ff"));
        }
      }
    }

    // 3層のくっきりした水色と白の衝撃音輪
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 1.7) {
          px(x, y, d < 0.9 ? "#ffffff" : "#a8e6ff");
          continue;
        }
        for (let i = 0; i < radii.length; i++) {
          const R = radii[i];
          const w = i === 2 ? 0.9 : 0.72;
          if (Math.abs(d - R) <= w) {
            if (i === 0) px(x, y, d < R ? "#ffffff" : "#80d4ff");
            else if (i === 1) px(x, y, d < R ? "#f0fbff" : "#57b0ff");
            else px(x, y, d < R - 0.15 ? "#a8e6ff" : (d < R + 0.35 ? "#2e6be0" : "#1e3f9e"));
          }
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
return sonic_boom_ring_burst_8bit;
},
function(){
const nine_tile_magic_square_8bit = (() => {
  // 木枠の九マス色合わせパズル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const TILES = {
    R: { hi: "#ff8c87", main: "#e64a52", sh: "#b02638", dk: "#6e1422", gl: "#ffd4cf" },
    B: { hi: "#8fd0ff", main: "#4592eb", sh: "#245cb5", dk: "#143678", gl: "#dcf4ff" },
    Y: { hi: "#ffe46e", main: "#f5be2e", sh: "#c98a1a", dk: "#87530e", gl: "#fff9bd" }
  };

  // 3つの美しい対称模様
  const PATTERNS = [
    ["BRB", "RYR", "BRB"],
    ["RBR", "BYB", "RBR"],
    ["YBY", "BRB", "YBY"]
  ];

  function drawTile(tx, ty, key, squeeze) {
    const p = TILES[key];
    const w = squeeze === 1 ? 4 : 2;
    const ox = tx + (squeeze === 1 ? 0 : 1);
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < w; i++) {
        let c = p.main;
        if (j === 0 || i === 0) c = p.hi;
        if (j === 3 || i === w - 1) c = p.sh;
        if (j === 3 && i === w - 1) c = p.dk;
        if (j === 0 && i === 0) c = p.gl;
        px(ox + i, ty + j, c);
      }
    }
  }

  function scene(f) {
    // 温かな木枠（3..20）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const edge = (x === 3 || x === 4 || x === 19 || x === 20 || y === 3 || y === 4 || y === 19 || y === 20);
        if (edge) {
          let c = "#ad6e38";
          if (y === 3 || x === 3) c = (x === 20 || y === 20) ? "#784522" : "#d9985a";
          if (y === 3 && x <= 14) c = "#f2c288";
          if (y === 20 || x === 20) c = "#472614";
          if (y === 19 || x === 19) c = "#784522";
          px(x, y, c);
        } else {
          px(x, y, "#291a19");
        }
      }
    }
    // 四隅の小さな金の鋲
    px(4, 4, "#fff4a8"); px(19, 4, "#f5c64e");
    px(4, 19, "#f5c64e"); px(19, 19, "#bd8224");

    // 16コマごとに模様が切り替わり、中央タイルがくるりと回転
    const seg = Math.floor(f / 16) % 3;
    const local = f % 16;
    const pat = PATTERNS[seg];
    const nextPat = PATTERNS[(seg + 1) % 3];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const tx = 5 + c * 5;
        const ty = 5 + r * 5;
        const isCenter = (r === 1 && c === 1);
        if (isCenter) {
          if (local >= 10 && local < 14) {
            const key = local < 12 ? pat[r][c] : nextPat[r][c];
            drawTile(tx, ty, key, 0);
          } else {
            drawTile(tx, ty, local >= 14 ? nextPat[r][c] : pat[r][c], 1);
          }
        } else {
          const flipT = 10 + ((r + c) % 3);
          drawTile(tx, ty, local >= flipT + 2 ? nextPat[r][c] : pat[r][c], 1);
        }
      }
    }

    // 切り替わり時の光沢ウェーブ（滑らかに全タイルを走る）
    const shinePos = (f % 16) + 4;
    if (local >= 1 && local <= 8) {
      px(11, 11, "#fffef8");
      px(12, 11, "#fffef8");
    }
    if (shinePos <= 18) {
      px(shinePos, 3, "#fff4a8");
      px(Math.max(5, shinePos - 1), 19, "#bd8224");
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
return nine_tile_magic_square_8bit;
},
function(){
const tuning_fork_neuro_8bit = (() => {
  // 聴力検査用の医療音叉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 二股先端の細かな振動
    const vib = Math.floor(f / 2) % 2 === 0 ? 0 : (Math.floor(f / 4) % 2 === 0 ? 1 : -1);
    const vL = vib === 1 ? -1 : 0;
    const vR = vib === -1 ? 1 : 0;

    // 細身の銀色の柄と台座
    for (let y = 14; y <= 19; y++) {
      px(11, y, "#e3ecf7");
      px(12, y, "#7886a3");
    }
    px(10, 20, "#b0bfd6"); px(11, 20, "#e3ecf7");
    px(12, 20, "#7886a3"); px(13, 20, "#47536e");

    // U字の湾曲部
    const curve = [
      [10, 14, "#b0bfd6"], [13, 14, "#566685"],
      [9, 13, "#e3ecf7"], [10, 13, "#7886a3"], [13, 13, "#7886a3"], [14, 13, "#47536e"],
      [8, 12, "#e3ecf7"], [9, 12, "#b0bfd6"], [14, 12, "#8698ba"], [15, 12, "#47536e"],
      [8, 11, "#e3ecf7"], [9, 11, "#7886a3"], [14, 11, "#8698ba"], [15, 11, "#47536e"]
    ];
    for (const [cx, cy, cc] of curve) px(cx, cy, cc);

    // 二股のプロング（上ほどわずかに震える）
    for (let y = 4; y <= 10; y++) {
      const dxL = y <= 8 ? vL : 0;
      const dxR = y <= 8 ? vR : 0;
      px(8 + dxL, y, "#e3ecf7"); px(9 + dxL, y, "#7886a3");
      px(14 + dxR, y, "#b0bfd6"); px(15 + dxR, y, "#47536e");
    }
    // 先端の白いハイライト
    px(8 + vL, 3, "#ffffff"); px(9 + vL, 3, "#b0bfd6");
    px(14 + vR, 3, "#e3ecf7"); px(15 + vR, 3, "#7886a3");

    // 聴力検査用の小さな重りと金ネジ
    for (let y = 6; y <= 8; y++) {
      px(7 + vL, y, "#8698ba"); px(8 + vL, y, "#c4d4eb");
      px(9 + vL, y, "#566685");
      px(14 + vR, y, "#8698ba"); px(15 + vR, y, "#c4d4eb");
      px(16 + vR, y, "#303b54");
    }
    px(8 + vL, 7, "#f5c64e"); px(15 + vR, 7, "#f5c64e");

    // 左右に広がる澄んだ水色の振動波
    const waves = [0, 16, 32];
    for (const off of waves) {
      const p = ((f + off) % N) / N;
      const dist = 1.6 + p * 3.8;
      const col = p < 0.35 ? "#96dbff" : (p < 0.65 ? "#44a2eb" : "#1e62a8");
      for (let dy = -2; dy <= 2; dy++) {
        const arc = Math.abs(dy) === 2 ? -0.8 : (Math.abs(dy) === 1 ? -0.2 : 0);
        const lx = Math.round(6.5 - dist - arc);
        const rx = Math.round(16.5 + dist + arc);
        const wy = 7 + dy;
        if (lx >= 2 && lx <= 6) dot(lx, wy, col);
        if (rx >= 17 && rx <= 21) dot(rx, wy, col);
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
return tuning_fork_neuro_8bit;
},
function(){
const antique_hat_stand_mirror_8bit = (() => {
  // 鏡付きのアンティーク帽子掛け　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    d: "#4e2d1a", w: "#7c4928", l: "#a86839",
    b: "#9c6614", g: "#d99b26", y: "#ffe066",
    m: "#5e8db8", c: "#95c6eb", s: "#d9f2ff", h: "#ffffff"
  };

  const BASE = [
    "......yg......",
    ".....wlwd.....",
    "....wmscwd....",
    ".y..wsccwd..y.",
    ".g..wccmmw..g.",
    ".bg.wmcmmd.gb.",
    "..bg.wlwd.gb..",
    "..y..bggb..y..",
    "..gb.dwwd.bg..",
    "...gb.wl.bg...",
    "....b.dw.b....",
    "......wl......",
    ".....dwwd.....",
    "....dw..wd....",
    "...dw.wl.wd...",
    "..dw..dw..wd..",
    ".dw...wl...wd.",
    ".yg..bygb..gy."
  ];

  function scene(f) {
    art(5, 3, BASE, PAL);

    // 鏡面を斜めに走る柔らかな光
    const sweep = (f % 24) - 4;
    const mirror = [
      [10, 5], [11, 5], [12, 5],
      [9, 6], [10, 6], [11, 6], [12, 6],
      [9, 7], [10, 7], [11, 7], [12, 7],
      [10, 8], [11, 8], [12, 8]
    ];
    for (const [x, y] of mirror) {
      const diag = (x - 9) + (y - 5);
      if (diag === sweep || diag === sweep - 1) px(x, y, "#ffffff");
      else if (diag === sweep - 2 || diag === sweep + 1) px(x, y, "#d9f2ff");
    }

    // 四本の真鍮フックと頂点が順番にきらめく
    const tips = [[6, 6], [17, 6], [7, 10], [16, 10], [11, 3]];
    const idx = Math.floor(f / 7) % tips.length;
    const ph = f % 7;
    if (ph < 4) {
      const [tx, ty] = tips[idx];
      px(tx, ty, "#ffffff");
      if (ph === 1 || ph === 2) dot(tx, ty - 1, "#fff6b8");
    }
    const idx2 = (idx + 2) % tips.length;
    if (f % 12 < 3) {
      const [tx, ty] = tips[idx2];
      px(tx, ty, "#fff2a8");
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
return antique_hat_stand_mirror_8bit;
},
function(){
const roasted_corn_tea_cup_8bit = (() => {
  // 香ばしいとうもろこし茶の湯呑み　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    s: "#3e2620", S: "#5c392b", Y: "#f5c842",
    d: "#5a3622", m: "#8c5634", l: "#b87948", r: "#73442a",
    o: "#c97814", t: "#f0a828", g: "#ffd95e", h: "#fff4b8"
  };

  const CUP = [
    "...rrtgggttorr..",
    "..rgtgghgttggor.",
    "..rltoooooollrr.",
    "..rmllmmmmmmmd..",
    "..rllmmmmmmmdd..",
    "..rmmllmmmdddr..",
    "..rllmmmmmdddr..",
    "..rmmllmmmdddr..",
    "...dmmllmddds...",
    ".Y.ddmmmmddds..Y",
    "SSssddddddddssSS",
    ".ssssssssssssss."
  ];

  function steam(bx, f, phase) {
    for (let k = 0; k < 5; k++) {
      const m = (k + Math.floor(f / 2) + phase) % 7;
      if (m < 5) {
        const sx = bx + Math.round(Math.sin(k * 1.15 - f * Math.PI / 9 + phase) * 0.9);
        const sy = 7 - k;
        const c = k >= 3 ? "#b8c7dc" : "#eef4ff";
        dot(sx, sy, c);
        if (k === 1 || k === 2) dot(sx + 1, sy, "#d2dfed");
      }
    }
  }

  function scene(f) {
    art(4, 9, CUP, PAL);

    // 黄金色の液面の静かな揺らぎ
    const wx = Math.round(Math.sin(f * Math.PI / 9) * 2);
    px(10 + wx, 10, "#fff4b8");
    px(11 + wx, 10, "#ffd95e");
    px(13 - wx, 9, "#ffe880");
    if (f % 18 < 6) px(9 + (f % 3), 10, "#ffffff");

    // 受け皿の小さな金星きらめき
    const twinkle = Math.floor(f / 9) % 2;
    px(twinkle ? 5 : 19, 18, "#fff2a8");

    // 細い白い湯気
    steam(10, f, 0);
    steam(14, f, 3);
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
return roasted_corn_tea_cup_8bit;
},
function(){
const paper_mill_drying_barn_8bit = (() => {
  // 和紙を干す板壁の紙漉き小屋　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    R: "#657ea6", r: "#435678", q: "#2b364d",
    P: "#f2ece1", p: "#d4cbbd",
    W: "#91603f", w: "#69432d", d: "#452c1e",
    G: "#639e48", g: "#3b6931", e: "#705e4a",
    t: "#55667d", u: "#8cbfe8"
  };

  const BARN = [
    "......Rr........",
    ".....RRrr.......",
    "....RRPrrr......",
    "...RRPPPrrr.....",
    "..RRPPdPPrrr....",
    ".RRPPPdPPPrrr...",
    "rRPPPdPdPPPrrq..",
    "qqqqqqqqqqqqqqq.",
    ".dPwPwPwPwPwPd..",
    ".dwdwdwdwdwdwd..",
    ".dtuwdwwdwwdwd..",
    ".dtuwddwwdwwd...",
    ".dtwdddwwdwwd...",
    ".Gdddwwdwwdwwd..",
    "GGeeeeeeeeeeeGG.",
    ".ggggggggggggg.."
  ];

  function scene(f) {
    art(3, 4, BARN, PAL);

    // 干し板の木枠と白い和紙（右端の枠が切れないよう x<=20 に収める）
    const flutter = Math.sin(f * Math.PI / 9);
    const edge = flutter > 0.35 ? 1 : 0;
    const waveTip = Math.sin(f * Math.PI / 6) > 0.3 ? 1 : 0;

    // 干し板の木製フレーム
    for (let y = 11; y <= 18; y++) {
      const bx = 13 + Math.floor((y - 11) / 4);
      px(bx, y, "#69432d");
      px(bx + 1, y, "#91603f");
    }
    px(14, 19, "#452c1e");
    px(18, 19, "#452c1e");

    // 白い和紙シート（外枠黒が必ず右端に回るよう x<=20）
    for (let y = 12; y <= 17; y++) {
      const xStart = 14 + (y >= 15 ? 1 : 0);
      const xEnd = 18 + (y >= 15 ? 1 : 0) + (y >= 16 ? edge : 0);
      for (let x = xStart; x <= Math.min(20, xEnd); x++) {
        let c = "#fcfcfa";
        if (x === xStart) c = "#dce4ee";
        if (y === 17 && x < 19) c = waveTip ? "#ffffff" : "#d5dfeb";
        px(x, y, c);
      }
    }
    // 和紙表面を斜めに走る白い光沢
    const sheen = (f % 18) - 2;
    for (let j = 0; j < 6; j++) {
      const sx = 14 + sheen - Math.floor(j / 2);
      const sy = 12 + j;
      if (sx >= 14 + (sy >= 15 ? 1 : 0) && sx <= 19) {
        px(sx, sy, "#ffffff");
      }
    }
    // 風でめくれる右下端の白光
    if (edge) {
      px(20, 16, "#ffffff");
      px(20, 17, "#d5dfeb");
    }
    // 小屋窓の小さな明かりと桶水面のきらめき
    if (f % 24 < 6) px(9, 10, "#fff2c2");
    if (f % 16 < 5) px(5, 14, "#e6f6ff");
    if ((f + 8) % 16 < 5) px(6, 14, "#8cbfe8");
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
return paper_mill_drying_barn_8bit;
}
]);

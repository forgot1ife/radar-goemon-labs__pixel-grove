window.pixelBatch("9261-8bit",[
function(){
const terr_pond_lily_8bit = (() => {
  // 睡蓮の池　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d <= 1) {
          const c = fn(dx, dy, d);
          if (c) px(cx + dx, cy + dy, c);
        }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 土の側面（手前の厚み）
    ell(11.5, 14.5, 9, 5.4, (dx, dy) => (dy > 2 ? "#4a2e20" : "#6e482e"));
    // 緑の芝の土手
    ell(11.5, 12.6, 9, 5.7, (dx, dy, d) => {
      if (dy > 2.5 && d > 0.72) return "#286c36";
      if (dy < -2 && d > 0.5) return "#64c452";
      return "#3e9846";
    });
    // 澄んだ水色の池
    ell(11.5, 12.6, 6.8, 4.2, (dx, dy) => {
      if (dy <= -2.4) return "#2b7cd4";
      if (dy >= 2.1) return "#5ebef8";
      return "#3ea4ee";
    });
    // 水面のきらめき
    const sp = Math.floor(f / 6) % 4;
    const sparks = [[9, 10], [14, 15], [16, 12], [10, 14]];
    const [sx, sy] = sparks[sp];
    px(sx, sy, "#d6f6ff");
    px(sx + 1, sy, "#8be0ff");
    const [sx2, sy2] = sparks[(sp + 2) % 4];
    px(sx2, sy2, "#a8e8ff");

    // 池の縁の小石と花
    px(4, 12, "#8c96a4"); px(5, 12, "#6a7482"); px(5, 11, "#aeb8c6");
    px(17, 15, "#8c96a4"); px(18, 15, "#6a7482"); px(17, 14, "#aeb8c6");
    px(8, 18, "#fff4f8"); px(14, 18, "#fff4f8");
    px(6, 16, "#64c452"); px(19, 11, "#64c452");

    // 左奥のガマの穂
    const csw = Math.sin(a) > 0.45 ? 1 : 0;
    px(6, 8, "#2c6a32"); px(6, 7, "#2c6a32");
    px(6 + csw, 6, "#6e3b1e"); px(6 + csw, 5, "#8e522c");
    px(8, 7, "#2c6a32");
    px(8, 6, "#5a2f18"); px(8, 5, "#8e522c");

    // 泳ぐ赤い金魚の影
    const fx = Math.round(14.6 + Math.cos(a) * 1.9);
    const fy = Math.round(13.2 + Math.sin(a) * 1.1);
    px(fx, fy, "#e8462c");
    const tx = Math.round(14.6 + Math.cos(a - 0.55) * 1.9);
    const ty = Math.round(13.2 + Math.sin(a - 0.55) * 1.1);
    px(tx, ty, "#ff8a48");

    // ゆらり揺れる睡蓮の葉（左大・右小）
    const bob = Math.sin(a) > 0.5 ? 1 : 0;
    const lx = 9, ly = 12 + bob;
    px(lx - 2, ly, "#38a040"); px(lx - 1, ly, "#68d658"); px(lx, ly, "#68d658"); px(lx + 1, ly, "#38a040");
    px(lx - 2, ly + 1, "#2a7c34"); px(lx - 1, ly + 1, "#38a040"); px(lx, ly + 1, "#38a040"); px(lx + 1, ly + 1, "#2a7c34");
    px(lx - 1, ly - 1, "#68d658"); px(lx, ly - 1, "#38a040");
    // 白い睡蓮の花（くっきり白弁＋黄色い芯）
    px(lx - 1, ly - 1, "#ffffff"); px(lx + 1, ly - 1, "#f8b4cc");
    px(lx, ly - 1, "#ffd838");
    px(lx - 1, ly - 2, "#fff8fa"); px(lx, ly - 2, "#ffffff"); px(lx + 1, ly - 2, "#fff8fa");

    const rx = 13, ry = 10 + (Math.cos(a) > 0.5 ? 1 : 0);
    px(rx, ry, "#68d658"); px(rx + 1, ry, "#38a040");
    px(rx, ry + 1, "#38a040"); px(rx + 1, ry + 1, "#2a7c34");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_pond_lily_8bit;
},
function(){
const terr_cave_entrance_8bit = (() => {
  // 洞窟の入り口　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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

  function scene(f) {
    const a = f * TAU / N;
    const fl = Math.sin(a * 4) * 0.5 + Math.cos(a * 7) * 0.5;
    const warm = fl > 0.15;

    // ゴツゴツした茶色の岩山
    for (let y = 4; y <= 19; y++) {
      const t = (y - 4) / 15;
      const hw = Math.round(4 + t * 5.2 + (y === 9 || y === 13 ? 0.5 : 0));
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        if (y === 19 && (x < 4 || x > 19)) continue;
        let col = "#7a5034";
        if (x <= 12 - hw + 2 || (y < 9 && x < 12)) col = "#a67448";
        if (x >= 11 + hw - 2 || y >= 17) col = "#523224";
        if (y === 6 && x >= 7 && x <= 10) col = "#c89460";
        if (y === 10 && x <= 7) col = "#c89460";
        if ((x === 6 && y === 14) || (x === 16 && y === 9) || (x === 17 && y === 15)) col = "#523224";
        px(x, y, col);
      }
    }
    px(3, 18, ""); px(20, 18, "");
    px(5, 19, "#3e241b"); px(18, 19, "#3e241b");

    // 岩山の頂上の苔と草
    rect(8, 3, 7, 2, "#3ea044");
    rect(9, 2, 5, 1, "#6ed056");
    px(7, 4, "#266c30"); px(15, 4, "#266c30");
    px(10, 3, "#6ed056"); px(11, 3, "#6ed056");
    rect(9, 5, 5, 1, "#266c30");

    // ぽっかり開いた暗いアーチ状の洞窟口
    for (let y = 9; y <= 18; y++) {
      const hw = y === 9 ? 2 : y === 10 ? 3 : 4;
      for (let dx = -hw; dx <= hw; dx++) {
        const x = 11 + dx;
        if (y <= 10 || Math.abs(dx) === hw) {
          px(x, y, dx > 0 && warm ? "#68422e" : "#2b1f38");
        } else {
          px(x, y, "#161020");
        }
      }
    }
    // 洞窟内の床と松明の反射光
    rect(8, 17, 7, 2, "#7e5230");
    rect(9, 17, 5, 1, warm ? "#c88e4e" : "#a87440");
    rect(10, 18, 4, 1, warm ? "#e8aa5c" : "#c0884a");
    px(14, 12, warm ? "#d88a42" : "#965c32");
    px(14, 13, warm ? "#f2a44c" : "#b8743a");
    px(14, 14, warm ? "#f2a44c" : "#b8743a");
    px(14, 15, warm ? "#d88a42" : "#965c32");
    px(15, 13, warm ? "#ffc468" : "#d89448");
    px(15, 14, warm ? "#ffc468" : "#d89448");
    px(15, 15, warm ? "#e89a48" : "#b8743a");

    // 脇の小石
    px(4, 18, "#8c96a4"); px(5, 18, "#6a7482"); px(5, 17, "#aeb8c6");
    px(18, 18, "#8c96a4"); px(19, 18, "#586272");

    // 右脇の小さな松明
    rect(16, 13, 1, 6, "#5c3620");
    px(16, 13, "#8e5834");
    px(16, 12, "#ff5a20");
    px(17, 12, warm ? "#ff7a28" : "#e84a1c");
    px(16, 11, "#ffa828");
    px(16, 10, warm ? "#fff490" : "#ffd84c");
    if (fl > 0.25) px(17, 10, "#ff9224");
    else if (fl < -0.25) px(15, 10, "#ff9224");
    px(16, 9, warm ? "#ffd84c" : "");
    // 舞い上がる小さな火の粉（縁取りなしの軽やかな光点）
    const sp = f % 24;
    if (sp < 12) dot(16 + (sp % 5 === 0 ? 1 : 0), 8 - Math.floor(sp / 4), sp < 6 ? "#ffd84c" : "#ff6824");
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
return terr_cave_entrance_8bit;
},
function(){
const terr_wheat_field_8bit = (() => {
  // 黄金の麦畑　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 奥の木製フェンス
    rect(5, 5, 14, 1, "#8e5c34");
    rect(5, 7, 14, 1, "#6a4224");
    for (const fx of [5, 9, 13, 17]) {
      rect(fx, 4, 2, 5, "#a87042");
      px(fx + 1, 4, "#7a4c2a");
      px(fx, 3, "#c48c58");
    }

    // 手前の茶色い畑土ベース
    rect(4, 15, 16, 5, "#6e442c");
    rect(5, 20, 14, 1, "#3e2218");
    rect(4, 18, 16, 2, "#4c2c1c");
    rect(4, 15, 16, 1, "#8c5c3a");
    // 縁の小さな赤い花
    px(6, 17, "#e84838"); px(7, 17, "#58a842");
    px(17, 17, "#e84838"); px(16, 17, "#58a842");

    // ぎっしり並び波打って揺れる黄金色の麦の穂
    for (let r = 0; r < 3; r++) {
      const baseY = 11 + r * 2;
      for (let x = 4; x <= 19; x++) {
        const wave = Math.sin(ph * 2 - x * 0.5 - r * 0.8);
        const sway = wave > 0.45 ? 1 : wave < -0.45 ? -1 : 0;
        const tall = (x + r) % 2 === 0 ? 1 : 0;
        const bright = wave > 0.25;
        const tipX = Math.max(4, Math.min(19, x + sway));
        const stalkTop = baseY - 2 - tall;

        // 茎（陰影で束のメリハリを出す）
        px(x, baseY + 1, (x + r) % 3 === 0 ? "#6a3c12" : "#9c6418");
        px(x, baseY, tall ? "#b87c18" : "#8a5414");
        // 黄金の穂
        px(tipX, stalkTop + 1, bright ? "#ffd84c" : "#d8981c");
        px(tipX, stalkTop, bright ? "#fff5a8" : "#ffd84c");
        if (tall) px(tipX, stalkTop - 1, bright ? "#fffbe0" : "#ffec84");
      }
    }

    // 畑の角を少し丸める
    px(4, 19, ""); px(19, 19, "");
    px(4, 20, ""); px(19, 20, "");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_wheat_field_8bit;
},
function(){
const terr_cherry_hill_8bit = (() => {
  // 桜の小さな丘　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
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
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d <= 1) {
          const c = fn(dx, dy, d);
          if (c) px(cx + dx, cy + dy, c);
        }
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

  function puff(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (dx, dy, d) => {
      if (dy >= ry * 0.45 || (dy > 0.3 && d > 0.6)) return "#be4874";
      if (dy < -ry * 0.25 && dx <= 0.4) return "#ffeef6";
      if (dy < 0.35) return "#ffbad4";
      return "#e87aa4";
    });
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a) > 0.45 ? 1 : Math.sin(a) < -0.55 ? -1 : 0;

    // 丸い緑の丘
    ell(11.5, 16.9, 8.6, 3.8, (dx, dy, d) => {
      if (dy >= 1.8) return "#266c30";
      if (dy < -1.3 && d < 0.72) return "#6cd054";
      return "#3ea044";
    });
    // 足元の桃色の花びら
    px(5, 16, "#ffb8d4"); px(7, 17, "#fff0f6"); px(9, 16, "#ff8eb8");
    px(14, 17, "#ffb8d4"); px(16, 16, "#fff0f6"); px(18, 17, "#ff8eb8");
    px(11, 18, "#ffb8d4"); px(13, 18, "#fff0f6");

    // 幹（少し太めでどっしり）
    for (let y = 10; y <= 15; y++) {
      px(10, y, "#845038");
      px(11, y, "#5a3426");
      px(12, y, "#3c221b");
    }
    px(9, 15, "#5a3426"); px(13, 15, "#3c221b");
    px(9, 10, "#5a3426"); px(13, 10, "#3c221b");

    // もこもこ三つ房の満開桜冠（キノコ型にならない立体輪郭）
    puff(7.2 + sw, 9.0, 2.7, 2.3);
    puff(15.8 + sw, 9.0, 2.7, 2.3);
    puff(11.5 + sw, 9.4, 3.8, 2.0);
    puff(8.8 + sw, 6.6, 2.8, 2.4);
    puff(14.0 + sw, 6.6, 2.8, 2.4);
    puff(11.4 + sw, 5.2, 2.9, 2.4);
    // 枝陰の下ふち強調
    px(10 + sw, 10, "#9c325a"); px(11 + sw, 10, "#9c325a"); px(12 + sw, 10, "#9c325a");
    // きらっと光る花房ハイライト
    px(10 + sw, 4, "#fff8fc"); px(11 + sw, 4, "#fff8fc");
    px(8 + sw, 6, "#fff0f6"); px(14 + sw, 6, "#ffe4f0");

    // ひらひら舞う軽い花びら（縁取りなしで軽やかに）
    const petals = [
      [5, 11, 0], [18, 11, 12], [7, 13, 24], [16, 13, 36]
    ];
    for (const [bx, by, off] of petals) {
      const u = ((f + off) % N) / N;
      const dx = Math.round(Math.sin(u * TAU * 2) * 1.1 + u * 1.6);
      const dy = Math.floor(u * 5);
      dot(bx + dx, by + dy, off % 24 === 0 ? "#fff6fa" : "#ff9ec4");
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
return terr_cherry_hill_8bit;
},
function(){
const bg_blue_sky_clouds_8bit = (() => {
  // 青空と入道雲　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function puff(cx, cy, rx, ry) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d > 1) continue;
        let col = "#f4faff";
        if (dy >= ry * 0.45 || (dy > 0.4 && d > 0.62)) col = "#9ec0e6";
        else if (dy > 0.15) col = "#d8ebff";
        else if (dy < -0.2 && dx <= 0.6) col = "#ffffff";
        px(cx + dx, cy + dy, col);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 夏の鮮やかな青空グラデーション
    rect(3, 3, 18, 5, "#2064d6");
    rect(3, 8, 18, 5, "#3a8cf0");
    rect(3, 13, 18, 6, "#6ec0ff");
    // 遠景の小雲（ゆっくり左から右へ流れる）
    const sx = 3 + (Math.floor(f / 4) % 16);
    rect(sx, 11, 3, 1, "#d8f0ff");
    px(sx + 1, 10, "#f2faff");

    // 手前の緑の草原ライン
    rect(3, 19, 18, 2, "#349642");
    rect(3, 18, 18, 1, "#52bc54");

    // 太陽と煌めく光線
    rect(5, 5, 3, 3, "#ffd238");
    px(6, 6, "#fff8b8");
    px(5, 5, "#fff080");
    const ray = Math.floor(f / 4) % 4;
    if (ray % 2 === 0) {
      px(6, 3, "#fff494"); px(6, 9, "#fff494");
      px(3, 6, "#fff494"); px(9, 6, "#fff494");
    } else {
      px(4, 4, "#fff494"); px(8, 4, "#fff494");
      px(4, 8, "#fff494"); px(8, 8, "#fff494");
    }
    if (ray === 1 || ray === 2) px(10, 6, "#ffe46c");

    // もこもこ立体的な入道雲（ゆっくり揺らぐ）
    const drift = Math.sin(a) > 0.35 ? 1 : 0;
    puff(14.5 + drift, 8.2, 2.8, 2.7);
    puff(11.4 + drift, 10.6, 2.5, 2.4);
    puff(17.5 + drift, 11.4, 2.5, 2.4);
    puff(14.0 + drift, 13.0, 3.6, 2.6);
    puff(8.8 + drift, 14.8, 2.6, 2.0);
    puff(17.2 + drift, 14.8, 2.8, 2.0);
    // 雲頂ハイライト
    px(13 + drift, 6, "#ffffff"); px(14 + drift, 6, "#ffffff");
    px(10 + drift, 9, "#ffffff"); px(11 + drift, 9, "#ffffff");
    // 雲底の青灰シャドウ
    rect(7 + drift, 16, 12, 1, "#84addc");
    rect(9 + drift, 15, 8, 1, "#b4d2f0");
    // 小さなきらめき
    if (f % 16 < 6) px(19, 5, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_blue_sky_clouds_8bit;
},
function(){
const bg_rainy_city_window_8bit = (() => {
  // 雨の日の窓辺　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 雨雲の空（ガラス越し）
    rect(3, 3, 18, 7, "#3c5068");
    rect(3, 10, 18, 8, "#566e88");

    // 遠くの雨の街並みシルエット
    rect(4, 12, 3, 6, "#2c3c52");
    rect(7, 9, 4, 9, "#34465e");
    rect(12, 11, 4, 7, "#2c3c52");
    rect(16, 8, 4, 10, "#34465e");
    px(8, 12, "#8ca4b8"); px(9, 14, "#b8c898");
    px(17, 11, "#d8c884"); px(18, 13, "#8ca4b8");

    // 斜めに降る外の雨
    for (let i = 0; i < 6; i++) {
      const rx = 4 + ((i * 5 + Math.floor(f / 3)) % 16);
      const ry = 4 + ((i * 7 + f) % 13);
      px(rx, ry, "#98c0e0");
      px(rx - 1, ry + 1, "#7aa2c4");
    }

    // ガラスをすーっと流れ落ちる水滴
    const drops = [[6, 0], [14, 16], [18, 32]];
    for (const [dx, off] of drops) {
      const u = (f + off) % 48;
      const dy = 4 + Math.floor(u / 3.8);
      if (dy <= 16) {
        px(dx, dy, "#e4f6ff");
        if (dy > 4) px(dx, dy - 1, "#a4d4f8");
      }
    }

    // 木の窓枠（十字桟）
    rect(11, 3, 2, 15, "#6a4024");
    px(11, 3, "#8a5a36");
    rect(3, 10, 18, 1, "#8a5a36");
    rect(3, 11, 18, 1, "#52301a");
    // 外枠
    rect(3, 3, 18, 1, "#8a5a36");
    rect(3, 3, 1, 15, "#7a4c28");
    rect(20, 3, 1, 15, "#52301a");

    // 下の窓枠カウンター
    rect(3, 18, 18, 1, "#b47c48");
    rect(3, 19, 18, 1, "#7a4c28");
    rect(3, 20, 18, 1, "#52301a");

    // 右の窓辺の小さな鉢植え
    rect(15, 16, 3, 2, "#c85c34");
    px(17, 16, "#8e361c"); px(17, 17, "#8e361c");
    rect(15, 15, 3, 1, "#e07444");
    px(16, 14, "#2c7c38");
    px(15, 13, "#48a848"); px(16, 13, "#78d85c"); px(17, 13, "#48a848");
    px(16, 12, "#78d85c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_rainy_city_window_8bit;
},
function(){
const bg_night_city_lights_8bit = (() => {
  // 夜の街の夜景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const wins = [
    [4, 14, "#ffd858"], [5, 16, "#64e0ff"], [8, 10, "#ffd858"], [9, 12, "#fff4d0"],
    [8, 15, "#ff74b8"], [9, 16, "#ffd858"], [12, 13, "#64e0ff"], [13, 15, "#ffd858"],
    [15, 11, "#fff4d0"], [16, 13, "#ffd858"], [15, 16, "#ff74b8"], [19, 14, "#ffd858"],
    [19, 16, "#64e0ff"]
  ];

  function scene(f) {
    // 深い藍色の夜空
    rect(3, 3, 18, 5, "#141838");
    rect(3, 8, 18, 5, "#1e2454");
    rect(3, 13, 18, 8, "#2c326e");

    // 瞬く星々
    const stars = [[5, 5], [9, 4], [13, 6], [6, 8], [11, 7], [4, 7]];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const bright = ((Math.floor(f / 6) + i * 3) % 4) < 2;
      px(sx, sy, bright ? "#fff8c8" : "#6c7cb8");
    }

    // 輝く三日月
    px(17, 4, "#ffe870"); px(18, 4, "#fff8c4");
    px(18, 5, "#ffe870");
    px(18, 6, "#ffe870"); px(17, 7, "#ffe870"); px(18, 7, "#fff8c4");
    px(16, 7, "#ffd248");

    // ビル群シルエット
    rect(3, 13, 4, 6, "#1c2044");
    rect(7, 9, 4, 10, "#242a56");
    rect(11, 12, 3, 7, "#181c3a");
    rect(14, 10, 4, 9, "#242a56");
    rect(18, 13, 3, 6, "#1c2044");

    // ビル屋上の赤い航空障害灯
    const blink = (f % 24) < 12;
    px(8, 8, blink ? "#ff3848" : "#741c2c");
    px(16, 9, blink ? "#741c2c" : "#ff3848");

    // 色とりどりに灯り瞬く窓明かり
    for (let i = 0; i < wins.length; i++) {
      const [wx, wy, col] = wins[i];
      const on = ((Math.floor(f / 8) + i * 2) % 6) !== 0;
      px(wx, wy, on ? col : "#363c68");
    }

    // 下部の街明かり・路面反射ライン
    rect(3, 19, 18, 2, "#12142c");
    const shift = Math.floor(f / 6) % 3;
    const roadCols = ["#ffd858", "#ff74b8", "#64e0ff"];
    for (let x = 3; x <= 20; x += 2) {
      px(x, 19, roadCols[((x + shift) % 3)]);
      px(x + 1, 20, "#38427c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_night_city_lights_8bit;
},
function(){
const bg_underwater_sea_8bit = (() => {
  // 青い海中世界　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 海の青グラデーション
    rect(3, 3, 18, 3, "#52d4ff");
    rect(3, 6, 18, 6, "#24a4e4");
    rect(3, 12, 18, 6, "#1472be");

    // 差し込む太陽の光の筋（ゆらめく）
    const sw = Math.sin(a) > 0.35 ? 1 : 0;
    for (let j = 0; j < 11; j++) {
      px(6 + Math.floor(j * 0.4) + sw, 3 + j, j < 4 ? "#b4f4ff" : "#58c8f8");
      px(13 + Math.floor(j * 0.35) - sw, 3 + j, j < 5 ? "#b4f4ff" : "#58c8f8");
    }

    // 砂の海底
    rect(3, 18, 18, 3, "#d8b46c");
    rect(5, 17, 10, 1, "#f0d48c");
    rect(3, 20, 18, 1, "#b48c4c");
    px(10, 18, "#f0d48c"); px(15, 19, "#b48c4c");

    // 揺れる海草（左）
    const ksw = Math.sin(a) > 0 ? 1 : 0;
    px(4, 17, "#208844"); px(4, 16, "#208844"); px(4 + ksw, 15, "#46c85c");
    px(4 + ksw, 14, "#46c85c"); px(4, 13, "#78e878");
    px(19, 17, "#208844"); px(19 - ksw, 16, "#46c85c"); px(19 - ksw, 15, "#46c85c");

    // サンゴ（ピンク・オレンジ）
    px(7, 17, "#ff5a78"); px(7, 16, "#ff5a78"); px(6, 15, "#ff9ab0"); px(8, 15, "#ff9ab0");
    px(16, 17, "#ff8c38"); px(16, 16, "#ff8c38"); px(15, 15, "#ffc468"); px(17, 15, "#ffc468");

    // 小さな魚影（左右に泳ぐ）
    const f1x = 5 + ((Math.floor(f / 4)) % 12);
    px(f1x, 9, "#ff6e30"); px(f1x + 1, 9, "#ffd860"); px(f1x - 1, 9, "#ff6e30");
    const f2x = 17 - ((Math.floor(f / 5)) % 11);
    px(f2x, 12, "#ff9440"); px(f2x - 1, 12, "#fff09c");

    // 上へ昇る白い泡
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const bx = 5 + i * 4 + (Math.round(Math.sin(u * TAU * 2 + i)) > 0 ? 1 : 0);
      const by = 16 - Math.floor(u * 12);
      px(bx, by, i % 2 === 0 ? "#ffffff" : "#c8f4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_underwater_sea_8bit;
},
function(){
const bg_space_nebula_8bit = (() => {
  // 星雲の宇宙空間　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 深い黒紫の宇宙と斜めに広がる青〜ピンクの星雲
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = x - 10.0, v = y - 13.8;
        const rotU = u * 0.80 - v * 0.60;
        const rotV = u * 0.60 + v * 0.80;
        const d = (rotU / 6.5) * (rotU / 6.5) + (rotV / 3.4) * (rotV / 3.4);
        let col = "#0e0a20";
        if (d < 1.25) col = "#202054";
        if (d < 0.92) col = ((x + y) % 2 === 0) ? "#3454c4" : "#562c8a";
        if (d < 0.58) col = "#b83a94";
        if (d < 0.30) col = "#f068bc";
        if (d < 0.12) col = "#ffc8ee";
        px(x, y, col);
      }
    }

    // 遠い小さな青い衛星
    px(5, 6, "#68a8ff"); px(6, 6, "#b4e8ff"); px(5, 7, "#3864c8"); px(6, 7, "#68a8ff");

    // 右上に浮かぶくっきりした環付き惑星
    // 奥の環
    px(18, 5, "#ffb4dc"); px(19, 5, "#ffdcf0");
    // 惑星本体
    px(15, 5, "#b0b8f0"); px(16, 5, "#dce2ff");
    px(14, 6, "#8a92ce"); px(15, 6, "#c2caff"); px(16, 6, "#eef0ff"); px(17, 6, "#9aa2de");
    px(14, 7, "#6e74b0"); px(15, 7, "#9aa2de"); px(16, 7, "#b8c0f4"); px(17, 7, "#6e74b0");
    px(15, 8, "#585e96"); px(16, 8, "#747ab8");
    // 手前の斜め環
    px(13, 8, "#ffa8d8"); px(14, 8, "#ffe4f4"); px(15, 7, "#fff2fa");
    px(16, 6, "#ffe4f4"); px(17, 6, "#ffc4e4");

    // 瞬く星々
    const stars = [
      [8, 4, "#ffffff"], [11, 5, "#9cd4ff"], [4, 11, "#ffd8f0"],
      [18, 12, "#ffffff"], [15, 17, "#9cd4ff"], [6, 18, "#fff8b8"],
      [10, 19, "#ffffff"], [19, 18, "#ffd8f0"], [10, 12, "#fff8ff"]
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, col] = stars[i];
      const on = ((Math.floor(f / 6) + i * 5) % 4) !== 0;
      px(sx, sy, on ? col : "#5c5488");
    }

    // 横切る小さな流れ星
    if (f >= 12 && f <= 26) {
      const t = f - 12;
      const sx = 17 - Math.floor(t * 0.9);
      const sy = 11 + Math.floor(t * 0.55);
      px(sx, sy, "#ffffff");
      px(sx + 1, sy - 1, "#ffe8ff");
      if (t > 1) px(sx + 2, sy - 1, "#9cd4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_space_nebula_8bit;
},
function(){
const bg_bamboo_grove_8bit = (() => {
  // 静かな竹林　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function stalk(x, light, dark, nodeCol, w, step) {
    for (let y = 3; y <= 19; y++) {
      const isNode = ((y + step) % 5 === 0);
      for (let i = 0; i < w; i++) {
        if (isNode) px(x + i, y, nodeCol);
        else px(x + i, y, i === 0 ? light : dark);
      }
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a) > 0.35 ? 1 : 0;

    // 深い森の奥行き背景（竹の間がくっきり抜けて見える）
    rect(3, 3, 18, 9, "#2d5c3a");
    rect(3, 12, 18, 9, "#1c3d28");
    // 斜めに差し込む柔らかな木漏れ日
    const beamShift = Math.floor(Math.sin(a) * 1.2);
    for (let j = 0; j < 13; j++) {
      px(9 + Math.floor(j * 0.35) + beamShift, 3 + j, "#8cd478");
      px(10 + Math.floor(j * 0.35) + beamShift, 3 + j, j < 6 ? "#d8fab8" : "#a8e688");
    }

    // 奥の細い竹
    stalk(7, "#529a50", "#2f6434", "#1b3d22", 1, 1);
    stalk(15, "#529a50", "#2f6434", "#1b3d22", 1, 2);

    // 手前の太い青竹（隙間を空けてリズムよく配置）
    stalk(4, "#8ee05e", "#388c3c", "#184622", 2, 0);
    stalk(11, "#aef074", "#48a646", "#1d5228", 2, 2);
    stalk(18, "#8ee05e", "#388c3c", "#184622", 2, 1);

    // 下部の石畳の小道と苔の地面
    rect(3, 19, 18, 2, "#204e2a");
    rect(8, 18, 8, 3, "#5a6672");
    rect(9, 18, 6, 1, "#aebcc8");
    rect(8, 20, 8, 1, "#7d8b98");

    // 風に揺れる笹の葉（上部にすっきり）
    px(5 + sw, 5, "#c6f278"); px(6 + sw, 6, "#62c048"); px(7 + sw, 6, "#46a444");
    px(10 - sw, 4, "#c6f278"); px(9 - sw, 5, "#7cd052");
    px(13 + sw, 5, "#b6ee70"); px(14 + sw, 6, "#58b846");
    px(17 - sw, 7, "#c6f278"); px(16 - sw, 8, "#62c048");
    px(6 + sw, 10, "#a8ea6c"); px(13 + sw, 10, "#7cd052");

    // 舞い落ちる小さな笹の葉
    const u = (f % 48) / 48;
    px(16 - Math.floor(u * 10), 4 + Math.floor(u * 12), "#d8ff98");
    // きらめく木漏れ日の粒
    const sp = Math.floor(f / 6) % 4;
    const pts = [[10, 12], [13, 14], [9, 16], [14, 11]];
    px(pts[sp][0], pts[sp][1], "#f2ffd0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_bamboo_grove_8bit;
}
]);

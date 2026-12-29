window.pixelBatch("7221-16bit",[
function(){
const glass_herb_keeper_pod_16bit = (() => {
  // 葉を新鮮に保つガラスのハーブ容器 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const GLASS = ["#51819c", "#81b5cc", "#b6deed", "#dff5fc", "#ffffff"].map(rgb);
  const WATER = ["#1b6d82", "#389fb3", "#6cd1de", "#b3f3fa", "#edfeff"].map(rgb);
  const LEAF = ["#174520", "#276e2e", "#44a138", "#74cc4b", "#b2f078", "#e8ffbd"].map(rgb);
  const LID = ["#68828a", "#99b3ba", "#cfe3e8", "#f2fafc"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function leafCluster(cx, cy, r, sway, bright) {
    // 切れ込みのある元気なパセリ小葉
    const petals = 5;
    for (let i = 0; i < petals; i++) {
      const a = -Math.PI * 0.5 + (i - 2) * 1.15;
      const lx = cx + Math.cos(a) * r * 0.6 + sway;
      const ly = cy + Math.sin(a) * r * 0.52;
      oval(lx, ly, r * 0.36, r * 0.32, (x, y) => {
        const u = (x - lx) / (r * 0.36), v = (y - ly) / (r * 0.32);
        return rampPick(LEAF, bright + 0.5 - u * 0.28 - v * 0.34);
      });
      px(lx + Math.cos(a) * r * 0.25, ly + Math.sin(a) * r * 0.25, LEAF[4]);
    }
    oval(cx + sway, cy, r * 0.32, r * 0.3, LEAF[2]);
    px(cx + sway, cy - 1, LEAF[5]);
  }

  function render(f) {
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 0.6;
    const cx = 34;

    // ガラス円筒の外形（背景ガラス＋外枠）
    part(() => {
      // 上部ドーム型の蓋つまみ
      oval(cx, 9, 4.5, 2.5, (x, y) => y < 9 ? LID[3] : LID[1]);
      // 蓋リング
      oval(cx, 13, 15.6, 4.2, (x, y) => rampPick(LID, 0.78 - (x - cx) * 0.025 - (y - 13) * 0.08));
      // 円筒本体
      rect(cx - 15, 14, 31, 41, (x) => {
        const u = (x - cx) / 15;
        if (Math.abs(u) > 0.85) return GLASS[1];
        if (Math.abs(u) > 0.68) return GLASS[2];
        return GLASS[3];
      });
      oval(cx, 54, 15.5, 4.5, (x, y) => rampPick(GLASS, 0.72 - (x - cx) * 0.02 - (y - 54) * 0.08));
      // シリコン製の安定した底部カラー
      for (let y = 52; y <= 59; y++) {
        const half = y > 57 ? 14 : 16;
        for (let x = cx - half; x <= cx + half; x++) {
          px(x, y, rampPick(LID, 0.68 - (x - cx) * 0.024 - (y - 52) * 0.08));
        }
      }
      oval(cx, 59, 15.2, 2.6, (x) => x < cx ? LID[2] : LID[0]);
    });

    // 容器内の少量の水（奥の水色層）
    part(() => {
      for (let y = 41; y <= 52; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          const d = (y - 41) / 11;
          px(x, y, rampPick(WATER, 0.85 - d * 0.62 - Math.abs(x - cx) * 0.015));
        }
      }
      // 楕円の水面（メニスカス）
      oval(cx, 41, 14.0, 2.8, WATER[3]);
      // 広がる小さな波紋リング
      const r1 = 2 + ((f % 24) / 24) * 10;
      const r2 = 2 + (((f + 12) % 24) / 24) * 10;
      for (const rr of [r1, r2]) {
        if (rr < 11.5) {
          for (let a = 0; a < 36; a++) {
            const ang = a * Math.PI * 2 / 36;
            const rx = cx + Math.cos(ang) * rr;
            const ry = 41 + Math.sin(ang) * (rr * 0.2);
            px(rx, ry, rr < 7 ? WATER[4] : WATER[2]);
          }
        }
      }
    }, 0);

    // 水の中に浸かって立つ瑞々しい緑のパセリ小枝
    part(() => {
      // 3本の茎（水中部分は少し青みがかる）
      const stems = [
        [cx - 3, 50, cx - 7, 29],
        [cx, 51, cx + 1, 24],
        [cx + 3, 50, cx + 8, 30]
      ];
      for (const st of stems) {
        seg(st[0], st[1], st[2] + sway * 0.6, st[3], LEAF[1], 1.5);
        seg(st[0], st[1], st[2] + sway * 0.6, st[3], LEAF[3]);
      }
      // みずみずしい葉の塊（下→上の奥行き）
      leafCluster(cx - 7, 30, 5.2, sway * 0.8, 0.1);
      leafCluster(cx + 8, 31, 5.0, sway * 0.7, 0.05);
      leafCluster(cx - 1, 33, 4.8, sway * 0.5, 0.0);
      leafCluster(cx - 4, 24, 5.0, sway, 0.2);
      leafCluster(cx + 5, 25, 5.0, sway, 0.15);
      leafCluster(cx, 20, 5.2, sway * 1.1, 0.3);
    }, LEAF[0]);

    // 前面の透き通るガラスハイライトと波紋の縁光
    for (let y = 17; y <= 51; y++) {
      // 左のシャープな白い光帯
      main[y * N + (cx - 11)] = W;
      if (y > 20 && y < 48) main[y * N + (cx - 10)] = GLASS[3];
      // 右の細い補助光
      if (y > 19 && y < 49) main[y * N + (cx + 11)] = GLASS[2];
    }
    // 水面前縁のハイライト弧
    for (let x = cx - 12; x <= cx + 12; x++) {
      const y = 43 - Math.round((1 - Math.abs(x - cx) / 14) * 0.5);
      if (x % 3 !== 0) main[y * N + x] = WATER[4];
    }
    // 蓋の下の丸みリム光
    for (let x = cx - 13; x <= cx + 13; x++) {
      const ry = Math.round(16 + (1 - Math.abs(x - cx) / 15) * 1.1);
      main[ry * N + x] = GLASS[4];
    }

    // 葉とガラスを流れるみずみずしい露＆きらめき
    const t = f % 24;
    if (t < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][t];
      const sx = cx - 4, sy = 23;
      post.push([sx, sy, W]);
      for (let k = 1; k <= r; k++) {
        post.push([sx - k, sy, k === r ? LEAF[5] : W]);
        post.push([sx + k, sy, k === r ? LEAF[5] : W]);
        post.push([sx, sy - k, k === r ? LEAF[5] : W]);
        post.push([sx, sy + k, k === r ? LEAF[5] : W]);
      }
    }
    const t2 = (f + 24) % 48;
    if (t2 < 8) {
      post.push([cx + 7, 30, W]);
      if (t2 > 1 && t2 < 6) {
        post.push([cx + 6, 30, LEAF[5]]);
        post.push([cx + 8, 30, LEAF[5]]);
        post.push([cx + 7, 29, LEAF[5]]);
        post.push([cx + 7, 31, LEAF[5]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_herb_keeper_pod_16bit;
},
function(){
const hanging_macrame_hammock_16bit = (() => {
  // フリンジ揺れる吊り編み椅子 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const CORD = ["#75573f", "#9e7d5d", "#c7a882", "#e3cfb1", "#f5ebd8", "#fffaf0"].map(rgb);
  const WOOD = ["#593722", "#875734", "#b57d4d", "#dba870"].map(rgb);
  const CUSH = ["#8f4938", "#bf6952", "#e39178", "#f7bfa8"].map(rgb);
  const GOLD = ["#8a5d1c", "#c99230", "#f2c85b", "#fff2a8"].map(rgb);
  const BREEZE = rgb("#d8eaf7");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function render(f) {
    // ゆったり左右へ揺れる振り子運動
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 2.8;
    const lag = Math.sin(ph - 0.75) * 4.2;

    const topX = 34, topY = 10;
    const midX = 34 + sway * 0.55;
    const seatX = 34 + sway;
    const seatY = 41;

    // そよ風の小さな線
    if (Math.sin(ph) > 0.2) {
      post.push([11, 49, BREEZE]); post.push([12, 49, BREEZE]); post.push([13, 49, BREEZE]);
      post.push([10, 52, BREEZE]); post.push([11, 52, BREEZE]);
    } else if (Math.sin(ph) < -0.2) {
      post.push([55, 48, BREEZE]); post.push([56, 48, BREEZE]); post.push([57, 48, BREEZE]);
      post.push([56, 52, BREEZE]); post.push([57, 52, BREEZE]);
    }

    // 上部真鍮リングと編み込み吊り縄（V字に広がる）
    part(() => {
      oval(topX, topY, 3.3, 2.8, (x, y) => y < topY ? GOLD[3] : GOLD[1]);
      oval(topX, topY, 1.4, 1.2, 0);
      // 4本の吊り縄（太い生成りの紐）
      const anchors = [
        [seatX - 16, seatY - 3],
        [seatX - 11, seatY - 2],
        [seatX + 11, seatY - 2],
        [seatX + 16, seatY - 3]
      ];
      for (const a of anchors) {
        seg(topX, topY + 2, a[0], a[1], CORD[2], 1.3);
        seg(topX - 0.5, topY + 2, a[0] - 0.5, a[1], CORD[4]);
      }
      // 中ほどの飾り結び目
      oval(topX + sway * 0.12, topY + 6, 2.2, 1.6, CORD[3]);
      px(topX + sway * 0.12, topY + 6, CORD[5]);
    });

    // 背もたれの太いアーチ枠（生成りロープ巻き）
    part(() => {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const t = Math.PI + (i / steps) * Math.PI;
        const ax = midX + sway * 0.45 + Math.cos(t) * 16;
        const ay = 36 + Math.sin(t) * 16;
        oval(ax, ay, 2.0, 2.0, (x, y) => rampPick(CORD, 0.72 - (x - ax) * 0.2 - (y - ay) * 0.2));
      }
    });

    // 背もたれのマクラメ・ダイヤ格子編み（くっきり見やすく）
    part(() => {
      for (let row = 0; row < 4; row++) {
        const y = 24 + row * 4.2;
        const w = 13 + (row > 1 ? 2 : row);
        for (let k = -2; k <= 2; k++) {
          const x = midX + sway * 0.35 + k * (w * 0.35);
          if (Math.hypot(x - (midX + sway * 0.45), y - 36) > 14.5) continue;
          seg(x, y, x - 3, y + 3.8, CORD[1]);
          seg(x, y, x + 3, y + 3.8, CORD[0]);
          px(x - 1, y + 1, CORD[4]);
          // 木のビーズの結び目
          px(x, y, row % 2 === 0 ? WOOD[1] : CORD[5]);
        }
      }
    }, 0);

    // 座面の後ろにちらりと見える温かなクッション
    part(() => {
      oval(seatX, seatY - 4, 11.2, 5.2, (x, y) => {
        const u = (x - seatX) / 11.2, v = (y - (seatY - 4)) / 5.2;
        return rampPick(CUSH, 0.76 - u * 0.26 - v * 0.32);
      });
      // さりげない生成りのステッチ線
      seg(seatX - 6, seatY - 5, seatX + 6, seatY - 5, CUSH[3]);
    });

    // 手前の座面フープ（太い編み込み丸枠）
    part(() => {
      oval(seatX, seatY, 17.5, 4.3, (x, y) => {
        const u = (x - seatX) / 17.5, v = (y - seatY) / 4.3;
        return rampPick(CORD, 0.75 - u * 0.22 - v * 0.38);
      });
      // 縁のロープの節
      for (let x = -14; x <= 14; x += 4) {
        px(seatX + x, seatY - 1, CORD[5]);
        px(seatX + x + 1, seatY + 2, CORD[1]);
      }
    });

    // 座面の下から長く垂れて風に揺れる房飾り（1本ずつ軽やかに分ける）
    const tasselCount = 7;
    part(() => {
      for (let i = 0; i < tasselCount; i++) {
        const u = (i / (tasselCount - 1)) * 2 - 1;
        const bx = seatX + u * 13.0;
        const by = seatY + 3 + (1 - u * u) * 1.2;
        const len = 9 + (1 - Math.abs(u)) * 4;
        const tx = bx + lag * (0.85 + Math.abs(u) * 0.15) + Math.sin(ph * 1.5 + i * 0.7) * 1.0;
        const ty = by + len;
        seg(bx, by, tx, ty, i % 2 === 0 ? CORD[3] : CORD[2], 1.1);
        // 飾り木の玉
        px(bx, by + 1, WOOD[2]);
        px(tx, ty, CORD[5]);
      }
    }, CORD[0]);

    // 房先のふんわりハイライト
    for (let i = 0; i < tasselCount; i += 2) {
      const u = (i / (tasselCount - 1)) * 2 - 1;
      const bx = seatX + u * 13.5;
      const tx = bx + lag * 0.5;
      post.push([tx, seatY + 8, CORD[5]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hanging_macrame_hammock_16bit;
},
function(){
const kendo_bogu_kote_16bit = (() => {
  // 藍染めの堅牢な剣道の小手 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const INDIGO = ["#121c38", "#1d2f5e", "#2e4b8c", "#4c72ba", "#82a8e3", "#cfe2ff"].map(rgb);
  const LEATHER = ["#3b1f14", "#633521", "#8c5030", "#b5744a", "#d9a070", "#f2cca0"].map(rgb);
  const CORD = ["#5c1426", "#992439", "#d44457"].map(rgb);
  const STITCH = rgb("#9fb9e3");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function render(f) {
    // 手首が凛々しく小さく返る動きと艶の通過
    const ph = f * Math.PI / 24;
    const flex = Math.sin(ph) * 2.2;
    const glintPos = ((f % 36) / 36) * 58 + 5;

    // 筒（前腕を守る藍染刺し子布部分）左下→中央（存在感のあるサイズへ拡大）
    part(() => {
      poly([
        [7, 45], [24, 28], [38, 42], [22, 59], [10, 54]
      ], (x, y) => {
        const u = (x - 7) / 31, v = (y - 28) / 31;
        let l = 0.72 - u * 0.24 - v * 0.34;
        // 刺し子の斜め縫いドット織柄
        if ((x + y) % 4 === 0 && (x - y) % 4 === 0) l += 0.18;
        else if ((x + y) % 4 === 2 && (x - y) % 4 === 2) l -= 0.1;
        // 凛々しい艶の通り道
        if (Math.abs((x + y * 0.8) - glintPos) < 2.2) l += 0.3;
        return rampPick(INDIGO, l);
      });
      // 袖口の深い茶色鹿革の縁取りパイピング
      seg(7, 45, 19, 58, LEATHER[2], 2.5);
      seg(7, 45, 13, 51, LEATHER[4], 1.2);
      // 筒の下側から覗く赤い組み紐
      seg(15, 52, 22, 56, CORD[1]);
      px(17, 54, CORD[2]); px(21, 55, CORD[2]);
    });

    // 手首の飾り二段ケラ（蛇腹クッションの当て革）
    part(() => {
      for (let k = 0; k < 2; k++) {
        const ox = 25 + k * 5, oy = 30 - k * 2 + flex * 0.25;
        seg(ox, oy, ox + 12, oy + 13, (x, y) => {
          const d = (y - oy) / 13;
          return rampPick(k === 0 ? INDIGO : LEATHER, 0.78 - d * 0.4);
        }, 3.8);
        seg(ox + 1, oy + 1, ox + 9, oy + 10, k === 0 ? STITCH : LEATHER[4]);
      }
    });

    // 拳を守る厚みのある小手頭（藍染布＋鹿革補強ドーム）
    const fx = 44, fy = 24 - flex * 0.7;
    part(() => {
      oval(fx, fy, 14.5, 12.6, (x, y) => {
        const u = (x - fx) / 14.5, v = (y - fy) / 12.6;
        let l = 0.75 - u * 0.26 - v * 0.38;
        if (Math.abs((x + y * 0.8) - glintPos) < 2.5) l += 0.28;
        return rampPick(INDIGO, l);
      });
      // 甲に重ねた堅牢な茶色鹿革の補強パッチ
      oval(fx + 2, fy - 1, 10.6, 9.0, (x, y) => {
        const u = (x - (fx + 2)) / 10.6, v = (y - (fy - 1)) / 9.0;
        let l = 0.76 - u * 0.32 - v * 0.34;
        if (Math.abs((x + y * 0.8) - glintPos) < 2.0) l += 0.34;
        return rampPick(LEATHER, l);
      });
      // 拳頭の縫い目（飾りステッチ）
      seg(fx - 6, fy - 5, fx + 8, fy - 2, LEATHER[0]);
      seg(fx - 6, fy - 4, fx + 8, fy - 1, LEATHER[4]);
      // 繊細な光沢弧
      seg(fx - 4, fy - 7, fx + 4, fy - 5, LEATHER[5]);
    });

    // 小手頭の上縁に自然に沿うミトン型の親指革
    part(() => {
      const tx = 41 + flex * 0.2, ty = 15 - flex * 0.7;
      oval(tx, ty, 5.2, 4.0, (x, y) => {
        const u = (x - tx) / 5.2, v = (y - ty) / 4.0;
        return rampPick(LEATHER, 0.82 - u * 0.3 - v * 0.32);
      });
      seg(tx - 2, ty - 2, tx + 2, ty - 1, LEATHER[5]);
    });

    // 手首が返って艶が走る時のシャープな星光
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 18];
      if (r > 0) {
        const sx = 43, sy = Math.round(fy - 4);
        post.push([sx, sy, W]);
        for (let k = 1; k <= r; k++) {
          post.push([sx - k, sy, k === r ? LEATHER[5] : W]);
          post.push([sx + k, sy, k === r ? LEATHER[5] : W]);
          post.push([sx, sy - k, k === r ? LEATHER[5] : W]);
          post.push([sx, sy + k, k === r ? LEATHER[5] : W]);
        }
      }
    }
    // 刺し子の藍の艶 glint
    if (f >= 6 && f <= 12) {
      post.push([21, 41, INDIGO[5]]);
      post.push([22, 40, W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kendo_bogu_kote_16bit;
},
function(){
const raw_ochre_pigment_lump_16bit = (() => {
  // 絵の具の原料となる黄土の顔料塊 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const OCH = ["#4a230e", "#733912", "#a65b19", "#d18521", "#ebad31", "#fccf56", "#fff0a6"].map(rgb);
  const DUST_C = rgb("#f5bd3d");
  const DUST_H = rgb("#ffeb99");
  const DUST_S = rgb("#b86b1d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function grit(x, y) {
    return (((x * 29 + y * 53) % 11) - 5) * 0.025;
  }

  function render(f) {
    const ph = f * Math.PI / 24;

    // 周囲に柔らかく積もった黄土の細粉山
    part(() => {
      oval(39, 51, 21, 7.5, (x, y) => {
        const u = (x - 39) / 21, v = (y - 51) / 7.5;
        return rampPick(OCH, 0.56 - u * 0.16 - v * 0.36 + grit(x, y));
      });
      oval(23, 52, 15, 5.5, (x, y) => {
        const u = (x - 23) / 15, v = (y - 52) / 5.5;
        return rampPick(OCH, 0.62 - u * 0.18 - v * 0.32 + grit(x, y));
      });
      // 手前右のさらさらの粉山
      poly([
        [38, 53], [46, 44], [53, 47], [59, 53], [52, 57], [38, 56]
      ], (x, y) => {
        const slope = x < 46 ? 0.78 : 0.42;
        return rampPick(OCH, slope - (y - 44) * 0.025 + grit(x, y));
      });
      // 粉の粒感
      for (let i = 0; i < 24; i++) {
        const gx = 12 + (i * 19) % 45;
        const gy = 49 + (i * 7) % 7;
        px(gx, gy, i % 3 === 0 ? OCH[5] : OCH[2]);
      }
    });

    // ごつごつとした黄土の天然鉱物顔料塊（多面体カット）
    part(() => {
      // 外形ベース
      poly([
        [10, 44], [12, 30], [21, 18], [33, 15], [44, 21],
        [49, 34], [46, 47], [35, 52], [18, 51]
      ], (x, y) => rampPick(OCH, 0.42 + grit(x, y)));

      // 上面の明るい黄金色の面
      poly([[15, 29], [21, 18], [33, 15], [40, 22], [31, 28], [21, 32]], (x, y) => {
        return rampPick(OCH, 0.88 - (y - 15) * 0.015 + grit(x, y));
      });

      // 左側の温かな陽受け面
      poly([[10, 44], [12, 30], [21, 32], [24, 43], [18, 51]], (x, y) => {
        return rampPick(OCH, 0.68 - (y - 30) * 0.018 + grit(x, y));
      });

      // 中央のごつごつ斜め面
      poly([[21, 32], [31, 28], [38, 37], [35, 52], [24, 43]], (x, y) => {
        return rampPick(OCH, 0.56 - (x - 21) * 0.01 + grit(x, y));
      });

      // 右側の深い土色の陰影面
      poly([[31, 28], [40, 22], [44, 21], [49, 34], [46, 47], [35, 52], [38, 37]], (x, y) => {
        return rampPick(OCH, 0.25 + (38 - y) * 0.01 + grit(x, y));
      });

      // 稜線のシャープなハイライトと亀裂
      seg(21, 18, 31, 28, OCH[6]);
      seg(12, 30, 21, 32, OCH[6]);
      seg(21, 32, 31, 28, OCH[5]);
      seg(31, 28, 38, 37, OCH[0]);
      seg(24, 43, 35, 52, OCH[0]);
      // 鉱物らしいマットな割れ目
      seg(16, 37, 22, 38, OCH[1]);
      seg(39, 31, 45, 34, OCH[0]);
      seg(27, 21, 31, 23, OCH[3]);
      // 塊の上のチョークっぽい粒斑
      px(25, 22, OCH[6]); px(26, 22, OCH[6]);
      px(17, 34, OCH[5]); px(31, 36, OCH[4]);
    });

    // 手前の小さな割れ欠片チップ（細粉の中に馴染むように柔らかな土色縁取り）
    part(() => {
      poly([[11, 50], [16, 46], [21, 50], [17, 54]], (x, y) => y < 50 ? OCH[4] : OCH[1]);
      px(15, 48, OCH[6]);
    }, OCH[0]);
    part(() => {
      poly([[39, 48], [43, 44], [48, 49], [43, 52]], (x, y) => y < 48 ? OCH[5] : OCH[2]);
      px(42, 46, OCH[6]);
    }, OCH[0]);

    // 周囲にさらりと舞い上がる黄土の粉粒（はっきり見える黄金粒子）
    const specks = [
      [48, 42, 0, 1.0],
      [52, 37, 8, 1.2],
      [46, 33, 16, 0.9],
      [54, 46, 24, 1.1],
      [15, 27, 12, 0.9],
      [25, 16, 30, 1.0],
      [56, 33, 38, 0.8],
      [42, 23, 42, 1.0]
    ];
    for (let i = 0; i < specks.length; i++) {
      const sp = specks[i];
      const t = (f + sp[2]) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const x = Math.round(sp[0] + Math.sin(p * Math.PI * 2 + i) * 2.5 + p * 3.5);
      const y = Math.round(sp[1] - p * 11 * sp[3]);
      const col = t < 12 ? DUST_H : t < 24 ? DUST_C : DUST_S;
      post.push([x, y, col]);
      if (t > 4 && t < 24 && i % 2 === 0) {
        post.push([x + 1, y, DUST_C]);
      }
    }

    // 鉱物面の微細な雲母のきらめき
    const tw = f % 24;
    if (tw < 6) {
      post.push([24, 23, OCH[6]]);
      if (tw > 1 && tw < 4) {
        post.push([23, 23, DUST_C]);
        post.push([25, 23, DUST_C]);
      }
    }
    if (ph >= 0) {
      const t2 = (f + 12) % 24;
      if (t2 < 6) post.push([41, 35, OCH[5]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_ochre_pigment_lump_16bit;
},
function(){
const sand_hourglass_scarab_16bit = (() => {
  // 背に砂時計を乗せた黄金の甲虫 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const SHELL = ["#0a173d", "#122e6b", "#1f51a6", "#3d82de", "#85c2ff", "#dcf0ff"].map(rgb);
  const GOLD = ["#6e410c", "#ab7016", "#deab2c", "#ffde5c", "#fff7b8"].map(rgb);
  const GLASS = ["#5e96ad", "#99cfe0", "#d4f2fa", "#ffffff"].map(rgb);
  const SAND = ["#a3620f", "#d9971a", "#ffd147", "#fff29e"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawLeg(x0, y0, kx, ky, fx, fy, shade) {
    part(() => {
      const c1 = shade ? GOLD[1] : GOLD[3];
      const c2 = shade ? GOLD[0] : GOLD[2];
      seg(x0, y0, kx, ky, c1, 2.0);
      seg(kx, ky, fx, fy, c2, 1.8);
      px(kx, ky, GOLD[4]);
    });
  }

  function render(f) {
    const ph = f * Math.PI / 6; // とことこ小気味よい歩行
    const bob = Math.sin(ph) * 0.9;
    const stepA = Math.sin(ph) * 2.8;
    const stepB = -stepA;
    const cx = 33, cy = Math.round(41 + bob);

    // 奥の3本脚
    drawLeg(21, cy + 4, 15, cy + 8, 12 + stepB, 57, 1);
    drawLeg(32, cy + 5, 31, cy + 10, 29 + stepA, 58, 1);
    drawLeg(43, cy + 4, 48, cy + 8, 52 + stepB, 57, 1);

    // 背中の神秘的な極小砂時計（真鍮枠＋ガラス＋流れ落ち続ける黄金砂）
    const hx = 30, hy = Math.round(23 + bob * 0.6);
    part(() => {
      // 砂時計の台座爪
      poly([[hx - 8, hy + 10], [hx + 8, hy + 10], [hx + 10, hy + 13], [hx - 10, hy + 13]], GOLD[1]);
      // 上下真鍮キャップ
      rect(hx - 7, hy - 11, 15, 3, (x, y) => y === hy - 11 ? GOLD[4] : GOLD[2]);
      rect(hx - 7, hy + 8, 15, 3, (x, y) => y === hy + 8 ? GOLD[3] : GOLD[1]);
      // 両脇の黄金支柱
      seg(hx - 6, hy - 8, hx - 6, hy + 8, GOLD[2]);
      seg(hx + 6, hy - 8, hx + 6, hy + 8, GOLD[1]);
      px(hx - 6, hy - 4, GOLD[4]);
      // ガラス球（上・下）
      poly([[hx - 5, hy - 8], [hx + 5, hy - 8], [hx + 5, hy - 3], [hx + 1, hy], [hx - 1, hy], [hx - 5, hy - 3]], GLASS[1]);
      poly([[hx - 1, hy], [hx + 1, hy], [hx + 5, hy + 3], [hx + 5, hy + 8], [hx - 5, hy + 8], [hx - 5, hy + 3]], GLASS[1]);
      // 上の球に溜まる黄金砂（波打ちながら常にさらさら）
      poly([[hx - 4, hy - 6], [hx + 4, hy - 6], [hx + 4, hy - 3], [hx + 1, hy - 1], [hx - 1, hy - 1], [hx - 4, hy - 3]], (x, y) => y < hy - 4 ? SAND[3] : SAND[2]);
      // 下の球に積もる黄金砂山
      poly([[hx, hy + 2], [hx + 4, hy + 7], [hx - 4, hy + 7]], (x, y) => x < hx ? SAND[3] : SAND[1]);
      // さらさら落ち続ける極細の砂筋
      for (let y = hy - 1; y <= hy + 5; y++) {
        const drop = (y + Math.floor(f / 2)) % 3 === 0;
        px(hx, y, drop ? W : SAND[3]);
      }
      // ガラス左縁の白艶
      seg(hx - 4, hy - 7, hx - 4, hy - 4, W);
      seg(hx - 4, hy + 4, hx - 4, hy + 7, W);
      // 砂時計のてっぺん宝玉
      oval(hx, hy - 12, 1.5, 1.5, SHELL[4]);
      px(hx, hy - 13, W);
    });

    // 輝く青い甲殻の胴体
    part(() => {
      oval(cx, cy, 17.5, 10.5, (x, y) => {
        const u = (x - cx) / 17.5, v = (y - cy) / 10.5;
        let l = 0.72 - u * 0.25 - v * 0.42;
        // 甲殻を流れる煌めきライン
        const sh = ((f * 1.4) % 44) + 12;
        if (Math.abs(x - sh) < 2.2 && y < cy + 2) l += 0.32;
        return rampPick(SHELL, l);
      });
      // 甲殻の黄金縁取り・分割線
      seg(19, cy + 4, 47, cy + 3, GOLD[2]);
      seg(24, cy - 8, 22, cy + 8, GOLD[1]);
      seg(38, cy - 9, 41, cy + 5, GOLD[2]);
      seg(17, cy + 1, 45, cy, GOLD[3]);
      // 艶やかなハイライト弧
      seg(24, cy - 5, 36, cy - 6, SHELL[5]);
      px(37, cy - 5, SHELL[4]);
    });

    // 黄金の胸甲と角のある頭部
    part(() => {
      oval(47, cy + 1, 7.2, 6.2, (x, y) => rampPick(SHELL, 0.76 - (x - 47) * 0.05 - (y - cy) * 0.08));
      // 凛々しい黄金の大顎＆反り角
      poly([[51, cy - 2], [58, cy - 8], [59, cy - 5], [53, cy + 1]], (x, y) => y < cy - 3 ? GOLD[4] : GOLD[2]);
      poly([[51, cy + 2], [57, cy + 3], [54, cy + 6]], GOLD[1]);
      // 小さく輝く琥珀の瞳
      oval(49, cy, 1.5, 1.5, SAND[3]);
      px(49, cy - 1, W);
      // 額の黄金装飾
      px(46, cy - 3, GOLD[4]); px(47, cy - 3, GOLD[3]);
    });

    // 手前の3本脚（交互にとことこ動く）
    drawLeg(23, cy + 6, 17, cy + 11, 15 + stepA, 59, 0);
    drawLeg(34, cy + 6, 35, cy + 12, 34 + stepB, 60, 0);
    drawLeg(45, cy + 5, 51, cy + 10, 54 + stepA, 59, 0);

    // 舞う黄金の魔法砂粒
    const s = f % 16;
    if (s < 10) {
      post.push([hx - 9 - Math.floor(s * 0.2), hy - 2 + Math.floor(s * 0.4), SAND[3]]);
      post.push([hx + 8 + Math.floor(s * 0.3), hy - 6 + Math.floor(s * 0.3), GOLD[4]]);
    }
    if (f % 24 < 6) {
      post.push([hx + 1, hy + 2, W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_hourglass_scarab_16bit;
},
function(){
const bimetallic_bell_circuit_16bit = (() => {
  // 鳴り続ける電鈴の振動回路 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const WOOD = ["#3d1e14", "#6b3721", "#995432", "#c47949", "#e09e69"].map(rgb);
  const SILVER = ["#3b4859", "#697c94", "#9fb3c9", "#d4e4f2", "#ffffff"].map(rgb);
  const COIL = ["#590f1d", "#991d2b", "#d13438", "#f56756", "#ffb096"].map(rgb);
  const GOLD = ["#7a4c10", "#b8791d", "#e8b435", "#ffe170", "#fff7bd"].map(rgb);
  const WAVE = ["#195ca8", "#3b9cf5", "#85d6ff", "#e0f7ff"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function render(f) {
    // 素早い振動ハンマー周期（6コマごとに鐘をカチカチ叩く）
    const sub = f % 6;
    const hit = sub === 0 || sub === 1;
    const hamX = hit ? 33 : sub === 2 ? 36 : sub === 3 ? 38 : sub === 4 ? 37 : 35;
    const bellShake = hit ? -1 : 0;

    // 木の実験台ボード
    part(() => {
      poly([[9, 49], [58, 49], [60, 56], [7, 56]], (x, y) => {
        if (y === 49) return WOOD[4];
        if (y <= 51) return WOOD[3];
        if (y >= 55) return WOOD[0];
        return rampPick(WOOD, 0.56 - (x - 9) * 0.004);
      });
      seg(10, 53, 55, 53, WOOD[1]);
    });

    // 配線（銅線）
    part(() => {
      seg(14, 50, 26, 50, GOLD[1]);
      seg(26, 50, 44, 50, COIL[1]);
      seg(44, 50, 54, 49, COIL[2]);
    }, 0);

    // 回路の真鍮端子ねじ
    for (const tx of [12, 55]) {
      part(() => {
        rect(tx - 1, 45, 3, 5, GOLD[2]);
        oval(tx, 45, 2.2, 1.5, GOLD[3]);
        px(tx, 44, GOLD[4]);
      });
    }

    // 鐘の支柱
    part(() => {
      rect(21, 31, 3, 19, (x) => x === 21 ? SILVER[3] : SILVER[1]);
    });

    // 銀色のドーム鐘
    const bx = 22 + bellShake, by = 24;
    part(() => {
      oval(bx, by, 12.2, 11.8, (x, y) => {
        const u = (x - bx) / 12.2, v = (y - by) / 11.8;
        let l = 0.72 - u * 0.34 - v * 0.34;
        if (u < -0.25 && v < -0.15) l += 0.25;
        return rampPick(SILVER, l);
      });
      // 中央の真鍮ナット
      oval(bx, by, 2.8, 2.8, (x, y) => y < by ? GOLD[4] : GOLD[1]);
      // 鐘のハイライト三日月
      seg(bx - 7, by - 5, bx - 4, by - 8, SILVER[4]);
      seg(bx - 8, by - 2, bx - 7, by - 5, W);
    });

    // 右側の赤い電磁石コイル（2本の縦巻き鉄芯）
    for (const cx of [43, 51]) {
      part(() => {
        // 上下の鉄フランジ
        rect(cx - 4, 24, 9, 2, SILVER[3]);
        rect(cx - 4, 46, 9, 2, SILVER[2]);
        // 赤いエナメル線巻き胴
        rect(cx - 3, 26, 7, 20, (x, y) => {
          const u = (x - cx) / 3.5;
          const stripe = (y % 2 === 0) ? 0.14 : -0.12;
          return rampPick(COIL, 0.58 - u * 0.28 + stripe);
        });
        // 光る巻き線ハイライト
        for (let y = 27; y <= 45; y += 2) px(cx - 2, y, COIL[4]);
      });
    }
    // 鉄芯の連結金具
    part(() => {
      rect(42, 46, 12, 3, SILVER[1]);
      rect(42, 46, 12, 1, SILVER[3]);
    });

    // 震える細い叩き棒と真鍮ハンマー球
    part(() => {
      // 接点スプリング支柱
      rect(37, 39, 2, 11, GOLD[2]);
      // 細い叩き棒（しなる動き）
      seg(38, 43, hamX, 27, SILVER[3], 1.5);
      // 先端のハンマー玉
      oval(hamX, 26, 3.0, 3.0, (x, y) => rampPick(GOLD, 0.78 - (x - hamX) * 0.15 - (y - 26) * 0.15));
      px(hamX - 1, 25, GOLD[4]);
    });

    // 接点スパーク（叩き棒が離れる瞬間の極小放電）
    if (sub === 2 || sub === 3) {
      post.push([38, 39, W]);
      post.push([39, 38, WAVE[2]]);
      post.push([37, 40, WAVE[2]]);
    }

    // 鐘を叩いた瞬間のインパクト閃光
    if (hit) {
      post.push([33, 26, W]);
      post.push([32, 24, GOLD[4]]);
      post.push([33, 22, GOLD[4]]);
      post.push([31, 26, GOLD[4]]);
    }

    // 弾む青い音波アーク（左上〜左へくっきり2重に拡散）
    for (let w = 0; w < 2; w++) {
      const p = ((f + w * 12) % 24) / 24;
      const rad = 14 + p * 6.5;
      if (rad > 20.5) continue;
      const col = p < 0.35 ? WAVE[2] : p < 0.72 ? WAVE[1] : WAVE[0];
      for (let k = -5; k <= 5; k++) {
        const ang = Math.PI * 1.12 + k * 0.14;
        const ax = Math.round(bx + Math.cos(ang) * rad);
        const ay = Math.round(by + Math.sin(ang) * rad);
        if (ax >= 4 && ay >= 4 && ax <= N - 5 && ay <= N - 5) {
          post.push([ax, ay, col]);
          post.push([ax - 1, ay, WAVE[0]]);
          if (Math.abs(k) < 3 && p < 0.55) post.push([ax, ay + 1, WAVE[2]]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bimetallic_bell_circuit_16bit;
},
function(){
const frog_vocal_sac_16bit = (() => {
  // ぷくっと膨れるカエルの鳴嚢 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const FROG = ["#184a21", "#2b7826", "#54ad29", "#8cd93b", "#c5f76e", "#e8ffb0"].map(rgb);
  const SAC = ["#947e2c", "#c7b24c", "#ebdf73", "#faf5a8", "#fffee0"].map(rgb);
  const EYE = ["#6e410c", "#d99214", "#ffd538", "#fff5a8"].map(rgb);
  const WAVE = ["#2ea8a0", "#69e0c8", "#c2fff0"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function render(f) {
    // 24コマ周期でぽこっと2回大きく膨張＆収縮
    const t = f % 24;
    let puff = 0;
    if (t < 7) puff = Math.sin(t / 7 * Math.PI * 0.5);
    else if (t < 14) puff = 1 + Math.sin((t - 7) * 2.2) * 0.06;
    else if (t < 20) puff = Math.cos((t - 14) / 6 * Math.PI * 0.5);
    else puff = 0.08 * Math.sin((t - 20) / 4 * Math.PI);

    const rise = puff * 2.2;
    const squatY = Math.round(52 - rise * 0.3);

    // ぷっくり丸い後ろ脚（太もも）
    part(() => {
      oval(21, squatY - 5, 11.5, 8.2, (x, y) => {
        const u = (x - 21) / 11.5, v = (y - (squatY - 5)) / 8.2;
        return rampPick(FROG, 0.72 - u * 0.25 - v * 0.38);
      });
      // 足先指
      seg(12, squatY + 2, 23, squatY + 2, FROG[2], 2.2);
      px(10, squatY + 2, FROG[3]);
      px(11, squatY + 1, FROG[2]);
    });

    // 鮮やかな黄緑のカエル本体（横向き3/4）
    part(() => {
      poly([
        [10, 44], [15, 29 - rise], [26, 20 - rise], [39, 17 - rise],
        [49, 23 - rise], [51, 31 - rise], [42, 41], [28, 49], [14, 50]
      ], (x, y) => {
        const u = (x - 30) / 22, v = (y - (32 - rise)) / 18;
        let l = 0.76 - u * 0.16 - v * 0.42;
        // 背中のかわいい斑点
        if ((x - 23) ** 2 + (y - (29 - rise)) ** 2 < 7) l -= 0.28;
        if ((x - 30) ** 2 + (y - (25 - rise)) ** 2 < 5) l -= 0.25;
        return rampPick(FROG, l);
      });
      // 淡い黄緑のお腹ライン
      oval(30, 42 - rise * 0.3, 12, 6, (x, y) => rampPick(SAC, 0.55 - (y - 38) * 0.05));
      // 鼻の穴と穏やかな口線
      px(48, 24 - rise, FROG[0]);
      seg(36, 30 - rise, 50, 29 - rise, FROG[0]);
      // 頭上のハイライト
      seg(27, 20 - rise, 36, 18 - rise, FROG[5]);
    });

    // 手前の前足（地面をしっかりと支える）
    part(() => {
      seg(32, 37 - rise * 0.4, 34, 51, (x, y) => rampPick(FROG, 0.72 - (y - 36) * 0.03), 3.6);
      oval(38, 52, 5.2, 2.2, FROG[2]);
      px(42, 52, FROG[3]); px(40, 51, FROG[4]);
    });

    // 大きく飛び出した黄金の瞳（ぷくっと鳴く時に少し気持ちよさそうに細まる）
    part(() => {
      const ex = 39, ey = 17 - rise;
      oval(ex, ey, 5.4, 5.4, (x, y) => rampPick(FROG, 0.76 - (x - ex) * 0.06 - (y - ey) * 0.08));
      oval(ex + 1, ey, 3.8, 3.8 - puff * 0.5, (x, y) => rampPick(EYE, 0.85 - (y - (ey - 3)) * 0.14));
      // カエル特有の横長瞳孔
      rect(ex - 1, ey - 1, 5, 2, K);
      px(ex - 1, ey - 2, W); px(ex, ey - 2, EYE[3]);
    });

    // 主役：顎の下からぷくっと大きく膨らむ淡黄色の鳴嚢
    const sacRX = 5.5 + puff * 8.2;
    const sacRY = 3.8 + puff * 7.6;
    const sacX = 43 + puff * 2.5;
    const sacY = 34 + puff * 3.8;
    part(() => {
      oval(sacX, sacY, sacRX, sacRY, (x, y) => {
        const u = (x - sacX) / sacRX, v = (y - sacY) / sacRY;
        // 薄い皮膜が光を通すような柔らかな丸み
        let l = 0.72 - u * 0.25 - v * 0.28;
        if (Math.hypot(u + 0.35, v + 0.35) < 0.45) l += 0.3;
        return rampPick(SAC, l);
      });
      // 膨張時のほのかな筋感と光るハイライト
      if (puff > 0.35) {
        oval(sacX - sacRX * 0.32, sacY - sacRY * 0.3, Math.max(1.5, sacRX * 0.26), Math.max(1.2, sacRY * 0.2), SAC[4]);
        seg(sacX - sacRX * 0.2, sacY + sacRY * 0.3, sacX + sacRX * 0.4, sacY + sacRY * 0.4, SAC[1]);
        px(sacX - sacRX * 0.3, sacY - sacRY * 0.3, W);
      }
    });

    // 鳴嚢が膨れたときに弾む音波アーク
    if (t >= 4 && t <= 18) {
      const p = (t - 4) / 14;
      const rad = 11 + p * 8;
      const col = p < 0.35 ? WAVE[2] : p < 0.7 ? WAVE[1] : WAVE[0];
      for (let k = -4; k <= 4; k++) {
        const ang = 0.05 + k * 0.16;
        const wx = Math.round(44 + Math.cos(ang) * rad);
        const wy = Math.round(35 + Math.sin(ang) * rad);
        if (wx <= N - 5 && wy >= 6 && wy <= N - 5) {
          post.push([wx, wy, col]);
        }
      }
      if (p < 0.55) {
        for (let k = -2; k <= 2; k++) {
          const ang = 0.05 + k * 0.2;
          post.push([Math.round(44 + Math.cos(ang) * (rad - 4)), Math.round(35 + Math.sin(ang) * (rad - 4)), WAVE[2]]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frog_vocal_sac_16bit;
},
function(){
const feather_cape_pauldron_16bit = (() => {
  // 白い羽根が重なる翼の肩鎧 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const STEEL = ["#303b52", "#556885", "#8ca2bf", "#c4d4e8", "#f0f6fc", "#ffffff"].map(rgb);
  const FEATH = ["#7a8ea8", "#a8bbd1", "#d4e2f0", "#f0f6fc", "#ffffff"].map(rgb);
  const GOLD = ["#73450f", "#b0761c", "#e6b440", "#ffe478", "#fff7c2"].map(rgb);
  const GEM = ["#103978", "#2673cf", "#69bdff", "#e8f8ff"].map(rgb);
  const STRAP = ["#3d2224", "#663935", "#8f544c"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawFeather(bx, by, tx, ty, w, tint) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const mx = bx + dx * 0.58, my = by + dy * 0.58;
    part(() => {
      poly([
        [bx, by],
        [mx + nx * w, my + ny * w],
        [tx, ty],
        [mx - nx * w * 0.72, my - ny * w * 0.72]
      ], (x, y) => {
        const u = ((x - bx) * dx + (y - by) * dy) / (len * len);
        const side = ((x - bx) * nx + (y - by) * ny) / w;
        let l = 0.58 + u * 0.34 + side * 0.24 - tint * 0.16;
        if (Math.abs(side) < 0.14) l -= 0.14;
        return rampPick(FEATH, l);
      });
      seg(bx + dx * 0.15, by + dy * 0.15, tx - dx * 0.08, ty - dy * 0.08, FEATH[1]);
      seg(bx + dx * 0.35, by + dy * 0.35, mx + nx * w * 0.55, my + ny * w * 0.55, FEATH[4]);
      seg(bx + dx * 0.62, by + dy * 0.62, mx + nx * w * 0.35, my + ny * w * 0.35, FEATH[2]);
    });
  }

  function render(f) {
    const ph = f * Math.PI / 24;
    const glintX = ((f % 36) / 36) * 48 + 6;

    // 装着用の革ベルト（下から控えめに覗く）
    part(() => {
      poly([[15, 48], [26, 56], [24, 58], [13, 50]], STRAP[1]);
      px(21, 55, GOLD[2]); px(22, 54, GOLD[3]);
    });

    // 最上段の長い白い主羽根（風を受けて順番に波打つ）
    const outerTips = [
      [34, 15, 57, 10, 4.4],
      [36, 21, 60, 19, 4.2],
      [36, 28, 59, 28, 4.0],
      [34, 34, 56, 36, 3.8],
      [31, 40, 50, 43, 3.6]
    ];
    for (let i = 0; i < outerTips.length; i++) {
      const f0 = outerTips[i];
      const wave = Math.sin(ph - i * 0.65) * 1.9;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], 0.12);
    }

    // 中段の重なり白羽根
    const midTips = [
      [27, 23, 47, 16, 4.2],
      [29, 29, 48, 25, 4.0],
      [29, 34, 46, 33, 3.8],
      [27, 40, 41, 41, 3.6]
    ];
    for (let i = 0; i < midTips.length; i++) {
      const f0 = midTips[i];
      const wave = Math.sin(ph - i * 0.65 - 0.5) * 1.1;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], 0);
    }

    // 曲線が美しい銀の下段プレート（関節2層）
    part(() => {
      poly([
        [8, 47], [14, 37], [34, 41], [31, 52], [14, 55]
      ], (x, y) => {
        const u = (x - 8) / 26, v = (y - 37) / 18;
        let l = 0.72 - u * 0.25 - v * 0.3;
        if (Math.abs(x - glintX) < 2.2) l += 0.34;
        return rampPick(STEEL, l);
      });
      seg(9, 49, 30, 52, GOLD[2]);
    });

    // 曲線が美しい銀のメイン肩鎧ドーム
    part(() => {
      poly([
        [9, 36], [14, 24], [27, 21], [36, 29], [34, 44], [19, 48], [10, 44]
      ], (x, y) => {
        const u = (x - 9) / 27, v = (y - 21) / 27;
        let l = 0.78 - u * 0.28 - v * 0.36;
        if (Math.abs((x + y * 0.4) - glintX) < 2.4) l += 0.35;
        return rampPick(STEEL, l);
      });
      // 金縁装飾トリム
      seg(13, 25, 27, 21, GOLD[3], 1.5);
      seg(27, 21, 36, 29, GOLD[2], 1.5);
      seg(10, 43, 33, 44, GOLD[2], 1.5);
      // 鋲（リベット）
      px(13, 41, GOLD[4]); px(20, 42, GOLD[4]); px(28, 42, GOLD[4]);
      // 銀板のシャープな曲線ハイライト
      seg(14, 29, 22, 26, STEEL[5]);
      seg(13, 33, 19, 31, STEEL[4]);
      // 付け根を留めるサファイアの飾り宝玉
      oval(28, 30, 3.6, 3.6, GOLD[2]);
      oval(28, 30, 2.3, 2.3, (x, y) => y < 30 ? GEM[2] : GEM[0]);
      px(27, 29, GEM[3]);
    });

    // 宝玉と羽根先のきらめき
    const t = f % 24;
    if (t < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t];
      const gx = 27, gy = 29;
      post.push([gx, gy, W]);
      for (let k = 1; k <= r; k++) {
        post.push([gx - k, gy, k === r ? GEM[2] : W]);
        post.push([gx + k, gy, k === r ? GEM[2] : W]);
        post.push([gx, gy - k, k === r ? GEM[2] : W]);
        post.push([gx, gy + k, k === r ? GEM[2] : W]);
      }
    }
    if (f >= 24 && f <= 30) {
      post.push([56, 10 + Math.round(Math.sin(ph)), W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return feather_cape_pauldron_16bit;
},
function(){
const clipboard_diff_check_ui_16bit = (() => {
  // 内容一致を確認する二重書類UI 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const PAPER = ["#8a9cb8", "#b3c2d9", "#d6e2f0", "#eef4fa", "#ffffff"].map(rgb);
  const LINE = rgb("#7e94b5");
  const LINE_HIT = rgb("#2ea8ff");
  const SCAN = ["#1264cc", "#33a3ff", "#8cd9ff", "#ffffff"].map(rgb);
  const OK = ["#0d592d", "#18a34a", "#4be070", "#c2ffd0"].map(rgb);
  const BAR = ["#3866a8", "#5b92db"].map(rgb);
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    // 走査線が36コマかけて上から下へ駆け抜け、下端到達で右下の完了点がぽわっと光る
    const scanY = f < 36 ? 9 + Math.round((f / 35) * 47) : -99;
    const donePulse = f >= 32 && f <= 46 ? Math.sin((f - 32) / 14 * Math.PI) : 0;

    // 奥の書類シート（少し左上へずれて配置）
    part(() => {
      rect(10, 8, 33, 42, (x, y) => {
        if (x === 10 || y === 8) return PAPER[4];
        if (x >= 41 || y >= 48) return PAPER[1];
        return PAPER[2];
      });
      // 奥シートのヘッダ帯と本文ライン
      rect(14, 13, 18, 3, BAR[0]);
      for (let i = 0; i < 6; i++) {
        const ly = 20 + i * 5;
        const hit = scanY >= 8 && Math.abs(ly - scanY) < 4;
        rect(14, ly, i === 5 ? 12 : 20, 2, hit ? LINE_HIT : PAPER[0]);
      }
    });

    // 手前の書類シート（少し右下へ重なり、右上折り返し）
    part(() => {
      const x0 = 21, y0 = 15, w = 34, h = 43;
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x - (x0 + w - 8) + (y0 + 7 - y) > 7) continue;
          let col = PAPER[4];
          if (x >= x0 + w - 2 || y >= y0 + h - 2) col = PAPER[2];
          else if (x === x0 || y === y0) col = PAPER[4];
          else if (y > y0 + h - 5) col = PAPER[3];
          // 走査線の淡い通り跡
          if (scanY >= 15 && y >= scanY - 4 && y < scanY) col = SCAN[2];
          px(x, y, col);
        }
      }
      // 右上ドッグイヤー折り返し
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i <= j; i++) {
          px(x0 + w - 8 + i, y0 + 1 + j, i === j ? PAPER[1] : PAPER[2]);
        }
      }
      // ヘッダーと一致確認の本文行
      rect(x0 + 4, y0 + 6, 17, 3, (x) => x < x0 + 12 ? BAR[1] : BAR[0]);
      const widths = [25, 22, 26, 19, 24, 15];
      for (let i = 0; i < widths.length; i++) {
        const ly = y0 + 13 + i * 5;
        const passed = scanY >= ly;
        const near = scanY >= 15 && Math.abs(ly - scanY) < 4;
        rect(x0 + 4, ly, widths[i], 2, near ? SCAN[1] : (passed ? OK[1] : LINE));
      }
    });

    // 青い走査線ビーム（シート幅にぴたり合わせて上から下へ駆け抜ける）
    if (scanY >= 8 && scanY <= 57) {
      const bx0 = scanY < 15 ? 9 : (scanY > 50 ? 20 : 9);
      const bx1 = scanY < 15 ? 44 : 56;
      for (let x = bx0; x <= bx1; x++) {
        post.push([x, scanY, W]);
        if (scanY - 1 >= 7) post.push([x, scanY - 1, SCAN[1]]);
        if (scanY + 1 <= 58) post.push([x, scanY + 1, SCAN[2]]);
      }
      // 両端の青い光点
      post.push([bx0 - 1, scanY, SCAN[0]]);
      post.push([bx1 + 1, scanY, SCAN[0]]);
    }

    // 右下の緑の完了点バッジ
    const gx = 53, gy = 54;
    part(() => {
      const r = 5.4 + donePulse * 0.9;
      oval(gx, gy, r, r, (x, y) => {
        if (y < gy - 1) return donePulse > 0.35 ? OK[3] : OK[2];
        if (y > gy + 2) return OK[0];
        return OK[1];
      });
      // 白いミニチェックマーク
      seg(gx - 2, gy, gx - 1, gy + 2, W);
      seg(gx - 1, gy + 2, gx + 3, gy - 2, W);
      px(gx - 2, gy - 3, OK[3]);
    });

    // 完了瞬間の緑白いキラリ光
    if (donePulse > 0.45) {
      post.push([gx + 6, gy - 5, W]);
      post.push([gx + 5, gy - 5, OK[3]]);
      post.push([gx + 6, gy - 6, OK[3]]);
      post.push([gx + 6, gy - 4, OK[3]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clipboard_diff_check_ui_16bit;
},
function(){
const dialogue_skip_fast_ui_16bit = (() => {
  // 会話を早送りする二重羽根矢印UI 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const ORG = ["#7a200e", "#bd3e11", "#eb6817", "#ff962b", "#ffc454", "#ffeba6"].map(rgb);
  const ARR = ["#bfd4eb", "#e1eefc", "#ffffff"].map(rgb);
  const ARR_E = rgb("#82260c");
  const STREAK = rgb("#ffe29e");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (i - r + 0.5) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (i - r + 0.5) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) px(x + i, y + j, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawWingArrow(cx, cy, minX, maxX) {
    // 軽快で読みやすい二重の羽根型シェブロン矢印
    const pts = [
      [cx - 10, cy - 10],
      [cx - 2, cy - 10],
      [cx + 8, cy],
      [cx - 2, cy + 10],
      [cx - 10, cy + 10],
      [cx - 2, cy + 3],
      [cx + 1, cy],
      [cx - 2, cy - 3]
    ];
    part(() => {
      poly(pts, (x, y) => {
        if (x < minX || x > maxX) return 0;
        if (y <= cy - 4) return ARR[2];
        if (y >= cy + 5) return ARR[0];
        return ARR[1];
      });
    }, ARR_E);
  }

  function render(f) {
    // 2連続で軽快にすっと右へ滑る早送りリズム
    const t = f % 24;
    let slide = 0, streak = false, nudge = 0;
    if (t < 6) { slide = t * 0.9; streak = t >= 2; nudge = t >= 2 && t <= 4 ? 1 : 0; }
    else if (t < 11) { slide = (11 - t) * 0.35; }
    else if (t < 17) { slide = (t - 11) * 1.1; streak = t >= 12; nudge = t >= 13 && t <= 15 ? 1 : 0; }
    else { slide = Math.max(0, (23 - t) * 0.3); }

    const bx = 7 + nudge, by = 15, bw = 54, bh = 38;

    // ボタンの厚み立体ベース（押し込み感のある下部縁）
    part(() => {
      roundRect(bx, by + 4, bw, bh - 2, 10, (x, y) => {
        return y > by + bh - 4 ? ORG[0] : ORG[1];
      });
    });

    // 鮮やかな橙色の丸角ボタン表面
    part(() => {
      roundRect(bx, by, bw, bh - 5, 10, (x, y) => {
        const v = (y - by) / (bh - 5);
        const u = (x - bx) / bw;
        let l = 0.88 - v * 0.56 - u * 0.08;
        if (y <= by + 3 && x >= bx + 9 && x <= bx + bw - 9) l += 0.2;
        if (y >= by + bh - 8) l -= 0.14;
        return rampPick(ORG, l);
      });
      // 上縁の光沢ツヤ帯
      for (let x = bx + 11; x <= bx + bw - 11; x++) {
        px(x, by + 2, ORG[5]);
        if (x > bx + 15 && x < bx + bw - 22) px(x, by + 3, W);
      }
    });

    // 矢印の後を引く明るいスピードスジ
    if (streak) {
      const sy = by + 16;
      for (let i = 0; i < 6; i++) {
        if (bx + 8 + i < bx + bw - 6) {
          post.push([bx + 8 + i, sy - 6, STREAK]);
          post.push([bx + 6 + i, sy + 6, STREAK]);
        }
      }
    }

    // 二重の白い羽根矢印
    const cy = by + 16;
    drawWingArrow(bx + 20 + Math.round(slide * 0.75), cy, bx + 4, bx + bw - 5);
    drawWingArrow(bx + 34 + Math.round(slide), cy, bx + 4, bx + bw - 5);

    // 2発目の早送り時の小さな右端キラリ
    if (t >= 13 && t <= 16) {
      const gx = bx + bw - 8, gy = by + 7;
      post.push([gx, gy, W]);
      post.push([gx - 1, gy, ORG[5]]);
      post.push([gx + 1, gy, ORG[5]]);
      post.push([gx, gy - 1, ORG[5]]);
      post.push([gx, gy + 1, ORG[5]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dialogue_skip_fast_ui_16bit;
}
]);

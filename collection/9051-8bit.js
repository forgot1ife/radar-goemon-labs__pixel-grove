window.pixelBatch("9051-8bit",[
function(){
const mat_magic_dust_pile_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1e1533";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#f5f7ff", C: "#cdd7f0", S: "#94a3cc",
    A: "#70f2ff", B: "#4a90ff", I: "#5240cc", P: "#9a4aff", M: "#e675ff"
  };

  const pile = [
    "........AM........",
    ".......ABPM.......",
    "......AABPIP......",
    ".....AABBBPIP.....",
    "....ABBBIIPPMP....",
    "...AABBBBIIPPPM...",
    "..WAABBIBIIPPPMCW.",
    ".WWCCABBBBIPPPCCSW",
    "WWCCCWWAAIPPWWCCSS",
    ".SWWCCCCWWWWCCCSS.",
    "..SSSWWWCCCCSSSS..",
    "....SSSSSSSSSS...."
  ];

  const grains = [
    [11, 9, "#ffffff", "#70f2ff"],
    [10, 11, "#e675ff", "#9a4aff"],
    [12, 11, "#70f2ff", "#4a90ff"],
    [9, 13, "#ffffff", "#70f2ff"],
    [13, 13, "#ffb8ff", "#e675ff"],
    [11, 14, "#70f2ff", "#4a90ff"],
    [8, 15, "#b8c7ff", "#5240cc"],
    [14, 15, "#e675ff", "#9a4aff"]
  ];

  const motes = [
    { x: 11, off: 0, col: "#70f2ff" },
    { x: 8, off: 16, col: "#e675ff" },
    { x: 15, off: 32, col: "#ffffff" },
    { x: 13, off: 24, col: "#85a8ff" }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 8, pile, pal);
    // 粉の中の粒が青と紫にきらめく
    for (let i = 0; i < grains.length; i++) {
      const [x, y, hi, mid] = grains[i];
      const ph = (f + i * 7) % 16;
      if (ph < 5) px(x, y, hi);
      else if (ph < 9) px(x, y, mid);
    }

    // 昇っていく星光
    for (const m of motes) {
      const t = (f + m.off) % 24;
      if (t >= 18) continue;
      const y = 9 - Math.floor(t / 3);
      const x = m.x + ((t % 6 < 3) ? 0 : (m.off % 2 ? 1 : -1));
      if (y >= 2 && x >= 2 && x <= 21) {
        dot(x, y, t < 5 ? "#ffffff" : m.col);
        if (t >= 5 && t <= 9) {
          dot(x - 1, y, "#ffffff");
          dot(x + 1, y, "#ffffff");
          dot(x, y - 1, "#ffffff");
          dot(x, y + 1, "#ffffff");
        }
      }
    }

    flush();
    return canvas;
  };
})();
return mat_magic_dust_pile_8bit;
},
function(){
const inst_soprano_ukulele_8bit = (() => {
  const S = 24, N = 36;
  const K = "#26141a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    H: "#f2a461", M: "#bf622e", D: "#803319",
    N: "#4d1f18", S: "#210e14", W: "#fff7e8"
  };

  // くびれのある可愛いひょうたん型マホガニーウクレレ（4本の白いペグ付き）
  const uke = [
    "..............WNW.",
    ".............WNNNW",
    ".............NNWN.",
    "............WNNNW.",
    "...........NNWN...",
    "..........NWNM....",
    ".........NWNM.....",
    "....HHH.NWNM......",
    "...HMMMNNNM.......",
    "..HMMMSSSMM.......",
    "..HMMSSSMMD.......",
    "...HMWMMMD........",
    ".HHMMWMMMHH.......",
    "HMMNWNMMMMMD......",
    "HMMNNMMMMMMD......",
    "HMMMMMMMDMMD......",
    ".HMMMMMDMMD.......",
    "..DDDDDDDD........"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const dy = (f % 18 < 4) ? -1 : 0;

    map(3, 3 + dy, uke, pal);

    // 4本の弦の軽快な振動
    const tw = f % 12;
    if (tw < 6) {
      const sc = tw % 2 === 0 ? "#ffffff" : "#ffe896";
      px(8, 13 + dy, sc);
      px(9, 12 + dy, sc);
      px(11, 10 + dy, sc);
      px(12, 9 + dy, sc);
    }
    if (tw >= 6 && tw < 10) {
      px(10, 11 + dy, "#fff3b8");
      px(13, 8 + dy, "#ffffff");
    }

    // 南国のきらめき
    if (f >= 4 && f <= 11) {
      const k = f - 4;
      const c = k >= 2 && k <= 5 ? "#fff48a" : "#ffd24d";
      dot(19, 13, c);
      if (k >= 2 && k <= 5) { dot(18, 13, c); dot(20, 13, c); dot(19, 12, c); dot(19, 14, c); }
    }
    if (f >= 20 && f <= 27) {
      dot(5, 6, f >= 22 && f <= 25 ? "#ffffff" : "#ffe87a");
      dot(4, 7, "#ffe87a");
    }

    flush();
    return canvas;
  };
})();
return inst_soprano_ukulele_8bit;
},
function(){
const inst_classic_guitar_8bit = (() => {
  const S = 24, N = 36;
  const K = "#241414";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    H: "#ffd47a", L: "#ea9c3b", M: "#ba6722", D: "#6e2f16",
    N: "#471e15", S: "#1f0c0f", R: "#fff2cc", W: "#f5f8ff"
  };

  // くっきりした8の字ボディ＋細長いネックの飴色クラシックギター
  const guitar = [
    ".NNW..............",
    "WNNNW.............",
    ".NNNW.............",
    "..NNW.............",
    "...NWN...HH.......",
    "....NWN.HLLHH.....",
    ".....NWHLLLLMD....",
    ".....HLLLRRRLMD...",
    "....HLLLRSSSLMD...",
    "....HLLLRSSSLMD...",
    ".....HLLLRRRLMHH..",
    "......MLLWWLLLMH..",
    ".....HLLLMNMLMMMD.",
    "....HLLLLMMMMMMMD.",
    "....HLLLMMMMMMMMD.",
    ".....MLLLMMMMMMDD.",
    "......MMMMMMMDDD..",
    ".......DDDDDDDD..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 3, guitar, pal);
    // 細い弦ライン
    px(5, 5, "#f5f8ff");
    px(6, 6, "#f5f8ff");
    px(7, 7, "#f5f8ff");
    px(8, 8, "#f5f8ff");

    // 弦のぷるんとした振動
    const p = f % 18;
    if (p < 8) {
      const sh = p % 2 === 0 ? 1 : 0;
      px(7 + sh, 7, "#ffffff");
      px(8, 8 + sh, "#fff5b8");
      px(9 + sh, 9, "#ffffff");
      px(11, 13, p < 4 ? "#ffffff" : "#ffe680");
    }

    // 音色のきらめき
    if (f >= 6 && f <= 16) {
      const k = f - 6;
      const c = k >= 3 && k <= 7 ? "#fff6ad" : "#ffd25a";
      dot(19, 6 - (k > 5 ? 1 : 0), c);
      if (k >= 3 && k <= 6) {
        dot(18, 6, c); dot(20, 6, c); dot(19, 5, c); dot(19, 7, c);
      }
    }
    if (f >= 22 && f <= 30) {
      dot(4, 16, f >= 24 && f <= 28 ? "#ffffff" : "#ffe88a");
    }

    flush();
    return canvas;
  };
})();
return inst_classic_guitar_8bit;
},
function(){
const inst_silver_flute_8bit = (() => {
  const S = 24, N = 36;
  const K = "#192136";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 滑らかな一直線の銀管（上側ハイライト・下側陰影）
    for (let i = 0; i <= 15; i++) {
      const x = 4 + i;
      const y = 19 - i;
      px(x - 1, y - 1, "#f2f8ff");
      px(x, y - 1, "#c7daf0");
      px(x, y, "#8ea5c2");
      px(x + 1, y, "#506582");
    }
    // 歌口（リッププレート）と頭部管キャップ
    px(16, 5, "#ffffff");
    px(17, 5, "#192136");
    px(19, 3, "#a8c0db");
    px(20, 4, "#506582");

    // 整然と並ぶキーパッド
    const keys = [
      [5, 16], [7, 14], [9, 12], [11, 10], [13, 8]
    ];
    for (const [kx, ky] of keys) {
      px(kx, ky, "#192136");
      px(kx - 1, ky - 1, "#c4f0ff");
    }

    // 管体を滑らかに走る白い光沢
    const p = (f % 36) - 4;
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const col = g[y * S + x];
        if (!col || col === K) continue;
        const d = (x - 3) + (20 - y) * 0.85;
        if (d >= p && d < p + 2.2) {
          g[y * S + x] = (col === "#506582" || col === "#8ea5c2") ? "#d9efff" : "#ffffff";
        }
      }
    }

    const ki = Math.floor(f / 6) % keys.length;
    dot(keys[ki][0] - 1, keys[ki][1] - 2, "#ffffff");
    if (f >= 10 && f <= 18) {
      const k = f - 10;
      const c = k >= 2 && k <= 6 ? "#e6faff" : "#a6e8ff";
      dot(9, 6, c);
      if (k >= 3 && k <= 5) { dot(8, 6, c); dot(10, 6, c); dot(9, 5, c); dot(9, 7, c); }
    }
    if (f >= 24 && f <= 31) dot(18, 13, "#ffffff");

    flush();
    return canvas;
  };
})();
return inst_silver_flute_8bit;
},
function(){
const inst_alto_sax_8bit = (() => {
  const S = 24, N = 36;
  const K = "#291a10";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    B: "#2e2b38", W: "#fffbd1", H: "#ffea6b", G: "#f0b624",
    M: "#c77e12", D: "#87480f", I: "#54280a"
  };

  const sax = [
    ".BBHGG........",
    "..B..HG.......",
    ".....HG.......",
    ".....HGMD.....",
    ".....HGM......",
    ".....HGMD..HGG",
    ".....HGM..HIIG",
    ".....HGMD.HGGM",
    ".....HGM..HGMD",
    ".....HGMD.GGMD",
    ".....HGM..GGMD",
    ".....HGM.HGGMD",
    ".....HGMHGGMD.",
    ".....HGGGGMD..",
    "......GGMMD...",
    ".......DDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(5, 4, sax, pal);
    // キーの白いパール装飾
    const keys = [[9, 9], [9, 11], [9, 13], [9, 15]];
    for (const [kx, ky] of keys) px(kx, ky, "#fff5c2");

    // ベルの縁がきらりと輝く
    const t = f % 36;
    if (t < 10) {
      px(16, 9, "#ffffff");
      px(17, 9, "#fffbd1");
      px(18, 9, "#ffea6b");
      if (t >= 2 && t <= 6) {
        dot(18, 7, "#fffbd1");
        dot(19, 8, "#ffffff");
      }
    }
    // キーの光沢リレー
    const ki = Math.floor(f / 9) % keys.length;
    px(keys[ki][0], keys[ki][1], "#ffffff");

    // 音色の光粒がベルから立ち上る
    const m1 = f % 24;
    if (m1 < 16) {
      const y = 8 - Math.floor(m1 / 3);
      const x = 16 + (m1 % 8 < 4 ? 1 : 0);
      if (y >= 2) dot(x, y, m1 < 6 ? "#ffffff" : "#ffea6b");
    }
    const m2 = (f + 12) % 24;
    if (m2 < 14) {
      const y = 8 - Math.floor(m2 / 3);
      const x = 19 - (m2 > 7 ? 1 : 0);
      if (y >= 2 && x <= 21) dot(x, y, m2 < 5 ? "#fffbd1" : "#f0b624");
    }

    flush();
    return canvas;
  };
})();
return inst_alto_sax_8bit;
},
function(){
const inst_drum_stick_snare_8bit = (() => {
  const S = 24, N = 24;
  const K = "#241520";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", C: "#dde6f2", S: "#aebcd4",
    M: "#ccd8eb", m: "#8291ab",
    r: "#ff525e", R: "#d92938", D: "#8f1928"
  };

  const drum = [
    "....WWWWWWWW....",
    "..WWCCCCCCCCWW..",
    ".WWCCCCCCCCCCSW.",
    "WMMMMMMMMMMMMMMm",
    "mMrrMRRRMRRRMDMm",
    "mMrrMRRRMRRRMDMm",
    "mMrrMRRRMRRRMDMm",
    "mMRRMRRRMDDDMDMm",
    ".mMMMMMMMMMMMMm.",
    "..mmDDDDDDDDmm.."
  ];

  const lSeq = [0, 1, 2, 3, 2, 1, 2, 1, 1, 2, 3, 2, 2, 1, 2, 3, 2, 1, 0, 1, 2, 1, 2, 1];
  const rSeq = [2, 2, 1, 2, 3, 2, 1, 2, 1, 0, 1, 2, 0, 1, 2, 3, 2, 1, 2, 3, 2, 1, 2, 2];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(4, 10, drum, pal);
    const lLift = lSeq[f];
    const rLift = rSeq[f];

    // 左のバチ（先端を濃茶で引き締め）
    const lx1 = 10, ly1 = 12 - lLift;
    line(4, 3 + lLift, lx1, ly1, "#b57435");
    line(4, 2 + lLift, lx1, ly1 - 1, "#f0b86e");
    px(lx1, ly1, "#804920");
    px(lx1, ly1 - 1, "#ffe5ad");

    // 右のバチ
    const rx1 = 13, ry1 = 12 - rLift;
    line(19, 3 + rLift, rx1, ry1, "#b57435");
    line(19, 2 + rLift, rx1, ry1 - 1, "#f0b86e");
    px(rx1, ry1, "#804920");
    px(rx1, ry1 - 1, "#ffe5ad");

    // 叩いた瞬間の打面フラッシュと弾ける光
    if (lLift === 0) {
      px(9, 12, "#fff5bd"); px(10, 13, "#ffffff");
      dot(8, 7, "#fff2a8"); dot(10, 6, "#ffffff");
    }
    if (rLift === 0) {
      px(14, 12, "#fff5bd"); px(13, 13, "#ffffff");
      dot(15, 7, "#fff2a8"); dot(13, 6, "#ffffff");
    }

    flush();
    return canvas;
  };
})();
return inst_drum_stick_snare_8bit;
},
function(){
const inst_electric_keyboard_8bit = (() => {
  const S = 24, N = 36;
  const K = "#11121c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    H: "#7b88ad", S: "#535e7f", M: "#3b435e", B: "#272c40", K: "#11121c",
    C: "#6be3ff", c: "#2a8eb8",
    W: "#f7f9ff", w: "#c7d0e6"
  };

  const body = [
    ".HHHHHHHHHHHHHHHH.",
    "SMMBMMMBccBMMMBMMS",
    "SMKBMMMcCCcMMMBKMS",
    "SMMBMMMBccBMMMBMMS",
    "BBBBBBBBBBBBBBBBBB",
    "BWWKWWKWWWKWWKWWKB",
    "BWWKWWKWWWKWWKWWKB",
    "BWwWwWwWwWwWwWwWwB",
    "BwwwwwwwwwwwwwwwwB",
    ".BBBBBBBBBBBBBBBB."
  ];

  const leds = [
    [6, 10, "#ff4d6d"], [8, 10, "#ffd23f"],
    [15, 10, "#4ce07a"], [17, 10, "#b370ff"]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 7, body, pal);
    px(4, 9, "#11121c"); px(5, 8, "#11121c"); px(5, 10, "#11121c");
    px(19, 9, "#11121c"); px(18, 8, "#11121c"); px(18, 10, "#11121c");

    const li = Math.floor(f / 6) % leds.length;
    for (let i = 0; i < leds.length; i++) {
      const [lx, ly, col] = leds[i];
      px(lx, ly, i === li ? "#ffffff" : col);
      if (i === li) dot(lx, 6, col);
    }

    const wave = (f % 12 < 6) ? 0 : 1;
    px(11 + wave, 9, "#ffffff");
    px(12 - wave, 9, "#6be3ff");

    const keyXs = [4, 7, 10, 14, 17];
    const kx = keyXs[Math.floor(f / 3) % keyXs.length];
    px(kx, 14, "#fff2a8");
    px(kx, 15, "#ffe066");
    if (kx < 19) px(kx + 1, 14, "#fff2a8");
    px(kx, 16, "#f7f9ff");

    if (f % 18 < 6) dot(12, 5, "#6be3ff");

    flush();
    return canvas;
  };
})();
return inst_electric_keyboard_8bit;
},
function(){
const inst_hand_tambourine_8bit = (() => {
  const S = 24, N = 24;
  const K = "#26131c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    r: "#ff5964", R: "#d92438", D: "#8f182a",
    W: "#fffaf0", C: "#e3d8c5", S: "#bfaead",
    M: "#d9e8f5", m: "#6e86a8", s: "#465873"
  };

  // 鋼色の縁取りで銀色シンバルがはっきり見える赤いタンバリン
  const tamb = [
    "...sMMrrrrMMs...",
    "..mMMrWWWWrrMm..",
    ".rrrWWWWWWWWrrr.",
    ".rRWWWWWWWWWWCr.",
    "sMRWWWWWWWWWCCMs",
    "mMRWWWWWWWWCCSmM",
    ".RrrWWWWWWCCSRr.",
    ".DRRRCCCCCSSRRM.",
    "..DDRRRRRRRDDMm.",
    "...DDsMMMMsDDs..",
    "....DDmmmmDDD..."
  ];

  const jingles = [
    [7, 6], [16, 6], [4, 10], [19, 10], [10, 15], [14, 15]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    const active = f < 8 || (f >= 12 && f < 20);
    const shake = active ? (f % 2 === 0 ? -1 : 1) : 0;
    const dy = (f % 6 === 0) ? -1 : (f % 6 === 3) ? 1 : 0;
    map(4 + shake, 6 + dy, tamb, pal);

    // 銀色シンバルが順にきらりと輝く
    const idx = Math.floor(f / 2) % jingles.length;
    const [jx, jy] = jingles[idx];
    px(jx + shake, jy + dy, "#ffffff");
    if (shake > 0) {
      dot(21, 7 + (f % 4), "#fff4ad");
      dot(21, 13 - (f % 3), "#a6e8ff");
    } else if (shake < 0) {
      dot(2, 8 + (f % 4), "#fff4ad");
      dot(2, 13 - (f % 3), "#a6e8ff");
    }

    flush();
    return canvas;
  };
})();
return inst_hand_tambourine_8bit;
},
function(){
const inst_wood_xylophone_8bit = (() => {
  const S = 24, N = 36;
  const K = "#24151e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const barCols = [
    ["#ff4757", "#ff919c", "#bf1f34"],
    ["#ff9429", "#ffc278", "#c4620a"],
    ["#ffe033", "#fff49e", "#c49c00"],
    ["#4cd964", "#9effae", "#23993b"],
    ["#38bdf8", "#a8e3ff", "#177bb0"],
    ["#8c6eff", "#c7b8ff", "#5338bf"]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 温かな木製フレームと脚
    rect(3, 17, 18, 2, "#8a4e2b");
    rect(3, 18, 18, 1, "#572c18");
    px(4, 19, "#572c18"); px(5, 19, "#572c18");
    px(18, 19, "#572c18"); px(19, 19, "#572c18");

    const seq = [1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 2, 3];
    const step = Math.floor(f / 3) % seq.length;
    const hitIdx = seq[step];
    const impact = (f % 3 === 0);

    // 虹色の音板（左から右へ短くなる音階）
    for (let i = 0; i < 6; i++) {
      const x = 3 + i * 3;
      const h = 8 - Math.floor(i * 0.65);
      const y = 18 - h;
      const [mid, hi, lo] = barCols[i];
      rect(x, y, 2, h, mid);
      px(x, y, impact && i === hitIdx ? "#fffce8" : hi);
      px(x + 1, y, impact && i === hitIdx ? "#fffce8" : mid);
      px(x + 1, y + h - 1, lo);
      px(x, y + 2, "#3a222b");
    }

    // 上から斜めに構える2本の赤いバチ（柄を長く見せて分離を明確に）
    const lDip = (step % 2 === 0 && impact) ? 2 : (step % 2 === 0 ? 1 : 0);
    const rDip = (step % 2 === 1 && impact) ? 2 : (step % 2 === 1 ? 1 : 0);

    // 左バチ（左から中央寄りの音板へ）
    line(3, 4 + lDip, 9, 7 + lDip, "#f0c888");
    rect(8, 6 + lDip, 2, 2, "#ff4d64");
    px(9, 7 + lDip, "#b81d38");
    px(8, 6 + lDip, "#ff99a8");

    // 右バチ（右から右寄りの音板へ）
    line(20, 4 + rDip, 14, 7 + rDip, "#f0c888");
    rect(13, 6 + rDip, 2, 2, "#ff4d64");
    px(14, 7 + rDip, "#b81d38");
    px(13, 6 + rDip, "#ff99a8");

    // 叩かれた音板から跳ねるカラフルな光粒
    const hx = 3 + hitIdx * 3 + 1;
    const hy = 18 - (8 - Math.floor(hitIdx * 0.65));
    dot(hx, hy - 2 - (f % 3), barCols[hitIdx][1]);
    if (impact) dot(hx + (step % 2 ? -1 : 1), hy - 3, "#ffffff");

    flush();
    return canvas;
  };
})();
return inst_wood_xylophone_8bit;
},
function(){
const sport_dodgeball_red_8bit = (() => {
  const S = 24, N = 36;
  const K = "#29121a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // ドット絵として完璧に対称な真円と接地時のわずかな潰れマスク
  const roundMask = [
    "...######...",
    ".##########.",
    ".##########.",
    "############",
    "############",
    "############",
    "############",
    "############",
    "############",
    ".##########.",
    ".##########.",
    "...######..."
  ];

  const squashMask = [
    "...########...",
    ".############.",
    "##############",
    "##############",
    "##############",
    "##############",
    "##############",
    "##############",
    ".############.",
    "...########..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 0フレーム目は空中で丸く元気な位置からスタート
    const u = ((f + 9) % 18) / 18;
    const h = 4 * u * (1 - u);
    const squash = h < 0.08;
    const mask = squash ? squashMask : roundMask;
    const mw = mask[0].length;
    const mh = mask.length;
    const ox = squash ? 5 : 6;
    const oy = squash ? 9 : Math.round(7 - h * 4);
    const spin = f / N * Math.PI * 2 + 0.35;

    // 地面の楕円影
    const sr = h < 0.25 ? 5 : h < 0.65 ? 4 : 3;
    for (let dx = -sr; dx <= sr; dx++) {
      dot(12 + dx, 20, Math.abs(dx) < sr - 1 ? "#63708a" : "#96a3bd");
    }

    // 球面上の白ステッチラインとゴムの陰影
    for (let j = 0; j < mh; j++) {
      for (let i = 0; i < mw; i++) {
        if (mask[j][i] !== "#") continue;
        const nx = (i - (mw - 1) / 2) / (mw / 2);
        const ny = (j - (mh - 1) / 2) / (mh / 2);
        const d2 = Math.min(0.99, nx * nx + ny * ny);
        const nz = Math.sqrt(1 - d2);
        const rxp = nx * Math.cos(spin) + nz * Math.sin(spin);
        const onSeam = Math.abs(rxp) < 0.17 || (j === Math.floor(mh / 2) - 1);

        const lit = -nx * 0.5 - ny * 0.55 + nz * 0.65;
        let col;
        if (onSeam) col = lit > 0.3 ? "#ffffff" : "#ffd4d9";
        else if (lit > 0.90) col = "#ff8f99";
        else if (lit > 0.52) col = "#ff3b47";
        else if (lit > 0.18) col = "#d41e2e";
        else col = "#8c1124";
        px(ox + i, oy + j, col);
      }
    }

    // 左上のゴム艶スポット
    px(ox + 3, oy + 2, "#ffb8bf");

    flush();
    return canvas;
  };
})();
return sport_dodgeball_red_8bit;
}
]);

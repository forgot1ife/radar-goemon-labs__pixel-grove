window.pixelBatch("8991-8bit",[
function(){
const daily_umbrella_red_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#ff9b87", r: "#f04c4c", R: "#c92836", D: "#8a1829",
    s: "#b8cadb", S: "#5f7087",
    w: "#de9552", W: "#9e5c2b",
    c: "#6bcaff", C: "#ffffff", e: "#2d7ec2"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const canopy = [
    ".......s........",
    ".....LLLLRR.....",
    "...LLrRLrRRDD...",
    "..LrRrrLrRRRDR..",
    ".LrRrrrRrrRRRDR.",
    "LrrRrDRrrRDRRRDD",
    "RRDRRDRRRDRRDRRD",
    ".DD...DD...DD..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.85);
    buf = new Array(S * S).fill("");

    layer(() => {
      for (let y = 11; y <= 17; y++) {
        put(11 + (y < 14 ? sway : 0), y, y % 2 === 0 ? P.s : P.S);
      }
      put(11, 18, P.W); put(11, 19, P.w);
      put(12, 20, P.w); put(13, 20, P.W);
      put(14, 19, P.w); put(14, 18, P.W);
      paint(canopy, 4 + sway, 4);
      put(11 + sway, 3, P.s);
    });

    const drops = [
      [6, 8, 0.0],
      [16, 7, 0.33],
      [10, 10, 0.66]
    ];
    for (const [dx, sy, off] of drops) {
      const t = ((f / N) + off) % 1;
      const py = Math.round(sy + t * 9.5);
      const px = dx + (t < 0.45 ? sway : 0);
      if (py >= 5 && py <= 20) {
        put(px, py, P.C);
        put(px, py + 1, t < 0.45 ? P.c : P.e);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_umbrella_red_8bit;
},
function(){
const daily_lint_roller_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dce7f2", a: "#9fb1c7", d: "#4e5d75",
    l: "#c9e7ff", b: "#78bbf5", B: "#3a80cc", D: "#1e4e94",
    c: "#e6b880", C: "#ad743e",
    y: "#fff282", Y: "#f2b624", e: "#d18f14"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const handle = [
    ".......a.",
    "......wa.",
    ".....wa..",
    "....Ww...",
    "...Ww....",
    "..Ww.....",
    ".Wwa.....",
    "Wda......",
    ".aa......"
  ];
  const roller = [
    "...lllbbb...",
    "..llbbbbBB..",
    ".llbbbbBBBD.",
    "lbbbbBBBBCc.",
    "bbbBBBBBBcdC",
    "BBBBBBBBDddC",
    ".BBBBBBDdCc.",
    "..BBBBBDcc..",
    "...DDDDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.65 ? -1 : 0;
    const shift = Math.floor(f / 3) % 4;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(handle, 3, 12 + bob);
      paint(roller, 8, 4 + bob);
      for (let k = 0; k < 4; k++) {
        const sx = 10 + ((k + shift) % 5);
        const sy = 6 + ((k + shift) % 4);
        const cur = buf[(sy + bob) * S + sx];
        if (cur === P.b || cur === P.B) {
          put(sx, sy + bob, k % 2 === 0 ? P.W : P.l);
        }
      }
    });

    const sp = f % 18;
    if (sp < 12) {
      const sx = 19, sy = 5;
      put(sx, sy, P.W);
      if (sp >= 1 && sp <= 10) {
        put(sx - 1, sy, P.Y); put(sx + 1, sy, P.Y);
        put(sx, sy - 1, P.y); put(sx, sy + 1, P.y);
      }
      if (sp >= 4 && sp <= 7) {
        put(sx - 2, sy, P.e); put(sx + 2, sy, P.e);
      }
    } else {
      put(18, 17, P.W);
      if (sp >= 13 && sp <= 17) {
        put(17, 17, P.Y); put(19, 17, P.Y);
        put(18, 16, P.y); put(18, 18, P.y);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_lint_roller_8bit;
},
function(){
const daily_dish_soap_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dce8f5", a: "#9db0c7", s: "#5c756a",
    l: "#d4ffba", g: "#82e37d", G: "#3eb857", D: "#237a3d",
    b: "#b3e8ff", p: "#ffc8e8", y: "#fff4ab", e: "#63b1db"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const bottle = [
    "WWWWwww...",
    "w...WWa...",
    ".....a....",
    "...WWwa...",
    "...sssa...",
    "..llggGG..",
    ".lgGGGGGD.",
    ".lgGGWGGD.",
    ".lgGWlWGD.",
    ".lgGWWWGD.",
    ".lgGGwGGD.",
    ".lgGGGGGD.",
    ".gGGGGGDD.",
    ".gDDDDDDD.",
    "..DDDDDD.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const press = (f >= 6 && f <= 9) ? 1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(bottle, 7, 5);
      if (press) {
        put(7, 5, P.a);
        put(8, 6, P.W); put(9, 6, P.W); put(10, 6, P.w);
      }
      const shineY = 10 + Math.floor((f % 24) / 3);
      if (shineY >= 10 && shineY <= 17) put(9, shineY, P.W);
    });

    const bubbles = [
      [3, 15, 0.0, P.b],
      [18, 14, 0.35, P.p],
      [17, 7, 0.7, P.y]
    ];
    for (const [bx, by0, off, tint] of bubbles) {
      const t = ((f / N) + off) % 1;
      const by = Math.round(by0 - t * 6);
      if (by < 2) continue;
      if (t < 0.78) {
        put(bx + 1, by, P.e); put(bx + 2, by, P.e);
        put(bx, by + 1, P.e); put(bx + 1, by + 1, P.W); put(bx + 2, by + 1, tint); put(bx + 3, by + 1, P.e);
        put(bx, by + 2, P.e); put(bx + 1, by + 2, tint); put(bx + 2, by + 2, P.b); put(bx + 3, by + 2, P.e);
        put(bx + 1, by + 3, P.e); put(bx + 2, by + 3, P.e);
      } else if (t < 0.92) {
        put(bx, by, P.W); put(bx + 3, by, tint);
        put(bx + 1, by + 2, P.e); put(bx + 2, by - 1, P.W);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_dish_soap_8bit;
},
function(){
const daily_trash_can_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#e2edf7", a: "#adc0d6", s: "#74869e", d: "#46546b",
    i: "#2c3145", p: "#65748c", D: "#343d4f"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const bin = [
    ".Wwaaaaaaas.",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "wWwwaaaaassd",
    "waasssssssdd",
    ".ssssssssdd."
  ];
  const lidClosed = [
    "...WWwwaa...",
    ".WWwwwwaass.",
    "waaaaaasssdd"
  ];
  const lidMid = [
    "....WWww...",
    "..WWwwwas..",
    ".waaaassdd.",
    "d..d......."
  ];
  const lidOpen = [
    "..WW.",
    ".Wwa.",
    "Wwas.",
    "wwas.",
    "waad.",
    "assd.",
    "ssdd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let state = 0;
    if (f >= 6 && f <= 8) state = 1;
    else if (f >= 9 && f <= 21) state = 2;
    else if (f >= 22 && f <= 24) state = 1;
    const pedalDown = state > 0 ? 1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(bin, 6, 9);
      if (state > 0) {
        paint(["..iiiiiiii.."], 6, 9);
        if (state === 2) paint([".iDDDDDDDDi."], 6, 10);
      }
      put(9, 19 + pedalDown, P.p);
      put(10, 19 + pedalDown, P.W);
      put(11, 19 + pedalDown, P.a);
      put(12, 19 + pedalDown, P.a);
      put(13, 19 + pedalDown, P.p);
      put(14, 19 + pedalDown, P.D);
    });

    layer(() => {
      if (state === 0) paint(lidClosed, 6, 6);
      else if (state === 1) paint(lidMid, 5, 4);
      else paint(lidOpen, 4, 2);
      if (f >= 13 && f <= 16) put(9, 13, P.W);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_trash_can_8bit;
},
function(){
const daily_tissue_pack_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#d6f2ff", b: "#96d6fa", B: "#54aee8", D: "#2f78b3", s: "#1e4b73",
    W: "#ffffff", w: "#e2edf7", a: "#b4c6db",
    y: "#ffe985"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const pouchBack = [
    ".LLbbssssbbBB..",
    "LbBBbBBBBBBbBD.",
    "LbBbbLBBBByBBD.",
    "LbBByBBBBBBbBD.",
    "LbBBBBbLBBBBBD.",
    "BBBBBBBBBByBBD.",
    "DDDDDDDDDDDDDD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    buf = new Array(S * S).fill("");

    layer(() => {
      for (let j = 0; j < 9; j++) {
        const lift = (8 - j) / 8;
        const dx = Math.round(Math.sin(ph - lift * 1.4) * (0.4 + lift * 1.8));
        const width = j < 2 ? 8 - j : j < 6 ? 7 : 5;
        const x0 = 8 + dx + (j > 5 ? 1 : 0);
        for (let i = 0; i < width; i++) {
          let c = P.W;
          if (i === 0 && j > 1) c = P.w;
          if (i === width - 1) c = P.a;
          if (i === Math.floor(width / 2) && j > 2 && j < 7) c = P.w;
          put(x0 + i, 4 + j, c);
        }
      }
    });

    layer(() => {
      paint(pouchBack, 5, 13);
      for (let x = 7; x <= 16; x++) {
        put(x, 12, (x >= 9 && x <= 14) ? P.s : P.L);
      }
      put(4, 15, P.b); put(4, 16, P.B); put(4, 17, P.D);
      put(19, 15, P.B); put(19, 16, P.D); put(19, 17, P.D);
      put(6, 14, P.W); put(7, 14, P.L);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_tissue_pack_8bit;
},
function(){
const daily_keychain_house_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", s: "#dde7f2", a: "#9fb1c7", d: "#54657d",
    r: "#ff8c7a", R: "#e04242", M: "#991d2b",
    c: "#fff4d9", C: "#ebd0a0", t: "#b88e5e",
    o: "#8f4a24", b: "#78c2ed",
    y: "#fff082", Y: "#ebb128", g: "#a36e14"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const ring = [
    ".Wss.",
    "s...a",
    "s...a",
    ".aad."
  ];
  const house = [
    "...rr...",
    "..rRRM..",
    ".rRRRMM.",
    "rRRRRRMM",
    ".ccCCtt.",
    ".coCbCt.",
    ".coCCtt.",
    ".ttCCtt."
  ];
  const silverKey = [
    ".Ws.",
    "s.a.",
    ".sa.",
    ".sa.",
    "ssa.",
    ".sa.",
    "ssa."
  ];
  const goldKey = [
    ".yY.",
    "y.g.",
    ".Yg.",
    ".Yg.",
    ".Yyy",
    ".Yg.",
    ".ggg"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const swL = Math.round(Math.sin(ph) * 0.8);
    const swH = Math.round(Math.sin(ph - 0.7) * 0.75);
    const swR = Math.round(Math.sin(ph - 1.4) * 0.8);
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(silverKey, 4 + swL, 10);
    });
    layer(() => {
      paint(goldKey, 16 + swR, 10);
    });
    layer(() => {
      paint(ring, 9, 4);
      put(11, 8, P.a);
      paint(house, 8 + swH, 10);
      if (f >= 10 && f <= 16) put(10, 4, P.W);
      if (f >= 28 && f <= 34) put(17 + swR, 11, P.W);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_keychain_house_8bit;
},
function(){
const daily_slippers_pair_8bit = (() => {
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", f: "#f2e7d3", F: "#cbb899",
    b: "#f2d6b3", B: "#cfa476", t: "#a6794d",
    r: "#c94b42", R: "#942b2b",
    s: "#9c6b42", S: "#6b4426"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const slipper = [
    "....bbrbbrb..",
    "..WWfrbbrbbB.",
    ".WfffrbrrbrBt",
    "WffFfbrWbrrBt",
    "sFffFbrbrrRBS",
    ".ssSSSbbttSSS"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const hopA = (f >= 2 && f <= 5) ? -1 : 0;
    const hopB = (f >= 14 && f <= 17) ? -1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(slipper, 8, 5 + hopB);
      if (hopB < 0) put(20, 6, P.W);
    });
    layer(() => {
      paint(slipper, 3, 13 + hopA);
      if (hopA < 0) put(15, 14, P.W);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_slippers_pair_8bit;
},
function(){
const daily_water_bottle_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", s: "#dce8f5", a: "#9ab0c7", d: "#50627a",
    l: "#c8f2ff", b: "#7fd6f5", B: "#42a4d4", D: "#236c96"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const bottle = [
    "..Wsaa..",
    "..Wsadss",
    "..ssaa.d",
    ".llbbbD.",
    "llbbbbBD",
    "llbbbbBD",
    "llbbbbBD",
    "llbbbbBD",
    "llbbbbBD",
    "llbbbbBD",
    "lbbbbBDD",
    "lBBBBDDD",
    "lBBBBDDD",
    "lBBBBDDD",
    "aasssddd",
    ".ssdddd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(bottle, 8, 4);
      const sw = f * 1.1 - 6;
      for (let y = 8; y <= 17; y++) {
        const sx = Math.round(9 + sw - (y - 8) * 0.65);
        if (sx >= 9 && sx <= 14) {
          put(sx, y, P.W);
          if (sx + 1 <= 14) put(sx + 1, y, P.l);
        }
      }
      put(12, 11, P.W);
      put(11, 12, P.W); put(12, 12, P.l);
      put(11, 13, P.W); put(12, 13, P.W); put(13, 13, P.l);
      put(11, 14, P.l); put(12, 14, P.l);
    });

    const sp = f % 18;
    if (sp < 12) {
      put(5, 9, P.W);
      if (sp >= 1 && sp <= 10) {
        put(4, 9, P.B); put(6, 9, P.B);
        put(5, 8, P.b); put(5, 10, P.b);
      }
    } else {
      put(17, 6, P.W);
      if (sp >= 13 && sp <= 17) {
        put(16, 6, P.b); put(18, 6, P.b);
        put(17, 5, P.l); put(17, 7, P.l);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_water_bottle_8bit;
},
function(){
const daily_alarm_clock_blue_8bit = (() => {
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", s: "#e2edf7", a: "#9eb1c7", d: "#50627a",
    l: "#c8e7ff", b: "#78bcf5", B: "#3a82d4", D: "#1d4e91",
    r: "#e64045", y: "#fff285", Y: "#ffbe24", e: "#c47c10"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const bellL = [
    "..WW.",
    ".Wssa",
    "Wssaa",
    "saa.."
  ];
  const bellR = [
    ".WW..",
    "assW.",
    "aassW",
    "..aas"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ringing = f < 16;
    const jx = ringing ? (f % 2 === 0 ? -1 : 1) : 0;
    const jy = ringing ? ((f % 4 === 0) ? -1 : 0) : 0;
    const cx = 11 + jx, cy = 13 + jy;
    buf = new Array(S * S).fill("");

    layer(() => {
      put(7, 19, P.a); put(6, 20, P.d);
      put(15, 19, P.a); put(16, 20, P.d);

      const hx = ringing ? (f % 2 === 0 ? 10 : 12) : 11;
      put(11, 7 + jy, P.a);
      put(hx, 6 + jy, P.W);
      put(hx, 5 + jy, P.s);

      paint(bellL, 5 + jx, 4 + jy);
      paint(bellR, 13 + jx, 4 + jy);

      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 36) continue;
          if (d2 >= 21) {
            put(cx + dx, cy + dy, (dx + dy < -2) ? P.l : (dx + dy < 3) ? P.B : P.D);
          } else {
            put(cx + dx, cy + dy, (dy > 2) ? P.s : P.W);
          }
        }
      }
      put(cx, cy - 3, P.d); put(cx, cy + 3, P.d);
      put(cx - 3, cy, P.d); put(cx + 3, cy, P.d);
      put(cx, cy - 2, K); put(cx, cy - 1, K);
      put(cx + 1, cy, K); put(cx + 2, cy, K);
      put(cx - 1, cy + 1, P.r); put(cx - 2, cy + 2, P.r);
      put(cx, cy, P.r);
    });

    if (ringing && f % 4 < 2) {
      put(3, 5, P.Y); put(2, 6, P.e); put(3, 7, P.y); put(2, 8, P.Y);
      put(19, 5, P.Y); put(20, 6, P.e); put(19, 7, P.y); put(20, 8, P.Y);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_alarm_clock_blue_8bit;
},
function(){
const daily_bath_duck_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#fff59e", y: "#ffde4d", Y: "#f0ba24", d: "#bd7c14",
    o: "#ffb859", O: "#f57d24", m: "#bd4b18",
    p: "#ff9999", W: "#ffffff", K: "#251728",
    f: "#e0f2ff", F: "#9ec4e6", b: "#b8e8ff", c: "#ffdff2", e: "#63a9d6"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
  }

  const duck = [
    ".......LLyyY...",
    "......LyyWWyY..",
    "......yyWKyyY..",
    "......yyypYOoo.",
    ".......yyYOOmm.",
    "L.....LyyyyY...",
    "LL...LyyyyyY...",
    ".yyyyLLyyyyY...",
    ".yyYyyyyyYyd...",
    "..YYYYYYYYdd..."
  ];
  const foamA = [
    "..WW...WWW..WW..",
    ".WffWWffffWWffW.",
    "WffffffffffFfffW",
    ".FFFFFFFFFFFFFF."
  ];
  const foamB = [
    ".WWW..WW...WWW..",
    "WfffWWffWWffffW.",
    "WffffffffffFfffW",
    ".FFFFFFFFFFFFFF."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const sway = Math.round(Math.sin(ph) * 0.7);
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(duck, 4 + sway, 6 + bob);
    }, K);

    layer(() => {
      paint((f % 24 < 12) ? foamA : foamB, 4, 15);
    }, P.e);

    const t = f / N;
    const by = Math.round(13 - t * 9);
    const bx = Math.round(18 + Math.sin(ph * 2) * 1.1);
    if (by >= 3) {
      put(bx, by, P.e); put(bx + 1, by, P.e);
      if (t < 0.75) {
        put(bx - 1, by + 1, P.e); put(bx, by + 1, P.W); put(bx + 1, by + 1, P.b); put(bx + 2, by + 1, P.e);
        put(bx, by + 2, P.c); put(bx + 1, by + 2, P.e);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return daily_bath_duck_8bit;
}
]);

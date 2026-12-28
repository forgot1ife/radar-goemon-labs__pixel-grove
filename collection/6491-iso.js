window.pixelBatch("6491-iso",[
function(){
const brass_paper_weight_bird_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 52);

  const BRASS = hex("#e6b23e"), HI = hex("#fff4b0");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sh = -18 + (t / 48) * 36;
    function bCol(nx, ny, nz, l) {
      if (Math.abs(nx * 14 - sh) < 3) return HI;
      return l > 0.5 ? shade(BRASS, 1.2) : l > 0.05 ? BRASS : shade(BRASS, 0.65);
    }
    cyl3(b, 0, 0, -2, 2, 15, 15, shade(BRASS, 0.72), 1);
    ell3(b, -1, 0, 12, 16, 12, 10, BRASS, 2, bCol);
    rod3(b, -11, 0, 13, -24, 0, 21, 3.8, BRASS, 2);
    sph3(b, 12, 0, 24, 9.2, BRASS, 3, bCol);
    rod3(b, 19, 0, 24, 26, 0, 22, 2.5, shade(BRASS, 1.1), 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return brass_paper_weight_bird_iso;
},
function(){
const curved_wood_bookrack_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 54);

  const WOOD = hex("#d9b379");
  const BOOKS = [hex("#d93c3e"), hex("#3fa663"), hex("#3b82d6"), hex("#eba62a")];
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, sw = Math.sin(t / 36 * Math.PI * 2) * 1.4;
    // Birch base tray + standing colorful books!
    box3(b, -18, -11, 0, 18, 11, 4, WOOD, 1);
    for (let i = 0; i < 4; i++) {
      const bx = -13 + i * 7.5;
      box3(b, bx + (i === 0 ? sw : 0), -8, 4, bx + 5.5 + (i === 0 ? sw : 0), 8, 25 + (i % 2) * 5, BOOKS[i], 2);
    }
    // Wavy curved front wooden divider rail!
    for (let x = -18; x <= 18; x += 0.8) {
      const h = 11 - Math.cos(x * 0.28) * 4;
      box3(b, x, 9, 4, x + 1, 11.5, 4 + h, shade(WOOD, 1.15), 3);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return curved_wood_bookrack_iso;
},
function(){
const convection_spiral_paper_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const RED = hex("#e3443c"), WAX = hex("#f0ead8"), FIRE = hex("#ffbb2e"), WOOD = hex("#8c522c");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    // Wooden candle saucer + cream candle pillar + flame!
    cyl3(b, 0, 0, -2, 2, 11, 12, WOOD, 1);
    cyl3(b, 0, 0, 2, 13, 4.5, 4.5, WAX, 2);
    sph3(b, 0, 0, 16, 2.8, FIRE, 9);
    // Spinning red paper spiral rising above flame!
    for (let k = 0; k < 42; k++) {
      const v = k / 41, a = v * Math.PI * 6 - ph * 2, r = (1 - v) * 14 + 2;
      sph3(b, Math.cos(a) * r, Math.sin(a) * r, 21 + v * 19, 2.2, RED, 3);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return convection_spiral_paper_iso;
},
function(){
const pocket_shortwave_radio_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const CASE = hex("#687691"), DIAL = hex("#f5f0dc"), RED = hex("#eb463e"), WAVE = hex("#5ee0ff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, n = Math.sin(t / 36 * Math.PI * 2) * 5;
    // Compact retro dark-silver radio box in true 3D iso!
    box3(b, -18, -8, 0, 18, 8, 25, CASE, 1);
    // Front tuning face & moving red indicator needle!
    box3(b, -13, 8, 12, 9, 9.2, 20, DIAL, 2);
    box3(b, -2 + n, 9.2, 12, n, 10, 20, RED, 3);
    cyl3(b, 13, 8, 9, 11, 2.8, 2.8, shade(CASE, 1.3), 2);
    // Telescoping antenna rising straight up + signal rings!
    rod3(b, 13, 0, 25, 13, 0, 44, 1.4, hex("#dbe6f5"), 2);
    const p = (t % 18) / 18;
    ring3(b, 13, 0, 43, 3 + p * 8, 1.0, WAVE, 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return pocket_shortwave_radio_iso;
},
function(){
const street_book_exchange_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const BLUE = hex("#3278cc"), WOOD = hex("#8c522c"), BOOKS = [hex("#e64a3e"), hex("#ffcf4a"), hex("#54bd6b")];
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, glow = (t >= 12 && t < 36);
    // Post & miniature blue library cabinet!
    box3(b, -3, -3, -4, 3, 3, 12, WOOD, 1);
    box3(b, -13, -9, 12, 13, 9, 28, BLUE, 2, undefined, (u, v) => {
      if (u > 0.18 && u < 0.82 && v > 0.18 && v < 0.82) return glow ? hex("#fff2bf") : BOOKS[Math.floor(u * 6) % 3];
      return shade(BLUE, 0.92);
    });
    // Pitched overhang shingled roof!
    for (let z = 0; z <= 9; z += 0.6) {
      const s = 16 * (1 - z / 10.5);
      box3(b, -s, -11, 28 + z, s, 11, 28 + z + 0.7, shade(BLUE, 1.15), 3);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return street_book_exchange_iso;
},
function(){
const golden_rice_terrace_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 52);

  const GOLD = hex("#f0b526"), BUND = hex("#664424"), SUN = hex("#fff5b8");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, wv = Math.sin(t / 48 * Math.PI * 2);
    // Layered stepped golden rice terrace diorama block!
    for (let k = 0; k < 4; k++) {
      const y0 = -14 + k * 7;
      box3(b, -16, y0, 0, 16, y0 + 7.5, 18 - k * 4, (k % 2 ? shade(GOLD, 1.08) : GOLD), 1,
           (u) => Math.sin(u * 12 + wv * 2 + k) > 0.45 ? shade(GOLD, 1.25) : GOLD,
           undefined,
           (_u, v) => v > 0.8 ? BUND : shade(GOLD, 0.72));
    }
    sph3(b, -10, -12, 26, 4.6, SUN, 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return golden_rice_terrace_iso;
},
function(){
const coral_tidepool_shelf_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 52);

  const ROCK = hex("#736b78"), POOL = hex("#2ea8d4"), CORAL = hex("#f0545a"), ORNG = hex("#ff9238");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, bp = (t % 18) / 18;
    // Rocky tidal shelf disc with recessed blue pool basin!
    cyl3(b, 0, 0, -3, 6, 22, 22, ROCK, 1, undefined, (_u, _v, r) => r < 0.72 ? POOL : ROCK);
    // Branching coral clusters left & right!
    rod3(b, -12, -6, 6, -16, -9, 24, 2.8, CORAL, 2);
    rod3(b, -14, -7, 13, -7, -11, 22, 2.4, shade(CORAL, 1.15), 2);
    rod3(b, 12, -4, 6, 17, -2, 25, 2.8, ORNG, 2);
    rod3(b, 14, -3, 14, 9, 4, 22, 2.4, shade(ORNG, 1.15), 2);
    sph3(b, -2, 4, 7 + bp * 5, 2.0, hex("#ffffff"), 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return coral_tidepool_shelf_iso;
},
function(){
const lace_collar_blouse_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 56);

  const CLOTH = hex("#f2f6fc"), BOW = hex("#7faad9"), WOOD = hex("#8c522c");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sw = Math.sin(t / 48 * Math.PI * 2) * 2;
    // Cute white lace blouse displayed on a neat wooden iso bust stand!
    cyl3(b, 0, 0, -4, 0, 11, 11, WOOD, 1);
    rod3(b, 0, 0, 0, 0, 0, 11, 2.2, WOOD, 1);
    box3(b, -13, -6, 11, 13, 6, 34, CLOTH, 2);
    // Puff sleeves + scalloped white lace collar + blue silk bow!
    sph3(b, -16 + sw * 0.4, 0, 29, 6.4, CLOTH, 3);
    sph3(b, 16 + sw * 0.4, 0, 29, 6.4, CLOTH, 3);
    cyl3(b, 0, 0, 32, 36, 13, 11, hex("#ffffff"), 4);
    box3(b, -4.5, 6.5, 26, 4.5, 8.5, 31, BOW, 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return lace_collar_blouse_iso;
},
function(){
const hibiscus_rosehip_cup_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 54);

  const GLASS = hex("#c7e6f5"), TEA = hex("#d42644"), STEAM = hex("#f5dce3");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48;
    // Glass saucer dish!
    cyl3(b, 0, 0, -2, 2, 18, 22, GLASS, 1);
    // Clear cup filled with ruby rosehip tea!
    cyl3(b, 0, 0, 2, 16, 12, 15, TEA, 2);
    cyl3(b, 0, 0, 16, 20, 15, 15.5, GLASS, 2, undefined, (_u, _v, r) => r < 0.85 ? shade(TEA, 1.15) : hex("#ffffff"));
    ring3(b, 15, 0, 11, 5.2, 1.8, GLASS, 3);
    const sp = (t / 48) % 1;
    sph3(b, -3, 0, 24 + sp * 13, 2.8, STEAM, 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return hibiscus_rosehip_cup_iso;
},
function(){
const magnetic_maze_pen_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 50);

  const WOOD = hex("#cf8f52"), GROOVE = hex("#3b2112"), STEEL = hex("#d8e4f5"), RED = hex("#db3434");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const mx = Math.sin(ph) * 11, my = Math.sin(ph * 2) * 6;
    // Circular wooden maze tray slab with figure-8 recessed track!
    cyl3(b, 0, 0, -3, 4, 22, 22, WOOD, 1, undefined, (u, v) => {
      const d = Math.hypot(u * 22 - Math.sin(Math.atan2(v, u)) * 11, v * 22 - Math.sin(Math.atan2(v, u) * 2) * 6);
      return d < 2.8 ? GROOVE : shade(WOOD, 1.1);
    });
    // Silver rolling marble + angled red magnetic stylus pen!
    sph3(b, mx, my, 7.2, 3.6, STEEL, 2);
    rod3(b, mx, my, 10, mx + 8, my - 6, 30, 2.4, RED, 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return magnetic_maze_pen_iso;
}
]);

window.pixelBatch("6521-iso",[
function(){
const wooden_marble_solitaire_iso = (() => {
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

  const b = mkIso(sz, 40, 48);

  const WOOD = hex("#cf8f52"), BLUE = hex("#2e7ee0"), RED = hex("#e03838"), GRN = hex("#47b554"), YEL = hex("#f0b526");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, p = t < 20 ? t / 20 : 1;
    // Round wooden solitaire board slab!
    cyl3(b, 0, 0, -3, 4, 21, 21, WOOD, 1);
    for (const [x, y, c] of [[0,0,RED],[-10,0,GRN],[0,-10,YEL],[0,10,GRN],[10,10,RED]]) sph3(b, x, y, 7.5, 4.0, c, 2);
    // Hero blue marble arcing right over center red marble!
    sph3(b, -12 + p * 24, -4, 7.5 + Math.sin(p * Math.PI) * 14, 4.4, BLUE, 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return wooden_marble_solitaire_iso;
},
function(){
const vintage_ink_blotter_iso = (() => {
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

  const WOOD = hex("#b5733e"), PAPER = hex("#f0ead8"), BRASS = hex("#e6b23e");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, tilt = Math.sin(t / 36 * Math.PI * 2) * 0.22;
    // Curved rocking blotter pad + arched wood deck + turned handle knob!
    for (let x = -21; x <= 21; x += 0.8) {
      const z = Math.pow(x / 21, 2) * 8 + x * tilt;
      box3(b, x, -9, z, x + 1, 9, z + 3.5, (Math.abs(x + 4) < 3) ? hex("#26386e") : PAPER, 1);
      box3(b, x, -9, z + 3.5, x + 1, 9, z + 10.5, WOOD, 2);
    }
    rod3(b, 0, 0, 10, tilt * 8, 0, 26, 2.5, BRASS, 3);
    sph3(b, tilt * 8, 0, 28, 5.8, shade(WOOD, 1.15), 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return vintage_ink_blotter_iso;
},
function(){
const sliding_wood_tea_tray_iso = (() => {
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

  const b = mkIso(sz, 40, 46);

  const WOOD = hex("#6e3a20"), GOLD = hex("#f0be59");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sh = -18 + (t / 48) * 36;
    // True 2:1 isometric dark-lacquer tea tray with raised rims & lattice floor!
    box3(b, -18, -12, 0, 18, 12, 5, WOOD, 1, (u, v) => {
      if (Math.abs((u * 36 - 18) - sh) < 2.5) return shade(WOOD, 1.5);
      return ((Math.floor(u * 6) + Math.floor(v * 4)) % 2) ? shade(WOOD, 1.12) : WOOD;
    });
    box3(b, -18, -12, 5, 18, -10, 9, shade(WOOD, 1.1), 2);
    box3(b, -18, 10, 5, 18, 12, 9, shade(WOOD, 0.9), 2);
    box3(b, -18, -12, 5, -16, 12, 9, GOLD, 2);
    box3(b, 16, -12, 5, 18, 12, 9, GOLD, 2);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return sliding_wood_tea_tray_iso;
},
function(){
const bimetallic_strip_coil_iso = (() => {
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

  const b = mkIso(sz, 40, 46);

  const SILVER = hex("#c2d2e8"), COPPER = hex("#e68845"), RED = hex("#db3232");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, heat = 0.5 + 0.5 * Math.sin(t / 48 * Math.PI * 2);
    cyl3(b, 0, 0, -2, 6, 21, 21, SILVER, 1, undefined, (_u, _v, r) => r > 0.84 ? SILVER : hex("#eef5fc"));
    const turns = 2.6 + heat * 0.4;
    for (let k = 0; k <= 110; k++) {
      const v = k / 110, a = v * Math.PI * 2 * turns, r = 2 + v * (14 - heat * 2);
      sph3(b, Math.cos(a) * r, Math.sin(a) * r, 7.5, 1.5, k % 2 ? COPPER : SILVER, 2);
    }
    const ta = turns * Math.PI * 2;
    rod3(b, 0, 0, 9, Math.cos(ta) * 16, Math.sin(ta) * 16, 9, 1.3, RED, 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return bimetallic_strip_coil_iso;
},
function(){
const pocket_metronome_clip_iso = (() => {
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

  const CASE = hex("#383c52"), SCREEN = hex("#122436"), BLUE = hex("#5ee0ff"), RED = hex("#eb3838");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 24, pos = t < 12 ? t / 12 : 1 - (t - 12) / 12;
    const atEnd = (t <= 2 || t >= 22 || (t >= 11 && t <= 13));
    // Compact isometric black clip-on digital metronome!
    box3(b, -14, -9, 0, 14, 9, 31, CASE, 1);
    box3(b, -8, -9, 31, 8, -3, 37, shade(CASE, 1.3), 2);
    box3(b, -10, 9, 14, 10, 10.5, 26, SCREEN, 2);
    box3(b, -8 + pos * 14, 10.5, 15, -6 + pos * 14, 11.2, 25, BLUE, 3);
    sph3(b, 0, 10.2, 7, 2.6, atEnd ? RED : hex("#591c1c"), 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return pocket_metronome_clip_iso;
},
function(){
const harbor_tide_gauge_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1f1c2e",W:"#f8f6ee",L:"#d5d8d0",S:"#78859c",N:"#28344c",R:"#e64539",r:"#ff7b6b",M:"#9b673c",m:"#c48a54",B:"#236aa8",b:"#3f9ee0",C:"#9ce0ff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.40 + (x - y) * 0.8000, 41.60 + ((x + y) * 0.5 - z) * 0.8000]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, wl = Math.sin(t * Math.PI / 12) * 2.2;
      // 2:1 iso water slab
      box(0, 0, -16, 40, 40, 6 + wl * 0.4, "b", "B", "N");
      for (let i = -18; i <= 18; i += 6) beam("C", -18, i, -10 + wl * 0.4, 18, i, -10 + wl * 0.4, 0.8);
      // Striped square harbor tide pillar
      for (let k = 0; k < 6; k++) {
        const w = k % 2 === 0;
        box(0, 0, -10 + k * 6, 10, 10, 6, w ? "W" : "N", w ? "W" : "S", w ? "L" : "N");
      }
      // Wooden cap roof
      box(0, 0, 26, 13, 13, 3, "m", "M", "M");
      box(0, 0, 29, 8, 8, 2, "m", "m", "M");
      // Red bobbing float indicator
      box(9, 2, -6 + wl * 1.4, 6, 6, 5, "r", "R", "R");
      beam("C", 13, 5, -9 + wl * 0.5, 16, 9, -8 + wl * 0.8, 0.7);
    
    flush();
    return canvas;
  };
})();
return harbor_tide_gauge_iso;
},
function(){
const moonlit_windy_meadow_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#14172b",S0:"#1b2242",S1:"#314578",M:"#dce5f2",W:"#ffffff",H1:"#2b4c4a",H2:"#426e64",H3:"#6ca088",H4:"#a3ccb0",D:"#2e2636",d:"#473b4f",Y:"#faf0a0"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.0 + (x - y) * 0.74, 43.0 + ((x + y) * 0.5 - z) * 0.74]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 36, ph = t * Math.PI / 18;
      // 2:1 iso earth & meadow island block
      box(0, 0, -18, 42, 42, 8, "H2", "d", "D");
      box(0, 0, -10, 40, 40, 3, "H3", "H1", "H1");
      // Night sky back slab framing moon
      box(-19, -18, -7, 3, 38, 32, "S0", "S1", "S0");
      box(-18, -19, -7, 38, 3, 32, "S1", "S1", "S0");
      // Silver moon floating above meadow
      ellip(-8, -8, 18, 7, 7, 7, "W", "M", "S1");
      // Swaying grass blades across iso top
      for (let gx = -14; gx <= 14; gx += 7) {
        for (let gy = -14; gy <= 14; gy += 7) {
          const sw = Math.sin(ph - gx * 0.15) * 2.5;
          beam(gx + gy < 0 ? "H4" : "H3", gx, gy, -7, gx + sw, gy, 2 + (gx % 3), 1.0);
        }
      }
      // Dancing white fireflies
      beam("Y", Math.sin(ph) * 8, 4, 8 + Math.cos(ph) * 3, Math.sin(ph) * 8, 4, 9 + Math.cos(ph) * 3, 1.8);
      beam("W", 10, Math.cos(ph) * 8, 6, 10, Math.cos(ph) * 8, 7, 1.5);
    
    flush();
    return canvas;
  };
})();
return moonlit_windy_meadow_iso;
},
function(){
const amber_resin_platform_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241822",R0:"#3e343d",R1:"#594a4f",R2:"#7b6968",A1:"#b84c14",A2:"#e67e19",A3:"#ffae2b",A4:"#ffd966",W:"#fff5bd",M:"#4f7a3e"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.40 + (x - y) * 0.8000, 38.80 + ((x + y) * 0.5 - z) * 0.8000]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, p = Math.sin(t * Math.PI / 12) > 0;
      box(0, 0, -14, 38, 38, 11, "R2", "R1", "R0");
      box(4, -6, -12, 26, 26, 10, "R2", "R1", "R0");
      box(-17, 14, -4, 6, 6, 3, "M", "M", "R0");
      // Translucent golden amber block & drips
      box(0, 0, -3, 34, 34, 14, "A4", "A3", "A1");
      box(-6, 6, 11, 20, 18, 4, "W", "A4", "A2");
      box(-10, 17, -9, 6, 4, 9, "A3", "A2", "A1");
      box(12, 17, -8, 6, 4, 8, "A3", "A2", "A1");
      // Pulsing glowing light specks inside amber
      vox(p ? "W" : "A4", -6, 17.5, 4); vox(p ? "W" : "A4", -5, 17.5, 4);
      vox(p ? "A4" : "W", 6, 17.5, 2); vox(p ? "A4" : "W", 17.5, 4, 5);
    
    flush();
    return canvas;
  };
})();
return amber_resin_platform_iso;
},
function(){
const pleated_sailor_beret_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2033",W:"#ffffff",C:"#e0e9f5",S:"#a6b8d4",N0:"#1a2a54",N1:"#28417c",N2:"#4163ab",G:"#ffd15c"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [36.38 + (x - y) * 0.9043, 37.29 + ((x + y) * 0.5 - z) * 0.9043]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, sw = Math.sin(t * Math.PI / 12) * 3;
      // Navy headband cylinder
      cyl(0, 0, -4, 7, 16, "N2", "N1", "N0", 16);
      box(15, 3, -2, 3, 4, 3, "G", "G", "G");
      // Puffy white beret dome top
      ellip(0, 0, 5, 21, 21, 10, "W", "C", "S");
      cyl(0, 0, 14, 2, 3, "W", "C", "S", 2);
      // Fluttering navy twin ribbons draped back-right
      for (let s = 0; s < 14; s++) {
        const u = s / 13, w = Math.sin(t * Math.PI / 12 - u * 3) * u * 3;
        box(12 + s * 0.9, -10 + w, -2 - s * 1.1, 3, 3, 2, s > 10 ? "G" : "N2", "N1", "N0");
        box(14 + s * 0.8, -3 + w, -2 - s * 1.0, 3, 3, 2, s > 10 ? "G" : "N2", "N1", "N0");
      }
    
    flush();
    return canvas;
  };
})();
return pleated_sailor_beret_iso;
},
function(){
const spiced_chai_glass_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241824",G0:"#768ea6",G1:"#b8d1e8",G2:"#e3f3ff",W:"#ffffff",T0:"#7a472a",T1:"#a6673d",T2:"#d99b62",F:"#f7e0be",C0:"#5e2d18",C1:"#a65429",S:"#4a1f16"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [38.98 + (x - y) * 1.0230, 46.14 + ((x + y) * 0.5 - z) * 1.0230]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 36, ph = t * Math.PI / 18;
      // Glass foot + pedestal stem
      cyl(0, 0, -14, 3, 13, "G2", "G1", "G0", 12);
      cyl(0, 0, -11, 5, 4, "G2", "G2", "G0", 4);
      // Tall tapered chai glass
      cyl(0, 0, -6, 20, 11, "T2", "T1", "T0", 14);
      // Foam meniscus
      cyl(0, 0, 14, 2, 13.5, "F", "G2", "G0", 13.5);
      // Cinnamon stick & star anise
      beam("C1", 4, -2, 13, 12, -10, 27, 2.2);
      beam("C0", 4.5, -1.5, 13, 12.5, -9.5, 27, 1.0);
      cyl(-3, 2, 15, 2, 3.5, "S", "S", "S", 2.5);
      // Glass rim lip + handle
      cyl(0, 0, 16, 4, 14.5, "", "G2", "G0", 15);
      box(16, -2, 0, 5, 3, 11, "G2", "G1", "G0");
      // Steam curls rising
      for (let i = 0; i < 2; i++) {
        const p = ((t + i * 18) % 36) / 36;
        ellip(-4 + i * 8 + Math.sin(ph + i) * 2, 0, 19 + p * 12, 2.2, 2.2, 2.2, "W", "G2", "G1");
      }
    
    flush();
    return canvas;
  };
})();
return spiced_chai_glass_iso;
}
]);

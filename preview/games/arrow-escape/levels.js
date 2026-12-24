// 문제 만들기: 공개본의 생성기를 그대로 옮겼다. 같은 단계는 언제나 같은 문제가 나온다(단계 번호가 난수의 씨앗). 고치면 이용자가 풀던 문제가 바뀐다.
export const StageGen = (function () {
  const DIRS = { up: { dr: -1, dc: 0 }, right: { dr: 0, dc: 1 }, down: { dr: 1, dc: 0 }, left: { dr: 0, dc: -1 } };
  const DIR_KEYS = ["up", "right", "down", "left"];
    const PERP = { up: ["left", "right"], down: ["left", "right"], left: ["up", "down"], right: ["up", "down"] };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------- stage curve ---------------- */
  function stageConfig(stage) {
    let size, count;
    if (stage <= 2) { size = 4; count = stage === 1 ? 6 : 8; }
    else if (stage === 3) { size = 5; count = 9; }
    else if (stage <= 6) { size = 5; count = 10 + (stage - 3) * 2; }
    else if (stage <= 10) { size = 6; count = 18 + (stage - 7) * 2; }
    else if (stage <= 13) { size = 6; count = 26 + (stage - 11) * 2; }
    else if (stage <= 18) { size = 7; count = 32 + (stage - 14) * 2; }
    else if (stage <= 25) { size = 8; count = 38 + (stage - 19); }
    else if (stage <= 45) { size = 8; count = 46 + Math.floor((stage - 26) * 0.2); }
    else { size = 9; count = 52 + Math.min(4, Math.floor((stage - 46) * 0.3)); }
    return { size, count };
  }

  const CURVE = [
    // stage, freeRatio, depth, crossShare, adjSame, lineSame2
    [1, 0.34, 2.6, 0.15, 0.34, 0.34],
    [10, 0.20, 5.0, 0.35, 0.24, 0.24],
    [25, 0.100, 9.0, 0.50, 0.17, 0.17],
    [45, 0.075, 14.0, 0.58, 0.13, 0.13],
    [60, 0.060, 17.0, 0.62, 0.10, 0.10]
  ];
  function target(stage) {
    for (let i = 1; i < CURVE.length; i++) {
      if (stage <= CURVE[i][0]) {
        const a = CURVE[i - 1], b = CURVE[i];
        const t = (stage - a[0]) / (b[0] - a[0]);
        return {
          freeRatio: a[1] + (b[1] - a[1]) * t,
          depth: a[2] + (b[2] - a[2]) * t,
          cross: a[3] + (b[3] - a[3]) * t,
          adjSame: a[4] + (b[4] - a[4]) * t,
          lineSame2: a[5] + (b[5] - a[5]) * t
        };
      }
    }
    const z = CURVE[CURVE.length - 1];
    return { freeRatio: z[1], depth: z[2], cross: z[3], adjSame: z[4], lineSame2: z[5] };
  }

  function spineFor(stage, n) {
    const t = Math.max(0, Math.min(1, (stage - 1) / 59));
    const max = Math.max(2, Math.floor(n * 1.9));
    return Math.max(2, Math.round(2 + t * (max - 2)));
  }

  function weights(stage) {
    const t = Math.max(0, Math.min(1, (stage - 1) / 59));
    return {
      block: 40,
      root: 40 + 30 * t,
      deep: 10 + 18 * t,
      cross: 9 + 14 * t,
      sameAxis: 14 + 22 * t,
      gap: 2 + 10 * t,
      multi: 10 + 12 * t,
      adj: 8 + 10 * t,
      line: 5 + 10 * t,
      fwd: 1.2,
      center: 0 + 4 * t,
      jitter: 5
    };
  }

  function emptyGrid(n) {
    const g = new Array(n);
    for (let r = 0; r < n; r++) g[r] = new Array(n).fill(null);
    return g;
  }
  function rayClearOn(grid, n, r, c, dir) {
    const d = DIRS[dir];
    let rr = r + d.dr, cc = c + d.dc;
    while (rr >= 0 && rr < n && cc >= 0 && cc < n) {
      if (grid[rr][cc] !== null) return false;
      rr += d.dr; cc += d.dc;
    }
    return true;
  }
  function rayCells(n, r, c, dir) {
    const d = DIRS[dir];
    const out = [];
    let rr = r + d.dr, cc = c + d.dc, dist = 0;
    while (rr >= 0 && rr < n && cc >= 0 && cc < n) { dist++; out.push({ r: rr, c: cc, dist }); rr += d.dr; cc += d.dc; }
    return out;
  }
  function fwdDist(n, r, c, dir) {
    if (dir === "up") return r;
    if (dir === "down") return n - 1 - r;
    if (dir === "left") return c;
    return n - 1 - c;
  }
  function lineSameAt(grid, n, r, c, dir, R) {
    let k = 0;
    R = R || 2;
    for (let d = 1; d <= R; d++) {
      if (c - d >= 0 && grid[r][c - d] === dir) k++;
      if (c + d < n && grid[r][c + d] === dir) k++;
      if (r - d >= 0 && grid[r - d][c] === dir) k++;
      if (r + d < n && grid[r + d][c] === dir) k++;
    }
    return k;
  }

  /* 이 칸에 dir을 놓았을 때 생기는 연속 같은 방향 길이 (행/열 중 큰 쪽) */
  function runLenAt(grid, n, r, c, dir) {
    let h = 1, v = 1;
    for (let d = 1; c - d >= 0 && grid[r][c - d] === dir; d++) h++;
    for (let d = 1; c + d < n && grid[r][c + d] === dir; d++) h++;
    for (let d = 1; r - d >= 0 && grid[r - d][c] === dir; d++) v++;
    for (let d = 1; r + d < n && grid[r + d][c] === dir; d++) v++;
    return h > v ? h : v;
  }

  /* ---------------- builder: spine + fill ---------------- */
  function buildCandidate(n, count, rng, W, opts) {
    const grid = emptyGrid(n);
    const idx = (r, c) => r * n + c;
    const cellMap = new Array(n * n);
    for (let i = 0; i < n * n; i++) cellMap[i] = [];
    const blocks = [];
    const roots = new Set();
    const order = [];

    const reserved = new Set();
    const allowed = (r, c) => !reserved.has(idx(r, c));

    function place(r, c, dir) {
      const id = blocks.length;
      const ray = [];
      for (const cell of rayCells(n, r, c, dir)) ray.push(idx(cell.r, cell.c));
      const behind = cellMap[idx(r, c)].slice();
      let bestH = 0;
      for (const bi of behind) bestH = Math.max(bestH, blocks[bi].height);
      blocks.push({ r, c, dir, height: 1 + bestH, ray });
      grid[r][c] = dir;
      order.push({ r, c, dir });
      for (let i = 0; i < ray.length; i++) cellMap[ray[i]].push(id);
      for (const bi of behind) {
        const b = blocks[bi];
        const cut = b.ray.indexOf(idx(r, c));
        if (cut >= 0) {
          for (let j = cut; j < b.ray.length; j++) {
            const list = cellMap[b.ray[j]];
            const pos = list.indexOf(bi);
            if (pos >= 0) list.splice(pos, 1);
          }
          b.ray = b.ray.slice(0, cut);
        }
        roots.delete(bi);
      }
      roots.add(id);
      return id;
    }

    /* --- 1) spine: 등 돌린 뱀 모양 사슬 --- */
    const spineLen = opts.spine || 2;
    if (spineLen >= 2 && count >= spineLen) {
      let first = null;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!allowed(r, c)) continue;
        for (const dir of DIR_KEYS) {
          if (!rayClearOn(grid, n, r, c, dir)) continue;
          const fd = fwdDist(n, r, c, dir);
          if (fd < 2) continue;
          const edgeHug = (dir === "left" || dir === "right") ? Math.min(r, n - 1 - r) : Math.min(c, n - 1 - c);
          const s = fd * 0.9 + Math.min(edgeHug, 2) * 1.2 - Math.abs(r - (n - 1) / 2) * 0.3 - Math.abs(c - (n - 1) / 2) * 0.3 + rng() * 3;
          if (!first || s > first.s) first = { r, c, dir, s };
        }
      }
      if (first) {
        place(first.r, first.c, first.dir);
        let head = { r: first.r, c: first.c, dir: first.dir };
        for (let step = 1; step < spineLen; step++) {
          const ray = rayCells(n, head.r, head.c, head.dir);
          const cands = [];
          for (const cell of ray) {
            if (grid[cell.r][cell.c]) continue;
            if (!allowed(cell.r, cell.c)) continue;
            for (const dir2 of PERP[head.dir]) {
              if (!rayClearOn(grid, n, cell.r, cell.c, dir2)) continue;
              const run = fwdDist(n, cell.r, cell.c, dir2);
              if (run < 1) continue;
              const edgeHug = (dir2 === "left" || dir2 === "right") ? Math.min(cell.r, n - 1 - cell.r) : Math.min(cell.c, n - 1 - cell.c);
              let s = run * 1.1 + Math.min(edgeHug, 2) * 1.2;
              s -= (cell.dist - 1) * 3.2;          // 바로 옆 칸 선호 (사슬이 채워져도 안 끊김)
              s -= runLenAt(grid, n, cell.r, cell.c, dir2) > 2 ? 6 : 0;
              s -= lineSameAt(grid, n, cell.r, cell.c, dir2, 2) * 2;
              s += rng() * 3;
              cands.push({ r: cell.r, c: cell.c, dir: dir2, s, dist: cell.dist });
            }
          }
          if (!cands.length) break;
          cands.sort((a, b) => b.s - a.s);
          let pick = cands[0];
          if (cands.length > 1 && rng() < 0.35) pick = cands[1 + Math.floor(rng() * Math.min(2, cands.length - 1))];
          // 사슬 사이 빈 칸은 예약: 나중에 채워지면 사슬이 끊긴다
          for (const cell of ray) {
            if (cell.dist < pick.dist) reserved.add(idx(cell.r, cell.c));
          }
          place(pick.r, pick.c, pick.dir);
          head = { r: pick.r, c: pick.c, dir: pick.dir };
        }
      }
    }

    /* --- 2) fill: 역순 배치 그리디 ---
     * 후보를 네 무리로 나눠 고른다:
     *   [0] 앞을 막음 + 같은 방향 2칸 이하   [1] 앞을 막음 + 3칸
     *   [3] 뿌리(자유 블록) + 2칸 이하        [4] 뿌리 + 3칸
     * 한 방향이 길게 늘어서는 배치는 아예 후보에서 뺀다(레일 방지). */
    let guard = 0;
    while (blocks.length < count && guard++ < count * 8) {
      const pools = [[], [], [], [], [], []];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (grid[r][c] !== null) continue;
          if (!allowed(r, c)) continue;
          const behind = cellMap[idx(r, c)];
          for (let k = 0; k < 4; k++) {
            const dir = DIR_KEYS[k];
            if (!rayClearOn(grid, n, r, c, dir)) continue;
            let bestH = 0, crossN = 0, sameN = 0, gapSum = 0;
            for (let bi = 0; bi < behind.length; bi++) {
              const b = blocks[behind[bi]];
              if (b.dir === dir) sameN++; else crossN++;
              if (b.height > bestH) bestH = b.height;
              gapSum += Math.abs(b.r - r) + Math.abs(b.c - c);
            }
            let adjSame = 0;
            for (let k2 = 0; k2 < 4; k2++) {
              const dd = DIRS[DIR_KEYS[k2]];
              const rr = r + dd.dr, cc = c + dd.dc;
              if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
              if (grid[rr][cc] === dir) adjSame++;
            }
            const centerDist = Math.abs(r - (n - 1) / 2) + Math.abs(c - (n - 1) / 2);
            let s = 0;
            if (behind.length) {
              s += W.block;
              s += W.deep * bestH;
              s += W.cross * crossN;
              s -= W.sameAxis * sameN;
              s += W.gap * (gapSum / behind.length >= 1.8 ? 1 : 0);
              s += W.multi * (behind.length - 1);
            } else {
              s -= W.root;
            }
            const lineSame = lineSameAt(grid, n, r, c, dir);
            s -= W.adj * adjSame;
            s -= W.line * lineSame;
            s += W.fwd * fwdDist(n, r, c, dir);
            s -= W.center * Math.max(0, 4 - centerDist) * (blocks.length < 8 ? 1 : 0);
            s += rng() * W.jitter;
            const runLen = runLenAt(grid, n, r, c, dir);
            const cls = runLen <= 2 ? 0 : runLen === 3 ? 1 : 2;
            if (cls < 2) pools[(behind.length ? 0 : 3) + cls].push({ r, c, dir, s });
          }
        }
      }
      let cands = null;
      const order = [0, 3, 1, 4];
      for (const pi of order) if (pools[pi].length) { cands = pools[pi]; break; }
      if (!cands) break;
      cands.sort((x, y) => y.s - x.s);
      let pick = cands[0];
      if (opts.explore && cands.length > 1 && rng() < opts.explore) {
        pick = cands[1 + Math.floor(rng() * Math.min(3, cands.length - 1))];
      }
      place(pick.r, pick.c, pick.dir);
    }

    let depth = 1;
    for (const b of blocks) if (b.height > depth) depth = b.height;
    return { grid, order, size: n, freeCount: roots.size, depth };
  }



  /* ---------------- structure helpers ---------------- */
  function structure(grid, n) {
    const key = (r, c) => r + "," + c;
    const blocks = new Map();
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c]) blocks.set(key(r, c), { r, c, dir: grid[r][c], parent: null, children: [] });
    for (const b of blocks.values()) {
      const d = DIRS[b.dir];
      let rr = b.r + d.dr, cc = b.c + d.dc;
      while (rr >= 0 && rr < n && cc >= 0 && cc < n) {
        const p = blocks.get(key(rr, cc));
        if (p) { b.parent = p; p.children.push(b); break; }
        rr += d.dr; cc += d.dc;
      }
    }
    const roots = [];
    for (const b of blocks.values()) if (!b.parent) roots.push(b);
    return { blocks, roots, key };
  }

  function heights(st) {
    const memo = new Map();
    function h(b) {
      const k = st.key(b.r, b.c);
      if (memo.has(k)) return memo.get(k);
      let m = 0;
      for (const ch of b.children) m = Math.max(m, h(ch));
      memo.set(k, 1 + m);
      return 1 + m;
    }
    let depth = 1;
    for (const b of st.blocks.values()) depth = Math.max(depth, h(b));
    return { height: (b) => h(b), depth };
  }

  function rayBlocks(grid, n, r, c, dir) {
    const d = DIRS[dir];
    const out = [];
    let rr = r + d.dr, cc = c + d.dc, dist = 0;
    while (rr >= 0 && rr < n && cc >= 0 && cc < n) {
      dist++;
      if (grid[rr][cc]) out.push({ r: rr, c: cc, dir: grid[rr][cc], dist });
      rr += d.dr; cc += d.dc;
    }
    return out;
  }

  function countFree(grid, n) {
    let free = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c] && rayClearOn(grid, n, r, c, grid[r][c])) free++;
    return free;
  }

  function clears(grid, n) {
    const g = grid.map(row => row.slice());
    let left = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c]) left++;
    let guard = 0;
    while (left > 0 && guard++ < n * n + 4) {
      let found = false;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!g[r][c]) continue;
        if (rayClearOn(g, n, r, c, g[r][c])) { g[r][c] = null; left--; found = true; }
      }
      if (!found) break;
    }
    return left === 0;
  }


  /* 같은 방향 레일이 maxRun보다 길면 가운데 블록을 비워 끊는다 (지우기는 항상 안전) */
  function breakRuns(grid, n, maxRun) {
    let removed = 0;
    for (let pass = 0; pass < 6; pass++) {
      let changed = false;
      // rows
      for (let r = 0; r < n; r++) {
        let c = 0;
        while (c < n) {
          const d = grid[r][c];
          if (!d) { c++; continue; }
          let e = c;
          while (e + 1 < n && grid[r][e + 1] === d) e++;
          const len = e - c + 1;
          if (len > maxRun) {
            grid[r][c + Math.floor(len / 2)] = null;
            removed++; changed = true;
          }
          c = e + 1;
        }
      }
      // cols
      for (let c = 0; c < n; c++) {
        let r = 0;
        while (r < n) {
          const d = grid[r][c];
          if (!d) { r++; continue; }
          let e = r;
          while (e + 1 < n && grid[e + 1][c] === d) e++;
          const len = e - r + 1;
          if (len > maxRun) {
            grid[r + Math.floor(len / 2)][c] = null;
            removed++; changed = true;
          }
          r = e + 1;
        }
      }
      if (!changed) break;
    }
    return removed;
  }

  /* ---------------- repair: free blocks down, rails broken up ---------------- */
  function repair(grid, n, targetFree, opts, rng) {
    let flips = 0;
    for (let iter = 0; iter < 80; iter++) {
      const st = structure(grid, n);
      if (st.roots.length <= targetFree) break;
      const hh = heights(st);
      const free = st.roots.length;
      const byRoot = [];
      for (const root of st.roots) {
        const sub = new Set();
        (function walk(b) { sub.add(st.key(b.r, b.c)); for (const ch of b.children) walk(ch); })(root);
        const hr = hh.height(root);
        const dirs = [];
        for (const dir of DIR_KEYS) {
          if (dir === root.dir) continue;
          const rayB = rayBlocks(grid, n, root.r, root.c, dir);
          if (!rayB.length) continue;
          let cycle = false;
          for (const rb of rayB) if (sub.has(st.key(rb.r, rb.c))) { cycle = true; break; }
          if (cycle) continue;
          const target = st.blocks.get(st.key(rayB[0].r, rayB[0].c));
          const ht = hh.height(target);
          let adjSame = 0;
          for (const k2 of DIR_KEYS) {
            const dd = DIRS[k2];
            const rr = root.r + dd.dr, cc = root.c + dd.dc;
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
            if (grid[rr][cc] === dir) adjSame++;
          }
          const lineSame = lineSameAt(grid, n, root.r, root.c, dir, 2);
          let s = 0;
          s += opts.wGap * (rayB[0].dist >= 2 ? 1 : 0);
          s += opts.wCross * (target.dir !== dir ? 1 : 0);
          s += opts.wMerge * (hr + ht) * 0.5;
          s -= opts.wAdj * (adjSame + lineSame * 1.2);
          s += rng() * opts.jitter;
          dirs.push({ dir, s });
        }
        if (dirs.length) {
          dirs.sort((a, b) => b.s - a.s);
          byRoot.push({ root, dirs, s: dirs[0].s });
        }
      }
      if (!byRoot.length) break;
      byRoot.sort((a, b) => b.s - a.s);
      let applied = false;
      for (let ri = 0; ri < Math.min(4, byRoot.length) && !applied; ri++) {
        const g = byRoot[ri];
        for (const d0 of g.dirs) {
          const old = grid[g.root.r][g.root.c];
          grid[g.root.r][g.root.c] = d0.dir;
          if (runLenAt(grid, n, g.root.r, g.root.c, d0.dir) <= (opts.maxRun || 3) && countFree(grid, n) === free - 1 && clears(grid, n)) { applied = true; flips++; break; }
          grid[g.root.r][g.root.c] = old;
        }
      }
      if (!applied) break;
    }
    return flips;
  }


  /* ---------------- de-rail: 같은 방향 줄(레일) 부수기 ---------------- */
  function derail(grid, n, opts, rng) {
    let fixes = 0;
    for (let iter = 0; iter < 70; iter++) {
      const cells = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!grid[r][c]) continue;
        let adj = 0;
        if (c + 1 < n && grid[r][c + 1] === grid[r][c]) adj++;
        if (c - 1 >= 0 && grid[r][c - 1] === grid[r][c]) adj++;
        if (r + 1 < n && grid[r + 1][c] === grid[r][c]) adj++;
        if (r - 1 >= 0 && grid[r - 1][c] === grid[r][c]) adj++;
        const line = lineSameAt(grid, n, r, c, grid[r][c], 2);
        if (adj > 0 || line >= 2) cells.push({ r, c, w: adj * 4 + line });
      }
      if (!cells.length) break;
      cells.sort((a, b) => b.w - a.w);
      const st = structure(grid, n);
      const hh = heights(st);
      const freeBefore = st.roots.length;
      const depthBefore = hh.depth;
      const cands = [];
      for (const cell of cells.slice(0, 14)) {
        const cur = grid[cell.r][cell.c];
        const rootSt = st.blocks.get(st.key(cell.r, cell.c));
        const sub = new Set();
        (function walk(b) { sub.add(st.key(b.r, b.c)); for (const ch of b.children) walk(ch); })(rootSt);
        for (const dir of DIR_KEYS) {
          if (dir === cur) continue;
          const rayB = rayBlocks(grid, n, cell.r, cell.c, dir);
          if (!rayB.length && !opts.allowFree) continue;     // 자유 블록이 되어버림
          let cycle = false;
          for (const rb of rayB) if (sub.has(st.key(rb.r, rb.c))) { cycle = true; break; }
          if (cycle) continue;
          let adj = 0;
          for (const k2 of DIR_KEYS) {
            const dd = DIRS[k2];
            const rr = cell.r + dd.dr, cc = cell.c + dd.dc;
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
            if (grid[rr][cc] === dir) adj++;
          }
          const line = lineSameAt(grid, n, cell.r, cell.c, dir, 2);
          const tgt = rayB.length ? st.blocks.get(st.key(rayB[0].r, rayB[0].c)) : null;
          let s = -(adj * 5 + line * 1.6) * opts.wRail;
          s += (tgt && tgt.dir !== dir ? 1 : 0) * opts.wCross;
          s += (rayB.length && rayB[0].dist >= 2 ? 1 : 0) * opts.wGap;
          if (!rayB.length) s -= 2;                         // 가능하면 막힌 채로 유지
          s += rng() * 1.6;
          cands.push({ r: cell.r, c: cell.c, dir, cur, s });
        }
      }
      if (!cands.length) break;
      cands.sort((a, b) => b.s - a.s);
      let applied = false;
      for (let i = 0; i < Math.min(6, cands.length); i++) {
        const f = cands[i];
        grid[f.r][f.c] = f.dir;
        const st2 = structure(grid, n);
        const hh2 = heights(st2);
        const freeOk = opts.allowFree ? st2.roots.length <= freeBefore + 1 : st2.roots.length === freeBefore;
        const runOk = runLenAt(grid, n, f.r, f.c, f.dir) <= (opts.maxRun || 3);
        if (freeOk && runOk && hh2.depth >= depthBefore - 1 && clears(grid, n)) { applied = true; fixes++; break; }
        grid[f.r][f.c] = f.cur;
      }
      if (!applied) break;
    }
    return fixes;
  }

  /* ---------------- metrics ---------------- */
  function measure(grid, n) {
    const st = structure(grid, n);
    const hh = heights(st);
    let same = 0, cross = 0, blockedN = 0, gap2 = 0, gapSum = 0, maxGap = 0;
    for (const b of st.blocks.values()) {
      if (!b.parent) continue;
      blockedN++;
      if (b.parent.dir === b.dir) same++; else cross++;
      const gap = Math.abs(b.parent.r - b.r) + Math.abs(b.parent.c - b.c);
      gapSum += gap; if (gap > maxGap) maxGap = gap;
      if (gap >= 2) gap2++;
    }
    let adjSame = 0, adjTot = 0, lineSame = 0, runCells = 0, runCount = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!grid[r][c]) continue;
      if (lineSameAt(grid, n, r, c, grid[r][c], 2) > 0) lineSame++;
      if (c + 1 < n && grid[r][c + 1]) { adjTot++; if (grid[r][c] === grid[r][c + 1]) adjSame++; }
      if (r + 1 < n && grid[r + 1][c]) { adjTot++; if (grid[r][c] === grid[r + 1][c]) adjSame++; }
    }
    for (let r = 0; r < n; r++) { let run = 0, rd = null; for (let c = 0; c <= n; c++) { const v = c < n ? grid[r][c] : null; if (v && run > 0 && v === rd) run++; else { if (run > 0) { runCells += run; runCount++; } run = v ? 1 : 0; rd = v; } } }
    for (let c = 0; c < n; c++) { let run = 0, rd = null; for (let r = 0; r <= n; r++) { const v = r < n ? grid[r][c] : null; if (v && run > 0 && v === rd) run++; else { if (run > 0) { runCells += run; runCount++; } run = v ? 1 : 0; rd = v; } } }

    const g = grid.map(row => row.slice());
    let freeMax = st.roots.length, freeSum = 0, moves = 0;
    const total = st.blocks.size;
    while (moves < total + 2) {
      const rem = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!g[r][c]) continue;
        if (rayClearOn(g, n, r, c, g[r][c])) rem.push({ r, c });
      }
      if (!rem.length) break;
      if (rem.length > freeMax) freeMax = rem.length;
      freeSum += rem.length;
      const one = rem[0];
      g[one.r][one.c] = null;
      moves++;
    }
    return {
      size: n, total,
      freeCount: st.roots.length,
      freeRatio: total ? st.roots.length / total : 0,
      depth: hh.depth,
      sameDirBlocking: blockedN ? same / blockedN : 0,
      crossBlocking: blockedN ? cross / blockedN : 0,
      gap2Ratio: blockedN ? gap2 / blockedN : 0,
      meanGap: blockedN ? gapSum / blockedN : 0,
      maxGap,
      adjSame: adjTot ? adjSame / adjTot : 0,
      lineSame2: total ? lineSame / total : 0,
      meanRun: runCount ? runCells / runCount : 0,
      freeMaxDuringSolve: freeMax,
      freeMeanDuringSolve: freeSum / Math.max(1, moves),
      solved: moves
    };
  }

  function solutionFrom(grid, n) {
    const g = grid.map(row => row.slice());
    let count = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c]) count++;
    const order = [];
    while (order.length < count) {
      let pick = null;
      for (let r = 0; r < n && !pick; r++) for (let c = 0; c < n; c++) {
        if (!g[r][c]) continue;
        if (rayClearOn(g, n, r, c, g[r][c])) { pick = { r, c, dir: g[r][c] }; break; }
      }
      if (!pick) return null;
      g[pick.r][pick.c] = null;
      order.push(pick);
    }
    return order;
  }

  function scoreOf(m, tgt, cfg) {
    const p = (v, t) => Math.abs(v - t) / Math.max(0.03, t);
    return p(m.freeRatio, tgt.freeRatio) * 2.0
         + p(m.depth, tgt.depth) * 1.8
         + p(m.crossBlocking, tgt.cross) * 1.3
         + p(m.adjSame, tgt.adjSame) * 1.0
         + p(m.lineSame2, tgt.lineSame2) * 1.0
         + (m.freeMeanDuringSolve / Math.max(1, m.total)) * 0.6
         + (cfg.count - m.total) * 0.06;
  }

  function generateStage(stage) {
    const cfg = stageConfig(stage);
    const tgt = target(stage);
    const W = weights(stage);
    const seed = (0x9E3779B1 ^ Math.imul(stage, 2654435761)) >>> 0;
    const rng = mulberry32(seed);
    const attempts = stage <= 10 ? 5 : 8;
    const spine = spineFor(stage, cfg.size);
    const repairW = {
      wGap: 4 + 6 * Math.min(1, stage / 45),
      wCross: 4 + 8 * Math.min(1, stage / 45),
      wMerge: 0.8,
      wAdj: 3.5 + 3.5 * Math.min(1, stage / 45),
      maxRun: 3,
      jitter: 2.4
    };
    let best = null;
    for (let i = 0; i < attempts; i++) {
      const sp = i % 4 === 3 ? Math.max(2, spine - 1) : spine;
      const cand = buildCandidate(cfg.size, cfg.count, rng, W, { explore: i === 0 ? 0 : 0.3, spine: sp });
      const targetFree = Math.max(stage <= 3 ? 2 : 1, Math.round(cfg.count * tgt.freeRatio * (0.8 + rng() * 0.4)));
      breakRuns(cand.grid, cfg.size, 3);
      repair(cand.grid, cfg.size, targetFree, repairW, rng);
      const derailW = { wRail: 1, wCross: 3, wGap: 1.5, allowFree: true, maxRun: 2 };
      for (let round = 0; round < 3; round++) {
        derail(cand.grid, cfg.size, derailW, rng);
        breakRuns(cand.grid, cfg.size, 3);
      repair(cand.grid, cfg.size, targetFree, repairW, rng);
      }
      derail(cand.grid, cfg.size, { wRail: 1, wCross: 3, wGap: 1.5, allowFree: false, maxRun: 2 }, rng);
      breakRuns(cand.grid, cfg.size, 2);
      repair(cand.grid, cfg.size, targetFree, repairW, rng);
      const m = measure(cand.grid, cfg.size);
      const sol = solutionFrom(cand.grid, cfg.size);
      if (!sol) continue;
      const sc = scoreOf(m, tgt, cfg);
      if (!best || sc < best.sc) best = { grid: cand.grid, m, sol, sc };
    }
    if (!best) {
      const cand = buildCandidate(cfg.size, cfg.count, rng, W, { spine: 2 });
      const sol = solutionFrom(cand.grid, cfg.size) || [];
      return { size: cfg.size, grid: cand.grid, solution: sol, freeCount: 0, stage, metrics: measure(cand.grid, cfg.size) };
    }
    return { size: cfg.size, grid: best.grid, solution: best.sol, freeCount: best.m.freeCount, stage, metrics: best.m, target: tgt };
  }

  return { generateStage, measure, solutionFrom, stageConfig, target, weights, buildCandidate, breakRuns, repair, derail, structure, heights, clears, countFree, spineFor, rayClearOn };
})();

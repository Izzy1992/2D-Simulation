function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function validateMap(map, grid) {
  const results = [];
  const add = (check, status, detail) => results.push({ check, status, detail });

  // 1. Property Boundary Integrity
  const outOfBounds = [];
  const checkBox = (label, r) => {
    if (r.x < 0 || r.y < 0 || r.x + r.w > map.width || r.y + r.h > map.height) {
      outOfBounds.push(`${label} [${r.x},${r.x + r.w})×[${r.y},${r.y + r.h})`);
    }
  };
  map.zones.forEach((z) => checkBox(z.id, z));
  map.walls.forEach((w, i) => checkBox(`WALL_${i}`, w));
  map.doorways.forEach((d) => checkBox(d.id, d));
  map.furniture.forEach((f) => checkBox(f.id, f));
  add(
    'Property Boundary Integrity',
    outOfBounds.length === 0 ? 'PASS' : 'FAIL',
    outOfBounds.length === 0
      ? `All zones, walls, doors & furniture fit inside ${map.width}×${map.height}.`
      : `Out of bounds: ${outOfBounds.join('; ')}`
  );

  // 2. Furniture vs Furniture & Wall Overlap
  const overlaps = [];
  for (let i = 0; i < map.furniture.length; i++) {
    for (let j = i + 1; j < map.furniture.length; j++) {
      if (rectsOverlap(map.furniture[i], map.furniture[j])) {
        overlaps.push(`${map.furniture[i].id} overlaps ${map.furniture[j].id}`);
      }
    }
    for (let wIdx = 0; wIdx < map.walls.length; wIdx++) {
      if (rectsOverlap(map.furniture[i], map.walls[wIdx])) {
        overlaps.push(`${map.furniture[i].id} overlaps WALL_${wIdx}`);
      }
    }
  }
  add(
    'Furniture & Wall Collision Integrity',
    overlaps.length === 0 ? 'PASS' : 'FAIL',
    overlaps.length === 0 ? 'Zero furniture-to-furniture or furniture-to-wall overlaps.' : overlaps.join('; ')
  );

  // 3. Approach Tile Validity
  const badApproaches = [];
  for (const f of map.furniture) {
    for (const ap of f.approach || []) {
      if (!grid.isWalkable(ap.x, ap.y)) {
        badApproaches.push(`${f.id} approach (${ap.x},${ap.y}) is non-walkable (cell=${grid.get(ap.x, ap.y)})`);
      }
    }
  }
  add(
    'Approach Tile Validity',
    badApproaches.length === 0 ? 'PASS' : 'FAIL',
    badApproaches.length === 0 ? 'All furniture approach tiles are NORMAL_WALKABLE.' : badApproaches.join('; ')
  );

  // 4. Doorway Orthogonal Adjacency
  const badDoors = [];
  for (const d of map.doorways) {
    const horiz = grid.isWalkable(d.x - 1, d.y) && grid.isWalkable(d.x + d.w, d.y);
    const vert = grid.isWalkable(d.x, d.y - 1) && grid.isWalkable(d.x, d.y + d.h);
    if (!horiz && !vert) {
      badDoors.push(`${d.id} at (${d.x},${d.y}) lacks walkable tiles on opposite orthogonal sides`);
    }
  }
  add(
    'Doorway Orthogonal Connectivity',
    badDoors.length === 0 ? 'PASS' : 'FAIL',
    badDoors.length === 0 ? `All ${map.doorways.length} doorways connect orthogonally.` : badDoors.join('; ')
  );

  // 5. Orthogonal BFS Reachability from Front Gate (N/S/E/W only)
  const startX = map.frontGate.x;
  const startY = map.frontGate.y + map.frontGate.h - 1;
  const visited = new Uint8Array(map.width * map.height);
  const queue = [[startX, startY]];
  if (grid.isWalkable(startX, startY)) {
    visited[grid.idx(startX, startY)] = 1;
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const [x, y] = queue[head++];
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (grid.inBounds(nx, ny) && !visited[grid.idx(nx, ny)] && grid.isWalkable(nx, ny)) {
        visited[grid.idx(nx, ny)] = 1;
        queue.push([nx, ny]);
      }
    }
  }

  const unreachableZones = [];
  for (const z of map.zones) {
    let reached = false;
    for (let y = z.y; y < z.y + z.h && !reached; y++) {
      for (let x = z.x; x < z.x + z.w && !reached; x++) {
        if (visited[grid.idx(x, y)]) reached = true;
      }
    }
    if (!reached) unreachableZones.push(z.id);
  }
  add(
    'Front Gate BFS Zone Reachability',
    unreachableZones.length === 0 ? 'PASS' : 'FAIL',
    unreachableZones.length === 0
      ? `All ${map.zones.length} zones reachable via orthogonal N/S/E/W tiles from Gate (${startX},${startY}).`
      : `Unreachable zones: ${unreachableZones.join(', ')}`
  );

  const unreachableApproaches = [];
  for (const f of map.furniture) {
    for (const ap of f.approach || []) {
      if (!grid.inBounds(ap.x, ap.y) || !visited[grid.idx(ap.x, ap.y)]) {
        unreachableApproaches.push(`${f.id}(${ap.x},${ap.y})`);
      }
    }
  }
  add(
    'Furniture Approach BFS Reachability',
    unreachableApproaches.length === 0 ? 'PASS' : 'FAIL',
    unreachableApproaches.length === 0
      ? 'Every furniture approach tile is reachable from Front Gate.'
      : `Unreachable approaches: ${unreachableApproaches.join(', ')}`
  );

  return { phase: map.phase, passed: results.every((r) => r.status === 'PASS'), results };
}

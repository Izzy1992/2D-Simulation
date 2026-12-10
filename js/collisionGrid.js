import { CELL_TYPE } from './config.js';

export class CollisionGrid {
  constructor(map) {
    this.width = map.width;
    this.height = map.height;
    this.cells = new Uint8Array(this.width * this.height);
    this.build(map);
  }

  idx(x, y) {
    return y * this.width + x;
  }

  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  get(x, y) {
    if (!this.inBounds(x, y)) return CELL_TYPE.SOLID_WALL;
    return this.cells[this.idx(x, y)];
  }

  set(x, y, val) {
    if (this.inBounds(x, y)) this.cells[this.idx(x, y)] = val;
  }

  isWalkable(x, y) {
    const c = this.get(x, y);
    return c === CELL_TYPE.WALKABLE || c === CELL_TYPE.DOORWAY;
  }

  build(map) {
    this.cells.fill(CELL_TYPE.WALKABLE);

    // 1. Outer perimeter fence (except frontGate)
    for (let x = 0; x < this.width; x++) {
      this.set(x, 0, CELL_TYPE.SOLID_WALL);
      this.set(x, this.height - 1, CELL_TYPE.SOLID_WALL);
    }
    for (let y = 0; y < this.height; y++) {
      this.set(0, y, CELL_TYPE.SOLID_WALL);
      this.set(this.width - 1, y, CELL_TYPE.SOLID_WALL);
    }
    const g = map.frontGate;
    for (let y = g.y; y < g.y + g.h; y++) {
      for (let x = g.x; x < g.x + g.w; x++) {
        this.set(x, y, CELL_TYPE.DOORWAY);
      }
    }

    // 2. Structural walls
    for (const w of map.walls) {
      for (let y = w.y; y < w.y + w.h; y++) {
        for (let x = w.x; x < w.x + w.w; x++) {
          this.set(x, y, CELL_TYPE.SOLID_WALL);
        }
      }
    }

    // 3. Doorways carve walkable openings through walls
    for (const d of map.doorways) {
      for (let y = d.y; y < d.y + d.h; y++) {
        for (let x = d.x; x < d.x + d.w; x++) {
          this.set(x, y, CELL_TYPE.DOORWAY);
        }
      }
    }

    // 4. Water basins (Swimming Pool & Duck Pond)
    if (map.waterZones) {
      for (const wz of map.waterZones) {
        for (let y = wz.y; y < wz.y + wz.h; y++) {
          for (let x = wz.x; x < wz.x + wz.w; x++) {
            this.set(x, y, CELL_TYPE.WATER);
          }
        }
      }
    }

    // 5. Furniture collision footprints (always SOLID_OBJECT for pathfinding)
    for (const f of map.furniture) {
      for (let y = f.y; y < f.y + f.h; y++) {
        for (let x = f.x; x < f.x + f.w; x++) {
          this.set(x, y, CELL_TYPE.SOLID_OBJECT);
        }
      }
    }
  }
}

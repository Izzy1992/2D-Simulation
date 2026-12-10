import { TILE_SIZE, PALETTE, CELL_TYPE } from './config.js';

export class WorldRenderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;

    this.floorCanvas = document.createElement('canvas');
    this.wallCanvas = document.createElement('canvas');
    this.showDebug = false;
  }

  bakeStaticLayers(map, grid) {
    const wPx = map.width * TILE_SIZE;
    const hPx = map.height * TILE_SIZE;
    this.floorCanvas.width = wPx;
    this.floorCanvas.height = hPx;
    this.wallCanvas.width = wPx;
    this.wallCanvas.height = hPx;

    const fCtx = this.floorCanvas.getContext('2d');
    const wCtx = this.wallCanvas.getContext('2d');
    fCtx.imageSmoothingEnabled = false;
    wCtx.imageSmoothingEnabled = false;

    // 1. Exterior grass with deterministic flowers
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const isFlower = ((x * 37 + y * 17) % 29) === 0;
        fCtx.drawImage(isFlower ? this.assets.tiles.grassFlower : this.assets.tiles.grass, x * TILE_SIZE, y * TILE_SIZE);
      }
    }

    // 2. Perimeter fence (leaving frontGate open)
    for (let x = 0; x < map.width; x++) {
      if (!this.inRect(x, 0, map.frontGate)) fCtx.drawImage(this.assets.tiles.fence, x * TILE_SIZE, 0);
      if (!this.inRect(x, map.height - 1, map.frontGate)) {
        fCtx.drawImage(this.assets.tiles.fence, x * TILE_SIZE, (map.height - 1) * TILE_SIZE);
      }
    }
    for (let y = 1; y < map.height - 1; y++) {
      fCtx.drawImage(this.assets.tiles.fence, 0, y * TILE_SIZE);
      fCtx.drawImage(this.assets.tiles.fence, (map.width - 1) * TILE_SIZE, y * TILE_SIZE);
    }

    // 3. Stone paths
    for (const p of map.paths || []) {
      for (let y = p.y; y < p.y + p.h; y++) {
        for (let x = p.x; x < p.x + p.w; x++) {
          fCtx.drawImage(this.assets.tiles.stone, x * TILE_SIZE, y * TILE_SIZE);
        }
      }
    }

    // 4. Room & Facility Floors
    for (const z of map.zones) {
      const tile = this.assets.tiles[z.floor] || this.assets.tiles.woodOak;
      for (let y = z.y; y < z.y + z.h; y++) {
        for (let x = z.x; x < z.x + z.w; x++) {
          fCtx.drawImage(tile, x * TILE_SIZE, y * TILE_SIZE);
        }
      }
    }

    // 5. Water basins (Pool & Pond)
    for (const wz of map.waterZones || []) {
      const tile = this.assets.tiles[wz.tile] || this.assets.tiles.water;
      for (let y = wz.y; y < wz.y + wz.h; y++) {
        for (let x = wz.x; x < wz.x + wz.w; x++) {
          fCtx.drawImage(tile, x * TILE_SIZE, y * TILE_SIZE);
        }
      }
      fCtx.strokeStyle = PALETTE.outline;
      fCtx.lineWidth = 2;
      fCtx.strokeRect(wz.x * TILE_SIZE + 1, wz.y * TILE_SIZE + 1, wz.w * TILE_SIZE - 2, wz.h * TILE_SIZE - 2);
    }

    // 6. Cutaway Structural Walls (dark top cap + outer bevel + north-wall interior plaster)
    for (let y = 1; y < map.height - 1; y++) {
      for (let x = 1; x < map.width - 1; x++) {
        if (grid.get(x, y) !== CELL_TYPE.SOLID_WALL) continue;
        const pxX = x * TILE_SIZE;
        const pxY = y * TILE_SIZE;

        if (grid.isWalkable(x, y + 1)) {
          wCtx.fillStyle = PALETTE.wallPlaster;
          wCtx.fillRect(pxX, pxY + 10, TILE_SIZE, 6);
          wCtx.fillStyle = PALETTE.wallTrim;
          wCtx.fillRect(pxX, pxY + 15, TILE_SIZE, 1);
          // Subtle pixel window accent along north exterior wall
          if (y === 3 && x % 5 === 1) {
            wCtx.fillStyle = PALETTE.outline;
            wCtx.fillRect(pxX + 2, pxY + 10, 12, 5);
            wCtx.fillStyle = '#a8dcfa';
            wCtx.fillRect(pxX + 3, pxY + 11, 10, 3);
          }
        }

        wCtx.fillStyle = PALETTE.wallCap;
        wCtx.fillRect(pxX, pxY, TILE_SIZE, 12);
        wCtx.fillStyle = PALETTE.wallBevel;
        wCtx.fillRect(pxX, pxY, TILE_SIZE, 2);
      }
    }
  }

  inRect(x, y, r) {
    return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }

  render(map, grid, camera, testTarget, timeSec) {
    const ctx = this.ctx;
    const dpr = window.devicePixelRatio || 1;
    const cw = this.canvas.clientWidth;
    const ch = this.canvas.clientHeight;
    if (this.canvas.width !== Math.floor(cw * dpr) || this.canvas.height !== Math.floor(ch * dpr)) {
      this.canvas.width = Math.floor(cw * dpr);
      this.canvas.height = Math.floor(ch * dpr);
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#1b221a';
    ctx.fillRect(0, 0, cw, ch);

    const offsetX = Math.round(cw / 2 - camera.x * camera.zoom);
    const offsetY = Math.round(ch / 2 - camera.y * camera.zoom);
    ctx.translate(offsetX, offsetY);
    ctx.scale(camera.zoom, camera.zoom);

    // Layer 1 & 2: Pre-baked floors & cutaway walls
    ctx.drawImage(this.floorCanvas, 0, 0);
    ctx.drawImage(this.wallCanvas, 0, 0);

    // Animated water ripples
    for (const wz of map.waterZones || []) {
      ctx.fillStyle = PALETTE.waterFoam;
      const shift = Math.floor(timeSec * 2) % 2;
      for (let y = wz.y + 1; y < wz.y + wz.h - 1; y += 2) {
        for (let x = wz.x + 1; x < wz.x + wz.w - 1; x += 2) {
          ctx.fillRect(x * TILE_SIZE + shift * 3, y * TILE_SIZE + 5, 4, 1);
        }
      }
    }

    // Layer 3: Y-Sorted Dynamic Queue
    const queue = [];
    for (const f of map.furniture) {
      const sprite = this.assets.props[f.sprite];
      if (!sprite) continue;
      queue.push({
        sortY: (f.y + f.h) * TILE_SIZE,
        draw: () => {
          ctx.fillStyle = 'rgba(18, 18, 24, 0.22)';
          ctx.fillRect(f.x * TILE_SIZE + 1, (f.y + f.h) * TILE_SIZE - 2, f.w * TILE_SIZE - 2, 3);
          ctx.drawImage(sprite, f.x * TILE_SIZE, f.y * TILE_SIZE, f.w * TILE_SIZE, f.h * TILE_SIZE);
        },
      });
    }

    for (const t of map.trees || []) {
      queue.push({
        sortY: (t.y + 2) * TILE_SIZE,
        draw: () => {
          ctx.fillStyle = 'rgba(18, 18, 24, 0.22)';
          ctx.fillRect(t.x * TILE_SIZE + 4, (t.y + 2) * TILE_SIZE - 4, 24, 4);
          ctx.drawImage(this.assets.props.tree, t.x * TILE_SIZE, t.y * TILE_SIZE);
        },
      });
    }

    queue.push({
      sortY: testTarget.py,
      draw: () => {
        const sx = Math.round(testTarget.px - 8);
        const sy = Math.round(testTarget.py - 22);
        if (camera.followTarget === testTarget) {
          ctx.fillStyle = 'rgba(242, 209, 91, 0.38)';
          ctx.fillRect(Math.round(testTarget.px - 7), Math.round(testTarget.py - 4), 14, 6);
        }
        ctx.fillStyle = 'rgba(18, 18, 24, 0.3)';
        ctx.fillRect(Math.round(testTarget.px - 5), Math.round(testTarget.py - 2), 10, 3);
        ctx.drawImage(this.assets.characters.papa, sx, sy);

        this.drawNameplate(ctx, Math.round(testTarget.px), sy - 9, 'Papa');
        this.drawSpeechBubble(ctx, Math.round(testTarget.px), sy - 23, `Phase ${map.phase} ready!`);
      },
    });

    queue.sort((a, b) => a.sortY - b.sortY);
    for (const item of queue) item.draw();

    if (this.showDebug) {
      this.drawDebugOverlay(ctx, map, grid);
    }

    ctx.restore();
  }

  drawNameplate(ctx, cx, topY, label) {
    ctx.font = 'bold 6px monospace';
    const tw = Math.ceil(ctx.measureText(label).width);
    const pw = tw + 6;
    const x = Math.round(cx - pw / 2);
    ctx.fillStyle = 'rgba(24, 24, 30, 0.85)';
    ctx.fillRect(x, topY, pw, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + 3, topY + 6);
  }

  drawSpeechBubble(ctx, cx, topY, text) {
    ctx.font = '6px monospace';
    const tw = Math.ceil(ctx.measureText(text).width);
    const bw = tw + 8;
    const x = Math.round(cx - bw / 2);
    ctx.fillStyle = '#18181e';
    ctx.fillRect(x - 1, topY - 1, bw + 2, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, topY, bw, 10);
    ctx.fillRect(cx - 1, topY + 10, 2, 2);
    ctx.fillStyle = '#18181e';
    ctx.fillText(text, x + 4, topY + 7);
  }

  drawDebugOverlay(ctx, map, grid) {
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const c = grid.get(x, y);
        if (c === CELL_TYPE.SOLID_WALL) ctx.fillStyle = 'rgba(220, 60, 60, 0.35)';
        else if (c === CELL_TYPE.SOLID_OBJECT) ctx.fillStyle = 'rgba(235, 165, 52, 0.35)';
        else if (c === CELL_TYPE.DOORWAY) ctx.fillStyle = 'rgba(78, 201, 112, 0.45)';
        else continue;
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
    ctx.fillStyle = 'rgba(72, 219, 251, 0.78)';
    for (const f of map.furniture) {
      for (const ap of f.approach || []) {
        ctx.fillRect(ap.x * TILE_SIZE + 4, ap.y * TILE_SIZE + 4, 8, 8);
      }
    }
  }
}
